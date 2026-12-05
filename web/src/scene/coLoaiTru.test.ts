import * as THREE from 'three';
import { describe, expect, it, vi } from 'vitest';
import { Colliders } from '../collision/colliders';

// canvas 2D giả (biển, vôi, ngói vẽ bằng canvas): mọi lệnh vẽ trả lại chính nó
const ctx: unknown = new Proxy({}, { get: (_t, key) => (key === 'measureText' ? () => ({ width: 10 }) : key === 'getImageData' ? () => ({ data: new Uint8ClampedArray(4) }) : () => ctx) });
vi.stubGlobal('document', { createElement: () => ({ width: 0, height: 0, style: {}, getContext: () => ctx }) });
vi.stubGlobal('window', { devicePixelRatio: 1, innerWidth: 390, innerHeight: 844, addEventListener: () => {} });

const { loadScene } = await import('./loadSpec');
const { buildWorld } = await import('./world');
const { grassOnBuilt, grassSpots, noGrassZones } = await import('./coLoaiTru');

/** Cảnh có cỏ / hoa trang trí rải trên địa hình. */
const SCENES = ['nha-ta', 'lang-que', 'tong-mon', 'giang-nam', 'rung-truc', 'truong-thanh', 'tu-cam-thanh'];

describe('R-VA-7 cỏ trang trí chỉ trên mặt cỏ, không trên nền công trình (L-?1)', () => {
  it('(L-?1) Nhà của ta: không búi cỏ / bông hoa nào trong khối luống vườn rau', () => {
    const spec = loadScene('nha-ta').spec;
    const scene = new THREE.Scene();
    buildWorld(scene, new Colliders(), spec);
    const g = spec.garden;
    const half = g.size / 2;
    const spots = grassSpots(scene);
    expect(spots.length).toBeGreaterThan(20); // sân vẫn có cỏ (đỏ trước: 3 búi trên luống, 2 trên nền nhà)
    const onBeds = spots.filter((p) => g.plots.some((o) => Math.abs(p.x - o.x) <= half && Math.abs(p.z - o.z) <= half));
    expect(onBeds).toEqual([]);
    // cả nền đất nện viền đá (vườn không rào) cũng không có cỏ
    const onBorder = spots.filter((p) => g.border.some((b) => p.x >= Math.min(b.from[0], b.to[0]) && p.x <= Math.max(b.from[0], b.to[0]) && p.z >= Math.min(b.from[1], b.to[1]) && p.z <= Math.max(b.from[1], b.to[1])));
    expect(onBorder).toEqual([]);
  }, 120_000);

  it('mặt nạ có đủ các loại nền: luống, nền nhà, nền khu, đôn, bàn trà, vòng sáng (V-216 bỏ ao sân)', () => {
    const spec = loadScene('nha-ta').spec;
    const what = noGrassZones(spec).map((z) => z.what).join(' | ');
    for (const k of ['luống o-1', 'nền vườn', 'nhà chinh-phong', 'terrain.floors[0]', 'chỗ ngồi', 'props[0]', 'portals[0]']) expect(what).toContain(k);
  });

  it('nông trại (V-335): khu chuồng Nhà của ta — sân gà, chuồng bò, thùng thức ăn trong mặt nạ (không ao); ao làng — đệm câu', () => {
    const what = noGrassZones(loadScene('nha-ta').spec).map((z) => z.what).join(' | ');
    for (const k of ['sân gà', 'chuồng bò', 'thùng thức ăn']) expect(what).toContain(k);
    expect(what).not.toContain('ao cá');
    expect(noGrassZones(loadScene('lang-que').spec).map((z) => z.what).join(' | ')).toContain('đệm câu');
  });

  for (const id of SCENES) {
    it(`${id}: không cụm cỏ / hoa nào rơi vào vùng loại trừ`, () => {
      const spec = loadScene(id).spec;
      const scene = new THREE.Scene();
      buildWorld(scene, new Colliders(), spec);
      const hits = grassOnBuilt(spec, scene);
      if (hits.length) console.log(`${id}: ${hits.length} — ${hits.slice(0, 10).map((h) => `${h.what} (${h.x.toFixed(1)}; ${h.z.toFixed(1)})`).join(' · ')}`);
      expect(hits).toEqual([]);
    }, 300_000);
  }
});
