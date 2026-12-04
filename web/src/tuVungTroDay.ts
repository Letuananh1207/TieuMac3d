/**
 * Màn **Dây ngọc thành câu** của trò từ vựng 2D (R-TRO-11, V-325 — thay màn Xâu chuỗi ngọc): trong đại điện Long Cung (nền `xn-nen`), câu ví
 * dụ là **dây hạt ngọc nằm ngang** trôi chậm sang phải về **xoáy nước**; câu 1–6 chỗ của từ là khe trống — Long Nữ (giữa dưới) giơ vỏ sò
 * giữ ngọc đang nạp + 2 ngọc bên cạnh; chọn ngọc, ngắm, bắn (chạm / kéo lên dây rồi nhấc ngón; máy tính ↑ ↓ / 1 2 3 chọn, ← → ngắm, Space
 * bắn). Câu 7–8 từ bị đổi chỗ — chạm 2 hạt để đổi lại. Đúng → ngọc khớp, dây sáng lan, đọc câu, dây lùi; sai → ngọc đá xám rơi, dây
 * nhanh hơn; dây chạm xoáy → bị kéo về đầu, mất combo. Tiểu Mặc đầu án trái 4 tư thế (R-TRO-17). Long Nữ, ngọc, dây, xoáy là **hình vẽ
 * code tạm** — chờ ảnh Gemini (`docs/phieu_thiet_ke/2026-12-04-tro-day-ngoc.md`). Luật thuần `games/tuVungTro/dayNgoc.ts`. Cùng tầng `main.ts`.
 */
import { nghiaNgan } from './games/tuVungTro/de';
import { chuTrenNgoc, rongHat, VanDay, type CauDay, type SuKienDay } from './games/tuVungTro/dayNgoc';
import { TuThe } from './games/tuVungTro/tuThe';
import type { KetQuaVan } from './games/tuVungTro/van';
import { MAU_CHU } from './tuVungTroVe';
import type { TroArt } from './ui/tro/troArt';
import { FONT_HAN, FONT_VIET, napChu, vietChu, type TroCanh } from './ui/tro/troCanvas';
import { KET_THUC, MAU_DUNG, MAU_SAI, PhanHoi } from './ui/tro/troHieuUng';
import { HUD, trungDong, veHud, veTieuMac } from './ui/tro/troHud';
import { hatSao, LOE } from './ui/tro/troLoe';
import type { AmTro } from './ui/tro/troBoAm';
import type { Tu } from './zones/tuVung/tu';

/** y dây ngọc; xoáy nước mép phải; vỏ sò (gốc bắn) + Long Nữ giữa dưới; Tiểu Mặc đầu án trái. */
const DAY_Y = 192;
const H_HAT = 44;
const XOAY = { x: 800, y: DAY_Y, r: 38 };
const VO = { x: 422, y: 262 };
const LONG_NU = { x: 422, y: 322 };
const TIEU_MAC = { x: 150, y: 372 };
/** vùng ngắm: chạm trên dòng này là ngắm / bắn */
const NGAM_Y = 240;
const T_BAY = 0.22;
const T_ROI = 0.8;
const T_SANG = 1.2;
const T_NOI = 1.3;
const T_LAC = 0.34;

export interface DayNgocMo {
  cau: readonly CauDay[];
  xong(kq: KetQuaVan): void;
  dong(): void;
  am(id: AmTro, toc?: number): void;
  /** đọc âm câu ví dụ (có âm câu) / âm từ (R-AM-5) */
  doc(t: Tu, cau: boolean): void;
  /** cắt chuỗi đúng của tiếng combo (dây bị cuốn) */
  catChuoi(): void;
}

/** Chữ nhiều dòng giữa ô đề (nghĩa câu dài): co cỡ tới khi vừa [dong] dòng. */
function vietNhieuDong(g: CanvasRenderingContext2D, text: string, cx: number, cy: number, maxW: number, dong: number, font = FONT_VIET): void {
  for (let size = 17; size >= 10; size--) {
    g.font = `700 ${size}px ${font}`;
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
      lines.slice(0, dong).forEach((l, i) => vietChu(g, l, cx, cy + (i - (Math.min(lines.length, dong) - 1) / 2) * lh, { size, font, color: MAU_CHU, maxW }));
      return;
    }
  }
}

/** Ngọc đang bay / rơi. */
interface Bay {
  k: number;
  chu: string;
  x0: number;
  y0: number;
  x1: number;
  t: number;
}
interface Roi {
  chu: string;
  x: number;
  y: number;
  t: number;
  /** đá xám (sai) / ngọc trượt về vỏ sò */
  xam: boolean;
}

