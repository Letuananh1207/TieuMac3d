/**
 * Dấu nhiệm vụ trên bản đồ nhỏ / lớn (R-NHIEM-9; thiết kế 2026-12-02.1 (D) — `NhiemVu-ban-do`): "!" vàng / "?" son tròn viền trắng ở
 * chỗ NPC (nhỏ 16 · lớn 22); đích theo dõi màu ngọc — vòng + cờ + quầng (nhỏ 26 · lớn 34), ra ngoài khung bản đồ nhỏ → ghim tròn 20 ở
 * mép + mũi nhọn chỉ hướng; bản đồ lớn kèm nhãn "{nơi} · {bước}". Vẽ trên canvas 2D đang có (không thêm draw call cảnh).
 */
type Ctx = CanvasRenderingContext2D;

const NGOC = '#2B5446';

/** Dấu nhiệm vụ trên bản đồ (toạ độ cảnh). */
export interface DauBanDo {
  x: number;
  z: number;
  dau: '!' | '?';
}

/** Đích theo dõi trên bản đồ (toạ độ cảnh) + nhãn "{nơi} · {bước}". */
export interface DichBanDo {
  x: number;
  z: number;
  nhan: string;
}

export interface MapNv {
  dau: readonly DauBanDo[];
  dich: DichBanDo | null;
}

export const MAP_NV_TRONG: MapNv = { dau: [], dich: null };

/** Tròn "!" / "?" đường kính [d]. */
export function veDau(c: Ctx, kieu: '!' | '?', x: number, y: number, d: number): void {
  const r = d / 2;
  c.save();
  c.shadowColor = 'rgba(36,30,20,.35)';
  c.shadowBlur = d / 6;
  c.shadowOffsetY = d / 10;
  const g = c.createLinearGradient(x, y - r, x, y + r);
  if (kieu === '!') {
    g.addColorStop(0, '#FFE08A');
    g.addColorStop(1, '#E6B33E');
  } else {
    g.addColorStop(0, '#F0745A');
    g.addColorStop(1, '#E0533B');
  }
  c.beginPath();
  c.arc(x, y, r, 0, Math.PI * 2);
  c.fillStyle = g;
  c.fill();
  c.restore();
  c.lineWidth = d / 8;
  c.strokeStyle = '#fff';
  c.stroke();
  c.fillStyle = kieu === '!' ? '#5B3B10' : '#fff';
  c.font = `900 ${Math.round(d * 0.66)}px "Be Vietnam Pro",system-ui,sans-serif`;
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.fillText(kieu, x, y + d * 0.04);
}

/** Cờ trắng nhỏ trong tròn ngọc, cỡ theo [r]. */
function co(c: Ctx, x: number, y: number, r: number): void {
  const s = r / 11;
  c.save();
  c.translate(x, y);
  c.scale(s, s);
  c.strokeStyle = '#fff';
  c.lineWidth = 2.4;
  c.lineCap = 'round';
  c.lineJoin = 'round';
  c.beginPath();
  c.moveTo(-4, 6);
  c.lineTo(-4, -6);
  c.lineTo(5, -6);
  c.lineTo(3, -2.5);
  c.lineTo(5, 1);
  c.lineTo(-4, 1);
  c.stroke();
  c.restore();
}

/** Đích theo dõi: quầng ngọc + tròn ngọc viền trắng + cờ, đường kính [d]. */
export function veDich(c: Ctx, x: number, y: number, d: number): void {
  const r = d / 2;
  c.beginPath();
  c.arc(x, y, r + 4, 0, Math.PI * 2);
  c.fillStyle = 'rgba(62,140,106,.28)';
  c.fill();
  c.beginPath();
  c.arc(x, y, r, 0, Math.PI * 2);
  c.fillStyle = NGOC;
  c.fill();
  c.lineWidth = 2;
  c.strokeStyle = '#fff';
  c.stroke();
  co(c, x, y, r);
}

/** Đích ngoài khung bản đồ nhỏ: ghim tròn 20 ở mép + mũi nhọn chỉ hướng [goc] (0 = lên, kim đồng hồ). */
export function veGhimMep(c: Ctx, x: number, y: number, goc: number): void {
  c.save();
  c.translate(x, y);
  c.rotate(goc);
  c.fillStyle = NGOC;
  c.beginPath();
  c.moveTo(0, -15);
  c.lineTo(6, -7);
  c.lineTo(-6, -7);
  c.closePath();
  c.fill();
  c.restore();
  c.beginPath();
  c.arc(x, y, 10, 0, Math.PI * 2);
  c.fillStyle = NGOC;
  c.fill();
  c.lineWidth = 2;
  c.strokeStyle = '#fff';
  c.stroke();
  co(c, x, y, 9);
}

/** Nhãn chữ trắng viền mực dưới đích (bản đồ lớn). */
export function veNhan(c: Ctx, text: string, x: number, y: number): void {
  c.font = '700 12px "Be Vietnam Pro",system-ui,sans-serif';
  c.textAlign = 'center';
  c.textBaseline = 'top';
  c.lineWidth = 3;
  c.lineJoin = 'round';
  c.strokeStyle = 'rgba(36,50,58,.92)';
  c.strokeText(text, x, y);
  c.fillStyle = '#fff';
  c.fillText(text, x, y);
}
