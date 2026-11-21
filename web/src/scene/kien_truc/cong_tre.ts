/**
 * Cổng tre mái rơm (kiểu cổng `tre` — thiết kế 2026-11-21.39, `design/concept/cong-nong-trai/cong-tre-mai-rom.png`): hai cột tre
 * to buộc thừng, xà ngang + thanh chống chéo, mái rơm nhỏ hai mái trên đỉnh, hai cánh tre đan mở ra mặt ngoài (+z cục bộ).
 * Chỉ phần tre / rơm — mảng tường vôi hai bên + biển gỗ treo do `tuong.ts` dựng. Dựng theo trục x cục bộ, đáy y = 0.
 */
import * as THREE from 'three';
import { lambert } from '../materials';
import { box, prism } from './hinh';

/** Đỉnh cột tre (m) — cao hơn hẳn nhân vật 2,1 m (ảnh mẫu ~3,5 m). */
export const TRE_TOP = 3.5;
/** Tâm xà ngang (m) — biển gỗ treo dưới xà. */
export const TRE_BEAM = 3.0;
/** Bán kính cột tre. */
export const POST_R = 0.16;
/** Màu tre / mắt tre / rơm / thừng theo ảnh mẫu. */
const TRE = '#a98236';
const MAT_TRE = '#8a6a2c';
const ROM = '#a8793a';
const THUNG = '#8a6a44';
const DAN = '#9c7638';

/** Nửa lối đi ở mặt đất của cổng tre rộng `width` (trừ cột). */
export const treOpening = (width: number): number => width / 2 - POST_R - 0.05;

/** Ống tre nằm ngang theo x, tâm (x, y, z), dài `len`. */
function pole(len: number, r: number, x: number, y: number, z: number, color = TRE): THREE.Mesh {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, 8), lambert(color));
  m.rotation.z = Math.PI / 2;
  m.position.set(x, y, z);
  return m;
}

/** Vòng đứng quanh cột (mắt tre, thừng buộc), tâm (x, y). */
function band(r: number, h: number, x: number, y: number, color: string): THREE.Mesh {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 8), lambert(color));
  m.position.set(x, y, 0);
  return m;
}

/** Phần tre + rơm của cổng lối nửa rộng `o`, tường dày `t`. */
export function treGateParts(o: number, t: number): THREE.Group {
  const g = new THREE.Group();
  const px = o + POST_R;
  for (const s of [-1, 1]) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(POST_R, POST_R * 1.1, TRE_TOP, 8), lambert(TRE));
    post.position.set(s * px, TRE_TOP / 2, 0);
    g.add(post);
    // mắt tre + hai vòng thừng buộc
    for (const y of [0.9, 1.9, 2.7]) g.add(band(POST_R + 0.015, 0.03, s * px, y, MAT_TRE));
    for (const y of [TRE_BEAM - 0.12, TRE_BEAM + 0.12]) g.add(band(POST_R + 0.03, 0.06, s * px, y, THUNG));
    // thanh chống chéo cột → xà
    const brace = pole(0.95, 0.065, s * (px - 0.36), TRE_BEAM - 0.33, 0);
    brace.rotation.z = Math.PI / 2 + s * 0.75;
    g.add(brace);
    // cánh tre đan mở ra mặt ngoài, bản lề ở cột
    const leaf = new THREE.Group();
    const lw = o - 0.05;
    leaf.add(box(lw, 1.7, 0.06, DAN, (-s * lw) / 2, 0.95, 0));
    for (const y of [0.15, 0.95, 1.75]) leaf.add(box(lw + 0.04, 0.07, 0.09, TRE, (-s * lw) / 2, y, 0));
    for (const x of [0.06, lw - 0.06]) leaf.add(box(0.07, 1.75, 0.09, TRE, -s * x, 0.95, 0));
    leaf.position.set(s * o, 0, t / 2 - 0.05);
    leaf.rotation.y = s * 1.25; // mở gần áp tường ngoài (~72°)
    g.add(leaf);
  }
  g.add(pole(2 * px + 0.5, 0.1, 0, TRE_BEAM, 0)); // xà ngang
  g.add(pole(2 * px + 0.7, 0.09, 0, TRE_TOP - 0.02, 0)); // xà đỉnh đỡ mái
  const roof = new THREE.Mesh(prism(2 * px + 1.5, t + 1.9, 0.9), lambert(ROM)); // mái rơm chìa rộng như ảnh mẫu
  roof.position.y = TRE_TOP;
  g.add(roof, pole(2 * px + 1.7, 0.08, 0, TRE_TOP + 0.9, 0)); // ống tre nóc mái
  return g;
}

/**
 * Hai dây vàng treo hoành phi rộng `w` (tâm y, cao `h`) từ xà xuống mép trên biển, mỗi dây một nút thắt (thiết kế
 * 2026-11-22.3). Dây đặt như ảnh concept: cách tâm 0,26 × rộng.
 */
export function treSignRopes(w: number, y: number, h: number, z: number, color: string): THREE.Group {
  const g = new THREE.Group();
  const top = y + h / 2;
  const len = TRE_BEAM - top;
  if (len <= 0.02) return g;
  for (const s of [-1, 1]) {
    const x = s * w * 0.26;
    const r = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, len, 5), lambert(color));
    r.position.set(x, top + len / 2, z);
    const knot = new THREE.Mesh(new THREE.SphereGeometry(0.045, 6, 4), lambert(color));
    knot.scale.set(1.5, 0.8, 0.8); // nút thắt dẹt kiểu nơ
    knot.position.set(x, top + Math.min(0.14, len * 0.45), z);
    g.add(r, knot);
  }
  return g;
}
