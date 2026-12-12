/**
 * Thoại NPC gọn (R-NPC-2 — V-315, người dùng duyệt 2026-12-03, kế hoạch `docs/tasks/2026-12-03-thoai-npc-gon.md`): biến thoại đầy đủ của NPC (đã ghép
 * nhiệm vụ — `nhiemVu/thoai.ts`) thành dạng gọn:
 * - **mặc định**: mở thoại = 1 câu chào ngắn theo tính cách (xoay vòng), tối đa **3 nút** — chức năng chính (nếu có) · "Hỏi chuyện"
 *   (1–2 câu + chức năng phụ, nếu cần) · "Tạm biệt"; chủ trò có "Chơi …": "Chơi …" · "Đổi quà" · "Hỏi chuyện" · "Tạm biệt" (R-DIEM-5).
 *   Không có việc → lựa chọn nhiệm vụ không lên câu mở đầu.
 * - **có nhiệm vụ** (NPC có "!" / "?", hoặc bước đang làm ở NPC này): câu mở đầu nói về việc, nút nhiệm vụ đứng đầu (nổi bật), còn
 *   lại chức năng chính + "Tạm biệt".
 * Thuần — không three, không DOM.
 */
import type { Dialog, DialogChoice, DialogLine } from './dialogs';

/** Lời gọn của một NPC: câu chào xoay vòng (≤ 1 dòng) + lời "Hỏi chuyện" (1–2 câu). `{goi}` thay sau (R-NPC-11). */
export interface LoiGon {
  chao: readonly string[];
  hoi?: string;
  /** lời "Hỏi chuyện" lấy từ câu này của thoại gốc, chỉ khi câu mở đầu gốc có lựa chọn trỏ tới (Tiểu Líu Lo: nhắc lại tin — sau khi cho) */
  hoiTu?: string;
}

