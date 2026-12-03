/**
 * Màn kéo thả **Đưa cá về hang** của trò từ vựng 2D (R-TRO-10) theo ảnh mẫu v2 2026-11-24.9 (`TroCungNgoc-dua-ca-ve-hang-v2-ngang.png`,
 * nền sạch .10): rạn san hô tối, 3 hang đá + bảng trống là cảnh tĩnh trong nền (code viết nghĩa lên bảng); cá nhỏ + bong bóng chữ cắt
 * từ ảnh mẫu; **Tiểu Mặc bơi cầm đèn lồng theo cá** (chỉ hình — luật kéo thả giữ nguyên), 4 tư thế (R-TRO-17): chờ · dẫn đèn khi đang
 * giữ cá · vui / buồn theo kết quả. HUD riêng (biểu ngữ đèn lồng, mạng đèn lồng — `ui/tro/troHud.ts`). V-263: "vút" nhấc cá, bong bóng
 * vào hang (R-TRO-12), hiệu ứng đúng / sai + chuyển câu (R-TRO-13), nhịp hết ván (R-TRO-14). Cùng tầng `main.ts` (ghép games + ui).
 * `vienNhan` dùng chung với Xâu chuỗi ngọc.
 */
import { HANG, NHAN_HANG, caHetLan, hangTaiDiem, viTriCaBoi } from './games/tuVungTro/duaCa';
import { nghiaNgan, type CauTro } from './games/tuVungTro/de';
import { TuThe } from './games/tuVungTro/tuThe';
import { Van, type KetQuaVan } from './games/tuVungTro/van';
import { MAU_CHU } from './tuVungTroVe';
import { VI_TRI, type TroArt } from './ui/tro/troArt';
import { FONT_HAN, FONT_VIET, napChu, veHinh, vietChu, type TroCanh } from './ui/tro/troCanvas';
import { KET_THUC, lacGoc, phongVao, PhanHoi } from './ui/tro/troHieuUng';
import { HUD, trungDong, veHud, veTieuMac } from './ui/tro/troHud';
import type { AmTro } from './ui/tro/troBoAm';

/** Viên nhãn kem viền nâu (màu bảng nhãn trong mẫu) vừa chữ, tâm (x, y). */
export function vienNhan(g: CanvasRenderingContext2D, text: string, x: number, y: number, o: { size: number; font: string; minW: number; h: number; mo?: boolean; maxW?: number }): void {
  g.font = `700 ${o.size}px ${o.font}`;
  const w = Math.min(o.maxW ?? Infinity, Math.max(o.minW, g.measureText(text).width + 16));
  g.save();
  if (o.mo) g.globalAlpha = 0.4;
  g.beginPath();
  g.roundRect(x - w / 2, y - o.h / 2, w, o.h, o.h / 2.4);
  g.fillStyle = '#FBF4E4';
  g.fill();
  g.lineWidth = 1.6;
  g.strokeStyle = '#B98A5A';
  g.stroke();
  vietChu(g, text, x, y + 1, { size: o.size, font: o.font, color: MAU_CHU, maxW: w - 8 });
  g.restore();
}

/* ---------- Đưa cá về hang (R-TRO-10) ---------- */

const T_VAO_HANG = 0.6;
const T_VE_LAI = 0.3;
/** Cá + bong bóng chữ (như mẫu: bong bóng trên phải cá), phóng hơn mẫu cho chữ ≥ 18 px. */
const K_CA = 1.15;
const BONG = { dx: 19, dy: -41 };
/** Tiểu Mặc theo cá: tóc cách cá như mẫu (đèn lồng ngay trước cá), giới hạn vùng bơi, tốc độ bám (1/s). */
const TM_LECH = { x: -94, y: -76 };
const TM_VUNG = { x0: 48, x1: 640, y0: 70, y1: 150 };
const TM_BAM = 3;

export interface DuaCaMo {
  man: number;
  cau: readonly CauTro[];
  xong(kq: KetQuaVan): void;
  dong(): void;
  am(id: AmTro): void;
}

export class DuaCaCanh implements TroCanh {
  readonly nen = 'dc-nen' as const;
  private readonly hud = HUD.dc;
  private readonly van: Van;
  /** Câu đã xong / tổng câu của ván (hộp "Rời ván?" — thiết kế 2026-12-02.2). */
  tienDo(): [number, number] {
    return [this.van.daXong, this.van.tong];
  }
  /** giây cá đã bơi trước đoạn đang chạy; lúc bắt đầu đoạn (`null` = đang bị giữ / chờ) */
  private sDa = 0;
  private tDoan: number | null = null;
  private giu: { x: number; y: number } | null = null;
  private veLai: { x: number; y: number; t: number } | null = null;
  private vaoHang: { k: number; x: number; y: number; t: number; chu: string } | null = null;
  private readonly ph = new PhanHoi();
  private readonly tt = new TuThe();
  /** chỗ Tiểu Mặc (tóc) — bám theo cá */
  private tm = { x: 267, y: 142, t: -1 };
  private tRa = 0;
  private tSai = -99;
  private hetLuc = -1;
  private daBao = false;
  private tNow = 0;

