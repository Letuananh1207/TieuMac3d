/**
 * Màn **Câu chữ ghép từ** của trò từ vựng 2D (R-TRO-6, V-325 — thay màn Câu cá): biển sâu (nền + cá + thuyền Tiểu Mặc của bộ v2),
 * đề = nghĩa, hàng ô ghép dưới đề (số ô = số chữ). Cá mang một chữ Hán bơi 4 làn; chạm nước (hoặc giữ – kéo ngắm, nhấc ngón) → quăng
 * lưỡi theo đường cong tới chỗ ngắm; cá gần nhất cắn → kéo lên. Đúng chữ kế tiếp → chữ bay vào ô; sai → cá quẫy rơi lại, lẩn đi rồi
 * bơi lại, ô lắc. Đủ ô → từ sáng, đọc âm. Máy tính: phím 1–8 ngắm theo cá, Space quăng. **Quy Thừa Tướng** (hình vẽ code tạm — chờ
 * ảnh `docs/phieu_thiet_ke/2026-12-04-tro-cau-chu.md`) ngồi mỏm đá mép phải khen / tiếc. Luật thuần `games/tuVungTro/cauChu.ts`.
 * Cùng tầng `main.ts`.
 */
import { BAN_KINH_CAN, caCan, VanCauChu, viTriCa, type CaChu, type LuotCau } from './games/tuVungTro/cauChu';
import { nghiaNgan } from './games/tuVungTro/de';
import { TuThe } from './games/tuVungTro/tuThe';
import type { KetQuaVan } from './games/tuVungTro/van';
import { MAU_CHU } from './tuVungTroVe';
import { VI_TRI, type TroArt } from './ui/tro/troArt';
import { FONT_HAN, FONT_VIET, napChu, taiTam, veHinh, vietChu, type TroCanh } from './ui/tro/troCanvas';
import { KET_THUC, MAU_DUNG, MAU_SAI, PhanHoi, phongVao, rungDx } from './ui/tro/troHieuUng';
import { HUD, trungDong, veHud, veTieuMac } from './ui/tro/troHud';
import { hatSao, LOE } from './ui/tro/troLoe';
import type { AmTro } from './ui/tro/troBoAm';
import type { Tu } from './zones/tuVung/tu';

/** Hình cá v2 + hướng mặt trong ảnh (1 = nhìn sang phải) + tâm ô chữ trên thân (tỉ lệ hình). */
const KIEU_CA = [
  { hinh: 'cc-ca-1', mat: 1, o: [0.53, 0.5] },
  { hinh: 'cc-ca-2', mat: 1, o: [0.51, 0.5] },
  { hinh: 'cc-ca-3', mat: -1, o: [0.48, 0.47] },
] as const;
const K_CA = 0.95;
/** Thuyền (giữa đáy thuyền trên mặt nước), mặt nước. */
const THUYEN = { x: 158.5, y: 141 };
const MAT_NUOC = 121;
/** Hàng ô ghép: tâm y, cạnh ô, khe. */
const O = { y: 98, canh: 36, khe: 8 };
/** Quy Thừa Tướng trên mỏm đá mép phải. */
const QUY = { x: 742, y: 112 };
/** Nhịp (s): nghĩ trước khi cá vào, lưỡi bay, cá cắn, kéo lên, chữ bay vào ô, ngắm sau khi đủ từ, cá lẩn đi. */
const T_NGHI = 1.0;
const T_BAY = 0.35;
const T_CAN = 0.28;
const T_KEO = 0.45;
const T_VAO_O = 0.4;
const T_XONG = 1.3;
const T_TRON = 1.6;
const T_NOI = 1.2;
/** Vùng ngắm (lưỡi chỉ rơi trong nước). */
const NGAM_Y = [140, 372] as const;

export interface CauChuMo {
  tu: readonly Tu[];
  /** từ của bài (bể chữ nhiễu) */
  pool: readonly Tu[];
  rand: () => number;
  xong(kq: KetQuaVan): void;
  dong(): void;
  am(id: AmTro): void;
  /** đọc âm từ (R-AM-5) */
  doc(t: Tu): void;
}

