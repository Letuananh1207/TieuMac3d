/**
 * Kho nông trại + Cửa hàng nông trại (R-NONG-11/12/13, V-131 — thiết kế 2026-11-21.1, mẫu
 * `design/concept/kho-cua-hang-nong-trai/{kho,cua-hang}.png`): chữ + số cho hai bảng — ô kho theo tab, thẻ cửa hàng, câu báo.
 * Thuần — không DOM (dựng: `ui/khoNongPanel.ts`, `ui/cuaHangNongPanel.ts`). Chữ tiếng Việt, không chữ Hán (R-HUD-4).
 */
import { ANIMALS, BO_MAX, FARM_GOODS, FISH_FOOD, GA_MAX, POND_MAX, pondFish, type Animal, type FarmGood, type NongReason, type NongState } from './nong';

export const KHO_NONG_TITLE = 'Kho nông trại';
export const CUA_HANG_NONG_TITLE = 'Cửa hàng nông trại';

export type KhoTab = 'tat-ca' | 'gia-cam' | 'ca';
export const KHO_TABS: readonly { id: KhoTab; label: string }[] = [
  { id: 'tat-ca', label: 'Tất cả' },
  { id: 'gia-cam', label: 'Gia cầm' },
  { id: 'ca', label: 'Cá' },
];
/** Vật nuôi mỗi tab (bò con chỉ ở Tất cả). */
const TAB_ITEMS: Record<KhoTab, readonly Animal[]> = {
  'tat-ca': ANIMALS,
  'gia-cam': ['ga-trang', 'ga-nau'],
  ca: ['ca-giong'],
};

export const ANIMAL_NAMES: Record<Animal, string> = { 'ga-trang': 'Gà trắng', 'ga-nau': 'Gà nâu', 'bo-con': 'Bò con', 'ca-giong': 'Cá giống' };

export interface KhoCell {
  item: Animal;
  name: string;
  count: number;
}

/** Ô kho của [tab]: chỉ vật nuôi có số > 0, theo thứ tự gà trắng → gà nâu → bò con → cá giống. */
export const khoCells = (s: NongState, tab: KhoTab): KhoCell[] =>
  TAB_ITEMS[tab].flatMap((item) => ((s.nuoi[item] ?? 0) > 0 ? [{ item, name: ANIMAL_NAMES[item], count: s.nuoi[item] ?? 0 }] : []));

export const KHO_EMPTY: Record<KhoTab, string> = {
  'tat-ca': 'Kho trống — mua vật nuôi ở Cửa hàng nông trại',
  'gia-cam': 'Chưa có gà trong kho',
  ca: 'Chưa có cá giống trong kho',
};

/** Trang [page] của [cells], [per] ô / trang; trang quá → trang cuối. */
export function khoPage<T>(cells: readonly T[], page: number, per: number): { cells: T[]; page: number; pages: number } {
  const n = Math.max(1, per);
  const pages = Math.max(1, Math.ceil(cells.length / n));
  const p = Math.min(Math.max(0, page), pages - 1);
  return { cells: cells.slice(p * n, p * n + n), page: p, pages };
}

const PLACE: Record<Animal, string> = { 'ga-trang': 'sân gà', 'ga-nau': 'sân gà', 'bo-con': 'chuồng bò', 'ca-giong': 'ao cá' };

/** Chỗ thả + sức chứa của vật nuôi (R-NONG-13). */
export function homeOf(s: NongState, item: Animal): { place: string; have: number; max: number } {
  if (item === 'bo-con') return { place: PLACE[item], have: s.bo, max: BO_MAX };
  if (item === 'ca-giong') return { place: PLACE[item], have: pondFish(s).length, max: POND_MAX };
  return { place: PLACE[item], have: s.ga.length, max: GA_MAX };
}

/** Chữ nổi khi thả được: "Đã thả Gà trắng vào sân gà". */
export const releasedText = (item: Animal): string => `Đã thả ${ANIMAL_NAMES[item]} vào ${PLACE[item]}`;

/** Chữ nổi khi không thả được (đầy → giữ trong kho). */
export function releaseRefusedText(s: NongState, item: Animal, reason: NongReason): string {
  if (reason !== 'full') return 'Chưa thả được';
  const h = homeOf(s, item);
  const where = h.place.charAt(0).toUpperCase() + h.place.slice(1);
  return `${where} đã đủ ${h.max} con — để lại trong kho`;
}

export interface ShopCard {
  item: FarmGood;
  name: string;
  price: number;
  /** đang có: vật nuôi trong kho nông trại / gói thức ăn cá */
  have: number;
  /** đủ tiền mua 1 */
  canBuy: boolean;
}

/** Thẻ Cửa hàng nông trại (5 món theo mẫu). */
export const shopCards = (s: NongState, balance: number): ShopCard[] =>
  FARM_GOODS.map((g) => ({ item: g.item, name: g.name, price: g.price, have: g.item === FISH_FOOD ? (s.kho[FISH_FOOD] ?? 0) : (s.nuoi[g.item] ?? 0), canBuy: balance >= g.price }));

/** Dòng trên phiến gỗ đầu thẻ: "Trong kho: n" / "Đang có: n gói". */
export const haveText = (c: ShopCard): string => (c.item === FISH_FOOD ? `Đang có: ${c.have} gói` : `Trong kho: ${c.have}`);

/** Báo sau khi mua 1. */
export const boughtText = (item: FarmGood): string =>
  item === FISH_FOOD ? 'Đã mua Thức ăn cá — đổ vào thùng thức ăn' : `Đã mua ${FARM_GOODS.find((g) => g.item === item)!.name} — vào Kho nông trại`;

/** Báo thiếu tiền. */
export const shortText = (short: number): string => `Còn thiếu ${short} Văn tiền`;

/** Nhãn ví khi mua (R-TIEN-5): "−{giá} · {tên}". */
export const farmBuyLabel = (item: FarmGood, amount: number): string => `−${Math.abs(amount)} · ${FARM_GOODS.find((g) => g.item === item)!.name}`;
