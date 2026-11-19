/** Thành Cát Ngủ Quên (V-112 — `thanhCatSpec.ts`): cổng thành vùi cát, lạc đà đá, tường đổ, ụ đào, ốc đảo — tắt / rỗng = như cũ. */
import { definePart } from '../sceneParts';
import { checkSandCity, DEFAULT_SAND_CITY, type SandCitySpec } from '../thanhCatSpec';

export const sandCityPart = definePart({
  key: 'sandCity',
  defaults: { sandCity: DEFAULT_SAND_CITY as SandCitySpec }, // không có thành cát — cảnh cũ không đổi
  lists: ({ item, all, positive, rot, XZ0 }) => ({
    'sandCity.walls': item({ from: XZ0, to: XZ0, h: 0 }, { thick: 0 }, positive('h', 'thick')),
    'sandCity.mounds': item({ x: 0, z: 0 }, {}),
    'sandCity.flags': item({ x: 0, z: 0 }, {}),
    'sandCity.tents': item({ x: 0, z: 0 }, { rotY: 0, len: 0 }, all(rot, positive('len'))),
  }),
  check: (s): string[] => checkSandCity(s.sandCity),
});
