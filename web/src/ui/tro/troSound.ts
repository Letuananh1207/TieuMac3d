/**
 * Tiếng + nhạc nền trò từ vựng 2D (R-TRO-12, V-263) **tự tổng hợp** — không file, không mạng. Phần này thuần (có test):
 * dựng mẫu tiếng động (`troSamples`) và lịch nốt của vòng nhạc ngũ cung (`lichNhac`). Nối Web Audio, nút nhạc / tiếng: `troAm.ts`.
 * Nhịp / nốt theo trò mẫu (`docs/tham_khao/tro-mau-hieu-ung-am.md` mục 1).
 */

export type TroTieng = 'tap' | 'vut' | 'dung' | 'sai' | 'tom' | 'bong' | 'tinh' | 'khep' | 'thang' | 'thua' | 'sao';
export const TRO_TIENG: readonly TroTieng[] = ['tap', 'vut', 'dung', 'sai', 'tom', 'bong', 'tinh', 'khep', 'thang', 'thua', 'sao'];

/** Độ dài từng tiếng (s). */
export const TRO_TIENG_LEN: Readonly<Record<TroTieng, number>> = {
  tap: 0.07,
  vut: 0.3,
  dung: 0.42,
  sai: 0.38,
  tom: 0.45,
  bong: 0.38,
  tinh: 0.7,
  khep: 0.2,
  thang: 1.06,
  thua: 0.95,
  sao: 0.46,
};

/** Âm lượng riêng (so với nhau). */
export const TRO_TIENG_GAIN: Readonly<Record<TroTieng, number>> = {
  tap: 0.35,
  vut: 0.4,
  dung: 0.42,
  sai: 0.45,
  tom: 0.55,
  bong: 0.45,
  tinh: 0.32,
  khep: 0.5,
  thang: 0.45,
  thua: 0.45,
  sao: 0.32,
};

/** Tần số nốt (Hz) theo tên — đủ cho các tiếng dưới. */
const F = { G3: 196, C4: 261.63, Eb4: 311.13, G4: 392, C5: 523.25, E5: 659.25, G5: 783.99, B5: 987.77, C6: 1046.5, E6: 1318.51, G6: 1567.98 };

/** Dãy nhiễu có hạt (LCG) −1…1 — lần nào cũng như nhau. */
function noise(seed: number): () => number {
  let s = seed >>> 0 || 1;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 2 ** 31 - 1;
  };
}

type Kieu = 'sine' | 'tri' | 'square';
const TAU = Math.PI * 2;

const song = (kieu: Kieu, pha: number): number => {
  const p = pha - Math.floor(pha);
  if (kieu === 'sine') return Math.sin(TAU * p);
  if (kieu === 'tri') return 1 - 4 * Math.abs(p - 0.5);
  return p < 0.5 ? 0.6 : -0.6; // vuông nhỏ (đỡ chói)
};

/**
 * Cộng một nốt vào [out]: bắt đầu [t0] s, dài [dai] s, tần số trượt [f0] → [f1], bao âm lượng lên 5 ms rồi tắt dần (mũ [tat]).
 */
function not(out: Float32Array, rate: number, o: { t0: number; dai: number; f0: number; f1?: number; kieu: Kieu; vol?: number; tat?: number }): void {
  const i0 = Math.round(o.t0 * rate);
  const n = Math.round(o.dai * rate);
  const f1 = o.f1 ?? o.f0;
  let pha = 0;
  for (let j = 0; j < n && i0 + j < out.length; j++) {
    const t = j / rate;
    const k = j / n;
    const f = o.f0 + (f1 - o.f0) * k;
    pha += f / rate;
    const env = Math.min(1, t / 0.005) * Math.exp(-(o.tat ?? 4) * k) * (1 - k);
    out[i0 + j] += (o.vol ?? 1) * env * song(o.kieu, pha);
  }
}

