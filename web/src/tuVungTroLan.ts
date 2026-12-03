/**
 * Màn **Lặn theo tiếng tù và** của trò từ vựng 2D (R-TRO-16, V-325 — thay màn Mò ngọc trai): biển sâu cuộn ngang 3 lớp (rạn xa · rong
 * giữa · bọt gần + cát đáy), Tiểu Mặc tự bơi sang phải ở mép trái trong 3 làn; Tôm Binh (góc trên) thổi tù và rồi đọc âm từ, cột 3
 * bong bóng mang chữ Hán trôi tới — lái làn (vuốt, chạm làn, ↑ ↓ / W S) để xuyên bong bóng đúng. Sai → bong bóng vỡ xám, bong bóng đúng
 * nháy xanh, hỏi lại; sứa → giật lùi, chậm 1 s; khí bọt (góc trên trái) hết → nổi lên lấy hơi. Tiểu Mặc dùng sprite bơi `tm-dc-*`;
 * bong bóng, sứa, Tôm Binh, nền là **hình vẽ code tạm** — chờ ảnh Gemini (`docs/phieu_thiet_ke/2026-12-04-tro-lan-tu-va.md`). Luật
 * thuần `games/tuVungTro/lanTuVa.ts`. Cùng tầng `main.ts`.
 */
import { nghiaNgan, type CauTro } from './games/tuVungTro/de';
import { LAN, VanLan, type Cot, type SuKien } from './games/tuVungTro/lanTuVa';
import { TuThe } from './games/tuVungTro/tuThe';
import type { KetQuaVan } from './games/tuVungTro/van';
import { MAU_CHU } from './tuVungTroVe';
import { VI_TRI, type TroArt } from './ui/tro/troArt';
import { FONT_HAN, FONT_VIET, napChu, veHinh, vietChu, type TroCanh } from './ui/tro/troCanvas';
import { KET_THUC, MAU_DUNG, MAU_SAI, PhanHoi } from './ui/tro/troHieuUng';
import { HUD, trungDong, veHud, veTieuMac } from './ui/tro/troHud';
import { hatSao, LOE } from './ui/tro/troLoe';
import type { AmTro } from './ui/tro/troBoAm';
import type { Tu } from './zones/tuVung/tu';

/** Tâm y 3 làn; Tiểu Mặc (neo tóc của sprite bơi) ở x cố định, neo cao hơn tâm làn. */
const LAN_Y = [184, 256, 328] as const;
const TM = { x: 150, dy: -22, k: 0.62, layHoiY: 136 };
const R_BONG = 31;
/** Tôm Binh trên góc phải (giữa ô đề và ô điểm); lời nói bên phải. */
const TOM = { x: 588, y: 92 };
/** Khí bọt góc trên trái. */
const KHI = { x: 30, y: 44, so: 8, buoc: 23, r: 9 };
const LOA = { x: VI_TRI['mn-loa'][0] + VI_TRI['mn-loa'][2] / 2, y: VI_TRI['mn-loa'][1] + VI_TRI['mn-loa'][3] / 2, r: 26 };
const DAY_Y = 364;
const T_DOC = 1.4;
const T_NO = 0.55;
const T_NHAY = 0.9;
const T_NOI = 1.3;
const T_TU_VA = 0.9;
const BAM = 12;

export interface LanMo {
  cau: readonly CauTro[];
  rand: () => number;
  xong(kq: KetQuaVan): void;
  dong(): void;
  am(id: AmTro): void;
  /** đọc âm từ (R-AM-5) — hạ nhạc nền lúc đọc */
  doc(t: Tu): void;
}

/** Hiệu ứng bong bóng chốt: nổ ngọc (đúng) / vỡ xám (sai). */
interface No {
  x: number;
  y: number;
  chu: string;
  dung: boolean;
  t: number;
}

export class LanTuVaCanh implements TroCanh {
  readonly nen = 'mn-nen' as const;
  /** loa ngay dưới nút đóng → cột nút Nhạc / Tiếng dời xuống */
  readonly phuDy = 74;
  private readonly hud = HUD.mn;
  private readonly van: VanLan;
  private readonly ph = new PhanHoi();
  private readonly tm = new TuThe();
  private readonly tom = new TuThe();
  private tmY: number = LAN_Y[1] + TM.dy;
  private readonly no: No[] = [];
  /** cột đã chốt sai: lúc chốt (bong bóng đúng nháy xanh) */
  private readonly nhay = new Map<Cot, number>();
  private tTuVa = -9;
  private tDoc = -9;
  private tDoiLan = -9;
  private noi: { chu: string; t: number; dung: boolean } | null = null;
  private giu: { x0: number; y0: number; doi: boolean } | null = null;
  private tTruoc = -1;
  private hetLuc = -1;
  private daBao = false;

