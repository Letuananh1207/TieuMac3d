/**
 * Đồ bày trong gian nhà vào được (V-307 — nội thất bớt sơ sài): tranh treo vách, bình phong, chậu cây, mành trúc, khăn
 * trải bàn, thảm / chiếu, tủ ấm chén, lò than ấm nước, chồng sách, giá cuộn, giá bút. Khối low-poly màu đồ vật (như
 * `noi_that.ts`, `do_pho.ts`), gộp chung với cảnh ở `mergeStatic` / `mergeSoft` — thêm tam giác, gần như không thêm draw call.
 * Tranh chỉ là sơn thuỷ (núi, nước) — không chữ (R-HUD-4). Toạ độ theo nhóm `g`; vật cản do bên gọi khai (hàm trả hộp).
 */
import * as THREE from 'three';
import { lambert } from '../materials';
import { box, column } from './hinh';
import { paintingPlane, type Motif } from './tranh_thuy_mac';
import type { LocalBox } from './noi_that';

const WOOD = '#3a2418';
const WOOD_MID = '#6b4a2e';
const PAPER = '#efe2c2';
const INK = ['#5d6f66', '#7d8f84', '#9fae9f'];
const BAMBOO = '#c9a86a';
const BAMBOO_DARK = '#9c7c44';
const POT = '#7a4a34';
const LEAF = ['#4f7a3e', '#5f8f48', '#3f6a34'];
const CUP = '#f3e6c8';
const TEAPOT = '#5a3a2a';
const CELADON = '#8fb3a0';
const IRON = '#2c2a28';
const EMBER = '#c8562a';
const SPINES = ['#8fa6b8', '#c9a57a', '#a8b89a', '#d9cbb0', '#9c6b5a'];
const SCROLL = '#e6d6b0';
const SCROLL_END = '#7a3b2c';

/** Hướng mặt tranh / vật sát tường: 'z' = mặt nhìn +z (treo tường sau), '-x' / 'x' = treo tường bên. */
type Face = 'z' | 'x' | '-x' | '-z';

const FACE_ROT: Record<Face, number> = { z: 0, '-z': Math.PI, x: Math.PI / 2, '-x': -Math.PI / 2 };

/**
 * Tranh thuỷ mặc treo vách (V-307 vòng 2 — ảnh vẽ bằng code `tranh_thuy_mac.ts`, không chữ R-HUD-4): `khung` = khung gỗ
 * bốn cạnh; `cuon` = cuộn treo có trục gỗ trên / dưới (đầu trục núm), dây treo tam giác lên đinh. `motif` thiếu: theo chỗ đặt
 * (tranh ngang `w` > `h` lấy ô ngang).
 */
export function painting(g: THREE.Object3D, face: Face, x: number, y: number, z: number, w = 1.1, h = 1.5, kind: 'khung' | 'cuon' = 'khung', motif?: Motif): void {
  const wide = w > h;
  const pick = Math.abs(Math.round(x * 3 + z * 7));
  const m: Motif = motif ?? ((wide ? 4 + (pick % 2) : pick % 4) as Motif);
  const grp = new THREE.Group();
  grp.position.set(x, y, z);
  grp.rotation.y = FACE_ROT[face];
  const plane = paintingPlane(w, h, m);
  plane.position.z = 0.05;
  grp.add(plane);
  if (kind === 'khung') {
    grp.add(box(w + 0.12, h + 0.12, 0.04, WOOD, 0, 0, 0.02)); // lưng
    for (const s of [-1, 1]) {
      grp.add(box(w + 0.12, 0.06, 0.06, WOOD, 0, (s * (h + 0.06)) / 2, 0.05));
      grp.add(box(0.06, h + 0.12, 0.06, WOOD, (s * (w + 0.06)) / 2, 0, 0.05));
    }
  } else {
    for (const s of [-1, 1]) {
      const rod = new THREE.Mesh(new THREE.CylinderGeometry(s > 0 ? 0.025 : 0.035, s > 0 ? 0.025 : 0.035, w + (s > 0 ? 0.08 : 0.16), 8), lambert(s > 0 ? WOOD_MID : WOOD));
      rod.rotation.z = Math.PI / 2;
      rod.position.set(0, (s * h) / 2 + s * 0.02, 0.06);
      grp.add(rod);
      if (s < 0) for (const e of [-1, 1]) grp.add(box(0.05, 0.08, 0.08, SCROLL_END, (e * (w + 0.2)) / 2, -h / 2 - 0.02, 0.06)); // núm trục dưới
    }
    // dây treo hình tam giác từ hai đầu trục trên lên đinh
    const top = h / 2 + 0.02;
    const peak = top + 0.28;
    for (const e of [-1, 1]) {
      const len = Math.hypot(w / 2, peak - top);
      const cord = box(0.012, len, 0.012, '#3e2e24', (e * w) / 4, (top + peak) / 2, 0.06);
      cord.rotation.z = e * Math.atan2(w / 2, peak - top);
      grp.add(cord);
    }
  }
  g.add(grp);
}