interface Diem {
  x: number;
  y: number;
}

export class CauChuCanh implements TroCanh {
  readonly nen = 'cc-nen' as const;
  private readonly hud = HUD.cc;
  private readonly van: VanCauChu;
  private readonly ph = new PhanHoi();
  private readonly tt = new TuThe();
  private readonly quy = new TuThe();
  /** lượt đang vẽ (đứng lại ở lượt vừa xong trong lúc mừng) */
  private luot: LuotCau | null = null;
  private tLuot = 0;
  /** chữ đã vào ô (đang vẽ) + cá đã câu lên của lượt đang vẽ */
  private oDay: string[] = [];
  private readonly daLen = new Set<number>();
  /** cá đang lẩn đi (id → lúc) */
  private readonly tron = new Map<number, number>();
  private ngam: Diem | null = null;
  private giu = false;
  /** cá đang ngắm bằng phím (id) */
  private khoa: number | null = null;
  private quang: { t: number; tu: Diem; toi: Diem; ca?: number } | null = null;
  private can: { id: number; t: number; p: Diem; huong: 1 | -1; ket?: { dung: boolean; t: number; o: number; xongTu: boolean } } | null = null;
  private bay: { chu: string; t: number; tu: Diem; o: number } | null = null;
  private tXong = -1;
  private tLac = -99;
  private tSang = -99;
  private readonly tom: { p: Diem; t: number }[] = [];
  private noi: { chu: string; t: number; dung: boolean } | null = null;
  private dau: Diem = { x: 233, y: 40 };
  private hetLuc = -1;
  private daBao = false;
  private sanSang = false;
  private tNow = 0;

  constructor(
    private readonly art: TroArt,
    private readonly m: CauChuMo,
  ) {
    this.van = new VanCauChu(m.tu, m.pool, m.rand);
    napChu(this.van.luot.map((l) => l.ca.map((c) => c.chu).join('')).join(''), FONT_HAN);
    napChu(this.van.luot.map((l) => l.de).join('') + 'Nghĩ chữ trước…Giỏi lắm!Tuyệt vời!Sai thứ tự!Chưa phải chữ này!', FONT_VIET);
  }

  tienDo(): [number, number] {
    return [this.van.daXong, this.van.tong];
  }

  private moLuot(t: number): void {
    this.luot = this.van.hienTai;
    this.tLuot = t;
    this.oDay = [];
    this.daLen.clear();
    this.tron.clear();
    this.khoa = null;
    this.tXong = -1;
    this.ph.doiCau(t);
  }

  /** Giờ bơi của cá (0 trước khi cá vào). */
  private tc(t: number): number {
    return Math.max(0, t - this.tLuot - T_NGHI);
  }

  private boQua(t: number): Set<number> {
    const bo = new Set(this.daLen);
    for (const [id, lt] of this.tron) if (t - lt < T_TRON) bo.add(id);
    if (this.can) bo.add(this.can.id);
    return bo;
  }

  /* ---------- vẽ ---------- */

