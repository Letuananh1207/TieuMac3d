import * as THREE from 'three';
import { describe, expect, it, vi } from 'vitest';
import { Colliders } from './collision/colliders';
import type { XZ } from './scene/spec';

/**
 * Hai cầu thang đối xứng lên Học Đường + lối vòng quanh Truyền Tống Đài (V-237, người dùng 2026-11-22: "tạo thêm 1 cầu thang
 * đối xứng lên lớp học… truyền tống trận đang hơi vướng lối đi"): đài giữa, hai thang ôm hai bên; đài chỉ còn lối bậc nam /
 * bắc, lan can liền phía đông / tây; bục nới ra x ±10 (mép phẳng của lưới ô 2 m) → lối đá ≥ 2,5 m giữa lan can đài và mép bục
 * dẫn tới chân hai thang. Đi bộ có va chạm.
 */
// canvas 2D giả (biển, vôi, ngói vẽ bằng canvas): mọi lệnh vẽ trả lại chính nó
const ctx: unknown = new Proxy({}, { get: (_t, key) => (key === 'measureText' ? () => ({ width: 10 }) : key === 'getImageData' ? () => ({ data: new Uint8ClampedArray(4) }) : () => ctx) });
vi.stubGlobal('document', { createElement: () => ({ width: 0, height: 0, style: {}, getContext: () => ctx }) });
vi.stubGlobal('window', { devicePixelRatio: 1, innerWidth: 390, innerHeight: 844, addEventListener: () => {} });

const { loadScene, HOME_SCENE } = await import('./scene/loadSpec');
const { buildWorld } = await import('./scene/world');
const { PlayerController } = await import('./player/controller');
const { clearanceAt } = await import('./scene/routeCheck');

const spec = loadScene(HOME_SCENE).spec;
const colliders = new Colliders();
const world = buildWorld(new THREE.Scene(), colliders, spec);
for (const n of spec.npcs) if (!n.route) colliders.addCircle(n.x, n.z, 0.45); // NPC đứng là vật cản (như check-scene)

/** Lật toạ độ qua x = 0 (bên `s` = 1 đông, −1 tây). */
const side = (s: number, pts: XZ[]): XZ[] => pts.map(([x, z]) => [x * s, z]);

/** Từ Quảng Trường lên Thiên Bậc, vòng mép bục quanh đài, lên thang (đông: s = 1, tây: s = −1) tới sân Học Đường. */
const route = (s: number): XZ[] =>
  side(s, [
    [0, -12], // Quảng Trường, trước cổng bắc
    [0, -36.5], // đầu Thiên Bậc, trên bục đài
    [5.5, -37.6],
    [7.75, -41],
    [7.75, -51.5], // chân thang
    [24.25, -51.5], // chiếu nghỉ
    [24.25, -59],
    [8, -59], // đầu thang trên, sân Học Đường
    [6, -63],
  ]);

/** Cho nhân vật đi lần lượt các điểm (chạm để đi); trả chỗ đứng cuối + điểm đầu tiên không tới được. */
function walk(pts: XZ[]): { pos: THREE.Vector3; stuck: XZ | null } {
  const root = new THREE.Object3D();
  const facing = new THREE.Object3D();
  root.add(facing);
  const player = new PlayerController({ root, facing, animate: () => {} }, colliders, world.surface);
  root.position.set(pts[0][0], world.surface.heightAt(pts[0][0], pts[0][1]), pts[0][1]);
  for (const [x, z] of pts.slice(1)) {
    player.moveTarget = new THREE.Vector3(x, 0, z);
    for (let i = 0; i < 60 * 30 && player.moveTarget; i++) player.update(1 / 60, { x: 0, y: 0 }, 0, false);
    if (Math.hypot(root.position.x - x, root.position.z - z) > 0.6) return { pos: root.position.clone(), stuck: [x, z] };
  }
  return { pos: root.position.clone(), stuck: null };
}

describe('Hai thang đối xứng lên Học Đường (V-237)', () => {
  it('R-LOP-1: hai đoạn bậc tây đối xứng hai đoạn bậc đông qua x = 0 (cùng rộng), chiếu nghỉ tây y 11,75 có lan can, 2 đèn đá đối xứng', () => {
    const st = spec.terrain.stairs;
    for (const e of st.filter((s) => s.from[0] > 8 && s.from[1] < -50)) {
      expect(st).toContainEqual({ from: [-e.from[0], e.from[1]], to: [-e.to[0], e.to[1]], width: e.width });
    }
    const land = spec.terrain.plateaus.find((p) => p.from[0] === -26.5 && p.to[0] === -22)!;
    expect(land).toMatchObject({ y: 11.75, rail: true, pave: true });
    for (const z of [-51.2, -59.8]) {
      expect(spec.props.some((p) => p.kind === 'den-da' && p.x === 25.6 && p.z === z)).toBe(true);
      expect(spec.props.some((p) => p.kind === 'den-da' && p.x === -25.6 && p.z === z)).toBe(true);
    }
  });

  it('R-HANH-2: đài giữ vòng trận + 4 trụ, chỉ còn lối bậc nam / bắc (phía đông / tây lan can liền)', () => {
    expect(spec.teleport.center).toEqual([0, -44.5]);
    expect(spec.teleport.dais.pillars).toBe(4);
    expect([...spec.teleport.dais.stairs].sort()).toEqual(['bac', 'nam']);
  });

  it('R-VA-1: lối đá hai bên đài rộng ≥ 2,5 m — từ mép bục vào tới vật cản gần nhất (lan can, trụ, đèn, NPC)', () => {
    for (const s of [1, -1]) {
      for (let z = -39; z >= -50; z -= 0.5) {
        // tâm lối = giữa mép bục (|x| 9) và lan can đài; nửa bề rộng ≥ 1,25 m tới vật cản, mép bục cách tâm ≥ 1,25 m
        const x = s * 7.75;
        expect(clearanceAt(colliders, x, z), `(${x}; ${z})`).toBeGreaterThanOrEqual(1.25);
        // mặt lối phẳng 5,5 m cả bề ngang (không còn dốc bậc đông / tây của đài thò ra lối)
        for (let ax = 6.5; ax <= 9.9; ax += 0.4) expect(world.surface.heightAt(s * ax, z), `(${s * ax}; ${z})`).toBeCloseTo(5.5, 2);
      }
    }
  });

  for (const [s, name] of [[1, 'đông'], [-1, 'tây']] as const) {
    it(`R-VA-2: đi bộ có va chạm từ Quảng Trường vòng đài lên thang ${name} tới sân Học Đường (y 18)`, () => {
      const { pos, stuck } = walk(route(s));
      expect(stuck, `kẹt trước điểm ${JSON.stringify(stuck)} — đứng ở (${pos.x.toFixed(2)}; ${pos.z.toFixed(2)})`).toBeNull();
      expect(pos.y).toBeCloseTo(18, 1);
    });
  }
});
