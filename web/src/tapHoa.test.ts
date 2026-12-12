import * as THREE from 'three';
import { describe, expect, it, vi } from 'vitest';
import { Colliders } from './collision/colliders';
import { LayeredGround } from './collision/ground';
import { NPC_TALK_DIST } from './player/npc';
import { PlayerController } from './player/controller';
import { cuaHang, cuaHangOwner } from './scene/kien_truc/cua_hang';
import { HOME_SCENE, loadScene } from './scene/loadSpec';
import { addWalkIn, inRect, WALK_IN } from './scene/rooms';
import { rotateXZ } from './scene/spec';
import { buildHeightfield } from './scene/terrainHeight';
import { DIALOGS, checkDialog } from './zones/dialogs';
import { shopDoor } from './zones/shop';
import { xungHoDialog } from './zones/xungHo';

/**
 * Tạp hoá Học Viện Vũ Môn (V-253): chưởng quỹ Phúc đại thúc đứng sau quầy nhìn ra cửa; nói chuyện từ trước quầy,
 * "Cho xem hàng" → mở Tạp hoá (R-TIEN-6). Nút nổi "Vào tiệm" đã bỏ.
 */
// biển hiệu vẽ bằng canvas 2D: Node không có — canvas giả, mọi lệnh vẽ bỏ qua
const ctx: unknown = new Proxy({}, { get: (_t, key) => (key === 'measureText' ? () => ({ width: 10 }) : () => {}) });
vi.stubGlobal('document', { createElement: () => ({ width: 0, height: 0, getContext: () => ctx }) });

const spec = loadScene(HOME_SCENE).spec;
const hf = buildHeightfield(spec.terrain, spec.paths);
const shop = spec.buildings.find((b) => b.id === 'tap-hoa')!;
const npc = spec.npcs.find((n) => n.id === 'chuong-quy')!;

describe('Tạp hoá — chưởng quỹ Phúc đại thúc (V-253)', () => {
  it('R-TIEN-6 / R-NPC-1: đứng sau quầy đúng chỗ chủ tiệm, nhìn ra cửa, không đè quầy / kệ', () => {
    expect(WALK_IN['cua-hang']).toBe(cuaHang);
    const [ox, oz] = rotateXZ(cuaHangOwner(shop.d).x, cuaHangOwner(shop.d).z, shop.rotY ?? 0);
    expect(npc.x).toBeCloseTo(shop.x + ox, 2);
    expect(npc.z).toBeCloseTo(shop.z + oz, 2);
    expect([npc.x, npc.z, npc.rotY]).toEqual([-12.8, 30, 90]);
    expect(npc.rotY).toBe(shop.rotY); // nhìn cùng hướng mặt tiền (ra cửa)
    const colliders = new Colliders();
    const room = addWalkIn(new THREE.Scene(), colliders, shop, spec.buildingStyle, cuaHang, 0);
    expect(inRect(room.floor, npc.x, npc.z)).toBe(true);
    // vòng va chạm NPC 0,45 m không chạm hộp quầy / kệ: khe sau quầy rộng 0,95 m
    const p = { x: npc.x, z: npc.z };
    colliders.resolve(p, 0.44, 0.45);
    expect(Math.hypot(p.x - npc.x, p.z - npc.z)).toBeLessThan(1e-6);
  });

  it('R-TIEN-6: đi từ cửa vào tới trước quầy → cách chưởng quỹ < tầm nói chuyện; ở cửa thì xa quá', () => {
    const colliders = new Colliders();
    const room = addWalkIn(new THREE.Scene(), colliders, shop, spec.buildingStyle, cuaHang, 0);
    const root = new THREE.Object3D();
    const facing = new THREE.Object3D();
    root.add(facing);
    const ground = new LayeredGround(hf, room.pads);
    const player = new PlayerController({ root, facing, animate: () => {} }, colliders, ground);
    const door = shopDoor(spec.buildings)!;
    expect(door).toEqual({ x: -8, z: 30 });
    root.position.set(door.x + 1.5, 0, door.z);
    player.moveTarget = new THREE.Vector3(-11.3, 0, 30);
    for (let i = 0; i < 60 * 10 && player.moveTarget; i++) player.update(1 / 60, { x: 0, y: 0 }, 0, false);
    expect(root.position.x).toBeCloseTo(-11.3, 0);
    expect(inRect(room.floor, root.position.x, root.position.z)).toBe(true);
    expect(Math.hypot(npc.x - root.position.x, npc.z - root.position.z)).toBeLessThan(NPC_TALK_DIST);
    expect(Math.hypot(npc.x - door.x, npc.z - door.z)).toBeGreaterThanOrEqual(NPC_TALK_DIST);
  });

  it('R-TIEN-6 / R-NPC-11: thoại "Cho xem hàng" mở Tạp hoá; chủ tiệm gọi khách theo giới; tên chỉ tiếng Việt', () => {
    const d = DIALOGS.find((x) => x.npc === 'chuong-quy')!;
    expect(checkDialog(d)).toEqual([]);
    expect(d.name).toBe('Phúc đại thúc');
    expect(d.name).not.toMatch(/\p{Script=Han}/u);
    const xem = d.lines[0].choices.find((c) => c.text === 'Cho xem hàng')!;
    expect(xem).toMatchObject({ next: null, action: 'tap-hoa' }); // đóng thoại → walletRoom.openShop
    const ban = d.lines[0].choices.find((c) => c.text === 'Bán măng')!;
    expect(ban).toMatchObject({ next: null, action: 'ban-mang' }); // R-TIEN-9 (V-362): đóng thoại → walletRoom.banMang
    expect(d.lines[0].choices).toHaveLength(4);
    const chao = (g: 'nam' | 'nu'): string => xungHoDialog(d, g).lines[0].text;
    expect(chao('nam').startsWith('Công tử vào xem hàng à?')).toBe(true);
    expect(chao('nu').startsWith('Tiểu thư vào xem hàng à?')).toBe(true);
  });
});
