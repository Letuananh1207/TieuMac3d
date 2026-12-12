import type { PathSpec } from './spec';

/**
 * Chỗ nối các lối lát (L-50): mỗi lối là một tứ giác "dải" — hai mép song song với trục, hai đầu là đường cắt có thể xiên.
 * Đầu lối chạm lối khác được cắt cho liền một mặt thay vì để hai đầu vuông chồng nhau thành răng cưa:
 * - **góc** (đầu lối này và đầu lối kia cùng gần giao điểm hai trục — chữ L, khúc gấp): cả hai dời đầu về giao điểm, cắt
 *   theo đường phân giác (ghép vát như khung tranh);
 * - **chữ T** (đầu lối đâm vào thân lối khác): cắt đầu song song với trục lối kia — lát gạch sân (`pave`, cùng một ảnh) thì tới
 *   trục lối kia (chồng một nửa, không lộ khe khi đất dốc), phiến đá riêng (`phien`) thì dừng đúng mép lối kia (không chồng vân);
 * - đầu tự do: vuông như cũ.
 * Thuần, không three.js — `paths.ts` dựng mặt + bó vỉa từ đây; test `pathJoints.test.ts`, `duongChong.test.ts`.
 */

/** Dải lối đã xử lý chỗ nối. Điểm của dải: `p0 + d·t + n·o`, o ∈ [−hw, hw]; đầu đầu ở t = s0·o, đầu cuối ở t = len + s1·o. */
export interface PathQuad {
  x0: number;
  z0: number;
  /** hướng dọc (đơn vị) */
  dx: number;
  dz: number;
  /** pháp tuyến ngang (đơn vị) = (dz, −dx) */
  nx: number;
  nz: number;
  len: number;
  hw: number;
  /** độ xiên hai đầu: dịch dọc trên mỗi mét ngang */
  s0: number;
  s1: number;
}

/** Độ xiên tối đa của một đầu cắt (đường cắt lệch ≤ ~76° so với đầu vuông) — xiên hơn thì mép nhọn quá dài. */
export const MAX_SLANT = 4;
/** Dung sai (m) coi một điểm là chạm lối kia. */
const TOUCH = 0.05;
/** Góc nhỏ nhất (độ) giữa hai thân lối ở góc nối để ghép vát (nhọn hơn → mép vát quá dài, để đầu vuông). */
const MIN_CORNER_DEG = 60;

const cross = (ax: number, az: number, bx: number, bz: number): number => ax * bz - az * bx;

/** Điểm trên dải lối (t dọc, o ngang). */
export function quadPoint(q: PathQuad, t: number, o: number): [number, number] {
  return [q.x0 + q.dx * t + q.nx * o, q.z0 + q.dz * t + q.nz * o];
}

/** Bốn góc của dải, theo vòng: đầu-trái, cuối-trái, cuối-phải, đầu-phải (trái = o âm). */
export function quadCorners(q: PathQuad): [number, number][] {
  return [
    quadPoint(q, q.s0 * -q.hw, -q.hw),
    quadPoint(q, q.len + q.s1 * -q.hw, -q.hw),
    quadPoint(q, q.len + q.s1 * q.hw, q.hw),
    quadPoint(q, q.s0 * q.hw, q.hw),
  ];
}

/** Độ xiên của một đầu cắt có hướng (mx, mz) trên dải có hướng d, pháp tuyến n: t = −o·(n×m)/(d×m). */
function slantOf(dx: number, dz: number, nx: number, nz: number, mx: number, mz: number): number {
  const dm = cross(dx, dz, mx, mz);
  if (Math.abs(dm) < 1e-6) return 0;
  const s = -cross(nx, nz, mx, mz) / dm;
  return Math.max(-MAX_SLANT, Math.min(MAX_SLANT, s));
}

interface Axis {
  ax: number;
  az: number;
  dx: number;
  dz: number;
  len: number;
  hw: number;
}

const axisOf = (p: PathSpec): Axis | null => {
  const len = Math.hypot(p.to[0] - p.from[0], p.to[1] - p.from[1]);
  if (len < 0.01) return null;
  return { ax: p.from[0], az: p.from[1], dx: (p.to[0] - p.from[0]) / len, dz: (p.to[1] - p.from[1]) / len, len, hw: p.width / 2 };
};

/** Giao điểm hai trục (đường thẳng vô hạn): tham số trên trục a, trục b; null khi gần song song. */
function meet(a: Axis, b: Axis): [number, number] | null {
  const den = cross(a.dx, a.dz, b.dx, b.dz);
  if (Math.abs(den) < 0.05) return null; // < ~3°
  const wx = b.ax - a.ax;
  const wz = b.az - a.az;
  return [cross(wx, wz, b.dx, b.dz) / den, cross(wx, wz, a.dx, a.dz) / den];
}

