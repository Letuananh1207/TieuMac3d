/**
 * Màn **Cua về vỏ** của trò từ vựng 2D (R-TRO-10, V-325 — thay màn Đưa cá về hang): bãi cát đáy biển (nền Mò ngọc, tạm), 4 cua ký cư
 * mang bảng chữ Hán cột trái, 4 vỏ ốc mang nghĩa ngắn / pinyin cột phải; kéo cua vào vỏ (hoặc chạm – chạm, phím 1–4). Đúng → cua chui
 * vào vỏ, vỏ lấp lánh, cua mặc vỏ chạy ra biển, cặp mới bò vào; sai → cua bật về, lắc càng, vỏ đúng nháy xanh. Thuỷ triều = đồng hồ
 * (cột nước mép phải dâng dần; đầy → Sóng tràn, vỏ xáo chỗ). Cua Tướng đứng trên tảng đá giữa bàn khen / tiếc, Tiểu Mặc mép trái
 * (R-TRO-17). Cua, vỏ, Cua Tướng là **hình vẽ code tạm** (hoạt hình cắt mảnh: càng gõ, mắt đảo, chân bò) — chờ ảnh Gemini
 * (`docs/phieu_thiet_ke/2026-12-04-tro-cua-ve-vo.md`). Luật thuần `games/tuVungTro/cuaVeVo.ts`. Cùng tầng `main.ts`.
 */
import { SO_O, VanCua } from './games/tuVungTro/cuaVeVo';
import { nghiaNgan } from './games/tuVungTro/de';
import { TuThe } from './games/tuVungTro/tuThe';
import type { KetQuaVan } from './games/tuVungTro/van';
import { MAU_CHU } from './tuVungTroVe';
import type { TroArt } from './ui/tro/troArt';
import { FONT_HAN, FONT_VIET, napChu, vietChu, type TroCanh } from './ui/tro/troCanvas';
import { KET_THUC, lacGoc, MAU_DUNG, MAU_SAI, PhanHoi, phongVao } from './ui/tro/troHieuUng';
import { HUD, trungDong, veHud, veTieuMac } from './ui/tro/troHud';
import { hatSao, LOE } from './ui/tro/troLoe';
import type { AmTro } from './ui/tro/troBoAm';
import type { Tu } from './zones/tuVung/tu';

/** Hàng (tâm y) của 4 ô; cua (tâm thân) cột trái, vỏ cột phải (nhãn bên phải vỏ). */
const HANG_Y = [172, 225, 278, 331] as const;
const CUA_X = 158;
const VO_X = 492;
/** Bảng chữ cua: lệch từ tâm thân, cao. */
const BANG = { dx: 34, h: 38, minW: 66 };
const NHAN = { dx: 26, h: 32, minW: 74, maxW: 190 };
/** Cột thuỷ triều mép phải: x trái, đáy, chiều cao khi đầy. */
const TRIEU = { x: 790, day: 390, cao: 262 };
/** Cua Tướng trên tảng đá giữa bàn; Tiểu Mặc (giữa chân) mép trái. */
const TUONG = { x: 392, y: 338 };
const TIEU_MAC = { x: 62, y: 384 };
const T_CHUI = 0.32;
const T_CHAY = 0.75;
const T_NHAY = 0.6;
const T_TRAN = 1.1;
const T_NOI = 1.2;
/** Bám chỗ (1/s) khi cua / vỏ dời. */
const BAM = 11;

const VO_MAU = [
  { than: '#F6D3B8', vien: '#A8623A', van: '#D98E62' },
  { than: '#F4E6C8', vien: '#9A7444', van: '#C9A46A' },
  { than: '#F7C8CF', vien: '#A14E5C', van: '#D7818F' },
] as const;

export interface CuaMo {
  tu: readonly Tu[];
  rand: () => number;
  xong(kq: KetQuaVan): void;
  dong(): void;
  am(id: AmTro): void;
  /** đọc âm từ (R-AM-5) */
  doc(t: Tu): void;
  /** Sóng tràn: cắt chuỗi combo của tiếng */
  catChuoi(): void;
}

interface Diem {
  x: number;
  y: number;
}

/** Cua chui vào vỏ rồi mặc vỏ chạy ra biển. */
interface ChuiVo {
  cap: number;
  tu: Diem;
  vo: Diem;
  t: number;
}

