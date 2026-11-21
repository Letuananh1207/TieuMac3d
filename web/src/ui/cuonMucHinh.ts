/**
 * Hình nét mực trên cuộn Tĩnh toạ (thiết kế 2026-11-16.12, SVG trong artboard `Cuon-1-tran-doc`): vòng "Sắp có", mũi tên
 * "Đứng dậy". Vẽ bằng canvas 2D (`cuonMucPaint.ts`).
 */
// token: slate · slate-muted
const SLATE = '#24323a';
const MUTED = '#5e6a70';

type Ctx = CanvasRenderingContext2D;

/** Hình ô "Sắp có" (viewBox 40 — artboard `Cuon-1-tran-doc`): vòng nét đứt + dấu cộng, vẽ ở (x, y) cỡ `size`. */
export function tileIcon(c: Ctx, x: number, y: number, size: number): void {
  c.save();
  c.translate(x, y);
  c.scale(size / 40, size / 40);
  c.lineCap = 'round';
  c.lineJoin = 'round';
  c.strokeStyle = MUTED;
  c.lineWidth = 1.8;
  c.setLineDash([3, 3]);
  c.beginPath();
  c.arc(20, 20, 13, 0, Math.PI * 2);
  c.stroke();
  c.setLineDash([]);
  c.stroke(new Path2D('M20 14v12M14 20h12'));
  c.restore();
}

/** Biểu tượng "Đứng dậy" (viewBox 24). */
export function standIcon(c: Ctx, x: number, y: number, size: number): void {
  c.save();
  c.translate(x, y);
  c.scale(size / 24, size / 24);
  c.strokeStyle = SLATE;
  c.lineWidth = 2.4;
  c.lineCap = 'round';
  c.lineJoin = 'round';
  c.stroke(new Path2D('M12 19V7M7 12l5-5 5 5M5 21h14'));
  c.restore();
}