/** Bình phong gấp 4 tấm dài theo trục `alongX` (true = dọc x), tâm (x, z) trên sàn `y`. Trả hộp va chạm. */
export function foldingScreen(g: THREE.Object3D, x: number, z: number, y: number, alongX: boolean, len = 2.4, h = 1.8): LocalBox {
  const n = 4;
  const pw = len / n;
  for (let i = 0; i < n; i++) {
    const u = -len / 2 + pw * (i + 0.5);
    const zig = (i % 2 ? 1 : -1) * 0.08;
    const [px, pz] = alongX ? [x + u, z + zig] : [x + zig, z + u];
    g.add(alongX ? box(pw - 0.02, h, 0.06, WOOD_MID, px, y + h / 2 + 0.08, pz) : box(0.06, h, pw - 0.02, WOOD_MID, px, y + h / 2 + 0.08, pz));
    g.add(alongX ? box(pw - 0.14, h - 0.3, 0.08, PAPER, px, y + h / 2 + 0.08, pz) : box(0.08, h - 0.3, pw - 0.14, PAPER, px, y + h / 2 + 0.08, pz));
    // cành trúc mực trên giấy
    g.add(alongX ? box(0.03, h * 0.55, 0.1, INK[i % 3], px - pw * 0.15, y + h * 0.5, pz) : box(0.1, h * 0.55, 0.03, INK[i % 3], px, y + h * 0.5, pz - pw * 0.15));
  }
  return alongX ? { x, z, w: len + 0.1, d: 0.4 } : { x, z, w: 0.4, d: len + 0.1 };
}

const leafGeo = new THREE.IcosahedronGeometry(1, 0);

/** Chậu cây: chậu gốm + tán lá ba khối (cây cảnh / trúc lùn) cao ~1,3 m. Trả hộp va chạm. */
export function pottedPlant(g: THREE.Object3D, x: number, z: number, y: number, tall = 1.3): LocalBox {
  g.add(column(0.32, 0.45, POT, x, y, z, 8));
  g.add(column(0.34, 0.06, WOOD, x, y + 0.42, z, 8));
  g.add(column(0.04, tall * 0.5, LEAF[2], x, y + 0.45, z, 5));
  const tops: [number, number, number, number][] = [
    [0, tall * 0.75, 0, 0.42],
    [0.16, tall * 0.92, 0.1, 0.3],
    [-0.14, tall * 1.02, -0.08, 0.26],
  ];
  tops.forEach(([dx, dy, dz, r], i) => {
    const m = new THREE.Mesh(leafGeo, lambert(LEAF[i % LEAF.length]));
    m.scale.set(r, r * 0.85, r);
    m.rotation.y = i * 0.7;
    m.position.set(x + dx, y + dy, z + dz);
    g.add(m);
  });
  return { x, z, w: 0.75, d: 0.75 };
}