/** Lời gọn theo mã NPC. NPC không có ở đây → câu đầu của lời chào cũ. */
export const LOI_GON: Readonly<Record<string, LoiGon>> = {
  'tieu-mac': {
    chao: ['{Goi} ơi, hôm nay học chữ nào chưa?', 'Tiểu Mặc vừa thuộc thêm ba chữ đó!', 'Chào {goi}! Học viện hôm nay vui ghê.', 'Đồ vật quanh học viện có chữ đấy, {goi} để ý nha!'],
    hoi: 'Lên Học Đường trên núi gặp sư phụ Mặc Ông — thầy chỉ cách tu chữ. Truyền Tống Đài ở ngay dưới đó.',
  },
  'su-phu': {
    chao: ['Cháu đến rồi đấy à.', 'Học một chữ, nhớ một chữ — thế là đủ.', 'Ngồi đi cháu, hôm nay học gì nào?'],
    hoi: 'Muốn đi các vùng thì xuống Truyền Tống Đài. Thấy vật có chữ thì chạm vào mà nghe, mà nhớ.',
  },
  'tieu-nhi': {
    chao: ['{Goi} mời vào, trà vừa pha xong!', 'Hôm nay quán có Long Tỉnh mới về ạ!', 'Ngồi đâu cũng được, đệ mang trà tới ạ!'],
    hoi: 'Lên lầu theo thang ngoài hồi bên phải. Đến gần chỗ nào ưng thì bấm Ngồi.',
  },
  'quan-su': {
    chao: ['Em đến chơi cờ à?', 'Bàn nào cũng có tỷ ngồi chờ đó.', 'Năm quân liền nhau là thắng, dễ lắm!'],
    hoi: 'Đến gần một ghế bên bàn, bấm "Vào bàn" là ngồi. Ai có 5 quân liền hàng trước thì thắng.',
  },
  'tran-su': {
    chao: ['Trận đồ hôm nay yên ả.', 'Muốn đi đâu, cứ hỏi ta.', 'Vùng nào sáng là đi được, cháu ạ.'],
    hoi: 'Bước vào vòng trận giữa đài, đứng yên chốc lát — bản đồ truyền tống sẽ mở.',
  },
  'thu-thu': {
    chao: ['Em ghé Tàng Thư Các chơi à?', 'Nói khẽ thôi em, có người đang đọc.', 'Trên lầu có bồ đoàn, ngồi tĩnh toạ cho yên.'],
    hoi: 'Sách ở đây cứ xem cho biết. Muốn học chữ thì lên lớp của Mặc Ông trên núi.',
  },
  'go-mo': {
    chao: ['Ồ, cháu đấy à.', 'Lão đi một vòng học viện từ sáng tới đêm.', 'Cốc, cốc… giờ nào lão cũng gõ cả.'],
    hoi: 'Một ngày chia mười hai giờ, mỗi giờ dài hai tiếng bây giờ. Giờ Tý bắt đầu lúc 11 giờ đêm.',
  },
  'tho-may': {
    chao: ['Cháu vào xem áo đấy à?', 'Vải mới nhuộm xong, đẹp lắm cháu ạ.', 'Áo nào bà may cũng vừa như in.'],
    hoi: 'Gương lớn bên kia để soi, rèm đỏ trong góc là chỗ thay đồ.',
  },
  'chuong-quy': {
    chao: ['{Goi} vào xem hàng à?', 'Đèn lồng mới về, {goi} xem thử!', 'Đồ bày nhà, tiệm ta có đủ.'],
    hoi: 'Mua xong {goi} về Nhà của ta mà đặt. Hạt giống, phân bón thì ghé cửa hàng gia viên.',
  },
  'cam-nu': {
    chao: ['Em nghe tiếng trúc hát chưa?', 'Ngồi lên tảng đá kia mà gảy theo bài nhé.', 'Đàn hay thì được Nốt nhạc đó em.'],
    hoi: 'Ngồi lên tảng đá đàn, gảy theo bài — đàn hay thì được Nốt nhạc. Gom Nốt nhạc lại, tỷ đổi quà cho.',
  },
  'quy-thua-tuong': {
    chao: ['Ha ha, cháu đến đúng lúc!', 'Suỵt, đừng mách Long Vương lão câu cá nhé!', 'Cá chép ở đây ngậm chữ cả đấy.'],
    hoi: 'Cá chép ở bến này ngậm chữ cả đấy: đọc nghĩa, câu đúng con là được.',
  },
  'cua-tuong': {
    chao: ['Đứng lại! … À, cháu đến giúp lùa cá à?', 'Bản tướng canh hang cá Long Cung!', 'Cá về hang! Nhanh tay lên nào!'],
    hoi: 'Ta hô "cá về hang!" — cá nào mang chữ thì cháu đưa về đúng hang nghĩa của nó!',
  },
  'long-nu': {
    chao: ['Em đến Án Ngọc rồi.', 'Đừng để dây ngọc trôi vào xoáy nhé.', 'Mỗi viên minh châu mang một chữ.'],
    hoi: 'Dây ngọc là một câu còn thiếu một từ — bắn đúng viên ngọc vào khe thì thành câu.',
  },
  'long-vuong': {
    chao: ['Cháu đã xuống tận Long Cung, giỏi lắm.', 'Giảng điện sắp khai giảng rồi đấy.', 'Biển rộng, chữ còn rộng hơn, cháu ạ.'],
    hoi: 'Thuỷ Tinh Giảng Điện sắp khai giảng — đến ngày ấy, ta sẽ giảng chữ cho các cháu ngay tại đây.',
  },
  'tom-binh': {
    chao: ['{Goi} ơi, suỵt! Trai đang hát đấy.', 'Nhanh tay kẻo trai khép miệng nha!', 'Hôm nay ngọc trai nhiều lắm!'],
    hoi: 'Nghe ốc loa đọc chữ, rồi chạm đúng ngọc trai mang chữ đó — nhanh tay kẻo trai khép miệng!',
  },
  // thầy Thung Trúc (V-353, R-VONG-5): "Hỏi chuyện" = học đường đang dựng + Sổ tiến độ (câu `so`, thay lúc mở)
  'thanh-truc': {
    chao: ['Cháu đến rồi. Thung trúc này yên, hợp để học chữ.', 'Gió qua trúc cũng là một bài giảng đấy.', 'Học chữ như trồng trúc, cháu ạ — từng đốt một.'],
    hoiTu: 'so',
  },
  'truc-ong': {
    chao: ['Măng rừng sau mưa ngọt lắm.', 'Cháu hái được bao nhiêu, bà mua bấy nhiêu.', 'Mưa chiều xong là măng lại nhú.'],
    hoi: 'Măng nhú quanh rừng trúc, cháu đến gần mà hái. Hái xong mang về đây bà mua.',
  },
  'khat-nhi': {
    chao: ['{Goi} ơi, Líu Lo đói bụng quá…', 'Hôm nay học viện có tin hay lắm đó!', 'Líu Lo nghe được nhiều chuyện lắm nha.'],
    hoiTu: 'nhac-tin',
  },
  // Thôn Hạnh Hoa (V-335 đợt 1, R-LANG-9): chỉ chào, chỉ đường, mở chợ — không dạy học
  'truong-lang': {
    chao: ['Cháu về thăm làng đấy à?', 'Nắng lên tới ngọn đa rồi kia.', 'Làng mình nhỏ thôi mà đủ cả.'],
    hoi: 'Đường lên Học Viện Vũ Môn ở cổng làng phía bắc. Chợ ngay dưới gốc đa này, ruộng nhà cháu cạnh cổng ngõ.',
  },
  'ba-ban-hang': {
    chao: ['Hạt giống mới về đây cháu ơi!', 'Lúa thì cấy ở ruộng, rau thì gieo ở vườn.', 'Mua nhiều bà bớt cho nào.'],
  },
  'bac-nong-dan': {
    chao: ['Gà vịt nhà bác khoẻ lắm!', 'Mua con giống về thả ở chuồng nhà cháu.', 'Có cả cá giống, thức ăn cá đây.'],
  },
  'nguoi-thu-mua': {
    chao: ['Cháu mang gì ra bán nào?', 'Ta cân đủ, trả sòng phẳng.', 'Lúa mới gặt bán được giá đấy.'],
  },
  'muc-dong': {
    chao: ['{Goi} ơi, trâu nhà em hiền lắm!', 'Em chăn trâu bên bờ ao này.', 'Dê con nghịch lắm {goi} ạ.'],
    hoi: '{Goi} chạm vào con trâu là thấy chữ hiện lên liền!',
  },
};