/** Giao điểm đường (p + d·s) với đường (q + e·r); null khi song song. */
function lineMeet(px: number, pz: number, dx: number, dz: number, qx: number, qz: number, ex: number, ez: number): [number, number] | null {
  const den = cross(dx, dz, ex, ez);
  if (Math.abs(den) < 1e-6) return null;
  const s = cross(qx - px, qz - pz, ex, ez) / den;
  return [px + dx * s, pz + dz * s];
}

interface Cut {
  px: number;
  pz: number;
  dir: [number, number];
}

/**
 * Đường ghép vát góc nối hai lối: qua giao điểm hai mép trong và giao điểm hai mép ngoài (hai lối khác bề rộng vẫn khít).
 * `ub`, `ua`: hướng từ chỗ nối vào thân lối b, lối a.
 */
function miter(a: Axis, b: Axis, ub: [number, number], ua: [number, number]): Cut | null {
  const sa = Math.sign(a.dz * ub[0] - a.dx * ub[1]) || 1; // mép trong của a: phía thân b
  const sb = Math.sign(b.dz * ua[0] - b.dx * ua[1]) || 1;
  const side = (x: Axis, s: number): [number, number] => [x.ax + x.dz * s * x.hw, x.az - x.dx * s * x.hw];
  const [aix, aiz] = side(a, sa);
  const [bix, biz] = side(b, sb);
  const [aox, aoz] = side(a, -sa);
  const [box, boz] = side(b, -sb);
  const inner = lineMeet(aix, aiz, a.dx, a.dz, bix, biz, b.dx, b.dz);
  const outer = lineMeet(aox, aoz, a.dx, a.dz, box, boz, b.dx, b.dz);
  if (!inner || !outer) return null;
  const l = Math.hypot(outer[0] - inner[0], outer[1] - inner[1]);
  if (l < 1e-3) return null;
  return { px: inner[0], pz: inner[1], dir: [(outer[0] - inner[0]) / l, (outer[1] - inner[1]) / l] };
}

/** Tham số trên trục lối nơi trục cắt đường `cut`. */
function alongCut(a: Axis, cut: Cut): number {
  return cross(cut.px - a.ax, cut.pz - a.az, cut.dir[0], cut.dir[1]) / cross(a.dx, a.dz, cut.dir[0], cut.dir[1]);
}

/** Điểm (x, z) nằm trong thân lối (hình chữ nhật gốc) nới `pad` m. */
function insideAxis(a: Axis, x: number, z: number, pad: number): boolean {
  const u = (x - a.ax) * a.dx + (z - a.az) * a.dz;
  const v = (x - a.ax) * a.dz - (z - a.az) * a.dx;
  return u >= -pad && u <= a.len + pad && Math.abs(v) <= a.hw + pad;
}

/** Một đầu lối sau xử lý: tham số trên trục gốc (0 = from, len = to) + hướng đường cắt (null = vuông góc trục). */
interface End {
  t: number;
  cut: [number, number] | null;
}

/**
 * Dải các lối sau khi xử lý chỗ nối. `pave`: lát gạch sân (cùng ảnh, UV theo toạ độ cảnh) — đầu chữ T kéo tới trục lối kia;
 * không thì dừng ở mép lối kia. Lối dài < 1 cm → null.
 */
