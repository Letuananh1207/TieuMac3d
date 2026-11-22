/**
 * Dắt vật nuôi đi dạo (R-NONG-20 — thiết kế 2026-11-22.14, V-196 / V-225): luật thuần (không DOM, không three) — một con đang dắt,
 * nút trên thẻ con (Dắt đi dạo / Thả về / Dắt con này / không có), phím T, giờ tự thôi dắt (chạng vạng 17:30 — R-NONG-18), chữ.
 * Ghép: `web/src/datDiDao.ts`; đường theo sau: `player/theoSau.ts`.
 */

/** Một con trong cảnh: loài + thứ tự trong đàn (như `AnimalPick` của thẻ con). */
export interface ConDat<K extends string = string> {
  k: K;
  i: number;
}

/** Nút trên thẻ con: dắt (chưa dắt con nào) · thả (thẻ của chính con đang dắt) · đổi (đang dắt con khác). */
export type NutDat = 'dat' | 'tha' | 'doi';

/** Chữ nút (chuỗi `petWalk`, `petWalkRelease`, `petWalkSwap` — `design/l10n/vi.arb`). */
export const NUT_DAT_TEXT: Readonly<Record<NutDat, string>> = { dat: 'Dắt đi dạo', tha: 'Thả về', doi: 'Dắt con này' };

/** Giờ ra bãi mặc định (R-NONG-18) khi cảnh không có kế hoạch ra / về. */
export const GIO_DAT: Readonly<{ from: number; to: number }> = { from: 6, to: 17.5 };

const same = (a: ConDat | null, b: ConDat | null): boolean => !!a && !!b && a.k === b.k && a.i === b.i;

/** Giờ [hour] (VN, 0…24; `null` = chưa biết → coi như ban ngày) có dắt được không: ban ngày [from, to) (R-NONG-18/20). */
export function datDuoc(hour: number | null, h: { from: number; to: number } = GIO_DAT): boolean {
  return hour === null || (hour >= h.from && hour < h.to);
}

/**
 * Nút trên thẻ con [the] khi đang dắt [dang] lúc [hour]: ban đêm → `null` (không nút); thẻ con đang dắt → thả; đang dắt con khác → đổi;
 * chưa dắt → dắt. Cá không đi qua đây (thẻ cá ở bảng ao — không có nút).
 */
export function nutTrenThe(the: ConDat, dang: ConDat | null, hour: number | null, h?: { from: number; to: number }): NutDat | null {
  if (same(the, dang)) return 'tha'; // đang dắt mà vừa quá giờ: vẫn cho thả (tự thôi dắt ngay sau đó)
  if (!datDuoc(hour, h)) return null;
  return dang ? 'doi' : 'dat';
}

/** Bấm nút [nut] trên thẻ con [the] → con đang dắt mới (`null` = không dắt con nào). Chỉ một con một lúc. */
export function bamNutDat<K extends string>(nut: NutDat, the: ConDat<K>, dang: ConDat<K> | null): ConDat<K> | null {
  if (nut === 'tha') return same(the, dang) ? null : dang;
  return { k: the.k, i: the.i };
}

/**
 * Phím T (máy tính): thẻ con [the] đang hiện có nút → làm đúng nút đó; không có thẻ (hoặc thẻ không nút) mà đang dắt → thả về.
 * Trả hành động: `{ nut, con }` (con = con của thẻ; thả từ phím không thẻ → con đang dắt), hoặc `null` (không làm gì).
 */
export function phimDat<K extends string>(the: ConDat<K> | null, dang: ConDat<K> | null, hour: number | null, h?: { from: number; to: number }): { nut: NutDat; con: ConDat<K> } | null {
  const nut = the ? nutTrenThe(the, dang, hour, h) : null;
  if (the && nut) return { nut, con: the };
  return dang ? { nut: 'tha', con: dang } : null;
}

/** Lý do tự thôi dắt: chạng vạng (hết giờ ra bãi) · con không còn (bán / đàn đổi). `null` = dắt tiếp. */
export function tuThoiDat(hour: number | null, conCon: boolean, h?: { from: number; to: number }): 'chang-vang' | 'mat' | null {
  if (!conCon) return 'mat';
  return datDuoc(hour, h) ? null : 'chang-vang';
}

/** Bóng chỉ báo: "Đang dắt {Tên}" (`petWalking`). */
export const dangDatText = (name: string): string => `Đang dắt ${name}`;

/** Chữ nổi khi tự thôi dắt / rời map: "{Tên} về chuồng rồi" (`petWalkHome`). */
export const veChuongText = (name: string): string => `${name} về chuồng rồi`;
