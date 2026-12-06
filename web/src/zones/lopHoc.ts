/**
 * Lớp học (R-LOP-2…7): khoá = **Bộ thủ** (mã 0 — `boThu/buoi.ts`) hoặc một cấp HSK (1…6, 7 = "HSK 7–9"), buổi = bài giáo trình
 * (`tuVung/bai.ts`) / buổi bộ thủ, bài kiểm tra cuối khoá, chứng chỉ.
 * **Bản TS chép luật của `app/lib/journey/course.dart`** (một nguồn khi có Flutter — trang chỉ hiện; chế độ thử trình duyệt
 * R-LOP-7 thì chạy bản này) — đổi luật: sửa sổ `docs/testing/quy_tac/LOP.md` → sửa cả hai file, test hai phía cùng ví dụ sổ
 * (`lopHoc.test.ts` ↔ `app/test/rules/lop_hoc_test.dart`). Thuần — không three, không DOM, không lưu.
 */
import { BUOI_BO_THU, KHOA_BO_THU } from './boThu/buoi';
import { baiHsk12 } from './giaoTrinh/hsk12';
import type { BaiHoc } from './tuVung/bai';
import { choiTro, coVongHoc, dauAnCua, nopThuThach, VONG_TRO } from './vongHoc';

/** Các khoá của lớp theo thứ tự cột tab (R-LOP-2): Bộ thủ (0) · HSK 1…6 · HSK 7–9 (7, một khoá — chuẩn HSK 3.0). */
export const CAP_KHOA = [KHOA_BO_THU, 1, 2, 3, 4, 5, 6, 7] as const;
/** Mã khoá "HSK 7–9". */
export const CAP_CAO = 7;
/** Mã khoá **Nhập môn** (kiến thức cơ bản: pinyin, nét bút, cấu tạo chữ — V-333): chỉ ở trang, "Đang biên soạn" (chưa có bài, không lên cầu nối). */
export const KHOA_NHAP_MON = -1;
/**
 * Khoá **Mặc Ông dạy ở Học Đường** theo thứ tự cột tab (R-LOP-2, V-333): Nhập môn · Bộ thủ. Khoá HSK (1…7) rời Học Đường — thầy vùng
 * dạy theo giáo trình (R-LOP-10); luật + lưu của chúng giữ nguyên ở `CAP_KHOA`.
 */
export const KHOA_HOC_DUONG: readonly number[] = [KHOA_NHAP_MON, KHOA_BO_THU];
/** Khoá [cap] có nơi dạy (hôm nay: chỉ khoá Học Đường; thầy vùng có thì thêm cấp của vùng — R-LOP-10, R-NHIEM-4). */
export const coNoiDay = (cap: number): boolean => KHOA_HOC_DUONG.includes(cap);

/**
 * Số bài của từng cấp có bài — giáo trình HSK 3.0 tự soạn của thầy Thung Trúc (`giaoTrinh/hsk12.ts`, mã `h<cấp>-NN` — R-TU-1, V-353;
 * vòng học R-VONG-1) — `courseLessonCounts` ở Dart; test kiểm khớp giáo trình.
 */
export const KHOA_SO_BAI: Readonly<Record<number, number>> = { 1: 40, 2: 64 };
/** Bài giáo trình cũ (trước V-353, `bai-NN` — số thứ tự): chỉ để coi cấp đã đăng ký (R-LOP-6, R-VONG-6) — `legacyRanges` ở Dart. */
export const KHOA_BAI_CU: Readonly<Record<number, readonly [number, number]>> = { 1: [1, 25], 2: [26, 50] };

/** Số câu bài kiểm tra · số câu đúng để đạt (R-LOP-4) · thưởng chứng chỉ (R-LOP-5) — `examSize`, `examPass`, `certificateCoins` ở Dart. */
export const SO_CAU_THI = 30;
export const DIEM_DAT = 24;
export const THUONG_CHUNG_CHI = 50;

/** Một lần thi của một cấp (ngày = mã ngày giờ VN `maNgayVN`; −1 = chưa). */
export interface ThiCap {
  /** ngày đạt (có chứng chỉ) */
  passDay: number;
  /** điểm cao nhất (câu đúng / 30) */
  best: number;
  /** ngày trượt gần nhất — thi lại từ ngày sau */
  failDay: number;
}

