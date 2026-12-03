/**
 * Cua về vỏ (R-TRO-10, V-325): ghép đôi tính giờ kiểu Match Madness — 4 cua ký cư (chữ Hán) cột trái, 4 vỏ ốc (nghĩa ngắn / pinyin)
 * cột phải; ghép đúng → chỗ trống nạp cặp kế; thuỷ triều là đồng hồ (đầy → "Sóng tràn": combo về 0, vỏ xáo chỗ — không thua).
 * Ván = 12 từ của bài (R-TRO-4), sao theo % cua đúng lần đầu. Không ôn lại từ. Thuần, không DOM.
 */
import type { Tu } from '../../zones/tuVung/tu';
import { LUOT_VAN, saoTheoTiLe } from './bai';
import { nghiaNgan, xao } from './de';
import type { KetQuaVan } from './van';

/** Số cua / vỏ tối đa trên bàn. */
export const SO_O = 4;
/** Lượt (chỉ số 0) từ chừng này trở đi vỏ ghi pinyin (nửa sau ván khó hơn — R-TRO-10). */
export const LUOT_PINYIN = LUOT_VAN / 2;

/** Thuỷ triều (R-TRO-10): giây từ cạn tới đầy ở đầu / cuối ván, phạt sai (giây), hạ khi đúng, mức sau Sóng tràn. */
export const TRIEU = { dau: 30, cuoi: 16, saiGiay: 3, dungHa: 0.08, sauTran: 0.15 } as const;

export type KieuVo = 'nghia' | 'pinyin';

/** Một cặp của ván: từ + nhãn trên vỏ. */
export interface CapCua {
  tu: Tu;
  kieu: KieuVo;
  nhan: string;
}

/** Nhãn vỏ của lượt [luot] (chỉ số 0): nửa đầu nghĩa ngắn, nửa sau pinyin (từ thiếu pinyin → nghĩa). */
export function nhanVo(tu: Tu, luot: number): { kieu: KieuVo; nhan: string } {
  if (luot >= LUOT_PINYIN && tu.pinyin) return { kieu: 'pinyin', nhan: tu.pinyin };
  return { kieu: 'nghia', nhan: nghiaNgan(tu.meaning) };
}

/** Giây để nước từ cạn tới đầy khi đã ghép [daXong] / [tong] cặp — nhanh dần (nhịp tăng). */
export function giayTrieu(daXong: number, tong: number): number {
  const k = tong > 0 ? Math.min(1, Math.max(0, daXong / tong)) : 0;
  return TRIEU.dau - (TRIEU.dau - TRIEU.cuoi) * k;
}

export type KetQuaGhep =
  | { kq: 'dung'; cap: number; voCu: number }
  | { kq: 'sai'; cap: number; voDung: number | null }
  | { kq: 'bo-qua' };

export class VanCua {
  readonly cap: readonly CapCua[];
  /** cặp (chỉ số trong `cap`) của cua ở từng ô trái; `null` = trống */
  readonly cua: (number | null)[] = Array(SO_O).fill(null);
  /** cặp của vỏ ở từng ô phải */
  readonly vo: (number | null)[] = Array(SO_O).fill(null);
  /** mức nước 0…1 */
  nuoc = 0;
  /** số lần Sóng tràn */
  soTran = 0;
  private ke = 0;
  private xong = 0;
  private readonly sai = new Set<number>();
  private readonly saiIds: string[] = [];

  constructor(
    tu: readonly Tu[],
    private readonly rand: () => number,
  ) {
    this.cap = tu.map((t, i) => ({ tu: t, ...nhanVo(t, i) }));
    const dau = Math.min(SO_O, this.cap.length);
    const vo = xao([...Array(dau).keys()], rand);
    for (let i = 0; i < dau; i++) {
      this.cua[i] = i;
      this.vo[i] = vo[i];
    }
    this.ke = dau;
  }

  get daXong(): number {
    return this.xong;
  }

  get tong(): number {
    return this.cap.length;
  }

  get ketThuc(): boolean {
    return this.xong >= this.cap.length;
  }

