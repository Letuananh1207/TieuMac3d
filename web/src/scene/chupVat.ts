/**
 * Chụp ảnh nhỏ một vật trong cảnh (R-VAT-3/5/6, V-153 — "hình minh hoạ = chính vật"): render offscreen vào một render target
 * nhỏ, nền trong suốt, camera nhìn 3/4 bao trọn các khối của vật. Vật = các mesh đang hiện có tâm khối bao nằm trong chân vật
 * (tâm (x, z), bán kính r, từ mặt đất tới đỉnh) và không quá to (đất, trời, núi, cỏ gộp bị loại); bỏ nhân vật / NPC ([skip]).
 * Camera chụp chỉ thấy một lớp riêng (`LAYER`) bật tạm cho các mesh của vật + đèn — không đổi vật liệu / sương (đổi sương làm
 * biên dịch lại shader), không đụng `visible`; xong tắt lớp.
 * Gọi ngoài vòng lặp khung (nơi ghép xếp hàng ≤ 1 lần / vật) — không ảnh hưởng fps lúc chơi.
 */
import * as THREE from 'three';

/** Chân vật cần chụp (m, toạ độ thế giới). */
export interface VatChup {
  x: number;
  z: number;
  /** mặt đất tại (x, z) */
  ground: number;
  /** đỉnh vật (m tuyệt đối) — thường là độ cao bong bóng */
  top: number;
  /** bán kính vật */
  r: number;
}

/** cạnh ảnh ra (px) */
const OUT = 160;
/** render gấp đôi rồi thu nhỏ — khử răng cưa không cần MSAA */
const RENDER = OUT * 2;
const FOV = 30;
/** góc ngẩng camera (độ) — nhìn 3/4 từ trên xuống */
const PITCH = 28;
/** lớp riêng của camera chụp (cảnh không dùng lớp này) */
const LAYER = 31;

const sphere = new THREE.Sphere();
const box = new THREE.Box3();
const sBox = new THREE.Box3();
const corner = new THREE.Vector3();

type Bounded = THREE.Mesh & { boundingSphere?: THREE.Sphere | null; computeBoundingSphere?: () => void };

/** Khối bao cầu thế giới của mesh (InstancedMesh / SkinnedMesh: khối bao của chính nó). */
function worldSphere(m: Bounded, out: THREE.Sphere): THREE.Sphere | null {
  if ((m as THREE.InstancedMesh).isInstancedMesh || (m as THREE.SkinnedMesh).isSkinnedMesh) {
    if (!m.boundingSphere) m.computeBoundingSphere?.();
    if (!m.boundingSphere) return null;
    return out.copy(m.boundingSphere).applyMatrix4(m.matrixWorld);
  }
  const g = m.geometry;
  if (!g) return null;
  if (!g.boundingSphere) g.computeBoundingSphere();
  if (!g.boundingSphere || !Number.isFinite(g.boundingSphere.radius)) return null;
  return out.copy(g.boundingSphere).applyMatrix4(m.matrixWorld);
}

/** Hộp bao thế giới: hộp hình học (khít hơn) cho mesh thường, hộp của khối cầu cho InstancedMesh / SkinnedMesh. */
function meshBox(m: Bounded, s: THREE.Sphere): THREE.Box3 {
  const g = m.geometry;
  if ((m as THREE.InstancedMesh).isInstancedMesh || (m as THREE.SkinnedMesh).isSkinnedMesh || !g) return s.getBoundingBox(sBox);
  if (!g.boundingBox) g.computeBoundingBox();
  return g.boundingBox ? sBox.copy(g.boundingBox).applyMatrix4(m.matrixWorld) : s.getBoundingBox(sBox);
}

function skipped(o: THREE.Object3D, skip: ReadonlySet<THREE.Object3D>): boolean {
  for (let p: THREE.Object3D | null = o; p; p = p.parent) if (skip.has(p)) return true;
  return false;
}

/**
 * Chụp vật [v] từ hướng ngang [yaw] (rad, hướng từ vật tới camera cảnh = `atan2(dx, dz)` — mặt vật người chơi đang thấy). Trả dataURL ảnh
 * cạnh dài `OUT` px nền trong suốt, cắt sát vật; không tìm thấy khối nào của vật → `null`.
 */
