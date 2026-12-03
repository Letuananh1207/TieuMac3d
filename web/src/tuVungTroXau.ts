/**
 * Màn **Xâu chuỗi ngọc** của trò từ vựng 2D (R-TRO-11) theo ảnh mẫu v2 2026-11-24.9 (`TroCungNgoc-xau-chuoi-ngoc-v2-ngang.png`, nền
 * sạch .10): đại điện Long Cung, án xà cừ + sợi dây hai nút mây là cảnh tĩnh trong nền; ngọc rời xếp hàng **trên** án, nhãn chữ dưới
 * mỗi ngọc; chạm / kéo ngọc xuống dây → ngọc vào chỗ trống kế trên dây. **Tiểu Mặc đầu án trái** 4 tư thế (R-TRO-17): chờ · xâu khi
 * nhặt ngọc · vui / buồn. HUD riêng (khung xà cừ viền vàng, mạng vỏ trai ngọc — `ui/tro/troHud.ts`). V-263: "tinh" (R-TRO-12), hiệu
 * ứng đúng / sai + chuyển câu (R-TRO-13), nhịp hết ván (R-TRO-14). Cùng tầng `main.ts`.
 */
import { nghiaNgan } from './games/tuVungTro/de';
import type { KetQuaVan } from './games/tuVungTro/van';
import { chuTrenNgoc, VanXau, type CauXau } from './games/tuVungTro/xauChuoi';
import { TuThe } from './games/tuVungTro/tuThe';
import { vienNhan } from './tuVungTroKeo';
import { MAU_CHU } from './tuVungTroVe';
import { VI_TRI, type TroArt } from './ui/tro/troArt';
import { FONT_HAN, FONT_VIET, napChu, veHinh, vietChu, type TroCanh } from './ui/tro/troCanvas';
import { KET_THUC, moRa, NHIP, phongVao, PhanHoi } from './ui/tro/troHieuUng';
import { HUD, trungDong, veHud, veTieuMac } from './ui/tro/troHud';
import type { AmTro } from './ui/tro/troBoAm';

/** Chữ nhiều dòng giữa khung đề (nghĩa câu dài — Xâu chuỗi): co cỡ tới khi vừa [dong] dòng. */
function vietNhieuDong(g: CanvasRenderingContext2D, text: string, cx: number, cy: number, maxW: number, dong: number): void {
  for (let size = 17; size >= 10; size--) {
    g.font = `700 ${size}px ${FONT_VIET}`;
    const lines: string[] = [];
    let cur = '';
    for (const w of text.split(/\s+/)) {
      const thu = cur ? `${cur} ${w}` : w;
      if (g.measureText(thu).width <= maxW || !cur) cur = thu;
      else {
        lines.push(cur);
        cur = w;
      }
    }
    if (cur) lines.push(cur);
    if (lines.length <= dong || size === 10) {
      const lh = size * 1.18;
      lines.slice(0, dong).forEach((l, i) => vietChu(g, l, cx, cy + (i - (Math.min(lines.length, dong) - 1) / 2) * lh, { size, font: FONT_VIET, color: MAU_CHU, maxW }));
      return;
    }
  }
}

/* ---------- Xâu chuỗi ngọc (R-TRO-11) ---------- */

/** Sợi dây trên án (trong nền, giữa hai nút mây x 222 … 612): tâm chỗ trống; hàng ngọc rời trên án (tâm ngọc, nhãn dưới). */
const DAY = { x: 417, y: 301, rong: 340 };
const HANG_NGOC = { x: 441, y: 235, rong: 440 };
const NHAN_DY = 31;
const R_NGOC = 24;
const R_XAU = 17;
/** Tiểu Mặc đứng đầu án trái (giữa chân, như mẫu). */
const TIEU_MAC = { x: 165, y: 370 };
const T_BAY = 0.3;
const T_XONG_CAU = 1.8;

export interface XauNgocMo {
  cau: readonly CauXau[];
  xong(kq: KetQuaVan): void;
  dong(): void;
  am(id: AmTro, toc?: number): void;
}

export class XauNgocCanh implements TroCanh {
  readonly nen = 'xn-nen' as const;
  private readonly hud = HUD.xn;
  private readonly van: VanXau;
  /** Câu đã xong / tổng câu của ván (hộp "Rời ván?" — thiết kế 2026-12-02.2). */
  tienDo(): [number, number] {
    return [this.van.daXong, this.van.tong];
  }
  /** câu đang hiện (giữ câu vừa xâu xong thêm một nhịp để đọc pinyin) */
  private cau: CauXau | null;
  private daXau: number[] = [];
  private xongCau: number | null = null;
  private giu: { k: number; x: number; y: number; x0: number; y0: number; keo: boolean } | null = null;
  private lac: { k: number; t: number } | null = null;
  private bay: { k: number; t: number; x: number; y: number } | null = null;
  private readonly ph = new PhanHoi();
  private readonly tt = new TuThe();
  private tCau = 0;
  private hetLuc = -1;
  private daBao = false;
  private tNow = 0;

