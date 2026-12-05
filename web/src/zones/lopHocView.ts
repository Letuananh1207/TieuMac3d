/**
 * Dữ liệu màn lớp học (thiết kế 2026-11-22.19 + 2026-11-24.1 khoá Bộ thủ, R-LOP-2…5): tab Bộ thủ · HSK 1…6 · HSK 7–9, trang của tab (chọn cấp / lộ trình / chứng chỉ / đang
 * biên soạn), lưới 25 buổi, tiến độ, lời Mặc Ông trên màn, giấy chứng nhận, chứng chỉ trong túi. Chữ chỉ tiếng Việt (R-HUD-4);
 * Mặc Ông xưng "lão", gọi "cháu" (R-NPC-11 — thiết kế vẽ "ta / con", theo luật). Thuần — không three, không DOM; dựng ở
 * `ui/lopHocPanel.ts`.
 */
import { KHOA_BO_THU } from './boThu/buoi';
import { buoiCua, DIEM_DAT, freshKhoa, KHOA_NHAP_MON, SO_CAU_THI, tenCap, THUONG_CHUNG_CHI, type CapView, type KhoaLuu, type ThiCap } from './lopHoc';
import type { BaiHoc } from './tuVung/bai';
import type { DangCau } from './tuVung/cauHoi';

/** Tên lớp trên giấy chứng nhận (đã chốt phần B — biển "Học Đường"). */
export const TEN_LOP = 'Học Đường Khởi Nguyên Trấn';
/** Tên người học khi chưa có tên nhân vật (như dải tên túi đồ). */
export const TEN_MAC_DINH = 'Đệ tử';
export const THAY = 'Mặc Ông';

/** Bậc của khoá (chữ trên tiêu đề khoá / giấy): Nhập môn, Bộ thủ "Nhập môn" · HSK 1–2 Sơ cấp · 3–4 Trung cấp · 5+ Cao cấp. */
export const bacCap = (cap: number): string =>
  cap === KHOA_BO_THU || cap === KHOA_NHAP_MON ? 'Nhập môn' : cap <= 2 ? 'Sơ cấp' : cap <= 4 ? 'Trung cấp' : 'Cao cấp';

/** Khoá Bộ thủ? (đơn vị "bộ" thay "từ", "cuối khoá" thay "cuối cấp", màu ngọc — thiết kế 2026-11-24.1). */
export const laKhoaBo = (cap: number): boolean => cap === KHOA_BO_THU;
/** "cuối khoá" (Bộ thủ) · "cuối cấp" (HSK). */
export const cuoi = (cap: number): string => (laKhoaBo(cap) ? 'cuối khoá' : 'cuối cấp');

/** Nhãn phụ dưới "HSK n" trên tab (R-LOP-2). */
export function nhanTab(v: CapView): string {
  switch (v.status) {
    case 'bien-soan':
      return 'Đang soạn';
    case 'mo':
      return 'Chưa học';
    case 'dat':
      return 'Đã đạt';
    default:
      return 'Đang học';
  }
}

/** Trang hiện khi chọn tab của cấp [v]. */
export type TrangCap = 'chon-cap' | 'lo-trinh' | 'chung-chi' | 'bien-soan';

export function trangCuaCap(v: CapView): TrangCap {
  if (v.status === 'bien-soan') return 'bien-soan';
  if (v.status === 'dat') return 'chung-chi';
  return v.status === 'dang-hoc' || v.status === 'cho-thi' ? 'lo-trinh' : 'chon-cap';
}

/** Tab mở đầu: [want] nếu có; không thì khoá đang học → cấp mở chưa đăng ký → cấp đạt cao nhất → HSK 1. */
export function capMoDau(views: readonly CapView[], want?: number): number {
  if (want !== undefined && views.some((c) => c.cap === want)) return want;
  const dang = views.find((c) => c.status === 'dang-hoc' || c.status === 'cho-thi');
  const mo = views.find((c) => c.status === 'mo');
  const dat = [...views].reverse().find((c) => c.status === 'dat');
  return (dang ?? mo ?? dat ?? views[0])?.cap ?? 1;
}

/* ---------- lộ trình (R-LOP-3) ---------- */

/** Trạng thái ô buổi: đã học · buổi kế · mở (cấp có chứng chỉ — học được, chưa học) · chưa mở. */
export type TrangThaiBuoi = 'xong' | 'ke' | 'mo' | 'khoa';

export interface OBuoi {
  /** số thứ tự trong cấp (1…25) */
  index: number;
  lesson: BaiHoc;
  state: TrangThaiBuoi;
}

/** 25 ô buổi của cấp [v] (học lần lượt — R-LOP-3; có chứng chỉ → buổi chưa học đều mở — R-LOP-5). */
export function luoiBuoi(v: CapView, lessons: ReadonlySet<string>): OBuoi[] {
  return buoiCua(v.cap).map((lesson, i) => ({
    index: i + 1,
    lesson,
    state: lessons.has(lesson.id) ? 'xong' : v.next?.lesson.id === lesson.id && v.status !== 'dat' ? 'ke' : v.status === 'dat' ? 'mo' : 'khoa',
  }));
}

