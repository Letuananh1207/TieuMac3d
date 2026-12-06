import * as THREE from 'three';
import { describe, expect, it, vi } from 'vitest';
import { Colliders } from '../collision/colliders';
import type { LayeredGround } from '../collision/ground';

// canvas 2D giả (biển, vôi, ngói vẽ bằng canvas): mọi lệnh vẽ trả lại chính nó
const ctx: unknown = new Proxy({}, { get: (_t, key) => (key === 'measureText' ? () => ({ width: 10 }) : key === 'getImageData' ? () => ({ data: new Uint8ClampedArray(4) }) : () => ctx) });
vi.stubGlobal('document', { createElement: () => ({ width: 0, height: 0, style: {}, getContext: () => ctx }) });
vi.stubGlobal('window', { devicePixelRatio: 1, innerWidth: 390, innerHeight: 844, addEventListener: () => {} });

const { loadScene } = await import('./loadSpec');
const { buildWorld } = await import('./world');
const { hitProblem, treeHits, treeVolumes } = await import('./cayChoc');

/** Mọi cảnh có file đặc tả (`design/scene/*.json`). */
const SCENES = ['tong-mon', 'nha-ta', 'nha-ta-trong', 'lang-que', 'giang-nam', 'rung-truc', 'truong-thanh', 'tu-cam-thanh', 'bong-lai', 'to-lua'];

function hitsOf(id: string): string[] {
  const spec = loadScene(id).spec;
  const scene = new THREE.Scene();
  const colliders = new Colliders();
  const world = buildWorld(scene, colliders, spec);
  const surface = world.surface as LayeredGround;
  const base = (x: number, z: number): number => surface.base?.heightAt(x, z) ?? 0;
  return treeHits(scene, spec, treeVolumes(spec, surface.pads, surface, colliders, base), base).map(hitProblem);
}

describe('R-VA-8 cây không chọc vào nhà / lối / cầu thang (V-346)', () => {
  for (const id of SCENES) {
    it(`${id}: không cây nào chọc vào nền đi, lối, lòng nhà, vật cản`, () => {
      const hits = hitsOf(id);
      if (hits.length) console.log(`${id}: ${hits.length}\n  ${hits.join('\n  ')}`);
      expect(hits).toEqual([]);
    }, 300_000);
  }
});
