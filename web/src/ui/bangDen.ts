/**
 * Bảng đen chữ động của buổi giảng (R-LOP-8 — thiết kế 2026-11-22.25): **một mặt phẳng** phủ lên mặt bảng Học Đường, vật liệu
 * `MeshBasicMaterial` + `CanvasTexture` 1024 × 690 (≈ 2,8 MB) — chỉ thêm 1 draw call khi đang có buổi giảng (rule 4). Nét phấn từ
 * `zones/bangGiang.ts` (hệ 356 × 240 đơn vị bảng); nét mới "viết dần" trong `VIET_GIAY` (cập nhật texture ≤ 20 lần / s). Chạm: tia
 * vào mặt bảng → toạ độ UV → ô (`hit`). Hình minh hoạ của từ: ảnh `hinh/` (như Sổ từ) nạp khi cần, vẽ lại khi xong.
 */
import * as THREE from 'three';
import { BANG_H, BANG_W, loaW, oTai, PHAN, type Doan, type KieuChu, type Net } from '../zones/bangGiang';
import { VIET_GIAY } from '../zones/lopHocGiang';

const CW = 1024;
const CH = Math.round((CW * BANG_H) / BANG_W);
const S = CW / BANG_W;
/** Nền bảng (thiết kế: loang xanh đen từ #3E4D43 giữa ra #26302A mép). */
const NEN_GIUA = '#3E4D43';
const NEN_MEP = '#26302A';
const VE_MOI_GIAY = 20;

function font(k: KieuChu, co: number, dam = 600): string {
  const px = (co * S).toFixed(1);
  if (k === 'han') return `${dam} ${px}px "Han Serif", "Noto Serif CJK SC", "Noto Serif SC", serif`;
  if (k === 'viet') return `${dam} ${px}px "Be Vietnam Pro", system-ui, sans-serif`;
  return `${k === 'loraI' ? 'italic ' : ''}${dam} ${px}px Lora, Georgia, serif`;
}

const rgba = (hex: string, a: number): string => {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
};

export class BangDen {
  readonly mesh: THREE.Mesh;
  private readonly canvas: HTMLCanvasElement;
  private readonly g: CanvasRenderingContext2D;
  private readonly tex: THREE.CanvasTexture;
  private nets: Net[] = [];
  /** tiến độ viết nét mới 0…1 */
  private p = 1;
  private cho = 0;
  private readonly anh = new Map<string, HTMLImageElement | null>();

  /** [w] × [h] m; [hinh] = đường dẫn ảnh minh hoạ của từ (không có → `null`). */
  constructor(
    w: number,
    h: number,
    private readonly hinh: (tu: string) => string | null,
  ) {
    this.canvas = document.createElement('canvas');
    this.canvas.width = CW;
    this.canvas.height = CH;
    this.g = this.canvas.getContext('2d')!;
    this.tex = new THREE.CanvasTexture(this.canvas);
    this.tex.colorSpace = THREE.SRGBColorSpace;
    this.tex.anisotropy = 4;
    const mat = new THREE.MeshBasicMaterial({ map: this.tex, color: '#e6e6e6' });
    this.mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
    this.mesh.name = 'bang-den';
    this.mesh.visible = false;
    // font chữ phấn nạp xong → vẽ lại cho đúng mặt chữ
    void Promise.allSettled([
      document.fonts.load(font('loraI', 20), 'aăâ'),
      document.fonts.load(font('lora', 20), 'aǎà'),
      document.fonts.load(font('viet', 12, 700), 'aă'),
    ]).then(() => this.ve());
  }

  /** Đặt nét mới; [viet] = nét `moi` hiện dần. */
  set(nets: Net[], viet: boolean): void {
    this.nets = nets;
    this.p = viet && nets.some((n) => n.moi) ? 0 : 1;
    this.cho = 0;
    for (const n of nets) if (n.k === 'hinh') this.napAnh(n.tu);
    this.ve();
  }

  /** Đang viết dần. */
  get viet(): boolean {
    return this.p < 1;
  }

  /** Viết xong ngay (chạm để bỏ qua / tạm dừng không dùng). */
  xong(): void {
    if (this.p >= 1) return;
    this.p = 1;
    this.ve();
  }

  update(dt: number): void {
    if (this.p >= 1) return;
    this.p = Math.min(1, this.p + dt / VIET_GIAY);
    this.cho -= dt;
    if (this.cho > 0 && this.p < 1) return;
    this.cho = 1 / VE_MOI_GIAY;
    this.ve();
  }

