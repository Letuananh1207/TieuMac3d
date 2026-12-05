/**
 * Thửa ruộng nhà mình ở Thôn Hạnh Hoa (R-LANG-7, V-335): 6 ô **loại ruộng** của vườn (`vuon.ts` — lưu cùng vườn, cầu nối `getGarden` /
 * `gardenAct`). Chỉ cấy Lúa, giữ nước = lượt tưới, không sâu / cỏ, gặt 4 + lượt giữ nước. **Bản TS chép `app/lib/journey/ruong.dart`**
 * (Dart là gốc — đổi luật sửa cả hai, test cùng ví dụ sổ `LANG.md`). Thuần.
 */

/** Số thứ tự các thửa ruộng. */
export const RUONG_NUMS: readonly number[] = [1, 2, 3, 4, 5, 6];
/** Cây duy nhất cấy được ở thửa ruộng (mã `lua` của bảng vườn — cùng món Lúa trong kho). */
export const RUONG_CROP = 'lua';
/** Sản lượng gốc khi gặt một thửa. */
export const RUONG_BASE_YIELD = 4;

export const ruongId = (n: number): string => `r-${n}`;

/** [id] có phải mã thửa ruộng đang dùng không. */
export function isRuong(id: string): boolean {
  return id.startsWith('r-') && RUONG_NUMS.includes(Number(id.slice(2)));
}

/** Sản lượng khi gặt (R-LANG-7): 4 + số lượt giữ nước (0 … 2) → 4 … 6. */
export const ruongYield = (watered: number): number => RUONG_BASE_YIELD + Math.max(0, Math.min(2, watered));
