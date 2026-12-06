/**
 * Tạp hoá dạng sách (R-TIEN-4, V-343 — người dùng 2026-12-06: "cũng phải dưới dạng sách như ở quần áo"): chia trang theo nhóm Ngoài trời /
 * Trong nhà (mỗi trang một nhóm), dải đánh dấu trang nhóm → trải, nút món (Mua / Thiếu n Văn), dòng kho "Trong túi n · Đang đặt m", phím
 * số trên nút Mua, số của hộp xác nhận + báo đã mua. Danh mục + giá một nguồn `decor.ts` `SHOP_ITEMS`. Thuần — không DOM, không three
 * (test `tapHoaSach.test.ts`). Dựng: `ui/tapHoaSach.ts`, ghép `walletRoom.ts`.
 */
import { SHOP_ITEMS, type DecorCounts, type DecorItem, type DecorWhere } from './decor';
import { shortText, type BookMode } from './sach';

/** Chữ (chỉ tiếng Việt — R-HUD-4). */
export const TAP_HOA_TEXT = {
  title: 'Tạp hoá',
  shop: 'Phúc đại thúc · Khởi Nguyên Trấn',
  seal: ['Đồ', 'trang trí'],
  notOwned: 'Chưa có',
} as const;

/** Nhóm theo thứ tự sách: Ngoài trời rồi Trong nhà (tên như tab cũ `shopTabOutdoor` / `shopTabIndoor`). */
export const NHOM: readonly DecorWhere[] = ['ngoai', 'trong'];
export const NHOM_TEN: Readonly<Record<DecorWhere, string>> = { ngoai: 'Ngoài trời', trong: 'Trong nhà' };

/** Món mỗi trang giấy: máy tính lưới 3 × 2 · dọc 3 × 3 · ngang điện thoại 3 thẻ nằm ngang (chữ to). */
export const MON_MOI_TRANG: Readonly<Record<BookMode, number>> = { may: 6, doc: 9, ngang: 3 };
/** Trang giấy mỗi lần lật: máy tính / ngang điện thoại 2 (trải), dọc 1. */
export const TRANG_MOI_TRAI: Readonly<Record<BookMode, number>> = { may: 2, doc: 1, ngang: 2 };

/** Một trang giấy: một nhóm, các món theo thứ tự danh mục. */
export interface TrangHang {
  nhom: DecorWhere;
  mon: DecorItem[];
}

/** Các trang giấy: mỗi nhóm chia đủ [MON_MOI_TRANG] món một trang, nhóm sau sang trang mới; nhóm không có món → bỏ. */
export function chiaTrang(mode: BookMode, items: readonly DecorItem[] = SHOP_ITEMS): TrangHang[] {
  const n = MON_MOI_TRANG[mode];
  const out: TrangHang[] = [];
  for (const nhom of NHOM) {
    const mon = items.filter((i) => i.where === nhom);
    for (let i = 0; i < mon.length; i += n) out.push({ nhom, mon: mon.slice(i, i + n) });
  }
  return out;
}

/** Các lần lật sau bìa (mỗi trải [TRANG_MOI_TRAI] trang giấy; trải cuối có thể thiếu trang). */
export function chiaTrai(mode: BookMode, items: readonly DecorItem[] = SHOP_ITEMS): TrangHang[][] {
  const pages = chiaTrang(mode, items);
  const n = TRANG_MOI_TRAI[mode];
  const out: TrangHang[][] = [];
  for (let i = 0; i < pages.length; i += n) out.push(pages.slice(i, i + n));
  return out;
}

/** Dải đánh dấu trang: mỗi nhóm có món → trải chứa trang đầu của nhóm (0 = trải đầu sau bìa). */
export function danhDauNhom(mode: BookMode, items: readonly DecorItem[] = SHOP_ITEMS): { nhom: DecorWhere; ten: string; trai: number }[] {
  const spreads = chiaTrai(mode, items);
  return NHOM.flatMap((nhom) => {
    const trai = spreads.findIndex((sp) => sp.some((p) => p.nhom === nhom));
    return trai < 0 ? [] : [{ nhom, ten: NHOM_TEN[nhom], trai }];
  });
}

