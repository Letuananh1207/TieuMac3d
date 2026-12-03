/**
 * Tiệm may Khởi Nguyên Trấn (`tiem-may`, V-240 — thiết kế 2026-11-22.27, concept `design/concept/tiem-may/a-mat-tien-go.png`,
 * nội thất `trong-tiem.png`): tiệm một tầng mặt tiền gỗ cổ đối xứng, vào được. Nền đá thấp + hiên đá trước (sâu `PORCH`) + bậc
 * giữa; bốn cột son mặt tiền, hai bên cửa là vách song cửa giấy, cửa giữa mở treo **rèm vải chàm ba mảnh**; hoành phi tên trên
 * cửa (`b.title`, chữ Việt — R-HUD-4; không đèn lồng như concept — bớt một draw call); mái yết sơn ngói xám hiên cong (`dungMai`). Trên hiên: hai sào áo treo áo nhiều màu, một
 * ma-nơ-canh áo vàng đất bên trái. Trong (`tiem_may_noi.ts`): quầy + sách mẫu, gương, rèm phòng thử, kệ vải, ma-nơ-canh, sào áo.
 * Mái + mặt tiền mờ khi đứng trong (R-HUD-2), va chạm theo phần (R-VA-3). Toạ độ nhà: mặt trước nhìn +z; `w` mặt tiền, `d` sâu
 * (gồm hiên).
 */
import type * as THREE from 'three';
import type { BuildingSpec } from '../spec';
import { addSign, hk, type Style } from './chi_tiet';
import { hangingLantern, roomWash, tableLamp, type LocalLight } from './den_trong';
import { box, column, windowBox } from './hinh';
import { dungMai } from './mai_giong';
import type { LocalBox } from './noi_that';
import { addRobe, addTiemMayInterior, mannequin, ROBES } from './tiem_may_noi';
import { frontRamp, type Shell } from './vao_trong';

/** Nền đá cao (m), hiên đá trước mặt tiền sâu (m), tường dày. */
const PLAT = 0.4;
export const PORCH = 1.4;
const WALL = 0.22;
/** Cửa giữa: nửa gian cửa (tâm cột trong) và bề ngang lối chừa trong tường. */
const DOOR_BAY = 1.5;
const DOOR = 2.5;
/** Bậc giữa trước hiên: rộng, dài dốc. */
const STEP_W = 3.2;
const RUN = 0.9;
/** Màu đồ vật (như màu đồ đạc `noi_that.ts`): rèm chàm, chân vách gỗ, giấy song. */
const INDIGO = '#3e5f8a';
const PANEL = '#6b3a26';
const PAPER = '#f6e6bc';

/** Vách song cửa giấy một gian, từ `x0` tới `x1`, mặt ở `z`: chân vách gỗ, hai ô song giấy, ô vôi trên. */
function latticeBay(g: THREE.Group, x0: number, x1: number, z: number, y0: number, h: number, style: Style): void {
  const w = x1 - x0;
  const cx = (x0 + x1) / 2;
  const sill = 0.95;
  const winH = Math.min(1.7, h - sill - 0.5);
  g.add(box(w, sill, WALL, PANEL, cx, y0 + sill / 2, z)); // chân vách gỗ
  g.add(box(w, h - sill - winH, WALL, style.wall, cx, y0 + sill + winH + (h - sill - winH) / 2, z)); // ô vôi trên
  const half = w / 2;
  for (const s of [-1, 1]) {
    const px = cx + (s * half) / 2;
    const pw = half - 0.16;
    const yc = y0 + sill + winH / 2;
    g.add(windowBox(pw, winH, WALL * 0.6, PAPER, px, yc, z)); // giấy dán song (đêm sáng ấm — R-NGAY-3)
    // khung + song chạm: viền, hai thanh dọc, ba thanh ngang
    g.add(box(pw + 0.1, 0.08, WALL + 0.04, PANEL, px, yc + winH / 2, z));
    g.add(box(pw + 0.1, 0.08, WALL + 0.04, PANEL, px, yc - winH / 2, z));
    for (const f of [-0.5, -1 / 6, 1 / 6, 0.5]) g.add(box(0.05, winH, WALL * 0.8, PANEL, px + f * pw, yc, z));
    for (const f of [-0.25, 0, 0.25]) g.add(box(pw, 0.05, WALL * 0.8, PANEL, px, yc + f * winH, z));
  }
  g.add(box(0.12, h - sill, WALL + 0.02, style.pillar, cx, y0 + sill + (h - sill) / 2, z)); // trụ giữa hai ô
}

