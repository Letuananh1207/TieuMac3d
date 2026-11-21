import type { PartBuilder } from '../partBuild';
import { addFluteTower } from '../thapSao';

/** Tháp Sáo Trúc (V-113) — cỏ không mọc xuyên đế: `parts/thapSao.ts` `grassFree`. */
export const fluteTowerBuild: PartBuilder = {
  stage: 'do-vat',
  build: ({ scene, colliders, spec, ground }) => addFluteTower(scene, colliders, spec.fluteTower, ground),
};