  ve(g: CanvasRenderingContext2D, t: number): void {
    this.tNow = t;
    if (!this.sanSang) {
      this.sanSang = true;
      this.moLuot(t);
    }
    this.chayLuat(t);
    const l = this.luot;
    this.veQuy(g, t);
    // Tiểu Mặc trên thuyền + dây câu
    const song = this.ph.giam ? 0 : Math.sin(t * 1.7) * 1.6;
    const tm = veTieuMac(g, this.art, 'cc', this.tt.ma(t), THUYEN.x, THUYEN.y + song);
    if (tm.can) this.dau = { x: tm.can[0], y: tm.can[1] };
    // cá
    if (l) {
      const tc = this.tc(t);
      const pv = phongVao(t - this.tLuot - T_NGHI, this.ph.giam);
      const may = document.body.classList.contains('ban-may');
      for (const c of l.ca) {
        if (this.daLen.has(c.id) || this.can?.id === c.id) continue;
        const p = viTriCa(c, tc);
        const lt = this.tron.get(c.id);
        if (lt !== undefined && t - lt < T_TRON) {
          // lẩn đi: lao nhanh, mờ, rồi hiện lại ở đường bơi
          const k = (t - lt) / T_TRON;
          const di = k < 0.5 ? k * 2 : 2 - k * 2;
          this.veCa(g, c, p.x + p.huong * 120 * di, p.y + Math.sin((t - lt) * 30) * 2, p.huong, { alpha: k < 0.5 ? 1 - k * 1.6 : (k - 0.5) * 2 });
          continue;
        }
        if (t - this.tLuot < T_NGHI) continue;
        this.veCa(g, c, p.x, p.y, p.huong, { k: pv.k, alpha: pv.alpha });
        if (may && pv.alpha > 0.5) this.veSo(g, p.x, p.y - 30, c.id, this.khoa === c.id);
      }
    }
    this.veDay(g, t);
    this.veNgam(g, t);
    this.veTom(g, t);
    this.veO(g, t);
    veHud(g, this.art, this.hud, { de: l?.de ?? '', diem: `${this.van.daXong} / ${this.van.tong}`, mang: null, font: FONT_VIET, size: 16, ph: this.ph, t });
    if (l && t - this.tLuot < T_NGHI && this.tXong < 0) {
      g.save();
      g.globalAlpha = Math.min(1, (T_NGHI - (t - this.tLuot)) / 0.3);
      vietChu(g, 'Nghĩ chữ trước…', 422, 250, { size: 18, font: FONT_VIET, color: 'rgba(255,255,255,.92)', maxW: 300 });
      g.restore();
    }
    this.veNoi(g, t);
    if (this.van.ketThuc && this.tXong >= 0 && t - this.tXong >= T_XONG * 0.6) {
      if (this.hetLuc < 0) {
        this.hetLuc = t;
        this.tt.hetVan(true);
        this.quy.hetVan(true);
      }
      if (!this.daBao && t - this.hetLuc >= KET_THUC.choThang) {
        this.daBao = true;
        this.m.xong(this.van.ketQua());
      }
    }
  }

  /** Nhịp luật theo đồng hồ màn: lưỡi rơi → cá cắn / tõm; cắn xong → đúng / sai; chữ vào ô; đủ từ → sang lượt. */
  private chayLuat(t: number): void {
    const l = this.luot;
    const q = this.quang;
    if (q && t - q.t >= T_BAY) {
      this.quang = null;
      // ngắm theo cá (phím): cá đó trong vòng cắn thì cá đó cắn, không thì cá gần nhất
      const bo = this.boQua(t);
      const nham = l && q.ca !== undefined ? caCan(l.ca.filter((x) => x.id === q.ca), this.tc(t), q.toi.x, q.toi.y, bo) : null;
      const id = nham ?? (l ? caCan(l.ca, this.tc(t), q.toi.x, q.toi.y, bo) : null);
      const c = id !== null ? l?.ca.find((x) => x.id === id) : undefined;
      if (c) {
        const p = viTriCa(c, this.tc(t));
        this.can = { id: c.id, t, p: { x: p.x, y: p.y }, huong: p.huong };
        this.m.am('can');
        if (typeof navigator !== 'undefined' && !this.ph.giam) navigator.vibrate?.(40);
      } else {
        this.tom.push({ p: { ...q.toi }, t });
        this.m.am('tom');
        this.tt.thoi();
      }
    }
    const cn = this.can;
    if (cn && !cn.ket && t - cn.t >= T_CAN) {
      const r = this.van.cau(cn.id);
      if (r.kq === 'dung') {
        cn.ket = { dung: true, t, o: r.o, xongTu: r.xongTu };
        this.m.am('nuoc');
        this.m.am('keo');
      } else if (r.kq === 'sai') {
        cn.ket = { dung: false, t, o: -1, xongTu: false };
        this.ph.sai(t);
        this.tt.ketQua(t, false, false);
        this.quy.ketQua(t, false, false);
        this.tLac = t;
        const thuTu = l?.chu.includes(r.chu);
        this.noi = { chu: thuTu ? 'Sai thứ tự!' : 'Chưa phải chữ này!', t, dung: false };
        this.m.am('hoang');
        this.m.am('sai');
      } else this.can = null;
    }
    if (cn?.ket && t - cn.ket.t >= T_KEO) {
      this.can = null;
      const c = l?.ca.find((x) => x.id === cn.id);
      if (cn.ket.dung && c) {
        this.daLen.add(c.id);
        this.bay = { chu: c.chu, t, tu: { x: cn.p.x, y: MAT_NUOC - 10 }, o: cn.ket.o };
        this.m.am('vut');
        if (cn.ket.xongTu) this.tXong = Infinity; // chờ chữ cuối vào ô
      } else if (c) this.tron.set(c.id, t);
      if (this.khoa === cn.id) this.khoa = null;
    }
    const b = this.bay;
    if (b && t - b.t >= T_VAO_O) {
      this.bay = null;
      this.oDay[b.o] = b.chu;
      this.m.am('tinh');
      if (l && this.tXong === Infinity) {
        this.tXong = t;
        this.tSang = t;
        this.ph.dung(t, l.tu.pinyin, nghiaNgan(l.tu.meaning));
        this.tt.ketQua(t, true, false);
        this.quy.ketQua(t, true, false);
        const n = this.ph.chuoiDung;
        this.noi = { chu: n >= 5 ? 'Tuyệt vời!' : 'Giỏi lắm!', t, dung: true };
        this.m.am('du-cau');
        this.m.am('dung');
        if (l.tu.am) this.m.doc(l.tu);
      }
    }
    if (this.tXong >= 0 && this.tXong !== Infinity && t - this.tXong >= T_XONG && !this.van.ketThuc) this.moLuot(t);
  }

