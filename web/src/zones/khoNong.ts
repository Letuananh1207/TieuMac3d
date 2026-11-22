/**
 * Kho nông trại + Cửa hàng nông trại (R-NONG-11/12/13, V-131 — thiết kế 2026-11-21.1, mẫu
 * `design/concept/kho-cua-hang-nong-trai/{kho,cua-hang}.png`): chữ + số cho hai bảng — ô kho theo tab, thẻ cửa hàng, câu báo.
 * Thuần — không DOM (dựng: `ui/khoNongPanel.ts`, `ui/cuaHangNongPanel.ts`). Chữ tiếng Việt, không chữ Hán (R-HUD-4).
 */
import { formatCoins } from './wallet';
import { FISH_GROW_MS, FULL_MS, PRODUCE_MS } from './nongNo';
import { ANIMALS, BO_MAX, FARM_GOODS, FISH_FOOD, GA_MAX, POND_MAX, pondFish, type Animal, type FarmGood, type NongReason, type NongState } from './nong';
import { FISH_SEEDS, isFishSeed, isThu, THU_MAX, THU_NAMES, THU_PEN, type FishSeed } from './nongLoai';

export const KHO_NONG_TITLE = 'Kho nông trại';
export const CUA_HANG_NONG_TITLE = 'Cửa hàng nông trại';

export type KhoTab = 'tat-ca' | 'gia-cam' | 'ca';
export const KHO_TABS: readonly { id: KhoTab; label: string }[] = [
  { id: 'tat-ca', label: 'Tất cả' },
  { id: 'gia-cam', label: 'Gia cầm' },
  { id: 'ca', label: 'Cá' },
];
const SEEDS = Object.keys(FISH_SEEDS) as FishSeed[];
/** Vật nuôi mỗi tab (thỏ, bò con chỉ ở Tất cả — R-NONG-12). */
const TAB_ITEMS: Record<KhoTab, readonly Animal[]> = {
  'tat-ca': ANIMALS,
  'gia-cam': ['ga-trang', 'ga-nau', 'vit', 'ngong'],
  ca: SEEDS,
};

export const ANIMAL_NAMES: Record<Animal, string> = Object.fromEntries(FARM_GOODS.filter((g) => g.item !== FISH_FOOD).map((g) => [g.item, g.name])) as Record<Animal, string>;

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

/** Chỗ thả (R-NONG-13/18): gia cầm → sân gà, thỏ / bò con → chuồng bò, cá giống → ao cá. */
const placeOf = (item: Animal): string => (isFishSeed(item) ? 'ao cá' : item === 'bo-con' || (isThu(item) && THU_PEN[item] === 'bo') ? 'chuồng bò' : 'sân gà');

/** Chỗ thả + sức chứa của vật nuôi (R-NONG-13/17); [unit] = chữ đếm khi đầy ("con" / "vịt"…). */
export function homeOf(s: NongState, item: Animal): { place: string; have: number; max: number; unit: string } {
  const place = placeOf(item);
  if (item === 'bo-con') return { place, have: s.bo, max: BO_MAX, unit: 'con' };
  if (isFishSeed(item)) return { place, have: pondFish(s).length, max: POND_MAX, unit: 'con' };
  if (isThu(item)) return { place, have: s.thu[item]?.length ?? 0, max: THU_MAX[item], unit: THU_NAMES[item].toLowerCase() };
  return { place, have: s.ga.length, max: GA_MAX, unit: 'con' };
}

/** Chữ nổi khi thả được: "Đã thả Gà trắng vào sân gà". */
export const releasedText = (item: Animal): string => `Đã thả ${ANIMAL_NAMES[item]} vào ${placeOf(item)}`;

/** Chữ nổi khi không thả được (đầy → giữ trong kho). */
export function releaseRefusedText(s: NongState, item: Animal, reason: NongReason): string {
  if (reason !== 'full') return 'Chưa thả được';
  const h = homeOf(s, item);
  const where = h.place.charAt(0).toUpperCase() + h.place.slice(1);
  return `${where} đã đủ ${h.max} ${h.unit} — để lại trong kho`;
}