/**
 * Khoá học đã lưu (R-LOP-6): cấp đã đăng ký + kết quả thi theo cấp (khoá `'1'`, `'2'`…) + vòng học (R-VONG-6): [stamps] = bài có dấu
 * ấn, [played] = bài → trò đã chơi (thiếu = rỗng).
 */
export interface KhoaLuu {
  registered: number[];
  exams: Record<string, ThiCap>;
  stamps?: string[];
  played?: Record<string, string[]>;
}

export const freshKhoa = (): KhoaLuu => ({ registered: [], exams: {} });

/** Trạng thái một cấp: chưa có bài · mở (chưa đăng ký — không khoá cấp, V-261) · đang học · học đủ buổi, chờ thi · có chứng chỉ. */
export type TrangThaiCap = 'bien-soan' | 'mo' | 'dang-hoc' | 'cho-thi' | 'dat';

/** Một cấp như trang / màn hiện (R-LOP-2/3/4/5). */
export interface CapView {
  cap: number;
  /** "HSK 1" */
  name: string;
  status: TrangThaiCap;
  registered: boolean;
  /** số buổi đã học / tổng (0 / 0 khi đang biên soạn) */
  done: number;
  total: number;
  /** buổi kế (buổi chưa học đầu tiên) + số thứ tự trong cấp; học hết → `null` */
  next: { lesson: BaiHoc; index: number } | null;
  /** vào thi thường được ngay (đăng ký + đủ buổi + chưa đạt + đã tới ngày) */
  canExam: boolean;
  /** "Thi ngay" được (có bài, chưa đạt, đã tới ngày — R-LOP-4) */
  canSkip: boolean;
  /** trượt hôm nay → ngày được thi lại; khác → −1 */
  retakeDay: number;
  best: number;
  passDay: number;
}

const NO_THI: ThiCap = { passDay: -1, best: 0, failDay: -1 };

/** Bài (buổi) của khoá [cap] theo thứ tự (Bộ thủ: 36 buổi; HSK 1–2: giáo trình HSK 3.0 tự soạn); khoá chưa có bài → rỗng. */
export function buoiCua(cap: number): BaiHoc[] {
  if (cap === KHOA_BO_THU) return [...BUOI_BO_THU];
  return KHOA_SO_BAI[cap] ? [...baiHsk12(cap)] : [];
}

/** Khoá của bài [lessonId] (`h1-07` → 1, `bo-03` → 0 Bộ thủ, bài cũ `bai-07` → 1 — R-VONG-6); lạ → −1. */
export function capCuaBai(lessonId: string): number {
  if (BUOI_BO_THU.some((b) => b.id === lessonId)) return KHOA_BO_THU;
  const h = /^h(\d)-(\d{2})$/.exec(lessonId);
  if (h) {
    const cap = Number(h[1]);
    const i = Number(h[2]);
    return i >= 1 && i <= (KHOA_SO_BAI[cap] ?? 0) ? cap : -1;
  }
  const n = /^bai-(\d+)$/.exec(lessonId)?.[1];
  if (!n) return -1;
  const i = Number(n);
  for (const [cap, [a, b]] of Object.entries(KHOA_BAI_CU)) if (i >= a && i <= b) return Number(cap);
  return -1;
}

/** Bài đã "xong" của khoá [cap]: có vòng học → bài có dấu ấn (R-VONG-1); khác → bài đã học. */
const xongCua = (k: KhoaLuu, cap: number, lessons: readonly string[]): ReadonlySet<string> =>
  new Set(coVongHoc(cap) ? dauAnCua(k) : lessons);

/** Tên khoá: "Bộ thủ" · "HSK n" · "HSK 7–9" (R-LOP-2). */
export const tenCap = (cap: number): string =>
  cap === KHOA_NHAP_MON ? 'Nhập môn' : cap === KHOA_BO_THU ? 'Bộ thủ' : cap === CAP_CAO ? 'HSK 7–9' : `HSK ${cap}`;
/** "Chứng chỉ HSK 1" · "Chứng chỉ Bộ thủ" (R-LOP-5, chữ Việt — R-HUD-4). */
export const tenChungChi = (cap: number): string => `Chứng chỉ ${tenCap(cap)}`;

