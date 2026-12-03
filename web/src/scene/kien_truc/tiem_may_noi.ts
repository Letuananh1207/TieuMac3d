/**
 * Nội thất Tiệm may (`tiem_may.ts`, concept `design/concept/tiem-may/trong-tiem.png`): quầy gỗ dài giữa phòng với **sách mẫu mở**
 * (chỗ chọn đồ — màn sách mẫu chờ thiết kế, phiếu `2026-11-22-sach-mau-trang-phuc.md`), bàn tính, thước dây, ấm trà; bà thợ may
 * đứng sau quầy (`TIEM_MAY_OWNER`); **gương đứng** khung gỗ chạm bên phải; **rèm phòng thử** đỏ son góc trái sau; kệ vải gấp sát
 * tường trái; hai ma-nơ-canh; sào áo treo trần góc phải sau; tủ thấp + giỏ chỉ sau quầy; ghế đẩu, giỏ chỉ góc trước trái.
 * Toạ độ nhà (mặt trước +z), sàn ở `room.y`. Đồ đạc tĩnh — gộp chung cảnh (màu theo đỉnh).
 */
import type * as THREE from 'three';
import type { Style } from './chi_tiet';
import { box, column, windowBox } from './hinh';
import type { LocalBox } from './noi_that';

/** Màu áo treo / áo người mẫu (xoay vòng — không ngẫu nhiên). */
export const ROBES = ['#e8dcc0', '#5f8f9a', '#c0623a', '#6f9a6a', '#3e5f8a', '#8a4a5a', '#d9a35a'];
/** Màu đồ vật (như màu đồ đạc `noi_that.ts`). */
const WOOD = '#8a5a3c';
const WOOD_TOP = '#a8744c';
const WOOD_DARK = '#5a3a26';
const CURTAIN = '#a8322a';
const MIRROR = '#cfdde2';
const PAGE = '#f3ead6';
const COVER = '#8c2f2a';
const BRASS = '#b08a4a';
const CERAMIC = '#d8d0b8';
const TAPE = '#e0c060';
const CLOTH = ['#3e5f8a', '#d9a35a', '#6f9a6a', '#a8322a', '#7a5a8a', '#c98a9a'];
const WICKER = '#b8925a';
const PAPER = '#f6e6bc';

/** Chỗ bà thợ may đứng sau quầy (toạ độ nhà, mặt nhìn +z) — đặc tả NPC `tho-may` khớp chỗ này. */
export const TIEM_MAY_OWNER = { x: 0, z: -2.0 };

/** Phòng trong tường: nửa rộng `hx`, mặt trong tường sau `zb`, mặt tiền `zf`, mặt sàn `y`. */
export interface TiemMayRoom {
  hx: number;
  zb: number;
  zf: number;
  y: number;
}

/** Áo treo trên móc: vai ở `yTop`, mặt nhìn +z; `depth` dày. Lệch z nhẹ theo x để áo chồng mép không chớp mặt. */
export function addRobe(g: THREE.Object3D, x: number, yTop: number, z: number, color: string, depth: number, stagger?: number): void {
  const dz = stagger ?? (((x * 7.3) % 1) + 1) % 1 * 0.04;
  const dy = stagger ? stagger * 0.8 : 0; // áo so le: vai lệch cao 1 cm (mặt trên vai không trùng nhau)
  g.add(box(0.03, 0.1, 0.03, WOOD_DARK, x, yTop + 0.02, z)); // móc: đỉnh nằm trong sào (không trùng mặt trên sào)
  g.add(box(0.5, 0.16, depth, color, x, yTop - 0.1 - dy, z + dz));
  g.add(box(0.38, 0.92, depth, color, x, yTop - 0.62 - dy, z + dz));
  g.add(box(0.4, 0.08, depth + 0.04, '#7a3a2a', x, yTop - 0.5 - dy, z + dz)); // đai lưng (nhô 2 cm mỗi mặt — không trùng mặt chân sào)
}

