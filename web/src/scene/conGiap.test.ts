import { describe, expect, it } from 'vitest';
import { conGiapHinh, conGiapUrl, nhipNho, quangAlpha } from './conGiap';

describe('R-HUD-6 con giáp trên đỉnh nhật quỹ', () => {
  it('chọn đúng con giáp Việt Nam theo chỉ số canh giờ (0 = Tý … 11 = Hợi)', () => {
    expect([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map(conGiapHinh)).toEqual([
      'cg-ty', 'cg-suu', 'cg-dan', 'cg-mao', 'cg-thin', 'cg-ty-ran', 'cg-ngo', 'cg-mui', 'cg-than', 'cg-dau', 'cg-tuat', 'cg-hoi',
    ]);
  });

  it('Mão là mèo (cg-mao), Tỵ không trùng Tý', () => {
    expect(conGiapHinh(3)).toBe('cg-mao');
    expect(conGiapHinh(5)).not.toBe(conGiapHinh(0));
  });

  it('chỉ số ngoài 0…11 vòng lại', () => {
    expect(conGiapHinh(-1)).toBe('cg-hoi');
    expect(conGiapHinh(12)).toBe('cg-ty');
    expect(conGiapHinh(25)).toBe('cg-suu');
  });

  it('đường dẫn ảnh tương đối, không mạng', () => {
    expect(conGiapUrl(9, 256)).toBe('./hinh/cg-dau@256.webp');
    expect(conGiapUrl(9, 256)).not.toMatch(/^https?:/);
  });

  it('nhấp nhô: sin trong ±biên độ, chu kỳ ≤ 0 đứng yên', () => {
    expect(nhipNho(0, 0.1, 3)).toBeCloseTo(0);
    expect(nhipNho(0.75, 0.1, 3)).toBeCloseTo(0.1);
    expect(nhipNho(2.25, 0.1, 3)).toBeCloseTo(-0.1);
    expect(nhipNho(1, 0.1, 0)).toBe(0);
  });
});

describe('quangAlpha (quầng sẫm ban ngày sau con giáp)', () => {
  const n = 32;
  const a = quangAlpha(n);
  const at = (x: number, y: number): number => a[(y * n + x) * 4 + 3];
  it('đậm ở tâm, 0 ở góc và mép, giảm dần ra ngoài', () => {
    expect(a.length).toBe(n * n * 4);
    expect(at(16, 16)).toBeGreaterThan(240);
    expect(at(0, 0)).toBe(0);
    expect(at(0, 16)).toBeLessThan(10);
    const ray = [16, 20, 24, 28, 31].map((x) => at(x, 16));
    for (let i = 1; i < ray.length; i++) expect(ray[i]).toBeLessThanOrEqual(ray[i - 1]);
  });
  it('màu trắng (màu thật từ vật liệu)', () => {
    expect([a[0], a[1], a[2]]).toEqual([255, 255, 255]);
  });
});
