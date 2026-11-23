/**
 * Cầu nối lớp học (docs/bridge.md `getCourse`, `courseAct`, `openCourse` — R-LOP-2…6). Flutter là nguồn thật (lưu + thưởng —
 * `app/lib/journey/course.dart`); không có Flutter → người gọi dùng ví thử (`zones/walletRules.ts` `courseTrialAct` — R-LOP-7).
 */
import { hasFlutter, type SceneEvent } from './flutterBridge';
import type { CauThi } from '../zones/lopHocThi';
import { parseCourseReply, parseKhoa, type CapView, type CourseAct, type KhoaLuu } from '../zones/lopHoc';
import type { BaiHoc } from '../zones/tuVung/bai';
import { tuCuaBuoi } from '../zones/boThu/buoi';

const HANDLER = 'sceneEvent';

const host = () => {
  const h = window.flutter_inappwebview;
  return h && typeof h.callHandler === 'function' ? h : null;
};

/** Câu trả lời `getCourse`: khoá đã lưu + bài đã học + mã ngày giờ VN của Flutter. */
export interface CourseSnapshot {
  khoa: KhoaLuu;
  lessons: string[];
  today: number;
}

/** Đọc câu trả lời `getCourse`; sai dạng → `null`. */
export function parseCourseSnapshot(v: unknown): CourseSnapshot | null {
  if (!v || typeof v !== 'object' || !('course' in v)) return null;
  const o = v as Record<string, unknown>;
  if (typeof o.today !== 'number') return null;
  const lessons = Array.isArray(o.lessons) ? o.lessons.filter((x): x is string => typeof x === 'string') : [];
  return { khoa: parseKhoa(o.course), lessons, today: o.today };
}

/** Hỏi Flutter khoá học đã lưu (`getCourse`). `null` = không có Flutter / lỗi / bản cũ → trang dùng ví thử hoặc chỉ xem. */
export async function getCourse(): Promise<CourseSnapshot | null> {
  if (!(await hasFlutter())) return null;
  try {
    return parseCourseSnapshot(await host()?.callHandler(HANDLER, { type: 'getCourse', payload: {} } satisfies SceneEvent));
  } catch {
    return null;
  }
}

/** Một thao tác khoá học (`courseAct`): Flutter tính theo `course.dart` và ghi ngay. `null` = không có Flutter / lỗi / bản cũ. */
export async function courseAct(a: CourseAct): Promise<ReturnType<typeof parseCourseReply>> {
  const h = host();
  if (!h) return null;
  try {
    return parseCourseReply(await h.callHandler(HANDLER, { type: 'courseAct', payload: a } satisfies SceneEvent));
  } catch {
    return null;
  }
}

/** Màn lớp học cần mở: chọn cấp (C1) · lộ trình một cấp (C2) · bài kiểm tra (C4). */
export type CourseView = 'chon-cap' | 'lo-trinh' | 'thi';

/** Một cấp gửi sang Flutter (`CapView`, buổi kế = mã bài). */
export function levelWire(v: CapView): Record<string, unknown> {
  const { next, ...rest } = v;
  return { ...rest, next: next ? next.lesson.id : null };
}

/** Payload `openCourse` (docs/bridge.md). [sessions] = buổi của cấp [cap] (lộ trình); [exam] = đề (bài kiểm tra). */
export function coursePayload(
  view: CourseView,
  levels: readonly CapView[],
  opts: { cap?: number; region?: string; sessions?: readonly BaiHoc[]; exam?: { cap: number; vuot: boolean; questions: readonly CauThi[] } } = {},
): Record<string, unknown> {
  const total = opts.sessions?.length ?? 0;
  return {
    view,
    teacher: 'Mặc Ông',
    ...(opts.cap !== undefined ? { cap: opts.cap } : {}),
    ...(opts.region ? { region: opts.region } : {}),
    levels: levels.map(levelWire),
    ...(opts.sessions ? { sessions: opts.sessions.map((b, i) => ({ id: b.id, title: b.ten, index: i + 1, total, words: tuCuaBuoi(b) })) } : {}),
    ...(opts.exam ? { exam: { ...opts.exam, questions: [...opts.exam.questions] } } : {}),
  };
}

/** Nhờ Flutter mở màn lớp học (`openCourse`). `true` = đã mở (trang ngừng vẽ, chờ `resume`, rồi hỏi lại `getCourse`). */
export async function openCourse(payload: Record<string, unknown>): Promise<boolean> {
  const h = host();
  if (!h) return false;
  try {
    return (await h.callHandler(HANDLER, { type: 'openCourse', payload } satisfies SceneEvent)) === true;
  } catch {
    return false;
  }
}
