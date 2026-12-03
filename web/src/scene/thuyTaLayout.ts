/**
 * Số đo Mặc Trì Thuỷ Tạ (V-317, concept `design/concept/mac-tri-dinh/a-thuy-ta.png`) — thuần (không three), dùng chung cho hình
 * (`kien_truc/thuy_ta.ts`), va chạm / chỗ ngồi / tấm đi được (`buildings.ts`), chỗ gắn từ (`vatTu.ts`), cho cá ăn (`choCa.ts`).
 *
 * Hệ cục bộ của nhà (trước khi xoay `rotY`): mặt trước (nhìn ra ao) = +z. Sàn `w` (x) × `d` (z) cao `plinthH`; phần z ∈
 * [d/2 − over, d/2] chìa ra mặt nước trên cọc đá. Thân 3 gian `bodyW` × `bodyD`: hàng cột trước cách mép trước 1 m, vách sau gỗ có cửa
 * sổ tròn ở hàng cột sau. Ghế mỹ nhân kháo chạy ba mặt nước (mặt trước chừa khe giữa có 2 bậc đá xuống nước; hai đầu chỉ phần chìa ra
 * nước) — 6 chỗ ngồi. Lên sàn bằng một bậc đá giữa phần trên bờ ở mỗi đầu (±x). Gian giữa: án đá thấp, đệm cói sau án quay ra ao.
 */
import type { BuildingSpec } from './spec';

/** Số đo thuỷ tạ (`BuildingSpec.ta`) — ở đây (không ở spec.ts) để `vatTu.ts` dùng layout mà không tạo vòng import với spec.ts. */
export interface TaSpec {
  over: number;
  bodyW: number;
  bodyD: number;
  roofH: number;
}

/** Thuỷ tạ mặc định (concept 2026-12-03.4): chìa 3 m, thân 7,2 × 4,8, mái cao 1,25 m. */
export const DEFAULT_TA: TaSpec = { over: 3, bodyW: 7.2, bodyD: 4.8, roofH: 1.25 };

type Ta = Pick<BuildingSpec, 'w' | 'd' | 'pillarH' | 'pillarR' | 'plinthH' | 'ta'>;

export interface TaBox {
  x: number;
  z: number;
  /** rộng theo x, sâu theo z (hệ cục bộ) */
  w: number;
  d: number;
  /** mặt trên cao hơn nền (m) */
  h: number;
}

/** Một đoạn ghế mỹ nhân kháo: tâm, hướng nhìn ra ngoài (rad, 0 = +z), dài; chỗ ngồi dọc ghế (`seats`: lệch dọc ghế, m). */
export interface TaBench {
  x: number;
  z: number;
  rotY: number;
  len: number;
  seats: number[];
}

export interface TaLayout {
  ta: TaSpec;
  /** cao sàn, cột */
  h: number;
  colH: number;
  /** mép trước (z) của sàn; z bắt đầu phần chìa ra nước */
  front: number;
  shore: number;
  /** hàng cột trước / sau (z) */
  zF: number;
  zB: number;
  pillars: { x: number; z: number; r: number }[];
  /** cọc đá tròn đỡ phần chìa ra nước */
  posts: { x: number; z: number; r: number }[];
  benches: TaBench[];
  /** 2 bậc đá trong khe giữa mặt trước (từ sàn xuống mặt nước) */
  gapSteps: TaBox[];
  /** bậc lên sàn ở hai đầu (±x), giữa phần trên bờ */
  sideSteps: TaBox[];
  desk: TaBox;
  cushion: { x: number; z: number; r: number; h: number };
  /** ống bút, nghiên trên án */
  brushPot: { x: number; z: number };
  inkstone: { x: number; z: number };
  /** vách sau: tâm z, rộng, cao; cửa sổ tròn: tâm cao hơn sàn, bán kính */
  wall: { z: number; w: number; h: number; moonY: number; moonR: number };
  /** chỗ đứng cho cá ăn (bậc trên của khe), mặt nhìn ra ao (+z) */
  feed: { x: number; z: number; h: number };
  /** chỗ rắc mồi trên mặt nước, trước bậc dưới */
  lure: { x: number; z: number };
  /** phần không còn là "ao chặn" (dưới sàn chìa + khe bậc): hộp cục bộ minX…maxZ */
  cuts: { minX: number; maxX: number; minZ: number; maxZ: number }[];
}

/** Mặt ghế cao hơn sàn; tựa ghế cao hơn mặt ghế; ghế lùi vào trong mép sàn (m). */
export const TA_BENCH_H = 0.45;
export const TA_RAIL_H = 0.42;
const BENCH_IN = 0.32;
/** Nửa bề rộng khe bậc giữa mặt trước; sâu mỗi bậc (m). */
const GAP = 0.85;
const STEP_D = 0.42;
/** Hàng cột trước cách mép trước sàn (m). */
const COL_IN = 1;

export const taOf = (b: Pick<BuildingSpec, 'ta'>): TaSpec => ({ ...DEFAULT_TA, ...b.ta });