export class DayNgocCanh implements TroCanh {
  readonly nen = 'xn-nen' as const;
  private readonly hud = HUD.xn;
  private readonly van: VanDay;
  private readonly ph = new PhanHoi();
  private readonly tm = new TuThe();
  private readonly ln = new TuThe();
  /** ngọc đang nạp trên vỏ sò (chỉ số `ngoc`) */
  private nap = 0;
  /** ngắm: theo hạt (phím — đi theo dây) hoặc theo x (chạm) */
  private ngam: { hat: number } | { x: number } = { x: VO.x };
  private ngamHien = false;
  private bay: Bay | null = null;
  private readonly roi: Roi[] = [];
  /** câu sắp: hạt đã đánh dấu (chờ hạt thứ hai) */
  private danh: number | null = null;
  private lac: { a: number; b: number; t: number } | null = null;
  private giu = false;
  private tSang = -9;
  private tCuon = -9;
  private tCau = 0;
  private noi: { chu: string; t: number; dung: boolean } | null = null;
  private tTruoc = -1;
  private tNow = 0;
  private hetLuc = -1;
  private daBao = false;

  constructor(
    private readonly art: TroArt,
    private readonly m: DayNgocMo,
  ) {
    this.van = new VanDay(m.cau);
    this.vaoCau();
    napChu(m.cau.flatMap((c) => [...c.manh, ...c.ngoc.map((t) => t.han)]).join(''), FONT_HAN);
    napChu(m.cau.map((c) => c.tu.example.meaning + c.tu.example.pinyin).join(' ') + 'Giỏi lắm!Tuyệt vời!Tiếc quá!Trượt rồi!Dây bị cuốn về!Đổi chỗ 2 hạt', FONT_VIET);
  }

  tienDo(): [number, number] {
    return [this.van.daXong, this.van.tong];
  }

  private vaoCau(): void {
    const c = this.van.hienTai;
    this.nap = 0;
    this.danh = null;
    this.bay = null;
    if (!c) return;
    // ngắm mặc định: hạt giữa dây (không ngắm sẵn vào khe)
    this.ngam = { hat: Math.floor(c.manh.length / 2) === c.khe ? Math.max(0, c.khe - 1) : Math.floor(c.manh.length / 2) };
  }

  /* ---------- vẽ ---------- */

  ve(g: CanvasRenderingContext2D, t: number): void {
    const dt = this.tTruoc < 0 ? 0 : Math.min(0.1, Math.max(0, t - this.tTruoc));
    this.tTruoc = t;
    this.tNow = t;
    if (!this.giu) for (const e of this.van.chay(dt)) this.suKien(e, t);
    this.veBay(t);
    const c = this.van.hienTai;
    veTieuMac(g, this.art, 'xn', this.tm.ma(t), TIEU_MAC.x, TIEU_MAC.y);
    this.veXoay(g, t);
    if (c) this.veDay(g, c, t);
    if (c?.kieu === 'dien' && !this.van.daKhop) this.veNgam(g, c, t);
    this.veLongNu(g, t, c);
    if (c?.kieu === 'dien') this.veVo(g, c, t);
    if (this.bay) {
      const b = this.bay;
      const k = Math.min(1, (t - b.t) / T_BAY);
      this.veHat(g, b.x0 + (b.x1 - b.x0) * k, b.y0 + (DAY_Y - b.y0) * k, b.chu, { k: 0.9 });
    }
    for (let i = this.roi.length - 1; i >= 0; i--) if (!this.veRoi(g, this.roi[i], t)) this.roi.splice(i, 1);
    // đề: nghĩa câu; khớp → pinyin câu
    veHud(g, this.art, this.hud, { de: null, diem: `${this.van.daXong} / ${this.van.tong}`, mang: null, ph: this.ph, t });
    const [lx, ly, lw, lh] = this.hud.long;
    if (c) {
      g.save();
      g.globalAlpha = this.ph.deAlpha(t);
      vietNhieuDong(g, (this.van.daKhop ? c.tu.example.pinyin : c.tu.example.meaning).normalize('NFC'), lx + lw / 2 + this.ph.deDx(t), ly + lh / 2 + 1, lw - 14, 3);
      g.restore();
    }
    this.veNoi(g, t);
    if (this.van.ketThuc) {
      if (this.hetLuc < 0) {
        this.hetLuc = t;
        this.tm.hetVan(true);
        this.ln.hetVan(true);
      }
      if (!this.daBao && t - this.hetLuc >= KET_THUC.choThang) {
        this.daBao = true;
        this.m.xong(this.van.ketQua());
      }
    }
  }

  /** Ngọc bay tới dây → chốt (luật). */
  private veBay(t: number): void {
    const b = this.bay;
    if (!b || t - b.t < T_BAY) return;
    this.bay = null;
    const c = this.van.hienTai;
    if (!c) return;
    const kq = this.van.ban(b.x1, b.k);
    if (kq === 'dung') this.dung(c, t);
    else if (kq === 'sai') {
      this.roi.push({ chu: b.chu, x: b.x1, y: DAY_Y, t, xam: true });
      this.sai(t);
      // ngọc đang nạp bị loại → nạp ngọc còn lại kế tiếp
      this.doiNgoc(1, false);
    } else {
      this.roi.push({ chu: b.chu, x: b.x1, y: DAY_Y, t, xam: false });
      this.noi = { chu: 'Trượt rồi!', t, dung: false };
      this.m.am('truot');
    }
  }

