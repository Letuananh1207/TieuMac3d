/**
 * Túi đồ (R-TUI-1 — phân loại kiểu 摩尔, V-164): từ số đã lưu (vườn `getGarden`, số dư,
 * măng `getMang`, nông trại `getNong`, trang phục `getOutfit`) dựng các ngăn — 4 tab hình Trang phục (lọc vị trí, Mặc; món đang mặc không ở lưới, cởi ở thẻ nhân vật — R-TP-3; chỉ hiện khi có hình) · Đồ dùng
 * (chỉ món có số lượng: hạt + vật tư) · Nông sản (vườn + nông trại + lâm sản) · Sách. Không có Trang trí (đồ trang trí ở dải kho — R-NHA-4).
 * Thuần (không DOM) — test `tuiDo.test.ts`. Khung sổ: `ui/bagPanel.ts`.
 */
import type { TheTienDo } from './lopVungView';
import { chiTietChungChi, type ChungChiCo } from './lopHocView';
import { tenChungChi } from './lopHoc';
import type { MangKind } from './mang';
import { FISH_FOOD, HAY, type NongItem, type NongState } from './nong';
import { farmBagItems, farmDetail } from './nongHud';
import { CROPS, type CropId, type Garden } from './vuon';
import { BASE_SET, OUTFIT_ITEMS, OUTFIT_SETS, OUTFIT_SLOTS, SLOT_NAMES, freshOutfit, outfitItem, owns, type OutfitAct, type OutfitItem, type OutfitSet, type OutfitSlot, type OutfitState } from './trangPhuc';

/** Chuỗi (chỉ tiếng Việt — R-HUD-4), tên khoá như `design/l10n/vi.arb`. */
export const BAG_TEXT = {
  bagTitle: 'Túi đồ',
  bagOutfit: 'Trang phục',
  bagOutfitEmpty: 'Chưa có trang phục',
  bagUse: 'Đồ dùng',
  bagUseHint: 'Chỉ xem — gieo ở luống, mua hạt và phân ở cửa hàng gia viên, thức ăn bỏ vào thùng ở nông trại',
  bagUseEmpty: 'Chưa có đồ dùng',
  bagCrops: 'Nông sản',
  bagCropsEmpty: 'Kho trống — thu hoạch ở vườn Nhà của ta, hái măng ở Thung Trúc Gió Hát',
  bagCropsHint: 'Chỉ xem — bán nông sản ở cửa hàng gia viên, bán măng ở Măng bà bà (Trúc Lư)',
  bagBooks: 'Sách',
  bagBooksEmpty: 'Chưa có chứng chỉ — đạt kiểm tra ở Học Đường sẽ cất ở đây',
  bagCertView: 'Xem',
  bagSeedsEmpty: 'Chưa có hạt — mua ở cửa hàng gia viên (Nhà của ta)',
  bagForestWhere: 'Hái ở Thung Trúc Gió Hát · bán cho Măng bà bà',
  bagClose: 'Đóng',
  bagReadOnly: 'Chỉ xem — mở Sổ từ',
  bagSuppliesSection: 'Vật tư',
  bagFert: 'Phân bón',
  bagSoTu: 'Sổ từ',
  bagSoTuOpen: 'Mở',
  bagSoTuNote: 'từ nhặt ở vật quanh mình',
} as const;

/** 4 tab hình theo thứ tự (R-TUI-1, V-164 — phân loại kiểu 摩尔): mã, nhãn. */
export type BagTab = 'phuc' | 'dung' | 'nong' | 'sach';
export const BAG_TABS: readonly { tab: BagTab; label: string }[] = [
  { tab: 'phuc', label: BAG_TEXT.bagOutfit },
  { tab: 'dung', label: BAG_TEXT.bagUse },
  { tab: 'nong', label: BAG_TEXT.bagCrops },
  { tab: 'sach', label: BAG_TEXT.bagBooks },
];

/** Tab hiện trên túi: Trang phục chỉ khi đã có hình tab `trang-phuc` (chưa có → ẩn, không vẽ tạm). Tab đầu = tab mở túi. */
export function bagTabs(outfitIcon: boolean): readonly { tab: BagTab; label: string }[] {
  return outfitIcon ? BAG_TABS : BAG_TABS.filter((t) => t.tab !== 'phuc');
}

