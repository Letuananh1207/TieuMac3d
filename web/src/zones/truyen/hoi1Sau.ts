/**
 * Hồi 1 — phần sau Lễ Bốn Chuông (R-TRUYEN-1/7, V-363 — kịch bản §6 Hồi 1, §9 cảnh 13): Lam Yên "Cậu ăn chưa cơm?", Tuần 2 Chào cờ,
 * Tuần 3 Hành lang câm, việc "Mũ của Trưởng làng" (gọi cá ở Hậu Sơn), lời sau khi chọn viện, lời hỏi "请问" / chào "你好" ở NPC. Câu tiếng
 * Trung chỉ HSK 1 (`cau.ts`). Thuần dữ liệu.
 */
import { CAU } from './cau';
import type { Nhip } from './canh';
import type { CanhTruyen } from './hoi1';
import type { Vien } from './vien';

const TRAN = 'tong-mon';

/** Ba bạn mất tiếng (Tuần 3): mỗi bạn một manh mối có số (canh ba, mười bước, cao hơn cửa sổ một cái đầu). */
const MAT_TIENG: readonly [string, string][] = [
  ['hoc-sinh-1', 'Đêm qua tớ thấy một bóng cao đi về phía nhật quỹ. Lúc ấy trống điểm canh ba.'],
  ['hoc-sinh-2', 'Có ai vẽ lên cổ tớ một nét lạnh ngắt. Tớ đếm được mười bước chân đi ra.'],
  ['hoc-sinh-3', 'Cái bóng cao hơn cửa sổ một cái đầu. Càng cũng thấy đấy — hỏi Càng đi!'],
];

const matTieng = (npc: string, manh: string, i: number): CanhTruyen => ({
  id: `cam-${i + 1}`,
  npc,
  canh: TRAN,
  phan: [
    {
      k: 'thoai',
      nhip: [
        { k: 'noi', ai: '', viet: '(Trên cổ bạn có một nét mực đen. Bạn cứ mở miệng rồi lại ngậm.)' },
        { k: 'chon', hoi: 'Hỏi bạn bằng tiếng phương xa:', dung: CAU.tenGi, sai: [CAU.camOn, CAU.tamBiet], nhac: CAU.tenGi },
        { k: 'noi', viet: `Tớ hiểu, nhưng không nói được tiếng phương xa nữa! ${manh}`, nut: 'Ghi nhớ' },
      ],
    },
  ],
});

export const SAU_LE: readonly CanhTruyen[] = [
  {
    id: 'lam-yen',
    npc: 'lam-yen',
    canh: TRAN,
    phan: [
      {
        k: 'thoai',
        nhip: [
          { k: 'noi', viet: '(đi ngang, không dừng) Cậu ăn chưa cơm? …Không. Cậu ăn cơm chưa. Tiếng của cậu khó.' },
          { k: 'chon', hoi: 'Dạy cô câu đúng:', dung: '"Cậu ăn cơm chưa?"', sai: ['"Chưa cơm ăn cậu?"', '"Cơm cậu ăn chưa?"'], nhac: 'Lam Yên nhíu mày: "Nghe sai sai." Thử lại đi.' },
          { k: 'trung', viet: 'Ừ. Bên tớ nói thế này:', cau: CAU.anComChua },
          { k: 'noi', viet: 'Cậu dạy tớ tiếng Việt, tớ sửa thanh cho cậu. Công bằng.', nut: 'Công bằng' },
        ],
      },
    ],
  },
  {
    id: 'goi-ca',
    npc: 'cam-nu',
    canh: TRAN,
    phan: [
      {
        k: 'thoai',
        nhip: [
          { k: 'noi', viet: 'Cá chép đồng? Nó trốn dưới ao Hậu Sơn mấy hôm rồi. Muốn gọi nó lên thì chào cho đúng thanh.' },
          { k: 'chon', hoi: 'Gọi cá:', dung: CAU.chao, sai: [CAU.tamBiet, CAU.xinLoi], nhac: CAU.chao },
          { k: 'noi', ai: '', viet: '(Mặt ao sủi bọt. Cá chép đồng nhô lên, nhả cái mũ của Trưởng làng — ướt sũng.)' },
          { k: 'trung', ai: 'Cá chép đồng', cau: CAU.tamBiet },
          { k: 'noi', viet: 'Mũ đây. Em đem về làng trả Trưởng làng nhé.', nut: 'Cầm mũ' },
        ],
      },
    ],
  },
  // ---- Tuần 2 · Chào cờ ----
  {
    id: 'chao-co',
    npc: 'ninh',
    canh: TRAN,
    phan: [
      {
        k: 'thoai',
        nhip: [
          { k: 'noi', viet: '(Sáng đầu tuần, chào cờ ở Sân Bốn Chuông.) Mỗi tân sinh lên giữa sân giới thiệu mình. Tới con.' },
          { k: 'chon', hoi: 'Giới thiệu tên:', dung: CAU.toiTen, sai: [CAU.tenGi, CAU.xinLoi], nhac: CAU.toiTen },
          { k: 'chon', hoi: 'Nói thêm mình là ai:', dung: CAU.hocSinh, sai: [CAU.laThay, CAU.tamBiet], nhac: 'Cả sân cười ồ — vừa xưng là thầy à? Câu đúng: 我是学生 · wǒ shì xuéshēng — "tôi là học sinh".' },
          { k: 'noi', ai: '', viet: '(Mình nói to — nhưng "xuéshēng" bật ra thành "xuěshèng". Cả sân cười. Lăng Ba lên sau, nói hoàn hảo, được vỗ tay.)' },
          { k: 'noi', viet: 'Không sao, con. Ở đây sai mới là học. Ta già rồi — ta để các con nói.', nut: 'Dạ' },
        ],
      },
    ],
  },
  {
    id: 'sua-thanh',
    npc: 'lam-yen',
    canh: TRAN,
    phan: [
      { k: 'thoai', nhip: [{ k: 'noi', viet: 'Lúc nãy cậu nói "xuěshèng". Thanh hai với thanh một, không phải ba với bốn. Lại đây, tớ sửa.', nut: 'Sửa đi' }] },
      { k: 'nghe', so: 8, dat: 6 },
      {
        k: 'thoai',
        nhip: [
          { k: 'noi-theo', viet: 'Giờ nói lại:', cau: CAU.hocSinh },
          { k: 'noi', viet: 'Được. Lần sau lên sân nói lại cho cả trường nghe.', nut: 'Nhất định' },
        ],
      },
    ],
  },
  // ---- Tuần 3 · Hành lang câm ----
  ...MAT_TIENG.map(([npc, manh], i) => matTieng(npc, manh, i)),
  {
    id: 'lam-chung',
    npc: 'cang',
    canh: TRAN,
    phan: [
      {
        k: 'thoai',
        nhip: [
          { k: 'noi', viet: 'Thách! Ai bảo tớ nói dối? Tớ thấy hết! Muốn tớ làm chứng thì hỏi bằng tiếng phương xa — luật Long Cung!' },
          { k: 'chon', hoi: 'Người làm chứng phải đủ tuổi. Hỏi tuổi Càng:', dung: CAU.mayTuoi, sai: [CAU.chao, CAU.khongCo], nhac: CAU.mayTuoi },
          { k: 'trung', viet: '(giơ cả hai càng)', cau: CAU.muoiTuoi },
          { k: 'noi', viet: 'Đủ tuổi rồi nhé! Cái bóng đeo mặt nạ trắng, không có miệng, đi thẳng về phía Hậu Sơn. Tớ thề bằng càng.' },
          { k: 'noi', ai: '', the: 'thac-can-bac-da', viet: '(Cùng đêm ấy, thác Vũ Môn cạn thêm một vệt — lộ ra một bậc đá chưa ai từng thấy.)', nut: 'Hết Tuần 3' },
        ],
      },
    ],
  },
];

