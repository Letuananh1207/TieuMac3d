import { describe, expect, it } from 'vitest';
import { circleEntry, Colliders } from './colliders';

describe('Colliders theo độ cao', () => {
  it('R-VA-3: hộp không khoảng cao chặn mọi độ cao như cũ', () => {
    const c = new Colliders();
    c.add(0, 0, 2, 2);
    for (const y of [undefined, 0, 5]) {
      const p = { x: 1.2, z: 0 };
      c.resolve(p, 0.5, y);
      expect(p.x).toBeCloseTo(1.5, 5);
    }
  });

  it('R-VA-3: lan can tầng 2 (minY) không chặn chân ở tầng 1, chặn chân ở tầng 2', () => {
    const c = new Colliders();
    c.add(0, 0, 2, 2, 0, { minY: 4.6 });
    const low = { x: 1.2, z: 0 };
    c.resolve(low, 0.5, 1);
    expect(low.x).toBe(1.2);
    const high = { x: 1.2, z: 0 };
    c.resolve(high, 0.5, 5);
    expect(high.x).toBeCloseTo(1.5, 5);
  });

  it('R-VA-3: kệ tầng 1 (maxY) không chặn chân ở tầng 2', () => {
    const c = new Colliders();
    c.add(0, 0, 2, 2, 0, { maxY: 2.5 });
    const high = { x: 1.2, z: 0 };
    c.resolve(high, 0.5, 5);
    expect(high.x).toBe(1.2);
    const low = { x: 1.2, z: 0 };
    c.resolve(low, 0.5, 1);
    expect(low.x).toBeCloseTo(1.5, 5);
  });

  it('R-NHA-2: gỡ vật to khỏi ô → hết chặn (hộp và tròn)', () => {
    const c = new Colliders();
    const b = c.add(0, 0, 2, 2);
    const r = c.addCircle(5, 0, 1);
    c.remove(b);
    c.remove(r);
    c.remove(b); // gỡ lần hai không lỗi
    const p = { x: 0.5, z: 0 };
    c.resolve(p, 0.5);
    expect(p).toEqual({ x: 0.5, z: 0 });
    const q = { x: 5.5, z: 0 };
    c.resolve(q, 0.5);
    expect(q).toEqual({ x: 5.5, z: 0 });
  });
});

describe('tầm nhìn camera — vật đặc che (R-DIEU-4, V-203)', () => {
  it('R-DIEU-4: tường có độ cao che đoạn đầu → camera; đoạn vượt trên đỉnh thì không', () => {
    const c = new Colliders();
    c.add(-3, 0, 0.5, 20, 3.1);
    expect(c.sightBlock(0, 1.2, 0, -9, 4, 0)).toBeCloseTo(2.75 / 9, 5);
    expect(c.sightBlock(0, 1.2, 0, -9, 20, 0)).toBe(1);
  });

  it('R-DIEU-4: đá Thái Hồ (tròn có độ cao) che; tròn không độ cao (cây, cột nhỏ) không che', () => {
    const c = new Colliders();
    const rock = c.addCircle(-4, 0, 1, 2.9);
    expect(c.sightBlock(0, 1.2, 0, -9, 4, 0)).toBeCloseTo(3 / 9, 5);
    c.remove(rock);
    c.addCircle(-4, 0, 1);
    expect(c.sightBlock(0, 1.2, 0, -9, 4, 0)).toBe(1);
  });

  it('điểm vào hình tròn: đoạn đi vào ở t; điểm đầu trong tròn / trượt ngoài → 2', () => {
    expect(circleEntry(-4, 0, 8, 0, 1)).toBeCloseTo(3 / 8, 9);
    expect(circleEntry(0.5, 0, 8, 0, 1)).toBe(2);
    expect(circleEntry(-4, 2, 8, 0, 1)).toBe(2);
  });
});
