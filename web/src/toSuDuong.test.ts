import * as THREE from 'three';
import { describe, expect, it, vi } from 'vitest';
import { Colliders } from './collision/colliders';
import { canStep, PlayerController } from './player/controller';

/**
 * Tổ Sư Đường (V-255 — nhà Học Đường cũ trên đài y 18 sau Truyền Tống Đài; concept `design/concept/hoc-duong-moi/to-su-trong.png`):
 * ngoài như cũ, trong là bàn thờ tổ sư — chỉ ngắm, bồ đoàn ngồi được, không NPC, không học (R-VA-3, R-LOP-1).
 * V-257: ở trấn cửa đóng, vào bằng vòng sáng trên hiên → cảnh riêng `to-su-duong` (R-HANH-4).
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
const { arrivalFor, checkPortals, portalButtonText, portalCenter, portalContains, portalVia, triggerRadius } = await import('./scene/portals');
const { parentPlace } = await import('./scene/placeNames');

const spec = loadScene(HOME_SCENE).spec;
const hf = buildHeightfield(spec.terrain, spec.paths);
const colliders = new Colliders();
const world = buildWorld(new THREE.Scene(), colliders, spec);
const hall = spec.buildings.find((b) => b.id === 'to-su-duong')!;
const y0 = hf.heightAt(hall.x, hall.z);
const FLOOR = hallFloor(spec.buildingStyle);
/** mặt ngoài tấm cửa gian giữa ở trấn */
const DOOR_Z = hall.z + (hall.d - 0.8) / 2 + 0.15;

// cảnh riêng bên trong (V-257)
const inner = loadScene('to-su-duong').spec;
const innerColliders = new Colliders();
const innerWorld = buildWorld(new THREE.Scene(), innerColliders, inner);
const shrine = inner.buildings[0];
const room = innerWorld.rooms.find((r) => r.zoneId === shrine.id)!;
const base = room.base ?? 0;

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

type Place = { colliders: Colliders; world: typeof world; y: number };
const TOWN: Place = { colliders, world, y: y0 };
const INSIDE: Place = { colliders: innerColliders, world: innerWorld, y: base };

