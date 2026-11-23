/**
 * Màn của trò từ vựng theo vùng (R-TRO-2/3, V-262): chia từ của cấp thành màn, khoá màn, trang 20 màn, chỗ nút trên đường rắn.
 * Dùng chung mọi trò + mọi vùng. Thuần, không DOM.
 */
import { manDaMo } from '../../zones/troLuu';

/** Số từ mỗi màn (R-TRO-2). */
export const TU_MOI_MAN = 10;
/** Mảnh cuối ít hơn chừng này từ thì gộp vào màn trước (R-TRO-2). */
export const MANH_TOI_THIEU = 5;
/** Số màn mỗi trang của màn chọn màn (R-TRO-2). */
export const MAN_MOI_TRANG = 20;
/** Số nút mỗi hàng trên đường rắn (4 hàng × 5 — ảnh mẫu `chon-man`). */
export const NUT_MOI_HANG = 5;

/** Chia [tu] theo thứ tự thành màn [moi] từ; mảnh cuối < `MANH_TOI_THIEU` gộp vào màn trước (R-TRO-2). */
export function chiaMan<T>(tu: readonly T[], moi = TU_MOI_MAN): T[][] {
  const out: T[][] = [];
  for (let i = 0; i < tu.length; i += moi) out.push(tu.slice(i, i + moi));
  if (out.length > 1 && out[out.length - 1].length < MANH_TOI_THIEU) {
    const cuoi = out.pop() as T[];
    out[out.length - 1].push(...cuoi);
  }
  return out;
}

/** Số trang cho [soMan] màn (ít nhất 1). */
export const soTrang = (soMan: number): number => Math.max(1, Math.ceil(soMan / MAN_MOI_TRANG));

/** Trang (bắt đầu 0) chứa màn [man] (bắt đầu 1). */
export const trangCuaMan = (man: number): number => Math.floor((Math.max(1, man) - 1) / MAN_MOI_TRANG);

export type TrangThaiMan = { kind: 'khoa' } | { kind: 'mo'; sao: number };

/** Trạng thái màn [man] theo sao đã lưu (R-TRO-3): khoá, hoặc mở kèm sao cao nhất (0 = chưa qua). */
export function trangThaiMan(sao: readonly number[], man: number): TrangThaiMan {
  return manDaMo(sao, man) ? { kind: 'mo', sao: sao[man - 1] ?? 0 } : { kind: 'khoa' };
}

/** Màn mở cao nhất (chỗ Tiểu Mặc đứng — R-TRO-3), không quá [soMan]. */
export function manMoCaoNhat(sao: readonly number[], soMan: number): number {
  let m = 1;
  while (m < soMan && manDaMo(sao, m + 1)) m++;
  return m;
}

/** Ô của nút thứ [i] (0…19) trong trang trên đường rắn: hàng chẵn trái → phải, hàng lẻ phải → trái (R-TRO-3). */
export function oNut(i: number): { hang: number; cot: number } {
  const hang = Math.floor(i / NUT_MOI_HANG);
  const k = i % NUT_MOI_HANG;
  return { hang, cot: hang % 2 === 0 ? k : NUT_MOI_HANG - 1 - k };
}
