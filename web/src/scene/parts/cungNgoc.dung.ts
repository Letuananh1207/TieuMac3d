import type { PartBuilder } from '../partBuild';
import { addSeaFloor } from '../vat_cung_ngoc';

/** Long Cung (V-110): san hô, bong bóng, cá, công trình — tấm đi được (quảng trường, nền) đứng trước nền đài / nhà. */
export const seaFloorBuild: PartBuilder = {
  stage: 'den',
  padsFirst: true,
  build: ({ scene, colliders, spec, ground, detail }) => addSeaFloor(scene, colliders, spec, ground, detail),
};
