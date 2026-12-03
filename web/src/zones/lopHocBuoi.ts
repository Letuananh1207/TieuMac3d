/**
 * Một buổi giảng của lớp (R-LOP-3, R-LOP-8 — thiết kế 2026-11-22.25, V-243): chạy **liền mạch** theo kịch bản `lopHocGiang.ts` (viết →
 * đọc → giảng → tự sang bước sau), câu hỏi xen sau từ 2, 4, 6 **chờ người học chọn** trên bảng (đúng → khen; sai → giảng lại đáp án
 * rồi đi tiếp, không chọn lại), "Nghe lại" về đầu từ / đề đang giảng, hết buổi chờ học tiếp / đứng dậy. Đồng hồ + âm do người ghép
 * (`web/src/buoiGiang.ts`): bước hiện xong thì gọi `tienBuoc`. Dừng giữa buổi → chưa học (người gọi không gửi gì). Thuần — không
 * three, không DOM.
 */
import { buocDapAn, buoiThu, dangHoi, docDe, DANG_HOI, kichBan, SAU_TU, type Buoc } from './lopHocGiang';
import { cauHoi, laCauNghe, type CauHoi } from './tuVung/cauHoi';
import type { BaiHoc } from './tuVung/bai';
import { TU_VUNG, type Tu } from './tuVung/tu';
import { KHOA_BO_THU, tuCuaBuoi } from './boThu/buoi';
import { TU_BO, type TuBo } from './boThu/boThu';
import { cauHoiBo } from './boThu/cauHoiBo';

export interface BuoiRun {
  lesson: BaiHoc;
  /** buổi thứ mấy của cấp / số buổi của cấp */
  index: number;
  total: number;
  words: Tu[];
  steps: Buoc[];
  /** bước đang chạy */
  at: number;
  /** lần chạy bước này (Nghe lại cùng bước → tăng, người ghép phát lại âm) */
  lan: number;
  /** câu hỏi xen thứ q (≤ 3) */
  quiz: CauHoi[];
  /** phương án đã chọn từng câu (−1 = chưa) */
  picked: number[];
}

/** Đang ở: mở buổi · giảng từ · câu hỏi · hết buổi. */
export type PhaseBuoi = 'mo' | 'giang' | 'hoi' | 'het';

/** Từ được hỏi ở câu thứ [q]: từ vừa giảng (từ thứ 2, 4, 6). */
export const tuCuaCau = (r: Pick<BuoiRun, 'words'>, q: number): Tu => r.words[SAU_TU[q] - 1];

/** Mở buổi [index] / [total] của bài [lesson]; câu hỏi dựng sẵn (nhiễu ưu tiên từ cùng buổi — R-TU-2). */
export function batDauBuoi(lesson: BaiHoc, index: number, total: number, rand: () => number = Math.random, pool: readonly Tu[] = TU_VUNG): BuoiRun {
  const words = tuCuaBuoi(lesson);
  const ids = words.map((t) => t.id);
  const bo = lesson.cap === KHOA_BO_THU;
  const buoi = buoiThu(lesson);
  const quiz = SAU_TU.filter((n) => n <= words.length).map((n, q) =>
    bo
      ? cauHoiBo(DANG_HOI[q % DANG_HOI.length], words[n - 1] as TuBo, ids, TU_BO, rand)
      : cauHoi(dangHoi(q, buoi, words[n - 1]), words[n - 1], ids, pool, rand),
  );
  return { lesson, index, total, words, steps: kichBan(lesson, words), at: 0, lan: 0, quiz, picked: quiz.map(() => -1) };
}

export const buocDang = (r: BuoiRun): Buoc => r.steps[r.at];

export function phaseBuoi(r: BuoiRun): PhaseBuoi {
  const k = buocDang(r).bang.k;
  return k === 'tu' ? 'giang' : k;
}

/** Bước hiện xong (âm + nghỉ) → bước sau. Bước chờ (câu hỏi chưa chọn, hết buổi) → giữ nguyên. */
export function tienBuoc(r: BuoiRun): BuoiRun {
  const b = buocDang(r);
  if (b.cho || r.at + 1 >= r.steps.length) return r;
  return { ...r, at: r.at + 1, lan: 0 };
}

/** Chọn ô [i] ở câu hỏi đang chờ: ghi phương án, chèn bước khen / giảng lại ngay sau, chạy bước đó. Chọn rồi không đổi. */
export function chonHoi(r: BuoiRun, i: number): BuoiRun {
  const b = buocDang(r);
  if (b.bang.k !== 'hoi' || !b.cho) return r;
  const q = b.bang.q;
  const quiz = r.quiz[q];
  if (!quiz || r.picked[q] >= 0 || i < 0 || i >= quiz.options.length) return r;
  const picked = [...r.picked];
  picked[q] = i;
  const them = buocDapAn(q, tuCuaCau(r, q), i === quiz.answer, quiz.kind);
  const steps = [...r.steps.slice(0, r.at + 1).map((s, j) => (j === r.at ? { ...s, cho: false } : s)), ...them, ...r.steps.slice(r.at + 1)];
  return { ...r, steps, picked, at: r.at + 1, lan: 0 };
}

