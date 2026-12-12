/**
 * Thẻ hàng mua theo số (hạt giống, phân bón — R-VUON-9/12; cửa hàng gia viên `ui/cuaHangPanel.ts`, chợ quê): mã món, túi mục vườn, chữ hộp
 * xác nhận × 1 · × 5 · × 10 + tấm "Đã mua". (Tạp hoá đồ trang trí là sách từ V-343 — `zones/tapHoaSach.ts`.) Chuỗi `shop*` chép
 * `design/l10n/vi.arb`. Thuần — không DOM.
 */
import type { DecorCounts, DecorWhere } from './decor';
import { CROPS, cropOf, SEED_COUNTS, type Crop, type CropId } from './vuon';
import { FERT_ITEM, FERT_PRICE } from './vuonCham';
import { formatCoins } from './wallet';

/** Nhóm hàng: đồ trang trí ngoài trời / trong nhà + hạt giống Vườn rau (R-VUON-9). */
export type ShopKind = DecorWhere | 'hat';

/** Một món bày bán (`DecorItem` hoặc hạt giống). */
export interface ShopEntry {
  id: string;
  name: string;
  slot: ShopKind;
  price: number;
}

/** Thẻ hạt giống (R-VUON-9): mã `hat-<cây>`, giá 1 hạt — như `seedShopItems` ở Dart. */
export const FERT_ENTRY: ShopEntry = { id: FERT_ITEM, name: 'Phân bón', slot: 'hat', price: FERT_PRICE };

/** Tab Làm vườn: thẻ **Phân bón** đứng đầu (mã `phan`, 10 Văn / bao — R-VUON-12; thiết kế 2026-11-16.4) rồi 8 thẻ hạt (như Dart). */
export const SEED_ITEMS: readonly ShopEntry[] = [FERT_ENTRY, ...CROPS.map((c): ShopEntry => ({ id: `hat-${c.id}`, name: `Hạt ${c.name}`, slot: 'hat', price: c.seed }))];

/** Thẻ Phân bón: dòng ngắn thay thời gian lớn (`shopFertilizerShort`). */
export const FERT_SHORT = 'chín nhanh gấp đôi';

/** Túi mục vườn: hạt theo mã cây + `phan` = số bao phân. */
export type GardenBag = Partial<Record<CropId | typeof FERT_ITEM, number>>;

export const isFertEntry = (item: ShopEntry): boolean => item.slot === 'hat' && item.id === FERT_ITEM;

/** Khoá túi của thẻ mục vườn: mã cây (hạt) · `phan`; đồ trang trí → `undefined`. */
export function bagKey(item: ShopEntry): CropId | typeof FERT_ITEM | undefined {
  return seedCrop(item)?.id ?? (isFertEntry(item) ? FERT_ITEM : undefined);
}

/** Cây của thẻ hạt; thẻ khác → `undefined`. */
export function seedCrop(item: ShopEntry): Crop | undefined {
  return item.slot === 'hat' && item.id.startsWith('hat-') ? cropOf(item.id.slice(4)) : undefined;
}

/** Số cái của đồ trang trí: sở hữu (đang đặt + trong túi) + đang đặt. */
export interface DecorStock {
  owned: DecorCounts;
  placed: DecorCounts;
}

/** Dòng thẻ đồ trang trí (R-TIEN-4): "Trong túi: n · Đang đặt: m" (`shopInBagPlaced`); chưa có cái nào → "Chưa có" (`shopNotOwned`). */
export function stockLine(item: ShopEntry, stock: DecorStock): { inBag: number; placed: number; text: string; has: boolean } | null {
  if (item.slot === 'hat') return null;
  const placed = stock.placed[item.id] ?? 0;
  const inBag = Math.max(0, (stock.owned[item.id] ?? 0) - placed);
  const has = inBag + placed > 0;
  return { inBag, placed, has, text: has ? `Trong túi: ${inBag} · Đang đặt: ${placed}` : 'Chưa có' };
}

