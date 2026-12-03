/**
 * Đèn trong gian nhà vào được (V-307): đèn lồng treo trần, đèn đứng lồng giấy, đèn dầu trên bàn. Lòng đèn là
 * `lampMaterial` — ngày đêm (`apGio.ts`) bật phần tự phát sáng theo giờ, ban ngày chỉ là giấy / gốm; không đèn thật, không
 * bóng realtime (decisions/0005). Mỗi đèn ghi một `LocalLight` (toạ độ nhà): quầng sáng giả quanh lòng đèn (gộp vào
 * `quangDen.ts` `addLanternGlow` — chung 1 draw call với đèn lồng ngoài trời) + đĩa sáng ấm trên sàn (`addRoomPools`,
 * 1 draw call cho mọi gian). Khối đèn gộp theo vật liệu ở `mergeStatic` (đèn cùng màu = 1 draw call cả cảnh).
 */
import * as THREE from 'three';
import { lambert, lampMaterial } from '../materials';
import type { Style } from './chi_tiet';
import { box, column } from './hinh';

/**
 * Tấm sáng ấm (cộng màu) của gian: `san` = đĩa trên sàn (mặc định) · `tran` = đĩa dưới trần (nhìn từ dưới) · `tuong` = tấm
 * đứng sát vách, pháp tuyến quay `rotY` (toạ độ nhà, 0 = nhìn +z), nửa ngang `r`, nửa cao `h`, tâm cao `y`.
 */
export interface LocalPool {
  y: number;
  r: number;
  k?: number;
  kind?: 'san' | 'tran' | 'tuong';
  rotY?: number;
  h?: number;
}

/** Một đèn trong gian (toạ độ nhà, `y` từ chân nhà): tâm lòng đèn (`y` < 0: không lòng đèn); `pool` = tấm sáng ấm. */
export interface LocalLight {
  x: number;
  y: number;
  z: number;
  pool?: LocalPool;
  /** đèn treo (cung đăng, sa đăng): độ cao mép dưới cùng (tua) từ chân nhà — kiểm tầm camera (V-312, `LAMP_CLEAR`) */
  hang?: number;
}

/**
 * V-312: đèn treo trong lòng gian phải có mép dưới (cả tua) cao hơn sàn ít nhất chừng này (m) — trên tầm camera lúc đi trong
 * gian: đầu 1,2 m + camera gần mặc định (4,2 m, ngẩng 0,32) tới khi kéo xa tối đa trong nhà (6 m) và khi tránh tường nâng
 * góc (R-DIEU-4) ≈ 3,3 m. Đèn treo thấp hơn chỉ được ở ngoài lòng sàn (hiên) — camera không ra khỏi lòng sàn khi ở trong.
 * Hồ sơ: docs/tham_khao/den-co-trang.md mục "Đặt đèn ở đâu".
 */
export const LAMP_CLEAR = 3.4;

/** Vách nào của lòng gian được ánh ấm phủ (`roomWash`). */
export type Wall = 'sau' | 'truoc' | 'trai' | 'phai';

/**
 * Ánh ấm phủ cả gian (V-307): đĩa sáng to, nhạt (`k`) xếp dọc lòng sàn `w` × `d` (tâm x, z) — đêm cả gian ngả vàng ấm,
 * không chỉ quanh từng đèn; đĩa vừa cạnh ngắn để không tràn ra ngoài tường. Có `wallH` (cao vách từ sàn): thêm tấm ấm
 * đứng sát các vách `walls` (đậm giữa, nhạt dần ra mép — vữa / gỗ ngả vàng gần đèn) và đĩa ấm dưới trần (`ceiling` — gian
 * không trần đặc, mái mờ khi ở trong thì tắt). Không lòng đèn.
 */
export function roomWash(
  lights: LocalLight[],
  x: number,
  z: number,
  floor: number,
  w: number,
  d: number,
  k = 0.35,
  wallH = 0,
  walls: readonly Wall[] = ['sau', 'trai', 'phai'],
  ceiling = true,
): void {
  const alongX = w >= d;
  const n = Math.max(1, Math.round(Math.max(w, d) / Math.min(w, d)));
  const step = Math.max(w, d) / n;
  const r = 0.5 * Math.min(w, d);
  for (let i = 0; i < n; i++) {
    const u = -Math.max(w, d) / 2 + step * (i + 0.5);
    const px = alongX ? x + u : x;
    const pz = alongX ? z : z + u;
    lights.push({ x: px, y: -1, z: pz, pool: { y: floor, r, k } });
    if (wallH > 0 && ceiling) lights.push({ x: px, y: -1, z: pz, pool: { y: floor + wallH - 0.06, r, k: k * 2.2, kind: 'tran' } });
  }
  if (wallH <= 0) return;
  const IN = 0.04; // cách mặt vách
  const yc = floor + wallH * 0.5;
  const h = wallH * 0.62;
  const along = (len: number, at: (u: number) => [number, number], rotY: number): void => {
    const m = Math.max(1, Math.round(len / (wallH * 1.3)));
    for (let i = 0; i < m; i++) {
      const [px, pz] = at(-len / 2 + (len / m) * (i + 0.5));
      lights.push({ x: px, y: -1, z: pz, pool: { y: yc, r: (len / m) * 0.75, h, k: k * 1.4, kind: 'tuong', rotY } });
    }
  };
  if (walls.includes('sau')) along(w, (u) => [x + u, z - d / 2 + IN], 0);
  if (walls.includes('truoc')) along(w, (u) => [x + u, z + d / 2 - IN], Math.PI);
  if (walls.includes('trai')) along(d, (u) => [x - w / 2 + IN, z + u], Math.PI / 2);
  if (walls.includes('phai')) along(d, (u) => [x + w / 2 - IN, z + u], -Math.PI / 2);
}

