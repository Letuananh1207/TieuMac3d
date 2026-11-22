/**
 * Bò con đi lại trong chuồng (V-20261120-124 — R-NONG-1): logic thuần (không three) — chọn việc, bước đi, xoay thân, dáng
 * (nhấp nhô, lắc, cúi đầu). `nongVat.ts` (`addCow`) gọi mỗi khung rồi đặt model theo `cowPose`. Số liệu: `CowRoam` (`nongSpec.ts`).
 *
 * Ưu tiên: người chơi lại gần (≤ `near`) → quay nhìn một lúc (`watch[0]` giây, rồi nghỉ `watch[1]` giây mới nhìn lại) ›
 * có cỏ trong máng → tới chỗ ăn `eat`, cúi ăn tới khi hết cỏ › ngẫu nhiên: đi lững thững / cúi gặm / quay nhìn quanh / đứng thở.
 * Ô đứng `area` lồi và đã chừa thân khỏi cột / rào / máng → đi thẳng giữa hai điểm trong ô không xuyên gì.
 */
import type { CowRoam } from './nongSpec';

export type CowAct = 'idle' | 'walk' | 'graze' | 'look' | 'eat' | 'watch';

export interface CowState {
  x: number;
  z: number;
  /** hướng mặt (rad, `atan2(dx, dz)` — 0 = nhìn +z) */
  yaw: number;
  act: CowAct;
  /** giây còn lại của việc có hạn (idle / graze / look / watch) */
  left: number;
  /** đích đi (walk) */
  tx: number;
  tz: number;
  /** hướng muốn quay tới (look / eat) */
  ty: number;
  /** đi tới máng để ăn */
  toEat: boolean;
  /** giây còn phải đợi mới quay nhìn người chơi lần nữa */
  rest: number;
  /** đang bước (dáng nhấp nhô) */
  moving: boolean;
  /** pha bước (rad) */
  phase: number;
  /** độ cúi đầu 0…1 (dần lên / xuống) */
  bow: number;
  /** độ bước chân 0…1 (dần lên khi đi, về 0 khi dừng — V-20261120-129) */
  legAmp: number;
}

/** Ô đứng + chỗ ăn trên bản đồ (toạ độ cảnh). */
export interface CowYard {
  x0: number;
  z0: number;
  x1: number;
  z1: number;
  eat: { x: number; z: number };
  /** hướng mặt khi ăn (ra máng) */
  eatYaw: number;
}

export interface CowInput {
  hay: boolean;
  player?: { x: number; z: number } | null;
  /** giờ VN (ngày ra bãi, đêm về chuồng — V-196, R-NONG-18); thiếu = không đổi */
  hour?: number | null;
}

/** Ô đứng của bò theo tâm chuồng (cx, cz) và máng (trough) — `roam` so với tâm chuồng. */
export function cowYard(roam: CowRoam, cx: number, cz: number, trough: { x: number; z: number }): CowYard {
  const [a0, b0, a1, b1] = roam.area;
  const eat = { x: cx + roam.eat[0], z: cz + roam.eat[1] };
  return { x0: cx + a0, z0: cz + b0, x1: cx + a1, z1: cz + b1, eat, eatYaw: Math.atan2(trough.x - eat.x, trough.z - eat.z) };
}

export function newCow(x: number, z: number, yaw: number): CowState {
  return { x, z, yaw, act: 'idle', left: 1, tx: x, tz: z, ty: yaw, toEat: false, rest: 0, moving: false, phase: 0, bow: 0, legAmp: 0 };
}

/** Góc a − b gói về (−π, π]. */
export function angleDiff(a: number, b: number): number {
  let d = (a - b) % (2 * Math.PI);
  if (d > Math.PI) d -= 2 * Math.PI;
  if (d <= -Math.PI) d += 2 * Math.PI;
  return d;
}

/** Quay [s.yaw] về [goal] tối đa `turn·dt`; trả về góc còn lệch. */
export function turnTo(s: CowState, goal: number, turn: number, dt: number): number {
  const d = angleDiff(goal, s.yaw);
  const step = Math.min(Math.abs(d), turn * dt);
  s.yaw = angleDiff(s.yaw + Math.sign(d) * step, 0);
  return Math.abs(d) - step;
}

const between = ([lo, hi]: readonly [number, number], r: number): number => lo + (hi - lo) * r;
const clamp = (v: number, lo: number, hi: number): number => Math.min(hi, Math.max(lo, v));

function walkTo(s: CowState, x: number, z: number, toEat: boolean): void {
  s.act = 'walk';
  s.tx = x;
  s.tz = z;
  s.toEat = toEat;
}

/** Chọn việc kế tiếp (hết việc cũ). Có cỏ → đi ăn; không → đi (35 %) / gặm (35 %) / nhìn quanh (7 %, góc nhỏ) / đứng (23 %). */
export function chooseNext(s: CowState, roam: CowRoam, yard: CowYard, hay: boolean, rnd: () => number): void {
  if (hay) return walkTo(s, yard.eat.x, yard.eat.z, true);
  s.toEat = false;
  const r = rnd();
  if (r < 0.35) {
    // điểm mới trong ô, cách chỗ đang đứng ≥ 0,6 m (thử vài lần; ô nhỏ quá → đứng thở)
    for (let i = 0; i < 6; i++) {
      const x = yard.x0 + (yard.x1 - yard.x0) * rnd();
      const z = yard.z0 + (yard.z1 - yard.z0) * rnd();
      if (Math.hypot(x - s.x, z - s.z) >= 0.6) return walkTo(s, x, z, false);
    }
  } else if (r < 0.7) {
    s.act = 'graze';
    s.left = between(roam.graze, rnd());
    return;
  } else if (r < 0.77) {
    s.act = 'look';
    s.left = between(roam.look, rnd());
    s.ty = s.yaw + (rnd() < 0.5 ? -1 : 1) * (0.3 + 0.3 * rnd());
    return;
  }
  s.act = 'idle';
  s.left = between(roam.idle, rnd());
}

