/**
 * Khung hình camera thường (V-334): góc nhìn theo tỉ lệ màn (R-DIEU-11) và góc nâng trong nhà (R-HUD-2). Thuần — test được.
 */

const DEG = Math.PI / 180;

/**
 * Góc nhìn dọc (độ) cho màn tỉ lệ `aspect` (rộng / cao): bề ngang thấy ít nhất `minHFov` độ — màn hẹp (dọc) nới góc dọc, không quá
 * `maxFov`; màn ngang / vuông giữ `fov` của cảnh. `minHFov` ≤ 0 = tắt (như cũ).
 */
export function screenFov(fov: number, aspect: number, minHFov: number, maxFov: number): number {
  if (!(minHFov > 0) || !(aspect > 0)) return fov;
  const h = 2 * Math.atan(Math.tan((fov * DEG) / 2) * aspect);
  if (h >= minHFov * DEG) return fov;
  const v = (2 * Math.atan(Math.tan((minHFov * DEG) / 2) / aspect)) / DEG;
  return Math.min(Math.max(fov, maxFov), Math.max(fov, v));
}

/** Sàn trong nhà (toạ độ cảnh) — trùng hình `RoomBounds` của `orbitCamera.ts`. */
export interface FloorRect {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
}

/**
 * Trong nhà (R-HUD-2, V-334): camera ở hướng `yaw` (0 = +z) cách điểm (fx, fz) `dist` m, nhìn xuống `pitch` rad. Phía sau không đủ
 * chỗ (bề ngang `dist·cos` vượt mép sàn, chừa `margin`) → nâng góc tới khi vừa lọt — giữ khoảng cách, không kéo sát.
 */
export function roomPitch(r: FloorRect, fx: number, fz: number, yaw: number, dist: number, pitch: number, margin: number): number {
  const dx = Math.sin(yaw);
  const dz = Math.cos(yaw);
  let room = Infinity;
  if (dx > 1e-9) room = Math.min(room, (r.maxX - fx) / dx);
  else if (dx < -1e-9) room = Math.min(room, (r.minX - fx) / dx);
  if (dz > 1e-9) room = Math.min(room, (r.maxZ - fz) / dz);
  else if (dz < -1e-9) room = Math.min(room, (r.minZ - fz) / dz);
  room = Math.max(0, room - margin);
  if (dist * Math.cos(pitch) <= room) return pitch;
  return Math.acos(Math.min(1, room / dist));
}