export class CuaVeVoCanh implements TroCanh {
  readonly nen = 'mn-nen' as const;
  private readonly hud = HUD.mn;
  private readonly van: VanCua;
  private readonly ph = new PhanHoi();
  private readonly tm = new TuThe();
  private readonly tuong = new TuThe();
  /** chỗ đang vẽ của cua / vỏ theo cặp (bám dần về ô) */
  private readonly cuaO = new Map<number, Diem>();
  private readonly voO = new Map<number, Diem & { vao: number }>();
  private readonly chui: ChuiVo[] = [];
  private readonly lacCua = new Map<number, number>();
  private nhay: { o: number; t: number } | null = null;
  private giu: { o: number; dx: number; dy: number; x0: number; y0: number; keo: boolean } | null = null;
  /** ô cua đang chọn (chạm – chạm / phím) */
  private chon: number | null = null;
  private tTran = -99;
  private noi: { chu: string; t: number; dung: boolean } | null = null;
  private tTruoc = -1;
  private hetLuc = -1;
  private daBao = false;
  private tNow = 0;

  constructor(
    private readonly art: TroArt,
    private readonly m: CuaMo,
  ) {
    this.van = new VanCua(m.tu, m.rand);
    napChu(this.van.cap.map((c) => c.tu.han).join(''), FONT_HAN);
    napChu(this.van.cap.map((c) => c.nhan).join('') + 'Sóng tràn!Giỏi lắm!Tuyệt vời!Tiếc quá!Ghép chữ – nghĩa · pinyin', FONT_VIET);
  }

  tienDo(): [number, number] {
    return [this.van.daXong, this.van.tong];
  }

  /* ---------- vẽ ---------- */

  ve(g: CanvasRenderingContext2D, t: number): void {
    this.tNow = t;
    const dt = this.tTruoc < 0 ? 0 : Math.min(0.1, Math.max(0, t - this.tTruoc));
    this.tTruoc = t;
    if (!this.van.ketThuc && this.van.chay(dt)) this.songTran(t);
    const k = 1 - Math.exp(-BAM * dt);
    // Tiểu Mặc mép trái, Cua Tướng trên đá
    veTieuMac(g, this.art, 'mn', this.tm.ma(t), TIEU_MAC.x, TIEU_MAC.y + (this.ph.giam ? 0 : Math.sin(t * 2) * 1.2));
    this.veTuong(g, t);
    // vỏ
    const may = document.body.classList.contains('ban-may');
    this.van.vo.forEach((c, o) => {
      if (c === null) return;
      let p = this.voO.get(c);
      if (!p) this.voO.set(c, (p = { x: VO_X, y: HANG_Y[o], vao: t + 0.25 }));
      p.x += (VO_X - p.x) * k;
      p.y += (HANG_Y[o] - p.y) * k;
      const pv = phongVao(t - p.vao, this.ph.giam);
      const xanh = this.nhay && this.nhay.o === o && t - this.nhay.t < T_NHAY ? 1 - (t - this.nhay.t) / T_NHAY : 0;
      this.veVo(g, p.x, p.y, c, pv.k, pv.alpha, t, xanh);
      if (may && pv.alpha > 0.5) this.veSo(g, p.x - 34, p.y, o);
    });
    // cua chui vào vỏ → chạy ra biển
    for (let i = this.chui.length - 1; i >= 0; i--) if (!this.veChui(g, this.chui[i], t)) this.chui.splice(i, 1);
    // cua trên bàn (cua đang giữ vẽ sau cùng)
    const giuCap = this.giu ? this.van.cua[this.giu.o] : null;
    this.van.cua.forEach((c, o) => {
      if (c === null) return;
      let p = this.cuaO.get(c);
      if (!p) this.cuaO.set(c, (p = { x: -90, y: HANG_Y[o] }));
      if (c === giuCap) return;
      const bo = Math.abs(CUA_X - p.x) > 3;
      p.x += (CUA_X - p.x) * k;
      p.y += (HANG_Y[o] - p.y) * k;
      this.veCua(g, p.x, p.y, c, t, { bo, chon: this.chon === o, lac: lacGoc(t - (this.lacCua.get(c) ?? -99), this.ph.giam) });
      if (may) this.veSo(g, p.x - 40, p.y + 14, o);
    });
    if (giuCap !== null && giuCap !== undefined) {
      const p = this.cuaO.get(giuCap);
      if (p) this.veCua(g, p.x, p.y, giuCap, t, { bo: true, chon: true, lac: 0, k: 1.08 });
    }
    this.veTrieu(g, t);
    const kieu = new Set(this.van.vo.map((c) => (c === null ? null : this.van.cap[c]?.kieu)).filter(Boolean));
    const de = kieu.size > 1 ? 'Ghép chữ – nghĩa · pinyin' : kieu.has('pinyin') ? 'Ghép chữ – pinyin' : 'Ghép chữ – nghĩa';
    veHud(g, this.art, this.hud, { de, diem: `${this.van.daXong} / ${this.van.tong}`, mang: null, font: FONT_VIET, size: 16, ph: this.ph, t });
    this.veNoi(g, t);
    if (this.van.ketThuc && this.chui.length === 0) {
      if (this.hetLuc < 0) {
        this.hetLuc = t;
        this.tm.hetVan(true);
        this.tuong.hetVan(true);
      }
      if (!this.daBao && t - this.hetLuc >= KET_THUC.choThang) {
        this.daBao = true;
        this.m.xong(this.van.ketQua());
      }
    }
  }

