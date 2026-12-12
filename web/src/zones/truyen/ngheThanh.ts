/**
 * Luật trò **Nghe thanh** (R-TRO-21, V-363 — Mặc Ông dạy bốn thanh, Chuông Rùa): 8 lượt, mỗi lượt một âm tiết ở một thanh, mỗi thanh đúng
 * 2 lượt (trộn); ≥ 6 / 8 là qua; sai → hiện đúng rồi đi tiếp; trượt → chơi lại ngay; không lưu sai (V-206). Giao diện chờ thiết kế
 * `tro-nghe-thanh` — bản tạm khung thoại dùng `luaChon` (3 nút). Thuần.
 */

export type Thanh = 1 | 2 | 3 | 4;
export const THANH: readonly Thanh[] = [1, 2, 3, 4];
/** Âm tiết dùng cho trò (16 âm = 4 âm tiết × 4 thanh — R-AM-11). */
export const AM_TIET = ['ma', 'ba', 'da', 'yi'] as const;
export type AmTiet = (typeof AM_TIET)[number];

export const SO_LUOT = 8;
export const DAT = 6;

/** Nguyên âm mang dấu của từng âm tiết + bốn dấu. */
const DAU: Readonly<Record<AmTiet, readonly [string, string, string, string]>> = {
  ma: ['mā', 'má', 'mǎ', 'mà'],
  ba: ['bā', 'bá', 'bǎ', 'bà'],
  da: ['dā', 'dá', 'dǎ', 'dà'],
  yi: ['yī', 'yí', 'yǐ', 'yì'],
};

/** Âm tiết [am] có dấu thanh [t] (`ma`, 3 → `mǎ`). */
export const coDau = (am: AmTiet, t: Thanh): string => DAU[am][t - 1];

/** Tên thanh hiển thị. */
export const TEN_THANH: Readonly<Record<Thanh, string>> = { 1: 'Thanh 1 — cao, ngang', 2: 'Thanh 2 — đi lên', 3: 'Thanh 3 — võng xuống', 4: 'Thanh 4 — giáng xuống' };

/** Mã âm của âm tiết (R-AM-11): `thanh-ma3`. */
export const maAmThanh = (am: AmTiet, t: Thanh): string => `thanh-${am}${t}`;

export interface Luot {
  am: AmTiet;
  thanh: Thanh;
}

/**
 * Các lượt của một ván: mỗi thanh xuất hiện `so / 4` lần (8 → 2 lần), thứ tự trộn; âm tiết ngẫu nhiên trong [amTiet].
 * [rand] trả 0…1 (test truyền hàm cố định).
 */
export function taoLuot(rand: () => number, so = SO_LUOT, amTiet: readonly AmTiet[] = AM_TIET): Luot[] {
  const thanh: Thanh[] = [];
  for (let i = 0; i < so; i++) thanh.push(THANH[i % 4]);
  for (let i = thanh.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [thanh[i], thanh[j]] = [thanh[j], thanh[i]];
  }
  return thanh.map((t) => ({ am: amTiet[Math.floor(rand() * amTiet.length) % amTiet.length], thanh: t }));
}

/** Chấm ván: số đúng + qua chưa (≥ [dat]). */
export function cham(luot: readonly Luot[], chon: readonly (Thanh | null)[], dat = DAT): { dung: number; qua: boolean } {
  const dung = luot.filter((l, i) => chon[i] === l.thanh).length;
  return { dung, qua: dung >= dat };
}

/** Ba lựa chọn cho bản tạm khung thoại (≤ 3 nút — R-NPC-2): thanh đúng + 2 thanh khác, xếp tăng dần. */
export function luaChon(dung: Thanh, rand: () => number): Thanh[] {
  const khac = THANH.filter((t) => t !== dung);
  const bo = khac[Math.floor(rand() * khac.length) % khac.length];
  return THANH.filter((t) => t !== bo);
}
