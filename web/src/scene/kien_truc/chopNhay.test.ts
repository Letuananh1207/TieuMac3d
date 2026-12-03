import * as THREE from 'three';
import { describe, expect, it, vi } from 'vitest';

// V-314 / L-?1: chớp nháy (z-fighting) ở các toà Khởi Nguyên Trấn. Quét RIÊNG từng toà vào được (trước khi gộp khối —
// quét cả cảnh sau `mergeSoft` không thấy hai mặt trùng nằm chung một khối gộp) + lớp phủ ánh đèn trong gian.
const ctx: unknown = new Proxy({}, { get: (_t, key) => (key === 'measureText' ? () => ({ width: 10 }) : key === 'getImageData' ? () => ({ data: new Uint8ClampedArray(4) }) : () => ctx) });
vi.stubGlobal('document', { createElement: () => ({ width: 0, height: 0, style: {}, getContext: () => ctx }) });

const { loadScene } = await import('../loadSpec');
const { scanZFight } = await import('../zfightScan');
const { addRoomPools, ROOM_POOL_GAP } = await import('../quangDen');
const { RUG_BORDER_TOP, RUG_TOP } = await import('./trang_tri_trong');
const { cuaHang } = await import('./cua_hang');
const { tiemMay } = await import('./tiem_may');
const { traLau } = await import('./tra_lau');
const { lauSach } = await import('./lau_sach');

const spec = loadScene('tong-mon').spec;
const style = spec.buildingStyle as never;
type B = (g: THREE.Group, b: never, s: never, fade: THREE.Group, low: THREE.Group) => unknown;
const TOA: Record<string, B> = { 'cua-hang': cuaHang as B, 'tiem-may': tiemMay as B, 'tra-lau': traLau as B, 'lau-sach': lauSach as B };

describe('(L-?1) Khởi Nguyên Trấn — không mặt trùng gây chớp', () => {
  for (const b of spec.buildings.filter((x) => x.kind && TOA[x.kind])) {
    it(`(L-?1): ${b.id} (${b.kind}) — không có cặp mặt trùng khác màu`, () => {
      const g = new THREE.Group();
      const fade = new THREE.Group();
      const low = new THREE.Group();
      g.add(fade, low);
      TOA[b.kind!](g, { ...b, x: 0, z: 0, rotY: 0 } as never, style, fade, low);
      const hits = scanZFight(g);
      expect(hits.map((h) => `${h.at.join(';')} ${h.a} × ${h.b}`)).toEqual([]);
    });
  }

  it('(L-?1): lớp ánh ấm trong gian không đẩy độ sâu theo độ dốc (tấm vách nhìn sát cạnh vẽ đè lên cột → sọc)', () => {
    const scene = new THREE.Scene();
    const pools = [
      { x: 0, y: 0, z: 0, r: 1 },
      { x: 0, y: 1, z: 0, r: 1, kind: 'tuong' as const, h: 1 },
    ];
    for (const tint of [false, true]) {
      const m = addRoomPools(scene, pools, '#ff9e48', 0.6, true, 1, tint)!.material as THREE.MeshBasicMaterial;
      expect(m.depthWrite).toBe(false);
      expect(m.polygonOffsetFactor).toBe(0);
    }
    expect(ROOM_POOL_GAP).toBeGreaterThanOrEqual(0.01);
  });

  it('(L-?1): thảm — các lớp cách nhau ≥ 1 cm, đĩa sáng sàn nằm trên mặt thảm ≥ 1 cm', () => {
    expect(RUG_TOP - RUG_BORDER_TOP).toBeGreaterThanOrEqual(0.01);
    expect(ROOM_POOL_GAP - RUG_TOP).toBeGreaterThanOrEqual(0.01);
  });
});
