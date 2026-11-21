/**
 * Hội thoại với NPC (R-NPC-2): dữ liệu lời thoại + bộ chạy hội thoại. Không three, không DOM — khung thoại (giao diện)
 * chờ thiết kế (phiếu `docs/phieu_thiet_ke/2026-11-13-hoi-thoai-npc.md`), nối ở `main.ts`.
 */
import { placeName } from './journeyMap';

/** vùng học bài từ: tên lấy từ bản đồ (R-HANH-1), không viết cứng */
const FOREST = placeName('rung-truc');
const SECOND = placeName('giang-nam');

/** Một lựa chọn của người chơi. `next` = mã câu tiếp theo; `null` = đóng khung thoại (Tạm biệt). */
export interface DialogChoice {
  text: string;
  next: string | null;
  /** đóng khung thoại rồi làm việc này: `daily` = mở bảng nhiệm vụ hằng ngày (R-NV-3); `borrow` = mượn cuốn `book`, hoặc
   *  mở danh mục khi không có `book` (R-SACH-1); `return` = trả sách đang mượn (R-SACH-4); `journey` = La đại thúc (trận sư) đọc tiến
   *  độ hành trình (R-NPC-5); `alms` = cho Tiểu Líu Lo 5 văn rồi nghe tin đồn (R-NPC-6, R-TIEN-8); `gio` = Lão Canh đọc giờ
   *  hiện tại (R-NPC-7); `truc` = việc với thầy Trúc Lão (R-HANH-8 — `zones/trucLao.ts`); `vat` = "nghe rồi tìm" với Mặc Ông
   *  (R-VAT-5 — `web/src/tuVat.ts`) */
  action?: 'daily' | 'borrow' | 'return' | 'journey' | 'alms' | 'gio' | 'mini' | 'truc' | 'vat';
  /** mã sách cho `action: 'borrow'` */
  book?: string;
  /** việc của trò nhỏ Trúc Lâm cho `action: 'mini'` (V-66 B4 — `zones/trucLamThoai.ts`): `luu-du` dự tiệc, `luu-cach` cách
   *  chơi, `mang-ban` bán hết măng, `mang-cach` cách chơi hái măng */
  mini?: 'luu-du' | 'luu-cach' | 'mang-ban' | 'mang-cach';
  /** việc với Trúc Lão cho `action: 'truc'`: `hoc` học bài chưa học đầu tiên (R-HANH-3), `on` ôn các từ đến hạn (R-ON-5) */
  truc?: 'hoc' | 'on';
}

