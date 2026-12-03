/**
 * Long Cung ban đêm (V-319, R-NGAY-7): đốm quầng sinh vật phát sáng (san hô, rong, ngọc) + hạt phù du lấp lánh. Cả hai là
 * vật cộng màu không ghi độ sâu, độ đậm theo giờ qua `userData.lampOpacity` (`apGio.ts` — như quầng đèn): ban ngày ẩn hẳn
 * (0 draw call), đêm 1 draw call mỗi thứ. Không đèn thật, không bóng (decisions/0005).
 */
import * as THREE from 'three';
import type { SeaNightSpec } from './cungNgocSpec';
import { markDynamic } from './merge';
import { seededRandom } from './random';
import { makeCanvasTex } from './textures';

export interface GlowSpot {
  at: THREE.Vector3;
  /** 0 san hô · 1 rong · 2 ngọc (màu `glowColors`) */
  kind: number;
  /** hệ số cỡ */
  s: number;
}

const dotTex = (): THREE.Texture =>
  makeCanvasTex(64, 64, (g, w, h) => {
    const gr = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
    gr.addColorStop(0, 'rgba(255,255,255,1)');
    gr.addColorStop(0.3, 'rgba(255,255,255,0.45)');
    gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr;
    g.fillRect(0, 0, w, h);
  });

/** Ban ngày: ẩn; `apGio` đổi độ mờ = `base` × độ sáng đèn. */
function nightOnly<M extends THREE.Material>(m: M, base: number): M {
  m.userData.lampOpacity = base;
  m.opacity = 0;
  m.visible = false;
  return m;
}

/** Đốm quầng quanh sinh vật (tối đa `n.glowMax`, chọn đều): tấm vuông luôn quay về camera, màu riêng từng đốm. */
export function addBioGlow(scene: THREE.Scene, spots: GlowSpot[], n: SeaNightSpec): THREE.InstancedMesh | null {
  if (!spots.length || n.glowMax <= 0 || n.glowOpacity <= 0) return null;
  // gộp đốm sát nhau (< 1,8 m) thành một đốm hơi to: nhiều quầng cộng màu chồng lên nhau thành mảng trắng xoá (V-319 vòng 2)
  const merged: GlowSpot[] = [];
  const near: number[] = [];
  for (const s of spots) {
    const j = merged.findIndex((m) => m.kind === s.kind && m.at.distanceTo(s.at) < 1.8);
    if (j < 0) {
      merged.push({ ...s, at: s.at.clone() });
      near.push(1);
    } else near[j]++;
  }
  merged.forEach((m, i) => (m.s *= Math.min(1.4, 1 + 0.1 * (near[i] - 1))));
  const step = Math.max(1, merged.length / n.glowMax);
  const pick: GlowSpot[] = [];
  for (let i = 0; i < merged.length && pick.length < n.glowMax; i += step) pick.push(merged[Math.floor(i)]);
  const mat = nightOnly(new THREE.MeshBasicMaterial({ map: dotTex(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }), n.glowOpacity);
  const mesh = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), mat, pick.length);
  const c = new THREE.Color();
  pick.forEach((p, i) => mesh.setColorAt(i, c.set(n.glowColors[p.kind] ?? n.glowColors[0])));
  const m = new THREE.Matrix4();
  const size = new THREE.Vector3();
  const face = (q: THREE.Quaternion): void => {
    pick.forEach((p, i) => mesh.setMatrixAt(i, m.compose(p.at, q, size.setScalar(n.glowSize * 2 * p.s))));
    mesh.instanceMatrix.needsUpdate = true;
  };
  face(new THREE.Quaternion());
  mesh.computeBoundingSphere();
  mesh.onBeforeRender = (_r, _s, camera) => face(camera.quaternion);
  mesh.renderOrder = 2;
  markDynamic(mesh);
  scene.add(mesh);
  return mesh;
}

/**
 * Hạt phù du: `Points` rải trong hộp `from`…`to` (x, z), cao 0,4 … `height` m trên `floor`; trôi lên xuống chậm + nhấp nháy
 * (độ đậm chung dao động nhẹ). Trả hàm cập nhật mỗi khung.
 */
export function addPlankton(scene: THREE.Scene, from: [number, number], to: [number, number], floor: (x: number, z: number) => number, n: SeaNightSpec, seed: number): ((dt: number) => void) | null {
  const pk = n.plankton;
  if (pk.count <= 0) return null;
  const rnd = seededRandom(seed + 319);
  const pos = new Float32Array(pk.count * 3);
  for (let i = 0; i < pk.count; i++) {
    const x = from[0] + rnd() * (to[0] - from[0]);
    const z = from[1] + rnd() * (to[1] - from[1]);
    pos.set([x, floor(x, z) + 0.4 + rnd() * (pk.height - 0.4), z], i * 3);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.computeBoundingSphere();
  const mat = nightOnly(
    new THREE.PointsMaterial({ map: dotTex(), color: pk.color, size: pk.size, sizeAttenuation: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }),
    1,
  );
  const pts = new THREE.Points(geo, mat);
  pts.renderOrder = 2;
  markDynamic(pts);
  scene.add(pts);
  let t = 0;
  return (dt) => {
    if (!mat.visible) return;
    t += dt;
    pts.position.y = Math.sin(t * 0.35) * 0.35;
    pts.position.x = Math.sin(t * 0.21) * 0.25;
  };
}
