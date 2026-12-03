/**
 * Hai nút tròn **Nhạc** / **Tiếng** ngay dưới nút son × của màn trò (R-TRO-12, V-263) — thiết kế 2026-12-02.2
 * (`TroCungNgoc-nut-trang-thai`): tròn 34 kem viền nâu + hình nốt nhạc / loa nâu; tắt = hình nhạt + gạch chéo son. Lớp phủ của
 * `TroCanvas` (vẽ mọi màn, nhận chạm trước màn).
 */
import { VI_TRI, type TroArt } from './troArt';
import type { TroAm } from './troAm';
import type { TroPhu } from './troCanvas';
import { MAU_SAI } from './troHieuUng';

const MAU_HINH = '#8A5A3B';
const VIEN = '#C99D74';
/** Tâm hai nút (cột dưới nút son ×) + bán kính chạm. */
const [DX, DY, DW, DH] = VI_TRI['nut-dong'];
const CX = DX + DW / 2;
export const NUT_AM = { nhac: { x: CX, y: DY + DH + 22 }, tieng: { x: CX, y: DY + DH + 62 } } as const;
const R = 18;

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

  /** Tròn 34 kem (`#FFF8E8 → #F1DDB9`) viền `#C99D74` 2 + bóng nâu 2 (thiết kế 2026-12-02.2 `TroCungNgoc-nut-trang-thai`). */
  private nut(g: CanvasRenderingContext2D, _art: TroArt, p: { x: number; y: number }, bat: boolean, hinh: (g: CanvasRenderingContext2D) => void): void {
    const r = 16;
    g.save();
    g.beginPath();
    g.arc(p.x, p.y + 2, r + 1, 0, Math.PI * 2);
    g.fillStyle = VIEN;
    g.fill();
    const nen = g.createRadialGradient(p.x - 3.5, p.y - 5, 1, p.x, p.y, r + 1);
    nen.addColorStop(0, '#FFF8E8');
    nen.addColorStop(1, '#F1DDB9');
    g.beginPath();
    g.arc(p.x, p.y, r, 0, Math.PI * 2);
    g.fillStyle = nen;
    g.fill();
    g.lineWidth = 2;
    g.strokeStyle = VIEN;
    g.stroke();
    g.restore();
    g.save();
    g.translate(p.x, p.y);
    g.scale(0.85, 0.85);
    g.globalAlpha = bat ? 1 : 0.4;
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
      g.moveTo(p.x - 9.2, p.y - 9.2);
      g.lineTo(p.x + 9.2, p.y + 9.2);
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
