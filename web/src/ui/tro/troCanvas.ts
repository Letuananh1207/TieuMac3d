/**
 * Màn trò từ vựng 2D phủ lên cảnh (R-TRO-1/9, V-262): một `<canvas>` toàn màn, nền đáy biển phủ kín (cover), nội dung dựng
 * trong **khung 844 × 390** (toạ độ như ảnh mẫu thiết kế 2026-11-24.2) co vừa vùng an toàn (contain), DPR ≤ 1,5 (rule 4). Vòng
 * vẽ `requestAnimationFrame` chỉ chạy khi mở. Chạm → toạ độ khung → cảnh đang mở. Esc → đóng. DOM dựng bằng `createElement`.
 * Đồng hồ màn **đóng băng** khi tab ẩn / thẻ kết quả hiện (R-TRO-15 — vòng vẽ ngừng, mở lại chạy tiếp đúng chỗ). Lớp nút phủ
 * (nút nhạc / tiếng — R-TRO-12) vẽ trên mọi màn, nhận chạm trước màn.
 */
import type { Anh, NenTro, TroArt, ViTri } from './troArt';
import { DongHo } from './troHieuUng';
import './tro.css';
import { napPinyinFont } from './pinyinFont';

// Lora thiếu ǐ ǒ ǚ… → mặt chữ bù (pinyin trong trò + thẻ kết quả — V-325)
napPinyinFont();

/** Khung thiết kế: ảnh mẫu ngang 844 × 390 (`games/tuVungTro/cauChu.ts` dùng cùng số — ui không import games). */
const KHUNG_W = 844;
const KHUNG_H = 390;

/** Mật độ điểm ảnh tối đa (rule 4 — như renderer cảnh). */
const DPR_TOI_DA = 1.5;

/** Một màn vẽ trên canvas (màn chọn màn, màn chơi). */
export interface TroCanh {
  /** vẽ một khung; [t] = giây từ lúc mở màn này; toạ độ khung 844 × 390 */
  ve(g: CanvasRenderingContext2D, t: number): void;
  /** chạm ở (x, y) khung lúc [t] */
  cham(x: number, y: number, t: number): void;
  /** kéo (ngón đang giữ) tới (x, y) */
  keo?(x: number, y: number, t: number): void;
  /** nhấc ngón ở (x, y) */
  tha?(x: number, y: number, t: number): void;
  /** phím (bản máy tính — Cua về vỏ: 1–4); `true` = đã dùng */
  phim?(key: string, t: number): boolean;
  /** hình nền của màn (thiếu = nền chung) */
  readonly nen?: NenTro;
  /** dời cột nút Nhạc / Tiếng xuống (điểm khung) — màn có nút riêng ngay dưới nút đóng (loa Mò ngọc v2) */
  readonly phuDy?: number;
}

/** Lớp phủ trên mọi màn (nút nhạc / tiếng): vẽ sau màn, nhận chạm trước (trả `true` = đã dùng chạm). */
export interface TroPhu {
  ve(g: CanvasRenderingContext2D, dy: number): void;
  cham(x: number, y: number, dy: number): boolean;
}

/** Chữ: Việt (Lora đậm — như tên trò HUD), Hán (Noto Serif SC đậm đóng gói). */
export const FONT_VIET = '"Lora", Georgia, serif';
export const FONT_HAN = '"Han Serif", "Noto Serif SC", serif';

const saPx = (name: string): number => {
  const v = parseFloat(getComputedStyle(document.documentElement).getPropertyValue(name));
  return Number.isFinite(v) ? v : 0;
};

export class TroCanvas {
  private readonly root = document.createElement('div');
  private readonly canvas = document.createElement('canvas');
  /** lớp DOM theo khung 844 × 390 (toạ độ như artboard — thẻ kết quả, hộp "Rời ván?", viên điểm), co theo [k] */
  private readonly khungEl = document.createElement('div');
  private readonly g: CanvasRenderingContext2D;
  private canh: TroCanh | null = null;
  private readonly dongHo = new DongHo();
  private raf = 0;
  private k = 1;
  private ox = 0;
  private oy = 0;
  private dpr = 1;
  private onEsc: (() => void) | null = null;