  /** Cua của cặp [c] đã sai ít nhất một lần? */
  daSai(c: number): boolean {
    return this.sai.has(c);
  }

  /** Ô vỏ đang mang nhãn trùng nhãn cua ở ô [o] (vỏ đúng — nháy xanh khi sai). */
  voDungCua(o: number): number | null {
    const c = this.cua[o];
    if (c === null || c === undefined) return null;
    const nhan = this.cap[c].nhan;
    const i = this.vo.findIndex((v) => v !== null && this.cap[v].nhan === nhan);
    return i < 0 ? null : i;
  }

  /**
   * Thả cua ô [oCua] vào vỏ ô [oVo]. Đúng (nhãn vỏ = nhãn cua) → hai ô trống được nạp cặp kế ngay (vỏ mới có thể đổi chỗ với một vỏ
   * khác), nước hạ; sai → cua đó mất "đúng lần đầu", nước dâng thêm `TRIEU.saiGiay`.
   */
  ghep(oCua: number, oVo: number): KetQuaGhep {
    const c = this.cua[oCua];
    const v = this.vo[oVo];
    if (c === null || v === null || c === undefined || v === undefined) return { kq: 'bo-qua' };
    if (this.cap[c].nhan !== this.cap[v].nhan) {
      if (!this.sai.has(c)) {
        this.sai.add(c);
        this.saiIds.push(this.cap[c].tu.id);
      }
      this.nuoc = Math.min(1, this.nuoc + TRIEU.saiGiay / giayTrieu(this.xong, this.tong));
      return { kq: 'sai', cap: c, voDung: this.voDungCua(oCua) };
    }
    this.xong++;
    this.nuoc = Math.max(0, this.nuoc - TRIEU.dungHa);
    // vỏ ghép là của cặp v; cặp c còn vỏ riêng trên bàn (nhãn trùng) → vỏ đó về với cua mang cặp v (cùng nhãn — vẫn ghép được)
    this.cua[oCua] = null;
    this.vo[oVo] = null;
    if (c !== v) {
      const oCuaV = this.cua.indexOf(v);
      if (oCuaV >= 0) this.cua[oCuaV] = c;
    }
    this.nap(oCua, oVo);
    return { kq: 'dung', cap: c, voCu: oVo };
  }

  /** Nạp cặp kế vào ô cua [oCua] + ô vỏ [oVo]; vỏ mới đổi chỗ với một vỏ khác (3 / 4 lần) cho khỏi đoán theo chỗ. */
  private nap(oCua: number, oVo: number): void {
    if (this.ke >= this.cap.length) return;
    const n = this.ke++;
    this.cua[oCua] = n;
    this.vo[oVo] = n;
    const khac = this.vo.map((v, i) => (v !== null && i !== oVo ? i : -1)).filter((i) => i >= 0);
    if (khac.length && this.rand() < 0.75) {
      const j = khac[Math.floor(this.rand() * khac.length)];
      [this.vo[oVo], this.vo[j]] = [this.vo[j], this.vo[oVo]];
    }
  }

  /** Nước dâng thêm [dt] giây; đầy → Sóng tràn (vỏ xáo chỗ, nước rút) → `true`. */
  chay(dt: number): boolean {
    if (this.ketThuc || dt <= 0) return false;
    this.nuoc += dt / giayTrieu(this.xong, this.tong);
    if (this.nuoc < 1) return false;
    this.nuoc = TRIEU.sauTran;
    this.soTran++;
    const o = this.vo.map((v, i) => (v !== null ? i : -1)).filter((i) => i >= 0);
    const moi = xao(o.map((i) => this.vo[i]), this.rand);
    o.forEach((i, k) => (this.vo[i] = moi[k]));
    return true;
  }

  /** Kết quả (gọi khi `ketThuc`): sao theo % cua đúng lần đầu (R-TRO-4). */
  ketQua(): KetQuaVan {
    const dung1 = this.cap.length - this.sai.size;
    return { sao: saoTheoTiLe(dung1, this.cap.length), dungLanDau: dung1, xong: this.xong, tong: this.cap.length, sai: [...this.saiIds] };
  }
}
