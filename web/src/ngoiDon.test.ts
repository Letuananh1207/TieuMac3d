import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { Colliders } from './collision/colliders';
import type { Character } from './player/character';
import { PlayerController } from './player/controller';
import { SEAT_TOP } from './scene/daiDa';

/** nhân vật giả trên sân phẳng y = 0 (không có mặt đôn trong mặt đất — đôn bàn trà sân nhà chỉ là chỗ ngồi, V-177) */
function player(): PlayerController {
  const root = new THREE.Group();
  const facing = new THREE.Group();
  root.add(facing);
  const ch: Character = { root, facing, animate: () => {} };
  return new PlayerController(ch, new Colliders());
}
const run = (p: PlayerController, seconds: number, input = { x: 0, y: 0 }): void => {
  for (let t = 0; t < seconds - 1e-9; t += 1 / 60) p.update(1 / 60, input, 0, false);
};

describe('ngồi đôn bàn trà sân nhà (L-?1 / V-189, R-NGOI-1)', () => {
  it('R-NGOI-1: bấm "Ngồi" ở đôn → gốc nhân vật (chỗ mông khi ngồi xếp bằng) nằm trên mặt đôn 0,58 m, không lún về mặt đất', () => {
    const p = player();
    p.position.set(-7.6, SEAT_TOP.don, 7.4); // main.sitAt: dời lên đúng chỗ ngồi (mặt đôn)
    p.toggleSit();
    run(p, 1);
    expect(p.position.y).toBeGreaterThanOrEqual(SEAT_TOP.don - 1e-6);
  });

  it('R-NGOI-1: đứng dậy (điều khiển đi) → về mặt đất; Tĩnh toạ tại chỗ trên đất vẫn ngồi đất', () => {
    const p = player();
    p.position.set(-7.6, SEAT_TOP.don, 7.4);
    p.toggleSit();
    run(p, 0.5);
    run(p, 0.2, { x: 0, y: -1 });
    expect(p.isSitting).toBe(false);
    expect(p.position.y).toBe(0);
    const q = player();
    q.toggleSit();
    run(q, 1);
    expect(q.position.y).toBe(0);
  });
});