  /** Ô trúng ở toạ độ UV mặt bảng; không trúng ô → `null`. */
  hit(uv: THREE.Vector2): string | null {
    return oTai(this.nets, uv.x * BANG_W, (1 - uv.y) * BANG_H);
  }

  dispose(): void {
    this.tex.dispose();
    (this.mesh.material as THREE.Material).dispose();
    this.mesh.geometry.dispose();
  }

  private napAnh(tu: string): void {
    if (this.anh.has(tu)) return;
    const url = this.hinh(tu);
    if (!url) {
      this.anh.set(tu, null);
      return;
    }
    const img = new Image();
    this.anh.set(tu, null);
    img.onload = () => {
      this.anh.set(tu, img);
      this.ve();
    };
    img.src = url;
  }

  private ve(): void {
    const g = this.g;
    const grad = g.createRadialGradient(CW * 0.4, CH * 0.35, 0, CW * 0.4, CH * 0.35, CW * 0.75);
    grad.addColorStop(0, NEN_GIUA);
    grad.addColorStop(1, NEN_MEP);
    g.fillStyle = grad;
    g.fillRect(0, 0, CW, CH);
    // vệt phấn xoá cũ
    for (const [x, y, r, a] of [
      [0.7, 0.7, 0.3, 0.05],
      [0.2, 0.8, 0.22, 0.04],
    ] as const) {
      const v = g.createRadialGradient(CW * x, CH * y, 0, CW * x, CH * y, CW * r);
      v.addColorStop(0, `rgba(255,255,255,${a})`);
      v.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = v;
      g.fillRect(0, 0, CW, CH);
    }
    const moi = this.nets.filter((n) => n.moi).sort((a, b) => a.y - b.y || a.x - b.x);
    for (const n of this.nets) {
      if (!n.moi || this.p >= 1) {
        this.net(n);
        continue;
      }
      // nét mới: lần lượt theo dòng, mỗi nét một khe của tiến độ, quét trái → phải
      const k = moi.indexOf(n);
      const f = Math.min(1, Math.max(0, this.p * moi.length - k));
      if (f <= 0) continue;
      g.save();
      if (f < 1) {
        const w = this.rong(n);
        const x0 = n.k === 'dong' && n.giua ? n.x - w / 2 : n.k === 'dong' && n.phai ? n.x - w : n.k === 'khoanh' ? n.x - n.r * 1.3 : n.x;
        g.beginPath();
        g.rect(0, 0, (x0 - 4 + w * f) * S, CH);
        g.clip();
      }
      this.net(n);
      g.restore();
    }
    this.tex.needsUpdate = true;
  }

  /** Bề ngang ước của nét (đơn vị bảng) — cho quét viết dần. */
  private rong(n: Net): number {
    if (n.k === 'dong') return this.doDong(n).w / S + (n.muiTen ? 40 : 0) + 8;
    if (n.k === 'khoanh') return n.r * 2.6 + 8;
    if (n.k === 'loa') return loaW(n.h) + 8;
    return ('w' in n ? n.w : n.s) + 8;
  }

  private doDong(n: Extract<Net, { k: 'dong' }>): { w: number; f: number; ws: number[] } {
    const g = this.g;
    const measure = (f: number) =>
      n.doan.map((d) => {
        g.font = font(d.kieu, d.co * f, d.dam);
        return g.measureText(d.s).width + (d.cach ?? 0) * S * f;
      });
    let ws = measure(1);
    let w = ws.reduce((a, b) => a + b, 0);
    let f = 1;
    if (n.maxW && w > n.maxW * S) {
      f = (n.maxW * S) / w;
      ws = measure(f);
      w = ws.reduce((a, b) => a + b, 0);
    }
    return { w, f, ws };
  }

  private net(n: Net): void {
    const g = this.g;
    g.save();
    g.shadowColor = 'rgba(246,243,234,0.3)';
    g.shadowBlur = 4;
    if (n.k === 'dong') this.dong(n);
    else if (n.k === 'vach') {
      g.translate(n.x * S, n.y * S);
      g.rotate(((n.xoay ?? 0) * Math.PI) / 180);
      g.fillStyle = rgba(n.mau, n.alpha);
      g.beginPath();
      g.roundRect(0, 0, n.w * S, n.h * S, n.h * S * 0.5);
      g.fill();
    } else if (n.k === 'o') this.o(n);
    else if (n.k === 'hinh') this.hinhTu(n);
    else if (n.k === 'loa') this.loa(n);
    else {
      g.strokeStyle = n.mau;
      g.lineWidth = 2.5 * S;
      g.beginPath();
      g.ellipse(n.x * S, n.y * S, n.r * 1.25 * S, n.r * 0.8 * S, -0.08, 0.15, Math.PI * 2 - 0.05);
      g.stroke();
    }
    g.restore();
  }

