import * as THREE from 'three';
import { describe, expect, it, vi } from 'vitest';
import { Colliders } from './collision/colliders';
import { LayeredGround } from './collision/ground';
import { NPC_TALK_DIST } from './player/npc';
import { PlayerController } from './player/controller';
import { TIEM_MAY_OWNER } from './scene/kien_truc/tiem_may_noi';
import { tiemMay } from './scene/kien_truc/tiem_may';
import { HOME_SCENE, loadScene } from './scene/loadSpec';
import { addWalkIn, inRect, WALK_IN } from './scene/rooms';
import { rotateXZ } from './scene/spec';
import { buildHeightfield } from './scene/terrainHeight';
import { vatKey, vatTuSpots } from './scene/vatTu';
import { DIALOGS } from './zones/dialogs';

/**
 * Tiệm May Khởi Nguyên Trấn (V-240 phần D, thiết kế 2026-11-22.27): bờ đông Phố Cổng Trấn đối diện Tạp hoá, cửa nhìn tây ra
 * đường chính, vào được; Tô đại nương sau quầy — "Cho cháu xem sách mẫu" mở Sách mẫu trang phục.
 */
// biển hiệu vẽ bằng canvas 2D: Node không có — canvas giả, mọi lệnh vẽ bỏ qua
const ctx: unknown = new Proxy({}, { get: (_t, key) => (key === 'measureText' ? () => ({ width: 10 }) : () => {}) });
vi.stubGlobal('document', { createElement: () => ({ width: 0, height: 0, getContext: () => ctx }) });

const spec = loadScene(HOME_SCENE).spec;
const hf = buildHeightfield(spec.terrain, spec.paths);
const shop = spec.buildings.find((b) => b.id === 'tiem-may')!;
const taphoa = spec.buildings.find((b) => b.id === 'tap-hoa')!;

describe('Tiệm May — Phố Cổng Trấn (V-240 D)', () => {
  it('R-TP-7: tiệm bờ đông phố đối diện Tạp hoá, cửa nhìn tây, biển chỉ tiếng Việt, không lấn lối lát giữa phố', () => {
    expect(shop.kind).toBe('tiem-may');
    expect(shop.title).toBe('Tiệm May');
    expect(shop.title).not.toMatch(/\p{Script=Han}/u);
    expect(shop.rotY).toBe(270);
    expect(shop.z).toBe(taphoa.z); // đối diện Tạp hoá
    expect(Math.sign(shop.x)).toBe(-Math.sign(taphoa.x));
    const street = spec.paths.find((p) => p.from[0] === 0 && p.from[1] === 17)!;
    const front = shop.x - shop.d / 2 - 1; // mép nền + bậc (≈ 1 m)
    expect(front).toBeGreaterThan(street.width / 2); // lối lát giữa phố (rộng 8) còn nguyên
    expect(hf.heightAt(shop.x, shop.z)).toBeCloseTo(0, 1); // bục y 0 bờ đông
  });

  it('R-TP-7: đi từ giữa phố lên bậc qua cửa vào trong tới trước quầy; Tô đại nương sau quầy, nói chuyện được', () => {
    const colliders = new Colliders();
    const room = addWalkIn(new THREE.Scene(), colliders, shop, spec.buildingStyle, tiemMay, 0);
    expect(WALK_IN['tiem-may']).toBe(tiemMay);
    const root = new THREE.Object3D();
    const facing = new THREE.Object3D();
    root.add(facing);
    const ground = new LayeredGround(hf, room.pads);
    const player = new PlayerController({ root, facing, animate: () => {} }, colliders, ground);
    root.position.set(2, 0, shop.z);
    // trước quầy: 0,4 m trước mép quầy (toạ độ nhà z ≈ 0)
    const [fx, fz] = rotateXZ(0, 0, shop.rotY ?? 0);
    player.moveTarget = new THREE.Vector3(shop.x + fx, 0, shop.z + fz);
    for (let i = 0; i < 60 * 10 && player.moveTarget; i++) player.update(1 / 60, { x: 0, y: 0 }, 0, false);
    expect(inRect(room.floor, root.position.x, root.position.z)).toBe(true);
    expect(root.position.x).toBeCloseTo(shop.x + fx, 0);
    expect(root.position.y).toBeGreaterThan(0.3); // trên sàn gỗ (nền đá 0,4 m)
    const npc = spec.npcs.find((n) => n.id === 'tho-may')!;
    const [ox, oz] = rotateXZ(TIEM_MAY_OWNER.x, TIEM_MAY_OWNER.z, shop.rotY ?? 0);
    expect(npc.x).toBeCloseTo(shop.x + ox, 2);
    expect(npc.z).toBeCloseTo(shop.z + oz, 2);
    expect(npc.rotY).toBe(270); // nhìn ra cửa
    expect(inRect(room.floor, npc.x, npc.z)).toBe(true);
    expect(Math.hypot(npc.x - root.position.x, npc.z - root.position.z)).toBeLessThan(NPC_TALK_DIST);
    const d = DIALOGS.find((x) => x.npc === 'tho-may')!;
    expect(d.name).toBe('Tô đại nương');
    const sach = d.lines[0].choices.find((c) => c.text === 'Cho cháu xem sách mẫu')!;
    expect(sach).toMatchObject({ next: null, action: 'sach-mau' }); // đóng thoại → mở Sách mẫu (R-TP-7, sachMauGhep.ts)
    expect(d.lines[0].text).toContain('Cháu'); // trung niên gọi "cháu" (R-NPC-11)
  });

  it('R-VAT-1: tiệm may mang từ 衣服 (quần áo) — một chỗ ở trấn', () => {
    const sp = vatTuSpots(spec).filter((s) => s.kind === 'vai');
    expect(sp.map((s) => s.key)).toEqual([vatKey.nha('tiem-may')]);
  });
});
