/**
 * Chân bò con bước (V-20261120-129 — R-NONG-1): `bo-con.glb` tĩnh không xương → lúc nạp chia đỉnh chân thành 4 chân
 * (trước / sau × trái / phải) theo móng chạm đất, gán mỗi đỉnh chân một trọng số theo độ cao (khớp hông dưới bụng → móng
 * cứng); vertex shader (`nongVat.ts`) xoay chân quanh trục ngang tại khớp hông theo pha bước. Thuần (không three).
 *
 * Toạ độ: hệ bò (mét, mặt +z, chân y 0, tâm ngang ở gốc). Thứ tự chân: 0 trước-trái, 1 trước-phải, 2 sau-trái, 3 sau-phải
 * (trái = −x khi nhìn theo +z… quy ước chỉ cần nhất quán). Cặp chéo 0 + 3 đồng pha (dấu +1), cặp 1 + 2 ngược (−1).
 */

/** Khớp hông = phần này của chiều cao bò (dưới bụng). */
export const HIP_FRAC = 0.2;
/** Móng: đỉnh thấp hơn phần này của chiều cao. */
const FOOT_FRAC = 0.04;
/** Phần dưới của chân xoay cứng (trọng số 1); trên đó dịu dần về 0 ở khớp hông. */
const RIGID = 0.6;

export interface LegRig {
  hip: number;
  /** tâm móng [x, z] + bán kính ngang của từng chân (0…3) */
  feet: { x: number; z: number; r: number }[];
}

/** Dấu pha của từng chân: cặp chéo trước-trái + sau-phải +1, hai chân kia −1. */
export const LEG_SIGN = [1, -1, -1, 1] as const;

/** Tìm 4 móng từ đỉnh [pos] (x, y, z liền nhau) cao [height]; thiếu chân nào → `null`. */
export function legRig(pos: ArrayLike<number>, height: number): LegRig | null {
  const foot = FOOT_FRAC * height;
  const low: [number, number][] = [];
  for (let i = 0; i < pos.length; i += 3) if (pos[i + 1] < foot) low.push([pos[i], pos[i + 2]]);
  if (!low.length) return null;
  const zs = low.map(([, z]) => z);
  const midZ = (Math.min(...zs) + Math.max(...zs)) / 2;
  const groups: [number, number][][] = [[], [], [], []];
  for (const p of low) groups[(p[1] > midZ ? 0 : 2) + (p[0] < 0 ? 0 : 1)].push(p);
  if (groups.some((g) => g.length < 3)) return null;
  const feet = groups.map((g) => {
    const x = g.reduce((t, p) => t + p[0], 0) / g.length;
    const z = g.reduce((t, p) => t + p[1], 0) / g.length;
    return { x, z, r: Math.max(...g.map((p) => Math.hypot(p[0] - x, p[1] - z))) };
  });
  return { hip: HIP_FRAC * height, feet };
}

/**
 * Chân của một đỉnh (0…3) + trọng số (0 = thân, 1 = xoay đủ góc), hoặc `null` nếu không thuộc chân: dưới khớp hông và
 * nằm trong cột chân (bán kính móng + 0,025 m — chân hơi loe lên trên, không tới bầu vú giữa hai chân sau).
 */
export function legOf(rig: LegRig, x: number, y: number, z: number): { leg: number; w: number } | null {
  if (y >= rig.hip) return null;
  let best = -1;
  let bd = Infinity;
  rig.feet.forEach((f, i) => {
    const d = Math.hypot(x - f.x, z - f.z);
    if (d <= f.r + 0.025 && d < bd) {
      bd = d;
      best = i;
    }
  });
  if (best < 0) return null;
  const k = Math.min(1, Math.max(0, (rig.hip - y) / (rig.hip * (1 - RIGID))));
  return { leg: best, w: k * k * (3 - 2 * k) };
}

/**
 * Thuộc tính đỉnh cho shader: mỗi đỉnh 2 số [dấu pha × trọng số, z khớp hông của chân] (đỉnh thân: [0, 0]).
 */
export function legAttribute(rig: LegRig, pos: ArrayLike<number>): Float32Array {
  const out = new Float32Array((pos.length / 3) * 2);
  for (let i = 0, j = 0; i < pos.length; i += 3, j += 2) {
    const l = legOf(rig, pos[i], pos[i + 1], pos[i + 2]);
    if (!l) continue;
    out[j] = LEG_SIGN[l.leg] * l.w;
    out[j + 1] = rig.feet[l.leg].z;
  }
  return out;
}
