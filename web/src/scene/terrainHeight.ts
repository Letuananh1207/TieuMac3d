/**
 * Tính lưới độ cao từ đặc tả (`terrain` + `paths`). Thuần toán (không three, không DOM) để `scene:check` chạy được.
 * Thứ tự: đất tự nhiên (nhiễu + đỉnh) → ép phẳng bục khu / lối lát → đổ xuống vực ngoài mép cao nguyên.
 * Xem docs/tham_khao/dia-hinh-tong-mon.md.
 */
import { Heightfield } from '../collision/heightfield';
import type { DuneSpec, IslandSpec, PathSpec, PlateauSpec, SceneSpec, StairSpec, StreamSpec, XZ } from './spec';

type Terrain = SceneSpec['terrain'];

/** Độ cao mặt đất tại (x, z) để đặt vật lên địa hình; cảnh phẳng = luôn 0. */
export type GroundY = (x: number, z: number) => number;

/* ---------- nhiễu giá trị có hạt giống (không gói ngoài) ---------- */

function hash(ix: number, iz: number, seed: number): number {
  let h = Math.imul(ix, 374761393) ^ Math.imul(iz, 668265263) ^ Math.imul(seed, 2147483647);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

const smooth = (t: number): number => t * t * (3 - 2 * t);

function valueNoise(x: number, z: number, seed: number): number {
  const ix = Math.floor(x);
  const iz = Math.floor(z);
  const fx = smooth(x - ix);
  const fz = smooth(z - iz);
  const a = hash(ix, iz, seed);
  const b = hash(ix + 1, iz, seed);
  const c = hash(ix, iz + 1, seed);
  const d = hash(ix + 1, iz + 1, seed);
  return a + (b - a) * fx + (c - a) * fz + (a - b - c + d) * fx * fz;
}

/** Nhiễu nhiều tầng, -1 … 1. */
export function fbm(x: number, z: number, seed: number): number {
  let sum = 0;
  let amp = 1;
  let norm = 0;
  for (let o = 0; o < 3; o++) {
    sum += (valueNoise(x, z, seed + o * 101) * 2 - 1) * amp;
    norm += amp;
    x *= 2.03;
    z *= 2.03;
    amp *= 0.5;
  }
  return sum / norm;
}

const clamp01 = (t: number): number => Math.min(1, Math.max(0, t));

/* ---------- vùng ép phẳng: bục khu (chữ nhật) + lối lát (dải) ---------- */

interface FlatZone {
  /** khoảng cách (m) từ điểm tới vùng; 0 = ở trong */
  dist(x: number, z: number): number;
  /** độ cao mặt phẳng tại điểm (lối lát dốc đều giữa hai đầu) */
  y(x: number, z: number): number;
  blend: number;
}

function plateauZone(p: PlateauSpec, blend: number): FlatZone {
  const x0 = Math.min(p.from[0], p.to[0]);
  const x1 = Math.max(p.from[0], p.to[0]);
  const z0 = Math.min(p.from[1], p.to[1]);
  const z1 = Math.max(p.from[1], p.to[1]);
  return {
    dist: (x, z) => Math.hypot(Math.max(x0 - x, 0, x - x1), Math.max(z0 - z, 0, z - z1)),
    y: () => p.y,
    blend: p.blend ?? blend,
  };
}

/** Độ cao bục chứa điểm (bục khai báo trước thắng); không bục nào → null. */
function plateauAt(plateaus: PlateauSpec[], [x, z]: XZ): number | null {
  for (const p of plateaus) {
    if (x >= Math.min(p.from[0], p.to[0]) && x <= Math.max(p.from[0], p.to[0]) && z >= Math.min(p.from[1], p.to[1]) && z <= Math.max(p.from[1], p.to[1])) {
      return p.y;
    }
  }
  return null;
}

function pathZone(path: PathSpec, plateaus: PlateauSpec[], blend: number): FlatZone {
  const [ax, az] = path.from;
  const [bx, bz] = path.to;
  const dx = bx - ax;
  const dz = bz - az;
  const len2 = dx * dx + dz * dz || 1;
  const ya = plateauAt(plateaus, path.from) ?? 0;
  const yb = plateauAt(plateaus, path.to) ?? ya;
  const along = (x: number, z: number): number => clamp01(((x - ax) * dx + (z - az) * dz) / len2);
  return {
    dist: (x, z) => {
      const t = along(x, z);
      return Math.max(0, Math.hypot(x - (ax + dx * t), z - (az + dz * t)) - path.width / 2);
    },
    y: (x, z) => ya + (yb - ya) * along(x, z),
    blend,
  };
}

/** Đất tự nhiên (nhiễu + các đỉnh), chưa ép phẳng, chưa đổ vực. */
/**
 * Cồn cát lưỡi liềm (Minh Sa Sơn): sống lưng sắc chạy dọc `len` m (quay `rotY` độ; 0 = dọc trục x), hai sừng cong về phía
 * khuất gió (+z cục bộ). Mặt đón gió thoải (70 % bề ngang `width`), mặt khuất dốc (30 %). Thuần.
 */
export function duneHeight(d: DuneSpec, x: number, z: number): number {
  const a = ((d.rotY ?? 0) * Math.PI) / 180;
  const dx = x - d.x;
  const dz = z - d.z;
  const u = dx * Math.cos(a) - dz * Math.sin(a); // dọc sống
  const v = dx * Math.sin(a) + dz * Math.cos(a); // ngang (+ = phía khuất)
  const half = d.len / 2;
  const t = u / half;
  if (Math.abs(t) >= 1) return 0;
  const w = d.width ?? d.h * 3.2;
  const crest = 0.35 * w * t * t; // sừng cong về phía khuất
  const s = v - crest;
  const across = s < 0 ? 1 + s / (0.7 * w) : 1 - s / (0.3 * w);
  if (across <= 0) return 0;
  const along = 1 - t * t;
  return d.h * along * across;
}

/** Bờ suối thoải thêm bao nhiêu m ngoài mép nước (lòng suối trũng `depth`). */
export const STREAM_BANK = 1.5;

/** Khoảng cách từ (x, z) tới đường gấp khúc. */
function polylineDist(pts: XZ[], x: number, z: number): number {
  let best = Infinity;
  for (let i = 0; i < pts.length - 1; i++) {
    const [ax, az] = pts[i];
    const dx = pts[i + 1][0] - ax;
    const dz = pts[i + 1][1] - az;
    const k = clamp01(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1));
    best = Math.min(best, Math.hypot(x - (ax + dx * k), z - (az + dz * k)));
  }
  return best;
}