/** Số đã lưu để dựng túi. `garden` null = chưa có / lỗi (coi như trống). */
export interface BagSource {
  garden: Garden | null;
  /** số dư Văn tiền; null = chưa biết (ví ẩn) */
  coins: number | null;
  /** túi măng (`getMang.bag` — R-MANG-3/5); thiếu = trống */
  forest?: Partial<Record<MangKind, number>> | null;
  /** kho nông trại (`getNong.kho` — R-NONG-8); thiếu = trống */
  farm?: NongState['kho'] | null;
  /** mã từ đã học — thẻ chi tiết sản phẩm nông trại chỉ hiện từ HSK đã học (R-NONG-8) */
  learned?: ReadonlySet<string>;
  /** dải "n/N" của Sổ từ (R-VAT-6) — ô "Sổ từ" ở ngăn Sách; thiếu = không có ô */
  soTu?: string | null;
  /** chứng chỉ lớp học đã có (R-LOP-5) — ô đầu ngăn Sách; thiếu = không có */
  certs?: readonly ChungChiCo[];
  /** Sổ tiến độ HSK của thầy vùng (R-VONG-4 — `theTienDo`) — khối đầu ngăn Sách; thiếu = không có */
  tienDo?: readonly TheTienDo[];
  /** đồ đã có + đang mặc (`getOutfit` — R-TP-3); thiếu = chỉ Bộ nhập môn */
  outfit?: OutfitState | null;
  /** bộ hiện ở ô "Cả bộ" theo giới đang chơi (`setsForGender` — R-TUI-1, R-TP-1); không có → mọi bộ */
  outfitSets?: readonly OutfitSet[];
}

/** Một món nông trại (R-NONG-8): sản phẩm ở ngăn Nông sản, Cỏ khô / Thức ăn cá ở ngăn Đồ dùng — tên, số, giá / công dụng, từ đã học. */
export interface BagFarm {
  item: NongItem;
  name: string;
  n: number;
  price: string;
  word: string | null;
}

/** Một dòng lâm sản (Măng / Măng to). */
export interface BagForest {
  kind: MangKind;
  name: string;
  n: number;
}

export interface BagCrop {
  crop: CropId;
  name: string;
  n: number;
}

export interface BagView {
  coins: number | null;
  /** hạt giống — đầu ngăn Đồ dùng */
  seeds: { total: number; items: BagCrop[]; empty: string };
  /** nông sản vườn — đầu ngăn Nông sản; `total` tính cả nông trại + lâm sản */
  crops: { total: number; items: BagCrop[]; empty: string };
  /** ngăn Sách: chứng chỉ (tên + "điểm/30 · ngày") rồi ô Sổ từ (R-TUI-1) */
  book: { title: string; empty: string; soTu: string | null; certs: BagCert[]; tienDo: readonly TheTienDo[] };
  /** sản phẩm nông trại sau nông sản vườn trong ngăn Nông sản (R-NONG-8) */
  farm: BagFarm[];
  /** thức ăn nông trại (Cỏ khô, Thức ăn cá) — vật tư ngăn Đồ dùng sau Phân bón */
  feed: BagFarm[];
  /** lâm sản (Măng, Măng to — R-MANG-3) cuối ngăn Nông sản */
  forest: { total: number; items: BagForest[] };
  /** ngăn Đồ dùng: số bao phân (vật tư); 5 nông cụ của vòng công cụ (R-VUON-2) không vào túi */
  fert: number;
  /** tab Trang phục (R-TP-3) */
  outfit: OutfitState;
  /** bộ của ô "Cả bộ" (theo giới — R-TP-1) */
  outfitSets: readonly OutfitSet[];
}

/** Một chứng chỉ trong ngăn Sách (R-TUI-1, R-LOP-5). */
export interface BagCert {
  cap: number;
  name: string;
  detail: string;
}

const FOREST_NAME: Record<MangKind, string> = { mang: 'Măng', 'mang-to': 'Măng to' };

