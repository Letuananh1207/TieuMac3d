/**
 * Đặc tả nông trại Nhà của ta (V-114, concept `design/concept/nong-trai-nha/`, thiết kế 2026-11-18.11 — R-NONG-1): chuồng gà,
 * ao cá + bến câu, chuồng bò con, giàn bầu bí. Thuần dữ liệu (không three) — `spec.ts` gộp vào `SceneSpec` (`farm`),
 * `nongTrai.ts` / `nongVat.ts` dựng. Mặc định **tắt** = cảnh cũ không đổi; số mặc định là chỗ đã chốt ở Nhà của ta.
 */

import type { FarmRoamSpec } from './raChuongSpec';

export type { FarmRoamSpec, RoamField } from './raChuongSpec';

type XZ = [number, number];

/**
 * Phần nông trại cảnh này dựng (V-335 — R-LANG-2, R-LANG-11): `du` (mặc định — cảnh cũ) đủ chuồng + ao; `chuong` = khu nhà
 * (chuồng gà, chuồng bò, thùng thức ăn, vật nuôi — **không ao**); `ao` = ao làng: chỉ đồ câu (đệm, cần, phao, biển "Ao cá", khoá) —
 * mặt nước / bờ / cầu ván là của cảnh (`water`, `langQue.piers`), không dựng lại.
 */
export type FarmKhu = 'du' | 'chuong' | 'ao';
export const FARM_KHU: readonly FarmKhu[] = ['du', 'chuong', 'ao'];

export interface FarmSpec {
  enabled: boolean;
  /** phần dựng (V-335); thiếu = `du` */
  khu: FarmKhu;
  /**
   * chỗ đứng + hướng (độ, 0 = nhìn +z) khi tới bằng đường cũ của cảnh Nông trại đã gộp (`?vung=nong-trai`, `?qua=nong-trai` — R-LANG-2);
   * `null` (mặc định) = không có
   */
  arrive: { at: XZ; rotY: number } | null;
  /**
   * khu chuồng trong cảnh (V-335 — khu nhà gộp nông trại): đứng trong → cột nút Cửa hàng nông trại + Kho, ẩn nút Cửa hàng gia viên
   * (R-VUON-14); `null` (mặc định) = cả cảnh là nông trại (như map Nông trại cũ)
   */
  zone: { from: XZ; to: XZ } | null;
  /** sân gà rào tre thấp: tâm, rộng (x), sâu (z); chuồng tre mái ngói ở góc tây bắc sân */
  coop: CoopSpec;
  /** ao tròn bờ đá; bến gỗ từ bờ tây chạy về +x, đầu bến ở `pierEnd` — hoặc (V-123) dãy đệm ngồi câu + biển gỗ. Hình (V-117): `aoCa.ts`. */
  pond: PondSpec;
  /** chuồng bò con: tâm, rộng, sâu của rào; mái che nửa đông; `rotY` (độ, bội của 90, mặc định 0): 90 = máng cỏ / lối vào quay về nam, 180 = đông, 270 = bắc */
  cowPen: CowPenSpec;
  /** giàn bầu bí vòm tre (V-139: đã xoá khỏi nông trại — bỏ trường / `null` = không giàn): cột ở x ± `half`, từ `z0` tới `z1`, đỉnh vòm cao `height` */
  trellis?: null | { x: number; z0: number; z1: number; half: number; height: number };
  /** thùng thức ăn chung (V-145, R-NONG-14 — `thungThucAn.ts`); `null` (mặc định) = không có thùng (cảnh cũ) */
  feeder: FeederSpec | null;
  /** ngày ra bãi cỏ, đêm về chuồng (V-196, R-NONG-18 — `raChuongSpec.ts`); `null` (mặc định) = ở trong chuồng cả ngày như cũ */
  roam: FarmRoamSpec | null;
  colors: {
    bamboo: string;
    wood: string;
    darkWood: string;
    tile: string;
    straw: string;
    stone: string;
    /** đỉnh sáng của đá cuội bờ ao (đá chịu sáng: mã hex tối hơn màu thấy ≈ 25 %) */
    stoneTop: string;
    /** nước giữa ao (sâu) → `waterEdge` sát bờ — màu thấy đúng mã hex (nước không chịu sáng) */
    water: string;
    waterEdge: string;
    /** ván bến câu */
    plank: string;
    /** mặt đệm ngồi câu (V-123) / viền đậm quanh đệm */
    cushion: string;
    cushionRim: string;
    /** ổ khoá đồng trên đệm + thẻ biển khi ao cấm câu (R-NONG-16 — V-172) */
    lock: string;
    lotus: string;
    /** bông cỏ nến */
    cattail: string;
    leaf: string;
    lily: string;
    chicken: string;
    hen: string;
    cow: string;
  };
}

