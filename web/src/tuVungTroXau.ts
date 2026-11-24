/**
 * Màn **Xâu chuỗi ngọc** của trò từ vựng 2D (V-262 đợt 2) theo ảnh mẫu 2026-11-24.2 (`TroCungNgoc-xau-chuoi-ngoc-ngang.png` —
 * R-TRO-11): án xà cừ + hai nút mây là cảnh tĩnh trong nền; dây giữa hai nút, chỗ trống, nhãn chữ do code vẽ; ngọc cắt từ ảnh mẫu.
 * Cùng tầng `main.ts`. V-263: ngọc "tinh" khi xâu đúng (R-TRO-12), hiệu ứng đúng / sai + chuyển câu (R-TRO-13), nhịp hết ván
 * (R-TRO-14).
 */
import { nghiaNgan } from './games/tuVungTro/de';
import type { KetQuaVan } from './games/tuVungTro/van';
import { chuTrenNgoc, VanXau, type CauXau } from './games/tuVungTro/xauChuoi';
import { veMang, vienNhan } from './tuVungTroKeo';
import { MAU_CHU, trungNutDong, veDauMan } from './tuVungTroVe';
import { VI_TRI, type TroArt } from './ui/tro/troArt';
import { FONT_HAN, FONT_VIET, napChu, veHinh, vietChu, type TroCanh } from './ui/tro/troCanvas';
import { KET_THUC, moRa, NHIP, phongVao, PhanHoi } from './ui/tro/troHieuUng';
import type { TroTieng } from './ui/tro/troSound';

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

/** Dây giữa hai nút mây, chỗ trống trên dây (tâm y), mặt án (tâm y ngọc rời). */
const DAY_Y = 145;
const AN_Y = 242;
const R_NGOC = 34;
const T_BAY = 0.3;
const T_XONG_CAU = 1.8;

export interface XauNgocMo {
  cau: readonly CauXau[];
  xong(kq: KetQuaVan): void;
  dong(): void;
  am(id: TroTieng): void;
}

export class XauNgocCanh implements TroCanh {
  readonly nen = 'nen-xau-ngoc' as const;
  private readonly van: VanXau;
  /** câu đang hiện (giữ câu vừa xâu xong thêm một nhịp để đọc pinyin) */
  private cau: CauXau | null;
  private daXau: number[] = [];
  private xongCau: number | null = null;
  private giu: { k: number; x: number; y: number; x0: number; y0: number; keo: boolean } | null = null;
  private lac: { k: number; t: number } | null = null;
  private bay: { k: number; t: number; x: number; y: number } | null = null;
  private readonly ph = new PhanHoi();
  /** lúc câu đang hiện bắt đầu (ngọc phóng vào) */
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

  /** Chỗ trống thứ [i] trên dây. */
  private cho(i: number): { x: number; y: number } {
    const n = this.cau?.manh.length ?? 5;
    const buoc = Math.min(80, 420 / Math.max(1, n - 1)); // trong khoảng giữa hai nút mây
    return { x: 421 + (i - (n - 1) / 2) * buoc, y: DAY_Y };
  }

  /** Chỗ ngọc rời thứ [j] (theo thứ tự xáo) trên án. */
  private choRoi(j: number): { x: number; y: number } {
    const n = this.cau?.manh.length ?? 5;
    const buoc = Math.min(84, 500 / Math.max(1, n - 1));
    return { x: 421 + (j - (n - 1) / 2) * buoc, y: AN_Y + (j % 2 ? 8 : -6) };
  }

