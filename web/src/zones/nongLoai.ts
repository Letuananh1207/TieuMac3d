/**
 * Bảng loài nông trại (V-195/196 — R-NONG-13/17): vật nuôi mới **vịt · ngỗng · thỏ** (ở chuồng chung: vịt / ngỗng chuồng gà, thỏ
 * chuồng bò — R-NONG-18), sức chứa, sản phẩm; **cá giống từng loài** (diếc · chép · vàng). Tách khỏi `nong.ts` cho gọn — **bản TS
 * chép luật `app/lib/journey/nong_loai.dart`** (Dart là gốc). Thuần — không import gì.
 */

/** Hai chuồng: chuồng gà (gia cầm) · chuồng bò (chuồng lớn). */
export type Pen = 'ga' | 'bo';

/** Vật nuôi mới (đợt 1 — V-196); lưu từng con ở `NongState.thu`. */
export const THU = ['vit', 'ngong', 'tho'] as const;
export type Thu = (typeof THU)[number];
export const isThu = (k: unknown): k is Thu => (THU as readonly unknown[]).includes(k);

/** Chuồng của loài (R-NONG-18): ăn cùng món với chủ chuồng (chuồng gà → Thóc, chuồng bò → Cỏ khô — R-NONG-17). */
export const THU_PEN: Readonly<Record<Thu, Pen>> = { vit: 'ga', ngong: 'ga', tho: 'bo' };
/** Sức chứa riêng từng loài (R-NONG-17). */
export const THU_MAX: Readonly<Record<Thu, number>> = { vit: 6, ngong: 3, tho: 4 };
/** Sản phẩm sau 24 giờ no (R-NONG-17). */
export const THU_PRODUCT = { vit: 'trung-vit', ngong: 'trung-ngong', tho: 'long-tho' } as const satisfies Record<Thu, string>;
export const THU_NAMES: Readonly<Record<Thu, string>> = { vit: 'Vịt', ngong: 'Ngỗng', tho: 'Thỏ' };

/** Cá giống từng loài (V-195 — R-NONG-13): mã kho → loài cá thả xuống ao. */
export const FISH_SEEDS = { 'ca-diec-giong': 'ca-diec', 'ca-chep-giong': 'ca-chep', 'ca-vang-giong': 'ca-vang' } as const;
export type FishSeed = keyof typeof FISH_SEEDS;
export const isFishSeed = (k: unknown): k is FishSeed => typeof k === 'string' && k in FISH_SEEDS;
/** Mã "cá giống" chung bản lưu cũ (trước V-195) → đọc thành cá diếc giống. */
export const OLD_SEED = 'ca-giong';
