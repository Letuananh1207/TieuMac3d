/**
 * Góc toàn cảnh khi ngồi (R-DIEU-7, V-181 — thiết kế 2026-11-21.40 `design/concept/goc-ngoi/toan-canh.png`; V-192): camera lùi
 * xa sau lưng, cao, nhìn cùng hướng nhân vật; sau lưng có tường → kéo gần + nâng cao; bàn chơi: sau lưng chếch phải, ngắm tâm bàn. Kéo màn xoay
 * quanh điểm ngắm có giới hạn, thả tay đứng yên. Thuần (chỉ toán vector) — `ngoiMat.ts` đặt camera theo kết quả.
 */
import * as THREE from 'three';

/** Góc ngồi — trùng hình `SeatViewSpec` của đặc tả cảnh (spec.ts; `input/` không import `scene/` — E-LOP). */
export interface SeatViewSpec {
  dist: number;
  side: number;
  pitch: number;
  lookY: number;
  game: { dist: number; side: number; pitch: number };
  yawLimit: number;
  pitchMin: number;
  pitchMax: number;
}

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

/** Hàm dò vật chắn (`Colliders.sightBlock`; y tính từ chỗ nhân vật): phần (0…1) của đoạn (x0,y0,z0) → (x1,y1,z1) còn thoáng trước khi gặp tường / nhà / mái; 1 = thoáng hết. */
export type SeatSight = (x0: number, y0: number, z0: number, x1: number, y1: number, z1: number) => number;

/** Tránh tường khi ngồi: camera dừng trước vật chắn chừng này (m), gần nhất bấy nhiêu m tính từ điểm ngắm. */
const WALL_MARGIN = 0.35;
const MIN_DIST = 1.6;

/**
 * Khoảng cách + góc nhìn xuống khi ngồi sau lưng (R-DIEU-7, V-192): đoạn từ điểm ngắm tới camera bị tường / mái chắn (`sight`)
 * → kéo camera lại gần (dừng trước vật chắn) và nâng cao dần (gần nhất → `pitchMax`) — không lệch sang bên. Thử lại vài lần vì nâng
 * cao đổi tia dò. Thuần — test được bằng hàm dò giả.
 */
export function seatFit(
  s: Pick<SeatViewSpec, 'dist' | 'pitchMax'>,
  target: THREE.Vector3,
  lookYaw: number,
  pitch: number,
  sight: SeatSight | undefined,
  out: THREE.Vector3,
  gap: { margin: number; min: number } = { margin: WALL_MARGIN, min: MIN_DIST },
): { dist: number; pitch: number } {
  const { margin, min } = gap; // camera thường (R-DIEU-4, V-203) dùng lề / gần nhất riêng
  let dist = s.dist;
  let p = pitch;
  orbitPoint(target, lookYaw, p, dist, out);
  if (!sight) return { dist, pitch: p };
  const top = Math.max(pitch, s.pitchMax * DEG);
  for (let i = 0; i < 4; i++) {
    const t = sight(target.x, target.y, target.z, out.x, out.y, out.z);
    if (t >= 1) break;
    dist = Math.max(min, Math.min(dist, t * dist - margin));
    const near = s.dist > min ? (s.dist - dist) / (s.dist - min) : 1; // 0 = không chắn · 1 = sát nhất
    p = pitch + (top - pitch) * Math.min(1, near);
    orbitPoint(target, lookYaw, p, dist, out);
    if (dist <= min) break;
  }
  return { dist, pitch: p };
}

/**
 * Ngồi thường (R-DIEU-7, V-192 — người dùng 2026-11-22: "hướng camera cùng chiều mắt nhân vật"): nhân vật ở `at`, mặt hướng
 * `facing` (0 = +z). Camera sau lưng (lệch `side` độ khỏi thẳng sau lưng, dương = sang phải người ngồi), cao, lùi `dist` m, nhìn
 * **cùng hướng nhân vật** xuống điểm ngắm cao `lookY` — thấy trọn người ngồi + cảnh trước mặt. Kéo màn xoay thêm `orbit`. Sau lưng
 * bị tường / mái chắn → `seatFit` kéo gần + nâng cao. Trả về khoảng cách + góc thật đã dùng.
 */
export function seatAim(
  s: SeatViewSpec,
  at: THREE.Vector3,
  facing: number,
  orbit: SeatOrbit,
  pos: THREE.Vector3,
  target: THREE.Vector3,
  sight?: SeatSight,
): { dist: number; pitch: number } {
  target.set(at.x, at.y + s.lookY, at.z);
  // hàm dò tính y từ chỗ nhân vật (như OrbitCamera) — đổi y thế giới sang y tương đối
  const rel: SeatSight | undefined = sight && ((x0, y0, z0, x1, y1, z1) => sight(x0, y0 - at.y, z0, x1, y1 - at.y, z1));
  return seatFit(s, target, seatYaw(s, facing, orbit), s.pitch * DEG + orbit.pitch, rel, pos);
}

/** Hướng nhìn của camera khi ngồi thường (rad, 0 = +z): hướng mặt − `side` + xoay kéo màn — `side` 0 = cùng hướng nhân vật. */
export function seatYaw(s: SeatViewSpec, facing: number, orbit: SeatOrbit): number {
  return facing - s.side * DEG + orbit.yaw;
}

/** Bàn chơi: ghế nhìn theo `rotY` vào `center`; camera sau lưng người ngồi lệch phải `game.side` độ, ngắm tâm bàn. */
export function gameAim(s: SeatViewSpec, center: THREE.Vector3, rotY: number, pos: THREE.Vector3, target: THREE.Vector3): void {
  target.copy(center);
  orbitPoint(target, rotY + s.game.side * DEG, s.game.pitch * DEG, s.game.dist, pos); // hướng nhìn xoay trái → camera lệch sang phải người ngồi
}
