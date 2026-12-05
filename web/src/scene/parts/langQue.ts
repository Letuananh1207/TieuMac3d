/** Thôn Hạnh Hoa (V-335 — `langQueSpec.ts`): cổng tre, thửa ruộng, bậc thang, cối xay nước, cầu tre, chợ dưới cây đa, gia súc — tắt = như cũ. */
import { checkLangQue, DEFAULT_LANG_QUE, GIA_SUC, HANG_SAP, pierRect, RUONG_DANG, type LangQueSpec } from '../langQueSpec';
import { definePart, type NoGrassZone } from '../sceneParts';

export const langQuePart = definePart({
  key: 'langQue',
  defaults: { langQue: DEFAULT_LANG_QUE as LangQueSpec }, // không có làng — cảnh cũ không đổi
  lists: ({ item, all, positive, oneOf, rot }) => ({
    'langQue.gates': item({ x: 0, z: 0, width: 0, height: 0 }, { rotY: 0, door: false }, all(rot, positive('width', 'height'))),
    'langQue.paddies': item({ x: 0, z: 0, w: 0, d: 0, dang: '' }, { mine: false }, all(positive('w', 'd'), oneOf('dang', RUONG_DANG))),
    'langQue.terraces': item({ side: '', x: 0, from: 0, to: 0, steps: 0, stepW: 0, stepH: 0, y0: 0 }, {}, oneOf('side', ['dong', 'tay'])),
    'langQue.bridges': item({ x: 0, z: 0, rotY: 0, length: 0, width: 0 }, {}, positive('length', 'width')),
    'langQue.benches': item({ x: 0, z: 0, rotY: 0 }, {}),
    'langQue.stalls': item({ x: 0, z: 0, rotY: 0, color: 0, hang: '' }, {}, all(oneOf('color', [0, 1, 2]), oneOf('hang', HANG_SAP))),
    'langQue.counters': item({ x: 0, z: 0, rotY: 0 }, {}),
    'langQue.piers': item({ x: 0, z: 0, rotY: 0, length: 0, width: 0 }, {}, positive('length', 'width')),
    'langQue.animals': item({ kind: '', x: 0, z: 0 }, { rotY: 0 }, oneOf('kind', GIA_SUC)),
  }),
  // sân chợ, thửa ruộng, đáy bậc thang: cỏ / hoa / đá trang trí không mọc lên (R-VA-7)
  grassFree: (s): NoGrassZone[] => {
    const q = s.langQue;
    if (!q.enabled) return [];
    return [
      ...(q.square.r > 0 ? [{ what: 'langQue.square (sân chợ)', shape: { kind: 'circle' as const, x: q.square.x, z: q.square.z, r: q.square.r } }] : []),
      ...q.paddies.map((p, i) => ({ what: `langQue.paddies[${i}] (thửa ruộng)`, shape: { kind: 'box' as const, x: p.x, z: p.z, w: p.w + 0.6, d: p.d + 0.6 } })),
    ];
  },
  waterCuts: (s): ReturnType<typeof pierRect>[] => (s.langQue.enabled ? s.langQue.piers.map(pierRect) : []), // cầu ván câu đi được (R-LANG-11)
  check: (s): string[] => checkLangQue(s.langQue),
});