  constructor(
    private readonly art: TroArt,
    private readonly m: DuaCaMo,
  ) {
    this.van = new Van(m.cau);
    napChu(m.cau.map((c) => c.tu.han).join(''), FONT_HAN);
    napChu(m.cau.flatMap((c) => c.phuongAn.map((t) => t.meaning)).join(''), FONT_VIET);
  }

  private soGiay(t: number): number {
    return this.sDa + (this.tDoan === null ? 0 : t - this.tDoan);
  }

  private viTriCa(t: number): { x: number; y: number } {
    if (this.giu) return this.giu;
    const p = viTriCaBoi(this.soGiay(t), this.m.man);
    if (this.veLai) {
      const k = Math.min(1, (t - this.veLai.t) / T_VE_LAI);
      if (k >= 1) this.veLai = null;
      else return { x: this.veLai.x + (p.x - this.veLai.x) * k, y: this.veLai.y + (p.y - this.veLai.y) * k };
    }
    return p;
  }

  private caMoi(t: number): void {
    this.sDa = 0;
    this.tDoan = t;
    this.tRa = t;
    this.giu = null;
    this.veLai = null;
  }

  /** Mất đèn (sai hang / lỡ làn): rung đề, đèn vừa tắt nảy, tiếng sai, Tiểu Mặc buồn. */
  private matDen(t: number, tieng: 'dap' | 'lo'): void {
    this.ph.sai(t, this.van.mang);
    this.tt.ketQua(t, false, false);
    this.m.am(tieng);
    this.m.am('sai');
  }

  /** Tiểu Mặc bơi theo cá (bám mượt, đứng yên khi đồng hồ màn dừng). */
  private veTieuMac(g: CanvasRenderingContext2D, t: number, ca: { x: number; y: number } | null): void {
    const dt = this.tm.t < 0 ? 0 : Math.max(0, t - this.tm.t);
    this.tm.t = t;
    if (ca) {
      const tx = Math.min(TM_VUNG.x1, Math.max(TM_VUNG.x0, ca.x + TM_LECH.x));
      const ty = Math.min(TM_VUNG.y1, Math.max(TM_VUNG.y0, ca.y + TM_LECH.y));
      const k = 1 - Math.exp(-TM_BAM * dt);
      this.tm.x += (tx - this.tm.x) * k;
      this.tm.y += (ty - this.tm.y) * k;
    }
    const boi = this.ph.giam ? 0 : Math.sin(t * 2.1) * 2.5;
    veTieuMac(g, this.art, 'dc', this.tt.ma(t), this.tm.x, this.tm.y + boi, { xoay: this.ph.giam ? 0 : Math.sin(t * 1.3) * 0.03 });
  }

