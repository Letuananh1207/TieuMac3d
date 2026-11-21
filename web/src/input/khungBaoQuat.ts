/**
 * Khung bao quát (V-182, V-191): camera cố định theo khu khi Trang trí (R-NHA-6) / Kho nông trại (R-NONG-12) — nhìn trọn vùng
 * (vùng đặt trang trí trong tường, khu chăn nuôi + ao) **trong dải màn còn trống** (trừ dải kho đáy + gợi ý trên), không phụ thuộc
 * chỗ nhân vật đứng. Thuần (không three, không DOM) — `orbitCamera.ts` dùng, `baoQuat.ts` dựng từ đặc tả cảnh, test riêng.
 */

/** Một khung bao quát đã giải (toạ độ cảnh, góc radian). */
export interface OverviewView {
  /** tâm hộp bao vùng (x, z) */
  center: readonly [number, number];
  /** nửa cạnh hộp (m) */
  half: readonly [number, number];
  /** đa giác vùng (x, z) — có thì khung bám đúng đa giác (góc vát không tính), không thì 4 góc hộp */
  outline?: readonly (readonly [number, number])[];
  /** cao vật trong vùng (m) — đỉnh vật cũng phải lọt khung */
  height: number;
  /** hướng camera (rad, cùng quy ước `OrbitCamera.yaw`: camera ở tâm + (sin, cos)·ngang) */
  yaw: number;
  /** góc chúc (rad) */
  pitch: number;
  /** người chơi xoay được quanh `yaw` tối đa (rad) */
  yawLimit: number;
  pitchMin: number;
  pitchMax: number;
  /** zoom: hệ số nhân khoảng cách vừa khung (gần nhất / xa nhất — xa nhất ít ra đủ lọt trọn vùng) */
  zoomIn: number;
  zoomOut: number;
  /** khoảng cách xa nhất (m) — màn quá hẹp thì thôi lọt trọn, không lùi vào sương */
  maxDist: number;
  /** phần dải màn trống vùng được chiếm (0–1) */
  margin: number;
  /** màn hẹp: lùi tối đa bấy nhiêu lần mức vừa bề sâu (bề ngang lọt không hết thì zoom ra mới thấy trọn) */
  wideSlack: number;
}

/** Phần màn bị che (0–1 chiều cao màn): `top` = gợi ý / chip trên, `bottom` = dải kho đáy. */
export interface ScreenBand {
  top: number;
  bottom: number;
}

export const NO_COVER: ScreenBand = { top: 0, bottom: 0 };

/** Tư thế camera: điểm ngắm (y tính từ mặt đất tâm vùng) + khoảng cách. */
export interface OverviewPose {
  x: number;
  y: number;
  z: number;
  dist: number;
  /** khoảng cách vừa lọt trọn vùng (cả bề ngang) — zoom ra tới đây */
  full: number;
  /** khoảng cách mặc định (zoom 1) */
  base: number;
}

type V3 = readonly [number, number, number];

/** Điểm cần lọt khung: đa giác vùng (hoặc 4 góc hộp) ở mặt đất + ở cao `height`. */
export function overviewPoints(v: OverviewView): [number, number, number][] {
  const [cx, cz] = v.center;
  const [hx, hz] = v.half;
  const ring: (readonly [number, number])[] = v.outline?.length ? [...v.outline] : [[cx - hx, cz - hz], [cx + hx, cz - hz], [cx + hx, cz + hz], [cx - hx, cz + hz]];
  const pts: [number, number, number][] = [];
  for (const [x, z] of ring) for (const y of [0, v.height]) pts.push([x, y, z]);
  return pts;
}

/**
 * Phần màn bị che từ khung chữ nhật các lớp HUD (px, gốc trên-trái): lớp ở nửa dưới che từ `top` của nó xuống đáy, lớp ở nửa
 * trên che từ đỉnh tới `bottom` của nó. Lớp ẩn (cao 0) bỏ qua. Tổng che không quá `maxCover` (co đều hai phía).
 */
export function coverBand(viewH: number, rects: readonly { top: number; bottom: number }[], maxCover = 0.6): ScreenBand {
  if (!(viewH > 0)) return NO_COVER;
  let top = 0;
  let bottom = 0;
  for (const r of rects) {
    if (!(r.bottom - r.top > 0)) continue;
    if ((r.top + r.bottom) / 2 > viewH / 2) bottom = Math.max(bottom, (viewH - Math.max(0, r.top)) / viewH);
    else top = Math.max(top, Math.min(viewH, r.bottom) / viewH);
  }
  const sum = top + bottom;
  if (sum > maxCover) return { top: (top * maxCover) / sum, bottom: (bottom * maxCover) / sum };
  return { top, bottom };
}

/** Trục camera nhìn từ điểm ngắm theo yaw / pitch: hướng ra camera, phải, lên. */
function axes(yaw: number, pitch: number): { dir: V3; right: V3; up: V3 } {
  return {
    dir: [Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch)],
    right: [Math.cos(yaw), 0, -Math.sin(yaw)],
    up: [-Math.sin(yaw) * Math.sin(pitch), Math.cos(pitch), -Math.cos(yaw) * Math.sin(pitch)],
  };
}

const dot = (a: V3, b: V3): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

/** Chia đôi: nhỏ nhất trong `lo … hi` mà `ok` (đơn điệu). */
function least(ok: (d: number) => boolean, lo = 1, hi = 200): number {
  if (ok(lo)) return lo;
  for (let i = 0; i < 26; i++) {
    const mid = (lo + hi) / 2;
    if (ok(mid)) hi = mid;
    else lo = mid;
  }
  return hi;
}

