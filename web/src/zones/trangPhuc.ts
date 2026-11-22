/**
 * Trang phục (R-TP-1…3, R-TP-6): 7 vị trí, danh mục món / bộ + giá, đồ đã có / đang mặc, luật mặc / cởi. **Bản chép** của
 * `app/lib/journey/outfit.dart` (Dart là nguồn thật khi có Flutter — cầu nối `getOutfit` / `outfitAct`); chạy ở ví thử khi
 * không có Flutter (R-TIEN-7, `walletRules.ts` `outfitTrialAct`). **Đổi luật → sửa cả hai**, test cùng ví dụ sổ `TP.md`.
 * Thuần — không DOM, không three.
 */
import type { Gender } from './gioiTinh';

/** 7 vị trí (như 摩尔, bỏ "Nền") theo thứ tự lọc của túi đồ (R-TP-3). */
export const OUTFIT_SLOTS = ['dau', 'mat', 'co', 'tay', 'than', 'chan', 'trang-tri'] as const;
export type OutfitSlot = (typeof OUTFIT_SLOTS)[number];

/** Tên vị trí trên màn (chỉ tiếng Việt — R-HUD-4). */
export const SLOT_NAMES: Record<OutfitSlot, string> = {
  dau: 'Đầu',
  mat: 'Mặt',
  co: 'Cổ',
  tay: 'Tay',
  than: 'Thân',
  chan: 'Chân',
  'trang-tri': 'Trang trí',
};

/** Cách gắn lên nhân vật (phần A): `luoi` = lưới có xương thay vùng gốc · `cung` = vật cứng gắn vào xương. */
export type OutfitKind = 'luoi' | 'cung';

/** Một món: `gia` Văn tiền (0 = đồ nhập môn, không bán); `model` = file món (`design/models/do/`), đồ nhập môn = lưới gốc. */
export interface OutfitItem {
  id: string;
  ten: string;
  slot: OutfitSlot;
  bo: string;
  gia: number;
  kieu: OutfitKind;
  model?: string;
  /** vùng lưới gốc bị món che (ẩn khi mặc) */
  che?: readonly ('than' | 'tay' | 'chan')[];
}

/** Một bộ: các món theo thứ tự trên trang sách mẫu. */
export interface OutfitSet {
  id: string;
  ten: string;
  mon: readonly string[];
}

/** Bộ nhập môn — đồ nhân vật đang mặc: luôn có, không bán, không vào sách mẫu (R-TP-2, R-TP-3). */
export const BASE_SET = 'nhap-mon';

const luoiThan = (id: string, ten: string, bo: string, gia: number): OutfitItem => ({ id, ten, slot: 'than', bo, gia, kieu: 'luoi', model: `do/${id}.glb`, che: ['than', 'tay'] });
const luoiChan = (id: string, ten: string, bo: string, gia: number): OutfitItem => ({ id, ten, slot: 'chan', bo, gia, kieu: 'luoi', model: `do/${id}.glb`, che: ['chan'] });
const cung = (id: string, ten: string, slot: OutfitSlot, bo: string, gia: number): OutfitItem => ({ id, ten, slot, bo, gia, kieu: 'cung', model: `do/${id}.glb` });

/** Danh mục đợt 1 (sổ `TP.md`, kế hoạch mục E) — như `outfitItems` ở Dart. Model chưa có (phần A / E) → nhân vật giữ lưới gốc. */
export const OUTFIT_ITEMS: readonly OutfitItem[] = [
  { id: 'ao-nhap-mon', ten: 'Áo nhập môn', slot: 'than', bo: BASE_SET, gia: 0, kieu: 'luoi' },
  { id: 'giay-nhap-mon', ten: 'Giày nhập môn', slot: 'chan', bo: BASE_SET, gia: 0, kieu: 'luoi' },
  cung('khan-vuong', 'Khăn vuông thư sinh', 'dau', 'thu-sinh', 80),
  luoiThan('ao-giao-linh', 'Áo giao lĩnh xanh trúc', 'thu-sinh', 180),
  luoiChan('giay-vai-den', 'Giày vải đen', 'thu-sinh', 70),
  cung('tui-sach', 'Túi sách đeo hông', 'trang-tri', 'thu-sinh', 50),
  cung('non-la', 'Nón lá tre', 'dau', 'nong-gia', 70),
  luoiThan('ao-vai-tho', 'Áo ngắn vải thô', 'nong-gia', 150),
  luoiChan('giay-co', 'Giày cỏ', 'nong-gia', 60),
  cung('tram-hoa-dao', 'Trâm hoa đào', 'dau', 'du-xuan', 60),
  cung('khan-lua', 'Khăn lụa quàng cổ', 'co', 'du-xuan', 60),
  cung('quat-tron', 'Quạt tròn', 'tay', 'du-xuan', 70),
];