/**
 * "Nghe lại" (R-LOP-8): đang giảng từ → về đầu lời giảng từ đó (bảng giữ chữ đã viết); đang hỏi → đọc lại đề; đang giảng lại đáp án →
 * nói lại từ đầu phần sửa; mở / hết buổi → nói lại câu đang dở.
 */
export function ngheLai(r: BuoiRun): BuoiRun {
  const b = buocDang(r);
  const bang = b.bang;
  if (bang.k === 'tu') {
    const j = r.steps.findIndex((s) => s.bang.k === 'tu' && s.bang.i === bang.i && !s.viet);
    return { ...r, at: j, lan: r.lan + 1 };
  }
  if (bang.k === 'hoi' && b.cho) {
    const de = docDe(bang.q, tuCuaCau(r, bang.q), r.quiz[bang.q].kind);
    let s0 = r.at;
    while (s0 > 0 && r.steps[s0 - 1].bang.k === 'hoi' && !r.steps[s0 - 1].viet) s0--;
    const steps = [...r.steps.slice(0, s0), ...de, ...r.steps.slice(r.at + 1)];
    return { ...r, steps, at: s0, lan: r.lan + 1 };
  }
  if (bang.k === 'hoi') {
    let s0 = r.at;
    const cung = (s: Buoc) => s.bang.k === 'hoi' && s.bang.q === bang.q && !!s.bang.lai === !!bang.lai && !s.viet && !s.cho;
    while (s0 > 0 && cung(r.steps[s0 - 1])) s0--;
    return { ...r, at: s0, lan: r.lan + 1 };
  }
  return { ...r, lan: r.lan + 1 };
}

/**
 * Câu nghe (b / e) đang chờ trả lời ở bước hiện tại — bảng vẽ loa phấn, HUD "Đang đọc đề" khi âm đang phát (thiết kế 2026-12-02.3).
 */
export function cauNgheDangHoi(r: BuoiRun): boolean {
  const bang = buocDang(r).bang;
  return bang.k === 'hoi' && r.picked[bang.q] < 0 && laCauNghe(r.quiz[bang.q]?.kind ?? 'chu-nghia');
}

/** Câu hỏi đã trả lời đúng. */
export const soDungHoi = (r: BuoiRun): number => r.quiz.filter((q, i) => r.picked[i] === q.answer).length;

/** Dòng trạng thái HUD (chuỗi `lectureHud*`): từ i / k, câu hỏi i / q (đang hỏi / giảng lại), hết buổi. */
export type TrangThaiBuoi =
  | { k: 'mo' }
  | { k: 'giang'; i: number; n: number }
  | { k: 'hoi'; q: number; n: number; lai: boolean }
  | { k: 'het' };

export function trangThaiBuoi(r: BuoiRun): TrangThaiBuoi {
  const bang = buocDang(r).bang;
  if (bang.k === 'tu') return { k: 'giang', i: bang.i + 1, n: r.words.length };
  if (bang.k === 'hoi') return { k: 'hoi', q: bang.q + 1, n: r.quiz.length, lai: r.picked[bang.q] >= 0 };
  return { k: bang.k };
}

/** Từ đã giảng xong trước từ thứ [i] (góc trên phải bảng — tối đa [max] từ gần nhất). */
export const tuDaGiang = (r: Pick<BuoiRun, 'words'>, i: number, max = 2): Tu[] => r.words.slice(Math.max(0, i - max), i);

/**
 * Dòng trạng thái HUD (chuỗi `lectureHud*`): "Từ i / k · đang giảng" (khoá Bộ thủ: "Bộ i / 6 · đang giảng" — `lectureBoThu*`) · "… · đã
 * tạm dừng" · "Câu hỏi i / q · thầy đang hỏi / giảng lại" (câu nghe đang đọc đề [doc]: "· thầy đang đọc đề") · "Hết buổi · thầy hỏi
 * học tiếp".
 */
export function dongHud(r: BuoiRun, dangDung: boolean, doc = false): string {
  const t = trangThaiBuoi(r);
  const dang = dangDung ? 'đã tạm dừng' : 'đang giảng';
  const bo = r.lesson.cap === KHOA_BO_THU;
  if (t.k === 'giang') return `${bo ? 'Bộ' : 'Từ'} ${t.i} / ${t.n} · ${dang}`;
  if (t.k === 'hoi') return `Câu hỏi ${t.q} / ${t.n} · ${t.lai ? 'thầy giảng lại' : doc ? 'thầy đang đọc đề' : 'thầy đang hỏi'}`;
  if (t.k === 'het') return 'Hết buổi · thầy hỏi học tiếp';
  return `${r.words.length} ${bo ? 'bộ' : 'từ'} mới · ${dang}`;
}