  constructor(
    private readonly art: () => TroArt | null,
    private readonly phu: TroPhu | null = null,
  ) {
    this.root.id = 'tro';
    this.root.hidden = true;
    this.canvas.setAttribute('aria-label', 'Màn trò chơi');
    this.khungEl.className = 'tro-khung';
    this.root.append(this.canvas, this.khungEl);
    document.body.append(this.root);
    const g = this.canvas.getContext('2d');
    if (!g) throw new Error('canvas 2D không có');
    this.g = g;
    const kh = (e: PointerEvent): [number, number] => {
      const r = this.canvas.getBoundingClientRect();
      return [(e.clientX - r.left - this.ox) / this.k, (e.clientY - r.top - this.oy) / this.k];
    };
    this.canvas.addEventListener('pointerdown', (e) => {
      if (!this.canh) return;
      e.preventDefault();
      this.canvas.setPointerCapture?.(e.pointerId);
      const [x, y] = kh(e);
      if (this.phu?.cham(x, y, this.canh.phuDy ?? 0)) return;
      this.canh.cham(x, y, this.now());
    });
    this.canvas.addEventListener('pointermove', (e) => {
      if (this.canh?.keo && e.buttons) this.canh.keo(...kh(e), this.now());
    });
    const tha = (e: PointerEvent) => this.canh?.tha?.(...kh(e), this.now());
    this.canvas.addEventListener('pointerup', tha);
    this.canvas.addEventListener('pointercancel', tha);
    window.addEventListener('keydown', (e) => {
      if (!this.root.hidden && e.key === 'Escape' && this.onEsc) {
        e.preventDefault();
        this.onEsc();
      } else if (!this.root.hidden && this.canh?.phim?.(e.key, this.now())) e.preventDefault();
    });
    window.addEventListener('resize', () => {
      this.doKhung();
      if (this.open && !this.raf) this.veKhung();
    });
    document.addEventListener('visibilitychange', () => this.dongBang('an', document.hidden));
  }

  /**
   * Đóng băng đồng hồ màn vì [lyDo] ('an' = tab ẩn, 'the' = thẻ kết quả, 'hop' = hộp "Rời ván?" — R-TRO-15): dừng vòng vẽ;
   * hết mọi lý do → chạy tiếp.
   */
  dongBang(lyDo: 'an' | 'the' | 'hop', on: boolean): void {
    const ms = performance.now();
    if (on) this.dongHo.dong(lyDo, ms);
    else this.dongHo.mo(lyDo, ms);
    if (this.dongHo.dangDong) {
      cancelAnimationFrame(this.raf);
      this.raf = 0;
    } else if (this.open && !this.raf) this.raf = requestAnimationFrame(this.loop);
  }

  /** Vẽ lại một khung (đổi lớp phủ lúc đang đóng băng). */
  veLai(): void {
    if (this.open && !this.raf) this.veKhung();
  }

  /** Lớp DOM phủ cả màn (nền tối, pháo giấy). */
  get layer(): HTMLElement {
    return this.root;
  }

  /** Lớp DOM theo khung 844 × 390 (đặt bằng toạ độ artboard). */
  get khung(): HTMLElement {
    return this.khungEl;
  }

  get open(): boolean {
    return !this.root.hidden;
  }

  /** Mở màn phủ (chưa có cảnh → chỉ nền); [onEsc] = Esc. */
  show(onEsc: () => void): void {
    this.onEsc = onEsc;
    this.root.hidden = false;
    this.doKhung();
    if (!this.raf && !this.dongHo.dangDong) this.raf = requestAnimationFrame(this.loop);
  }

  /** Đổi màn đang vẽ (đặt lại đồng hồ màn). */
  set(canh: TroCanh | null): void {
    this.canh = canh;
    this.dongHo.datLai(performance.now());
    this.dongBang('the', false);
  }

  hide(): void {
    this.root.hidden = true;
    this.canh = null;
    this.onEsc = null;
    this.dongHo.mo('the', performance.now());
    this.dongHo.mo('hop', performance.now());
    this.khungEl.replaceChildren();
    cancelAnimationFrame(this.raf);
    this.raf = 0;
  }

  private now(): number {
    return this.dongHo.gio(performance.now());
  }

  /** Cỡ canvas theo cửa sổ + vùng an toàn: khung 844 × 390 co vừa (contain), giữa vùng an toàn. */
  private doKhung(): void {
    if (this.root.hidden) return;
    const W = window.innerWidth;
    const H = window.innerHeight;
    this.dpr = Math.min(DPR_TOI_DA, window.devicePixelRatio || 1);
    this.canvas.width = Math.round(W * this.dpr);
    this.canvas.height = Math.round(H * this.dpr);
    const [t, r, b, l] = ['--sa-top', '--sa-right', '--sa-bottom', '--sa-left'].map(saPx);
    const w = Math.max(1, W - l - r);
    const h = Math.max(1, H - t - b);
    this.k = Math.min(w / KHUNG_W, h / KHUNG_H);
    this.ox = l + (w - KHUNG_W * this.k) / 2;
    this.oy = t + (h - KHUNG_H * this.k) / 2;
    this.khungEl.style.transform = `translate(${this.ox}px, ${this.oy}px) scale(${this.k})`;
  }

