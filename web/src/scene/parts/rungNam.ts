/** Rừng Nấm Tiên (V-109 — `rungNamSpec.ts`): nấm khổng lồ, nhà nấm, luống thảo dược, Nấm Mẹ + Lò Thuốc Tiên — rỗng / tắt = như cũ. */
import { CAP_SHAPES, checkMushroomForest, DEFAULT_MUSHROOM_FOREST, type MushroomForestSpec } from '../rungNamSpec';
import { definePart } from '../sceneParts';

export const mushroomForestPart = definePart({
  key: 'mushroomForest',
  defaults: { mushroomForest: DEFAULT_MUSHROOM_FOREST as MushroomForestSpec }, // không có rừng nấm — cảnh cũ không đổi
  lists: ({ item, all, positive, range, oneOf }) => ({
    'mushroomForest.giants': item({ x: 0, z: 0, h: 0, cap: 0, color: '#000000' }, { shape: '', spots: true }, all(oneOf('shape', CAP_SHAPES), positive('h', 'cap'))),
    'mushroomForest.houses': item({ x: 0, z: 0, h: 0, color: '#000000' }, { rotY: 0 }, range('h', 4, 8)),
    'mushroomForest.herbBeds': item({ x: 0, z: 0, r: 0 }, {}, positive('r')),
    'mushroomForest.clusters': item({ x: 0, z: 0, r: 0, count: 0 }, {}, positive('r', 'count')),
  }),
  check: (s): string[] => checkMushroomForest(s.mushroomForest),
});
