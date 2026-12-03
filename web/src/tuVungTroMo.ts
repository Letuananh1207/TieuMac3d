/**
 * Màn **Mò ngọc trai** của trò từ vựng 2D (R-TRO-16) theo ảnh mẫu v2 2026-11-24.9 (`TroCungNgoc-mo-ngoc-trai-v2-ngang.png`, nền sạch
 * .10): bãi cát sáng, **loa cam** dưới nút đóng đọc âm từ, 3 trai mở — chữ Hán trên **ô chữ nắp trai**, ngọc trong lòng; vòng sáng 6 s
 * quanh ngọc, chuỗi 5 hạt dưới đáy. **Tiểu Mặc đội mũ bọt lặn** mép trái, 4 tư thế (R-TRO-17): chờ · cúi mò khi chọn · vui / buồn.
 * Vỏ trai, ngọc, loa, HUD (vỏ sò hồng, mạng vỏ sò — `ui/tro/troHud.ts`) cắt từ ảnh mẫu (`tool/cat_tro_cung_ngoc_v2.py`); trai khép =
 * nắp lật úp quanh bản lề (code vẽ); sóng âm, vòng sáng, dây chuỗi, chỗ trống do code vẽ. Âm thanh + hiệu ứng như 3 trò kia
 * (R-TRO-12/13/14). Cùng tầng `main.ts`.
 */
import { nghiaNgan, type CauTro } from './games/tuVungTro/de';
import { VanMo } from './games/tuVungTro/moNgoc';
import { TuThe } from './games/tuVungTro/tuThe';
import type { KetQuaVan } from './games/tuVungTro/van';
import { MAU_CHU } from './tuVungTroVe';
import { VI_TRI, type TroArt } from './ui/tro/troArt';
import { FONT_HAN, napChu, veHinh, vietChu, type TroCanh } from './ui/tro/troCanvas';
import { KET_THUC, lacGoc, NHIP, PhanHoi } from './ui/tro/troHieuUng';
import { HUD, trungDong, veHud, veTieuMac } from './ui/tro/troHud';
import type { AmTro } from './ui/tro/troBoAm';
import type { Tu } from './zones/tuVung/tu';

/** 3 trai như ảnh mẫu v2: góc trên trái hình `mn-trai` (trai trái cắt từ mẫu); trai giữa nằm xa hơn (cao hơn 25). */
const VT = VI_TRI['mn-trai'];
const TRAI_O = [
  { x: VT[0], y: VT[1] },
  { x: VT[0] + 211, y: VT[1] - 25 },
  { x: VT[0] + 432, y: VT[1] },
] as const;
/** Trong hình trai: tâm ngọc, ô chữ trên nắp (tâm, cỡ), bản lề nắp (phần cao tính từ đỉnh). */
const NGOC_TRONG = { x: 215 - VT[0], y: 246.5 - VT[1] };
const O_CHU = { x: 213.25 - VT[0], y: 198.25 - VT[1], w: 74, h: 36 };
const BAN_LE = 0.4;
/** Nắp khép hẳn: lật úp còn 0,5 chiều cao. */
const NAP_KHEP = -0.5;
const R_NGOC = VI_TRI['mn-ngoc'][2] / 2;
/** Chuỗi 5 hạt dưới đáy giữa màn. */
const HAT = [0, 1, 2, 3, 4].map((i) => ({ x: 330 + i * 46, y: 364 + (i % 2 ? 4 : 0) }));
const DAY_CHUOI = { x0: 300, x1: 544 };
const R_HAT = 11;
/** Tâm loa cam (ảnh mẫu — dưới nút đóng), bán kính chạm. */
const LOA = { x: VI_TRI['mn-loa'][0] + VI_TRI['mn-loa'][2] / 2, y: VI_TRI['mn-loa'][1] + VI_TRI['mn-loa'][3] / 2, r: 26 };
/** Tiểu Mặc (giữa chân) mép trái bãi cát. */
const TIEU_MAC = { x: 107.5, y: 342.5 };
const T_MO = 0.45;
const T_KHEP = 0.32;
const T_BAY = 0.45;
/** Sau đúng: chờ ngọc bay + trai khép rồi sang câu; sau hết giờ: chờ khép rồi mở lại. */
const T_SAU_DUNG = 0.95;
const T_SAU_HET = 0.9;
const T_DOC = 1.4;