/**
 * Thùng gỗ 3 ngăn (Thóc · Cỏ khô · Thức ăn cá) đặt trên nền: tâm (x, z), dài `w` (3 ngăn xếp theo chiều dài), sâu `d`, cao `h` (m),
 * xoay `rotY` (độ, bội của 90 — 0 = dài theo trục x, mặt trước nhìn +z); màu lớp thóc / viên mồi (cỏ khô = `colors.straw`).
 */
export interface FeederSpec {
  x: number;
  z: number;
  w: number;
  d: number;
  h: number;
  rotY: number;
  grain: string;
  pellet: string;
}

/** Ao cá (R-NONG-1, hình V-117 — ảnh đích `design/concept/nong-trai-nha/ao-ca-dich.png`). Toạ độ lá / sen / cỏ nến: lệch so với tâm ao. */
export interface PondSpec {
  x: number;
  z: number;
  r: number;
  /** có bến gỗ code (mặc định true — cảnh cũ); false = không bến, câu ở các đệm `seats` (V-123, kiểu Mole bản web) */
  pier: boolean;
  pierFrom: XZ;
  pierEnd: XZ;
  pierWidth: number;
  /**
   * Chỗ ngồi câu dọc bờ (V-123): mỗi chỗ = đệm tròn đỏ trên bờ sát vòng đá + cần tre cắm sẵn chĩa ra nước, dây thõng, phao nhỏ.
   * `angle` (độ) = hướng từ tâm ao tới đệm, đo như `atan2(dz, dx)` (180 = bờ tây, 90 = nam). Rỗng (mặc định) = không có.
   */
  seats: { angle: number }[];
  /** tâm đệm cách tâm ao (m) — ngoài mép nước (> r) */
  seatDist: number;
  /** phao nằm cách đệm (m) về phía tâm ao */
  seatCast: number;
  /** bán kính đệm (m) */
  seatSize: number;
  /** V-125: true = cần + dây + phao chỉ hiện ở đệm đang câu (thu cần → ẩn); false (mặc định — cảnh cũ) = cần cắm sẵn ở mọi đệm */
  seatGearOnCast: boolean;
  /**
   * biển gỗ hai cọc cắm ở bờ (V-123): hướng `angle` (độ, như `seats`), cách tâm `dist` (m), chữ tiếng Việt (R-HUD-4); null = không có.
   * `face` (độ, cùng cách đo) = hướng mặt chữ nhìn ra; thiếu = `angle` (quay ra ngoài ao — cảnh cũ). V-172: quay về phía người tới.
   */
  sign: { angle: number; dist: number; text: string; face?: number } | null;
  /** mặt ván bến cao hơn nền (m) — cũng là độ cao đứng câu */
  deckY: number;
  /** bán kính ngang trung bình một hòn đá cuội bờ (m) */
  stone: number;
  /** số bóng cá dựng sẵn (0–6): trong game hiện đúng số cá trong ao (tối đa số này — L-32); Canvas 3D (không dữ liệu) hiện đủ */
  fish: number;
  /** lá súng [dx, dz, bán kính]; lá cuối có gợn tròn nhẹ */
  lilies: [number, number, number][];
  /** sen hồng [dx, dz, cỡ] (cỡ 1 ≈ hoa ∅ 0,5 m) */
  lotus: [number, number, number][];
  /** cụm cỏ nến [dx, dz] (bờ đông bắc) */
  cattails: XZ[];
  /**
   * `design/models/ao-ca.glb` (có thì thay vòng đá + bến code): bề ngang sau co (m), xoay quanh y (độ — bến về bờ tây), nâng
   * (m; âm = viền cỏ của model chìm dưới nền), `sy` = hệ số dẹt chiều cao (1 = giữ tỉ lệ; < 1 hạ mặt bến / đá cho khớp `deckY`),
   * `rimOnly` (mặc định false = model thay cả đá + bến code): true = model chỉ thay vòng đá, bến vẫn dựng bằng code theo
   * `pierFrom / pierEnd / pierWidth / deckY` (V-122 — model đã cắt bến, `web/scripts/ao-ca-bo-ben.mjs`)
   */
  model: { fit: number; rotY: number; y: number; sy: number; rimOnly: boolean };
}