const coBai = (cap: number) => cap === KHOA_BO_THU || KHOA_SO_BAI[cap] !== undefined;
const thiCua = (k: KhoaLuu, cap: number): ThiCap => k.exams[String(cap)] ?? NO_THI;
const dat = (k: KhoaLuu, cap: number) => thiCua(k, cap).passDay >= 0;

/** Cấp đã đăng ký: đã lưu + cấp có bài đã học (người cũ — R-LOP-6). */
export function daDangKy(k: KhoaLuu, lessons: readonly string[]): Set<number> {
  return new Set([...k.registered, ...lessons.map(capCuaBai).filter((c) => c >= 0)]);
}

/** Đã tới ngày thi (chưa trượt hôm nay hay sau đó — R-LOP-4). */
const toiNgay = (k: KhoaLuu, cap: number, today: number) => thiCua(k, cap).failDay < today;

/** Các khoá như trang hiện (R-LOP-2…5), theo `CAP_KHOA`. [today] = mã ngày giờ VN. */
export function courseState(k: KhoaLuu, lessons: readonly string[], today: number): CapView[] {
  const reg = daDangKy(k, lessons);
  return CAP_KHOA.map((cap) => {
    const buoi = buoiCua(cap);
    const known = xongCua(k, cap, lessons);
    const t = thiCua(k, cap);
    const done = buoi.filter((b) => known.has(b.id)).length;
    const i = buoi.findIndex((b) => !known.has(b.id));
    const registered = reg.has(cap);
    const hasCert = t.passDay >= 0;
    const status: TrangThaiCap = !coBai(cap)
      ? 'bien-soan'
      : hasCert
        ? 'dat'
        : registered
          ? done >= buoi.length
            ? 'cho-thi'
            : 'dang-hoc'
          : 'mo';
    const ngay = toiNgay(k, cap, today);
    return {
      cap,
      name: tenCap(cap),
      status,
      registered,
      done,
      total: buoi.length,
      next: i >= 0 ? { lesson: buoi[i], index: i + 1 } : null,
      canExam: status === 'cho-thi' && ngay,
      canSkip: coBai(cap) && !hasCert && ngay,
      retakeDay: ngay ? -1 : t.failDay + 1,
      best: t.best,
      passDay: t.passDay,
    };
  });
}

/** Khoá Nhập môn như trang hiện: "Đang biên soạn" (chưa có bài — V-333). */
const nhapMonView = (): CapView => ({
  cap: KHOA_NHAP_MON,
  name: tenCap(KHOA_NHAP_MON),
  status: 'bien-soan',
  registered: false,
  done: 0,
  total: 0,
  next: null,
  canExam: false,
  canSkip: false,
  retakeDay: -1,
  best: 0,
  passDay: -1,
});

/**
 * Các khoá của màn lớp + thoại Mặc Ông (R-LOP-2, V-333): khoá Học Đường (Nhập môn · Bộ thủ) lấy từ [views] (`courseState`);
 * [them] = cấp ngoài Học Đường cần hiện tạm (giấy chứng nhận HSK cũ mở từ Túi đồ — R-LOP-5), đặt cuối cột.
 */
export function khoaHocDuong(views: readonly CapView[], them?: number): CapView[] {
  const ds = KHOA_HOC_DUONG.map((cap) => (cap === KHOA_NHAP_MON ? nhapMonView() : views.find((v) => v.cap === cap))).filter(
    (v): v is CapView => !!v,
  );
  const x = them !== undefined && !coNoiDay(them) ? views.find((v) => v.cap === them) : undefined;
  return x ? [...ds, x] : ds;
}

/** Người học có tiến độ khoá HSK (đã đăng ký / đã học buổi / đã thi) — Mặc Ông nói câu chuyển lời (R-LOP-10). */
export const coTienDoHsk = (views: readonly CapView[]): boolean =>
  views.some((v) => !coNoiDay(v.cap) && (v.registered || v.done > 0 || v.passDay >= 0 || v.best > 0 || v.retakeDay >= 0));

/** Khoá đang học: khoá đầu cột tab (Bộ thủ trước, rồi cấp nhỏ nhất) đã đăng ký, có bài, chưa có chứng chỉ (R-LOP-2); không có → `null`. */
export const khoaDangHoc = (v: readonly CapView[]): CapView | null =>
  v.find((c) => c.status === 'dang-hoc' || c.status === 'cho-thi') ?? null;