/** Ma-nơ-canh gỗ mặc áo (`robe`) thắt đai (`belt`), chân ở (x, `y0`, z), mặt nhìn +z — cao ≈ 1,7 m. */
export function mannequin(g: THREE.Object3D, x: number, z: number, y0: number, robe: string, belt: string, style: Style): void {
  g.add(column(0.24, 0.05, style.timber, x, y0, z, 10));
  g.add(column(0.035, 0.45, style.timber, x, y0 + 0.05, z, 6));
  g.add(column(0.34, 0.75, robe, x, y0 + 0.3, z, 10)); // vạt áo
  g.add(box(0.5, 0.5, 0.32, robe, x, y0 + 1.25, z)); // thân
  for (const s of [-1, 1]) {
    const sl = box(0.18, 0.62, 0.24, robe, x + s * 0.34, y0 + 1.12, z);
    sl.rotation.z = s * 0.25; // tay áo buông xoè
    g.add(sl);
  }
  g.add(box(0.52, 0.1, 0.34, belt, x, y0 + 1.02, z));
  g.add(box(0.12, 0.42, 0.02, belt, x - 0.06, y0 + 0.8, z + 0.17)); // dải đai buông
  g.add(column(0.07, 0.14, style.timber, x, y0 + 1.5, z, 6)); // cổ
  g.add(column(0.09, 0.1, style.timber, x, y0 + 1.64, z, 8)); // núm đầu
}

/** Quầy + đồ trên quầy (sách mẫu mở, bàn tính, thước dây, ấm trà). */
function counter(g: THREE.Object3D, y: number, cz: number): LocalBox {
  const cw = 3.6;
  const h = 1.0;
  g.add(box(cw, h - 0.08, 0.7, WOOD, 0, y + (h - 0.08) / 2, cz));
  g.add(box(cw + 0.2, 0.08, 0.86, WOOD_TOP, 0, y + h - 0.04, cz));
  for (const f of [-0.375, -0.125, 0.125, 0.375]) g.add(box(0.05, h - 0.25, 0.04, WOOD_DARK, f * cw, y + (h - 0.25) / 2 + 0.05, cz + 0.36));
  const t = y + h;
  // sách mẫu mở: bìa đỏ, hai trang hơi vồng, hình áo vẽ trên trang
  g.add(box(1.0, 0.03, 0.66, COVER, 0, t + 0.015, cz));
  for (const s of [-1, 1]) {
    const p = box(0.46, 0.04, 0.6, PAGE, s * 0.24, t + 0.05, cz);
    p.rotation.z = -s * 0.06;
    g.add(p);
    for (const i of [0, 1]) g.add(box(0.1, 0.012, 0.2, ROBES[(s + 2 + i * 3) % ROBES.length], s * 0.24 + (i - 0.5) * 0.17, t + 0.075 + 0.004 * s, cz - 0.04));
  }
  // bàn tính
  g.add(box(0.5, 0.05, 0.26, WOOD_DARK, 1.15, t + 0.025, cz - 0.05));
  for (const r of [-0.06, 0.02, 0.08]) g.add(box(0.44, 0.04, 0.03, BRASS, 1.15, t + 0.06, cz - 0.05 + r));
  // thước dây cuộn
  g.add(column(0.08, 0.05, TAPE, -0.7, t, cz + 0.18, 10));
  // ấm trà + chén trên khay
  g.add(column(0.22, 0.03, WOOD_DARK, -1.25, t, cz - 0.05, 12));
  g.add(column(0.12, 0.17, CERAMIC, -1.3, t + 0.03, cz - 0.08, 10));
  g.add(column(0.05, 0.06, CERAMIC, -1.1, t + 0.03, cz + 0.05, 8));
  return { x: 0, z: cz, w: cw + 0.2, d: 0.9 };
}

