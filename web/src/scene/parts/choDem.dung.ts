import type { PartBuilder } from '../partBuild';
import { addChoDem } from '../vat_cho_dem';

/** Chợ Đêm Đèn Hoa (V-108): cây đèn, sạp, bến gỗ — đèn có quầng giả; đài cây đèn đứng trước nền đài / nhà. */
export const choDemBuild: PartBuilder = {
  stage: 'den',
  padsFirst: true,
  build: ({ scene, colliders, spec, groundY }) => addChoDem(scene, colliders, spec, groundY),
};
