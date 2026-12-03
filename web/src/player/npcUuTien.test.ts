import { describe, expect, it } from 'vitest';
import type * as THREE from 'three';
import { npcInTalkRange, type Npc } from './npc';

describe('nút "Nói chuyện": NPC có dấu trong tầm được ưu tiên (R-DIEU-10, R-NPC-2)', () => {
  const npc = (id: string, x: number): Npc => ({ id, root: { position: { x, y: 0, z: 0 } } }) as unknown as Npc;
  const me = { x: 0, y: 0, z: 0 } as THREE.Vector3;
  it('không dấu → gần nhất; có dấu trong tầm → NPC có dấu; dấu ngoài tầm → không tính', () => {
    const a = npc('a', 0.8);
    const b = npc('b', 2);
    expect(npcInTalkRange([a, b], me)?.id).toBe('a');
    expect(npcInTalkRange([a, b], me, (n) => n.id === 'b')?.id).toBe('b');
    expect(npcInTalkRange([a, npc('c', 9)], me, (n) => n.id === 'c')?.id).toBe('a');
  });
});
