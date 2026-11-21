/**
 * Chỗ gắn từ trên vật (R-VAT-1, V-148): đọc **đặc tả cảnh** (luật 8 — không số vị trí mới) ra danh sách `{ kind, x, z, h, r }`
 * — loại vật (mã ở `VAT_KINDS`, từ do `zones/tuVat.ts` quyết), tâm, độ cao bong bóng trên đất (m), bán kính vật (m). Nguồn: nhà
 * (`kind`), cổng, nước, luống chè, nông trại (ao / chuồng gà / chuồng bò), ao sân nhà (`yardPond`), vườn rau, thuyền neo, đồ bày (mèo, chó, giá sách, bàn
 * trà, lầu thuyền), cửa vào nhà (cổng đi bộ sang cảnh `-trong`), `tuVat.extra`. Đồ trang trí đã đặt (lúc chạy): `decorVat`.
 * Thuần (không three) — độ cao chi tiết của từng loại vật là hình dạng, ở bảng dưới.
 */
import { teaSegments } from './luongCheLayout';
import type { SceneSpec, WaterSpec } from './spec';

/** Mã loại vật có từ (trùng khoá `VAT_TU` của `zones/tuVat.ts` — test gốc `tuVat.test.ts`). */
export const VAT_KINDS = ['nuoc', 'ca', 'cua', 'nha', 'tra', 'sach', 'cua-hang', 'trung', 'sua', 'rau', 'thuyen', 'meo', 'cho', 'ban', 'chu'] as const;
export type VatKindId = (typeof VAT_KINDS)[number];

export interface VatTuSpot {
  kind: VatKindId;
  x: number;
  z: number;
  /** độ cao bong bóng trên mặt đất tại (x, z), m */
  h: number;
  /** bán kính vật, m */
  r: number;
  /** khoá vật mang nghĩa trong cảnh (`vatKey`) — có dấu ở `vatNeo.ts` thì neo theo hộp bao thật (L-?1) */
  key?: string;
  /**
   * Từ gắn theo **khu** (vườn, nước, ao cá, luống chè — L-?1 "菜 vẫn lệch"): bong bóng neo vào phần tử thấy được của khu gần người
   * chơi nhất (`spotGan` ở `vatNeo.ts`), không phải tâm khu; khu không có phần tử thấy được → không hiện.
   */
  khu?: VatKhu;
}

/** Một phần tử thấy được của khu: tâm, bán kính (m), đỉnh vật trên đất `h` (m). */
export interface VatPhan {
  x: number;
  z: number;
  r: number;
  h: number;
}

/**
 * Khu nhiều phần: `nuoc` = ao nhỏ (nửa cạnh / bán kính ≤ `AO_NHO`) → giữa mặt ao; nước lớn (kênh, hồ) → điểm mặt nước gần người
 * chơi nhất, lùi vào trong mép `inset` m · `cac` = các
 * phần cố định theo đặc tả (đoạn luống chè) · `song` = phần lúc chạy theo khoá (`VatNeoSet.parts` — luống đang có rau).
 */
export type VatKhu =
  | ({ loai: 'nuoc'; inset: number } & Pick<WaterSpec, 'x' | 'z' | 'r' | 'w' | 'd' | 'rotY'>)
  | { loai: 'cac'; parts: VatPhan[] }
  | { loai: 'song' };

/** Cây vườn tính là 菜 (rau màu): cải, củ cải, bí, ngô — lúa (lương thực), cúc (hoa), dưa hấu (quả), trà (茶 riêng) không. */
export const RAU_CROPS: readonly string[] = ['cai', 'cu-cai', 'bi', 'ngo'];

/** Ao có bán kính / nửa cạnh lớn nhất ≤ bấy nhiêu m → bong bóng giữa mặt ao (không đè đầu nhân vật đứng ở bờ); lớn hơn → mép gần. */
export const AO_NHO = 6;

/**
 * Chỗ neo trên mặt nước [k] cho người chơi ở (px, pz): ao nhỏ → giữa ao (`r` = cỡ ao); nước lớn → điểm gần nhất lùi vào mép
 * `inset` (trục ngắn ≤ 2 × inset → giữa trục), `r` = bán kính phần.
 */
