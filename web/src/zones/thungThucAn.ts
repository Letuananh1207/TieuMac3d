/**
 * Chữ + số của **thùng thức ăn chung** (R-NONG-14) và **thẻ con** (R-NONG-15 — một kiểu cho cá trong bảng ao, gà / bò con trong
 * cảnh): thẻ món trong bảng (trong thùng / trong túi / nguồn), hộp chọn số lượng ‹ n ›, câu báo, thẻ một con (tên, tiến độ, No / Đói,
 * món ăn). Thuần — không DOM (dựng: `ui/thungThucAnPanel.ts`, `ui/theCon.ts`). Chữ tiếng Việt (R-HUD-4).
 */
import { bigFishItem, feedInBag, kindLives, NONG_NAMES, type Fish, type NongState, type Pen, type Thu } from './nong';
import { isThu, THU_NAMES, THU_PEN } from './nongLoai';
import { FEED_OF, FEEDS, FISH_GROW_MS, isHungry, lifeLeft, PRODUCE_MS, type Feed, type Life } from './nongNo';
import type { Garden } from './vuon';
import { remainText } from './vuonHud';

export const THUNG_TITLE = 'Thùng thức ăn';
export const FEED_NAMES: Record<Feed, string> = { thoc: 'Thóc', 'co-kho': 'Cỏ khô', 'thuc-an-ca': 'Thức ăn cá' };
export const FEED_SOURCES: Record<Feed, string> = { thoc: 'Thu ở vườn', 'co-kho': 'Nhổ cỏ được', 'thuc-an-ca': 'Mua ở Cửa hàng nông trại' };

export interface FeedCard {
  item: Feed;
  name: string;
  /** phần đang trong thùng */
  inThung: number;
  /** trong túi (Thóc = Lúa kho vườn) */
  inBag: number;
  source: string;
}

/** 3 thẻ của bảng thùng theo thứ tự Thóc · Cỏ khô · Thức ăn cá. */
export const feedCards = (s: NongState, g: Garden): FeedCard[] =>
  FEEDS.map((item) => ({ item, name: FEED_NAMES[item], inThung: s.thung[item] ?? 0, inBag: feedInBag(s, g, item), source: FEED_SOURCES[item] }));

/** Phiến đầu thẻ: "Trong thùng: n". */
export const inThungText = (c: FeedCard): string => `Trong thùng: ${c.inThung}`;
/** Dòng dưới thẻ: nguồn + trong túi. */
export const bagText = (c: FeedCard): string => `Trong túi: ${c.inBag}`;

/** Số trong hộp chọn sau khi bấm ‹ / › ([delta]): giữ trong 1…[max]. */
export const pickCount = (n: number, delta: number, max: number): number => Math.max(1, Math.min(Math.max(1, max), Math.floor(n) + delta));

/** Túi trống mà bấm "Đổ vào". */
export const emptyBagText = (c: FeedCard): string => `Túi chưa có ${c.name} — ${c.source}`;
/** Đổ được. */
export const droppedText = (item: Feed, n: number): string => `Đã đổ ${n} ${FEED_NAMES[item]} vào thùng`;

/** Thẻ một con (cá / gà / bò con) — cùng kiểu (R-NONG-9, R-NONG-15). */
export interface LifeCard {
  name: string;
  /** tiến độ 0…1 (1 = có trứng / sữa / cá lớn) */
  grow: number;
  /** "còn 6 giờ → có trứng" / "Có trứng — nhặt ở ổ rơm"; đói → rỗng (dòng [fed] nói đủ — L-26) */
  growText: string;
  /** đủ mốc */
  done: boolean;
  hungry: boolean;
  /** "No" / "Đói — đổ Thóc vào thùng" */
  fed: string;
  /** "Ăn: Thóc" */
  food: string;
}

const fedText = (hungry: boolean, feed: Feed): string => (hungry ? `Đói — đổ ${FEED_NAMES[feed]} vào thùng` : 'No');

/** Loài có thẻ con trong cảnh: gà, bò con (chủ chuồng) + vịt · ngỗng · thỏ (R-NONG-17). */
export type AnimalKind = Pen | Thu;

/** Tên một con trên thẻ (gà theo màu). */
export const animalName = (s: NongState, k: AnimalKind, i: number): string => (k === 'bo' ? 'Bò con' : k === 'ga' ? (s.ga[i] === 'nau' ? 'Gà nâu' : 'Gà trắng') : THU_NAMES[k]);

/** Chữ khi đủ sản phẩm / tên sản phẩm (R-NONG-15/17). */
const READY: Record<AnimalKind, [done: string, what: string]> = {
  ga: ['Có trứng — nhặt ở ổ rơm', 'trứng'],
  bo: ['Có sữa — lấy ở chuồng bò', 'sữa'],
  vit: ['Có trứng — nhặt ở chuồng gà', 'trứng'],
  ngong: ['Có trứng — nhặt ở chuồng gà', 'trứng'],
  tho: ['Có lông — lấy ở chuồng bò', 'lông'],
};

/** Thẻ con thứ [i] của loài [k] lúc [now] ([s] đã tính tới [now] — `settleNong`); không có con đó → `null`. */
export function animalCard(s: NongState, k: AnimalKind, i: number, now: number): LifeCard | null {
  const l: Life | undefined = kindLives(s, k)[i];
  if (!l || (k === 'ga' && i >= s.ga.length) || (k === 'bo' && i >= s.bo)) return null;
  const done = l.p >= PRODUCE_MS;
  const hungry = isHungry(l, now);
  const [doneText, what] = READY[k];
  const feed = FEED_OF[isThu(k) ? THU_PEN[k] : k];
  return {
    name: animalName(s, k, i),
    grow: Math.min(1, l.p / PRODUCE_MS),
    growText: done ? doneText : hungry ? '' : `còn ${remainText(lifeLeft(l, PRODUCE_MS))} → có ${what}`,
    done,
    hungry,
    fed: fedText(hungry, feed),
    food: `Ăn: ${FEED_NAMES[feed]}`,
  };
}

/** Thẻ một con cá ([f] đã tính tới [now]) — tên, lớn theo loài (R-NONG-10), No / Đói. */
export function fishCard(f: Fish, now: number): LifeCard & { state: string } {
  const cap = FISH_GROW_MS[f.k];
  const done = f.p >= cap;
  const hungry = isHungry(f, now);
  const bigName = NONG_NAMES[bigFishItem(f.k)];
  return {
    name: done ? bigName : NONG_NAMES[f.k],
    grow: Math.min(1, f.p / cap),
    growText: done ? 'Đã lớn' : hungry ? '' : `còn ${remainText(lifeLeft(f, cap))} → cá lớn`,
    done,
    hungry,
    fed: fedText(hungry, FEED_OF.ca),
    food: `Ăn: ${FEED_NAMES[FEED_OF.ca]}`,
    state: done ? `Đã lớn — câu được ${bigName}` : hungry ? '' : 'Đang lớn', // đói: chỉ dòng "Đói — đổ … vào thùng"
  };
}