  private dung(c: CauDay, t: number): void {
    this.tSang = t;
    this.ph.dung(t, c.tu.pinyin.normalize('NFC'), nghiaNgan(c.tu.meaning));
    this.tm.ketQua(t, true, false);
    this.ln.ketQua(t, true, false);
    if (this.van.combo >= 3) this.noi = { chu: this.van.combo >= 5 ? 'Tuyệt vời!' : 'Giỏi lắm!', t, dung: true };
    this.m.am('tinh');
    this.m.am('du-cau');
    this.m.am('dung');
    this.m.doc(c.tu, true);
  }

  private sai(t: number): void {
    this.ph.sai(t);
    this.tm.ketQua(t, false, false);
    this.ln.ketQua(t, false, false);
    this.noi = { chu: 'Tiếc quá!', t, dung: false };
    this.m.am('lac');
    this.m.am('sai');
    if (typeof navigator !== 'undefined' && !this.ph.giam) navigator.vibrate?.(80);
  }

  private suKien(e: SuKienDay, t: number): void {
    if (e.loai === 'cuon') {
      this.tCuon = t;
      this.ph.catChuoi();
      this.m.catChuoi();
      this.noi = { chu: 'Dây bị cuốn về!', t, dung: false };
      this.m.am('hoang');
      this.m.am('nuoc');
    } else if (e.loai === 'cau-moi') {
      this.vaoCau();
      this.tCau = t;
      this.ph.doiCau(t);
      this.m.am('nuoc');
    }
  }

  /** Xoáy nước (code tạm): đĩa nước xanh sẫm + 3 vệt xoắn xoay; dây vừa bị cuốn → xoáy mạnh. */
  private veXoay(g: CanvasRenderingContext2D, t: number): void {
    const manh = t - this.tCuon < 1 ? 3 : 1;
    const a = this.ph.giam ? 0 : t * 1.4 * manh;
    g.save();
    g.translate(XOAY.x, XOAY.y);
    const gr = g.createRadialGradient(0, 0, 4, 0, 0, XOAY.r);
    gr.addColorStop(0, 'rgba(20,60,90,.95)');
    gr.addColorStop(0.6, 'rgba(40,120,150,.75)');
    gr.addColorStop(1, 'rgba(120,210,220,.15)');
    g.beginPath();
    g.ellipse(0, 0, XOAY.r, XOAY.r * 1.15, 0, 0, Math.PI * 2);
    g.fillStyle = gr;
    g.fill();
    g.lineCap = 'round';
    for (let j = 0; j < 3; j++) {
      g.beginPath();
      for (let s = 0; s <= 24; s++) {
        const u = s / 24;
        const r = XOAY.r * (1 - u * 0.9);
        const goc = a + j * ((Math.PI * 2) / 3) + u * Math.PI * 2.2;
        const x = Math.cos(goc) * r;
        const y = Math.sin(goc) * r * 1.15;
        if (s) g.lineTo(x, y);
        else g.moveTo(x, y);
      }
      g.strokeStyle = `rgba(220,250,255,${0.55 - j * 0.1})`;
      g.lineWidth = 3 - j * 0.6;
      g.stroke();
    }
    g.restore();
    // vệt nước hút về xoáy
    if (!this.ph.giam) {
      g.save();
      g.strokeStyle = 'rgba(220,250,255,.35)';
      g.lineWidth = 1.5;
      for (let i = 0; i < 4; i++) {
        const k = (t * 0.6 + i / 4) % 1;
        const x = XOAY.x - 120 + k * 90;
        const y = XOAY.y - 30 + i * 20;
        g.beginPath();
        g.moveTo(x, y);
        g.lineTo(x + 24, y + (XOAY.y - y) * 0.15);
        g.stroke();
      }
      g.restore();
    }
  }

