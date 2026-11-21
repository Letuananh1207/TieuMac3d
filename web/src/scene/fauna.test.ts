import * as THREE from 'three';
import { describe, expect, it, vi } from 'vitest';
import { Colliders } from '../collision/colliders';

/**
 * Thuyền nổi đúng trên mặt nước (L-30 — thuyền neo ở Chợ Đêm gần như chìm dưới mặt kênh): mọi cảnh có thuyền, đỉnh hộp bao thuyền
 * (= đỉnh mui, cũng là chỗ neo bong bóng 船 — `vatNeo.ts`) cao hơn mặt nước đúng bằng mui trên thân nổi, không thấp hơn.
 */
const ctx: unknown = new Proxy({}, { get: (_t, key) => (key === 'measureText' ? () => ({ width: 10 }) : key === 'getImageData' ? () => ({ data: new Uint8ClampedArray(4) }) : () => ctx) });
vi.stubGlobal('document', { createElement: () => ({ width: 0, height: 0, style: {}, getContext: () => ctx }) });
vi.stubGlobal('window', { devicePixelRatio: 1, innerWidth: 390, innerHeight: 844, addEventListener: () => {} });

const { loadScene } = await import('./loadSpec');
const { buildWorld } = await import('./world');
const { buildHeightfield } = await import('./terrainHeight');
const { vatNeo } = await import('./vatNeo');
const { vatKey } = await import('./vatTu');

/** đỉnh mui cao hơn gốc thuyền (m): mui tâm 0,35 + bán kính 0,72 */
const CANOPY_TOP = 1.07;

describe('thuyền nổi trên mặt nước (L-30)', () => {
  for (const id of ['giang-nam', 'bong-lai', 'rung-truc', 'to-lua', 'truong-thanh', 'tu-cam-thanh']) {
    it(`(L-30): ${id} — thuyền nổi, mạn lộ trên mặt nước`, () => {
      const spec = loadScene(id).spec;
      const hf = spec.terrain.enabled ? buildHeightfield(spec.terrain, spec.paths) : null;
      const g = (x: number, z: number): number => {
        const h = hf ? hf.heightAt(x, z) : 0;
        return Number.isFinite(h) ? h : 0;
      };
      buildWorld(new THREE.Scene(), new Colliders(), spec);
      spec.boats.forEach((b, i) => {
        const [x, z] = b.path[0];
        // mặt nước chứa điểm neo (kênh có kè: bờ ngoài mép 1,5 m − sunk — như water.ts)
        const w = spec.water.find((w) => (w.r !== undefined ? Math.hypot(x - w.x, z - w.z) <= w.r : Math.abs(x - w.x) <= (w.w ?? 0) / 2 && Math.abs(z - w.z) <= (w.d ?? 0) / 2));
        if (!w) return;
        const sunk = w.sunk ?? 0;
        const hw = (w.r ?? (w.w ?? 0) / 2) + 1.5;
        const hd = (w.r ?? (w.d ?? 0) / 2) + 1.5;
        const base = sunk > 0 ? Math.max(g(w.x + hw, w.z), g(w.x - hw, w.z), g(w.x, w.z + hd), g(w.x, w.z - hd)) : g(w.x, w.z);
        const surface = base + 0.06 - sunk;
        const top = vatNeo.get(vatKey.thuyen(i))!.top;
        expect.soft(top - surface, `thuyền ${i} (${x}; ${z})`).toBeGreaterThan(CANOPY_TOP);
        expect.soft(top - surface, `thuyền ${i} (${x}; ${z})`).toBeLessThan(CANOPY_TOP + 0.25);
      });
    });
  }
});