  /** Cá kiểu hình theo [c] tâm (x, y) nhìn về [huong], ô chữ trên thân. */
  private veCa(g: CanvasRenderingContext2D, c: CaChu, x: number, y: number, huong: 1 | -1, o: { k?: number; alpha?: number; xoay?: number; chu?: boolean }): void {
    const kc = KIEU_CA[c.kieu % KIEU_CA.length];
    const v = VI_TRI[kc.hinh];
    const lat = huong !== kc.mat;
    const k = (o.k ?? 1) * K_CA;
    veHinh(g, this.art[kc.hinh], taiTam(v, x, y), { lat, k, alpha: o.alpha, xoay: o.xoay });
    if (o.chu === false) return;
    const fx = lat ? 1 - kc.o[0] : kc.o[0];
    const cx = x + (fx - 0.5) * v[2] * k;
    const cy = y + (kc.o[1] - 0.5) * v[3] * k;
    g.save();
    if (o.alpha !== undefined) g.globalAlpha = Math.max(0, o.alpha);
    const r = 15 * (o.k ?? 1);
    g.beginPath();
    g.arc(cx, cy, r, 0, Math.PI * 2);
    g.fillStyle = '#FBF1DC';
    g.fill();
    g.lineWidth = 1.2;
    g.strokeStyle = 'rgba(150,110,70,.8)';
    g.stroke();
    vietChu(g, c.chu, cx, cy + 1, { size: 21 * (o.k ?? 1), font: FONT_HAN, color: '#5B3B26', maxW: 30 });
    g.restore();
  }

  /** Số phím (bản máy tính) trên cá. */
  private veSo(g: CanvasRenderingContext2D, x: number, y: number, id: number, khoa: boolean): void {
    g.save();
    g.beginPath();
    g.arc(x, y, 8, 0, Math.PI * 2);
    g.fillStyle = khoa ? '#FFE28A' : 'rgba(255,255,255,.85)';
    g.fill();
    g.strokeStyle = '#B98A5A';
    g.lineWidth = 1;
    g.stroke();
    vietChu(g, String(id + 1), x, y + 0.5, { size: 11, font: FONT_VIET, color: MAU_CHU, maxW: 14 });
    g.restore();
  }

