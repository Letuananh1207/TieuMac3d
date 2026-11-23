/**
 * Bài kiểm tra cuối cấp của lớp học (R-LOP-4): 30 câu, mỗi câu một từ khác nhau của cấp, dạng câu trộn đều (R-TU-2 — bộ dựng
 * câu `tuVung/cauHoi.ts`), chấm đạt ≥ 24. Câu dựng ở trang (dữ liệu từ một nguồn ở web), màn kiểm tra hiện + chấm, Flutter ghi
 * kết quả (`courseAct` `thi`). Thuần — không three, không DOM.
 */
import { buoiCua, DIEM_DAT, SO_CAU_THI } from './lopHoc';
import { seededRng } from './mang';
import { CAU_NGHE, cauHoi, type CauHoi, type DangCau } from './tuVung/cauHoi';
import { TU_VUNG, type Tu } from './tuVung/tu';
import { KHOA_BO_THU, tuCuaBuoi } from './boThu/buoi';
import { deThiBo } from './boThu/cauHoiBo';
import { TU_BO } from './boThu/boThu';

/** Một câu bài kiểm tra: từ được hỏi + câu (dạng, 4 phương án, đáp án). */
export interface CauThi extends CauHoi {
  word: Tu;
}

/** Dạng câu xoay vòng (R-LOP-4): a · c · d · b; câu nghe chưa có giao diện (`CAU_NGHE`) → câu chữ cùng loại đáp án. */
const DANG_THI: readonly DangCau[] = ['chu-nghia', 'chu-pinyin', 'nghia-chu', 'nghe-nghia'];
const doiNghe = (k: DangCau): DangCau => (CAU_NGHE ? k : k === 'nghe-nghia' ? 'chu-nghia' : k === 'nghe-chu' ? 'nghia-chu' : k);

function xao<T>(a: readonly T[], rand: () => number): T[] {
  const out = [...a];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/** Mọi từ của cấp [cap] theo giáo trình. */
export const tuCuaCap = (cap: number): Tu[] => buoiCua(cap).flatMap(tuCuaBuoi);

/**
 * 30 câu cho cấp [cap] (R-LOP-4) — cùng [seed] ra cùng đề (trang gửi đề cho màn; thi lại hôm khác đổi hạt). Cấp chưa có bài
 * → rỗng. Nhiễu ưu tiên từ cùng cấp (đưa cả cấp vào "đã học" của R-TU-2).
 */
export function examQuestions(cap: number, seed: number, pool: readonly Tu[] = TU_VUNG): CauThi[] {
  const words = tuCuaCap(cap);
  if (!words.length) return [];
  const rand = seededRng(seed);
  if (cap === KHOA_BO_THU) return deThiBo(SO_CAU_THI, rand, TU_BO).map(({ word, q }) => ({ word, ...q })); // 5 dạng câu bộ thủ (R-TU-2)
  const ids = words.map((t) => t.id);
  const chon = xao(words, rand).slice(0, SO_CAU_THI);
  const dang = xao(chon.map((_, i) => DANG_THI[i % DANG_THI.length]), rand);
  return chon.map((word, i) => ({ word, ...cauHoi(doiNghe(dang[i]), word, ids, pool, rand) }));
}

/* ---------- làm bài (trên bảng đen — thiết kế 2026-11-22.25, V-243): chọn chỉ đánh dấu, chấm khi nộp ---------- */

/** Bài đang làm: đề, phương án đã chọn từng câu (−1 = chưa), câu đang xem; `nop` = bảng đang hỏi "Nộp bài?". */
export interface ExamRun {
  cap: number;
  vuot: boolean;
  qs: CauThi[];
  answers: number[];
  at: number;
  nop: boolean;
}

export const batDauThi = (cap: number, vuot: boolean, qs: CauThi[]): ExamRun => ({ cap, vuot, qs, answers: qs.map(() => -1), at: 0, nop: false });

/** Câu cuối → bảng hỏi "Nộp bài? Đã làm x / 30" (ô Xem lại · Nộp bài). */
export const hoiNop = (r: ExamRun): ExamRun => ({ ...r, nop: true });
/** "Xem lại" → về câu đang xem. */
export const xemLai = (r: ExamRun): ExamRun => ({ ...r, nop: false });

/** Chọn / đổi phương án câu đang xem — **không báo đúng sai** (R-LOP-4). */
export function chonThi(r: ExamRun, i: number): ExamRun {
  if (r.nop || i < 0 || i >= (r.qs[r.at]?.options.length ?? 0)) return r;
  const answers = [...r.answers];
  answers[r.at] = i;
  return { ...r, answers };
}

/** Sang câu trước / sau (kẹp trong đề). */
export const sangCau = (r: ExamRun, d: -1 | 1): ExamRun => (r.nop ? r : { ...r, at: Math.max(0, Math.min(r.qs.length - 1, r.at + d)) });

/** Số câu đã chọn phương án. */
export const soDaLam = (r: ExamRun): number => r.answers.filter((a) => a >= 0).length;

/** Câu đang xem là câu cuối (nút "Nộp bài"). */
export const cauCuoi = (r: ExamRun): boolean => r.at >= r.qs.length - 1;

/** Từ làm sai (kể cả bỏ trống) sau khi nộp — trang kết quả "Từ làm sai (n)". */
export const tuLamSai = (r: ExamRun): Tu[] => r.qs.filter((q, i) => r.answers[i] !== q.answer).map((q) => q.word);

/** Chấm (R-LOP-4): [answers][i] = chỉ số phương án đã chọn câu i (thiếu / −1 = bỏ trống, tính sai). */
export function gradeExam(qs: readonly CauHoi[], answers: readonly number[]): { correct: number; total: number; passed: boolean } {
  const correct = qs.filter((q, i) => answers[i] === q.answer).length;
  return { correct, total: qs.length, passed: qs.length === SO_CAU_THI && correct >= DIEM_DAT };
}
