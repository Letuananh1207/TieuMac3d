/**
 * Lời thoại NPC trò chơi Trúc Lâm (V-66 B4): Măng bà bà (mua măng — R-MANG-5; mã `truc-ong`). Tên chỉ tiếng Việt (R-HUD-4); xưng hô theo tuổi (R-NPC-11). Lựa chọn có việc dùng `action: 'mini'` + `mini` (ghép:
 * `web/src/miniGames.ts`). Thuần — không three, không DOM.
 */
import type { Dialog, DialogChoice } from './dialogs';
import { MANG_PRICES, type MangState } from './mang';

const BYE: DialogChoice = { text: 'Thôi', next: null };

export const TRUC_ONG = 'truc-ong';

/** Tổng Văn tiền nếu bán hết túi (R-MANG-5). */
export function mangValue(bag: MangState['bag']): number {
  return (bag.mang ?? 0) * MANG_PRICES.mang + (bag['mang-to'] ?? 0) * MANG_PRICES['mang-to'];
}

/**
 * Măng bà bà (R-MANG-5, thiết kế 2026-11-16.13 `BanMang-doc-thoai` / `-trong`): có măng → "Bán măng" (mở bảng bán) · "Cách hái
 * măng" (bảng cách chơi — không có biển gỗ) · "Thôi"; túi trống → câu nhắc mưa chiều + "Vâng".
 */
export function trucOngDialog(bag: MangState['bag']): Dialog {
  const has = (bag.mang ?? 0) + (bag['mang-to'] ?? 0) > 0;
  return {
    npc: TRUC_ONG,
    name: 'Măng bà bà',
    start: 'chao',
    lines: [
      has
        ? {
            id: 'chao',
            text: 'Măng rừng sau mưa ngọt lắm. Cháu hái được bao nhiêu, bà mua bấy nhiêu.', // trucOngGreet
            choices: [
              { text: 'Bán măng', next: null, action: 'mini', mini: 'mang-ban' },
              { text: 'Cách hái măng', next: null, action: 'mini', mini: 'mang-cach' },
              BYE,
            ],
          }
        : { id: 'chao', text: 'Túi cháu còn trống. Mưa chiều xong là măng lại nhú.', choices: [{ text: 'Vâng', next: null }] }, // trucOngEmpty
    ],
  };
}
