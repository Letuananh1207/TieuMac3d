/**
 * Màn **Câu cá** của trò từ vựng 2D (R-TRO-4/6) theo ảnh mẫu v2 2026-11-24.9 (`TroCungNgoc-cau-ca-v2-ngang.png`, nền sạch .10):
 * biển sâu, Tiểu Mặc ngồi thuyền thúng mép trái (sprite 4 tư thế — R-TRO-17), dây câu từ đầu cần xuống phao + lưỡi câu; chạm cá →
 * dây vụt tới cá đó (như trò mẫu `docs/tham_khao/tro-mau-hieu-ung-am.md`), đúng → cá kéo lên thuyền. HUD riêng (ván thuyền, lưỡi câu —
 * `ui/tro/troHud.ts`). Âm thanh / hiệu ứng / nhịp hết ván như V-263 (R-TRO-12/13/14). Cùng tầng `main.ts` (ghép lớp).
 */
import { caTaiDiem, viTriCa, xepCa, type CaBoi } from './games/tuVungTro/cauCa';
import { nghiaNgan, type CauTro } from './games/tuVungTro/de';
import { TuThe } from './games/tuVungTro/tuThe';
import { Van, type KetQuaVan } from './games/tuVungTro/van';
import { VI_TRI, type TroArt } from './ui/tro/troArt';
import { FONT_HAN, FONT_VIET, napChu, taiTam, veHinh, vietChu, type TroCanh } from './ui/tro/troCanvas';
import { KET_THUC, lacGoc, moRa, phongVao, PhanHoi } from './ui/tro/troHieuUng';
import { HUD, trungDong, veHud, veTieuMac } from './ui/tro/troHud';
import type { AmTro } from './ui/tro/troBoAm';

/** Hình cá v2 + hướng mặt trong ảnh mẫu (1 = nhìn sang phải) + tâm ô chữ trên thân (tỉ lệ hình). */
const KIEU_CA = [
  { hinh: 'cc-ca-1', mat: 1, o: [0.53, 0.5] },
  { hinh: 'cc-ca-2', mat: 1, o: [0.51, 0.5] },
  { hinh: 'cc-ca-3', mat: -1, o: [0.48, 0.47] },
] as const;
/** Cá vẽ to hơn mẫu một chút: ô chữ đủ 2 chữ Hán ≥ 18 px trên màn 844 × 390. */
const K_CA = 1.25;
const TOC_CHAY = 360;
const T_CAU_LEN = 0.55;
const T_HIEN = 0.3;
/** Dây vụt tới cá (s); dây sai giữ trên cá rồi thu về. */
const T_VUT = 0.14;
const T_DAY_SAI = 0.4;
/** Thuyền: giữa đáy thuyền trên mặt nước (như mẫu), phao + lưỡi câu so với đầu cần. */
const THUYEN = { x: 158.5, y: 141 };
const MAT_NUOC = 121;

export interface CauCaMo {
  ten: string;
  man: number;
  cau: readonly CauTro[];
  /** hết ván (sau một nhịp để thấy cá cuối lên thuyền) */
  xong(kq: KetQuaVan): void;
  dong(): void;
  am(id: AmTro): void;
}

type CaVe = { ca: CaBoi; x: number; y: number; huong: 1 | -1; chu: string };

