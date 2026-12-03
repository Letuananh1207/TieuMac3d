import { describe, expect, it } from 'vitest';
import { chonNutE } from './nutE';

describe('phím E = nút nổi gần nhất (R-DIEU-10)', () => {
  it('không nút nào hiện → null', () => {
    expect(chonNutE([])).toBeNull();
    expect(chonNutE([null, undefined])).toBeNull();
  });

  it('một nút → nút đó', () => {
    expect(chonNutE([null, { id: 'ngoi', khoang: 1.2 }])).toBe('ngoi');
  });

  it('nhiều nút → gần nhất', () => {
    expect(chonNutE([{ id: 'noiChuyen', khoang: 2 }, { id: 'ngoi', khoang: 0.8 }, { id: 'cua', khoang: 3 }])).toBe('ngoi');
    expect(chonNutE([{ id: 'noiChuyen', khoang: 0.5 }, { id: 'ngoi', khoang: 0.8 }])).toBe('noiChuyen');
  });

  it('NPC có dấu "!" / "?" thắng nút gần hơn', () => {
    expect(chonNutE([{ id: 'ngoi', khoang: 0.3 }, { id: 'noiChuyen', khoang: 2.4, dau: true }])).toBe('noiChuyen');
  });

  it('cách gần bằng nhau → Nói chuyện trước, rồi trò, ghế, biển, cổng', () => {
    expect(chonNutE([{ id: 'cua', khoang: 1 }, { id: 'ngoi', khoang: 1.02 }])).toBe('ngoi');
    expect(chonNutE([{ id: 'ngoi', khoang: 1 }, { id: 'noiChuyen', khoang: 1.01 }])).toBe('noiChuyen');
    expect(chonNutE([{ id: 'cachChoi', khoang: 1 }, { id: 'tro', khoang: 1 }])).toBe('tro');
  });
});
