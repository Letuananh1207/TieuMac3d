/**
 * Số + chữ thuần của **bảng ao** (R-NONG-9, bảng `ui/bangAoCa.ts`): ô lưới 6 × 3 mỗi ô một con (xếp vàng → chép → diếc, cá lớn có
 * cờ `big` để vẽ to hơn), ô trống, lật trang; mỗi con có **thẻ riêng** khi lướt / chạm (V-144): tên, tiến độ lớn (24 giờ — R-NONG-10),
 * tình trạng. Bảng không còn thanh đói / nút cho ăn (lõi cho ăn ở `nong.ts` giữ nguyên — chờ V-145). Không DOM.
 */
import { BIG_FISH_MS, bigFishItem, FISH_KINDS, NONG_NAMES, pondFish, type FishKind, type NongState } from './nong';
import { remainText } from './vuonHud';

export const POND_COLS = 6;
export const POND_ROWS = 3;
export const POND_PER_PAGE = POND_COLS * POND_ROWS;

export interface PondCell {
  kind: FishKind;
  /** ở ao ≥ 24 giờ (R-NONG-10) */
  big: boolean;
  /** "Cá chép" / "Cá chép lớn" */
  name: string;
  /** tiến độ lớn 0…1 (1 = đã lớn) */
  grow: number;
  /** "còn 5 giờ 12 phút → cá lớn" / "Đã lớn" */
  growText: string;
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

/** Thẻ một con thả lúc [t] (ms), xem lúc [now]. */
export function pondCell(kind: FishKind, t: number, now: number): PondCell {
  const age = Math.max(0, now - t);
  const big = age >= BIG_FISH_MS;
  const bigName = NONG_NAMES[bigFishItem(kind)];
  return {
    kind,
    big,
    name: big ? bigName : NONG_NAMES[kind],
    grow: Math.min(1, age / BIG_FISH_MS),
    growText: big ? 'Đã lớn' : `còn ${remainText(BIG_FISH_MS - age)} → cá lớn`,
    state: big ? `Đã lớn — câu được ${bigName}` : 'Đang lớn',
  };
}

/** Bảng ao lúc [now] (ms), trang [page] (0…; quá → trang cuối). */
export function pondView(s: NongState, now: number, page = 0): PondView {
  const fish = [...pondFish(s)].sort((a, b) => FISH_KINDS.indexOf(b.k) - FISH_KINDS.indexOf(a.k) || a.t - b.t);
  const pages = Math.max(1, Math.ceil(fish.length / POND_PER_PAGE));
  const p = Math.min(Math.max(0, Math.floor(page)), pages - 1);
  const slice = fish.slice(p * POND_PER_PAGE, (p + 1) * POND_PER_PAGE).map((f) => pondCell(f.k, f.t, now));
  return {
    cells: [...slice, ...Array.from({ length: POND_PER_PAGE - slice.length }, () => null)],
    page: p,
    pages,
    pageText: `${p + 1}/${pages}`,
    count: fish.length,
  };
}
