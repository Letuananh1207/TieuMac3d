/**
 * Màn **Mò ngọc trai** của trò từ vựng 2D (V-262 đợt 3, R-TRO-16) theo ảnh mẫu 2026-11-24.2 (`TroCungNgoc-mo-ngoc-trai-ngang.png`):
 * loa son đọc âm từ, 3 vỏ trai mở mang ngọc chữ, vòng sáng 6 s, chuỗi 5 hạt dưới đáy. Vỏ trai, ngọc, hạt, loa, mạng cắt từ ảnh mẫu
 * (`tool/cat_tro_cung_ngoc.py`); trai khép = nắp vỏ lật úp xuống quanh bản lề (code vẽ — mẫu chỉ có trai mở); sóng âm, vòng sáng,
 * dây chuỗi, chỗ trống do code vẽ. Âm thanh + hiệu ứng như 3 trò kia (R-TRO-12/13/14). Cùng tầng `main.ts`.
 */
import { nghiaNgan, type CauTro } from './games/tuVungTro/de';
import { VanMo } from './games/tuVungTro/moNgoc';
import type { KetQuaVan } from './games/tuVungTro/van';
import { MAU_CHU, trungNutDong, veDauMan } from './tuVungTroVe';
import { VI_TRI, type TroArt } from './ui/tro/troArt';
import { FONT_HAN, napChu, veHinh, vietChu, type TroCanh } from './ui/tro/troCanvas';
import { KET_THUC, lacGoc, NHIP, PhanHoi } from './ui/tro/troHieuUng';
import type { TroTieng } from './ui/tro/troSound';
import type { Tu } from './zones/tuVung/tu';

/** Tâm ngọc 3 trai như ảnh mẫu (khung 844 × 390). */
const TRAI_X = [207, 418.5, 630] as const;
const TRAI_Y = 237.5;
/** Tâm ngọc trong hình `trai` (vỏ phải của mẫu: ngọc tại (630; 237,75)) và bản lề nắp (phần cao hình tính từ đỉnh). */
const TAM_TRONG = { x: 630 - VI_TRI.trai[0], y: 237.75 - VI_TRI.trai[1] };
const BAN_LE = 0.62;
/** Nắp khép hẳn: lật úp còn 0,5 chiều cao. */
const NAP_KHEP = -0.5;
const R_NGOC = VI_TRI['ngoc-trai'][2] / 2;
/** Chuỗi 5 hạt dưới đáy (tâm hạt / chỗ trống như mẫu) giữa hai đầu mây có sẵn trong nền. */
const HAT: readonly { x: number; y: number }[] = [
  { x: 332.5, y: 346 },
  { x: 376, y: 356 },
  { x: 420, y: 348.5 },
  { x: 466, y: 345 },
  { x: 510, y: 340 },
];
const MAY_TRAI = { x: 305, y: 337 };
const MAY_PHAI = { x: 538, y: 334 };
const R_HAT = VI_TRI.hat[2] / 2;
/** Tâm loa (ảnh mẫu), bán kính chạm. */
const LOA = { x: VI_TRI.loa[0] + VI_TRI.loa[2] / 2, y: VI_TRI.loa[1] + VI_TRI.loa[3] / 2, r: 30 };
const T_MO = 0.45;
const T_KHEP = 0.32;
const T_BAY = 0.45;
/** Sau đúng: chờ ngọc bay + trai khép rồi sang câu; sau hết giờ: chờ khép rồi mở lại. */
const T_SAU_DUNG = 0.95;
const T_SAU_HET = 0.9;
const T_DOC = 1.4;

