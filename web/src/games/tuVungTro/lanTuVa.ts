/**
 * Lặn theo tiếng tù và (R-TRO-16, V-325 — thay cơ chế Mò ngọc trai): nghe âm từ → lái Tiểu Mặc qua 3 làn, bơi xuyên bong bóng mang đúng
 * chữ trong cột 3 bong bóng trôi tới (runner cuộn ngang). Sai → bong bóng vỡ, lượt mất "đúng lần đầu", hỏi lại với cột thiếu bong bóng sai;
 * sứa → chậm 1 s; khí bọt hết → nổi lên lấy hơi 2 s — không thua. 12 lượt / ván chỉ từ **có âm** của bài; bài chơi được khi ≥ 3 từ có âm.
 * Không ôn lại từ. Thuần (thời gian là tham số), không DOM; toạ độ x theo khung 844 × 390.
 */
import type { Tu } from '../../zones/tuVung/tu';
import { cauNghiaChu, nghiaNgan, xao, type CauTro } from './de';
import { Van, type KetQuaVan } from './van';

/** Số bong bóng (phương án) mỗi cột = số làn. */
export const PHUONG_AN_MO = 3;
export const SO_LAN = PHUONG_AN_MO;

/** Bài chơi được khi có ít nhất `PHUONG_AN_MO` từ có âm (R-TRO-16 — từ thiếu âm bỏ qua). */
export const baiDuAm = (tu: readonly Pick<Tu, 'am'>[]): boolean => tu.filter((t) => t.am).length >= PHUONG_AN_MO;

