import * as THREE from 'three';
import { describe, expect, it, vi } from 'vitest';
import { Colliders } from './collision/colliders';
import { PlayerController } from './player/controller';
import { DIALOGS } from './zones/dialogs';
import { LopHoc } from './lopHoc';
import { toWorldXZ } from './buoiGiangThay';

/**
 * Học Đường — bãi cỏ bên kia lan can bắc Quảng Trường, sát tây Thiên Bậc (V-255, người dùng sửa 2026-11-23; concept
 * `design/concept/hoc-duong-moi/`; R-LOP-1, R-VA-3): kiểu thư viện sân trong — tường vôi thấp, **cổng quay về Quảng Trường** (nhìn +z,
 * qua khe lan can), sân trong nông (chậu sen, mai, hai hành lang), gian giảng `hoc-duong` cuối sân (quay 0°); Mặc Ông ở hiên gian
 * giảng. Nhà cũ trên đài: Tổ Sư Đường (`toSuDuong.test.ts`).
 */
// canvas 2D giả (biển, vôi, ngói vẽ bằng canvas): mọi lệnh vẽ trả lại chính nó
const ctx: unknown = new Proxy({}, { get: (_t, key) => (key === 'measureText' ? () => ({ width: 10 }) : key === 'getImageData' ? () => ({ data: new Uint8ClampedArray(4) }) : () => ctx) });
vi.stubGlobal('document', { createElement: () => ({ width: 0, height: 0, style: {}, getContext: () => ctx }) });
vi.stubGlobal('window', { devicePixelRatio: 1, innerWidth: 390, innerHeight: 844, addEventListener: () => {} });

const { loadScene, HOME_SCENE } = await import('./scene/loadSpec');
const { buildWorld } = await import('./scene/world');
const { inRect, WALK_IN } = await import('./scene/rooms');
const { hocDuong, lectureSpots, teacherSpot } = await import('./scene/kien_truc/hoc_duong');
const { hallFloor } = await import('./scene/kien_truc/dien');
const { COURT_DEFAULTS } = await import('./scene/spec');
const { buildHeightfield } = await import('./scene/terrainHeight');

const spec = loadScene(HOME_SCENE).spec;
const colliders = new Colliders();
const world = buildWorld(new THREE.Scene(), colliders, spec);
const ground = world.surface;
const hall = spec.buildings.find((b) => b.id === 'hoc-duong')!;
const room = world.rooms.find((r) => r.zoneId === hall.id)!;
const frame = { b: hall, y0: room.base ?? 0 };
const court = { ...COURT_DEFAULTS, ...hall.court };
const FLOOR = hallFloor(spec.buildingStyle);
/** toạ độ nhà → cảnh */
const w = (x: number, z: number): [number, number] => {
  const [a, b] = toWorldXZ(frame, x, z);
  return [a, b];
};
/** toạ độ cảnh → nhà (nhà quay bội 90°) */
const local = (x: number, z: number): [number, number] => {
  const a = ((hall.rotY ?? 0) * Math.PI) / 180;
  const dx = x - hall.x;
  const dz = z - hall.z;
  return [dx * Math.cos(a) - dz * Math.sin(a), dx * Math.sin(a) + dz * Math.cos(a)];
};

function makePlayer(x: number, z: number): { root: THREE.Object3D; player: PlayerController } {
  const root = new THREE.Object3D();
  const facing = new THREE.Object3D();
  root.add(facing);
  const player = new PlayerController({ root, facing, animate: () => {} }, colliders, ground);
  root.position.set(x, ground.heightAt(x, z, frame.y0), z);
  return { root, player };
}

/** Cho nhân vật tự đi tới (tx, tz) tối đa `sec` giây. */
function goTo(x: number, z: number, tx: number, tz: number, sec = 12): THREE.Object3D {
  const { root, player } = makePlayer(x, z);
  player.moveTarget = new THREE.Vector3(tx, 0, tz);
  for (let i = 0; i < 60 * sec && player.moveTarget; i++) player.update(1 / 60, { x: 0, y: 0 }, 0, false);
  return root;
}