/** Mành trúc cuộn nửa chừng treo dưới xà: rộng `w` dọc x, từ `yTop` xuống `drop` m, tại z. */
export function bambooBlind(g: THREE.Object3D, x: number, z: number, yTop: number, w: number, drop: number): void {
  g.add(box(w, drop, 0.03, BAMBOO, x, yTop - drop / 2, z));
  // nan + ống cuộn dài hơn tấm mành 1–2 cm mỗi đầu (V-314: đầu trùng mặt → chớp)
  for (let i = 1; i < 6; i++) g.add(box(w + 0.02, 0.025, 0.04, BAMBOO_DARK, x, yTop - (drop * i) / 6, z));
  const roll = column(0.06, w + 0.04, BAMBOO_DARK, 0, 0, 0, 6); // ống cuộn
  roll.rotation.z = Math.PI / 2;
  roll.position.set(x, yTop - drop, z);
  g.add(roll);
  for (const s of [-1, 1]) g.add(box(0.02, drop + 0.09, 0.05, '#8a3b2c', x + s * w * 0.3, yTop - drop / 2 - 0.055, z + 0.02)); // dây buộc (đỉnh thấp hơn mép mành 1 cm)
}

/** Khăn trải bàn: dải vải chạy giữa mặt bàn vuông cạnh `w`, thõng hai đầu. Mặt bàn ở `top`. */
export function tableRunner(g: THREE.Object3D, x: number, z: number, top: number, w: number, color = '#8a3b2c'): void {
  g.add(box(w * 0.38, 0.012, w + 0.04, color, x, top + 0.006, z));
  for (const s of [-1, 1]) g.add(box(w * 0.38, 0.2, 0.012, color, x, top - 0.09, z + s * (w / 2 + 0.02)));
}

/** Mặt trên viền thảm / lòng thảm cao hơn sàn (m) — V-314: các mặt ngang cách nhau ≥ 1 cm (dưới 1 cm chớp khi nhìn xa). */
export const RUG_BORDER_TOP = 0.012;
export const RUG_TOP = 0.024;

/** Thảm / chiếu sàn `w` × `d` có viền, nằm trên sàn `y`. */
export function rug(g: THREE.Object3D, x: number, z: number, y: number, w: number, d: number, color: string, border: string): void {
  // đáy nhấc 4 / 8 mm: không trùng mặt sàn, đáy đồ đặt trên sàn hay đáy nhau
  g.add(box(w, RUG_BORDER_TOP - 0.004, d, border, x, y + (RUG_BORDER_TOP + 0.004) / 2, z));
  g.add(box(w - 0.24, RUG_TOP - 0.008, d - 0.24, color, x, y + (RUG_TOP + 0.008) / 2, z));
}

/** Tủ ấm chén sát tường sau (mặt nhìn +z): khung gỗ 3 tầng, ấm + chén + bình men ngọc. Trả hộp va chạm. */
export function teaCabinet(g: THREE.Object3D, x: number, z: number, y: number, len = 1.6): LocalBox {
  const H = 1.9;
  const D = 0.4;
  g.add(box(len, H, 0.05, WOOD, x, y + H / 2, z - D / 2 + 0.025));
  for (const s of [-1, 1]) g.add(box(0.06, H, D, WOOD, x + s * (len / 2 - 0.03), y + H / 2, z));
  for (let i = 0; i < 4; i++) g.add(box(len, 0.05, D, WOOD, x, y + 0.08 + i * 0.6, z));
  for (let row = 0; row < 3; row++) {
    const yy = y + 0.105 + row * 0.6;
    const n = 4;
    for (let i = 0; i < n; i++) {
      const px = x - len / 2 + 0.25 + (i * (len - 0.5)) / (n - 1);
      const kind = (row + i) % 3;
      if (kind === 0) g.add(column(0.11, 0.18, TEAPOT, px, yy, z, 8));
      else if (kind === 1) for (const dx of [-0.08, 0.08]) g.add(column(0.05, 0.07, CUP, px + dx, yy, z, 6));
      else g.add(column(0.08, 0.3, CELADON, px, yy, z, 8));
    }
  }
  return { x, z, w: len + 0.1, d: D + 0.1 };
}