/** Màu đèn cổ (docs/tham_khao/den-co-trang.md): gỗ son sẫm, lụa / giấy dầu vàng ấm, đồng, tua đỏ, lửa cam. */
const WOOD = '#5a2a1c';
const WOOD_DARK = '#3a2418';
const CORD = '#2a1c14';
/** lụa / giấy dầu / giấy của mọi lòng đèn cùng một màu → 1 vật liệu tự sáng, 1 draw call cả cảnh */
const SILK = '#bf6a22';
const OILPAPER = SILK;
const PAPER = SILK;
const BRONZE = '#8a6a3a';
const TASSEL = '#a8322a';
const FLAME = SILK; // ngọn lửa nhỏ chung vật liệu lòng đèn (1 draw call)

/** Chóp cụt lục giác (mũ / đế đèn): đáy `r0`, đỉnh `r1`, cao `h`, tâm đáy ở (x, y, z). */
function hexCap(g: THREE.Object3D, r0: number, r1: number, h: number, color: string, x: number, y: number, z: number): void {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r1, r0, h, 6), lambert(color));
  m.position.set(x, y + h / 2, z);
  g.add(m);
}

/** Lồng lục giác: mặt giấy / lụa tự sáng `face`, 6 cột góc + vành trên dưới gỗ tối; tâm (x, cy, z), bán kính `r`, cao `h`. */
function hexCage(g: THREE.Object3D, x: number, cy: number, z: number, r: number, h: number, face: string, wood: string): void {
  const body = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 6, 1, true), lampMaterial(face));
  body.position.set(x, cy, z);
  g.add(body);
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 3; // góc lăng trụ 6 cạnh của CylinderGeometry
    g.add(box(0.035, h + 0.02, 0.035, wood, x + Math.sin(a) * r, cy, z + Math.cos(a) * r));
  }
  for (const s of [-1, 1]) hexCap(g, r + 0.025, r + 0.025, 0.035, wood, x, cy + (s * h) / 2 - 0.0175, z);
}

/** Cung đăng cỡ 1 cao bao nhiêu từ móc tới mép dưới tua (m, chưa kể dây `drop`). */
export const LANTERN_H = 1.18;

/**
 * Cung đăng 宫灯 treo trần: móc gỗ + dây từ `yTop`, mũ lục giác xoè, lồng lục giác mặt lụa vàng tự sáng, đế, tua đỏ giữa +
 * 3 tua góc; `scale` thu cả đèn (không thu dây). Quầng sàn bán kính `pool` ở `floor`. (`style` giữ chữ ký cũ.) Mép dưới =
 * `yTop − drop − LANTERN_H · scale` — trong lòng gian phải ≥ sàn + `LAMP_CLEAR` (V-312).
 */
export function hangingLantern(g: THREE.Object3D, lights: LocalLight[], x: number, yTop: number, z: number, floor: number, _style: Style, drop = 0.7, pool = 2.2, scale = 1): void {
  const q = scale;
  const r = 0.27 * q;
  const h = 0.56 * q;
  const cy = yTop - drop - 0.2 * q - h / 2;
  g.add(box(0.07, 0.07, 0.24, WOOD_DARK, x, yTop - 0.04, z)); // móc gỗ dưới xà
  g.add(box(0.02, drop, 0.02, CORD, x, yTop - drop / 2, z));
  hexCap(g, r + 0.1 * q, 0.06 * q, 0.2 * q, WOOD, x, cy + h / 2, z); // mũ xoè
  hexCage(g, x, cy, z, r, h, SILK, WOOD);
  hexCap(g, 0.08 * q, r + 0.06 * q, 0.1 * q, WOOD, x, cy - h / 2 - 0.1 * q, z); // đế
  g.add(box(0.05 * q, 0.3 * q, 0.05 * q, TASSEL, x, cy - h / 2 - 0.27 * q, z));
  for (let i = 0; i < 6; i += 2) {
    const a = (i * Math.PI) / 3;
    g.add(box(0.03 * q, 0.2 * q, 0.03 * q, TASSEL, x + Math.sin(a) * (r + 0.08 * q), cy + h / 2 - 0.05 * q, z + Math.cos(a) * (r + 0.08 * q)));
  }
  lights.push({ x, y: cy, z, pool: { y: floor, r: pool }, hang: yTop - drop - LANTERN_H * q });
}