export function nuocGan(k: Extract<VatKhu, { loai: 'nuoc' }>, px: number, pz: number): { x: number; z: number; r: number } {
  const t = k.inset;
  const size = k.r ?? Math.max(k.w ?? 0, k.d ?? 0) / 2;
  if (size <= AO_NHO) return { x: k.x, z: k.z, r: size };
  if (k.r !== undefined) {
    const d = Math.hypot(px - k.x, pz - k.z);
    if (k.r <= 2 * t || d < 1e-6) return { x: k.x, z: k.z, r: k.r <= 2 * t ? k.r : t };
    const m = Math.min(d, k.r - t) / d;
    return { x: k.x + (px - k.x) * m, z: k.z + (pz - k.z) * m, r: t };
  }
  // cùng phép xoay với `waterSurfaceAt` (water.ts)
  const a = ((k.rotY ?? 0) * Math.PI) / 180;
  const dx = px - k.x;
  const dz = pz - k.z;
  const lx = dx * Math.cos(a) - dz * Math.sin(a);
  const lz = dx * Math.sin(a) + dz * Math.cos(a);
  const hw = (k.w ?? 0) / 2;
  const hd = (k.d ?? 0) / 2;
  const clamp = (v: number, h: number): number => (h <= 2 * t ? 0 : Math.max(-(h - t), Math.min(h - t, v)));
  const cx = clamp(lx, hw);
  const cz = clamp(lz, hd);
  const r = Math.max(t, hw <= 2 * t ? hw : 0, hd <= 2 * t ? hd : 0);
  return { x: k.x + cx * Math.cos(a) + cz * Math.sin(a), z: k.z - cx * Math.sin(a) + cz * Math.cos(a), r };
}

/** Khu mặt nước: ao tròn / chữ nhật → điểm gần người chơi; hồ lưỡi liềm → giữa bụng liềm (tâm ngoài không có nước). */
function waterKhu(w: WaterSpec, inset: number): VatKhu {
  if (w.shape === 'trang' && w.r !== undefined) {
    const a = ((w.rotY ?? 0) * Math.PI) / 180;
    const k = 0.7 * w.r; // bụng liềm: giữa vòng ngoài (R) và vòng trong (lệch 0,45 R, bán kính 0,85 R) — water.ts
    return { loai: 'cac', parts: [{ x: w.x + Math.sin(a) * k, z: w.z + Math.cos(a) * k, r: 0.3 * w.r, h: 0.06 }] };
  }
  return { loai: 'nuoc', inset, x: w.x, z: w.z, r: w.r, w: w.w, d: w.d, rotY: w.rotY };
}

/**
 * Khoá chỗ gắn ↔ vật dựng (L-?1): nơi dựng đánh dấu đúng vật mang nghĩa bằng khoá này (`vatNeo.mark`) — nhà, cổng, đồ bày,
 * thuyền neo, ổ trứng / bình sữa của nông trại.
 */
export const vatKey = {
  nha: (id: string): string => `nha:${id}`,
  cong: (id: string): string => `cong:${id}`,
  prop: (i: number): string => `prop:${i}`,
  thuyen: (i: number): string => `thuyen:${i}`,
  trung: 'nong:trung',
  sua: 'nong:sua',
  /** luống vườn đang có rau (phần lúc chạy — `CropLayer.plantTops`) */
  rau: 'khu:rau',
  /** cánh cửa vào / ra của nhà [id] (cổng đi bộ sang gian trong) */
  cuaVao: (id: string): string => `cua-vao:${id}`,
  /** món trang trí thứ [i] của danh sách đang đặt (`decorVat`) */
  decor: (i: number): string => `decor:${i}`,
} as const;

/** Phần đặc tả `tuVat` (phần cảnh `parts/tuVat.ts`). */
export interface TuVatSpec {
  /** cách mép vật ≤ near (m) → bong bóng (R-VAT-2) */
  near: number;
  /** ≤ far → chấm loa mờ */
  far: number;
  /** số bong bóng / chấm tối đa cùng lúc */
  bubbles: number;
  dots: number;
  /** chỗ gắn thêm tay */
  extra: { kind: string; x: number; z: number; h?: number; r?: number }[];
}

export const DEFAULT_TU_VAT: TuVatSpec = { near: 3, far: 12, bubbles: 3, dots: 4, extra: [] };

