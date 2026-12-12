import type { Pad } from '../collision/ground';
import type { GroundY } from './terrainHeight';
import { MAX_SLANT, pathQuads, quadCorners } from './pathJoints';
import type { SceneSpec } from './spec';

/*
 * Đường bó vỉa đá (V-44) — chưa dựng hình, để dựng (`paths.ts` `addCurbs`) và kiểm / test. Gờ chạy ngoài hai mép mỗi lối và
 * quanh bục lát `edge: true`; chỗ lối khác / bục lát / chất nền chặn thì chừa. Đầu mỗi khúc gờ cắt KHÍT theo mép hình chặn
 * (xiên theo mép lối kia, không vuông góc gờ) → gờ không lẹm lên mặt lối kia, không hở góc (L-50). Bậc đá địa hình và nền
 * nhà / thang / dốc (tấm `Pad` nổi khỏi mặt đất) cũng chặn gờ — gờ dừng ở chân bậc, mép thềm (L-50 vòng 2).
 */

/** Một khoảng [a, b] trên đường gờ + độ xiên hai đầu (dịch dọc trên mỗi mét ngang). */
interface CSpan {
  a: number;
  b: number;
  sa: number;
  sb: number;
}

/** Một đường bó vỉa: tâm gờ chạy từ (x0, z0) theo hướng (dx, dz), các khoảng `[a, b]` được dựng. */
export interface CurbRun {
  x0: number;
  z0: number;
  dx: number;
  dz: number;
  spans: [number, number][];
  /** độ xiên hai đầu mỗi khoảng (dịch dọc trên mỗi mét ngang) — cắt khít theo mép lối / bục chặn; 0 = vuông */
  cuts?: [number, number][];
}

type Poly = [number, number][];

const clampSlant = (s: number): number => Math.max(-MAX_SLANT, Math.min(MAX_SLANT, s));

/** Độ xiên của đầu gờ nằm dọc cạnh hướng (ex, ez), trên gờ hướng d, pháp tuyến n = (dz, −dx). */
function slantAlong(dx: number, dz: number, ex: number, ez: number): number {
  const nx = dz;
  const nz = -dx;
  const dm = dx * ez - dz * ex;
  if (Math.abs(dm) < 1e-6) return 0;
  return clampSlant(-(nx * ez - nz * ex) / dm);
}

/**
 * Khoảng t ∈ [lo, hi] của đường p0 + d·t nằm hẳn trong đa giác lồi `poly` (mép chung không tính), kèm độ xiên đầu vào / ra
 * theo cạnh cắt (Cyrus–Beck). NaN = đầu bị kẹp bởi chính đoạn [lo, hi] chứ không bởi cạnh.
 */
function clip(poly: Poly, x0: number, z0: number, dx: number, dz: number, lo: number, hi: number): CSpan | null {
  const eps = 1e-3;
  const cx = poly.reduce((s, p) => s + p[0], 0) / poly.length;
  const cz = poly.reduce((s, p) => s + p[1], 0) / poly.length;
  let a = lo;
  let b = hi;
  let sa = NaN;
  let sb = NaN;
  for (let k = 0; k < poly.length; k++) {
    const [px, pz] = poly[k];
    const [qx, qz] = poly[(k + 1) % poly.length];
    const ex = qx - px;
    const ez = qz - pz;
    let mx = ez; // pháp tuyến cạnh, quay ra ngoài
    let mz = -ex;
    const ml = Math.hypot(mx, mz);
    if (ml < 1e-9) continue;
    mx /= ml;
    mz /= ml;
    if (mx * (cx - px) + mz * (cz - pz) > 0) {
      mx = -mx;
      mz = -mz;
    }
    // trong: m·(p − pk) < −eps
    const f0 = mx * (x0 - px) + mz * (z0 - pz);
    const fd = mx * dx + mz * dz;
    if (Math.abs(fd) < 1e-9) {
      if (f0 >= -eps) return null;
      continue;
    }
    const t = (-eps - f0) / fd;
    if (fd < 0) {
      if (t > a) {
        a = t;
        sa = slantAlong(dx, dz, ex, ez);
      }
    } else if (t < b) {
      b = t;
      sb = slantAlong(dx, dz, ex, ez);
    }
    if (a >= b) return null;
  }
  return { a, b, sa, sb };
}

