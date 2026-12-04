/**
 * Bù chữ pinyin Lora thiếu (V-325): Lora không có ǐ ǒ ǖ ǘ ǚ ǜ (U+01CF…U+01DC trừ ǎ ǔ) và dấu kết hợp U+030C → trình duyệt tách thành
 * "i" + "ˇ" lệch chỗ ("shēnqiˇng"). Thêm một mặt chữ cùng họ "Lora" chỉ cho các chữ đó (unicode-range), lấy từ phần latin-ext của
 * Noto Serif SC (đóng gói @fontsource, ~6 KB, offline) — mọi chữ khác vẫn là Lora. Dùng cho mọi chỗ vẽ Lora (canvas trò, thẻ kết quả).
 */
import NOTO_LATIN_EXT from '@fontsource/noto-serif-sc/files/noto-serif-sc-latin-ext-700-normal.woff2?url';

/** Mọi nguyên âm thanh 3 (Ǎ ǎ … ǜ): Lora thiếu ǐ ǒ ǚ…, còn ǎ ǔ có nhưng trộn hai mặt chữ thì trình duyệt tách lệch → lấy cả dải từ một mặt. */
export const PINYIN_THIEU = 'U+01CD-01DC';

let daNap = false;

/** Thêm mặt chữ bù vào `document.fonts` (một lần; thường + nghiêng, mọi độ đậm). */
export function napPinyinFont(): void {
  if (daNap || typeof document === 'undefined' || typeof FontFace === 'undefined') return;
  daNap = true;
  for (const style of ['normal', 'italic']) {
    const f = new FontFace('Lora', `url(${NOTO_LATIN_EXT}) format('woff2')`, { weight: '100 900', style, unicodeRange: PINYIN_THIEU });
    document.fonts.add(f);
    void f.load().catch(() => undefined);
  }
}