/** Bộ (Bộ nhập môn đầu tiên — ô "Cả bộ" luôn có) — như `outfitSets` ở Dart. */
export const OUTFIT_SETS: readonly OutfitSet[] = [
  { id: BASE_SET, ten: 'Bộ nhập môn', mon: ['ao-nhap-mon', 'giay-nhap-mon'] },
  { id: 'thu-sinh', ten: 'Thư sinh', mon: ['khan-vuong', 'ao-giao-linh', 'giay-vai-den', 'tui-sach'] },
  { id: 'nong-gia', ten: 'Nông gia', mon: ['non-la', 'ao-vai-tho', 'giay-co'] },
  { id: 'du-xuan', ten: 'Du xuân', mon: ['tram-hoa-dao', 'khan-lua', 'quat-tron'] },
];

/** Trang sách mẫu (R-TP-1): mỗi trang 2 bộ theo thứ tự danh mục, bỏ Bộ nhập môn. */
export function bookPages(sets: readonly OutfitSet[] = OUTFIT_SETS): OutfitSet[][] {
  const sale = sets.filter((s) => s.id !== BASE_SET);
  const pages: OutfitSet[][] = [];
  for (let i = 0; i < sale.length; i += 2) pages.push(sale.slice(i, i + 2));
  return pages;
}

export const outfitItem = (id: string): OutfitItem | undefined => OUTFIT_ITEMS.find((i) => i.id === id);
export const isBaseItem = (id: string): boolean => outfitItem(id)?.bo === BASE_SET;

/** Món nhập môn của vị trí (Thân / Chân — cởi thì về món này); vị trí khác → `undefined`. */
export function baseItemOf(slot: string): string | undefined {
  return slot === 'than' ? 'ao-nhap-mon' : slot === 'chan' ? 'giay-nhap-mon' : undefined;
}

/** Đồ đã mua (`co`, thứ tự mua — không gồm đồ nhập môn) + đang mặc (`mac`: vị trí → mã; Thân / Chân luôn có) — dạng cầu nối. */
export interface OutfitState {
  co: string[];
  mac: Partial<Record<OutfitSlot, string>>;
}

export const DEFAULT_WORN: Readonly<Partial<Record<OutfitSlot, string>>> = { than: 'ao-nhap-mon', chan: 'giay-nhap-mon' };

export const freshOutfit = (): OutfitState => ({ co: [], mac: { ...DEFAULT_WORN } });

/** Đã có [id] (đã mua hoặc đồ nhập môn)? */
export const owns = (s: OutfitState, id: string): boolean => isBaseItem(id) || s.co.includes(id);

/** Thêm đồ nhập môn vào Thân / Chân còn trống; thứ tự theo [OUTFIT_SLOTS]. */
function withBase(m: Partial<Record<string, string>>): Partial<Record<OutfitSlot, string>> {
  const out: Partial<Record<OutfitSlot, string>> = {};
  for (const s of OUTFIT_SLOTS) {
    const id = m[s] ?? baseItemOf(s);
    if (id) out[s] = id;
  }
  return out;
}

/** Đọc đồ đã lưu / câu trả lời cầu nối (R-TP-6): món lạ / trùng / nhập môn bỏ khỏi đã mua; món đang mặc lạ / chưa có / sai vị trí
 *  bỏ; Thân / Chân trống → đồ nhập môn. */
export function parseOutfit(v: unknown): OutfitState {
  const o = v && typeof v === 'object' ? (v as Record<string, unknown>) : {};
  const co = [...new Set(Array.isArray(o.co) ? o.co.filter((x): x is string => typeof x === 'string' && !!outfitItem(x) && !isBaseItem(x)) : [])];
  const s: OutfitState = { co, mac: {} };
  const mac: Record<string, string> = {};
  if (o.mac && typeof o.mac === 'object' && !Array.isArray(o.mac)) {
    for (const [k, id] of Object.entries(o.mac as Record<string, unknown>)) {
      if (typeof id === 'string' && outfitItem(id)?.slot === k && owns(s, id)) mac[k] = id;
    }
  }
  return { co, mac: withBase(mac) };
}

/* ---------- theo giới tính (R-TP-1, R-TP-6, V-251) ---------- */

/** Món lưới (Thân / Chân) **đã có bản nữ** — file `do/<mã>-nu.glb`. Đợt đầu chưa có món nào (chờ model nữ — kế hoạch V-251 phần D). */
export const BAN_NU: ReadonlySet<string> = new Set<string>();

/** Đồ cứng **tạm ẩn** với nữ (R-TP-1, người dùng 2026-11-23): model nữ đã có trâm hoa đào trên búi (→ hai trâm); khăn vuông chưa soát
 *  trên búi nữ. Soát xong / có chỗ gắn riêng cho nữ → bỏ khỏi đây. */
export const AN_NU: ReadonlySet<string> = new Set(['tram-hoa-dao', 'khan-vuong']);

/** Món hợp giới [g] (R-TP-1): đồ cứng (trừ `AN_NU` với nữ) + đồ nhập môn (lưới gốc của model mỗi giới) dùng chung; món lưới chỉ
 *  khi có bản của giới. */
export function fitsGender(item: OutfitItem, g: Gender): boolean {
  if (g === 'nam' || item.bo === BASE_SET) return true;
  return item.kieu === 'cung' ? !AN_NU.has(item.id) : BAN_NU.has(item.id);
}

