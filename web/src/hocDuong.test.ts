import * as THREE from 'three';
import { describe, expect, it, vi } from 'vitest';
import { Colliders } from './collision/colliders';
import { canStep, PlayerController } from './player/controller';
import { HOME_SCENE, loadScene } from './scene/loadSpec';
import { addWalkIn, inRect, WALK_IN } from './scene/rooms';
import { hocDuong, lectureSpots, teacherSpot } from './scene/kien_truc/hoc_duong';
import { hallFloor } from './scene/kien_truc/dien';
import { LayeredGround } from './collision/ground';
import { buildHeightfield } from './scene/terrainHeight';
import { DIALOGS } from './zones/dialogs';
import { LopHoc } from './lopHoc';

/**
 * Học Đường — lớp học trên núi (V-206 phần B, concept 2026-11-22.16; luật tạm R-LOP-1 — chờ nhóm LOP): đài y 18 sau Truyền Tống
 * Đài tựa vách, bậc đá gấp khúc phía đông (chiếu nghỉ y 11,75), giảng đường `hoc-duong` vào được, Mặc Ông cạnh bảng.
 */
// biển hiệu vẽ bằng canvas 2D: Node không có — canvas giả, mọi lệnh vẽ bỏ qua
const ctx: unknown = new Proxy({}, { get: (_t, key) => (key === 'measureText' ? () => ({ width: 10 }) : () => {}) });
vi.stubGlobal('document', { createElement: () => ({ width: 0, height: 0, getContext: () => ctx }) });

const spec = loadScene(HOME_SCENE).spec;
const hf = buildHeightfield(spec.terrain, spec.paths);
const hall = spec.buildings.find((b) => b.id === 'hoc-duong')!;

/** Đi thẳng từ (x, z) theo (dx, dz) tối đa `dist` m, bước 5 cm, dừng khi không bước được (R-VA-2). */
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

