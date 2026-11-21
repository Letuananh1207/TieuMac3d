import { describe, expect, it } from 'vitest';
import { huongVuot, phimLat } from './latTrang';

describe('R-DIEU-9 / R-VAT-6: lật trang bằng ← / → và vuốt ngang', () => {
  it('← trang trước, → trang sau, phím khác không phải lật', () => {
    expect(phimLat('ArrowLeft')).toBe(-1);
    expect(phimLat('ArrowRight')).toBe(1);
    expect(['arrowup', 'a', 'd', 'enter', 'pagedown'].map(phimLat)).toEqual([0, 0, 0, 0, 0]);
  });

  it('vuốt trái = trang sau, vuốt phải = trang trước; cần ≥ 40 px', () => {
    expect(huongVuot(-60, 5)).toBe(1);
    expect(huongVuot(60, -5)).toBe(-1);
    expect(huongVuot(-39, 0)).toBe(0);
    expect(huongVuot(-40, 0)).toBe(1);
  });

  it('vuốt chéo dọc trội hơn ngang (cuộn dọc) không lật', () => {
    expect(huongVuot(-50, 80)).toBe(0);
    expect(huongVuot(50, -50)).toBe(0);
    expect(huongVuot(-70, 30)).toBe(1);
  });
});