/** Trạng thái nhiệm vụ của NPC lúc mở thoại (`nhiemVu/thoai.ts` `viecTaiNpc`): dấu trên đầu ("!" / "?"), câu đố đang chờ ở NPC (`dang`),
 *  Mặc Ông chờ đặt mục tiêu / trả chương, Tiểu Mặc nhắc lên gặp Mặc Ông; `null` = không có việc ở đây. */
export type ViecTaiNpc = '!' | '?' | 'dang' | 'muc-tieu' | 'chuong' | 'nhac' | null;

/** Câu mở đầu khi NPC có việc (việc phụ: lời trung tính hợp mọi xưng hô; Mặc Ông / Tiểu Mặc: lời riêng — R-NPC-11). */
const LOI_VIEC: Record<NonNullable<ViecTaiNpc>, string> = {
  '!': 'Đến đúng lúc lắm — đang có việc muốn nhờ đây!',
  '?': 'Xong việc rồi à? Kể nghe nào!',
  dang: 'Việc lần trước tới đâu rồi?',
  'muc-tieu': 'Cháu đến rồi. Muốn học tới đâu, nói lão nghe nào.',
  chuong: 'Chương này xong rồi phải không cháu? Kể lão nghe.',
  nhac: '{Goi} mới đến à? Để Tiểu Mặc chỉ đường cho!',
};

export const HOI_CHUYEN = 'Hỏi chuyện';
const MO_DAU = 'gon-chao';
const TRANG_HOI = 'gon-hoi';
const SO_NUT = 3;

/** Lựa chọn đóng (Tạm biệt / Thôi): không làm gì thêm. */
export const laDong = (c: DialogChoice): boolean => c.next === null && !c.action;
/** Lựa chọn nhiệm vụ: thao tác nhiệm vụ hoặc trỏ tới câu nhiệm vụ (`nv-…`). */
export const laNv = (c: DialogChoice): boolean => c.action === 'nhiem-vu' || (c.next?.startsWith('nv-') ?? false);
/** Chức năng (mở màn / làm việc): có `action`, trừ nhiệm vụ. "Cách chơi" là chức năng phụ. */
const laChucNang = (c: DialogChoice): boolean => !!c.action && !laNv(c);

/** Câu đầu của [text] (tách theo . ! ? …), cắt gọn. */
export function cauDau(text: string): string {
  const m = text.match(/^.*?[.!?…](?=\s|$)/u);
  return (m ? m[0] : text).trim();
}

