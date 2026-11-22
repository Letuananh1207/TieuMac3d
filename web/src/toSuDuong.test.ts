import * as THREE from 'three';
import { describe, expect, it, vi } from 'vitest';
import { Colliders } from './collision/colliders';
import { canStep, PlayerController } from './player/controller';

/**
 * Tổ Sư Đường (V-255 — nhà Học Đường cũ trên đài y 18 sau Truyền Tống Đài; concept `design/concept/hoc-duong-moi/to-su-trong.png`):
 * ngoài như cũ, trong là bàn thờ tổ sư — chỉ ngắm, bồ đoàn ngồi được, không NPC, không học (R-VA-3, R-LOP-1).
 */
// canvas 2D giả (biển, vôi, ngói vẽ bằng canvas): mọi lệnh vẽ trả lại chính nó
const ctx: unknown = new Proxy({}, { get: (_t, key) => (key === 'measureText' ? () => ({ width: 10 }) : key === 'getImageData' ? () => ({ data: new Uint8ClampedArray(4) }) : () => ctx) });
vi.stubGlobal('document', { createElement: () => ({ width: 0, height: 0, style: {}, getContext: () => ctx }) });
vi.stubGlobal('window', { devicePixelRatio: 1, innerWidth: 390, innerHeight: 844, addEventListener: () => {} });

const { loadScene, HOME_SCENE } = await import('./scene/loadSpec');
const { buildWorld } = await import('./scene/world');
const { inRect, WALK_IN } = await import('./scene/rooms');
const { toSuDuong } = await import('./scene/kien_truc/to_su_duong');
const { hallFloor } = await import('./scene/kien_truc/dien');
const { buildHeightfield } = await import('./scene/terrainHeight');
const { resolveSceneSpec } = await import('./scene/specCheck');

const spec = loadScene(HOME_SCENE).spec;
const hf = buildHeightfield(spec.terrain, spec.paths);
const colliders = new Colliders();
const world = buildWorld(new THREE.Scene(), colliders, spec);
const hall = spec.buildings.find((b) => b.id === 'to-su-duong')!;
const room = world.rooms.find((r) => r.zoneId === hall.id)!;
const y0 = room.base ?? 0;
const FLOOR = hallFloor(spec.buildingStyle);

/** Đi thẳng từ (x, z) theo (dx, dz) tối đa `dist` m trên lưới độ cao, bước 5 cm (R-VA-2). */
function walk(x: number, z: number, dx: number, dz: number, dist: number): { x: number; z: number; y: number; maxSlope: number } {
  const p = { x, z, y: hf.heightAt(x, z), maxSlope: 0 };
  for (let s = 0; s < dist / 0.05; s++) {
    const nx = p.x + dx * 0.05;
    const nz = p.z + dz * 0.05;
    if (!canStep(hf, p.x, p.z, nx, nz)) break;
    p.x = nx;
    p.z = nz;
    p.y = hf.heightAt(nx, nz);
    p.maxSlope = Math.max(p.maxSlope, hf.slopeAt(nx, nz));
  }
  return p;
}

function goTo(x: number, z: number, tx: number, tz: number): THREE.Object3D {
  const root = new THREE.Object3D();
  const facing = new THREE.Object3D();
  root.add(facing);
  const player = new PlayerController({ root, facing, animate: () => {} }, colliders, world.surface);
  root.position.set(x, world.surface.heightAt(x, z, y0), z);
  player.moveTarget = new THREE.Vector3(tx, 0, tz);
  for (let i = 0; i < 60 * 12 && player.moveTarget; i++) player.update(1 / 60, { x: 0, y: 0 }, 0, false);
  return root;
}

