/**
 * Cho cá ăn ở Mặc Trì Thuỷ Tạ (R-AO-1, V-317) — luật thuần (không three, không DOM): tầm nút nổi "Cho cá ăn", nhịp rắc mồi, thời gian
 * đàn cá tụ lại đớp mồi, vòng bơi của đàn cá trong ao. Mồi miễn phí, không giới hạn, không đụng ví (chờ người dùng quyết).
 */

/** Tầm hiện nút "Cho cá ăn" (m) quanh chỗ đứng cho cá; lệch cao quá `TANG_CA` m = khác tầng. */
export const TAM_CHO_CA = 1.2;
const TANG_CA = 1;
/** Số lần rắc mỗi lần bấm. */
export const SO_LAN_RAC = 2;
/** Cá tụ quanh mồi bao lâu (giây) kể từ lần rắc cuối. */
export const CA_TU = 8;
/** Số cá chép trong ao. */
export const SO_CA = 8;

export interface ChoCaSpot {
  x: number;
  y?: number;
  z: number;
}

/** Chỗ cho cá gần nhất trong tầm, cùng tầng; không có → null. */
export function choCaGan<T extends ChoCaSpot>(spots: readonly T[], x: number, z: number, y?: number): T | null {
  let best: T | null = null;
  let d0 = TAM_CHO_CA;
  for (const s of spots) {
    if (y !== undefined && s.y !== undefined && Math.abs(s.y - y) > TANG_CA) continue;
    const d = Math.hypot(s.x - x, s.z - z);
    if (d < d0) {
      best = s;
      d0 = d;
    }
  }
  return best;
}

/** Trạng thái: đang rắc (chờ diễn xong) · giây còn lại cá tụ. */
export interface ChoCaState {
  rac: boolean;
  tu: number;
}

export const choCaMoi = (): ChoCaState => ({ rac: false, tu: 0 });

/** Bấm "Cho cá ăn": đang rắc thì bỏ qua (null); không thì bắt đầu rắc. Miễn phí, không giới hạn. */
export const batDauRac = (s: ChoCaState): ChoCaState | null => (s.rac ? null : { ...s, rac: true });

/** Một nắm mồi chạm mặt nước: cá tụ lại tính lại từ đầu. */
export const roiMoi = (s: ChoCaState): ChoCaState => ({ ...s, tu: CA_TU });

/** Rắc xong (diễn hết, hoặc bị điều khiển cắt ngang): nút hiện lại. */
export const racXong = (s: ChoCaState): ChoCaState => ({ ...s, rac: false });

export const troiGio = (s: ChoCaState, dt: number): ChoCaState => ({ ...s, tu: Math.max(0, s.tu - dt) });

/** Đàn cá đang tụ quanh mồi. */
export const caDangTu = (s: ChoCaState): boolean => s.tu > 0;

/** Nút "Cho cá ăn" hiện khi: có chỗ trong tầm, không bận (ngồi / thoại / bay / bảng), không đang rắc. */
export const nutChoCa = (s: ChoCaState, coCho: boolean, ban: boolean): boolean => coCho && !ban && !s.rac;

/**
 * Vòng bơi của đàn cá trong ao chữ nhật (tâm, rộng x, sâu z): tròn lớn nhất lọt trong ao (lùi mép `le` m), tâm lùi từ chỗ mồi `lure`
 * vào lòng ao theo hướng `vao` (vectơ đơn vị — hướng người cho cá nhìn) 0,85 bán kính, kẹp trong ao: mồi nằm trong vòng, đàn cá không
 * bơi dưới sàn thuỷ tạ.
 */
export function vongCa(ao: { x: number; z: number; w: number; d: number }, lure: { x: number; z: number }, vao: { x: number; z: number }, le = 0.8): { x: number; z: number; r: number } {
  const r = Math.min(ao.w, ao.d) / 2 - le;
  const hx = ao.w / 2 - le - r;
  const hz = ao.d / 2 - le - r;
  const cl = (v: number, c: number, h: number): number => Math.min(c + h, Math.max(c - h, v));
  return { x: cl(lure.x + vao.x * r * 0.85, ao.x, hx), z: cl(lure.z + vao.z * r * 0.85, ao.z, hz), r };
}
