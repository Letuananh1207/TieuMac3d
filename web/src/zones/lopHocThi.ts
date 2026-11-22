/**
 * Bài kiểm tra cuối cấp của lớp học (R-LOP-4): 30 câu, mỗi câu một từ khác nhau của cấp, dạng câu trộn đều (R-TU-2 — bộ dựng
 * câu `tuVung/cauHoi.ts`), chấm đạt ≥ 24. Câu dựng ở trang (dữ liệu từ một nguồn ở web), màn kiểm tra hiện + chấm, Flutter ghi
 * kết quả (`courseAct` `thi`). Thuần — không three, không DOM.
 */
import { buoiCua, DIEM_DAT, SO_CAU_THI } from './lopHoc';
import { seededRng } from './mang';
import { CAU_NGHE, cauHoi, type CauHoi, type DangCau } from './tuVung/cauHoi';
import { TU_VUNG, tuCuaBai, type Tu } from './tuVung/tu';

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
export const tuCuaCap = (cap: number): Tu[] => buoiCua(cap).flatMap(tuCuaBai);

/**
 * 30 câu cho cấp [cap] (R-LOP-4) — cùng [seed] ra cùng đề (trang gửi đề cho màn; thi lại hôm khác đổi hạt). Cấp chưa có bài
 * → rỗng. Nhiễu ưu tiên từ cùng cấp (đưa cả cấp vào "đã học" của R-TU-2).
 */
export function examQuestions(cap: number, seed: number, pool: readonly Tu[] = TU_VUNG): CauThi[] {
  const words = tuCuaCap(cap);
  if (!words.length) return [];
  const rand = seededRng(seed);
  const ids = words.map((t) => t.id);
  const chon = xao(words, rand).slice(0, SO_CAU_THI);
  const dang = xao(chon.map((_, i) => DANG_THI[i % DANG_THI.length]), rand);
  return chon.map((word, i) => ({ word, ...cauHoi(doiNghe(dang[i]), word, ids, pool, rand) }));
}

/** Chấm (R-LOP-4): [answers][i] = chỉ số phương án đã chọn câu i (thiếu / −1 = bỏ trống, tính sai). */
export function gradeExam(qs: readonly CauHoi[], answers: readonly number[]): { correct: number; total: number; passed: boolean } {
  const correct = qs.filter((q, i) => answers[i] === q.answer).length;
  return { correct, total: qs.length, passed: qs.length === SO_CAU_THI && correct >= DIEM_DAT };
}
