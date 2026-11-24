import type { PartBuilder } from '../partBuild';
import { addSignposts } from '../cotChiDuong';

/** Cột chỉ đường (V-280): cột + tấm mũi tên (khối gộp chung cảnh, chữ trên ảnh biển chung) — sau đồ vật. */
export const signpostsBuild: PartBuilder = {
  stage: 'den',
  build: ({ scene, colliders, spec, ground }) => addSignposts(scene, colliders, spec.signposts, ground),
};
