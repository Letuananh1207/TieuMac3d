/**
 * Cây trồng model Tripo (V-20261122-209 — R-VUON-4): `design/models/cay-<mã>.glb` (cây + gốc đất, ~3 000 tam giác, texture 512,
 * không-sáng — nạp như gà `gaModel.ts`). Giai đoạn **đang lớn** và **chín** dùng model (đang lớn = cùng model thu nhỏ); vừa gieo /
 * mầm vẫn dựng bằng code (`cayTrongHinh.ts`). Mỗi loại cây một `InstancedMesh` (một draw call cho mọi khóm cùng loại, không theo
 * số cây). Loại chưa có file → giữ hình code. Phần thuần (bảng cỡ, ma trận khóm) không cần WebGL — test được.
 */
import * as THREE from 'three';
import { loadStaticModel, staticModelUrl } from './staticModel';

/** Một loại cây model: số khóm / luống + bề ngang một khóm lúc chín (× cạnh luống) + cỡ lúc đang lớn (× cỡ chín). */
export interface ModelLook {
  count: 1 | 2 | 4;
  /**
   * bề ngang khối bao một khóm chín / cạnh luống. Phần thấy rõ (2–98 % đỉnh) ≈ 0,8 khối bao → 4 khóm 0,56 (khóm cách nhau 0,48
   * cạnh, lá chạm nhau, mép ngoài ≈ 0,5 cạnh tính từ tâm = trong luống); 1 khóm ≤ 1 (không tràn ô bên).
   */
  width: number;
  /** cỡ đang lớn so với chín */
  young: number;
}

const m = (count: 1 | 2 | 4, width: number, young = 0.6): ModelLook => ({ count, width, young });

/** Cây có model (mã `zones/vuon.ts`) — đủ 8 loại. Không có file → hình code. */
export const MODEL_LOOKS: Readonly<Record<string, ModelLook>> = {
  cai: m(4, 0.56),
  'cu-cai': m(4, 0.56),
  lua: m(4, 0.56),
  cuc: m(4, 0.56),
  ngo: m(2, 0.62),
  tra: m(2, 0.62),
  bi: m(1, 0.95),
  dua: m(1, 0.95),
};

/** Một khóm model đã nạp: lưới instance (1 / vật liệu) + cỡ gốc (m, model chuẩn hoá đáy y = 0). */
export interface CropModel {
  meshes: THREE.InstancedMesh[];
  /** bề ngang lớn nhất (x / z) và chiều cao của model gốc */
  width: number;
  height: number;
}

/** Hệ số co một khóm model trên luống cạnh [size] ở giai đoạn [stage] ('lon' | 'chin'). */
export function modelScale(look: ModelLook, model: { width: number }, size: number, stage: 'lon' | 'chin'): number {
  return ((look.width * size) / Math.max(1e-4, model.width)) * (stage === 'lon' ? look.young : 1);
}

/**
 * Nạp model các cây trong [crops] (thiếu file → bỏ qua), mỗi loại một `InstancedMesh` sức chứa [capacity], thêm vào [scene].
 * Model hướng nào cũng được (khóm xoay theo luống).
 */
export async function loadCropModels(scene: THREE.Scene, crops: readonly string[], capacity: number): Promise<Map<string, CropModel>> {
  const out = new Map<string, CropModel>();
  await Promise.all(
    crops.map(async (id) => {
      const url = staticModelUrl(`cay-${id}`);
      if (!url || !MODEL_LOOKS[id]) return;
      const root = await loadStaticModel(url);
      root.updateMatrixWorld(true);
      const size = new THREE.Box3().setFromObject(root).getSize(new THREE.Vector3());
      const meshes: THREE.InstancedMesh[] = [];
      root.traverse((o) => {
        if (!(o instanceof THREE.Mesh)) return;
        const geo = (o.geometry as THREE.BufferGeometry).clone().applyMatrix4(o.matrixWorld);
        const im = new THREE.InstancedMesh(geo, o.material, Math.max(1, capacity));
        im.count = 0;
        im.visible = false;
        im.frustumCulled = false; // khóm rải khắp vườn — khối bao instance tính một lần sẽ sai
        im.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
        im.name = `cay-${id}`;
        scene.add(im);
        meshes.push(im);
      });
      if (meshes.length) out.set(id, { meshes, width: Math.max(size.x, size.z), height: size.y });
    }),
  );
  return out;
}

/** Ghi danh sách ma trận [list] vào lưới instance của [model] (dư sức chứa → cắt). */
export function writeModelInstances(model: CropModel, list: readonly THREE.Matrix4[]): void {
  for (const im of model.meshes) {
    const n = Math.min(list.length, im.instanceMatrix.count);
    for (let i = 0; i < n; i++) im.setMatrixAt(i, list[i]);
    im.count = n;
    im.visible = n > 0;
    im.instanceMatrix.needsUpdate = true;
  }
}