  /** Cua ký cư trần (hình code tạm): bụng cuộn hồng, thân cam, mắt cuống đảo, chân bò, càng phải giơ bảng chữ Hán. */
  private veCua(g: CanvasRenderingContext2D, x: number, y: number, cap: number, t: number, o: { bo: boolean; chon: boolean; lac: number; k?: number; alpha?: number; bang?: boolean }): void {
    const giam = this.ph.giam;
    const ph = cap * 1.7;
    const buoc = o.bo && !giam ? Math.sin(t * 16 + ph) : 0;
    const go = giam ? 0 : Math.max(0, Math.sin(t * 3 + ph)) ** 8; // càng gõ bảng
    g.save();
    g.globalAlpha = o.alpha ?? 1;
    g.translate(x, y);
    if (o.k) g.scale(o.k, o.k);
    g.rotate(o.lac);
    if (o.chon) {
      g.beginPath();
      g.ellipse(36, -4, 96, 28, 0, 0, Math.PI * 2);
      g.fillStyle = 'rgba(255,236,150,.45)';
      g.fill();
    }
    // bóng
    g.beginPath();
    g.ellipse(0, 16, 26, 5, 0, 0, Math.PI * 2);
    g.fillStyle = 'rgba(90,70,40,.18)';
    g.fill();
    // chân (3 mỗi bên, bò lách cách)
    g.strokeStyle = '#B4482A';
    g.lineWidth = 2.4;
    g.lineCap = 'round';
    for (let i = 0; i < 3; i++) {
      const lx = -8 + i * 9;
      const nh = (i % 2 ? buoc : -buoc) * 3;
      g.beginPath();
      g.moveTo(lx, 6);
      g.quadraticCurveTo(lx + 4, 12 + nh, lx + 7, 15 + nh);
      g.stroke();
    }
    // bụng cuộn
    g.beginPath();
    g.ellipse(-17, 3, 14, 11, -0.3, 0, Math.PI * 2);
    g.fillStyle = '#F4B9A2';
    g.fill();
    g.strokeStyle = '#B66A55';
    g.lineWidth = 1.4;
    g.stroke();
    g.beginPath();
    g.arc(-18, 3, 6, 0.3, 4.6);
    g.stroke();
    // thân
    g.beginPath();
    g.ellipse(2, 0, 16, 12, 0, 0, Math.PI * 2);
    g.fillStyle = '#E8683E';
    g.fill();
    g.strokeStyle = '#8A3A1E';
    g.lineWidth = 1.6;
    g.stroke();
    g.beginPath();
    g.ellipse(-1, -4, 6, 3, -0.4, 0, Math.PI * 2);
    g.fillStyle = 'rgba(255,255,255,.35)';
    g.fill();
    // má hồng + miệng
    g.fillStyle = 'rgba(255,140,140,.6)';
    g.beginPath();
    g.arc(12, 3, 2.6, 0, Math.PI * 2);
    g.fill();
    // mắt cuống, con ngươi đảo
    const dao = giam ? 0 : Math.sin(t * 1.3 + ph) * 1.6;
    for (const [bx, ex, ey] of [
      [3, 1, -24],
      [11, 13, -23],
    ] as const) {
      g.strokeStyle = '#8A3A1E';
      g.lineWidth = 2;
      g.beginPath();
      g.moveTo(bx, -9);
      g.lineTo(ex, ey + 4);
      g.stroke();
      g.beginPath();
      g.arc(ex, ey, 4.6, 0, Math.PI * 2);
      g.fillStyle = '#fff';
      g.fill();
      g.strokeStyle = '#5A2A16';
      g.lineWidth = 1.2;
      g.stroke();
      g.beginPath();
      g.arc(ex + 1 + dao, ey + 0.5, 2.1, 0, Math.PI * 2);
      g.fillStyle = '#2A1A10';
      g.fill();
    }
    // càng trái nhỏ
    g.fillStyle = '#E8683E';
    g.strokeStyle = '#8A3A1E';
    g.lineWidth = 1.4;
    g.beginPath();
    g.ellipse(17, 9, 5, 3.6, 0.4, 0, Math.PI * 2);
    g.fill();
    g.stroke();
    // càng phải giơ bảng (gõ nhịp)
    g.save();
    g.translate(16, -3);
    g.rotate(-0.35 - go * 0.35);
    g.lineWidth = 3;
    g.strokeStyle = '#B4482A';
    g.beginPath();
    g.moveTo(0, 0);
    g.lineTo(10, -2);
    g.stroke();
    g.beginPath();
    g.ellipse(14, -3, 7, 5, 0, 0, Math.PI * 2);
    g.fillStyle = '#E8683E';
    g.fill();
    g.strokeStyle = '#8A3A1E';
    g.lineWidth = 1.4;
    g.stroke();
    g.restore();
    // bảng chữ Hán
    if (o.bang !== false) {
      const chu = this.van.cap[cap]?.tu.han ?? '';
      g.font = `700 22px ${FONT_HAN}`;
      const w = Math.max(BANG.minW, g.measureText(chu).width + 22);
      const bx = BANG.dx;
      const by = -10 - go * 2;
      g.beginPath();
      g.roundRect(bx, by - BANG.h / 2, w, BANG.h, 10);
      g.fillStyle = '#FBF4E4';
      g.fill();
      g.lineWidth = 2;
      g.strokeStyle = o.chon ? '#D9A21E' : '#B98A5A';
      g.stroke();
      vietChu(g, chu, bx + w / 2, by + 1, { size: 22, font: FONT_HAN, color: MAU_CHU, maxW: w - 8 });
    }
    g.restore();
  }

