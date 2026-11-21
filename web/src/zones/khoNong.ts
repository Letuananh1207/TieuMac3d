/**
 * Kho nông trại + Cửa hàng nông trại (R-NONG-11/12/13, V-131 — thiết kế 2026-11-21.1, mẫu
 * `design/concept/kho-cua-hang-nong-trai/{kho,cua-hang}.png`): chữ + số cho hai bảng — ô kho theo tab, thẻ cửa hàng, câu báo.
 * Thuần — không DOM (dựng: `ui/khoNongPanel.ts`, `ui/cuaHangNongPanel.ts`). Chữ tiếng Việt, không chữ Hán (R-HUD-4).
 */
import { formatCoins } from './wallet';
import { FISH_GROW_MS, FULL_MS, PRODUCE_MS } from './nongNo';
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

/** Tab lớn Cửa hàng nông trại (V-171 — kiểu cửa hàng gia viên, không tab con). */
export type NongShopTab = 'vat-nuoi' | 'thuc-an';
export const NONG_SHOP_TABS: readonly { id: NongShopTab; label: string }[] = [
  { id: 'vat-nuoi', label: 'Vật nuôi' },
  { id: 'thuc-an', label: 'Thức ăn' },
];
const SHOP_TAB_GOODS: Record<NongShopTab, readonly FarmGood[]> = { 'vat-nuoi': ANIMALS, 'thuc-an': [FISH_FOOD] };
/** Dòng phụ trên lưới mỗi tab. */
export const NONG_SHOP_NOTE: Record<NongShopTab, string> = {
  'vat-nuoi': 'Mua xong vào Kho nông trại · thả từ Kho',
  'thuc-an': 'Đổ vào thùng thức ăn chung cho cá ăn',
};

const hours = (ms: number): number => Math.round(ms / 3_600_000);
const fishHours = Object.values(FISH_GROW_MS).map(hours);
/** Dòng thời gian (đồng hồ) + sản phẩm (giỏ) trên thẻ. */
const CARD_ROWS: Record<FarmGood, { time: string; yieldText: string | null; note: string | null }> = {
  'ga-trang': { time: `${hours(PRODUCE_MS)} giờ no`, yieldText: 'Trứng', note: null },
  'ga-nau': { time: `${hours(PRODUCE_MS)} giờ no`, yieldText: 'Trứng', note: null },
  'bo-con': { time: `${hours(PRODUCE_MS)} giờ no`, yieldText: 'Sữa', note: null },
  'ca-giong': { time: `${Math.min(...fishHours)}–${Math.max(...fishHours)} giờ`, yieldText: 'Cá', note: null },
  [FISH_FOOD]: { time: `no ${hours(FULL_MS)} giờ`, yieldText: null, note: 'Đổ vào thùng' },
};

export interface ShopCard {
  item: FarmGood;
  name: string;
  price: number;
  /** thời gian: gà / bò "24 giờ no" (ra trứng / sữa), cá giống "10–24 giờ" (lớn), thức ăn "no 12 giờ" */
  time: string;
  /** sản phẩm: Trứng / Sữa / Cá; thức ăn → `null` */
  yieldText: string | null;
  note: string | null;
  /** đang có: vật nuôi trong kho nông trại / gói thức ăn cá — chỉ hiện trong hộp xác nhận */
  have: number;
}

/** Thẻ tab [tab] của Cửa hàng nông trại (R-NONG-11): Vật nuôi = gà trắng · gà nâu · bò con · cá giống; Thức ăn = thức ăn cá. */
export const shopCards = (s: NongState, tab: NongShopTab): ShopCard[] =>
  SHOP_TAB_GOODS[tab].map((item) => {
    const g = FARM_GOODS.find((x) => x.item === item)!;
    return { item, name: g.name, price: g.price, ...CARD_ROWS[item], have: item === FISH_FOOD ? (s.kho[FISH_FOOD] ?? 0) : (s.nuoi[item] ?? 0) };
  });

export interface NongConfirm {
  title: string;
  sub: string;
  rows: readonly (readonly [string, string])[];
  buy: string;
  /** còn thiếu (Văn tiền); > 0 → không mua được */
  short: number;
}

/** Hộp xác nhận mua [count] (như cửa hàng gia viên — R-VUON-9): câu hỏi, dòng phụ có số trong kho, Đang có / Giá / Còn lại, nút. */
export function nongConfirmView(c: ShopCard, balance: number, count: number): NongConfirm {
  const n = Math.max(1, Math.floor(count));
  const food = c.item === FISH_FOOD;
  const per = food ? 'gói' : 'con';
  const total = c.price * n;
  const short = Math.max(0, total - balance);
  return {
    title: `Mua ${c.name} · ${formatCoins(c.price)} Văn tiền / ${per}`,
    sub: food ? `Vào túi · đổ vào thùng thức ăn. Đang có: ${c.have} gói.` : `Vào Kho nông trại · thả ở ${PLACE[c.item as Animal]}. Trong kho: ${c.have}.`,
    rows: [
      ['Đang có', formatCoins(balance)],
      [`Giá (${n} ${per})`, `−${formatCoins(total)}`],
      ['Còn lại', short > 0 ? '—' : formatCoins(balance - total)],
    ],
    buy: short > 0 ? `Còn thiếu ${formatCoins(short)}` : `Mua · ${formatCoins(total)}`,
    short,
  };
}

/** Báo sau khi mua [n] (mặc định 1). */
export const boughtText = (item: FarmGood, n = 1): string => {
  const name = FARM_GOODS.find((g) => g.item === item)!.name;
  const what = n > 1 ? `${n} ${name}` : name;
  return item === FISH_FOOD ? `Đã mua ${what} — đổ vào thùng thức ăn` : `Đã mua ${what} — vào Kho nông trại`;
};

/** Báo thiếu tiền. */
export const shortText = (short: number): string => `Còn thiếu ${short} Văn tiền`;

/** Nhãn ví khi mua (R-TIEN-5): "−{giá} · {tên}". */
export const farmBuyLabel = (item: FarmGood, amount: number): string => `−${Math.abs(amount)} · ${FARM_GOODS.find((g) => g.item === item)!.name}`;
