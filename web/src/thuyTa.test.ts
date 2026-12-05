import * as THREE from 'three';
import { describe, expect, it, vi } from 'vitest';
import { Colliders } from './collision/colliders';
import { canStep } from './player/controller';
import { clearanceAt } from './scene/routeCheck';

/**
 * Mặc Trì Thuỷ Tạ (V-317, concept 2026-12-03.4 hướng A; R-NGOI-1, R-AO-1, R-VA-1, R-HUD-4): ao nới 12 × 9, thuỷ tạ 3 gian bờ đông
 * chìa 3 m ra mặt nước, ghế mỹ nhân kháo ba mặt nước (6 chỗ) + đệm cói sau án, khe 2 bậc cho cá ăn. Cảnh thật đủ lớp.
 */
const ctx: unknown = new Proxy({}, { get: (_t, key) => (key === 'measureText' ? () => ({ width: 10 }) : key === 'getImageData' ? () => ({ data: new Uint8ClampedArray(4) }) : () => ctx) });
vi.stubGlobal('document', { createElement: () => ({ width: 0, height: 0, style: {}, getContext: () => ctx }) });
vi.stubGlobal('window', { devicePixelRatio: 1, innerWidth: 390, innerHeight: 844, addEventListener: () => {} });

const { loadScene } = await import('./scene/loadSpec');
const { buildWorld } = await import('./scene/world');

const spec = loadScene(null).spec;
const colliders = new Colliders();
const world = buildWorld(new THREE.Scene(), colliders, spec);
const ta = spec.buildings.find((b) => b.id === 'mac-tri-dinh')!;
const pond = spec.water.find((w) => w.x === 31.3 && w.z === 15)!;
const y0 = world.surface.heightAt(30, 6); // sân bờ bắc ao

const STEP = 0.25;
const key = (i: number, j: number): string => `${i},${j}`;
/** Ô đi tới được từ (x0, z0) trong khung Mặc Trì (x 17 … 43, z 3 … 26) — vật cản + bước địa hình / tấm như nhân vật. */
function reach(x0: number, z0: number): Set<string> {
  const s = [Math.round(x0 / STEP), Math.round(z0 / STEP)] as const;
  const seen = new Set<string>([key(...s)]);
  const queue: [number, number][] = [[s[0], s[1]]];
  const yAt = new Map<string, number>([[key(...s), world.surface.heightAt(x0, z0)]]);
  while (queue.length) {
    const [i, j] = queue.pop()!;
    const fy = yAt.get(key(i, j))!;
    for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const [ni, nj] = [i + di, j + dj];
      const k = key(ni, nj);
      const [x, z] = [ni * STEP, nj * STEP];
      if (seen.has(k) || x < 17 || x > 43 || z < 3 || z > 26) continue;
      const ny = world.surface.heightAt(x, z, fy);
      if (clearanceAt(colliders, x, z, ny) <= 0.45) continue;
      if (!canStep(world.surface, i * STEP, j * STEP, x, z, fy)) continue;
      seen.add(k);
      yAt.set(k, ny);
      queue.push([ni, nj]);
    }
  }
  return seen;
}
const ok = reach(30, 6);
const at = (x: number, z: number): boolean => ok.has(key(Math.round(x / STEP), Math.round(z / STEP)));