/** Kệ vải gấp sát tường trái: 4 tầng chồng vải gấp nhiều màu + hai hộp trên nóc. Mặt kệ nhìn +x. */
function clothShelf(g: THREE.Object3D, x: number, z: number, len: number, y: number): LocalBox {
  const D = 0.5;
  const H = 2.3;
  g.add(box(0.05, H, len, WOOD_DARK, x - D / 2, y + H / 2, z));
  for (const s of [-1, 1]) g.add(box(D, H, 0.06, WOOD, x, y + H / 2, z + (s * len) / 2));
  for (let i = 0; i < 5; i++) g.add(box(D, 0.05, len, WOOD, x, y + 0.08 + i * 0.55, z));
  for (let row = 0; row < 4; row++) {
    const n = Math.max(2, Math.floor(len / 0.62));
    for (let i = 0; i < n; i++) {
      const zz = z - len / 2 + 0.35 + (i * (len - 0.7)) / Math.max(1, n - 1);
      const stack = 2 + ((row + i) % 2);
      for (let j = 0; j < stack; j++) g.add(box(D - 0.12, 0.11, 0.5, CLOTH[(row * 2 + i + j) % CLOTH.length], x + 0.02, y + 0.16 + row * 0.55 + j * 0.12, zz));
    }
  }
  g.add(box(0.4, 0.3, 0.5, '#5f8f9a', x, y + H + 0.15, z - len / 4));
  g.add(box(0.42, 0.34, 0.6, WOOD_TOP, x, y + H + 0.17, z + len / 4));
  return { x, z, w: D + 0.1, d: len + 0.1 };
}

/** Phòng thử góc trái sau: thanh rèm chữ L ở cao 2,6 m, rèm đỏ son hé mở mặt trước, kín mặt bên. Không vào được. */
function fittingRoom(g: THREE.Object3D, x0: number, z0: number, x1: number, z1: number, y: number): LocalBox {
  const top = y + 2.6;
  const rh = 2.35;
  g.add(box(x1 - x0, 0.05, 0.05, BRASS, (x0 + x1) / 2, top, z1));
  g.add(box(0.05, 0.05, z1 - z0, BRASS, x1, top, (z0 + z1) / 2));
  g.add(column(0.03, 2.6, BRASS, x1, y, z1, 6));
  const w = x1 - x0;
  for (const [a, b] of [[x0, x0 + w * 0.42], [x1 - w * 0.3, x1]]) g.add(box(b - a, rh, 0.08, CURTAIN, (a + b) / 2, top - 0.05 - rh / 2, z1));
  g.add(box(0.08, rh, z1 - z0 - 0.1, CURTAIN, x1, top - 0.05 - rh / 2, (z0 + z1) / 2));
  g.add(box(w - 0.2, 0.02, z1 - z0 - 0.2, '#6a4a3a', (x0 + x1) / 2, y + 0.01, (z0 + z1) / 2)); // thảm trong
  return { x: (x0 + x1) / 2, z: (z0 + z1) / 2, w: w + 0.1, d: z1 - z0 + 0.1 };
}

/** Gương đứng khung gỗ chạm (mặt gương nhìn −x — áp tường phải), chân ở (x, y, z). */
function mirror(g: THREE.Object3D, x: number, z: number, y: number): LocalBox {
  const W = 1.0;
  const H = 2.1;
  for (const s of [-1, 1]) {
    g.add(box(0.1, H, 0.1, WOOD_DARK, x, y + H / 2, z + (s * W) / 2));
    g.add(box(0.5, 0.1, 0.12, WOOD_DARK, x, y + 0.05, z + (s * W) / 2)); // chân
  }
  g.add(box(0.06, H - 0.55, W - 0.08, MIRROR, x - 0.02, y + 0.35 + (H - 0.55) / 2, z));
  g.add(box(0.1, 0.1, W, WOOD_DARK, x, y + 0.32, z));
  g.add(box(0.12, 0.28, W + 0.12, WOOD_DARK, x, y + H, z)); // mũ khung chạm
  g.add(box(0.12, 0.2, 0.36, WOOD_DARK, x, y + H + 0.22, z));
  return { x, z, w: 0.6, d: W + 0.2 };
}

/** Cửa sổ song giấy trên tường sau (mặt trong ở `z`), tâm (x, yc), rộng `w` cao `h` — đêm sáng ấm (R-NGAY-3). */
function backWindow(g: THREE.Object3D, x: number, yc: number, z: number, w: number, h: number): void {
  g.add(windowBox(w, h, 0.04, PAPER, x, yc, z + 0.02));
  g.add(box(w + 0.16, 0.1, 0.08, WOOD_DARK, x, yc + h / 2, z + 0.04));
  g.add(box(w + 0.16, 0.1, 0.08, WOOD_DARK, x, yc - h / 2, z + 0.04));
  for (const f of [-0.5, -0.25, 0, 0.25, 0.5]) g.add(box(0.05, h, 0.06, WOOD_DARK, x + f * w, yc, z + 0.05));
  for (const f of [-1 / 6, 1 / 6]) g.add(box(w, 0.05, 0.06, WOOD_DARK, x, yc + f * h, z + 0.05));
}

