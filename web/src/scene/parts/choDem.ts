/** Chợ Đêm Đèn Hoa (V-108 — `choDemSpec.ts`): Cây Đèn Trăm Tầng, sạp mái vải, bến gỗ có đèn — rỗng = không có (như cũ). */
import { DEFAULT_CHO_DEM_STYLE, type ChoDemStyle, type LanternTreeSpec, type PierSpec, type StallSpec } from '../choDemSpec';
import { definePart, type NoGrassZone } from '../sceneParts';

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
  // đế cây đèn, sạp (mái vải ~ STALL_FOOT), bến gỗ (từ (x; z) chạy `length` theo hướng rotY) — R-VA-7
  grassFree: (s): NoGrassZone[] => [
    ...s.lanternTrees.map((t, i) => ({ what: `lanternTrees[${i}]`, shape: { kind: 'circle' as const, x: t.x, z: t.z, r: t.baseRadius } })),
    ...s.stalls.map((t, i) => ({ what: `stalls[${i}] (sạp)`, shape: { kind: 'box' as const, x: t.x, z: t.z, w: STALL_FOOT[0], d: STALL_FOOT[1], rotY: t.rotY } })),
    ...s.piers.map((p, i) => {
      const a = ((p.rotY ?? 0) * Math.PI) / 180;
      const to: [number, number] = [p.x + Math.sin(a) * p.length, p.z + Math.cos(a) * p.length];
      return { what: `piers[${i}] (bến)`, shape: { kind: 'line' as const, from: [p.x, p.z] as [number, number], to, width: p.width } };
    }),
  ],
});

/** Chân sạp (m): mái vải `vat_cho_dem.ts` STALL_W 2,6 + 0,4 × STALL_D 1,8 + mái đua trước. */
const STALL_FOOT = [3, 2.6] as const;
