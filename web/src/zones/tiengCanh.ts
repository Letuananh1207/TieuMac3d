/**
 * Tiếng cảnh (V-354): **nền theo vùng** (R-AM-10 — chim ngày, dế đêm, gió) và **tiếng con vật** kêu thỉnh thoảng (R-AM-9 — trâu, dê,
 * gà, bò), to nhỏ theo khoảng cách, lệch tai theo hướng camera (như mõ — R-AM-1). Thuần (không DOM / Web Audio) — `tiengCanh.ts` ghép,
 * `ui/canhAm.ts` phát.
 */

/** Tên file nền (`nhac/canh/<id>.mp3`) — trùng `NEN_FILE` của `ui/canhAm.ts`. */
export type NenId = 'chim-vuon' | 'chim-rung' | 'de-men' | 'gio-truc' | 'gio-nui';

/** Một lớp nền: file + mức (0…1, nhân `NEN_VOL`). */
export interface LopNen {
  id: NenId;
  muc: number;
}

/** Bộ nền ngày / đêm của một cảnh. */
export interface BoNen {
  ngay: readonly LopNen[];
  dem: readonly LopNen[];
}

/** Âm lượng máy tối đa của nền (dưới nhạc vùng — nền chỉ là không khí). */
export const NEN_VOL = 0.22;
/** Trong nhà: nền còn chừng này (nghe vọng ngoài sân). */
export const NEN_TRONG_NHA = 0.35;
/** Lên / xuống (s) từ 0 tới đầy — màn che, đổi ngày ↔ đêm. */
export const NEN_RAMP = 2;

const LANG: BoNen = { ngay: [{ id: 'chim-vuon', muc: 1 }], dem: [{ id: 'de-men', muc: 1 }] };

/**
 * Nền từng cảnh (R-AM-10). Không có trong bảng → im: Chợ Đêm (đã ồn chợ + nhạc), Long Cung (dưới nước), cảnh trong nhà. Thung Trúc
 * thêm gió lùa trúc (róc rách mương + mưa phùn vẫn ở R-AM-3).
 */
export const NEN_CANH: Readonly<Record<string, BoNen>> = {
  'lang-que': LANG,
  'nha-ta': LANG,
  'tong-mon': { ngay: [{ id: 'chim-rung', muc: 0.7 }], dem: [{ id: 'de-men', muc: 0.8 }] },
  'rung-truc': {
    ngay: [
      { id: 'chim-rung', muc: 0.75 },
      { id: 'gio-truc', muc: 0.5 },
    ],
    dem: [
      { id: 'de-men', muc: 0.7 },
      { id: 'gio-truc', muc: 0.5 },
    ],
  },
  'tu-cam-thanh': { ngay: [{ id: 'chim-rung', muc: 0.8 }], dem: [{ id: 'de-men', muc: 0.8 }] },
  'truong-thanh': { ngay: [{ id: 'gio-nui', muc: 0.8 }], dem: [{ id: 'gio-nui', muc: 0.8 }] },
  'to-lua': { ngay: [{ id: 'gio-nui', muc: 0.6 }], dem: [{ id: 'gio-nui', muc: 0.6 }] },
};

/** Đêm của tiếng cảnh (giờ VN): 19:00 – 5:00 — dế thay chim, con vật ngủ (không kêu). */
export const laDemCanh = (gio: number): boolean => gio >= 19 || gio < 5;

export interface NenCanh {
  /** id cảnh (`SceneSpec` đang đứng) */
  canh: string;
  /** giờ VN (0…24) */
  gio: number;
  /** màn che / màn tải / đổi cảnh / trò chơi 2D → im */
  im: boolean;
  /** đang trong nhà */
  trongNha: boolean;
}

