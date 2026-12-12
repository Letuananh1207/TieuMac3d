import * as THREE from 'three';
import { describe, expect, it, vi } from 'vitest';
import { Colliders } from './collision/colliders';
import { onPath } from './scene/hinhBien';
import { clearanceAt } from './scene/routeCheck';
import { DECOR_HIDE_DIST, decorCell, decorCellShown, decorFootprints } from './scene/trangTriBienSpec';

/**
 * Long Cung — lượt trang trí dày như concept (V-278, R-HANH-10, R-TRO-1, R-NPC-1, R-VA-1): đá xám to ở mép, rào cọc quanh
 * Thuỷ Trại, cây san hô lớn, quạt, sò ốc, rương, chậu hai bên cổng; giữ lối / quảng trường / sân chủ trò / tầm nhìn trục;
 * vật nhỏ gộp theo ô, ẩn khi xa nhân vật.
 */
const ctx: unknown = new Proxy({}, { get: (_t, key) => (key === 'measureText' ? () => ({ width: 10 }) : key === 'getImageData' ? () => ({ data: new Uint8ClampedArray(4) }) : () => ctx) });
vi.stubGlobal('document', { createElement: () => ({ width: 0, height: 0, style: {}, getContext: () => ctx }) });
vi.stubGlobal('window', { devicePixelRatio: 1, innerWidth: 390, innerHeight: 844, addEventListener: () => {} });

const { loadScene } = await import('./scene/loadSpec');
const { buildWorld } = await import('./scene/world');

const spec = loadScene('bong-lai').spec;
const sea = spec.seaFloor;
const scene = new THREE.Scene();
const colliders = new Colliders();
const world = buildWorld(scene, colliders, spec);
const big = decorFootprints(sea);

describe('Long Cung trang trí (V-278, R-HANH-10)', () => {
  it('đủ loại vật như concept', () => {
    expect(sea.boulders.length).toBeGreaterThanOrEqual(20);
    expect(sea.fences.length).toBeGreaterThanOrEqual(4);
    expect(sea.coralTrees.length).toBeGreaterThanOrEqual(15);
    expect(sea.fans.length).toBeGreaterThanOrEqual(10);
    expect(sea.shells.length).toBeGreaterThanOrEqual(10);
    expect(sea.chests.length).toBeGreaterThanOrEqual(5);
    expect(sea.pots).toHaveLength(4);
    expect(sea.lamps.length).toBeGreaterThanOrEqual(20); // 8 trục + 12 lối nhánh
    expect(sea.kelp.some((k) => (k.h ?? 1) >= 1.5)).toBe(true); // rong cao
  });

  it('vật to (đá, rào, chậu) không đè lối, quảng trường, bãi hạc', () => {
    for (const b of big) {
      expect(onPath(spec.paths, b.x, b.z, b.r), `${b.what} (${b.x.toFixed(1)}; ${b.z.toFixed(1)}) trên lối`).toBe(false);
      for (const q of sea.plazas) expect(Math.hypot(b.x - q.x, b.z - q.z), b.what).toBeGreaterThan(q.r + b.r);
      expect(Math.hypot(b.x - spec.stoneYard.center[0], b.z - spec.stoneYard.center[1]), b.what).toBeGreaterThan(spec.stoneYard.radius + b.r);
    }
  });

  it('sân trước bốn chủ trò thoáng ≥ 3 m (R-TRO-1)', () => {
    for (const u of spec.chuTro.cum) {
      // vật to (đá, rào, chậu) không trong vòng 3 m quanh chỗ đứng + trước mặt (cụm vật của chủ trò — án, bến… — là của R-TRO-1)
      const a = ((u.rotY ?? 0) * Math.PI) / 180;
      for (const b of [...big, ...sea.chests.map((c, i) => ({ what: `chests[${i}]`, x: c.x, z: c.z, r: 0.6 }))]) {
        for (let d = 0; d <= 3; d += 0.5) {
          const x = u.x + Math.sin(a) * d;
          const z = u.z + Math.cos(a) * d;
          expect(Math.hypot(b.x - x, b.z - z), `${b.what} trước ${u.kieu} ${d} m`).toBeGreaterThan(b.r + 1.5);
        }
      }
      for (const b of big) expect(Math.hypot(b.x - u.x, b.z - u.z), `${b.what} sát ${u.kieu}`).toBeGreaterThan(3 + b.r);
    }
  });

  it('tầm nhìn bãi hạc → cổng → cung không có vật to (dải x −3,5 … 4,5)', () => {
    for (const b of big) if (b.z > 12 && b.z < 74) expect(b.x + b.r < -3.5 || b.x - b.r > 4.5, `${b.what} (${b.x}; ${b.z})`).toBe(true);
  });

  it('đá, rào, chậu chặn; cây san hô lớn đi xuyên được (R-VA-1)', () => {
    expect(clearanceAt(colliders, -17, 60)).toBeLessThanOrEqual(0); // tảng đá giữa
    expect(clearanceAt(colliders, -33.7, 0.4)).toBeLessThanOrEqual(0); // cọc rào sau Thuỷ Trại
    expect(clearanceAt(colliders, -5.7, 58.5)).toBeLessThanOrEqual(0); // chậu bên cổng (L-50: dời 0,9 m khỏi lối)
    expect(clearanceAt(colliders, -15, 26)).toBeGreaterThan(0.45); // cụm cây san hô lớn — không cản
  });

  it('ô vật nhỏ ẩn khi tâm ô cách nhân vật từ 38 m (như NPC — R-NPC-1)', () => {
    expect(DECOR_HIDE_DIST).toBe(38);
    const c = decorCell(22, 33);
    expect(decorCellShown(c.cx, c.cz, c.cx + 37.9, c.cz)).toBe(true);
    expect(decorCellShown(c.cx, c.cz, c.cx + 38, c.cz)).toBe(false);
    const cells = scene.children.filter((o) => o.name === 'trang-tri-o');
    expect(cells.length).toBeGreaterThan(10);
    world.update(0.016, { x: spec.player.start[0], z: spec.player.start[1] });
    const centre = (g: THREE.Object3D): THREE.Vector3 => new THREE.Box3().setFromObject(g, true).getCenter(new THREE.Vector3());
    const nearPalace = cells.filter((g) => decorCell(centre(g).x, centre(g).z).key === c.key); // ô đông Quảng Trường (chỗ Cung Vỏ Sò cũ — V-338)
    const nearStart = cells.filter((g) => Math.hypot(centre(g).x - spec.player.start[0], centre(g).z - spec.player.start[1]) < 12);
    expect(nearPalace.length).toBeGreaterThan(0);
    expect(nearPalace.every((g) => !g.visible)).toBe(true); // đông Quảng Trường (cách bãi hạc ≈ 42 m) ẩn
    expect(nearStart.length).toBeGreaterThan(0);
    expect(nearStart.every((g) => g.visible)).toBe(true);
    world.update(0.016, { x: 10, z: 31 }); // lên quảng trường → phía đông hiện
    expect(nearPalace.every((g) => g.visible)).toBe(true);
  });
});