/** Dựng nội thất; trả về vật cản (R-VA-3). */
export function addTiemMayInterior(g: THREE.Object3D, room: TiemMayRoom, style: Style): { boxes: LocalBox[]; circles: { x: number; z: number; r: number }[] } {
  const { hx, zb, zf, y } = room;
  const boxes: LocalBox[] = [];
  backWindow(g, -0.4, y + 2.0, zb, 1.8, 1.1);
  boxes.push(counter(g, y, -0.9));
  boxes.push(clothShelf(g, -hx + 0.27, -0.2, 3.0, y));
  boxes.push(fittingRoom(g, -hx, zb, -hx + 1.8, zb + 1.8, y));
  boxes.push(mirror(g, hx - 0.3, 0.7, y));
  // tủ thấp + chồng vải + giỏ chỉ sau quầy (bên phải)
  g.add(box(1.5, 0.9, 0.5, WOOD, 1.2, y + 0.45, zb + 0.3));
  g.add(box(0.5, 0.14, 0.36, CLOTH[4], 0.75, y + 0.97, zb + 0.3));
  g.add(column(0.2, 0.18, WICKER, 1.55, y + 0.9, zb + 0.3, 10));
  for (const [i, c] of CLOTH.slice(0, 3).entries()) g.add(column(0.04, 0.08, c, 1.48 + i * 0.07, y + 1.08, zb + 0.3, 6));
  boxes.push({ x: 1.2, z: zb + 0.3, w: 1.6, d: 0.6 });
  // sào áo treo trần góc phải sau (dây treo + thanh ngang), bốn áo
  const rz = zb + 0.75;
  const top = y + 2.55;
  g.add(box(1.9, 0.06, 0.06, WOOD_DARK, hx - 1.25, top, rz));
  for (const s of [-1, 1]) g.add(box(0.02, 0.9, 0.02, WICKER, hx - 1.25 + s * 0.85, top + 0.45, rz));
  [ROBES[2], ROBES[6], ROBES[4], ROBES[1]].forEach((c, i) => addRobe(g, hx - 1.95 + i * 0.47, top - 0.05, rz, c, 0.06, (i % 2) * 0.015));
  boxes.push({ x: hx - 1.25, z: rz, w: 2.0, d: 0.5 });
  // hai ma-nơ-canh: áo đỏ vàng cạnh quầy trái, áo xanh ngọc cạnh gương
  mannequin(g, -2.55, -1.1, y, '#c0623a', '#d9a35a', style);
  mannequin(g, hx - 1.3, -1.7, y, '#5f8f9a', '#a8322a', style);
  // ghế đẩu + giỏ chỉ góc trước trái
  g.add(column(0.24, 0.06, WOOD_TOP, -2.7, y + 0.44, 0.7, 10));
  for (const [dx, dz] of [[-0.14, -0.14], [0.14, -0.14], [-0.14, 0.14], [0.14, 0.14]]) g.add(box(0.05, 0.44, 0.05, WOOD, -2.7 + dx, y + 0.22, 0.7 + dz));
  g.add(column(0.3, 0.32, WICKER, -hx + 0.55, y, zf - 0.6, 10));
  for (const [i, c] of [CURTAIN, '#3e5f8a', TAPE].entries()) g.add(column(0.06, 0.16, c, -hx + 0.45 + i * 0.1, y + 0.32, zf - 0.6, 6));
  return {
    boxes,
    circles: [
      { x: -2.55, z: -1.1, r: 0.35 },
      { x: hx - 1.3, z: -1.7, r: 0.35 },
      { x: -2.7, z: 0.7, r: 0.28 },
      { x: -hx + 0.55, z: zf - 0.6, r: 0.32 },
    ],
  };
}