export function pathQuads(paths: PathSpec[], pave: boolean): (PathQuad | null)[] {
  const axes = paths.map(axisOf);
  const ends: [End, End][] = axes.map((a) => [{ t: 0, cut: null }, { t: a?.len ?? 0, cut: null }]);
  const used = axes.map(() => [false, false]);
  const endPt = (a: Axis, k: number): [number, number] => (k === 0 ? [a.ax, a.az] : [a.ax + a.dx * a.len, a.az + a.dz * a.len]);
  /** hướng từ đầu k vào thân lối */
  const inward = (a: Axis, k: number): [number, number] => (k === 0 ? [a.dx, a.dz] : [-a.dx, -a.dz]);

  // 1) góc: hai đầu cùng gần giao điểm hai trục
  axes.forEach((a, i) => {
    if (!a) return;
    for (let k = 0; k < 2; k++) {
      if (used[i][k]) continue;
      for (let j = i + 1; j < axes.length && !used[i][k]; j++) {
        const b = axes[j];
        if (!b) continue;
        const m = meet(a, b);
        for (let l = 0; l < 2; l++) {
          if (used[j][l]) continue;
          const [ex, ez] = endPt(a, k);
          const [fx, fz] = endPt(b, l);
          const ua = inward(a, k);
          const ub = inward(b, l);
          let cut: Cut | null;
          if (!m) {
            // gần thẳng hàng (lệch < ~3°): chỉ nối khi hai đầu trùng nhau và nối tiếp (không chồng ngược) — cắt vuông trục chung
            if (Math.hypot(ex - fx, ez - fz) > TOUCH || ua[0] * ub[0] + ua[1] * ub[1] > -0.9) continue;
            const wx = ua[0] - ub[0];
            const wz = ua[1] - ub[1];
            const wl = Math.hypot(wx, wz);
            cut = { px: (ex + fx) / 2, pz: (ez + fz) / 2, dir: [wz / wl, -wx / wl] };
          } else {
            const [ta, tb] = m;
            const X = [a.ax + a.dx * ta, a.az + a.dz * ta];
            if (Math.hypot(ex - X[0], ez - X[1]) > b.hw + TOUCH || Math.hypot(fx - X[0], fz - X[1]) > a.hw + TOUCH) continue;
            // giao điểm phải nằm gần đầu (không lùi quá nửa thân lối)
            if (Math.abs(ta - (k === 0 ? 0 : a.len)) > a.len / 2 || Math.abs(tb - (l === 0 ? 0 : b.len)) > b.len / 2) continue;
            const angle = (Math.acos(Math.max(-1, Math.min(1, ua[0] * ub[0] + ua[1] * ub[1]))) * 180) / Math.PI;
            if (angle < MIN_CORNER_DEG) continue;
            cut = miter(a, b, ub, ua);
          }
          if (!cut) continue;
          ends[i][k] = { t: alongCut(a, cut), cut: cut.dir };
          ends[j][l] = { t: alongCut(b, cut), cut: cut.dir };
          used[i][k] = true;
          used[j][l] = true;
          break;
        }
      }
    }
  });

  // 2) chữ T: đầu lối nằm trong thân lối khác
  axes.forEach((a, i) => {
    if (!a) return;
    for (let k = 0; k < 2; k++) {
      if (used[i][k]) continue;
      const [ex, ez] = endPt(a, k);
      for (let j = 0; j < axes.length; j++) {
        const b = axes[j];
        if (!b || j === i || !insideAxis(b, ex, ez, TOUCH)) continue;
        const m = meet(a, b);
        if (!m) continue;
        const [ta, tb] = m;
        if (tb < 0 || tb > b.len) continue;
        // mép lối kia phía thân lối này: lùi từ trục lối kia một nửa bề rộng (đo dọc trục lối này, về phía thân)
        const sinA = Math.abs(cross(a.dx, a.dz, b.dx, b.dz));
        const back = pave ? 0 : b.hw / sinA;
        const t = ta + (k === 0 ? back : -back);
        // không cắt cụt quá: đầu mới vẫn nằm trong thân lối này
        if (t <= 0.05 && k === 1) continue;
        if (t >= a.len - 0.05 && k === 0) continue;
        ends[i][k] = { t, cut: [b.dx, b.dz] };
        used[i][k] = true;
        break;
      }
    }
  });

  return axes.map((a, i) => {
    if (!a) return null;
    const nx = a.dz;
    const nz = -a.dx;
    const [e0, e1] = ends[i];
    const x0 = a.ax + a.dx * e0.t;
    const z0 = a.az + a.dz * e0.t;
    const len = e1.t - e0.t;
    if (len < 0.01) return null;
    let s0 = e0.cut ? slantOf(a.dx, a.dz, nx, nz, e0.cut[0], e0.cut[1]) : 0;
    let s1 = e1.cut ? slantOf(a.dx, a.dz, nx, nz, e1.cut[0], e1.cut[1]) : 0;
    // hai đầu xiên không được chéo nhau (lối ngắn): giữ mỗi mép dài ≥ 0,2 m
    const spare = (len - 0.2) / a.hw;
    if (Math.abs(s0 - s1) > spare) {
      const k = Math.max(0, spare) / Math.abs(s0 - s1);
      s0 *= k;
      s1 *= k;
    }
    return { x0, z0, dx: a.dx, dz: a.dz, nx, nz, len, hw: a.hw, s0, s1 };
  });
}

/** Điểm (x, z) nằm hẳn trong dải (lùi vào `inset` m khỏi mọi mép). */
export function insideQuad(q: PathQuad, x: number, z: number, inset = 0): boolean {
  const rx = x - q.x0;
  const rz = z - q.z0;
  const o = rx * q.nx + rz * q.nz;
  const t = rx * q.dx + rz * q.dz;
  if (Math.abs(o) > q.hw - inset) return false;
  // hai đầu xiên: khoảng cách tới đường cắt đo theo pháp tuyến của nó
  const k0 = Math.hypot(1, q.s0);
  const k1 = Math.hypot(1, q.s1);
  return (t - q.s0 * o) / k0 > inset && (q.len + q.s1 * o - t) / k1 > inset;
}
