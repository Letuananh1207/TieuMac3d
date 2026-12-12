/**
 * Lời chủ trò ngoài Long Cung (V-265, R-DIEM-5): **Cầm Nương** — chủ trò Đàn cầm ở Hậu Sơn học viện (R-NPC-14, V-360), thanh niên: xưng "tỷ",
 * gọi "em" (R-NPC-11); lựa chọn "Cách chơi" · "Đổi quà" · "Tạm biệt", vào đàn bằng "Ngồi đàn" có sẵn. Chủ trò Cờ caro = **Kỳ Muội**
 * (`quan-su`, thoại ở `dialogs.ts` — R-NPC-4/13). [doiQuaChoice] dùng chung cho mọi chủ trò. Thuần dữ liệu.
 */
import type { Dialog, DialogChoice } from './dialogs';

const BYE: DialogChoice = { text: 'Tạm biệt', next: null };
/** "Cách chơi" của trò [kind] — mở bảng cách chơi (`action: 'tro'` + `troCach`, như chủ trò Long Cung). */
const cach = (kind: string): DialogChoice => ({ text: 'Cách chơi', next: null, action: 'tro', tro: kind, troCach: true });
/** "Đổi quà" của trò [qua] (R-DIEM-5). */
export const doiQuaChoice = (qua: string): DialogChoice => ({ text: 'Đổi quà', next: null, action: 'doi-qua', qua });

export const CAM_NUONG = 'cam-nu';

export const CHU_TRO_DIALOGS: Dialog[] = [
  {
    npc: CAM_NUONG,
    name: 'Cầm Nương',
    start: 'chao',
    lines: [
      {
        id: 'chao',
        text: 'Em nghe tiếng thác hát chưa? Ngồi lên tảng đá kia mà gảy theo bài — đàn hay thì được Nốt nhạc. Gom Nốt nhạc lại, tỷ đổi quà cho.',
        choices: [cach('dan-cam'), doiQuaChoice('dan-cam'), BYE],
      },
    ],
  },
];
