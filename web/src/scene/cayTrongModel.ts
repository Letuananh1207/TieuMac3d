/**
 * Cây trồng model Tripo (V-20261122-209 — R-VUON-4): `design/models/cay-<mã>.glb` (cây + gốc đất, ~3 000 tam giác, texture 512,
 * không-sáng — nạp như gà `gaModel.ts`). Giai đoạn **đang lớn** và **chín** dùng model (đang lớn = cùng model thu nhỏ); vừa gieo /
 * mầm vẫn dựng bằng code (`cayTrongHinh.ts`). Mỗi loại cây một `InstancedMesh` (một draw call cho mọi khóm cùng loại, không theo
 * số cây). Loại chưa có file → giữ hình code. Phần thuần (bảng cỡ, ma trận khóm) không cần WebGL — test được.
 */
import * as THREE from 'three';
import { loadStaticModel, staticModelUrl } from './staticModel';

/** Chiều cao nhân vật chibi trong game (m) và chiều cao một đứa trẻ ngoài đời mà nó đại diện — hệ số game / ngoài đời ≈ 1,75. */
export const CHIBI_HEIGHT = 2.1;
export const CHILD_HEIGHT = 1.2;
export const REAL_TO_GAME = CHIBI_HEIGHT / CHILD_HEIGHT;

/** Cạnh luống chuẩn mà chiều cao trong bảng ứng với (m) — luống nhỏ hơn (bảng mẫu Canvas 3D) co theo tỉ lệ. */
export const REF_SIZE = 1.6;

/** Một loại cây model: số khóm / luống + chiều cao thật lúc chín + cỡ lúc đang lớn (× cỡ chín). */
export interface ModelLook {
  count: 1 | 2 | 4;
  /** chiều cao cây chín ngoài đời (m, tính cả lá / bông / quả) — đặt cỡ theo nó × `REAL_TO_GAME` so với nhân vật */
  real: number;
  /** trần chiều cao trong game (m) — cây quá cao (ngô) không áp đảo luống / nhân vật; thiếu = không kẹp */
  maxH?: number;
  /** cỡ đang lớn so với chín */
  young: number;
}

const m = (count: 1 | 2 | 4, real: number, maxH?: number, young = 0.6): ModelLook => ({ count, real, maxH, young });

/**
 * Bề ngang tối đa một khóm chín / cạnh luống theo số khóm (không tràn ô). Phần thấy rõ (2–98 % đỉnh) ≈ 0,8 khối bao → 4 khóm 0,56
 * (khóm cách nhau 0,48 cạnh, lá chạm nhau, mép ngoài ≈ 0,5 cạnh tính từ tâm = trong luống); 2 khóm 0,62; 1 khóm ≤ 0,95 (không
 * tràn ô bên).
 */
export const MAX_WIDTH: Readonly<Record<1 | 2 | 4, number>> = { 1: 0.95, 2: 0.62, 4: 0.56 };

/**
 * Cây có model (mã `zones/vuon.ts`) — đủ 8 loại. Không có file → hình code. Chiều cao thật lúc chín (V-20261122-226):
 * lúa nước ~0,9 m (giống lúa thấp thân) · chè (bụi trà trồng tỉa) ~0,9 m · ngô ~1,8 m (kẹp 2,2 m game) · cúc ~0,5 m ·
 * cải ngọt ~0,4 m (lá) · củ cải ~0,4 m (lá) · bí ngô và dưa hấu: cả dây + quả (quả ∅ / dài ~0,35 m) cao ~0,55 m.
 * Cải / củ cải giữ gần mức người dùng đã chấp nhận ở V-220 (cải ≈ 0,7 m game).
 */
/** Mỗi luống chỉ một cây (V-356, người dùng 2026-12-06 — trước cải / củ cải / cúc 4 khóm). */
export const MODEL_LOOKS: Readonly<Record<string, ModelLook>> = {
  cai: m(1, 0.4),
  'cu-cai': m(1, 0.4),
  lua: m(1, 0.9),
  cuc: m(1, 0.5),
  ngo: m(1, 1.8, 2.2),
  tra: m(1, 0.9),
  bi: m(1, 0.55),
  dua: m(1, 0.55),
};

/** Chiều cao cây chín trong game (m) trên luống cạnh [REF_SIZE]. */
export function gameHeight(look: ModelLook): number {
  return Math.min(look.real * REAL_TO_GAME, look.maxH ?? Infinity);
}

/** Một khóm model đã nạp: lưới instance (1 / vật liệu) + cỡ gốc (m, model chuẩn hoá đáy y = 0). */
export interface CropModel {
  meshes: THREE.InstancedMesh[];
  /** bề ngang lớn nhất (x / z) và chiều cao của model gốc */
  width: number;
  height: number;
}

/**
 * Hệ số co một khóm model trên luống cạnh [size] ở giai đoạn [stage] ('lon' | 'chin'): theo **chiều cao thật** ([gameHeight]) rồi
 * kẹp bề ngang không tràn luống ([MAX_WIDTH] theo số khóm).
 */
export function modelScale(look: ModelLook, model: { width: number; height: number }, size: number, stage: 'lon' | 'chin'): number {
  const byHeight = (gameHeight(look) * (size / REF_SIZE)) / Math.max(1e-4, model.height);
  const byWidth = (MAX_WIDTH[look.count] * size) / Math.max(1e-4, model.width);
  return Math.min(byHeight, byWidth) * (stage === 'lon' ? look.young : 1);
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