/** Chia [text] thành các trang ≤ [max] ký tự theo câu (một câu dài hơn [max] vẫn để nguyên một trang). */
export function chiaTrang(text: string, max = 80): string[] {
  const cau = text.match(/[^.!?…]+[.!?…]+["”»)]*\s*|[^.!?…]+$/gu)?.map((s) => s.trim()).filter(Boolean) ?? [text];
  const out: string[] = [];
  for (const c of cau) {
    const cuoi = out.length - 1;
    if (cuoi >= 0 && out[cuoi].length + 1 + c.length <= max) out[cuoi] = `${out[cuoi]} ${c}`;
    else out.push(c);
  }
  return out.length ? out : [text];
}

/** Câu chào thứ [lan] (xoay vòng) của NPC; không có lời gọn → câu đầu lời chào cũ. */
export function loiChao(npc: string, cu: string, lan: number): string {
  const ds = LOI_GON[npc]?.chao;
  return ds?.length ? ds[((lan % ds.length) + ds.length) % ds.length] : cauDau(cu);
}

/**
 * Thoại gọn của [d] (đã ghép nhiệm vụ). [viec] = trạng thái nhiệm vụ ở NPC này; [lan] = lần mở thứ mấy (xoay câu chào).
 * Câu mở đầu mới `gon-chao` (≤ 3 nút), trang "Hỏi chuyện" `gon-hoi` (≤ 3 nút); các câu cũ giữ nguyên để lựa chọn nhiệm vụ / câu đố trỏ tới.
 */
export function gonThoai(d: Dialog, viec: ViecTaiNpc, lan: number): Dialog {
  const dau = d.lines.find((l) => l.id === d.start);
  if (!dau) return d;
  const dong = dau.choices.find(laDong) ?? { text: 'Tạm biệt', next: null };
  const nv = dau.choices.filter(laNv);
  const cn = dau.choices.filter(laChucNang);
  const chinh = cn.filter((c) => !c.troCach);
  // chức năng chính: cái đầu tiên (không phải "Cách chơi"); chủ trò có "Chơi …" thêm "Đổi quà" (R-DIEM-5); còn lại → trang Hỏi chuyện
  const nutChinh = chinh[0] ?? null;
  const doiQua = nutChinh?.action === 'tro' ? (chinh.find((c) => c.action === 'doi-qua') ?? null) : null;
  const phu: DialogChoice[] = [...chinh.slice(1).filter((c) => c !== doiQua), ...cn.filter((c) => c.troCach)];
  const gon = LOI_GON[d.npc];
  const hoiText = gon?.hoi ?? (gon?.hoiTu ? cauTu(d, dau, gon.hoiTu) : gon ? '' : cauHoiCu(d, dau));
  const lines: DialogLine[] = [...d.lines];
  const nut: DialogChoice[] = [];
  let text: string;
  if (viec && nv.length) {
    // có việc: nút nhiệm vụ đứng đầu (nổi bật), lời mở đầu nói về việc; "Hỏi chuyện" thu gọn
    text = LOI_VIEC[viec];
    nut.push({ ...nv[0], noiBat: true });
    if (nutChinh) nut.push(nutChinh);
    nut.splice(SO_NUT - 1);
  } else {
    text = dau.giu ? dau.text : loiChao(d.npc, dau.text, lan); // lời cần nói (R-LOP-10) giữ nguyên
    if (nutChinh) nut.push(nutChinh);
    if (doiQua) nut.push(doiQua);
    // không có việc: lựa chọn nhiệm vụ chỉ còn trong "Hỏi chuyện" (Mặc Ông: đổi mục tiêu; việc phụ cấp cao hơn mục tiêu)
    const nvPhu = nv.filter((c) => c.next === 'nv-viec' || c.next === 'nv-mt-1' || c.next === 'nv-phu').map((c) => (c.next === 'nv-viec' ? { text: 'Đổi mục tiêu học', next: 'nv-mt-1' } : c));
    const them = [...phu, ...nvPhu].slice(0, SO_NUT - 1);
    if (hoiText || them.length) {
      lines.push({ id: TRANG_HOI, text: hoiText || cauDau(dau.text), choices: [...them, { ...dong, text: 'Tạm biệt' }] });
      nut.push({ text: HOI_CHUYEN, next: TRANG_HOI });
    }
  }
  nut.push({ ...dong, text: 'Tạm biệt' });
  lines.push({ id: MO_DAU, text, choices: nut });
  return { ...d, start: MO_DAU, lines };
}

/** Lời câu [id] của thoại gốc nếu câu mở đầu có lựa chọn trỏ tới; không → rỗng. */
function cauTu(d: Dialog, dau: DialogLine, id: string): string {
  if (!dau.choices.some((c) => c.next === id)) return '';
  return d.lines.find((x) => x.id === id)?.text ?? '';
}

/** Lời "Hỏi chuyện" lấy từ thoại cũ khi NPC chưa có lời gọn: câu tiếp đầu tiên mà câu mở đầu trỏ tới (câu đầu của nó). */
function cauHoiCu(d: Dialog, dau: DialogLine): string {
  const toi = dau.choices.find((c) => c.next && !c.next.startsWith('nv-'));
  const l = toi ? d.lines.find((x) => x.id === toi.next) : undefined;
  return l ? chiaTrang(l.text, 120)[0] : '';
}