export function chupVat(renderer: THREE.WebGLRenderer, scene: THREE.Scene, v: VatChup, yaw: number, skip: ReadonlySet<THREE.Object3D>): string | null {
  const reach = v.r + 0.4;
  const maxR = Math.max(v.r * 1.6, 1.2);
  const keep: THREE.Object3D[] = [];
  const lights: THREE.Object3D[] = [];
  box.makeEmpty();
  scene.traverseVisible((o) => {
    if (o === scene) return;
    if ((o as THREE.Light).isLight) return void lights.push(o);
    const isMesh = (o as THREE.Mesh).isMesh;
    if (!isMesh && !(o as THREE.Points).isPoints && !(o as THREE.Line).isLine && !(o as THREE.Sprite).isSprite) return;
    const s = isMesh ? worldSphere(o as Bounded, sphere) : null;
    const ok =
      !!s &&
      !skipped(o, skip) &&
      s.radius <= maxR &&
      Math.hypot(s.center.x - v.x, s.center.z - v.z) <= reach &&
      s.center.y >= v.ground - 1 &&
      s.center.y <= v.top + 1;
    if (ok && s) {
      keep.push(o);
      box.union(meshBox(o as Bounded, s));
    }
  });
  if (!keep.length || box.isEmpty()) return null;
  box.max.y = Math.min(box.max.y, v.top + 1);
  box.min.y = Math.max(box.min.y, v.ground - 0.5);
  const fit = box.getBoundingSphere(new THREE.Sphere());
  const dist = fit.radius / Math.sin(THREE.MathUtils.degToRad(FOV / 2)) * 1.04;
  const pitch = THREE.MathUtils.degToRad(PITCH);
  const cam = new THREE.PerspectiveCamera(FOV, 1, 0.05, 1000);
  // camera đứng phía người chơi nhìn tới (lùi theo hướng [yaw], nâng lên PITCH)
  const place = (d: number): void => {
    cam.position.set(fit.center.x + Math.sin(yaw) * Math.cos(pitch) * d, fit.center.y + Math.sin(pitch) * d, fit.center.z + Math.cos(yaw) * Math.cos(pitch) * d);
    cam.lookAt(fit.center);
    cam.updateMatrixWorld();
    cam.updateProjectionMatrix();
  };
  place(dist);
  // khít theo hình chiếu 8 góc hộp (vật dẹt như ao không bị nhỏ giữa ảnh), chừa lề ~8 %
  let ext = 0;
  for (let i = 0; i < 8; i++) {
    corner.set(i & 1 ? box.max.x : box.min.x, i & 2 ? box.max.y : box.min.y, i & 4 ? box.max.z : box.min.z).project(cam);
    ext = Math.max(ext, Math.abs(corner.x), Math.abs(corner.y));
  }
  const d = ext > 0 ? Math.max(fit.radius * 1.05, dist * ext * 1.08) : dist;
  place(d);
  cam.near = Math.max(0.05, d - fit.radius * 2);
  cam.far = d + fit.radius * 2;
  cam.updateProjectionMatrix();
  cam.layers.set(LAYER);

  const rt = new THREE.WebGLRenderTarget(RENDER, RENDER, { depthBuffer: true });
  rt.texture.colorSpace = THREE.SRGBColorSpace;
  const prevTarget = renderer.getRenderTarget();
  const prevColor = renderer.getClearColor(new THREE.Color());
  const prevAlpha = renderer.getClearAlpha();
  const prevBg = scene.background;
  const buf = new Uint8Array(RENDER * RENDER * 4);
  const on = [...keep, ...lights];
  for (const o of on) o.layers.enable(LAYER);
  try {
    scene.background = null;
    renderer.setRenderTarget(rt);
    renderer.setClearColor(0x000000, 0);
    renderer.clear(true, true, true);
    renderer.render(scene, cam);
    renderer.readRenderTargetPixels(rt, 0, 0, RENDER, RENDER, buf);
  } finally {
    for (const o of on) o.layers.disable(LAYER);
    scene.background = prevBg;
    renderer.setRenderTarget(prevTarget);
    renderer.setClearColor(prevColor, prevAlpha);
    rt.dispose();
  }
  return toDataUrl(buf);
}

/** Điểm ảnh render target (dưới lên, alpha nhân sẵn) → ảnh nhỏ cạnh dài `OUT` px (trên xuống, alpha thường), cắt sát vật. */
function toDataUrl(buf: Uint8Array): string | null {
  const big = document.createElement('canvas');
  big.width = big.height = RENDER;
  const bctx = big.getContext('2d');
  if (!bctx) return null;
  const img = bctx.createImageData(RENDER, RENDER);
  let x0 = RENDER;
  let y0 = RENDER;
  let x1 = -1;
  let y1 = -1;
  for (let y = 0; y < RENDER; y++) {
    const src = (RENDER - 1 - y) * RENDER * 4;
    const dst = y * RENDER * 4;
    for (let i = 0; i < RENDER * 4; i += 4) {
      const a = buf[src + i + 3];
      if (a > 8) {
        const x = i / 4;
        if (x < x0) x0 = x;
        if (x > x1) x1 = x;
        if (y < y0) y0 = y;
        if (y > y1) y1 = y;
      }
      const k = a ? 255 / a : 0;
      img.data[dst + i] = Math.min(255, buf[src + i] * k);
      img.data[dst + i + 1] = Math.min(255, buf[src + i + 1] * k);
      img.data[dst + i + 2] = Math.min(255, buf[src + i + 2] * k);
      img.data[dst + i + 3] = a;
    }
  }
  if (x1 < 0) return null;
  bctx.putImageData(img, 0, 0);
  // cắt sát phần có hình (vật dẹt như ao lấp ngang ô), lề 3 %, cạnh dài = OUT
  const pad = Math.round(RENDER * 0.03);
  const sx = Math.max(0, x0 - pad);
  const sy = Math.max(0, y0 - pad);
  const sw = Math.min(RENDER, x1 + 1 + pad) - sx;
  const sh = Math.min(RENDER, y1 + 1 + pad) - sy;
  const k = OUT / Math.max(sw, sh);
  const out = document.createElement('canvas');
  out.width = Math.max(1, Math.round(sw * k));
  out.height = Math.max(1, Math.round(sh * k));
  const ctx = out.getContext('2d');
  if (!ctx) return null;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(big, sx, sy, sw, sh, 0, 0, out.width, out.height);
  const webp = out.toDataURL('image/webp', 0.85);
  return webp.startsWith('data:image/webp') ? webp : out.toDataURL('image/png');
}
