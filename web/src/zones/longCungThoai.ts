/**
 * Lời chủ trò Long Cung (V-264, R-NPC-12, R-TRO-1): mỗi NPC giới thiệu trò của mình, lựa chọn **"Chơi …"**
 * (mở màn chọn bài giáo trình — như nút tròn ở cột phải; tên trò V-324 — R-TRO-19), **"Cách chơi"** (bảng cách chơi của trò — thay nút "Cách chơi" trên biển gỗ cũ) và
 * **"Đổi quà"** (R-DIEM-5).
 * Tính cách theo ảnh concept 2026-11-24.5: Quy Thừa Tướng vui tính hơi ranh, Cua Tướng hống hách mà đáng yêu, Long Nữ uy nghi
 * điềm tĩnh, Tôm Binh Tuần Biển háo hức (chủ trò Lặn theo tiếng tù và — R-TRO-16). Xưng hô R-NPC-11. Thuần dữ liệu.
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
        text: 'Ha ha, cháu đến đúng lúc! Lão là thừa tướng Long Cung, rảnh việc nước thì ra bến câu chữ — cháu đừng mách Long Vương nhé. Cá chép ở đây ngậm chữ cả đấy: đọc nghĩa, câu đúng chữ là được. Mỗi lần câu một bài trong sách, bài nào cũng được.',
        choices: [choi('Chơi Câu chữ ghép từ', 'cau-ca'), cach('cau-ca'), doiQuaChoice('cau-ca'), BYE],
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
        text: 'Đứng lại! Đây là bãi của Long Cung, do bản tướng canh giữ! … Hừm, cháu đến giúp đưa cua về vỏ à? Tốt! Ta hô "về vỏ!", con nào mang chữ thì cháu đưa về đúng vỏ ghi nghĩa của nó! Chọn bài nào trong sách cũng được.',
        choices: [choi('Chơi Cua về vỏ', 'dua-ca'), cach('dua-ca'), doiQuaChoice('dua-ca'), BYE],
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
        text: 'Em đến Án Ngọc rồi. Ta giữ kho minh châu của Long Cung. Dây ngọc là một câu còn thiếu một từ — em bắn đúng viên ngọc vào khe thì dây ngọc thành câu. Câu lấy từ bài em chọn trong sách. Đừng để dây trôi vào xoáy nước nhé.',
        choices: [choi('Chơi Dây ngọc thành câu', 'xau-chuoi'), cach('xau-chuoi'), doiQuaChoice('xau-chuoi'), BYE],
      },
    ],
  },
  {
    // Long Vương — thầy Long Cung (V-332): chỉ chào + báo giảng điện sắp khai giảng; cơ chế học chờ người dùng quyết (R-LOP-10)
    npc: 'long-vuong',
    name: 'Long Vương',
    start: 'chao',
    lines: [
      {
        id: 'chao',
        text: 'Cháu đã xuống tận Long Cung, giỏi lắm. Ta là Long Vương, chủ biển Đông. Thuỷ Tinh Giảng Điện này sắp khai giảng — đến ngày ấy, ta sẽ giảng chữ cho các cháu ngay tại đây.',
        choices: [BYE],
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
        text: '{Goi} ơi, suỵt! Lặn theo tiếng tù và với tôi nhé! Tù và đọc chữ nào, {Goi} chạm đúng ngọc trai mang chữ đó — nhanh tay kẻo trai khép miệng nha! Chữ lấy từ bài {Goi} chọn trong sách.',
        choices: [choi('Chơi Lặn theo tiếng tù và', 'mo-ngoc'), cach('mo-ngoc'), doiQuaChoice('mo-ngoc'), BYE],
      },
    ],
  },
];