  private readonly loop = (): void => {
    this.raf = requestAnimationFrame(this.loop);
    this.veKhung();
  };

  private veKhung(): void {
    const g = this.g;
    const W = this.canvas.width;
    const H = this.canvas.height;
    const art = this.art();
    g.setTransform(1, 0, 0, 1, 0, 0);
    if (art) {
      // nền phủ kín màn (cover), neo giữa
      const nen = art[this.canh?.nen ?? 'nen'];
      const s = Math.max(W / nen.w, H / nen.h);
      g.drawImage(nen.img, (W - nen.w * s) / 2, (H - nen.h * s) / 2, nen.w * s, nen.h * s);
    } else {
      g.fillStyle = '#5FB7B0';
      g.fillRect(0, 0, W, H);
    }
    if (!this.canh) return;
    const d = this.dpr;
    g.setTransform(this.k * d, 0, 0, this.k * d, this.ox * d, this.oy * d);
    // nền vẽ lại đúng khung 844 × 390 (hang, án trong nền khớp chỗ nhãn / ngọc code vẽ, kể cả màn khác tỉ lệ)
    if (art) g.drawImage(art[this.canh.nen ?? 'nen'].img, 0, 0, KHUNG_W, KHUNG_H);
    this.canh.ve(g, this.now());
    this.phu?.ve(g, this.canh.phuDy ?? 0);
  }
}

/** Vẽ hình [a] vào ô [v] (khung), lật ngang nếu [lat]; [xam] = bản xám; [k] = phóng quanh tâm; [xoay] (rad); [alpha]. */
export function veHinh(g: CanvasRenderingContext2D, a: Anh, v: ViTri, o: { lat?: boolean; xam?: boolean; k?: number; alpha?: number; xoay?: number } = {}): void {
  const [x, y, w, h] = v;
  const k = o.k ?? 1;
  const cx = x + w / 2;
  const cy = y + h / 2;
  g.save();
  if (o.alpha !== undefined) g.globalAlpha = o.alpha;
  g.translate(cx, cy);
  if (o.xoay) g.rotate(o.xoay);
  g.scale(o.lat ? -k : k, k);
  g.drawImage(o.xam ? a.xam : a.img, -w / 2, -h / 2, w, h);
  g.restore();
}

/**
 * Vẽ hình [a] (cỡ khung của ô [v]) sao cho điểm [neo] trong hình (đơn vị khung) rơi vào (x, y); [lat] = lật ngang quanh điểm neo,
 * [k] = phóng quanh điểm neo, [xoay] (rad), [alpha] nhân với độ trong hiện tại.
 */
export function veTaiDiem(
  g: CanvasRenderingContext2D,
  a: Anh,
  v: ViTri,
  neo: readonly [number, number],
  x: number,
  y: number,
  o: { lat?: boolean; k?: number; alpha?: number; xoay?: number } = {},
): void {
  const k = o.k ?? 1;
  g.save();
  if (o.alpha !== undefined) g.globalAlpha *= Math.max(0, o.alpha);
  g.translate(x, y);
  if (o.xoay) g.rotate(o.xoay);
  g.scale(o.lat ? -k : k, k);
  g.drawImage(a.img, -neo[0], -neo[1], v[2], v[3]);
  g.restore();
}

/** Ô [v] dời tâm về (cx, cy), giữ cỡ. */
export const taiTam = (v: ViTri, cx: number, cy: number): ViTri => [cx - v[2] / 2, cy - v[3] / 2, v[2], v[3]];

/** Viết chữ giữa (x, y), co cỡ cho vừa [maxW]. */
export function vietChu(g: CanvasRenderingContext2D, text: string, x: number, y: number, o: { size: number; font: string; color: string; maxW: number; weight?: number }): void {
  let size = o.size;
  g.font = `${o.weight ?? 700} ${size}px ${o.font}`;
  const w = g.measureText(text).width;
  if (w > o.maxW) {
    size = Math.max(9, Math.floor((size * o.maxW) / w));
    g.font = `${o.weight ?? 700} ${size}px ${o.font}`;
  }
  g.fillStyle = o.color;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText(text, x, y);
}

/** Gọi nạp phông cho chữ sắp vẽ (phông Hán cắt theo khúc — nạp khi cần; vẽ lại mỗi khung nên nạp xong là hiện đúng). */
export function napChu(text: string, font: string): void {
  if (!text || !document.fonts?.load) return;
  void document.fonts.load(`700 20px ${font}`, text).catch(() => undefined);
}
