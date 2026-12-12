/**
 * Lời Thôn Hạnh Hoa (R-LANG-3/5/9, V-335): lời mở đầu của Trưởng làng cho người chơi mới, thoại 5 NPC làng (chỉ chào / chỉ đường / mở chợ —
 * **không dạy học**), việc phụ nhỏ HSK 1 (R-NHIEM-6) và vật làng → loại vật có sẵn của R-VAT-1. Xưng hô R-NPC-11: già / trung niên xưng
 * lão / bà / ta, gọi "cháu"; bé xưng tên, gọi `{goi}`. Chữ chỉ tiếng Việt; chữ Hán chỉ ở từ cần nhặt (nội dung học — R-HUD-4).
 * Đợt 1 (cảnh `design/scene/lang-que.json`): thoại + việc phụ đã ghép (`DIALOGS`, `VIEC_PHU`); hành động `cho-que` (mở bảng chợ) ghép ở
 * đợt 4, lời mở đầu ở đợt 3 (`moDau.ts`). Thuần dữ liệu.
 */
import { SAP_CHO, type SapCho } from './choQue';
import type { Dialog, DialogChoice } from './dialogs';
import type { ViecPhu } from './nhiemVu/kieu';
import type { VatKind } from './tuVat';

export const LANG = 'lang-que';
export const TEN_LANG = 'Thôn Hạnh Hoa';

const BYE: DialogChoice = { text: 'Tạm biệt', next: null };
const KHAC: DialogChoice = { text: 'Hỏi chuyện khác', next: 'chao' };
/** Lựa chọn mở bảng Chợ quê ở tab sạp đó (ghép ở `main.ts` → `homeGarden.openCho` — thiết kế 2026-12-12.6). */
const choChoice = (s: SapCho): DialogChoice => ({ text: s.nut, next: null, action: 'cho-que', sap: s.id });

/**
 * Lời mở đầu (R-LANG-3): Trưởng làng đón người chơi mới vừa tỉnh dậy, ≤ 3 trang; đóng trang cuối → ghi **đã mở đầu** (`setIntro`) và
 * hiện nhiệm vụ "Lên Học Viện Vũ Môn".
 */
export const LOI_MO_DAU: readonly string[] = [
  'Cháu đấy à? Con trâu nhà cháu vừa chén sạch nửa sào lúa của lão — chén xong còn nhìn lão như thể lão mới là kẻ có lỗi.',
  'Thôi, lão không bắt đền. Cháu ra ruộng vỗ đầu con trâu một cái cho nó chừa, rồi ra chợ mua một bó rơm cho lão. Chợ hôm nay có người buôn phương xa — nói thứ tiếng nghe như hát.',
];

/** Lời Mẹ lúc vừa mở mắt (R-LANG-3, V-363 — kịch bản §9 cảnh 1): một trang, gọi "con". */
export const LOI_ME: readonly string[] = [
  '(Tiếng mẹ vọng từ bếp) Dậy chưa con? Con trâu nhà mình lại sang ăn lúa nhà ông Trưởng làng rồi kia! Ra mà xin lỗi người ta đi.',
];

