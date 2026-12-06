/**
 * Tàng Thư Các 藏書閣 (`lau-sach`, bản mẫu design/source/TienIch-kien-truc.dc.html): lầu sách dài và thấp, hai tầng,
 * 6 gian (số chẵn như Thiên Nhất Các); ngói theo `roofColor` (đen), bờ nóc + viền mép mái theo `trim` (lục — đen là
 * thuỷ, như Văn Uyên Các), cột theo `pillarColor` (lục). Tầng 1 vào được qua hai gian giữa: kệ sách + án đọc (nội thất
 * thư viện) — một lối rộng, không cột trước giữa (L-48); nền đá có lan can + bậc như giảng đường. Hiên lửng giữa hai tầng; không treo đèn lồng (lầu sách kỵ lửa).
 * Lên được tầng 2 (R-VA-3) bằng thang thẳng ngoài trời dọc đầu hồi phải (`cau_thang.ts`, L-6); tầng 2 mở bốn phía (chỉ cột +
 * lan can thấp), 24 bồ đoàn vuông ngồi được (ngồi đủ 1 giây → cuộn Tĩnh toạ), không án (R-VA-4). Biển "Khu tự học"
 * đã bỏ cùng luồng học (V-206).
 */
import * as THREE from 'three';
import type { BuildingSpec } from '../spec';
import { addBeamBand, addDoors, addRailing, addSign, addSteps, hk, STEP_DEPTH, stepCount, type Style } from './chi_tiet';
import { columnXs, hallFloor } from './dien';
import { box, column } from './hinh';
import { gableHipRoof, skirt } from './mai';
import { addStairs, gapForBridge, stairLayout, type StairLayout } from './cau_thang';
import { CUSHION_R } from './do_pho';
import { anThu, GO } from './ban_ghe';
import { roomWash, standingLamp, tableLamp, type LocalLight } from './den_trong';
import { addInterior, type LocalBox } from './noi_that';
import { bookStack, brushSet, rug, scrollRack, vase } from './trang_tri_trong';
import type { Shell } from './vao_trong';

const BAYS = 6;
const STEP_W = 4;
const RAIL_GAP = 4.4;
const WALL = 0.25;
/**
 * Bồ đoàn vuông tự học tầng 2 (R-VA-4): lưới 4 hàng × 6, không án; x ≤ 3 để dải đông (lối từ cầu nối thang) trống.
 * Cạnh ≈ đường kính bồ đoàn tròn chung (`CUSHION_R`), dày 0,12 như bồ đoàn trà lâu.
 */
const SEAT_XS = [-7, -5, -3, -1, 1, 3];
const SEAT_ROWS = [-2.7, -1, 0.7, 2.4];
const CUSHION_SIDE = 1.9 * CUSHION_R;
const CUSHION_H = 0.12;
const CUSHION = '#8a3b2c';
const RAIL_WOOD = '#5a3a24';
/** lan can tầng 2: thanh trên cao (m) trên sàn, dày 0,1 */
export const RAIL_H = 0.9;

/** Lan can gỗ thấp tầng 2 từ (xa, za) tới (xb, zb): tay vịn, thanh dưới, song đứng mỗi ~0,5 m. */
export function upperRail(g: THREE.Group, xa: number, za: number, xb: number, zb: number, y: number): void {
  const len = Math.hypot(xb - xa, zb - za);
  const alongX = Math.abs(xb - xa) > Math.abs(zb - za);
  const mx = (xa + xb) / 2;
  const mz = (za + zb) / 2;
  for (const [h, t] of [
    [RAIL_H, 0.1],
    [0.12, 0.08],
  ]) {
    g.add(alongX ? box(len, t, t, RAIL_WOOD, mx, y + h, mz) : box(t, t, len, RAIL_WOOD, mx, y + h, mz));
  }
  const n = Math.max(2, Math.round(len / 0.5));
  for (let i = 1; i < n; i++) {
    const f = i / n;
    g.add(box(0.05, RAIL_H - 0.12, 0.05, RAIL_WOOD, xa + (xb - xa) * f, y + 0.12 + (RAIL_H - 0.12) / 2, za + (zb - za) * f));
  }
}

/** Viền mép mái: 4 thanh màu `trim` quanh mép hiên `bw` × `bd` ở `y`. */
function eaveTrim(g: THREE.Group, y: number, bw: number, bd: number, trim: string): void {
  for (const s of [-1, 1]) {
    g.add(box(bw, 0.14, 0.18, trim, 0, y, (s * bd) / 2));
    g.add(box(0.18, 0.14, bd, trim, (s * bw) / 2, y, 0));
  }
}

/** Cao tầng 1 (× hệ số cao `hk`) — V-312: 3,0 → 3,4 (4,8 → 5,44 m với hệ số 1,6) cho thoáng; thang, tầng 2, mái lên theo. */
export const LAU_SACH_H1 = 3.4;

