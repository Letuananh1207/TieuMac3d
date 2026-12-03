/**
 * Dáng nhạc công gảy đàn cổ tranh như người thật (R-NPC-9, V-289) — nhân vật xương Mixamo (`mixamoCharacter.ts`). Thuần
 * (không three). Đầu vào `GayDan` (`zones/nhacCong.ts` tính từ bản nhạc):
 * - **tay phải** gảy ở bên phải nhạn: lướt theo dây của nốt (dây trầm sát người, dây cao xa người + lệch phải), hạ xuống dây
 *   trước tiếng gảy, cổ tay hất qua dây đúng lúc gảy rồi nhấc lên mềm (ease) — biên độ nhỏ, nốt sát nhau (vuốt) thì sát dây;
 * - **tay trái** đặt bên trái nhạn, theo sau tay phải; nhấn dây rồi rung (vibrato) sau tiếng gảy của nốt ngân;
 * - **thân** hơi đổ về đàn, lắc nhẹ theo câu, xoay khẽ về phía tay phải; nốt mạnh nhún vai;
 * - **đầu** cúi nhìn chỗ tay gảy; ngước lên (`nhin`) nhìn khán giả / người chơi (`nhinGoc`), nghiêng nhẹ.
 * Góc tay dò trên model `cam-nu` để đốt ngón chạm mặt dây (đàn `scene/bucDan.ts`: tâm cách chỗ ngồi 0,5 m, dây cao ≈ 0,45 m):
 * không xuyên đàn, không lơ lửng; tay chỉ ra trước thấp (không lộ lòng tay áo), không lên đầu / cằm.
 */
import type { GayDan } from './character';
import { tronDang7, type Cal7 } from './dang7';
import type { Pose } from './dongTac';

/** Một dáng tay: vai ra trước (`ax`), khép / dạng (`az`, dương = khép vào giữa), khuỷu (`e`). */
interface Tay {
  ax: number;
  az: number;
  e: number;
}

/** Số dò (V-289, model `cam-nu`, thân đổ `lean`): tay ở dây sát người (0) / dây xa người (1). */
export const GAY = {
  lean: 0.2,
  // đốt ngón cách mặt dây ≈ 4 cm khi đặt tay (ngón cong xuống chạm dây) — đo `_probe` V-289: phải 0,48, trái 0,47 m trên sàn bục
  phai: [{ ax: -0.69, az: 1.15, e: -0.89 }, { ax: -1.04, az: 0.5, e: -0.54 }] as const satisfies readonly [Tay, Tay],
  trai: [{ ax: -0.45, az: 0.55, e: -1.35 }, { ax: -1.0, az: 0.95, e: -0.55 }] as const satisfies readonly [Tay, Tay],
  /** nhấc tay phải hết cỡ (1): vai + khuỷu thêm chừng này (≈ 7 cm trên dây) */
  nhac: -0.12,
} as const;

const smooth = (x: number): number => {
  const t = Math.min(1, Math.max(0, x));
  return t * t * (3 - 2 * t);
};
const mix = (a: number, b: number, w: number): number => a + (b - a) * w;
const tay = (d: readonly [Tay, Tay], t: number): Tay => ({ ax: mix(d[0].ax, d[1].ax, t), az: mix(d[0].az, d[1].az, t), e: mix(d[0].e, d[1].e, t) });

/**
 * Tay phải nhấc khỏi dây 0…1: gảy xong nhấc lên mềm (≈ 0,3 s), trước nốt kế hạ xuống đặt ngón lên dây (0,24 s); nốt mạnh nhấc
 * cao hơn; nốt sát nhau (vuốt) gần như không nhấc. Thuần.
 */
export function nhacTay(g: Pick<GayDan, 'sau' | 'toi' | 'luc' | 'khoang'>): number {
  const len = smooth(g.sau / 0.3);
  const xuong = smooth((0.24 - g.toi) / 0.24);
  return (0.45 + 0.35 * g.luc) * len * (1 - xuong) * Math.min(1, g.khoang / 0.5);
}

/** Cổ tay phải (rad, dương = gập xuống): hơi rủ; trước gảy nhón ngón lên, lúc gảy hất qua dây rồi về nhanh. Thuần. */
export function coTayPhai(g: Pick<GayDan, 'sau' | 'toi' | 'luc'>): number {
  const chuan = smooth((0.12 - g.toi) / 0.12);
  const hat = g.luc * smooth(g.sau / 0.04) * Math.exp(-g.sau / 0.1);
  return 0.1 - 0.15 * chuan + 0.3 * hat;
}

/** Đè dáng gảy [g] lên [pose] (tại chỗ). [cal] = lệch góc chữ A của model (như `tronDang7`); [time] = đồng hồ nhân vật (s). */
export function gayDanNhac(pose: Pose, g: GayDan, cal: Cal7, time: number): void {
  const len = nhacTay(g);
  const p = tay(GAY.phai, g.viTri);
  const t = tay(GAY.trai, g.viTriTrai);
  // tay trái: nhấn → hạ khẽ + gập cổ tay; trôi rất chậm không đều (không đung đưa như máy)
  const troi = Math.sin(time * 0.83) * 0.015 + Math.sin(time * 2.17 + 1.3) * 0.008;
  const nhan = g.nhan * 0.04 + g.rung * 0.025 + troi;
  // vai nhún theo nốt mạnh (ngực cúi khẽ khi gảy), thân đổ về đàn, xoay về phía tay phải, lắc theo câu
  const nhun = Math.max(0, g.luc - 0.6) * smooth(g.sau / 0.05) * Math.exp(-g.sau / 0.3);
  const nhin = smooth(g.nhin);
  tronDang7(
    pose,
    {
      aRx: p.ax + GAY.nhac * len,
      aRxE: p.ax + GAY.nhac * len,
      aRz: p.az,
      eR: p.e + GAY.nhac * len,
      aLx: t.ax + nhan,
      aLxE: t.ax + nhan,
      aLz: -t.az,
      eL: t.e,
      hipsX: GAY.lean + 0.1 * nhun - 0.04 * nhin,
      hipsY: -(0.02 + 0.04 * g.viTri) + 0.025 * g.lac,
      // đầu: cúi nhìn chỗ tay phải gảy (lệch phải theo dây) — ngước: thẳng lên, quay về người chơi / khán giả, nghiêng nhẹ
      headX: mix(0.3, -0.04, nhin),
      headY: mix(-(0.1 + 0.12 * g.viTri), g.nhinGoc, nhin),
      headZ: 0.06 * g.lac + 0.05 * nhin,
    },
    1,
    cal,
  );
  const j = pose.j;
  j.handR[0] += coTayPhai(g);
  j.handL[0] += 0.12 + g.nhan * 0.18 + g.rung * 0.1;
  // thân lắc ngang theo câu (đốt sống dưới nhiều, trên ít)
  j.spine[2] += 0.03 * g.lac;
  j.chest[2] += 0.02 * g.lac;
}