const tamNgoc = (i: number) => ({ x: TRAI_O[i].x + NGOC_TRONG.x, y: TRAI_O[i].y + NGOC_TRONG.y });
const tamChu = (i: number) => ({ x: TRAI_O[i].x + O_CHU.x, y: TRAI_O[i].y + O_CHU.y });

export interface MoNgocMo {
  cau: readonly CauTro[];
  xong(kq: KetQuaVan): void;
  dong(): void;
  am(id: AmTro): void;
  /** đọc âm từ (R-AM-5) — hạ nhạc nền lúc đọc */
  doc(t: Tu): void;
}

/** Một vỏ: đang chuyển mở / khép từ lúc [tu]; [xam] = khép vì chọn sai. */
interface Vo {
  tu: number;
  mo: boolean;
  xam: boolean;
}

const em = (x: number): number => 1 - (1 - Math.min(1, Math.max(0, x))) ** 2;

export class MoNgocCanh implements TroCanh {
  readonly nen = 'mn-nen' as const;
  /** loa cam nằm ngay dưới nút đóng → cột nút Nhạc / Tiếng dời xuống */
  readonly phuDy = 74;
  private readonly hud = HUD.mn;
  private readonly van: VanMo;
  /** Câu đã xong / tổng câu của ván (hộp "Rời ván?" — thiết kế 2026-12-02.2). */
  tienDo(): [number, number] {
    return [this.van.daXong, this.van.tong];
  }
  /** câu đang hiện trên trai (giữ câu vừa xong tới lúc trai khép) */
  private cau: CauTro | null;
  private vo: Vo[] = [];
  private readonly ph = new PhanHoi();
  private readonly tt = new TuThe();
  /** lúc trai bắt đầu mở (câu mới / mở lại sau hết giờ); `null` = không chờ mở */
  private moLuc: number | null = 0.25;
  private batDauDoc = true;
  private tDoc = -9;
  private bay: { k: number; t: number; hat: number } | null = null;
  private lac: { k: number; t: number } | null = null;
  private hetLuc = -1;
  private daBao = false;
  private tNow = 0;
  /** lúc sẽ mở trai lần tới (sau đúng / hết giờ) */
  private cho: number | null = null;

  constructor(
    private readonly art: TroArt,
    private readonly m: MoNgocMo,
  ) {
    this.van = new VanMo(m.cau);
    this.cau = this.van.hienTai;
    this.vo = [0, 1, 2].map(() => ({ tu: 0.25, mo: true, xam: false }));
    napChu(m.cau.flatMap((c) => c.phuongAn.map((t) => t.han)).join(''), FONT_HAN);
  }

  /** Độ mở vỏ [i] lúc [t] (0 khép … 1 mở). */
  private doMo(i: number, t: number): number {
    const v = this.vo[i];
    if (!v) return 0;
    return v.mo ? em((t - v.tu) / T_MO) : 1 - em((t - v.tu) / T_KHEP);
  }