/** Sàn tầng 2 (m, từ chân nhà) và thang ngoài đầu hồi phải — dùng chung cho dựng + test. */
export function lauSachStairs(b: BuildingSpec, style: Style): StairLayout {
  const yf = hallFloor(style) + LAU_SACH_H1 * hk(style) + 0.5;
  const iw = b.w - 0.8;
  const id = b.d - 0.8;
  // ngoài mép hiên lửng (rộng w + 3) · chiếu nghỉ trước mặt trong tường sau để cầu nối không vướng tường
  // L-6: sàn tầng 2 chỉ tới w / 2 mà nền đá tới w / 2 + 1 → cầu nối + lan can kéo vào tới hàng lan can tầng 2 (`cx` ở `lauSach`)
  const deckX = (b.w - 0.6) / 2 - 0.3;
  return stairLayout({ xWall: b.w / 2 + 1, clear: 0.7, zBack: -id / 2 + 0.3, yTop: yf, floorX: iw / 2, deckX });
}

export function lauSach(g: THREE.Group, b: BuildingSpec, style: Style, fade: THREE.Group, fadeLow: THREE.Group): Shell {
  const { w, d } = b;
  const k = hk(style);
  const plat = hallFloor(style);
  const h1 = LAU_SACH_H1 * k;
  const h2 = 2.2 * k;
  const pillar = b.pillarColor ?? style.pillar;
  const trim = b.trim ?? style.ridge;
  const pw = w + 2;
  const pd = d + 2;
  const iw = w - 0.8;
  const id = d - 0.8;

  /* ---------- nền, bậc, lan can, sàn, tường ---------- */
  g.add(box(pw, plat, pd, style.base, 0, plat / 2, 0));
  addSteps(g, STEP_W, pd / 2, plat, style, stepCount(style));
  addRailing(g, pw, pd, plat, RAIL_GAP, style);
  g.add(box(iw, 0.05, id, style.floor, 0, plat + 0.025, 0));
  g.add(box(iw, h1, WALL, style.wall, 0, plat + h1 / 2, -id / 2 + WALL / 2));
  for (const s of [-1, 1]) g.add(box(WALL, h1, id, style.wall, s * (iw / 2 - WALL / 2), plat + h1 / 2, 0));

  /* ---------- 6 gian: cột lục, cửa song 4 gian bên, 2 gian giữa mở (một lối rộng, không cột giữa) ---------- */
  const xs = columnXs(w, w / BAYS);
  const gapL = xs[2];
  const gapR = xs[4];
  const circles: Shell['circles'] = [];
  for (const x of xs) {
    g.add(column(0.22, h1, pillar, x, plat, -d / 2 + 0.3));
    // L-48: cột trước giữa (x = 0) đứng ngay trục bậc → chắn lối vào; hai gian giữa gộp thành một lối, cột sau vẫn giữ
    if (x > gapL && x < gapR) continue;
    g.add(column(0.22, h1, pillar, x, plat, d / 2 - 0.3));
    circles.push({ x, z: d / 2 - 0.3, r: 0.27 });
  }
  const zDoor = (d - 0.8) / 2 + 0.07;
  addDoors(g, xs.slice(0, 3), plat, h1, zDoor, style, 2);
  addDoors(g, xs.slice(BAYS - 2), plat, h1, zDoor, style, 2);
  const y1 = plat + h1;
  const yf = y1 + 0.5;
  const stairs = lauSachStairs(b, style);
  const furnished = addInterior(g, b, style, 'thu-vien', plat, '');
  addStairs(g, stairs, style);
  const decor = addLibraryDecor(g, plat, iw, id, h1);

  /* ---------- trần, hiên lửng, tầng 2, mái (mờ khi ở trong; sàn + tường tầng 2 hiện khi đứng trên tầng 2) ---------- */
  addBeamBand(fade, w, d, y1 - 0.5, style);
  fadeLow.add(box(w, yf - y1, d, style.timber, 0, (y1 + yf) / 2, 0));
  // hiên lửng: đỉnh (có nắp) thấp hơn mặt sàn tầng 2 4 cm — trùng mặt sàn thì cả sàn chớp sọc xám / nâu (L-10)
  skirt(fade, y1 - 0.4, w + 3, d + 3, w + 0.2, d + 0.2, 0.86, b.roofColor);
  eaveTrim(fade, y1 - 0.38, w + 3, d + 3, trim);
  const uw = w - 0.6;
  const ud = d - 0.6;
  // tầng 2 mở bốn phía: chỉ cột + lan can thấp giữa các cột (R-VA-3); hiện khi đứng trên tầng 2, mờ khi ở tầng 1
  const uxs = columnXs(uw, uw / BAYS);
  const cx = uw / 2 - 0.3; // hàng cột hồi
  const cz = ud / 2 - 0.1; // hàng cột trước / sau
  for (const x of uxs) for (const z of [-cz, cz]) fadeLow.add(column(0.17, h2, pillar, x, yf, z));
  for (const s of [-1, 1]) fadeLow.add(column(0.17, h2, pillar, s * cx, yf, 0));
  for (let i = 0; i < BAYS; i++) for (const z of [-cz, cz]) upperRail(fadeLow, uxs[i], z, uxs[i + 1], z, yf);
  for (const s of [-1, 1]) for (const [za, zb] of [[s > 0 ? stairs.zTop : -cz, 0], [0, cz]]) upperRail(fadeLow, s * cx, za, s * cx, zb, yf); // hồi phải: chừa lối ra cầu nối
  // 24 bồ đoàn vuông, không án (R-VA-4): người ngồi nhìn về nam; bồ đoàn thấp, không chặn người đi
  const seats: NonNullable<Shell['seats']> = [];
  for (const sz of SEAT_ROWS) {
    for (const sx of SEAT_XS) {
      fadeLow.add(box(CUSHION_SIDE, CUSHION_H, CUSHION_SIDE, CUSHION, sx, yf + CUSHION_H / 2, sz));
      seats.push({ x: sx, z: sz, y: yf, rotY: 0, study: true });
    }
  }
  // đèn giấy đứng góc tây tầng 2 (V-307) — kỵ lửa: lồng giấy kín, không đèn lồng treo
  const upLamps: [number, number][] = [
    [-cx + 0.35, -cz + 0.45],
    [-cx + 0.35, cz - 0.45],
  ];
  for (const [x, z] of upLamps) standingLamp(fadeLow, decor.lights, x, yf, z, 2.2);
  roomWash(decor.lights, -1, 0, yf, uw - 2, ud - 0.6, 0.25);
  const y2 = yf + h2;
  addBeamBand(fade, uw, ud, y2, style);
  const over = 1.6;
  gableHipRoof(fade, { y: y2 + 0.5, w: uw, d: ud, over, h: 2.6 * k, color: b.roofColor, ridgeColor: trim });
  eaveTrim(fade, y2 + 0.52, uw + 2 * over, ud + 2 * over, trim);
  addSign(fade, b.title, yf + h2 - 0.55, cz + 0.2, 0.9, style);

  /* ---------- va chạm + nền đi được (như giảng đường vào được, cửa = 2 gian giữa) ---------- */
  const boxes: LocalBox[] = [
    { x: 0, z: -pd / 2 + 0.15, w: pw, d: 0.3 },
    { x: -pw / 2 + 0.15, z: 0, w: 0.3, d: pd },
    ...gapForBridge({ x: pw / 2 - 0.15, z: 0, w: 0.3, d: pd }, stairs),
    ...[-1, 1].map((s) => ({ x: (s * (pw / 2 + RAIL_GAP / 2)) / 2, z: pd / 2 - 0.15, w: pw / 2 - RAIL_GAP / 2, d: 0.3 })),
    { x: 0, z: -id / 2 + 0.125, w: iw, d: 0.3, h: Infinity },
    { x: -iw / 2 + 0.125, z: 0, w: 0.3, d: id, h: Infinity },
    ...gapForBridge({ x: iw / 2 - 0.125, z: 0, w: 0.3, d: id, h: Infinity }, stairs), // cầu nối tầng 2 đi qua đầu tường
    { x: (-iw / 2 + gapL) / 2, z: id / 2, w: gapL + iw / 2, d: 0.3, h: Infinity },
    { x: (gapR + iw / 2) / 2, z: id / 2, w: iw / 2 - gapR, d: 0.3, h: Infinity },
    // nội thất tầng 1 chỉ chặn người ở tầng 1
    ...[...furnished.boxes, ...decor.boxes].map((f) => ({ ...f, maxY: plat + 1.5 })),
    ...upLamps.map(([x, z]) => ({ x, z, w: 0.5, d: 0.5, minY: yf - 0.4 })),
    // tầng 2: lan can mặt tiền (hồi + sau trùng tường tầng 1, đã chặn) — chỉ chặn người ở tầng 2
    { x: 0, z: id / 2, w: iw, d: 0.3, minY: yf - 0.4 },
    ...stairs.boxes,
  ];
  const run = stepCount(style) * STEP_DEPTH;
  return {
    boxes,
    circles,
    pads: [
      { x: 0, z: 0, w: pw, d: pd, y: plat },
      { x: 0, z: pd / 2 + run / 2, w: STEP_W, d: run, y: plat, ramp: { axis: 'z', at0: pd / 2, at1: pd / 2 + run, y1: 0 } },
      ...stairs.pads,
      { x: 0, z: 0, w: iw, d: id, y: yf, upper: true },
    ],
    floor: { x: 0, z: 0, w: iw - 0.3, d: id - 0.3 },
    upperY: yf - 1,
    seats,
    lights: decor.lights,
    warm: { w, d, floor: yf - 0.02, top: y2 + 0.1, roof: y2 + 0.6 + 2.6 * k, over },
  };
}

