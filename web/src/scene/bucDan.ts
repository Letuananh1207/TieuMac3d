/**
 * Bục đàn (`props[].kind = 'buc-dan'`, R-NPC-9): số đo bục + đàn cổ tranh + chỗ nhạc công ngồi. Thuần (không three) —
 * `vat_dan_tranh.ts` dựng hình, `danTranh.ts` (gốc) đặt nhạc công + tiếng đàn, test đọc cùng số.
 * Toạ độ cục bộ: gốc ở tâm bục, mặt trước (phía khán giả) +z — `rotY` 180 thì nhìn về −z.
 */
import { rotateXZ, type PropSpec } from './spec';

/** Bục gỗ thấp kiểu sân diễn nhỏ: rộng (x) × sâu (z) × cao (m). */
export const BUC_DAN = { w: 3.4, d: 2.6, h: 0.4 } as const;

/**
 * Đàn cổ tranh 21 dây: dài (x), rộng (z), tâm đàn (`x`, `z` cục bộ), mặt đàn cao hơn sàn bục (m). Như người đàn thật (V-289):
 * đầu gảy (nhạc sơn phải, nhạn gần) ở **bên phải nhạc công** (−x khi nhìn +z) và đàn lệch sang trái (`x` dương) để vùng gảy
 * ngay trước tay phải; đàn sát người (`z`) để tay chibi chạm dây (không lơ lửng).
 */
export const DAN_TRANH = { len: 1.7, wide: 0.36, x: 0.2, z: -0.05, top: 0.42, strings: 21 } as const;

/** Nhạc sơn đầu gảy (x cục bộ của đàn — bên phải nhạc công) và đầu trục lên dây. */
export const DAN_SON = { phai: -(DAN_TRANH.len / 2 - 0.16), trai: DAN_TRANH.len / 2 - 0.2 } as const;

/** Nhạn của dây [i] (0 = dây trầm sát người … 20 = dây cao xa người): x cục bộ của đàn — xếp chéo, dây cao gần đầu gảy. */
export const danNhanX = (i: number): number => DAN_SON.phai + 0.62 - (0.42 * i) / (DAN_TRANH.strings - 1);

/** Chỗ nhạc công ngồi sau đàn (z cục bộ) — mặt nhìn +z, đàn nằm ngang trước mặt. */
export const DAN_SEAT_Z = -0.55;

export interface DanSeat {
  x: number;
  z: number;
  /** độ cao mặt bục (m) — nhạc công ngồi ở đây */
  y: number;
  /** hướng nhìn (độ), như `rotY` của bục */
  rotY: number;
}

/** Chỗ ngồi của nhạc công trên bục `p` (đã tính `scale`, `rotY`); `groundY` = mặt đất tại tâm bục khi bục không có `y`. */
export function bucDanSeat(p: PropSpec, groundY: (x: number, z: number) => number): DanSeat {
  const s = p.scale ?? 1;
  const rot = p.rotY ?? 0;
  const [dx, dz] = rotateXZ(0, DAN_SEAT_Z * s, rot);
  const base = p.y ?? groundY(p.x, p.z);
  return { x: p.x + dx, z: p.z + dz, y: (Number.isFinite(base) ? base : 0) + BUC_DAN.h * s, rotY: rot };
}

/** Các bục đàn trong danh sách vật. */
export const bucDanList = (props: readonly PropSpec[]): PropSpec[] => props.filter((p) => p.kind === 'buc-dan');
