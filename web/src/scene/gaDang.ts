/**
 * Dáng gà model (V-20261120-133 — R-NONG-1): logic thuần (không three). `ga.glb` tĩnh không xương → lúc nạp chia đỉnh chân
 * (2 chân, trái / phải theo dấu x) với trọng số theo độ cao (khớp hông ngay dưới bụng → bàn chân cứng); vertex shader
 * (`gaModel.ts`) xoay chân quanh trục ngang tại hông theo pha bước. Dáng cả con (nhấp nhô, lắc, cúi mổ) đặt vào ma trận
 * instance (`Flock` — `nongVat.ts`).
 *
 * Toạ độ: hệ gà (mét, mặt +z sau khi xoay model, chân y 0, tâm ngang ở gốc).
 */
import type { ChickenModel } from './nongSpec';

/** Khớp hông = phần này của chiều cao gà (`ga.glb`: bụng bắt đầu ≈ 0,08 × cao). */
export const HEN_HIP_FRAC = 0.085;
/** Dưới phần này của chiều cao: chân xoay cứng (trọng số 1); từ đây lên hông dịu về 0. */
const HEN_RIGID_FRAC = 0.06;

/** Trọng số chân của một đỉnh: dấu (+1 chân x > 0, −1 chân x < 0) × độ cứng (0 = thân, 1 = bàn chân). */
export function henLegWeight(x: number, y: number, height: number): number {
  const hip = HEN_HIP_FRAC * height;
  const rigid = HEN_RIGID_FRAC * height;
  if (y >= hip) return 0;
  const k = y <= rigid ? 1 : (hip - y) / (hip - rigid);
  return (x >= 0 ? 1 : -1) * k * k * (3 - 2 * k);
}

export interface HenPose {
  /** nhấp nhô (m) */
  lift: number;
  /** lắc quanh trục dọc thân (rad) */
  roll: number;
  /** cúi về trước (rad, dương = cúi mổ) */
  pitch: number;
  /** góc bước chân (rad, chân x > 0; chân kia ngược dấu) */
  leg: number;
}

/**
 * Dáng gà tại pha bước [phase] (rad): [walk] 0…1 (đang đi — dần lên / xuống), [peck] giây đã đứng mổ (0 = không mổ).
 * Mỗi nhịp bước hai lần nhấp nhô (mỗi chân một lần), lắc sang bên chân đang chống.
 */
export function henPose(phase: number, walk: number, peck: number, m: ChickenModel): HenPose {
  const s = Math.sin(phase);
  const dip = peck > 0 ? Math.max(0, Math.sin(peck * 9)) : 0;
  return {
    lift: Math.abs(s) * m.bob * walk,
    roll: s * m.sway * walk,
    pitch: dip * m.peck + walk * 0.06,
    leg: s * m.legSwing * walk,
  };
}
