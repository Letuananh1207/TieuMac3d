/** Tháp Sáo Trúc (V-113, Thung Trúc Gió Hát — `thapSaoSpec.ts`): bó ống trúc trên đế đá, lụa đỉnh, cọc nơ, chuông gió — tắt = như cũ. */
import { definePart, type NoGrassZone } from '../sceneParts';
import { checkFluteTower, DEFAULT_FLUTE_TOWER, type FluteTowerSpec } from '../thapSaoSpec';

export const fluteTowerPart = definePart({
  key: 'fluteTower',
  defaults: { fluteTower: DEFAULT_FLUTE_TOWER as FluteTowerSpec }, // không có Tháp Sáo Trúc — cảnh cũ không đổi
  lists: ({ item }) => ({ 'fluteTower.chimes': item({ x: 0, z: 0 }, { rotY: 0 }) }),
  // cỏ không mọc xuyên đế đá (R-VA-7)
  grassFree: ({ fluteTower: t }): NoGrassZone[] => (t.enabled ? [{ what: 'đế Tháp Sáo Trúc', shape: { kind: 'box', x: t.x, z: t.z, w: t.base * 2, d: t.base * 2 } }] : []),
  check: (s): string[] => checkFluteTower(s.fluteTower),
});