/* ---------- thao tác (`courseAct` — docs/bridge.md) — cùng luật `course.dart` ---------- */

export type CourseAct =
  | { act: 'dang-ky'; cap: number }
  /** [words] = mã từ của bài theo trang, [title] = chủ đề — Flutter cần để ghi từ đã học + nhãn thưởng (dữ liệu từ chỉ ở trang) */
  | { act: 'hoc-buoi'; lesson: string; words?: string[]; title?: string }
  | { act: 'thi'; cap: number; correct: number; total: number; vuot?: boolean }
  /** hết một ván trò của bài vòng học (R-VONG-1, R-TRO-20) */
  | { act: 'tro'; lesson: string; game: string }
  /** nộp thử thách cuối bài (R-VONG-2); [title] = chủ đề — nhãn thưởng */
  | { act: 'thu-thach'; lesson: string; correct: number; total: number; title?: string };

/** Lý do không làm được (`reason` trên cầu nối). */
export type CourseError = 'bad' | 'bien-soan' | 'da-dang-ky' | 'dat' | 'chua-dang-ky' | 'chua-den' | 'chua-xong' | 'chua-den-ngay';

export type CourseResult =
  | { ok: true; khoa: KhoaLuu; amount: number; lesson?: string; passed?: boolean; stamp?: string }
  | { ok: false; reason: CourseError };

const no = (reason: CourseError): CourseResult => ({ ok: false, reason });

/** Đăng ký cấp [cap] (R-LOP-2): cấp nào có bài cũng được ngay, không cần chứng chỉ cấp dưới (V-261). */
export function dangKy(k: KhoaLuu, lessons: readonly string[], cap: number): CourseResult {
  if (!(CAP_KHOA as readonly number[]).includes(cap)) return no('bad');
  if (!coBai(cap)) return no('bien-soan');
  if (dat(k, cap)) return no('dat');
  if (daDangKy(k, lessons).has(cap)) return no('da-dang-ky');
  return { ok: true, khoa: { ...k, registered: [...k.registered, cap].sort((a, b) => a - b) }, amount: 0 };
}

/**
 * Học buổi [lessonId] (R-LOP-3): cấp đã đăng ký (hoặc có chứng chỉ); buổi phải là buổi kế hoặc đã học. Được → `lesson` = bài
 * mới học (người gọi ghi bài + từ, +10 — R-TIEN-2) hay không có (xem lại, 0). Khoá đã lưu không đổi.
 */
export function hocBuoi(k: KhoaLuu, lessons: readonly string[], lessonId: string, learnCoins: number): CourseResult {
  const cap = capCuaBai(lessonId);
  if (cap < 0 || !buoiCua(cap).some((b) => b.id === lessonId)) return no('bad');
  if (lessons.includes(lessonId)) return { ok: true, khoa: k, amount: 0 };
  const hasCert = dat(k, cap);
  if (!hasCert && !daDangKy(k, lessons).has(cap)) return no('chua-dang-ky');
  const xong = xongCua(k, cap, lessons);
  const next = buoiCua(cap).find((b) => !xong.has(b.id));
  if (!hasCert && next?.id !== lessonId) return no('chua-den');
  return { ok: true, khoa: k, amount: learnCoins, lesson: lessonId };
}

/**
 * Nộp bài kiểm tra cấp [cap] (R-LOP-4/5): [correct] câu đúng / [total] (phải = 30). Thi thường cần đăng ký + đủ buổi; [vuot]
 * ("Thi ngay" — tên trên cầu nối giữ `vuot`) thì không. Trượt hôm nay → thi lại từ ngày sau. Đạt → chứng chỉ + 50.
 */
export function nopThi(k: KhoaLuu, lessons: readonly string[], a: { cap: number; correct: number; total: number; vuot?: boolean }, today: number): CourseResult {
  const { cap, correct, total } = a;
  if (!(CAP_KHOA as readonly number[]).includes(cap) || total !== SO_CAU_THI || !Number.isInteger(correct) || correct < 0 || correct > total) return no('bad');
  if (!coBai(cap)) return no('bien-soan');
  if (dat(k, cap)) return no('dat');
  if (!a.vuot) {
    const v = courseState(k, lessons, today).find((c) => c.cap === cap);
    if (v?.status !== 'cho-thi') return no(v?.registered ? 'chua-xong' : 'chua-dang-ky');
  }
  if (!toiNgay(k, cap, today)) return no('chua-den-ngay');
  const t = thiCua(k, cap);
  const passed = correct >= DIEM_DAT;
  const next: ThiCap = { passDay: passed ? today : -1, best: Math.max(t.best, correct), failDay: passed ? t.failDay : today };
  return { ok: true, khoa: { ...k, exams: { ...k.exams, [String(cap)]: next } }, amount: passed ? THUONG_CHUNG_CHI : 0, passed };
}