/** Tab lớn Cửa hàng nông trại (V-171 — kiểu cửa hàng gia viên, không tab con; V-195: thêm tab Cá). */
export type NongShopTab = 'vat-nuoi' | 'ca' | 'thuc-an';
export const NONG_SHOP_TABS: readonly { id: NongShopTab; label: string }[] = [
  { id: 'vat-nuoi', label: 'Vật nuôi' },
  { id: 'ca', label: 'Cá' },
  { id: 'thuc-an', label: 'Thức ăn' },
];
const SHOP_TAB_GOODS: Record<NongShopTab, readonly FarmGood[]> = { 'vat-nuoi': ANIMALS.filter((a) => !isFishSeed(a)), ca: SEEDS, 'thuc-an': [FISH_FOOD] };
/** Dòng phụ trên lưới mỗi tab. */
export const NONG_SHOP_NOTE: Record<NongShopTab, string> = {
  'vat-nuoi': 'Mua xong vào Kho nông trại · thả từ Kho',
  ca: 'Thả từ Kho xuống ao — đúng loài đã mua',
  'thuc-an': 'Đổ vào thùng thức ăn chung cho cá ăn',
};

const hours = (ms: number): number => Math.round(ms / 3_600_000);
const day = `${hours(PRODUCE_MS)} giờ no`;
const fishRow = (s: FishSeed): { time: string; yieldText: string; note: null } => ({ time: `${hours(FISH_GROW_MS[FISH_SEEDS[s]])} giờ`, yieldText: 'Cá', note: null });
/** Dòng thời gian (đồng hồ) + sản phẩm (giỏ) trên thẻ. */
const CARD_ROWS: Record<FarmGood, { time: string; yieldText: string | null; note: string | null }> = {
  'ga-trang': { time: day, yieldText: 'Trứng', note: null },
  'ga-nau': { time: day, yieldText: 'Trứng', note: null },
  vit: { time: day, yieldText: 'Trứng vịt', note: null },
  ngong: { time: day, yieldText: 'Trứng ngỗng', note: null },
  tho: { time: day, yieldText: 'Lông', note: null },
  'bo-con': { time: day, yieldText: 'Sữa', note: null },
  'ca-diec-giong': fishRow('ca-diec-giong'),
  'ca-chep-giong': fishRow('ca-chep-giong'),
  'ca-vang-giong': fishRow('ca-vang-giong'),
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
    sub: food ? `Vào túi · đổ vào thùng thức ăn. Đang có: ${c.have} gói.` : `Vào Kho nông trại · thả ở ${placeOf(c.item as Animal)}. Trong kho: ${c.have}.`,
    rows: [
      ['Đang có', formatCoins(balance)],
      [`Giá (${n} ${per})`, `−${formatCoins(total)}`],
      ['Còn lại', short > 0 ? '—' : formatCoins(balance - total)],
    ],
    buy: short > 0 ? `Còn thiếu ${formatCoins(short)}` : `Mua · ${formatCoins(total)}`,
    short,
  };
}

/** Tên món bán ở Cửa hàng nông trại (báo đã mua "{Tên} x{n}" — hệ thông báo chung V-201). */
export const goodName = (item: FarmGood): string => FARM_GOODS.find((g) => g.item === item)?.name ?? item;
/** Dòng dưới báo đã mua: vật nuôi vào Kho nông trại; thức ăn cá đổ vào thùng (V-145). */
export const boughtSub = (item: FarmGood): string => (item === FISH_FOOD ? 'Đổ vào thùng thức ăn' : 'Vào Kho nông trại');

/** Báo thiếu tiền. */
export const shortText = (short: number): string => `Còn thiếu ${short} Văn tiền`;

/** Nhãn ví khi mua (R-TIEN-5): "−{giá} · {tên}". */
export const farmBuyLabel = (item: FarmGood, amount: number): string => `−${Math.abs(amount)} · ${FARM_GOODS.find((g) => g.item === item)!.name}`;