  /** Vỏ ốc (3 kiểu theo cặp — hình code tạm) + nhãn nghĩa / pinyin bên phải; [xanh] = nháy vỏ đúng (0…1). */
  private veVo(g: CanvasRenderingContext2D, x: number, y: number, cap: number, k: number, alpha: number, t: number, xanh: number): void {
    const c = this.van.cap[cap];
    if (!c) return;
    const mau = VO_MAU[cap % VO_MAU.length];
    g.save();
    g.globalAlpha = alpha;
    g.translate(x, y);
    g.scale(k, k);
    if (xanh > 0) {
      g.beginPath();
      g.roundRect(-30, -22, NHAN.dx + NHAN.maxW + 36, 44, 20);
      g.fillStyle = `rgba(47,143,95,${0.35 * xanh})`;
      g.fill();
    }
    this.hinhVo(g, cap % 3, mau, t);
    g.restore();
    // nhãn
    g.save();
    g.globalAlpha = alpha;
    const font = FONT_VIET;
    g.font = `700 15px ${font}`;
    const w = Math.min(NHAN.maxW, Math.max(NHAN.minW, g.measureText(c.nhan).width + 20));
    const nx = x + NHAN.dx * k;
    g.beginPath();
    g.roundRect(nx, y - NHAN.h / 2, w, NHAN.h, 14);
    g.fillStyle = c.kieu === 'pinyin' ? '#EEF7F4' : '#FBF4E4';
    g.fill();
    g.lineWidth = xanh > 0 ? 2.4 : 1.6;
    g.strokeStyle = xanh > 0 ? MAU_DUNG : c.kieu === 'pinyin' ? '#5E9C8C' : '#B98A5A';
    g.stroke();
    vietChu(g, c.nhan, nx + w / 2, y + 1, { size: 15, font, color: MAU_CHU, maxW: w - 10 });
    g.restore();
  }

  private hinhVo(g: CanvasRenderingContext2D, kieu: number, mau: (typeof VO_MAU)[number], t: number): void {
    g.lineWidth = 1.6;
    g.strokeStyle = mau.vien;
    g.fillStyle = mau.than;
    if (kieu === 0) {
      // ốc xoắn
      g.beginPath();
      g.moveTo(-20, 12);
      g.quadraticCurveTo(-24, -14, 2, -18);
      g.quadraticCurveTo(22, -16, 20, 4);
      g.quadraticCurveTo(14, 16, -20, 12);
      g.fill();
      g.stroke();
      g.strokeStyle = mau.van;
      g.beginPath();
      for (let a = 0; a < Math.PI * 4; a += 0.2) {
        const r = 2 + a * 1.1;
        g.lineTo(2 + Math.cos(a) * r, -2 + Math.sin(a) * r * 0.85);
      }
      g.stroke();
    } else if (kieu === 1) {
      // sò quạt
      g.beginPath();
      g.moveTo(0, 14);
      g.lineTo(-20, -6);
      g.quadraticCurveTo(0, -26, 20, -6);
      g.closePath();
      g.fill();
      g.stroke();
      g.strokeStyle = mau.van;
      for (let i = -3; i <= 3; i++) {
        g.beginPath();
        g.moveTo(0, 12);
        g.lineTo(i * 5.5, -14 + Math.abs(i) * 1.6);
        g.stroke();
      }
    } else {
      // tù và
      g.beginPath();
      g.moveTo(-22, 0);
      g.quadraticCurveTo(-6, -18, 18, -10);
      g.lineTo(22, 0);
      g.lineTo(18, 10);
      g.quadraticCurveTo(-6, 16, -22, 0);
      g.fill();
      g.stroke();
      g.strokeStyle = mau.van;
      for (let i = 0; i < 4; i++) {
        g.beginPath();
        g.moveTo(-14 + i * 8, -9 + i);
        g.lineTo(-12 + i * 8, 9 - i);
        g.stroke();
      }
    }
    // ánh lấp lánh nhẹ
    const s = this.ph.giam ? 0 : Math.max(0, Math.sin(t * 2.3 + kieu * 2)) ** 12;
    if (s > 0.05) {
      g.fillStyle = `rgba(255,255,255,${0.9 * s})`;
      g.beginPath();
      g.arc(-6, -9, 2.5, 0, Math.PI * 2);
      g.fill();
    }
  }

