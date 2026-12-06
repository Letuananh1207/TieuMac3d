/**
 * Luật chung của các **cuốn sách** bày hàng (khung sách `ui/sachKhung.ts`): Sách mẫu trang phục (R-TP-1) và Tạp hoá (R-TIEN-4, V-343) —
 * kiểu trải theo màn, chữ chung, chữ nút / hộp xác nhận. Thuần — không DOM, không three.
 */

/** Chữ chung (chỉ tiếng Việt — R-HUD-4), tên khoá như `design/l10n/vi.arb` (`outfit*`). */
export const SACH_CHUNG = {
  open: 'Mở sách',
  buy: 'Mua',
  confirmHave: 'Đang có',
  confirmPrice: 'Giá',
  confirmLeft: 'Còn lại',
  confirmCancel: 'Thôi',
  close: 'Đóng',
  prev: 'Trang trước',
  next: 'Trang sau',
} as const;

export const shortText = (n: number): string => `Thiếu ${n} Văn`; // outfitShort
export const buyFor = (gia: number): string => `Mua · ${gia}`; // outfitConfirmBuy

/**
 * Kiểu trải (người dùng 2026-11-22): `may` máy tính (khung k ≥ 0,75) — trải hai trang giấy · `doc` màn dọc — một trang giấy ·
 * `ngang` ngang điện thoại (khung co k < 0,75) — trải hai trang, chữ to, ít món mỗi lần lật.
 */
export type BookMode = 'may' | 'doc' | 'ngang';

/** Khung co dưới mức này (ngang) → kiểu `ngang`. */
export const NGANG_K = 0.75;

export function bookMode(portrait: boolean, k: number): BookMode {
  return portrait ? 'doc' : k < NGANG_K ? 'ngang' : 'may';
}
