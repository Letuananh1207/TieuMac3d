/**
 * Thoại Mặc Ông ở lớp học (R-LOP-2): chỉ xét **khoá Học Đường** (Nhập môn · Bộ thủ — V-333; khoá HSK rời sang thầy vùng, R-LOP-10).
 * Lựa chọn theo tiến độ khoá học — "Đăng ký khoá học" · "Vào lớp — Buổi n · <chủ đề>" (V-243) ·
 * "Làm bài kiểm tra HSK n" · "Thi ngay" · "Tạm biệt". Mặc Ông xưng "lão", gọi "cháu"
 * (R-NPC-11); chữ chỉ tiếng Việt (R-HUD-4). Thuần — không three, không DOM; ghép ở `web/src/lopHoc.ts` (phần B).

 * Ghép ở `web/src/lopHoc.ts` (`LopHoc.dialog`); lựa chọn `action: 'lop'` mở màn lớp học (thiết kế 2026-11-22.19).
 */
import type { Dialog, DialogChoice } from './dialogs';
import { coTienDoHsk, DIEM_DAT, khoaDangHoc, khoaHocDuong, SO_CAU_THI, type CapView } from './lopHoc';
import { MAC_ONG } from './tuVatView';

const BYE: DialogChoice = { text: 'Tạm biệt', next: null };

/** Câu chuyển lời cho người có tiến độ HSK (R-LOP-10). */
export const LOI_CHUYEN_HSK = 'Khoá HSK nay do thầy mỗi vùng dạy theo giáo trình; buổi cháu đã học lão vẫn ghi đủ.';

/**
 * Khung thoại Mặc Ông theo mọi khoá [all] (`courseState` — lọc còn khoá Học Đường ở đây). [again] = mở lại sau khi đóng buổi học /
 * bài kiểm tra → câu "học tiếp". Có tiến độ HSK, mở lần đầu → câu chuyển lời (R-LOP-10).
 */
export function teacherDialog(all: readonly CapView[], again = false): Dialog {
  const views = khoaHocDuong(all);
  const dangHoc = khoaDangHoc(views);
  const moi = views.some((c) => c.status === 'mo');
  const thiNgay = views.some((c) => c.canSkip);
  const lop = (text: string, l: NonNullable<DialogChoice['lop']>): DialogChoice => ({ text, next: null, action: 'lop', lop: l });
  const choices: DialogChoice[] = [
    ...(moi ? [lop('Đăng ký khoá học', 'dang-ky')] : []),
    ...(dangHoc?.next ? [lop(`Vào lớp — Buổi ${dangHoc.next.index} · ${dangHoc.next.lesson.ten}`, 'hoc-buoi')] : []),
    ...(dangHoc?.canExam ? [lop(`Làm bài kiểm tra ${dangHoc.name}`, 'thi')] : []),
    ...(thiNgay ? [lop('Thi ngay', 'thi-ngay')] : []),
    BYE,
  ];
  const chuyen = !again && coTienDoHsk(all);
  return { npc: MAC_ONG, name: 'Mặc Ông', start: 'chao', lines: [{ id: 'chao', text: chuyen ? LOI_CHUYEN_HSK : loiChao(views, dangHoc, again), choices, ...(chuyen ? { giu: true } : {}) }] };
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
      ? `Chứng chỉ đã có trong tay. Còn lớp ${moi.name} đấy — cháu đăng ký học tiếp chứ?`
      : `Lớp của lão dạy phần gốc của chữ. Khoá ${moi.name} mỗi buổi vài bộ; đủ buổi thì làm bài kiểm tra, đạt thì lão trao chứng chỉ. Cháu đăng ký chứ?`;
  }
  return views.some((c) => c.status === 'dat')
    ? 'Bộ thủ cháu nắm chắc rồi. Phần nhập môn lão đang soạn; chữ HSK thì mỗi vùng sẽ có thầy dạy theo giáo trình.'
    : 'Lão đang soạn bài cho lớp. Cháu chờ ít lâu nhé.';
}

/** Mã NPC thầy ở lớp (Mặc Ông). */
export const THAY_LOP = MAC_ONG;
