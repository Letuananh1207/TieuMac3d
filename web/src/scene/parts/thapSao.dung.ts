import type { PartBuilder } from '../partBuild';
import { addFluteTower } from '../thapSao';

/** Tháp Sáo Trúc (V-113): cỏ không mọc xuyên đế. */
export const fluteTowerBuild: PartBuilder = {
  stage: 'do-vat',
  grassFree: ({ fluteTower: t }) => (t.enabled ? [{ x: t.x, z: t.z, w: t.base * 2, d: t.base * 2 }] : []),
  build: ({ scene, colliders, spec, ground }) => addFluteTower(scene, colliders, spec.fluteTower, ground),
};