/** Mức đích (0…1, đã nhân `NEN_VOL`) của từng file nền ở khung này — file không có tên trong kết quả = 0. */
export function nenDich(c: NenCanh): Partial<Record<NenId, number>> {
  const bo = NEN_CANH[c.canh];
  const out: Partial<Record<NenId, number>> = {};
  if (!bo || c.im) return out;
  const k = NEN_VOL * (c.trongNha ? NEN_TRONG_NHA : 1);
  for (const l of laDemCanh(c.gio) ? bo.dem : bo.ngay) out[l.id] = Math.max(out[l.id] ?? 0, l.muc * k);
  return out;
}

/** Mọi file nền cảnh [canh] có thể dùng (ngày + đêm). */
export function nenCuaCanh(canh: string): NenId[] {
  const bo = NEN_CANH[canh];
  return bo ? [...new Set([...bo.ngay, ...bo.dem].map((l) => l.id))] : [];
}

/* ---------------- con vật (R-AM-9) ---------------- */

export type LoaiThu = 'trau' | 'de' | 'ga' | 'bo';

export interface TiengThu {
  /** file (`nhac/canh/<file>.mp3`) — chọn ngẫu nhiên mỗi lần kêu */
  files: readonly string[];
  /** khoảng nghỉ giữa hai lần kêu của một con (s) */
  khoang: readonly [number, number];
  /** âm lượng khi đứng sát */
  vol: number;
  /** tốc độ phát (cao độ): trâu trầm hơn bò */
  rate: number;
  /** xa từ chừng này (m) trở lên → không nghe */
  xa: number;
}

export const TIENG_THU: Readonly<Record<LoaiThu, TiengThu>> = {
  trau: { files: ['trau-1', 'trau-2'], khoang: [25, 55], vol: 0.5, rate: 0.85, xa: 32 },
  bo: { files: ['trau-1', 'trau-2'], khoang: [25, 55], vol: 0.45, rate: 1, xa: 28 },
  de: { files: ['de-1', 'de-2'], khoang: [18, 45], vol: 0.4, rate: 1, xa: 24 },
  ga: { files: ['ga-1', 'ga-2'], khoang: [12, 30], vol: 0.35, rate: 1, xa: 20 },
};

/** Gà trống gáy (thay tiếng cục tác) lúc sáng sớm 5:00 – 8:00 giờ VN, xác suất mỗi lần kêu. */
export const GA_GAY = { file: 'ga-gay', tu: 5, den: 8, xacSuat: 0.35, vol: 0.4 } as const;

/** Gần hơn chừng này (m) → đầy. */
export const THU_FULL = 3;

/** Âm lượng 0…1 theo khoảng cách (chỉ x, z): ≤ 3 m → 1, giảm đều, ≥ [xa] → 0. */
export function thuVolume(dist: number, xa: number): number {
  if (!(dist > THU_FULL)) return 1;
  if (dist >= xa) return 0;
  return (xa - dist) / (xa - THU_FULL);
}

/** Khoảng nghỉ tới lần kêu sau (s): [r] ∈ [0, 1) ngẫu nhiên. */
export function henKe(loai: LoaiThu, r: number): number {
  const [a, b] = TIENG_THU[loai].khoang;
  return a + (b - a) * Math.min(1, Math.max(0, r));
}

/** Lần kêu đầu sau khi vào cảnh (s): rải trong cả khoảng nghỉ — các con không kêu cùng lúc. */
export function henDau(loai: LoaiThu, r: number): number {
  return 3 + TIENG_THU[loai].khoang[1] * Math.min(1, Math.max(0, r));
}

/** File + âm lượng của một lần kêu: [r1] chọn file, [r2] gà trống gáy buổi sớm. */
export function tiengKeu(loai: LoaiThu, gio: number, r1: number, r2: number): { file: string; vol: number; rate: number } {
  const t = TIENG_THU[loai];
  if (loai === 'ga' && gio >= GA_GAY.tu && gio < GA_GAY.den && r2 < GA_GAY.xacSuat) return { file: GA_GAY.file, vol: GA_GAY.vol, rate: 1 };
  const file = t.files[Math.min(t.files.length - 1, Math.floor(Math.max(0, r1) * t.files.length))];
  return { file, vol: t.vol, rate: t.rate };
}
