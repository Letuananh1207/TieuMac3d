/** Chủ trò Long Cung (V-264 — `chuTroSpec.ts`): cụm vật + bong bóng biểu tượng + vòng cát sáng mỗi chỗ vào trò — rỗng = như cũ. */
import { checkChuTro, CHU_TRO_KIEU, DEFAULT_CHU_TRO, type ChuTroSpec } from '../chuTroSpec';
import { definePart } from '../sceneParts';

export const chuTroPart = definePart({
  key: 'chuTro',
  defaults: { chuTro: DEFAULT_CHU_TRO as ChuTroSpec }, // không có chỗ chủ trò — cảnh cũ không đổi
  lists: ({ item, all, oneOf, range }) => ({
    'chuTro.cum': item({ kieu: '', x: 0, z: 0, vong: '#000000' }, { rotY: 0, san: 0 }, all(oneOf('kieu', CHU_TRO_KIEU), range('san', 0, 0.6))),
  }),
  check: (s): string[] => checkChuTro(s.chuTro),
});