/** Độ hạ của lòng suối tại (x, z): `depth` trong lòng nước, thoải dần (smoothstep) tới hết bờ. */
export function streamCut(s: StreamSpec, x: number, z: number): number {
  const depth = s.depth ?? 0;
  if (depth <= 0) return 0;
  const half = s.width / 2;
  const d = polylineDist(s.points, x, z);
  if (d >= half + STREAM_BANK) return 0;
  if (d <= half * 0.6) return depth;
  return depth * (1 - smooth(clamp01((d - half * 0.6) / (half * 0.4 + STREAM_BANK))));
}

function naturalFn(t: Terrain): (x: number, z: number) => number {
  const { seed, amp, scale } = t.noise;
  const beds = (t.streams ?? []).filter((s) => (s.depth ?? 0) > 0);
  return (x, z) => {
    let h = amp * fbm(x / scale, z / scale, seed);
    for (const p of t.peaks) {
      const k = 1 - Math.hypot(x - p.x, z - p.z) / p.r;
      if (k <= 0) continue;
      // sườn lõm, đỉnh nhọn (núi Trung Hoa cao hơn rộng) + gợn đá theo nhiễu
      h += p.h * Math.pow(k, 1.6) + p.h * 0.12 * k * fbm(x / 9, z / 9, seed + 7);
    }
    for (const d of t.dunes ?? []) h += duneHeight(d, x, z);
    // lòng suối trũng (V-66): suối sâu nhất chỗ đó thắng (hai suối giao nhau không trũng gấp đôi)
    let cut = 0;
    for (const s of beds) cut = Math.max(cut, streamCut(s, x, z));
    return h - cut;
  };
}

