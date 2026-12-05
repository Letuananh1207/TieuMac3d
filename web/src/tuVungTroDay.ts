/**
 * Màn **Dây ngọc thành câu** của trò từ vựng 2D (R-TRO-11, V-325 — thay màn Xâu chuỗi ngọc): trong đại điện Long Cung (nền `xn-nen`), câu ví
 * dụ là **dây hạt ngọc nằm ngang** trôi chậm sang phải về **xoáy nước**; câu 1–6 chỗ của từ là khe trống — Long Nữ (giữa dưới) giơ vỏ sò
 * giữ ngọc đang nạp + 2 ngọc bên cạnh; chọn ngọc, ngắm, bắn (chạm / kéo lên dây rồi nhấc ngón; máy tính ↑ ↓ / 1 2 3 chọn, ← → ngắm, Space
 * bắn). Câu 7–8 từ bị đổi chỗ — chạm 2 hạt để đổi lại. Đúng → ngọc khớp, dây sáng lan, đọc câu, dây lùi; sai → ngọc đá xám rơi, dây
 * nhanh hơn; dây chạm xoáy → bị kéo về đầu, mất combo. Tiểu Mặc đầu án trái 4 tư thế (R-TRO-17). Long Nữ, ngọc, khe, dây, xoáy, vỏ sò
 * là sprite `dn-*` (thiết kế 2026-12-05.1, `docs/phieu_thiet_ke/2026-12-04-tro-day-ngoc.md`) — hạt / khe / dây kéo giãn ngang theo số
 * chữ (hai đầu giữ, lát giữa giãn), lòng kem để code viết chữ. Luật thuần `games/tuVungTro/dayNgoc.ts`. Cùng tầng `main.ts`.
 */
import { nghiaNgan } from './games/tuVungTro/de';
import { chuTrenNgoc, rongHat, VanDay, type CauDay, type SuKienDay } from './games/tuVungTro/dayNgoc';
import { TuThe } from './games/tuVungTro/tuThe';
import type { KetQuaVan } from './games/tuVungTro/van';
import { MAU_CHU } from './tuVungTroVe';
import { DN_THAN, VI_TRI, type Anh, type HinhTro, type TroArt, type ViTri } from './ui/tro/troArt';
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

/** Vỏ sò hiện khung "vừa bắn" (giây). */
const T_BAN = 0.3;
/** Lát giữa của khe nét đứt được lặp (đơn vị hình — ~ một nét + một khoảng). */
const LAT_KHE = 7;

/**
 * Vẽ hình [a] kéo giãn ngang để **thân** ([than], đơn vị hình [vi]) phủ đúng hộp tâm ([cx], [cy]) rộng [w] cao [h]: hai đầu giữ tỉ lệ,
 * lát giữa (cột tâm thân) giãn — [lat] > 0 thì lặp lát rộng [lat] thay vì giãn (nét đứt). Hộp hẹp hơn thân → co cả hình.
 */
function veGian(g: CanvasRenderingContext2D, a: Anh, than: ViTri, vi: ViTri, cx: number, cy: number, w: number, h: number, lat = 0): void {
  const [tx, ty, tw, th] = than;
  const W = vi[2];
  const H = vi[3];
  const k = a.w / W;
  const s = h / th;
  const top = cy - h / 2 - ty * s;
  if (w <= tw * s + 0.5) {
    const sx = w / tw;
    g.drawImage(a.img, cx - w / 2 - tx * sx, top, W * sx, H * s);
    return;
  }
  const tc = tx + tw / 2;
  const L = cx - w / 2 - tx * s;
  const R = cx + w / 2 + (W - tx - tw) * s;
  const mL = L + tc * s;
  const mR = R - (W - tc) * s;
  g.drawImage(a.img, 0, 0, tc * k, a.h, L, top, tc * s, H * s);
  g.drawImage(a.img, tc * k, 0, a.w - tc * k, a.h, mR, top, (W - tc) * s, H * s);
  if (!lat) {
    g.drawImage(a.img, tc * k - 1, 0, 2, a.h, mL - 0.5, top, mR - mL + 1, H * s);
    return;
  }
  const sx0 = (tc - lat / 2) * k;
  for (let x = mL; x < mR - 0.25; x += lat * s) {
    const dw = Math.min(lat * s, mR - x);
    g.drawImage(a.img, sx0, 0, (dw / s) * k, a.h, x, top, dw + 0.3, H * s);
  }
}

