/**
 * Lời chủ trò Long Cung ở Cung Ngọc Đáy Biển (V-264, R-NPC-12, R-TRO-1): mỗi NPC giới thiệu trò của mình, lựa chọn **"Chơi …"**
 * (mở màn chọn màn — như nút tròn ở cột phải), **"Cách chơi"** (bảng cách chơi của trò — thay nút "Cách chơi" trên biển gỗ cũ) và
 * **"Đổi quà"** (R-DIEM-5).
 * Tính cách theo ảnh concept 2026-11-24.5: Quy Thừa Tướng vui tính hơi ranh, Cua Tướng hống hách mà đáng yêu, Long Nữ uy nghi
 * điềm tĩnh, Tôm Binh Tuần Biển háo hức (chủ trò Mò ngọc trai — R-TRO-16). Xưng hô R-NPC-11. Thuần dữ liệu.
 */
import type { Dialog, DialogChoice } from './dialogs';
import { doiQuaChoice } from './chuTroThoai';

const BYE: DialogChoice = { text: 'Tạm biệt', next: null };
const choi = (text: string, tro: string): DialogChoice => ({ text, next: null, action: 'tro', tro });
const cach = (tro: string): DialogChoice => ({ text: 'Cách chơi', next: null, action: 'tro', tro, troCach: true });

export const LONG_CUNG_DIALOGS: Dialog[] = [
  {
    npc: 'quy-thua-tuong',
    name: 'Quy Thừa Tướng',
    start: 'chao',
    lines: [
      {
        id: 'chao',
        text: 'Ha ha, cháu đến đúng lúc! Lão là thừa tướng Long Cung, rảnh việc nước thì ra bến câu cá chữ — cháu đừng mách Long Vương nhé. Cá chép ở đây ngậm chữ cả đấy: đọc nghĩa, câu đúng con là được.',
        choices: [choi('Chơi Câu cá', 'cau-ca'), cach('cau-ca'), doiQuaChoice('cau-ca'), BYE],
      },
    ],
  },
  {
    npc: 'cua-tuong',
    name: 'Cua Tướng',
    start: 'chao',
    lines: [
      {
        id: 'chao',
        text: 'Đứng lại! Đây là hang cá của Long Cung, do bản tướng canh giữ! … Hừm, cháu đến giúp lùa cá à? Tốt! Ta hô "cá về hang!", cá nào mang chữ thì cháu đưa về đúng hang nghĩa của nó!',
        choices: [choi('Chơi Đưa cá', 'dua-ca'), cach('dua-ca'), doiQuaChoice('dua-ca'), BYE],
      },
    ],
  },
  {
    npc: 'long-nu',
    name: 'Long Nữ',
    start: 'chao',
    lines: [
      {
        id: 'chao',
        text: 'Em đến Án Ngọc rồi. Ta giữ kho minh châu của Long Cung. Mỗi viên ngọc mang một chữ — xâu đúng thứ tự thì thành câu. Đừng vội, xâu chậm mà chắc.',
        choices: [choi('Chơi Xâu ngọc', 'xau-chuoi'), cach('xau-chuoi'), doiQuaChoice('xau-chuoi'), BYE],
      },
    ],
  },
  {
    npc: 'tom-binh',
    name: 'Tôm Binh Tuần Biển',
    start: 'chao',
    lines: [
      {
        id: 'chao',
        text: '{Goi} ơi, suỵt! Tôi đang nghe trai hát đây. Trai nào có ngọc thì tiếng trong lắm! {Goi} nghe ốc loa đọc chữ, rồi chạm đúng ngọc trai mang chữ đó — nhanh tay kẻo trai khép miệng nha!',
        choices: [choi('Chơi Mò ngọc', 'mo-ngoc'), cach('mo-ngoc'), doiQuaChoice('mo-ngoc'), BYE],
      },
    ],
  },
];
