/** Đỉnh Hạc Bay (V-111 — `dinhHacSpec.ts`): cột đá, cầu treo, cột chính có bậc xoắn + đình + tùng cổ + hạc — rỗng / tắt = như cũ. */
import { checkPillarValley, DEFAULT_PILLAR_VALLEY, type PillarValleySpec } from '../dinhHacSpec';
import { definePart } from '../sceneParts';

export const pillarValleyPart = definePart({
  key: 'pillarValley',
  defaults: { pillarValley: DEFAULT_PILLAR_VALLEY as PillarValleySpec }, // không có rừng cột đá — cảnh cũ không đổi
  lists: ({ item, positive, XZ0 }) => ({
    'pillarValley.pillars': item({ x: 0, z: 0, h: 0, r: 0 }, { ledge: 0, pines: 0, maple: true }, positive('h', 'r')),
    'pillarValley.bridges': item({ from: XZ0, to: XZ0, y: 0 }, {}),
    'pillarValley.firs': item({ x: 0, z: 0, w: 0, d: 0, count: 0 }, { scale: 0 }, positive('w', 'd', 'count', 'scale')),
    'pillarValley.maples': item({ x: 0, z: 0, scale: 0 }, {}, positive('scale')),
  }),
  check: (s, t): string[] => checkPillarValley(s.pillarValley, t.heightAt()),
});
