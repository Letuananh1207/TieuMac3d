/**
 * Viên nhãn kem viền nâu dùng chung của màn trò 2D (Dây ngọc thành câu, Cua về vỏ — V-325 bỏ màn Đưa cá về hang cũ).
 */
import { MAU_CHU } from './tuVungTroVe';
import { vietChu } from './ui/tro/troCanvas';

/** Viên nhãn kem viền nâu (màu bảng nhãn trong mẫu) vừa chữ, tâm (x, y). */
export function vienNhan(g: CanvasRenderingContext2D, text: string, x: number, y: number, o: { size: number; font: string; minW: number; h: number; mo?: boolean; maxW?: number }): void {
  g.font = `700 ${o.size}px ${o.font}`;
  const w = Math.min(o.maxW ?? Infinity, Math.max(o.minW, g.measureText(text).width + 16));
  g.save();
  if (o.mo) g.globalAlpha = 0.4;
  g.beginPath();
  g.roundRect(x - w / 2, y - o.h / 2, w, o.h, o.h / 2.4);
  g.fillStyle = '#FBF4E4';
  g.fill();
  g.lineWidth = 1.6;
  g.strokeStyle = '#B98A5A';
  g.stroke();
  vietChu(g, text, x, y + 1, { size: o.size, font: o.font, color: MAU_CHU, maxW: w - 8 });
  g.restore();
}