/** Sân gà rào tre thấp: tâm, rộng (x), sâu (z); chuồng tre mái ngói ở góc tây bắc sân (bản code). */
export interface CoopSpec {
  x: number;
  z: number;
  w: number;
  d: number;
  /** đàn gà mẫu chỉ cho Canvas 3D (không dữ liệu); trong game sân gà hiện đúng số gà đã thả — `NongTrai` đặt lại ngay (L-32) */
  chickens: number;
  /**
   * `design/models/chuong-ga.glb` (V-118 — Tripo: chòi tre mái ngói + cầu thang + ổ rơm + sân rào + bát nước + máng). `null` /
   * không có (mặc định) hoặc thiếu file → chuồng code như cũ. Có → model thay chòi + rào + máng + bát code (gà, trứng, thóc
   * vẫn code; va chạm giữ nguyên). Model co ngang `fit` m (x) × `fitZ` m (z, mặc định = `fit`); chiều cao co theo `fit`, rồi
   * kéo / dẹt từng khúc: dưới `cut` m (tính từ đáy model, sau co) × `sy`, phần trên × `syTop` (mặc định = `sy`) — rào ngang
   * hông nhân vật mà chòi không quá cao. Xoay `rotY` (độ; 0 = lối vào rào nhìn nam), nâng `y` (m; âm = viền cỏ / nền sân của
   * model chìm dưới nền). `nest` = ổ rơm của model [dx, dy, dz] so với tâm sân + nền (trứng, nút nổi đặt ở đây); `hut` = ô chòi
   * + cầu thang [dx0, dz0, dx1, dz1] (gà không đi vào).
   */
  model: CoopModel | null;
  /**
   * Gà model `design/models/ga.glb` (V-20261120-133 — Tripo, gà trắng tròn, mặt nhìn −z). `null` (mặc định) hoặc thiếu file → gà
   * code như cũ. Có → mọi con dùng chung một model (InstancedMesh), cao `height` m; con lẻ (thứ 2, 4…) là gà nâu: vùng trắng
   * của texture nhân màu `brown` (mào / mỏ / chân / mắt giữ). Động (`gaDang.ts`): đi nhấp nhô `bob` m + lắc `sway` rad, cúi mổ
   * `peck` rad, chân bước `legSwing` rad (0 = chân đứng im).
   */
  chickenModel: ChickenModel | null;
}

/** Số liệu gà model (`CoopSpec.chickenModel`). */
export interface ChickenModel {
  height: number;
  brown: string;
  bob: number;
  sway: number;
  peck: number;
  legSwing: number;
}

/** Cách co / xoay một model Tripo của nông trại (chuồng gà, chuồng bò) — `placeFarmModel` (nongTrai.ts). */
export interface FarmModelFit {
  fit: number;
  fitZ?: number;
  rotY: number;
  y: number;
  sy: number;
  cut?: number;
  syTop?: number;
  /**
   * Kéo ngang một dải (V-20261120-124): sau co `fit`, phần model có x trong [x0, x1] (m, so với tâm model) giãn × `k`, hai
   * bên dời ra giữ nguyên dáng (cột, bình, đống rơm không phình) — rộng thêm (k − 1)(x1 − x0). Không có = co đều như cũ.
   */
  stretchX?: [number, number, number];
}

export interface CoopModel extends FarmModelFit {
  nest: [number, number, number];
  hut: [number, number, number, number];
}

/** Chuồng bò con: tâm, rộng, sâu của rào (trước khi xoay), `rotY` như `FarmSpec.cowPen`. */
export interface CowPenSpec {
  x: number;
  z: number;
  w: number;
  d: number;
  rotY?: number;
  /**
   * `design/models/chuong-bo.glb` (V-20261119-118 — Tripo: lán 4 cột mái ngói + nền rơm + rào chữ U có máng cỏ + đống rơm +
   * bình sữa trên ghế đẩu; không có bò). `null` / không có (mặc định) hoặc thiếu file → chuồng code như cũ. Có → model thay
   * lán + rào + máng + rơm + bình code (bò, cỏ trong máng, xô sữa vẫn code; va chạm ô chuồng giữ nguyên). Co / xoay như
   * `CoopModel` (`rotY` của model, không cộng `cowPen.rotY` — model đã quay máng về hướng `cowPen.rotY` chỉ định). Toạ độ
   * dưới đây so với tâm chuồng trên bản đồ (sau xoay): `cow` = chỗ bò đứng [dx, dz] (quay mặt ra máng), `trough` = mặt cỏ trong
   * máng [dx, dy, dz] (cỏ dọc trục x của model), `milk` = xô sữa [dx, dz] trên nền, `jug` = ghế đẩu + bình [dx, dz] (chặn 0,5 m).
   */
  model?: CowPenModel | null;
  /** bò con đi lại trong chuồng (V-20261120-124 — `boConDi.ts`); `null` / không có (mặc định) = đứng yên quay ra máng như cũ */
  roam?: CowRoam | null;
}