export function taLayout(b: Ta): TaLayout {
  const ta = taOf(b);
  const h = b.plinthH ?? 0.45;
  const colH = b.pillarH ?? 2.8;
  const r = b.pillarR ?? 0.2;
  const front = b.d / 2;
  const back = -b.d / 2;
  const shore = front - ta.over;
  const zF = front - COL_IN;
  const zB = zF - ta.bodyD;
  const xs = [-0.5, -1 / 6, 1 / 6, 0.5].map((k) => k * ta.bodyW);
  const pillars = [zF, zB].flatMap((z) => xs.map((x) => ({ x, z, r })));
  const ex = b.w / 2 - 0.4;
  const posts = [
    ...[-ex, -1.5, 1.5, ex].map((x) => ({ x, z: front - 0.4, r: 0.26 })),
    ...[-ex, ex].map((x) => ({ x, z: shore + 0.45, r: 0.26 })),
  ];
  const bz = front - BENCH_IN;
  const bx = b.w / 2 - BENCH_IN;
  const frontLen = bx - GAP;
  const sideLen = bz - shore;
  const benches: TaBench[] = [
    // chỗ ngồi giữa hai cột trước (cách khe 1,05 / 2,05 m) — camera ngồi sau lưng không vướng cột (R-DIEU-7)
    ...[-1, 1].map((s) => ({ x: (s * (bx + GAP)) / 2, z: bz, rotY: 0, len: frontLen, seats: [1.05, 2.05].map((k) => s * (k - frontLen / 2)) })),
    ...[-1, 1].map((s) => ({ x: s * bx, z: shore + sideLen / 2, rotY: (s * Math.PI) / 2, len: sideLen, seats: [0] })),
  ];
  const gapSteps: TaBox[] = [0.62, 0.28].map((k, i) => ({ x: 0, z: front + STEP_D * (i + 0.5), w: GAP * 2 - 0.1, d: STEP_D, h: h * k }));
  const landMid = (back + shore) / 2;
  const sideSteps: TaBox[] = [-1, 1].map((s) => ({ x: s * (b.w / 2 + 0.25), z: landMid, w: 0.5, d: 1.8, h: h / 2 }));
  const desk: TaBox = { x: 0, z: zB + ta.bodyD * 0.5, w: 1.8, d: 0.7, h: 0.4 };
  const cushion = { x: 0, z: desk.z - desk.d / 2 - 0.42, r: 0.34, h: 0.12 };
  const lastStep = gapSteps[gapSteps.length - 1];
  return {
    ta,
    h,
    colH,
    front,
    shore,
    zF,
    zB,
    pillars,
    posts,
    benches,
    gapSteps,
    sideSteps,
    desk,
    cushion,
    brushPot: { x: desk.w / 2 - 0.22, z: desk.z - 0.12 },
    inkstone: { x: -desk.w / 2 + 0.28, z: desk.z },
    // cửa sổ tròn theo cao cột (V-326 nâng trần: cột 2,8 → 4,2 m; 2,8 m giữ đúng số cũ 1,45 / 0,8)
    wall: { z: zB - 0.05, w: ta.bodyW, h: colH - 0.35, moonY: colH * 0.5 + 0.05, moonR: Math.min(1.1, (0.8 * colH) / 2.8) },
    feed: { x: 0, z: gapSteps[0].z, h: gapSteps[0].h },
    lure: { x: 0, z: lastStep.z + STEP_D / 2 + 0.9 },
    cuts: [
      { minX: -b.w / 2, maxX: b.w / 2, minZ: shore, maxZ: front },
      { minX: -GAP, maxX: GAP, minZ: front, maxZ: front + STEP_D * gapSteps.length },
    ],
  };
}

/** Điểm cục bộ (x, z) của nhà → toạ độ cảnh (xoay `rotY` độ quanh tâm nhà) — như `dinhSeatsAndHits`. */
export function taWorld(b: Pick<BuildingSpec, 'x' | 'z' | 'rotY'>, x: number, z: number): [number, number] {
  const a = ((b.rotY ?? 0) * Math.PI) / 180;
  return [b.x + x * Math.cos(a) + z * Math.sin(a), b.z - x * Math.sin(a) + z * Math.cos(a)];
}

/** Hộp cục bộ → hộp cảnh thẳng trục (nhà xoay bội 90°). */
export function taWorldBox(b: Pick<BuildingSpec, 'x' | 'z' | 'rotY'>, r: { minX: number; maxX: number; minZ: number; maxZ: number }): { minX: number; maxX: number; minZ: number; maxZ: number } {
  const [x0, z0] = taWorld(b, r.minX, r.minZ);
  const [x1, z1] = taWorld(b, r.maxX, r.maxZ);
  return { minX: Math.min(x0, x1), maxX: Math.max(x0, x1), minZ: Math.min(z0, z1), maxZ: Math.max(z0, z1) };
}

/** Chỗ ngồi của thuỷ tạ (toạ độ cảnh, chưa cộng cao nền): 6 ghế mỹ nhân kháo + đệm cói sau án (R-NGOI-1). */
export function taSeats(b: Ta & Pick<BuildingSpec, 'x' | 'z' | 'rotY'>): { x: number; z: number; y: number; rotY: number; kind: 'ghe' | 'dem' }[] {
  const L = taLayout(b);
  const a = ((b.rotY ?? 0) * Math.PI) / 180;
  const out: { x: number; z: number; y: number; rotY: number; kind: 'ghe' | 'dem' }[] = [];
  for (const g of L.benches) {
    const [tx, tz] = [Math.cos(g.rotY), -Math.sin(g.rotY)]; // dọc ghế
    for (const t of g.seats) {
      const [x, z] = taWorld(b, g.x + tx * t, g.z + tz * t);
      out.push({ x, z, y: L.h + TA_BENCH_H, rotY: g.rotY + a, kind: 'ghe' });
    }
  }
  const [cx, cz] = taWorld(b, L.cushion.x, L.cushion.z);
  out.push({ x: cx, z: cz, y: L.h + L.cushion.h, rotY: a, kind: 'dem' });
  return out;
}