/** Mở được buổi này không (ô đã học / buổi kế / cấp có chứng chỉ). */
export const moDuocBuoi = (o: OBuoi): boolean => o.state !== 'khoa';

export interface TienDo {
  done: number;
  total: number;
  words: number;
  wordsTotal: number;
  /** phần trăm buổi, làm tròn xuống */
  pct: number;
}

/** Tiến độ cấp: buổi đã học / 25, từ của các buổi đã học / tổng từ. */
export function tienDo(v: CapView, lessons: ReadonlySet<string>): TienDo {
  const buoi = buoiCua(v.cap);
  const hoc = buoi.filter((b) => lessons.has(b.id));
  const words = hoc.reduce((n, b) => n + b.tu.length, 0);
  const wordsTotal = buoi.reduce((n, b) => n + b.tu.length, 0);
  return { done: hoc.length, total: buoi.length, words, wordsTotal, pct: buoi.length ? Math.floor((hoc.length * 100) / buoi.length) : 0 };
}

/** Số từ của cả cấp. */
export const soTuCap = (cap: number): number => buoiCua(cap).reduce((n, b) => n + b.tu.length, 0);

/** Ô "Bài kiểm tra cuối cấp": mở khi học đủ 25 buổi (R-LOP-4). */
export const kiemTraMo = (v: CapView): boolean => v.status === 'cho-thi';

/* ---------- lời Mặc Ông trên màn ---------- */

/** Lời thầy ở trang của tab [v] (chọn cấp / lộ trình / chứng chỉ / đang biên soạn). */
export function loiTrang(v: CapView): string {
  if (laKhoaBo(v.cap)) return loiTrangBo(v);
  switch (trangCuaCap(v)) {
    case 'bien-soan':
      return v.cap === KHOA_NHAP_MON
        ? 'Pinyin, nét bút, cách chữ ghép nên — lão soạn kỹ rồi mới dạy. Cháu học Bộ thủ trước đã.'
        : 'Chữ nhiều như lá rừng, soạn kỹ mới dạy được. Cháu chờ ít lâu nhé.';
    case 'chung-chi':
      return `Chứng chỉ ${v.name} của cháu đây. Treo lên vách nhà mà ngắm nhé.`;
    case 'lo-trinh':
      if (v.status === 'cho-thi') {
        return v.canExam
          ? `Cháu học xong cả ${v.total} buổi rồi. Làm bài kiểm tra đi — đạt ${DIEM_DAT}/${SO_CAU_THI} là nhận chứng chỉ.`
          : 'Hôm nay cháu thi rồi. Về ôn lại các buổi, mai đến thi lại nhé.';
      }
      return `Mỗi buổi vài từ, nghe kỹ rồi nói theo. Học xong ${v.total} buổi thì làm bài kiểm tra.`;
    default:
      return `Muốn học bài bản thì đăng ký khoá ${v.name}. Lão dạy từng buổi, cháu học nhanh chậm tuỳ ý.`;
  }
}

/** Lời thầy ở trang khoá Bộ thủ (chuỗi `courseBoThu*` — gọi "cháu" theo R-NPC-11). */
function loiTrangBo(v: CapView): string {
  switch (trangCuaCap(v)) {
    case 'chung-chi':
      return 'Giờ chữ lạ nào cháu cũng tìm được bộ.';
    case 'lo-trinh':
      if (v.status === 'cho-thi') {
        return v.canExam
          ? `Cháu học xong cả ${v.total} buổi rồi. Làm bài kiểm tra đi — đạt ${DIEM_DAT}/${SO_CAU_THI} là nhận chứng chỉ.`
          : 'Hôm nay cháu thi rồi. Về ôn lại các buổi, mai đến thi lại nhé.';
      }
      return `Mỗi buổi vài bộ, nhìn kỹ chữ ví dụ trên bảng. Học xong ${v.total} buổi thì làm bài kiểm tra.`;
    default:
      return 'Chữ Hán nào cũng ghép từ bộ. Học đủ 214 bộ thủ, nhìn chữ lạ cháu cũng đoán được nghĩa.';
  }
}

/** Lời thầy cuối buổi: đúng hết câu nhanh → khen; sai vài câu → nhắc nghe lại. */
export function loiXongBuoi(soTu: number, dung: number, ten: string): string {
  return dung >= soTu
    ? `Giỏi lắm! ${soTu} từ về ${ten.toLowerCase()}, cháu nhớ cả rồi.`
    : `Khá lắm. Từ nào chưa chắc thì mở Sổ từ nghe lại nhé.`;
}

/** Lời thầy trên trang kết quả kiểm tra. */
export const loiKetQua = (cap: number, passed: boolean): string =>
  passed
    ? laKhoaBo(cap)
      ? 'Đạt rồi! Giờ nhìn chữ lạ cháu đã biết tìm bộ. Đây là chứng chỉ Bộ thủ.'
      : `Đạt rồi! Cháu xứng đáng nhận chứng chỉ ${tenCap(cap)} của Học Đường.`
    : 'Đừng nản. Xem lại các từ làm sai rồi mai thử lại — học thêm buổi nào cũng được.';