/** Mặt ngoài tường cổng / lưng nền gian giảng (z cảnh — nhà quay 0°, cửa nhìn +z). */
const gateZ = hall.z + (hall.d / 2 + 1 + court.d);
const backZ = hall.z - (hall.d / 2 + 1);

describe('Học Đường bãi cỏ cạnh Thiên Bậc (V-255, người dùng sửa 2026-11-23)', () => {
  it('R-LOP-1: gian giảng hoc-duong bên kia lan can bắc Quảng Trường, tây Thiên Bậc; cổng nhìn +z về Quảng Trường; nền phẳng; Tổ Sư Đường thay nhà cũ', () => {
    expect(hall.kind).toBe('hoc-duong');
    expect(hall.title).toBe('Học Đường');
    expect(hall.title).not.toMatch(/\p{Script=Han}/u);
    expect(hall.rotY ?? 0).toBe(0); // cửa + cổng nhìn +z: đứng trong Quảng Trường thấy mặt tiền
    expect(hall.court).toBeDefined();
    // cả khu (nền + sân trong) ngoài lan can z −17, trước mép đài Truyền Tống z −35, giữa tường Tàng Thư Các x −17 và Thiên Bậc x −3,2
    expect(gateZ).toBeLessThan(-17.5);
    expect(backZ).toBeGreaterThan(-33);
    expect(hall.x - (hall.w + 2) / 2).toBeGreaterThan(-17);
    expect(hall.x + (hall.w + 2) / 2).toBeLessThan(-5.5); // không lấn Thiên Bậc (x −3,2 … 3,2) + dốc vai bậc
    expect(court.d).toBeLessThan(COURT_DEFAULTS.d); // sân nông hơn cho vừa bãi
    // đất (chưa kể nền nhà) phẳng cả khu, cùng mặt Quảng Trường (mép đông / mép sau sát vai Thiên Bậc + dốc đài: lưới 2 m nội suy,
    // chênh < 0,4 — chân nền đá cao 1 m che); dải trước cổng rộng ≥ 1,5 m tới lan can
    const hf = buildHeightfield(spec.terrain, spec.paths);
    for (const x of [hall.x - 5.25, hall.x, hall.x + 5.25]) {
      for (const z of [backZ, hall.z, gateZ]) {
        const edge = z === backZ || x > hall.x;
        expect(Math.abs(hf.heightAt(x, z) - hf.heightAt(0, 0)), `${x},${z}`).toBeLessThan(edge ? 0.4 : 0.05);
      }
    }
    expect(-17 - gateZ).toBeGreaterThanOrEqual(1.5);
    // lan can bắc Quảng Trường hở một khe trước cổng (không đoạn nào cắt x = hall.x ± 1,2 ở z −17)
    const cut = spec.fences.filter((f) => f.from[1] === -17 && f.to[1] === -17 && Math.min(f.from[0], f.to[0]) < hall.x + 1.2 && Math.max(f.from[0], f.to[0]) > hall.x - 1.2);
    expect(cut).toEqual([]);
    // lối đá cũ chéo qua bãi (−5; −21,5) → (−20; −35,6) đã bỏ — không lối nào cắt khu
    for (const p of spec.paths) for (const [x, z] of [p.from, p.to]) expect(x > hall.x - 5.25 && x < hall.x + 5.25 && z > backZ && z < gateZ, `${p.from}→${p.to}`).toBe(false);
    const old = spec.buildings.find((b) => b.id === 'to-su-duong')!;
    expect(old).toMatchObject({ kind: 'to-su-duong', title: 'Tổ Sư Đường', x: 0, z: -68.5 });
    expect(spec.site.areas.findIndex((a) => a.name === 'Học Đường')).toBeLessThan(spec.site.areas.findIndex((a) => a.name === 'Thiên Bậc'));
  });

  it('góc tây Quảng Trường trả như trước V-255: tùng bồn (−12,5; −12,5), Lão Canh đi làn x −8', () => {
    expect(spec.trees.yard.find((t) => t.x === -12.5 && t.z === -12.5)).toMatchObject({ kind: 'tung', planter: true });
    const route = spec.npcs.find((n) => n.id === 'go-mo')!.route!;
    expect(route).toContainEqual([-8, 10]);
    expect(route).toContainEqual([-8, -8]);
  });

  it('R-VA-3: từ Quảng Trường đi bắc qua khe lan can → cổng → sân trong → lên bậc → qua cửa giữa vào lớp; sàn đúng độ cao', () => {
    expect(WALK_IN['hoc-duong']).toBe(hocDuong);
    const p = goTo(hall.x, -14, hall.x, hall.z);
    expect(inRect(room.floor, p.position.x, p.position.z)).toBe(true);
    expect(p.position.y).toBeCloseTo(frame.y0 + FLOOR, 1);
  });

  it('R-VA-3: lan can + tường sân chặn — lệch khe lan can dừng ở lan can; qua khe lệch cổng dừng ở tường cổng; trong sân đi về đông dừng ở tường bên', () => {
    const fence = goTo(hall.x + 3.5, -14, hall.x + 3.5, hall.z);
    expect(fence.position.z).toBeGreaterThan(-17);
    // từ dải trước cổng (giữa lan can và tường cổng) lệch cổng 3,5 m đi về phía nhà → tường cổng chặn
    const wall = goTo(hall.x + 3.5, (gateZ - 17.15) / 2, hall.x + 3.5, hall.z);
    expect(wall.position.z).toBeGreaterThan(gateZ - 0.01);
    const [cx, cz] = w(0, hall.d / 2 + 1 + court.d - 0.6); // sân, sau cổng
    const inside = goTo(cx, cz, 0, cz);
    expect(inside.position.x).toBeLessThan(hall.x + (hall.w + 2) / 2);
  });

  it('R-LOP-1: Mặc Ông ở hiên gian giảng (trên nền, ngoài sàn trong), nhìn ra sân; mốc giảng trên bục cạnh trái bảng', () => {
    const npc = spec.npcs.find((n) => n.id === 'su-phu')!;
    const [lx, lz] = local(npc.x, npc.z);
    expect(inRect(room.floor, npc.x, npc.z)).toBe(false);
    expect(Math.abs(lx)).toBeLessThan(hall.w / 2);
    expect(lz).toBeGreaterThan(hall.d / 2 - 0.4);
    expect(lz).toBeLessThan(hall.d / 2 + 1);
    expect(npc.rotY ?? 0).toBe(hall.rotY ?? 0); // nhìn ra sân (cùng hướng cửa)
    expect(ground.heightAt(npc.x, npc.z, frame.y0 + FLOOR)).toBeCloseTo(frame.y0 + FLOOR, 1);
    const t = teacherSpot(hall, spec.buildingStyle);
    const [tx, tz] = w(t.x, t.z);
    expect(inRect(room.floor, tx, tz)).toBe(true);
    expect(ground.heightAt(tx, tz, frame.y0 + t.y)).toBeCloseTo(frame.y0 + t.y, 2); // đứng trên mặt bục, không lún
  });
});

