import * as THREE from 'three';
import { describe, expect, it, vi } from 'vitest';
import { resetSignAtlas } from '../signAtlas';
import { DEFAULT_SCENE } from '../spec';
import { hoanhPhi } from './hoanh_phi';

// biển vẽ bằng canvas 2D: Node không có — canvas giả
const ctx: unknown = new Proxy({}, { get: (_t, key) => (key === 'measureText' ? () => ({ width: 10 }) : () => ctx) });
vi.stubGlobal('document', { createElement: () => ({ width: 0, height: 0, style: {}, getContext: () => ctx }) });

const plaque = DEFAULT_SCENE.buildingStyle.plaque;

describe('hoành phi — biển tên công trình (thiết kế 2026-11-22.3)', () => {
  it('cao = aspect × rộng (≈ 0,4), mặt biển nổi trước khối dày một `depth`', () => {
    resetSignAtlas();
    const g = hoanhPhi('Nhà của ta', 1.5, plaque);
    const bb = new THREE.Box3().setFromObject(g);
    expect(bb.max.x - bb.min.x).toBeCloseTo(1.5, 6);
    expect(bb.max.y - bb.min.y).toBeCloseTo(1.5 * plaque.aspect, 6);
    expect(plaque.aspect).toBeCloseTo(0.4, 6);
    expect(bb.max.z).toBeCloseTo(plaque.depth, 6);
    expect(bb.min.z).toBeGreaterThanOrEqual(-0.01);
  });

  it('mặt + khối dày của mọi biển dùng chung một vật liệu ảnh biển → gộp được (không thêm draw call)', () => {
    resetSignAtlas();
    const mats = new Set<THREE.Material>();
    for (const t of ['Tạp hoá', 'Trà lâu', 'Thư viện']) {
      hoanhPhi(t, 2, plaque).traverse((o) => o instanceof THREE.Mesh && mats.add(o.material as THREE.Material));
    }
    expect(mats.size).toBe(1);
    expect([...mats][0].alphaTest).toBeGreaterThan(0); // tai mây: phần ngoài viền trong suốt
  });
});
