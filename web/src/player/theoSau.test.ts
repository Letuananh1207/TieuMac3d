import { describe, expect, it } from 'vitest';
import { buocTheo, catVat, dayRa, THEO, tranhVat, trongVat, type VatCan } from './theoSau';

describe('con theo sau nhân vật (R-NONG-20)', () => {
  it('R-NONG-20: gần (≤ 2 m) đang đứng → đứng yên; xa hơn → đi tới điểm cách nhân vật 1,3 m', () => {
    const p = { x: 0, z: 0 };
    expect(buocTheo({ x: 1.8, z: 0 }, p, false, 0.7)).toMatchObject({ speed: 0, moving: false });
    const s = buocTheo({ x: 4, z: 0 }, p, false, 0.7);
    expect(s.moving).toBe(true);
    expect(s.goal.x).toBeCloseTo(THEO.gan);
    expect(s.goal.z).toBeCloseTo(0);
  });

  it('R-NONG-20: đang đi thì đi tiếp tới 1,3 m mới dừng (có trễ)', () => {
    expect(buocTheo({ x: 1.8, z: 0 }, { x: 0, z: 0 }, true, 0.7).moving).toBe(true);
    expect(buocTheo({ x: 1.32, z: 0 }, { x: 0, z: 0 }, true, 0.7).moving).toBe(false);
  });

  it('R-NONG-20: bị bỏ xa → nhanh dần (tối đa 7,5 m/s); quá 12 m → hiện ngay sau lưng', () => {
    const a = buocTheo({ x: 3, z: 0 }, { x: 0, z: 0 }, true, 0.7).speed;
    const b = buocTheo({ x: 8, z: 0 }, { x: 0, z: 0 }, true, 0.7).speed;
    expect(b).toBeGreaterThan(a);
    expect(b).toBeLessThanOrEqual(THEO.toiDa);
    const far = buocTheo({ x: 0, z: 20 }, { x: 0, z: 0 }, true, 0.7);
    expect(far.snap).toEqual({ x: 0, z: THEO.gan });
  });

  it('R-NONG-20: đường thẳng cắt chuồng → đi vòng qua góc, đường mới không xuyên chuồng', () => {
    const chuong: VatCan = { x0: -1, z0: -1, x1: 1, z1: 1 };
    const from = { x: -3, z: 0 };
    const to = { x: 3, z: 0 };
    expect(catVat(chuong, from, to)).toBe(true);
    const w = tranhVat(from, to, [chuong]);
    expect(w).not.toEqual(to);
    expect(Math.abs(w.x)).toBeGreaterThan(1);
    expect(catVat(chuong, from, w)).toBe(false);
  });

  it('R-NONG-20: đích lọt trong ao → đẩy ra mép; đường qua ao → vòng ra ngoài mép', () => {
    const ao: VatCan = { x: 0, z: 0, r: 2 };
    const g = dayRa(ao, { x: 0.5, z: 0 });
    expect(trongVat(ao, g)).toBe(false);
    const w = tranhVat({ x: -5, z: 0.1 }, { x: 5, z: 0.1 }, [ao]);
    expect(Math.hypot(w.x, w.z)).toBeGreaterThan(2);
  });

  it('R-NONG-20: con đang đứng trong vật (vịt dưới ao) → không bị kẹt, đi thẳng ra', () => {
    const ao: VatCan = { x: 0, z: 0, r: 3 };
    expect(tranhVat({ x: 0, z: 0 }, { x: 6, z: 0 }, [ao])).toEqual({ x: 6, z: 0 });
  });
});
