/**
 * Vẽ hai màn của trò từ vựng 2D (V-262) trên `ui/tro/troCanvas.ts` theo ảnh mẫu 2026-11-24.2: **màn chọn màn**
 * (`TroCungNgoc-chon-man-ngang.png` — R-TRO-2/3) và **Câu cá** (`TroCungNgoc-cau-ca-ngang.png` — R-TRO-4/6). Ghép luật
 * `games/tuVungTro/` với hình cắt từ ảnh mẫu (`ui/tro/troArt.ts`); chỉ chữ / số / dây do code vẽ. Cùng tầng `main.ts` (ghép lớp).
 */
import { caTaiDiem, viTriCa, xepCa, type CaBoi } from './games/tuVungTro/cauCa';
import { MAN_MOI_TRANG, NUT_MOI_HANG, manMoCaoNhat, oNut, soTrang, trangThaiMan } from './games/tuVungTro/man';
import { Van, type KetQuaVan } from './games/tuVungTro/van';
import type { CauTro } from './games/tuVungTro/de';
import type { TroArt, HinhTro } from './ui/tro/troArt';
import { VI_TRI } from './ui/tro/troArt';
import { FONT_HAN, FONT_VIET, napChu, taiTam, veHinh, vietChu, type TroCanh } from './ui/tro/troCanvas';

/* ---------- chung: khung đề, ô điểm, nút đóng (cùng chỗ mọi màn — ảnh mẫu) ---------- */

export const MAU_CHU = '#7A4A2E';
const NUT_DONG_R = 26;

/** Chạm trúng nút son × (góc trên phải). */
export function trungNutDong(x: number, y: number): boolean {
  const [nx, ny, nw, nh] = VI_TRI['nut-dong'];
  return Math.hypot(x - (nx + nw / 2), y - (ny + nh / 2)) < NUT_DONG_R;
}

export function veDauMan(g: CanvasRenderingContext2D, art: TroArt, de: string, diem: string, deFont = FONT_VIET): void {
  const [kx, ky, kw, kh] = VI_TRI['khung-de'];
  veHinh(g, art['khung-de'], VI_TRI['khung-de']);
  vietChu(g, de, kx + kw / 2, ky + kh / 2 + 1, { size: 22, font: deFont, color: MAU_CHU, maxW: kw - 96 });
  const [ox, oy, ow, oh] = VI_TRI['o-diem'];
  veHinh(g, art['o-diem'], VI_TRI['o-diem']);
  vietChu(g, diem, ox + ow / 2, oy + oh * 0.43, { size: 14, font: FONT_VIET, color: MAU_CHU, maxW: ow - 14 });
  veHinh(g, art['nut-dong'], VI_TRI['nut-dong']);
}

/* ---------- màn chọn màn (R-TRO-2/3) ---------- */

/** Tâm 5 cột / 4 hàng vỏ sò như ảnh mẫu. */
const COT_X = [191, 306, 421.5, 537, 652.5];
const HANG_Y = [140, 201.5, 261.5, 322.5];
/** Dây thừng chạy thấp hơn tâm vỏ một chút; vòng quay đầu ra ngoài cột đầu / cuối. */
const DAY_DY = 6;
const VONG_RA = 46;

export interface ChonManMo {
  ten: string;
  soMan: number;
  sao: () => readonly number[];
  chon(man: number): void;
  dong(): void;
}

export class ChonManCanh implements TroCanh {
  private trang: number;
  private lac: { man: number; t: number } | null = null;

  constructor(
    private readonly art: TroArt,
    private readonly m: ChonManMo,
  ) {
    this.trang = Math.floor((manMoCaoNhat(m.sao(), m.soMan) - 1) / MAN_MOI_TRANG);
  }

  private nut(i: number): { x: number; y: number } {
    const { hang, cot } = oNut(i);
    return { x: COT_X[cot], y: HANG_Y[hang] };
  }

  private get soNut(): number {
    return Math.min(MAN_MOI_TRANG, this.m.soMan - this.trang * MAN_MOI_TRANG);
  }

  /** Chấm trang + hai mũi tên: giữa đáy, dãn theo số trang. */
  private phanTrang(): { cham: { x: number; p: number }[]; trai: number; phai: number; y: number } {
    const n = soTrang(this.m.soMan);
    const buoc = 22;
    const x0 = 422 - ((n - 1) * buoc) / 2;
    const cham = Array.from({ length: n }, (_, p) => ({ x: x0 + p * buoc, p }));
    return { cham, trai: x0 - 34, phai: x0 + (n - 1) * buoc + 34, y: 369 };
  }

