/**
 * Trà lâu 茶樓 (`tra-lau`, bản mẫu design/source/TienIch-kien-truc.dc.html): hai tầng, 3 gian. Tầng 1 mở hết mặt
 * tiền (chỉ cột) — đi vào ngồi được: 3 bàn trà, mỗi bàn 4 đôn ngồi được (R-NHAC-2), quầy trà sát tường sau, cầm án góc sau
 * – tây; nhạc nền (R-NHAC-1) phát ở `main.ts` theo sàn nhà này. Lên được tầng 2 (R-VA-3) bằng thang
 * thẳng ngoài trời dọc đầu hồi phải (`cau_thang.ts`, như Tàng Thư Các — L-6); tầng 2 **mở bốn phía** — chỉ cột +
 * lan can gỗ thấp — 18 chỗ ngồi được (R-VA-4): 2 sập trà sát tường sau, 4 ghế đơn sát lan can quay ra ngoài, 1 bàn dài
 * tụ hội 6 chỗ, 2 bàn trà đôi; dải phía đông (lối từ cầu nối thang) để trống. Hiên lửng (腰檐) giữa hai tầng; mái yết sơn;
 * biển treo dưới xà mặt tiền tầng 2; đèn lồng góc hiên. Cờ 茶 là `props` riêng.
 */
import type * as THREE from 'three';
import type { BuildingSpec } from '../spec';
import { addBeamBand, addLanterns, addSign, hk, type Style } from './chi_tiet';
import { addStairs, gapForBridge, stairLayout, type StairLayout } from './cau_thang';
import { columnXs } from './dien';
import { CUSHION_R, FURN, guqinTable, longTeaTable, soloSeat, STOOL_H, STOOL_R, TEA_STOOLS, TEA_W, teaBed, teaTable, type LocalSeat } from './do_pho';
import { gauzeLantern, hangingLantern, roomWash, standingLamp, tableLamp, type LocalLight } from './den_trong';
import { GO, lowTable } from './ban_ghe';
import { box, column } from './hinh';
import { RAIL_H, upperRail } from './lau_sach';
import { gableHipRoof, skirt } from './mai';
import type { LocalBox } from './noi_that';
import { rect, teaServiceLocal, type ServiceFloor } from './tra_lau_phuc_vu';
import { bambooBlind, brazierKettle, foldingScreen, painting, pottedPlant, rug, tableRunner, teaCabinet, vase } from './trang_tri_trong';
import { frontRamp, type LocalPad, type Shell } from './vao_trong';

/** Nền thấp (m) — một bậc; dốc trước mặt tiền dài `RAMP` để bước lên. */
const PLAT = 0.3;
const RAMP = 0.9;
const WALL = 0.25;
/**
 * Cao tầng 1 (× hệ số cao `hk`): V-312 nâng 2,4 → 3,0 (3,84 → 4,8 m với hệ số 1,6) — trần thoáng, đèn treo được trên tầm
 * camera (`LAMP_CLEAR`); thang, sàn lầu, tầng 2, mái theo đó lên cùng.
 */
export const TRA_LAU_H1 = 3.0;
/** dày sàn lầu */
const SLAB = 0.3;
/** nền nhô ra ngoài tường · sàn tầng 2 nhô ra ngoài tường · hiên lửng: vươn ra hai bên / phía hồi phải (thang) */
const PLAT_OVER = 0.3;
const SLAB_OVER = 0.2;
const EAVE_OVER = 1.1;
const EAVE_IN = 0.15;
/** Bàn trà đôi tầng 2 (ngồi bồ đoàn): cạnh, cao; bồ đoàn cách tâm bàn — × FURN (L-8) */
const LOW_W = 1 * FURN;
const LOW_H = 0.4 * FURN;
const SEAT_GAP = 0.75 * FURN;
/**
 * Bày tầng 2 (R-VA-4), toạ độ tính từ mép lòng sàn (`iw` × `id`): x từ mép tây, z từ mép sau (sập) / mép trước (ghế
 * mặt trước); bàn dài, bàn trà đôi: x bàn dài từ tâm, bàn đôi từ mép tây. Mép đông để trống: cầu nối thang vào ở góc sau – đông.
 */
