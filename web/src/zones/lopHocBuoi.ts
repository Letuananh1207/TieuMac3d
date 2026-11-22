/**
 * Một buổi học của lớp (R-LOP-3, màn bài từ R-HANH-3 — thiết kế 2026-11-22.19 khung trang từ Sổ từ): lật trang từng từ → câu
 * nhanh mỗi từ 1 câu (dạng a chữ → nghĩa hoặc d nghĩa → chữ, xen kẽ — R-TU-2), **chấm tại chỗ** → cuối buổi. Đóng giữa buổi →
 * chưa học (người gọi không gửi gì). Thuần — không three, không DOM; dựng ở `ui/lopHocBuoi.ts`.
 */
import { cauHoi, type CauHoi, type DangCau } from './tuVung/cauHoi';
import type { BaiHoc } from './tuVung/bai';
import { TU_VUNG, tuCuaBai, type Tu } from './tuVung/tu';

/** Đang ở: trang từ · câu nhanh · cuối buổi. */
export type PhaseBuoi = 'tu' | 'cau' | 'xong';

export interface BuoiRun {
  lesson: BaiHoc;
  /** buổi thứ mấy của cấp / số buổi của cấp */
  index: number;
  total: number;
  words: Tu[];
  phase: PhaseBuoi;
  /** trang từ đang xem (0…k−1) */
  page: number;
  quiz: CauHoi[];
  /** câu nhanh đang làm */
  at: number;
  /** phương án đã chọn từng câu (−1 = chưa) */
  picked: number[];
}

/** Dạng câu nhanh xen kẽ a · d (R-HANH-3). */
const DANG_NHANH: readonly DangCau[] = ['chu-nghia', 'nghia-chu'];

/** Câu nhanh cho các từ của buổi: nhiễu ưu tiên từ cùng buổi (đưa cả buổi vào "đã học" của R-TU-2). */
export function cauNhanh(words: readonly Tu[], rand: () => number = Math.random, pool: readonly Tu[] = TU_VUNG): CauHoi[] {
  const ids = words.map((t) => t.id);
  return words.map((t, i) => cauHoi(DANG_NHANH[i % DANG_NHANH.length], t, ids, pool, rand));
}

/** Mở buổi [index] / [total] của bài [lesson]. */
export function batDauBuoi(lesson: BaiHoc, index: number, total: number, rand: () => number = Math.random): BuoiRun {
  const words = tuCuaBai(lesson);
  const quiz = cauNhanh(words, rand);
  return { lesson, index, total, words, phase: 'tu', page: 0, quiz, at: 0, picked: quiz.map(() => -1) };
}

/** Lật trang từ: trước / sau; qua trang cuối → câu nhanh. Ngoài trang từ → giữ nguyên. */
export function latTu(r: BuoiRun, d: -1 | 1): BuoiRun {
  if (r.phase !== 'tu') return r;
  const page = r.page + d;
  if (page < 0) return r;
  if (page >= r.words.length) return { ...r, phase: r.quiz.length ? 'cau' : 'xong', at: 0 };
  return { ...r, page };
}

/** Chọn phương án [i] câu đang làm — chấm tại chỗ, chọn rồi không đổi. */
export function chonNhanh(r: BuoiRun, i: number): BuoiRun {
  if (r.phase !== 'cau' || r.picked[r.at] >= 0 || i < 0 || i >= (r.quiz[r.at]?.options.length ?? 0)) return r;
  const picked = [...r.picked];
  picked[r.at] = i;
  return { ...r, picked };
}

/** Sang câu sau (đã chọn); hết câu → cuối buổi. */
export function cauNhanhSau(r: BuoiRun): BuoiRun {
  if (r.phase !== 'cau' || r.picked[r.at] < 0) return r;
  return r.at + 1 >= r.quiz.length ? { ...r, phase: 'xong' } : { ...r, at: r.at + 1 };
}

/** Số câu nhanh đúng. */
export const soDungNhanh = (r: BuoiRun): number => r.quiz.filter((q, i) => r.picked[i] === q.answer).length;