  /** Số phím (bản máy tính) cạnh cua / vỏ. */
  private veSo(g: CanvasRenderingContext2D, x: number, y: number, o: number): void {
    g.save();
    g.beginPath();
    g.arc(x, y, 8, 0, Math.PI * 2);
    g.fillStyle = 'rgba(255,255,255,.85)';
    g.fill();
    g.strokeStyle = '#B98A5A';
    g.lineWidth = 1;
    g.stroke();
    vietChu(g, String(o + 1), x, y + 0.5, { size: 11, font: FONT_VIET, color: MAU_CHU, maxW: 14 });
    g.restore();
  }

  /** Cua bay vào vỏ, thu nhỏ chui vào; vỏ nảy + hạt sao; rồi vỏ mọc chân chạy ra biển (phải). `false` = xong. */
  private veChui(g: CanvasRenderingContext2D, c: ChuiVo, t: number): boolean {
    const dt = t - c.t;
    const mau = VO_MAU[c.cap % VO_MAU.length];
    if (dt < T_CHUI) {
      const k = dt / T_CHUI;
      this.veVoTrong(g, c.vo.x, c.vo.y, c.cap, mau, t, 1);
      this.veCua(g, c.tu.x + (c.vo.x - c.tu.x) * k, c.tu.y + (c.vo.y - c.tu.y) * k, c.cap, t, { bo: true, chon: false, lac: 0, k: 1 - 0.6 * k, alpha: 1 - 0.5 * k, bang: k < 0.5 });
      return true;
    }
    const d2 = dt - T_CHUI;
    // hạt sao quanh vỏ
    for (let i = 0; i < LOE.saoSo; i++) {
      const s = hatSao(i, d2, this.ph.giam);
      if (!s) continue;
      g.save();
      g.globalAlpha = s.alpha;
      g.fillStyle = '#FFD45A';
      g.beginPath();
      g.arc(c.vo.x + s.dx, c.vo.y + s.dy, s.r, 0, Math.PI * 2);
      g.fill();
      g.restore();
    }
    if (d2 > T_CHAY) return false;
    const k = d2 / T_CHAY;
    const x = c.vo.x + (this.ph.giam ? 0 : k * k * 380);
    const nay = this.ph.giam ? 1 : 1 + Math.sin(Math.min(1, d2 / 0.25) * Math.PI) * 0.25;
    this.veVoTrong(g, x, c.vo.y, c.cap, mau, t, nay, 1 - Math.max(0, k - 0.6) / 0.4, d2 > 0.2);
    return true;
  }

  /** Vỏ có cua ở trong (mắt ló ra, chân bò khi chạy). */
  private veVoTrong(g: CanvasRenderingContext2D, x: number, y: number, cap: number, mau: (typeof VO_MAU)[number], t: number, k: number, alpha = 1, chay = false): void {
    g.save();
    g.globalAlpha = Math.max(0, alpha);
    g.translate(x, y);
    g.scale(k, k);
    if (chay) {
      g.strokeStyle = '#B4482A';
      g.lineWidth = 2.2;
      for (let i = 0; i < 3; i++) {
        const nh = Math.sin(t * 22 + i * 2) * 3;
        g.beginPath();
        g.moveTo(-6 + i * 8, 10);
        g.lineTo(-3 + i * 8, 17 + nh);
        g.stroke();
      }
      g.fillStyle = '#fff';
      for (const ex of [18, 25]) {
        g.beginPath();
        g.arc(ex, -12, 3.6, 0, Math.PI * 2);
        g.fill();
      }
      g.fillStyle = '#2A1A10';
      for (const ex of [19, 26]) {
        g.beginPath();
        g.arc(ex, -12, 1.8, 0, Math.PI * 2);
        g.fill();
      }
    }
    this.hinhVo(g, cap % 3, mau, t);
    g.restore();
  }

