import { describe, expect, it } from 'vitest';
import { CHUONG } from './chuong';
import { tenNpcMoiCanh } from './tenNpc';
import { VIEC_PHU } from './viecPhu';
import { NPC_TRO } from './xem';

describe('tên NPC trong giao diện nhiệm vụ (R-NHIEM-6/11)', () => {
  it('mọi NPC có việc phụ / giao chương / chủ trò đích có tên tiếng Việt khác mã', () => {
    const ids = new Set([...VIEC_PHU.map((v) => v.npc), ...CHUONG.map((c) => c.giao), ...Object.values(NPC_TRO).flatMap((d) => (d.npc ? [d.npc] : []))]);
    for (const id of ids) {
      const ten = tenNpcMoiCanh(id);
      expect(ten, id).toBeTruthy();
      expect(ten, id).not.toBe(id);
      expect(ten, id).not.toMatch(/^[a-z0-9-]+$/);
    }
  });
});
