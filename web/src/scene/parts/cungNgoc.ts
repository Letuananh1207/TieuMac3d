/** Long Cung (V-110 — `cungNgocSpec.ts`): Cung Vỏ Sò, bãi cát, hang đá, trai ngọc, san hô, rong, vệt nắng, bong bóng, cá; công trình
 *  V-275 (quảng trường, nhà ốc, cột rồng, đèn, thuỷ trại, chòi — `congTrinhBienSpec.ts`) — rỗng / tắt = như cũ. */
import { checkSeaFloor, DEFAULT_SEA_FLOOR, SEA_CREATURE_ACTS, SEA_CREATURE_KINDS, type SeaFloorSpec } from '../cungNgocSpec';
import { definePart } from '../sceneParts';

export const seaFloorPart = definePart({
  key: 'seaFloor',
  defaults: { seaFloor: DEFAULT_SEA_FLOOR as SeaFloorSpec }, // không có đáy biển — cảnh cũ không đổi
  lists: ({ item, all, positive, range, oneOf, XZ0 }) => ({
    'seaFloor.sand': item({ x: 0, z: 0, r: 0 }, {}, positive('r')),
    'seaFloor.caves': item({ x: 0, z: 0, r: 0 }, { rotY: 0 }, range('r', 1, 8)),
    'seaFloor.clams': item({ x: 0, z: 0 }, { rotY: 0, s: 0 }, range('s', 0.4, 3)),
    'seaFloor.pillars': item({ x: 0, z: 0, h: 0 }, {}, range('h', 1, 8)),
    'seaFloor.corals': item({ x: 0, z: 0, r: 0, count: 0 }, {}, positive('r', 'count')),
    'seaFloor.kelp': item({ x: 0, z: 0, r: 0, count: 0 }, { h: 0 }, all(positive('r', 'count'), range('h', 0.5, 3))),
    'seaFloor.beams': item({ x: 0, z: 0, w: 0 }, { tilt: 0 }, all(positive('w'), range('tilt', -45, 45))),
    'seaFloor.bubbles': item({ x: 0, z: 0, count: 0 }, { spread: 0 }, positive('count')),
    'seaFloor.creatures': item({ kind: 'he', act: 'lang-thang', x: 0, y: 0, z: 0, r: 0 }, { count: 0, speed: 0, rotY: 0, roam: 0 }, all(oneOf('kind', SEA_CREATURE_KINDS), oneOf('act', SEA_CREATURE_ACTS), range('y', 0.2, 12), range('r', 0, 20), range('roam', 0, 20))),
    'seaFloor.anemones': item({ x: 0, z: 0, r: 0, count: 0 }, { h: 0 }, all(positive('r', 'count'), range('h', 0.5, 2))), // V-323 hải quỳ
    'seaFloor.anemoneColors': item({ body: '', tip: '', foot: '' }),
    'seaFloor.fish': item({ x: 0, y: 0, z: 0, r: 0, count: 0, speed: 0 }, {}, positive('r', 'count')),
    // công trình V-275 đợt 1 (`congTrinhBienSpec.ts`)
    'seaFloor.plazas': item({ x: 0, z: 0, r: 0 }, {}, positive('r')),
    'seaFloor.pits': item({ x: 0, z: 0, r: 0 }, {}, range('r', 0.8, 8)),
    'seaFloor.decks': item({ x: 0, z: 0, w: 0, d: 0, h: 0 }, { rotY: 0 }, positive('w', 'd', 'h')),
    'seaFloor.rounds': item({ x: 0, z: 0, r: 0, h: 0 }, {}, positive('r', 'h')),
    'seaFloor.altars': item({ x: 0, z: 0, r: 0 }, {}, range('r', 0.5, 4)),
    'seaFloor.dragonPillars': item({ x: 0, z: 0, h: 0 }, { rotY: 0 }, range('h', 2, 8)),
    'seaFloor.shellHouses': item({ x: 0, z: 0, r: 0, h: 0 }, { rotY: 0 }, all(range('r', 1, 5), range('h', 2, 8))),
    'seaFloor.lamps': item({ x: 0, z: 0 }, { h: 0 }, positive('h')),
    'seaFloor.bells': item({ x: 0, z: 0, kind: 'chuong', y: 0 }, { rotY: 0 }, all(oneOf('kind', ['chuong', 'trong']), range('y', 0.5, 4))),
    'seaFloor.camps': item({ x: 0, z: 0, w: 0, d: 0 }, { rotY: 0, gate: 0 }, positive('w', 'd')),
    'seaFloor.towers': item({ x: 0, z: 0, h: 0, size: 0 }, { rotY: 0 }, positive('h', 'size')),
    'seaFloor.halls': item({ x: 0, z: 0, r: 0 }, { rotY: 0, stepH: 0, pillarH: 0 }, positive('r')), // giảng điện V-332
    // trang trí V-278 (`trangTriBienSpec.ts`)
    'seaFloor.coralTrees': item({ x: 0, z: 0, r: 0, count: 0 }, { s: 0 }, positive('r', 'count')),
    'seaFloor.fans': item({ x: 0, z: 0, r: 0, count: 0 }, { s: 0 }, positive('r', 'count')),
    'seaFloor.shells': item({ x: 0, z: 0, r: 0, count: 0 }, { s: 0 }, positive('r', 'count')),
    'seaFloor.boulders': item({ x: 0, z: 0, s: 0 }, { rotY: 0 }),
    'seaFloor.fences': item({ from: XZ0, to: XZ0 }),
    'seaFloor.chests': item({ x: 0, z: 0 }, { rotY: 0, s: 0 }, range('s', 0.4, 2.5)),
    'seaFloor.pots': item({ x: 0, z: 0 }, { s: 0 }, range('s', 0.4, 2.5)),
  }),
  check: (s): string[] => checkSeaFloor(s.seaFloor),
});