/**
 * Bò con đi lại (V-20261120-124): toạ độ so với tâm chuồng trên bản đồ (sau xoay). `area` = ô bò được đứng [dx0, dz0, dx1, dz1]
 * (tâm bò — đã chừa thân khỏi cột / rào / máng), `eat` = chỗ đứng ăn ở máng [dx, dz] (quay mặt ra máng). Giây: `idle` đứng thở,
 * `graze` cúi gặm, `look` quay nhìn quanh [min, max]; `speed` m/s, `turn` rad/s, `bow` góc cúi đầu (rad); người chơi trong `near` m
 * → quay nhìn `watch[0]` giây, nghỉ `watch[1]` giây mới nhìn lại.
 */
export interface CowRoam {
  area: [number, number, number, number];
  eat: [number, number];
  speed: number;
  turn: number;
  bow: number;
  idle: [number, number];
  graze: [number, number];
  look: [number, number];
  near: number;
  watch: [number, number];
  /** vung chân khi bước (rad, V-20261120-129 — cặp chân chéo đồng pha); không có / 0 = chân đứng im như cũ */
  legSwing?: number;
}

export interface CowPenModel extends FarmModelFit {
  cow: [number, number];
  trough: [number, number, number];
  milk: [number, number];
  jug: [number, number];
  /** dài lớp cỏ trong máng (m, dọc máng; mặc định 1,4) — máng kéo ngang theo `stretchX` thì dài theo */
  troughLen?: number;
}

/** Cảnh này có chuồng gà / chuồng bò / vật nuôi (khu `du`, `chuong`). */
export const farmHasPens = (f: Pick<FarmSpec, 'enabled' | 'khu'>): boolean => f.enabled && f.khu !== 'ao';
/** Cảnh này có ao câu (khu `du`, `ao`). */
export const farmHasPond = (f: Pick<FarmSpec, 'enabled' | 'khu'>): boolean => f.enabled && f.khu !== 'chuong';
/** Ao chỉ có đồ câu — nước, bờ, cầu ván là của cảnh (khu `ao` — ao làng R-LANG-11). */
export const farmPondGearOnly = (f: Pick<FarmSpec, 'khu'>): boolean => f.khu === 'ao';

/** Kích thước cố định (R-NONG-1) — Nhà của ta `farm.enabled: true` dùng đúng các số này. */
export const DEFAULT_FARM: FarmSpec = {
  enabled: false, // cảnh cũ không có nông trại
  khu: 'du',
  arrive: null,
  zone: null,
  coop: { x: -13, z: -10, w: 7, d: 5, chickens: 4, model: null, chickenModel: null },
  pond: {
    x: 18,
    z: 0,
    r: 3.5,
    pier: true,
    pierFrom: [13.6, 0],
    pierEnd: [16.6, 0],
    pierWidth: 1.4,
    seats: [],
    seatDist: 4.4,
    seatCast: 2.2,
    seatSize: 0.36,
    seatGearOnCast: false,
    sign: null,
    deckY: 0.25,
    stone: 0.36,
    fish: 5,
    lilies: [
      [0.05, -2.2, 0.42],
      [0.85, -1.45, 0.36],
      [1.75, -1.55, 0.62],
      [2.45, -0.5, 0.4],
      [-2.05, 1.3, 0.48],
    ],
    lotus: [
      [1.75, -1.55, 1.75],
      [-2.05, 1.3, 1.05],
    ],
    cattails: [
      [1.45, -2.75],
      [2.75, -1.55],
    ],
    model: { fit: 8.2, rotY: 0, y: 0, sy: 1, rimOnly: false },
  },
  cowPen: { x: 12, z: 8, w: 5, d: 4, rotY: 0, model: null, roam: null },
  feeder: null, // V-145: chỉ cảnh nông trại có thùng
  roam: null, // V-196: chỉ cảnh nông trại cho vật nuôi ra bãi
  colors: {
    bamboo: '#c9a86a',
    wood: '#8a6448',
    darkWood: '#5a4636',
    tile: '#4a5050',
    straw: '#e0bf6a',
    stone: '#5a564f',
    stoneTop: '#706b63',
    water: '#6fa9a0',
    waterEdge: '#8cc4b8',
    plank: '#c49a6a',
    cushion: '#b8372d',
    cushionRim: '#76211c',
    lock: '#d6a843',
    lotus: '#f3a6c4',
    cattail: '#7a5232',
    leaf: '#6f9a4e',
    lily: '#7fae5a',
    chicken: '#f6f1e6',
    hen: '#c88a52',
    cow: '#e2b04a',
  },
};

