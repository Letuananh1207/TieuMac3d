/**
 * Đưa Cá Về Hang (R-TRO-10, V-262): 3 hang đá ở đáy (chỗ như ảnh mẫu v2 `TroCungNgoc-dua-ca-ve-hang-v2-ngang.png` thu nửa —
 * V-268), mỗi hang một bảng nghĩa trên cửa; cá mang chữ bơi ngang từ trái sang phải, kéo thả vào hang. Thuần (vị trí là hàm của thời
 * gian), không DOM.
 */
import { KHUNG_W } from './cauCa';

/** Miệng 3 hang (khung 844 × 390) — chỗ thả cá. */
export const HANG = [
  { x: 150, y: 320 },
  { x: 422.5, y: 317 },
  { x: 707.5, y: 320 },
] as const;
/** Bảng nhãn trên cửa hang (tâm — bảng trống trong nền). */
export const NHAN_HANG = [
  { x: 150.5, y: 277.5 },
  { x: 426.5, y: 274 },
  { x: 707.5, y: 273 },
] as const;
/** Thả cá cách tâm miệng hang dưới chừng này thì tính là vào hang đó. */
export const TAM_THA = 85;

/** Làn bơi của cá (tâm y) và hai đầu làn. */
export const CA_Y = 205;
export const CA_X0 = -70;
export const CA_X1 = KHUNG_W + 70;

/** Giây để cá bơi hết làn ở màn [man] (R-TRO-10): 9 s ở màn 1, nhanh dần tới 5 s từ màn 60. */
export function giayMoiCa(man: number): number {
  const m = Math.min(60, Math.max(1, man));
  return 9 - ((m - 1) * 4) / 59;
}

/** Tâm cá sau [s] giây bơi (chưa tới mép phải). */
export function viTriCaBoi(s: number, man: number): { x: number; y: number } {
  return { x: CA_X0 + ((CA_X1 - CA_X0) * s) / giayMoiCa(man), y: CA_Y + Math.sin(s * 2) * 6 };
}

/** Cá bơi hết làn (lỡ — R-TRO-10)? */
export const caHetLan = (s: number, man: number): boolean => s >= giayMoiCa(man);

/** Hang có miệng gần điểm thả (x, y) nhất trong tầm `TAM_THA`; không → `null`. */
export function hangTaiDiem(x: number, y: number): number | null {
  let best: number | null = null;
  let bd = TAM_THA;
  HANG.forEach((h, i) => {
    const d = Math.hypot(x - h.x, y - h.y);
    if (d < bd) {
      bd = d;
      best = i;
    }
  });
  return best;
}