  ve(g: CanvasRenderingContext2D, t: number): void {
    const art = this.art;
    const sao = this.m.sao();
    const tong = sao.reduce((a, b) => a + b, 0);
    veDauMan(g, art, this.m.ten, String(tong));
    // sao nhỏ trên số ở ô điểm (tổng sao đã đạt)
    const [ox, oy, ow] = VI_TRI['o-diem'];
    veHinh(g, art.sao, taiTam(VI_TRI.sao, ox + ow / 2, oy + 33), { k: 0.9 });
    const n = this.soNut;
    // dây thừng nối các vỏ theo đường rắn
    g.save();
    g.lineCap = 'round';
    g.lineJoin = 'round';
    const duong = new Path2D();
    for (let i = 0; i < n; i++) {
      const p = this.nut(i);
      if (i === 0) duong.moveTo(p.x, p.y + DAY_DY);
      else if (i % NUT_MOI_HANG === 0) {
        const q = this.nut(i - 1);
        const ra = q.x > 400 ? q.x + VONG_RA : q.x - VONG_RA;
        duong.bezierCurveTo(ra, q.y + DAY_DY, ra, p.y + DAY_DY, p.x, p.y + DAY_DY);
      } else duong.lineTo(p.x, p.y + DAY_DY);
    }
    // dây thừng xoắn như mẫu: viền nâu, thân vàng rơm, vạch xoắn chéo sẫm
    g.strokeStyle = '#9C7040';
    g.lineWidth = 7.5;
    g.stroke(duong);
    g.strokeStyle = '#DDB97F';
    g.lineWidth = 5;
    g.stroke(duong);
    g.setLineDash([2.2, 3.2]);
    g.strokeStyle = '#B08249';
    g.lineWidth = 5;
    g.stroke(duong);
    g.restore();
    // vỏ sò, số, sao, khoá
    const cao = manMoCaoNhat(sao, this.m.soMan);
    for (let i = 0; i < n; i++) {
      const man = this.trang * MAN_MOI_TRANG + i + 1;
      const tt = trangThaiMan(sao, man);
      let { x, y } = this.nut(i);
      if (this.lac?.man === man && t - this.lac.t < 0.35) x += Math.sin((t - this.lac.t) * 60) * 3;
      const mo = tt.kind === 'mo';
      veHinh(g, mo ? art['vo-so'] : art['vo-so-khoa'], taiTam(VI_TRI['vo-so'], x, y));
      vietChu(g, String(man), x, y + 3, { size: 13, font: FONT_VIET, color: mo ? '#8A4E2B' : '#6E737A', maxW: 26 });
      const dat = mo ? tt.sao : 0;
      for (let s = 0; s < 3; s++) {
        const sx = x + (s - 1) * 14;
        const sy = y - 29 - (s === 1 ? 3 : 0);
        veHinh(g, art.sao, taiTam(VI_TRI.sao, sx, sy), { xam: s >= dat });
      }
      if (!mo) {
        const [, , kw, kh] = VI_TRI.khoa;
        veHinh(g, art.khoa, [x + 7, y - 0.5, kw, kh]);
      }
      if (man === cao) {
        const [, , tw, th] = VI_TRI['tieu-mac'];
        veHinh(g, art['tieu-mac'], [x - 72, y - 55 + Math.sin(t * 2.4) * 1.2, tw, th]);
      }
    }
    // phân trang
    const pt = this.phanTrang();
    if (pt.cham.length > 1) {
      // rãnh phân trang (viên kem viền nâu như mẫu) sau chấm và mũi tên
      const x0 = pt.trai - 4;
      const x1 = pt.phai + 4;
      g.beginPath();
      g.roundRect(x0, pt.y - 13, x1 - x0, 26, 13);
      g.fillStyle = 'rgba(251,243,227,.92)';
      g.fill();
      g.lineWidth = 1.6;
      g.strokeStyle = '#C9A06A';
      g.stroke();
      veHinh(g, art['trang-trai'], taiTam(VI_TRI['trang-trai'], pt.trai, pt.y), { alpha: this.trang > 0 ? 1 : 0.45 });
      veHinh(g, art['trang-phai'], taiTam(VI_TRI['trang-phai'], pt.phai, pt.y), { alpha: this.trang < pt.cham.length - 1 ? 1 : 0.45 });
      for (const c of pt.cham) {
        g.beginPath();
        g.arc(c.x, pt.y, 9, 0, Math.PI * 2);
        g.fillStyle = c.p === this.trang ? '#EBC98C' : '#FBF3E3';
        g.fill();
        g.lineWidth = 1.5;
        g.strokeStyle = '#C9A06A';
        g.stroke();
        vietChu(g, String(c.p + 1), c.x, pt.y + 1, { size: 11, font: FONT_VIET, color: '#8A5A3A', maxW: 16 });
      }
    }
  }

