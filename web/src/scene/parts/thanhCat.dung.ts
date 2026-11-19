import type { PartBuilder } from '../partBuild';
import { addSandCity } from '../vat_thanh_cat';

/** Thành Cát Ngủ Quên (V-112). */
export const sandCityBuild: PartBuilder = {
  stage: 'den',
  build: ({ scene, colliders, spec, ground }) => ({ pads: addSandCity(scene, colliders, spec.sandCity, ground) }),
};