/** Độ cao bong bóng mặc định từng loại (m trên đất) — theo dáng vật. */
const LIFT: Record<VatKindId, number> = {
  nuoc: 1.4,
  ca: 1.6,
  cua: 4.2,
  nha: 6,
  tra: 5.5,
  sach: 6,
  'cua-hang': 5,
  trung: 3.2,
  sua: 2.8,
  rau: 1.4,
  thuyen: 2.2,
  meo: 1.1,
  cho: 1.3,
  ban: 1.5,
  chu: 2.2,
};

const BUILDING: Partial<Record<string, VatKindId>> = { 'tra-lau': 'tra', 'lau-sach': 'sach', 'cua-hang': 'cua-hang', 'nha-o': 'nha', 'nha-nho': 'nha', 'nha-tranh': 'nha' };
const PROP: Partial<Record<string, VatKindId>> = { meo: 'meo', cho: 'cho', 'gia-sach': 'sach', 'ban-tra': 'ban', 'lau-thuyen': 'thuyen' };
/** đồ trang trí Nhà của ta (`zones/decor.ts` DECOR_ITEMS) → loại vật */
const DECOR: Partial<Record<string, VatKindId>> = { 'ban-tra': 'ban', 'an-doc': 'ban', 'ke-sach': 'sach', 'tranh-chu': 'chu', 'ao-sen': 'nuoc' };

const isKind = (k: string): k is VatKindId => (VAT_KINDS as readonly string[]).includes(k);
const spot = (kind: VatKindId, x: number, z: number, r: number, h = LIFT[kind], key?: string, khu?: VatKhu): VatTuSpot => ({
  kind,
  x,
  z,
  h,
  r: Math.max(0, r),
  ...(key ? { key } : {}),
  ...(khu ? { khu } : {}),
});
/** Nước lớn: neo lùi vào mép bấy nhiêu m (水 trên mặt nước, không trên bờ). */
const INSET_NUOC = 1;

/** Chỗ gắn từ của cảnh theo đặc tả (R-VAT-1). */
export function vatTuSpots(spec: SceneSpec): VatTuSpot[] {
  const out: VatTuSpot[] = [];
  for (const b of spec.buildings) {
    const k = b.kind ? BUILDING[b.kind] : undefined;
    if (k) out.push(spot(k, b.x, b.z, Math.max(b.w, b.d) / 2, LIFT[k], vatKey.nha(b.id)));
  }
  for (const g of spec.gates) out.push(spot('cua', g.x, g.z, g.width / 2, LIFT.cua + 1, vatKey.cong(g.id)));
  for (const w of spec.water) out.push(spot('nuoc', w.x, w.z, w.r ?? Math.max(w.w ?? 0, w.d ?? 0) / 2, LIFT.nuoc, undefined, waterKhu(w, INSET_NUOC)));
  if (spec.teaRows.length) {
    const pts = spec.teaRows.flatMap((t) => [t.from, t.to]);
    const cx = pts.reduce((a, p) => a + p[0], 0) / pts.length;
    const cz = pts.reduce((a, p) => a + p[1], 0) / pts.length;
    const r = Math.max(...pts.map((p) => Math.hypot(p[0] - cx, p[1] - cz)));
    // 茶 trên đoạn luống chè gần nhất (đoạn mẫu như `luongChe.ts` dựng)
    const parts = spec.teaRows.flatMap((t) => teaSegments(t, spec.teaStyle)).map((g) => ({ x: g.x, z: g.z, r: Math.max(g.length, g.width) / 2, h: g.height }));
    out.push(spot('tra', cx, cz, r, 1.6, undefined, { loai: 'cac', parts }));
  }
  const f = spec.farm;
  if (f.enabled) {
    out.push(spot('ca', f.pond.x, f.pond.z, f.pond.r, LIFT.ca, undefined, { loai: 'nuoc', inset: INSET_NUOC, x: f.pond.x, z: f.pond.z, r: f.pond.r }));
    out.push(spot('trung', f.coop.x, f.coop.z, Math.max(f.coop.w, f.coop.d) / 2, LIFT.trung, vatKey.trung));
    out.push(spot('sua', f.cowPen.x, f.cowPen.z, Math.max(f.cowPen.w, f.cowPen.d) / 2, LIFT.sua, vatKey.sua));
  }
  // ao cá trang trí sân Nhà của ta (V-177): 鱼 giữa mặt ao như ao nông trại
  const y = spec.yardPond;
  if (y.enabled) out.push(spot('ca', y.pond.x, y.pond.z, y.pond.r, LIFT.ca, undefined, { loai: 'nuoc', inset: INSET_NUOC, x: y.pond.x, z: y.pond.z, r: y.pond.r }));
  const g = spec.garden;
  if (g.enabled && g.plots.length) {
    const cx = g.plots.reduce((a, p) => a + p.x, 0) / g.plots.length;
    const cz = g.plots.reduce((a, p) => a + p.z, 0) / g.plots.length;
    out.push(spot('rau', cx, cz, Math.max(...g.plots.map((p) => Math.hypot(p.x - cx, p.z - cz))), LIFT.rau, vatKey.rau, { loai: 'song' }));
  }
  spec.boats.forEach((b, i) => {
    if (b.moored && b.path[0]) out.push(spot('thuyen', b.path[0][0], b.path[0][1], 1.5, LIFT.thuyen, vatKey.thuyen(i)));
  });
  spec.props.forEach((p, i) => {
    const k = p.vat && isKind(p.vat) ? p.vat : PROP[p.kind]; // `vat` ghi đè loại (bàn trà sân nhà → 茶, V-177)
    if (k) out.push(spot(k, p.x, p.z, 0.6 * (p.scale ?? 1), LIFT[k] * (p.scale ?? 1), vatKey.prop(i)));
  });
  // cửa vào nhà = cổng đi bộ sang gian trong / từ gian trong ra (V-96)
  for (const p of spec.portals) {
    if (!p.scene.endsWith('-trong') && !spec.decorArea?.where?.startsWith('trong')) continue;
    const x = (p.area.from[0] + p.area.to[0]) / 2;
    const z = (p.area.from[1] + p.area.to[1]) / 2;
    // 门 trên cánh cửa thật của nhà gần cổng nhất (dấu `vatKey.cuaVao` ở `world.ts`)
    const home = nearestBuilding(spec, x, z);
    out.push(spot('cua', x, z, 0.8, 2.6, home ? vatKey.cuaVao(home.id) : undefined));
  }
  for (const e of spec.tuVat.extra) if (isKind(e.kind)) out.push(spot(e.kind, e.x, e.z, e.r ?? 0.6, e.h ?? LIFT[e.kind]));
  return out;
}