export interface ConfirmView {
  /** "Mua {item}" (`shopConfirm`) · hạt: "Mua Hạt {cây}" (`shopSeedConfirm`) */
  before: string;
  /** "với {n} Văn tiền?" · hạt: "· {giá} Văn tiền / hạt" */
  after: string;
  /** `shopConfirmSub` · hạt: túi hạt + số đang có */
  sub: string;
  /** Đang có / Giá (hạt: "Giá ({k} hạt)") / Còn lại (`shopHave`, `shopPrice`, `shopAfter`); thiếu → Còn lại "—" */
  rows: [string, string][];
  /** `shopBuyFor` · thiếu cho số hạt đã chọn → "Còn thiếu n" */
  buy: string;
  /** còn thiếu (chỉ hạt × 5 / × 10 mới thiếu được — thẻ thiếu cả 1 hạt không mở hộp) */
  short: number;
}

/** Số hạt chọn được trong hộp xác nhận (R-VUON-9: × 1 · × 5 · × 10; mặc định × 1). */
export const SEED_QTY: readonly number[] = SEED_COUNTS;

/** Hộp xác nhận; hạt: [seed] = số hạt đang chọn + số đang có trong túi; đồ trang trí: [stock] = số cái (dòng "Đang có: n trong túi, m đang đặt"). */
export function confirmView(item: ShopEntry, balance: number, seed?: { count: number; inBag: number }, stock?: DecorStock): ConfirmView {
  const unit = formatCoins(item.price);
  const k = bagKey(item) ? (seed?.count ?? 1) : 1;
  const fert = isFertEntry(item);
  const per = fert ? 'bao' : 'hạt';
  const total = item.price * k;
  const short = Math.max(0, total - balance);
  const isSeed = item.slot === 'hat';
  return {
    before: `Mua ${item.name}`,
    after: isSeed ? `· ${unit} Văn tiền / ${per}` : `với ${unit} Văn tiền?`,
    sub: fert ? `Phân vào túi · bón ở Vườn rau cho mau lớn. Trong túi: ${seed?.inBag ?? 0}.` : isSeed ? `Hạt vào túi hạt · gieo ở Vườn rau${seedCrop(item)?.id === 'lua' ? ' hoặc ruộng' : ''}. Trong túi: ${seed?.inBag ?? 0}.` : decorConfirmSub(item, stock),
    rows: [
      ['Đang có', formatCoins(balance)],
      [isSeed ? `Giá (${k} ${per})` : 'Giá', `−${formatCoins(total)}`],
      ['Còn lại', short > 0 ? '—' : formatCoins(balance - total)],
    ],
    buy: short > 0 ? `Còn thiếu ${formatCoins(short)}` : `Mua · ${formatCoins(total)}`,
    short,
  };
}
/** `shopDecorConfirmSub`: "Mỗi lần mua 1 cái vào túi · đặt ở {sân / gian trong} Nhà của ta. Đang có: n trong túi, m đang đặt." */
function decorConfirmSub(item: ShopEntry, stock?: DecorStock): string {
  const line = stock ? stockLine(item, stock) : null;
  const place = item.slot === 'trong' ? 'gian trong' : 'sân';
  return `Mỗi lần mua 1 cái vào túi · đặt ở ${place} Nhà của ta. Đang có: ${line?.inBag ?? 0} trong túi, ${line?.placed ?? 0} đang đặt.`;
}

/** Tấm "Đã mua" 3 s (`shopBought`, `shopDecorBoughtSub`) — không tự đưa về nhà; [inBag] = số cái trong túi sau khi mua. */
export function boughtView(item: ShopEntry, inBag = 1): { title: string; sub: string } {
  const sub = isFertEntry(item) ? 'Về Vườn rau để bón — phân ở trong túi.' : item.slot === 'hat' ? 'Về Vườn rau để gieo — hạt ở trong túi hạt.' : `Trong túi ${inBag} · về nhà để đặt`;
  return { title: `Đã mua ${item.name}`, sub };
}
