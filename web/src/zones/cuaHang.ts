/**
 * Cửa hàng gia viên (R-VUON-14, thiết kế 2026-11-19.2 — mẫu `design/concept/cua-hang-gia-vien/ban-2.png`): tab, tab phụ theo
 * thời gian lớn, thẻ mua (hạt / phân — giá + luật mua ở `vuon.ts`, hộp xác nhận `shopView.confirmView`), thẻ bán (nông sản
 * vườn theo trần R-VUON-7 + sản phẩm nông trại R-NONG-7), lật trang. Thuần — không DOM (dựng: `ui/cuaHangPanel.ts`).
 * Chữ tiếng Việt, không chữ Hán (R-HUD-4).
 */
import type { NongProduct } from './nong';
import { FERT_ENTRY, SEED_ITEMS, seedCrop, type GardenBag, type ShopEntry, FERT_SHORT, bagKey } from './shopView';
import type { Crop, CropId, Garden } from './vuon';
import { capLeftText, growText, sellAllText, storeView } from './vuonHud';

export const CUA_HANG_TITLE = 'Cửa hàng gia viên';
/** Nhãn nút mở ở mép phải (ngắn — dưới hình giỏ). */
export const CUA_HANG_BUTTON = 'Cửa hàng';

export type CuaTab = 'hat' | 'dao-cu' | 'ban';
export const CUA_TABS: readonly { id: CuaTab; label: string }[] = [
  { id: 'hat', label: 'Hạt giống' },
  { id: 'dao-cu', label: 'Đạo cụ' },
  { id: 'ban', label: 'Bán' },
];

/** Nhóm hạt theo thời gian lớn (R-VUON-14): Mau lớn ≤ 1 giờ · Thường ≤ 4 giờ · Lâu lớn > 4 giờ. */
export type SeedSpeed = 'mau' | 'thuong' | 'lau';
export const SEED_SPEEDS: readonly { id: SeedSpeed; label: string }[] = [
  { id: 'mau', label: 'Mau lớn' },
  { id: 'thuong', label: 'Thường' },
  { id: 'lau', label: 'Lâu lớn' },
];
const FAST_MAX_MIN = 60;
const NORMAL_MAX_MIN = 240;

export const speedOf = (c: Crop): SeedSpeed => (c.minutes <= FAST_MAX_MIN ? 'mau' : c.minutes <= NORMAL_MAX_MIN ? 'thuong' : 'lau');

/** Sản lượng một luống (R-VUON-6: 2 + số lượt tưới, sâu / cỏ bớt về 2). */
export const YIELD_TEXT = '2–4';

/** Thẻ mua: hạt (tên cây, không chữ "Hạt" — dải tên ngắn) hoặc Phân bón. */
export interface BuyCard {
  entry: ShopEntry;
  name: string;
  price: number;
  crop: CropId | null;
  /** thời gian lớn ("30 phút") — hạt */
  time: string | null;
  /** thu hoạch "2–4" — hạt */
  yieldText: string | null;
  /** dòng ngắn thay thời gian — Phân bón "chín nhanh gấp đôi" */
  note: string | null;
  inBag: number;
}

/** Thẻ của tab Hạt giống (theo [speed]) / Đạo cụ (Phân bón — cá giống / thức ăn cá chuyển sang Cửa hàng nông trại, V-131); [bag] = túi hạt + `phan`. */
export function buyCards(tab: 'hat' | 'dao-cu', speed: SeedSpeed, bag: GardenBag): BuyCard[] {
  if (tab === 'dao-cu') {
    const fert: BuyCard = { entry: FERT_ENTRY, name: FERT_ENTRY.name, price: FERT_ENTRY.price, crop: null, time: null, yieldText: null, note: FERT_SHORT, inBag: bag.phan ?? 0 };
    return [fert];
  }
  return SEED_ITEMS.flatMap((entry) => {
    const c = seedCrop(entry);
    if (!c || speedOf(c) !== speed) return [];
    return [{ entry, name: c.name, price: entry.price, crop: c.id, time: growText(c), yieldText: YIELD_TEXT, note: null, inBag: bag[bagKey(entry)!] ?? 0 }];
  });
}

/** Hàng sản phẩm nông trại bán được (`nongHud.farmStoreRows`). */
export interface FarmRow {
  item: NongProduct;
  name: string;
  count: number;
  price: number;
}

/** Thẻ bán: nông sản vườn (theo trần) hoặc sản phẩm nông trại (không trần). */
export interface SellCard {
  id: CropId | NongProduct;
  farm: boolean;
  name: string;
  count: number;
  price: number;
  /** bán được ít nhất 1 cái hôm nay */
  canSell: boolean;
}

/** Tab Bán (R-VUON-7, R-NONG-7): nông sản vườn theo thứ tự bảng cây, rồi sản phẩm nông trại. */
export function sellCards(g: Garden, farm: readonly FarmRow[], today: number): SellCard[] {
  const v = storeView(g, today);
  return [
    ...v.rows.map((r) => ({ id: r.crop.id, farm: false, name: r.crop.name, count: r.count, price: r.crop.sell, canSell: r.canSell })),
    ...farm.map((r) => ({ id: r.item, farm: true, name: r.name, count: r.count, price: r.price, canSell: true })),
  ];
}

/** Chân tab Bán: đã bán / 60, dải đủ trần, dòng còn bán được, nút lớn ("Bán hết · +n" / "Bán · +n"; không có gì → `null`). */
export interface SellFoot {
  soldText: string;
  frac: number;
  capped: boolean;
  capLeft: string | null;
  all: number;
  allText: string | null;
  /** kho trống (cả nông trại) → dòng trống */
  empty: string | null;
}

export const SELL_EMPTY = 'Kho trống — thu hoạch rồi bán ở đây';
export const SELL_CAPPED = 'Hôm nay thu mua đã đủ — mai bán tiếp';

export function sellFoot(g: Garden, farm: readonly FarmRow[], today: number): SellFoot {
  const v = storeView(g, today);
  const farmAll = farm.reduce((a, r) => a + r.count * r.price, 0);
  const cropAll = v.rows.length && !v.capped ? v.sellAll : 0;
  const all = cropAll + farmAll;
  const capped = v.rows.length > 0 && v.capped;
  return {
    soldText: v.soldText,
    frac: v.frac,
    capped,
    capLeft: v.rows.length && !capped && v.overCap ? capLeftText(v.room) : null,
    all,
    allText: all <= 0 ? null : cropAll > 0 ? sellAllText({ ...v, sellAll: all }) : `Bán hết · +${farmAll}`,
    empty: !v.rows.length && !farm.length ? SELL_EMPTY : null,
  };
}

/** Một trang [page] (0…) của [cards], [per] thẻ / trang; trang quá → trang cuối. */
export function pageOf<T>(cards: readonly T[], page: number, per: number): { cards: T[]; page: number; pages: number } {
  const pages = Math.max(1, Math.ceil(cards.length / per));
  const p = Math.min(Math.max(0, page), pages - 1);
  return { cards: cards.slice(p * per, p * per + per), page: p, pages };
}

export const pageText = (p: { page: number; pages: number }): string => `${p.page + 1}/${p.pages}`;

/** Dòng bán nhanh trên thẻ bán: "3 / cái". */
export const perItemText = (price: number): string => `${price} / cái`;
