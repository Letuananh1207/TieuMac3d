import { describe, expect, test } from 'vitest';
import { batDauBuoi, cauNhanhSau, chonNhanh, latTu, soDungNhanh, type BuoiRun } from './lopHocBuoi';
import { seededRng } from './mang';
import { BAI_HOC } from './tuVung/bai';

const bai = BAI_HOC[0]; // Chào hỏi — 6 từ
const moi = (): BuoiRun => batDauBuoi(bai, 1, 25, seededRng(7));
const toi = (r: BuoiRun, n: number): BuoiRun => (n <= 0 ? r : toi(latTu(r, 1), n - 1));

describe('R-HANH-3 / R-LOP-3: buổi học = trang từ → câu nhanh → cuối buổi', () => {
  test('mở buổi: trang từ đầu, mỗi từ một trang; câu nhanh mỗi từ 1 câu, dạng a / d xen kẽ, 4 phương án', () => {
    const r = moi();
    expect(r.phase).toBe('tu');
    expect(r.page).toBe(0);
    expect(r.words.map((t) => t.id)).toEqual([...bai.tu]);
    expect(r.quiz).toHaveLength(bai.tu.length);
    expect(r.quiz.map((q) => q.kind).slice(0, 4)).toEqual(['chu-nghia', 'nghia-chu', 'chu-nghia', 'nghia-chu']);
    for (const q of r.quiz) expect(q.options).toHaveLength(4);
  });

  test('lật: không lùi trước trang đầu; qua trang cuối → câu nhanh', () => {
    const r = moi();
    expect(latTu(r, -1)).toBe(r);
    const cuoi = toi(r, bai.tu.length - 1);
    expect(cuoi.page).toBe(bai.tu.length - 1);
    expect(latTu(latTu(cuoi, -1), 1).page).toBe(bai.tu.length - 1);
    expect(latTu(cuoi, 1).phase).toBe('cau');
  });

  test('câu nhanh chấm tại chỗ: chọn rồi không đổi; chưa chọn không sang câu sau; hết câu → cuối buổi, đếm câu đúng', () => {
    let r = toi(moi(), bai.tu.length);
    expect(cauNhanhSau(r)).toBe(r);
    for (let i = 0; i < r.quiz.length; i++) {
      const q = r.quiz[r.at];
      const pick = i === 0 ? (q.answer + 1) % 4 : q.answer;
      r = chonNhanh(r, pick);
      expect(chonNhanh(r, q.answer)).toBe(r);
      r = cauNhanhSau(r);
    }
    expect(r.phase).toBe('xong');
    expect(soDungNhanh(r)).toBe(bai.tu.length - 1);
  });
});