  /** Dây: sợi vàng nảy nhẹ + hạt ngọc (khe nét đứt nhấp nháy); khớp → khe đầy + sáng lan theo dây. */
  private veDay(g: CanvasRenderingContext2D, c: CauDay, t: number): void {
    const v = this.van;
    const n = v.hien.length;
    const vao = Math.min(1, (t - this.tCau) / 0.3);
    const x0 = v.tamHat(0) - rongHat(v.hien[0]) / 2;
    const x1 = v.dau;
    const nay = (x: number) => (this.ph.giam ? 0 : Math.sin(t * 2.2 - x * 0.02) * 2.5);
    g.save();
    g.globalAlpha = vao;
    // sợi dây vàng
    g.beginPath();
    for (let x = x0 - 18; x <= x1 + 18; x += 12) {
      if (x === x0 - 18) g.moveTo(x, DAY_Y + nay(x));
      else g.lineTo(x, DAY_Y + nay(x));
    }
    g.strokeStyle = '#C99A3A';
    g.lineWidth = 3;
    g.stroke();
    // nút mây hai đầu
    for (const x of [x0 - 18, x1 + 18]) {
      g.beginPath();
      g.arc(x, DAY_Y + nay(x), 5, 0, Math.PI * 2);
      g.fillStyle = '#E2B85A';
      g.fill();
    }
    const sang = t - this.tSang;
    for (let k = 0; k < n; k++) {
      const x = v.tamHat(k);
      const y = DAY_Y + nay(x);
      // sáng lan từ khe ra hai đầu
      const cach = Math.abs(k - c.khe);
      const s = v.daKhop && sang < T_SANG ? Math.max(0, 1 - Math.abs(sang * 7 - cach) / 1.5) : 0;
      const lac = this.lac && (k === this.lac.a || k === this.lac.b) && t - this.lac.t < T_LAC && !this.ph.giam ? Math.sin((t - this.lac.t) * 50) * 4 : 0;
      const chon = this.danh === k || (c.kieu === 'sap' && 'hat' in this.ngam && this.ngam.hat === k && this.ngamHien);
      if (c.kieu === 'dien' && k === c.khe && !v.daKhop) this.veKhe(g, x, y, rongHat(c.manh[c.khe]), t);
      else this.veHat(g, x + lac, y, chuTrenNgoc(v.hien[k]), { sang: s + (v.daKhop ? 0.25 : 0), chon, xanh: v.daKhop && k === c.khe });
    }
    g.restore();
  }

  /** Khe trống: hạt rỗng nét đứt, nhấp nháy. */
  private veKhe(g: CanvasRenderingContext2D, x: number, y: number, w: number, t: number): void {
    const h = H_HAT;
    const p = this.ph.giam ? 0.6 : 0.45 + 0.35 * Math.sin(t * 5);
    g.save();
    g.beginPath();
    g.roundRect(x - w / 2, y - h / 2, w, h, h / 2);
    g.fillStyle = `rgba(255,250,230,${0.25 + p * 0.25})`;
    g.fill();
    g.setLineDash([6, 4]);
    g.lineDashOffset = this.ph.giam ? 0 : -t * 12;
    g.lineWidth = 2.4;
    g.strokeStyle = `rgba(226,184,90,${0.6 + p * 0.4})`;
    g.stroke();
    g.restore();
  }

  /** Một hạt ngọc mang [chu] (code tạm): viên thuốc xà cừ, lòng kem, vệt ánh chạy; [xam] = ngọc đá. */
  private veHat(
    g: CanvasRenderingContext2D,
    x: number,
    y: number,
    chu: string,
    o: { k?: number; alpha?: number; xam?: boolean; sang?: number; chon?: boolean; xanh?: boolean } = {},
  ): void {
    const k = o.k ?? 1;
    const w = rongHat(chu) * k;
    const h = H_HAT * k;
    g.save();
    g.globalAlpha *= o.alpha ?? 1;
    if ((o.sang ?? 0) > 0 || o.chon) {
      g.beginPath();
      g.roundRect(x - w / 2 - 5, y - h / 2 - 5, w + 10, h + 10, h / 2 + 5);
      g.fillStyle = o.chon ? 'rgba(255,214,90,.75)' : `rgba(255,240,170,${Math.min(0.85, o.sang ?? 0)})`;
      g.fill();
    }
    const gr = g.createLinearGradient(x - w / 2, y - h / 2, x + w / 2, y + h / 2);
    if (o.xam) {
      gr.addColorStop(0, '#C9CBCD');
      gr.addColorStop(1, '#7E8387');
    } else {
      gr.addColorStop(0, '#FFFFFF');
      gr.addColorStop(0.35, '#F4DDEB');
      gr.addColorStop(0.7, '#CFEFF0');
      gr.addColorStop(1, '#E9D3F2');
    }
    g.beginPath();
    g.roundRect(x - w / 2, y - h / 2, w, h, h / 2);
    g.fillStyle = gr;
    g.fill();
    g.lineWidth = 2;
    g.strokeStyle = o.xanh ? MAU_DUNG : o.xam ? '#5F6468' : '#B88F4A';
    g.stroke();
    // lòng kem cho chữ dễ đọc
    g.beginPath();
    g.roundRect(x - w / 2 + 5 * k, y - h / 2 + 5 * k, w - 10 * k, h - 10 * k, (h - 10 * k) / 2);
    g.fillStyle = o.xam ? 'rgba(210,212,214,.9)' : 'rgba(251,244,228,.9)';
    g.fill();
    // vệt ánh xà cừ
    g.beginPath();
    g.ellipse(x - w / 2 + 12 * k, y - h / 2 + 9 * k, 7 * k, 3.5 * k, -0.5, 0, Math.PI * 2);
    g.fillStyle = 'rgba(255,255,255,.95)';
    g.fill();
    vietChu(g, chu, x, y + 1.5 * k, { size: 21 * k, font: FONT_HAN, color: o.xam ? '#6A6E72' : MAU_CHU, maxW: w - 14 * k });
    g.restore();
  }