/** Một bước [dt] giây. Đổi [s] tại chỗ. */
export function stepCow(s: CowState, dt: number, input: CowInput, roam: CowRoam, yard: CowYard, rnd: () => number): void {
  s.rest = Math.max(0, s.rest - dt);
  s.moving = false;
  const p = input.player;
  const near = !!p && Math.hypot(p.x - s.x, p.z - s.z) <= roam.near;
  if (near && s.rest <= 0 && s.act !== 'watch') {
    s.act = 'watch';
    s.left = roam.watch[0];
    s.rest = roam.watch[0] + roam.watch[1];
  } else if (input.hay && s.act !== 'watch' && s.act !== 'eat' && !(s.act === 'walk' && s.toEat)) {
    walkTo(s, yard.eat.x, yard.eat.z, true);
  } else if (!input.hay && (s.act === 'eat' || (s.act === 'walk' && s.toEat))) {
    chooseNext(s, roam, yard, false, rnd);
  }
  switch (s.act) {
    case 'walk': {
      const dx = s.tx - s.x;
      const dz = s.tz - s.z;
      const d = Math.hypot(dx, dz);
      if (d < 0.05) {
        if (s.toEat) {
          s.act = 'eat';
          s.ty = yard.eatYaw;
        } else chooseNext(s, roam, yard, input.hay, rnd);
        break;
      }
      // quay gần đúng hướng rồi mới bước (bò không đi ngang)
      if (turnTo(s, Math.atan2(dx, dz), roam.turn, dt) < 0.5) {
        const step = Math.min(d, roam.speed * dt);
        s.x += (dx / d) * step;
        s.z += (dz / d) * step;
        s.moving = true;
        s.phase += (step / 0.55) * Math.PI; // nửa chu kỳ lắc mỗi bước ≈ 0,55 m
      }
      break;
    }
    case 'eat':
      turnTo(s, s.ty, roam.turn, dt);
      break;
    case 'watch':
      if (p) turnTo(s, Math.atan2(p.x - s.x, p.z - s.z), roam.turn, dt);
      if ((s.left -= dt) <= 0) chooseNext(s, roam, yard, input.hay, rnd);
      break;
    case 'look':
      turnTo(s, s.ty, roam.turn * 0.6, dt);
      if ((s.left -= dt) <= 0) chooseNext(s, roam, yard, input.hay, rnd);
      break;
    default: // idle, graze
      if ((s.left -= dt) <= 0) chooseNext(s, roam, yard, input.hay, rnd);
  }
  s.x = clamp(s.x, yard.x0, yard.x1);
  s.z = clamp(s.z, yard.z0, yard.z1);
  const down = s.act === 'graze' || s.act === 'eat' ? 1 : 0;
  s.bow += clamp(down - s.bow, -dt * 1.5, dt * 1.5);
  s.legAmp += clamp((s.moving ? 1 : 0) - s.legAmp, -dt * 3, dt * 4);
}

/**
 * Đi thẳng tới (x, z) trên đường ra / về chuồng (V-196) / theo người dắt ([speed] — R-NONG-20): quay gần đúng hướng rồi bước, không kẹp
 * vào ô đứng. `true` = đã tới.
 */
export function walkStraight(s: CowState, x: number, z: number, roam: CowRoam, dt: number, speed = roam.speed * 1.6): boolean {
  const dx = x - s.x;
  const dz = z - s.z;
  const d = Math.hypot(dx, dz);
  s.moving = false;
  s.act = 'walk';
  if (d < 0.08) return true;
  if (turnTo(s, Math.atan2(dx, dz), roam.turn * 1.5, dt) < 0.6) {
    const step = Math.min(d, speed * dt);
    s.x += (dx / d) * step;
    s.z += (dz / d) * step;
    s.moving = true;
    s.phase += (step / 0.55) * Math.PI;
  }
  s.bow += clamp(-s.bow, -dt * 1.5, dt * 1.5);
  s.legAmp += clamp((s.moving ? 1 : 0) - s.legAmp, -dt * 3, dt * 4);
  return false;
}

/**
 * Dáng hiện tại: nhấp nhô `lift` (m), lắc thân `roll` (rad), cúi đầu `bow` (rad, có nhai), thở `breath` (hệ số co cao),
 * `leg` = góc vung cặp chân chéo trước-trái + sau-phải (rad; cặp kia ngược dấu — `boConChan.ts`), theo pha bước.
 */
export function cowPose(s: CowState, t: number, roam: CowRoam): { lift: number; roll: number; bow: number; breath: number; leg: number } {
  const step = s.moving ? 1 : 0;
  return {
    lift: step * Math.abs(Math.sin(s.phase)) * 0.025,
    roll: step * Math.sin(s.phase) * 0.05,
    bow: s.bow * roam.bow + (s.bow > 0.8 ? Math.sin(t * 7) * 0.05 : 0),
    breath: 1 + Math.sin(t * 1.6) * 0.012,
    leg: (roam.legSwing ?? 0) * s.legAmp * Math.sin(s.phase),
  };
}
