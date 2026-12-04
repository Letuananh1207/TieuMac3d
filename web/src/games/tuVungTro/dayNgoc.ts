/**
 * Dây ngọc thành câu (R-TRO-11, V-325 — thay cơ chế Xâu chuỗi ngọc): câu ví dụ của từ trong bài là một dây hạt ngọc nằm ngang trôi về xoáy
 * nước; câu 1–6 chỗ của từ là khe trống — chọn ngọc trên vỏ sò (đáp án + 2 nhiễu cùng bài) rồi bắn vào khe; câu 7–8 từ bị đổi chỗ — chạm
 * 2 hạt để đổi lại. Sai → ngọc / hạt bị loại, dây nhanh hơn một nấc; dây chạm xoáy → kéo về đầu, mất combo — không thua. 8 câu / ván chỉ
 * từ **có câu ví dụ** của bài; sao theo % câu đúng lần đầu. Không ôn lại từ. Thuần (thời gian là tham số), không DOM; toạ độ x theo khung
 * 844 × 390.
 */
import type { Tu } from '../../zones/tuVung/tu';
import { CAU_DAY_NGOC, chonTuVan, saoTheoTiLe } from './bai';
import { xao } from './de';
import type { KetQuaVan } from './van';

export const MANH_MIN = 3;
export const MANH_MAX = 8;
/** Một hạt dài tối đa chừng này chữ. */
export const CHU_MOI_MANH = 4;
/** Câu dài tối đa chừng này chữ (bỏ dấu câu). */
export const CHU_MOI_CAU = 20;
/** Số ngọc trên vỏ sò (đáp án + nhiễu). */
export const NGOC_VO = 3;
/** Câu thứ (chỉ số 0) từ đây trở đi là "sắp lại trật tự". */
export const SAP_TU = 6;

/** Nhịp + toạ độ dây (R-TRO-11). */
export const DAY = {
  /** x mép trái dây lúc vào / bị kéo về đầu */
  trai: 24,
  /** dây chạm xoáy khi mép phải tới x này */
  xoayX: 760,
  /** tốc độ trôi (điểm/s) câu đầu → câu cuối */
  tocDau: 12,
  tocCuoi: 22,
  /** mỗi lần sai +30 % */
  nacSai: 0.3,
  /** đúng → dây lùi lại chừng này điểm */
  lui: 150,
  /** ngọc tới dây cách mép khe ≤ chừng này điểm → hút vào khe */
  hut: 30,
  /** đúng → giữ câu (sáng, đọc câu) chừng này giây rồi sang câu sau */
  giuDung: 1.8,
  /** khoảng giữa hai hạt */
  khe: 6,
} as const;