  /** Cột thuỷ triều mép phải: nước dâng (gợn + bọt), gần đầy thì sẫm + nhấp nháy; Sóng tràn: dải sóng quét ngang màn. */
  private veTrieu(g: CanvasRenderingContext2D, t: number): void {
    const n = this.van.nuoc;
    const top = TRIEU.day - TRIEU.cao * n;
    const gap = n > 0.8 && !this.ph.giam ? 0.12 * Math.max(0, Math.sin(t * 9)) : 0;
    g.save();
    // lòng cột (thấy được thang nước)
    g.beginPath();
    g.roundRect(TRIEU.x, TRIEU.day - TRIEU.cao - 6, 844 - TRIEU.x + 12, TRIEU.cao + 12, 14);
    g.fillStyle = 'rgba(255,255,255,.22)';
    g.fill();
    g.strokeStyle = 'rgba(255,255,255,.6)';
    g.lineWidth = 1.5;
    g.stroke();
    g.beginPath();
    g.moveTo(844, TRIEU.day);
    g.lineTo(TRIEU.x, TRIEU.day);
    for (let x = TRIEU.x; x <= 844; x += 6) g.lineTo(x, top + Math.sin(t * 3 + x * 0.12) * 3);
    g.closePath();
    g.fillStyle = `rgba(${n > 0.8 ? '40,120,170' : '70,160,205'},${0.55 + gap})`;
    g.fill();
    g.strokeStyle = 'rgba(255,255,255,.85)';
    g.lineWidth = 2.5;
    g.beginPath();
    for (let x = TRIEU.x; x <= 844; x += 6) g.lineTo(x, top + Math.sin(t * 3 + x * 0.12) * 3);
    g.stroke();
    // bọt nổi
    g.fillStyle = 'rgba(255,255,255,.7)';
    for (let i = 0; i < 5; i++) {
      const by = TRIEU.day - ((t * 30 + i * 53) % Math.max(10, TRIEU.day - top));
      g.beginPath();
      g.arc(TRIEU.x + 10 + ((i * 13) % 40), by, 2 + (i % 2), 0, Math.PI * 2);
      g.fill();
    }
    // vạch đầy
    g.setLineDash([4, 5]);
    g.strokeStyle = 'rgba(168,50,42,.6)';
    g.lineWidth = 1.5;
    g.beginPath();
    g.moveTo(TRIEU.x, TRIEU.day - TRIEU.cao);
    g.lineTo(844, TRIEU.day - TRIEU.cao);
    g.stroke();
    g.restore();
    const dt = t - this.tTran;
    if (dt >= 0 && dt < T_TRAN) {
      const k = dt / T_TRAN;
      const x = 844 - (844 + 160) * k;
      g.save();
      g.globalAlpha = 0.55 * (1 - k * 0.6);
      const gr = g.createLinearGradient(x, 0, x + 160, 0);
      gr.addColorStop(0, 'rgba(255,255,255,0)');
      gr.addColorStop(0.4, 'rgba(120,190,225,.9)');
      gr.addColorStop(1, 'rgba(120,190,225,0)');
      g.fillStyle = gr;
      g.fillRect(x, 120, 160, 270);
      g.restore();
    }
  }

