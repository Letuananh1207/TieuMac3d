import * as THREE from 'three';
import { describe, expect, it, vi } from 'vitest';
import { Colliders } from './collision/colliders';
import { canStep } from './player/controller';
import { clearanceAt } from './scene/routeCheck';
import { hallLayout, hallToWorld } from './scene/giangDienLayout';

/**
 * Long Cung — Thuỷ Tinh Giảng Điện (V-332, concept 2026-12-05.2 hướng A; R-HANH-11, R-VA-1, R-VA-3, R-NPC-15, R-HUD-4): đông
 * Quảng Trường quanh (19; 31) mặt quay tây; nền 3 bậc đi lên được, cột / vách / bình phong chặn, Long Vương đứng trên đài giảng.
 */
const ctx: unknown = new Proxy({}, { get: (_t, key) => (key === 'measureText' ? () => ({ width: 10 }) : key === 'getImageData' ? () => ({ data: new Uint8ClampedArray(4) }) : () => ctx) });
vi.stubGlobal('document', { createElement: () => ({ width: 0, height: 0, style: {}, getContext: () => ctx }) });
vi.stubGlobal('window', { devicePixelRatio: 1, innerWidth: 390, innerHeight: 844, addEventListener: () => {} });

const { loadScene } = await import('./scene/loadSpec');
const { buildWorld } = await import('./scene/world');
const { DEFAULT_SCENE } = await import('./scene/spec');
const { DIALOGS } = await import('./zones/dialogs');
const { cuChiCua } = await import('./player/cuChi');

const spec = loadScene('bong-lai').spec;
const colliders = new Colliders();
const world = buildWorld(new THREE.Scene(), colliders, spec);
const hall = spec.seaFloor.halls[0];
const L = hallLayout(hall);
const w = (p: [number, number]) => hallToWorld(hall, p);

const STEP = 0.5;
const key = (i: number, j: number): string => `${i},${j}`;
const ok = (() => {
  const [x0, z0] = spec.player.start;
  const seen = new Set<string>([key(Math.round(x0 / STEP), Math.round(z0 / STEP))]);
  const queue: [number, number][] = [[Math.round(x0 / STEP), Math.round(z0 / STEP)]];
  while (queue.length) {
    const [i, j] = queue.pop()!;
    for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const ni = i + di;
      const nj = j + dj;
      const k = key(ni, nj);
      if (seen.has(k) || Math.abs(ni * STEP - 2) > 46 || Math.abs(nj * STEP - 32) > 48) continue;
      if (clearanceAt(colliders, ni * STEP, nj * STEP) <= 0.45) continue;
      if (!canStep(world.surface, i * STEP, j * STEP, ni * STEP, nj * STEP)) continue;
      seen.add(k);
      queue.push([ni, nj]);
    }
  }
  return seen;
})();
const at = (x: number, z: number): boolean => ok.has(key(Math.round(x / STEP), Math.round(z / STEP)));
const blocked = (x: number, z: number): boolean => clearanceAt(colliders, x, z) <= 0;

describe('Long Cung — Thuỷ Tinh Giảng Điện (V-332)', () => {
  it('R-HANH-11: đông Quảng Trường quanh (19; 31), mặt quay tây (trước điện hướng về quảng trường); nền ∅ 12 không lấn quảng trường', () => {
    expect(spec.seaFloor.halls).toHaveLength(1);
    expect(Math.hypot(hall.x - 19, hall.z - 31)).toBeLessThan(1.5);
    const [fx] = w([0, hall.r]); // mép trước
    expect(fx).toBeLessThan(hall.x);
    const plaza = spec.seaFloor.plazas[0];
    expect(Math.hypot(hall.x - plaza.x, hall.z - plaza.z)).toBeGreaterThan(plaza.r + hall.r + 2);
  });

  it('R-VA-3: đi từ quảng trường lên 3 bậc vào sàn điện, lên đài giảng; mặt sàn ≤ 0,6 m', () => {
    const [ex, ez] = w([0, L.ringR - 0.6]); // trong điện, ngay sau lối vào
    expect(at(ex, ez)).toBe(true);
    expect(world.surface.heightAt(ex, ez)).toBeCloseTo(L.floorY, 5);
    expect(L.floorY).toBeLessThanOrEqual(0.6);
    for (const t of L.tiers) expect(t.y / (L.tiers.indexOf(t) + 1)).toBeLessThanOrEqual(0.3);
    for (const c of L.cushions) expect(at(...w(c)), String(c)).toBe(true); // giữa hai hàng đệm đi được
    const [dx, dz] = w([L.dais.x, L.dais.z + 0.6]); // trước chỗ Long Vương (NPC chưa dựng trong test)
    expect(world.surface.heightAt(dx, dz)).toBeCloseTo(L.floorY + L.dais.h, 5);
    expect(at(dx, dz)).toBe(true);
  });

  it('R-VA-1: 8 cột san hô, vách pha lê hai bên + sau, bình phong chặn; không đi xuyên vách từ ngoài vào', () => {
    expect(L.pillars).toHaveLength(8);
    for (const p of L.pillars) expect(blocked(...w(p))).toBe(true);
    for (const [a, b] of [...L.panels, ...L.screen]) expect(clearanceAt(colliders, ...w([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]))).toBeLessThanOrEqual(0.45); // người (r 0,5) không lọt
    const [bx, bz] = w([0, -L.ringR - 0.9]);
    expect(at(bx, bz)).toBe(true); // ngoài vách sau: đi vòng quanh điện được
  });

  it('R-VA-1: lối trục, lối nhánh đông, quảng trường vẫn thông', () => {
    for (const [x, z] of [[0.5, 36], [8, 29], [13.2, 23], [20.8, 19.4], [11, 31]] as const) expect([x, z, at(x, z)]).toEqual([x, z, true]);
  });

  it('R-NPC-15: Long Vương đứng trên đài trước bình phong, nhìn ra lối vào; cỡ ≈ 1,45 Tiểu Mặc; cử chỉ theo chuẩn', () => {
    const lv = spec.npcs.find((n) => n.id === 'long-vuong')!;
    const [tx, tz] = w(L.teacher);
    expect(Math.hypot(lv.x - tx, lv.z - tz)).toBeLessThan(0.05);
    expect(((lv.rotY ?? 0) - (hall.rotY ?? 0)) % 360).toBe(0);
    expect(lv.scale).toBeCloseTo(1.45, 2);
    const m = cuChiCua('long-vuong');
    expect(m.nhin).toBe('ca-than');
    expect(m.gat).toBe(true);
    expect(m.ranh.length).toBeGreaterThanOrEqual(2);
  });

  it('R-NPC-2 / R-HUD-4: Long Vương chỉ chào + báo giảng điện sắp khai giảng — chưa có cơ chế học; không chữ Hán', () => {
    const d = DIALOGS.find((x) => x.npc === 'long-vuong')!;
    expect(d.name).toBe('Long Vương');
    const line = d.lines.find((l) => l.id === d.start)!;
    expect(line.text).toMatch(/khai giảng/);
    expect(line.choices.map((c) => c.text)).toEqual(['Tạm biệt']);
    expect(line.text).not.toMatch(/[一-鿿]/);
  });

  it('đặc tả mặc định không có giảng điện — cảnh cũ không đổi', () => {
    expect(DEFAULT_SCENE.seaFloor.halls).toEqual([]);
  });
});