/** Lò than nhỏ + ấm nước đặt trên mặt quầy `top`: lò sắt tròn, than hồng, ấm đồng. */
export function brazierKettle(g: THREE.Object3D, x: number, z: number, top: number): void {
  g.add(column(0.2, 0.24, IRON, x, top, z, 8));
  g.add(column(0.17, 0.03, EMBER, x, top + 0.24, z, 8));
  g.add(column(0.15, 0.18, '#9a6a3a', x, top + 0.27, z, 8));
  g.add(column(0.05, 0.06, '#9a6a3a', x, top + 0.45, z, 6));
  g.add(box(0.18, 0.04, 0.04, '#9a6a3a', x + 0.2, top + 0.38, z)); // vòi
}

/** Chồng sách `n` cuốn, mỗi cuốn lệch nhẹ, đặt ở (x, z) trên mặt `y`. */
export function bookStack(g: THREE.Object3D, x: number, z: number, y: number, n = 4, seed = 0): void {
  let yy = y;
  for (let i = 0; i < n; i++) {
    const t = 0.06 + ((seed + i) % 3) * 0.015;
    const m = box(0.42 - (i % 2) * 0.05, t, 0.3, SPINES[(seed + i) % SPINES.length], x, yy + t / 2, z);
    m.rotation.y = ((seed + i) % 4) * 0.12 - 0.18;
    g.add(m);
    yy += t;
  }
}

/** Giá cuộn (kệ ô vuông cắm cuộn thư): khung gỗ 3 × 3 ô, mỗi ô 2–3 cuộn giấy đầu son. Mặt nhìn +z (`alongX`) / −x. Trả hộp va chạm. */
export function scrollRack(g: THREE.Object3D, x: number, z: number, y: number, w = 1.3, alongX = true): LocalBox {
  const H = 1.5;
  const D = 0.45;
  const add = (dx: number, yy: number, dz: number, bw: number, bh: number, bd: number, color: string): void => {
    g.add(alongX ? box(bw, bh, bd, color, x + dx, yy, z + dz) : box(bd, bh, bw, color, x - dz, yy, z + dx)); // dọc z: lưng về +x (sát tường phải)
  };
  add(0, y + H / 2, -D / 2 + 0.02, w, H, 0.04, WOOD);
  for (let i = 0; i <= 3; i++) add(-w / 2 + (i * w) / 3, y + H / 2, 0, 0.05, H, D, WOOD);
  for (let j = 0; j <= 3; j++) add(0, y + 0.05 + (j * (H - 0.1)) / 3, 0, w, 0.04, D, WOOD);
  const cell = w / 3;
  for (let i = 0; i < 3; i++) {
    for (let j = 0; j < 3; j++) {
      const cx = -w / 2 + cell * (i + 0.5);
      const cy = y + 0.12 + (j * (H - 0.1)) / 3;
      const n = 2 + ((i + j) % 2);
      for (let k = 0; k < n; k++) {
        const ox = cx + (k - (n - 1) / 2) * 0.12;
        const oy = cy + (k % 2) * 0.1;
        // cuộn nằm ngang, trục theo chiều sâu kệ; đầu son nhìn ra mặt kệ
        const m = column(0.05, D - 0.06, SCROLL, 0, 0, 0, 6);
        if (alongX) {
          m.rotation.x = Math.PI / 2;
          m.position.set(x + ox, oy, z);
          g.add(m, box(0.11, 0.11, 0.03, SCROLL_END, x + ox, oy, z + D / 2 - 0.02));
        } else {
          m.rotation.z = Math.PI / 2;
          m.position.set(x, oy, z + ox);
          g.add(m, box(0.03, 0.11, 0.11, SCROLL_END, x - D / 2 + 0.02, oy, z + ox));
        }
      }
    }
  }
  return alongX ? { x, z, w: w + 0.1, d: D + 0.1 } : { x, z, w: D + 0.1, d: w + 0.1 };
}

