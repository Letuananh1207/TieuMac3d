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
  /** V-334 "nâng trước, kéo gần sau": góc nhìn xuống tối đa (độ) thử nâng ở nguyên khoảng cách trước khi kéo gần; 0 / thiếu = như cũ */
  raise?: number;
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
  if (o.raise && o.raise > 0) return raiseFirst(o, o.raise, head, yaw, pitch, dist, sight);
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

/** bước thử nâng góc (V-334) — 12 nấc từ góc đang có tới `raise` */
const RAISE_STEPS = 12;

/**
 * Nâng trước, kéo gần sau (R-DIEU-4, V-334): giữ `dist`, nâng góc dần tới `raise` độ — nấc đầu tiên thấy đầu nhân vật thì dừng; nâng hết
 * vẫn chắn → ở góc `raise`, kéo gần như cũ (dừng trước vật chắn cách `margin`, gần nhất `minDist`).
 */
function raiseFirst(o: OcclusionSettings, raise: number, head: THREE.Vector3, yaw: number, pitch: number, dist: number, sight: SeatSight): { dist: number; pitch: number } {
  const top = Math.max(pitch, (raise * Math.PI) / 180);
  for (let i = 0; i <= RAISE_STEPS; i++) {
    const p = pitch + ((top - pitch) * i) / RAISE_STEPS;
    const h = dist * Math.cos(p);
    const t = sight(head.x, head.y, head.z, head.x + Math.sin(yaw) * h, head.y + dist * Math.sin(p), head.z + Math.cos(yaw) * h);
    if (t >= 1) return { dist, pitch: p };
  }
  return seatFit({ dist, pitchMax: raise }, head, yaw + Math.PI, top, sight, FIT_OUT, { margin: o.margin, min: Math.min(o.minDist, dist) });
}

/** số điểm dò mặt đất dọc tia nhìn (V-334) */
const GROUND_STEPS = 16;

/**
 * Thêm địa hình vào hàm dò tầm nhìn (V-334): đồi / dốc nằm giữa đầu nhân vật và camera cũng là vật đặc (R-DIEU-4) — camera xa hơn
 * (7,5 m) dễ lọt sau sườn đồi. `groundAt` = độ cao đất thế giới, `footY` = chân nhân vật (y trong tia tính từ chân). Thuần.
 */
export function withGround(sight: SightLine, groundAt: (x: number, z: number) => number, footY: number): SightLine {
  return (x0, y0, z0, x1, y1, z1) => {
    const t0 = sight(x0, y0, z0, x1, y1, z1);
    for (let i = 1; i <= GROUND_STEPS; i++) {
      const t = i / GROUND_STEPS;
      if (t >= t0) break;
      const g = groundAt(x0 + (x1 - x0) * t, z0 + (z1 - z0) * t);
      if (Number.isFinite(g) && y0 + (y1 - y0) * t < g - footY) return Math.max(1e-3, t - 1 / GROUND_STEPS);
    }
    return t0;
  };
}
