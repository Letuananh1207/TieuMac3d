/**
 * Túi đồ (R-TUI-1 — phân loại kiểu 摩尔, V-164): từ số đã lưu (vườn `getGarden`, sách đang mượn `getProgress.book`, số dư,
 * măng `getMang`, nông trại `getNong`) dựng các ngăn **chỉ xem** — 4 tab hình Trang phục (trống; chỉ hiện khi có hình) · Đồ dùng
 * (hạt + vật tư + nông cụ) · Nông sản (vườn + nông trại + lâm sản) · Sách. Không có Trang trí (đồ trang trí ở dải kho — R-NHA-4).
 * Thuần (không DOM) — test `tuiDo.test.ts`. Khung sổ: `ui/bagPanel.ts`.
 */
import type { MangKind } from './mang';
import { FISH_FOOD, HAY, type NongItem, type NongState } from './nong';
import { farmBagItems, farmDetail } from './nongHud';
import { CROPS, type CropId, type Garden } from './vuon';
import { RING, type SlotId } from './vuonVong';

/** Chuỗi (chỉ tiếng Việt — R-HUD-4), tên khoá như `design/l10n/vi.arb`. */
export const BAG_TEXT = {
  bagTitle: 'Túi đồ',
  bagOutfit: 'Trang phục',
  bagOutfitEmpty: 'Chưa có trang phục',
  bagUse: 'Đồ dùng',
  bagUseHint: 'Chỉ xem — gieo ở luống, mua hạt và phân ở cửa hàng gia viên, thức ăn bỏ vào thùng ở nông trại',
  bagCrops: 'Nông sản',
  bagCropsEmpty: 'Kho trống — thu hoạch ở vườn Nhà của ta, hái măng ở Thung Trúc Gió Hát',
  bagCropsHint: 'Chỉ xem — bán nông sản ở cửa hàng gia viên, bán măng ở Măng bà bà (Trúc Lư)',
  bagBooks: 'Sách',
  bagBooksEmpty: 'Chưa mượn sách — mượn ở Tàng Thư Các',
  bagSeedsEmpty: 'Chưa có hạt — mua ở cửa hàng gia viên (Nhà của ta)',
  bagForestWhere: 'Hái ở Thung Trúc Gió Hát · bán cho Măng bà bà',
  bagClose: 'Đóng',
  bagReadOnly: 'Chỉ xem — đọc sách đang mượn, mở Sổ từ',
  bagRead: 'Đọc',
  bagToolsSection: 'Nông cụ',
  bagToolNote: 'Không hao, không có số',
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

/** Nông cụ (không hao, không số): ô của vòng công cụ trừ Hạt giống / Phân bón (V-163: bỏ Mở ô) — theo thứ tự đặc tả. */
export const BAG_TOOLS: readonly { id: SlotId; name: string }[] = [
  ...RING.filter((t) => t.id !== 'hat' && t.id !== 'phan').map((t) => ({ id: t.id, name: t.name })),
];

/** Số đã lưu để dựng túi. `garden` null = chưa có / lỗi (coi như trống). */
export interface BagSource {
  garden: Garden | null;
  /** cuốn đang mượn (tên + dòng phụ từ `BOOKS`), null = không mượn */
  book: { title: string; subtitle: string } | null;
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
  book: { title: string; empty: string; item: { title: string } | null; soTu: string | null };
  /** sản phẩm nông trại sau nông sản vườn trong ngăn Nông sản (R-NONG-8) */
  farm: BagFarm[];
  /** thức ăn nông trại (Cỏ khô, Thức ăn cá) — vật tư ngăn Đồ dùng sau Phân bón */
  feed: BagFarm[];
  /** lâm sản (Măng, Măng to — R-MANG-3) cuối ngăn Nông sản */
  forest: { total: number; items: BagForest[] };
  /** ngăn Đồ dùng: số bao phân (vật tư) — nông cụ cố định `BAG_TOOLS` */
  fert: number;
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
    book: { title: BAG_TEXT.bagBooks, empty: BAG_TEXT.bagBooksEmpty, item: s.book ? { title: `${s.book.title} · ${s.book.subtitle}` } : null, soTu: s.soTu ?? null },
    farm,
    feed: all.filter(isFeed),
    forest: { total: sum(forest), items: forest },
    fert: Math.max(0, Math.floor(s.garden?.fert ?? 0)),
  };
}
