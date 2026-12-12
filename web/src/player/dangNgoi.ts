/**
 * Dáng chân riêng của nhân vật người chơi (xương Mixamo `nhan-vat.glb`): ngồi khoanh chân mọi chỗ ngồi (V-357) và quỳ một gối
 * rắc mồi cho cá (R-AO-1, V-326). Thuần — không three.
 *
 * Góc theo quy ước của `dongTac.ts`, thứ tự Euler XYZ như `mixamoRig.ts`.
 */
import type { ChanNgoi, Euler3, Joint, Pose } from './dongTac';

/**
 * Ngồi khoanh chân (xếp bằng — V-357, người dùng 2026-12-11: thay dáng quỳ trên gót V-294) cho mọi chỗ ngồi của người chơi —
 * Tĩnh toạ, bồ đoàn, đệm, ghế, đôn, bàn chơi (R-DIEU-7, R-VA-4, R-NGOI-1). Chân chibi ngắn (đùi ≈ ống chân ≈ 0,21 m) nên
 * `NGOI` chung (gối chĩa ngang, cổ chân lùi dưới mông) làm gối cắm xuống mặt ngồi; bộ này giải ngược từ vị trí mong muốn
 * (khung nhân vật, háng cao 0,07 m trên mặt ngồi như `SIT_SEAT_PLAYER`): gối ra hai bên – trước, sát mặt ngồi (≈ 0,045 m);
 * cẳng chân vào giữa, hai cổ chân gặp nhau ở đường giữa trước bụng — trái trên (cao 0,085, trước 0,24), phải dưới (0,045,
 * 0,17); bàn chân dựng trên mép ngoài, mũi chỉ vào trong (dưới gối bên kia), lòng bàn chân quay về bụng. Góc đùi lớn vì
 * đùi chĩa ra trước còn khớp gối phải gập theo phương ngang (xoay đùi gần 90°). Tay chibi ngắn (vai cao ~0,66 m, cả tay
 * ~0,4 m) nên bàn tay khép vào trước bụng, đặt trong lòng trên hai cổ chân (cổ tay ≈ ±0,12; 0,31; 0,19). Thân (V-358 — người
 * dùng 2026-12-12: dáng cũ `NGOI` cúi quá): lưng gần thẳng, hông ngả rất nhẹ ra sau cho trọng tâm trên mông, ngực trên mở, đầu
 * nhìn thẳng — hông → cổ ≈ −2° (thẳng đứng; `NGOI` +7°), hướng nhìn cúi ≈ 3° (`NGOI` 23°). NPC giữ `NGOI`.
 */
export const KHOANH_CHAN: ChanNgoi = {
  upLegL: [-0.49, 1.91, -0.93], legL: [1.68, 0, 0], footL: [1.35, 0.15, 0.2],
  upLegR: [0.32, -1.84, 1.71], legR: [1.98, 0, 0], footR: [1.05, 0.1, -0.15],
  tay: { arm: [-0.17, -0.09, -0.47], fore: [0.31, 0.28, 0] },
  than: { hong: -0.02, cui: 0.07, nguc: 0.02, vai: -0.03, co: 0.02, dau: 0.04 },
};

/** trộn góc khớp [e] về [to] theo trọng số [w] (tại chỗ) */
function mixTo(e: Euler3, to: Euler3, w: number): void {
  for (let i = 0; i < 3; i++) e[i] += (to[i] - e[i]) * w;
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
