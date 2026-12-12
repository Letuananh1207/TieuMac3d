/**
 * Nguyên âm pinyin Lora thiếu (V-325, L-51): Lora không có ǐ ǒ ǖ ǘ ǚ ǜ (Ǐ Ǒ…), dù phần latin-ext nhận cả dải → trình duyệt rơi sang
 * Georgia và tách "i" + "ˇ" lệch chỗ ("yi ˇ"). Bù bằng mặt chữ CSS `src/fonts-pinyin/lora-pinyin.css` (ghép từ nét Lora, cùng họ 'Lora',
 * đúng độ đậm 500i / 600 / 600i / 700, dải U+01CD-01DC — sinh bởi `scripts/lora-pinyin.py`), nạp trong `style.css`.
 * Trước đây thêm mặt chữ lúc chạy (`FontFace` Noto, weight 100-900) — làm hỏng chữ Việt nghiêng ("lần" → "lâ `n") nên đã bỏ.
 * Ở đây chỉ nạp trước các mặt bù cho canvas (canvas không tự kéo font theo unicode-range như DOM).
 */

/** Mọi nguyên âm thanh 3 + ü có dấu (Ǎ ǎ … ǜ): lấy cả dải từ một mặt cho đều nét. */
export const PINYIN_THIEU = 'U+01CD-01DC';

let daNap = false;

/** Nạp trước mặt bù pinyin (một lần) cho các kiểu Lora trò / thẻ kết quả vẽ. */
export function napPinyinFont(): void {
  if (daNap || typeof document === 'undefined' || !document.fonts) return;
  daNap = true;
  for (const f of ['700 16px Lora', 'italic 500 16px Lora']) void document.fonts.load(f, 'ǎǐǒǔǚ').catch(() => undefined);
}
