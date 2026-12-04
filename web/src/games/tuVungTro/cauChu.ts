/**
 * Câu chữ ghép từ (R-TRO-6, V-325 — thay Câu cá): gợi nhớ chủ động — đề là nghĩa, người chơi câu **từng chữ Hán đúng thứ tự** để dựng lại
 * từ. Cá mang một chữ (chữ của từ + chữ nhiễu từ từ khác cùng bài), bơi qua lại theo 4 làn, nhanh dần theo lượt; lưỡi rơi → cá gần nhất
 * cắn. Ván = 12 từ của bài (R-TRO-4), sao theo % lượt đúng lần đầu; không mạng, không ôn lại từ. Thuần, không DOM.
 */
import type { Tu } from '../../zones/tuVung/tu';
import { saoTheoTiLe } from './bai';
import { nghiaNgan, xao } from './de';
import type { KetQuaVan } from './van';

/** Khung thiết kế 844 × 390. */
export const KHUNG_W = 844;
/** Tâm y của 4 làn cá (mặt nước y ≈ 121). */
export const LAN_Y = [176, 226, 276, 326] as const;
/** Cá: nửa rộng / nửa cao vùng cắn quanh tâm. */
export const CA_W = 96;
export const CA_H = 52;
/** Bán kính cắn câu quanh chỗ lưỡi rơi (điểm khung). */
export const BAN_KINH_CAN = 42;
export const X_MIN = CA_W / 2 + 8;
export const X_MAX = KHUNG_W - X_MIN;
const L = X_MAX - X_MIN;

/** Số cá: lượt 1–6 → 6, lượt 7–12 → 8; từ dài → ít nhất số chữ + 3. */
export function soCa(luot: number, tong: number, soChu: number): number {
  const nua = luot >= Math.floor(tong / 2);
  return Math.max(nua ? 8 : 6, soChu + 3);
}

/** Tốc độ cá (px khung / giây) ở lượt [luot] (chỉ số 0) / [tong]: chậm ở lượt đầu, nhanh dần tới lượt cuối. */
export function tocDoCa(luot: number, tong: number): number {
  const k = tong > 1 ? Math.min(1, Math.max(0, luot / (tong - 1))) : 0;
  return 34 + 44 * k;
}

/** Chữ của từ theo thứ tự (bỏ dấu / khoảng trắng nếu có). */
export const chuCuaTu = (tu: Tu): string[] => [...tu.han].filter((c) => /\p{Script=Han}/u.test(c));

/** [so] chữ nhiễu: chữ của từ khác trong [pool] (cùng bài), không trùng chữ của [tu], không lặp. */
export function chuNhieu(tu: Tu, pool: readonly Tu[], so: number, rand: () => number): string[] {
  const cua = new Set(chuCuaTu(tu));
  const ung = new Set<string>();
  for (const t of pool) if (t.han !== tu.han) for (const c of chuCuaTu(t)) if (!cua.has(c)) ung.add(c);
  return xao([...ung], rand).slice(0, Math.max(0, so));
}

/** Một cá: chữ nó mang, làn, chỗ bắt đầu, hướng, tốc độ, kiểu hình. */
export interface CaChu {
  id: number;
  chu: string;
  lan: number;
  x0: number;
  huong: 1 | -1;
  toc: number;
  kieu: number;
}

/** Một lượt: từ + chữ theo thứ tự + cá trong hồ. */
export interface LuotCau {
  tu: Tu;
  de: string;
  chu: string[];
  ca: CaChu[];
}

/** Xếp cá cho lượt [luot]: chữ của từ + nhiễu, xáo, chia đều 4 làn, hướng xen kẽ theo làn, mỗi làn các cá cách đều nhau. */
export function taoLuot(tu: Tu, pool: readonly Tu[], luot: number, tong: number, rand: () => number): LuotCau {
  const chu = chuCuaTu(tu);
  const so = soCa(luot, tong, chu.length);
  const tat = xao([...chu, ...chuNhieu(tu, pool, so - chu.length, rand)], rand);
  const toc = tocDoCa(luot, tong);
  const dao = rand() < 0.5 ? 1 : -1;
  const soLan = LAN_Y.length;
  const theoLan = Array.from({ length: soLan }, () => ({ goc: rand() * 2 * L, n: 0 }));
  const moiLan = Math.ceil(tat.length / soLan);
  const ca = tat.map((c, i) => {
    const lan = i % soLan;
    const l = theoLan[lan];
    const x0 = l.goc + (l.n++ * 2 * L) / moiLan;
    const huong = ((lan % 2 === 0 ? 1 : -1) * dao) as 1 | -1;
    return { id: i, chu: c, lan, x0, huong, toc: toc * (0.92 + rand() * 0.16), kieu: (i + lan) % 3 };
  });
  return { tu, de: nghiaNgan(tu.meaning, 24), chu, ca };
}

