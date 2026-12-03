/**
 * Bố cục màn chọn bài của trò từ vựng theo vùng (R-TRO-3, V-262 → V-324): mọi bài mở (không khoá), trang 10 bài (4A / 4B), chỗ nút
 * trên đường rắn. Dùng chung mọi trò. Thuần, không DOM.
 */
import { BAI_MOI_TRANG } from './bai';

/** Số nút mỗi hàng trên đường rắn (2 hàng × 5 mỗi trang). */
export const NUT_MOI_HANG = 5;

/** Số trang cho [soMan] bài (ít nhất 1). */
export const soTrang = (soMan: number, moiTrang = BAI_MOI_TRANG): number => Math.max(1, Math.ceil(soMan / moiTrang));

/** Trang (bắt đầu 0) chứa bài [man] (bắt đầu 1). */
export const trangCuaMan = (man: number, moiTrang = BAI_MOI_TRANG): number => Math.floor((Math.max(1, man) - 1) / moiTrang);

/** Sao cao nhất đã lưu của bài [man] (0 = chưa chơi / chưa đạt). */
export const saoCuaMan = (sao: readonly number[], man: number): number => sao[man - 1] ?? 0;

/** Ô của nút thứ [i] trong trang trên đường rắn: hàng chẵn trái → phải, hàng lẻ phải → trái (R-TRO-3). */
export function oNut(i: number): { hang: number; cot: number } {
  const hang = Math.floor(i / NUT_MOI_HANG);
  const k = i % NUT_MOI_HANG;
  return { hang, cot: hang % 2 === 0 ? k : NUT_MOI_HANG - 1 - k };
}
