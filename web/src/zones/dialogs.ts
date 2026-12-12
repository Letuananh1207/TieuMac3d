/**
 * Hội thoại với NPC (R-NPC-2): dữ liệu lời thoại + bộ chạy hội thoại. Không three, không DOM — khung thoại (giao diện)
 * chờ thiết kế (phiếu `docs/phieu_thiet_ke/2026-11-13-hoi-thoai-npc.md`), nối ở `main.ts`.
 */
import { placeName } from './journeyMap';
import { LONG_CUNG_DIALOGS } from './longCungThoai';
import { CHU_TRO_DIALOGS, doiQuaChoice } from './chuTroThoai';
import { LANG_DIALOGS } from './langThoai';
import { TRUYEN_DIALOGS } from './truyen/thoaiNen';
import { thayThungTrucDialog } from './vongHocThoai';

/** vùng học bài từ: tên lấy từ bản đồ (R-HANH-1), không viết cứng */
const VILLAGE = placeName('lang-que');
const SEA = placeName('bong-lai');

/** Một lựa chọn của người chơi. `next` = mã câu tiếp theo; `null` = đóng khung thoại (Tạm biệt). */
export interface DialogChoice {
  text: string;
  next: string | null;
  /** đóng khung thoại rồi làm việc này: `journey` = La đại thúc (trận sư) đọc tiến độ hành trình (R-NPC-5); `sach-mau` = Tô đại nương mở Sách mẫu trang phục (R-TP-7 — `sachMauGhep.ts`); `alms` = cho
   *  Tiểu Líu Lo 5 văn rồi nghe tin đồn (R-NPC-6, R-TIEN-8); `gio` = Lão Canh đọc giờ hiện tại (R-NPC-7); `lop` = việc của lớp
   *  học với Mặc Ông (R-LOP-2 — `zones/lopHocThoai.ts`) */
  action?: 'journey' | 'alms' | 'gio' | 'mini' | 'lop' | 'sach-mau' | 'tap-hoa' | 'tro' | 'doi-qua' | 'nhiem-vu' | 'cho-que' | 'ban-mang' | 'truyen';
  /** sạp chợ quê cho `action: 'cho-que'` (R-LANG-5 — `zones/choQue.ts` `SAP_CHO`): mở bảng Chợ quê ở tab sạp đó (`homeGarden.openCho`) */
  sap?: string;
  /** việc nhiệm vụ cho `action: 'nhiem-vu'` (R-NHIEM-1…7 — `zones/nhiemVu/thoai.ts`, ghép `web/src/nhiemVu.ts`): chọn mục tiêu ·
   *  trả chương · nhận / trả việc phụ · bắt đầu câu đố · trả lời câu đố (`i` = lựa chọn) · câu đố tiếp */
  nv?: { loai: 'muc-tieu' | 'tra-chuong' | 'nhan' | 'tra' | 'do' | 'dap' | 'cau-tiep'; cap?: number; viec?: string; buoc?: number; i?: number };
  /** việc lớp học cho `action: 'lop'`: đăng ký khoá · học buổi kế · làm bài kiểm tra khoá đang học · "Thi ngay" (R-LOP-2) */
  lop?: 'dang-ky' | 'hoc-buoi' | 'thi' | 'thi-ngay' | 'vung';
  /** việc của trò nhỏ Trúc Lâm cho `action: 'mini'` (V-66 B4 — `zones/trucLamThoai.ts`): `mang-ban` bán hết măng,
   *  `mang-cach` cách chơi hái măng */
  mini?: 'mang-ban' | 'mang-cach';
  /** trò từ vựng cho `action: 'tro'` (chủ trò Long Cung — V-264, R-TRO-1): mở màn chọn màn của trò này (mã `TRO_MA`);
   *  `troCach` = mở bảng "Cách chơi" của trò thay vì vào chơi */
  tro?: string;
  troCach?: boolean;
  /** "Đổi quà" của chủ trò cho `action: 'doi-qua'` (R-DIEM-5 — `doiQua.ts`): mã trò có quỹ điểm (`DIEM_TRO`) */
  qua?: string;
  /** cảnh truyện Hồi 1 cho `action: 'truyen'` (R-TRUYEN-2/5, R-VIEN-2 — `zones/truyen/canh.ts`, ghép `truyen.ts`): `q` mã câu hỏi + `dung`
   *  (chấm lần trả lời đầu), `tag` chuông của Lễ Bốn Chuông, `het` = hết phần (đóng khung → phần sau), `vien` = viện chọn, `hoi` / `chao` =
   *  hỏi "请问" / chào "你好" một NPC (việc truyện — R-TRUYEN-7) */
  tr?: { q?: string; dung?: boolean; tag?: string; het?: true; vien?: string; hoi?: true; chao?: true };
  /** nút nhiệm vụ nổi bật ở thoại gọn (V-315 — `thoaiGon.ts`) */
  noiBat?: boolean;
}

