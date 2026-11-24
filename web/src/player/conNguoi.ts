/**
 * Con ngươi động + biểu cảm mắt (R-MAT-3, R-MAT-4 — V-272, chủ trò Long Cung). Thuần (không three) — test `conNguoi.test.ts`.
 * - Hình: con ngươi (+ đốm sáng) đặt theo hướng nhìn, **kẹp trong vùng lòng trắng / mống** đã dò (`ConNguoi.khung`) —
 *   không lọt ra ngoài; đốm sáng theo con ngươi 75 % (lệch ngược nhẹ — mắt "ướt"). `miMat.ts` dựng lưới từ đây.
 * - `MatNhin`: nhìn người chơi khi trong tầm, rảnh thì **liếc** ngẫu nhiên — giật nhanh ≈ 60 ms, dừng 0,8–2,5 s, thỉnh
 *   thoảng nhìn lên / xuống.
 * - `BieuCamMat`: người chơi tới gần → **mở to** một nhịp; mở thoại / sang câu mới → mở to + con ngươi **nảy** lên khẽ; rảnh
 *   lâu → lim dim nhẹ thoáng qua (chỉ NPC bật `limDim`).
 */
import type { ConNguoi } from './matLuoi';
import type { MucMat } from './chopMat';

/** Bán kính vùng đi `khung` theo góc [t] (rad, 0 = phải, tăng theo chiều xuống) — nội suy tuyến tính giữa các hướng. */
export function banKinh(khung: readonly number[], t: number): number {
  const n = khung.length;
  const f = ((((t / (2 * Math.PI)) * n) % n) + n) % n;
  const i = Math.floor(f);
  return khung[i] + (khung[(i + 1) % n] - khung[i]) * (f - i);
}

/** Kẹp điểm (a, b) vào vùng [con] co vào [co(t)] theo tia từ tâm vùng (ra ngoài → kéo về mép). */
export function kep(con: Pick<ConNguoi, 'kt' | 'khung'>, a: number, b: number, co: (t: number) => number = () => 0): [number, number] {
  const dx = a - con.kt[0];
  const dy = b - con.kt[1];
  const d = Math.hypot(dx, dy);
  if (d < 1e-9) return [a, b];
  const t = Math.atan2(dy, dx);
  const R = Math.max(0, banKinh(con.khung, t) - co(t));
  if (d <= R) return [a, b];
  return [con.kt[0] + (dx / d) * R, con.kt[1] + (dy / d) * R];
}

/** Bán kính elip (ra, rb) theo góc t. */
const banKinhElip = (ra: number, rb: number, t: number): number => 1 / Math.hypot(Math.cos(t) / ra, Math.sin(t) / rb);

/** Tầm đi của con ngươi khi nhìn hết cỡ (1): phần elip mắt (`trang`) / theo cỡ mống (`mong`). */
export const TAM_DI = { trang: 0.5, mong: 0.65 };
/** Con ngươi được lấn ra ngoài vùng đi tối đa phần này bán kính (lấn thêm thì bị cắt theo mép — tròn méo nhẹ như mắt thật). */
const LAN = 0.1;
/** Đốm sáng theo con ngươi phần này (phần còn lại đứng yên theo nguồn sáng). */
export const THEO_SANG = 0.75;
/** Đốm sáng: vị trí (phần đơn vị — bán kính con ngươi `trang` / bán kính mống `mong`) + bán kính. */
const DOM = {
  trang: [{ a: 0.32, b: -0.4, r: 0.3 }, { a: 0, b: 0, r: 0 }], // một đốm (đốm thứ hai thu về 0 — cùng bố cục lưới với `mong`)
  mong: [{ a: -0.34, b: -0.42, r: 0.2 }, { a: 0.4, b: -0.36, r: 0.15 }],
};
/** Mở to (ngạc nhiên vui): con ngươi co lại, đốm sáng to ra. */
const TO = { nguoi: -0.12, dom: 0.35 };

/** Vị trí lớp con ngươi của một mắt. */
export interface ViTriNguoi {
  /** tâm + bán kính con ngươi (khung elip mắt chuẩn hoá) */
  c: [number, number];
  r: [number, number];
  /** đốm sáng: tâm a, b, bán kính a, b */
  dom: [number, number, number, number][];
}

/** Bán kính trung bình vùng đi. */
const tbKhung = (con: Pick<ConNguoi, 'khung'>): number => con.khung.reduce((s, v) => s + v, 0) / con.khung.length;

/**
 * Con ngươi khi nhìn hướng (gx, gy) ∈ [−1, 1]² (phải / xuống dương), mở to [to] 0…1: tâm = chỗ vẽ sẵn + hướng × tầm đi, kẹp
 * cho con ngươi nằm trong vùng (lấn tối đa `LAN`); đốm sáng theo `THEO_SANG`, thu lại khi mắt khép [khep] (tổng hai mí) quá nửa. Thuần.
 */