/** Tâm + hướng bơi của cá [c] lúc [t] giây (qua lại giữa X_MIN … X_MAX). */
export function viTriCa(c: CaChu, t: number): { x: number; y: number; huong: 1 | -1 } {
  const u = (((c.x0 + c.toc * t) % (2 * L)) + 2 * L) % (2 * L);
  const di = u < L ? 1 : -1;
  const d = u < L ? u : 2 * L - u;
  const huong = (di * c.huong) as 1 | -1;
  return { x: c.huong === 1 ? X_MIN + d : X_MAX - d, y: LAN_Y[c.lan] + Math.sin(t * 1.6 + c.x0) * 3, huong };
}

/** Cá cắn lưỡi rơi ở (x, y) lúc [t]: cá gần nhất trong `BAN_KINH_CAN` (đo từ thân cá), bỏ cá trong [bo]; không có → `null`. */
export function caCan(ca: readonly CaChu[], t: number, x: number, y: number, bo: ReadonlySet<number> = new Set()): number | null {
  let best: number | null = null;
  let bd = Infinity;
  for (const c of ca) {
    if (bo.has(c.id)) continue;
    const p = viTriCa(c, t);
    const dx = Math.max(0, Math.abs(x - p.x) - CA_W / 2 + 14);
    const dy = Math.max(0, Math.abs(y - p.y) - CA_H / 2 + 8);
    const d = Math.hypot(dx, dy);
    if (d <= BAN_KINH_CAN && d < bd) {
      bd = d;
      best = c.id;
    }
  }
  return best;
}

export type KetQuaCau =
  | { kq: 'dung'; chu: string; o: number; xongTu: boolean; luot: LuotCau }
  | { kq: 'sai'; chu: string; can: string }
  | { kq: 'bo-qua' };

export class VanCauChu {
  readonly luot: readonly LuotCau[];
  private i = 0;
  /** số chữ đã ghép của lượt đang chơi */
  private ghep = 0;
  /** cá đã câu lên (id) của lượt đang chơi */
  private readonly daCau = new Set<number>();
  private saiLuot = false;
  private dung1 = 0;
  private readonly saiIds: string[] = [];

  constructor(tu: readonly Tu[], pool: readonly Tu[], rand: () => number) {
    this.luot = tu.map((t, i) => taoLuot(t, pool, i, tu.length, rand));
  }

  get hienTai(): LuotCau | null {
    return this.luot[this.i] ?? null;
  }

  /** Chỉ số lượt đang chơi (0…). */
  get soLuot(): number {
    return this.i;
  }

  get daXong(): number {
    return this.i;
  }

  get tong(): number {
    return this.luot.length;
  }

  get ketThuc(): boolean {
    return this.i >= this.luot.length;
  }

  /** Số chữ đã vào ô ghép ở lượt đang chơi. */
  get daGhep(): number {
    return this.ghep;
  }

  /** Lượt đang chơi đã sai lần nào chưa. */
  get daSaiLuot(): boolean {
    return this.saiLuot;
  }

  /** Cá đã câu lên ở lượt đang chơi (không còn trong hồ). */
  get caDaCau(): ReadonlySet<number> {
    return this.daCau;
  }

  /**
   * Câu lên cá [id] của lượt đang chơi. Mang đúng chữ kế tiếp → chữ vào ô, cá rời hồ; đủ chữ → lượt xong (đúng lần đầu nếu chưa sai),
   * sang lượt sau. Chữ sai / sai thứ tự → lượt mất "đúng lần đầu", cá vẫn ở hồ.
   */
  cau(id: number): KetQuaCau {
    const l = this.hienTai;
    const c = l?.ca.find((x) => x.id === id);
    if (!l || !c || this.daCau.has(id)) return { kq: 'bo-qua' };
    const can = l.chu[this.ghep];
    if (c.chu !== can) {
      if (!this.saiLuot) {
        this.saiLuot = true;
        this.saiIds.push(l.tu.id);
      }
      return { kq: 'sai', chu: c.chu, can };
    }
    const o = this.ghep++;
    this.daCau.add(id);
    const xongTu = this.ghep >= l.chu.length;
    if (xongTu) {
      if (!this.saiLuot) this.dung1++;
      this.i++;
      this.ghep = 0;
      this.daCau.clear();
      this.saiLuot = false;
    }
    return { kq: 'dung', chu: c.chu, o, xongTu, luot: l };
  }

  /** Cá mang chữ kế tiếp của lượt đang chơi (thử / gợi ý máy). */
  caDung(): CaChu | null {
    const l = this.hienTai;
    if (!l) return null;
    return l.ca.find((c) => !this.daCau.has(c.id) && c.chu === l.chu[this.ghep]) ?? null;
  }

  /** Kết quả (gọi khi `ketThuc`): sao theo % lượt đúng lần đầu (R-TRO-4). */
  ketQua(): KetQuaVan {
    return { sao: saoTheoTiLe(this.dung1, this.luot.length), dungLanDau: this.dung1, xong: this.i, tong: this.luot.length, sai: [...this.saiIds] };
  }
}