/** Một câu NPC nói, kèm các lựa chọn (1–3; câu nào cũng có "Tạm biệt"). */
export interface DialogLine {
  id: string;
  text: string;
  choices: DialogChoice[];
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
 * Lời thoại các NPC — xưng hô theo tuổi NPC (R-NPC-11): bé xưng tên / đệ / muội, gọi "thiếu hiệp"; già / trung niên xưng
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
        text: 'Thiếu hiệp mới đến Khởi Nguyên Trấn à? Ai cũng bắt đầu từ đây đó! Hôm nay Tiểu Mặc được giao trông bảng nhiệm vụ hằng ngày của trấn.',
        choices: [
          { text: 'Tiểu Mặc đứng đây làm gì?', next: 'don-khach' },
          { text: 'Hôm nay có việc gì?', next: null, action: 'daily' },
          BYE,
        ],
      },
      {
        id: 'don-khach',
        text: 'Trông bảng nhiệm vụ, đón người mới chứ sao! Việc trấn giao mỗi ngày đều dán ở cái bảng ngay bên cạnh Tiểu Mặc đây — thiếu hiệp nhớ ghé xem nha. Ai bước qua cổng trấn kia là bắt đầu đường tu chữ — học thêm một chữ, thêm một phần tu vi.',
        choices: [{ text: 'Tu chữ ở đâu?', next: 'tu-chu' }, OTHER, BYE],
      },
      {
        id: 'tu-chu',
        text: `Sư phụ Mặc Ông đứng ở Truyền Tống Đài trên đỉnh Thiên Bậc đó! Thiếu hiệp tới hỏi thầy, thầy chỉ cho cách sang ${FOREST} tu chữ.`,
        choices: [{ text: 'Hôm nay Tiểu Mặc thế nào?', next: 'hom-nay' }, OTHER, BYE],
      },
      {
        id: 'hom-nay',
        text: 'Vui lắm! Sáng nay Tiểu Mặc luyện kiếm xong còn thuộc thêm ba chữ mới. Thiếu hiệp cũng cố lên nha!',
        choices: [{ text: 'Tiểu Mặc giỏi quá!', next: 'khen' }, OTHER, BYE],
      },
      {
        id: 'khen',
        text: 'Hì hì, thiếu hiệp khen làm Tiểu Mặc đỏ mặt mất. Mau đi tu kẻo Tiểu Mặc bỏ xa đấy!',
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
        text: 'Cháu đến rồi đấy à. Lão là Mặc Ông, giữ Truyền Tống Đài này. Khởi Nguyên Trấn là nơi mọi người bắt đầu, đường nào cũng qua đây — muốn học, cháu phải đi qua đài sang các vùng.',
        choices: [
          { text: 'Thưa thầy, đi thế nào ạ?', next: 'di' },
          { text: 'Thưa thầy, học thế nào ạ?', next: 'hoc' },
          BYE,
        ],
      },
      {
        id: 'di',
        text: 'Bước vào vòng trận giữa đài, đứng yên một lát cho trận sáng lên, bản đồ truyền tống sẽ hiện. Chạm nơi đã mở là đi. Các vùng không có vòng trận — lúc muốn về, cứ theo vòng sáng ở mép vùng mà đi bộ, vùng nối vùng, về tới trấn.',
        choices: [{ text: 'Cháu đi được những đâu ạ?', next: 'vung' }, OTHER, BYE],
      },
      {
        id: 'vung',
        text: `Vùng nào đã dựng xong đều đi được ngay, không cần học đủ mới mở — ${FOREST} có thầy dạy từ, ${SECOND} và các vùng khác cứ đi mà ngắm.`,
        choices: [{ text: 'Sang đó học thế nào ạ?', next: 'hoc' }, OTHER, BYE],
      },
      {
        id: 'hoc',
        text: `Sang ${FOREST}, tìm thầy Trúc Lão ở bãi hạc đáp. Thầy dạy từng bài từ: nghe âm, nói theo, nhớ nghĩa, nhận mặt chữ. Mỗi ngày lĩnh hội một bài — chậm mà chắc, chớ vội.`,
        choices: [{ text: 'Cháu nhớ rồi ạ', next: 'nho' }, OTHER, BYE],
      },
      {
        id: 'nho',
        text: 'Tốt. Nhớ một chữ hôm nay, mai ôn lại một lần — chữ ấy là của cháu.',
        choices: [{ text: 'Thầy ở tông lâu chưa ạ?', next: 'lau' }, OTHER, BYE],
      },
      {
        id: 'lau',
        text: 'Lâu lắm rồi, tóc lão bạc cùng mấy chồng sách trong Tàng Thư Các. Tiểu Mặc ngoài sân kia cũng là học trò của lão đấy.',
        choices: [OTHER, BYE],
      },
    ],
  },
  // Tiểu nhị trà lâu (R-NPC-3): lanh lợi, xưng "đệ", gọi "thiếu hiệp" (R-NPC-11).
  {
    npc: 'tieu-nhi',
    name: 'Tiểu nhị',
    start: 'chao',
    lines: [
      {
        id: 'chao',
        text: 'Thiếu hiệp mời vào! Phẩm Minh Các có trà ngon, có đàn hay — thiếu hiệp muốn ngồi dưới này hay lên lầu ạ?',
        choices: [
          { text: 'Quán có trà gì?', next: 'tra' },
          { text: 'Lên lầu ngồi thế nào?', next: 'lau' },
          BYE,
        ],
      },
      {
        id: 'tra',
        text: 'Long Tỉnh Tây Hồ thơm cốm non, Bích La Xuân xoăn như ốc, Thiết Quan Âm đậm vị, còn Phổ Nhĩ để lâu năm thì càng uống càng êm. Thiếu hiệp cứ chọn chỗ ngồi, đệ mang trà tới tận nơi!',
        choices: [{ text: 'Tiếng nhạc ở đâu ra vậy?', next: 'nhac' }, { text: 'Hỏi chuyện khác', next: 'chao' }, BYE],
      },
      {
        id: 'nhac',
        text: 'Đàn cổ cầm của quán phát suốt ngày đó ạ! Vào quán là nghe, ra xa thì nhỏ dần. Ai đến lúc nào cũng nghe cùng một khúc — như cả tông đang ngồi chung một bàn.',
        choices: [{ text: 'Lên lầu ngồi thế nào?', next: 'lau' }, { text: 'Hỏi chuyện khác', next: 'chao' }, BYE],
      },
      {
        id: 'lau',
        text: 'Thang ở ngoài hồi bên phải, thiếu hiệp đi thẳng lên là tới. Trên lầu có sập trà ngồi đôi, ghế sát lan can ngắm núi, bàn dài cho cả hội. Dưới này thì ngồi đôn quanh bàn trà — đến gần chỗ nào ưng thì bấm Ngồi.',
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
        text: 'Em đến chơi à? Tỷ trông sân Kỳ Văn Uyển đó. Trong sân có hai bàn đá dài: một bàn Ngũ Tử Kỳ, một bàn Đấu chữ — mỗi bàn ba chỗ, ai đến trước ngồi trước nha.',
        choices: [
          { text: 'Ngũ Tử Kỳ chơi thế nào?', next: 'co' },
          { text: 'Đấu chữ là gì?', next: 'dau' },
          BYE,
        ],
      },
      {
        id: 'co',
        text: 'Em cầm quân đen, đi trước; Tiểu Mặc cầm quân trắng. Mỗi lượt đặt một quân vào giao điểm trống. Bên nào có 5 quân liền nhau theo hàng ngang, dọc hay chéo trước thì thắng — dễ lắm, em thử một ván nhé.',
        choices: [{ text: 'Vào bàn thế nào?', next: 'vao' }, { text: 'Hỏi chuyện khác', next: 'chao' }, BYE],
      },
      {
        id: 'dau',
        text: 'Mặc Ông ra 10 câu, mỗi câu một từ em đã học cùng bốn nghĩa — chọn nghĩa đúng. Chỉ là ôn cho nhớ, không ghi gì vào tiến độ, thua cũng chẳng mất gì đâu, em đừng ngại.',
        choices: [{ text: 'Vào bàn thế nào?', next: 'vao' }, { text: 'Hỏi chuyện khác', next: 'chao' }, BYE],
      },
      {
        id: 'vao',
        text: 'Em đến gần một ghế bên bàn, nút "Vào bàn" hiện lên thì bấm là ngồi được. Muốn xem kỹ luật, cứ đọc biển "Cách chơi" ở đầu mỗi bàn nhé.',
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
  // Lão Canh (R-NPC-7, R-NPC-8): người gõ mõ báo giờ, già, chậm rãi, xưng "lão", gọi "cháu" (R-NPC-11). Hỏi giờ → đọc giờ thật.
  {
    npc: 'go-mo',
    name: 'Lão Canh',
    start: 'chao',
    lines: [
      {
        id: 'chao',
        text: 'Ồ, cháu đấy à. Lão đi một vòng trấn từ sáng tới đêm, đầu mỗi giờ lại gõ mõ báo cho cả trấn biết.',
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
    if (l.choices.length < 1 || l.choices.length > 3) out.push(`${d.npc}/${l.id}: cần 1–3 lựa chọn`);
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