/** Chuẩn hoá đỉnh 1, mờ đầu / cuối [fade] mẫu (không lách cách). */
function finish(out: Float32Array<ArrayBuffer>, fade: number): Float32Array<ArrayBuffer> {
  let m = 0;
  for (const v of out) m = Math.max(m, Math.abs(v));
  if (m > 0) for (let i = 0; i < out.length; i++) out[i] /= m;
  const f = Math.min(fade, Math.floor(out.length / 2));
  for (let i = 0; i < f; i++) {
    out[i] *= i / f;
    out[out.length - 1 - i] *= i / f;
  }
  return out;
}

/** Mẫu tiếng [id] ở tần số lấy mẫu [rate]. */
export function troSamples(id: TroTieng, rate: number): Float32Array<ArrayBuffer> {
  const out = new Float32Array(Math.max(2, Math.round(rate * TRO_TIENG_LEN[id])));
  const rnd = noise(TRO_TIENG.indexOf(id) * 31 + 7);
  switch (id) {
    case 'tap':
      // bấm nút: tam giác 660 Hz, 60 ms
      not(out, rate, { t0: 0, dai: 0.06, f0: 660, kieu: 'tri', tat: 3 });
      break;
    case 'vut': {
      // quăng cần / nhấc cá: nhiễu dải ~700 Hz, phồng lên rồi tắt
      let lo = 0;
      let lo2 = 0;
      const a = 1 - Math.exp((-TAU * 1100) / rate);
      const b = 1 - Math.exp((-TAU * 450) / rate);
      for (let i = 0; i < out.length; i++) {
        const k = i / out.length;
        lo += a * (rnd() - lo);
        lo2 += b * (lo - lo2);
        out[i] = (lo - lo2) * Math.sin(Math.PI * Math.min(1, k * 1.15));
      }
      break;
    }
    case 'dung':
      // đúng: "coin" Si 5 → Mi 6 (70 ms) + 110 ms sau "correct" Mi 5 → Si 5 cách 90 ms
      not(out, rate, { t0: 0, dai: 0.07, f0: F.B5, kieu: 'square', vol: 0.6, tat: 1 });
      not(out, rate, { t0: 0.07, dai: 0.09, f0: F.E6, kieu: 'square', vol: 0.6, tat: 2 });
      not(out, rate, { t0: 0.11, dai: 0.16, f0: F.E5, kieu: 'tri', tat: 2 });
      not(out, rate, { t0: 0.2, dai: 0.22, f0: F.B5, kieu: 'tri', tat: 3 });
      break;
    case 'sai':
      // sai: hai nốt vuông trầm trượt xuống 220 → 150, 165 → 110 Hz
      not(out, rate, { t0: 0, dai: 0.17, f0: 220, f1: 150, kieu: 'square', tat: 1.5 });
      not(out, rate, { t0: 0.17, dai: 0.21, f0: 165, f1: 110, kieu: 'square', tat: 2 });
      break;
    case 'tom': {
      // tõm nước (Câu cá): "bloop" sin trượt lên 260 → 900 Hz + bắn nước — nhiễu lọc thấp tắt dần
      not(out, rate, { t0: 0, dai: 0.12, f0: 260, f1: 900, kieu: 'sine', tat: 2 });
      let lo = 0;
      const a = 1 - Math.exp((-TAU * 1600) / rate);
      for (let i = 0; i < out.length; i++) {
        const t = i / rate;
        lo += a * (rnd() - lo);
        out[i] += 0.9 * lo * Math.min(1, Math.max(0, t - 0.03) / 0.02) * Math.exp(-t * 9);
      }
      break;
    }
    case 'bong':
      // bong bóng vào hang (Đưa cá): 4 tiếng "bóp" nhỏ, mỗi tiếng sin trượt lên nhanh
      [0, 0.07, 0.15, 0.24].forEach((t0, j) => {
        const f = 420 + j * 150;
        not(out, rate, { t0, dai: 0.08 + j * 0.01, f0: f, f1: f * 2.1, kieu: 'sine', vol: 1 - j * 0.15, tat: 3 });
      });
      break;
    case 'tinh':
      // ngọc "tinh" (Xâu ngọc): chuông cao Đô 7 + bồi âm, ngân
      for (const [f, v] of [
        [2093, 1],
        [3136, 0.4],
        [4186, 0.18],
      ] as const)
        not(out, rate, { t0: 0, dai: 0.7, f0: f, kieu: 'sine', vol: v, tat: 5 });
      break;
    case 'khep': {
      // trai khép (Mò ngọc): "cạch" trầm — sin 180 → 110 Hz tắt nhanh + tiếng gõ nhiễu lọc thấp 25 ms
      not(out, rate, { t0: 0, dai: 0.18, f0: 180, f1: 110, kieu: 'sine', tat: 4 });
      let lo = 0;
      const a = 1 - Math.exp((-TAU * 900) / rate);
      for (let i = 0; i < out.length; i++) {
        const t = i / rate;
        lo += a * (rnd() - lo);
        out[i] += 0.8 * lo * Math.exp(-t * 80);
      }
      break;
    }
    case 'thang':
      // thắng: Đô 5 Mi 5 Son 5 Đô 6 Son 5 Đô 6, cách 110 ms, nốt cuối 0,5 s
      [F.C5, F.E5, F.G5, F.C6, F.G5, F.C6].forEach((f, j) => {
        not(out, rate, { t0: j * 0.11, dai: j === 5 ? 0.5 : 0.14, f0: f, kieu: 'tri', tat: j === 5 ? 3 : 1.5 });
        not(out, rate, { t0: j * 0.11, dai: j === 5 ? 0.5 : 0.14, f0: f * 2, kieu: 'sine', vol: 0.2, tat: 3 });
      });
      break;
    case 'thua':
      // thua: Son 4 Mi♭ 4 Đô 4 Son 3, cách 160 ms, nốt cuối 0,45 s
      [F.G4, F.Eb4, F.C4, F.G3].forEach((f, j) => not(out, rate, { t0: j * 0.16, dai: j === 3 ? 0.45 : 0.2, f0: f, kieu: 'tri', tat: j === 3 ? 2.5 : 1.5 }));
      break;
    case 'sao':
      // sao: Đô 6 Mi 6 Son 6, cách 70 ms
      [F.C6, F.E6, F.G6].forEach((f, j) => not(out, rate, { t0: j * 0.07, dai: 0.3, f0: f, kieu: 'sine', tat: 4 }));
      break;
  }
  return finish(out, Math.max(4, Math.round(rate * 0.004)));
}

