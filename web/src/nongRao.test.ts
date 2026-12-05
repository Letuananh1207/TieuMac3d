import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { Colliders } from './collision/colliders';
import { loadScene } from './scene/loadSpec';
import { addFences } from './scene/lanCan';
import { farmKeepOut } from './scene/nongSpec';
import { plasterWallBoxes } from './scene/kien_truc/tuong';
import { buildHeightfield } from './scene/terrainHeight';

/**
 * Rào quanh khu chuồng (V-198 rào quanh đảo nông trại; V-335 — R-LANG-2: nông trại gộp vào khu nhà `nha-ta`, khu chuồng phía đông
 * tường sân, vào bằng cổng tre tường đông): cùng kiểu rào gỗ men mép đất của sân nhà (V-183), một chuỗi liền từ đầu bắc tới đầu nam
 * tường đông, quây kín khu chuồng — lối duy nhất là cổng tre (về sân).
 */
const spec = loadScene('nha-ta').spec;
const hf = buildHeightfield(spec.terrain, spec.paths);
const start = spec.fences.findIndex((f) => f.from[0] === 11.5 && f.from[1] === -16.4);
const ring = spec.fences.slice(start);
const c = new Colliders();
addFences(new THREE.Scene(), c, spec);
for (const b of plasterWallBoxes(spec.walls, spec.wallSegments)) c.add(b.x, b.z, b.w, b.d, b.h);
const farmIsland = spec.terrain.edge.islands.find((i) => i.to && i.to[0] > 20)!;
const CX = 28;
const CZ = -3.5;

/** Đi thẳng từ (x, z) theo góc `deg` `dist` m, va chạm rào + tường (bán kính người 0,5 — như R-VA-1). */
function walk(x: number, z: number, deg: number, dist: number): { x: number; z: number } {
  const a = (deg * Math.PI) / 180;
  const p = { x, z };
  for (let i = 0; i < dist / 0.05; i++) {
    p.x += Math.cos(a) * 0.05;
    p.z += Math.sin(a) * 0.05;
    c.resolve(p, 0.5);
  }
  return p;
}

describe('rào quanh khu chuồng (R-NONG-1, V-198, R-LANG-2 — V-335)', () => {
  it('R-LANG-2 (V-335): đảo khu chuồng nối liền đảo nhà phía đông; một chuỗi rào gỗ liền nối hai đầu tường đông, men trong mép đất (đất đổ xuống vực sau rào 0,5 … 3 m), chân trụ bám đất (lệch ≤ 0,15 m)', () => {
    expect(farmIsland).toMatchObject({ x: 16, z: -3.5, r: 14, to: [28, -3.5] });
    expect(spec.fenceStyle.kind).toBe('go');
    expect(ring[0].from).toEqual([11.5, -16.4]); // đầu bắc tường đông
    expect(ring[ring.length - 1].to).toEqual([11.5, 8.5]); // đầu nam tường đông (nối rào nam sân nhà)
    for (let i = 1; i < ring.length; i++) expect(ring[i].from).toEqual(ring[i - 1].to);
    for (const f of ring) {
      const mid = hf.heightAt((f.from[0] + f.to[0]) / 2, (f.from[1] + f.to[1]) / 2);
      for (let t = 0; t <= 1; t += 0.05) {
        const x = f.from[0] + (f.to[0] - f.from[0]) * t;
        const z = f.from[1] + (f.to[1] - f.from[1]) * t;
        expect(Math.abs(hf.heightAt(x, z) - mid), `rào (${x.toFixed(1)}; ${z.toFixed(1)})`).toBeLessThan(0.15);
        if (x < 16) continue; // đoạn nối vào đầu tường (đất đảo nhà rộng hơn)
        // ra ngoài (xa trục đảo): đất đổ xuống vực trong 0,5 … 3 m
        const ax = Math.max(16, Math.min(28, x));
        const [ux, uz] = [x - ax, z - CZ].map((v) => v / Math.hypot(x - ax, z - CZ));
        let e = 0;
        while (hf.heightAt(x + ux * e, z + uz * e) > -0.6 && e < 6) e += 0.05;
        expect(e, `rào (${x.toFixed(1)}; ${z.toFixed(1)})`).toBeGreaterThan(0.5);
        expect(e, `rào (${x.toFixed(1)}; ${z.toFixed(1)})`).toBeLessThan(3);
      }
    }
  });

  it('R-LANG-2 (V-335): từ giữa khu chuồng đi mọi hướng đều dừng trên đất (rào / tường chặn trước mép, không rơi); đi tây theo lối đất qua cổng tre về sân nhà', () => {
    for (let deg = 0; deg < 360; deg += 10) {
      const p = walk(CX, CZ, deg, 30);
      expect(hf.heightAt(p.x, p.z), `hướng ${deg}°`).toBeGreaterThan(-0.3);
    }
    const home = walk(25.9, -5, 180, 30); // lối đất z −5 → cổng tre (11,5; −5) → sân
    expect(home.x).toBeLessThan(0);
    expect(home.z).toBeCloseTo(-5, 1);
    const farm = walk(2, -5, 0, 20); // từ sân đi đông qua cổng (V-335: bỏ vòng "Nông trại", cổng mở)
    expect(farm.x).toBeGreaterThan(20);
  });

  it('R-NONG-1 (V-198): rào không cắt chuồng / thùng thức ăn / lối đất', () => {
    const f = spec.farm;
    const keep = [
      ...farmKeepOut(f).map((k) => ({ x0: k.from[0], z0: k.from[1], x1: k.to[0], z1: k.to[1] })),
      ...(f.feeder ? [{ x0: f.feeder.x - 1.5, z0: f.feeder.z - 1.5, x1: f.feeder.x + 1.5, z1: f.feeder.z + 1.5 }] : []),
      ...spec.paths.filter((p) => p.dirt && Math.max(p.from[0], p.to[0]) > 12).map((p) => ({
        x0: Math.max(12, Math.min(p.from[0], p.to[0])) - p.width, z0: Math.min(p.from[1], p.to[1]) - p.width,
        x1: Math.max(p.from[0], p.to[0]) + p.width, z1: Math.max(p.from[1], p.to[1]) + p.width,
      })),
    ];
    for (const s of ring) {
      for (let t = 0; t <= 1; t += 0.05) {
        const x = s.from[0] + (s.to[0] - s.from[0]) * t;
        const z = s.from[1] + (s.to[1] - s.from[1]) * t;
        for (const k of keep) expect(x > k.x0 && x < k.x1 && z > k.z0 && z < k.z1, `rào (${x.toFixed(1)}; ${z.toFixed(1)})`).toBe(false);
      }
    }
  });
});