export function viTriNguoi(con: ConNguoi, gx: number, gy: number, to = 0, khep = 0): ViTriNguoi {
  const m = Math.hypot(gx, gy);
  const k = m > 1 ? 1 / m : 1;
  const tam = con.kieu === 'trang' ? TAM_DI.trang : TAM_DI.mong * tbKhung(con);
  const s = 1 + TO.nguoi * to;
  const ra = con.nguoi[2] * s;
  const rb = con.nguoi[3] * s;
  const c = kep(con, con.nguoi[0] + gx * k * tam, con.nguoi[1] + gy * k * tam, (t) => banKinhElip(ra, rb, t) * (1 - LAN));
  const don = con.kieu === 'trang' ? [con.nguoi[2], con.nguoi[3]] : [tbKhung(con), tbKhung(con)];
  // mắt khép (chớp, híp) quá nửa → đốm sáng thu lại (mép mí thưa không để đốm trắng lọt qua)
  const ds = (1 + TO.dom * to) * Math.min(1, Math.max(0, (0.8 - khep) / 0.3));
  const lech = [(c[0] - con.nguoi[0]) * THEO_SANG, (c[1] - con.nguoi[1]) * THEO_SANG];
  const dom = DOM[con.kieu].map((d): [number, number, number, number] => [
    con.nguoi[0] + lech[0] + d.a * don[0],
    con.nguoi[1] + lech[1] + d.b * don[1],
    d.r * don[0] * ds,
    d.r * don[1] * ds,
  ]);
  return { c, r: [ra, rb], dom };
}

/** Liếc (R-MAT-3): giật (s), dừng (s), tầm ngang / dọc khi rảnh, độ lệch tối đa khi bám người chơi. */
export const LIEC = { giat: 0.06, dungMin: 0.8, dungMax: 2.5, ngang: 0.85, doc: 0.25, len: -0.7, xuong: 0.6, bam: 0.2 };

/** Hướng nhìn của một nhân vật theo thời gian (có hạt giống — các NPC không liếc cùng nhịp). */
export class MatNhin {
  private rnd: number;
  private tu: [number, number] = [0, 0];
  private toi: [number, number] = [0, 0];
  /** giây trong cú giật hiện tại (≥ `LIEC.giat` = đã tới) */
  private t = 1;
  private dung: number;
  /** khung trước có người chơi trong tầm */
  private co = false;
  /** đang nhìn người chơi */
  theo = false;
  x = 0;
  y = 0;

  constructor(seed = 0) {
    this.rnd = (Math.abs(Math.floor(seed * 4271 + 91)) % 2147483646) + 1;
    this.dung = 0.3 + this.random() * LIEC.dungMax;
  }

  private random(): number {
    this.rnd = (this.rnd * 16807) % 2147483647;
    return (this.rnd - 1) / 2147483646;
  }

  private giat(x: number, y: number, dung: number): void {
    const m = Math.hypot(x, y);
    const k = m > 1 ? 1 / m : 1;
    this.tu = [this.x, this.y];
    this.toi = [x * k, y * k];
    this.t = 0;
    this.dung = dung;
  }

  private dungNgau(): number {
    return LIEC.dungMin + this.random() * (LIEC.dungMax - LIEC.dungMin);
  }

  /**
   * Mỗi khung: [nguoi] = hướng tới người chơi (trong tầm, phía trước mặt) hay `null`. Bám người chơi (lệch quá `LIEC.bam` thì
   * giật theo ngay), thỉnh thoảng liếc đi chỗ khác; không có người chơi → liếc ngẫu nhiên, thỉnh thoảng nhìn lên / xuống / về giữa.
   */
  update(dt: number, nguoi: readonly [number, number] | null): [number, number] {
    this.dung -= dt;
    const vua = nguoi !== null && !this.co;
    this.co = nguoi !== null;
    if (vua) {
      // người chơi vừa vào tầm → nhìn ngay
      this.theo = true;
      this.giat(nguoi[0], nguoi[1], this.dungNgau());
    } else if (!nguoi && this.theo) {
      this.theo = false;
      this.dung = Math.min(this.dung, 0.4);
    } else if (nguoi && this.theo && this.t >= LIEC.giat && Math.hypot(nguoi[0] - this.toi[0], nguoi[1] - this.toi[1]) > LIEC.bam) {
      this.giat(nguoi[0], nguoi[1], Math.max(this.dung, 0.5));
    }
    if (this.dung <= 0) {
      const r = this.random();
      if (nguoi) {
        // 80 % nhìn lại người chơi (lệch khẽ), 20 % liếc đi một thoáng
        if (r < 0.8 || !this.theo) {
          this.theo = true;
          this.giat(nguoi[0] + (this.random() - 0.5) * 0.16, nguoi[1] + (this.random() - 0.5) * 0.12, this.dungNgau());
        } else {
          this.theo = false;
          this.giat((this.random() * 2 - 1) * LIEC.ngang, (this.random() * 2 - 1) * LIEC.doc, 0.4 + this.random() * 0.5);
        }
      } else {
        let [x, y] =
          r < 0.2 ? [0, 0]
          : r < 0.35 ? [(this.random() * 2 - 1) * 0.4, LIEC.len]
          : r < 0.45 ? [(this.random() * 2 - 1) * 0.4, LIEC.xuong]
          : [(this.random() * 2 - 1) * LIEC.ngang, (this.random() * 2 - 1) * LIEC.doc];
        // chỗ mới gần chỗ cũ quá → liếc sang phía bên kia (mỗi lần dừng là một cú liếc thấy được)
        if (Math.hypot(x - this.x, y - this.y) < 0.25) [x, y] = [(this.x > 0 ? -1 : 1) * (0.4 + this.random() * 0.45), (this.random() * 2 - 1) * LIEC.doc];
        this.giat(x, y, this.dungNgau());
      }
    }
    if (this.t < LIEC.giat) {
      this.t += dt;
      const k = Math.min(1, this.t / LIEC.giat);
      const e = 1 - (1 - k) * (1 - k); // ra nhanh, chậm lại cuối
      this.x = this.tu[0] + (this.toi[0] - this.tu[0]) * e;
      this.y = this.tu[1] + (this.toi[1] - this.tu[1]) * e;
    } else {
      this.x = this.toi[0];
      this.y = this.toi[1];
    }
    return [this.x, this.y];
  }
}