  constructor(
    private readonly art: TroArt,
    private readonly m: LanMo,
  ) {
    this.van = new VanLan(m.cau, m.rand);
    napChu(m.cau.flatMap((c) => c.phuongAn.map((t) => t.han)).join(''), FONT_HAN);
    napChu('KhíGiỏi lắm!Tuyệt vời!Tiếc quá!Lên lấy hơi!Nghe tù và — bơi vào chữ đúng', FONT_VIET);
  }

  tienDo(): [number, number] {
    return [this.van.daXong, this.van.tong];
  }

  /* ---------- vẽ ---------- */

  ve(g: CanvasRenderingContext2D, t: number): void {
    const dt = this.tTruoc < 0 ? 0 : Math.min(0.1, Math.max(0, t - this.tTruoc));
    this.tTruoc = t;
    for (const e of this.van.chay(dt)) this.suKien(e, t);
    const giam = this.ph.giam;
    const q = this.van.quang;
    this.veNen(g, t, q);
    // làn: vệt sáng mờ chạy ngược
    g.save();
    g.setLineDash([18, 26]);
    g.lineDashOffset = q % 44;
    g.lineWidth = 2;
    g.strokeStyle = 'rgba(255,255,255,.13)';
    for (const y of LAN_Y) {
      g.beginPath();
      g.moveTo(0, y + 30);
      g.lineTo(844, y + 30);
      g.stroke();
    }
    g.restore();
    for (const s of this.van.sua) this.veSua(g, s.x, LAN_Y[s.lan], t, s.cham);
    for (const c of this.van.troi) this.veCot(g, c, t);
    if (this.van.cot) this.veCot(g, this.van.cot, t);
    // Tiểu Mặc: bám làn, giật lùi khi choáng, nổi lên khi lấy hơi
    const dichY = this.van.layHoi > 0 ? TM.layHoiY : LAN_Y[this.van.lan] + TM.dy;
    this.tmY += (dichY - this.tmY) * (1 - Math.exp(-(this.van.layHoi > 0 ? 3 : BAM) * dt));
    const ch = this.van.choang;
    const lui = ch > 0 && !giam ? -26 * Math.sin((ch / LAN.suaGiay) * Math.PI * 0.5) : 0;
    const lac = ch > 0 && !giam ? Math.sin(t * 40) * 0.08 : 0;
    const boi = giam ? 0 : Math.sin(t * 5) * 2.5;
    this.veBotSau(g, TM.x + lui - 12, this.tmY + 30, t);
    // đổi làn → tư thế "làm" (đạp nước) 0,3 s
    const ma = this.tm.ma(t);
    veTieuMac(g, this.art, 'dc', ma === 'cho' && t - this.tDoiLan < 0.3 ? 'lam' : ma, TM.x + lui, this.tmY + boi, { k: TM.k, xoay: lac });
    if (ch > 0) this.veChoang(g, TM.x + lui + 20, this.tmY - 10, t);
    for (let i = this.no.length - 1; i >= 0; i--) if (!this.veNo(g, this.no[i], t)) this.no.splice(i, 1);
    this.veTom(g, t);
    this.veKhi(g, t);
    veHud(g, this.art, this.hud, { de: 'Nghe tù và — bơi vào chữ đúng', diem: `${this.van.daXong} / ${this.van.tong}`, mang: null, font: FONT_VIET, size: 15, ph: this.ph, t });
    this.veLoa(g, t);
    this.veNoi(g, t);
    if (this.van.ketThuc) {
      if (this.hetLuc < 0) {
        this.hetLuc = t;
        this.tm.hetVan(true);
        this.tom.hetVan(true);
      }
      if (!this.daBao && t - this.hetLuc >= KET_THUC.choThang + T_NO) {
        this.daBao = true;
        this.m.xong(this.van.ketQua());
      }
    }
  }

