import * as THREE from 'three';
import { describe, expect, it, vi } from 'vitest';
import { Colliders } from './collision/colliders';
import { canStep } from './player/controller';
import { clearanceAt } from './scene/routeCheck';
import { hallLayout, hallToWorld } from './scene/giangDienLayout';

/**
 * Long Cung — Thuỷ Tinh Giảng Điện (V-332, concept 2026-12-05.2 hướng A; R-HANH-11, R-VA-1, R-VA-3, R-NPC-15, R-HUD-4): giữa
 * vùng cuối trục bắc quanh (0,6; 5,5) mặt quay nam (V-337 đổi chỗ với Cung Vỏ Sò; V-336: nới rộng r 8,2, cột 5,4); nền 3 bậc đi lên được, cột / vách / bình phong chặn, Long Vương đứng trên đài giảng.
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
const scene3d = new THREE.Scene();
const world = buildWorld(scene3d, colliders, spec);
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
  it('R-HANH-11 (V-337): giữa vùng cuối trục bắc quanh (0,6; 5,5), mặt quay nam ra trục (lối vào thẳng trục); nền ∅ 16,4 không lấn quảng trường', () => {
    expect(spec.seaFloor.halls).toHaveLength(1);
    expect(Math.hypot(hall.x - 0.6, hall.z - 5.5)).toBeLessThan(1.5);
    const [fx, fz] = w([0, hall.r]); // mép trước
    expect(fz).toBeGreaterThan(hall.z);
    expect(Math.abs(fx - 0.6)).toBeLessThan(0.5); // trên trục cát
    expect(at(...w([0, hall.r + 1]))).toBe(true); // trước bậc: đầu trục cát
    expect(Math.hypot(hall.x - spec.seaFloor.palace.x, hall.z - spec.seaFloor.palace.z)).toBeGreaterThan(hall.r + spec.seaFloor.palace.plinthR + 2);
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

  it('R-HANH-11 (V-336): điện rộng, trần cao — sàn trong ≥ 1,4 lần bản cũ (vòng cột 4,6), cột cao ≥ 5 m, đèn lồng trên tầm đầu', () => {
    expect(L.ringR).toBeGreaterThanOrEqual(4.6 * 1.4);
    expect(L.pillarH).toBeGreaterThanOrEqual(5);
    expect(L.lanternY - 0.3).toBeGreaterThan(3.2); // đáy bầu đèn cao hơn đầu Long Vương trên đài (≈ 0,4 + 2,5)
    expect(L.dais.w).toBeGreaterThan(4.5);
  });

  it('R-HANH-11 (V-336): lối giữa thẳng từ lối vào tới đài không vướng đệm; đệm cách nhau ≥ 0,6 m', () => {
    const gap = (a: [number, number], b: [number, number]): number => Math.hypot(a[0] - b[0], a[1] - b[1]) - 0.8; // đệm ∅ 0,8
    for (const c of L.cushions) expect(Math.abs(c[0]) - 0.4, String(c)).toBeGreaterThanOrEqual(0.7); // lối giữa ≥ 1,4 m
    for (let i = 0; i < L.cushions.length; i++) for (let j = i + 1; j < L.cushions.length; j++) expect(gap(L.cushions[i], L.cushions[j])).toBeGreaterThanOrEqual(0.6);
    for (let z = L.dais.z + L.dais.d / 2 + 0.3; z < L.ringR; z += 0.5) expect(at(...w([0, z])), String(z)).toBe(true);
  });

  it('R-HANH-11 (V-336): bình phong nằm sau lưng Long Vương, cánh không vượt ra trước chỗ thầy đứng', () => {
    for (const [a, b] of L.screen) for (const p of [a, b]) expect(p[1]).toBeLessThan(L.teacher[1] - 0.3);
    for (const [a, b] of L.screen) for (const p of [a, b]) expect(Math.abs(p[0])).toBeLessThanOrEqual(L.dais.w / 2);
  });

  it('R-HANH-11 (V-336): bình phong ĐẶC, thấp ngang vai Long Vương — không kính trong suốt quanh thầy', () => {
    expect(L.screenH).toBeLessThanOrEqual(1.8); // Long Vương ≈ 2,5 m (cỡ 1,45): đỉnh bình phong dưới mặt
    const [tx, tz] = w(L.teacher);
    const p = new THREE.Vector3();
    const glassNear: string[] = [];
    scene3d.traverse((o) => {
      if (!(o instanceof THREE.Mesh) || !(o.material as THREE.Material).transparent) return;
      o.getWorldPosition(p);
      if (Math.hypot(p.x - tx, p.z - tz) < 2.2) glassNear.push(`${p.x.toFixed(1)},${p.z.toFixed(1)}`);
    });
    expect(glassNear).toEqual([]);
  });

  it('R-HANH-11 (V-336): camera trên mép mái khi người chơi trong điện (hoặc camera trong vòng hiên) → mái ẩn; ngoài xa → mái hiện', () => {
    const roof = scene3d.getObjectByName('mai-giang-dien')!;
    expect(roof.children.filter((o) => o instanceof THREE.Mesh).length).toBeLessThanOrEqual(2); // mái gộp 1 khối + minh châu
    const [px, pz] = w([0, 1]);
    const top = world.surface.heightAt(px, pz) + L.pillarH;
    const [ex, ez] = w([0, 1 + 14]); // camera xa phía trước, ngoài vòng hiên
    world.update(1 / 30, { x: px, y: L.floorY, z: pz }, { x: ex, y: top + 6, z: ez });
    expect(roof.visible).toBe(false);
    world.update(1 / 30, { x: px, y: L.floorY, z: pz }, { x: ex, y: top - 2, z: ez }); // camera gần dưới hiên: thấy trần
    expect(roof.visible).toBe(true);
    world.update(1 / 30, { x: 0.5, y: 0, z: 29 }, { x: -10, y: 12, z: 29 }); // ở quảng trường
    expect(roof.visible).toBe(true);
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