/** Một thao tác khoá học (như `courseAct` của Dart); [learnCoins] = thưởng 1 bài mới (R-TIEN-2). */
export function applyCourseAct(k: KhoaLuu, lessons: readonly string[], a: CourseAct, today: number, learnCoins: number): CourseResult {
  switch (a.act) {
    case 'dang-ky':
      return dangKy(k, lessons, a.cap);
    case 'hoc-buoi':
      return hocBuoi(k, lessons, a.lesson, learnCoins);
    case 'thi':
      return nopThi(k, lessons, a, today);
    case 'tro':
      return choiTro(k, lessons, a.lesson, a.game);
    case 'thu-thach':
      return nopThuThach(k, lessons, a);
    default:
      return no('bad');
  }
}

/* ---------- đọc dữ liệu (lưu / cầu nối) ---------- */

const int = (v: unknown, d: number): number => (typeof v === 'number' && Number.isInteger(v) ? v : d);

/** Đọc khoá học đã lưu / Flutter gửi; hỏng / lạ → chưa đăng ký, chưa thi (R-LOP-6). */
export function parseKhoa(v: unknown): KhoaLuu {
  if (!v || typeof v !== 'object' || Array.isArray(v)) return freshKhoa();
  const o = v as Record<string, unknown>;
  const registered = Array.isArray(o.registered)
    ? [...new Set(o.registered.filter((c): c is number => typeof c === 'number' && coBai(c)))].sort((a, b) => a - b)
    : [];
  const exams: Record<string, ThiCap> = {};
  if (o.exams && typeof o.exams === 'object' && !Array.isArray(o.exams)) {
    for (const [cap, e] of Object.entries(o.exams as Record<string, unknown>)) {
      if (!coBai(Number(cap)) || !e || typeof e !== 'object') continue;
      const x = e as Record<string, unknown>;
      exams[cap] = { passDay: int(x.passDay, -1), best: Math.min(SO_CAU_THI, Math.max(0, int(x.best, 0))), failDay: int(x.failDay, -1) };
    }
  }
  const vong = (id: unknown): id is string => typeof id === 'string' && id.startsWith('h') && coVongHoc(capCuaBai(id));
  const stamps = Array.isArray(o.stamps) ? [...new Set(o.stamps.filter(vong))] : [];
  const played: Record<string, string[]> = {};
  if (o.played && typeof o.played === 'object' && !Array.isArray(o.played)) {
    for (const [id, g] of Object.entries(o.played as Record<string, unknown>)) {
      if (!vong(id) || !Array.isArray(g)) continue;
      const ds = [...new Set(g.filter((x): x is string => (VONG_TRO as readonly unknown[]).includes(x)))];
      if (ds.length) played[id] = ds;
    }
  }
  return { registered, exams, ...(stamps.length ? { stamps } : {}), ...(Object.keys(played).length ? { played } : {}) };
}

/** Câu trả lời `courseAct` của Flutter; sai dạng → `null`. */
export function parseCourseReply(v: unknown): (CourseResult & { balance: number }) | null {
  if (!v || typeof v !== 'object') return null;
  const o = v as Record<string, unknown>;
  if (typeof o.balance !== 'number') return null;
  if (o.ok === true) {
    return {
      ok: true,
      khoa: parseKhoa(o.course),
      amount: int(o.amount, 0),
      ...(typeof o.lesson === 'string' ? { lesson: o.lesson } : {}),
      ...(typeof o.passed === 'boolean' ? { passed: o.passed } : {}),
      ...(typeof o.stamp === 'string' ? { stamp: o.stamp } : {}),
      balance: o.balance,
    };
  }
  return { ok: false, reason: (typeof o.reason === 'string' ? o.reason : 'bad') as CourseError, balance: o.balance };
}
