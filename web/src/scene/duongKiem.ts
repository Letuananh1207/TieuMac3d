import { curbRuns, drawnPaths } from './paths';
import { insideQuad, quadCorners, type PathQuad } from './pathJoints';
import type { PathSpec, SceneSpec } from './spec';
import type { Pad } from '../collision/ground';

/**
 * Máy kiểm hình lối lát + bó vỉa đúng như được vẽ (L-50) — thuần, dùng cho test `duongChong.test.ts`, `boViaNha.test.ts`:
 * 1. đầu lối chạm lối khác không lòi góc vuông ra ngoài mặt lối kia (răng cưa ở chỗ nối);
 * 2. bó vỉa (`pathEdge`) không đè lên mặt một lối nào (viền trắng cắt ngang lối);
 * 3. (vòng 2) không gấp khúc nhỏ giữa hai lối nối nhau; lối dừng ở chân bậc đá; gờ không chui vào bậc / nền nhà.
 */

/** dung sai (m): mép chung / sai số dựng */
const TOL = 0.03;

const rectOf = (p: PathSpec): PathQuad | null => {
  const len = Math.hypot(p.to[0] - p.from[0], p.to[1] - p.from[1]);
  if (len < 0.01) return null;
  const dx = (p.to[0] - p.from[0]) / len;
  const dz = (p.to[1] - p.from[1]) / len;
  return { x0: p.from[0], z0: p.from[1], dx, dz, nx: dz, nz: -dx, len, hw: p.width / 2, s0: 0, s1: 0 };
};

const fmt = (x: number, z: number): string => `(${x.toFixed(1)}, ${z.toFixed(1)})`;

/** Góc lòi: mỗi đầu lối chạm thân / đầu lối khác → hai góc đầu đó phải nằm trên mặt các lối khác (như được vẽ). */
export function jointProblems(spec: SceneSpec): string[] {
  const out: string[] = [];
  const raw = spec.paths.map(rectOf);
  const drawn = drawnPaths(spec);
  spec.paths.forEach((p, i) => {
    const q = drawn[i];
    if (!q) return;
    const cs = quadCorners(q); // đầu-trái, cuối-trái, cuối-phải, đầu-phải
    ([[p.from, [cs[0], cs[3]]], [p.to, [cs[1], cs[2]]]] as const).forEach(([e, corners]) => {
      const touches = raw.some((r, j) => j !== i && r && insideQuad(r, e[0], e[1], -0.05));
      // nối tiếp thẳng hàng sang lối khác bề rộng (lối đá 3 m → lối đất 1,8 m): đầu vuông là đúng, không phải góc lòi
      const straight = raw.some(
        (r, j) => j !== i && r && spec.paths[j].width < p.width && Math.abs(r.dx * q.dz - r.dz * q.dx) < 0.05 && [spec.paths[j].from, spec.paths[j].to].some((f) => Math.hypot(f[0] - e[0], f[1] - e[1]) < 0.05),
      );
      if (!touches || straight) return;
      for (const [x, z] of corners) {
        const covered = drawn.some((o, j) => j !== i && o && insideQuad(o, x, z, -TOL));
        if (!covered) out.push(`paths[${i}] đầu ${fmt(e[0], e[1])}: góc ${fmt(x, z)} lòi ra ngoài lối nối`);
      }
    });
  });
  return out;
}

/** Bó vỉa đè lên mặt lối: lấy mẫu dải gờ (giữa + hai mép, cách 0,1 m), điểm nào nằm hẳn trong một lối là lỗi. */
export function curbProblems(spec: SceneSpec): string[] {
  const out: string[] = [];
  const cw = spec.buildingStyle.pathEdge.width;
  const drawn = drawnPaths(spec).filter((q): q is PathQuad => q !== null);
  for (const run of curbRuns(spec)) {
    const nx = run.dz;
    const nz = -run.dx;
    run.spans.forEach(([a, b], k) => {
      const [sa, sb] = run.cuts?.[k] ?? [0, 0];
      let bad: [number, number] | null = null;
      for (const o of [-cw / 2 + 0.01, 0, cw / 2 - 0.01]) {
        const t0 = a + sa * o + TOL;
        const t1 = b + sb * o - TOL;
        for (let t = t0; t <= t1 && !bad; t += 0.1) {
          const x = run.x0 + run.dx * t + nx * o;
          const z = run.z0 + run.dz * t + nz * o;
          if (drawn.some((q) => insideQuad(q, x, z, TOL))) bad = [x, z];
        }
      }
      if (bad) out.push(`bó vỉa tại ${fmt(bad[0], bad[1])} đè lên mặt lối`);
    });
  }
  return out;
}

