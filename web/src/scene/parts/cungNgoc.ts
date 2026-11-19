/** Cung Ngọc Đáy Biển (V-110 — `cungNgocSpec.ts`): Cung Vỏ Sò, bãi cát, hang đá, trai ngọc, san hô, rong, vệt nắng, bong bóng, cá — rỗng / tắt = như cũ. */
import { checkSeaFloor, DEFAULT_SEA_FLOOR, type SeaFloorSpec } from '../cungNgocSpec';
import { definePart } from '../sceneParts';

export const seaFloorPart = definePart({
  key: 'seaFloor',
  defaults: { seaFloor: DEFAULT_SEA_FLOOR as SeaFloorSpec }, // không có đáy biển — cảnh cũ không đổi
  lists: ({ item, all, positive, range }) => ({
    'seaFloor.sand': item({ x: 0, z: 0, r: 0 }, {}, positive('r')),
    'seaFloor.caves': item({ x: 0, z: 0, r: 0 }, { rotY: 0 }, range('r', 1, 8)),
    'seaFloor.clams': item({ x: 0, z: 0 }, { rotY: 0, s: 0 }, range('s', 0.4, 3)),
    'seaFloor.pillars': item({ x: 0, z: 0, h: 0 }, {}, range('h', 1, 8)),
    'seaFloor.corals': item({ x: 0, z: 0, r: 0, count: 0 }, {}, positive('r', 'count')),
    'seaFloor.kelp': item({ x: 0, z: 0, r: 0, count: 0 }, {}, positive('r', 'count')),
    'seaFloor.beams': item({ x: 0, z: 0, w: 0 }, { tilt: 0 }, all(positive('w'), range('tilt', -45, 45))),
    'seaFloor.bubbles': item({ x: 0, z: 0, count: 0 }, { spread: 0 }, positive('count')),
    'seaFloor.fish': item({ x: 0, y: 0, z: 0, r: 0, count: 0, speed: 0 }, {}, positive('r', 'count')),
  }),
  check: (s): string[] => checkSeaFloor(s.seaFloor),
});