function goTo(x: number, z: number, tx: number, tz: number, w: Place = TOWN): THREE.Object3D {
  const root = new THREE.Object3D();
  const facing = new THREE.Object3D();
  root.add(facing);
  const player = new PlayerController({ root, facing, animate: () => {} }, w.colliders, w.world.surface);
  root.position.set(x, w.world.surface.heightAt(x, z, w.y), z);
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
    // không NPC, không học trong nhà (cảnh riêng không có NPC)
    expect(inner.npcs).toEqual([]);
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

  it('R-VA-3 (V-257): ở trấn cửa đóng — từ sân lên bậc đi thẳng tới cửa giữa → dừng trên hiên trước cửa; không có "trong nhà"', () => {
    expect(hall.closed).toBe(true);
    expect(world.rooms.some((r) => r.zoneId === hall.id)).toBe(false);
    const p = goTo(hall.x, hall.z + hall.d / 2 + 5.5, hall.x, hall.z - hall.d / 2);
    expect(p.position.z).toBeGreaterThan(DOOR_Z);
    expect(p.position.z).toBeLessThan(DOOR_Z + 0.6);
    expect(p.position.y).toBeCloseTo(y0 + FLOOR, 1); // đứng trên hiên
  });

  it('R-VA-3 (V-257): cảnh Tổ Sư Đường — đi thẳng bắc → dừng trước bàn thờ; đèn đá chặn; cửa giữa đóng; bồ đoàn ngồi được nhìn vào bàn thờ', () => {
    expect(WALK_IN['to-su-duong']).toBe(toSuDuong);
    expect(shrine).toMatchObject({ kind: 'to-su-duong', x: 0, z: 0, w: hall.w, d: hall.d, title: 'Tổ Sư Đường' });
    expect(shrine.closed).toBeUndefined();
    expect(shrine.model).toBeUndefined(); // đứng trong luôn thấy nội thất khối
    const [sx, sz] = inner.player.start;
    expect(inRect(room.floor, sx, sz)).toBe(true);
    const p = goTo(sx, sz, 0, -shrine.d / 2, INSIDE);
    expect(inRect(room.floor, p.position.x, p.position.z)).toBe(true);
    expect(p.position.y).toBeCloseTo(base + FLOOR, 1);
    // dừng trước bàn thờ (mép trước bàn ≈ 3,4 m sau tường sau): không vào tới bục tượng
    const zi = -(shrine.d - 0.8) / 2 + 0.25;
    expect(p.position.z).toBeGreaterThan(zi + 3.3);
    // đi ra cửa giữa → dừng trong nhà (ra bằng vòng sáng — R-HANH-4)
    const out = goTo(sx, sz, 0, shrine.d / 2 + 4, INSIDE);
    expect(out.position.z).toBeLessThan((shrine.d - 0.8) / 2);
    const seat = room.seats?.[0];
    expect(seat).toBeDefined();
    expect(inRect(room.floor, seat!.x, seat!.z)).toBe(true);
    expect(seat!.rotY).toBeCloseTo(Math.PI, 5); // nhìn về −z (bàn thờ)
    expect(seat!.y).toBeCloseTo(base + FLOOR, 2);
    // đèn đá bên trái chặn
    const lantern = goTo(-3.4, seat!.z, -3.4, zi + 2, INSIDE);
    expect(lantern.position.z).toBeGreaterThan(zi + 2.95 + 0.3);
  });

  it('R-HANH-4 (V-257): vòng sáng "Tổ Sư Đường" trên hiên sát cửa (hiên nới) → nút "Vào Tổ Sư Đường"; về trấn đứng trên hiên trước vòng, quay mặt ra sân', () => {
    const gate = spec.portals.find((p) => p.scene === 'to-su-duong')!;
    expect(gate).toMatchObject({ label: 'Tổ Sư Đường' });
    expect(gate.marker).not.toBe(false); // có chữ nổi
    expect(gate.ring).toBeUndefined(); // vòng cỡ chung
    expect(portalVia(gate)).toBe('nut');
    expect(portalButtonText(gate)).toBe('Vào Tổ Sư Đường');
    const c = portalCenter(gate);
    expect(c.x).toBe(0);
    expect(c.z).toBeCloseTo(-62.2, 6);
    const R = triggerRadius(gate, spec.portalRing)!;
    expect(R).toBe(1);
    // cả vòng nằm trên hiên: trước mặt cửa, trong lan can trước; mặt hiên phẳng ở độ cao nền
    expect(c.z - R).toBeGreaterThan(DOOR_Z);
    expect(hall.porch).toBe(2);
    const front = hall.z + hall.d / 2 + 1 + hall.porch!; // mép trước nền (đầu bậc thềm)
    expect(c.z + R).toBeLessThan(front);
    expect(Math.abs(c.x - hall.x) + R).toBeLessThan(2); // trong khe lan can trước (đầu bậc rộng 4 m)
    for (const [dx, dz] of [[0, 0], [R, 0], [-R, 0], [0, R], [0, -R]]) expect(world.surface.heightAt(c.x + dx, c.z + dz, y0 + 1)).toBeCloseTo(y0 + FLOOR, 2);
    // từ sân đi bậc lên tới tâm vòng → vào được vòng
    const p = goTo(0, hall.z + hall.d / 2 + 5.5, c.x, c.z);
    expect(portalContains(gate, p.position.x, p.position.z, R)).toBe(true);
    // về từ Tổ Sư Đường: đứng ngoài vòng, trên hiên, nhìn nam (+z) ra sân
    const back = arrivalFor(spec.portals, 'to-su-duong')!;
    expect(back.at).toEqual([0, -61.1]);
    expect(back.rotY).toBeCloseTo(0, 6);
    expect(portalContains(gate, ...back.at, R)).toBe(false);
    expect(world.surface.heightAt(...back.at, y0 + 1)).toBeCloseTo(y0 + FLOOR, 2);
    expect(checkPortals(spec)).toEqual([]);
  });

  it('R-HANH-4 (V-257): cảnh Tổ Sư Đường — màn tải "Tổ Sư Đường", vẫn là Khởi Nguyên Trấn; vòng nhỏ sát cửa phía trong (không chữ) nút "Ra ngoài"; tới nơi đứng sau cửa nhìn bàn thờ', () => {
    expect(inner.site).toMatchObject({ name: 'Khởi Nguyên Trấn', loadName: 'Tổ Sư Đường' });
    expect(inner.site.areas.map((a) => a.name)).toEqual(['Tổ Sư Đường']);
    expect(parentPlace('to-su-duong')).toBe(HOME_SCENE);
    expect(inner.teleport.enabled).toBe(false);
    expect(inner.camera.frame).toMatchObject({ enabled: true, lock: true });
    expect(inner.interior.backdrop).toBeTruthy();
    expect(inner.portals).toHaveLength(1);
    const exit = inner.portals[0];
    expect(exit).toMatchObject({ scene: HOME_SCENE, label: 'Ra ngoài', marker: false, ring: 0.75 });
    expect(portalVia(exit)).toBe('nut');
    expect(portalButtonText(exit)).toBe('Ra ngoài');
    const c = portalCenter(exit);
    expect(c.x).toBe(0);
    expect(inRect(room.floor, c.x, c.z + 0.75)).toBe(true); // cả vòng trong sàn
    expect((shrine.d - 0.8) / 2 - (c.z + 0.75)).toBeLessThan(0.5); // sát cửa
    const at = arrivalFor(inner.portals, HOME_SCENE)!;
    expect(at.rotY).toBeCloseTo(Math.PI, 6); // nhìn −z: bàn thờ
    expect(portalContains(exit, ...at.at)).toBe(false);
    expect(at.at).toEqual(inner.player.start);
    // từ chỗ tới đi lùi về cửa → vào được vòng
    const p = goTo(...at.at, c.x, c.z, INSIDE);
    expect(portalContains(exit, p.position.x, p.position.z)).toBe(true);
    expect(checkPortals(inner)).toEqual([]);
  });

  it('kind to-su-duong dùng được model; court chỉ cho hoc-duong; porch 0 … 4 m (specCheck)', () => {
    const ok = resolveSceneSpec({ buildings: [{ id: 'a', kind: 'to-su-duong', x: 40, z: -40, w: 17, d: 9, title: 'Tổ Sư Đường', roofColor: '#3a3e46', model: 'giang-duong', closed: true, porch: 2 }] });
    expect(ok.problems).toEqual([]);
    const deep = resolveSceneSpec({ buildings: [{ id: 'e', kind: 'to-su-duong', x: 40, z: -40, w: 17, d: 9, title: 'X', roofColor: '#3a3e46', porch: 6 }] });
    expect(deep.problems.some((p) => p.includes('porch'))).toBe(true);
    const bad = resolveSceneSpec({ buildings: [{ id: 'b', kind: 'to-su-duong', x: 40, z: -40, w: 17, d: 9, title: 'X', roofColor: '#3a3e46', court: { d: 4 } }] });
    expect(bad.problems.some((p) => p.includes('court'))).toBe(true);
    const shallow = resolveSceneSpec({ buildings: [{ id: 'c', kind: 'hoc-duong', x: 40, z: -40, w: 8.5, d: 8.6, title: 'Học Đường', roofColor: '#3a3e46', court: { d: 2 } }] });
    expect(shallow.problems.some((p) => p.includes('court.d'))).toBe(true);
    const full = resolveSceneSpec({ buildings: [{ id: 'd', kind: 'hoc-duong', x: 40, z: -40, w: 8.5, d: 8.6, title: 'Học Đường', roofColor: '#3a3e46', court: { d: 4.4 } }] });
    expect(full.problems).toEqual([]);
    expect(full.spec.buildings[0].court).toMatchObject({ d: 4.4, wallH: 2.2, corridor: 1.4, gate: 2.4 }); // trường thiếu lấy mặc định
  });
});
