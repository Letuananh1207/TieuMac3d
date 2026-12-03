import * as THREE from 'three';
import { describe, expect, it, vi } from 'vitest';
import { Colliders } from './collision/colliders';
import type { XZ } from './scene/spec';

/**
 * Hai cầu thang đối xứng lên Học Đường (V-237) + Truyền Tống Đài lùi vào hốc núi (V-244, người dùng 2026-11-22: "chuyển
 * truyền tống trận xuống lùi vào trong núi để tránh vướng") + lan can quanh bề đài (V-245): đài trong hốc dưới sân Học Đường,
 * chỉ còn lối bậc nam; sân trước núi trống, đi thẳng tới chân hai thang; mép hở của bục có lan can đá, chừa đầu Thiên Bậc,
 * chân hai thang, miệng hốc, bậc chè trên cùng. Đi bộ có va chạm.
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

/** Từ Quảng Trường lên Thiên Bậc, đi thẳng qua sân trước núi tới chân thang (đông: s = 1, tây: s = −1), lên sân Học Đường. */
const route = (s: number): XZ[] =>
  side(s, [
    [0, -12], // Quảng Trường, trước cổng bắc
    [0, -36.5], // đầu Thiên Bậc, trên bục
    [9, -50.5], // thẳng chéo tới chân thang — không vòng
    [11, -51.5], // chân thang
    [24.25, -51.5], // chiếu nghỉ
    [24.25, -59],
    [8, -59], // đầu thang trên, sân Học Đường (trên mái hốc)
    [6, -63],
  ]);

/** Từ Quảng Trường lên Thiên Bậc, đi thẳng vào hốc lên bậc nam của đài tới vòng trận. */
const toRing: XZ[] = [
  [0, -12],
  [0, -36.5],
  [0, -48.5], // chân bậc nam
  [0, -55], // trên mặt đài, trong vòng
];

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

  it('R-HANH-2: đài lùi vào hốc núi (0; −57,5), giữ vòng trận + 4 trụ, chỉ còn lối bậc nam; về trấn bằng vòng đứng trước bậc nam', () => {
    expect(spec.teleport.center).toEqual([0, -57.5]);
    expect(spec.teleport.dais.pillars).toBe(4);
    expect(spec.teleport.dais.stairs).toEqual(['nam']);
    expect(spec.teleport.arrive).toBe('nam');
    expect(spec.alcoves).toHaveLength(1);
  });

  it('R-VA-1: sân trước núi trống — dải z −36 … −50 giữa hai chân thang không vật cản nào (đài không còn chắn)', () => {
    for (let z = -37; z >= -49; z -= 1) {
      for (let x = -7; x <= 7; x += 1) expect(clearanceAt(colliders, x, z), `(${x}; ${z})`).toBeGreaterThanOrEqual(0.9);
    }
  });

  it('R-VA-1: hốc núi — sàn 5,5 dưới mái, sân Học Đường trên mái vẫn 18 (tấm tầng trên); vách hốc chặn người ở sàn', () => {
    for (const [x, z] of [[-6.9, -54], [6.9, -54], [0, -49.5]] as XZ[]) expect(world.surface.heightAt(x, z, 5.5)).toBeCloseTo(5.5, 1);
    for (const [x, z] of [[0, -60], [8, -59], [-8, -62], [0, -66]] as XZ[]) expect(world.surface.heightAt(x, z, 18)).toBeCloseTo(18, 1);
    expect(clearanceAt(colliders, 8, -58, 5.5)).toBeLessThan(0);
    expect(clearanceAt(colliders, 0, -66, 5.5)).toBeLessThan(0);
    expect(clearanceAt(colliders, 8, -60, 18)).toBeGreaterThan(0.5); // trên sân Học Đường không vướng vách
    // lan can sân Học Đường chạy qua mép mái (z −57) chặn người trên sân, không chặn người đi vào hốc
    expect(clearanceAt(colliders, 9, -57, 18)).toBeLessThan(0.3);
    expect(clearanceAt(colliders, 9, -57, 5.5)).toBeLessThan(0); // trong vách hốc
    expect(clearanceAt(colliders, -9, -57, 18)).toBeLessThan(0.3);
  });

  it('R-VA-2: đi bộ từ Quảng Trường thẳng vào hốc, lên bậc nam tới vòng trận', () => {
    const { pos, stuck } = walk(toRing);
    expect(stuck, `kẹt trước điểm ${JSON.stringify(stuck)} — đứng ở (${pos.x.toFixed(2)}; ${pos.z.toFixed(2)})`).toBeNull();
    expect(pos.y).toBeCloseTo(6.5, 1);
  });

  it('R-VA-2: lan can bề đài (V-245) — đi ra mép đông / tây / nam ngoài khe thì dừng trên bục, không rơi; khe bậc chè vẫn sang được', () => {
    for (const [from, to] of [
      [[6, -40], [14, -40]],
      [[-6, -40], [-14, -40]],
      [[-6, -44], [-14, -44]],
      [[7, -37], [7, -30]],
      [[-7, -37], [-7, -30]],
    ] as [XZ, XZ][]) {
      const { pos } = walk([from, to]);
      expect(pos.y, `${JSON.stringify(from)} → ${JSON.stringify(to)}`).toBeCloseTo(5.5, 1);
      expect(Math.abs(pos.x)).toBeLessThan(10);
      expect(pos.z).toBeLessThan(-35);
    }
    // khe bậc chè trên cùng (z −49 … −47): qua mép bục sang lối lát bậc chè, cùng độ cao sân (V-296)
    const tea = walk([[6, -48], [14, -48]]);
    expect(tea.pos.x).toBeGreaterThan(10.5);
    expect(tea.pos.y).toBeCloseTo(5.5, 1);
  });

  for (const [s, name] of [[1, 'đông'], [-1, 'tây']] as const) {
    it(`R-VA-2: đi bộ có va chạm từ Quảng Trường vòng đài lên thang ${name} tới sân Học Đường (y 18)`, () => {
      const { pos, stuck } = walk(route(s));
      expect(stuck, `kẹt trước điểm ${JSON.stringify(stuck)} — đứng ở (${pos.x.toFixed(2)}; ${pos.z.toFixed(2)})`).toBeNull();
      expect(pos.y).toBeCloseTo(18, 1);
    });
  }
});