  /** Cua Tướng (hình code tạm): mũ trụ vàng + chùm lông đỏ, đứng trên tảng đá; chờ đung đưa · khen giơ cao càng nhún · tiếc cụp càng. */
  private veTuong(g: CanvasRenderingContext2D, t: number): void {
    const ma = this.tuong.ma(t);
    const giam = this.ph.giam;
    const nhun = ma === 'dung' && !giam ? -Math.abs(Math.sin(t * 10)) * 5 : 0;
    const lu = ma === 'cho' && !giam ? Math.sin(t * 1.6) * 0.12 : 0;
    const { x, y } = TUONG;
    g.save();
    // đá
    g.beginPath();
    g.ellipse(x, y + 30, 44, 14, 0, 0, Math.PI * 2);
    g.fillStyle = '#8E9AA0';
    g.fill();
    g.beginPath();
    g.ellipse(x - 6, y + 25, 30, 7, 0, 0, Math.PI * 2);
    g.fillStyle = '#AEB9BE';
    g.fill();
    g.translate(x, y + nhun);
    // chân
    g.strokeStyle = '#8A2A1A';
    g.lineWidth = 3;
    g.lineCap = 'round';
    for (const s of [-1, 1])
      for (let i = 0; i < 3; i++) {
        g.beginPath();
        g.moveTo(s * (12 + i * 6), 8);
        g.quadraticCurveTo(s * (24 + i * 7), 12, s * (26 + i * 6), 22);
        g.stroke();
      }
    // càng
    const goc = ma === 'dung' ? -1.25 : ma === 'sai' ? 0.6 : -0.5 + lu;
    for (const s of [-1, 1]) {
      g.save();
      g.translate(s * 22, -4);
      g.rotate(s * goc);
      g.lineWidth = 4;
      g.strokeStyle = '#A8321E';
      g.beginPath();
      g.moveTo(0, 0);
      g.lineTo(s * 14, -8);
      g.stroke();
      g.beginPath();
      g.ellipse(s * 20, -12, 10, 7, s * -0.5, 0, Math.PI * 2);
      g.fillStyle = '#D0452B';
      g.fill();
      g.strokeStyle = '#7A2414';
      g.lineWidth = 1.5;
      g.stroke();
      g.restore();
    }
    // thân
    g.beginPath();
    g.ellipse(0, 0, 28, 18, 0, 0, Math.PI * 2);
    g.fillStyle = '#D0452B';
    g.fill();
    g.strokeStyle = '#7A2414';
    g.lineWidth = 1.8;
    g.stroke();
    g.beginPath();
    g.ellipse(-8, -6, 9, 4, -0.3, 0, Math.PI * 2);
    g.fillStyle = 'rgba(255,255,255,.3)';
    g.fill();
    // mắt
    const sup = ma === 'sai' ? 4 : 0;
    for (const s of [-1, 1]) {
      g.strokeStyle = '#7A2414';
      g.lineWidth = 2.4;
      g.beginPath();
      g.moveTo(s * 7, -14);
      g.lineTo(s * 9, -26 + sup);
      g.stroke();
      g.beginPath();
      g.arc(s * 9, -30 + sup, 5.4, 0, Math.PI * 2);
      g.fillStyle = '#fff';
      g.fill();
      g.strokeStyle = '#5A1A10';
      g.lineWidth = 1.2;
      g.stroke();
      g.beginPath();
      g.arc(s * 9 + (giam ? 0 : Math.sin(t * 0.9) * 1.5), -29 + sup, 2.4, 0, Math.PI * 2);
      g.fillStyle = '#1E120A';
      g.fill();
    }
    // mũ trụ vàng + lông đỏ
    g.beginPath();
    g.ellipse(0, -16, 13, 6, 0, Math.PI, 0);
    g.fillStyle = '#E2B13C';
    g.fill();
    g.strokeStyle = '#8A6418';
    g.lineWidth = 1.2;
    g.stroke();
    g.beginPath();
    g.moveTo(0, -22);
    g.quadraticCurveTo(6 + lu * 10, -34, 2, -40);
    g.lineWidth = 4;
    g.strokeStyle = '#C0302A';
    g.stroke();
    // miệng
    g.beginPath();
    if (ma === 'sai') g.arc(0, 8, 4, Math.PI * 1.15, Math.PI * 1.85);
    else g.arc(0, 3, 4, 0.2, Math.PI - 0.2);
    g.strokeStyle = '#5A1A10';
    g.lineWidth = 1.6;
    g.stroke();
    g.restore();
  }

