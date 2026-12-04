import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { FishSchool, MAX_TURN } from './caBoi';

const slots = (n: number): THREE.Vector4[] => Array.from({ length: n }, () => new THREE.Vector4());
const DT = 1 / 30;

describe('cá ao bơi tự nhiên (V-326, hồ sơ ca-bien-hanh-vi)', () => {
  it('cá không đứng yên: con nào cũng đi được quãng đường, đuôi lúc nào cũng lắc (kể cả lúc dừng lơ lửng)', () => {
    const school = new FishSchool(8, 30, 15, 3.7, slots(8));
    const path = new Array(8).fill(0);
    let rested = 0;
    for (let k = 0; k < 40 * 30; k++) {
      const before = school.positions();
      const tails = before.map((_, i) => school.swim(i).tail);
      school.update(DT);
      school.positions().forEach((p, i) => {
        path[i] += Math.hypot(p.x - before[i].x, p.z - before[i].z);
        expect(school.swim(i).tail).toBeGreaterThan(tails[i]);
        expect(school.swim(i).amp).toBeGreaterThan(0.02);
        if (school.swim(i).v < 0.05) rested++;
      });
    }
    for (const d of path) expect(d).toBeGreaterThan(2);
    expect(rested).toBeGreaterThan(0); // có lúc dừng lơ lửng
  });

  it('quay mượt: hướng đổi mỗi khung không quá MAX_TURN·dt, tốc độ không nhảy — cả lúc lượn lẫn lúc tranh mồi', () => {
    const school = new FishSchool(8, 30, 15, 3.7, slots(8));
    const check = (frames: number): void => {
      for (let k = 0; k < frames; k++) {
        const a0 = Array.from({ length: 8 }, (_, i) => school.swim(i).a);
        const v0 = Array.from({ length: 8 }, (_, i) => school.swim(i).v);
        school.update(DT);
        for (let i = 0; i < 8; i++) {
          const da = Math.abs(Math.atan2(Math.sin(school.swim(i).a - a0[i]), Math.cos(school.swim(i).a - a0[i])));
          expect(da).toBeLessThanOrEqual(MAX_TURN * DT + 1e-9);
          expect(Math.abs(school.swim(i).v - v0[i])).toBeLessThanOrEqual(1.1 * DT + 1e-9);
        }
      }
    };
    check(20 * 30);
    school.attract = { x: 33, z: 15 };
    school.attractAll = true;
    check(8 * 30);
    school.attract = null;
    school.attractAll = false;
    check(10 * 30);
  });

  it('cho ăn: bơi nhanh dần lại, chen nhau đớp (có đớp mặt nước), rồi tản từ từ (không vụt đi)', () => {
    const school = new FishSchool(8, 29.85, 15, 3.7, slots(8));
    const lure = { x: 33, z: 15 };
    let gulps = 0;
    school.onGulp = () => gulps++;
    for (let k = 0; k < 5 * 30; k++) school.update(DT);
    const vFree = Math.max(...Array.from({ length: 8 }, (_, i) => school.swim(i).v));
    school.attract = lure;
    school.attractAll = true;
    gulps = 0;
    let vMax = 0;
    for (let k = 0; k < 8 * 30; k++) {
      school.update(DT);
      vMax = Math.max(vMax, ...Array.from({ length: 8 }, (_, i) => school.swim(i).v));
    }
    expect(vMax).toBeGreaterThan(vFree);
    expect(gulps).toBeGreaterThan(3);
    for (let i = 0; i < 8; i++) expect(school.swim(i).depth).toBeLessThan(0.2); // nổi sát mặt nước
    school.attract = null;
    school.attractAll = false;
    for (let k = 0; k < 3 * 30; k++) school.update(DT);
    for (let i = 0; i < 8; i++) expect(school.swim(i).v).toBeLessThan(0.45); // tản chậm
  });

  it('tránh nhau: hiếm khi hai con chồng lên nhau lúc lượn tự do', () => {
    const school = new FishSchool(8, 30, 15, 3.7, slots(8));
    let close = 0;
    let pairs = 0;
    for (let k = 0; k < 30 * 30; k++) {
      school.update(DT);
      const p = school.positions();
      for (let i = 0; i < 8; i++)
        for (let j = i + 1; j < 8; j++) {
          pairs++;
          if (Math.hypot(p[i].x - p[j].x, p[i].z - p[j].z) < 0.2) close++;
        }
    }
    expect(close / pairs).toBeLessThan(0.01);
  });

  it('cho ăn lâu (20 s): cá xoáy quanh mồi trong 1,3 m nhưng không chồng lên nhau — tâm hai con luôn cách ≥ 0,25 m sau khi tụ', () => {
    const school = new FishSchool(8, 30, 15, 3.7, slots(8));
    const lure = { x: 33, z: 15 };
    school.attract = lure;
    school.attractAll = true;
    let minD = Infinity;
    const angles: number[] = [];
    for (let k = 0; k < 20 * 30; k++) {
      school.update(DT);
      if (k < 8 * 30) continue;
      const p = school.positions();
      for (let i = 0; i < p.length; i++) for (let j = i + 1; j < p.length; j++) minD = Math.min(minD, Math.hypot(p[i].x - p[j].x, p[i].z - p[j].z));
      expect(p.filter((q) => Math.hypot(q.x - lure.x, q.z - lure.z) < 1.3).length).toBeGreaterThanOrEqual(7);
      if (k % 30 === 0) angles.push(Math.atan2(p[0].z - lure.z, p[0].x - lure.x));
    }
    expect(minD).toBeGreaterThanOrEqual(0.25);
    // xoáy: con đầu đổi góc quanh mồi theo thời gian
    expect(Math.max(...angles) - Math.min(...angles)).toBeGreaterThan(1);
  });
});
