import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { SHOP_ID, shopDoor, type BuildingLike } from './shop';

const scene = JSON.parse(readFileSync(new URL('../../../design/scene/scene.json', import.meta.url), 'utf8')) as {
  buildings: BuildingLike[];
};

describe('cửa Tạp hoá (R-TIEN-6)', () => {
  it('R-TIEN-6: cửa tiệm ở giữa mặt tiền — Tạp hoá trong đặc tả cảnh (−11; 30) quay 90° → cửa (−8; 30)', () => {
    expect(scene.buildings.some((b) => b.id === SHOP_ID)).toBe(true);
    expect(shopDoor(scene.buildings)).toEqual({ x: -8, z: 30 });
    expect(shopDoor([{ id: SHOP_ID, x: 0, z: 0, d: 6 }])).toEqual({ x: 0, z: 3 }); // không xoay: mặt tiền phía +z
    expect(shopDoor([{ id: 'hieu-but', x: 0, z: 0, d: 6 }])).toBeNull();
  });

});