/** Độ cao hai đầu một bậc đá: đầu nằm trên bục → độ cao bục, không thì đất tự nhiên tại đó; `toY` ghi rõ thì đầu `to` theo đó. */
export function stairEnds(t: Terrain, s: StairSpec): [number, number] {
  const nat = naturalFn(t);
  return [plateauAt(t.plateaus, s.from) ?? nat(...s.from), s.toY ?? plateauAt(t.plateaus, s.to) ?? nat(...s.to)];
}

/** Bậc đá: dải ép dốc đều giữa độ cao hai đầu; mép chuyển hẹp (2 m) để vách hai bên bậc rõ. */
function stairZone(t: Terrain, s: StairSpec): FlatZone {
  const [ya, yb] = stairEnds(t, s);
  const z = pathZone({ from: s.from, to: s.to, width: s.width }, [], 2);
  return { ...z, y: (x, zz) => {
    const [ax, az] = s.from;
    const [bx, bz] = s.to;
    const dx = bx - ax;
    const dz = bz - az;
    const k = clamp01(((x - ax) * dx + (zz - az) * dz) / (dx * dx + dz * dz || 1));
    return ya + (yb - ya) * k;
  } };
}

/** Các đảo đất của địa hình (V-128): `edge.islands`, rỗng → một vòng `edge.radius` quanh `center` (như cũ). */
export function landIslands(t: Terrain): IslandSpec[] {
  return t.edge.islands.length ? t.edge.islands : [{ x: t.center[0], z: t.center[1], r: t.edge.radius }];
}

/** Khoảng (m) từ (x, z) ra ngoài mép đảo: âm = trong đảo. Dải (`to`) đo tới đoạn tâm. */
export function islandExcess(i: IslandSpec, x: number, z: number): number {
  if (!i.to) return Math.hypot(x - i.x, z - i.z) - i.r;
  const dx = i.to[0] - i.x;
  const dz = i.to[1] - i.z;
  const k = clamp01(((x - i.x) * dx + (z - i.z) * dz) / (dx * dx + dz * dz || 1));
  return Math.hypot(x - (i.x + dx * k), z - (i.z + dz * k)) - i.r;
}

/** Khoảng ra ngoài mép đất gần nhất (chưa tính `wobble`): âm = trên đất. */
export function landExcess(t: Terrain, x: number, z: number): number {
  let best = Infinity;
  for (const i of landIslands(t)) best = Math.min(best, islandExcess(i, x, z));
  return best;
}

/**
 * Rải điểm ngẫu nhiên đều trên đất, lùi vào trong mép `inset` m (cỏ, hoa, đá). Một vòng (cảnh cũ): đúng cách rải cũ (cùng dãy
 * số ngẫu nhiên → cảnh cũ không đổi). Nhiều đảo: chọn đảo theo diện tích rồi rải trong đảo đó.
 */
export function landSampler(t: Terrain, inset: number): { area: number; sample: (rand: () => number) => [number, number] } {
  const list = landIslands(t).map((i) => {
    const r = Math.max(0, i.r - inset);
    const len = i.to ? Math.hypot(i.to[0] - i.x, i.to[1] - i.z) : 0;
    return { i, r, len, area: Math.PI * r * r + 2 * r * len };
  });
  const area = list.reduce((a, q) => a + q.area, 0);
  const disc = (cx: number, cz: number, r: number, rand: () => number): [number, number] => {
    const a = rand() * Math.PI * 2;
    const d = Math.sqrt(rand()) * r;
    return [cx + Math.cos(a) * d, cz + Math.sin(a) * d];
  };
  if (list.length === 1 && !list[0].i.to) return { area, sample: (rand) => disc(list[0].i.x, list[0].i.z, list[0].r, rand) };
  return {
    area,
    sample: (rand) => {
      let pick = rand() * area;
      const q = list.find((it) => (pick -= it.area) < 0) ?? list[list.length - 1];
      if (!q.i.to) return disc(q.i.x, q.i.z, q.r, rand);
      // dải: điểm trên đoạn tâm + lệch trong vòng r (gần đều — đủ cho cỏ / đá)
      const k = rand();
      const [px, pz] = [q.i.x + (q.i.to[0] - q.i.x) * k, q.i.z + (q.i.to[1] - q.i.z) * k];
      return disc(px, pz, q.r, rand);
    },
  };
}

