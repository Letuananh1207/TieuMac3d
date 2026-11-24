/**
 * Hai nút tròn **Nhạc** / **Tiếng** ngay dưới nút son × của màn trò (R-TRO-12, V-263): dùng lại khung tròn ô điểm của bộ ảnh
 * 2026-11-24.2 (thu nhỏ, không vẽ kiểu mới) + hình nốt nhạc / loa do code vẽ; tắt = khung xám + gạch chéo son. Lớp phủ của
 * `TroCanvas` (vẽ mọi màn, nhận chạm trước màn). Chờ phiếu P1 vẽ hình cuối.
 */
import { VI_TRI, type TroArt } from './troArt';
import type { TroAm } from './troAm';
import { veHinh, type TroPhu } from './troCanvas';
import { MAU_SAI } from './troHieuUng';

const MAU_HINH = '#7A4A2E';
/** Tâm hai nút (cột dưới nút son ×) + bán kính chạm. */
const [DX, DY, DW, DH] = VI_TRI['nut-dong'];
const CX = DX + DW / 2;
export const NUT_AM = { nhac: { x: CX, y: DY + DH + 22 }, tieng: { x: CX, y: DY + DH + 62 } } as const;
const R = 18;
/** Cỡ ô điểm thu về đường kính ~36. */
const K = 36 / VI_TRI['o-diem'][2];

export class TroNutAm implements TroPhu {
  constructor(
    private readonly art: () => TroArt | null,
    private readonly am: TroAm,
    /** đổi xong (vẽ lại khi đang đóng băng) */
    private readonly doi: () => void,
  ) {}

  /** [dy] = dời cột nút xuống (màn có nút riêng dưới nút đóng). */
  ve(g: CanvasRenderingContext2D, dy = 0): void {
    const art = this.art();
    if (!art) return;
    this.nut(g, art, { x: NUT_AM.nhac.x, y: NUT_AM.nhac.y + dy }, this.am.nhacBat, veNot);
    this.nut(g, art, { x: NUT_AM.tieng.x, y: NUT_AM.tieng.y + dy }, this.am.tiengBat, veLoa);
  }

  private nut(g: CanvasRenderingContext2D, art: TroArt, p: { x: number; y: number }, bat: boolean, hinh: (g: CanvasRenderingContext2D) => void): void {
    const [, , w, h] = VI_TRI['o-diem'];
    veHinh(g, art['o-diem'], [p.x - w / 2, p.y - h / 2, w, h], { k: K, xam: !bat });
    g.save();
    g.translate(p.x, p.y - 1);
    g.globalAlpha = bat ? 1 : 0.6;
    g.fillStyle = MAU_HINH;
    g.strokeStyle = MAU_HINH;
    g.lineWidth = 1.8;
    g.lineCap = 'round';
    g.lineJoin = 'round';
    hinh(g);
    g.restore();
    if (!bat) {
      g.save();
      g.beginPath();
      g.moveTo(p.x - 9, p.y - 10);
      g.lineTo(p.x + 9, p.y + 8);
      g.lineWidth = 2.4;
      g.lineCap = 'round';
      g.strokeStyle = MAU_SAI;
      g.stroke();
      g.restore();
    }
  }

  cham(x: number, y: number, dy = 0): boolean {
    const trung = (p: { x: number; y: number }) => Math.hypot(x - p.x, y - p.y - dy) < R;
    if (trung(NUT_AM.nhac)) this.am.doiNhac();
    else if (trung(NUT_AM.tieng)) this.am.doiTieng();
    else return false;
    this.am.play('tap');
    this.doi();
    return true;
  }
}

/** Nốt móc đơn. */
function veNot(g: CanvasRenderingContext2D): void {
  g.beginPath();
  g.ellipse(-3.5, 5, 3.6, 2.7, -0.4, 0, Math.PI * 2);
  g.fill();
  g.beginPath();
  g.moveTo(-0.2, 4.5);
  g.lineTo(-0.2, -7.5);
  g.quadraticCurveTo(2.5, -3.5, 6, -3);
  g.stroke();
}

/** Loa + hai vòng sóng. */
function veLoa(g: CanvasRenderingContext2D): void {
  g.beginPath();
  g.moveTo(-8, -2.5);
  g.lineTo(-4.5, -2.5);
  g.lineTo(0, -6.5);
  g.lineTo(0, 6.5);
  g.lineTo(-4.5, 2.5);
  g.lineTo(-8, 2.5);
  g.closePath();
  g.fill();
  for (const r of [3.5, 7]) {
    g.beginPath();
    g.arc(1, 0, r, -0.8, 0.8);
    g.stroke();
  }
}
