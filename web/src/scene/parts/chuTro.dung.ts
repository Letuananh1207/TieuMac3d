import type { PartBuilder } from '../partBuild';
import { addChuTro } from '../vat_chu_tro';

/** Chủ trò Long Cung (V-264): cụm vật khối (gộp chung khối mềm của cảnh), vòng cát sáng, bong bóng biểu tượng — sau đáy biển. */
export const chuTroBuild: PartBuilder = {
  stage: 'den',
  build: ({ scene, colliders, spec, ground }) => addChuTro(scene, colliders, spec.chuTro, ground),
};
