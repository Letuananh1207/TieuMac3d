import { addPond } from '../aoCa';
import type { PartBuilder } from '../partBuild';

/** Ao cá trang trí sân Nhà của ta (V-177): hình ao nông trại, chỉ cá bơi + gợn — không câu. */
export const yardPondBuild: PartBuilder = {
  stage: 'vuon',
  // cỏ không mọc trong lòng ao
  grassFree: (spec) => (spec.yardPond.enabled ? [{ x: spec.yardPond.pond.x, z: spec.yardPond.pond.z, w: spec.yardPond.pond.r * 2, d: spec.yardPond.pond.r * 2 }] : []),
  build: ({ scene, colliders, spec, ground, detail }) => {
    const y = spec.yardPond;
    if (!y.enabled) return {};
    const pond = addPond(scene, colliders, { ...spec.farm, pond: y.pond }, ground(y.pond.x, y.pond.z), detail >= 1, y.koi || undefined);
    return { pads: pond.pads, update: (dt) => pond.update(dt) };
  },
};
