/**
 * Bộ âm thanh trò chơi (V-309 — R-TRO-18, R-AM-7): bảng tiếng mẫu (file CC0 đóng gói trong app, `web/src/nhac/tro/tieng/`), nhạc nền
 * riêng từng trò (`web/src/nhac/tro/<bài>.mp3`, ~64 kbps, lặp liền), âm lượng trộn, giới hạn số tiếng cùng lúc, đếm chuỗi đúng (combo).
 * Phần thuần (có test) — nối Web Audio ở `troAm.ts`. Nguồn + giấy phép từng file: `web/src/nhac/LICENSES.md`.
 */
import type { NhacTong, TroTieng } from './troSound';

/** Tiếng mẫu (file) thêm cho từng trò — tên file = mã. */
export type TiengFile =
  | 'combo'
  | 'nuoc'
  | 'can'
  | 'keo'
  | 'hoang'
  | 'nhac'
  | 'dap'
  | 'lo'
  | 'nhat'
  | 'lac'
  | 'du-cau'
  | 'mo-trai'
  | 'het-gio'
  | 'quan'
  | 'quan-npc'
  | 'vao-ban'
  | 'sang'
  | 'hoa'
  | 'hay'
  | 'duoc'
  | 'truot';

/** Mọi tiếng trò: tiếng tự tổng hợp (R-TRO-12) + tiếng mẫu. */
export type AmTro = TroTieng | TiengFile;

/**
 * Tiếng nào phát bằng file mẫu (CC0). Tiếng tự tổng hợp cũ có file thì file thay (tổng hợp chỉ là dự phòng khi chưa nạp / không giải mã
 * được); tiếng mẫu mới không có bản tổng hợp → chưa nạp thì im.
 */
export const TIENG_FILE: readonly AmTro[] = [
  'tap',
  'dung',
  'sai',
  'bong',
  'tinh',
  'combo',
  'nuoc',
  'can',
  'keo',
  'hoang',
  'nhac',
  'dap',
  'lo',
  'nhat',
  'lac',
  'du-cau',
  'mo-trai',
  'het-gio',
  'quan',
  'quan-npc',
  'vao-ban',
  'sang',
  'hoa',
  'hay',
  'duoc',
  'truot',
];

/** Âm lượng riêng tiếng mẫu (so với nhau, trước âm lượng chung `VOL.tieng`). */
export const TIENG_FILE_GAIN: Readonly<Record<TiengFile, number>> = {
  combo: 0.45,
  nuoc: 0.7,
  can: 0.6,
  keo: 0.5,
  hoang: 0.55,
  nhac: 0.6,
  dap: 0.6,
  lo: 0.5,
  nhat: 0.55,
  lac: 0.6,
  'du-cau': 0.45,
  'mo-trai': 0.5,
  'het-gio': 0.5,
  quan: 0.85,
  'quan-npc': 0.7,
  'vao-ban': 0.6,
  sang: 0.45,
  hoa: 0.55,
  hay: 0.4,
  duoc: 0.3,
  truot: 0.35,
};

/** Âm lượng tiếng mẫu đè tiếng tổng hợp cùng mã (file to nhỏ khác bản tổng hợp). */
export const TIENG_FILE_GAIN_CU: Readonly<Partial<Record<TroTieng, number>>> = {
  tap: 0.5,
  dung: 0.55,
  sai: 0.5,
  bong: 0.6,
  tinh: 0.5,
};

/** Bài nhạc nền: 4 trò Long Cung + Ngũ Tử Kỳ (`co`). Đàn cầm không nhạc nền (đè tiếng đàn — R-TRO-18). */
export type NhacBai = NhacTong | 'co';

/** Bài nhạc nền từng trò: file + độ dài vòng lặp (giây — file đã cắt + nối mờ đuôi vào đầu nên lặp liền). */
export const NHAC_BAI: Readonly<Record<NhacBai, { file: string; giay: number }>> = {
  'cau-ca': { file: 'cau-ca', giay: 118 },
  'dua-ca': { file: 'dua-ca', giay: 118.8 },
  'xau-chuoi': { file: 'xau-chuoi', giay: 117 },
  'mo-ngoc': { file: 'mo-ngoc', giay: 118 },
  co: { file: 'co', giay: 99.2 },
};

/** Âm lượng chung: nhạc nền ~0,35, tiếng ~0,7 (R-AM-7). Tông tổng hợp dự phòng nhỏ hơn (nốt đơn sáng hơn bản thu). */
export const VOL = { nhac: 0.35, nhacTongHop: 0.2, tieng: 0.7 } as const;

/** Lên / xuống nhạc nền: hằng thời gian (s) — ~0,5 s tới gần đủ (R-TRO-18). */
export const NHAC_TAU = 0.15;
/** Sau khi xuống dần, dừng nguồn sau chừng này (ms). */
export const NHAC_TAT_MS = 600;

/** Tối đa chừng này tiếng phát cùng lúc — tiếng mới khi đã đủ thì bỏ (không vỡ tiếng chồng — R-AM-7). */
export const TOI_DA_TIENG = 6;

/** Tiếng combo: từ lần đúng liên tiếp thứ này, mỗi lần đúng thêm tiếng combo (R-TRO-18). */
export const COMBO_TU = 3;
/** Tiếng combo phát sau tiếng đúng chừng này (s) — khỏi lấp tiếng đúng. */
export const COMBO_TRE = 0.16;

/** Đếm chuỗi đúng liên tiếp: `dung()` trả độ dài chuỗi mới; sai / ván mới → về 0. */
export class DemChuoi {
  private n = 0;

  get chuoi(): number {
    return this.n;
  }

  dung(): number {
    return ++this.n;
  }

  sai(): void {
    this.n = 0;
  }

  /** Có tiếng / chữ combo không (chuỗi ≥ `COMBO_TU`). */
  get combo(): boolean {
    return this.n >= COMBO_TU;
  }
}

/**
 * Vùng lặp của bài đã giải mã: MP3 có thể có đoạn đệm im (0) đầu file tuỳ trình duyệt → bắt đầu ở mẫu khác 0 đầu tiên, dài đúng
 * [giay] (vòng đã nối liền khi cắt). File ngắn hơn → lặp cả file.
 */
export function vungLap(data: Float32Array, rate: number, giay: number): { dau: number; cuoi: number } {
  let i = 0;
  const max = Math.min(data.length, Math.round(rate * 0.2)); // đệm không quá 0,2 s
  while (i < max && Math.abs(data[i]) < 1e-6) i++;
  if (i >= max) i = 0;
  const dau = i / rate;
  const cuoi = Math.min(data.length / rate, dau + giay);
  return { dau, cuoi };
}

/** Bộ đếm tiếng đang phát (giới hạn `TOI_DA_TIENG`): `xin()` → được phát không; tiếng hết thì `tra()`. */
export class SoTieng {
  private n = 0;

  constructor(private readonly toiDa = TOI_DA_TIENG) {}

  get dang(): number {
    return this.n;
  }

  xin(): boolean {
    if (this.n >= this.toiDa) return false;
    this.n++;
    return true;
  }

  tra(): void {
    this.n = Math.max(0, this.n - 1);
  }
}