/* ---------- nhạc nền ngũ cung (R-TRO-12) ---------- */

export type NhacTong = 'cau-ca' | 'dua-ca' | 'xau-chuoi' | 'mo-ngoc';

export interface NotNhac {
  /** giây kể từ đầu vòng nhạc */
  t: number;
  f: number;
  dai: number;
  vol: number;
  kieu: 'sine' | 'triangle';
}

interface Tong {
  /** 5 bậc ngũ cung (Hz, quãng tám giữa) */
  thang: readonly number[];
  /** giây mỗi bước */
  buoc: number;
  /** giai điệu 32 bước: bậc (0–4, +5 = quãng tám trên), −1 = nghỉ */
  giai: readonly number[];
  /** trầm: bậc ở bước 0, 8, 16, 24 */
  tram: readonly number[];
  kieu: 'sine' | 'triangle';
  /** ngân của nốt giai điệu (s) */
  ngan: number;
}

const _ = -1;
/** Đô cung (C D E G A), Rê (D E F♯ A B), La vũ (A C D E G), Son cung (G A B D E). */
const TONG: Readonly<Record<NhacTong, Tong>> = {
  'cau-ca': {
    thang: [261.63, 293.66, 329.63, 392, 440],
    buoc: 0.4,
    giai: [2, _, 4, _, 5, _, 4, 2, 3, _, _, _, 2, _, 1, _, 0, _, 2, _, 3, _, 4, 3, 2, _, _, _, 1, _, _, _],
    tram: [0, 3, 4, 3],
    kieu: 'triangle',
    ngan: 0.9,
  },
  'dua-ca': {
    thang: [293.66, 329.63, 369.99, 440, 493.88],
    buoc: 0.33,
    giai: [0, 2, 3, _, 4, _, 3, _, 5, _, 4, 3, 2, _, _, _, 3, 4, 5, _, 6, _, 5, 4, 3, _, 2, _, 1, _, _, _],
    tram: [0, 3, 1, 3],
    kieu: 'triangle',
    ngan: 0.6,
  },
  'xau-chuoi': {
    thang: [220, 261.63, 293.66, 329.63, 392],
    buoc: 0.46,
    giai: [5, _, _, 7, _, _, 6, _, 4, _, _, _, 3, _, _, _, 5, _, 6, _, 8, _, 7, _, 6, _, _, _, 5, _, _, _],
    tram: [0, 3, 2, 0],
    kieu: 'sine',
    ngan: 1.4,
  },
  'mo-ngoc': {
    // lững lờ như sóng: bước dài, giai điệu đi lên xuống từng bậc, nhiều nghỉ
    thang: [196, 220, 246.94, 293.66, 329.63],
    buoc: 0.5,
    giai: [5, _, 6, _, 7, _, _, _, 6, _, 5, _, 4, _, _, _, 3, _, 4, _, 5, _, 7, _, 6, _, _, _, 5, _, _, _],
    tram: [0, 3, 4, 0],
    kieu: 'sine',
    ngan: 1.2,
  },
};

