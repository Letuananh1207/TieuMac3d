/**
 * Hiệu ứng + nhịp trò từ vựng 2D (V-263 — R-TRO-13/14/15), dùng chung cho Câu cá / Đưa cá / Xâu ngọc. Phần thuần (có test):
 * hàm nhịp (rung, nảy, lắc, phóng vào, mờ ra), nhịp kết thúc, pháo giấy, đồng hồ đóng băng `DongHo`, hẹn giờ có khoá `HenGio`.
 * `PhanHoi` giữ trạng thái đúng / sai của một màn chơi và vẽ lên khung đề (canvas). Số theo trò mẫu
 * (`docs/tham_khao/tro-mau-hieu-ung-am.md` mục 2–3, 5).
 */
import { VI_TRI, type ViTri } from './troArt';
import { COMBO_CHU_TU, veCombo, veCong, veNenDe } from './troLoe';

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
} as const;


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

  /** Sai lúc [t]: rung, viền đỏ; [mang] = chỉ số biểu tượng mạng vừa xám (nảy) — trò không mạng (V-324) bỏ trống. */
  sai(t: number, mang = -1): void {
    this.kieu = 'sai';
    this.luc = t;
    this.loi = LOI_SAI;
    this.mangMat = mang;
    this.chuoi = 0;
  }

  /** Cắt chuỗi đúng (Cua về vỏ: Sóng tràn — R-TRO-10). */
  catChuoi(): void {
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
    if (this.kieu) veNenDe(g, this.kieu === 'dung', t - this.luc, [kx + 20 + this.deDx(t), ky + 9, kw - 40, kh - 18], this.giam);
    if (this.kieu === 'dung' && this.chuoi >= COMBO_CHU_TU) veCombo(g, this.chuoi, t - this.luc, font, kx + kw / 2, ky + kh + 40 + this.loiDy, this.giam);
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

  /** "+1" bay lên vào ô điểm tâm ([x], [y]) khi vừa đúng (R-TRO-18). */
  veDiem(g: CanvasRenderingContext2D, t: number, x: number, y: number, font: string): void {
    if (this.kieu === 'dung') veCong(g, t - this.luc, x, y, font, this.giam);
  }
}
