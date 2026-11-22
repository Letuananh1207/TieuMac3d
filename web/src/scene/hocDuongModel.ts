/**
 * Học Đường / Tổ Sư Đường (V-255 — nhà Học Đường cũ trên đài) bằng model AI (V-206 B2 → V-232: Tripo `design/models/<model>.glb`, `/tai-nguyen`): model thay hình ngoài của khối
 * tạm — mái + mặt trước khối (`HOC_DUONG_OUTER`) ẩn, model co đều cho bề ngang khớp nền nhà (rộng `w` + 2), đáy ở mặt đất.
 * Va chạm, nền, bậc, nội thất, hoành phi khối vẫn của code. Đứng trong lớp (`inside`) → model ẩn, thấy nội thất khối (thay cho
 * mái mờ R-HUD-2). Thiếu file / nạp lỗi → khối tạm như cũ.
 */
import * as THREE from 'three';
import { addSign, type Style } from './kien_truc/chi_tiet';
import { HOC_DUONG_OUTER } from './kien_truc/hoc_duong';
import type { Room } from './rooms';
import type { BuildingSpec } from './spec';
import { loadStaticModel, staticModelUrl } from './staticModel';

/** Bề ngang model (m) theo bề ngang nhà: nền đá rộng hơn thân 1 m mỗi bên (`dien.ts` `hallBody`). */
export const modelWidth = (b: Pick<BuildingSpec, 'w'>): number => b.w + 2;

/** Lọc bất đẳng hướng texture model (mái ngói / cột nhìn xiên — V-242); three tự kẹp theo GPU. */
const MODEL_ANISOTROPY = 8;

/**
 * Hoành phi trên model (chữ của code, tiếng Việt R-HUD-4): tâm ở `y` × cao model, mặt sau biển ở `z` × sâu model tính từ tâm.
 * Đè kín biển bát giác gốc của model (đo trên `giang-duong.glb` Tripo V-242: tâm 0,446 × cao, rộng ±0,08 × ngang, mặt trước
 * 0,336 × sâu) — sát ngay trước mặt biển gốc, to hơn một chút để không lộ viền biển gốc (L-33). Model khác thì đo lại.
 */
export const MODEL_SIGN = { y: 0.449, z: 0.342, scale: 1.2 };

/**
 * Gắn model cho Học Đường `b` (nhóm nhà `house` đã dựng — `addWalkIn`). Trả về lời hứa xong (true = đã thay bằng model).
 * `room.update` được bọc để ẩn model khi người chơi ở trong; nhà kín (Tổ Sư Đường ở trấn — V-257) không có `room`: model luôn hiện.
 */
export async function addHocDuongModel(scene: THREE.Scene, b: BuildingSpec, style: Style, house: THREE.Object3D, room: Room | undefined, y0: number): Promise<boolean> {
  const url = b.model ? staticModelUrl(b.model) : null;
  if (!url) return false;
  let model: THREE.Group;
  try {
    model = await loadStaticModel(url, MODEL_ANISOTROPY);
  } catch (e) {
    console.warn(`hoc-duong: nạp model "${b.model}" lỗi — dùng khối tạm`, e);
    return false;
  }
  const size = new THREE.Box3().setFromObject(model).getSize(new THREE.Vector3());
  model.scale.setScalar(size.x > 0 ? modelWidth(b) / size.x : 1);
  model.position.set(b.x, y0, b.z);
  model.rotation.y = ((b.rotY ?? 0) * Math.PI) / 180;
  // hoành phi tên nhà (khối có biển riêng trong nhóm ngoài — ẩn cùng khối)
  const k = model.scale.x;
  const sign = new THREE.Group();
  addSign(sign, b.title, size.y * k * MODEL_SIGN.y, size.z * k * MODEL_SIGN.z, MODEL_SIGN.scale, style);
  model.add(sign);
  sign.scale.setScalar(1 / k);
  scene.add(model);
  const outer = house.getObjectByName(HOC_DUONG_OUTER);
  if (outer) outer.visible = false;
  if (!room) return true;
  const update = room.update.bind(room);
  room.update = (dt, inside, y, eye) => {
    update(dt, inside, y, eye);
    model.visible = !inside;
  };
  return true;
}