const gauzeBody = new THREE.SphereGeometry(0.26, 10, 7);
const ribRing = new THREE.CylinderGeometry(1, 1, 1, 10, 1, true);

/** Sa đăng 纱灯 treo hiên: thân tròn dẹt giấy dầu vàng cam tự sáng, 3 vòng nan tre, miệng gỗ trên dưới, tua đỏ. */
export function gauzeLantern(g: THREE.Object3D, lights: LocalLight[], x: number, yTop: number, z: number, floor: number, drop = 0.3, pool = 1.8, scale = 1): void {
  const R = 0.26 * scale;
  const cy = yTop - drop - R * 0.9;
  g.add(box(0.02, drop, 0.02, CORD, x, yTop - drop / 2, z));
  const body = new THREE.Mesh(gauzeBody, lampMaterial(OILPAPER));
  body.scale.set(scale, 0.88 * scale, scale);
  body.position.set(x, cy, z);
  g.add(body);
  for (const f of [-0.45, 0, 0.45]) {
    const rr = R * Math.sqrt(1 - f * f) + 0.006;
    const ring = new THREE.Mesh(ribRing, lambert(WOOD_DARK));
    ring.scale.set(rr, 0.018, rr);
    ring.position.set(x, cy + f * R * 0.88, z);
    g.add(ring);
  }
  for (const s of [-1, 1]) hexCap(g, R * 0.45, R * 0.45, 0.08 * scale, WOOD, x, cy + s * R * 0.86 - 0.04 * scale, z);
  g.add(box(0.04, 0.22 * scale, 0.04, TASSEL, x, cy - R * 0.9 - 0.15 * scale, z));
  lights.push({ x, y: cy, z, pool: { y: floor, r: pool }, hang: cy - R * 0.9 - 0.26 * scale });
}

/**
 * Đèn lồng đứng trên giá gỗ (落地灯): chân chữ thập + 4 tai chéo, trụ có đốt, khay, lồng lục giác mặt giấy vàng tự sáng,
 * mũ chóp cụt có núm; cao ~1,7 m. Va chạm: hộp 0,6 × 0,6 do bên gọi thêm.
 */
export function standingLamp(g: THREE.Object3D, lights: LocalLight[], x: number, floor: number, z: number, pool = 1.8): void {
  const L = 0.62;
  g.add(box(L, 0.07, 0.08, WOOD_DARK, x, floor + 0.035, z));
  g.add(box(0.08, 0.07, L, WOOD_DARK, x, floor + 0.035, z));
  for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    const t = box(0.04, 0.16, 0.04, WOOD_DARK, x + dx * 0.09, floor + 0.13, z + dz * 0.09); // tai đỡ chéo
    t.rotation.set(dz * 0.6, 0, -dx * 0.6);
    g.add(t);
  }
  g.add(column(0.045, 1.0, WOOD, x, floor + 0.07, z, 6));
  for (const yy of [0.35, 0.8]) g.add(column(0.065, 0.06, WOOD_DARK, x, floor + yy, z, 6)); // đốt chạm
  hexCap(g, 0.16, 0.2, 0.05, WOOD_DARK, x, floor + 1.07, z); // khay
  const h = 0.45;
  const cy = floor + 1.12 + h / 2;
  hexCage(g, x, cy, z, 0.21, h, PAPER, WOOD_DARK);
  hexCap(g, 0.27, 0.05, 0.12, WOOD, x, cy + h / 2, z);
  g.add(column(0.035, 0.07, WOOD_DARK, x, cy + h / 2 + 0.12, z, 6)); // núm
  lights.push({ x, y: cy, z, pool: { y: floor, r: pool } });
}

/**
 * Đèn dầu trên cây đèn 灯台 đặt mặt bàn cao `top`: đế đồng, thân, đĩa hứng, đĩa dầu nông, ngọn lửa nhỏ tự sáng. `shade`:
 * thêm chụp lục giác giấy (thư phòng — kỵ lửa). Quầng sàn ở `floor`.
 */
export function tableLamp(g: THREE.Object3D, lights: LocalLight[], x: number, top: number, z: number, floor: number, pool = 1.4, shade = false): void {
  g.add(column(0.1, 0.03, BRONZE, x, top, z, 8));
  g.add(column(0.022, 0.24, BRONZE, x, top + 0.03, z, 6));
  g.add(column(0.075, 0.015, BRONZE, x, top + 0.13, z, 8)); // đĩa hứng
  g.add(column(0.07, 0.025, BRONZE, x, top + 0.27, z, 8)); // đĩa dầu
  const fy = top + 0.3;
  if (shade) hexCage(g, x, fy + 0.06, z, 0.1, 0.16, PAPER, WOOD_DARK);
  else {
    const flame = new THREE.Mesh(new THREE.ConeGeometry(0.022, 0.08, 6), lampMaterial(FLAME));
    flame.position.set(x + 0.03, fy + 0.04, z);
    g.add(flame);
  }
  lights.push({ x, y: fy + 0.05, z, pool: { y: floor, r: pool } });
}