const BEDS_X = [3.2, 7.2];
const BED_FROM_BACK = 1.0; // L-8: sập to hơn → cách tường sau thêm chút
const SOLO_IN = 1.5; // L-8: bàn nhỏ to + xa bồ đoàn hơn → lùi vào khỏi lan can
const SOLO_WEST_Z = [-1.4, 1.6];
const SOLO_FRONT_X = [4.5, 10.3];
const LONG_AT = { x: 2.6, z: -1.6 };
const DOUBLE_X = [3.3, 7.3];
const DOUBLE_Z = 1.2;
/** bàn trà tầng 1 (z); cầm án cách góc sau – tây (x từ mép tây, z từ mép sau) */
const TEA_Z = 0.6;
/** cao mặt bàn trà tầng 1 (`do_pho.ts` `teaTable`) — khăn trải bàn (V-307) */
const TEA_TOP = 0.75 * FURN;
/** dầm trần gỗ ấm (V-307 vòng 2) */
const CEIL_BEAM = '#9a6a44';
const CEIL_BOARD = '#c08a58';
const GUQIN_IN = { x: 1.8, z: 1.2 };
/** cung đăng trong gian (V-312): cỡ thu, dây ngắn — mép dưới = trần dưới dầm − dây − `LANTERN_H` · cỡ ≥ `LAMP_CLEAR` */
const LANTERN_SCALE = 0.85;
const LANTERN_DROP = 0.08;
const CUSHION = '#8a3b2c';
const POT = '#5a3a2a';
const CUP = '#f3e6c8';

/** Số đo dùng chung cho dựng + test: nền tầng 1, sàn tầng 2 (lòng `iw` × `id`), thang ngoài đầu hồi phải. */
export function traLauLayout(
  b: BuildingSpec,
  style: Style,
): { plat: number; h1: number; yf: number; iw: number; id: number; stairs: StairLayout; slabEdge: number; eaveRight: number } {
  const h1 = TRA_LAU_H1 * hk(style);
  const yf = PLAT + h1 + SLAB;
  const iw = b.w - 0.55;
  const id = b.d - 0.55;
  // L-6: thang áp sát mép nền đầu hồi phải (không còn khe ~1 m nhìn xuống hiên); chiếu nghỉ trước mặt trong tường sau để
  // cầu nối không vướng tường. Hiên lửng phía hồi phải lùi vào sát tường (`eaveRight`) để không đâm vào thang.
  const stairs = stairLayout({ xWall: b.w / 2 + PLAT_OVER, clear: 0, zBack: -id / 2 + 0.05, yTop: yf, floorX: iw / 2 });
  return { plat: PLAT, h1, yf, iw, id, stairs, slabEdge: b.w / 2 + SLAB_OVER, eaveRight: b.w / 2 + EAVE_IN };
}

/** Bàn trà thấp tâm (x, z) trên sàn `y`: kỷ trà chân ngựa 炕桌 (V-312), ấm + 2 chén; bồ đoàn phía bắc và phía nam. */
function lowTeaTable(g: THREE.Group, x: number, z: number, y: number, wood: string): void {
  lowTable(g, x, z, y, LOW_W, LOW_W, LOW_H, wood);
  g.add(column(0.11, 0.16, POT, x - 0.15, y + LOW_H, z, 8));
  for (const dz of [-0.2, 0.2]) g.add(column(0.05, 0.06, CUP, x + 0.2, y + LOW_H, z + dz, 6));
  for (const s of [-1, 1]) g.add(column(CUSHION_R, 0.12, CUSHION, x, y, z + s * SEAT_GAP));
}