  /** Nền biển sâu 3 lớp cuộn (code tạm): nước + tia nắng, rạn xa (0,15), rong giữa (0,45), cát đáy (1), bọt gần (1,3). */
  private veNen(g: CanvasRenderingContext2D, t: number, q: number): void {
    const gr = g.createLinearGradient(0, 0, 0, 390);
    gr.addColorStop(0, '#8FD8E4');
    gr.addColorStop(0.45, '#4FA9C9');
    gr.addColorStop(1, '#2C7099');
    g.fillStyle = gr;
    g.fillRect(-2, -2, 848, 394);
    g.save();
    g.fillStyle = 'rgba(255,255,240,.10)';
    for (let i = 0; i < 4; i++) {
      const x = 120 + i * 210 + Math.sin(t * 0.3 + i) * 20;
      g.beginPath();
      g.moveTo(x, 0);
      g.lineTo(x + 46, 0);
      g.lineTo(x - 60, 390);
      g.lineTo(x - 140, 390);
      g.fill();
    }
    // rạn xa
    const rx = -((q * 0.15) % 300);
    g.fillStyle = 'rgba(38,98,140,.55)';
    for (let x = rx - 300; x < 1144; x += 300) {
      g.beginPath();
      g.moveTo(x, 390);
      g.quadraticCurveTo(x + 30, 300, x + 70, 318);
      g.quadraticCurveTo(x + 100, 270, x + 140, 312);
      g.quadraticCurveTo(x + 190, 290, x + 230, 336);
      g.quadraticCurveTo(x + 270, 330, x + 300, 390);
      g.fill();
    }
    // rong giữa (đung đưa)
    const kx = -((q * 0.45) % 170);
    g.lineCap = 'round';
    for (let x = kx - 170, i = 0; x < 1014; x += 170, i++) {
      const cao = 90 + ((Math.floor((x - kx) / 170) * 37) % 60 + 60) % 60;
      for (const [dx, mau] of [
        [0, 'rgba(60,150,110,.8)'],
        [16, 'rgba(90,175,120,.75)'],
      ] as const) {
        g.strokeStyle = mau;
        g.lineWidth = 7;
        g.beginPath();
        g.moveTo(x + dx, 392);
        const lu = this.ph.giam ? 0 : Math.sin(t * 1.4 + x * 0.02 + dx) * 12;
        g.quadraticCurveTo(x + dx + lu, 392 - cao * 0.5, x + dx - lu * 0.6, 392 - cao - dx);
        g.stroke();
      }
    }
    // cát đáy
    g.fillStyle = '#E6D3A3';
    g.beginPath();
    g.moveTo(0, 390);
    for (let x = 0; x <= 844; x += 22) g.lineTo(x, DAY_Y + Math.sin((x + q) * 0.03) * 4);
    g.lineTo(844, 390);
    g.fill();
    g.fillStyle = 'rgba(170,140,90,.5)';
    const sx = -(q % 120);
    for (let x = sx; x < 844; x += 120) {
      g.beginPath();
      g.ellipse(x + 40, 378, 6, 3, 0, 0, Math.PI * 2);
      g.fill();
      g.beginPath();
      g.ellipse(x + 95, 384, 4, 2, 0, 0, Math.PI * 2);
      g.fill();
    }
    // bọt + phù du gần
    g.fillStyle = 'rgba(255,255,255,.35)';
    for (let i = 0; i < 14; i++) {
      const x = (((i * 137 - q * 1.3) % 900) + 900) % 900 - 30;
      const y = 140 + ((i * 71) % 230) - ((t * (10 + (i % 4) * 4)) % 60);
      g.beginPath();
      g.arc(x, y, 1.5 + (i % 3), 0, Math.PI * 2);
      g.fill();
    }
    g.restore();
  }

  /** Bọt nhỏ sau chân Tiểu Mặc. */
  private veBotSau(g: CanvasRenderingContext2D, x: number, y: number, t: number): void {
    if (this.ph.giam) return;
    g.save();
    g.strokeStyle = 'rgba(255,255,255,.7)';
    g.lineWidth = 1.2;
    for (let i = 0; i < 4; i++) {
      const k = (t * 1.6 + i / 4) % 1;
      g.beginPath();
      g.arc(x - k * 60, y - k * 18 + Math.sin(t * 6 + i) * 3, 2 + k * 3, 0, Math.PI * 2);
      g.stroke();
    }
    g.restore();
  }

