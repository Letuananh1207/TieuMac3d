/**
 * Thoại Mặc Ông ở lớp học (R-LOP-2): lựa chọn theo tiến độ khoá học — "Đăng ký khoá học" · "Vào lớp — Buổi n · <chủ đề>" (V-243) ·
 * "Làm bài kiểm tra HSK n" · "Thi vượt cấp" · "Chơi nghe rồi tìm" (R-VAT-5) · "Tạm biệt". Mặc Ông xưng "lão", gọi "cháu"
 * (R-NPC-11); chữ chỉ tiếng Việt (R-HUD-4). Thuần — không three, không DOM; ghép ở `web/src/lopHoc.ts` (phần B).

 * Ghép ở `web/src/lopHoc.ts` (`LopHoc.dialog`); lựa chọn `action: 'lop'` mở màn lớp học (thiết kế 2026-11-22.19).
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
    ...(dangHoc?.next ? [lop(`Vào lớp — Buổi ${dangHoc.next.index} · ${dangHoc.next.lesson.ten}`, 'hoc-buoi')] : []),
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
      ? 'Tốt lắm. Mỗi buổi vài từ, nghe kỹ lão giảng trên bảng — học tiếp một buổi nữa chứ?'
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
