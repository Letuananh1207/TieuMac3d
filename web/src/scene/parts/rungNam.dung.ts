import { addMotherMushroom } from '../namMe';
import type { PartBuilder } from '../partBuild';
import { addMushroomForest } from '../vat_rung_nam';

/** Rừng Nấm Tiên (V-109): nấm khổng lồ, nhà nấm, luống thuốc; Nấm Mẹ + Lò Thuốc Tiên (thang + mũ đi được). */
export const mushroomForestBuild: PartBuilder = {
  stage: 'cay',
  build: ({ scene, colliders, spec, ground }) => {
    addMushroomForest(scene, colliders, spec.mushroomForest, spec.look, ground, spec.paths);
    const mm = spec.mushroomForest.mother;
    return mm.enabled ? addMotherMushroom(scene, colliders, spec.mushroomForest, ground(mm.x, mm.z)) : {};
  },
};