describe('Tổ Sư Đường trên đài (V-255)', () => {
  it('R-LOP-1: nhà cũ trên đài cao 18 m sau Truyền Tống Đài, lưng tựa vách, đổi tên Tổ Sư Đường (biển tiếng Việt), giữ model ngoài', () => {
    expect(hall.kind).toBe('to-su-duong');
    expect(hall.title).toBe('Tổ Sư Đường');
    expect(hall.title).not.toMatch(/\p{Script=Han}/u);
    expect(hall.model).toBe('giang-duong');
    expect(hf.heightAt(hall.x, hall.z)).toBeCloseTo(18, 1);
    expect(hall.z).toBeLessThan(-53);
    expect(hf.heightAt(hall.x, hall.z - hall.d / 2 - 6)).toBeGreaterThan(25); // vách núi sau lưng
    expect(spec.site.areas.some((a) => a.name === 'Tổ Sư Đường')).toBe(true);
    // không NPC, không học trong nhà
    for (const n of spec.npcs) expect(inRect(room.floor, n.x, n.z), n.id).toBe(false);
  });

  it('R-VA-2: từ mép bắc Truyền Tống Đài theo bậc đông lên chiếu nghỉ rồi rẽ tây vào sân Tổ Sư Đường, dốc ≤ 35°', () => {
    const a = walk(6, -51.5, 1, 0, 18); // bậc 1: về đông tới chiếu nghỉ (V-237; bậc tây: thangDoiXung.test.ts)
    expect(a.x).toBeGreaterThan(24);
    expect(a.y).toBeCloseTo(11.75, 1);
    expect(a.maxSlope).toBeLessThanOrEqual(35);
    const turn = walk(a.x, a.z, 0, -1, 7.5);
    expect(turn.z).toBeCloseTo(-59, 0);
    const b = walk(turn.x, turn.z, -1, 0, 18); // bậc 2: về tây lên sân
    expect(b.x).toBeLessThan(10.5);
    expect(b.y).toBeCloseTo(18, 1);
    expect(Math.max(b.maxSlope, turn.maxSlope)).toBeLessThanOrEqual(35);
  });

  it('R-VA-3: từ sân lên bậc qua cửa giữa vào trong, đi thẳng → dừng trước bàn thờ; đèn đá chặn; bồ đoàn ngồi được nhìn vào bàn thờ', () => {
    expect(WALK_IN['to-su-duong']).toBe(toSuDuong);
    const p = goTo(hall.x, hall.z + hall.d / 2 + 4.5, hall.x, hall.z - hall.d / 2);
    expect(inRect(room.floor, p.position.x, p.position.z)).toBe(true);
    expect(p.position.y).toBeCloseTo(y0 + FLOOR, 1);
    // dừng trước bàn thờ (mép trước bàn ≈ 3,4 m sau tường sau): không vào tới bục tượng
    const zi = hall.z - (hall.d - 0.8) / 2 + 0.25;
    expect(p.position.z).toBeGreaterThan(zi + 3.3);
    const seat = room.seats?.[0];
    expect(seat).toBeDefined();
    expect(inRect(room.floor, seat!.x, seat!.z)).toBe(true);
    expect(seat!.rotY).toBeCloseTo(Math.PI, 5); // nhìn về −z (bàn thờ)
    expect(seat!.y).toBeCloseTo(y0 + FLOOR, 2);
    // đèn đá bên trái chặn
    const lantern = goTo(hall.x - 3.4, seat!.z, hall.x - 3.4, zi + 2);
    expect(lantern.position.z).toBeGreaterThan(zi + 2.95 + 0.3);
  });

  it('kind to-su-duong dùng được model; court chỉ cho hoc-duong (specCheck)', () => {
    const ok = resolveSceneSpec({ buildings: [{ id: 'a', kind: 'to-su-duong', x: 40, z: -40, w: 17, d: 9, title: 'Tổ Sư Đường', roofColor: '#3a3e46', model: 'giang-duong' }] });
    expect(ok.problems).toEqual([]);
    const bad = resolveSceneSpec({ buildings: [{ id: 'b', kind: 'to-su-duong', x: 40, z: -40, w: 17, d: 9, title: 'X', roofColor: '#3a3e46', court: { d: 4 } }] });
    expect(bad.problems.some((p) => p.includes('court'))).toBe(true);
    const shallow = resolveSceneSpec({ buildings: [{ id: 'c', kind: 'hoc-duong', x: 40, z: -40, w: 8.5, d: 8.6, title: 'Học Đường', roofColor: '#3a3e46', court: { d: 2 } }] });
    expect(shallow.problems.some((p) => p.includes('court.d'))).toBe(true);
    const full = resolveSceneSpec({ buildings: [{ id: 'd', kind: 'hoc-duong', x: 40, z: -40, w: 8.5, d: 8.6, title: 'Học Đường', roofColor: '#3a3e46', court: { d: 4.4 } }] });
    expect(full.problems).toEqual([]);
    expect(full.spec.buildings[0].court).toMatchObject({ d: 4.4, wallH: 2.2, corridor: 1.4, gate: 2.4 }); // trường thiếu lấy mặc định
  });
});
