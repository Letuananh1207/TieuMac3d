import { describe, expect, test } from 'vitest';
import { examQuestions, gradeExam, tuCuaCap } from './lopHocThi';
import { CAU_NGHE } from './tuVung/cauHoi';

describe('R-LOP-4: đề 30 câu', () => {
  test('30 từ khác nhau, đều của cấp; mỗi câu 4 phương án, đúng 1', () => {
    for (const cap of [1, 2]) {
      const qs = examQuestions(cap, 42);
      expect(qs).toHaveLength(30);
      expect(new Set(qs.map((q) => q.word.id)).size).toBe(30);
      expect(qs.every((q) => q.word.cap === cap)).toBe(true);
      for (const q of qs) {
        expect(new Set(q.options).size).toBe(4);
        expect(q.answer).toBeGreaterThanOrEqual(0);
        expect(q.answer).toBeLessThan(4);
      }
    }
    expect(tuCuaCap(1)).toHaveLength(152);
  });

  test('dạng câu trộn đều; câu nghe chưa có giao diện → câu chữ', () => {
    const qs = examQuestions(1, 7);
    const dem = new Map<string, number>();
    for (const q of qs) dem.set(q.kind, (dem.get(q.kind) ?? 0) + 1);
    if (!CAU_NGHE) expect([...dem.keys()].sort()).toEqual(['chu-nghia', 'chu-pinyin', 'nghia-chu']);
    expect(dem.get('chu-pinyin')).toBeGreaterThanOrEqual(7);
    expect(dem.get('nghia-chu')).toBeGreaterThanOrEqual(7);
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
