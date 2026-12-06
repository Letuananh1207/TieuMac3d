/**
 * Nhãn cấp học dưới tên nơi trên giấy bản đồ truyền tống (R-BANDO-8): cùng kiểu chữ tên in trên tranh — chữ đậm sans màu
 * mực slate, quầng giấy kem quanh chữ — nhỏ hơn tên. Khung (`capNhan`) và chữ (`cap`) tính ở `zones/journeyMap.ts`.
 */
const INK = '#2E3A40'; // mực tên nơi trên tranh
const PAPER = '#FBF3E2'; // quầng giấy kem quanh chữ tên

export interface LevelLabel {
  cap?: string;
  capNhan?: readonly [number, number, number, number];
}

/** Font của nhãn (Be Vietnam Pro 700 — gói @fontsource, đã có trong style.css). */
export const levelFont = (px: number): string => `700 ${px}px "Be Vietnam Pro", system-ui, sans-serif`;

/** Vẽ nhãn cấp của mọi nơi có `cap` lên giấy. */
export function drawLevelLabels(g: CanvasRenderingContext2D, places: readonly LevelLabel[]): void {
  g.save();
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.lineJoin = 'round';
  for (const p of places) {
    if (!p.cap || !p.capNhan) continue;
    const [x0, y0, x1, y1] = p.capNhan;
    const px = Math.round((y1 - y0) / 1.25);
    g.font = levelFont(px);
    const cx = (x0 + x1) / 2;
    const cy = (y0 + y1) / 2;
    const maxW = x1 - x0 - px * 0.4;
    g.lineWidth = px * 0.34;
    g.strokeStyle = PAPER;
    g.strokeText(p.cap, cx, cy, maxW);
    g.fillStyle = INK;
    g.fillText(p.cap, cx, cy, maxW);
  }
  g.restore();
}

/** Nơi có ghim "đang ở đây": tâm x/y + độ lệch riêng (`ghim` của nơi trong ban-do.json — V-350). */
export interface PinPlace {
  x: number;
  y: number;
  ghim?: { dx: number; dy: number };
}

/**
 * Tâm ghim "đang ở đây" (R-HANH-2) px tranh: x/y của nơi + độ lệch riêng `ghim` (Thôn Hạnh Hoa — ghim lên khoảng trống
 * trên đảo, không che làng) hoặc độ lệch chung `trangThai.oDay.ghim.dx/dy`.
 */
export function pinCenter(p: PinPlace, style: Record<string, unknown>): [number, number] {
  const g = (style.oDay as { ghim?: { dx?: unknown; dy?: unknown } } | undefined)?.ghim;
  const dx = p.ghim?.dx ?? (typeof g?.dx === 'number' ? g.dx : -110);
  const dy = p.ghim?.dy ?? (typeof g?.dy === 'number' ? g.dy : -60);
  return [p.x + dx, p.y + dy];
}
