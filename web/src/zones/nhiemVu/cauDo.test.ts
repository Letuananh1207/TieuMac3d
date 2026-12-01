import { describe, expect, it } from 'vitest';
import { taoCauDo } from './cauDo';

/** Số ngẫu nhiên cố định (LCG) để test lặp lại được. */
function lcg(seed: number): () => number {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}

describe('câu đố trong thoại', () => {
  it('R-NHIEM-7: 3 lựa chọn khác nhau, đúng 1, từ trong nhóm; không hỏi lại từ vừa hỏi', () => {
    const rand = lcg(7);
    const nhom = ['一', '二', '三', '四', '五'];
    const hoi = new Set<string>();
    for (let i = 0; i < 5; i++) {
      const c = taoCauDo(1, nhom, new Set(), hoi, rand);
      if (!c) throw new Error('không có câu');
      expect(c.chon).toHaveLength(3);
      expect(new Set(c.chon).size).toBe(3);
      expect(nhom).toContain(c.tu.id);
      expect(hoi.has(c.tu.id)).toBe(false);
      hoi.add(c.tu.id);
      expect(c.chon[c.dung]).toBe(c.hoi.startsWith('Chữ') ? c.tu.meaning : c.tu.han);
    }
  });

  it('R-NHIEM-7: bộ thủ (cấp 0) có câu; cấp chưa có dữ liệu → null', () => {
    expect(taoCauDo(0, undefined, new Set(), new Set(), lcg(3))?.chon).toHaveLength(3);
    expect(taoCauDo(6, undefined, new Set(), new Set(), lcg(3))).toBeNull();
  });
});
