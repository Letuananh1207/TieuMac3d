import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { FishSchool, MAX_FISH } from './aoCaNuoc';
import { checkFarm, DEFAULT_FARM } from './nongSpec';

const slots = (): THREE.Vector4[] => Array.from({ length: MAX_FISH }, () => new THREE.Vector4(0, 0, 0, 0));

describe('ao cá — bóng cá (V-117, hình R-NONG-3)', () => {
  it('cá bơi lượn không ra khỏi lòng ao; ô thừa cỡ 0 (shader bỏ qua)', () => {
    const out = slots();
    const school = new FishSchool(5, 18, 0, 2.75, out);
    for (let i = 0; i < 3000; i++) {
      school.update(1 / 30);
      for (const p of school.positions()) expect(Math.hypot(p.x - 18, p.z)).toBeLessThanOrEqual(2.75 + 1e-6);
    }
    expect(out.slice(0, 5).every((v) => v.w > 0)).toBe(true);
    expect(out[5].w).toBe(0);
  });

  it('phao đang thả → nửa đàn tụ về gần phao (≤ 1,2 m), bỏ phao → lượn lại khắp ao', () => {
    const school = new FishSchool(6, 18, 0, 2.75, slots());
    school.attract = { x: 18.4, z: -0.5 };
    for (let i = 0; i < 30 * 25; i++) school.update(1 / 30);
    const near = school.positions().filter((p) => Math.hypot(p.x - 18.4, p.z + 0.5) <= 1.2);
    expect(near.length).toBeGreaterThanOrEqual(3);
    school.attract = null;
    let far = 0;
    for (let i = 0; i < 30 * 40; i++) {
      school.update(1 / 30);
      far = Math.max(far, ...school.positions().map((p) => Math.hypot(p.x - 18.4, p.z + 0.5)));
    }
    expect(far).toBeGreaterThan(1.5);
  });

  it('đặc tả ao: mặc định không lỗi; lá / sen ngoài mặt ao, số cá quá 6 → báo lỗi', () => {
    const on = { ...DEFAULT_FARM, enabled: true };
    expect(checkFarm(on)).toEqual([]);
    expect(checkFarm({ ...on, pond: { ...on.pond, fish: 9 } }).join()).toContain('fish');
    expect(checkFarm({ ...on, pond: { ...on.pond, lotus: [[4, 0, 1]] } }).join()).toContain('mặt ao');
  });
});
