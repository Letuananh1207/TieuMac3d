/**
 * Đặc tả nông trại Nhà của ta (V-114, concept `design/concept/nong-trai-nha/`, thiết kế 2026-11-18.11 — R-NONG-1): chuồng gà,
 * ao cá + bến câu, chuồng bò con, giàn bầu bí. Thuần dữ liệu (không three) — `spec.ts` gộp vào `SceneSpec` (`farm`),
 * `nongTrai.ts` / `nongVat.ts` dựng. Mặc định **tắt** = cảnh cũ không đổi; số mặc định là chỗ đã chốt ở Nhà của ta.
 */

type XZ = [number, number];

export interface FarmSpec {
  enabled: boolean;
  /** sân gà rào tre thấp: tâm, rộng (x), sâu (z); chuồng tre mái ngói ở góc tây bắc sân */
  coop: { x: number; z: number; w: number; d: number; chickens: number };
  /** ao tròn bờ đá; bến gỗ từ bờ tây chạy về +x, đầu bến ở `pierEnd`. Hình (V-117): `aoCa.ts`. */
  pond: PondSpec;
  /** chuồng bò con: tâm, rộng, sâu của rào; mái che nửa đông; `rotY` (độ, bội của 90, mặc định 0): 90 = máng cỏ / lối vào quay về nam, 180 = đông, 270 = bắc */
  cowPen: { x: number; z: number; w: number; d: number; rotY?: number };
  /** giàn bầu bí vòm tre qua lối trục dọc z: cột ở x ± `half`, từ `z0` tới `z1`, đỉnh vòm cao `height` */
  trellis: { x: number; z0: number; z1: number; half: number; height: number };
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

/** Ao cá (R-NONG-1, hình V-117 — ảnh đích `design/concept/nong-trai-nha/ao-ca-dich.png`). Toạ độ lá / sen / cỏ nến: lệch so với tâm ao. */
export interface PondSpec {
  x: number;
  z: number;
  r: number;
  pierFrom: XZ;
  pierEnd: XZ;
  pierWidth: number;
  /** mặt ván bến cao hơn nền (m) — cũng là độ cao đứng câu */
  deckY: number;
  /** bán kính ngang trung bình một hòn đá cuội bờ (m) */
  stone: number;
  /** số bóng cá bơi dưới nước (0–6) */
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

/** Kích thước cố định (R-NONG-1) — Nhà của ta `farm.enabled: true` dùng đúng các số này. */
export const DEFAULT_FARM: FarmSpec = {
  enabled: false, // cảnh cũ không có nông trại
  coop: { x: -13, z: -10, w: 7, d: 5, chickens: 4 },
  pond: {
    x: 18,
    z: 0,
    r: 3.5,
    pierFrom: [13.6, 0],
    pierEnd: [16.6, 0],
    pierWidth: 1.4,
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
  cowPen: { x: 12, z: 8, w: 5, d: 4, rotY: 0 },
  trellis: { x: 0, z0: 8, z1: 11, half: 1.8, height: 2.9 },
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

/** Chuồng bò xoay 90 / 270 độ → rộng và sâu đổi chỗ trên bản đồ. */
export const penSwap = (p: { rotY?: number }): boolean => Math.round(((p.rotY ?? 0) % 180) / 90) % 2 !== 0 && Math.abs((p.rotY ?? 0) % 90) === 0;

/** Vùng cấm đặt đồ trang trí của từng công trình (R-NHA-7, nới 0,5 m) — `scene:check` so với `decorArea.keepOut`. */
export function farmKeepOut(f: FarmSpec): { label: string; from: XZ; to: XZ }[] {
  if (!f.enabled) return [];
  const p = f.pond;
  const t = f.trellis;
  return [
    { label: 'Chuồng gà', ...box(f.coop.x, f.coop.z, f.coop.w + 1, f.coop.d + 1) },
    { label: 'Ao cá', from: [Math.min(p.x - p.r, p.pierFrom[0]) - 0.5, p.z - p.r - 0.5], to: [p.x + p.r + 0.5, p.z + p.r + 0.5] },
    { label: 'Chuồng bò', ...(penSwap(f.cowPen) ? box(f.cowPen.x, f.cowPen.z, f.cowPen.d + 1, f.cowPen.w + 1) : box(f.cowPen.x, f.cowPen.z, f.cowPen.w + 1, f.cowPen.d + 1)) },
    { label: 'Giàn bầu bí', from: [t.x - t.half - 0.8, t.z0 - 0.5], to: [t.x + t.half + 0.8, t.z1 + 0.5] },
  ];
}

/** Kiểm nông trại: kích thước hợp lý, bến chạm ao, giàn đủ cao để đi qua (≥ 2,6 m), cột ngoài lối. */
export function checkFarm(f: FarmSpec, pathHalf = 1.2): string[] {
  if (!f.enabled) return [];
  const out: string[] = [];
  const pos = (n: number): boolean => Number.isFinite(n) && n > 0;
  if (!pos(f.coop.w) || !pos(f.coop.d) || f.coop.w < 4 || f.coop.d < 3) out.push('farm.coop: sân gà ≥ 4 × 3 m');
  if (f.coop.chickens < 0 || f.coop.chickens > 8) out.push('farm.coop.chickens: 0–8');
  if (!pos(f.pond.r) || f.pond.r < 2) out.push('farm.pond.r: ≥ 2 m');
  if (f.pond.fish < 0 || f.pond.fish > 6) out.push('farm.pond.fish: 0–6');
  if (!pos(f.pond.stone) || f.pond.stone > 0.8) out.push('farm.pond.stone: 0–0,8 m');
  if (!pos(f.pond.model.fit)) out.push('farm.pond.model.fit: > 0');
  if (!pos(f.pond.model.sy) || f.pond.model.sy > 2) out.push('farm.pond.model.sy: 0–2');
  const inPond = (d: [number, number, ...number[]]): boolean => Math.hypot(d[0], d[1]) < f.pond.r - 0.3;
  if (![...f.pond.lilies, ...f.pond.lotus].every(inPond)) out.push('farm.pond.lilies / lotus: phải nằm trên mặt ao');
  const end = f.pond.pierEnd;
  if (Math.hypot(end[0] - f.pond.x, end[1] - f.pond.z) >= f.pond.r) out.push('farm.pond.pierEnd: đầu bến phải nằm trên mặt ao');
  if (Math.hypot(f.pond.pierFrom[0] - f.pond.x, f.pond.pierFrom[1] - f.pond.z) <= f.pond.r) out.push('farm.pond.pierFrom: chân bến phải ở trên bờ');
  if (!pos(f.cowPen.w) || !pos(f.cowPen.d) || f.cowPen.w < 3 || f.cowPen.d < 3) out.push('farm.cowPen: ≥ 3 × 3 m');
  if ((f.cowPen.rotY ?? 0) % 90 !== 0) out.push('farm.cowPen.rotY: bội của 90 độ');
  if (f.trellis.height < 2.6) out.push('farm.trellis.height: ≥ 2,6 m (người đi qua dưới giàn)');
  if (f.trellis.half <= pathHalf + 0.3) out.push(`farm.trellis.half: cột phải ngoài lối (> ${pathHalf + 0.3} m)`);
  if (f.trellis.z1 <= f.trellis.z0) out.push('farm.trellis: z1 phải > z0');
  return out;
}