/** Một câu NPC nói, kèm các lựa chọn (1–3; câu nào cũng có "Tạm biệt"). */
export interface DialogLine {
  id: string;
  text: string;
  choices: DialogChoice[];
  /** thoại gọn giữ nguyên lời này làm câu mở đầu (không thay bằng câu chào xoay vòng — vd câu chuyển lời của Mặc Ông, R-LOP-10) */
  giu?: boolean;
}

/** Hội thoại của một NPC (`npc` = mã NPC trong đặc tả cảnh `npcs[].id`). */
export interface Dialog {
  npc: string;
  /** tên hiện trên khung thoại */
  name: string;
  han?: string;
  start: string;
  lines: DialogLine[];
}

const BYE: DialogChoice = { text: 'Tạm biệt', next: null };
const OTHER: DialogChoice = { text: 'Hỏi chuyện khác', next: 'chao' };

/**
 * Lời thoại các NPC — xưng hô theo tuổi NPC (R-NPC-11): bé xưng tên / đệ / muội, gọi người chơi theo giới (`{goi}` — `zones/xungHo.ts`); già / trung niên xưng
 * lão / bà / ta, gọi "cháu"; thanh niên xưng huynh / tỷ, gọi "em". Tiểu Mặc: vui vẻ, hiếu động, tự xưng bằng tên.
 */
