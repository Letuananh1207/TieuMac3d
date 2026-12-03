import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { clipToRoundRect, cornerRadius, pondBank, pondReeds, roundRectEdge } from './aoBo';

const tris = (g: THREE.BufferGeometry | null): number => (g ? (g.index ? g.index.count : g.getAttribute('position').count) / 3 : 0);

function pondTris(a: number, b: number, R: number): number {
  const p = pondBank({ a, b, R }, 1, 0.06);
  const reeds = pondReeds({ a, b, R }, 1, new THREE.Color('#6f9a4a'), new THREE.Color('#d8c48a'));
  return [...p.top, p.side, ...p.stones, p.pads, p.flowers, reeds].reduce((s, g) => s + tris(g), 0);
}

describe('bờ ao cảnh bo góc (V-298)', () => {
  it('bán kính bo góc ~22 % cạnh ngắn, trong 0,6…1,6 m', () => {
    expect(cornerRadius(10, 6)).toBeCloseTo(1.32);
    expect(cornerRadius(4, 3)).toBeCloseTo(0.66);
    expect(cornerRadius(30, 20)).toBe(1.6);
  });

  it('khoảng cách tới mép: giữa cạnh = nửa cạnh ngắn, góc bo lùi vào', () => {
    const e = roundRectEdge({ a: 5, b: 3, R: 1.32 });
    expect(e(0, 0)).toBeCloseTo(3);
    expect(e(5, 0)).toBeCloseTo(0);
    expect(e(5, 3)).toBeLessThan(0); // góc vuông cũ nằm ngoài ao bo góc
  });

  it('mặt nước: đỉnh ở góc vuông kéo về dưới vành đá', () => {
    const plane = new THREE.PlaneGeometry(10, 6, 20, 12);
    const o = { a: 5, b: 3, R: 1.32 };
    clipToRoundRect(plane, o, 0.13);
    const e = roundRectEdge(o);
    const pos = plane.getAttribute('position');
    for (let i = 0; i < pos.count; i++) {
      const inCorner = Math.abs(pos.getX(i)) > o.a - o.R && Math.abs(pos.getY(i)) > o.b - o.R;
      expect(e(pos.getX(i), pos.getY(i))).toBeGreaterThan(inCorner ? 0.12 : -1e-6);
    }
  });

  it('ngân sách tam giác mỗi ao ≤ 2 000 (hồ 10 × 6, hồ 4 × 3, ao tròn r 4)', () => {
    const big = pondTris(5, 3, 1.32);
    const small = pondTris(2, 1.5, 0.66);
    const round = pondTris(4, 4, 4);
    expect(big).toBeLessThanOrEqual(2000);
    expect(small).toBeLessThanOrEqual(2000);
    expect(round).toBeLessThanOrEqual(2000);
    console.log(`tam giác bờ + đá + sen + lau: hồ 10×6 ${big} · hồ 4×3 ${small} · ao tròn r4 ${round}`);
  });

  it('mặt đỉnh hướng lên (pháp tuyến y > 0)', () => {
    const p = pondBank({ a: 5, b: 3, R: 1.32 }, 1, 0.06);
    const n = p.top[0].getAttribute('normal');
    let up = 0;
    for (let i = 0; i < n.count; i++) up += n.getY(i);
    expect(up / n.count).toBeGreaterThan(0.5);
  });
});