  /** Đường ngắm chấm từ vỏ sò tới điểm ngắm + vòng ngắm trên dây. */
  private veNgam(g: CanvasRenderingContext2D, c: CauDay, t: number): void {
    if (!this.ngamHien && !this.giu) return;
    const x = this.xNgam(c);
    g.save();
    g.setLineDash([3, 7]);
    g.lineDashOffset = this.ph.giam ? 0 : -t * 30;
    g.lineWidth = 2.5;
    g.strokeStyle = 'rgba(255,248,220,.9)';
    g.beginPath();
    g.moveTo(VO.x, VO.y - 10);
    g.lineTo(x, DAY_Y + H_HAT / 2 + 4);
    g.stroke();
    g.setLineDash([]);
    g.beginPath();
    g.arc(x, DAY_Y, H_HAT / 2 + 6, 0, Math.PI * 2);
    g.strokeStyle = 'rgba(255,214,90,.9)';
    g.lineWidth = 2;
    g.stroke();
    g.restore();
  }

  private xNgam(c: CauDay): number {
    if ('hat' in this.ngam) return this.van.tamHat(Math.min(this.ngam.hat, c.manh.length - 1));
    return this.ngam.x;
  }

  /** Ngọc còn trên vỏ sò (chỉ số `ngoc`, theo thứ tự). */
  private conNgoc(c: CauDay): number[] {
    return c.ngoc.map((_, i) => i).filter((i) => !this.van.daBo.has(i));
  }

  /** Chỗ ngọc trên vỏ sò: ngọc nạp giữa trên vỏ; 2 ngọc chờ hai bên (nhỏ hơn). */
  private choNgoc(c: CauDay): { i: number; x: number; y: number; k: number }[] {
    const con = this.conNgoc(c).filter((i) => i !== this.nap);
    const out = [{ i: this.nap, x: VO.x, y: VO.y - 12, k: 0.95 }];
    const wNap = rongHat(c.ngoc[this.nap]?.han ?? '') * 0.95;
    con.forEach((i, j) => {
      const w = rongHat(c.ngoc[i].han) * 0.75;
      const dx = wNap / 2 + w / 2 + 34;
      out.push({ i, x: VO.x + (j === 0 ? -dx : dx), y: VO.y + 14, k: 0.75 });
    });
    return out;
  }

  /** Vỏ sò Long Nữ giơ (code tạm) + ngọc nạp + ngọc chờ. */
  private veVo(g: CanvasRenderingContext2D, c: CauDay, t: number): void {
    // vỏ sò quạt
    g.save();
    g.translate(VO.x, VO.y + 14);
    g.beginPath();
    g.moveTo(0, 18);
    for (let i = 0; i <= 8; i++) {
      const a = Math.PI + (i / 8) * Math.PI;
      const r = 46 + (i % 2) * 4;
      g.lineTo(Math.cos(a) * r, Math.sin(a) * r * 0.55 + 6);
    }
    g.closePath();
    const gr = g.createLinearGradient(0, -24, 0, 18);
    gr.addColorStop(0, '#FFE3EC');
    gr.addColorStop(1, '#F2A9BE');
    g.fillStyle = gr;
    g.fill();
    g.strokeStyle = '#B9667E';
    g.lineWidth = 1.6;
    g.stroke();
    for (let i = 1; i < 8; i++) {
      const a = Math.PI + (i / 8) * Math.PI;
      g.beginPath();
      g.moveTo(0, 16);
      g.lineTo(Math.cos(a) * 44, Math.sin(a) * 24 + 6);
      g.stroke();
    }
    g.restore();
    const lo = this.bay ? this.bay.k : -1;
    for (const p of this.choNgoc(c)) {
      if (p.i === lo) continue;
      const nay = p.i === this.nap && !this.ph.giam ? Math.sin(t * 4) * 1.5 : 0;
      this.veHat(g, p.x, p.y + nay, c.ngoc[p.i].han, { k: p.k, alpha: p.i === this.nap ? 1 : 0.92, chon: p.i === this.nap && (this.giu || this.ngamHien) });
    }
  }