  ve(g: CanvasRenderingContext2D, t: number): void {
    this.tNow = t;
    const c = this.cau;
    // trai mở xong → vòng sáng bắt đầu; đầu lần mở → loa đọc
    if (this.moLuc !== null && c) {
      if (this.batDauDoc && t >= this.moLuc) {
        this.batDauDoc = false;
        this.docTu(t);
      }
      if (t >= this.moLuc + T_MO) {
        this.van.batDau(t);
        this.moLuc = null;
      }
    }
    if (this.van.tick(t)) this.hetGio(t);
    this.veChuoi(g, t);
    veTieuMac(g, this.art, 'mn', this.tt.ma(t), TIEU_MAC.x, TIEU_MAC.y);
    if (c) for (let i = 0; i < c.phuongAn.length; i++) this.veTrai(g, i, c.phuongAn[i].han, t);
    if (this.bay && c) {
      const k = Math.min(1, (t - this.bay.t) / T_BAY);
      const h = HAT[this.bay.hat];
      const n = tamNgoc(this.bay.k);
      if (k < 1 && h) {
        const e = em(k);
        const x = n.x + (h.x - n.x) * e;
        const y = n.y + (h.y - n.y) * e - Math.sin(Math.PI * k) * 40;
        const r = R_NGOC + (R_HAT - R_NGOC) * e;
        veHinh(g, this.art['mn-ngoc'], [x - r, y - r, 2 * r, 2 * r]);
      }
    }
    veHud(g, this.art, this.hud, { de: 'Nghe rồi chọn ngọc đúng', diem: `${this.van.daXong} / ${this.van.tong}`, mang: null, ph: this.ph, t });
    this.veLoa(g, t);
    this.chuyen(t);
  }

  /** Sang câu / mở lại / hết ván theo nhịp. */
  private chuyen(t: number): void {
    if (this.van.ketThuc) {
      if (this.hetLuc < 0) {
        this.hetLuc = t + T_BAY;
        this.tt.hetVan(true);
      }
      if (!this.daBao && t - this.hetLuc >= KET_THUC.choThang) {
        this.daBao = true;
        this.m.xong(this.van.ketQua());
      }
      return;
    }
    if (this.cho !== null && t >= this.cho) {
      this.cho = null;
      const moi = this.van.hienTai !== this.cau;
      this.cau = this.van.hienTai;
      this.bay = null;
      this.moTrai(t, moi);
    }
  }

  /** Mở trai lúc [t]: câu mới → cả 3 trai (ngọc mới); mở lại sau hết giờ → trai chưa bị loại. */
  private moTrai(t: number, moi: boolean): void {
    this.vo = this.vo.map((v, i) => (moi || !this.van.daBo.has(i) ? { tu: t, mo: true, xam: false } : v));
    this.moLuc = t;
    this.batDauDoc = true;
    this.m.am('mo-trai');
    if (moi) this.ph.doiCau(t);
  }

  private docTu(t: number): void {
    const c = this.cau;
    if (!c) return;
    this.tDoc = t;
    this.m.doc(c.tu);
  }

  private hetGio(t: number): void {
    this.vo = this.vo.map((v) => (v.mo ? { tu: t, mo: false, xam: false } : v));
    this.ph.sai(t);
    this.tt.ketQua(t, false, false);
    this.m.am('het-gio');
    this.m.am('sai');
    this.m.am('khep');
    if (!this.van.ketThuc) this.cho = t + T_SAU_HET;
  }

  /** Chạm trai [k] (đúng → ngọc bay xuống chuỗi; sai → lắc rồi khép xám — R-TRO-16). */
  private thu(k: number, t: number): void {
    const c = this.cau;
    if (!c || this.doMo(k, t) < 0.95) return;
    const truoc = this.van.daXong;
    const kq = this.van.chon(k, t);
    if (kq === 'dung') {
      this.bay = { k, t, hat: truoc };
      this.vo = this.vo.map((v, i) => (v.mo ? { tu: t + (i === k ? 0.1 : 0.2), mo: false, xam: v.xam } : v));
      this.ph.dung(t, c.tu.pinyin, nghiaNgan(c.tu.meaning));
      this.tt.ketQua(t, true);
      this.m.am('tinh');
      this.m.am('dung');
      if (!this.van.ketThuc) this.cho = t + T_SAU_DUNG;
    } else if (kq === 'sai') {
      this.lac = { k, t };
      this.vo[k] = { tu: t + NHIP.lac, mo: false, xam: true };
      this.ph.sai(t);
      this.tt.ketQua(t, false);
      this.m.am('khep');
      this.m.am('sai');
      if (this.van.ketThuc) this.vo = this.vo.map((v) => (v.mo ? { tu: t + NHIP.lac, mo: false, xam: v.xam } : v));
    }
  }

