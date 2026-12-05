import { describe, expect, it } from 'vitest';
import { inPond, newRoamer, nextTarget, onRoute, pointIn, roamPlan, stepRoamer, veLai, wantsOut } from './raChuong';
import { checkFarmRoam, type FarmRoamSpec } from './raChuongSpec';
import { readFileSync } from 'node:fs';
import { resolveSceneSpec } from './specCheck';

const nongTrai = resolveSceneSpec(JSON.parse(readFileSync(new URL('../../../design/scene/nha-ta.json', import.meta.url), 'utf8')));

const SPEC: FarmRoamSpec = {
  outFrom: 6,
  outTo: 17.5,
  stagger: 20,
  coopGate: [5, -3.5, 5, -2.5],
  penGate: [7, 2, 8.2, 2],
  swim: 0.6,
  fields: [
    { pen: 'ga', area: [-10, -9.2, -2.6, -3.3], via: [2.2, -2.5] },
    { pen: 'bo', area: [8.6, -8.5, 11, 5.5] },
  ],
};
const POND = { x: -4, z: 6.5, r: 4.6 };
const plan = roamPlan(SPEC, POND);
const seq = (...v: number[]) => () => v.shift() ?? 0.5;
const home = () => ({ x: 5, z: -6 });

describe('ngày ra, đêm về (R-NONG-18)', () => {
  it('R-NONG-18: ban ngày 6:00–17:30 ra, lệch từng con tới 20 phút; đêm ở trong', () => {
    expect([wantsOut(plan, 10, 0), wantsOut(plan, 22, 0), wantsOut(plan, 5.9, 0), wantsOut(plan, 6, 0)]).toEqual([true, false, false, true]);
    expect(wantsOut(plan, 17.6, 15)).toBe(true); // lệch 15 phút → 17:45 mới về
    expect(wantsOut(plan, 17.8, 15)).toBe(false);
    const r = newRoamer(plan, 'ga', false, 0, seq(0.5));
    expect(r.offset).toBe(10);
  });

  it('R-NONG-18: sáng ra — qua cửa sân gà, điểm rẽ, tới bãi; chiều về ngược lại, vào điểm trong chuồng', () => {
    const r = newRoamer(plan, 'ga', false, 0, seq(0));
    expect(stepRoamer(r, plan, 10, seq(0.5, 0.5), home).changed).toBe(true);
    expect(r.route).toEqual([{ x: 5, z: -3.5 }, { x: 5, z: -2.5 }, { x: 2.2, z: -2.5 }, { x: -6.3, z: -6.25 }]);
    expect(stepRoamer(r, plan, 11, seq(), home).changed).toBe(false);
    expect(nextTarget(r, seq(), home)).toEqual({ x: 5, z: -3.5 });
    expect(onRoute(r)).toBe(true);
    r.route = [];
    const p = nextTarget(r, seq(0, 1), home); // hết đường → đi lại trong bãi
    expect(p).toEqual({ x: -10, z: -3.3 });
    stepRoamer(r, plan, 18, seq(), home);
    expect([r.out, r.route]).toEqual([false, [{ x: 2.2, z: -2.5 }, { x: 5, z: -2.5 }, { x: 5, z: -3.5 }, { x: 5, z: -6 }]]);
  });

  it('R-NONG-18: vịt / ngỗng bơi — bãi là vòng trong mặt ao; mở app giữa ngày → đặt thẳng, không đi', () => {
    const d = newRoamer(plan, 'ga', true, 0, seq(0));
    const s = stepRoamer(d, plan, 10, seq(0, 1), home, true);
    expect(d.route).toEqual([]);
    expect(s.at!.x).toBeCloseTo(-4 + 4.6 * 0.6);
    expect(inPond(plan, POND, s.at!.x, s.at!.z)).toBe(true);
    expect(inPond(plan, POND, 2, -2)).toBe(false);
    for (let i = 0; i < 50; i++) {
      const q = pointIn(d.area!, Math.random);
      expect(Math.hypot(q.x - POND.x, q.z - POND.z)).toBeLessThanOrEqual(4.6 * 0.6 + 1e-9);
    }
  });

  it('R-NONG-18: đặc tả nông trại — bãi không đè lối / ao / chuồng / thùng; cửa chuồng trong → ngoài rào', () => {
    const f = nongTrai.spec.farm;
    const ro = f.roam!;
    const paths = nongTrai.spec.paths;
    const groves = nongTrai.spec.trees.groves;
    expect(nongTrai.problems).toEqual([]);
    expect(checkFarmRoam(ro, f, paths, groves)).toEqual([]);
    const bad = { ...ro, fields: [...ro.fields, { pen: 'ga' as const, area: [-3, -3, 3, 0] as [number, number, number, number] }] };
    expect(checkFarmRoam(bad, f, paths, groves).join(' ')).toMatch(/đè lối đất/);
    // khu nhà không ao (V-335) → không kiểm mép ao; có ao thì bãi sát ao bị bắt
    expect(checkFarmRoam(ro, { ...f, pond: null }, paths, groves)).toEqual([]);
    const wet = { ...ro, fields: [{ pen: 'bo' as const, area: [-6, 5, -2, 8] as [number, number, number, number] }, ...ro.fields] };
    expect(checkFarmRoam(wet, { ...f, pond: { x: -4, z: 6.5, r: 4.6, stone: 0.55 } }, paths, groves).join(' ')).toMatch(/cách mép ao/);
  });
});

describe('thôi dắt đi dạo — về bãi / chuồng (R-NONG-20)', () => {
  it('R-NONG-20: thả giữa ngày → qua via về bãi; 17:30 chạng vạng → via → cửa ngoài → cửa trong → chỗ trong chuồng', () => {
    const r = newRoamer(plan, 'ga', false, 0, () => 0);
    veLai(r, plan, 10, () => 0.5, home);
    expect(r.out).toBe(true);
    expect(r.route[0]).toEqual({ x: 2.2, z: -2.5 });
    expect(r.route).toHaveLength(2);
    veLai(r, plan, 17.5, () => 0.5, home);
    expect(r.out).toBe(false);
    expect(r.route).toEqual([{ x: 2.2, z: -2.5 }, { x: 5, z: -2.5 }, { x: 5, z: -3.5 }, home()]);
  });
});