const amCua = (p: string): string => p.toLowerCase().replace(/[\s'’-]+/g, '');

/**
 * Câu "nghe → chữ" (dạng e — R-TU-2, R-TRO-16): phương án = chữ; nhiễu dựng bằng `cauNghiaChu` (cùng bài, khác chữ, khác nghĩa)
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

/** Nhịp + toạ độ (R-TRO-16). x: khung; giây. */
export const LAN = {
  /** x mũi Tiểu Mặc — cột / sứa chạm khi trôi qua đây */
  chamX: 205,
  /** x cột / sứa hiện ra (ngoài mép phải) */
  raX: 880,
  /** tốc độ cuộn (điểm/s) lượt 1 → lượt cuối */
  tocDau: 105,
  tocCuoi: 185,
  /** nghỉ sau khi chốt lượt trước khi tù và lượt sau thổi */
  nghi: 0.8,
  /** từ tiếng tù và tới lúc đọc âm từ */
  doc: 0.45,
  /** từ tiếng tù và tới lúc cột bong bóng ra */
  raCot: 1.3,
  /** sứa: từ lượt (chỉ số 0) này; chạm → chậm còn [suaCham] trong [suaGiay] */
  suaTu: 2,
  suaCham: 0.35,
  suaGiay: 1,
  /** sứa ra trước cột (giây sau tù và) */
  suaRa: 0.1,
  /** khoảng chạm sứa theo x */
  suaR: 26,
  /** khí: cạn sau [khiGiay] giây bơi; đúng / sai cộng trừ; lấy hơi dừng [layHoi] giây */
  khiGiay: 30,
  khiDung: 0.15,
  khiSai: 0.15,
  layHoi: 2,
} as const;

/** Tốc độ cuộn (điểm/s) khi đã xong [daXong] / [tong] lượt — tăng đều (nhịp tăng dần). */
export function tocDo(daXong: number, tong: number): number {
  const k = tong > 1 ? Math.min(1, Math.max(0, daXong / (tong - 1))) : 0;
  return LAN.tocDau + (LAN.tocCuoi - LAN.tocDau) * k;
}

/** Một cột bong bóng: phương án ở từng làn (`null` = làn trống — bong bóng đã sai bị bỏ). */
export interface Cot {
  cau: CauTro;
  x: number;
  lan: (number | null)[];
  /** đã chốt: làn Tiểu Mặc bơi qua + kết quả */
  chot: { lan: number; kq: 'dung' | 'sai' | 'lo' } | null;
}

export interface Sua {
  x: number;
  lan: number;
  cham: boolean;
}

export type SuKien =
  | { loai: 'tu-va' }
  | { loai: 'doc'; tu: Tu }
  | { loai: 'cot' }
  | { loai: 'dung'; cot: Cot }
  | { loai: 'sai'; cot: Cot; lanDung: number }
  | { loai: 'lo'; cot: Cot }
  | { loai: 'sua' }
  | { loai: 'het-khi' }
  | { loai: 'lan-lai' };

export class VanLan {
  private readonly van: Van;
  /** làn Tiểu Mặc đang bơi (0 trên … 2 dưới) */
  lan = 1;
  /** khí 0…1 */
  khi = 1;
  /** quãng đã cuộn (điểm) — nền cuộn theo */
  quang = 0;
  /** cột đang tới (chưa chốt) */
  cot: Cot | null = null;
  /** cột đã chốt còn trôi khỏi màn (vẽ) */
  readonly troi: Cot[] = [];
  readonly sua: Sua[] = [];
  /** giây từ lúc tù và của lượt hiện tại (âm = đang nghỉ trước tù và) */
  private cho = -LAN.nghi;
  /** còn choáng (sứa) / còn lấy hơi (giây) */
  choang = 0;
  layHoi = 0;
  /** số lần chạm sứa / lấy hơi (thống kê, test) */
  soSua = 0;
  soLayHoi = 0;

  constructor(
    readonly cau: readonly CauTro[],
    private readonly rand: () => number = Math.random,
  ) {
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
  get ketThuc(): boolean {
    return this.van.ketThuc;
  }
  /** Phương án đã bỏ (bong bóng sai) ở lượt đang hỏi. */
  get daBo(): ReadonlySet<number> {
    return this.van.daBo;
  }
  /** Tốc độ cuộn hiện tại (điểm/s) kể cả choáng / lấy hơi. */
  get toc(): number {
    if (this.layHoi > 0 || this.ketThuc) return 0;
    return tocDo(this.van.daXong, this.van.tong) * (this.choang > 0 ? LAN.suaCham : 1);
  }
  /** Giây từ tiếng tù và của lượt (âm = đang nghỉ). */
  get giayLuot(): number {
    return this.cho;
  }

  /** Đổi làn lên (−1) / xuống (+1); trả `true` nếu đổi được. */
  doiLan(d: -1 | 1): boolean {
    return this.datLan(this.lan + d);
  }

  datLan(l: number): boolean {
    if (this.ketThuc || this.layHoi > 0 || l < 0 || l >= SO_LAN || l === this.lan) return false;
    this.lan = l;
    return true;
  }

  /** Chạy [dt] giây: cuộn, khí, tù và / đọc / cột ra, chạm sứa, chốt cột. Trả các sự kiện xảy ra. */
  chay(dt: number): SuKien[] {
    const ev: SuKien[] = [];
    if (this.ketThuc || dt <= 0) return ev;
    if (this.layHoi > 0) {
      this.layHoi -= dt;
      if (this.layHoi <= 0) {
        this.layHoi = 0;
        this.khi = 1;
        ev.push({ loai: 'lan-lai' });
      }
      return ev;
    }
    const v = this.toc;
    if (this.choang > 0) this.choang = Math.max(0, this.choang - dt);
    this.khi -= dt / LAN.khiGiay;
    if (this.khi <= 0) {
      this.khi = 0;
      this.layHoi = LAN.layHoi;
      this.soLayHoi++;
      ev.push({ loai: 'het-khi' });
    }
    const d = v * dt;
    this.quang += d;
    // nhịp lượt: tù và → đọc → cột ra
    if (!this.cot) {
      const c0 = this.cho;
      this.cho += dt;
      const qua = (m: number) => c0 < m && this.cho >= m;
      const c = this.van.hienTai;
      if (c) {
        if (qua(0)) ev.push({ loai: 'tu-va' });
        if (qua(LAN.suaRa) && this.van.daXong >= LAN.suaTu && this.van.daBo.size === 0) {
          this.sua.push({ x: LAN.raX, lan: Math.floor(this.rand() * SO_LAN) % SO_LAN, cham: false });
        }
        if (qua(LAN.doc)) ev.push({ loai: 'doc', tu: c.tu });
        if (qua(LAN.raCot)) {
          const lan = [...Array(SO_LAN).keys()].map((k) => (k < c.phuongAn.length && !this.van.daBo.has(k) ? k : null));
          this.cot = { cau: c, x: LAN.raX, lan, chot: null };
          ev.push({ loai: 'cot' });
        }
      }
    }
    // sứa
    for (let i = this.sua.length - 1; i >= 0; i--) {
      const s = this.sua[i];
      const x0 = s.x;
      s.x -= d;
      if (!s.cham && s.lan === this.lan && x0 + LAN.suaR >= LAN.chamX && s.x - LAN.suaR <= LAN.chamX) {
        s.cham = true;
        this.choang = LAN.suaGiay;
        this.soSua++;
        ev.push({ loai: 'sua' });
      }
      if (s.x < -80) this.sua.splice(i, 1);
    }
    for (let i = this.troi.length - 1; i >= 0; i--) {
      this.troi[i].x -= d;
      if (this.troi[i].x < -80) this.troi.splice(i, 1);
    }
    // cột tới mũi Tiểu Mặc → chốt theo làn đang bơi
    const cot = this.cot;
    if (cot) {
      cot.x -= d;
      if (cot.x <= LAN.chamX) ev.push(this.chot(cot));
    }
    return ev;
  }

  private chot(cot: Cot): SuKien {
    this.cot = null;
    this.troi.push(cot);
    this.cho = -LAN.nghi;
    const k = cot.lan[this.lan];
    if (k === null || k === undefined) {
      cot.chot = { lan: this.lan, kq: 'lo' };
      return { loai: 'lo', cot };
    }
    const r = this.van.chon(k);
    if (r === 'dung') {
      cot.chot = { lan: this.lan, kq: 'dung' };
      this.khi = Math.min(1, this.khi + LAN.khiDung);
      return { loai: 'dung', cot };
    }
    cot.chot = { lan: this.lan, kq: 'sai' };
    this.khi = Math.max(0.02, this.khi - LAN.khiSai);
    return { loai: 'sai', cot, lanDung: cot.lan.indexOf(cot.cau.dung) };
  }

  ketQua(): KetQuaVan {
    return this.van.ketQua();
  }
}
