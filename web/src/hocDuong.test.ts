import * as THREE from 'three';
import { describe, expect, it, vi } from 'vitest';
import { Colliders } from './collision/colliders';
import { canStep, PlayerController } from './player/controller';
import { HOME_SCENE, loadScene } from './scene/loadSpec';
import { addWalkIn, inRect, WALK_IN } from './scene/rooms';
import { hocDuong, teacherSpot } from './scene/kien_truc/hoc_duong';
import { hallFloor } from './scene/kien_truc/dien';
import { LayeredGround } from './collision/ground';
import { buildHeightfield } from './scene/terrainHeight';
import { DIALOGS, checkDialog } from './zones/dialogs';
import { CAU_CHO, DANG_KY, LOI_CHO, thoaiLopHoc } from './zones/lopHocThoai';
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
    expect(b.x).toBeLessThan(10);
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
    const npc = spec.npcs.find((n) => n.id === 'su-phu')!;
    const t = teacherSpot(hall, spec.buildingStyle);
    expect(npc.x).toBeCloseTo(hall.x + t.x, 2);
    expect(npc.z).toBeCloseTo(hall.z + t.z, 2);
    expect(inRect(room.floor, npc.x, npc.z)).toBe(true);
    expect(ground.heightAt(npc.x, npc.z)).toBeCloseTo(y0 + t.y, 2); // đứng trên mặt bục, không lún
  });
});

describe('Thoại Mặc Ông ở lớp (V-206 B4)', () => {
  const base = DIALOGS.find((d) => d.npc === 'su-phu')!;

  it('R-LOP-1: câu mở có "Đăng ký khoá học" → câu tạm "Lớp đang chuẩn bị khoá HSK"; thoại vẫn hợp lệ (R-NPC-2)', () => {
    const d = thoaiLopHoc(base);
    expect(checkDialog(d)).toEqual([]);
    const start = d.lines.find((l) => l.id === d.start)!;
    expect(start.choices[0]).toEqual({ text: DANG_KY, next: CAU_CHO });
    const cho = d.lines.find((l) => l.id === CAU_CHO)!;
    expect(cho.text).toBe(LOI_CHO);
    expect(cho.text).toMatch(/^Lớp đang chuẩn bị khoá HSK/);
    expect(cho.text).not.toMatch(/\p{Script=Han}/u);
    // lựa chọn bị thay ở câu mở vẫn tới được từ câu tạm
    expect(cho.choices.map((c) => c.next)).toContain(base.lines.find((l) => l.id === base.start)!.choices[0].next);
  });

  it('R-NPC-11: Mặc Ông xưng "lão", gọi "cháu", nói mình ở Học Đường (không còn giữ Truyền Tống Đài)', () => {
    const start = base.lines.find((l) => l.id === base.start)!;
    expect(start.text).toMatch(/Học Đường/);
    expect(start.text).toMatch(/lão|Lão/);
    expect(start.text).toMatch(/cháu/);
    expect(start.text).not.toMatch(/giữ Truyền Tống Đài/);
  });

  it('LopHoc chỉ đổi thoại Mặc Ông; NPC khác giữ nguyên; thêm hai lần không nhân đôi', () => {
    const lop = new LopHoc();
    const other = DIALOGS.find((d) => d.npc === 'tieu-mac')!;
    expect(lop.dialog('tieu-mac', other)).toBe(other);
    const once = lop.dialog('su-phu', base)!;
    expect(lop.dialog('su-phu', once)).toBe(once);
    expect(lop.dialog('su-phu', undefined)).toBeUndefined();
  });
});
