/**
 * Một hàng sổ từ: [mã, pinyin, nghĩa, câu ví dụ, pinyin câu, nghĩa câu] — dạng mảng cho file dữ liệu gọn. Mã = chữ giản thể;
 * mục HSK 3.0 trùng mặt chữ (chữ đa âm / khác loại từ) thêm hậu tố `#…` (`长#zhang3`, `多#2` — R-TU-4), chữ = mã bỏ hậu tố.
 */
export type WordRow = readonly [string, string, string, string, string, string];

/** Chữ Hán của mã từ (bỏ hậu tố `#…`). */
export const hanCuaMa = (ma: string): string => ma.split('#')[0];
