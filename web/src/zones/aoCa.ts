/**
 * Số + chữ thuần của **bảng ao** (R-NONG-9 — chờ thiết kế, mẫu Gemini `docs/phieu_thiet_ke/2026-11-20-anh-bang-ao-ca.md`): ô lưới
 * 6 × 3 mỗi ô một con (xếp vàng → chép → diếc, cá lớn có cờ `big` để vẽ to hơn), ô trống, lật trang, thanh đói `n/1440`, số gói
 * thức ăn. Không DOM — bảng (`ui/aoCaPanel.ts`) dựng sau khi có mẫu.
 */
import { FISH_FOOD, FISH_KINDS, FOOD_MAX, hungerNow, isBigFish, pondFish, type FishKind, type NongState } from './nong';

export const POND_COLS = 6;
export const POND_ROWS = 3;
export const POND_PER_PAGE = POND_COLS * POND_ROWS;

export interface PondCell {
  kind: FishKind;
  /** ở ao ≥ 24 giờ (R-NONG-10) */
  big: boolean;
}

export interface PondView {
  /** đúng [POND_PER_PAGE] ô; `null` = ô trống */
  cells: (PondCell | null)[];
  page: number;
  pages: number;
  pageText: string;
  count: number;
  hunger: number;
  hungerText: string;
  /** 0…1 cho thanh đói */
  frac: number;
  packs: number;
}

/** Bảng ao lúc [now] (ms), trang [page] (0…; quá → trang cuối). */
export function pondView(s: NongState, now: number, page = 0): PondView {
  const fish = [...pondFish(s)].sort((a, b) => FISH_KINDS.indexOf(b.k) - FISH_KINDS.indexOf(a.k) || a.t - b.t);
  const pages = Math.max(1, Math.ceil(fish.length / POND_PER_PAGE));
  const p = Math.min(Math.max(0, Math.floor(page)), pages - 1);
  const slice = fish.slice(p * POND_PER_PAGE, (p + 1) * POND_PER_PAGE).map((f) => ({ kind: f.k, big: isBigFish(f, now) }));
  const hunger = hungerNow(s, now);
  return {
    cells: [...slice, ...Array.from({ length: POND_PER_PAGE - slice.length }, () => null)],
    page: p,
    pages,
    pageText: `${p + 1}/${pages}`,
    count: fish.length,
    hunger,
    hungerText: `${hunger}/${FOOD_MAX}`,
    frac: hunger / FOOD_MAX,
    packs: s.kho[FISH_FOOD] ?? 0,
  };
}
