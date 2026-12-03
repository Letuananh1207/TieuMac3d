// R-NHIEM-9 — mũi tên chữ V nằm trên mặt đất, bám dốc (V-295)
import { describe, expect, it } from 'vitest';
import { datMuiTen, MUI_TEN_CACH, MUI_TEN_NANG } from './muiTenDat';

describe('datMuiTen (R-NHIEM-9)', () => {
  const phang = (): number => 2;

  it('không đích / ≤ 5 m → không vẽ', () => {
    expect(datMuiTen({ x: 0, y: 2, z: 0 }, null, phang)).toBeNull();
    expect(datMuiTen({ x: 0, y: 2, z: 0 }, { x: 3, z: 4 }, phang)).toBeNull();
  });

  it('mặt phẳng: cách chân 1,4 m về phía đích, nâng nhẹ, pháp tuyến thẳng đứng', () => {
    const d = datMuiTen({ x: 0, y: 2, z: 0 }, { x: 0, z: 20 }, phang);
    expect(d).not.toBeNull();
    expect(d!.x).toBeCloseTo(0);
    expect(d!.z).toBeCloseTo(MUI_TEN_CACH);
    expect(d!.y).toBeCloseTo(2 + MUI_TEN_NANG);
    expect(d!.n[1]).toBeCloseTo(1);
    expect([d!.hx, d!.hz]).toEqual([0, 1]);
  });

  it('dốc lên theo hướng đi: độ cao tại chỗ, pháp tuyến ngả ngược hướng đi', () => {
    const doc = (_x: number, z: number): number => 0.5 * z; // dốc ~26,6°
    const d = datMuiTen({ x: 0, y: 0, z: 0 }, { x: 0, z: 20 }, doc)!;
    expect(d.y).toBeCloseTo(0.5 * MUI_TEN_CACH + MUI_TEN_NANG + 0.15); // + nâng bậc (dốc 0,5)
    const l = Math.hypot(0.5, 1);
    expect(d.n[2]).toBeCloseTo(-0.5 / l);
    expect(d.n[1]).toBeCloseTo(1 / l);
    expect(d.n[0]).toBeCloseTo(0);
  });

  it('dốc ngang (sườn đồi bên phải): nghiêng theo sườn', () => {
    const doc = (x: number): number => 0.3 * x;
    const d = datMuiTen({ x: 0, y: 0, z: 0 }, { x: 0, z: 20 }, doc)!;
    expect(d.n[0]).toBeCloseTo(-0.3 / Math.hypot(0.3, 1));
  });

  it('bậc thang: không chìm dưới mép bậc, dốc theo bậc', () => {
    const bac = (_x: number, z: number): number => Math.floor(z / 0.4) * 0.2;
    const d = datMuiTen({ x: 0, y: 0, z: 0 }, { x: 0, z: 20 }, bac)!;
    expect(d.y).toBeGreaterThanOrEqual(bac(0, MUI_TEN_CACH) + MUI_TEN_NANG - 1e-9);
    expect(d.n[2]).toBeLessThan(0);
    // mặt mũi tên không cắt xuống dưới mép bậc trên cả chiều dài (sai số ≤ dốc × khoảng mẫu)
    const k = -d.n[2] / d.n[1];
    for (let s = -0.45; s <= 0.45; s += 0.05) expect(d.y + k * s).toBeGreaterThanOrEqual(bac(0, d.z + s) - 0.06);
  });

  it('mép tường dựng đứng → phẳng', () => {
    const tuong = (_x: number, z: number): number => (z > 1.5 ? 3 : 0);
    const d = datMuiTen({ x: 0, y: 0, z: 0 }, { x: 0, z: 20 }, tuong)!;
    expect(d.n[1]).toBeCloseTo(1);
    expect(d.y).toBeCloseTo(MUI_TEN_NANG);
  });

  it('truyền độ cao chân (nhà nhiều tầng)', () => {
    const tang: number[] = [];
    datMuiTen({ x: 0, y: 4.2, z: 0 }, { x: 10, z: 0 }, (_x, _z, y) => (tang.push(y ?? -1), 4));
    expect(tang.every((y) => y === 4.2)).toBe(true);
  });
});
