import type { PartBuilder } from '../partBuild';
import { addSeaFloor } from '../vat_cung_ngoc';

/** Cung Ngọc Đáy Biển (V-110): Cung Vỏ Sò, san hô, bong bóng, cá — nền san hô đứng trước nền đài / nhà. */
export const seaFloorBuild: PartBuilder = {
  stage: 'den',
  padsFirst: true,
  build: ({ scene, colliders, spec, ground }) => addSeaFloor(scene, colliders, spec, ground),
};