describe('Học Đường trên núi (V-206 B)', () => {
  it('R-LOP-1: Học Đường kiểu hoc-duong, biển tiếng Việt, đứng trên đài cao 18 m sau Truyền Tống Đài, lưng tựa vách', () => {
    expect(hall.kind).toBe('hoc-duong');
    expect(hall.title).toBe('Học Đường');
    expect(hall.title).not.toMatch(/\p{Script=Han}/u);
    expect(hf.heightAt(hall.x, hall.z)).toBeCloseTo(18, 1);
    expect(hall.z).toBeLessThan(-53); // sau mép bắc Truyền Tống Đài
    expect(hf.heightAt(hall.x, hall.z - hall.d / 2 - 6)).toBeGreaterThan(25); // vách núi sau lưng
  });

  it('R-VA-2: từ mép bắc Truyền Tống Đài theo bậc đông lên chiếu nghỉ rồi rẽ tây vào sân Học Đường, dốc ≤ 35°', () => {
    const a = walk(6, -51.5, 1, 0, 18); // bậc 1: về đông tới chiếu nghỉ (chân bậc ở mép bục x 10 — V-237; bậc tây: thangDoiXung.test.ts)
    expect(a.x).toBeGreaterThan(24);
    expect(a.y).toBeCloseTo(11.75, 1);
    expect(a.maxSlope).toBeLessThanOrEqual(35);
    const turn = walk(a.x, a.z, 0, -1, 7.5); // dọc chiếu nghỉ về bắc
    expect(turn.z).toBeCloseTo(-59, 0);
    const b = walk(turn.x, turn.z, -1, 0, 18); // bậc 2: về tây lên sân
    // lên tới sân (x ≤ 10,5); giữa sân trên mái hốc Truyền Tống Đài là tấm tầng trên, không nằm trong lưới độ cao (V-244)
    // — đi bộ có va chạm qua mặt mái: thangDoiXung.test.ts
    expect(b.x).toBeLessThan(10.5);
    expect(b.y).toBeCloseTo(18, 1);
    expect(Math.max(b.maxSlope, turn.maxSlope)).toBeLessThanOrEqual(35);
  });

  it('R-VA-3: Học Đường vào được — đi từ sân lên bậc qua cửa giữa vào sàn trong; Mặc Ông đứng trên bục cạnh bảng, trong sàn', () => {
    const y0 = hf.heightAt(hall.x, hall.z);
    const colliders = new Colliders();
    const room = addWalkIn(new THREE.Scene(), colliders, hall, spec.buildingStyle, hocDuong, y0);
    expect(WALK_IN['hoc-duong']).toBe(hocDuong);
    expect(inRect(room.floor, hall.x, hall.z)).toBe(true);
    const root = new THREE.Object3D();
    const facing = new THREE.Object3D();
    root.add(facing);
    const ground = new LayeredGround(hf, room.pads);
    const player = new PlayerController({ root, facing, animate: () => {} }, colliders, ground);
    root.position.set(hall.x, y0, hall.z + hall.d / 2 + 4.5); // sân trước bậc
    player.moveTarget = new THREE.Vector3(hall.x, 0, hall.z);
    for (let i = 0; i < 60 * 10 && player.moveTarget; i++) player.update(1 / 60, { x: 0, y: 0 }, 0, false);
    expect(inRect(room.floor, root.position.x, root.position.z)).toBe(true);
    expect(root.position.y).toBeCloseTo(y0 + hallFloor(spec.buildingStyle), 1);
    // R-LOP-1 (V-243): Mặc Ông đứng ở hiên trước cửa — trên nền nhà, ngoài sàn trong; mốc giảng trên bục cạnh trái bảng
    const npc = spec.npcs.find((n) => n.id === 'su-phu')!;
    expect(inRect(room.floor, npc.x, npc.z)).toBe(false);
    expect(Math.abs(npc.x - hall.x)).toBeLessThan(hall.w / 2);
    expect(npc.z).toBeGreaterThan(hall.z + hall.d / 2 - 0.4);
    expect(npc.z).toBeLessThan(hall.z + hall.d / 2 + 1);
    expect(ground.heightAt(npc.x, npc.z)).toBeCloseTo(y0 + hallFloor(spec.buildingStyle), 1);
    const t = teacherSpot(hall, spec.buildingStyle);
    expect(inRect(room.floor, hall.x + t.x, hall.z + t.z)).toBe(true);
    expect(ground.heightAt(hall.x + t.x, hall.z + t.z)).toBeCloseTo(y0 + t.y, 2); // đứng trên mặt bục, không lún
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

  it('R-NPC-11: Mặc Ông xưng "lão", gọi "cháu", nói mình ở Học Đường (không còn giữ Truyền Tống Đài)', () => {
    const start = base.lines.find((l) => l.id === base.start)!;
    expect(start.text).toMatch(/Học Đường/);
    expect(start.text).toMatch(/lão|Lão/);
    expect(start.text).toMatch(/cháu/);
    expect(start.text).not.toMatch(/giữ Truyền Tống Đài/);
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

describe('Buổi giảng — vào lớp / ra hiên (R-LOP-9, V-243)', () => {
  const y0 = hf.heightAt(hall.x, hall.z);
  const colliders = new Colliders();
  const room = addWalkIn(new THREE.Scene(), colliders, hall, spec.buildingStyle, hocDuong, y0);
  const ground = new LayeredGround(hf, room.pads);
  const sp = lectureSpots(hall, spec.buildingStyle, spec.camera.lecture.board);
  const w = (x: number, z: number): [number, number] => [hall.x + x, hall.z + z];

  it('bảng 4,6 × 3,1 m trên bục, chỗ ngồi án hàng đầu bên phải lối giữa, nhìn bảng; chỗ viết / giảng trên bục', () => {
    expect([sp.board.w, sp.board.h]).toEqual([4.6, 3.1]);
    expect(sp.board.y + sp.board.h / 2).toBeLessThan(hallFloor(spec.buildingStyle) + 3.2 * 1.6); // dưới xà
    expect(sp.seat.x).toBeGreaterThan(0);
    expect(sp.seat.rotY).toBeCloseTo(Math.PI, 5);
    expect(inRect(room.floor, ...w(sp.seat.x, sp.seat.z))).toBe(true);
    for (const s of [sp.write, sp.teach]) expect(ground.heightAt(...w(s.x, s.z))).toBeCloseTo(y0 + s.y, 2);
  });

  it('nhân vật tự đi từ hiên theo lối giữa tới án trong ≤ 6 s, không kẹt (va chạm thật)', () => {
    const root = new THREE.Object3D();
    const facing = new THREE.Object3D();
    root.add(facing);
    const player = new PlayerController({ root, facing, animate: () => {} }, colliders, ground);
    const npc = spec.npcs.find((n) => n.id === 'su-phu')!;
    root.position.set(npc.x + 1.2, ground.heightAt(npc.x + 1.2, npc.z + 0.3), npc.z + 0.3); // cạnh thầy ở hiên
    const pts = sp.studentIn.map(([x, z]) => new THREE.Vector3(...[w(x, z)[0], 0, w(x, z)[1]]));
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