  ve(g: CanvasRenderingContext2D, t: number): void {
    const art = this.art;
    this.tNow = t;
    if (this.tDoan === null && !this.giu && !this.vaoHang && this.hetLuc < 0) this.caMoi(t);
    const c = this.van.hienTai;
    // cá lỡ: bơi hết làn → mất đèn, quay lại đầu làn
    if (c && !this.giu && !this.vaoHang && caHetLan(this.soGiay(t), this.m.man)) {
      this.van.lo();
      this.matDen(t, 'lo');
      if (!this.van.ketThuc) this.caMoi(t);
    }
    const caNay = this.vaoHang ? null : c ? this.viTriCa(t) : null;
    this.veTieuMac(g, t, caNay);
    // nghĩa trên bảng trống của hang (hang đã loại mờ đi)
    if (c && !this.vaoHang)
      c.phuongAn.forEach((p, i) => {
        const n = NHAN_HANG[i];
        if (n) vienNhan(g, nghiaNgan(p.meaning), n.x, n.y, { size: 13, font: FONT_VIET, minW: 58, h: 23, mo: this.van.daBo.has(i), maxW: 170 });
      });
    // gợi ý kéo (màn 1, cá đầu, chưa chạm): đường chấm + bàn tay
    if (caNay && this.m.man === 1 && this.van.daXong === 0 && this.van.mang === 3 && !this.giu && this.soGiay(t) < 4) {
      const h = HANG[0];
      g.save();
      g.setLineDash([5, 6]);
      g.lineWidth = 2;
      g.strokeStyle = 'rgba(255,255,255,.75)';
      g.beginPath();
      const ex = Math.max(h.x, caNay.x + 60);
      g.moveTo(caNay.x + 30, caNay.y + 10);
      g.quadraticCurveTo(caNay.x + 90, caNay.y + 40, ex, h.y + 4);
      g.stroke();
      g.restore();
      // bàn tay ở cuối đường (miệng hang) — không che bảng nghĩa
      const [, , w, hh] = VI_TRI['ban-tay'];
      veHinh(g, art['ban-tay'], [ex - 8, h.y + 2 + Math.sin(t * 4) * 4, w, hh], { alpha: 0.9 });
    }
    // cá mang chữ
    if (this.vaoHang) {
      const v = this.vaoHang;
      const k = Math.min(1, (t - v.t) / T_VAO_HANG);
      const h = HANG[v.k];
      this.veCa(g, v.x + (h.x - v.x) * k, v.y + (h.y - v.y) * k, v.chu, 1 - 0.7 * k, 1 - k);
      if (k >= 1) {
        this.vaoHang = null;
        if (!this.van.ketThuc) {
          this.caMoi(t);
          this.ph.doiCau(t);
        }
      }
    } else if (c && caNay) {
      const pv = phongVao(t - this.tRa, this.ph.giam);
      this.veCa(g, caNay.x, caNay.y, c.tu.han, this.giu ? 1.06 : pv.k, pv.alpha, lacGoc(t - this.tSai, this.ph.giam));
    }
    veHud(g, art, this.hud, { de: this.vaoHang?.chu ?? c?.tu.han ?? '', diem: `${this.van.daXong} / ${this.van.tong}`, mang: this.van.mang, font: FONT_HAN, size: 26, ph: this.ph, t });
    if (this.van.ketThuc && !this.vaoHang) {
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

  /** Cá nhỏ tâm (x, y) + bong bóng chữ Hán trên phải (như mẫu). */
  private veCa(g: CanvasRenderingContext2D, x: number, y: number, chu: string, k: number, alpha: number, xoay = 0): void {
    const kk = k * K_CA;
    const vc = VI_TRI['dc-ca'];
    const vb = VI_TRI['dc-bong'];
    g.save();
    g.globalAlpha = alpha;
    if (xoay) {
      g.translate(x, y);
      g.rotate(xoay);
      g.translate(-x, -y);
    }
    veHinh(g, this.art['dc-ca'], [x - vc[2] / 2, y - vc[3] / 2, vc[2], vc[3]], { k: kk });
    const bx = x + BONG.dx * kk;
    const by = y + BONG.dy * kk;
    // bong bóng giãn ngang theo chữ (đuôi giữ trái dưới)
    g.font = `700 ${20 * k}px ${FONT_HAN}`;
    const sx = Math.max(1, (g.measureText(chu).width + 26 * k) / (vb[2] * kk));
    g.translate(bx - (vb[2] * kk) / 2, by);
    g.scale(sx, 1);
    g.translate(-(bx - (vb[2] * kk) / 2), -by);
    veHinh(g, this.art['dc-bong'], [bx - vb[2] / 2, by - vb[3] / 2, vb[2], vb[3]], { k: kk });
    g.restore();
    g.save();
    g.globalAlpha = alpha;
    const tx = bx - (vb[2] * kk) / 2 + (vb[2] * kk * sx) / 2;
    vietChu(g, chu, tx, by - 3 * kk, { size: 20 * k, font: FONT_HAN, color: '#5B3B26', maxW: 160 });
    g.restore();
  }

  /** Thử trên Console (`__hocXaTro.tra(true)`): thả cá vào hang đúng / một hang sai còn mở. */
  thuTra(dung: boolean): void {
    const c = this.van.hienTai;
    if (!c || this.vaoHang) return;
    const k = dung ? c.dung : c.phuongAn.findIndex((_, i) => i !== c.dung && !this.van.daBo.has(i));
    if (k < 0) return;
    const p = this.viTriCa(this.tNow);
    this.cham(p.x, p.y, this.tNow);
    this.tha(HANG[k].x, HANG[k].y, this.tNow);
  }

  cham(x: number, y: number, t: number): void {
    if (trungDong(this.hud, x, y)) return this.m.dong();
    if (!this.van.hienTai || this.vaoHang) return;
    const p = this.viTriCa(t);
    // vùng chạm: cá + bong bóng chữ
    if (((x - p.x - 12) / 62) ** 2 + ((y - p.y + 20) / 48) ** 2 > 1) return;
    this.sDa = this.soGiay(t);
    this.tDoan = null;
    this.giu = { x: p.x, y: p.y };
    this.tt.batDau(t);
    this.m.am('nhac');
  }

  keo(x: number, y: number): void {
    if (this.giu) this.giu = { x, y };
  }

  tha(x: number, y: number, t: number): void {
    const c = this.van.hienTai;
    if (!this.giu || !c) return;
    const k = hangTaiDiem(x, y);
    const tu = { x: this.giu.x, y: this.giu.y };
    this.giu = null;
    if (k !== null && !this.van.daBo.has(k)) {
      const kq = this.van.chon(k);
      if (kq === 'dung') {
        this.vaoHang = { k, x: tu.x, y: tu.y, t, chu: c.tu.han };
        this.tDoan = null;
        this.ph.dung(t, c.tu.pinyin, nghiaNgan(c.tu.meaning));
        this.tt.ketQua(t, true, false);
        this.m.am('bong');
        this.m.am('dung');
        return;
      }
      if (kq === 'sai') {
        this.matDen(t, 'dap');
        this.tSai = t;
      }
    } else {
      this.tt.thoi();
      this.m.am('nuoc');
    }
    // sai hang / thả giữa nước → cá quay về làn, bơi tiếp
    this.veLai = { x: tu.x, y: tu.y, t };
    this.tDoan = t;
  }
}
