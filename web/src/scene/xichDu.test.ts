import { readFileSync } from 'node:fs';
import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { Colliders } from '../collision/colliders';
import { addProps } from './props';
import { resolveSceneSpec } from './specCheck';
import { SWING_PERIOD, swingAmp, swingAngle, XICH_DU } from './xichDu';

const NHA = resolveSceneSpec(JSON.parse(readFileSync(new URL('../../../design/scene/nha-ta.json', import.meta.url), 'utf8')));
const spec = NHA.spec;
const swing = spec.props.find((p) => p.kind === 'xich-du')!;
const deg = (r: number): number => (r * 180) / Math.PI;

describe('xích đu sân Nhà của ta (R-NHA-8, V-236)', () => {
  it('R-NHA-8: đặt chỗ vườn rau cũ phía đông (5; 1), mặt nhìn tây về lối trục; xà 2,6 m, ván 0,5 m; không đè lối Nông trại, cây mai đông, vườn (đã sang tây)', () => {
    expect(NHA.problems).toEqual([]);
    expect(swing).toMatchObject({ x: 5, z: 1, rotY: 270 });
    expect([XICH_DU.beam, XICH_DU.seat]).toEqual([2.6, 0.5]);
    // khung chiếm x 4,2 … 5,8, z −0,05 … 2,05 → cách lối đất (z ≤ −3,9) và cây mai đông (9,8; 6,6) ≥ 1 m
    expect(swing.z - XICH_DU.half - 0.2 - -3.9).toBeGreaterThan(1);
    expect(Math.hypot(9.8 - swing.x, 6.6 - swing.z)).toBeGreaterThan(5);
    expect(spec.garden.plots.every((p) => p.x < 0)).toBe(true);
  });

  it('R-NHA-8: dựng → một chỗ ngồi trên ván (nhìn −x) có xích đu; hai khung chặn người, giữa hai khung trống', () => {
    const colliders = new Colliders();
    const props = addProps(new THREE.Scene(), colliders, [swing], spec.buildingStyle, spec.trees);
    expect(props.seats).toHaveLength(1);
    const s = props.seats[0];
    expect([s.x, s.y, s.z]).toEqual([5, 0.5, 1].map((v) => expect.closeTo(v, 6)));
    expect(Math.sin(s.rotY)).toBeCloseTo(-1, 6); // nhìn −x
    expect(s.swing).toBeDefined();
    const at = (x: number, z: number): { x: number; z: number } => {
      const p = { x, z };
      colliders.resolve(p, 0.3);
      return p;
    };
    expect(at(5, 1 - XICH_DU.half)).not.toEqual({ x: 5, z: 1 - XICH_DU.half }); // chân khung bắc
    expect(at(5, 1 + XICH_DU.half)).not.toEqual({ x: 5, z: 1 + XICH_DU.half }); // chân khung nam
    expect(at(4, 1)).toEqual({ x: 4, z: 1 }); // trước ván — đứng được để bấm "Ngồi"
  });

  it('R-NHA-8: ngồi → ván lắc ±6° chu kỳ 2 s, người lệch theo hướng nhìn; đứng dậy → tắt dần về yên', () => {
    const props = addProps(new THREE.Scene(), new Colliders(), [swing], spec.buildingStyle, spec.trees);
    const ride = props.seats[0].swing!;
    expect(Math.hypot(ride.offset().x, ride.offset().z)).toBe(0);
    ride.sit(true);
    let maxX = 0;
    for (let i = 0; i < 300; i++) {
      props(1 / 60);
      maxX = Math.max(maxX, Math.abs(ride.offset().x));
      expect(Math.abs(ride.offset().z)).toBeLessThan(1e-9); // chỉ lệch theo hướng nhìn (−x)
    }
    expect(maxX).toBeCloseTo(Math.sin((6 * Math.PI) / 180) * (XICH_DU.beam - XICH_DU.seat), 2);
    ride.sit(false);
    for (let i = 0; i < 60; i++) props(1 / 60);
    expect(Math.hypot(ride.offset().x, ride.offset().z)).toBe(0);
  });

  it('swingAngle / swingAmp: biên độ 6°, chu kỳ 2 s; biên độ lên / tắt trong < 1 s', () => {
    expect(deg(swingAngle(SWING_PERIOD / 4, 1))).toBeCloseTo(6, 6);
    expect(swingAngle(SWING_PERIOD / 2, 1)).toBeCloseTo(0, 9);
    expect(deg(swingAngle((3 * SWING_PERIOD) / 4, 0.5))).toBeCloseTo(-3, 6);
    expect(swingAmp(0, true, 1)).toBe(1);
    expect(swingAmp(1, false, 1)).toBe(0);
    expect(swingAmp(0, false, 0.1)).toBe(0);
  });
});