/** Vẽ hình [ten] tỉ lệ [s] (điểm màn / đơn vị hình) sao cho điểm ([px], [py]) của hình (đơn vị hình) nằm ở ([x], [y]). */
function veTai(g: CanvasRenderingContext2D, art: TroArt, ten: HinhTro, x: number, y: number, px: number, py: number, s = 1): void {
  const [, , W, H] = VI_TRI[ten as keyof typeof VI_TRI];
  g.drawImage(art[ten].img, x - px * s, y - py * s, W * s, H * s);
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
  private tBan = -9;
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
    this.veLongNu(g, t, c);
    // vỏ sò sau dây (đỉnh vỏ chạm đáy hạt), ngọc nạp trước dây
    if (c?.kieu === 'dien') this.veVoSo(g, t);
    if (c) this.veDay(g, c, t);
    if (c?.kieu === 'dien' && !this.van.daKhop) this.veNgam(g, c, t);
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
      vietNhieuDong(g, this.van.daKhop ? c.tu.example.pinyin : c.tu.example.meaning, lx + lw / 2 + this.ph.deDx(t), ly + lh / 2 + 1, lw - 14, 3);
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
    this.ph.dung(t, c.tu.pinyin, nghiaNgan(c.tu.meaning));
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

  /** Xoáy nước (sprite xoay quanh tâm); dây vừa bị cuốn → xoáy quay nhanh (bọt, tia nước). */
  private veXoay(g: CanvasRenderingContext2D, t: number): void {
    const nhanh = t - this.tCuon < 1;
    const ten = nhanh ? 'dn-xoay-nhanh' : 'dn-xoay';
    const [, , W, H] = VI_TRI[ten];
    g.save();
    g.translate(XOAY.x, XOAY.y);
    if (!this.ph.giam) g.rotate(t * (nhanh ? 4.2 : 1.4));
    g.drawImage(this.art[ten].img, -W / 2, -H / 2, W, H);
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
    // sợi lụa vàng (sprite dn-day): nút mây hai đầu giữ, sợi giữa giãn theo từng đoạn 12 điểm (nảy nhẹ)
    {
      const a = this.art['dn-day'];
      const [tx, ty, tw, th] = DN_THAN['dn-day'];
      const [gx, , gw] = DN_THAN['dn-day-giua'];
      const [, , W, H] = VI_TRI['dn-day'];
      const k = a.w / W;
      const top = (x: number) => DAY_Y + nay(x) - ty - th / 2;
      const xa = x0 - 18;
      const xb = x1 + 18;
      const mL = xa - tx + gx;
      const mR = xb - (tx + tw - gx - gw);
      for (let x = mL; x < mR; x += 12) {
        const dw = Math.min(12, mR - x);
        g.drawImage(a.img, (gx + gw / 2) * k - 1, 0, 2, a.h, x - 0.3, top(x + dw / 2), dw + 0.6, H);
      }
      g.drawImage(a.img, 0, 0, gx * k, a.h, xa - tx, top(xa), gx, H);
      g.drawImage(a.img, (gx + gw) * k, 0, a.w - (gx + gw) * k, a.h, mR, top(xb), W - gx - gw, H);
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
    // bụi sao vàng + ngọc toả ra ở hạt vừa khớp
    if (v.daKhop && sang < T_SANG && c.kieu === 'dien') {
      const u = sang / T_SANG;
      const [sx, sy, sw, sh] = DN_THAN['dn-sao'];
      g.globalAlpha = vao * (1 - u * u);
      veTai(g, this.art, 'dn-sao', v.tamHat(c.khe), DAY_Y, sx + sw / 2, sy + sh / 2, 0.8 + u * 0.5);
    }
    g.restore();
  }

  /** Khe trống: vòng vàng nét đứt đôi, lòng sáng mờ (sprite dn-khe giãn theo số chữ), nhấp nháy. */
  private veKhe(g: CanvasRenderingContext2D, x: number, y: number, w: number, t: number): void {
    const p = this.ph.giam ? 0.6 : 0.45 + 0.35 * Math.sin(t * 5);
    g.save();
    // lòng khe sáng mờ cho nổi trên nền xà cừ
    g.beginPath();
    g.roundRect(x - w / 2 + 3, y - H_HAT / 2 + 3, w - 6, H_HAT - 6, (H_HAT - 6) / 2);
    g.fillStyle = `rgba(255,250,230,${0.22 + p * 0.22})`;
    g.fill();
    g.globalAlpha *= 0.6 + p * 0.4;
    veGian(g, this.art['dn-khe'], DN_THAN['dn-khe'], VI_TRI['dn-khe'], x, y, w, H_HAT, LAT_KHE);
    g.restore();
  }

  /**
   * Một hạt ngọc mang [chu] (sprite xà cừ viền vàng, lòng kem trống — chữ viết đè): 1 chữ hạt vuông bo `dn-hat`, nhiều chữ viên thuốc
   * `dn-hat-dai` giãn theo số chữ; [sang] / [chon] → quầng vàng `dn-hat-sang`; [xam] → đá xám nứt `dn-da`.
   */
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
    if (o.xam) {
      const [tx, ty, tw, th] = DN_THAN['dn-da'];
      const s = (h * 1.05) / th;
      veTai(g, this.art, 'dn-da', x, y, tx + tw / 2, ty + th / 2, s);
      vietChu(g, chu, x, y + 1.5 * k, { size: 19 * k, font: FONT_HAN, color: '#55595C', maxW: tw * s - 12 * k });
      g.restore();
      return;
    }
    const quang = o.chon ? 1 : Math.min(1, o.sang ?? 0);
    if (quang > 0) {
      g.save();
      g.globalAlpha *= quang;
      veGian(g, this.art['dn-hat-sang'], DN_THAN['dn-hat-sang'], VI_TRI['dn-hat-sang'], x, y, w, h);
      g.restore();
    }
    const ten = w > h * 1.3 ? 'dn-hat-dai' : 'dn-hat';
    veGian(g, this.art[ten], DN_THAN[ten], VI_TRI[ten], x, y, w, h);
    if (o.xanh) {
      g.beginPath();
      g.roundRect(x - w / 2 + 1, y - h / 2 + 1, w - 2, h - 2, h / 2.6);
      g.lineWidth = 2;
      g.strokeStyle = MAU_DUNG;
      g.stroke();
    }
    vietChu(g, chu, x, y + 1.5 * k, { size: 21 * k, font: FONT_HAN, color: MAU_CHU, maxW: w - 18 * k });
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

  /** Vỏ sò quạt Long Nữ giơ trên đầu (sprite): nghỉ · nạp sáng (đang ngắm) · vừa bắn (bọt + vệt lên). Ngọc nạp nằm giữa lòng vỏ. */
  private veVoSo(g: CanvasRenderingContext2D, t: number): void {
    const ten = t - this.tBan < T_BAN ? 'dn-vo-ban' : this.giu || this.ngamHien ? 'dn-vo-nap' : 'dn-vo';
    const [tx, ty, tw, th] = DN_THAN[ten];
    veTai(g, this.art, ten, VO.x, VO.y - 12, tx + tw / 2, ty + th * 0.62);
  }

  /** Ngọc nạp (giữa lòng vỏ sò) + 2 ngọc chờ hai bên. */
  private veVo(g: CanvasRenderingContext2D, c: CauDay, t: number): void {
    const lo = this.bay ? this.bay.k : -1;
    for (const p of this.choNgoc(c)) {
      if (p.i === lo) continue;
      const nay = p.i === this.nap && !this.ph.giam ? Math.sin(t * 4) * 1.5 : 0;
      this.veHat(g, p.x, p.y + nay, c.ngoc[p.i].han, { k: p.k, alpha: p.i === this.nap ? 1 : 0.92, chon: p.i === this.nap && (this.giu || this.ngamHien) });
    }
  }

  /**
   * Long Nữ (sprite từ eo lên, đầu tâm LONG_NU): giơ vỏ sò (câu điền) · vỗ tay khen · che miệng tiếc · chỉ lên dây (câu sắp); nhún
   * khi khen, thở nhẹ khi chờ, nghiêng theo chỗ ngắm.
   */
  private veLongNu(g: CanvasRenderingContext2D, t: number, c: CauDay | null): void {
    const ma = this.ln.ma(t);
    const giam = this.ph.giam;
    const nhun = ma === 'dung' && !giam ? -Math.abs(Math.sin(t * 9)) * 5 : giam ? 0 : Math.sin(t * 1.8) * 1.5;
    const ngh = ma === 'lam' || this.giu ? (this.xNgamAn(c) - VO.x) * 0.0006 : 0;
    const ten = ma === 'dung' ? 'dn-ln-khen' : ma === 'sai' ? 'dn-ln-tiec' : c?.kieu === 'dien' ? 'dn-ln-vo' : 'dn-ln-chi';
    const [nx, ny] = DN_THAN[ten];
    g.save();
    g.translate(LONG_NU.x, LONG_NU.y + nhun);
    g.rotate(ngh);
    veTai(g, this.art, ten, 0, 0, nx, ny);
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
    this.tBan = t;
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
