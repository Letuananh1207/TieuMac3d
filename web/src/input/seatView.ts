/**
 * Góc toàn cảnh khi ngồi (R-DIEU-7, V-181 — thiết kế 2026-11-21.40 `design/concept/goc-ngoi/toan-canh.png`): camera lùi xa,
 * chếch 3/4 phía trước bên phải nhân vật, nhìn xuống chỗ ngồi; bàn chơi: sau lưng chếch phải, ngắm tâm bàn. Kéo màn xoay
 * quanh điểm ngắm có giới hạn, thả tay đứng yên. Thuần (chỉ toán vector) — `ngoiMat.ts` đặt camera theo kết quả.
 */
import * as THREE from 'three';
import type { SeatViewSpec } from '../scene/spec';

const DEG = Math.PI / 180;
/** Kéo 1 px xoay bấy nhiêu radian (cùng nhịp OrbitCamera). */
const PX_YAW = 0.006;
const PX_PITCH = 0.004;

/** Xoay thêm do kéo màn (radian) — giữ nguyên khi thả tay (không tự về). */
export class SeatOrbit {
  yaw = 0;
  pitch = 0;

  constructor(private readonly s: SeatViewSpec) {}

  reset(): void {
    this.yaw = 0;
    this.pitch = 0;
  }

  /** Kéo dx, dy px — kéo sang phải: camera xoay sang phải quanh chỗ ngồi; kéo xuống: nhìn xuống dốc hơn. Giữ trong giới hạn. */
  drag(dx: number, dy: number, basePitchDeg: number): void {
    const lim = this.s.yawLimit * DEG;
    this.yaw = Math.min(lim, Math.max(-lim, this.yaw - dx * PX_YAW));
    const abs = Math.min(this.s.pitchMax * DEG, Math.max(this.s.pitchMin * DEG, basePitchDeg * DEG + this.pitch + dy * PX_PITCH));
    this.pitch = abs - basePitchDeg * DEG;
  }
}

/**
 * Camera nhìn theo hướng `lookYaw` (0 = +z), cúi `pitch` (radian, dương = nhìn xuống), cách `target` một khoảng `dist`:
 * ghi vị trí camera vào `out`.
 */
export function orbitPoint(target: THREE.Vector3, lookYaw: number, pitch: number, dist: number, out: THREE.Vector3): THREE.Vector3 {
  const c = Math.cos(pitch);
  return out.set(target.x - Math.sin(lookYaw) * c * dist, target.y + Math.sin(pitch) * dist, target.z - Math.cos(lookYaw) * c * dist);
}

/**
 * Ngồi thường: nhân vật ở `at`, mặt hướng `facing` (0 = +z). Camera đứng phía trước lệch sang **bên phải** nhân vật `side` độ
 * (bên phải của người nhìn +z là −x), nhìn ngược về điểm ngắm cao `lookY`.
 */
export function seatAim(s: SeatViewSpec, at: THREE.Vector3, facing: number, orbit: SeatOrbit, pos: THREE.Vector3, target: THREE.Vector3): void {
  target.set(at.x, at.y + s.lookY, at.z);
  const place = facing - s.side * DEG; // hướng từ nhân vật ra chỗ đặt camera
  orbitPoint(target, place + Math.PI + orbit.yaw, s.pitch * DEG + orbit.pitch, s.dist, pos);
}

/** Bàn chơi: ghế nhìn theo `rotY` vào `center`; camera sau lưng người ngồi lệch phải `game.side` độ, ngắm tâm bàn. */
export function gameAim(s: SeatViewSpec, center: THREE.Vector3, rotY: number, pos: THREE.Vector3, target: THREE.Vector3): void {
  target.copy(center);
  orbitPoint(target, rotY + s.game.side * DEG, s.game.pitch * DEG, s.game.dist, pos); // hướng nhìn xoay trái → camera lệch sang phải người ngồi
}
