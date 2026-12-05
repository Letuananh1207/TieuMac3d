/**
 * Vùng bơi của sinh vật biển Long Cung (V-331): con lẻ / cặp / rùa / đuối / sứa / cá ngựa không neo một chỗ nữa — tâm lượn
 * **tự trôi**: chọn điểm đích ngẫu nhiên trong vùng sống (tâm nhà `hx, hz`, bán kính `roam`), lướt tới (tăng tốc, chậm lại khi
 * gần, rẽ mượt) rồi chọn đích mới. Đích + đoạn đường tới đích phải tránh công trình / NPC / san hô lớn (theo độ cao bơi), lối đi
 * (con bơi thấp ngang đầu người) và mép map — thuần, test dùng.
 */
import { onPath } from './hinhBien';
import type { PathSpec, SceneSpec } from './spec';

/** vật chắn tròn: bán kính `r`, cao `h` (con bơi cao hơn `h` + 0,6 thì qua trên); `soft` = san hô cây (cá ngựa được quấn sát gốc) */
export interface SwimObstacle {
  x: number;
  z: number;
  r: number;
  h: number;
  soft?: boolean;
}

/** Thế giới cho việc chọn đường bơi. */
export interface SwimWorld {
  obs: SwimObstacle[];
  paths: PathSpec[];
  /** khung map (x, z) — null = không giới hạn */
  box: { from: [number, number]; to: [number, number] } | null;
}

/** Vật chắn của cảnh (cùng danh sách test V-311 kiểm vùng bơi tĩnh) + đá tảng, gò hang. */
export function swimWorld(spec: SceneSpec): SwimWorld {
  const sea = spec.seaFloor;
  const obs: SwimObstacle[] = [
    ...spec.buildings.map((b) => ({ x: b.x, z: b.z, r: Math.hypot(b.w, b.d) / 2 + 0.5, h: 99 })),
    { x: sea.palace.x, z: sea.palace.z, r: sea.palace.plinthR + 1, h: 99 },
    ...sea.shellHouses.map((s) => ({ x: s.x, z: s.z, r: s.r + 0.4, h: s.h + 1.5 })),
    ...sea.towers.map((s) => ({ x: s.x, z: s.z, r: s.size + 0.5, h: 99 })),
    ...sea.halls.map((s) => ({ x: s.x, z: s.z, r: s.r + 0.5, h: 99 })), // giảng điện (V-332, dời giữa vùng V-337)
    ...sea.dragonPillars.map((s) => ({ x: s.x, z: s.z, r: 0.8, h: s.h + 0.8 })),
    ...sea.pillars.map((s) => ({ x: s.x, z: s.z, r: 1.2, h: s.h + 0.5 })),
    ...sea.coralTrees.map((s) => ({ x: s.x, z: s.z, r: s.r + 1.2, h: 4.2, soft: true })),
    ...sea.camps.map((s) => ({ x: s.x, z: s.z, r: Math.max(s.w, s.d) / 2, h: 3.6 })),
    ...sea.boulders.map((s) => ({ x: s.x, z: s.z, r: s.s / 2 + 0.3, h: s.s * 0.9 })),
    ...sea.caves.map((s) => ({ x: s.x, z: s.z, r: s.r * 0.85, h: 2.4 })),
    ...spec.npcs.map((n) => ({ x: n.x, z: n.z, r: 1, h: 2.6 })),
  ];
  return { obs, paths: spec.paths, box: spec.bounds.enabled ? { from: spec.bounds.from, to: spec.bounds.to } : null };
}

/** con ở độ cao này (trên nền) thì tránh lối đi — ngang tầm người đi (luật test V-311 "qua lối đi thì bơi cao hơn đầu") */
export const PATH_LOW = 0.5;
export const PATH_HIGH = 2.8;

/**
 * Điểm (x, z) có trống cho con bơi ở độ cao `y`, cần chừa `pad` m quanh tâm lượn? `seahorse`: san hô cây chỉ tính lõi (cá ngựa
 * quấn sát gốc). Không có `w` → luôn trống.
 */
export function swimFree(w: SwimWorld | undefined, x: number, z: number, y: number, pad: number, seahorse = false): boolean {
  if (!w) return true;
  if (w.box && (x < w.box.from[0] + pad || x > w.box.to[0] - pad || z < w.box.from[1] + pad || z > w.box.to[1] - pad)) return false;
  for (const o of w.obs) {
    if (y - 0.6 > o.h) continue;
    const r = seahorse && o.soft ? o.r - 1 : o.r;
    if (Math.hypot(x - o.x, z - o.z) < r + pad) return false;
  }
  if (y > PATH_LOW && y < PATH_HIGH && onPath(w.paths, x, z, pad)) return false;
  return true;
}

