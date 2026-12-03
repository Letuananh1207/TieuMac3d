import { describe, expect, it } from 'vitest';
import { ROAM_X, ROAM_Z, SWAN_TURN, SwanPair, type SwanAct } from './thienNga';

const DT = 1 / 30;

describe('đôi thiên nga ao Mặc Trì (V-326)', () => {
  it('ở trong vùng bơi quanh gốc, quay mượt, hai con không chồng nhau, cùng đi được quãng đường', () => {
    const pair = new SwanPair(41);
    const path = [0, 0];
    let close = 0;
    for (let k = 0; k < 240 * 30; k++) {
      const before = pair.swans.map((s) => ({ x: s.x, z: s.z, a: s.a }));
      pair.update(DT);
      pair.swans.forEach((s, i) => {
        expect(Math.hypot(s.x / ROAM_X, s.z / ROAM_Z)).toBeLessThanOrEqual(1 + 1e-9);
        const da = Math.abs(Math.atan2(Math.sin(s.a - before[i].a), Math.cos(s.a - before[i].a)));
        expect(da).toBeLessThanOrEqual(SWAN_TURN * DT + 1e-9);
        path[i] += Math.hypot(s.x - before[i].x, s.z - before[i].z);
      });
      const [a, b] = pair.swans;
      if (Math.hypot(a.x - b.x, a.z - b.z) < 0.55) close++;
    }
    expect(path[0]).toBeGreaterThan(6);
    expect(path[1]).toBeGreaterThan(6);
    expect(close / (240 * 30)).toBeLessThan(0.02);
  });

  it('đủ cử chỉ: bơi, dừng trôi, rỉa lông, chúi đầu kiếm ăn (đuôi vểnh), vươn cổ duỗi cánh; vệt nước chỉ khi bơi', () => {
    const pair = new SwanPair(7);
    const seen = new Set<SwanAct>();
    let tailUp = 0;
    let wingOpen = 0;
    for (let k = 0; k < 600 * 30; k++) {
      pair.update(DT);
      for (const s of pair.swans) {
        seen.add(s.act);
        if (s.act === 'kiem') tailUp = Math.max(tailUp, s.body);
        if (s.act === 'vuon') wingOpen = Math.max(wingOpen, s.wing);
        if (s.v < 0.02) expect(s.wake).toBeLessThan(0.3);
      }
    }
    expect([...seen].sort()).toEqual(['boi', 'kiem', 'ria', 'troi', 'vuon']);
    expect(tailUp).toBeGreaterThan(0.3);
    expect(wingOpen).toBeGreaterThan(0.6);
  });
});
