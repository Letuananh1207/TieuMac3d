/**
 * Lặn theo tiếng tù và (tên cũ Mò ngọc trai — R-TRO-16/19, V-262 đợt 3 → V-324): nghe âm từ → chạm ngọc trai mang đúng chữ trong 3
 * trai mở; vòng sáng 6 s, hết giờ = sai; 12 lượt / ván chỉ từ **có âm** của bài; bài chơi được khi ≥ 3 từ có âm. Thuần (giờ là
 * tham số), không DOM.
 */
import type { Tu } from '../../zones/tuVung/tu';
import { cauNghiaChu, nghiaNgan, xao, type CauTro } from './de';
import { Van, type KetQuaChon, type KetQuaVan } from './van';

/** Số trai (phương án) mỗi câu. */
export const PHUONG_AN_MO = 3;
/** Giây vòng sáng mỗi lần trai mở (R-TRO-16). */
export const GIO_MO = 6;

/** Bài chơi được khi có ít nhất `PHUONG_AN_MO` từ có âm (R-TRO-16 — từ thiếu âm bỏ qua). */
export const baiDuAm = (tu: readonly Pick<Tu, 'am'>[]): boolean => tu.filter((t) => t.am).length >= PHUONG_AN_MO;

const amCua = (p: string): string => p.toLowerCase().replace(/[\s'’-]+/g, '');

/**
 * Câu "nghe → chữ" (dạng e — R-TU-2, R-TRO-16): phương án = chữ; nhiễu dựng bằng `cauNghiaChu` (cùng cấp, khác chữ, khác nghĩa)
 * rồi bỏ nhiễu **cùng âm** (pinyin trùng kể cả thanh — nghe không phân biệt được) và trùng nghĩa ngắn; thiếu thì bù từ [pool].
 */
export function cauNgheChu(tu: Tu, pool: readonly Tu[], rand: () => number): CauTro {
  const am = amCua(tu.pinyin);
  const chon: Tu[] = [tu];
  const ngan = new Set([nghiaNgan(tu.meaning).toLowerCase()]);
  const them = (t: Tu): void => {
    const n = nghiaNgan(t.meaning).toLowerCase();
    if (chon.length >= PHUONG_AN_MO || chon.some((x) => x.han === t.han) || amCua(t.pinyin) === am || ngan.has(n)) return;
    ngan.add(n);
    chon.push(t);
  };
  for (const t of cauNghiaChu(tu, pool, rand, 4).phuongAn) them(t);
  for (const t of xao(pool, rand)) {
    if (chon.length >= PHUONG_AN_MO) break;
    them(t);
  }
  const phuongAn = xao(chon, rand);
  return { tu, hoi: '', phuongAn, dung: phuongAn.indexOf(tu) };
}

/** Ván Lặn theo tiếng: ván chung (`Van`, không mạng — R-TRO-4) + vòng sáng 6 s mỗi lần trai mở. */
export class VanMo {
  private readonly van: Van;
  /** lúc trai mở xong (vòng sáng bắt đầu); `null` = trai đang khép / chờ mở */
  private t0: number | null = null;

  constructor(readonly cau: readonly CauTro[]) {
    this.van = new Van(cau);
  }

  get hienTai(): CauTro | null {
    return this.van.hienTai;
  }
  get daXong(): number {
    return this.van.daXong;
  }
  get tong(): number {
    return this.van.tong;
  }
  get daBo(): ReadonlySet<number> {
    return this.van.daBo;
  }
  get ketThuc(): boolean {
    return this.van.ketThuc;
  }
  /** Trai đang mở, vòng sáng chạy. */
  get dangMo(): boolean {
    return this.t0 !== null && !this.ketThuc;
  }

  /** Trai mở xong lúc [t]: vòng sáng bắt đầu 6 s. */
  batDau(t: number): void {
    this.t0 = t;
  }

  /** Phần vòng sáng còn lại lúc [t] (1 → 0); trai chưa mở → 1. */
  conLai(t: number): number {
    if (this.t0 === null) return 1;
    return Math.min(1, Math.max(0, 1 - (t - this.t0) / GIO_MO));
  }

  /** Chạm ngọc [k] lúc [t]. Đúng → sang câu sau, chờ trai mở lại; sai → lượt tính sai, bỏ phương án (vòng chạy tiếp). */
  chon(k: number, t: number): KetQuaChon {
    if (!this.dangMo || this.conLai(t) <= 0) return 'bo-qua';
    const r = this.van.chon(k);
    if (r === 'dung' || this.ketThuc) this.t0 = null;
    return r;
  }

  /** Mỗi khung lúc [t]: hết 6 s chưa chọn → lượt tính sai (câu vẫn hỏi), trai khép chờ mở lại; trả `true` lúc vừa hết giờ. */
  tick(t: number): boolean {
    if (!this.dangMo || this.conLai(t) > 0) return false;
    this.t0 = null;
    this.van.lo();
    return true;
  }

  ketQua(): KetQuaVan {
    return this.van.ketQua();
  }
}
