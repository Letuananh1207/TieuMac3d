/**
 * Thoại nền của 10 NPC Hồi 1 (R-NPC-16, V-363) — lời khi không có cảnh truyện nào đang mở (cảnh truyện: `hoi1.ts`, `truyen.ts` chọn). Bạn cùng lứa
 * xưng "tớ" / "cậu"; người lớn xưng "ta" / gọi `{goi}` (R-NPC-11). Mã NPC trùng `npcs[].id` trong đặc tả cảnh. Thuần dữ liệu.
 */
import type { Dialog, DialogChoice } from '../dialogs';
import { TEN_NPC_TRUYEN } from './hoi1';

const BYE: DialogChoice = { text: 'Tạm biệt', next: null };
const KHAC: DialogChoice = { text: 'Hỏi chuyện khác', next: 'chao' };

const ten = (npc: string): string => TEN_NPC_TRUYEN[npc] ?? npc;

export const TRUYEN_DIALOGS: Dialog[] = [
  {
    npc: 'me',
    name: ten('me'),
    start: 'chao',
    lines: [
      {
        id: 'chao',
        text: 'Lên học viện thì ăn cho đủ, ngủ cho đủ, nói cho to. Ai cười thì kệ — họ cười xong vẫn phải học như con.',
        choices: [{ text: 'Mẹ dặn gì nữa không?', next: 'dan' }, BYE],
      },
      { id: 'dan', text: 'Cái lót nồi trên bếp ấy, mẹ giữ. Con cứ đi đi, tối nhớ về ngủ.', choices: [KHAC, BYE] },
    ],
  },
  {
    npc: 'nguoi-buon',
    name: ten('nguoi-buon'),
    start: 'chao',
    lines: [
      {
        id: 'chao',
        text: 'Hàng phương xa đây! Trà, lụa, chuông đồng — người đất học được một câu chào là ta bớt giá liền.',
        choices: [{ text: 'Ông từ đâu tới?', next: 'tu-dau' }, BYE],
      },
      { id: 'tu-dau', text: 'Thượng nguồn. Thuyền thương đoàn xuôi sông mỗi mùa, ghé chợ quê này rồi ra cửa biển.', choices: [KHAC, BYE] },
    ],
  },
  {
    npc: 'to-hu',
    name: ten('to-hu'),
    start: 'chao',
    lines: [
      {
        id: 'chao',
        text: 'Đói không? Tớ thì lúc nào cũng đói. Đói thì không học được — đó là khoa học.',
        choices: [{ text: 'Căng tin có món gì?', next: 'mon' }, { text: 'Cậu biết lối tắt nào?', next: 'loi-tat' }, BYE],
      },
      { id: 'mon', text: 'Bánh bao, cơm, trà — tên tiếng phương xa tớ thuộc hết. Câu khác thì… chưa.', choices: [KHAC, BYE] },
      { id: 'loi-tat', text: 'Sau bếp có cửa ra Quảng Trường, nhanh hơn đường chính nửa nén nhang. Đừng nói ai nha.', choices: [KHAC, BYE] },
    ],
  },
  {
    npc: 'lang-ba',
    name: ten('lang-ba'),
    start: 'chao',
    lines: [
      {
        id: 'chao',
        text: 'Lại là cậu, Chép ruộng. Đứng xa ra một chút, áo tớ mới may.',
        choices: [{ text: 'Cậu nói giỏi thật đấy.', next: 'khen' }, BYE],
      },
      { id: 'khen', text: 'Đương nhiên. Nhà Tạ ba đời làm phiên dịch. Còn cậu… cứ tập tiếp đi.', choices: [KHAC, BYE] },
    ],
  },
  {
    npc: 'lam-yen',
    name: ten('lam-yen'),
    start: 'chao',
    lines: [
      {
        id: 'chao',
        text: 'Cậu ăn chưa cơm? … Sai à? "Cậu ăn cơm chưa." Tiếng Việt khó. Thanh điệu của cậu còn khó nghe hơn.',
        choices: [{ text: 'Đổi nhau học nhé?', next: 'doi' }, BYE],
      },
      { id: 'doi', text: 'Được. Cậu sửa tiếng Việt cho tớ, tớ sửa thanh cho cậu. Tớ sẽ không nói nhẹ đâu.', choices: [KHAC, BYE] },
    ],
  },
  {
    npc: 'cang',
    name: ten('cang'),
    start: 'chao',
    lines: [
      {
        id: 'chao',
        text: 'Thách! Tớ thách! Thi gì cũng được — bơi, nói, đi ngang. Đi ngang tớ chưa thua ai.',
        choices: [{ text: 'Cậu từ đâu tới?', next: 'tu-dau' }, BYE],
      },
      { id: 'tu-dau', text: 'Long Cung! Chú tớ là Cua Tướng. Chú bảo lên đây học, thật ra chú muốn ăn bánh căng tin.', choices: [KHAC, BYE] },
    ],
  },
  {
    npc: 'ninh',
    name: ten('ninh'),
    start: 'chao',
    lines: [
      {
        id: 'chao',
        text: 'À, tân sinh. Phòng, vé, lịch học — thiếu gì cứ tìm ta ở Quảng Trường. Ta lo giấy tờ cho cả trường.',
        choices: [{ text: 'Sân Bốn Chuông là gì ạ?', next: 'chuong' }, BYE],
      },
      { id: 'chuong', text: 'Bốn chuông trên bốn cổng: Rùa, Sóng, Chép, Thác. Chuông nào ngân với {goi}, viện đó mở cửa.', choices: [KHAC, BYE] },
    ],
  },
  ...(['hoc-sinh-1', 'hoc-sinh-2', 'hoc-sinh-3'] as const).map(
    (npc, i): Dialog => ({
      npc,
      name: ten(npc),
      start: 'chao',
      lines: [
        {
          id: 'chao',
          text: [
            'Tân sinh à? Tớ năm hai rồi. Mẹo nhỏ: ngồi bàn đầu lớp Lão Trúc, thầy ít hỏi bàn đầu.',
            'Cậu nghe gì chưa? Tối qua có người đeo mặt nạ đi qua hành lang. Tớ thề!',
            'Thác hôm nay chảy yếu hơn hôm qua. Ai cũng bảo tớ tưởng tượng.',
          ][i],
          choices: [BYE],
        },
      ],
    }),
  ),
];