describe('Mặc Trì Thuỷ Tạ (V-317)', () => {
  it('đặc tả: ao 12 × 9; thuỷ tạ quay mặt ra ao (tây), sàn chìa 3 m ra mặt nước', () => {
    expect([pond.w, pond.d]).toEqual([12, 9]); // nửa cạnh ≤ 6: 水 giữa mặt ao (AO_NHO)
    expect(ta.kind).toBe('thuy-ta');
    expect(ta.rotY).toBe(270);
    expect(ta.x - ta.d / 2 + (ta.ta?.over ?? 3)).toBeCloseTo(pond.x + pond.w! / 2); // bờ đông ao = chỗ sàn bắt đầu chìa
  });

  it('R-VA-1: đi từ sân lên sàn thuỷ tạ (bậc hai đầu), ra tới mép sàn chìa và xuống bậc khe; không lọt xuống mặt ao', () => {
    expect(at(38.9, 9)).toBe(true); // lối bắc
    expect(at(36.4, 15)).toBe(true); // gian giữa, trước án
    expect(at(39.4, 13)).toBe(true); // sau án (lối tới đệm cói)
    expect(at(35.2, 13)).toBe(true); // phần chìa ra nước
    expect(at(33.9, 15)).toBe(true); // bậc trên khe
    expect(world.surface.heightAt(35.2, 13, y0 + 0.45)).toBeCloseTo(y0 + 0.45, 1);
    for (const [x, z] of [[33, 15], [32, 13], [34.8, 10.7], [34.8, 19.3], [30, 15], [26, 12]] as const) expect([x, z, at(x, z)]).toEqual([x, z, false]);
  });

  it('R-NGOI-1: 6 chỗ ghế mỹ nhân kháo (4 mặt trước nhìn ra ao về tây, 2 đầu nhìn bắc / nam) + đệm cói sau án quay ra ao', () => {
    const seats = world.seats.filter((s) => s.x > 33 && s.x < 41.5 && s.z > 10 && s.z < 20);
    const ghe = seats.filter((s) => s.hold === 'lan-can');
    expect(ghe).toHaveLength(6);
    for (const s of ghe) expect(s.y).toBeCloseTo(y0 + 0.9, 1);
    expect(ghe.filter((s) => Math.sin(s.rotY) < -0.9)).toHaveLength(4); // nhìn −x (ao)
    expect(ghe.filter((s) => Math.abs(Math.cos(s.rotY)) > 0.9)).toHaveLength(2);
    const dem = seats.filter((s) => s.study);
    expect(dem).toHaveLength(1);
    expect(Math.sin(dem[0].rotY)).toBeLessThan(-0.9);
    // đứng được trong tầm nút "Ngồi" (1,2 m) của từng chỗ
    const near = (x: number, z: number): boolean => [...ok].some((k) => { const [i, j] = k.split(',').map(Number); return Math.hypot(i * STEP - x, j * STEP - z) < 1.1; });
    for (const s of seats) expect([s.x, s.z, near(s.x, s.z)]).toEqual([s.x, s.z, true]);
  });

  it('R-AO-1: một chỗ cho cá ăn ở bậc trên khe, nhìn ra ao; chỗ mồi trên mặt nước trong ao', () => {
    expect(world.feeds).toHaveLength(1);
    const f = world.feeds[0];
    expect(f.x).toBeCloseTo(34.09, 1);
    expect(f.z).toBeCloseTo(15);
    expect(Math.sin(f.rotY)).toBeLessThan(-0.9);
    expect(f.lure.x).toBeLessThan(f.x - 1);
    expect(f.lure.x).toBeGreaterThan(pond.x - pond.w! / 2);
  });
});

describe('mái thuỷ tạ kiểu nhà búp bê (R-HUD-2, V-334)', () => {
  it('R-HUD-2: nhân vật đứng dưới mái, camera cao trên mép mái → mái ẩn; ra ngoài → hiện', () => {
    const scene = new THREE.Scene();
    const w = buildWorld(scene, new Colliders(), spec);
    let roof: THREE.Object3D | undefined;
    scene.traverse((o) => {
      if (o.userData.taRoof) roof = o.userData.taRoof as THREE.Object3D;
    });
    expect(roof).toBeDefined();
    const y = w.surface.heightAt(ta.x, ta.z);
    w.update(0.016, new THREE.Vector3(ta.x, y, ta.z), new THREE.Vector3(ta.x + 6, y + 9, ta.z));
    expect(roof!.visible).toBe(false);
    w.update(0.016, new THREE.Vector3(ta.x + 12, y, ta.z), new THREE.Vector3(ta.x + 18, y + 9, ta.z));
    expect(roof!.visible).toBe(true);
  });
});