  /** Dây câu: chờ → phao trên mặt nước; quăng → lưỡi bay theo đường cong; cắn → dây căng tới cá, phao chìm; kéo → cá vọt lên. */
  private veDay(g: CanvasRenderingContext2D, t: number): void {
    const d = this.dau;
    let lu: Diem;
    let phao: Diem | null = { x: d.x + 20, y: MAT_NUOC + 2 + (this.ph.giam ? 0 : Math.sin(t * 2.2) * 1.5) };
    const cn = this.can;
    const l = this.luot;
    if (this.quang) {
      const k = Math.min(1, (t - this.quang.t) / T_BAY);
      const { tu, toi } = this.quang;
      const cx = (tu.x + toi.x) / 2;
      const cy = Math.min(tu.y, toi.y) - 60;
      lu = { x: (1 - k) ** 2 * tu.x + 2 * (1 - k) * k * cx + k * k * toi.x, y: (1 - k) ** 2 * tu.y + 2 * (1 - k) * k * cy + k * k * toi.y };
      phao = null;
    } else if (cn) {
      const c = l?.ca.find((x) => x.id === cn.id);
      let p = { ...cn.p };
      let xoay = Math.sin((t - cn.t) * 40) * 0.25;
      let alpha = 1;
      if (cn.ket) {
        const k = Math.min(1, (t - cn.ket.t) / T_KEO);
        if (cn.ket.dung) p = { x: cn.p.x, y: cn.p.y + (MAT_NUOC - 18 - cn.p.y) * (1 - (1 - k) ** 2) };
        else {
          // quẫy lên nửa chừng rồi rơi lại
          const h = k < 0.4 ? k / 0.4 : 1 - (k - 0.4) / 0.6;
          p = { x: cn.p.x + (k - 0.4) * 30 * cn.huong, y: cn.p.y - h * 40 };
          xoay = Math.sin((t - cn.t) * 50) * 0.45;
          alpha = k < 0.7 ? 1 : 1 - (k - 0.7) / 0.3;
        }
      }
      if (c) this.veCa(g, c, p.x, p.y, cn.huong, { xoay, alpha });
      lu = { x: p.x + cn.huong * 30, y: p.y - 4 };
      if (cn.ket && !cn.ket.dung && t - cn.ket.t > T_KEO * 0.4) lu = { x: p.x, y: p.y - 60 };
      phao = { x: lu.x, y: MAT_NUOC + 2 + (cn.ket ? 0 : Math.min(1, (t - cn.t) / 0.1) * 8) };
    } else lu = { x: d.x + 28, y: MAT_NUOC + 60 };
    g.save();
    g.lineCap = 'round';
    g.strokeStyle = 'rgba(70,80,86,.85)';
    g.lineWidth = 1.1;
    g.beginPath();
    g.moveTo(d.x, d.y);
    const cang = !!cn;
    g.quadraticCurveTo(cang ? (d.x + lu.x) / 2 : d.x + 12, cang ? Math.min(d.y, lu.y) + 20 : (d.y + lu.y) / 2, lu.x, lu.y);
    g.stroke();
    // lưỡi câu
    g.beginPath();
    g.arc(lu.x, lu.y + 3, 3, 0, Math.PI);
    g.strokeStyle = 'rgba(90,96,100,.9)';
    g.lineWidth = 1.4;
    g.stroke();
    g.restore();
    if (phao) veHinh(g, this.art['cc-phao'], taiTam(VI_TRI['cc-phao'], phao.x, phao.y - 3));
  }

  /** Vòng ngắm + vệt chấm từ đầu cần (đang giữ ngón / đã ngắm bằng phím). */
  private veNgam(g: CanvasRenderingContext2D, t: number): void {
    const n = this.diemNgam(t);
    if (!n || this.quang || this.can) return;
    const d = this.dau;
    g.save();
    g.setLineDash([3, 7]);
    g.strokeStyle = 'rgba(255,255,255,.9)';
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(d.x, d.y);
    g.quadraticCurveTo((d.x + n.x) / 2, Math.min(d.y, n.y) - 60, n.x, n.y);
    g.stroke();
    g.setLineDash([]);
    g.beginPath();
    g.arc(n.x, n.y, BAN_KINH_CAN * (this.ph.giam ? 1 : 1 + Math.sin(t * 6) * 0.05), 0, Math.PI * 2);
    g.strokeStyle = 'rgba(255,226,138,.95)';
    g.lineWidth = 2.5;
    g.stroke();
    g.beginPath();
    g.arc(n.x, n.y, 3, 0, Math.PI * 2);
    g.fillStyle = '#FFE28A';
    g.fill();
    g.restore();
  }