/**
 * Fit vùng vào **dải màn trống** (`cover`): camera giữ hướng yaw / pitch, lùi `d` và trượt cả camera lẫn điểm ngắm theo trục lên
 * của màn `s` (m) để vùng nằm giữa dải trống. Trả về khoảng cách vừa bề dọc (`v`), vừa bề ngang (`w`) và `shift(d)`.
 */
export function fitBand(fov: number, aspect: number, yaw: number, pitch: number, target: V3, pts: readonly V3[], cover: ScreenBand, margin: number): { v: number; w: number; shift: (d: number) => number } {
  const tanV = Math.tan((fov * Math.PI) / 360);
  const tanH = tanV * aspect;
  const { dir, right, up } = axes(yaw, pitch);
  const rel = pts.map((p) => {
    const r: V3 = [p[0] - target[0], p[1] - target[1], p[2] - target[2]];
    return { u: dot(r, up), f: dot(r, dir), x: Math.abs(dot(r, right)) };
  });
  // dải trống theo NDC: đáy −1 + 2·bottom, đỉnh 1 − 2·top
  const yt = 1 - 2 * cover.top;
  const yb = -1 + 2 * cover.bottom;
  const mid = (yt + yb) / 2;
  const half = ((yt - yb) / 2) * margin;
  const ys = (d: number, s: number): number[] => rel.map((q) => (q.u - s) / ((d - q.f) * tanV));
  /** trượt `s` để vùng cân giữa dải (tổng lệch trên + dưới = 0; giảm dần theo s) */
  const shift = (d: number): number => {
    let lo = -200;
    let hi = 200;
    for (let i = 0; i < 40; i++) {
      const s = (lo + hi) / 2;
      const y = ys(d, s);
      if (Math.max(...y) + Math.min(...y) - 2 * mid > 0) lo = s;
      else hi = s;
    }
    return (lo + hi) / 2;
  };
  const front = (d: number): boolean => rel.every((q) => d - q.f > 0.1);
  const fitsV = (d: number): boolean => front(d) && Math.max(...ys(d, shift(d))) - mid <= half;
  const fitsW = (d: number): boolean => front(d) && rel.every((q) => q.x <= (d - q.f) * tanH * margin);
  return { v: least(fitsV), w: least(fitsW), shift };
}

/**
 * Camera bao quát: lùi vừa lọt vùng trong dải màn trống (`aspect` = rộng / cao, `fov` dọc độ). Màn rộng: lọt trọn. Màn hẹp (bề
 * ngang không vừa): vừa bề sâu, lùi thêm tối đa `wideSlack` lần — zoom ra (`zoom` tới `full / base`) mới thấy trọn bề ngang. Nhân
 * `zoom`, không quá `maxDist`. `yaw` / `pitch` = góc người chơi đang chỉnh (kẹp quanh khung).
 */
export function overviewPose(v: OverviewView, fov: number, aspect: number, yaw: number, pitch: number, zoom: number, cover: ScreenBand = NO_COVER): OverviewPose {
  const lookY = v.height / 2;
  const target: V3 = [v.center[0], lookY, v.center[1]];
  const fit = fitBand(fov, aspect, yaw, pitch, target, overviewPoints(v), cover, v.margin);
  const full = Math.max(fit.v, fit.w);
  const base = Math.max(fit.v, Math.min(fit.w, fit.v * v.wideSlack));
  const zMax = Math.max(v.zoomOut, full / base);
  const dist = Math.min(v.maxDist, base * Math.min(zMax, Math.max(v.zoomIn, zoom)));
  const s = fit.shift(dist);
  const { up } = axes(yaw, pitch);
  return { x: target[0] + up[0] * s, y: lookY + up[1] * s, z: target[2] + up[2] * s, dist, full, base };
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

/** Trạng thái camera bao quát đang mở: khung + góc / zoom người chơi chỉnh (trong giới hạn) + phần màn bị HUD che. */
export class OverviewRig {
  yaw: number;
  pitch: number;
  zoom = 1;
  /** phần màn bị dải kho / gợi ý che — `main.ts` đo DOM, đặt qua `OrbitCamera.overviewCover` */
  cover: ScreenBand = NO_COVER;
  /** zoom ra xa nhất (≥ `zoomOut`, đủ lọt trọn vùng) — cập nhật mỗi lần tính tư thế */
  private zoomMax: number;

  constructor(readonly view: OverviewView) {
    this.yaw = view.yaw;
    this.pitch = view.pitch;
    this.zoomMax = view.zoomOut;
  }

  /** Kéo ngón tay dx, dy pixel (cùng độ nhạy camera thường). */
  rotate(dx: number, dy: number): void {
    const c = clampOverview(this.view, this.yaw - dx * 0.006, this.pitch + dy * 0.004);
    this.yaw = c.yaw;
    this.pitch = c.pitch;
  }

  /** Nhân khoảng cách (chụm 2 ngón / lăn chuột), kẹp `zoomIn … zoom ra xa nhất`. */
  zoomBy(k: number): void {
    if (Number.isFinite(k) && k > 0) this.zoom = Math.min(this.zoomMax, Math.max(this.view.zoomIn, this.zoom * k));
  }

  pose(fov: number, aspect: number): OverviewPose {
    const p = overviewPose(this.view, fov, aspect, this.yaw, this.pitch, this.zoom, this.cover);
    this.zoomMax = Math.max(this.view.zoomOut, p.full / p.base);
    return p;
  }
}