describe('Thoại Mặc Ông ở lớp (V-206 B4)', () => {
  const base = DIALOGS.find((d) => d.npc === 'su-phu')!;

  it('R-LOP-1/2: Mặc Ông ở lớp nói thoại lớp học (teacherDialog) — người mới: "Đăng ký khoá học" mở màn lớp', () => {
    const d = new LopHoc().dialog('su-phu', base)!;
    const start = d.lines.find((l) => l.id === d.start)!;
    expect(start.choices[0]).toMatchObject({ text: 'Đăng ký khoá học', action: 'lop', lop: 'dang-ky' });
    expect(start.choices[start.choices.length - 1]).toEqual({ text: 'Tạm biệt', next: null });
    expect(start.text).not.toMatch(/\p{Script=Han}/u);
  });

  it('R-NPC-11: Mặc Ông xưng "lão", gọi "cháu", nói mình ở Học Đường (không còn giữ Truyền Tống Đài, không "trên núi")', () => {
    const start = base.lines.find((l) => l.id === base.start)!;
    expect(start.text).toMatch(/Học Đường/);
    expect(start.text).toMatch(/lão|Lão/);
    expect(start.text).toMatch(/cháu/);
    expect(start.text).not.toMatch(/giữ Truyền Tống Đài/);
    for (const d of DIALOGS) for (const l of d.lines) expect(l.text, `${d.npc}: ${l.text}`).not.toMatch(/Học Đường trên núi|lớp học trên núi/);
  });

  it('LopHoc chỉ đổi thoại Mặc Ông; NPC khác giữ nguyên; gọi lại vẫn một bộ lựa chọn', () => {
    const lop = new LopHoc();
    const other = DIALOGS.find((d) => d.npc === 'tieu-mac')!;
    expect(lop.dialog('tieu-mac', other)).toBe(other);
    const once = lop.dialog('su-phu', base)!;
    expect(lop.dialog('su-phu', once)).toEqual(once);
    expect(lop.dialog('su-phu', undefined)).toBeUndefined();
  });
});