  /**
   * Long Nữ (code tạm): tóc đen búi, hai sừng rồng nhỏ vàng, áo hồng trắng + dải lụa ngọc, hai tay giơ vỏ sò. Khen → vỗ tay cười;
   * tiếc → tay che miệng, mắt cụp; làm (ngắm) → nghiêng nhẹ.
   */
  private veLongNu(g: CanvasRenderingContext2D, t: number, c: CauDay | null): void {
    const ma = this.ln.ma(t);
    const giam = this.ph.giam;
    const nhun = ma === 'dung' && !giam ? -Math.abs(Math.sin(t * 9)) * 5 : giam ? 0 : Math.sin(t * 1.8) * 1.5;
    const ngh = ma === 'lam' || this.giu ? (this.xNgamAn(c) - VO.x) * 0.0006 : 0;
    g.save();
    g.translate(LONG_NU.x, LONG_NU.y + nhun);
    g.rotate(ngh);
    g.lineJoin = 'round';
    g.lineCap = 'round';
    // dải lụa bay sau lưng
    g.strokeStyle = 'rgba(110,200,190,.85)';
    g.lineWidth = 5;
    const bay = giam ? 0 : Math.sin(t * 2) * 6;
    g.beginPath();
    g.moveTo(-26, 30);
    g.bezierCurveTo(-50, 20 + bay, -56, 60 - bay, -70, 66);
    g.moveTo(26, 30);
    g.bezierCurveTo(50, 20 - bay, 56, 60 + bay, 70, 66);
    g.stroke();
    // thân áo
    g.beginPath();
    g.moveTo(-18, 18);
    g.quadraticCurveTo(-34, 50, -40, 72);
    g.lineTo(40, 72);
    g.quadraticCurveTo(34, 50, 18, 18);
    g.closePath();
    g.fillStyle = '#FBE3EA';
    g.fill();
    g.strokeStyle = '#C77E95';
    g.lineWidth = 1.5;
    g.stroke();
    // cổ áo chéo + đai ngọc
    g.beginPath();
    g.moveTo(-10, 18);
    g.lineTo(6, 40);
    g.moveTo(10, 18);
    g.lineTo(-2, 30);
    g.stroke();
    g.fillStyle = '#6CC4B8';
    g.fillRect(-22, 40, 44, 7);
    // tay: chờ / làm → giơ vỏ sò (hai tay lên); khen → vỗ tay trước ngực; tiếc → một tay che miệng
    const ve = (pts: number[]) => {
      g.beginPath();
      g.moveTo(pts[0], pts[1]);
      for (let i = 2; i < pts.length; i += 2) g.lineTo(pts[i], pts[i + 1]);
      g.stroke();
    };
    g.strokeStyle = '#FBE3EA';
    g.lineWidth = 11;
    const vo = c?.kieu === 'dien';
    if (ma === 'dung') {
      const v = giam ? 0 : Math.abs(Math.sin(t * 14)) * 5;
      ve([-16, 22, -24, 34, -6 - v, 20]);
      ve([16, 22, 24, 34, 6 + v, 20]);
    } else if (ma === 'sai') {
      ve([-16, 22, -22, 10, -8, -2]);
      ve([16, 22, 24, 40]);
    } else if (vo) {
      ve([-16, 22, -30, 0, -26, -40]);
      ve([16, 22, 30, 0, 26, -40]);
    } else {
      ve([-16, 22, -26, 44]);
      ve([16, 22, 32, 8, 40, -6]); // chỉ lên dây
    }
    // đầu
    g.beginPath();
    g.arc(0, 0, 17, 0, Math.PI * 2);
    g.fillStyle = '#FBE6D6';
    g.fill();
    g.strokeStyle = '#B88A70';
    g.lineWidth = 1.2;
    g.stroke();
    // tóc + búi
    g.fillStyle = '#26303A';
    g.beginPath();
    g.arc(0, -3, 18, Math.PI * 1.02, Math.PI * 1.98);
    g.quadraticCurveTo(10, -6, 0, -8);
    g.quadraticCurveTo(-10, -6, -18, -3);
    g.fill();
    g.beginPath();
    g.arc(0, -22, 8, 0, Math.PI * 2);
    g.fill();
    // sừng rồng nhỏ
    g.strokeStyle = '#E2B13C';
    g.lineWidth = 3;
    for (const s of [-1, 1]) {
      g.beginPath();
      g.moveTo(s * 9, -15);
      g.quadraticCurveTo(s * 16, -28, s * 12, -34);
      g.moveTo(s * 14, -24);
      g.lineTo(s * 19, -27);
      g.stroke();
    }
    // trâm ngọc
    g.beginPath();
    g.arc(7, -24, 3, 0, Math.PI * 2);
    g.fillStyle = '#7FD3C8';
    g.fill();
    // mắt + miệng
    g.fillStyle = '#2A1A14';
    g.strokeStyle = '#2A1A14';
    g.lineWidth = 1.6;
    for (const ex of [-6, 6]) {
      if (ma === 'dung') {
        g.beginPath();
        g.arc(ex, 1, 3, Math.PI * 1.1, Math.PI * 1.9);
        g.stroke();
      } else if (ma === 'sai') {
        g.beginPath();
        g.moveTo(ex - 3, 0);
        g.lineTo(ex + 3, 2);
        g.stroke();
      } else {
        g.beginPath();
        g.arc(ex, 1, 2.2, 0, Math.PI * 2);
        g.fill();
      }
    }
    g.fillStyle = 'rgba(240,140,150,.45)';
    for (const ex of [-10, 10]) {
      g.beginPath();
      g.ellipse(ex, 7, 3.5, 2, 0, 0, Math.PI * 2);
      g.fill();
    }
    if (ma !== 'sai') {
      g.beginPath();
      g.arc(0, 7, ma === 'dung' ? 4 : 2.6, 0.15 * Math.PI, 0.85 * Math.PI);
      g.strokeStyle = '#A8464E';
      g.stroke();
    } else {
      // tay che miệng
      g.beginPath();
      g.ellipse(-4, 9, 6, 4.5, 0, 0, Math.PI * 2);
      g.fillStyle = '#F7D9C4';
      g.fill();
    }
    g.restore();
  }