/** Án đọc thấp hai bên (đồ bày, không phải chỗ ngồi): cạnh, cao mặt; bồ đoàn trước án. */
const LOW_DESK = { w: 1.4, d: 0.6, h: 0.42 };
const DESK_WOOD = GO.hongMoc;

/**
 * Đồ bày tầng 1 (V-307): hai án đọc thấp + bồ đoàn + chồng sách, hai giá cuộn, chồng sách sát kệ, thảm lối giữa, đèn giấy
 * đứng (kỵ lửa — không đèn lồng treo) + đèn dầu chụp giấy trên án đọc giữa. Không chắn lối cửa → án đọc giữa (nội thất
 * thư viện `noi_that.ts`). Trả hộp va chạm (toạ độ nhà) + đèn.
 */
function addLibraryDecor(g: THREE.Group, plat: number, iw: number, id: number, h1: number): { boxes: LocalBox[]; lights: LocalLight[] } {
  const lights: LocalLight[] = [];
  const boxes: LocalBox[] = [];
  const top = plat + 0.05; // mặt sàn gỗ
  rug(g, 0, id / 4 + 0.35, top, 2.6, id / 2 - 0.2, '#6a3a2e', '#c9a86a'); // thảm lối cửa → án đọc
  for (const s of [-1, 1]) {
    const x = s * (iw / 2 - 3.6);
    const z = 0.4;
    rug(g, x, z + 0.25, top, 2.2, 2.0, '#5a4a3a', '#a8b89a'); // mép thảm vượt mép bồ đoàn 5 cm (V-314)
    anThu(g, x, z, top, LOW_DESK.w, LOW_DESK.d, LOW_DESK.h, DESK_WOOD); // án đọc thấp đầu vểnh chân cuộn (V-312)
    g.add(box(CUSHION_SIDE, CUSHION_H, CUSHION_SIDE, CUSHION, x, top + CUSHION_H / 2, z + 0.75));
    bookStack(g, x + s * 0.45, z - 0.05, top + LOW_DESK.h, 3, s > 0 ? 2 : 0);
    brushSet(g, x - s * 0.2, z - 0.12, top + LOW_DESK.h);
    boxes.push({ x, z, w: LOW_DESK.w + 0.1, d: LOW_DESK.d + 0.1 });
    // giá cuộn thư trước kệ sau, đèn giấy đứng cạnh án, chồng sách sát chân kệ bên (gần cửa)
    boxes.push(scrollRack(g, s * (iw / 2 - 4.2), -id / 2 + 1.95, top, 1.3));
    boxes.push(vase(g, s * (iw / 2 - 3.0), -id / 2 + 1.95, top, 'cuon', 1.3)); // ống cắm cuộn cạnh giá
    // V-312: đèn giấy đứng sát góc sau – ngoài của án đọc (cạnh án, không giữa lối)
    standingLamp(g, lights, s * (iw / 2 - 2.75), top, -0.2, 2.2);
    boxes.push({ x: s * (iw / 2 - 2.75), z: -0.2, w: 0.5, d: 0.5 });
    bookStack(g, s * (iw / 2 - 0.75), id / 2 - 1.05, top, 5, s > 0 ? 1 : 3);
    bookStack(g, s * (iw / 2 - 1.2), id / 2 - 0.95, top, 3, s > 0 ? 4 : 2);
    boxes.push({ x: s * (iw / 2 - 1), z: id / 2 - 1, w: 1, d: 0.6 });
  }
  tableLamp(g, lights, -0.55, plat + 0.78, 0.1, top, 2, true); // đèn dầu chụp giấy trên án đọc giữa (kỵ lửa)
  bookStack(g, 0.5, -0.1, plat + 0.78, 3, 1);
  roomWash(lights, 0, 0, top, iw - 0.6, id - 0.6, 0.35, h1 - 0.05);
  // dầm gỗ ấm + ván trần gỗ sáng dưới sàn tầng 2
  g.add(box(iw - 0.5, 0.03, id - 0.5, '#c08a58', 0, plat + h1 - 0.015, 0));
  for (const x of columnXs(iw - 0.6, (iw - 0.6) / 6).slice(1, -1)) g.add(box(0.24, 0.26, id - 0.3, '#9a6a44', x, plat + h1 - 0.13, 0));
  return { boxes, lights };
}
