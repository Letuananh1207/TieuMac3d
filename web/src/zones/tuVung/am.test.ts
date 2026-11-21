import { describe, expect, test } from 'vitest';
import { AM_TEP_CAU, AM_TEP_TU } from './am.g';
import { amCauPath, amTuPath, coAmCau, coAmTu, tenTepAm } from './am';
import { TU_VUNG } from './tu';

describe('R-AM-5: file âm từ vựng đóng gói', () => {
  test('tên tệp theo mã điểm từng chữ Hán, "…" bỏ qua', () => {
    expect(tenTepAm('朋友')).toBe('670b-53cb');
    expect(tenTepAm('因为…所以')).toBe('56e0-4e3a-6240-4ee5');
    expect(amTuPath('朋友')).toBe('am/tu/670b-53cb.mp3');
    expect(amCauPath('朋友')).toBe('am/cau/670b-53cb.mp3');
  });

  test('mọi từ HSK 1–2 có âm từ + âm câu ví dụ (design/am/tu-vung/ → am.g.ts)', () => {
    const thieu = TU_VUNG.filter((t) => !t.am || !t.amCau).map((t) => t.id);
    expect(thieu).toEqual([]);
    expect(AM_TEP_TU.length).toBe(TU_VUNG.length);
    expect(AM_TEP_CAU.length).toBe(TU_VUNG.length);
  });

  test('không có tệp thừa (tệp nào cũng ứng với một từ)', () => {
    const ten = new Set(TU_VUNG.map((t) => tenTepAm(t.id)));
    expect([...AM_TEP_TU, ...AM_TEP_CAU].filter((t) => !ten.has(t))).toEqual([]);
  });

  test('mã lạ → không âm (loa mờ)', () => {
    expect(coAmTu('谢谢')).toBe(true);
    expect(coAmTu('猫猫')).toBe(false);
    expect(coAmCau('猫猫')).toBe(false);
  });
});