/** Lâm sản có trong túi theo thứ tự Măng → Măng to; số ≤ 0 bỏ. */
function forestList(bag: BagSource['forest']): BagForest[] {
  return (Object.keys(FOREST_NAME) as MangKind[]).filter((k) => (bag?.[k] ?? 0) > 0).map((k) => ({ kind: k, name: FOREST_NAME[k], n: Math.floor(bag![k]!) }));
}

/** Cây có trong túi / kho theo thứ tự bảng cây (R-VUON-3, R-VUON-7); số ≤ 0 hoặc mã lạ bỏ. */
function cropList(stock: Partial<Record<CropId, number>> | undefined): BagCrop[] {
  return CROPS.filter((c) => (stock?.[c.id] ?? 0) > 0).map((c) => ({ crop: c.id, name: c.name, n: Math.floor(stock![c.id]!) }));
}

const sum = (xs: readonly { n: number }[]): number => xs.reduce((a, x) => a + x.n, 0);
const isFeed = (x: BagFarm): boolean => x.item === HAY || x.item === FISH_FOOD;

/** Túi đồ từ số đã lưu (R-TUI-1). */
export function bagView(s: BagSource): BagView {
  const seeds = cropList(s.garden?.seeds);
  const crops = cropList(s.garden?.barn);
  const forest = forestList(s.forest);
  const learned = s.learned ?? new Set<string>();
  const all = farmBagItems(s.farm).map((x) => ({ ...x, ...farmDetail(x.item, learned) }));
  const farm = all.filter((x) => !isFeed(x));
  return {
    coins: s.coins === null ? null : Math.max(0, Math.floor(s.coins)),
    seeds: { total: sum(seeds), items: seeds, empty: BAG_TEXT.bagSeedsEmpty },
    crops: { total: sum(crops) + sum(farm) + sum(forest), items: crops, empty: BAG_TEXT.bagCropsEmpty },
    book: { title: BAG_TEXT.bagBooks, empty: BAG_TEXT.bagBooksEmpty, soTu: s.soTu ?? null, certs: (s.certs ?? []).map((c) => ({ cap: c.cap, name: tenChungChi(c.cap), detail: chiTietChungChi(c) })), tienDo: s.tienDo ?? [] },
    farm,
    feed: all.filter(isFeed),
    forest: { total: sum(forest), items: forest },
    fert: Math.max(0, Math.floor(s.garden?.fert ?? 0)),
    outfit: s.outfit ?? freshOutfit(),
    outfitSets: s.outfitSets ?? OUTFIT_SETS,
  };
}

/* ---------- tab Trang phục (R-TP-3, thiết kế 2026-11-22.28 `TuiTrangPhuc-*`) ---------- */

/** Mục lọc: Tất cả · Cả bộ · 7 vị trí — thứ tự nút thả xuống "Vị trí: … ▾". */
export type OutfitFilter = 'all' | 'set' | OutfitSlot;
export const OUTFIT_FILTERS: readonly OutfitFilter[] = ['all', 'set', ...OUTFIT_SLOTS];

/** Chuỗi tab Trang phục (khoá `outfit*`, `bagOutfit*` trong `vi.arb`). */
export const OUTFIT_TEXT = {
  outfitWear: 'Mặc',
  outfitWearSet: 'Mặc cả bộ',
  bagOutfitBagEmpty: 'Túi chưa có đồ — mua ở tiệm may Khởi Nguyên Trấn',
  outfitSetFull: 'Đủ bộ',
  outfitSetNone: 'Chưa có món nào — mua ở tiệm may Khởi Nguyên Trấn',
} as const;

export const filterName = (f: OutfitFilter): string => (f === 'all' ? 'Tất cả' : f === 'set' ? 'Cả bộ' : SLOT_NAMES[f]); // outfitSlot*
export const filterLabel = (f: OutfitFilter): string => `Vị trí: ${filterName(f)}`; // bagOutfitFilter
/** Lưới trống: Tất cả → "Túi chưa có đồ …" (đồ đang mặc ở trên người — V-254), vị trí → "Chưa có đồ {vị trí} …". */
export const slotEmpty = (f: OutfitFilter): string => (f === 'all' ? OUTFIT_TEXT.bagOutfitBagEmpty : `Chưa có đồ ${filterName(f)} — mua ở tiệm may Khởi Nguyên Trấn`); // bagOutfitSlotEmpty