function union(spans: CSpan[]): CSpan[] {
  const s = [...spans].sort((p, q) => p.a - q.a);
  const out: CSpan[] = [];
  for (const sp of s) {
    const last = out[out.length - 1];
    if (last && sp.a <= last.b) {
      if (sp.b > last.b) {
        last.b = sp.b;
        last.sb = sp.sb;
      }
    } else out.push({ ...sp });
  }
  return out;
}

/** `from` trừ các khoảng `cut` (đã gộp): đầu mới của phần còn lại lấy độ xiên của khoảng cắt. */
function subtract(from: CSpan[], cut: CSpan[]): CSpan[] {
  let cur = from;
  for (const c of cut) {
    const next: CSpan[] = [];
    for (const f of cur) {
      if (c.b <= f.a || c.a >= f.b) next.push(f);
      else {
        if (c.a > f.a) next.push({ a: f.a, b: c.a, sa: f.sa, sb: c.sa });
        if (c.b < f.b) next.push({ a: c.b, b: f.b, sa: c.sb, sb: f.sb });
      }
    }
    cur = next;
  }
  return cur;
}

const spansOf = (polys: Poly[], x0: number, z0: number, dx: number, dz: number, lo: number, hi: number): CSpan[] =>
  union(polys.map((p) => clip(p, x0, z0, dx, dz, lo, hi)).filter((s): s is CSpan => s !== null));