/** Thoại 5 NPC làng (R-LANG-9). Mã NPC trùng `npcs[].id` trong đặc tả làng (khi dựng). */
export const LANG_DIALOGS: Dialog[] = [
  {
    npc: 'truong-lang',
    name: 'Trưởng làng',
    start: 'chao',
    lines: [
      {
        id: 'chao',
        text: 'Cháu về thăm làng đấy à? Thôn Hạnh Hoa nhỏ thôi mà đủ cả: ruộng lúa, bãi chăn, chợ quê. Có việc gì cứ hỏi lão.',
        choices: [{ text: 'Đường lên học viện ở đâu ạ?', next: 'duong' }, { text: 'Làng mình có gì ạ?', next: 'lang' }, BYE],
      },
      { id: 'duong', text: 'Cứ theo đường đất qua cổng làng phía bắc, đi một đoạn là tới Học Viện Vũ Môn. Mặc Ông ở Học Đường trên núi.', choices: [KHAC, BYE] },
      { id: 'lang', text: 'Chợ ở giữa làng, dưới gốc đa này — bán lúa, trứng, cá lấy Văn tiền, mua hạt giống, con giống. Ruộng nhà cháu cạnh cổng ngõ cuối làng; ao cá lớn phía tây, qua cầu tre là bãi chăn.', choices: [KHAC, BYE] },
    ],
  },
  {
    npc: 'ba-ban-hang',
    name: 'Bà bán hàng',
    start: 'chao',
    lines: [
      {
        id: 'chao',
        text: 'Cháu ơi, hạt giống mới về đây! Cải ngọt mau ăn, lúa thì cấy ở ruộng, có cả phân bón cho cây chóng lớn.',
        choices: [choChoice(SAP_CHO[0]), BYE],
      },
    ],
  },
  {
    npc: 'bac-nong-dan',
    name: 'Bác nông dân',
    start: 'chao',
    lines: [
      {
        id: 'chao',
        text: 'Gà, vịt, ngỗng, thỏ, bò con, cá giống — con nào cũng khoẻ. Mua về thả ở chuồng nhà cháu, nhớ đổ thóc vào thùng cho chúng ăn.',
        choices: [choChoice(SAP_CHO[1]), BYE],
      },
    ],
  },
  {
    npc: 'nguoi-thu-mua',
    name: 'Người thu mua',
    start: 'chao',
    lines: [
      {
        id: 'chao',
        text: 'Lúa, rau, trứng, sữa, cá — ta cân đủ, trả sòng phẳng. Cháu mang gì ra bán nào?',
        choices: [choChoice(SAP_CHO[2]), BYE],
      },
    ],
  },
  {
    npc: 'muc-dong',
    name: 'Mục đồng',
    start: 'chao',
    lines: [
      {
        id: 'chao',
        text: '{Goi} ơi! Em đang chăn trâu đây. Trâu nhà em hiền lắm, {goi} lại gần vuốt cũng được — nó còn biết cả chữ của nó đấy!',
        choices: [{ text: 'Chữ của trâu là gì?', next: 'chu' }, BYE],
      },
      { id: 'chu', text: '{Goi} chạm vào con trâu là thấy chữ hiện lên liền! Em học được từ đó rồi, {goi} thử đi!', choices: [BYE] },
    ],
  },
];

/** Việc phụ HSK 1 ở làng (R-NHIEM-6, R-LANG-9) — ghép vào `VIEC_PHU` (làng đã có cảnh, V-335 đợt 1). */
export const LANG_VIEC_PHU: readonly ViecPhu[] = [
  {
    id: 'truong-lang-quanh-lang',
    npc: 'truong-lang',
    canh: LANG,
    cap: 1,
    ten: 'Đi một vòng quanh làng',
    loiNho: 'Trước khi lên học viện, cháu đi một vòng làng cho nhớ nhà: chạm cổng làng, ao cá và nhà hàng xóm — nghe chữ của từng thứ.',
    loiTra: 'Nhớ cả rồi chứ? 门, 水, 家 — đi xa đến đâu cũng nhớ đường về nhà nhé cháu.',
    buoc: [{ loai: 'nhat', tu: ['门', '水', '家'], ten: 'Chạm cổng làng, ao cá, nhà: 门 · 水 · 家' }],
  },
  {
    id: 'ba-ban-hang-cho',
    npc: 'ba-ban-hang',
    canh: LANG,
    cap: 1,
    ten: 'Đi chợ',
    loiNho: 'Đi chợ phải biết chữ chứ cháu! Chạm sạp rau, rổ trứng, bình sữa của bà — nhớ từng chữ, mai đi chợ đâu cũng không bị lừa.',
    loiTra: 'Giỏi! 菜, 鸡蛋, 牛奶 — có ba chữ này là đủ đi chợ sáng rồi.',
    buoc: [{ loai: 'nhat', tu: ['菜', '鸡蛋', '牛奶'], ten: 'Chạm rau, trứng, sữa ở chợ: 菜 · 鸡蛋 · 牛奶' }],
  },
];

/** Vật làng → loại vật có sẵn (R-VAT-1, R-LANG-6) — đặt khi dựng đặc tả; không thêm loại / từ mới ở đợt này. */
export const VAT_LANG: Readonly<Record<string, VatKind>> = {
  'cong-lang': 'cua',
  gieng: 'nuoc',
  'nha-dan': 'nha',
  'cay-da': 'cay',
  'cau-tre': 'cau',
  'duong-dat': 'duong',
  'sap-rau': 'rau',
  'ro-trung': 'trung',
  'binh-sua': 'sua',
  'quay-thu-mua': 'cua-hang',
  ruong: 'lua',
  trau: 'bo',
  vit: 'vit',
  ga: 'ga',
};