  constructor(
    private readonly art: TroArt,
    private readonly m: XauNgocMo,
  ) {
    this.van = new VanXau(m.cau);
    this.cau = this.van.hienTai;
    napChu(m.cau.map((c) => c.manh.join('')).join(''), FONT_HAN);
    napChu(m.cau.map((c) => c.tu.example.meaning + c.tu.example.pinyin).join(' '), FONT_VIET);
  }

  private get soNgoc(): number {
    return this.cau?.manh.length ?? 5;
  }

  /** Chỗ trống thứ [i] trên dây. */
  private cho(i: number): { x: number; y: number } {
    const n = this.soNgoc;
    const buoc = Math.min(64, DAY.rong / Math.max(1, n - 1));
    return { x: DAY.x + (i - (n - 1) / 2) * buoc, y: DAY.y };
  }

  private get buocRoi(): number {
    return Math.min(80, HANG_NGOC.rong / Math.max(1, this.soNgoc - 1));
  }

  /** Chỗ ngọc rời thứ [j] (theo thứ tự xáo) trên án. */
  private choRoi(j: number): { x: number; y: number } {
    return { x: HANG_NGOC.x + (j - (this.soNgoc - 1) / 2) * this.buocRoi, y: HANG_NGOC.y };
  }

  ve(g: CanvasRenderingContext2D, t: number): void {
    const art = this.art;
    this.tNow = t;
    const c = this.cau;
    const pv = phongVao(t - this.tCau, this.ph.giam);
    const daMo = this.xongCau === null ? { k: 1, alpha: 1 } : (moRa(t - this.xongCau - T_XONG_CAU + NHIP.moRa, this.ph.giam) ?? { k: NHIP.moRaVe, alpha: 0 });
    veTieuMac(g, art, 'xn', this.tt.ma(t), TIEU_MAC.x, TIEU_MAC.y);
    if (c) {
      // chỗ trống trên dây + ngọc đã xâu
      c.manh.forEach((m, i) => {
        const p = this.cho(i);
        const k = this.daXau[i];
        if (k === undefined) {
          g.save();
          g.setLineDash([5, 4]);
          g.lineWidth = 2;
          g.strokeStyle = 'rgba(120,96,60,.8)';
          g.beginPath();
          g.arc(p.x, p.y, R_XAU, 0, Math.PI * 2);
          g.fillStyle = 'rgba(255,255,255,.35)';
          g.fill();
          g.stroke();
          g.restore();
          return;
        }
        const bay = this.bay?.k === k ? Math.min(1, (t - this.bay.t) / T_BAY) : 1;
        const x = bay < 1 && this.bay ? this.bay.x + (p.x - this.bay.x) * bay : p.x;
        const y = bay < 1 && this.bay ? this.bay.y + (p.y - this.bay.y) * bay : p.y;
        const r = bay < 1 ? R_NGOC + (R_XAU - R_NGOC) * bay : R_XAU;
        g.save();
        g.globalAlpha = daMo.alpha;
        veHinh(g, art['xn-ngoc'], [x - r, y - r, 2 * r, 2 * r], { k: daMo.k });
        vienNhan(g, chuTrenNgoc(m), x, y + 1, { size: 15 * daMo.k, font: FONT_HAN, minW: 30, h: 20 * daMo.k });
        g.restore();
      });
      // ngọc rời trên án (chưa xâu): ngọc + nhãn chữ dưới
      c.xao.forEach((k, j) => {
        if (this.daXau.includes(k) || this.giu?.k === k) return;
        const p = this.choRoi(j);
        const lac = this.lac?.k === k && t - this.lac.t < NHIP.lac && !this.ph.giam ? Math.sin((t - this.lac.t) * 50) * 4 : 0;
        g.save();
        g.globalAlpha = pv.alpha;
        this.veNgocRoi(g, p.x + lac, p.y, chuTrenNgoc(c.manh[k]), pv.k);
        g.restore();
      });
      if (this.giu) this.veNgocRoi(g, this.giu.x, this.giu.y, chuTrenNgoc(c.manh[this.giu.k]), 1.08);
    }
    // đề: nghĩa câu; xâu xong → pinyin câu một nhịp
    const de = c ? (this.xongCau !== null ? c.tu.example.pinyin : c.tu.example.meaning) : '';
    veHud(g, art, this.hud, { de: null, diem: `${this.van.daXong} / ${this.van.tong}`, mang: this.van.mang, ph: this.ph, t });
    const [lx, ly, lw, lh] = this.hud.long;
    g.save();
    g.globalAlpha = this.ph.deAlpha(t);
    vietNhieuDong(g, de, lx + lw / 2 + this.ph.deDx(t), ly + lh / 2 + 1, lw - 14, 3);
    g.restore();
    if (this.xongCau !== null && t - this.xongCau > T_XONG_CAU) {
      this.xongCau = null;
      this.cau = this.van.hienTai;
      this.daXau = [];
      this.bay = null;
      if (this.cau) {
        this.tCau = t;
        this.ph.doiCau(t);
      }
    }
    if (this.van.ketThuc && this.xongCau === null) {
      if (this.hetLuc < 0) {
        this.hetLuc = t;
        this.tt.hetVan(!this.van.thua);
      }
      if (!this.daBao && t - this.hetLuc >= (this.van.thua ? KET_THUC.choThua : KET_THUC.choThang)) {
        this.daBao = true;
        this.m.xong(this.van.ketQua());
      }
    }
  }