  /** Cột bong bóng: mỗi làn một bong bóng (làn trống bỏ qua); cột đã chốt: bong bóng chọn đã nổ / vỡ, đúng nháy xanh nếu vừa sai. */
  private veCot(g: CanvasRenderingContext2D, c: Cot, t: number): void {
    const dangDoc = t - this.tDoc < T_DOC && !this.ph.giam;
    const tNhay = this.nhay.get(c);
    c.lan.forEach((k, l) => {
      if (k === null) return;
      if (c.chot && c.chot.lan === l) return;
      const tu = c.cau.phuongAn[k];
      const xanh = tNhay !== undefined && k === c.cau.dung && t - tNhay < T_NHAY ? 1 - (t - tNhay) / T_NHAY : 0;
      const run = dangDoc && !c.chot ? 1 + 0.05 * Math.sin((t - this.tDoc) * 12 + l) : 1;
      this.veBong(g, c.x + Math.sin(t * 2 + l) * 2, LAN_Y[l] + Math.sin(t * 1.7 + l * 2) * 3, tu.han, run, c.chot ? 0.8 : 1, xanh);
    });
  }

  private veBong(g: CanvasRenderingContext2D, x: number, y: number, chu: string, k: number, alpha: number, xanh: number, xam = false): void {
    const r = R_BONG * k;
    g.save();
    g.globalAlpha = alpha;
    if (xanh > 0) {
      g.beginPath();
      g.arc(x, y, r + 7, 0, Math.PI * 2);
      g.fillStyle = `rgba(47,143,95,${0.45 * xanh})`;
      g.fill();
    }
    const gr = g.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r);
    gr.addColorStop(0, xam ? 'rgba(235,235,235,.9)' : 'rgba(255,255,255,.95)');
    gr.addColorStop(0.55, xam ? 'rgba(180,185,190,.55)' : 'rgba(205,240,250,.55)');
    gr.addColorStop(1, xam ? 'rgba(120,125,130,.6)' : 'rgba(120,200,230,.65)');
    g.beginPath();
    g.arc(x, y, r, 0, Math.PI * 2);
    g.fillStyle = gr;
    g.fill();
    g.lineWidth = 2;
    g.strokeStyle = xanh > 0 ? MAU_DUNG : 'rgba(255,255,255,.95)';
    g.stroke();
    // lòng kem cho chữ dễ đọc
    g.beginPath();
    g.arc(x, y + 1, r * 0.72, 0, Math.PI * 2);
    g.fillStyle = 'rgba(251,244,228,.88)';
    g.fill();
    // ánh
    g.beginPath();
    g.ellipse(x - r * 0.5, y - r * 0.55, r * 0.22, r * 0.12, -0.6, 0, Math.PI * 2);
    g.fillStyle = 'rgba(255,255,255,.95)';
    g.fill();
    vietChu(g, chu, x, y + 2, { size: 24 * k, font: FONT_HAN, color: xam ? '#7A7A7A' : MAU_CHU, maxW: r * 1.42 });
    g.restore();
  }

  /** Bong bóng chốt: đúng → nổ vòng + ngọc trai bay lên ô điểm + hạt sao; sai → mảnh xám rơi. `false` = xong. */
  private veNo(g: CanvasRenderingContext2D, n: No, t: number): boolean {
    const d = t - n.t;
    if (d > T_NO + 0.5) return false;
    g.save();
    if (n.dung) {
      if (d < 0.25) {
        g.globalAlpha = 1 - d / 0.25;
        g.beginPath();
        g.arc(n.x, n.y, R_BONG * (1 + d * 2.4), 0, Math.PI * 2);
        g.strokeStyle = '#FFFFFF';
        g.lineWidth = 3;
        g.stroke();
      }
      for (let i = 0; i < LOE.saoSo; i++) {
        const s = hatSao(i, d, this.ph.giam);
        if (!s) continue;
        g.globalAlpha = s.alpha;
        g.fillStyle = '#FFD45A';
        g.beginPath();
        g.arc(n.x + s.dx, n.y + s.dy, s.r, 0, Math.PI * 2);
        g.fill();
      }
      const k = Math.min(1, d / (T_NO + 0.4));
      const [ox, oy] = this.hud.oDiem;
      const e = 1 - (1 - k) ** 2;
      const px = n.x + (ox - n.x) * e;
      const py = n.y + (oy - n.y) * e - Math.sin(Math.PI * k) * 60;
      g.globalAlpha = 1 - Math.max(0, k - 0.8) / 0.2;
      const pr = 9 - 3 * k;
      const pg = g.createRadialGradient(px - 3, py - 3, 1, px, py, pr);
      pg.addColorStop(0, '#FFFFFF');
      pg.addColorStop(1, '#E9DCEB');
      g.beginPath();
      g.arc(px, py, pr, 0, Math.PI * 2);
      g.fillStyle = pg;
      g.fill();
      g.strokeStyle = '#C8B3C9';
      g.lineWidth = 1;
      g.stroke();
    } else {
      const k = Math.min(1, d / T_NO);
      if (k < 0.3) this.veBong(g, n.x, n.y, n.chu, 1 + k * 0.4, 1 - k * 2, 0, true);
      g.globalAlpha = Math.max(0, 1 - k);
      g.fillStyle = 'rgba(160,165,170,.9)';
      for (let i = 0; i < 7; i++) {
        const a = (i / 7) * Math.PI * 2;
        g.beginPath();
        g.arc(n.x + Math.cos(a) * (R_BONG + k * 24), n.y + Math.sin(a) * (R_BONG * 0.8) + k * k * 40, 3.5, 0, Math.PI * 2);
        g.fill();
      }
    }
    g.restore();
    return true;
  }

  /** Sứa hồng (code tạm): mũ vòm + xúc tu gợn, nhấp nhô; đã chạm → tái + tia điện. */
  private veSua(g: CanvasRenderingContext2D, x: number, y: number, t: number, cham: boolean): void {
    const nh = this.ph.giam ? 0 : Math.sin(t * 3 + x * 0.01) * 5;
    const co = this.ph.giam ? 1 : 1 + Math.sin(t * 6) * 0.06;
    g.save();
    g.translate(x, y - 8 + nh);
    g.lineCap = 'round';
    g.strokeStyle = cham ? 'rgba(200,170,210,.8)' : 'rgba(236,120,170,.85)';
    g.lineWidth = 2.6;
    for (let i = -2; i <= 2; i++) {
      g.beginPath();
      g.moveTo(i * 7, 6);
      for (let s = 1; s <= 4; s++) g.lineTo(i * 7 + Math.sin(t * 5 + s + i) * 3.5, 6 + s * 8);
      g.stroke();
    }
    g.scale(co, 1 / co);
    g.beginPath();
    g.moveTo(-24, 8);
    g.quadraticCurveTo(-26, -24, 0, -24);
    g.quadraticCurveTo(26, -24, 24, 8);
    g.quadraticCurveTo(0, 2, -24, 8);
    g.fillStyle = cham ? 'rgba(225,205,235,.9)' : 'rgba(255,160,200,.9)';
    g.fill();
    g.strokeStyle = cham ? '#9A84A8' : '#C25A8A';
    g.lineWidth = 1.6;
    g.stroke();
    g.beginPath();
    g.ellipse(-8, -12, 7, 4, -0.4, 0, Math.PI * 2);
    g.fillStyle = 'rgba(255,255,255,.6)';
    g.fill();
    // mắt + má
    g.fillStyle = '#5A2A3A';
    for (const ex of [-7, 7]) {
      g.beginPath();
      g.arc(ex, -4, 2, 0, Math.PI * 2);
      g.fill();
    }
    g.restore();
  }

  /** Choáng (sứa): vòng sao xoay trên đầu. */
  private veChoang(g: CanvasRenderingContext2D, x: number, y: number, t: number): void {
    g.save();
    g.fillStyle = '#FFE27A';
    g.strokeStyle = '#B98A2A';
    g.lineWidth = 1;
    for (let i = 0; i < 3; i++) {
      const a = t * 6 + (i * Math.PI * 2) / 3;
      g.beginPath();
      g.arc(x + Math.cos(a) * 16, y + Math.sin(a) * 5, 3.4, 0, Math.PI * 2);
      g.fill();
      g.stroke();
    }
    g.restore();
  }

  /**
   * Tôm Binh (code tạm): thân tôm cong hồng cam, mũ trụ lam, giáo; lúc tù và thổi ốc có vòng sóng âm; khen → nhún vẫy giáo;
   * tiếc → râu cụp, cúi.
   */
  private veTom(g: CanvasRenderingContext2D, t: number): void {
    const ma = this.tom.ma(t);
    const giam = this.ph.giam;
    const thoi = t - this.tTuVa < T_TU_VA;
    const nhun = ma === 'dung' && !giam ? -Math.abs(Math.sin(t * 10)) * 6 : 0;
    const boi = giam ? 0 : Math.sin(t * 2.2) * 3;
    const cui = ma === 'sai' ? 0.18 : 0;
    g.save();
    g.translate(TOM.x, TOM.y + nhun + boi);
    g.rotate(cui);
    g.lineCap = 'round';
    g.lineJoin = 'round';
    // đuôi quạt + thân đốt (cong về phải)
    g.fillStyle = '#F39A7A';
    g.strokeStyle = '#A84E36';
    g.lineWidth = 1.5;
    g.beginPath();
    g.moveTo(26, 14);
    g.lineTo(40, 6);
    g.lineTo(42, 22);
    g.closePath();
    g.fill();
    g.stroke();
    for (let i = 3; i >= 0; i--) {
      g.beginPath();
      g.ellipse(4 + i * 6.5, 6 + i * 2.5, 9 - i, 11 - i * 1.2, 0.3, 0, Math.PI * 2);
      g.fillStyle = i % 2 ? '#F6A988' : '#F08E6C';
      g.fill();
      g.stroke();
    }
    // chân bơi
    g.strokeStyle = '#C8664A';
    g.lineWidth = 2;
    for (let i = 0; i < 3; i++) {
      const v = giam ? 0 : Math.sin(t * 9 + i) * 3;
      g.beginPath();
      g.moveTo(-2 + i * 7, 16);
      g.lineTo(-4 + i * 7 + v, 25);
      g.stroke();
    }
    // đầu
    g.beginPath();
    g.ellipse(-8, -4, 13, 12, 0, 0, Math.PI * 2);
    g.fillStyle = '#F6A988';
    g.fill();
    g.strokeStyle = '#A84E36';
    g.stroke();
    // râu
    g.strokeStyle = '#C8664A';
    g.lineWidth = 1.5;
    const ru = ma === 'sai' ? 18 : giam ? 0 : Math.sin(t * 2) * 4;
    for (const s of [0, 6]) {
      g.beginPath();
      g.moveTo(-14 + s, -14);
      g.quadraticCurveTo(-26 + s, -40 + ru, -6 + s + ru * 0.5, -46 + ru * 1.6);
      g.stroke();
    }
    // mũ trụ lam
    g.beginPath();
    g.ellipse(-7, -12, 12, 7, 0, Math.PI, 0);
    g.fillStyle = '#4C7FC8';
    g.fill();
    g.strokeStyle = '#294F86';
    g.stroke();
    g.beginPath();
    g.arc(-7, -20, 2.6, 0, Math.PI * 2);
    g.fillStyle = '#E2B13C';
    g.fill();
    // mắt
    g.beginPath();
    g.arc(-13, -4, 3.6, 0, Math.PI * 2);
    g.fillStyle = '#fff';
    g.fill();
    g.beginPath();
    g.arc(-14, ma === 'sai' ? -2.5 : -4, 2, 0, Math.PI * 2);
    g.fillStyle = '#1E120A';
    g.fill();
    // giáo (vẫy khi khen)
    g.save();
    g.translate(2, 2);
    g.rotate(ma === 'dung' && !giam ? -0.5 + Math.sin(t * 12) * 0.4 : -0.15);
    g.strokeStyle = '#8A5A2A';
    g.lineWidth = 2.4;
    g.beginPath();
    g.moveTo(0, 18);
    g.lineTo(0, -34);
    g.stroke();
    g.beginPath();
    g.moveTo(-4, -32);
    g.lineTo(0, -44);
    g.lineTo(4, -32);
    g.closePath();
    g.fillStyle = '#C9D3DC';
    g.fill();
    g.restore();
    // tù và (ốc) trước miệng — giơ lên khi thổi
    g.save();
    g.translate(-20, thoi ? -2 : 6);
    g.rotate(thoi ? -0.25 : 0.4);
    g.beginPath();
    g.moveTo(0, -5);
    g.lineTo(-22, -10);
    g.quadraticCurveTo(-28, 0, -22, 10);
    g.lineTo(0, 5);
    g.closePath();
    g.fillStyle = '#F7E3C4';
    g.fill();
    g.strokeStyle = '#A8784A';
    g.lineWidth = 1.4;
    g.stroke();
    for (let i = 1; i < 4; i++) {
      g.beginPath();
      g.moveTo(-i * 6, -6 - i * 1.2);
      g.lineTo(-i * 6, 6 + i * 1.2);
      g.stroke();
    }
    g.restore();
    g.restore();
    // vòng sóng âm tù và (lan sang trái, về phía Tiểu Mặc)
    if (thoi || t - this.tDoc < T_DOC) {
      const d = thoi ? t - this.tTuVa : t - this.tDoc;
      g.save();
      g.lineCap = 'round';
      for (let j = 0; j < 3; j++) {
        const k = this.ph.giam ? 0.5 : (d * 1.6 + j / 3) % 1;
        g.beginPath();
        g.arc(TOM.x - 46, TOM.y + 4, 10 + k * 34, Math.PI - 0.6, Math.PI + 0.6);
        g.strokeStyle = thoi ? `rgba(255,240,190,${(1 - k) * 0.9})` : `rgba(236,140,64,${(1 - k) * 0.8})`;
        g.lineWidth = 3;
        g.stroke();
      }
      g.restore();
    }
  }

  /** Hàng khí bọt góc trên trái: "Khí" + 8 bọt (đầy = trắng xanh, cạn = rỗng); gần cạn viền đỏ nháy; lấy hơi → bọt đầy dần. */
  private veKhi(g: CanvasRenderingContext2D, t: number): void {
    const khi = this.van.layHoi > 0 ? 1 - this.van.layHoi / LAN.layHoi : this.van.khi;
    const day = khi * KHI.so;
    const gap = this.van.khi < 0.25 && this.van.layHoi <= 0 && !this.ph.giam && Math.sin(t * 8) > 0;
    g.save();
    g.beginPath();
    g.roundRect(KHI.x - 12, KHI.y - 17, 58 + KHI.so * KHI.buoc, 34, 17);
    g.fillStyle = 'rgba(251,244,228,.85)';
    g.fill();
    g.lineWidth = 1.6;
    g.strokeStyle = gap ? MAU_SAI : '#B98A5A';
    g.stroke();
    vietChu(g, 'Khí', KHI.x + 12, KHI.y + 1, { size: 14, font: FONT_VIET, color: MAU_CHU, maxW: 36 });
    for (let i = 0; i < KHI.so; i++) {
      const x = KHI.x + 44 + i * KHI.buoc;
      const a = Math.max(0, Math.min(1, day - i));
      g.beginPath();
      g.arc(x, KHI.y, KHI.r, 0, Math.PI * 2);
      g.fillStyle = 'rgba(255,255,255,.5)';
      g.fill();
      g.lineWidth = 1.4;
      g.strokeStyle = '#7FB8CF';
      g.stroke();
      if (a > 0) {
        g.save();
        g.globalAlpha = a;
        g.beginPath();
        g.arc(x, KHI.y, KHI.r - 1.5, 0, Math.PI * 2);
        g.fillStyle = '#9FDDF0';
        g.fill();
        g.beginPath();
        g.arc(x - 3, KHI.y - 3, 2.2, 0, Math.PI * 2);
        g.fillStyle = '#fff';
        g.fill();
        g.restore();
      }
    }
    g.restore();
  }

  /** Loa (ảnh loa cam dưới nút đóng) + sóng âm khi đọc. */
  private veLoa(g: CanvasRenderingContext2D, t: number): void {
    const doc = t - this.tDoc < T_DOC;
    const nay = doc && !this.ph.giam ? 1 + 0.05 * Math.sin((t - this.tDoc) * 14) : 1;
    veHinh(g, this.art['mn-loa'], VI_TRI['mn-loa'], { k: nay });
  }

  /** Lời Tôm Binh (bong bóng bên phải). */
  private veNoi(g: CanvasRenderingContext2D, t: number): void {
    const n = this.noi;
    if (!n) return;
    const dt = t - n.t;
    if (dt > T_NOI) {
      this.noi = null;
      return;
    }
    const a = Math.min(1, dt / 0.1, (T_NOI - dt) / 0.25);
    g.save();
    g.globalAlpha = a;
    g.font = `700 13px ${FONT_VIET}`;
    const w = Math.min(112, g.measureText(n.chu).width + 18);
    const x = TOM.x + 30;
    const y = TOM.y + 40;
    g.beginPath();
    g.roundRect(x, y - 12, w, 24, 12);
    g.moveTo(x + 6, y - 10);
    g.lineTo(x - 2, y - 20);
    g.lineTo(x + 16, y - 12);
    g.fillStyle = 'rgba(251,244,228,.96)';
    g.fill();
    g.strokeStyle = n.dung ? MAU_DUNG : MAU_SAI;
    g.lineWidth = 1.5;
    g.stroke();
    vietChu(g, n.chu, x + w / 2, y + 1, { size: 13, font: FONT_VIET, color: n.dung ? MAU_DUNG : MAU_SAI, maxW: w - 8 });
    g.restore();
  }

  /* ---------- luật + điều khiển ---------- */

  private suKien(e: SuKien, t: number): void {
    switch (e.loai) {
      case 'tu-va':
        this.tTuVa = t;
        if (this.van.daBo.size === 0) this.ph.doiCau(t);
        this.m.am('mo-trai');
        return;
      case 'doc':
        this.tDoc = t;
        this.m.doc(e.tu);
        return;
      case 'cot':
        this.m.am('nuoc');
        return;
      case 'dung': {
        const tu = e.cot.cau.tu;
        this.no.push({ x: e.cot.x, y: LAN_Y[e.cot.chot?.lan ?? 1], chu: tu.han, dung: true, t });
        this.ph.dung(t, tu.pinyin, nghiaNgan(tu.meaning));
        this.tm.ketQua(t, true, false);
        this.tom.ketQua(t, true, false);
        if (this.ph.chuoiDung >= 3) this.noi = { chu: this.ph.chuoiDung >= 5 ? 'Tuyệt vời!' : 'Giỏi lắm!', t, dung: true };
        this.m.am('bong');
        this.m.am('tinh');
        this.m.am('dung');
        this.tDoc = t;
        this.m.doc(tu);
        return;
      }
      case 'sai': {
        const l = e.cot.chot?.lan ?? 1;
        const k = e.cot.lan[l];
        this.no.push({ x: e.cot.x, y: LAN_Y[l], chu: k !== null && k !== undefined ? e.cot.cau.phuongAn[k].han : '', dung: false, t });
        this.nhay.set(e.cot, t);
        this.ph.sai(t);
        this.tm.ketQua(t, false, false);
        this.tom.ketQua(t, false, false);
        this.noi = { chu: 'Tiếc quá!', t, dung: false };
        this.m.am('lac');
        this.m.am('sai');
        if (typeof navigator !== 'undefined' && !this.ph.giam) navigator.vibrate?.(80);
        return;
      }
      case 'lo':
        this.m.am('nuoc');
        return;
      case 'sua':
        this.tm.ketQua(t, false, false);
        this.m.am('hoang');
        return;
      case 'het-khi':
        this.noi = { chu: 'Lên lấy hơi!', t, dung: true };
        this.m.am('het-gio');
        return;
      case 'lan-lai':
        this.m.am('nuoc');
        return;
    }
  }

  private doiLan(l: number, t: number): void {
    if (this.van.datLan(l)) {
      this.tDoiLan = t;
      this.m.am('nhac');
    }
  }

  cham(x: number, y: number, t: number): void {
    if (trungDong(this.hud, x, y)) return this.m.dong();
    if (Math.hypot(x - LOA.x, y - LOA.y) < LOA.r) {
      const c = this.van.hienTai;
      this.m.am('tap');
      if (c) {
        this.tDoc = t;
        this.m.doc(c.tu);
      }
      return;
    }
    this.giu = { x0: x, y0: y, doi: false };
  }

  /** Vuốt: mỗi 36 điểm dọc đổi một làn. */
  keo(x: number, y: number, t: number): void {
    const h = this.giu;
    if (!h) return;
    const dy = y - h.y0;
    if (Math.abs(dy) < 36) return;
    this.doiLan(this.van.lan + Math.sign(dy), t);
    h.y0 = y;
    h.x0 = x;
    h.doi = true;
  }

  /** Nhấc ngón: vuốt ngắn → đổi một làn; chạm (không kéo) → bơi tới làn gần chỗ chạm. */
  tha(_x: number, y: number, t: number): void {
    const h = this.giu;
    this.giu = null;
    if (!h || h.doi) return;
    const dy = y - h.y0;
    if (Math.abs(dy) >= 16) return this.doiLan(this.van.lan + Math.sign(dy), t);
    if (y < LAN_Y[0] - 50) return;
    let best = 0;
    LAN_Y.forEach((ly, i) => Math.abs(y - ly) < Math.abs(y - LAN_Y[best]) && (best = i));
    this.doiLan(best, t);
  }

  /** Phím ↑ ↓ / W S đổi làn. */
  phim(key: string, t: number): boolean {
    const k = key.toLowerCase();
    if (k === 'arrowup' || k === 'w') this.doiLan(this.van.lan - 1, t);
    else if (k === 'arrowdown' || k === 's') this.doiLan(this.van.lan + 1, t);
    else return false;
    return true;
  }

  /** Thử trên Console (`__hocXaTro.tra(true)`): cột đang tới → vào làn đúng / một làn sai, cột tới ngay. */
  thuTra(dung: boolean): void {
    const c = this.van.cot;
    if (!c) return;
    const l = dung ? c.lan.indexOf(c.cau.dung) : c.lan.findIndex((k) => k !== null && k !== c.cau.dung);
    if (l < 0) return;
    this.van.lan = l;
    c.x = Math.min(c.x, LAN.chamX + 2);
  }
}
