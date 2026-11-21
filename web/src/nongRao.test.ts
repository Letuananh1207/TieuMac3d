import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { Colliders } from './collision/colliders';
import { loadScene } from './scene/loadSpec';
import { addFences } from './scene/lanCan';
import { farmKeepOut, pondAt, pondSeats } from './scene/nongSpec';
import { buildHeightfield } from './scene/terrainHeight';

/**
 * Rào quanh đảo nông trại (V-198, người dùng 2026-11-22: "quanh đảo nông trại cũng cần có hàng rào") — cùng kiểu rào gỗ
 * men mép đảo của sân nhà (V-183), quây kín đảo, chỉ chừa cổ Bến mây (lối duy nhất ra vòng "Về nhà").
 */
const farm = loadScene('nong-trai').spec;
const hf = buildHeightfield(farm.terrain, farm.paths);
const ring = farm.fences.slice(3); // ba đoạn đầu: lan can Bến mây (V-154)
const c = new Colliders();
addFences(new THREE.Scene(), c, farm);

/** Đi thẳng từ tâm đảo theo góc `deg` 20 m, va chạm lan can (bán kính người 0,5 — như R-VA-1). */
function walkOut(deg: number): { x: number; z: number } {
  const a = (deg * Math.PI) / 180;
  const p = { x: 0, z: 0 };
  for (let i = 0; i < 400; i++) {
    p.x += Math.cos(a) * 0.05;
    p.z += Math.sin(a) * 0.05;
    c.resolve(p, 0.5);
  }
  return p;
}

describe('rào quanh đảo nông trại (R-NONG-1, V-198)', () => {
  it('R-NONG-1 (V-198): một chuỗi rào gỗ liền nối hai lan can Bến mây, men sát mép đảo (cách chỗ đất đổ xuống vực 0,5 … 2,5 m), chân trụ bám đất (lệch ≤ 0,15 m)', () => {
    expect(farm.fenceStyle.kind).toBe('go');
    expect(ring[0].from).toEqual([-16.2, 1.3]); // nối đầu lan can bắc… (z dương) của bến
    expect(ring[ring.length - 1].to).toEqual([-16.2, -4.3]); // …vòng quanh đảo tới đầu lan can kia
    for (let i = 1; i < ring.length; i++) expect(ring[i].from).toEqual(ring[i - 1].to);
    for (const f of ring) {
      // thanh ngang dựng theo độ cao giữa đoạn (lanCan.ts) — đất dọc đoạn không lệch quá (gần mép lưới địa hình đã trĩu xuống)
      const mid = hf.heightAt((f.from[0] + f.to[0]) / 2, (f.from[1] + f.to[1]) / 2);
      for (let t = 0; t <= 1; t += 0.05) {
        const x = f.from[0] + (f.to[0] - f.from[0]) * t;
        const z = f.from[1] + (f.to[1] - f.from[1]) * t;
        expect(Math.abs(hf.heightAt(x, z) - mid), `rào (${x.toFixed(1)}; ${z.toFixed(1)})`).toBeLessThan(0.15);
        const r = Math.hypot(x, z);
        if (x < -13.3 && z > -5 && z < 2) continue; // đoạn nối vào doi bến
        // đi tiếp ra ngoài tâm: đất đổ xuống vực trong 0,5 … 2,5 m (vòng ra sau biển ao: sát mép hơn)
        let e = r;
        while (hf.heightAt((x * e) / r, (z * e) / r) > -0.6 && e < r + 4) e += 0.05;
        expect(e - r).toBeGreaterThan(0.5);
        expect(e - r).toBeLessThan(2.5);
      }
    }
  });

  it('R-NONG-1 (V-198): đi từ giữa đảo về mọi hướng (trừ cổ bến) đều bị rào chặn trước mép — không rơi', () => {
    for (let deg = 0; deg < 360; deg += 10) {
      if (deg >= 170 && deg <= 200) continue; // cổ Bến mây (lối ra vòng "Về nhà")
      const p = walkOut(deg);
      expect(Math.hypot(p.x, p.z), `hướng ${deg}°`).toBeLessThan(15);
      expect(hf.heightAt(p.x, p.z)).toBeGreaterThan(-0.3);
    }
  });

  it('R-NONG-1 (V-198): rào chừa lối đất ra Bến mây, không cắt chuồng / ao / đệm câu / biển ao / thùng thức ăn / lối', () => {
    // lối chính từ nông trại ra bến thông tới vòng "Về nhà"
    const q = { x: 0.9, z: -1.5 };
    for (let i = 0; i < 400; i++) {
      q.x -= 0.05;
      c.resolve(q, 0.5);
    }
    expect(q.x).toBeLessThan(-19);
    const f = farm.farm;
    const sign = pondAt(f.pond, f.pond.sign!.angle, f.pond.sign!.dist);
    const keep = [
      // ao: khung bao chữ nhật (farmKeepOut) phình tới góc trống — xét vòng ao + đệm + biển riêng
      ...farmKeepOut(f).filter((k) => k.label !== 'Ao cá').map((k) => ({ x0: k.from[0], z0: k.from[1], x1: k.to[0], z1: k.to[1] })),
      ...pondSeats(f.pond).map((s) => ({ x0: s.x - 1, z0: s.z - 1, x1: s.x + 1, z1: s.z + 1 })),
      ...(f.feeder ? [{ x0: f.feeder.x - 1.5, z0: f.feeder.z - 1.5, x1: f.feeder.x + 1.5, z1: f.feeder.z + 1.5 }] : []),
      ...farm.paths.filter((p) => p.from[0] > -13).map((p) => ({
        x0: Math.min(p.from[0], p.to[0]) - p.width, z0: Math.min(p.from[1], p.to[1]) - p.width,
        x1: Math.max(p.from[0], p.to[0]) + p.width, z1: Math.max(p.from[1], p.to[1]) + p.width,
      })),
    ];
    for (const s of ring) {
      for (let t = 0; t <= 1; t += 0.05) {
        const x = s.from[0] + (s.to[0] - s.from[0]) * t;
        const z = s.from[1] + (s.to[1] - s.from[1]) * t;
        expect(Math.hypot(x - f.pond.x, z - f.pond.z)).toBeGreaterThan(f.pond.r + 1.5);
        expect(Math.hypot(x - sign[0], z - sign[1]), 'cách biển ao').toBeGreaterThan(0.9);
        for (const k of keep) expect(x > k.x0 && x < k.x1 && z > k.z0 && z < k.z1, `rào (${x.toFixed(1)}; ${z.toFixed(1)})`).toBe(false);
      }
    }
  });
});