export interface MoNgocMo {
  cau: readonly CauTro[];
  xong(kq: KetQuaVan): void;
  dong(): void;
  am(id: TroTieng): void;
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
  readonly nen = 'nen-mo-ngoc' as const;
  private readonly van: VanMo;
  /** câu đang hiện trên trai (giữ câu vừa xong tới lúc trai khép) */
  private cau: CauTro | null;
  private vo: Vo[] = [];
  private readonly ph = new PhanHoi();
  /** lúc trai bắt đầu mở (câu mới / mở lại sau hết giờ); `null` = không chờ mở */
  private moLuc: number | null = 0.25;
  private batDauDoc = true;
  private tDoc = -9;
  private bay: { k: number; t: number; hat: number } | null = null;
  private lac: { k: number; t: number } | null = null;
  private hetLuc = -1;
  private daBao = false;
  private tNow = 0;

  constructor(
    private readonly art: TroArt,
    private readonly m: MoNgocMo,
  ) {
    this.van = new VanMo(m.cau);
    this.cau = this.van.hienTai;
    this.vo = [0, 1, 2].map(() => ({ tu: 0.25, mo: true, xam: false }));
    this.ph.loiDy = 56; // dòng "Chính xác!" dưới loa, không che loa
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
    veDauMan(g, this.art, 'Nghe rồi chọn ngọc đúng', `${this.van.daXong} / ${this.van.tong}`, { ph: this.ph, t });
    this.veMang(g, t);
    this.veLoa(g, t);
    this.veChuoi(g, t);
    if (c) for (let i = 0; i < c.phuongAn.length; i++) this.veTrai(g, i, c.phuongAn[i].han, t);
    if (this.bay && c) {
      const k = Math.min(1, (t - this.bay.t) / T_BAY);
      const h = HAT[this.bay.hat];
      if (k < 1) {
        const e = em(k);
        const x = TRAI_X[this.bay.k] + (h.x - TRAI_X[this.bay.k]) * e;
        const y = TRAI_Y + (h.y - TRAI_Y) * e - Math.sin(Math.PI * k) * 40;
        const r = R_NGOC + (R_HAT - R_NGOC) * e;
        veHinh(g, this.art['ngoc-trai'], [x - r, y - r, 2 * r, 2 * r]);
      }
    }
    this.chuyen(t);
  }