  /** Vỏ trai [i]: nắp (có ô chữ [chu]) lật quanh bản lề theo độ mở; ngọc + vòng sáng khi mở. */
  private veTrai(g: CanvasRenderingContext2D, i: number, chu: string, t: number): void {
    const a = this.art['mn-trai'];
    const [, , w, h] = VT;
    const v = this.vo[i];
    const mo = this.doMo(i, t);
    const { x: ox, y: oy } = TRAI_O[i];
    const hy = oy + h * BAN_LE;
    const img = v?.xam && mo < 0.5 ? a.xam : a.img;
    const s = NAP_KHEP + (1 - NAP_KHEP) * mo;
    const n = tamNgoc(i);
    const oc = tamChu(i);
    const nap = (): void => {
      g.save();
      g.translate(0, hy);
      g.scale(1, s);
      g.translate(0, -hy);
      g.drawImage(img, 0, 0, a.w, a.h * BAN_LE, ox, oy, w, h * BAN_LE);
      if (s > 0.6) {
        // chữ trên ô nắp (hiện khi nắp mở gần hết)
        g.globalAlpha = Math.min(1, (s - 0.6) / 0.3);
        vietChu(g, chu, oc.x, oc.y + 1, { size: 24, font: FONT_HAN, color: MAU_CHU, maxW: O_CHU.w - 8 });
      }
      g.restore();
    };
    g.save();
    const goc = this.lac?.k === i ? lacGoc(t - this.lac.t, this.ph.giam) : 0;
    if (goc) {
      g.translate(n.x, hy);
      g.rotate(goc);
      g.translate(-n.x, -hy);
    }
    if (s >= 0) nap();
    g.drawImage(img, 0, a.h * BAN_LE, a.w, a.h * (1 - BAN_LE), ox, hy, w, h * (1 - BAN_LE));
    const coNgoc = this.bay?.k !== i && mo > 0.2;
    if (coNgoc) {
      g.save();
      g.globalAlpha = Math.min(1, (mo - 0.2) / 0.4);
      veHinh(g, this.art['mn-ngoc'], [n.x - R_NGOC, n.y - R_NGOC, 2 * R_NGOC, 2 * R_NGOC]);
      g.restore();
    }
    if (s < 0) nap();
    g.restore();
    // vòng sáng 6 s quanh ngọc đang mở (R-TRO-16)
    if (coNgoc && v?.mo && this.van.dangMo) this.veVong(g, n.x, n.y, this.van.conLai(t));
  }

  private veVong(g: CanvasRenderingContext2D, x: number, y: number, con: number): void {
    if (con <= 0) return;
    const r = R_NGOC + 7;
    const a0 = -Math.PI / 2;
    const a1 = a0 + con * Math.PI * 2;
    g.save();
    g.lineCap = 'round';
    g.beginPath();
    g.arc(x, y, r, a0, a1);
    g.strokeStyle = 'rgba(255,236,170,.4)';
    g.lineWidth = 6;
    g.stroke();
    g.strokeStyle = con < 0.34 ? '#F2A35A' : '#FFF6DA';
    g.lineWidth = 2.4;
    g.stroke();
    g.beginPath();
    g.arc(x + Math.cos(a1) * r, y + Math.sin(a1) * r, 3.6, 0, Math.PI * 2);
    g.fillStyle = '#FFF9EA';
    g.fill();
    g.lineWidth = 1.2;
    g.strokeStyle = '#D7B98A';
    g.stroke();
    g.restore();
  }

