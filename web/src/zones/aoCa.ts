/**
 * Số + chữ thuần của **bảng ao** (R-NONG-9, bảng `ui/bangAoCa.ts`): ô lưới 6 × 3 mỗi ô một con (xếp vàng → chép → diếc, cá lớn có
 * cờ `big` để vẽ to hơn), ô trống, lật trang; mỗi con có **thẻ riêng** khi lướt / chạm (V-144): tên, tiến độ lớn theo loài (R-NONG-10),
 * tình trạng, No / Đói + món ăn (V-145 — `thungThucAn.ts` `fishCard`, cùng kiểu thẻ gà / bò). Cho ăn chỉ ở thùng thức ăn chung. Không DOM.
 */
import { FISH_KINDS, pondFish, type Fish, type FishKind, type NongState } from './nong';
import { settleNong } from './nongNo';
import { fishCard, type LifeCard } from './thungThucAn';

export const POND_COLS = 6;
export const POND_ROWS = 3;
export const POND_PER_PAGE = POND_COLS * POND_ROWS;

export interface PondCell extends LifeCard {
  kind: FishKind;
  /** đã lớn (R-NONG-10) */
  big: boolean;
  /** "Đang lớn" / "Đã lớn — câu được Cá chép lớn" */
  state: string;
}

export interface PondView {
  /** đúng [POND_PER_PAGE] ô; `null` = ô trống */
  cells: (PondCell | null)[];
  page: number;
  pages: number;
  pageText: string;
  count: number;
}

/** Thẻ một con [f] (đã tính tới [now] — `settleNong`). */
export function pondCell(f: Fish, now: number): PondCell {
  const c = fishCard(f, now);
  return { kind: f.k, big: c.done, ...c };
}

/** Bảng ao lúc [now] (ms), trang [page] (0…; quá → trang cuối). */
export function pondView(s0: NongState, now: number, page = 0): PondView {
  const s = settleNong(s0, now);
  const fish = [...pondFish(s)].sort((a, b) => FISH_KINDS.indexOf(b.k) - FISH_KINDS.indexOf(a.k) || a.t - b.t);
  const pages = Math.max(1, Math.ceil(fish.length / POND_PER_PAGE));
  const p = Math.min(Math.max(0, Math.floor(page)), pages - 1);
  const slice = fish.slice(p * POND_PER_PAGE, (p + 1) * POND_PER_PAGE).map((f) => pondCell(f, now));
  return {
    cells: [...slice, ...Array.from({ length: POND_PER_PAGE - slice.length }, () => null)],
    page: p,
    pages,
    pageText: `${p + 1}/${pages}`,
    count: fish.length,
  };
}
