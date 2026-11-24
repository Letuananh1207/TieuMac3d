/**
 * Màn kéo thả **Đưa cá về hang** của trò từ vựng 2D (V-262 đợt 2) theo ảnh mẫu 2026-11-24.2
 * (`TroCungNgoc-dua-ca-ve-hang-ngang.png` — R-TRO-10) + phần vẽ dùng chung với Xâu chuỗi ngọc (`tuVungTroXau.ts`).
 * Hang, án xà cừ, nút mây là cảnh tĩnh trong nền của màn; cá, ngọc, mạng cắt từ ảnh mẫu (`ui/tro/troArt.ts`); chữ, nhãn, dây,
 * chỗ trống do code vẽ. Cùng tầng `main.ts` (ghép games + ui). V-263: "vút" nhấc cá, bong bóng vào hang (R-TRO-12), hiệu ứng
 * đúng / sai + chuyển câu (R-TRO-13), nhịp hết ván (R-TRO-14).
 */
import { HANG, NHAN_HANG, caHetLan, hangTaiDiem, viTriCaBoi } from './games/tuVungTro/duaCa';
import { nghiaNgan, type CauTro } from './games/tuVungTro/de';
import { Van, type KetQuaVan } from './games/tuVungTro/van';
import { MAU_CHU, trungNutDong, veDauMan } from './tuVungTroVe';
import { VI_TRI, type TroArt } from './ui/tro/troArt';
import { FONT_HAN, FONT_VIET, napChu, taiTam, veHinh, vietChu, type TroCanh } from './ui/tro/troCanvas';
import { KET_THUC, lacGoc, phongVao, PhanHoi } from './ui/tro/troHieuUng';
import type { TroTieng } from './ui/tro/troSound';

/** Ba ngọc hộ mệnh góc trên trái (như mẫu: cách nhau 41); ngọc vừa mất nảy (R-TRO-13). */
export function veMang(g: CanvasRenderingContext2D, art: TroArt, con: number, ph?: PhanHoi, t = 0): void {
  const [x, y, w, h] = VI_TRI['ngoc-mang'];
  for (let i = 0; i < 3; i++) veHinh(g, art['ngoc-mang'], [x + i * 41.5, y, w, h], { xam: i >= con, k: ph?.mangK(t, i) });
}