  /** Loa cam + sóng âm bên trái (động lúc đang đọc). */
  private veLoa(g: CanvasRenderingContext2D, t: number): void {
    const doc = t - this.tDoc < T_DOC;
    const nay = doc && !this.ph.giam ? 1 + 0.05 * Math.sin((t - this.tDoc) * 14) : 1;
    veHinh(g, this.art['mn-loa'], VI_TRI['mn-loa'], { k: nay });
    if (!doc) return;
    g.save();
    g.lineCap = 'round';
    for (let j = 0; j < 2; j++) {
      const r = 27 + j * 9;
      const pha = this.ph.giam ? 0.6 : 0.5 + 0.5 * Math.sin((t - this.tDoc) * 9 - j * 1.4);
      g.beginPath();
      g.arc(LOA.x, LOA.y, r, Math.PI - 0.5, Math.PI + 0.5);
      g.strokeStyle = `rgba(236,140,64,${(0.35 + 0.6 * pha).toFixed(2)})`;
      g.lineWidth = 4;
      g.stroke();
    }
    g.restore();
  }

  /** Chuỗi 5 hạt: dây, chỗ trống nét đứt, hạt đã mò được (quá 5 lượt thì chuỗi mới). */
  private veChuoi(g: CanvasRenderingContext2D, t: number): void {
    g.save();
    g.beginPath();
    g.moveTo(DAY_CHUOI.x0, HAT[0].y);
    for (const p of HAT) g.lineTo(p.x, p.y);
    g.lineTo(DAY_CHUOI.x1, HAT[0].y);
    g.strokeStyle = '#C9B08E';
    g.lineWidth = 1.8;
    g.stroke();
    const soHat = this.van.daXong - (this.bay && t - this.bay.t < T_BAY ? 1 : 0);
    // ván 12 lượt (V-324) mà chuỗi chỉ 5 hạt: đủ chuỗi thì bắt đầu chuỗi mới
    const hatChuoi = soHat <= 0 ? 0 : ((soHat - 1) % HAT.length) + 1;
    HAT.forEach((p, i) => {
      if (i < hatChuoi) {
        veHinh(g, this.art['mn-ngoc'], [p.x - R_HAT, p.y - R_HAT, 2 * R_HAT, 2 * R_HAT]);
        return;
      }
      g.beginPath();
      g.setLineDash([4, 3]);
      g.arc(p.x, p.y, R_HAT - 1, 0, Math.PI * 2);
      g.fillStyle = 'rgba(255,255,255,.35)';
      g.fill();
      g.lineWidth = 1.6;
      g.strokeStyle = '#B49A86';
      g.stroke();
      g.setLineDash([]);
    });
    g.restore();
  }

  /** Thử trên Console (`__hocXaTro.tra(true)`): chạm ngọc đúng / một ngọc sai còn mở. */
  thuTra(dung: boolean): void {
    const c = this.cau;
    if (!c || !this.van.dangMo) return;
    const k = dung ? c.dung : [0, 1, 2].find((i) => i !== c.dung && !this.van.daBo.has(i));
    if (k !== undefined) this.thu(k, this.tNow);
  }

  cham(x: number, y: number, t: number): void {
    if (trungDong(this.hud, x, y)) return this.m.dong();
    if (Math.hypot(x - LOA.x, y - LOA.y) < LOA.r) {
      this.m.am('tap');
      this.docTu(t);
      return;
    }
    if (!this.van.dangMo) return;
    // chạm ô chữ trên nắp hoặc ngọc
    const k = [0, 1, 2].findIndex((i) => {
      const n = tamNgoc(i);
      const o = tamChu(i);
      return (Math.abs(x - o.x) < O_CHU.w / 2 + 6 && Math.abs(y - o.y) < O_CHU.h / 2 + 6) || Math.hypot(x - n.x, y - n.y) < R_NGOC + 14;
    });
    if (k >= 0 && !this.van.daBo.has(k)) this.thu(k, t);
  }
}