  /** "Tõm" (lưỡi rơi không trúng cá): vòng gợn loang. */
  private veTom(g: CanvasRenderingContext2D, t: number): void {
    for (let i = this.tom.length - 1; i >= 0; i--) {
      const s = this.tom[i];
      const k = (t - s.t) / 0.7;
      if (k > 1) {
        this.tom.splice(i, 1);
        continue;
      }
      g.save();
      g.globalAlpha = 1 - k;
      g.strokeStyle = '#fff';
      g.lineWidth = 2;
      g.beginPath();
      g.ellipse(s.p.x, s.p.y, 10 + k * 34, 4 + k * 12, 0, 0, Math.PI * 2);
      g.stroke();
      g.restore();
    }
  }

  /** Hàng ô ghép dưới đề; ô kế tiếp viền vàng nhấp nháy; chữ bay vào ô; đủ từ → cả hàng sáng + hạt sao; sai → hàng lắc. */
  private veO(g: CanvasRenderingContext2D, t: number): void {
    const l = this.luot;
    if (!l) return;
    const n = l.chu.length;
    const w = n * O.canh + (n - 1) * O.khe;
    const dx = rungDx(t - this.tLac, this.ph.giam);
    const x0 = 422 - w / 2 + dx;
    const sang = this.tXong >= 0 && this.tXong !== Infinity;
    const ke = this.oDay.filter(Boolean).length + (this.bay ? 1 : 0);
    g.save();
    for (let i = 0; i < n; i++) {
      const x = x0 + i * (O.canh + O.khe);
      g.beginPath();
      g.roundRect(x, O.y - O.canh / 2, O.canh, O.canh, 8);
      g.fillStyle = sang ? '#FFF3C4' : 'rgba(251,244,228,.92)';
      g.fill();
      const laKe = !sang && i === ke && t - this.tLuot >= T_NGHI;
      g.lineWidth = laKe ? 2.6 : 1.6;
      g.strokeStyle = sang ? MAU_DUNG : laKe ? `rgba(217,162,30,${0.6 + 0.4 * Math.sin(t * 6)})` : '#B98A5A';
      g.stroke();
      const chu = this.oDay[i];
      if (chu) vietChu(g, chu, x + O.canh / 2, O.y + 1, { size: 24, font: FONT_HAN, color: MAU_CHU, maxW: O.canh - 4 });
    }
    g.restore();
    const b = this.bay;
    if (b) {
      const k = Math.min(1, (t - b.t) / T_VAO_O);
      const toi = { x: x0 + b.o * (O.canh + O.khe) + O.canh / 2, y: O.y };
      const cx = (b.tu.x + toi.x) / 2;
      const cy = Math.min(b.tu.y, toi.y) - 50;
      const x = (1 - k) ** 2 * b.tu.x + 2 * (1 - k) * k * cx + k * k * toi.x;
      const y = (1 - k) ** 2 * b.tu.y + 2 * (1 - k) * k * cy + k * k * toi.y;
      vietChu(g, b.chu, x, y, { size: 24 + (1 - k) * 8, font: FONT_HAN, color: MAU_CHU, maxW: 50 });
    }
    if (sang) {
      for (let i = 0; i < LOE.saoSo; i++) {
        const s = hatSao(i, t - this.tSang, this.ph.giam);
        if (!s) continue;
        g.save();
        g.globalAlpha = s.alpha;
        g.fillStyle = '#FFD45A';
        g.beginPath();
        g.arc(422 + s.dx * 2.2, O.y + s.dy, s.r, 0, Math.PI * 2);
        g.fill();
        g.restore();
      }
    }
  }