export function traLau(g: THREE.Group, b: BuildingSpec, style: Style, fade: THREE.Group, fadeLow: THREE.Group): Shell {
  const { w, d } = b;
  const k = hk(style);
  const { h1, yf, iw, id, stairs, eaveRight } = traLauLayout(b, style);
  const h2 = 2 * k;
  const pillar = b.pillarColor ?? style.pillar;
  const trim = b.trim ?? style.ridge;
  const boxes: LocalBox[] = [];
  // vật cản mịn cho tiểu nhị mang trà (R-TRA-1): mặt bàn + đôn tròn thay hộp bao — chỉ là số, không dựng hình
  const low: Pick<ServiceFloor, 'boxes' | 'circles'> = { boxes: [rect(0, -d / 2 + WALL / 2, w, WALL)], circles: [] };
  const high: Pick<ServiceFloor, 'boxes' | 'circles'> = { boxes: [], circles: [] };

  /* ---------- tầng 1: nền, sàn, tường sau + bên, cột mặt tiền ---------- */
  g.add(box(w + 2 * PLAT_OVER, PLAT, d + 2 * PLAT_OVER, style.base, 0, PLAT / 2, 0));
  g.add(box(w + 0.6, PLAT / 2, RAMP, style.base, 0, PLAT / 4, (d + 0.6) / 2 + RAMP / 2)); // bậc
  g.add(box(w - 0.4, 0.04, d - 0.4, style.floor, 0, PLAT + 0.02, 0));
  g.add(box(w, h1, WALL, style.wall, 0, PLAT + h1 / 2, -d / 2 + WALL / 2));
  boxes.push({ x: 0, z: -d / 2 + WALL / 2, w, d: 0.3, h: Infinity });
  for (const s of [-1, 1]) {
    g.add(box(WALL, h1, d, style.wall, s * (w / 2 - WALL / 2), PLAT + h1 / 2, 0));
    const wall: LocalBox = { x: s * (w / 2 - WALL / 2), z: 0, w: 0.3, d, h: Infinity };
    boxes.push(...(s > 0 ? gapForBridge(wall, stairs) : [wall])); // hồi phải: cầu nối tầng 2 đi qua đầu tường
    low.boxes.push(rect(s * (w / 2 - WALL / 2), 0, WALL, d));
  }
  const xs = columnXs(w, w / 3);
  const circles = xs.map((x) => ({ x, z: d / 2 - 0.3, r: 0.28 }));
  for (const c of circles) g.add(column(0.22, h1, pillar, c.x, PLAT, c.z));
  low.circles.push(...circles);

  // quầy trà sát tường sau + 3 bàn trà (đôn ngồi được — mặt đôn là tấm `upper`, R-NHAC-2) + cầm án — chỉ chặn người ở
  // tầng 1
  const lowY = PLAT + 1.5;
  g.add(box(w * 0.45, 0.95, 0.7, style.timber, 0, PLAT + 0.475, -d / 2 + 1.1));
  g.add(box(w * 0.45, 0.06, 0.8, style.floor, 0, PLAT + 0.98, -d / 2 + 1.1));
  boxes.push({ x: 0, z: -d / 2 + 1.1, w: w * 0.45, d: 0.8, maxY: lowY });
  low.boxes.push(rect(0, -d / 2 + 1.1, w * 0.45, 0.8));
  const seats: LocalSeat[] = [];
  const seatPads: LocalPad[] = [];
  for (let i = 0; i < xs.length - 1; i++) {
    const tx = (xs[i] + xs[i + 1]) / 2;
    boxes.push({ ...teaTable(g, tx, TEA_Z, PLAT), maxY: lowY });
    low.boxes.push(rect(tx, TEA_Z, TEA_W, TEA_W));
    for (const [dx, dz] of TEA_STOOLS) {
      low.circles.push({ x: tx + dx, z: TEA_Z + dz, r: STOOL_R });
      seats.push({ x: tx + dx, z: TEA_Z + dz, y: PLAT + STOOL_H, rotY: Math.atan2(-dx, -dz), hold: 'tra' });
      seatPads.push({ x: tx + dx, z: TEA_Z + dz, w: 0.5 * FURN, d: 0.5 * FURN, y: PLAT + STOOL_H, upper: true });
    }
  }
  const guqin = guqinTable(g, -w / 2 + GUQIN_IN.x, -d / 2 + GUQIN_IN.z, PLAT);
  boxes.push({ ...guqin, maxY: lowY });
  low.boxes.push(rect(guqin.x, guqin.z, guqin.w, guqin.d));
  addStairs(g, stairs, style);

  /* ---------- đồ bày + đèn tầng 1 (V-307): không vào lối phục vụ (R-TRA-1) / chỗ ngồi (R-NHAC-2) ---------- */
  const lights: LocalLight[] = [];
  const y1 = PLAT + h1;
  const backZ = -d / 2 + WALL; // mặt trong tường sau
  const sideX = w / 2 - WALL; // mặt trong tường hồi
  const counterTop = PLAT + 1.01;
  roomWash(lights, 0, 0, PLAT + 0.04, w - 2 * WALL, d - 2 * WALL, 0.35, h1 - 0.04);
  // dầm gỗ ấm dưới sàn lầu (trần tầng 1) — ẩn cùng sàn lầu khi đứng tầng 1 (nhà búp bê, R-HUD-2 / V-334): dọc theo chiều sâu ở giữa mỗi gian (đèn treo từ đây) + hai dầm ngang
  for (let i = 0; i < xs.length - 1; i++) fadeLow.add(box(0.24, 0.26, d - 2 * WALL, CEIL_BEAM, (xs[i] + xs[i + 1]) / 2, y1 - 0.13, 0));
  for (const z of [-d / 4, d / 4]) fadeLow.add(box(w - 2 * WALL, 0.2, 0.2, CEIL_BEAM, 0, y1 - 0.36, z));
  fadeLow.add(box(w - 2 * WALL, 0.03, d - 2 * WALL, CEIL_BOARD, 0, y1 - 0.015, 0)); // ván trần gỗ sáng
  for (let i = 0; i < xs.length - 1; i++) {
    const tx = (xs[i] + xs[i + 1]) / 2;
    rug(g, tx, TEA_Z, PLAT + 0.04, 3.6, 3.6, '#7a3e32', '#c9a86a');
    tableRunner(g, tx, TEA_Z, PLAT + TEA_TOP, TEA_W);
    tableLamp(g, lights, tx - TEA_W / 2 + 0.25, PLAT + TEA_TOP, TEA_Z - TEA_W / 2 + 0.25, PLAT, 1.8); // đèn dầu góc bàn
    // V-312: cung đăng không treo giữa gian (trên bàn / lối đi — che camera): treo dưới dầm sát hàng cột mặt tiền, đáy trên
    // tầm camera (`LAMP_CLEAR`)
    hangingLantern(g, lights, tx, y1 - 0.26, d / 2 - 0.9, PLAT, style, LANTERN_DROP, 2.6, LANTERN_SCALE);
    bambooBlind(g, tx, d / 2 - 0.2, y1 - 0.05, xs[i + 1] - xs[i] - 0.6, 0.85); // mành trúc cuộn nửa trên mặt tiền
  }
  // hai cung đăng gian bên sát tường sau (hai đầu quầy) — trên tầm camera
  // (treo từ ván trần ngay ngoài hai đầu quầy — không trùng tranh / kệ ấm chén trên vách sau)
  for (const s of [-1, 1]) hangingLantern(g, lights, s * (w * 0.225 + 0.9), y1 - 0.03, -d / 2 + 0.95, PLAT, style, LANTERN_DROP, 2.4, LANTERN_SCALE);
  tableLamp(g, lights, -w * 0.15, counterTop, -d / 2 + 1.1, PLAT, 1.6);
  tableLamp(g, lights, w * 0.19, counterTop, -d / 2 + 1.1, PLAT, 1.6);
  brazierKettle(g, w * 0.12, -d / 2 + 1.1, counterTop); // lò than ấm nước trên quầy
  painting(g, 'z', 0, PLAT + 3.0, backZ, 2.4, 1.1, 'khung', 4); // tranh ngang núi mây trên quầy
  painting(g, 'z', -w / 2 + 3.7, PLAT + 2.5, backZ, 0.9, 1.9, 'cuon', 1);
  painting(g, 'z', w / 2 - 2.6, PLAT + 3.2, backZ, 1.1, 1.3, 'khung', 0);
  painting(g, 'x', -sideX, PLAT + 2.6, 2.6, 0.85, 1.8, 'cuon', 2);
  painting(g, '-x', sideX, PLAT + 2.6, 2.6, 0.85, 1.8, 'cuon', 3);
  vase(g, -1.1, -d / 2 + 1.1, counterTop, 'mai', 1.1); // bình mai trên quầy
  const decor: LocalBox[] = [
    teaCabinet(g, w / 2 - 2.6, backZ + 0.22, PLAT), // kệ ấm chén góc sau – đông
    foldingScreen(g, -sideX + 0.35, -1.0, PLAT, false, 2.2), // bình phong sát hồi trái
    pottedPlant(g, -w / 2 + 0.9, d / 2 - 0.95, PLAT),
    pottedPlant(g, w / 2 - 0.9, d / 2 - 0.95, PLAT),
    pottedPlant(g, w / 2 - 0.85, backZ + 0.5, PLAT, 1.5),
  ];
  standingLamp(g, lights, -sideX + 0.45, PLAT, -3.0);
  standingLamp(g, lights, sideX - 0.45, PLAT, -2.6);
  decor.push({ x: -sideX + 0.45, z: -3.0, w: 0.5, d: 0.5 }, { x: sideX - 0.45, z: -2.6, w: 0.5, d: 0.5 });
  for (const f of decor) {
    boxes.push({ ...f, maxY: lowY });
    low.boxes.push(rect(f.x, f.z, f.w, f.d));
  }

  /* ---------- sàn lầu + tầng 2 mở (hiện khi đứng trên tầng 2, mờ khi ở tầng 1 — R-HUD-2) ---------- */
  fadeLow.add(box(w + 2 * SLAB_OVER, SLAB, d + 0.4, style.timber, 0, y1 + SLAB / 2, 0));
  // hiên lửng: hồi trái vươn EAVE_OVER, hồi phải chỉ tới `eaveRight` (thang sát nhà — L-6); mép trên trái vẫn sát tường
  const left = w / 2 + EAVE_OVER;
  const topLeft = w / 2 + 0.15;
  const dx = (eaveRight - left) / 2;
  skirt(fade, y1 - 0.75, left + eaveRight, d + 2 * EAVE_OVER, 2 * (topLeft + dx), d + 0.3, 0.75, b.roofColor, dx);
  const cx = w / 2 - 0.25;
  const cz = d / 2 - 0.25;
  for (const x of xs) for (const z of [-cz, cz]) fadeLow.add(column(0.15, h2, pillar, x, yf, z));
  for (const x of xs) for (const z of [-cz, cz]) high.circles.push({ x, z, r: 0.15 });
  for (let i = 0; i < xs.length - 1; i++) for (const z of [-cz, cz]) upperRail(fadeLow, xs[i], z, xs[i + 1], z, yf);
  upperRail(fadeLow, -cx, -cz, -cx, cz, yf);
  upperRail(fadeLow, cx, stairs.zTop, cx, cz, yf); // hồi phải: chừa lối ra cầu nối

  // tầng 2 bày 4 kiểu chỗ ngồi (R-VA-4) — vật cản chỉ chặn người ở tầng 2
  const bedTops: LocalPad[] = [];
  const up = yf - 0.4;
  const west = -iw / 2;
  for (const bx of BEDS_X) {
    const bed = teaBed(fadeLow, west + bx, -id / 2 + BED_FROM_BACK, yf);
    boxes.push({ ...bed.box, minY: up });
    high.boxes.push(rect(bed.box.x, bed.box.z, bed.box.w, bed.box.d));
    bedTops.push({ ...bed.top, upper: true });
    seats.push(...bed.seats);
  }
  for (const z of SOLO_WEST_Z) {
    const solo = soloSeat(fadeLow, west + SOLO_IN, z, yf, -Math.PI / 2);
    boxes.push({ ...solo.box, minY: up });
    high.boxes.push(rect(solo.box.x, solo.box.z, solo.box.w, solo.box.d));
    seats.push({ ...solo.seat, hold: 'lan-can', rail: { d: west + SOLO_IN + cx, h: RAIL_H + 0.05 } }); // lan can hồi trái x −cx
  }
  for (const x of SOLO_FRONT_X) {
    const solo = soloSeat(fadeLow, west + x, id / 2 - SOLO_IN, yf, 0);
    boxes.push({ ...solo.box, minY: up });
    high.boxes.push(rect(solo.box.x, solo.box.z, solo.box.w, solo.box.d));
    seats.push({ ...solo.seat, hold: 'lan-can', rail: { d: cz - (id / 2 - SOLO_IN), h: RAIL_H + 0.05 } }); // lan can mặt tiền z cz
  }
  const long = longTeaTable(fadeLow, LONG_AT.x, LONG_AT.z, yf);
  boxes.push({ ...long.box, minY: up });
  high.boxes.push(rect(long.box.x, long.box.z, long.box.w, long.box.d));
  seats.push(...long.seats);
  for (const dx of DOUBLE_X) {
    const x = west + dx;
    lowTeaTable(fadeLow, x, DOUBLE_Z, yf, GO.hongMoc);
    boxes.push({ x, z: DOUBLE_Z, w: LOW_W, d: LOW_W, minY: up });
    high.boxes.push(rect(x, DOUBLE_Z, LOW_W, LOW_W));
    seats.push({ x, z: DOUBLE_Z - SEAT_GAP, y: yf, rotY: 0, hold: 'tra' }, { x, z: DOUBLE_Z + SEAT_GAP, y: yf, rotY: Math.PI, hold: 'tra' });
  }
  // lan can mặt tiền tầng 2 (hồi + sau trùng tường tầng 1, đã chặn) — chỉ chặn người ở tầng 2
  boxes.push({ x: 0, z: cz, w, d: 0.3, minY: yf - 0.4 }, ...stairs.boxes);
  high.boxes.push(rect(0, cz, w, 0.3));

  /* ---------- xà, mái, biển, đèn (mờ khi ở trong) ---------- */
  const y2 = yf + h2;
  addBeamBand(fade, w, d, y2, style);
  gableHipRoof(fade, { y: y2 + 0.5, w, d, over: 1.4, h: 2.2 * k, color: b.roofColor, ridgeColor: trim });
  addSign(fade, b.title, y2 - 0.45, cz + 0.2, 0.8, style);
  const hw = w / 2 + 1.6;
  const hd = d / 2 + 1.6;
  addLanterns(fade, [[-hw, y2 + 0.2, hd], [hw, y2 + 0.2, hd]], style);
  // đèn lồng dưới hiên lửng mặt tiền + dưới hiên mái tầng 2 (V-307; V-312: ra ngoài hàng cột — tầng 2 thấp, đèn trong lòng
  // sàn sẽ chắn camera): đêm sáng mặt tiền, quầng xuống sân / sàn lầu
  roomWash(lights, 0, 0, yf, iw - 0.6, id - 0.6, 0.3); // vũng sáng vàng kem phủ sàn tầng 2 như tầng 1 (V-330)
  for (const x of [xs[1], xs[2]]) {
    gauzeLantern(g, lights, x, y1 - 0.55, d / 2 + 0.75, 0, 0.2, 1.8);
    for (const z of [-cz - 0.75, cz + 0.75]) gauzeLantern(g, lights, x, y2 + 0.3, z, yf, 0.25, 2.2);
  }

  return {
    boxes,
    circles,
    pads: [
      { x: 0, z: 0, w: w + 0.6, d: d + 0.6, y: PLAT },
      frontRamp(w + 0.6, (d + 0.6) / 2, RAMP, PLAT),
      ...stairs.pads,
      { x: 0, z: 0, w: iw, d: id, y: yf, upper: true },
      ...bedTops,
      ...seatPads,
    ],
    floor: { x: 0, z: 0, w: w - 0.6, d: d - 0.6 },
    upperY: yf - 1,
    seats,
    service: serviceOf(b, style, xs, low, high, seats),
    lights,
    warm: { w: w + 2 * SLAB_OVER, d: d + 0.4, floor: yf - 0.02, top: y2 + 0.1, roof: y2 + 0.6 + 2.2 * k, over: 1.4 },
  };
}