/** Mã [id] là món hợp giới [g]? Mã lạ → không. */
function fitsId(id: string | undefined, g: Gender): boolean {
  const i = id ? outfitItem(id) : undefined;
  return !!i && fitsGender(i, g);
}

/** File món theo giới: nữ + món lưới có bản nữ → `do/<mã>-nu.glb`; còn lại → file chung. */
export function modelFor(item: OutfitItem, g: Gender): string | undefined {
  return g === 'nu' && item.kieu === 'luoi' && BAN_NU.has(item.id) ? `do/${item.id}-nu.glb` : item.model;
}

/** Bộ hiện cho giới [g] (sách mẫu, ô "Cả bộ" — R-TP-1, R-TUI-1): bỏ món chưa có bản của giới, bộ hết món → bỏ bộ. */
export function setsForGender(g: Gender, sets: readonly OutfitSet[] = OUTFIT_SETS): OutfitSet[] {
  return sets.map((s) => ({ ...s, mon: s.mon.filter((id) => fitsId(id, g)) })).filter((s) => s.mon.length > 0);
}

/** Đồ **hiện** cho giới [g] (túi đồ, áp lên nhân vật — R-TP-6): món chưa có bản của giới ẩn khỏi đã có / đang mặc (Thân / Chân về đồ
 *  nhập môn). Chỉ để xem — dữ liệu lưu giữ nguyên. */
export function outfitForGender(s: OutfitState, g: Gender): OutfitState {
  const mac: Partial<Record<string, string>> = {};
  for (const [k, id] of Object.entries(s.mac)) if (fitsId(id, g)) mac[k] = id;
  return { co: s.co.filter((id) => fitsId(id, g)), mac: withBase(mac) };
}

/** Lý do từ chối — như `OutfitError.wire` ở Dart. */
export type OutfitRefusal = 'short' | 'owned' | 'not-owned' | 'invalid' | 'bad';

export type OutfitResult =
  | { ok: true; outfit: OutfitState; /** tiền đổi — âm khi mua */ amount: number }
  | { ok: false; reason: OutfitRefusal; /** còn thiếu (chỉ `short`) */ short?: number };

/** Thao tác `outfitAct` (docs/bridge.md). */
export type OutfitAct = { act: 'buy' | 'wear'; item: string } | { act: 'off'; slot: string } | { act: 'set'; bo: string };

const refuse = (reason: OutfitRefusal): OutfitResult => ({ ok: false, reason });
const done = (outfit: OutfitState): OutfitResult => ({ ok: true, outfit, amount: 0 });

/** Mặc [id] (R-TP-3): lạ → `invalid`; chưa có → `not-owned`; được → thay món cùng vị trí. */
export function wearOutfit(s: OutfitState, id: string): OutfitResult {
  const item = outfitItem(id);
  if (!item) return refuse('invalid');
  if (!owns(s, id)) return refuse('not-owned');
  return done({ co: s.co, mac: withBase({ ...s.mac, [item.slot]: id }) });
}

/** Cởi vị trí [slot] (R-TP-3): Thân / Chân → đồ nhập môn, vị trí khác → trống; vị trí lạ → `invalid`. */
export function takeOffOutfit(s: OutfitState, slot: string): OutfitResult {
  if (!(OUTFIT_SLOTS as readonly string[]).includes(slot)) return refuse('invalid');
  const mac: Partial<Record<string, string>> = { ...s.mac };
  delete mac[slot];
  return done({ co: s.co, mac: withBase(mac) });
}

/** Mặc cả bộ [bo] (R-TP-3): mọi món **đã có** của bộ; bộ lạ → `invalid`; chưa có món nào → `not-owned`. */
export function wearOutfitSet(s: OutfitState, bo: string): OutfitResult {
  const set = OUTFIT_SETS.find((x) => x.id === bo);
  if (!set) return refuse('invalid');
  const have = set.mon.filter((id) => owns(s, id));
  if (have.length === 0) return refuse('not-owned');
  const mac: Partial<Record<string, string>> = { ...s.mac };
  for (const id of have) mac[outfitItem(id)!.slot] = id;
  return done({ co: s.co, mac: withBase(mac) });
}

/** Câu trả lời `outfitAct` / `getOutfit` của Flutter; sai dạng → `null`. */
export function parseOutfitReply(v: unknown): { result: OutfitResult; balance: number } | null {
  if (!v || typeof v !== 'object') return null;
  const o = v as Record<string, unknown>;
  if (typeof o.balance !== 'number') return null;
  if (o.ok === true) return { result: { ok: true, outfit: parseOutfit(o.outfit), amount: typeof o.amount === 'number' ? o.amount : 0 }, balance: o.balance };
  const reasons: readonly string[] = ['short', 'owned', 'not-owned', 'invalid', 'bad'];
  const reason = typeof o.reason === 'string' && reasons.includes(o.reason) ? (o.reason as OutfitRefusal) : 'bad';
  return { result: { ok: false, reason, ...(reason === 'short' && typeof o.short === 'number' ? { short: o.short } : {}) }, balance: o.balance };
}
