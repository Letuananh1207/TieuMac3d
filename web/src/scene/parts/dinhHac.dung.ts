import { addDinhHac } from '../dinhHac';
import type { PartBuilder } from '../partBuild';

/** Đỉnh Hạc Bay (V-111): cột đá, cầu treo, đình. */
export const pillarValleyBuild: PartBuilder = {
  stage: 'cay',
  build: ({ scene, colliders, spec, ground }) => ({ pads: addDinhHac(scene, colliders, spec, ground) }),
};
