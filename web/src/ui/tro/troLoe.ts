/**
 * Hiệu ứng đúng / sai thêm của màn trò 2D (V-309 — R-TRO-18): loé sáng + hạt sao quanh ô đề khi đúng, phủ đỏ nhạt khi sai, "+1" bay vào
 * ô điểm, chữ "Liên tiếp ×n" to dần. Hàm nhịp thuần (có test) + hàm vẽ canvas; `PhanHoi` (`troHieuUng.ts`) gọi. Giảm chuyển động → không
 * hạt sao, không bay / phóng (chỉ hiện / mờ).
 */
import type { ViTri } from './troArt';

/** Nhịp (giây) + cỡ (điểm khung). */
export const LOE = {
  loe: 0.35,
  sao: 0.6,
  saoSo: 8,
  saoXa: 38,
  cong: 0.9,
  congBay: 30,
  combo: 1.1,
  do: 0.5,
} as const;

/** Chuỗi đúng liên tiếp từ chừng này hiện chữ combo (cùng mốc tiếng combo — `troBoAm.COMBO_TU`). */
export const COMBO_CHU_TU = 3;

const MAU_DUNG = '#2f8f5f';
const MAU_SAI = '#a8322a';
const kep = (x: number): number => Math.min(1, Math.max(0, x));
const ra = (k: number): number => 1 - (1 - k) * (1 - k);

/** Hạt sao thứ [i] lúc [dt] s sau khi đúng (toạ độ lệch từ tâm, cỡ, độ rõ); hết / giảm chuyển động → `null`. */
export function hatSao(i: number, dt: number, giam = false): { dx: number; dy: number; r: number; alpha: number } | null {
  if (giam || dt < 0 || dt > LOE.sao) return null;
  const k = dt / LOE.sao;
  const goc = (i / LOE.saoSo) * Math.PI * 2 + 0.3;
  const xa = LOE.saoXa * ra(k) * (i % 2 ? 0.75 : 1);
  return { dx: Math.cos(goc) * xa * 1.8, dy: Math.sin(goc) * xa, r: 5 - 3 * k, alpha: 1 - k };
}

/** Số "+1" bay lên vào ô điểm: lệch dọc + độ rõ; hết → `null` (giảm chuyển động: đứng yên, chỉ mờ dần). */
export function congBay(dt: number, giam = false): { dy: number; alpha: number } | null {
  if (dt < 0 || dt > LOE.cong) return null;
  const k = dt / LOE.cong;
  return { dy: giam ? 0 : -LOE.congBay * ra(k), alpha: Math.min(1, dt / 0.08, (1 - k) / 0.35) };
}

/** Chữ combo: cỡ to dần (0,6 → 1,15 → 1) + độ rõ; hết → `null` (giảm chuyển động: cỡ 1). */
export function chuCombo(dt: number, giam = false): { k: number; alpha: number } | null {
  if (dt < 0 || dt > LOE.combo) return null;
  const alpha = Math.min(1, dt / 0.1, (LOE.combo - dt) / 0.3);
  if (giam) return { k: 1, alpha };
  const a = kep(dt / 0.22);
  const k = dt < 0.22 ? 0.6 + 0.55 * ra(a) : 1.15 - 0.15 * kep((dt - 0.22) / 0.2);
  return { k, alpha };
}

/** Đúng ([dung]): loé sáng quanh lòng ô đề [o] + hạt sao bung ra; sai: phủ đỏ nhạt mờ dần. [dt] = giây từ lúc trả lời. */
export function veNenDe(g: CanvasRenderingContext2D, dung: boolean, dt: number, o: ViTri, giam: boolean): void {
  if (dt < 0) return;
  const [x, y, w, h] = o;
  const cx = x + w / 2;
  const cy = y + h / 2;
  if (!dung) {
    if (dt > LOE.do) return;
    g.save();
    g.globalAlpha = 0.16 * (1 - dt / LOE.do);
    g.fillStyle = MAU_SAI;
    g.beginPath();
    g.roundRect(x, y, w, h, Math.min(16, h / 2));
    g.fill();
    g.restore();
    return;
  }
  if (dt < LOE.loe) {
    g.save();
    const a = 1 - dt / LOE.loe;
    const r = Math.max(w, h) * (giam ? 0.6 : 0.5 + 0.25 * (dt / LOE.loe));
    const loe = g.createRadialGradient(cx, cy, 4, cx, cy, r);
    loe.addColorStop(0, `rgba(255,246,200,${0.55 * a})`);
    loe.addColorStop(1, 'rgba(255,246,200,0)');
    g.fillStyle = loe;
    g.fillRect(cx - r, cy - r, r * 2, r * 2);
    g.restore();
  }
  for (let i = 0; i < LOE.saoSo; i++) {
    const s = hatSao(i, dt, giam);
    if (!s) break;
    veSao(g, cx + s.dx + (s.dx > 0 ? w / 2 - 20 : -w / 2 + 20) * 0.5, cy + s.dy, s.r, s.alpha);
  }
}

/** Chữ "Liên tiếp ×[n]" tâm ([cx], [cy]). */
export function veCombo(g: CanvasRenderingContext2D, n: number, dt: number, font: string, cx: number, cy: number, giam: boolean): void {
  const c = chuCombo(dt, giam);
  if (!c) return;
  g.save();
  g.globalAlpha = c.alpha;
  g.translate(cx, cy);
  g.scale(c.k, c.k);
  g.font = `800 17px ${font}`;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.lineWidth = 4;
  g.lineJoin = 'round';
  g.strokeStyle = 'rgba(120,60,20,.85)';
  const chu = `Liên tiếp ×${n}`;
  g.strokeText(chu, 0, 0);
  g.fillStyle = '#FFD86B';
  g.fillText(chu, 0, 0);
  g.restore();
}

/** "+1" bay lên từ dưới vào ô điểm tâm ([x], [y]). */
export function veCong(g: CanvasRenderingContext2D, dt: number, x: number, y: number, font: string, giam: boolean): void {
  const c = congBay(dt, giam);
  if (!c) return;
  g.save();
  g.globalAlpha = c.alpha;
  g.font = `800 16px ${font}`;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.lineWidth = 3.5;
  g.lineJoin = 'round';
  g.strokeStyle = 'rgba(255,250,240,.95)';
  g.strokeText('+1', x, y + 30 + c.dy);
  g.fillStyle = MAU_DUNG;
  g.fillText('+1', x, y + 30 + c.dy);
  g.restore();
}

/** Sao 5 cánh vàng nhỏ (hạt sao khi đúng). */
function veSao(g: CanvasRenderingContext2D, x: number, y: number, r: number, alpha: number): void {
  g.save();
  g.globalAlpha = alpha;
  g.fillStyle = '#FFD45A';
  g.strokeStyle = 'rgba(255,255,255,.9)';
  g.lineWidth = 1;
  g.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const rr = i % 2 ? r * 0.45 : r;
    g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
  }
  g.closePath();
  g.fill();
  g.stroke();
  g.restore();
}