/* ---------- ngày (mã ngày giờ VN — `gioVN.ts` `maNgayVN`) ---------- */

export interface NgayVN {
  d: number;
  m: number;
  y: number;
}

/** Mã ngày giờ VN → ngày / tháng / năm. */
export function ngayCuaMa(day: number): NgayVN {
  const t = new Date(day * 86_400_000);
  return { d: t.getUTCDate(), m: t.getUTCMonth() + 1, y: t.getUTCFullYear() };
}

const hai = (n: number) => String(n).padStart(2, '0');
/** "dd/mm" */
export const ngayNgan = (day: number): string => {
  const n = ngayCuaMa(day);
  return `${hai(n.d)}/${hai(n.m)}`;
};
/** "dd/mm/yyyy" */
export const ngaySo = (day: number): string => `${ngayNgan(day)}/${ngayCuaMa(day).y}`;

/* ---------- chứng chỉ (R-LOP-5) ---------- */

export interface GiayChungNhan {
  cap: number;
  school: string;
  title: string;
  lead: string;
  name: string;
  body: string;
  level: string;
  stats: string;
  /** "Ngày 22 tháng 11 năm 2026" */
  date: string;
  teacherLabel: string;
  teacher: string;
  /** ấn son vuông: hai dòng chữ Việt (R-HUD-4) */
  seal: readonly [string, string];
}

/** Giấy chứng nhận cấp [cap] với kết quả thi [t] (đã đạt) của người học [name]. */
export function giayChungNhan(cap: number, t: Pick<ThiCap, 'best' | 'passDay'>, name = TEN_MAC_DINH): GiayChungNhan {
  const n = ngayCuaMa(t.passDay);
  return {
    cap,
    school: TEN_LOP.toUpperCase(),
    title: 'Giấy Chứng Nhận',
    lead: 'Chứng nhận học trò',
    name: name.trim() || TEN_MAC_DINH,
    body: `đã hoàn thành khoá học và đạt kiểm tra ${cuoi(cap)}`,
    level: `${tenCap(cap)} · ${bacCap(cap)}`,
    stats: `${soTuCap(cap)} ${laKhoaBo(cap) ? 'bộ thủ' : 'từ vựng'} · ${buoiCua(cap).length} buổi · điểm kiểm tra ${t.best} / ${SO_CAU_THI}`,
    date: `Ngày ${n.d} tháng ${n.m} năm ${n.y}`,
    teacherLabel: 'Thầy dạy',
    teacher: THAY,
    seal: ['MẶC', 'ÔNG'],
  };
}

/** Một chứng chỉ đã có (túi đồ tab Sách — R-TUI-1). */
export interface ChungChiCo {
  cap: number;
  best: number;
  passDay: number;
}

/** Chứng chỉ đã đạt theo cấp tăng dần. */
export function chungChiDaCo(k: KhoaLuu | null | undefined): ChungChiCo[] {
  const ex = (k ?? freshKhoa()).exams;
  return Object.entries(ex)
    .filter(([, t]) => t.passDay >= 0)
    .map(([cap, t]) => ({ cap: Number(cap), best: t.best, passDay: t.passDay }))
    .sort((a, b) => a.cap - b.cap);
}

/** Dòng chi tiết chứng chỉ trong túi: "26/30 · 22/11/2026". */
export const chiTietChungChi = (c: ChungChiCo): string => `${c.best}/${SO_CAU_THI} · ${ngaySo(c.passDay)}`;

/**
 * Đề câu hỏi trên thẻ câu (R-TU-2): a "Từ này nghĩa là gì?" (thiết kế) · c / d — thiết kế chưa vẽ, phiên code đặt theo cùng giọng.
 * Thẻ hiện chữ Hán (a, c) hoặc nghĩa (d).
 */
export function deCau(kind: DangCau): { de: string; hien: 'han' | 'nghia' } {
  if (kind === 'chu-pinyin') return { de: 'Từ này đọc thế nào?', hien: 'han' };
  if (kind === 'nghia-chu' || kind === 'nghe-chu') return { de: 'Chữ nào mang nghĩa này?', hien: 'nghia' };
  return { de: 'Từ này nghĩa là gì?', hien: 'han' };
}

/** Thông tin hộp "Thi ngay HSK n?" / "Làm bài kiểm tra HSK n?" (R-LOP-4). */
export function bangThi(cap: number): [string, string][] {
  return [
    ['Số câu', String(SO_CAU_THI)],
    ['Cần đạt', `${DIEM_DAT} câu`],
    ['Đạt', `Chứng chỉ ${tenCap(cap)} · +${THUONG_CHUNG_CHI}`],
    ['Chưa đạt', 'thi lại từ ngày mai'],
  ];
}