export const DIALOGS: Dialog[] = [
  {
    npc: 'tieu-mac',
    name: 'Tiểu Mặc',
    start: 'chao',
    lines: [
      {
        id: 'chao',
        text: '{Goi} mới đến Học Viện Vũ Môn à? Ai cũng bắt đầu từ đây đó! Hôm nay Tiểu Mặc được giao đón khách ở cổng học viện.',
        choices: [{ text: 'Tiểu Mặc đứng đây làm gì?', next: 'don-khach' }, BYE],
      },
      {
        id: 'don-khach',
        text: 'Đón người mới chứ sao! Ai bước qua cổng học viện kia là bắt đầu đường tu chữ — học thêm một chữ, thêm một phần tu vi. Đồ vật quanh học viện cũng có chữ đấy, {goi} để ý nha.',
        choices: [{ text: 'Tu chữ ở đâu?', next: 'tu-chu' }, OTHER, BYE],
      },
      {
        id: 'tu-chu',
        text: 'Sư phụ Mặc Ông dạy ở Học Đường trên núi, sau Truyền Tống Đài đó! Từ đài theo bậc đá phía đông mà lên, thầy chỉ cho cách tu chữ.',
        choices: [{ text: 'Hôm nay Tiểu Mặc thế nào?', next: 'hom-nay' }, OTHER, BYE],
      },
      {
        id: 'hom-nay',
        text: 'Vui lắm! Sáng nay Tiểu Mặc luyện kiếm xong còn thuộc thêm ba chữ mới. {Goi} cũng cố lên nha!',
        choices: [{ text: 'Tiểu Mặc giỏi quá!', next: 'khen' }, OTHER, BYE],
      },
      {
        id: 'khen',
        text: 'Hì hì, {goi} khen làm Tiểu Mặc đỏ mặt mất. Mau đi tu kẻo Tiểu Mặc bỏ xa đấy!',
        choices: [OTHER, BYE],
      },
    ],
  },
  // Sư phụ Mặc Ông: hiền, thanh nhã, xưng "lão", gọi người chơi là "cháu" (R-NPC-11).
  {
    npc: 'su-phu',
    name: 'Mặc Ông',
    start: 'chao',
    lines: [
      {
        id: 'chao',
        text: 'Cháu lên tới Học Đường rồi đấy à. Lão là Mặc Ông, dạy chữ ở lớp này. Học Viện Vũ Môn là nơi mọi người bắt đầu — cá chép vượt Vũ Môn thì hoá rồng, học trò qua cửa này thì thành tài. Muốn đi các vùng, cháu xuống Truyền Tống Đài dưới kia.',
        choices: [
          { text: 'Thưa thầy, đi thế nào ạ?', next: 'di' },
          { text: 'Thưa thầy, học thế nào ạ?', next: 'hoc' },
          BYE,
        ],
      },
      {
        id: 'di',
        text: 'Bước vào vòng trận giữa đài, đứng yên một lát cho trận sáng lên, bản đồ truyền tống sẽ hiện. Chạm nơi đã mở là đi. Các vùng không có vòng trận — lúc muốn về, cứ mở Bản đồ hay bấm Về nhà.',
        choices: [{ text: 'Cháu đi được những đâu ạ?', next: 'vung' }, OTHER, BYE],
      },
      {
        id: 'vung',
        text: `Vùng nào đã dựng xong đều đi được ngay, không cần học đủ mới mở — ${VILLAGE}, ${SEA} cứ đi mà ngắm.`,
        choices: [{ text: 'Sang đó học thế nào ạ?', next: 'hoc' }, OTHER, BYE],
      },
      {
        id: 'hoc',
        text: 'Học ở lớp này với lão — đăng ký khoá HSK rồi học từng buổi. Ngoài lớp, cứ nhìn đồ vật quanh mình: vật nào có chữ thì chạm vào mà nghe, mà nhớ.',
        choices: [{ text: 'Cháu nhớ rồi ạ', next: 'nho' }, OTHER, BYE],
      },
      {
        id: 'nho',
        text: 'Tốt. Nhớ một chữ hôm nay, mai gặp lại vẫn nhận ra — chữ ấy là của cháu.',
        choices: [{ text: 'Thầy ở tông lâu chưa ạ?', next: 'lau' }, OTHER, BYE],
      },
      {
        id: 'lau',
        text: 'Lâu lắm rồi, tóc lão bạc cùng mấy chồng sách trong Tàng Thư Các. Tiểu Mặc ngoài sân kia cũng là học trò của lão đấy.',
        choices: [OTHER, BYE],
      },
    ],
  },
  // Tiểu nhị trà lâu (R-NPC-3): lanh lợi, xưng "đệ", gọi người chơi theo giới (`{goi}` — `zones/xungHo.ts`) (R-NPC-11).
  {
    npc: 'tieu-nhi',
    name: 'Tiểu nhị',
    start: 'chao',
    lines: [
      {
        id: 'chao',
        text: '{Goi} mời vào! Phẩm Minh Các có trà ngon, có đàn hay — {goi} muốn ngồi dưới này hay lên lầu ạ?',
        choices: [
          { text: 'Quán có trà gì?', next: 'tra' },
          { text: 'Lên lầu ngồi thế nào?', next: 'lau' },
          BYE,
        ],
      },
      {
        id: 'tra',
        text: 'Long Tỉnh Tây Hồ thơm cốm non, Bích La Xuân xoăn như ốc, Thiết Quan Âm đậm vị, còn Phổ Nhĩ để lâu năm thì càng uống càng êm. {Goi} cứ chọn chỗ ngồi, đệ mang trà tới tận nơi!',
        choices: [{ text: 'Tiếng nhạc ở đâu ra vậy?', next: 'nhac' }, { text: 'Hỏi chuyện khác', next: 'chao' }, BYE],
      },
      {
        id: 'nhac',
        text: 'Đàn cổ cầm của quán phát suốt ngày đó ạ! Vào quán là nghe, ra xa thì nhỏ dần. Ai đến lúc nào cũng nghe cùng một khúc — như cả tông đang ngồi chung một bàn.',
        choices: [{ text: 'Lên lầu ngồi thế nào?', next: 'lau' }, { text: 'Hỏi chuyện khác', next: 'chao' }, BYE],
      },
      {
        id: 'lau',
        text: 'Thang ở ngoài hồi bên phải, {goi} đi thẳng lên là tới. Trên lầu có sập trà ngồi đôi, ghế sát lan can ngắm núi, bàn dài cho cả hội. Dưới này thì ngồi đôn quanh bàn trà — đến gần chỗ nào ưng thì bấm Ngồi.',
        choices: [{ text: 'Quán có trà gì?', next: 'tra' }, { text: 'Hỏi chuyện khác', next: 'chao' }, BYE],
      },
    ],
  },
  // Kỳ Muội — thiếu nữ chủ trò Kỳ Văn Uyển (R-NPC-4): giọng nhẹ nhàng, xưng "tỷ", gọi "em" (R-NPC-11).
  {
    npc: 'quan-su',
    name: 'Kỳ Muội',
    start: 'chao',
    lines: [
      {
        id: 'chao',
        text: 'Em đến chơi à? Tỷ trông sân Kỳ Văn Uyển đó. Trong sân có bàn đá dài Ngũ Tử Kỳ — ba chỗ, ai đến trước ngồi trước nha.',
        choices: [{ text: 'Ngũ Tử Kỳ chơi thế nào?', next: 'co' }, doiQuaChoice('co'), BYE], // Kỳ Muội — chủ trò Cờ caro: Đổi quà (R-DIEM-5, R-NPC-13)
      },
      {
        id: 'co',
        text: 'Em cầm quân đen, đi trước; tỷ cầm quân trắng — ngồi bàn nào cũng gặp tỷ. Mỗi lượt đặt một quân vào giao điểm trống. Bên nào có 5 quân liền nhau theo hàng ngang, dọc hay chéo trước thì thắng — dễ lắm, em thử một ván nhé.',
        choices: [{ text: 'Vào bàn thế nào?', next: 'vao' }, { text: 'Hỏi chuyện khác', next: 'chao' }, BYE],
      },
      {
        id: 'vao',
        text: 'Em đến gần một ghế bên bàn, nút "Vào bàn" hiện lên thì bấm là ngồi được. Muốn xem kỹ luật, cứ đọc biển "Cách chơi" ở đầu bàn nhé.',
        choices: [{ text: 'Hỏi chuyện khác', next: 'chao' }, BYE],
      },
    ],
  },
  // La đại thúc — trận sư Truyền Tống Đài (R-NPC-5): trầm tĩnh, xưng "ta", gọi "cháu" (R-NPC-11); đọc tiến độ + vùng đi được (`tranSu.ts`).
  {
    npc: 'tran-su',
    name: 'La đại thúc',
    start: 'chao',
    lines: [
      {
        id: 'chao',
        text: 'Ta giữ trận đồ của Truyền Tống Đài. Mỗi vùng là một nút trên trận đồ — vùng nào dựng xong thì nút ấy sáng, ai cũng đi được.',
        choices: [
          { text: 'Cháu đi được những đâu?', next: null, action: 'journey' },
          { text: 'Trận đồ là gì?', next: 'tran' },
          BYE,
        ],
      },
      {
        id: 'tran',
        text: 'Bước vào vòng trận giữa đài, đứng yên chốc lát cho trận sáng lên, bản đồ truyền tống sẽ mở. Vùng nào đã sáng thì chạm là đi; vùng còn mờ là sắp mở, cháu chờ thêm ít lâu nhé.',
        choices: [{ text: 'Cháu đi được những đâu?', next: null, action: 'journey' }, { text: 'Hỏi chuyện khác', next: 'chao' }, BYE],
      },
    ],
  },
  // Thư cô nương — thủ thư Tàng Thư Các: thanh niên, xưng "tỷ", gọi "em" (R-NPC-11). Mượn / đọc sách đã bỏ (V-206) — chỉ chào.
  {
    npc: 'thu-thu',
    name: 'Thư cô nương',
    start: 'chao',
    lines: [
      {
        id: 'chao',
        text: 'Em ghé Tàng Thư Các chơi à? Sách ở đây tỷ trông, cứ đi xem cho biết — trên lầu có bồ đoàn, ngồi tĩnh toạ cho yên.',
        choices: [{ text: 'Tàng Thư Các có gì?', next: 'sach' }, BYE],
      },
      {
        id: 'sach',
        text: 'Kinh sử, thơ phú, sổ chữ của bao đời đệ tử. Muốn học chữ thì lên lớp của Mặc Ông trên núi — Học Đường sau Truyền Tống Đài ấy.',
        choices: [OTHER, BYE],
      },
    ],
  },
  // Lão Canh (R-NPC-7, R-NPC-8): người gõ mõ báo giờ, già, chậm rãi, xưng "lão", gọi "cháu" (R-NPC-11). Hỏi giờ → đọc giờ thật.
  {
    npc: 'go-mo',
    name: 'Lão Canh',
    start: 'chao',
    lines: [
      {
        id: 'chao',
        text: 'Ồ, cháu đấy à. Lão đi một vòng học viện từ sáng tới đêm, đầu mỗi giờ lại gõ mõ báo cho cả học viện biết.',
        choices: [{ text: 'Bây giờ là giờ gì?', next: null, action: 'gio' }, { text: 'Lão gõ mõ thế nào?', next: 'go-mo' }, BYE],
      },
      {
        id: 'go-mo',
        text: 'Ban ngày lão gõ ba tiếng. Đêm xuống thì canh mấy gõ bấy nhiêu tiếng — canh một một tiếng, tới canh năm là năm tiếng. Giờ lẻ là đầu giờ, giờ chẵn là chính giờ.',
        choices: [{ text: 'Mười hai canh giờ là gì?', next: 'canh-gio' }, OTHER, BYE],
      },
      {
        id: 'canh-gio',
        text: 'Một ngày chia mười hai giờ, mỗi giờ dài hai tiếng bây giờ: Tý, Sửu, Dần, Mão, Thìn, Tỵ, Ngọ, Mùi, Thân, Dậu, Tuất, Hợi. Giờ Tý bắt đầu lúc 11 giờ đêm.',
        choices: [{ text: 'Bây giờ là giờ gì?', next: null, action: 'gio' }, OTHER, BYE],
      },
    ],
  },
  // Tô đại nương — bà thợ may Tiệm may Phố Cổng Trấn (V-240): trung niên, xưng "bà", gọi "cháu" (R-NPC-11). "Cho cháu xem sách mẫu"
  // → đóng thoại, mở Sách mẫu trang phục (R-TP-1, R-TP-7 — thiết kế 2026-11-22.28).
  {
    npc: 'tho-may',
    name: 'Tô đại nương',
    start: 'chao',
    lines: [
      {
        id: 'chao',
        text: 'Cháu vào xem áo đấy à? Bà may đồ cho cả học viện — áo thư sinh, áo nông gia, khăn quạt du xuân, đủ cả.',
        choices: [{ text: 'Cho cháu xem sách mẫu', next: null, action: 'sach-mau' }, { text: 'Tiệm có những gì ạ?', next: 'tiem' }, BYE],
      },
      {
        id: 'tiem',
        text: 'Gương lớn bên kia để soi, rèm đỏ trong góc là chỗ thay đồ, kệ kia toàn vải nhuộm. Áo may xong bà treo ngoài hiên cho người qua phố ngắm.',
        choices: [OTHER, BYE],
      },
    ],
  },
  // Phúc đại thúc — chưởng quỹ Tạp hoá Phố Cổng Trấn (V-253): trung niên, xưng "ta", chủ tiệm gọi khách theo giới `{Goi}`
  // (ngoại lệ R-NPC-11). "Cho xem hàng" → đóng thoại, mở Tạp hoá (R-TIEN-6 — walletRoom.ts).
  {
    npc: 'chuong-quy',
    name: 'Phúc đại thúc',
    start: 'chao',
    lines: [
      {
        id: 'chao',
        text: '{Goi} vào xem hàng à? Tiệm ta có đủ đồ bày nhà: cây cảnh, đèn lồng, tranh chữ, bàn trà…',
        choices: [{ text: 'Cho xem hàng', next: null, action: 'tap-hoa' }, { text: 'Bán măng', next: null, action: 'ban-mang' }, { text: 'Tiệm bán những gì?', next: 'tiem' }, BYE], // 'Bán măng' R-TIEN-9 (V-362)
      },
      {
        id: 'tiem',
        text: 'Ở đây ta bán đồ trang trí, mua xong {goi} về Nhà của ta mà đặt. Còn hạt giống, phân bón thì ghé cửa hàng gia viên nhé.',
        choices: [OTHER, BYE],
      },
    ],
  },
  ...LONG_CUNG_DIALOGS, // chủ trò Long Cung (V-264)
  ...CHU_TRO_DIALOGS, // Cầm Nương (đàn) — chủ trò đổi quà (V-265); Kỳ Muội (cờ) ở trên
  ...LANG_DIALOGS, // Thôn Hạnh Hoa (V-335 đợt 1, R-LANG-9)
  ...TRUYEN_DIALOGS, // 10 NPC Hồi 1 — thoại nền (R-NPC-16, V-363)
  thayThungTrucDialog(), // Lão Trúc ở Học Đường — Sổ tiến độ thay lúc mở (`web/src/vongHoc.ts`, R-VONG-5)
];