  ve(g: CanvasRenderingContext2D, t: number): void {
    const art = this.art;
    this.tNow = t;
    const c = this.cau;
    const pv = phongVao(t - this.tCau, this.ph.giam);
    // câu xâu xong: ngọc trên dây mờ đi, co về 0,9 trong 240 ms cuối trước câu sau
    const daMo = this.xongCau === null ? { k: 1, alpha: 1 } : (moRa(t - this.xongCau - T_XONG_CAU + NHIP.moRa, this.ph.giam) ?? { k: NHIP.moRaVe, alpha: 0 });
    // dây giữa hai nút mây (nền chỉ giữ hai đầu dây)
    const [lx, ly, lw, lh] = VI_TRI['may-trai'];
    const [rx, ry, , rh] = VI_TRI['may-phai'];
    g.save();
    g.beginPath();
    g.moveTo(lx + lw - 4, ly + lh / 2 + 2);
    g.quadraticCurveTo(421, DAY_Y + 14, rx + 4, ry + rh / 2 + 2);
    g.lineWidth = 3.2;
    g.strokeStyle = '#A88E62';
    g.stroke();
    g.lineWidth = 1.8;
    g.strokeStyle = '#E2D2A8';
    g.stroke();
    g.restore();
    veHinh(g, art['may-trai'], VI_TRI['may-trai']);
    veHinh(g, art['may-phai'], VI_TRI['may-phai']);
    if (c) {
      // chỗ trống + ngọc đã xâu
      c.manh.forEach((m, i) => {
        const p = this.cho(i);
        const k = this.daXau[i];
        if (k === undefined) {
          g.save();
          g.setLineDash([6, 5]);
          g.lineWidth = 2;
          g.strokeStyle = '#4F6F78';
          g.beginPath();
          g.arc(p.x, p.y, 29, 0, Math.PI * 2);
          g.stroke();
          g.restore();
          return;
        }
        const bay = this.bay?.k === k ? Math.min(1, (t - this.bay.t) / T_BAY) : 1;
        if (bay < 1 && this.bay) {
          this.veNgocRoi(g, k, this.bay.x + (p.x - this.bay.x) * bay, this.bay.y + (p.y - this.bay.y) * bay, chuTrenNgoc(c.manh[k]));
          return;
        }
        const [, , w, h] = VI_TRI['ngoc-xau'];
        g.save();
        g.globalAlpha = daMo.alpha;
        veHinh(g, art['ngoc-xau'], [p.x - w / 2, p.y - h * 0.44, w, h], { k: daMo.k });
        vietChu(g, chuTrenNgoc(m), p.x, p.y - 2, { size: 17 * daMo.k, font: FONT_HAN, color: '#5B3B26', maxW: 46 });
        g.restore();
      });
      // ngọc rời trên án (chưa xâu)
      c.xao.forEach((k, j) => {
        if (this.daXau.includes(k)) return;
        if (this.giu?.k === k) return;
        let { x, y } = this.choRoi(j);
        if (this.lac?.k === k && t - this.lac.t < NHIP.lac && !this.ph.giam) x += Math.sin((t - this.lac.t) * 50) * 4;
        g.save();
        g.globalAlpha = pv.alpha;
        this.veNgocRoi(g, k, x, y, chuTrenNgoc(c.manh[k]), pv.k);
        g.restore();
      });
      if (this.giu) this.veNgocRoi(g, this.giu.k, this.giu.x, this.giu.y, chuTrenNgoc(c.manh[this.giu.k]), 1.08);
    }
    // đề: nghĩa câu; xâu xong → pinyin câu một nhịp
    const de = c ? (this.xongCau !== null ? c.tu.example.pinyin : c.tu.example.meaning) : '';
    veDauMan(g, art, '', `${this.van.daXong} / ${this.van.tong}`, { ph: this.ph, t });
    const [kx, ky, kw, kh] = VI_TRI['khung-de'];
    g.save();
    g.globalAlpha = this.ph.deAlpha(t);
    vietNhieuDong(g, de, kx + kw / 2 + this.ph.deDx(t), ky + kh / 2 + 1, kw - 100, 3);
    g.restore();
    veMang(g, art, this.van.mang, this.ph, t);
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
      if (this.hetLuc < 0) this.hetLuc = t;
      if (!this.daBao && t - this.hetLuc >= (this.van.thua ? KET_THUC.choThua : KET_THUC.choThang)) {
        this.daBao = true;
        this.m.xong(this.van.ketQua());
      }
    }
  }

  private veNgocRoi(g: CanvasRenderingContext2D, _k: number, x: number, y: number, chu: string, s = 1): void {
    veHinh(g, this.art.ngoc, [x - R_NGOC * s, y - R_NGOC * s, 2 * R_NGOC * s, 2 * R_NGOC * s]);
    g.beginPath();
    g.arc(x, y, R_NGOC * s - 1, 0, Math.PI * 2);
    g.lineWidth = 1.6;
    g.strokeStyle = 'rgba(160,120,90,.75)'; // viền nâu nhạt như ngọc trong mẫu
    g.stroke();
    vienNhan(g, chu, x, y + 2, { size: 17 * s, font: FONT_HAN, minW: 50 * s, h: 26 * s });
  }

  private ngocTai(x: number, y: number): number | null {
    const c = this.cau;
    if (!c) return null;
    let best: number | null = null;
    let bd = R_NGOC + 6;
    c.xao.forEach((k, j) => {
      if (this.daXau.includes(k)) return;
      const p = this.choRoi(j);
      const d = Math.hypot(x - p.x, y - p.y);
      if (d < bd) {
        bd = d;
        best = k;
      }
    });
    return best;
  }

  /** Xâu ngọc [k]: đúng → bay lên chỗ trống kế; sai → lắc, mất ngọc hộ mệnh (R-TRO-11). */
  private thu(k: number, x: number, y: number, t: number): void {
    const c = this.cau;
    if (!c || this.xongCau !== null) return;
    const truoc = this.van.daXong;
    const kq = this.van.xau(k);
    if (kq === 'dung') {
      this.daXau.push(k);
      this.bay = { k, t, x, y };
      this.m.am('tinh');
      if (this.van.daXong > truoc || this.van.ketThuc) {
        this.xongCau = t + T_BAY;
        this.ph.dung(t, c.tu.pinyin, nghiaNgan(c.tu.meaning));
        this.m.am('dung');
      }
    } else if (kq === 'sai') {
      this.lac = { k, t };
      this.ph.sai(t, this.van.mang);
      this.m.am('sai');
    }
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

  cham(x: number, y: number): void {
    if (trungNutDong(x, y)) return this.m.dong();
    const k = this.ngocTai(x, y);
    if (k !== null && this.xongCau === null) this.giu = { k, x, y, x0: x, y0: y, keo: false };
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
    // chạm (không kéo) hoặc kéo lên tới dây → xâu; thả chỗ khác → ngọc về án
    if (!gi.keo || y < DAY_Y + 45) this.thu(gi.k, x, y, t);
  }
}
