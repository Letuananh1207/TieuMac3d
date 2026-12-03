import * as THREE from 'three';
import type { LookSpec } from './look';
import { markDynamic } from './merge';
import { makeCanvasTex } from './textures';

/**
 * Quầng sáng giả quanh đèn lồng / đèn đá (cảnh mềm — kế hoạch docs/tasks/2026-11-14-canh-dep.md, NV12): mỗi đèn một tấm
 * vuông luôn quay về camera (InstancedMesh, xoay lại trước mỗi lần vẽ), ảnh quầng tròn mờ dần vẽ bằng canvas, cộng màu,
 * không ghi độ sâu. 1 draw call cho mọi đèn, mỗi quầng chỉ phủ vài nghìn điểm ảnh — thay cho bloom (hậu kỳ toàn màn, đắt
 * trên GPU điện thoại). Không dùng `Points`: cỡ điểm tối đa của GPU điện thoại có máy chỉ 64 px.
 */
/** `maxSize`: trần bán kính quầng (ngày đêm: quầng đêm nhỏ ≤ 1,2 m — tốn điểm ảnh, kế hoạch 2026-11-14-ngay-dem). */
export function addLanternGlow(scene: THREE.Scene, spots: THREE.Vector3[], look: LookSpec, strength = 1, maxSize = Infinity): THREE.InstancedMesh | null {
  if (!spots.length || look.lanternGlow.size <= 0 || strength <= 0) return null;
  const tex = makeCanvasTex(64, 64, (g, w, h) => {
    const gr = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
    gr.addColorStop(0, 'rgba(255,255,255,1)');
    gr.addColorStop(0.3, 'rgba(255,255,255,0.45)');
    gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr;
    g.fillRect(0, 0, w, h);
  });
  const mat = new THREE.MeshBasicMaterial({
    map: tex,
    color: look.lanternGlow.color,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    fog: false,
    opacity: Math.min(1, strength), // độ sáng đèn (`light.lampGlow`): quầng mờ theo
  });
  const mesh = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), mat, spots.length);
  const m = new THREE.Matrix4();
  const size = new THREE.Vector3().setScalar(Math.min(look.lanternGlow.size, maxSize) * 2);
  const face = (q: THREE.Quaternion): void => {
    spots.forEach((p, i) => mesh.setMatrixAt(i, m.compose(p, q, size)));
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

/** Khoảng hở thật (m) giữa đĩa sáng và mặt sàn / trần (V-314: ≥ 1 cm, thảm dày ≤ 2 cm vẫn nằm dưới đĩa). */
export const ROOM_POOL_GAP = 0.035;

/**
 * Đĩa sáng ấm trên sàn quanh đèn trong gian (V-307) + tấm ấm dưới trần / sát vách: mỗi tấm một ảnh quầng tròn, cộng màu, không ghi độ sâu —
 * "ánh đèn rọi sàn" nướng sẵn, không đèn thật / bóng realtime (decisions/0005). 1 InstancedMesh = 1 draw call cho mọi gian.
 * `dynamic` (ngày đêm): độ đậm `opacity` theo giờ qua `userData.lampOpacity` (`apGio.ts`), ban ngày ẩn; không ngày đêm:
 * đậm cố định `opacity · strength` (`light.lampGlow`).
 */
export function addRoomPools(
  scene: THREE.Scene,
  pools: { x: number; y: number; z: number; r: number; k?: number; kind?: 'san' | 'tran' | 'tuong'; rotY?: number; h?: number }[],
  color: string,
  opacity: number,
  dynamic: boolean,
  strength = 1,
  tint = false,
): THREE.InstancedMesh | null {
  if (!pools.length || opacity <= 0 || (!dynamic && strength <= 0)) return null;
  const tex = makeCanvasTex(64, 64, (g, w, h) => {
    const gr = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
    // nhuộm: mảng phẳng hơn (phủ đều vách, chỉ nhạt ở mép); cộng màu: tụ giữa
    gr.addColorStop(0, 'rgba(255,255,255,1)');
    gr.addColorStop(0.45, tint ? 'rgba(255,255,255,0.85)' : 'rgba(255,255,255,0.5)');
    gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr;
    g.fillRect(0, 0, w, h);
  });
  const mat = new THREE.MeshBasicMaterial({
    map: tex,
    color,
    transparent: true,
    depthWrite: false,
    blending: tint ? THREE.CustomBlending : THREE.AdditiveBlending,
    // V-314: KHÔNG polygonOffsetFactor — hệ số nhân độ dốc độ sâu: tấm vách / sàn nhìn gần sát cạnh (đứng ngoài cửa nhìn dọc
    // vách) bị đẩy lên trước cả cột, khung cửa → sọc lăn tăn, chớp khi camera nhích. Tấm đã cách mặt thật bằng khoảng hở
    // thật (`ROOM_POOL_GAP`, vách `roomWash` IN) nên chỉ cần đẩy hằng nhỏ (units), không phụ thuộc góc nhìn.
    polygonOffset: true,
    polygonOffsetFactor: 0,
    polygonOffsetUnits: -1,
    side: THREE.DoubleSide, // đĩa dưới trần nhìn từ dưới lên; tấm vách nhìn từ hai phía
    opacity: dynamic ? 0 : Math.min(1, opacity * strength),
  });
  if (tint) {
    // nhuộm (V-307 vòng 2): đích × lerp(1, màu, α) — vách / trần xanh lạnh ngả vàng ấm gần đèn, nhạt dần ra mép; cộng màu
    // không làm được (trắng + cam = trắng). α đã nhân sẵn vào màu (premultipliedAlpha): đích·màu·α + đích·(1 − α).
    mat.premultipliedAlpha = true;
    mat.blendSrc = THREE.DstColorFactor;
    mat.blendDst = THREE.OneMinusSrcAlphaFactor;
    mat.userData.ngayDem = 'bo';
  }
  if (dynamic) {
    mat.userData.lampOpacity = opacity;
    mat.visible = false; // ban ngày: không vẽ (apGio bật khi đêm)
  }
  const mesh = new THREE.InstancedMesh(new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2), mat, pools.length);
  const m = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const p = new THREE.Vector3();
  const s = new THREE.Vector3();
  const c = new THREE.Color();
  const e = new THREE.Euler();
  pools.forEach((o, i) => {
    // tấm gốc nằm ngang (pháp tuyến +y); vách: dựng đứng (pháp tuyến +z) rồi quay theo `rotY`, nửa cao `h`
    if (o.kind === 'tuong') q.setFromEuler(e.set(Math.PI / 2, o.rotY ?? 0, 0, 'YXZ'));
    else q.identity();
    const y = o.kind === 'tuong' ? o.y : o.kind === 'tran' ? o.y - ROOM_POOL_GAP : o.y + ROOM_POOL_GAP;
    mesh.setMatrixAt(i, m.compose(p.set(o.x, y, o.z), q, s.set(o.r, 1, o.kind === 'tuong' ? (o.h ?? o.r) : o.r)));
    mesh.setColorAt(i, c.setScalar(tint ? 1 : (o.k ?? 1))); // độ đậm riêng từng đĩa (cộng màu: nhân màu = nhân độ sáng)
  });
  mesh.instanceMatrix.needsUpdate = true;
  mesh.computeBoundingSphere();
  mesh.renderOrder = 1;
  markDynamic(mesh);
  scene.add(mesh);
  return mesh;
}