/** Ô chữ nhật (tâm, rộng, sâu) → `{from, to}`. */
const box = (x: number, z: number, w: number, d: number): { from: XZ; to: XZ } => ({ from: [x - w / 2, z - d / 2], to: [x + w / 2, z + d / 2] });

/** x sau `FarmModelFit.stretchX` (dải [x0, x1] giãn × k quanh giữa dải, hai bên dời ra); không có → giữ nguyên. */
export function stretchXAt(x: number, st?: readonly [number, number, number]): number {
  if (!st) return x;
  const [a, b, k] = st;
  const c = (a + b) / 2;
  const e = ((k - 1) * (b - a)) / 2;
  return x < a ? x - e : x > b ? x + e : c + (x - c) * k;
}

/** Chuồng bò xoay 90 / 270 độ → rộng và sâu đổi chỗ trên bản đồ. */
export const penSwap = (p: { rotY?: number }): boolean => Math.round(((p.rotY ?? 0) % 180) / 90) % 2 !== 0 && Math.abs((p.rotY ?? 0) % 90) === 0;

/** Điểm theo hướng `angle` (độ, `atan2(dz, dx)`) cách tâm ao `d` m. */
export function pondAt(p: Pick<PondSpec, 'x' | 'z'>, angle: number, d: number): XZ {
  const a = (angle * Math.PI) / 180;
  return [p.x + Math.cos(a) * d, p.z + Math.sin(a) * d];
}

/** Hướng mặt chữ biển "Ao cá" (độ) — `face` hoặc (thiếu) hướng ra ngoài ao. */
export const signFacing = (s: { angle: number; face?: number }): number => s.face ?? s.angle;

/** Chỗ ngồi câu (V-123): tâm đệm [x, z], phao [fx, fz] (cách đệm `seatCast` về phía tâm ao). */
export function pondSeats(p: PondSpec): { x: number; z: number; fx: number; fz: number }[] {
  return p.seats.map(({ angle }) => {
    const [x, z] = pondAt(p, angle, p.seatDist);
    const [fx, fz] = pondAt(p, angle, p.seatDist - p.seatCast);
    return { x, z, fx, fz };
  });
}

/** Khung bao ao + bến / đệm / biển, nới 0,5 m (vùng cấm đặt đồ — R-NHA-7). */
function pondBox(p: PondSpec): { from: XZ; to: XZ } {
  const pts: [number, number, number][] = [[p.x, p.z, p.r]];
  if (p.pier) pts.push([p.pierFrom[0], p.pierFrom[1], 0]);
  for (const s of pondSeats(p)) pts.push([s.x, s.z, p.seatSize]);
  if (p.sign) pts.push([...pondAt(p, p.sign.angle, p.sign.dist), 0.6]);
  return {
    from: [Math.min(...pts.map(([x, , r]) => x - r)) - 0.5, Math.min(...pts.map(([, z, r]) => z - r)) - 0.5],
    to: [Math.max(...pts.map(([x, , r]) => x + r)) + 0.5, Math.max(...pts.map(([, z, r]) => z + r)) + 0.5],
  };
}

