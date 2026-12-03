import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { Colliders } from '../collision/colliders';
import { addBuilding } from './buildings';
import { loadScene } from './loadSpec';

/**
 * Mặc Trì Đình (Khởi Nguyên Trấn, V-297): đình to cân với người — bệ đá 0,5 m có bậc ở lối nam / bắc, cột dày, 2 ghế tựa
 * (tây nhìn ao, đông) là chỗ "Ngồi" (R-NGOI-1). Dựng như cảnh (không cần WebGL).
 */
const spec = loadScene(null).spec;
const b = spec.buildings.find((x) => x.id === 'mac-tri-dinh')!;
const extra = addBuilding(new THREE.Scene(), new Colliders(), b, spec.buildingStyle);

describe('Mặc Trì Đình (V-297)', () => {
  it('bệ 0,5 m: mặt bệ + một bậc mỗi lối (cao 0,25, ngoài mép nam / bắc)', () => {
    const [top, ...steps] = extra.pads;
    expect(top.y).toBeCloseTo(0.5);
    expect(steps).toHaveLength(2);
    for (const s of steps) {
      expect(s.y).toBeCloseTo(0.25);
      expect(s.minZ > top.maxZ - 0.01 || s.maxZ < top.minZ + 0.01).toBe(true);
    }
  });

  it('2 ghế tựa: tây nhìn ra ao, đông; mặt ghế cao 0,95 (bệ + 0,45)', () => {
    expect(extra.seats).toHaveLength(2);
    const west = extra.seats.find((s) => s.x < b.x)!;
    expect(Math.sin(west.rotY)).toBeLessThan(-0.9); // nhìn về −x (ao Mặc Trì)
    for (const s of extra.seats) expect(s.y).toBeCloseTo(0.95);
  });
});