/**
 * Đoạn thẳng (ax, az) → (bx, bz) trống. Điểm đầu có thể đang trong vùng chừa (chỗ đặt do đặc tả — sát hang, mép map): được
 * đi ra, nhưng đã ra chỗ trống thì không được vào lại; điểm cuối phải trống.
 */
export function swimSegmentFree(w: SwimWorld | undefined, ax: number, az: number, bx: number, bz: number, y: number, pad: number, seahorse = false): boolean {
  if (!w) return true;
  const n = Math.max(1, Math.ceil(Math.hypot(bx - ax, bz - az) / 0.6));
  let out = swimFree(w, ax, az, y, pad, seahorse);
  for (let i = 1; i <= n; i++) {
    const x = ax + ((bx - ax) * i) / n, z = az + ((bz - az) * i) / n;
    if (swimFree(w, x, z, y, pad, seahorse)) out = true;
    else if (out || i === n || !swimFree(w, x, z, y, 0, seahorse)) return false; // đang ra: không được chạm lõi vật chắn
  }
  return true;
}

/** Trạng thái tâm lượn tự trôi. */
export interface Roam {
  /** tâm vùng sống (chỗ đặc tả đặt) */
  hx: number;
  hz: number;
  /** bán kính vùng sống (m); 0 = neo tâm như cũ */
  roam: number;
  /** tâm lượn hiện tại */
  cx: number;
  cz: number;
  /** đích */
  tx: number;
  tz: number;
  /** vận tốc tâm (m/s) */
  vx: number;
  vz: number;
  /** số chặng đã đi */
  legs: number;
}

/** Cách chọn đích: `home` = cứ một chặng ra thì một chặng về sát tâm (cá hề về hải quỳ); `far` = chặng tối thiểu (phần `roam`). */
export interface RoamRule {
  y: number;
  pad: number;
  home?: boolean;
  far?: number;
  seahorse?: boolean;
}

/** Chọn đích mới (ngẫu nhiên tất định qua `rand`); không tìm được đích trống thì về tâm nhà, vẫn không được thì đứng chờ. */
export function pickTarget(c: Roam, rand: () => number, w: SwimWorld | undefined, rule: RoamRule): void {
  c.legs++;
  const goHome = rule.home && c.legs % 2 === 0;
  const far = rule.far ?? 0.3;
  for (let i = 0; i < 14; i++) {
    const a = rand() * Math.PI * 2;
    const d = goHome ? rand() * Math.min(0.4, c.roam * 0.2) : c.roam * (far + (1 - far) * Math.sqrt(rand()));
    const x = c.hx + Math.cos(a) * d;
    const z = c.hz + Math.sin(a) * d;
    if (!goHome && Math.hypot(x - c.cx, z - c.cz) < c.roam * 0.3) continue; // chặng quá ngắn — nhìn như đứng yên
    if (swimFree(w, x, z, rule.y, rule.pad, rule.seahorse) && swimSegmentFree(w, c.cx, c.cz, x, z, rule.y, rule.pad, rule.seahorse)) {
      c.tx = x;
      c.tz = z;
      return;
    }
  }
  const homeOk = swimSegmentFree(w, c.cx, c.cz, c.hx, c.hz, rule.y, rule.pad, rule.seahorse);
  c.tx = homeOk ? c.hx : c.cx;
  c.tz = homeOk ? c.hz : c.cz;
}

/** độ mượt rẽ của tâm (1/s) — góc cua bo tròn bán kính ≈ v / số này */
const STEER = 1.3;
/** gần đích hơn số này (m) thì bắt đầu chậm lại */
const ARRIVE = 1.6;

/**
 * Lướt tâm về đích với tốc độ `v` (m/s, đã nhân sức bơi): chậm dần khi gần đích, vận tốc đổi mượt (cua tròn, không gãy góc).
 * Trả `true` khi tới đích (chọn đích mới).
 */
export function steerRoam(c: Roam, v: number, dt: number, arrive = ARRIVE): boolean {
  const dx = c.tx - c.cx, dz = c.tz - c.cz;
  const d = Math.hypot(dx, dz);
  const sp = d > 1e-6 ? (v * Math.max(0.18, Math.min(1, d / arrive))) / d : 0;
  const k = 1 - Math.exp(-dt * STEER);
  c.vx += (dx * sp - c.vx) * k;
  c.vz += (dz * sp - c.vz) * k;
  c.cx += c.vx * dt;
  c.cz += c.vz * dt;
  return d < 0.35;
}