describe('Buổi giảng — vào lớp / ra hiên (R-LOP-9, V-243) trên gian giảng Học Đường mới', () => {
  const sp = lectureSpots(hall, spec.buildingStyle, spec.camera.lecture.board);

  it('bảng 4,6 × 3,1 m trên bục, dưới xà; chỗ ngồi án hàng đầu bên phải lối giữa, nhìn bảng; chỗ viết / giảng trên bục', () => {
    expect([sp.board.w, sp.board.h]).toEqual([4.6, 3.1]);
    expect(sp.board.y + sp.board.h / 2).toBeLessThan(FLOOR + 3.2 * 1.6); // dưới xà
    expect(sp.seat.x).toBeGreaterThan(0);
    expect(sp.seat.rotY).toBeCloseTo(Math.PI, 5);
    expect(inRect(room.floor, ...w(sp.seat.x, sp.seat.z))).toBe(true);
    for (const s of [sp.write, sp.teach]) expect(ground.heightAt(...w(s.x, s.z), frame.y0 + s.y)).toBeCloseTo(frame.y0 + s.y, 2);
  });

  it('nhân vật tự đi từ hiên theo lối giữa tới án trong ≤ 6 s, không kẹt (va chạm thật)', () => {
    const npc = spec.npcs.find((n) => n.id === 'su-phu')!;
    const [lx, lz] = local(npc.x, npc.z);
    const [sx, sz] = w(lx + 1.2, lz + 0.3); // cạnh thầy ở hiên
    const { root, player } = makePlayer(sx, sz);
    root.position.y = frame.y0 + FLOOR;
    const pts = sp.studentIn.map(([x, z]) => new THREE.Vector3(w(x, z)[0], 0, w(x, z)[1]));
    let i = 0;
    let t = 0;
    for (; t < 6 && i < pts.length; t += 1 / 60) {
      if (Math.hypot(root.position.x - pts[i].x, root.position.z - pts[i].z) < 0.4) {
        i++;
        continue;
      }
      if (player.moveTarget !== pts[i]) player.moveTarget = pts[i];
      player.update(1 / 60, { x: 0, y: 0 }, 0, false);
    }
    expect(i).toBe(pts.length);
    expect(t).toBeLessThan(6);
  });

  it('đường thầy vào lớp: qua cửa giữa, theo lối giữa — không cắt án thư', () => {
    const zi = -(hall.d - 0.8) / 2 + 0.25;
    const rows = [zi + 2.85, zi + 4.45, zi + 6.05];
    const pts = sp.teacherIn;
    for (let k = 1; k < pts.length; k++) {
      for (let f = 0; f <= 1; f += 0.05) {
        const x = pts[k - 1][0] + (pts[k][0] - pts[k - 1][0]) * f;
        const z = pts[k - 1][1] + (pts[k][1] - pts[k - 1][1]) * f;
        for (const rz of rows) for (const dx of [-2.6, 2.6]) expect(Math.abs(x - dx) < 0.8 + 0.3 && Math.abs(z - rz) < 0.3 + 0.3, `${x},${z}`).toBe(false);
      }
    }
    expect(Math.abs(pts[1][0])).toBeLessThan(1.2); // qua cửa giữa (rộng 2,4 m)
  });
});