/** Bề ngang vai hai bên bậc `cut` (m). */
export const CUT_SHOULDER = 1.6;

/** Độ cao tại (x, z) theo đặc tả — dùng để lấy mẫu lưới. */
export function terrainHeightFn(t: Terrain, paths: PathSpec[]): (x: number, z: number) => number {
  const zones = [
    ...t.plateaus.map((p) => plateauZone(p, t.blend)),
    ...paths.map((p) => pathZone(p, t.plateaus, t.blend)),
    ...t.stairs.map((s) => stairZone(t, s)),
  ];
  // bậc `cut` (V-66): trên dải bậc thì bậc thắng bục (bậc chạy từ bục thấp lên bục cao lồng trong nó); hai bên dải có vai
  // chuyển `CUT_SHOULDER` m về mặt đất / bục — lưới độ cao (ô 1,5–2,5 m) không cắt hụt dải bậc hẹp thành vách
  const cuts = t.stairs.filter((s) => s.cut).map((s) => stairZone(t, s));
  const natural = naturalFn(t);
  const { seed } = t.noise;
  const [cx, cz] = t.center;
  return (x, z) => {
    // 1. đất tự nhiên
    let h = natural(x, z);
    // 2. ép phẳng: vùng gần nhất thắng
    let best: FlatZone | null = null;
    let bestD = Infinity;
    for (const zn of zones) {
      const d = zn.dist(x, z);
      if (d < bestD) {
        bestD = d;
        best = zn;
      }
    }
    if (best && bestD < best.blend) h = best.y(x, z) + (h - best.y(x, z)) * smooth(clamp01(bestD / best.blend));
    else if (best && bestD === 0) h = best.y(x, z);
    // 2b. bậc `cut` đè lên bục: trong dải bậc = độ cao bậc, vai hai bên chuyển dần về mặt vừa tính
    for (const c of cuts) {
      const d = c.dist(x, z);
      if (d < CUT_SHOULDER) h = c.y(x, z) + (h - c.y(x, z)) * smooth(clamp01(d / CUT_SHOULDER));
    }
    // 3. mép cao nguyên đổ xuống vực
    // (V-128: nhiều đảo — khoảng ra ngoài đảo gần nhất; một vòng thì đúng phép tính cũ)
    const out = landExcess(t, x, z) + t.edge.wobble * fbm((x - cx) / 25, (z - cz) / 25, seed + 13);
    if (out > 0) h += (t.edge.y - h) * smooth(clamp01(out / t.edge.width));
    return h;
  };
}

/** Lưới độ cao của cả vùng địa hình (tâm `terrain.center`, cạnh `size`, ô `cell`). */
export function buildHeightfield(t: Terrain, paths: PathSpec[]): Heightfield {
  const n = Math.max(1, Math.round(t.size / t.cell));
  const cell = t.size / n;
  const ox = t.center[0] - t.size / 2;
  const oz = t.center[1] - t.size / 2;
  const f = terrainHeightFn(t, paths);
  const heights = new Float32Array((n + 1) * (n + 1));
  for (let j = 0; j <= n; j++) {
    for (let i = 0; i <= n; i++) heights[j * (n + 1) + i] = f(ox + i * cell, oz + j * cell);
  }
  return new Heightfield(ox, oz, cell, n, n, heights);
}
