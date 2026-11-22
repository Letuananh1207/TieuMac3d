/**
 * Sách mẫu trang phục (R-TP-1, thiết kế 2026-11-22.28): chia trang theo kiểu trải, trạng thái nút món (Mua / Đã có / Thiếu n Văn), phím
 * số trên nút Mua, số của hộp xác nhận, chữ báo khi bị từ chối. Thuần — không DOM, không three (test `sachMau.test.ts`). Màn:
 * `ui/sachMau.ts`, ghép `sachMauGhep.ts`.
 */
import { BASE_SET, OUTFIT_SETS, SLOT_NAMES, bookPages, outfitItem, owns, type OutfitItem, type OutfitRefusal, type OutfitSet, type OutfitState } from './trangPhuc';

/** Chuỗi (chỉ tiếng Việt — R-HUD-4), tên khoá như `design/l10n/vi.arb` (`outfit*`). */
export const SACH_TEXT = {
  outfitBookTitle: 'Sách mẫu trang phục',
  outfitBookShop: 'Tiệm may Khởi Nguyên Trấn',
  outfitBookIssue: ['Kỳ', 'Xuân'],
  outfitBookOpen: 'Mở sách',
  outfitBookMore: 'Kỳ sau có bộ mới — hỏi bà thợ may nhé',
  outfitBuy: 'Mua',
  outfitOwned: 'Đã có',
  outfitConfirmHave: 'Đang có',
  outfitConfirmPrice: 'Giá',
  outfitConfirmLeft: 'Còn lại',
  outfitConfirmCancel: 'Thôi',
  outfitBoughtHint: 'Mặc ở Túi đồ',
  close: 'Đóng',
  prev: 'Trang trước',
  next: 'Trang sau',
} as const;

export const coverHint = (n: number): string => `${n} bộ mới · mua lẻ từng món bằng Văn tiền`; // outfitBookCoverHint
export const setCount = (n: number, short = false): string => (short ? `${n} món · mua lẻ` : `${n} món · mua lẻ từng món`); // outfitSetCount(Short)
export const shortText = (n: number): string => `Thiếu ${n} Văn`; // outfitShort
export const boughtText = (mon: string): string => `Đã mua ${mon}`; // outfitBought
export const buyFor = (gia: number): string => `Mua · ${gia}`; // outfitConfirmBuy

/**
 * Kiểu trải (người dùng 2026-11-22): `may` máy tính (khung k ≥ 0,75) — 2 bộ / trải, mỗi trang giấy 1 bộ · `doc` màn dọc — 2 bộ / trang ·
 * `ngang` ngang điện thoại (khung co k < 0,75) — 1 bộ / lần lật.
 */
export type BookMode = 'may' | 'doc' | 'ngang';

/** Khung co dưới mức này (ngang) → kiểu `ngang` 1 bộ / lần lật. */
export const NGANG_K = 0.75;

export function bookMode(portrait: boolean, k: number): BookMode {
  return portrait ? 'doc' : k < NGANG_K ? 'ngang' : 'may';
}

/** Các bộ bán (bỏ Bộ nhập môn), theo thứ tự danh mục. */
export const saleSets = (sets: readonly OutfitSet[] = OUTFIT_SETS): OutfitSet[] => sets.filter((s) => s.id !== BASE_SET);

/** Các lần lật sau bìa: `ngang` mỗi lần 1 bộ, còn lại 2 bộ (R-TP-1 — `bookPages`). */
export function bookSpreads(mode: BookMode, sets: readonly OutfitSet[] = OUTFIT_SETS): OutfitSet[][] {
  return mode === 'ngang' ? saleSets(sets).map((s) => [s]) : bookPages(sets);
}

/** Tổng trang (bìa + các trải) — "1/n". */
export const bookTotal = (mode: BookMode, sets: readonly OutfitSet[] = OUTFIT_SETS): number => bookSpreads(mode, sets).length + 1;

/** Nút của một món: Mua (đủ tiền, chưa có) · Đã có · Thiếu n Văn (n = giá − số dư). Sách không hiện "đang mặc". */
export type BuyState = { k: 'buy' } | { k: 'owned' } | { k: 'short'; n: number };

export function buyState(item: OutfitItem, s: OutfitState, balance: number): BuyState {
  if (owns(s, item.id)) return { k: 'owned' };
  const bal = Math.max(0, Math.floor(balance));
  return bal >= item.gia ? { k: 'buy' } : { k: 'short', n: item.gia - bal };
}

/** Món của các bộ trên một trải, theo thứ tự (trái → phải, trên → dưới = thứ tự danh mục). */
export function spreadItems(spread: readonly OutfitSet[]): OutfitItem[] {
  return spread.flatMap((set) => set.mon.map((id) => outfitItem(id)).filter((i): i is OutfitItem => !!i));
}

/** Phím 1…7 (máy tính) theo thứ tự món trên trải — chỉ gắn ở nút đang "Mua" (số giữ theo vị trí món). */
export function buyKeys(spread: readonly OutfitSet[], s: OutfitState, balance: number): Map<string, number> {
  const out = new Map<string, number>();
  spreadItems(spread).forEach((it, i) => {
    if (i < 9 && buyState(it, s, balance).k === 'buy') out.set(it.id, i + 1);
  });
  return out;
}

/** Cột thẻ món quanh người mẫu (máy tính / dọc): trái = 2 món đầu, phải = còn lại. */
export function itemColumns<T>(mon: readonly T[]): [T[], T[]] {
  return [mon.slice(0, 2), mon.slice(2)];
}

/** Tên bộ trên sách / túi ("Thư sinh"). */
export const setName = (bo: string): string => OUTFIT_SETS.find((s) => s.id === bo)?.ten ?? bo;

/** Hộp xác nhận mua (R-TP-1): tiêu đề, dòng phụ, Đang có · Giá · Còn lại. */
export interface ConfirmView {
  title: string;
  sub: string;
  have: number;
  price: number;
  left: number;
}

export function confirmView(item: OutfitItem, balance: number): ConfirmView {
  const have = Math.max(0, Math.floor(balance));
  return {
    title: `Mua ${item.ten}?`, // outfitConfirmTitle
    sub: `Bộ ${setName(item.bo)} · mặc ở ${SLOT_NAMES[item.slot]} · vào Túi đồ`, // outfitConfirmSub
    have,
    price: item.gia,
    left: have - item.gia,
  };
}

/** Chữ báo lỗi khi mua bị từ chối (ví đổi khi sách đang mở): "Thiếu n Văn" / "Đã có {món}"; lý do khác → chữ chung. */
export function refusalText(reason: OutfitRefusal, item: OutfitItem, short?: number): string {
  if (reason === 'short') return shortText(short ?? item.gia);
  if (reason === 'owned') return `${SACH_TEXT.outfitOwned} ${item.ten}`;
  return 'Chưa mua được — thử lại sau';
}