  private dong(n: Extract<Net, { k: 'dong' }>): void {
    const g = this.g;
    const { w, f, ws } = this.doDong(n);
    const top = Math.max(...n.doan.map((d) => d.co)) * f;
    const base = n.y * S + top * S * 0.86;
    let x = n.giua ? n.x * S - w / 2 : n.phai ? n.x * S - w : n.x * S;
    g.textBaseline = 'alphabetic';
    n.doan.forEach((d: Doan, i) => {
      x += (d.cach ?? 0) * S * f;
      g.font = font(d.kieu, d.co * f, d.dam);
      g.globalAlpha = d.alpha ?? 1;
      g.fillStyle = d.mau ?? PHAN.trang;
      g.fillText(d.s, x, base);
      const dw = ws[i] - (d.cach ?? 0) * S * f;
      if (d.to) this.to(d, x, base, dw, d.co * f * S);
      if (d.gach) {
        g.fillStyle = rgba(PHAN.vang, 0.85);
        g.fillRect(x, base + 4 * S * f * 0.7, dw, 1.6 * S);
      }
      x += dw;
    });
    g.globalAlpha = 1;
    if (n.muiTen) {
      // mũi tên phấn vàng chỉ vào phần đang đọc (thay phụ đề)
      const ax = x + 14 * S;
      const ay = base - top * S * 0.32;
      g.strokeStyle = rgba(PHAN.vang, 0.85);
      g.lineWidth = 2.2 * S;
      g.lineCap = 'round';
      g.lineJoin = 'round';
      g.beginPath();
      g.moveTo(ax + 21 * S, ay);
      g.lineTo(ax + 1 * S, ay);
      g.moveTo(ax + 7 * S, ay - 7 * S);
      g.lineTo(ax, ay);
      g.lineTo(ax + 7 * S, ay + 7 * S);
      g.stroke();
    }
  }

  /** Tô phấn vàng phần bộ của chữ [d] (ô chữ rộng [w], cỡ [px]): cắt theo các hình `to` rồi viết chồng chữ vàng. */
  private to(d: Doan, x: number, base: number, w: number, px: number): void {
    const g = this.g;
    const top = base - px * 0.88;
    g.save();
    g.beginPath();
    for (const [x0, y0, x1, y1] of d.to ?? []) g.rect(x + x0 * w, top + y0 * px, (x1 - x0) * w, (y1 - y0) * px);
    g.clip();
    g.fillStyle = PHAN.vang;
    g.fillText(d.s, x, base);
    g.restore();
  }

  private o(n: Extract<Net, { k: 'o' }>): void {
    const g = this.g;
    const mau = n.mau === 'dung' ? PHAN.xanh : n.mau === 'sai' ? PHAN.hong : n.mau === 'chon' ? PHAN.vang : PHAN.trang;
    const day = n.mau === 'phan' ? 1.6 : 2.5;
    g.beginPath();
    g.roundRect(n.x * S, n.y * S, n.w * S, n.h * S, [10 * S, 12 * S, 9 * S, 11 * S]);
    if (n.mau !== 'phan') {
      g.fillStyle = rgba(mau, n.mau === 'chon' ? 0.12 : 0.1);
      g.fill();
    }
    g.strokeStyle = n.mau === 'phan' ? rgba(PHAN.trang, 0.6) : mau;
    g.lineWidth = day * S;
    g.stroke();
    const chu = n.mau === 'dung' || n.mau === 'sai' ? mau : PHAN.trang;
    const cy = (n.y + n.h / 2) * S;
    const cx = (n.x + 8 + 10) * S;
    g.beginPath();
    g.arc(cx, cy, 10 * S, 0, Math.PI * 2);
    g.strokeStyle = n.mau === 'phan' ? rgba(PHAN.trang, 0.75) : chu;
    g.lineWidth = 1.5 * S;
    g.stroke();
    g.fillStyle = chu;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.font = font('viet', 11.5, 700);
    g.fillText(n.so, cx, cy + 0.5 * S);
    g.textAlign = 'left';
    g.font = font(n.kieu, n.co, 700);
    const maxW = (n.w - 36 - (n.dau ? 26 : 8)) * S;
    const tw = g.measureText(n.nhan).width;
    if (tw > maxW) g.font = font(n.kieu, (n.co * maxW) / tw, 700);
    g.fillText(n.nhan, (n.x + 36) * S, cy + (n.kieu === 'han' ? 1 : 0.5) * S);
    if (n.phu) {
      // chữ phụ (tên Hán Việt của bộ — thiết kế `LopBoThu-kiem-tra-*`: Hán 24 + Hán Việt 14 nghiêng)
      const hw = g.measureText(n.nhan).width;
      g.font = font('loraI', 14, 600);
      g.fillText(n.phu, (n.x + 36) * S + hw + 8 * S, cy + 0.5 * S, (n.w - 36 - (n.dau ? 26 : 8)) * S - hw - 8 * S);
    }
    if (!n.dau) return;
    const mx = (n.x + n.w - 6 - 11) * S;
    g.strokeStyle = chu;
    g.lineWidth = 3 * S;
    g.lineCap = 'round';
    g.lineJoin = 'round';
    g.beginPath();
    if (n.dau === 'dung') {
      g.moveTo(mx - 8 * S, cy + 1 * S);
      g.lineTo(mx - 2 * S, cy + 7 * S);
      g.lineTo(mx + 8 * S, cy - 7 * S);
    } else {
      g.moveTo(mx - 7 * S, cy - 7 * S);
      g.lineTo(mx + 7 * S, cy + 7 * S);
      g.moveTo(mx + 7 * S, cy - 7 * S);
      g.lineTo(mx - 7 * S, cy + 7 * S);
    }
    g.stroke();
  }

