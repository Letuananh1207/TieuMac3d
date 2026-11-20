import { describe, expect, it } from 'vitest';
import { angleDiff, chooseNext, cowPose, cowYard, newCow, stepCow, type CowAct, type CowState } from './boConDi';
import type { CowRoam } from './nongSpec';

const ROAM: CowRoam = {
  area: [-1.65, -0.7, 1.45, 0.78],
  eat: [-0.85, 0.78],
  speed: 0.45,
  turn: 1.6,
  bow: 0.45,
  idle: [2, 4.5],
  graze: [3, 6],
  look: [1.5, 3],
  near: 4,
  watch: [3, 6],
};
const YARD = cowYard(ROAM, 10, -10, { x: 9.15, z: -8.22 });

/** Số ngẫu nhiên lặp lại được. */
function seeded(seed = 5): () => number {
  let s = seed;
  return () => ((s = (s * 16807) % 2147483647) / 2147483647);
}

function run(s: CowState, secs: number, input: Parameters<typeof stepCow>[2], rnd = seeded(), dt = 1 / 30): CowAct[] {
  const acts: CowAct[] = [];
  for (let i = 0; i < secs / dt; i++) {
    stepCow(s, dt, input, ROAM, YARD, rnd);
    acts.push(s.act);
    expect(s.x).toBeGreaterThanOrEqual(YARD.x0 - 1e-9);
    expect(s.x).toBeLessThanOrEqual(YARD.x1 + 1e-9);
    expect(s.z).toBeGreaterThanOrEqual(YARD.z0 - 1e-9);
    expect(s.z).toBeLessThanOrEqual(YARD.z1 + 1e-9);
  }
  return acts;
}

