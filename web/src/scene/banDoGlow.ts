/**
 * Quầng vàng ấm quanh nơi đang trỏ trên bản đồ truyền tống (R-BANDO-7): nền sáng toả tròn + viền vàng cam phát sáng,
 * vẽ lên canvas giấy (`banDo.ts`) dưới lớp trạng thái.
 */
export function drawHoverGlow(g: CanvasRenderingContext2D, x: number, y: number, r: number): void {
  g.save();
  const grad = g.createRadialGradient(x, y, r * 0.2, x, y, r);
  grad.addColorStop(0, 'rgba(255,224,150,.42)');
  grad.addColorStop(1, 'rgba(255,200,90,0)');
  g.fillStyle = grad;
  g.beginPath();
  g.arc(x, y, r, 0, Math.PI * 2);
  g.fill();
  g.shadowColor = 'rgba(255,170,40,.95)';
  for (const [blur, width, color] of [
    [36, 14, 'rgba(255,196,80,.8)'],
    [10, 6, '#E8962A'],
  ] as const) {
    g.shadowBlur = blur;
    g.lineWidth = width;
    g.strokeStyle = color;
    g.beginPath();
    g.arc(x, y, r * 0.92, 0, Math.PI * 2);
    g.stroke();
  }
  g.restore();
}