describe('bậc đá đông Đồi Chè (L-?1)', () => {
  // lối lát 5,5 trên cùng ↔ đầu bậc (27,5; −47,2) ↔ chân bậc (27,5; −36,5) cạnh biển "Đồi Chè"
  const down: XZ[] = [[6, -48], [14, -48], [27.5, -48], [27.5, -46.5], [27.5, -38], [27.5, -35.5]];
  it('R-VA-2 (L-?1): từ sân Truyền Tống Đài theo lối lát chè xuống bậc đá đông tới chân bậc', () => {
    const { pos, stuck } = walk(down);
    expect(stuck, `kẹt trước điểm ${JSON.stringify(stuck)} — đứng ở (${pos.x.toFixed(2)}; ${pos.y.toFixed(2)}; ${pos.z.toFixed(2)})`).toBeNull();
    expect(pos.y).toBeLessThan(2);
  });
  it('R-VA-2 (L-?1): từ chân bậc đá đông leo lên lối lát chè tới sân Truyền Tống Đài', () => {
    const { pos, stuck } = walk([...down].reverse());
    expect(stuck, `kẹt trước điểm ${JSON.stringify(stuck)} — đứng ở (${pos.x.toFixed(2)}; ${pos.y.toFixed(2)}; ${pos.z.toFixed(2)})`).toBeNull();
    expect(pos.y).toBeCloseTo(5.5, 1);
  });
  // các thang khác quanh sân Truyền Tống Đài: chiều xuống (chiều lên đã có ở trên)
  for (const [pts, name, y] of [
    [route(1), 'thang đông Học Đường', 0],
    [route(-1), 'thang tây Học Đường', 0],
    [toRing, 'bậc nam đài + Thiên Bậc', 0],
  ] as const) {
    it(`R-VA-2 (L-?1): đi ngược ${name} về Quảng Trường`, () => {
      const { pos, stuck } = walk([...pts].reverse());
      expect(stuck, `kẹt trước điểm ${JSON.stringify(stuck)} — đứng ở (${pos.x.toFixed(2)}; ${pos.y.toFixed(2)}; ${pos.z.toFixed(2)})`).toBeNull();
      expect(pos.y).toBeCloseTo(y, 1);
    });
  }
});