describe('bò con đi lại (V-20261120-124 — R-NONG-1)', () => {
  const rndA = seeded(9);

  it('ô đứng + chỗ ăn theo tâm chuồng; mặt quay ra máng khi ăn', () => {
    expect([YARD.x0, YARD.z0, YARD.x1, YARD.z1]).toEqual([8.35, -10.7, 11.45, -9.22]);
    expect(YARD.eat).toEqual({ x: 9.15, z: -9.22 });
    expect(YARD.eatYaw).toBeCloseTo(0, 5); // máng ở +z
  });

  it('không cỏ, không người: đủ cả đi / gặm / nhìn quanh / đứng; luôn trong ô; đi thì bước nhấp nhô + lắc', () => {
    const s = newCow(9.8, -10, 0);
    const acts = new Set<CowAct>();
    let swayed = false;
    for (let i = 0; i < 6000; i++) {
      stepCow(s, 1 / 30, { hay: false }, ROAM, YARD, rndA);
      acts.add(s.act);
      if (s.moving) {
        const p = cowPose(s, i / 30, ROAM);
        if (Math.abs(p.roll) > 0.02 && p.lift > 0.005) swayed = true;
        expect(Math.abs(p.roll)).toBeLessThanOrEqual(0.05);
      }
      expect(s.x).toBeGreaterThanOrEqual(YARD.x0);
      expect(s.x).toBeLessThanOrEqual(YARD.x1);
      expect(s.z).toBeGreaterThanOrEqual(YARD.z0);
      expect(s.z).toBeLessThanOrEqual(YARD.z1);
    }
    expect([...acts].sort()).toEqual(['graze', 'idle', 'look', 'walk']);
    expect(swayed).toBe(true);
  });
  it('đi chậm (≤ speed), quay gần đúng hướng rồi mới bước', () => {
    const s = newCow(YARD.x0, YARD.z0, Math.PI); // quay lưng về đích
    s.act = 'walk';
    s.tx = YARD.x1;
    s.tz = YARD.z0;
    const dt = 1 / 30;
    let x = s.x;
    stepCow(s, dt, { hay: false }, ROAM, YARD, seeded());
    expect(s.moving).toBe(false); // còn lệch > 0,5 rad → chỉ quay
    for (let i = 0; i < 90; i++) {
      stepCow(s, dt, { hay: false }, ROAM, YARD, seeded());
      expect(s.x - x).toBeLessThanOrEqual(ROAM.speed * dt + 1e-9);
      x = s.x;
    }
    expect(s.x).toBeGreaterThan(YARD.x0 + 0.3);
    expect(Math.abs(angleDiff(s.yaw, Math.PI / 2))).toBeLessThan(0.5);
  });

  it('có cỏ trong máng → bỏ việc đang làm, tới chỗ ăn, quay ra máng, cúi ăn; hết cỏ → làm việc khác', () => {
    const s = newCow(YARD.x1, YARD.z0, Math.PI);
    s.act = 'graze';
    s.left = 100;
    const acts = run(s, 20, { hay: true });
    expect(acts[0]).toBe('walk');
    expect(s.act).toBe('eat');
    expect(Math.hypot(s.x - YARD.eat.x, s.z - YARD.eat.z)).toBeLessThan(0.06);
    expect(Math.abs(angleDiff(s.yaw, YARD.eatYaw))).toBeLessThan(0.01);
    expect(s.bow).toBeCloseTo(1, 5);
    expect(cowPose(s, 0, ROAM).bow).toBeGreaterThan(0.3);
    run(s, 0.1, { hay: false });
    expect(s.act).not.toBe('eat');
  });

  it('người chơi trong `near` m → quay nhìn người chơi `watch[0]` giây, rồi nghỉ `watch[1]` giây mới nhìn lại; xa → không nhìn', () => {
    const s = newCow(9.8, -10, 0);
    s.left = 100;
    const far = { x: 9.8, z: -10 - ROAM.near - 0.5 };
    expect(run(s, 1, { hay: false, player: far })).not.toContain('watch');
    const p = { x: 9.8, z: -12.5 }; // phía sau bò, cách 2,5 m
    const acts = run(s, ROAM.watch[0] - 0.1, { hay: false, player: p });
    expect(acts.every((a) => a === 'watch')).toBe(true);
    expect(Math.abs(angleDiff(s.yaw, Math.atan2(p.x - s.x, p.z - s.z)))).toBeLessThan(0.01);
    const after = run(s, ROAM.watch[1], { hay: false, player: p });
    expect(after.slice(10)).not.toContain('watch'); // đang nghỉ nhìn
    expect(run(s, 0.5, { hay: false, player: p })).toContain('watch'); // hết nghỉ → nhìn lại
  });

  it('nhìn xong mà máng có cỏ → đi ăn', () => {
    const s = newCow(YARD.x1, YARD.z0, 0);
    const acts = run(s, ROAM.watch[0] + 15, { hay: true, player: { x: YARD.x1, z: YARD.z0 - 2 } });
    expect(acts[0]).toBe('watch');
    expect(acts).toContain('walk');
    expect(s.act === 'eat' || s.act === 'watch').toBe(true);
  });

  it('chọn việc: điểm đi mới trong ô, cách chỗ cũ ≥ 0,6 m; nhìn quanh xoay 0,3–0,6 rad', () => {
    const rnd = seeded(3);
    let walks = 0;
    let looks = 0;
    for (let i = 0; i < 400; i++) {
      const s = newCow(9.5, -10, 0.3);
      chooseNext(s, ROAM, YARD, false, rnd);
      if (s.act === 'walk') {
        walks++;
        expect(Math.hypot(s.tx - s.x, s.tz - s.z)).toBeGreaterThanOrEqual(0.6);
        expect(s.tx >= YARD.x0 && s.tx <= YARD.x1 && s.tz >= YARD.z0 && s.tz <= YARD.z1).toBe(true);
      } else if (s.act === 'look') {
        looks++;
        const d = Math.abs(angleDiff(s.ty, 0.3));
        expect(d).toBeGreaterThanOrEqual(0.3 - 1e-9);
        expect(d).toBeLessThanOrEqual(0.6 + 1e-9);
      } else expect(s.left).toBeGreaterThan(0);
    }
    expect(walks).toBeGreaterThan(100);
    expect(looks).toBeGreaterThan(20);
  });
});