/** Sào áo đứng dài `len` theo x, tâm (x, z) trên mặt `y0`: hai chân chữ T, thanh ngang, áo treo xoay vòng màu. */
function rack(g: THREE.Group, x: number, z: number, y0: number, len: number, seed: number, style: Style): LocalBox {
  const top = 1.75;
  for (const s of [-1, 1]) {
    g.add(box(0.07, top, 0.07, style.timber, x + (s * len) / 2, y0 + top / 2, z));
    g.add(box(0.08, 0.07, 0.55, style.timber, x + (s * len) / 2, y0 + 0.035, z));
  }
  g.add(box(len + 0.16, 0.06, 0.06, style.timber, x, y0 + top, z));
  const n = Math.max(3, Math.round(len / 0.3));
  // áo kề nhau chồng mép: so le 1,5 cm theo z (V-314 — cùng mặt phẳng thì chớp)
  for (let i = 0; i < n; i++) addRobe(g, x - len / 2 + 0.2 + (i * (len - 0.4)) / (n - 1), y0 + top - 0.05, z, ROBES[(seed + i) % ROBES.length], 0.05, (i % 2) * 0.015);
  return { x, z, w: len + 0.2, d: 0.6 };
}

/** Cao cột / tường thân (× hệ số cao `hk`) — V-312: 2,3 → 2,8 (3,68 → 4,48 m với hệ số 1,6) cho thoáng. */
export const TIEM_MAY_H = 2.8;