/** Trải chứa món / nhóm [moc] (giữ chỗ khi xoay máy); không thấy → −1. */
export function traiCua(mode: BookMode, moc: string, items: readonly DecorItem[] = SHOP_ITEMS): number {
  return chiaTrai(mode, items).findIndex((sp) => sp.some((p) => p.nhom === moc || p.mon.some((m) => m.id === moc)));
}

/** Nút của món (R-TIEN-4 — mua lặp được, không "Đã có"): Mua (đủ tiền) · Thiếu n Văn. */
export type NutMon = { k: 'buy' } | { k: 'short'; n: number };

export function nutMon(item: DecorItem, balance: number): NutMon {
  const bal = Math.max(0, Math.floor(balance));
  return bal >= item.price ? { k: 'buy' } : { k: 'short', n: item.price - bal };
}

/** Số cái đồ trang trí: sở hữu (đang đặt + trong túi) + đang đặt. */
export interface KhoDo {
  owned: DecorCounts;
  placed: DecorCounts;
}

/** Dòng kho trên thẻ: "Trong túi n" + "Đang đặt m"; chưa có cái nào → "Chưa có". */
export function khoDong(item: DecorItem, kho: KhoDo): { inBag: number; placed: number; dong: string[] } {
  const placed = kho.placed[item.id] ?? 0;
  const inBag = Math.max(0, (kho.owned[item.id] ?? 0) - placed);
  return { inBag, placed, dong: inBag + placed > 0 ? [`Trong túi ${inBag}`, `Đang đặt ${placed}`] : [TAP_HOA_TEXT.notOwned] };
}

/** Món trên một trải theo thứ tự (trang trái → phải, trên → dưới). */
export const monTrenTrai = (spread: readonly TrangHang[]): DecorItem[] => spread.flatMap((p) => p.mon);

/** Phím 1…9 (máy tính) theo thứ tự món trên trải — chỉ ở nút đang "Mua" (số giữ theo vị trí món). */
export function phimMua(spread: readonly TrangHang[], balance: number): Map<string, number> {
  const out = new Map<string, number>();
  monTrenTrai(spread).forEach((it, i) => {
    if (i < 9 && nutMon(it, balance).k === 'buy') out.set(it.id, i + 1);
  });
  return out;
}

/** Hộp xác nhận: "Mua {vật}?" + dòng phụ chỗ đặt / số cái, Đang có · Giá · Còn lại. */
export function hopMua(item: DecorItem, balance: number, kho: KhoDo): { title: string; sub: string; have: number; price: number; left: number } {
  const have = Math.max(0, Math.floor(balance));
  const k = khoDong(item, kho);
  const cho = item.where === 'trong' ? 'gian trong' : 'sân';
  return {
    title: `Mua ${item.name}?`,
    sub: `Mỗi lần 1 cái vào túi · đặt ở ${cho} Nhà của ta · đang có ${k.inBag} trong túi, ${k.placed} đang đặt`,
    have,
    price: item.price,
    left: have - item.price,
  };
}

/** Dòng bìa. */
export const biaHint = (n: number): string => `${n} món đồ trang trí · mua lẻ, mua nhiều lần bằng Văn tiền`;
/** Dòng dưới băng tên nhóm. */
export const nhomDem = (n: number): string => `${n} món · mỗi lần mua 1 cái`;

/** Báo đã mua (V-201 — trên bảng, không bay): "Đã mua {vật}" + "Trong túi k · về nhà để đặt". */
export function daMua(item: DecorItem, inBag: number): { title: string; sub: string } {
  return { title: `Đã mua ${item.name}`, sub: `Trong túi ${inBag} · về nhà để đặt` };
}

/** Lý do bị từ chối (ví đổi khi sách mở / cầu nối) → chữ báo lỗi. */
export function tuChoi(reason: string, short?: number): string {
  return reason === 'short' && short ? shortText(short) : 'Chưa mua được — thử lại sau';
}
