import { describe, expect, test } from 'vitest';
import { dangCoAm } from './tuVung/cauHoi';
import { batDauThi, cauCuoi, chonThi, examQuestions, gradeExam, sangCau, soDaLam, tuCuaCap, tuLamSai } from './lopHocThi';

describe('R-LOP-4: đề 30 câu', () => {
  test('30 từ khác nhau, đều của cấp; mỗi câu 4 phương án, đúng 1', () => {
    for (const cap of [1, 2]) {
      const qs = examQuestions(cap, 42);
      expect(qs).toHaveLength(30);
      expect(new Set(qs.map((q) => q.word.id)).size).toBe(30);
    expect(qs.every((q) => tuCuaCap(cap).includes(q.word))).toBe(true); // từ của các bài khoá cấp (giáo trình cũ — cấp 3.0 của từ có thể khác, V-261)
      for (const q of qs) {
        expect(new Set(q.options).size).toBe(4);
        expect(q.answer).toBeGreaterThanOrEqual(0);
        expect(q.answer).toBeLessThan(4);
      }
    }
    expect(tuCuaCap(1)).toHaveLength(500); // toàn bộ từ HSK 3.0 cấp 1 (V-353)
  });

  test('dạng câu trộn đều a · c · d · b · e; câu nghe chỉ với từ có âm (thiết kế 2026-12-02.3)', () => {
    const qs = examQuestions(1, 7);
    const dem = new Map<string, number>();
    for (const q of qs) dem.set(q.kind, (dem.get(q.kind) ?? 0) + 1);
    expect([...dem.keys()].sort()).toEqual(['chu-nghia', 'chu-pinyin', 'nghe-chu', 'nghe-nghia', 'nghia-chu']);
    expect(dem.get('chu-pinyin')).toBe(6);
    for (const q of qs) if (q.kind === 'nghe-nghia' || q.kind === 'nghe-chu') expect(q.word.am, q.word.id).toBe(true);
  });

  test('từ chưa có âm → câu nghe đổi sang câu chữ (b → a, e → d)', () => {
    expect(dangCoAm('nghe-nghia', { am: false })).toBe('chu-nghia');
    expect(dangCoAm('nghe-chu', { am: false })).toBe('nghia-chu');
    expect(dangCoAm('nghe-chu', { am: true })).toBe('nghe-chu');
    expect(dangCoAm('chu-pinyin', { am: false })).toBe('chu-pinyin');
  });

  test('cùng hạt cùng đề; khác hạt khác đề; cấp chưa có bài → rỗng', () => {
    const a = examQuestions(1, 3), b = examQuestions(1, 3), c = examQuestions(1, 4);
    expect(a.map((q) => [q.word.id, q.kind, q.answer])).toEqual(b.map((q) => [q.word.id, q.kind, q.answer]));
    expect(a.map((q) => q.word.id)).not.toEqual(c.map((q) => q.word.id));
    expect(examQuestions(3, 1)).toEqual([]);
  });

  test('chấm: đạt khi đúng ≥ 24; bỏ trống tính sai', () => {
    const qs = examQuestions(1, 9);
    const right = qs.map((q) => q.answer);
    expect(gradeExam(qs, right)).toEqual({ correct: 30, total: 30, passed: true });
    const sai = (n: number) => right.map((a, i) => (i < n ? (a + 1) % 4 : a));
    expect(gradeExam(qs, sai(6))).toEqual({ correct: 24, total: 30, passed: true });
    expect(gradeExam(qs, sai(7))).toEqual({ correct: 23, total: 30, passed: false });
    expect(gradeExam(qs, right.slice(0, 23))).toMatchObject({ correct: 23, passed: false });
  });
});

describe('R-LOP-4: làm bài — chấm khi nộp (thiết kế 2026-11-22.19)', () => {
  test('chọn chỉ đánh dấu, đổi được; câu trước / sau kẹp trong đề; đếm câu đã làm; câu 30 là câu cuối', () => {
    const qs = examQuestions(1, 9);
    let r = batDauThi(1, false, qs);
    expect(soDaLam(r)).toBe(0);
    r = chonThi(r, 2);
    r = chonThi(r, 1);
    expect(r.answers[0]).toBe(1);
    expect(soDaLam(r)).toBe(1);
    expect(sangCau(r, -1).at).toBe(0);
    expect(cauCuoi(r)).toBe(false);
    for (let i = 0; i < 40; i++) r = sangCau(r, 1);
    expect(r.at).toBe(29);
    expect(cauCuoi(r)).toBe(true);
    expect(chonThi(r, 7)).toBe(r);
  });

  test('nộp: điểm = câu đúng, bỏ trống tính sai; từ làm sai liệt kê đủ', () => {
    const qs = examQuestions(1, 3);
    let r = batDauThi(1, true, qs);
    for (let i = 0; i < 30; i++) {
      if (i >= 25) r = chonThi(r, (qs[i].answer + 1) % 4);
      else if (i < 24) r = chonThi(r, qs[i].answer);
      r = sangCau(r, 1);
    }
    expect(gradeExam(r.qs, r.answers)).toEqual({ correct: 24, total: 30, passed: true });
    expect(tuLamSai(r).map((t) => t.id)).toEqual(qs.slice(24).map((q) => q.word.id));
  });
});
