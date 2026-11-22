/**
 * Thoại Mặc Ông ở lớp học (R-LOP-2): lựa chọn theo tiến độ khoá học — "Đăng ký khoá học" · "Học buổi tiếp — <chủ đề>" ·
 * "Làm bài kiểm tra HSK n" · "Thi vượt cấp" · "Chơi nghe rồi tìm" (R-VAT-5) · "Tạm biệt". Mặc Ông xưng "lão", gọi "cháu"
 * (R-NPC-11); chữ chỉ tiếng Việt (R-HUD-4). Thuần — không three, không DOM; ghép ở `web/src/lopHoc.ts` (phần B).
 *
 * Chưa có màn khoá học (phần C) → `web/src/lopHoc.ts` dùng tạm `thoaiLopHoc` (cuối file): "Đăng ký khoá học" → câu "Lớp đang
 * chuẩn bị khoá HSK…" (R-LOP-1). Có màn rồi thì `LopHoc.dialog` đổi sang `teacherDialog`.
 */
import type { Dialog, DialogChoice } from './dialogs';
import { DIEM_DAT, khoaDangHoc, SO_CAU_THI, tenCap, type CapView } from './lopHoc';
import { MAC_ONG } from './tuVatView';

const BYE: DialogChoice = { text: 'Tạm biệt', next: null };
/** "Chơi nghe rồi tìm" — `tuVat.ts` đón `action: 'vat'` (R-VAT-5). */
const TIM: DialogChoice = { text: 'Chơi nghe rồi tìm', next: null, action: 'vat' };

/**
 * Khung thoại Mặc Ông theo các cấp [views] (`courseState`). [again] = mở lại sau khi đóng buổi học / bài kiểm tra → câu
 * "học tiếp".
 */
export function teacherDialog(views: readonly CapView[], again = false): Dialog {
  const dangHoc = khoaDangHoc(views);
  const moi = views.some((c) => c.status === 'mo');
  const vuot = views.some((c) => c.canSkip);
  const lop = (text: string, l: NonNullable<DialogChoice['lop']>): DialogChoice => ({ text, next: null, action: 'lop', lop: l });
  const choices: DialogChoice[] = [
    ...(moi ? [lop('Đăng ký khoá học', 'dang-ky')] : []),
    ...(dangHoc?.next ? [lop(`Học buổi tiếp — ${dangHoc.next.lesson.ten}`, 'hoc-buoi')] : []),
    ...(dangHoc?.canExam ? [lop(`Làm bài kiểm tra ${dangHoc.name}`, 'thi')] : []),
    ...(vuot ? [lop('Thi vượt cấp', 'vuot-cap')] : []),
    TIM,
    BYE,
  ];
  return { npc: MAC_ONG, name: 'Mặc Ông', start: 'chao', lines: [{ id: 'chao', text: loiChao(views, dangHoc, again), choices }] };
}

function loiChao(views: readonly CapView[], dangHoc: CapView | null, again: boolean): string {
  if (dangHoc?.status === 'cho-thi') {
    return dangHoc.canExam
      ? `Đủ ${dangHoc.total} buổi ${dangHoc.name} rồi. Làm bài kiểm tra đi cháu — đúng ${DIEM_DAT} trên ${SO_CAU_THI} câu là lão trao chứng chỉ.`
      : 'Hôm nay cháu thi rồi. Về ôn lại các buổi, mai đến thi lại nhé.';
  }
  if (dangHoc) {
    return again
      ? 'Tốt lắm. Mỗi buổi vài từ, nghe kỹ rồi nói theo — học tiếp một buổi nữa chứ?'
      : `Cháu đang học ${dangHoc.name}, được ${dangHoc.done} trên ${dangHoc.total} buổi. Hôm nay học buổi nào?`;
  }
  const moi = views.find((c) => c.status === 'mo');
  if (moi) {
    return views.some((c) => c.status === 'dat')
      ? `Chứng chỉ đã có trong tay. Lớp ${moi.name} mở rồi đấy — cháu đăng ký học tiếp chứ?`
      : 'Đây là lớp của lão. Học theo từng cấp, mỗi buổi một bài; đủ buổi thì làm bài kiểm tra, đạt thì lão trao chứng chỉ. Cháu muốn đăng ký cấp nào?';
  }
  const dat = views.filter((c) => c.status === 'dat');
  return dat.length
    ? `Cháu đã có chứng chỉ ${dat.map((c) => tenCap(c.cap)).join(', ')}. Các cấp sau lão đang biên soạn, ít lâu nữa hẵng đến.`
    : 'Lão đang soạn bài cho lớp. Cháu chờ ít lâu nhé.';
}

/** Mã NPC thầy ở lớp (Mặc Ông). */
export const THAY_LOP = MAC_ONG;
export const DANG_KY = 'Đăng ký khoá học';
/** Mã câu tạm (không trùng câu sẵn có của Mặc Ông). */
export const CAU_CHO = 'lop-cho';
export const LOI_CHO =
  'Lớp đang chuẩn bị khoá HSK, cháu ạ. Lão soạn xong giáo trình từng cấp là cháu đăng ký được ngay — học từng buổi, cuối cấp có bài kiểm tra. Trong lúc chờ, cứ nhìn đồ vật quanh mình: vật nào có chữ thì chạm vào mà nghe.';

/**
 * Thêm "Đăng ký khoá học" vào câu mở của Mặc Ông (thay lựa chọn đầu — tối đa 3 lựa chọn, R-NPC-2; câu bị thay vẫn tới được từ
 * câu tạm). NPC khác giữ nguyên.
 */
export function thoaiLopHoc(d: Dialog): Dialog {
  if (d.npc !== THAY_LOP || d.lines.some((l) => l.id === CAU_CHO)) return d;
  const start = d.lines.find((l) => l.id === d.start);
  if (!start) return d;
  const [first, ...rest] = start.choices;
  const back = first && first.next ? [first] : [];
  return {
    ...d,
    lines: [
      ...d.lines.map((l) => (l === start ? { ...l, choices: [{ text: DANG_KY, next: CAU_CHO }, ...rest] } : l)),
      { id: CAU_CHO, text: LOI_CHO, choices: [...back, { text: 'Hỏi chuyện khác', next: d.start }, { text: 'Tạm biệt', next: null }].slice(-3) },
    ],
  };
}