/** Viên nhãn kem viền nâu (màu bảng nhãn trong mẫu) vừa chữ, tâm (x, y). */
export function vienNhan(g: CanvasRenderingContext2D, text: string, x: number, y: number, o: { size: number; font: string; minW: number; h: number; mo?: boolean }): void {
  g.font = `700 ${o.size}px ${o.font}`;
  const w = Math.max(o.minW, g.measureText(text).width + 16);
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

export interface DuaCaMo {
  man: number;
  cau: readonly CauTro[];
  xong(kq: KetQuaVan): void;
  dong(): void;
  am(id: TroTieng): void;
}

export class DuaCaCanh implements TroCanh {
  readonly nen = 'nen-dua-ca' as const;
  private readonly van: Van;
  /** giây cá đã bơi trước đoạn đang chạy; lúc bắt đầu đoạn (`null` = đang bị giữ / chờ) */
  private sDa = 0;
  private tDoan: number | null = null;
  private giu: { x: number; y: number } | null = null;
  private veLai: { x: number; y: number; t: number } | null = null;
  private vaoHang: { k: number; x: number; y: number; t: number; chu: string } | null = null;
  private readonly ph = new PhanHoi();
  /** lúc cá hiện ra (phóng vào) */
  private tRa = 0;
  /** lúc thả sai hang (cá lắc) */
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

  /** Mất ngọc (sai hang / lỡ làn): rung đề, ngọc vừa mất nảy, tiếng sai. */
  private matNgoc(t: number): void {
    this.ph.sai(t, this.van.mang);
    this.m.am('sai');
  }

  ve(g: CanvasRenderingContext2D, t: number): void {
    const art = this.art;
    this.tNow = t;
    if (this.tDoan === null && !this.giu && !this.vaoHang && this.hetLuc < 0) this.caMoi(t);
    const c = this.van.hienTai;
    // nhãn nghĩa dưới cửa hang (hang đã loại mờ đi)
    if (c && !this.vaoHang)
      c.phuongAn.forEach((p, i) => {
        const n = NHAN_HANG[i];
        if (n) vienNhan(g, nghiaNgan(p.meaning), n.x, n.y, { size: 12.5, font: FONT_VIET, minW: 64, h: 24, mo: this.van.daBo.has(i) });
      });
    // cá lỡ: bơi hết làn → mất ngọc, quay lại đầu làn
    if (c && !this.giu && !this.vaoHang && caHetLan(this.soGiay(t), this.m.man)) {
      this.van.lo();
      this.matNgoc(t);
      if (!this.van.ketThuc) this.caMoi(t);
    }
    // gợi ý kéo (màn 1, cá đầu, chưa chạm): đường chấm + bàn tay
    if (c && this.m.man === 1 && this.van.daXong === 0 && this.van.mang === 3 && !this.giu && this.soGiay(t) < 4) {
      const p = this.viTriCa(t);
      g.save();
      g.setLineDash([5, 6]);
      g.lineWidth = 2;
      g.strokeStyle = 'rgba(255,255,255,.75)';
      g.beginPath();
      g.moveTo(p.x + 85, p.y);
      g.quadraticCurveTo(p.x + 160, p.y - 10, p.x + 200, p.y + 40);
      g.stroke();
      g.restore();
      const [, , w, h] = VI_TRI['ban-tay'];
      veHinh(g, art['ban-tay'], [p.x + 175, p.y + 20 + Math.sin(t * 4) * 4, w, h], { alpha: 0.9 });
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
    } else if (c) {
      const p = this.viTriCa(t);
      const pv = phongVao(t - this.tRa, this.ph.giam);
      this.veCa(g, p.x, p.y, c.tu.han, this.giu ? 1.06 : pv.k, pv.alpha, lacGoc(t - this.tSai, this.ph.giam));
    }
    veDauMan(g, art, this.vaoHang?.chu ?? c?.tu.han ?? '', `${this.van.daXong} / ${this.van.tong}`, { font: FONT_HAN, ph: this.ph, t });
    veMang(g, art, this.van.mang, this.ph, t);
    if (this.van.ketThuc && !this.vaoHang) {
      if (this.hetLuc < 0) this.hetLuc = t;
      if (!this.daBao && t - this.hetLuc >= (this.van.thua ? KET_THUC.choThua : KET_THUC.choThang)) {
        this.daBao = true;
        this.m.xong(this.van.ketQua());
      }
    }
  }

  private veCa(g: CanvasRenderingContext2D, x: number, y: number, chu: string, k: number, alpha: number, xoay = 0): void {
    const v = VI_TRI['ca-1'];
    veHinh(g, this.art['ca-1'], taiTam(v, x, y), { k, alpha, xoay });
    g.save();
    g.globalAlpha = alpha;
    if (xoay) {
      g.translate(x, y);
      g.rotate(xoay);
      g.translate(-x, -y);
    }
    vietChu(g, chu, x + 0.04 * v[2] * k, y - 0.01 * v[3] * k, { size: 21 * k, font: FONT_HAN, color: '#5B3B26', maxW: 62 * k });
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
    if (trungNutDong(x, y)) return this.m.dong();
    if (!this.van.hienTai || this.vaoHang) return;
    const p = this.viTriCa(t);
    if (((x - p.x) / 85) ** 2 + ((y - p.y) / 52) ** 2 > 1) return;
    this.sDa = this.soGiay(t);
    this.tDoan = null;
    this.giu = { x: p.x, y: p.y };
    this.m.am('vut');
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
        this.m.am('bong');
        this.m.am('dung');
        return;
      }
      if (kq === 'sai') {
        this.matNgoc(t);
        this.tSai = t;
      }
    }
    // sai hang / thả giữa nước → cá quay về làn, bơi tiếp
    this.veLai = { x: tu.x, y: tu.y, t };
    this.tDoan = t;
  }
}
