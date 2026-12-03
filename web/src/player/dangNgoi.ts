/**
 * Dáng ngồi quỳ trên gót của nhân vật người chơi (V-294 — người dùng chọn phương án b2 trong 10 đề án, 2026-12-03): Tĩnh
 * toạ tại chỗ và bồ đoàn (R-DIEU-7, R-VA-4) — hai gối chụm phía trước chạm đệm, mông đặt lên gót, lưng thẳng hơi ngả sau,
 * hai tay chồng trong lòng (tay phải trên). Ghế / đôn / lan can / bàn chơi giữ dáng xếp bằng `NGOI` của `dongTac.ts`.
 * Thuần — không three.
 *
 * Góc theo quy ước của `dongTac.ts` (tay / chân `x` âm = ra trước; thân `x` dương = cúi; tay trái `z` âm = khép), thứ tự
 * Euler XYZ như `mixamoRig.ts`. Riêng cánh tay: `z` là phần **cộng thêm** vào tay buông (`sitDang` cộng `∓haTay`): tay trái
 * dương = dạng ra, tay phải ngược dấu. Bộ số giải từ hướng đùi / ống chân / bàn chân / cánh tay mong muốn (khung nhân vật,
 * số xương model `nhan-vat.glb`) rồi chỉnh theo ảnh chụp; tay chibi ngắn (vai cao ~0,7 m trên mặt ngồi, cả tay ~0,5 m).
 */
import type { Euler3, Joint, Pose } from './dongTac';

export interface DangNgoi {
  /** tâm khớp háng cách mặt ngồi (m, khung model đã co giãn — như `SIT_SEAT_PLAYER`) */
  ghe: number;
  /** góc khớp (rad); thiếu = 0. Cánh tay: `z` tính từ tay buông */
  j: Partial<Record<Joint, Euler3>>;
  /** tay nào nhấp nhô theo thở (mặc định cả hai; ngực / vai / đầu luôn thở) — tay chống đất thì không */
  thoTay?: { L: boolean; R: boolean };
}

/** Quỳ ngồi trên gót, lưng hơi ngả sau, hai tay chồng trong lòng (V-294 b2). */
export const QUY_NGOI: DangNgoi = {
  ghe: 0.2,
  j: {
    spine: [-0.05, 0, 0], chest: [-0.02, 0, 0], upperChest: [0, 0, 0], neck: [0.04, 0, 0], head: [0.05, 0, 0],
    upLegL: [-0.85, -0.28, 0.21], legL: [2.39, 0, 0], footL: [1.36, -0.38, 0.34],
    upLegR: [-0.85, 0.28, -0.21], legR: [2.39, 0, 0], footR: [1.36, 0.38, -0.34],
    armL: [-0.59, -1.08, -0.34], foreL: [-0.5, -0.38, -0.1], handL: [0.2, 0, 0],
    armR: [-0.56, 1, 0.31], foreR: [-0.61, 0.45, 0.14], handR: [0.1, 0, 0],
  },
};

const ZERO: Euler3 = [0, 0, 0];

/** dáng ngồi theo phương án [d] (V-294): góc từ bảng, cánh tay đổi độ dạng sang góc khớp, cổ / đầu giữ hướng nhìn; thở nhẹ */
export function sitDang(j: Record<Joint, Euler3>, d: DangNgoi, haTay: number, br: number, w: number): void {
  for (const k of Object.keys(j) as Joint[]) {
    const e = d.j[k] ?? ZERO;
    if (k === 'armL' || k === 'armR') {
      const s = k === 'armL' ? 1 : -1;
      const tho = (k === 'armL' ? d.thoTay?.L : d.thoTay?.R) ?? true;
      mixTo(j[k], [e[0], e[1], e[2] + s * (-haTay + (tho ? br * 0.4 : 0))], w);
    } else if (k === 'neck' || k === 'head') {
      mixX(j[k], e[0], w);
      j[k][1] += e[1] * w;
      j[k][2] += (e[2] - j[k][2]) * w;
    } else mixTo(j[k], e, w);
  }
  j.spine[0] -= br * 0.3 * w;
  j.chest[0] -= br * 0.5 * w;
  j.upperChest[0] -= br * w;
  j.head[0] += br * 0.3 * w;
}

/** trộn góc khớp [e] về [to] theo trọng số [w] (tại chỗ) */
function mixTo(e: Euler3, to: Euler3, w: number): void {
  for (let i = 0; i < 3; i++) e[i] += (to[i] - e[i]) * w;
}

/** trộn riêng trục `x` (cúi) */
function mixX(e: Euler3, x: number, w: number): void {
  e[0] += (x - e[0]) * w;
}

/**
 * Quỳ một gối (rắc mồi cho cá — V-326): chân trái co phía trước (đùi ngang, ống chân đứng, bàn chân phẳng), gối phải chạm đất (đùi
 * gần đứng, ống chân nằm ra sau, mũi chân chống). `tiLe` = cao khớp háng khi quỳ / khi đứng (≈ ống chân / cả chân).
 */
export const QUY_MOT_GOI = {
  tiLe: 0.55,
  j: {
    upLegL: [-1.45, 0, 0.06],
    legL: [1.45, 0, 0],
    footL: [0, 0, 0],
    upLegR: [0.12, 0, -0.06],
    legR: [1.55, 0, 0],
    footR: [0.5, 0, 0],
  } as Partial<Record<Joint, Euler3>>,
};

/** trộn chân quỳ một gối vào [pose] theo [w], hạ thân theo cao háng [hipY] của model */
export function quyMotGoi(pose: Pose, w: number, hipY: number): void {
  if (!(w > 0)) return;
  for (const [k, e] of Object.entries(QUY_MOT_GOI.j) as [Joint, Euler3][]) mixTo(pose.j[k], e, w);
  pose.lift -= hipY * (1 - QUY_MOT_GOI.tiLe) * w;
}