  /**
   * Loa phấn (thiết kế 2026-12-02.3, viewBox 57 × 30, nét 2,2): thân loa trắng; chờ = hai sóng trắng (sóng hai mờ 70 %); đang đọc = hai
   * sóng vàng + sóng ba vàng mờ + 3 chấm; không có âm = mờ 35 % + gạch hồng.
   */
  private loa(n: Extract<Net, { k: 'loa' }>): void {
    const g = this.g;
    const k = (n.h / 30) * S;
    g.translate(n.x * S, n.y * S);
    g.scale(k, k);
    g.lineWidth = 2.2;
    g.lineCap = 'round';
    g.lineJoin = 'round';
    g.shadowBlur = 4 / k;
    if (n.tat) g.globalAlpha = 0.35;
    const net = (d: string, mau: string, a = 1): void => {
      g.globalAlpha = (n.tat ? 0.35 : 1) * a;
      g.strokeStyle = mau;
      g.stroke(new Path2D(d));
    };
    const than = new Path2D('M3 11h6l8-7v22l-8-7H3z');
    g.fillStyle = rgba(PHAN.trang, 0.12);
    g.fill(than);
    g.strokeStyle = PHAN.trang;
    g.stroke(than);
    if (n.tat) {
      g.globalAlpha = 1;
      net('M24 9l10 12M34 9L24 21', PHAN.hong);
      return;
    }
    const song = n.doc ? PHAN.vang : PHAN.trang;
    net('M22 10a7 7 0 0 1 0 10', song);
    net('M27 6a12 12 0 0 1 0 18', song, n.doc ? 1 : 0.7);
    if (!n.doc) return;
    net('M32 2.5a17 17 0 0 1 0 25', PHAN.vang, 0.6);
    net('M40 15h3M46 15h3M52 15h3', PHAN.vang, 0.5);
  }

  private hinhTu(n: Extract<Net, { k: 'hinh' }>): void {
    const img = this.anh.get(n.tu);
    if (!img) return;
    const g = this.g;
    const s = n.s * S;
    g.translate((n.x + n.s / 2) * S, (n.y + n.s / 2) * S);
    g.rotate((-4 * Math.PI) / 180);
    g.shadowColor = 'rgba(0,0,0,0.4)';
    g.shadowBlur = 4 * S;
    g.shadowOffsetY = 2 * S;
    g.fillStyle = '#F7F0DF';
    g.fillRect(-s / 2, -s / 2, s, s);
    g.shadowColor = 'transparent';
    const pad = 3 * S;
    const k = Math.min((s - 2 * pad) / img.naturalWidth, (s - 2 * pad) / img.naturalHeight);
    const iw = img.naturalWidth * k;
    const ih = img.naturalHeight * k;
    g.drawImage(img, -iw / 2, -ih / 2, iw, ih);
    g.fillStyle = '#E0533B';
    g.beginPath();
    g.arc(0, -s / 2, 3.5 * S, 0, Math.PI * 2);
    g.fill();
  }
}
