import { describe, expect, it } from 'vitest';
import { NPC_TALK_DIST } from './player/npc';
import { HOME_SCENE, loadScene } from './scene/loadSpec';

// Đặc tả thật (design/scene/scene.json): Tiểu Mặc đứng ở Cổng Trấn; chưởng quỹ Tạp hoá ở xa — hai nút "Nói chuyện" không chồng nhau.
// Nút nổi "Vào tiệm" đã bỏ (V-253 — mở Tạp hoá qua Phúc đại thúc).
// Bảng nhiệm vụ hằng ngày cạnh Tiểu Mặc đã bỏ (V-206).
describe('Cổng Trấn — nút "Nói chuyện" của Tiểu Mặc / chưởng quỹ không chồng nhau', () => {
  const spec = loadScene(HOME_SCENE).spec;
  const tm = spec.npcs.find((n) => n.id === 'tieu-mac')!;
  const cq = spec.npcs.find((n) => n.id === 'chuong-quy')!;
  const d = (a: { x: number; z: number }, b: { x: number; z: number }): number => Math.hypot(a.x - b.x, a.z - b.z);

  it('R-NPC-2 / R-TIEN-6: Tiểu Mặc (−4,4; 19) cách Phúc đại thúc (−12,8; 30) đủ xa — không đứng chỗ nào gần cả hai', () => {
    expect([tm.x, tm.z, tm.rotY]).toEqual([-4.4, 19, 0]);
    expect(d(tm, cq)).toBeGreaterThanOrEqual(2 * NPC_TALK_DIST);
  });

  it('R-NV-* đã bỏ (V-206): Cổng Trấn không còn bảng "Nhiệm vụ hằng ngày"', () => {
    expect(spec.props.some((p) => p.kind === 'bang' && p.text === 'Nhiệm vụ hằng ngày')).toBe(false);
  });
});