  /** Ngọc rời tâm (x, y) + nhãn chữ dưới (nhãn in sẵn trong mẫu, giãn theo chữ). */
  private veNgocRoi(g: CanvasRenderingContext2D, x: number, y: number, chu: string, s = 1): void {
    const r = R_NGOC * s;
    veHinh(g, this.art['xn-ngoc'], [x - r, y - r, 2 * r, 2 * r]);
    const vn = VI_TRI['xn-nhan'];
    const size = 17 * s;
    g.font = `700 ${size}px ${FONT_HAN}`;
    const maxW = Math.max(vn[2], this.buocRoi - 6);
    const w = Math.min(maxW, Math.max(vn[2] * s, g.measureText(chu).width + 16));
    veHinh(g, this.art['xn-nhan'], [x - w / 2, y + NHAN_DY * s - (vn[3] * s) / 2, w, vn[3] * s]);
    vietChu(g, chu, x, y + NHAN_DY * s + 1, { size, font: FONT_HAN, color: MAU_CHU, maxW: w - 10 });
  }

  private ngocTai(x: number, y: number): number | null {
    const c = this.cau;
    if (!c) return null;
    let best: number | null = null;
    let bd = R_NGOC + 14;
    c.xao.forEach((k, j) => {
      if (this.daXau.includes(k)) return;
      const p = this.choRoi(j);
      const d = Math.hypot(x - p.x, (y - p.y - 12) * 0.8);
      if (d < bd) {
        bd = d;
        best = k;
      }
    });
    return best;
  }

  /** Xâu ngọc [k]: đúng → bay xuống chỗ trống kế trên dây; sai → lắc, mất ngọc hộ mệnh (R-TRO-11). */
  private thu(k: number, x: number, y: number, t: number): void {
    const c = this.cau;
    if (!c || this.xongCau !== null) return;
    const truoc = this.van.daXong;
    const kq = this.van.xau(k);
    if (kq === 'dung') {
      this.daXau.push(k);
      this.bay = { k, t, x, y };
      this.tt.ketQua(t, true, false);
      this.m.am('nhat');
      this.m.am('tinh', 1 + 0.06 * Math.min(6, this.daXau.length - 1)); // ngọc sau cao dần
      if (this.van.daXong > truoc || this.van.ketThuc) {
        this.xongCau = t + T_BAY;
        this.ph.dung(t, c.tu.pinyin, nghiaNgan(c.tu.meaning));
        this.m.am('du-cau');
        this.m.am('dung');
      }
    } else if (kq === 'sai') {
      this.lac = { k, t };
      this.ph.sai(t, this.van.mang);
      this.tt.ketQua(t, false, false);
      this.m.am('lac');
      this.m.am('sai');
    } else this.tt.thoi();
  }

  /** Thử trên Console (`__hocXaTro.tra(true)`): xâu ngọc kế đúng / một ngọc sai. */
  thuTra(dung: boolean): void {
    const c = this.cau;
    if (!c || this.xongCau !== null) return;
    const can = chuTrenNgoc(c.manh[this.daXau.length]);
    const k = c.xao.find((i) => !this.daXau.includes(i) && (chuTrenNgoc(c.manh[i]) === can) === dung);
    if (k === undefined) return;
    const p = this.choRoi(c.xao.indexOf(k));
    this.thu(k, p.x, p.y, this.tNow);
  }

  cham(x: number, y: number, t: number): void {
    if (trungDong(this.hud, x, y)) return this.m.dong();
    const k = this.ngocTai(x, y);
    if (k !== null && this.xongCau === null) {
      this.giu = { k, x, y, x0: x, y0: y, keo: false };
      this.tt.batDau(t);
    }
  }

  keo(x: number, y: number): void {
    if (!this.giu) return;
    this.giu.x = x;
    this.giu.y = y;
    if (Math.hypot(x - this.giu.x0, y - this.giu.y0) > 8) this.giu.keo = true;
  }

  tha(x: number, y: number, t: number): void {
    const gi = this.giu;
    if (!gi) return;
    this.giu = null;
    // chạm (không kéo) hoặc kéo xuống tới dây → xâu; thả chỗ khác → ngọc về án
    if (!gi.keo || y > DAY.y - 40) this.thu(gi.k, x, y, t);
    else this.tt.thoi();
  }
}