  cham(x: number, y: number, t: number): void {
    if (trungNutDong(x, y)) return this.m.dong();
    const pt = this.phanTrang();
    const so = pt.cham.length;
    if (so > 1 && Math.abs(y - pt.y) < 18) {
      if (Math.abs(x - pt.trai) < 18 && this.trang > 0) return void this.trang--;
      if (Math.abs(x - pt.phai) < 18 && this.trang < so - 1) return void this.trang++;
      const c = pt.cham.find((c) => Math.abs(x - c.x) < 11);
      if (c) return void (this.trang = c.p);
    }
    for (let i = 0; i < this.soNut; i++) {
      const p = this.nut(i);
      if (Math.hypot(x - p.x, y - (p.y - 6)) > 30) continue;
      const man = this.trang * MAN_MOI_TRANG + i + 1;
      if (trangThaiMan(this.m.sao(), man).kind === 'khoa') this.lac = { man, t };
      else this.m.chon(man);
      return;
    }
  }
}

/* ---------- Câu cá (R-TRO-4/6) ---------- */

/** Hình cá theo kiểu + hướng mặt trong ảnh mẫu (1 = nhìn sang phải), tâm ô chữ trên thân (tỉ lệ ô hình). */
const KIEU_CA: readonly { hinh: HinhTro & ('ca-1' | 'ca-2' | 'ca-3'); mat: 1 | -1; o: [number, number] }[] = [
  { hinh: 'ca-1', mat: 1, o: [0.54, 0.49] },
  { hinh: 'ca-2', mat: -1, o: [0.47, 0.44] },
  { hinh: 'ca-3', mat: 1, o: [0.55, 0.53] },
];
/** Cá hoảng (sai) trong ảnh mẫu nhìn sang trái. */
const MAT_CA_HOANG = -1;
const TOC_CHAY = 360;
const T_CAU_LEN = 0.5;
const T_HIEN = 0.3;
/** Phao + đầu cần (khung). */
const PHAO = { x: 626.5, y: 120 };
const DAU_CAN = { x: 634.5, y: 24 };

export interface CauCaMo {
  ten: string;
  man: number;
  cau: readonly CauTro[];
  /** hết ván (sau một nhịp để thấy cá cuối lên phao) */
  xong(kq: KetQuaVan): void;
  dong(): void;
}

export class CauCaCanh implements TroCanh {
  private readonly van: Van;
  private ca: CaBoi[] = [];
  /** lúc câu hiện tại bắt đầu (giây màn) */
  private tCau = 0;
  private chay = new Map<number, { t: number; x: number; y: number; huong: 1 | -1 }>();
  private len: { ca: CaBoi; t: number; x: number; y: number; huong: 1 | -1; chu: string } | null = null;
  private hetLuc = -1;
  private daBao = false;
  private sanSang = false;

  constructor(
    private readonly art: TroArt,
    private readonly m: CauCaMo,
    private readonly rand: () => number = Math.random,
  ) {
    this.van = new Van(m.cau);
    for (const c of m.cau) napChu(c.phuongAn.map((t) => t.han).join(''), FONT_HAN);
    napChu(m.cau.map((c) => c.hoi).join(''), FONT_VIET);
  }

  private moiCau(t: number): void {
    const c = this.van.hienTai;
    this.chay.clear();
    this.tCau = t;
    this.ca = c ? xepCa(c.phuongAn.length, this.m.man, this.rand) : [];
  }