/** Lời sau khi chọn viện (R-VIEN-2): Ninh xướng viện + bốn bạn đánh chuông. */
export function loiSauVien(v: Vien): Nhip[] {
  return [
    { k: 'noi', viet: `Chuông đã gọi tên con: ${v.ten} — thanh ${v.thanh}, "${v.am}". ${v.cau}` },
    { k: 'noi', ai: '', viet: '(Lăng Ba đánh Chuông Rùa — ngân dài, cả sân im. Càng húc Chuông Thác bằng càng — vang inh tai.)' },
    { k: 'noi', ai: '', viet: '(Lam Yên gõ Chuông Sóng bằng một ngón tay. Tô Hũ đánh trượt Chuông Chép, đánh lại.)', nut: 'Xong lễ' },
  ];
}

/** Câu chọn viện (R-VIEN-2). */
export const loiChonVien = (a: Vien, b: Vien): string => `Hai chuông cùng ngân: ${a.chuong} và ${b.chuong}. Hai chuông gọi con — đánh chuông con chọn.`;
export const nutVien = (v: Vien): string => `${v.ten} · thanh ${v.thanh} ${v.dau}`;

/** Hỏi "请问" (việc Mũ của Trưởng làng — R-TRUYEN-7): nút + lời NPC đáp theo số đã hỏi. */
export const NUT_HOI = '请问…… · qǐngwèn — hỏi về con cá đồng';
export const loiHoi = (da: number, can: number): string =>
  da >= can ? 'Cá chép đồng ấy à? Nghe đồn trốn dưới ao Hậu Sơn. Ra hỏi Cầm Nương đi!' : `Cá chép đồng ấy à? Hình như có ai thấy nó bơi về Hậu Sơn… (đã hỏi ${da} / ${can})`;

/** Chào "你好" (Trăm Lời Chào — R-VIEN-4). */
export const NUT_CHAO = '你好！ · nǐ hǎo!';
export const loiChao = (dem: number, minh: number, can: number): string => `你好！ · nǐ hǎo! (Trăm Lời Chào: ${dem} / 100 — mình góp ${minh} / ${can}.)`;

/** Thẻ chương khi trả Tuần 1 (R-TRUYEN-7 — thẻ "Việc đầu tiên" có sẵn). */
export const THE_CHUONG = { nhan: 'Chương mới', chuong: 'Năm 1', ten: 'Chương 1 — Chép Ruộng', cach: 'Mũ của Trưởng làng · Trăm Lời Chào', noi: 'Sân Bốn Chuông' } as const;