/** Vùng cấm đặt đồ trang trí của từng công trình (R-NHA-7, nới 0,5 m) — `scene:check` so với `decorArea.keepOut`. */
export function farmKeepOut(f: FarmSpec): { label: string; from: XZ; to: XZ }[] {
  if (!f.enabled) return [];
  const p = f.pond;
  const t = f.trellis;
  const pens = farmHasPens(f);
  return [
    ...(pens ? [{ label: 'Chuồng gà', ...box(f.coop.x, f.coop.z, f.coop.w + 1, f.coop.d + 1) }] : []),
    ...(farmHasPond(f) ? [{ label: 'Ao cá', ...pondBox(p) }] : []),
    ...(pens ? [{ label: 'Chuồng bò', ...(penSwap(f.cowPen) ? box(f.cowPen.x, f.cowPen.z, f.cowPen.d + 1, f.cowPen.w + 1) : box(f.cowPen.x, f.cowPen.z, f.cowPen.w + 1, f.cowPen.d + 1)) }] : []),
    ...(t ? [{ label: 'Giàn bầu bí', from: [t.x - t.half - 0.8, t.z0 - 0.5] as XZ, to: [t.x + t.half + 0.8, t.z1 + 0.5] as XZ }] : []),
  ];
}

/** Kiểm nông trại: kích thước hợp lý, bến chạm ao, giàn đủ cao để đi qua (≥ 2,6 m), cột ngoài lối. */
export function checkFarm(f: FarmSpec, pathHalf = 1.2): string[] {
  if (!f.enabled) return [];
  const out: string[] = [];
  const pos = (n: number): boolean => Number.isFinite(n) && n > 0;
  if (!pos(f.coop.w) || !pos(f.coop.d) || f.coop.w < 4 || f.coop.d < 3) out.push('farm.coop: sân gà ≥ 4 × 3 m');
  if (f.coop.chickens < 0 || f.coop.chickens > 8) out.push('farm.coop.chickens: 0–8');
  const fitProblems = (m: FarmModelFit, key: string): void => {
    if (!pos(m.fit) || (m.fitZ !== undefined && !pos(m.fitZ))) out.push(`${key}.fit / fitZ: > 0`);
    if (!pos(m.sy) || m.sy > 2 || (m.syTop !== undefined && (!pos(m.syTop) || m.syTop > 2))) out.push(`${key}.sy / syTop: 0–2`);
  };
  const gm = f.coop.chickenModel;
  if (gm) {
    if (!(gm.height >= 0.2 && gm.height <= 1.2)) out.push('farm.coop.chickenModel.height: 0,2–1,2 m');
    if (!/^#[0-9a-f]{6}$/i.test(gm.brown)) out.push('farm.coop.chickenModel.brown: mã màu #rrggbb');
    if (gm.bob < 0 || gm.bob > 0.2 || gm.sway < 0 || gm.sway > 0.5) out.push('farm.coop.chickenModel.bob / sway: 0–0,2 m / 0–0,5 rad');
    if (gm.peck < 0 || gm.peck > 1.2 || gm.legSwing < 0 || gm.legSwing > 0.8) out.push('farm.coop.chickenModel.peck / legSwing: 0–1,2 / 0–0,8 rad');
  }
  const cm = f.coop.model;
  if (cm) {
    fitProblems(cm, 'farm.coop.model');
    const [nx, , nz] = cm.nest;
    const [h0, k0, h1, k1] = cm.hut;
    if (Math.abs(nx) > f.coop.w / 2 || Math.abs(nz) > f.coop.d / 2 || h0 >= h1 || k0 >= k1) out.push('farm.coop.model.nest / hut: phải nằm trong sân, ô chòi x0 < x1, z0 < z1');
  }
  if (!FARM_KHU.includes(f.khu)) out.push(`farm.khu: một trong ${FARM_KHU.join(' / ')}`);
  if (f.arrive && !(f.arrive.at.every(Number.isFinite) && Number.isFinite(f.arrive.rotY))) out.push('farm.arrive: at [x, z] + rotY (độ)');
  if (f.zone && !(f.zone.from[0] < f.zone.to[0] && f.zone.from[1] < f.zone.to[1])) out.push('farm.zone: from < to');
  if (f.zone && f.arrive && !(f.arrive.at[0] >= f.zone.from[0] && f.arrive.at[0] <= f.zone.to[0] && f.arrive.at[1] >= f.zone.from[1] && f.arrive.at[1] <= f.zone.to[1])) out.push('farm.arrive: chỗ tới phải nằm trong farm.zone');
  if (farmHasPond(f)) checkPond(f, out);
  if (!pos(f.cowPen.w) || !pos(f.cowPen.d) || f.cowPen.w < 3 || f.cowPen.d < 3) out.push('farm.cowPen: ≥ 3 × 3 m');
  if ((f.cowPen.rotY ?? 0) % 90 !== 0) out.push('farm.cowPen.rotY: bội của 90 độ');
  const pm = f.cowPen.model;
  if (pm) {
    fitProblems(pm, 'farm.cowPen.model');
    const [hw, hd] = penSwap(f.cowPen) ? [f.cowPen.d / 2, f.cowPen.w / 2] : [f.cowPen.w / 2, f.cowPen.d / 2];
    const inside = ([dx, dz]: readonly number[]): boolean => Math.abs(dx) <= hw && Math.abs(dz) <= hd;
    if (![pm.cow, [pm.trough[0], pm.trough[2]], pm.milk, pm.jug].every(inside)) out.push('farm.cowPen.model.cow / trough / milk / jug: phải nằm trong ô chuồng');
  }
  for (const [key, m] of [['farm.coop.model', f.coop.model], ['farm.cowPen.model', pm]] as const) {
    const st = m?.stretchX;
    if (st && (st[0] >= st[1] || !pos(st[2]) || st[2] > 4)) out.push(`${key}.stretchX: x0 < x1, k 0–4`);
  }
  const ro = f.cowPen.roam;
  if (ro) {
    const [hw, hd] = penSwap(f.cowPen) ? [f.cowPen.d / 2, f.cowPen.w / 2] : [f.cowPen.w / 2, f.cowPen.d / 2];
    const [a0, b0, a1, b1] = ro.area;
    if (a0 >= a1 || b0 >= b1 || Math.max(Math.abs(a0), Math.abs(a1)) > hw || Math.max(Math.abs(b0), Math.abs(b1)) > hd) out.push('farm.cowPen.roam.area: x0 < x1, z0 < z1, trong ô chuồng');
    else if (ro.eat[0] < a0 || ro.eat[0] > a1 || ro.eat[1] < b0 || ro.eat[1] > b1) out.push('farm.cowPen.roam.eat: phải nằm trong area');
    if (![ro.speed, ro.turn, ro.near].every(pos) || ro.speed > 2) out.push('farm.cowPen.roam.speed / turn / near: > 0 (speed ≤ 2 m/s)');
    if (ro.bow < 0 || ro.bow > 1) out.push('farm.cowPen.roam.bow: 0–1 rad');
    if ((ro.legSwing ?? 0) < 0 || (ro.legSwing ?? 0) > 0.7) out.push('farm.cowPen.roam.legSwing: 0–0,7 rad');
    if (![ro.idle, ro.graze, ro.look, ro.watch].every(([lo, hi]) => lo > 0 && hi >= lo)) out.push('farm.cowPen.roam.idle / graze / look / watch: 0 < min ≤ max');
  }
  const fd = f.feeder;
  if (fd) {
    if (!(fd.w >= 0.6 && fd.w <= 3) || !(fd.d >= 0.4 && fd.d <= 2) || !(fd.h >= 0.3 && fd.h <= 1.2)) out.push('farm.feeder: dài 0,6–3 · sâu 0,4–2 · cao 0,3–1,2 m');
    if (fd.rotY % 90 !== 0) out.push('farm.feeder.rotY: bội của 90 độ');
    if (![fd.grain, fd.pellet].every((c) => /^#[0-9a-f]{6}$/i.test(c))) out.push('farm.feeder.grain / pellet: mã màu #rrggbb');
    const half = Math.round(fd.rotY / 90) % 2 === 0 ? [fd.w / 2, fd.d / 2] : [fd.d / 2, fd.w / 2];
    const hit = (cx: number, cz: number, hw: number, hd: number): boolean => Math.abs(fd.x - cx) < half[0] + hw && Math.abs(fd.z - cz) < half[1] + hd;
    const pen = penSwap(f.cowPen) ? [f.cowPen.d / 2, f.cowPen.w / 2] : [f.cowPen.w / 2, f.cowPen.d / 2];
    if (hit(f.coop.x, f.coop.z, f.coop.w / 2, f.coop.d / 2) || hit(f.cowPen.x, f.cowPen.z, pen[0], pen[1])) out.push('farm.feeder: không đè sân gà / chuồng bò');
    // V-166: cách rào sân gà / chuồng bò ≥ 0,6 m
    const gap = (cx: number, cz: number, hw: number, hd: number): number => Math.max(Math.abs(fd.x - cx) - half[0] - hw, Math.abs(fd.z - cz) - half[1] - hd);
    if (gap(f.coop.x, f.coop.z, f.coop.w / 2, f.coop.d / 2) < 0.595 || gap(f.cowPen.x, f.cowPen.z, pen[0], pen[1]) < 0.595) out.push('farm.feeder: cách rào sân gà / chuồng bò ≥ 0,6 m');
    if (farmHasPond(f) && Math.hypot(fd.x - f.pond.x, fd.z - f.pond.z) < f.pond.r + 1) out.push('farm.feeder: cách mép ao ≥ 1 m');
  }
  const tr = f.trellis;
  if (tr) {
    if (tr.height < 2.6) out.push('farm.trellis.height: ≥ 2,6 m (người đi qua dưới giàn)');
    if (tr.half <= pathHalf + 0.3) out.push(`farm.trellis.half: cột phải ngoài lối (> ${pathHalf + 0.3} m)`);
    if (tr.z1 <= tr.z0) out.push('farm.trellis: z1 phải > z0');
  }
  return out;
}

/** Kiểm ao + chỗ câu (khu có ao): cỡ, bến chạm ao, đệm trên bờ, phao trên mặt nước, biển trên bờ. */
function checkPond(f: FarmSpec, out: string[]): void {
  const pos = (n: number): boolean => Number.isFinite(n) && n > 0;
  if (!pos(f.pond.r) || f.pond.r < 2) out.push('farm.pond.r: ≥ 2 m');
  if (f.pond.fish < 0 || f.pond.fish > 6) out.push('farm.pond.fish: 0–6');
  if (!pos(f.pond.stone) || f.pond.stone > 0.8) out.push('farm.pond.stone: 0–0,8 m');
  if (!pos(f.pond.model.fit)) out.push('farm.pond.model.fit: > 0');
  if (!pos(f.pond.model.sy) || f.pond.model.sy > 2) out.push('farm.pond.model.sy: 0–2');
  const inPond = (d: [number, number, ...number[]]): boolean => Math.hypot(d[0], d[1]) < f.pond.r - 0.3;
  const gearOnly = farmPondGearOnly(f); // ao làng: lá / sen / cỏ nến không dựng (mặt nước của cảnh)
  if (!gearOnly && ![...f.pond.lilies, ...f.pond.lotus].every(inPond)) out.push('farm.pond.lilies / lotus: phải nằm trên mặt ao');
  const p = f.pond;
  if (p.pier) {
    const end = p.pierEnd;
    if (Math.hypot(end[0] - p.x, end[1] - p.z) >= p.r) out.push('farm.pond.pierEnd: đầu bến phải nằm trên mặt ao');
    if (Math.hypot(p.pierFrom[0] - p.x, p.pierFrom[1] - p.z) <= p.r) out.push('farm.pond.pierFrom: chân bến phải ở trên bờ');
  } else if (!p.seats.length) out.push('farm.pond: không bến thì cần ít nhất một chỗ ngồi câu (seats)');
  if (p.seats.length > 6) out.push('farm.pond.seats: tối đa 6 chỗ');
  if (p.seats.length) {
    if (!pos(p.seatSize) || p.seatSize > 0.6) out.push('farm.pond.seatSize: 0–0,6 m');
    // vòng chặn mép nước (aoCa.ts) với tới r + 0,35; người bán kính 0,5 → đứng / ngồi giữa đệm được khi seatDist ≥ r + 0,85
    if (p.seatDist - p.seatSize <= p.r || p.seatDist < p.r + 0.85) out.push('farm.pond.seatDist: đệm phải nằm trên bờ, ngoài vòng chặn mép nước (seatDist ≥ r + 0,85)');
    if (p.seatDist - p.seatCast > p.r - 0.6 || p.seatDist - p.seatCast < 0) out.push('farm.pond.seatCast: phao phải nằm trên mặt ao, cách mép ≥ 0,6 m');
    const s = pondSeats(p);
    for (let i = 1; i < s.length; i++)
      for (let j = 0; j < i; j++) if (Math.hypot(s[i].x - s[j].x, s[i].z - s[j].z) < 1.6) out.push(`farm.pond.seats[${i}]: cách đệm ${j} < 1,6 m`);
    for (const [i, q] of s.entries())
      if (!gearOnly && p.lilies.some(([dx, dz, r]) => Math.hypot(q.fx - p.x - dx, q.fz - p.z - dz) < r + 0.15)) out.push(`farm.pond.seats[${i}]: phao rơi trên lá súng`);
  }
  if (p.sign) {
    if (!p.sign.text.trim()) out.push('farm.pond.sign.text: cần chữ');
    if (p.sign.dist <= p.r + 0.3) out.push('farm.pond.sign.dist: biển phải cắm trên bờ');
  }
}
