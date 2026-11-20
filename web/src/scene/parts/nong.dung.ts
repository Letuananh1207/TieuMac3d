import { addFarm } from '../nongTrai';
import type { PartBuilder } from '../partBuild';

/** Nông trại Nhà của ta (V-114) — `World.farm`. */
export const farmBuild: PartBuilder = {
  stage: 'vuon',
  build: ({ scene, colliders, spec, ground, detail }) => {
    const farm = addFarm(scene, colliders, spec.farm, ground, detail >= 1);
    return { api: { farm }, pads: farm?.pads, update: farm ? (dt, player, eye) => farm.update(dt, eye, player) : undefined };
  },
};
