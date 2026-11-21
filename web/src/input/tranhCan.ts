/**
 * Camera thường tránh vật đặc (R-DIEU-4, V-203): tường / nhà / mái / đá / cổng chắn giữa đầu nhân vật và camera → kéo gần + nâng
 * cao, dùng chung `seatFit` của camera ngồi (V-192). Thuần — `OrbitCamera.update` làm mượt (vào nhanh, ra chậm).
 */
import * as THREE from 'three';
import { seatFit, type SeatSight } from './seatView';

/** Thông số tránh vật cản — trùng hình `SceneSpec['camera']['occlusion']` (`OcclusionSettings`, spec.ts; `input/` không import `scene/`). */
export interface OcclusionSettings {
  margin: number;
  minDist: number;
  liftPitch: number;
  inRate: number;
  outRate: number;
  fadeOpacity: number;
  fadeRate: number;
  fadePad: number;
}

/** Dò tầm nhìn: phần t ∈ (0, 1] của đoạn đầu → camera bị che đầu tiên (1 = thoáng) — như `SeatSight` / `SightBlock`. */
export type SightLine = SeatSight;

/** Như mặc định đặc tả cảnh `camera.occlusion` (spec.ts) — dùng khi nơi gọi không truyền (test, Canvas 3D cũ). */
export const DEFAULT_OCCLUSION: OcclusionSettings = { margin: 0.4, minDist: 1.2, liftPitch: 50, inRate: 30, outRate: 2.5, fadeOpacity: 0.3, fadeRate: 8, fadePad: 0.3 };

/**
 * Khoảng cách + góc ngẩng muốn có khi tránh vật đặc (R-DIEU-4, V-203): dò đoạn đầu nhân vật → camera (`sight`), chắn thì kéo
 * gần (dừng cách vật `margin`, gần nhất `minDist`) và nâng dần tới `liftPitch` — dùng chung `seatFit` của camera ngồi (V-192).
 * `head` = (x, độ cao đầu tính từ chân, z). Thuần — test bằng hàm dò giả.
 */
export function occlusionFit(
  o: OcclusionSettings,
  head: THREE.Vector3,
  yaw: number,
  pitch: number,
  dist: number,
  sight: SeatSight,
): { dist: number; pitch: number } {
  // seatFit nhìn theo `lookYaw` (camera ở phía ngược) — camera orbit ở hướng `yaw` tính từ nhân vật → lookYaw = yaw + π
  return seatFit({ dist, pitchMax: o.liftPitch }, head, yaw + Math.PI, pitch, sight, FIT_OUT, { margin: o.margin, min: Math.min(o.minDist, dist) });
}

/** góc ngẩng khi camera ở `shown` (đang trượt) giữa `dist` (thoáng) và `minDist` (sát nhất): nâng theo tỉ lệ như `seatFit` */
export function liftedPitch(o: OcclusionSettings, pitch: number, dist: number, shown: number): number {
  const top = Math.max(pitch, (o.liftPitch * Math.PI) / 180);
  const near = dist > o.minDist ? Math.min(1, Math.max(0, (dist - shown) / (dist - o.minDist))) : 0;
  return pitch + (top - pitch) * near;
}

const FIT_OUT = new THREE.Vector3();