/**
 * Bình gốm cao: `mai` = cắm cành mai (nhánh mực + nụ hồng) — đặt trên quầy / án; `cuon` = ống cắm cuộn thư (bình sát đất).
 * Trả hộp va chạm (bình đặt sàn).
 */
export function vase(g: THREE.Object3D, x: number, z: number, y: number, kind: 'mai' | 'cuon', scale = 1): LocalBox {
  const k = scale;
  g.add(column(0.11 * k, 0.08 * k, CELADON, x, y, z, 10));
  g.add(column(0.17 * k, 0.3 * k, CELADON, x, y + 0.08 * k, z, 10));
  g.add(column(0.08 * k, 0.16 * k, CELADON, x, y + 0.38 * k, z, 10));
  g.add(column(0.1 * k, 0.04 * k, '#6f9a86', x, y + 0.54 * k, z, 10));
  const top = y + 0.56 * k;
  if (kind === 'mai') {
    const twigs: [number, number, number, number][] = [
      [0.25, 0.65, 0.1, -0.35],
      [-0.18, 0.5, -0.05, 0.4],
      [0.05, 0.8, 0.12, 0.05],
    ];
    for (const [dx, h, dz, tilt] of twigs) {
      const t = box(0.025 * k, h * k, 0.025 * k, '#3e2e24', x + (dx * k) / 2, top + (h * k) / 2, z + (dz * k) / 2);
      t.rotation.z = tilt;
      g.add(t);
      for (const f of [0.55, 0.8, 1]) {
        const bx = x + dx * k * f * 0.9;
        g.add(box(0.06 * k, 0.06 * k, 0.06 * k, '#d9606a', bx, top + h * k * f * 0.95, z + dz * k * f));
      }
    }
  } else {
    for (const [dx, dz, h] of [[-0.06, 0, 0.5], [0.05, 0.04, 0.6], [0.02, -0.06, 0.45], [-0.02, 0.07, 0.55]] as const) {
      const r = column(0.035 * k, h * k, SCROLL, x + dx * k, top - 0.25 * k, z + dz * k, 6);
      r.rotation.z = dx * 1.5;
      g.add(r);
      g.add(box(0.07 * k, 0.03 * k, 0.07 * k, SCROLL_END, x + dx * k * 1.6, top - 0.25 * k + h * k, z + dz * k));
    }
  }
  return { x, z, w: 0.45 * k, d: 0.45 * k };
}

/** Giá bút + nghiên mực + giấy chặn trên mặt bàn `top` (án thầy / bàn đọc). */
export function brushSet(g: THREE.Object3D, x: number, z: number, top: number): void {
  g.add(box(0.36, 0.03, 0.08, WOOD, x, top + 0.2, z)); // thanh giá
  for (const s of [-1, 1]) g.add(box(0.03, 0.2, 0.06, WOOD, x + s * 0.17, top + 0.1, z));
  for (let i = 0; i < 4; i++) g.add(box(0.015, 0.24, 0.015, i % 2 ? '#c9a57a' : '#3a2418', x - 0.12 + i * 0.08, top + 0.1, z + 0.03));
  g.add(box(0.2, 0.04, 0.14, IRON, x + 0.32, top + 0.02, z + 0.05)); // nghiên
  g.add(box(0.4, 0.008, 0.28, PAPER, x - 0.05, top + 0.004, z + 0.25)); // giấy
}