const box = (from: [number, number], to: [number, number]): Poly => {
  const x0 = Math.min(from[0], to[0]);
  const x1 = Math.max(from[0], to[0]);
  const z0 = Math.min(from[1], to[1]);
  const z1 = Math.max(from[1], to[1]);
  return [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
};

/** Mặt bằng bậc đá địa hình (`terrain.stairs`): hình chữ nhật dọc trục bậc. */
function stairPolys(spec: SceneSpec): Poly[] {
  if (!spec.terrain.enabled) return [];
  return spec.terrain.stairs.flatMap((s): Poly[] => {
    const len = Math.hypot(s.to[0] - s.from[0], s.to[1] - s.from[1]);
    if (len < 0.01) return [];
    const dx = (s.to[0] - s.from[0]) / len;
    const dz = (s.to[1] - s.from[1]) / len;
    const hx = dz * (s.width / 2);
    const hz = -dx * (s.width / 2);
    return [[[s.from[0] + hx, s.from[1] + hz], [s.to[0] + hx, s.to[1] + hz], [s.to[0] - hx, s.to[1] - hz], [s.from[0] - hx, s.from[1] - hz]]];
  });
}

/** Độ cao (m) mặt tấm phải nổi trên mặt đất để chặn gờ — tấm sát đất (sân, bục bằng đất) không chặn. */
const PAD_RAISE = 0.02;

/**
 * Tấm nền chặn bó vỉa: nền nhà, thềm, dốc trước cửa, thang ngoài… — tấm có chỗ cao hơn mặt đất (ở tâm) quá `PAD_RAISE`.
 * Tấm tròn bỏ qua (đài, mũ nấm — gờ quanh chúng do chỗ khác lo).
 */
export function curbBlockPads(pads: readonly Pad[], groundY: GroundY = () => 0): Pad[] {
  return pads.filter((p) => {
    if (p.round) return false;
    const top = Math.max(p.y, p.ramp?.y1 ?? p.y);
    return top > groundY((p.minX + p.maxX) / 2, (p.minZ + p.maxZ) / 2) + PAD_RAISE;
  });
}

/**
 * Các đường bó vỉa của cảnh: hai mép ngoài mỗi lối (`edge` khác `false`) và mép trong mỗi bục lát `edge: true`. Chừa chỗ: lối
 * khác cắt vào; lối chạy trên sân lát (bục `pave`) cùng gạch — trừ chỗ có chất nền khu (`terrain.floors`) khác màu thì vẫn
 * có gờ; bục: chỗ lối vào, chỗ liền bục lát khác / chất nền. Lối lấy đúng hình được vẽ (`pathQuads` — đầu nối vát / cắt).
 */
export function curbRuns(spec: SceneSpec, pads: readonly Pad[] = []): CurbRun[] {
  const cw = spec.buildingStyle.pathEdge.width;
  if (cw <= 0) return [];
  const paths = spec.paths;
  const quads = pathQuads(paths, spec.buildingStyle.pathLook === 'san');
  const pPolys: (Poly | null)[] = quads.map((q) => (q ? quadCorners(q) : null));
  const pave = spec.terrain.enabled ? spec.terrain.plateaus.filter((p) => p.pave) : [];
  const pavePolys = pave.map((p) => box(p.from, p.to));
  const floorPolys = spec.terrain.enabled ? spec.terrain.floors.map((f) => box(f.from, f.to)) : [];
  // bậc đá + nền nhà / thang: gờ dừng ở chân bậc, mép thềm — không chui vào (L-50 vòng 2)
  const solidPolys = [...stairPolys(spec), ...pads.map((p) => box([p.minX, p.minZ], [p.maxX, p.maxZ]))];
  const runs: CurbRun[] = [];
  type Block = (x0: number, z0: number, dx: number, dz: number, lo: number, hi: number) => CSpan[];
  /** đường gờ từ (x0, z0) hướng (dx, dz), khoảng [lo, hi] với độ xiên hai đầu s0, s1 */
  const line = (x0: number, z0: number, dx: number, dz: number, lo: number, hi: number, s0: number, s1: number, block: Block): void => {
    if (hi - lo < 0.05) return;
    const kept = subtract([{ a: lo, b: hi, sa: s0, sb: s1 }], block(x0, z0, dx, dz, lo, hi)).filter((s) => s.b - s.a > 0.05);
    if (!kept.length) return;
    runs.push({
      x0,
      z0,
      dx,
      dz,
      spans: kept.map((s) => [s.a, s.b]),
      cuts: kept.map((s) => [Number.isNaN(s.sa) ? s0 : s.sa, Number.isNaN(s.sb) ? s1 : s.sb]),
    });
  };
  const segLine = (ax: number, az: number, bx: number, bz: number, block: Block): void => {
    const len = Math.hypot(bx - ax, bz - az);
    if (len < 0.05) return;
    line(ax, az, (bx - ax) / len, (bz - az) / len, 0, len, 0, 0, block);
  };
  quads.forEach((q, i) => {
    if (!q || paths[i].edge === false) return;
    const others = pPolys.filter((p, j): p is Poly => p !== null && j !== i);
    const block: Block = (x0, z0, dx, dz, lo, hi) =>
      union([
        ...spansOf(others, x0, z0, dx, dz, lo, hi),
        ...spansOf(solidPolys, x0, z0, dx, dz, lo, hi),
        ...subtract(spansOf(pavePolys, x0, z0, dx, dz, lo, hi), spansOf(floorPolys, x0, z0, dx, dz, lo, hi)),
      ]);
    for (const s of [-1, 1]) {
      const o = s * (q.hw + cw / 2);
      // gờ chạy giữa hai đường cắt đầu của lối (đầu vát → hai gờ góc nối gặp nhau khít trên đường vát)
      line(q.x0 + q.nx * o, q.z0 + q.nz * o, q.dx, q.dz, q.s0 * o, q.len + q.s1 * o, q.s0, q.s1, block);
    }
  });
  const pathPolys = pPolys.filter((p): p is Poly => p !== null);
  pave.forEach((p, i) => {
    if (!p.edge) return;
    const others = pavePolys.filter((_, j) => j !== i);
    const block: Block = (x0, z0, dx, dz, lo, hi) =>
      union([...spansOf(pathPolys, x0, z0, dx, dz, lo, hi), ...spansOf(solidPolys, x0, z0, dx, dz, lo, hi), ...spansOf(others, x0, z0, dx, dz, lo, hi), ...spansOf(floorPolys, x0, z0, dx, dz, lo, hi)]);
    const x0 = Math.min(p.from[0], p.to[0]) + cw / 2;
    const x1 = Math.max(p.from[0], p.to[0]) - cw / 2;
    const z0 = Math.min(p.from[1], p.to[1]) + cw / 2;
    const z1 = Math.max(p.from[1], p.to[1]) - cw / 2;
    // bốn cạnh nối đầu ở tâm góc: hai gờ gặp nhau thành góc vuông kín (phần chồng ở góc cùng mặt → nâng nhẹ một cạnh)
    segLine(x0 - cw / 2, z0, x1 + cw / 2, z0, block);
    segLine(x0 - cw / 2, z1, x1 + cw / 2, z1, block);
    segLine(x0, z0 + cw / 2, x0, z1 - cw / 2, block);
    segLine(x1, z0 + cw / 2, x1, z1 - cw / 2, block);
  });
  return runs;
}

