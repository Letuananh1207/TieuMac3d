import { describe, expect, it } from 'vitest';
import { NPC_TALK_DIST } from './player/npc';
import { HOME_SCENE, loadScene } from './scene/loadSpec';
import { SHOP_RANGE, shopDoor } from './zones/shop';

// Đặc tả thật (design/scene/scene.json): Tiểu Mặc đứng ở Cổng Trấn; "Vào tiệm" Tạp hoá ở xa — hai nút không chồng nhau.
// Bảng nhiệm vụ hằng ngày cạnh Tiểu Mặc đã bỏ (V-206).
describe('Cổng Trấn — nút "Nói chuyện" / "Vào tiệm" không chồng nhau', () => {
  const spec = loadScene(HOME_SCENE).spec;
  const tm = spec.npcs.find((n) => n.id === 'tieu-mac')!;
  const door = shopDoor(spec.buildings)!;
  const d = (a: { x: number; z: number }, b: { x: number; z: number }): number => Math.hypot(a.x - b.x, a.z - b.z);

  it('R-NPC-2 / R-TIEN-6: Tiểu Mặc (−4,4; 19) cách cửa Tạp hoá (−8; 30) đủ xa — không đứng chỗ nào thấy cả hai nút', () => {
    expect([tm.x, tm.z, tm.rotY]).toEqual([-4.4, 19, 0]);
    expect(door).toEqual({ x: -8, z: 30 });
    expect(d(tm, door)).toBeGreaterThanOrEqual(NPC_TALK_DIST + SHOP_RANGE);
  });

  it('R-NV-* đã bỏ (V-206): Cổng Trấn không còn bảng "Nhiệm vụ hằng ngày"', () => {
    expect(spec.props.some((p) => p.kind === 'bang' && p.text === 'Nhiệm vụ hằng ngày')).toBe(false);
  });
});