export class CauCaCanh implements TroCanh {
  readonly nen = 'cc-nen' as const;
  private readonly hud = HUD.cc;
  private readonly van: Van;
  /** Câu đã xong / tổng câu của ván (hộp "Rời ván?" — thiết kế 2026-12-02.2). */
  tienDo(): [number, number] {
    return [this.van.daXong, this.van.tong];
  }
  private ca: CaBoi[] = [];
  private tCau = 0;
  private chay = new Map<number, { t: number; x: number; y: number; huong: 1 | -1; kieu: number }>();
  /** cá đúng đang được kéo lên; [hoi] = đề câu đó (giữ tới khi câu mới ra) */
  private len: (CaVe & { t: number; hoi: string }) | null = null;
  /** dây vừa vụt tới cá sai */
  private daySai: { t: number; x: number; y: number } | null = null;
  private cu: { t: number; ca: CaVe[] } | null = null;
  private readonly ph = new PhanHoi();
  private readonly tt = new TuThe();
  private hetLuc = -1;
  private daBao = false;
  private sanSang = false;
  private tNow = 0;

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
    this.ph.doiCau(t);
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
    // Tiểu Mặc trên thuyền (nhấp nhô theo sóng) + dây câu
    const song = this.ph.giam ? 0 : Math.sin(t * 1.7) * 1.6;
    const tm = veTieuMac(g, art, 'cc', this.tt.ma(t), THUYEN.x, THUYEN.y + song);
    const can = tm.can ?? [THUYEN.x + 75, 40];
    this.veDay(g, t, can);
    // cá của câu đang hỏi
    const tc = t - this.tCau;
    const pv = phongVao(tc, this.ph.giam);
    if (c && !this.len) {
      for (const ca of this.ca) {
        if (this.van.daBo.has(ca.phuongAn)) continue;
        const p = viTriCa(ca, tc);
        this.veCa(g, ca.kieu, p.x, p.y, p.huong, c.phuongAn[ca.phuongAn].han, pv);
      }
    }
    const mr = this.cu ? moRa(t - this.cu.t, this.ph.giam) : null;
    if (this.cu && mr) for (const v of this.cu.ca) this.veCa(g, v.ca.kieu, v.x, v.y, v.huong, v.chu, mr);
    else this.cu = null;
    // cá sai hoảng hốt bơi đi (mất chữ)
    for (const [, s] of this.chay) {
      const x = s.x + s.huong * TOC_CHAY * (t - s.t);
      if (x < -150 || x > 1000) continue;
      this.veCa(g, s.kieu, x, s.y + Math.sin((t - s.t) * 30) * 2, s.huong, '', { xoay: lacGoc(t - s.t, this.ph.giam) });
    }
    // cá đúng bị kéo lên thuyền
    if (this.len) {
      const k = Math.min(1, (t - this.len.t) / T_CAU_LEN);
      const e = 1 - (1 - k) * (1 - k);
      const p = this.viTriLen(t, can);
      this.veCa(g, this.len.ca.kieu, p.x, p.y, this.len.huong, this.len.chu, { k: 1 - 0.55 * e, alpha: 1 - e * 0.85 });
      if (k >= 1) {
        this.len = null;
        if (!this.van.ketThuc) this.moiCau(t);
      }
    }
    veHud(g, art, this.hud, { de: this.len?.hoi ?? c?.hoi ?? '', diem: `${this.van.daXong} / ${this.van.tong}`, mang: this.van.mang, ph: this.ph, t });
    // hết ván → báo sau nhịp (R-TRO-14)
    if (this.van.ketThuc && !this.len) {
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

  /** Cá đúng: từ chỗ bị móc bay về mép thuyền dưới đầu cần. */
  private viTriLen(t: number, can: readonly [number, number]): { x: number; y: number } {
    const l = this.len;
    if (!l) return { x: 0, y: 0 };
    const e = 1 - (1 - Math.min(1, (t - l.t) / T_CAU_LEN)) ** 2;
    return { x: l.x + (can[0] - l.x) * e, y: l.y + (MAT_NUOC - 6 - l.y) * e };
  }

  /** Dây câu: đầu cần → phao trên mặt nước → lưỡi câu; vừa chạm cá → dây vụt thẳng tới cá đó. */
  private veDay(g: CanvasRenderingContext2D, t: number, can: readonly [number, number]): void {
    const [cx, cy] = can;
    let toi: { x: number; y: number; k: number } | null = null;
    if (this.len) toi = { ...this.viTriLen(t, can), k: Math.min(1, (t - this.len.t) / T_VUT) };
    else if (this.daySai && t - this.daySai.t < T_DAY_SAI) {
      const dt = t - this.daySai.t;
      toi = { x: this.daySai.x, y: this.daySai.y, k: Math.min(1, dt / T_VUT, (T_DAY_SAI - dt) / 0.12) };
    }
    const phao = { x: cx + 20, y: MAT_NUOC + 2 + (this.ph.giam ? 0 : Math.sin(t * 2.2) * 1.5) };
    g.save();
    g.lineCap = 'round';
    g.strokeStyle = 'rgba(70,80,86,.85)';
    g.lineWidth = 1.1;
    g.beginPath();
    g.moveTo(cx, cy);
    if (toi) {
      // từ chỗ thả câu tới cá (k: 0 → 1 lúc vụt)
      const hx = phao.x + (toi.x - phao.x) * toi.k;
      const hy = phao.y + 60 + (toi.y - phao.y - 60) * toi.k;
      g.quadraticCurveTo((cx + hx) / 2, Math.min(cy, hy) + 10, hx, hy);
      g.stroke();
      g.restore();
      return;
    }
    g.quadraticCurveTo(cx + 12, (cy + phao.y) / 2, phao.x, phao.y - 6);
    g.stroke();
    // phao + dây dưới nước + lưỡi câu
    g.beginPath();
    g.moveTo(phao.x, phao.y);
    g.lineTo(phao.x + 9, phao.y + 60);
    g.strokeStyle = 'rgba(70,80,86,.55)';
    g.stroke();
    g.beginPath();
    g.arc(phao.x + 6, phao.y + 60, 3, 0, Math.PI);
    g.strokeStyle = 'rgba(90,96,100,.8)';
    g.lineWidth = 1.4;
    g.stroke();
    g.restore();
    veHinh(g, this.art['cc-phao'], taiTam(VI_TRI['cc-phao'], phao.x, phao.y - 3));
  }

  /** Cá kiểu [kieu] tâm (x, y) nhìn về [huong], ô chữ [chu] (trống → cá hoảng không chữ). */
  private veCa(g: CanvasRenderingContext2D, kieu: number, x: number, y: number, huong: 1 | -1, chu: string, o: { k?: number; alpha?: number; xoay?: number }): void {
    const kc = KIEU_CA[kieu % KIEU_CA.length];
    const v = VI_TRI[kc.hinh];
    const lat = huong !== kc.mat;
    const k = (o.k ?? 1) * K_CA;
    veHinh(g, this.art[kc.hinh], taiTam(v, x, y), { lat, k, alpha: o.alpha, xoay: o.xoay });
    if (!chu) return;
    const fx = lat ? 1 - kc.o[0] : kc.o[0];
    const cx = x + (fx - 0.5) * v[2] * k;
    const cy = y + (kc.o[1] - 0.5) * v[3] * k;
    g.save();
    if (o.alpha !== undefined) g.globalAlpha = o.alpha;
    // ô chữ in trên thân cá: phủ viên kem vừa chữ (chữ dài hơn ô in sẵn)
    const size = 19 * k / K_CA;
    g.font = `700 ${size}px ${FONT_HAN}`;
    const w = Math.max(44 * k / K_CA, g.measureText(chu).width + 12 * k / K_CA);
    const h = 23 * k / K_CA;
    g.beginPath();
    g.roundRect(cx - w / 2, cy - h / 2, w, h, h / 2);
    g.fillStyle = '#FBF1DC';
    g.fill();
    g.lineWidth = 1.2;
    g.strokeStyle = 'rgba(150,110,70,.75)';
    g.stroke();
    vietChu(g, chu, cx, cy + 1, { size, font: FONT_HAN, color: '#5B3B26', maxW: 84 * k / K_CA });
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

  cham(x: number, y: number, t: number): void {
    if (trungDong(this.hud, x, y)) return this.m.dong();
    const c = this.van.hienTai;
    if (!c || this.len || t - this.tCau < T_HIEN) return;
    const tc = t - this.tCau;
    const i = caTaiDiem(this.ca, tc, x, y, this.van.daBo);
    if (i === null) return;
    const ca = this.ca[i];
    const p = viTriCa(ca, tc);
    const chu = c.phuongAn[ca.phuongAn].han;
    const con = this.ca.filter((x) => x !== ca && !this.van.daBo.has(x.phuongAn));
    const kq = this.van.chon(ca.phuongAn);
    this.m.am('vut');
    if (kq === 'dung') {
      this.len = { ca, t, x: p.x, y: p.y, huong: p.huong, chu, hoi: c.hoi };
      this.cu = { t, ca: con.map((x) => ({ ca: x, ...viTriCa(x, tc), chu: c.phuongAn[x.phuongAn].han })) };
      this.ph.dung(t, c.tu.pinyin, nghiaNgan(c.tu.meaning));
      this.tt.ketQua(t, true);
      this.m.am('can');
      this.m.am('nuoc');
      this.m.am('dung');
    } else if (kq === 'sai') {
      this.chay.set(ca.phuongAn, { t, x: p.x, y: p.y, huong: p.huong, kieu: ca.kieu });
      this.daySai = { t, x: p.x, y: p.y };
      this.ph.sai(t, this.van.mang);
      this.tt.ketQua(t, false);
      this.m.am('hoang');
      this.m.am('sai');
    }
  }
}
