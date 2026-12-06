import { describe, expect, it } from 'vitest';
import { HSK30_1 } from '../sach/hsk30-1';
import { HSK30_2 } from '../sach/hsk30-2';
import { baiHsk12, baiHsk12TheoMa, GIAO_TRINH_HSK1, GIAO_TRINH_HSK2, GIAO_TRINH_HSK12 } from './hsk12';

const HAN = /[\u3400-\u9fff]/;

describe('giáo trình HSK 3.0 cấp 1–2 tự soạn (R-TU-1, R-VONG-1)', () => {
  it('R-TU-1: HSK 1 = 40 bài, HSK 2 = 64 bài, mã h1-01… / h2-01…', () => {
    expect(GIAO_TRINH_HSK1).toHaveLength(40);
    expect(GIAO_TRINH_HSK2).toHaveLength(64);
    GIAO_TRINH_HSK1.forEach((b, i) => expect(b.id).toBe(`h1-${String(i + 1).padStart(2, '0')}`));
    GIAO_TRINH_HSK2.forEach((b, i) => expect(b.id).toBe(`h2-${String(i + 1).padStart(2, '0')}`));
    expect(baiHsk12(1)).toBe(GIAO_TRINH_HSK1);
    expect(baiHsk12(3)).toEqual([]);
    expect(baiHsk12TheoMa('h2-05')?.cap).toBe(2);
  });

  it('R-TU-1: mỗi từ của sổ cấp 1 (500) / cấp 2 (772) thuộc đúng một bài cùng cấp', () => {
    for (const [cap, so, bai] of [
      [1, HSK30_1, GIAO_TRINH_HSK1],
      [2, HSK30_2, GIAO_TRINH_HSK2],
    ] as const) {
      const ds = bai.flatMap((b) => b.tu);
      expect(ds).toHaveLength(so.length);
      expect(new Set(ds)).toEqual(new Set(so.map((r) => r[0])));
      for (const b of bai) expect(b.cap).toBe(cap);
    }
    expect(GIAO_TRINH_HSK12).toHaveLength(104);
  });

  it('R-VONG-1: bài 12–13 từ (đủ ván trò 12 lượt), tên bài chỉ tiếng Việt (R-HUD-4)', () => {
    for (const b of GIAO_TRINH_HSK12) {
      expect(b.tu.length).toBeGreaterThanOrEqual(12);
      expect(b.tu.length).toBeLessThanOrEqual(13);
      expect(b.ten).not.toMatch(HAN);
      expect(b.ten.length).toBeGreaterThan(0);
    }
  });
});