export function tiemMay(g: THREE.Group, b: BuildingSpec, style: Style, fade: THREE.Group): Shell {
  const { w, d } = b;
  const k = hk(style);
  const h = TIEM_MAY_H * k; // cao cột / tường thân
  const zb = -d / 2; // tường sau
  const zf = d / 2 - PORCH; // mặt tiền
  const hx = w / 2;
  const trim = b.trim ?? style.ridge;
  const pillar = b.pillarColor ?? style.pillar;

  /* ---------- nền đá + sàn gỗ + bậc ---------- */
  g.add(box(w + 0.4, PLAT, d + 0.2, style.base, 0, PLAT / 2, 0));
  g.add(box(w - 0.3, 0.03, zf - zb - 0.3, style.floor, 0, PLAT + 0.015, (zf + zb) / 2));
  for (let i = 0; i < 2; i++) {
    const sh = (PLAT * (2 - i)) / 3;
    g.add(box(STEP_W, sh, RUN / 2, style.base, 0, sh / 2, d / 2 + 0.1 + RUN / 4 + (i * RUN) / 2));
  }

  /* ---------- thân: tường sau + hai bên (vôi, khung gỗ), cột ---------- */
  const y0 = PLAT;
  g.add(box(w, h, WALL, style.wall, 0, y0 + h / 2, zb + WALL / 2));
  for (const s of [-1, 1]) {
    g.add(box(WALL, h, zf - zb, style.wall, s * (hx - WALL / 2), y0 + h / 2, (zf + zb) / 2));
    g.add(box(WALL + 0.04, 0.5, zf - zb + 0.02, PANEL, s * (hx - WALL / 2), y0 + 0.25, (zf + zb) / 2)); // chân tường gỗ
    g.add(column(0.2, h, pillar, s * (hx - 0.2), y0, zb + 0.2, 10)); // cột góc sau
  }
  const cols = [-(hx - 0.25), -DOOR_BAY, DOOR_BAY, hx - 0.25];
  for (const x of cols) {
    g.add(column(0.22, h, pillar, x, y0, zf, 10));
    g.add(box(0.5, 0.16, 0.5, style.base, x, y0 + 0.08, zf)); // chân tảng
  }

  /* ---------- mặt tiền (mờ khi ở trong): vách song hai bên, xà, đấu củng, rèm chàm, hoành phi, đèn ---------- */
  for (const s of [-1, 1]) {
    const [a, c] = s < 0 ? [cols[0] + 0.22, cols[1] - 0.22] : [cols[2] + 0.22, cols[3] - 0.22];
    latticeBay(fade, a, c, zf, y0, h, style);
  }
  // lanh tô trên cửa (vôi) + xà mặt tiền + dải đấu củng
  const doorTop = y0 + h - 1.0;
  fade.add(box(DOOR_BAY * 2 - 0.44, y0 + h - doorTop, WALL, style.wall, 0, (doorTop + y0 + h) / 2, zf));
  fade.add(box(w + 0.34, 0.32, 0.36, pillar, 0, y0 + h + 0.16, zf)); // dài hơn khối gỗ trên 2 cm mỗi đầu (V-314)
  fade.add(box(w + 0.3, 0.26, 0.3, style.timber, 0, y0 + h + 0.45, zf - 0.02));
  for (const x of [...cols, -2.9, 2.9, 0]) fade.add(box(0.36, 0.22, 0.5, pillar, x, y0 + h + 0.69, zf + 0.06));
  // rèm vải chàm ba mảnh dưới lanh tô
  const cw = (DOOR - 0.12) / 3;
  for (let i = -1; i <= 1; i++) fade.add(box(cw - 0.04, 0.85, 0.04, INDIGO, i * (cw + 0.02), doorTop - 0.425, zf + 0.04));
  fade.add(box(DOOR + 0.1, 0.06, 0.06, style.timber, 0, doorTop - 0.02, zf + 0.06));
  addSign(fade, b.title, doorTop + 0.5, zf + WALL / 2 + 0.02, 0.85, style); // hoành phi trước lanh tô, trên rèm
  // tường sau + bên trên xà (đỡ mái), mờ cùng mái
  fade.add(box(w + 0.3, 0.6, zf - zb + 0.3, style.timber, 0, y0 + h + 0.3, (zf + zb) / 2));
  dungMai(fade, { kieu: 'yet-son', w: w + 0.3, d: d - 0.2, y: y0 + h + 0.6, over: 0.75, giong: 'tong', color: b.roofColor, ridgeColor: trim });

  /* ---------- trên hiên: hai sào áo + ma-nơ-canh áo vàng đất bên trái ---------- */
  const zr = zf + PORCH / 2 + 0.05;
  const racks = [rack(g, -(DOOR_BAY + 1.35), zr, y0, 1.9, 0, style), rack(g, DOOR_BAY + 1.45, zr, y0, 2.1, 3, style)];
  const mx = -hx + 0.45;
  mannequin(g, mx, zr, y0, '#d9a35a', '#b5552f', style);

  /* ---------- trong tiệm ---------- */
  const inner = addTiemMayInterior(g, { hx: hx - WALL, zb: zb + WALL, zf, y: y0 + 0.03 }, style);
  // đèn (V-307): hai cung đăng, đèn dầu đầu quầy phải, ánh ấm phủ sàn. V-312: đèn không treo giữa gian trước quầy (che
  // camera) — dời sát hai góc mặt tiền trong tiệm, dây ngắn, đáy trên tầm camera (`LAMP_CLEAR`)
  const lights: LocalLight[] = [];
  for (const s of [-1, 1]) hangingLantern(g, lights, s * (hx - 1.0), y0 + h, zf - 0.8, y0 + 0.03, style, 0.06, 2.2, 0.75);
  tableLamp(g, lights, 1.65, y0 + 0.03 + 1.0, -0.95, y0 + 0.03, 1.6);
  roomWash(lights, 0, (zf + zb) / 2, y0 + 0.03, w - 2 * WALL, zf - zb - WALL, 0.35, h - 0.03);

  const boxes: LocalBox[] = [
    // tường sau, hai tường bên, mặt tiền hai bên cửa — che tầm nhìn camera (R-DIEU-4)
    { x: 0, z: zb + WALL / 2, w, d: 0.3, h: Infinity },
    ...[-1, 1].map((s) => ({ x: s * (hx - WALL / 2), z: (zf + zb) / 2, w: 0.3, d: zf - zb, h: Infinity })),
    ...[-1, 1].map((s) => ({ x: (s * (hx + DOOR / 2)) / 2, z: zf, w: hx - DOOR / 2, d: 0.3, h: Infinity })),
    ...racks,
    ...inner.boxes,
  ];
  return {
    boxes,
    circles: [{ x: mx, z: zr, r: 0.35 }, ...inner.circles],
    pads: [
      { x: 0, z: 0, w: w + 0.4, d: d + 0.2, y: y0 },
      frontRamp(STEP_W, d / 2 + 0.1, RUN, y0),
    ],
    floor: { x: 0, z: (zf + zb) / 2, w: w - 0.6, d: zf - zb - 0.5 },
    lights,
  };
}