/** Lỗi dữ liệu hội thoại: câu bắt đầu / câu tiếp không tồn tại, câu thiếu "Tạm biệt", quá 3 lựa chọn, mã trùng. */
export function checkDialog(d: Dialog): string[] {
  const out: string[] = [];
  const ids = new Set<string>();
  for (const l of d.lines) {
    if (ids.has(l.id)) out.push(`${d.npc}: câu "${l.id}" trùng mã`);
    ids.add(l.id);
  }
  if (!ids.has(d.start)) out.push(`${d.npc}: câu bắt đầu "${d.start}" không có`);
  for (const l of d.lines) {
    // 1–3 lựa chọn; chủ trò có "Đổi quà" được 4 (Chơi · Cách chơi · Đổi quà · Tạm biệt — R-DIEM-5)
    const max = l.choices.some((c) => c.action === 'doi-qua' || c.action === 'ban-mang') ? 4 : 3;
    if (l.choices.length < 1 || l.choices.length > max) out.push(`${d.npc}/${l.id}: cần 1–${max} lựa chọn`);
    if (!l.choices.some((c) => c.next === null)) out.push(`${d.npc}/${l.id}: thiếu lựa chọn đóng (Tạm biệt)`);
    for (const c of l.choices) if (c.next !== null && !ids.has(c.next)) out.push(`${d.npc}/${l.id}: "${c.text}" trỏ tới câu không có "${c.next}"`);
  }
  return out;
}

/** Chạy một hội thoại: mở ở câu bắt đầu, chọn lựa chọn thứ i → câu tiếp, hoặc đóng. */
export class DialogRunner {
  private line: DialogLine | null = null;

  constructor(readonly dialog: Dialog) {}

  /** Câu đang hiện; `null` = khung thoại đóng. */
  get current(): DialogLine | null {
    return this.line;
  }

  get open(): boolean {
    return this.line !== null;
  }

  start(): DialogLine {
    this.line = this.byId(this.dialog.start);
    return this.line;
  }

  /** Chọn lựa chọn thứ `i` của câu đang hiện. Trả về câu tiếp, hoặc `null` nếu đóng. Đang đóng / sai chỉ số → không đổi. */
  choose(i: number): DialogLine | null {
    const c = this.line?.choices[i];
    if (!c) return this.line;
    this.line = c.next === null ? null : this.byId(c.next);
    return this.line;
  }

  close(): void {
    this.line = null;
  }

  private byId(id: string): DialogLine {
    const l = this.dialog.lines.find((x) => x.id === id);
    if (!l) throw new Error(`Hội thoại ${this.dialog.npc}: không có câu "${id}"`);
    return l;
  }
}
