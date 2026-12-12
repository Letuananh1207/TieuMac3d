import * as THREE from 'three';
import { describe, expect, it, vi } from 'vitest';
import { Colliders } from '../collision/colliders';
import type { LayeredGround } from '../collision/ground';

// canvas 2D giả (biển, vôi, ngói vẽ bằng canvas): mọi lệnh vẽ trả lại chính nó — như `cayChoc.test.ts`
const ctx: unknown = new Proxy({}, { get: (_t, key) => (key === 'measureText' ? () => ({ width: 10 }) : key === 'getImageData' ? () => ({ data: new Uint8ClampedArray(4) }) : () => ctx) });
vi.stubGlobal('document', { createElement: () => ({ width: 0, height: 0, style: {}, getContext: () => ctx }) });
vi.stubGlobal('window', { devicePixelRatio: 1, innerWidth: 390, innerHeight: 844, addEventListener: () => {} });

const { loadScene } = await import('./loadSpec');
const { buildWorld } = await import('./world');
const { curbBlockPads } = await import('./paths');
const { curbBlockedProblems } = await import('./duongKiem');

/** Cảnh có lối lát + nhà (Long Cung lối cát không gờ; gian trong không lối). */
const SCENES = ['tong-mon', 'lang-que', 'nha-ta'];

/**
 * L-50 vòng 2: bó vỉa không chui vào nền nhà / thềm / dốc trước cửa / thang ngoài (ảnh người dùng: gờ chạy vào chân cầu thang
 * trà lâu). Tấm nền lấy từ cảnh đã dựng (`world.surface.pads`, tấm nổi khỏi mặt đất).
 */
describe('L-50: bó vỉa dừng ở mép nền nhà / thang (cảnh đã dựng)', () => {
  for (const id of SCENES) {
    it(`${id}: không đoạn gờ nào nằm trong tấm nền nhà / thang`, () => {
      const spec = loadScene(id).spec;
      const world = buildWorld(new THREE.Scene(), new Colliders(), spec);
      const surface = world.surface as LayeredGround;
      const ground = (x: number, z: number): number => surface.base?.heightAt(x, z) ?? 0;
      const pads = curbBlockPads(surface.pads, ground);
      expect(curbBlockedProblems(spec, pads)).toEqual([]);
    }, 300_000);
  }
});