  /** Lời Cua Tướng (bong bóng trên đầu) / "Sóng tràn!". */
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
    g.font = `700 14px ${FONT_VIET}`;
    const w = g.measureText(n.chu).width + 22;
    const x = TUONG.x;
    const y = TUONG.y - 62;
    g.beginPath();
    g.roundRect(x - w / 2, y - 13, w, 26, 13);
    g.moveTo(x - 6, y + 12);
    g.lineTo(x, y + 20);
    g.lineTo(x + 6, y + 12);
    g.fillStyle = 'rgba(251,244,228,.96)';
    g.fill();
    g.strokeStyle = n.dung ? MAU_DUNG : MAU_SAI;
    g.lineWidth = 1.6;
    g.stroke();
    vietChu(g, n.chu, x, y + 1, { size: 14, font: FONT_VIET, color: n.dung ? MAU_DUNG : MAU_SAI, maxW: w });
    g.restore();
  }

  /* ---------- luật + chạm ---------- */

  private songTran(t: number): void {
    this.tTran = t;
    this.ph.catChuoi();
    this.m.catChuoi();
    this.chon = null;
    this.noi = { chu: 'Sóng tràn!', t, dung: false };
    this.tuong.ketQua(t, false, false);
    this.m.am('nuoc');
  }

  private ghep(oCua: number, oVo: number, t: number, tu?: Diem): void {
    const c = this.van.cua[oCua];
    if (c === null || c === undefined) return;
    const voCap = this.van.vo[oVo];
    const voP = voCap !== null && voCap !== undefined ? this.voO.get(voCap) : undefined;
    const r = this.van.ghep(oCua, oVo);
    this.chon = null;
    if (r.kq === 'dung') {
      const cp = this.van.cap[r.cap];
      const from = tu ?? this.cuaO.get(r.cap) ?? { x: CUA_X, y: HANG_Y[oCua] };
      this.chui.push({ cap: r.cap, tu: { ...from }, vo: { x: voP?.x ?? VO_X, y: voP?.y ?? HANG_Y[oVo] }, t });
      this.cuaO.delete(r.cap);
      if (voCap !== null && voCap !== undefined) this.voO.delete(voCap);
      this.ph.dung(t, cp.tu.pinyin, nghiaNgan(cp.tu.meaning));
      this.tm.ketQua(t, true, false);
      this.tuong.ketQua(t, true, false);
      if (this.ph.chuoiDung >= 3) this.noi = { chu: this.ph.chuoiDung >= 5 ? 'Tuyệt vời!' : 'Giỏi lắm!', t, dung: true };
      this.m.am('bong');
      this.m.am('dung');
      if (cp.tu.am) this.m.doc(cp.tu);
      return;
    }
    if (r.kq === 'sai') {
      this.ph.sai(t);
      this.tm.ketQua(t, false, false);
      this.tuong.ketQua(t, false, false);
      this.noi = { chu: 'Tiếc quá!', t, dung: false };
      this.lacCua.set(r.cap, t);
      if (r.voDung !== null) this.nhay = { o: r.voDung, t };
      this.m.am('dap');
      this.m.am('sai');
      if (typeof navigator !== 'undefined' && !this.ph.giam) navigator.vibrate?.(80);
    }
  }

  private oCuaTai(x: number, y: number): number | null {
    let best: number | null = null;
    let bd = 30;
    this.van.cua.forEach((c, o) => {
      if (c === null) return;
      const p = this.cuaO.get(c) ?? { x: CUA_X, y: HANG_Y[o] };
      if (x < p.x - 34 || x > p.x + 150) return;
      const d = Math.abs(y - p.y + 4);
      if (d < bd) {
        bd = d;
        best = o;
      }
    });
    return best;
  }

  private oVoTai(x: number, y: number): number | null {
    if (x < VO_X - 40 || x > VO_X + NHAN.dx + NHAN.maxW + 10) return null;
    let best: number | null = null;
    let bd = 30;
    this.van.vo.forEach((c, o) => {
      if (c === null) return;
      const d = Math.abs(y - HANG_Y[o]);
      if (d < bd) {
        bd = d;
        best = o;
      }
    });
    return best;
  }

  cham(x: number, y: number, t: number): void {
    if (trungDong(this.hud, x, y)) return this.m.dong();
    if (this.van.ketThuc) return;
    const oc = this.oCuaTai(x, y);
    if (oc !== null) {
      const c = this.van.cua[oc];
      const p = c !== null && c !== undefined ? this.cuaO.get(c) : undefined;
      if (!p) return;
      this.giu = { o: oc, dx: p.x - x, dy: p.y - y, x0: x, y0: y, keo: false };
      this.chon = oc;
      this.tm.batDau(t);
      this.m.am('nhac');
      return;
    }
    const ov = this.oVoTai(x, y);
    if (ov !== null && this.chon !== null) return this.ghep(this.chon, ov, t);
    this.chon = null;
  }

  keo(x: number, y: number): void {
    const h = this.giu;
    if (!h) return;
    if (Math.hypot(x - h.x0, y - h.y0) > 8) h.keo = true;
    const c = this.van.cua[h.o];
    const p = c !== null && c !== undefined ? this.cuaO.get(c) : undefined;
    if (p && h.keo) {
      p.x = x + h.dx;
      p.y = y + h.dy;
    }
  }

  tha(x: number, y: number, t: number): void {
    const h = this.giu;
    if (!h) return;
    this.giu = null;
    if (!h.keo) return; // chạm (không kéo) → giữ chọn, chạm vỏ sau
    const c = this.van.cua[h.o];
    const p = c !== null && c !== undefined ? this.cuaO.get(c) : undefined;
    // thả: dùng cả điểm ngón lẫn tâm bảng chữ
    const ov = this.oVoTai(x, y) ?? (p ? this.oVoTai(p.x + 60, p.y) : null);
    if (ov !== null) return this.ghep(h.o, ov, t, p ? { x: p.x, y: p.y } : undefined);
    this.chon = null;
    this.tm.thoi();
    this.m.am('nuoc');
  }

  /** Phím 1–4: chưa chọn → chọn cua (trên → dưới); đã chọn → thả vào vỏ đó. */
  phim(key: string, t: number): boolean {
    const n = Number(key);
    if (!Number.isInteger(n) || n < 1 || n > SO_O || this.van.ketThuc) return false;
    const o = n - 1;
    if (this.chon === null) {
      if (this.van.cua[o] === null) return true;
      this.chon = o;
      this.tm.batDau(t);
      this.m.am('nhac');
    } else if (this.van.vo[o] !== null) this.ghep(this.chon, o, t);
    return true;
  }

  /** Thử trên Console (`__hocXaTro.tra(true)`): ghép cua đầu tiên vào vỏ đúng / một vỏ sai. */
  thuTra(dung: boolean): void {
    const o = this.van.cua.findIndex((c) => c !== null);
    if (o < 0) return;
    const d = this.van.voDungCua(o);
    const c = this.van.cua[o] ?? 0;
    const v = dung ? d : this.van.vo.findIndex((x, i) => x !== null && i !== d && this.van.cap[x].nhan !== this.van.cap[c].nhan);
    if (v === null || v < 0) return;
    this.ghep(o, v, this.tNow);
  }
}