  /** Sang câu / mở lại / hết ván theo nhịp. */
  private chuyen(t: number): void {
    if (this.van.ketThuc) {
      if (this.hetLuc < 0) this.hetLuc = t + (this.van.thua ? T_KHEP : T_BAY);
      if (!this.daBao && t - this.hetLuc >= (this.van.thua ? KET_THUC.choThua : KET_THUC.choThang)) {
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

  /** lúc sẽ mở trai lần tới (sau đúng / hết giờ) */
  private cho: number | null = null;

  /** Mở trai lúc [t]: câu mới → cả 3 trai (ngọc mới); mở lại sau hết giờ → trai chưa bị loại. */
  private moTrai(t: number, moi: boolean): void {
    this.vo = this.vo.map((v, i) => (moi || !this.van.daBo.has(i) ? { tu: t, mo: true, xam: false } : v));
    this.moLuc = t;
    this.batDauDoc = true;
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
    this.ph.sai(t, this.van.mang);
    this.m.am('sai');
    this.m.am('khep');
    if (!this.van.ketThuc) this.cho = t + T_SAU_HET;
  }

  /** Chạm ngọc [k] (đúng → bay xuống chuỗi; sai → lắc rồi khép xám — R-TRO-16). */
  private thu(k: number, t: number): void {
    const c = this.cau;
    if (!c || this.doMo(k, t) < 0.95) return;
    const truoc = this.van.daXong;
    const kq = this.van.chon(k, t);
    if (kq === 'dung') {
      this.bay = { k, t, hat: truoc };
      this.vo = this.vo.map((v, i) => (v.mo ? { tu: t + (i === k ? 0.1 : 0.2), mo: false, xam: v.xam } : v));
      this.ph.dung(t, c.tu.pinyin, nghiaNgan(c.tu.meaning));
      this.m.am('tinh');
      this.m.am('dung');
      if (!this.van.ketThuc) this.cho = t + T_SAU_DUNG;
    } else if (kq === 'sai') {
      this.lac = { k, t };
      this.vo[k] = { tu: t + NHIP.lac, mo: false, xam: true };
      this.ph.sai(t, this.van.mang);
      this.m.am('sai');
      if (this.van.ketThuc) this.vo = this.vo.map((v) => (v.mo ? { tu: t + NHIP.lac, mo: false, xam: v.xam } : v));
    }
  }

  /** Vỏ trai [i] mang ngọc chữ [chu]: nắp lật quanh bản lề theo độ mở; ngọc + vòng sáng khi mở. */
  private veTrai(g: CanvasRenderingContext2D, i: number, chu: string, t: number): void {
    const a = this.art.trai;
    const [, , w, h] = VI_TRI.trai;
    const v = this.vo[i];
    const mo = this.doMo(i, t);
    const ox = TRAI_X[i] - TAM_TRONG.x;
    const oy = TRAI_Y - TAM_TRONG.y;
    const hy = oy + h * BAN_LE;
    const img = v?.xam && mo < 0.5 ? a.xam : a.img;
    const s = NAP_KHEP + (1 - NAP_KHEP) * mo;
    const nap = (): void => {
      g.save();
      g.translate(0, hy);
      g.scale(1, s);
      g.translate(0, -hy);
      g.drawImage(img, 0, 0, a.w, a.h * BAN_LE, ox, oy, w, h * BAN_LE);
      g.restore();
    };
    g.save();
    const goc = this.lac?.k === i ? lacGoc(t - this.lac.t, this.ph.giam) : 0;
    if (goc) {
      g.translate(TRAI_X[i], hy);
      g.rotate(goc);
      g.translate(-TRAI_X[i], -hy);
    }
    if (s >= 0) nap();
    g.drawImage(img, 0, a.h * BAN_LE, a.w, a.h * (1 - BAN_LE), ox, hy, w, h * (1 - BAN_LE));
    const coNgoc = this.bay?.k !== i && mo > 0.2;
    if (coNgoc) {
      g.save();
      g.globalAlpha = Math.min(1, (mo - 0.2) / 0.4);
      veHinh(g, this.art['ngoc-trai'], [TRAI_X[i] - R_NGOC, TRAI_Y - R_NGOC, 2 * R_NGOC, 2 * R_NGOC]);
      vietChu(g, chu, TRAI_X[i], TRAI_Y + 2, { size: chu.length > 2 ? 22 : 28, font: FONT_HAN, color: MAU_CHU, maxW: 2 * R_NGOC - 12 });
      g.restore();
    }
    if (s < 0) nap();
    g.restore();
    // vòng sáng 6 s quanh ngọc đang mở (R-TRO-16)
    if (coNgoc && v?.mo && this.van.dangMo) this.veVong(g, TRAI_X[i], TRAI_Y, this.van.conLai(t));
  }

  private veVong(g: CanvasRenderingContext2D, x: number, y: number, con: number): void {
    if (con <= 0) return;
    const r = R_NGOC + 8;
    const a0 = -Math.PI / 2;
    const a1 = a0 + con * Math.PI * 2;
    g.save();
    g.lineCap = 'round';
    g.beginPath();
    g.arc(x, y, r, a0, a1);
    g.strokeStyle = 'rgba(255,236,170,.35)';
    g.lineWidth = 7;
    g.stroke();
    g.strokeStyle = con < 0.34 ? '#F2B37A' : '#FFF6DA';
    g.lineWidth = 2.6;
    g.stroke();
    g.beginPath();
    g.arc(x + Math.cos(a1) * r, y + Math.sin(a1) * r, 4.2, 0, Math.PI * 2);
    g.fillStyle = '#FFF9EA';
    g.fill();
    g.lineWidth = 1.2;
    g.strokeStyle = '#D7B98A';
    g.stroke();
    g.restore();
  }

  /** 3 vỏ trai nhỏ góc trên trái = ngọc trai hộ mệnh (vỏ mất → xám, nảy — R-TRO-13). */
  private veMang(g: CanvasRenderingContext2D, t: number): void {
    (['trai-mang-1', 'trai-mang-2', 'trai-mang-3'] as const).forEach((k, i) =>
      veHinh(g, this.art[k], VI_TRI[k], { xam: i >= this.van.mang, k: this.ph.mangK(t, i) }),
    );
  }

  /** Loa son + sóng âm hai bên (động lúc đang đọc). */
  private veLoa(g: CanvasRenderingContext2D, t: number): void {
    const doc = t - this.tDoc < T_DOC;
    const nay = doc && !this.ph.giam ? 1 + 0.05 * Math.sin((t - this.tDoc) * 14) : 1;
    veHinh(g, this.art.loa, VI_TRI.loa, { k: nay });
    g.save();
    g.lineCap = 'round';
    for (const huong of [-1, 1])
      for (let j = 0; j < 2; j++) {
        const r = 32 + j * 11;
        const pha = doc && !this.ph.giam ? 0.5 + 0.5 * Math.sin((t - this.tDoc) * 9 - j * 1.4) : 0.55;
        g.beginPath();
        g.arc(LOA.x, LOA.y, r, huong < 0 ? Math.PI - 0.5 : -0.5, huong < 0 ? Math.PI + 0.5 : 0.5);
        g.strokeStyle = `rgba(236,154,84,${(0.35 + 0.6 * pha).toFixed(2)})`;
        g.lineWidth = 4.5;
        g.stroke();
        g.strokeStyle = `rgba(255,236,206,${(0.5 * pha).toFixed(2)})`;
        g.lineWidth = 1.6;
        g.stroke();
      }
    g.restore();
  }

  /** Chuỗi 5 hạt: dây, hạt nối nhỏ, chỗ trống nét đứt, hạt đã mò được. */
  private veChuoi(g: CanvasRenderingContext2D, t: number): void {
    const diem = [MAY_TRAI, ...HAT, MAY_PHAI];
    g.save();
    g.beginPath();
    diem.forEach((p, i) => (i ? g.lineTo(p.x, p.y) : g.moveTo(p.x, p.y)));
    g.strokeStyle = '#CDBBA6';
    g.lineWidth = 1.6;
    g.stroke();
    for (let i = 1; i < diem.length; i++) {
      const a = diem[i - 1];
      const b = diem[i];
      g.beginPath();
      g.arc((a.x + b.x) / 2, (a.y + b.y) / 2, 4.2, 0, Math.PI * 2);
      g.fillStyle = '#F6F1EE';
      g.fill();
      g.lineWidth = 1;
      g.strokeStyle = '#B9A9B0';
      g.stroke();
    }
    const soHat = this.van.daXong - (this.bay && t - this.bay.t < T_BAY ? 1 : 0);
    HAT.forEach((p, i) => {
      if (i < soHat) {
        veHinh(g, this.art.hat, [p.x - R_HAT, p.y - R_HAT, 2 * R_HAT, 2 * R_HAT]);
        return;
      }
      g.beginPath();
      g.setLineDash([5, 4]);
      g.arc(p.x, p.y, R_HAT - 1, 0, Math.PI * 2);
      g.lineWidth = 1.8;
      g.strokeStyle = '#B8A7B3';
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
    if (trungNutDong(x, y)) return this.m.dong();
    if (Math.hypot(x - LOA.x, y - LOA.y) < LOA.r) {
      this.m.am('tap');
      this.docTu(t);
      return;
    }
    if (!this.van.dangMo) return;
    const k = TRAI_X.findIndex((tx) => Math.hypot(x - tx, y - TRAI_Y) < R_NGOC + 12);
    if (k >= 0 && !this.van.daBo.has(k)) this.thu(k, t);
  }
}
