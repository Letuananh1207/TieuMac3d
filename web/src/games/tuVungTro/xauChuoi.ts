/**
 * Xâu Chuỗi Ngọc Thành Câu (R-TRO-11, V-262): câu ví dụ của từ trong màn tách thành 4–7 "ngọc" (khớp từ dài nhất theo sổ HSK
 * cấp 1–4), xáo trộn; xâu lần lượt theo đúng thứ tự, sai mất mạng. Thuần, không DOM.
 */
import type { Tu } from '../../zones/tuVung/tu';
import { xao } from './de';
import { MANG_VAN, type KetQuaChon, type KetQuaVan } from './van';

export const MANH_MIN = 4;
export const MANH_MAX = 7;
/** Một ngọc dài tối đa chừng này chữ (đọc được trên ngọc). */
export const CHU_MOI_MANH = 4;
/** Câu dài tối đa chừng này chữ (bỏ dấu câu). */
export const CHU_MOI_CAU = 18;
/** Số câu mỗi ván (R-TRO-11). */
export const CAU_MOI_VAN = 3;

const DAU = /[，。！？、；：“”‘’（）,.!?;:"'…—\s]/u;

/** Số chữ (bỏ dấu câu). */
export const soChu = (s: string): number => [...s].filter((c) => !DAU.test(c)).length;
/** Chữ hiện trên ngọc: bỏ dấu câu. */
export const chuTrenNgoc = (s: string): string => [...s].filter((c) => !DAU.test(c)).join('');

/**
 * Tách câu [cau] thành 4–7 mảnh: khớp từ dài nhất (≤ 4 chữ) có trong [tuDien], dấu câu dính mảnh trước; nhiều hơn 7 → gộp hai
 * mảnh liền ít chữ nhất; ít hơn 4 → tách mảnh dài nhất. Không được (mảnh > 4 chữ, câu > 18 chữ) → `null`.
 */
export function tachCau(cau: string, tuDien: ReadonlySet<string>): string[] | null {
  const chars = [...cau.trim()];
  const out: string[] = [];
  for (let i = 0; i < chars.length; ) {
    if (DAU.test(chars[i])) {
      if (out.length) out[out.length - 1] += chars[i];
      i++;
      continue;
    }
    let L = Math.min(CHU_MOI_MANH, chars.length - i);
    for (; L > 1; L--) {
      const w = chars.slice(i, i + L);
      if (w.some((c) => DAU.test(c))) continue;
      if (tuDien.has(w.join(''))) break;
    }
    out.push(chars.slice(i, i + L).join(''));
    i += L;
  }
  if (!out.length || soChu(cau) > CHU_MOI_CAU) return null;
  while (out.length > MANH_MAX) {
    let k = 0;
    for (let i = 1; i < out.length - 1; i++) if (soChu(out[i]) + soChu(out[i + 1]) < soChu(out[k]) + soChu(out[k + 1])) k = i;
    out.splice(k, 2, out[k] + out[k + 1]);
  }
  while (out.length < MANH_MIN) {
    let k = -1;
    out.forEach((m, i) => {
      if (soChu(m) >= 2 && (k < 0 || soChu(m) > soChu(out[k]))) k = i;
    });
    if (k < 0) return null;
    const c = [...out[k]];
    out.splice(k, 1, c[0], c.slice(1).join(''));
  }
  return out.every((m) => soChu(m) >= 1 && soChu(m) <= CHU_MOI_MANH) ? out : null;
}

/** Một câu để xâu. */
export interface CauXau {
  tu: Tu;
  /** mảnh theo đúng thứ tự (kể cả dấu câu) */
  manh: string[];
  /** thứ tự ngọc rời trên án: chỉ số mảnh */
  xao: number[];
}

/** Chọn [so] câu cho một ván (R-TRO-11): từ sai ván trước trước, còn lại xáo; bỏ câu không tách được. */
export function chonCauXau(tu: readonly Tu[], saiTruoc: readonly string[], tuDien: ReadonlySet<string>, rand: () => number, so = CAU_MOI_VAN): CauXau[] {
  const sai = new Set(saiTruoc);
  const thuTu = [...tu.filter((t) => sai.has(t.id)), ...xao(tu.filter((t) => !sai.has(t.id)), rand)];
  const out: CauXau[] = [];
  for (const t of thuTu) {
    if (out.length >= so) break;
    const manh = tachCau(t.example.han, tuDien);
    if (!manh) continue;
    let o = xao(manh.map((_, i) => i), rand);
    if (o.every((v, i) => v === i)) o = [...o.slice(1), o[0]]; // không để sẵn đúng thứ tự
    out.push({ tu: t, manh, xao: o });
  }
  return out;
}

/** Một ván Xâu chuỗi: 3 câu, 3 mạng, xâu lần lượt; sao = mạng còn lại (R-TRO-4). */
export class VanXau {
  private i = 0;
  private dat = 0;
  private mangCon = MANG_VAN;
  private saiCau = false;
  private dung1 = 0;
  private readonly saiIds: string[] = [];

  constructor(readonly cau: readonly CauXau[]) {}

  get hienTai(): CauXau | null {
    return this.ketThuc ? null : (this.cau[this.i] ?? null);
  }
  /** Số mảnh đã xâu của câu đang làm. */
  get daXau(): number {
    return this.dat;
  }
  get daXong(): number {
    return this.i;
  }
  get tong(): number {
    return this.cau.length;
  }
  get mang(): number {
    return this.mangCon;
  }
  get thua(): boolean {
    return this.mangCon <= 0;
  }
  get ketThuc(): boolean {
    return this.thua || this.i >= this.cau.length;
  }

  /**
   * Xâu mảnh [k] (chỉ số mảnh) vào chỗ trống kế: đúng khi chữ trên ngọc trùng mảnh kế (hai ngọc cùng chữ thay nhau được) → `dung`, đủ câu
   * thì sang câu sau; sai → −1 mạng.
   */
  xau(k: number): KetQuaChon {
    const c = this.hienTai;
    if (!c || k < 0 || k >= c.manh.length) return 'bo-qua';
    if (chuTrenNgoc(c.manh[k]) !== chuTrenNgoc(c.manh[this.dat])) {
      this.mangCon--;
      this.saiCau = true;
      if (!this.saiIds.includes(c.tu.id)) this.saiIds.push(c.tu.id);
      return 'sai';
    }
    this.dat++;
    if (this.dat >= c.manh.length) {
      if (!this.saiCau) this.dung1++;
      this.i++;
      this.dat = 0;
      this.saiCau = false;
    }
    return 'dung';
  }

  ketQua(): KetQuaVan {
    const thua = this.thua;
    return { sao: thua ? 0 : Math.min(3, this.mangCon), thua, dungLanDau: this.dung1, xong: this.i, tong: this.cau.length, sai: [...this.saiIds] };
  }
}