/** Đầu quầy: cách mép quầy (x) bấy nhiêu m — tiểu nhị ra khỏi khe sau quầy ở đây (R-TRA-1). */
const COUNTER_OUT = 0.7;
/** Cửa: trước hàng cột mặt tiền, trên dốc. */
const DOOR_OUT = 0.45;

/** Mốc phục vụ (R-TRA-1): sau quầy → hai đầu quầy; cửa gian phía hồi phải; thang ngoài; chỗ đứng rót từng chỗ. */
function serviceOf(
  b: BuildingSpec,
  style: Style,
  xs: readonly number[],
  low: Pick<ServiceFloor, 'boxes' | 'circles'>,
  high: Pick<ServiceFloor, 'boxes' | 'circles'>,
  seats: readonly LocalSeat[],
): NonNullable<Shell['service']> {
  const { w, d } = b;
  const { yf, iw, id, stairs: L } = traLauLayout(b, style);
  const half = (w * 0.45) / 2;
  const counterZ = -d / 2 + 1.1;
  const behindZ = (-d / 2 + WALL + counterZ - 0.4) / 2; // giữa tường sau và mép sau mặt quầy
  const doorZ = d / 2 + PLAT_OVER + DOOR_OUT;
  const door = [(xs[xs.length - 2] + xs[xs.length - 1]) / 2, doorZ] as const;
  const xc = (L.x0 + L.x1) / 2;
  const zl = (L.zBack + L.zTop) / 2;
  return teaServiceLocal(
    {
      behind: [1, -1].map((e) => [
        [e * (half + 0.35), behindZ],
        [e * (half + COUNTER_OUT), counterZ],
      ]),
      door,
      stairs: [
        [xc, doorZ],
        [xc, L.zStart],
        [xc, zl],
        [iw / 2 - 0.6, zl],
      ],
      floors: [
        { y: PLAT, bounds: { minX: -w / 2, maxX: w / 2, minZ: -d / 2, maxZ: doorZ + 0.35 }, ...low },
        { y: yf, bounds: { minX: -iw / 2, maxX: iw / 2, minZ: -id / 2, maxZ: id / 2 }, ...high },
      ],
    },
    seats,
    (s) => (s.y > yf - 1 ? 2 : 1),
  );
}