/** Góc nhọn (độ, 0…90) giữa hai trục lối. */
const axisAngle = (a: PathQuad, b: PathQuad): number => (Math.acos(Math.min(1, Math.abs(a.dx * b.dx + a.dz * b.dz))) * 180) / Math.PI;

/**
 * Gấp khúc nhỏ (L-50 vòng 2): đầu lối chạm lối khác mà hai trục lệch nhau 2°–20° — đường trông xiên xẹo, gờ khấc, ô gạch
 * cắt chéo mép. Nối thẳng hàng (< 2°) hoặc rẽ rõ (> 20°) thì được.
 */
export function kinkProblems(spec: SceneSpec): string[] {
  const out: string[] = [];
  const raw = spec.paths.map(rectOf);
  spec.paths.forEach((p, i) => {
    const a = raw[i];
    if (!a) return;
    for (const e of [p.from, p.to]) {
      raw.forEach((b, j) => {
        if (j === i || !b || !insideQuad(b, e[0], e[1], -0.05)) return;
        const deg = axisAngle(a, b);
        if (deg >= 2 && deg <= 20) out.push(`paths[${i}] đầu ${fmt(e[0], e[1])} gấp ${deg.toFixed(1)}° sang paths[${j}]`);
      });
    }
  });
  return out;
}

/** Hình chữ nhật mặt bằng của bậc đá địa hình (`terrain.stairs`). */
export function stairRects(spec: SceneSpec): PathQuad[] {
  if (!spec.terrain.enabled) return [];
  return spec.terrain.stairs.map((s) => rectOf({ from: s.from, to: s.to, width: s.width })).filter((q): q is PathQuad => q !== null);
}

/** Lối đâm vào bậc đá: mặt lối (lấy mẫu mỗi 0,1 m) nằm hẳn trong mặt bằng một bậc — lối phải dừng ở chân bậc. */
export function pathOnStairProblems(spec: SceneSpec): string[] {
  const out: string[] = [];
  const stairs = stairRects(spec);
  drawnPaths(spec).forEach((q, i) => {
    if (!q) return;
    let bad: [number, number] | null = null;
    for (let o = -q.hw + 0.05; o <= q.hw - 0.05 && !bad; o += 0.1) {
      for (let t = q.s0 * o; t <= q.len + q.s1 * o && !bad; t += 0.1) {
        const x = q.x0 + q.dx * t + q.nx * o;
        const z = q.z0 + q.dz * t + q.nz * o;
        if (stairs.some((s) => insideQuad(s, x, z, TOL))) bad = [x, z];
      }
    }
    if (bad) out.push(`paths[${i}] chạy lên bậc đá tại ${fmt(bad[0], bad[1])}`);
  });
  return out;
}

/** Bó vỉa chui vào bậc đá / nền nhà: dải gờ (giữa + hai mép, cách 0,1 m) nằm hẳn trong mặt bằng bậc hoặc tấm nền `pads`. */
export function curbBlockedProblems(spec: SceneSpec, pads: readonly Pad[] = []): string[] {
  const out: string[] = [];
  const cw = spec.buildingStyle.pathEdge.width;
  const stairs = stairRects(spec);
  const inPad = (x: number, z: number): boolean => pads.some((p) => x > p.minX + TOL && x < p.maxX - TOL && z > p.minZ + TOL && z < p.maxZ - TOL);
  for (const run of curbRuns(spec, pads)) {
    const nx = run.dz;
    const nz = -run.dx;
    run.spans.forEach(([a, b], k) => {
      const [sa, sb] = run.cuts?.[k] ?? [0, 0];
      let bad: [number, number] | null = null;
      for (const o of [-cw / 2 + 0.01, 0, cw / 2 - 0.01]) {
        for (let t = a + sa * o + TOL; t <= b + sb * o - TOL && !bad; t += 0.1) {
          const x = run.x0 + run.dx * t + nx * o;
          const z = run.z0 + run.dz * t + nz * o;
          if (stairs.some((s) => insideQuad(s, x, z, TOL)) || inPad(x, z)) bad = [x, z];
        }
      }
      if (bad) out.push(`bó vỉa tại ${fmt(bad[0], bad[1])} chui vào bậc / nền nhà`);
    });
  }
  return out;
}