/** Đồ đã có theo thứ tự "Tất cả": đồ nhập môn trước, rồi theo thứ tự mua (cả món đang mặc). */
export function outfitOwned(s: OutfitState): OutfitItem[] {
  const base = OUTFIT_ITEMS.filter((i) => i.bo === BASE_SET);
  return [...base, ...s.co.map((id) => outfitItem(id)).filter((i): i is OutfitItem => !!i && i.bo !== BASE_SET)];
}

/** Đồ đang ở lưới (R-TP-3, V-254): đã có, **không đang mặc** — mặc → rời lưới, cởi → về lưới. */
export function outfitInBag(s: OutfitState): OutfitItem[] {
  return outfitOwned(s).filter((i) => s.mac[i.slot] !== i.id);
}

/** Số món đang ở lưới mỗi mục lọc (Cả bộ = số bộ — Bộ nhập môn luôn có ô). */
export function outfitCounts(s: OutfitState, sets: readonly OutfitSet[] = OUTFIT_SETS): Record<OutfitFilter, number> {
  const own = outfitInBag(s);
  const out = { all: own.length, set: sets.length } as Record<OutfitFilter, number>;
  for (const slot of OUTFIT_SLOTS) out[slot] = own.filter((i) => i.slot === slot).length;
  return out;
}

/** Ô một món ở lưới (chưa mặc): dòng chi tiết "{vị trí} · {bộ}" + nút "Mặc". */
export interface OutfitCell {
  item: OutfitItem;
  info: string;
  button: 'wear';
}

const setTen = (bo: string): string => OUTFIT_SETS.find((x) => x.id === bo)?.ten ?? bo;

export function outfitCells(s: OutfitState, f: Exclude<OutfitFilter, 'set'>): OutfitCell[] {
  return outfitInBag(s)
    .filter((i) => f === 'all' || i.slot === f)
    .map((item) => ({ item, info: `${SLOT_NAMES[item.slot]} · ${setTen(item.bo)}`, button: 'wear' as const })); // outfitItemInfo
}

/** Chạm món trên người ở thẻ nhân vật (R-TP-3 / R-TUI-1, V-254): tên món đang mặc ở [slot] + thao tác cởi (đồ nhập môn → chỉ tên,
 *  `coi: null`); vị trí trống / lạ / không trúng món → `null`. */
export function chamTrenNguoi(s: OutfitState, slot: string | null): { ten: string; coi: OutfitAct | null } | null {
  const id = slot ? s.mac[slot as OutfitSlot] : undefined;
  const item = id ? outfitItem(id) : undefined;
  if (!item || item.slot !== slot) return null;
  return { ten: item.ten, coi: item.bo === BASE_SET ? null : { act: 'off', slot: item.slot } };
}

/** Ô "Cả bộ": có / tổng, món thiếu; chưa có món nào → ô mờ, không nút. */
export interface OutfitSetCell {
  set: OutfitSet;
  co: number;
  tong: number;
  info: string;
  sub: string;
  canWear: boolean;
}

export function outfitSetCells(s: OutfitState, sets: readonly OutfitSet[] = OUTFIT_SETS): OutfitSetCell[] {
  return sets.map((set) => {
    const have = set.mon.filter((id) => owns(s, id));
    const miss = set.mon.filter((id) => !owns(s, id)).map((id) => outfitItem(id)?.ten ?? id);
    const ten = /^Bộ /.test(set.ten) ? set.ten : `Bộ ${set.ten}`;
    return {
      set,
      co: have.length,
      tong: set.mon.length,
      info: `${ten} · có ${have.length}/${set.mon.length} món`, // outfitSetInfo
      sub: have.length === 0 ? OUTFIT_TEXT.outfitSetNone : miss.length ? `Mặc ${have.length} món đã có · thiếu ${miss.join(', ')}` : OUTFIT_TEXT.outfitSetFull, // outfitSetInfoSub
      canWear: have.length > 0,
    };
  });
}