  private xNgamAn(c: CauDay | null): number {
    return c && c.kieu === 'dien' ? this.xNgam(c) : VO.x;
  }

  /** Ngọc rơi: đá xám (sai) rơi xuống, ngọc trượt rơi mờ dần; đúng không có. `false` = xong. */
  private veRoi(g: CanvasRenderingContext2D, r: Roi, t: number): boolean {
    const d = t - r.t;
    if (d > T_ROI) return false;
    const k = d / T_ROI;
    g.save();
    if (r.xam && !this.ph.giam) {
      for (let i = 0; i < LOE.saoSo; i++) {
        const s = hatSao(i, d, this.ph.giam);
        if (!s) continue;
        g.globalAlpha = s.alpha * 0.7;
        g.fillStyle = '#9AA0A4';
        g.beginPath();
        g.arc(r.x + s.dx * 0.6, r.y + s.dy * 0.6, s.r, 0, Math.PI * 2);
        g.fill();
      }
    }
    g.globalAlpha = 1 - k;
    this.veHat(g, r.x + (r.xam ? k * 30 : 0), r.y + k * k * 160, r.chu, { k: 0.85, xam: r.xam });
    g.restore();
    return true;
  }

  /** Lời Long Nữ (bong bóng bên phải đầu). */
  private veNoi(g: CanvasRenderingContext2D, t: number): void {
    const n = this.noi;
    const c = this.van.hienTai;
    // câu sắp: lời nhắc thường trực
    const nhac = !n && c?.kieu === 'sap' && !this.van.daKhop ? { chu: 'Đổi chỗ 2 hạt', t: t - 0.2, dung: true } : null;
    const x = n ?? nhac;
    if (!x) return;
    const dt = t - x.t;
    if (n && dt > T_NOI) {
      this.noi = null;
      return;
    }
    const a = nhac ? 1 : Math.min(1, dt / 0.1, (T_NOI - dt) / 0.25);
    g.save();
    g.globalAlpha = a;
    g.font = `700 13px ${FONT_VIET}`;
    const w = Math.min(130, g.measureText(x.chu).width + 18);
    const bx = LONG_NU.x + 34;
    const by = LONG_NU.y - 2;
    g.beginPath();
    g.roundRect(bx, by - 12, w, 24, 12);
    g.moveTo(bx + 4, by - 4);
    g.lineTo(bx - 8, by + 2);
    g.lineTo(bx + 4, by + 6);
    g.fillStyle = 'rgba(251,244,228,.96)';
    g.fill();
    const mau = nhac ? MAU_CHU : x.dung ? MAU_DUNG : MAU_SAI;
    g.strokeStyle = mau;
    g.lineWidth = 1.5;
    g.stroke();
    vietChu(g, x.chu, bx + w / 2, by + 1, { size: 13, font: FONT_VIET, color: mau, maxW: w - 8 });
    g.restore();
  }

  /* ---------- điều khiển ---------- */

  /** Đổi ngọc nạp sang ngọc còn lại kế tiếp ([d] = ±1). */
  private doiNgoc(d: 1 | -1, keu = true): void {
    const c = this.van.hienTai;
    if (!c || c.kieu !== 'dien') return;
    const con = this.conNgoc(c);
    if (!con.length) return;
    const j = con.indexOf(this.nap);
    this.nap = j < 0 ? con[0] : con[(j + d + con.length) % con.length];
    if (keu) this.m.am('nhat');
  }

  /** Bắn ngọc nạp tới x = [x] trên dây. */
  private ban(x: number, t: number): void {
    const c = this.van.hienTai;
    if (!c || c.kieu !== 'dien' || this.van.daKhop || this.bay || this.van.daBo.has(this.nap)) return;
    this.bay = { k: this.nap, chu: c.ngoc[this.nap].han, x0: VO.x, y0: VO.y - 12, x1: Math.max(20, Math.min(824, x)), t };
    this.tm.batDau(t);
    this.ln.batDau(t);
    this.m.am('vut');
  }