  ve(g: CanvasRenderingContext2D, t: number): void {
    const art = this.art;
    this.tNow = t;
    if (!this.sanSang) {
      this.sanSang = true;
      this.moiCau(t);
    }
    const c = this.van.hienTai;
    // cần câu + dây + phao (phao nhấp nhô; giật khi cá lên)
    veHinh(g, art['can-cau'], VI_TRI['can-cau']);
    const giat = this.len ? Math.max(0, 1 - (t - this.len.t) / T_CAU_LEN) : 0;
    const py = PHAO.y + Math.sin(t * 2.2) * 2 - giat * 8;
    g.beginPath();
    g.moveTo(DAU_CAN.x, DAU_CAN.y);
    g.lineTo(PHAO.x, py - 10);
    g.lineWidth = 1;
    g.strokeStyle = 'rgba(90,110,120,.8)';
    g.stroke();
    veHinh(g, art.phao, taiTam(VI_TRI.phao, PHAO.x, py));
    // cá của câu đang hỏi
    const tc = t - this.tCau;
    const hien = Math.min(1, tc / T_HIEN);
    if (c && !this.len) {
      for (const ca of this.ca) {
        if (this.van.daBo.has(ca.phuongAn)) continue;
        const p = viTriCa(ca, tc);
        this.veCa(g, ca, p.x, p.y, p.huong, c.phuongAn[ca.phuongAn].han, { alpha: hien });
      }
    }
    // cá sai hoảng hốt bơi đi
    for (const [, s] of this.chay) {
      const x = s.x + s.huong * TOC_CHAY * (t - s.t);
      if (x < -150 || x > 1000) continue;
      const [, , w, h] = VI_TRI['ca-hoang'];
      veHinh(g, art['ca-hoang'], [x - w / 2, s.y - h / 2 + Math.sin((t - s.t) * 30) * 2, w, h], { lat: s.huong !== MAT_CA_HOANG });
    }
    // cá đúng bay lên phao
    if (this.len) {
      const k = Math.min(1, (t - this.len.t) / T_CAU_LEN);
      const e = 1 - (1 - k) * (1 - k);
      const x = this.len.x + (PHAO.x - this.len.x) * e;
      const y = this.len.y + (PHAO.y + 20 - this.len.y) * e;
      this.veCa(g, this.len.ca, x, y, this.len.huong, this.len.chu, { k: 1 - 0.6 * e, alpha: 1 - e * 0.8 });
      if (k >= 1) {
        this.len = null;
        if (!this.van.ketThuc) this.moiCau(t);
      }
    }
    // đầu màn: đề + mạng + điểm + nút đóng
    veDauMan(g, art, c ? c.hoi : '', `${this.van.daXong} / ${this.van.tong}`);
    const [hx, hy, hw, hh] = VI_TRI['luoi-cau'];
    for (let i = 0; i < 3; i++) veHinh(g, art['luoi-cau'], [hx + (i - 1) * 35.75, hy, hw, hh], { xam: i >= this.van.mang });
    // hết ván → báo sau một nhịp
    if (this.van.ketThuc && !this.len) {
      if (this.hetLuc < 0) this.hetLuc = t;
      if (!this.daBao && t - this.hetLuc > 0.7) {
        this.daBao = true;
        this.m.xong(this.van.ketQua());
      }
    }
  }

  private veCa(g: CanvasRenderingContext2D, ca: CaBoi, x: number, y: number, huong: 1 | -1, chu: string, o: { k?: number; alpha?: number }): void {
    const kieu = KIEU_CA[ca.kieu];
    const v = VI_TRI[kieu.hinh];
    const lat = huong !== kieu.mat;
    veHinh(g, this.art[kieu.hinh], taiTam(v, x, y), { lat, k: o.k, alpha: o.alpha });
    const k = o.k ?? 1;
    const fx = lat ? 1 - kieu.o[0] : kieu.o[0];
    const cx = x + (fx - 0.5) * v[2] * k;
    const cy = y + (kieu.o[1] - 0.5) * v[3] * k;
    g.save();
    if (o.alpha !== undefined) g.globalAlpha = o.alpha;
    vietChu(g, chu, cx, cy + 1, { size: 21 * k, font: FONT_HAN, color: '#5B3B26', maxW: 62 * k });
    g.restore();
  }

  /** Thử trên Console (`__hocXaTro.tra(true)`): chạm cá đúng / một cá sai còn bơi, như ngón tay. */
  thuTra(dung: boolean): void {
    const c = this.van.hienTai;
    const t = this.tNow;
    if (!c) return;
    const ca = this.ca.find((x) => !this.van.daBo.has(x.phuongAn) && (x.phuongAn === c.dung) === dung);
    if (!ca) return;
    const p = viTriCa(ca, t - this.tCau);
    this.cham(p.x, p.y, Math.max(t, this.tCau + T_HIEN));
  }

  private tNow = 0;

  cham(x: number, y: number, t: number): void {
    if (trungNutDong(x, y)) return this.m.dong();
    const c = this.van.hienTai;
    if (!c || this.len || t - this.tCau < T_HIEN) return;
    const tc = t - this.tCau;
    const i = caTaiDiem(this.ca, tc, x, y, this.van.daBo);
    if (i === null) return;
    const ca = this.ca[i];
    const p = viTriCa(ca, tc);
    const chu = c.phuongAn[ca.phuongAn].han;
    const kq = this.van.chon(ca.phuongAn);
    if (kq === 'dung') this.len = { ca, t, x: p.x, y: p.y, huong: p.huong, chu };
    else if (kq === 'sai') this.chay.set(ca.phuongAn, { t, x: p.x, y: p.y, huong: p.huong });
  }
}
