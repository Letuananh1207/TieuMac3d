/** Chợ Đêm Đèn Hoa (V-108 — `choDemSpec.ts`): Cây Đèn Trăm Tầng, sạp mái vải, bến gỗ có đèn — rỗng = không có (như cũ). */
import { DEFAULT_CHO_DEM_STYLE, type ChoDemStyle, type LanternTreeSpec, type PierSpec, type StallSpec } from '../choDemSpec';
import { definePart } from '../sceneParts';

export const choDemPart = definePart({
  key: 'choDem',
  defaults: {
    lanternTrees: [] as LanternTreeSpec[], // cảnh cũ không có cây đèn / sạp / bến gỗ (V-108)
    stalls: [] as StallSpec[],
    piers: [] as PierSpec[],
    choDemStyle: DEFAULT_CHO_DEM_STYLE as ChoDemStyle,
  },
  lists: ({ item, all, positive, range, oneOf, rot }) => ({
    lanternTrees: item(
      { x: 0, z: 0, height: 0, tiers: 0, bottomRadius: 0, topRadius: 0, baseRadius: 0 },
      { spacing: 0 },
      all(positive('height', 'bottomRadius', 'topRadius', 'baseRadius', 'spacing'), range('tiers', 1, 12), (o, p) =>
        (o.topRadius as number) > (o.bottomRadius as number) || (o.bottomRadius as number) >= (o.baseRadius as number)
          ? [`${p}: cần topRadius ≤ bottomRadius < baseRadius`]
          : [],
      ),
    ),
    stalls: item({ x: 0, z: 0 }, { rotY: 0, color: 0 }, all(rot, oneOf('color', [0, 1, 2]))),
    piers: item({ x: 0, z: 0, length: 0, width: 0 }, { rotY: 0, sunk: 0 }, all(rot, positive('length', 'width'))),
  }),
});