/** Nhà có cạnh gần (x, z) nhất (khung trục, bỏ xoay — đủ để ghép cổng với nhà của nó). */
function nearestBuilding(spec: SceneSpec, x: number, z: number): SceneSpec['buildings'][number] | null {
  let best: SceneSpec['buildings'][number] | null = null;
  let bd = Infinity;
  for (const b of spec.buildings) {
    const d = Math.hypot(Math.max(0, Math.abs(x - b.x) - b.w / 2), Math.max(0, Math.abs(z - b.z) - b.d / 2));
    if (d < bd) {
      bd = d;
      best = b;
    }
  }
  return best;
}

/** Chỗ gắn từ của đồ trang trí đang đặt (Nhà của ta — R-VAT-1); khoá `vatKey.decor(chỉ số món)`. */
export function decorVat(items: readonly { item: string; x: number; z: number }[]): VatTuSpot[] {
  const out: VatTuSpot[] = [];
  items.forEach((it, i) => {
    const k = DECOR[it.item];
    if (k) out.push(spot(k, it.x, it.z, 0.7, LIFT[k], vatKey.decor(i)));
  });
  return out;
}

/** Lỗi `tuVat` trong đặc tả (scene:check). */
export function checkTuVat(t: TuVatSpec): string[] {
  const out: string[] = [];
  if (!(t.near > 0 && t.far >= t.near)) out.push(`tuVat: near ${t.near} / far ${t.far} — cần 0 < near ≤ far`);
  if (!(t.bubbles >= 1 && t.dots >= 0)) out.push(`tuVat: bubbles ${t.bubbles} ≥ 1, dots ${t.dots} ≥ 0`);
  t.extra.forEach((e, i) => {
    if (!isKind(e.kind)) out.push(`tuVat.extra[${i}]: loại vật "${e.kind}" không có — dùng một trong ${VAT_KINDS.join(', ')}`);
  });
  return out;
}
