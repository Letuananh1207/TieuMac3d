/**
 * Hiệu ứng + nhịp trò từ vựng 2D (V-263 — R-TRO-13/14/15), dùng chung cho Câu cá / Đưa cá / Xâu ngọc. Phần thuần (có test):
 * hàm nhịp (rung, nảy, lắc, phóng vào, mờ ra), nhịp kết thúc, pháo giấy, đồng hồ đóng băng `DongHo`, hẹn giờ có khoá `HenGio`.
 * `PhanHoi` giữ trạng thái đúng / sai của một màn chơi và vẽ lên khung đề (canvas). Số theo trò mẫu
 * (`docs/tham_khao/tro-mau-hieu-ung-am.md` mục 2–3, 5).
 */
import { VI_TRI, type ViTri } from './troArt';

/** Nhịp hiệu ứng trong ván (giây — R-TRO-13). */
export const NHIP = {
  rung: 0.32,
  rungPx: 5,
  nay: 0.4,
  nayDinh: 1.45,
  diemNay: 0.3,
  diemDinh: 1.18,
  loi: 1.3,
  vien: 0.6,
  deHien: 0.16,
  phongVao: 0.22,
  phongTu: 0.88,
  moRa: 0.24,
  moRaVe: 0.9,
  lac: 0.34,
  /** V-309 (R-TRO-18): loé sáng ô đề, hạt sao, "+1" bay lên, chữ combo, đỏ nhạt khi sai */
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

/** Hạt sao thứ [i] lúc [dt] s sau khi đúng (toạ độ lệch từ tâm, cỡ, độ rõ); hết / giảm chuyển động → `null`. */
export function hatSao(i: number, dt: number, giam = false): { dx: number; dy: number; r: number; alpha: number } | null {
  if (giam || dt < 0 || dt > NHIP.sao) return null;
  const k = dt / NHIP.sao;
  const goc = (i / NHIP.saoSo) * Math.PI * 2 + 0.3;
  const xa = NHIP.saoXa * ra(k) * (i % 2 ? 0.75 : 1);
  return { dx: Math.cos(goc) * xa * 1.8, dy: Math.sin(goc) * xa, r: 5 - 3 * k, alpha: 1 - k };
}

/** Số "+1" bay lên trên ô điểm: lệch dọc + độ rõ; hết → `null` (giảm chuyển động: đứng yên, chỉ mờ dần). */
export function congBay(dt: number, giam = false): { dy: number; alpha: number } | null {
  if (dt < 0 || dt > NHIP.cong) return null;
  const k = dt / NHIP.cong;
  return { dy: giam ? 0 : -NHIP.congBay * ra(k), alpha: Math.min(1, dt / 0.08, (1 - k) / 0.35) };
}

/** Chữ combo: cỡ to dần (0,6 → 1,15 → 1) + độ rõ; hết → `null` (giảm chuyển động: cỡ 1). */
export function chuCombo(dt: number, giam = false): { k: number; alpha: number } | null {
  if (dt < 0 || dt > NHIP.combo) return null;
  const alpha = Math.min(1, dt / 0.1, (NHIP.combo - dt) / 0.3);
  if (giam) return { k: 1, alpha };
  const a = kep(dt / 0.22);
  const k = dt < 0.22 ? 0.6 + 0.55 * ra(a) : 1.15 - 0.15 * kep((dt - 0.22) / 0.2);
  return { k, alpha };
}

/** Nhịp luồng kết thúc (R-TRO-14): chờ (s) sau hoạt ảnh cuối, mốc thẻ / sao / tiếng sao (ms). */
export const KET_THUC = {
  choThang: 0.52,
  choThua: 0.45,
  theMs: 200,
  saoMs: [120, 250, 380] as const,
  saoDaiMs: 420,
  amSaoMs: 600,
} as const;

const kep = (x: number): number => Math.min(1, Math.max(0, x));
const ra = (k: number): number => 1 - (1 - k) * (1 - k);

/** Lệch ngang (điểm khung) của ô đề lúc [dt] s sau khi sai: ±5 tắt dần trong 320 ms; ngoài khoảng / giảm chuyển động → 0. */
export function rungDx(dt: number, giam = false): number {
  if (giam || dt < 0 || dt >= NHIP.rung) return 0;
  const k = dt / NHIP.rung;
  return NHIP.rungPx * Math.sin(k * Math.PI * 8) * (1 - k);
}

/** Nảy: 1 → [dinh] → 1 trong [dai] s (mạng vừa mất 1,45 / 400 ms; ô điểm 1,18 / 300 ms). */
export function nayK(dt: number, dai: number = NHIP.nay, dinh: number = NHIP.nayDinh, giam = false): number {
  if (giam || dt < 0 || dt >= dai) return 1;
  return 1 + (dinh - 1) * Math.sin(Math.PI * (dt / dai));
}

/** Góc lắc (rad) của vật sai: −16° → +14° → −12° → +9° → 0 trong 340 ms. */
export function lacGoc(dt: number, giam = false): number {
  if (giam || dt < 0 || dt >= NHIP.lac) return 0;
  const moc = [0, -16, 14, -12, 9, 0];
  const p = (dt / NHIP.lac) * (moc.length - 1);
  const i = Math.floor(p);
  const f = p - i;
  return ((moc[i] + (moc[i + 1] - moc[i]) * f) * Math.PI) / 180;
}

/** Vật câu mới phóng 0,88 → 1 (220 ms) + độ rõ 0 → 1. */
export function phongVao(dt: number, giam = false): { k: number; alpha: number } {
  const e = ra(kep(dt / NHIP.phongVao));
  return { k: giam ? 1 : NHIP.phongTu + (1 - NHIP.phongTu) * e, alpha: e };
}

/** Vật câu cũ mờ đi + co về 0,9 (240 ms); `null` = đã mờ hẳn. */
export function moRa(dt: number, giam = false): { k: number; alpha: number } | null {
  if (dt >= NHIP.moRa) return null;
  const e = ra(kep(dt / NHIP.moRa));
  return { k: giam ? 1 : 1 - (1 - NHIP.moRaVe) * e, alpha: 1 - e };
}

/* ---------- pháo giấy (R-TRO-14) ---------- */

export interface ManhPhao {
  /** vị trí ngang (% bề rộng màn) */
  x: number;
  w: number;
  h: number;
  /** chỉ số màu 0–4 */
  mau: number;
  /** rơi (ms), trễ (ms), xoay (độ), lệch ngang (px) */
  dai: number;
  tre: number;
  xoay: number;
  dx: number;
}

/** [n] mảnh pháo giấy: cỡ 5×7 / 7×11, 5 màu, rơi 1,3–1,84 s, trễ 0–280 ms, xoay 240–480°, lệch ngang ±42. */
export function phaoGiay(n: number, rand: () => number): ManhPhao[] {
  return Array.from({ length: n }, (_, i) => {
    const to = rand() < 0.5;
    return {
      x: 8 + rand() * 84,
      w: to ? 7 : 5,
      h: to ? 11 : 7,
      mau: i % 5,
      dai: Math.round(1300 + rand() * 540),
      tre: Math.round(rand() * 280),
      xoay: Math.round(240 + rand() * 240),
      dx: Math.round((rand() * 2 - 1) * 42),
    };
  });
}

/* ---------- đồng hồ đóng băng (R-TRO-15) ---------- */

/**
 * Đồng hồ màn trò: giây từ lúc đặt lại, **trừ** mọi khoảng đóng băng (tab ẩn, thẻ kết quả). Nhiều lý do đóng băng cùng lúc —
 * hết lý do cuối mới chạy lại. Giờ thật [ms] truyền vào (thuần, test được).
 */
export class DongHo {
  private goc = 0;
  private lech = 0;
  private dongLuc: number | null = null;
  private readonly lyDo = new Set<string>();

  /** Đặt lại về 0 ở [ms] (giữ các lý do đóng băng đang có). */
  datLai(ms: number): void {
    this.goc = ms;
    this.lech = 0;
    if (this.dongLuc !== null) this.dongLuc = ms;
  }

  get dangDong(): boolean {
    return this.lyDo.size > 0;
  }

  dong(lyDo: string, ms: number): void {
    if (this.lyDo.has(lyDo)) return;
    if (this.lyDo.size === 0) this.dongLuc = ms;
    this.lyDo.add(lyDo);
  }

  mo(lyDo: string, ms: number): void {
    if (!this.lyDo.delete(lyDo) || this.lyDo.size > 0 || this.dongLuc === null) return;
    this.lech += ms - this.dongLuc;
    this.dongLuc = null;
  }

  /** Giây đồng hồ ở giờ thật [ms]. */
  gio(ms: number): number {
    const den = this.dongLuc ?? ms;
    return (den - this.goc - this.lech) / 1000;
  }
}

/* ---------- hẹn giờ có khoá (R-TRO-15) ---------- */

export interface BoHen {
  dat(fn: () => void, ms: number): number;
  huy(id: number): void;
  now(): number;
}

const BO_HEN_WINDOW: BoHen = {
  dat: (fn, ms) => window.setTimeout(fn, ms),
  huy: (id) => window.clearTimeout(id),
  now: () => performance.now(),
};

/**
 * Hẹn giờ theo **khoá**: đặt lại khoá → huỷ hẹn cũ; `xoaHet` (chơi lại / rời màn) huỷ sạch; `tam` / `tiep` (tab ẩn) giữ phần
 * còn lại rồi hẹn tiếp.
 */
export class HenGio {
  private readonly hen = new Map<string, { id: number; fn: () => void; den: number; con: number }>();
  private dangTam = false;

  constructor(private readonly bo: BoHen = BO_HEN_WINDOW) {}

  dat(khoa: string, ms: number, fn: () => void): void {
    this.huy(khoa);
    const h = { id: 0, fn, den: this.bo.now() + ms, con: ms };
    if (!this.dangTam) h.id = this.bo.dat(() => this.chay(khoa, h), ms);
    this.hen.set(khoa, h);
  }

  private chay(khoa: string, h: { fn: () => void }): void {
    if (this.hen.get(khoa) !== h) return;
    this.hen.delete(khoa);
    h.fn();
  }

  huy(khoa: string): void {
    const h = this.hen.get(khoa);
    if (!h) return;
    this.bo.huy(h.id);
    this.hen.delete(khoa);
  }

  xoaHet(): void {
    for (const h of this.hen.values()) this.bo.huy(h.id);
    this.hen.clear();
  }

  get soHen(): number {
    return this.hen.size;
  }

  tam(): void {
    if (this.dangTam) return;
    this.dangTam = true;
    const now = this.bo.now();
    for (const h of this.hen.values()) {
      this.bo.huy(h.id);
      h.con = Math.max(0, h.den - now);
    }
  }

  tiep(): void {
    if (!this.dangTam) return;
    this.dangTam = false;
    const now = this.bo.now();
    for (const [khoa, h] of this.hen) {
      h.den = now + h.con;
      h.id = this.bo.dat(() => this.chay(khoa, h), h.con);
    }
  }
}

/* ---------- phản hồi đúng / sai trên khung đề (R-TRO-13) ---------- */

export const MAU_DUNG = '#2f8f5f';
export const MAU_SAI = '#a8322a';
const LOI_SAI = 'Chưa đúng, thử lại nhé!';

/** Máy bật giảm chuyển động. */
export function giamChuyenDong(): boolean {
  try {
    return window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
  } catch {
    return false;
  }
}

/** Trạng thái phản hồi của một màn chơi: đúng / sai / đổi câu (giây màn); `veDauMan` đọc để vẽ ô đề, ô điểm, mạng. */
export class PhanHoi {
  private kieu: 'dung' | 'sai' | null = null;
  private luc = -99;
  private loi = '';
  private mangMat = -1;
  private doiLuc = -99;
  /** chuỗi đúng liên tiếp (chữ combo — R-TRO-18) */
  private chuoi = 0;
  /** dời dòng lời xuống thêm (điểm khung) — màn có vật ngay dưới ô đề (loa Mò ngọc) */
  loiDy = 0;

  constructor(readonly giam = giamChuyenDong()) {}

  /** Trả lời đúng lúc [t]: viền xanh, dòng "Chính xác! …", ô điểm nảy. */
  dung(t: number, pinyin: string, nghia: string): void {
    this.kieu = 'dung';
    this.luc = t;
    this.loi = `Chính xác! ${pinyin} · ${nghia}`;
    this.mangMat = -1;
    this.chuoi++;
  }

  /** Chuỗi đúng liên tiếp hiện tại. */
  get chuoiDung(): number {
    return this.chuoi;
  }

  /** Sai lúc [t], mất mạng thứ [mang] (chỉ số biểu tượng vừa xám): rung, viền đỏ, biểu tượng nảy. */
  sai(t: number, mang: number): void {
    this.kieu = 'sai';
    this.luc = t;
    this.loi = LOI_SAI;
    this.mangMat = mang;
    this.chuoi = 0;
  }

  /** Sang câu mới lúc [t]: chữ đề hiện dần. */
  doiCau(t: number): void {
    this.doiLuc = t;
  }

  /** Lệch ngang ô đề. */
  deDx(t: number): number {
    return this.kieu === 'sai' ? rungDx(t - this.luc, this.giam) : 0;
  }

  /** Độ rõ chữ đề (hiện dần 160 ms sau đổi câu). */
  deAlpha(t: number): number {
    return kep((t - this.doiLuc) / NHIP.deHien);
  }

  /** Viền ô đề: màu + độ rõ (mờ dần trong 0,6 s), hoặc `null`. */
  vien(t: number): { mau: string; alpha: number } | null {
    const dt = t - this.luc;
    if (!this.kieu || dt < 0 || dt > NHIP.vien) return null;
    return { mau: this.kieu === 'dung' ? MAU_DUNG : MAU_SAI, alpha: 1 - dt / NHIP.vien };
  }

  /** Cỡ ô điểm (nảy khi đúng). */
  diemK(t: number): number {
    return this.kieu === 'dung' ? nayK(t - this.luc, NHIP.diemNay, NHIP.diemDinh, this.giam) : 1;
  }

  /** Cỡ biểu tượng mạng [i] (biểu tượng vừa mất nảy). */
  mangK(t: number, i: number): number {
    return this.kieu === 'sai' && i === this.mangMat ? nayK(t - this.luc, NHIP.nay, NHIP.nayDinh, this.giam) : 1;
  }

  /** Vẽ viền quanh ô đề (đã dịch theo rung) + dòng lời dưới ô đề; [vung] = lòng ô đề của khung riêng từng trò (V-268). */
  ve(g: CanvasRenderingContext2D, t: number, font: string, vung?: ViTri): void {
    const [kx, ky, kw, kh] = vung ? [vung[0] - 20, vung[1] - 9, vung[2] + 40, vung[3] + 18] : VI_TRI['khung-de'];
    this.veNen(g, t, [kx + 20 + this.deDx(t), ky + 9, kw - 40, kh - 18]);
    this.veCombo(g, t, font, kx + kw / 2, ky + kh + 40 + this.loiDy);
    const v = this.vien(t);
    if (v) {
      g.save();
      g.globalAlpha = v.alpha;
      g.lineWidth = 3;
      g.strokeStyle = v.mau;
      g.beginPath();
      g.roundRect(kx + 20 + this.deDx(t), ky + 9, kw - 40, kh - 18, Math.min(16, (kh - 18) / 2));
      g.stroke();
      g.restore();
    }
    const dt = t - this.luc;
    if (!this.kieu || dt < 0 || dt > NHIP.loi) return;
    const a = Math.min(1, dt / 0.12, (NHIP.loi - dt) / 0.25);
    g.save();
    g.globalAlpha = a;
    g.font = `700 14px ${font}`;
    const w = Math.min(kw + 60, g.measureText(this.loi).width + 26);
    const cx = kx + kw / 2;
    const cy = ky + kh + 12 + this.loiDy;
    g.beginPath();
    g.roundRect(cx - w / 2, cy - 12, w, 24, 12);
    g.fillStyle = 'rgba(251,244,228,.95)';
    g.fill();
    g.lineWidth = 1.6;
    g.strokeStyle = this.kieu === 'dung' ? MAU_DUNG : MAU_SAI;
    g.stroke();
    g.fillStyle = this.kieu === 'dung' ? MAU_DUNG : MAU_SAI;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText(this.loi, cx, cy + 1, w - 14);
    g.restore();
  }

  /** Đúng: loé sáng quanh ô đề + hạt sao bung ra; sai: phủ đỏ nhạt mờ dần (R-TRO-18). [o] = lòng ô đề (đã dịch theo rung). */
  private veNen(g: CanvasRenderingContext2D, t: number, o: ViTri): void {
    const dt = t - this.luc;
    if (!this.kieu || dt < 0) return;
    const [x, y, w, h] = o;
    const cx = x + w / 2;
    const cy = y + h / 2;
    if (this.kieu === 'sai') {
      if (dt > NHIP.do) return;
      g.save();
      g.globalAlpha = 0.16 * (1 - dt / NHIP.do);
      g.fillStyle = MAU_SAI;
      g.beginPath();
      g.roundRect(x, y, w, h, Math.min(16, h / 2));
      g.fill();
      g.restore();
      return;
    }
    if (dt < NHIP.loe) {
      g.save();
      const a = 1 - dt / NHIP.loe;
      const r = Math.max(w, h) * (this.giam ? 0.6 : 0.5 + 0.25 * (dt / NHIP.loe));
      const loe = g.createRadialGradient(cx, cy, 4, cx, cy, r);
      loe.addColorStop(0, `rgba(255,246,200,${0.55 * a})`);
      loe.addColorStop(1, 'rgba(255,246,200,0)');
      g.fillStyle = loe;
      g.fillRect(cx - r, cy - r, r * 2, r * 2);
      g.restore();
    }
    for (let i = 0; i < NHIP.saoSo; i++) {
      const s = hatSao(i, dt, this.giam);
      if (!s) break;
      veSao(g, cx + s.dx + (s.dx > 0 ? w / 2 - 20 : -w / 2 + 20) * 0.5, cy + s.dy, s.r, s.alpha);
    }
  }

  /** Chữ "Liên tiếp ×n" to dần dưới dòng lời khi đúng liên tiếp ≥ 3 (R-TRO-18). */
  private veCombo(g: CanvasRenderingContext2D, t: number, font: string, cx: number, cy: number): void {
    if (this.kieu !== 'dung' || this.chuoi < COMBO_CHU_TU) return;
    const c = chuCombo(t - this.luc, this.giam);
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
    const chu = `Liên tiếp ×${this.chuoi}`;
    g.strokeText(chu, 0, 0);
    g.fillStyle = '#FFD86B';
    g.fillText(chu, 0, 0);
    g.restore();
  }

  /** "+1" bay lên từ dưới vào ô điểm tâm ([x], [y]) khi vừa đúng (R-TRO-18). */
  veDiem(g: CanvasRenderingContext2D, t: number, x: number, y: number, font: string): void {
    if (this.kieu !== 'dung') return;
    const c = congBay(t - this.luc, this.giam);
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