  /** Quy Thừa Tướng (hình code tạm): mai rùa xanh, áo lam, mũ ô sa đen, râu bạc; chờ vuốt râu · khen gật gù · tiếc lắc đầu. */
  private veQuy(g: CanvasRenderingContext2D, t: number): void {
    const ma = this.quy.ma(t);
    const giam = this.ph.giam;
    const { x, y } = QUY;
    const gat = ma === 'dung' && !giam ? Math.sin(t * 12) * 3 : 0;
    const lac = ma === 'sai' && !giam ? Math.sin(t * 14) * 0.18 : 0;
    g.save();
    // mỏm đá
    g.beginPath();
    g.ellipse(x, y + 10, 46, 14, 0, 0, Math.PI * 2);
    g.fillStyle = '#7F8C92';
    g.fill();
    g.beginPath();
    g.ellipse(x - 8, y + 5, 30, 7, 0, 0, Math.PI * 2);
    g.fillStyle = '#A3B0B5';
    g.fill();
    // mai
    g.beginPath();
    g.ellipse(x + 10, y - 16, 26, 22, 0.2, 0, Math.PI * 2);
    g.fillStyle = '#4E8A55';
    g.fill();
    g.strokeStyle = '#2E5A34';
    g.lineWidth = 1.6;
    g.stroke();
    g.strokeStyle = 'rgba(200,230,170,.7)';
    g.beginPath();
    g.moveTo(x + 2, y - 30);
    g.lineTo(x + 18, y - 22);
    g.lineTo(x + 16, y - 4);
    g.moveTo(x + 18, y - 22);
    g.lineTo(x + 32, y - 22);
    g.stroke();
    // áo lam
    g.beginPath();
    g.moveTo(x - 20, y + 2);
    g.quadraticCurveTo(x - 22, y - 30, x - 4, y - 34);
    g.quadraticCurveTo(x + 10, y - 30, x + 8, y + 2);
    g.closePath();
    g.fillStyle = '#4C78B8';
    g.fill();
    g.strokeStyle = '#2B4C80';
    g.lineWidth = 1.4;
    g.stroke();
    // tay áo vuốt râu (chờ) / chắp (khen) / buông (tiếc)
    const tay = ma === 'cho' && !giam ? Math.sin(t * 1.4) * 3 : 0;
    g.beginPath();
    g.ellipse(x - 16, y - 16 + tay + (ma === 'sai' ? 8 : 0), 7, 5, 0.3, 0, Math.PI * 2);
    g.fillStyle = '#5A88C8';
    g.fill();
    g.stroke();
    // đầu
    g.translate(x - 8, y - 44 + gat);
    g.rotate(lac);
    g.beginPath();
    g.ellipse(0, 0, 14, 12, 0, 0, Math.PI * 2);
    g.fillStyle = '#7DB07A';
    g.fill();
    g.strokeStyle = '#3E6E40';
    g.lineWidth = 1.4;
    g.stroke();
    // râu bạc
    g.beginPath();
    g.moveTo(-8, 6);
    g.quadraticCurveTo(-4, 24 + (giam ? 0 : Math.sin(t * 2) * 1.5), 2, 26);
    g.quadraticCurveTo(4, 16, 6, 6);
    g.fillStyle = '#F4F1EA';
    g.fill();
    g.strokeStyle = '#B9B2A4';
    g.lineWidth = 1;
    g.stroke();
    // mắt
    g.fillStyle = '#1E1A14';
    g.strokeStyle = '#1E1A14';
    g.lineWidth = 1.4;
    for (const ex of [-5, 5]) {
      g.beginPath();
      if (ma === 'dung') {
        g.arc(ex, 0, 2.6, Math.PI, 0);
        g.stroke();
      } else {
        g.arc(ex, -1, 2, 0, Math.PI * 2);
        g.fill();
      }
    }
    // mũ ô sa đen + hai cánh
    g.fillStyle = '#25221F';
    g.beginPath();
    g.roundRect(-11, -20, 22, 12, 4);
    g.fill();
    g.beginPath();
    g.ellipse(0, -21, 8, 5, 0, Math.PI, 0);
    g.fill();
    g.lineWidth = 3;
    g.strokeStyle = '#25221F';
    g.beginPath();
    g.moveTo(-11, -14);
    g.lineTo(-24, -17);
    g.moveTo(11, -14);
    g.lineTo(24, -17);
    g.stroke();
    g.restore();
  }

