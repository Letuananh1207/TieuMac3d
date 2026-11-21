/**
 * Khung bao quát (V-182): camera cố định theo khu khi Trang trí (R-NHA-6) / Kho nông trại (R-NONG-12) — nhìn trọn vùng
 * (sân nhà, khu chăn nuôi + ao), không phụ thuộc chỗ nhân vật đứng. Thuần (không three, không DOM) — `orbitCamera.ts`
 * dùng, `baoQuat.ts` dựng từ đặc tả cảnh, test riêng.
 */
import { fitDistance } from './khungPhong';

/** Một khung bao quát đã giải (toạ độ cảnh, góc radian). */
export interface OverviewView {
  /** tâm hộp bao vùng (x, z) */
  center: readonly [number, number];
  /** nửa cạnh hộp (m) */
  half: readonly [number, number];
  /** cao vật trong vùng (m) — đỉnh hộp cũng phải lọt khung */
  height: number;
  /** hướng camera (rad, cùng quy ước `OrbitCamera.yaw`: camera ở tâm + (sin, cos)·ngang) */
  yaw: number;
  /** góc chúc (rad) */
  pitch: number;
  /** người chơi xoay được quanh `yaw` tối đa (rad) */
  yawLimit: number;
  pitchMin: number;
  pitchMax: number;
  /** zoom: hệ số nhân khoảng cách vừa khung (gần nhất / xa nhất) */
  zoomIn: number;
  zoomOut: number;
  /** khoảng cách xa nhất (m) — màn quá hẹp thì thôi lọt trọn, không lùi vào sương */
  maxDist: number;
}

/** Tư thế camera: điểm ngắm (y tính từ mặt đất tâm vùng) + khoảng cách. */
export interface OverviewPose {
  x: number;
  y: number;
  z: number;
  dist: number;
}

/** Tám góc hộp (đáy y 0, đỉnh y `height`). */
export function overviewPoints(v: OverviewView): [number, number, number][] {
  const [cx, cz] = v.center;
  const [hx, hz] = v.half;
  const pts: [number, number, number][] = [];
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) for (const y of [0, v.height]) pts.push([cx + sx * hx, y, cz + sz * hz]);
  return pts;
}

/**
 * Camera bao quát: ngắm tâm hộp, lùi vừa lọt cả hộp theo màn (`aspect` = rộng / cao, `fov` dọc độ), nhân `zoom`
 * (kẹp `zoomIn … zoomOut`), không quá `maxDist`. `yaw` / `pitch` = góc người chơi đang chỉnh (kẹp quanh khung).
 */
export function overviewPose(v: OverviewView, fov: number, aspect: number, yaw: number, pitch: number, zoom: number): OverviewPose {
  const lookY = v.height / 2;
  const target: [number, number, number] = [v.center[0], lookY, v.center[1]];
  const fit = fitDistance(fov, aspect, yaw, pitch, target, overviewPoints(v));
  const z = Math.min(v.zoomOut, Math.max(v.zoomIn, zoom));
  return { x: target[0], y: lookY, z: target[2], dist: Math.min(v.maxDist, Math.max(fit.w, fit.h) * z) };
}

/** Kẹp góc người chơi chỉnh vào khung: yaw trong `yaw ± yawLimit`, pitch trong `pitchMin … pitchMax`. */
export function clampOverview(v: OverviewView, yaw: number, pitch: number): { yaw: number; pitch: number } {
  const off = Math.atan2(Math.sin(yaw - v.yaw), Math.cos(yaw - v.yaw));
  return {
    yaw: v.yaw + Math.min(v.yawLimit, Math.max(-v.yawLimit, off)),
    pitch: Math.min(v.pitchMax, Math.max(v.pitchMin, pitch)),
  };
}

/** Hộp bao (min / max x, z) của các hình chữ nhật / điểm → tâm + nửa cạnh. Rỗng → null. */
export function boxOf(rects: readonly { x0: number; x1: number; z0: number; z1: number }[]): { center: [number, number]; half: [number, number] } | null {
  if (rects.length === 0) return null;
  let [x0, x1, z0, z1] = [Infinity, -Infinity, Infinity, -Infinity];
  for (const r of rects) {
    x0 = Math.min(x0, r.x0);
    x1 = Math.max(x1, r.x1);
    z0 = Math.min(z0, r.z0);
    z1 = Math.max(z1, r.z1);
  }
  return { center: [(x0 + x1) / 2, (z0 + z1) / 2], half: [Math.max(0.5, (x1 - x0) / 2), Math.max(0.5, (z1 - z0) / 2)] };
}

/** Hướng camera "từ chỗ xuất hiện nhìn vào" tâm vùng (rad), làm tròn về bội `snapDeg` độ (0 = không làm tròn). */
export function yawFrom(center: readonly [number, number], spawn: readonly [number, number], snapDeg: number): number {
  const dx = spawn[0] - center[0];
  const dz = spawn[1] - center[1];
  if (Math.hypot(dx, dz) < 1e-6) return 0;
  const a = Math.atan2(dx, dz);
  if (snapDeg <= 0) return a;
  const s = (snapDeg * Math.PI) / 180;
  return Math.atan2(Math.sin(Math.round(a / s) * s), Math.cos(Math.round(a / s) * s));
}

/** Trạng thái camera bao quát đang mở: khung + góc / zoom người chơi chỉnh (trong giới hạn). */
export class OverviewRig {
  yaw: number;
  pitch: number;
  zoom = 1;

  constructor(readonly view: OverviewView) {
    this.yaw = view.yaw;
    this.pitch = view.pitch;
  }

  /** Kéo ngón tay dx, dy pixel (cùng độ nhạy camera thường). */
  rotate(dx: number, dy: number): void {
    const c = clampOverview(this.view, this.yaw - dx * 0.006, this.pitch + dy * 0.004);
    this.yaw = c.yaw;
    this.pitch = c.pitch;
  }

  /** Nhân khoảng cách (chụm 2 ngón / lăn chuột), kẹp `zoomIn … zoomOut`. */
  zoomBy(k: number): void {
    if (Number.isFinite(k) && k > 0) this.zoom = Math.min(this.view.zoomOut, Math.max(this.view.zoomIn, this.zoom * k));
  }

  pose(fov: number, aspect: number): OverviewPose {
    return overviewPose(this.view, fov, aspect, this.yaw, this.pitch, this.zoom);
  }
}