/** Số bước một vòng nhạc. */
export const NHAC_BUOC = 32;

/** Giây mỗi bước của tông [tong]. */
export const buocNhac = (tong: NhacTong): number => TONG[tong].buoc;

/** Độ dài một vòng (s). */
export const vongNhac = (tong: NhacTong): number => TONG[tong].buoc * NHAC_BUOC;

const bac = (tg: Tong, b: number): number => tg.thang[b % 5] * 2 ** Math.floor(b / 5);

/** Nốt của bước [i] (đếm từ đầu, lặp vòng): giai điệu (nếu không nghỉ) + trầm ở bước 0 / 8 / 16 / 24. */
export function notBuoc(tong: NhacTong, i: number): NotNhac[] {
  const tg = TONG[tong];
  const j = ((i % NHAC_BUOC) + NHAC_BUOC) % NHAC_BUOC;
  const t = i * tg.buoc;
  const out: NotNhac[] = [];
  const g = tg.giai[j];
  if (g >= 0) out.push({ t, f: bac(tg, g), dai: tg.ngan, vol: 0.5, kieu: tg.kieu });
  if (j % 8 === 0) out.push({ t, f: bac(tg, tg.tram[j / 8]) / 2, dai: tg.buoc * 7, vol: 0.32, kieu: 'sine' });
  return out;
}

/**
 * Lịch nhạc: các nốt có lúc bắt đầu trong [tu, den) (giây từ đầu nhạc), kèm chỉ số bước kế tiếp cần lên lịch. Người gọi giữ
 * [buocKe] (bước đầu chưa lên lịch) — lên lịch trước ~0,4 s, mỗi ~120 ms gọi lại (không bỏ sót, không trùng).
 */
export function lichNhac(tong: NhacTong, buocKe: number, den: number): { not: NotNhac[]; buocKe: number } {
  const b = TONG[tong].buoc;
  const out: NotNhac[] = [];
  let i = buocKe;
  while (i * b < den) out.push(...notBuoc(tong, i++));
  return { not: out, buocKe: i };
}
