// Bộ đồ đầu tiên (V-240 nhiệm vụ 18, R-TP-3 / R-TP-6): mọi món bán đều có file model và mặc được lên nhân vật nam; vật cứng có chỗ gắn.
import { describe, expect, it } from 'vitest';
import { GAN_CUNG } from './player/trangPhucRig';
import { doMacOf } from './trangPhuc';
import { BASE_SET, OUTFIT_ITEMS } from './zones/trangPhuc';

const ban = OUTFIT_ITEMS.filter((i) => i.bo !== BASE_SET);

describe('bộ đồ đầu tiên — file món + chỗ gắn', () => {
  it('mỗi món bán có file design/models/do/<mã>.glb → mặc được (nam)', () => {
    expect(ban.filter((i) => !doMacOf(i.id, 'nam')).map((i) => i.id)).toEqual([]);
  });

  it('đồ nhập môn → lưới gốc (không file)', () => {
    expect(doMacOf('ao-nhap-mon')).toBeNull();
    expect(doMacOf('giay-nhap-mon')).toBeNull();
  });

  it('mỗi vật cứng có dòng GAN_CUNG, xương đúng vị trí (Tay → bàn tay phải)', () => {
    const cung = ban.filter((i) => i.kieu === 'cung');
    expect(cung.filter((i) => !GAN_CUNG[i.id]).map((i) => i.id)).toEqual([]);
    for (const i of cung) if (i.slot === 'dau') expect(GAN_CUNG[i.id].xuong).toBe('Head');
    expect(GAN_CUNG['quat-tron'].xuong).toBe('RightHand');
  });
});