const DAU = /[，。！？、；：“”‘’（）,.!?;:"'…—\s]/u;

/** Số chữ (bỏ dấu câu). */
export const soChu = (s: string): number => [...s].filter((c) => !DAU.test(c)).length;
/** Chữ hiện trên hạt: bỏ dấu câu. */
export const chuTrenNgoc = (s: string): string => [...s].filter((c) => !DAU.test(c)).join('');
/** Bề ngang một hạt mang [s] (điểm khung). */
export const rongHat = (s: string): number => Math.max(48, soChu(s) * 23 + 22);

/** Tách đoạn [s] theo từ dài nhất (≤ 4 chữ) trong [tuDien]; dấu câu dính hạt trước (đầu đoạn → [truoc]). */
function tachDoan(s: string, tuDien: ReadonlySet<string>, out: string[]): void {
  const chars = [...s];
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
}

/**
 * Tách câu [cau] thành 3–8 hạt, **từ [han] là một hạt** (chỉ số `khe`): phần trước / sau khớp từ dài nhất (≤ 4 chữ) trong [tuDien], dấu câu
 * dính hạt trước; quá 8 hạt → gộp hai hạt liền (không phải hạt từ) ít chữ nhất. Câu không chứa [han] / > 20 chữ / hạt > 4 chữ → `null`.
 */
export function tachCauKhe(cau: string, han: string, tuDien: ReadonlySet<string>): { manh: string[]; khe: number } | null {
  const s = cau.trim();
  const i = s.indexOf(han);
  if (!han || i < 0 || soChu(s) > CHU_MOI_CAU || soChu(han) > CHU_MOI_MANH) return null;
  const out: string[] = [];
  const truoc = s.slice(0, i);
  // dấu câu đầu câu (hiếm) bỏ đi
  tachDoan(truoc.replace(/^[，。！？、；：“”‘’（）,.!?;:"'…—\s]+/u, ''), tuDien, out);
  let khe = out.length;
  out.push(han);
  tachDoan(s.slice(i + han.length), tuDien, out);
  while (out.length > MANH_MAX) {
    let k = -1;
    for (let j = 0; j < out.length - 1; j++) {
      if (j === khe || j + 1 === khe) continue;
      const n = soChu(out[j]) + soChu(out[j + 1]);
      if (n <= CHU_MOI_MANH && (k < 0 || n < soChu(out[k]) + soChu(out[k + 1]))) k = j;
    }
    if (k < 0) return null;
    out.splice(k, 2, out[k] + out[k + 1]);
    if (k < khe) khe--;
  }
  if (out.length < MANH_MIN || out.some((m) => soChu(m) < 1 || soChu(m) > CHU_MOI_MANH)) return null;
  return { manh: out, khe };
}

export type KieuDay = 'dien' | 'sap';

/** Một câu của ván. */
export interface CauDay {
  tu: Tu;
  /** hạt theo đúng thứ tự câu (kể cả dấu câu) */
  manh: string[];
  /** chỉ số hạt của từ đáp án */
  khe: number;
  kieu: KieuDay;
  /** điền: 3 ngọc trên vỏ sò (đáp án + 2 nhiễu cùng bài), xáo */
  ngoc: Tu[];
  /** sắp: hạt từ đáp án đang nằm ở chỗ của hạt này (chỉ số) — đổi hai hạt `khe` ↔ `doi` là đúng */
  doi: number;
}

/** Nhiễu cho từ [tu]: từ cùng bài khác chữ, không có trong câu, ưu tiên cùng số chữ. */
function nhieu(tu: Tu, pool: readonly Tu[], cau: string, rand: () => number): Tu[] {
  const ung = xao(
    pool.filter((t) => t.han !== tu.han && !cau.includes(t.han) && !tu.han.includes(t.han) && !t.han.includes(tu.han)),
    rand,
  );
  const n = [...tu.han].length;
  const cung = ung.filter((t) => [...t.han].length === n);
  const chon: Tu[] = [];
  for (const t of [...cung, ...ung]) {
    if (chon.length >= NGOC_VO - 1) break;
    if (!chon.some((x) => x.han === t.han)) chon.push(t);
  }
  return chon;
}

/**
 * Chọn [so] câu cho một ván (R-TRO-11): câu ví dụ của từ trong bài [tu] — từ chưa hỏi ([daHoi]) trước, còn lại xáo; bỏ từ chưa có câu /
 * câu không tách được. Câu thứ `SAP_TU` trở đi là "sắp lại trật tự" (nếu ván đủ dài).
 */
export function chonCauDay(tu: readonly Tu[], daHoi: ReadonlySet<string>, tuDien: ReadonlySet<string>, rand: () => number, so = CAU_DAY_NGOC): CauDay[] {
  const thuTu = chonTuVan(tu, daHoi, rand, tu.length, (t) => !!t.example.han);
  const out: CauDay[] = [];
  for (const t of thuTu) {
    if (out.length >= so) break;
    const tach = tachCauKhe(t.example.han, t.han, tuDien);
    if (!tach) continue;
    const ng = nhieu(t, tu, t.example.han, rand);
    if (ng.length < NGOC_VO - 1) continue;
    out.push({ tu: t, manh: tach.manh, khe: tach.khe, kieu: 'dien', ngoc: xao([t, ...ng], rand), doi: tach.khe });
  }
  // nửa sau: sắp lại trật tự — từ đáp án đổi chỗ với một hạt khác chữ
  out.forEach((c, i) => {
    if (i < SAP_TU || out.length <= SAP_TU) return;
    const dap = chuTrenNgoc(c.manh[c.khe]);
    const ung = c.manh.map((_, j) => j).filter((j) => j !== c.khe && chuTrenNgoc(c.manh[j]) !== dap);
    if (!ung.length) return;
    c.kieu = 'sap';
    c.doi = ung[Math.floor(rand() * ung.length) % ung.length];
  });
  return out;
}

/** Bề ngang cả dây (điểm khung). */
export const rongDay = (manh: readonly string[]): number => manh.reduce((s, m) => s + rongHat(m), 0) + DAY.khe * Math.max(0, manh.length - 1);

/** Tốc độ trôi (điểm/s) ở câu [i] / [tong] với [nac] nấc sai — tăng đều (nhịp tăng). */
export function tocDay(i: number, tong: number, nac = 0): number {
  const k = tong > 1 ? Math.min(1, Math.max(0, i / (tong - 1))) : 0;
  return (DAY.tocDau + (DAY.tocCuoi - DAY.tocDau) * k) * (1 + DAY.nacSai * nac);
}

export type KetQuaBan = 'dung' | 'sai' | 'truot' | 'bo-qua';

export type SuKienDay = { loai: 'cuon' } | { loai: 'cau-moi' } | { loai: 'het' };

export class VanDay {
  private i = 0;
  private dung1 = 0;
  private saiCau = false;
  private readonly saiIds: string[] = [];
  /** x mép phải dây */
  dau = 0;
  /** nấc nhanh (số lần sai) của câu đang làm */
  nac = 0;
  /** chuỗi đúng liên tiếp — dây chạm xoáy / sai thì về 0 */
  combo = 0;
  /** số lần dây bị cuốn về đầu (thống kê, test) */
  soCuon = 0;
  /** câu đang giữ sau khi đúng (giây còn lại) — dây không trôi */
  giu = 0;
  /** ngọc trên vỏ sò đã loại (chỉ số `ngoc`) */
  readonly daBo = new Set<number>();
  /** thứ tự hạt đang hiện (sắp: đã đổi chỗ) */
  hien: string[] = [];

  constructor(readonly cau: readonly CauDay[]) {
    this.vaoCau();
  }

  get hienTai(): CauDay | null {
    return this.cau[this.i] ?? null;
  }
  get daXong(): number {
    return this.i;
  }
  get tong(): number {
    return this.cau.length;
  }
  get ketThuc(): boolean {
    return this.i >= this.cau.length;
  }
  /** Câu đang làm đã khớp (đang giữ trước khi sang câu sau). */
  get daKhop(): boolean {
    return this.giu > 0;
  }
  get toc(): number {
    return this.giu > 0 || this.ketThuc ? 0 : tocDay(this.i, this.cau.length, this.nac);
  }
  /** Chỗ xuất phát của mép phải dây câu đang làm. */
  get dauVao(): number {
    const c = this.hienTai;
    return c ? DAY.trai + rongDay(c.manh) : 0;
  }

  private vaoCau(): void {
    const c = this.hienTai;
    this.nac = 0;
    this.saiCau = false;
    this.giu = 0;
    this.daBo.clear();
    if (!c) return;
    this.dau = this.dauVao;
    this.hien = [...c.manh];
    if (c.kieu === 'sap') [this.hien[c.khe], this.hien[c.doi]] = [this.hien[c.doi], this.hien[c.khe]];
  }

  /** Tâm x hạt thứ [k] của dây đang hiện. */
  tamHat(k: number): number {
    let x = this.dau - rongDay(this.hien);
    for (let j = 0; j < k; j++) x += rongHat(this.hien[j]) + DAY.khe;
    return x + rongHat(this.hien[k] ?? '') / 2;
  }

  /** Hạt gần x nhất (chỉ số) của dây đang hiện. */
  hatGan(x: number): number {
    let best = 0;
    this.hien.forEach((_, k) => Math.abs(this.tamHat(k) - x) < Math.abs(this.tamHat(best) - x) && (best = k));
    return best;
  }

  /** Chạy [dt] giây: dây trôi; chạm xoáy → kéo về đầu, mất combo; hết giữ câu đúng → câu sau. */
  chay(dt: number): SuKienDay[] {
    const ev: SuKienDay[] = [];
    if (this.ketThuc || dt <= 0) return ev;
    if (this.giu > 0) {
      this.giu -= dt;
      if (this.giu <= 0) {
        this.i++;
        this.vaoCau();
        ev.push({ loai: this.ketThuc ? 'het' : 'cau-moi' });
      }
      return ev;
    }
    this.dau += this.toc * dt;
    if (this.dau >= DAY.xoayX) {
      this.dau = this.dauVao;
      this.combo = 0;
      this.soCuon++;
      ev.push({ loai: 'cuon' });
    }
    return ev;
  }

  private dung(): KetQuaBan {
    if (!this.saiCau) this.dung1++;
    this.combo++;
    this.giu = DAY.giuDung;
    this.dau = Math.max(this.dauVao, this.dau - DAY.lui);
    return 'dung';
  }

  private sai(): KetQuaBan {
    const c = this.hienTai;
    this.saiCau = true;
    this.nac++;
    this.combo = 0;
    if (c && !this.saiIds.includes(c.tu.id)) this.saiIds.push(c.tu.id);
    return 'sai';
  }

  /**
   * Câu điền: ngọc [k] (chỉ số `ngoc`) tới dây ở x = [x]. Cách mép khe ≤ `DAY.hut` → hút vào khe: đúng chữ → `dung`; khác → `sai` (ngọc
   * bị loại khỏi vỏ sò). Không gần khe → `truot` (không tính).
   */
  ban(x: number, k: number): KetQuaBan {
    const c = this.hienTai;
    if (!c || c.kieu !== 'dien' || this.giu > 0 || this.daBo.has(k) || !c.ngoc[k]) return 'bo-qua';
    if (Math.abs(x - this.tamHat(c.khe)) > rongHat(c.manh[c.khe]) / 2 + DAY.hut) return 'truot';
    if (c.ngoc[k].han === chuTrenNgoc(c.manh[c.khe])) return this.dung();
    this.daBo.add(k);
    return this.sai();
  }

  /** Câu sắp: đổi hai hạt [a] ↔ [b]; thành câu gốc → `dung`, không → `sai` (dây giữ nguyên). */
  doi(a: number, b: number): KetQuaBan {
    const c = this.hienTai;
    const n = this.hien.length;
    if (!c || c.kieu !== 'sap' || this.giu > 0 || a === b || a < 0 || b < 0 || a >= n || b >= n) return 'bo-qua';
    const thu = [...this.hien];
    [thu[a], thu[b]] = [thu[b], thu[a]];
    if (thu.every((m, j) => chuTrenNgoc(m) === chuTrenNgoc(c.manh[j]))) {
      this.hien = [...c.manh];
      return this.dung();
    }
    return this.sai();
  }

  ketQua(): KetQuaVan {
    return { sao: saoTheoTiLe(this.dung1, this.cau.length), dungLanDau: this.dung1, xong: this.i, tong: this.cau.length, sai: [...this.saiIds] };
  }
}