  /** Câu sắp: đánh dấu hạt [k]; hạt thứ hai → đổi chỗ. */
  private danhHat(k: number, t: number): void {
    if (this.van.daKhop) return;
    if (this.danh === null) {
      this.danh = k;
      this.tm.batDau(t);
      this.m.am('nhat');
      return;
    }
    const a = this.danh;
    this.danh = null;
    if (a === k) return this.tm.thoi();
    const c = this.van.hienTai;
    const kq = this.van.doi(a, k);
    if (kq === 'dung' && c) this.dung(c, t);
    else if (kq === 'sai') {
      this.lac = { a, b: k, t };
      this.sai(t);
    }
  }

  cham(x: number, y: number, t: number): void {
    if (trungDong(this.hud, x, y)) return this.m.dong();
    const c = this.van.hienTai;
    if (!c || this.van.daKhop) return;
    this.ngamHien = false;
    if (c.kieu === 'sap') {
      if (Math.abs(y - DAY_Y) > H_HAT) return;
      const k = this.van.hatGan(x);
      if (Math.abs(this.van.tamHat(k) - x) <= rongHat(this.van.hien[k]) / 2 + 6) this.danhHat(k, t);
      return;
    }
    // chạm ngọc trên vỏ sò → nạp ngọc đó
    for (const p of this.choNgoc(c)) {
      if (Math.abs(x - p.x) <= (rongHat(c.ngoc[p.i].han) * p.k) / 2 + 4 && Math.abs(y - p.y) <= (H_HAT * p.k) / 2 + 6) {
        if (p.i !== this.nap) {
          this.nap = p.i;
          this.m.am('nhat');
        }
        return;
      }
    }
    if (y > NGAM_Y + 10) return;
    this.giu = true;
    this.ngam = { x };
    this.tm.batDau(t);
  }

  keo(x: number, y: number): void {
    if (!this.giu) return;
    this.ngam = { x };
    void y;
  }

  /** Nhấc ngón: bắn tới chỗ ngắm (thả quá thấp — kéo về vỏ sò → huỷ). */
  tha(x: number, y: number, t: number): void {
    if (!this.giu) return;
    this.giu = false;
    if (y > VO.y) return this.tm.thoi();
    this.ngam = { x };
    this.ban(x, t);
  }

  /** Máy tính: ← → ngắm (sang hạt bên cạnh) · ↑ ↓ / 1 2 3 chọn ngọc · Space bắn (câu sắp: đánh dấu hạt). */
  phim(key: string, t: number): boolean {
    const c = this.van.hienTai;
    if (!c) return false;
    const k = key.toLowerCase();
    if (k === 'arrowleft' || k === 'arrowright' || k === 'a' || k === 'd') {
      const d = k === 'arrowleft' || k === 'a' ? -1 : 1;
      const cur = 'hat' in this.ngam ? this.ngam.hat : this.van.hatGan(this.ngam.x);
      this.ngam = { hat: this.ngamHien ? Math.max(0, Math.min(c.manh.length - 1, cur + d)) : cur };
      this.ngamHien = true;
      this.m.am('tap');
      return true;
    }
    if (c.kieu === 'dien' && (k === 'arrowup' || k === 'arrowdown' || k === 'w' || k === 's')) {
      this.doiNgoc(k === 'arrowup' || k === 'w' ? -1 : 1);
      return true;
    }
    if (c.kieu === 'dien' && (k === '1' || k === '2' || k === '3')) {
      const i = Number(k) - 1;
      if (!this.van.daBo.has(i) && c.ngoc[i]) {
        this.nap = i;
        this.m.am('nhat');
      }
      return true;
    }
    if (k === ' ' || k === 'spacebar' || k === 'enter') {
      if (c.kieu === 'dien') this.ban(this.xNgam(c), t);
      else if (!this.van.daKhop) {
        if (!this.ngamHien) {
          this.ngamHien = true;
          return true;
        }
        this.danhHat('hat' in this.ngam ? this.ngam.hat : this.van.hatGan(this.ngam.x), t);
      }
      return true;
    }
    return false;
  }

  /** Thử trên Console (`__hocXaTro.tra(true)`): bắn ngọc đúng / sai vào khe (câu sắp: đổi đúng / sai cặp). */
  thuTra(dung: boolean): void {
    const c = this.van.hienTai;
    if (!c || this.van.daKhop || this.bay) return;
    if (c.kieu === 'sap') {
      const khac = this.van.hien.findIndex((_, j) => j !== c.khe && j !== c.doi);
      this.danh = c.khe;
      this.danhHat(dung ? c.doi : khac, this.tNow);
      return;
    }
    const i = c.ngoc.findIndex((t, j) => !this.van.daBo.has(j) && (t.han === chuTrenNgoc(c.manh[c.khe])) === dung);
    if (i < 0) return;
    this.nap = i;
    this.ngam = { hat: c.khe };
    this.ngamHien = true;
    this.ban(this.van.tamHat(c.khe), this.tNow);
  }
}