  /** Lời Quy Thừa Tướng (bong bóng bên trái). */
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
    const x = QUY.x - 40 - w / 2;
    const y = QUY.y - 30;
    g.beginPath();
    g.roundRect(x - w / 2, y - 13, w, 26, 13);
    g.moveTo(x + w / 2 - 2, y - 4);
    g.lineTo(x + w / 2 + 10, y + 2);
    g.lineTo(x + w / 2 - 2, y + 6);
    g.fillStyle = 'rgba(251,244,228,.96)';
    g.fill();
    g.strokeStyle = n.dung ? MAU_DUNG : MAU_SAI;
    g.lineWidth = 1.6;
    g.stroke();
    vietChu(g, n.chu, x, y + 1, { size: 14, font: FONT_VIET, color: n.dung ? MAU_DUNG : MAU_SAI, maxW: w });
    g.restore();
  }

  /* ---------- chạm + phím ---------- */

  /** Có quăng được lúc [t] không (không đang bay / cắn / mừng / nghĩ). */
  private ranh(t: number): boolean {
    return !!this.luot && !this.van.ketThuc && !this.quang && !this.can && !this.bay && this.tXong < 0 && t - this.tLuot >= T_NGHI;
  }

  /** Điểm ngắm: ngón đang giữ, hoặc cá đã khoá bằng phím (đón trước chỗ cá sẽ tới khi lưỡi rơi). */
  private diemNgam(t: number): Diem | null {
    if (this.giu && this.ngam) return this.ngam;
    const c = this.khoa !== null ? this.luot?.ca.find((x) => x.id === this.khoa) : undefined;
    if (!c || this.daLen.has(c.id)) return null;
    const p = viTriCa(c, this.tc(t) + T_BAY);
    return { x: p.x, y: p.y };
  }

  private quangToi(p: Diem, t: number, ca?: number): void {
    if (!this.ranh(t)) return;
    const toi = { x: Math.min(830, Math.max(14, p.x)), y: Math.min(NGAM_Y[1], Math.max(NGAM_Y[0], p.y)) };
    this.quang = { t, tu: { ...this.dau }, toi, ca };
    this.tt.batDau(t);
    this.m.am('vut');
  }

  cham(x: number, y: number, t: number): void {
    if (trungDong(this.hud, x, y)) return this.m.dong();
    if (!this.ranh(t) || y < MAT_NUOC - 30) return;
    this.giu = true;
    this.khoa = null;
    this.ngam = { x, y };
  }

  keo(x: number, y: number): void {
    if (this.giu) this.ngam = { x, y };
  }

  tha(x: number, y: number, t: number): void {
    if (!this.giu) return;
    this.giu = false;
    this.ngam = null;
    this.quangToi({ x, y }, t);
  }

  /** Phím 1–8: ngắm theo cá số đó; Space: quăng. */
  phim(key: string, t: number): boolean {
    if (this.van.ketThuc) return false;
    if (key === ' ') {
      const n = this.diemNgam(t);
      if (n) this.quangToi(n, t, this.giu ? undefined : (this.khoa ?? undefined));
      return true;
    }
    const k = Number(key);
    if (!Number.isInteger(k) || k < 1 || k > 8) return false;
    const c = this.luot?.ca.find((x) => x.id === k - 1);
    if (c && !this.daLen.has(c.id)) {
      this.khoa = c.id;
      this.m.am('nhac');
    }
    return true;
  }

  /** Thử trên Console (`__hocXaTro.tra(true)`): quăng vào cá đúng chữ kế tiếp / một cá sai. */
  thuTra(dung: boolean): void {
    const l = this.luot;
    const t = Math.max(this.tNow, this.tLuot + T_NGHI);
    if (!l || !this.ranh(t)) return;
    const can = l.chu[this.oDay.filter(Boolean).length];
    const bo = this.boQua(t);
    const c = l.ca.find((x) => !bo.has(x.id) && (x.chu === can) === dung);
    if (!c) return;
    const p = viTriCa(c, this.tc(t) + T_BAY);
    this.quangToi({ x: p.x, y: p.y }, t, c.id);
  }
}