/**
 * Biểu cảm mắt (R-MAT-4): mở to khi người chơi tới; thoại → mở to + con ngươi **nảy** lên khẽ (không dùng mí dưới — híp ^^
 * bằng mí thưa trông thành mảng da phẳng góc cạnh, bỏ 2026-11-24); lim dim nhẹ khi rảnh — thời lượng (s) + độ.
 */
export const BIEU_CAM = {
  ngac: { len: 0.1, giu: 0.35, dai: 0.8 },
  /** nảy: con ngươi nhích lên `cao` (hướng nhìn) rồi về */
  nay: { len: 0.08, giu: 0.22, dai: 0.55, cao: 0.3 },
  lim: { len: 0.6, giu: 1.6, dai: 2.6, tren: 0.3 },
  /** rảnh liên tục bao lâu (s) thì lim dim một lần: ngẫu nhiên trong khoảng */
  ranh: [10, 22] as const,
};

/** Đường bao một nhịp: lên trong `len`, giữ tới `giu`, xuống tới `dai`. */
export function bao(t: number, p: { len: number; giu: number; dai: number }): number {
  if (!(t >= 0 && t < p.dai)) return 0;
  const s = (x: number): number => x * x * (3 - 2 * x);
  if (t < p.len) return s(t / p.len);
  if (t < p.giu) return 1;
  return s(1 - (t - p.giu) / (p.dai - p.giu));
}

/** Đầu vào mỗi khung của `BieuCamMat`. */
export interface VaoBieuCam {
  /** người chơi trong tầm nhìn (R-NPC-12) */
  gan: boolean;
  /** câu thoại đang hiện (`null` = không thoại) */
  cau: string | null;
}

/** Máy trạng thái biểu cảm mắt của một NPC. Ra: tư thế mí (`ChopMat.update`) + độ mở to. */
export class BieuCamMat {
  private ngac = -1;
  private nay = -1;
  private lim = -1;
  private ganTruoc = false;
  private cauTruoc: string | null = null;
  private ranh = 0;
  private hen: number;
  private rnd: number;

  constructor(seed = 0, private readonly limDim = false) {
    this.rnd = (Math.abs(Math.floor(seed * 6007 + 3)) % 2147483646) + 1;
    this.hen = this.henMoi();
  }

  private henMoi(): number {
    this.rnd = (this.rnd * 16807) % 2147483647;
    return BIEU_CAM.ranh[0] + ((this.rnd - 1) / 2147483646) * (BIEU_CAM.ranh[1] - BIEU_CAM.ranh[0]);
  }

  update(dt: number, v: VaoBieuCam): MucMat & { to: number; nay: number } {
    if (v.gan && !this.ganTruoc && v.cau === null) this.ngac = 0; // vừa tới gần → mở to một nhịp
    if (v.cau !== null && v.cau !== this.cauTruoc) {
      this.nay = 0; // mở thoại / sang câu mới (cả chọn Chơi) → mở to + con ngươi nảy
      this.ngac = 0;
    }
    this.ganTruoc = v.gan;
    this.cauTruoc = v.cau;
    if (!v.gan && v.cau === null) this.ranh += dt;
    else {
      this.ranh = 0;
      this.lim = -1;
      this.hen = this.henMoi();
    }
    if (this.limDim && this.ranh >= this.hen) {
      this.lim = 0;
      this.ranh = 0;
      this.hen = this.henMoi();
    }
    const tien = (t: number, dai: number): number => (t >= 0 && (t += dt) < dai ? t : -1);
    this.ngac = tien(this.ngac, BIEU_CAM.ngac.dai);
    this.nay = tien(this.nay, BIEU_CAM.nay.dai);
    this.lim = tien(this.lim, BIEU_CAM.lim.dai);
    const l = bao(this.lim, BIEU_CAM.lim);
    return {
      tren: BIEU_CAM.lim.tren * l,
      duoi: 0,
      cham: l > 0,
      to: bao(this.ngac, BIEU_CAM.ngac),
      nay: bao(this.nay, BIEU_CAM.nay),
    };
  }
}
