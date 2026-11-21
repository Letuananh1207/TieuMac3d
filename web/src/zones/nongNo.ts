/**
 * No / đói từng con + thùng thức ăn chung (R-NONG-14/15, V-145): mỗi gà, bò con, cá có **thời gian no** riêng; hết no → tự ăn 1 phần
 * đúng món loài nó từ thùng (no thêm 12 giờ); thùng hết → đói, tiến độ trứng / sữa / lớn dừng. Tính theo giờ thật: [settleNong]
 * tính lại từ lúc `at` tới [now] (con hết no trước ăn trước). **Bản TS chép luật `app/lib/journey/nong.dart`** (Dart là gốc).
 * Thuần — không three, không DOM.
 */
import type { FishKind, NongState } from './nong';
import { THU, THU_PEN, type Thu } from './nongLoai';

/** Món trong thùng: Thóc (gà — lấy từ Lúa kho vườn), Cỏ khô (bò con), Thức ăn cá (cá). */
export const FEEDS = ['thoc', 'co-kho', 'thuc-an-ca'] as const;
export type Feed = (typeof FEEDS)[number];
export const isFeed = (k: unknown): k is Feed => (FEEDS as readonly unknown[]).includes(k);
/** Ai ăn món gì. */
export const FEED_OF = { ga: 'thoc', bo: 'co-kho', ca: 'thuc-an-ca' } as const satisfies Record<string, Feed>;

const H = 3_600_000;
/** Ăn 1 phần → no 12 giờ. */
export const FULL_MS = 12 * H;
/** No cộng dồn 24 giờ → 1 trứng / 1 sữa (R-NONG-2/4). */
export const PRODUCE_MS = 24 * H;
/** No cộng dồn tới cá lớn theo loài (R-NONG-10). */
export const FISH_GROW_MS: Record<FishKind, number> = { 'ca-diec': 10 * H, 'ca-chep': 16 * H, 'ca-vang': 24 * H };
/** "Vừa ăn" (≤ 30 phút) → đống thóc trong sân / cỏ trong máng (R-NONG-15). */
export const ATE_SHOW_MS = 30 * 60_000;

/** Đời một con: `no` = no tới lúc (ms; ≤ bây giờ = đói), `p` = ms no cộng dồn tính tới `NongState.at` (tối đa mốc của nó). */
export interface Life {
  no: number;
  p: number;
}

/** Đọc một con từ bản lưu; thiếu / sai → `no` −1 (chưa biết — [settleNong] cho là vừa no), `p` = [p0]. */
export function parseLife(v: unknown, p0: number): Life {
  const o = (v && typeof v === 'object' ? v : {}) as Record<string, unknown>;
  const n = (x: unknown): number | null => (typeof x === 'number' && Number.isInteger(x) ? x : null);
  return { no: n(o.no) ?? -1, p: Math.max(-1, n(o.p) ?? p0) };
}

/** Con đang đói lúc [now] (trạng thái đã tính tới [now]). */
export const isHungry = (l: Life, now: number): boolean => l.no <= now;
/** Con vừa ăn trong [ATE_SHOW_MS] trước [now]. */
export const justAte = (l: Life, now: number): boolean => l.no > now && now - (l.no - FULL_MS) < ATE_SHOW_MS;

/**
 * Tính nông trại tới [now]: điền con chưa biết (vừa no lúc `at`; cá cũ: tiến độ = thời gian đã ở ao), cho từng con hết no ăn đúng
 * món từ thùng theo thứ tự hết no, cộng tiến độ thời gian no (tối đa mốc), `at` = [now]. Đồng hồ lùi → không cộng.
 */
export function settleNong(s: NongState, now: number): NongState {
  const at = s.at > 0 ? s.at : Math.floor(now);
  const t = Math.max(at, Math.floor(now));
  const fill = (l: Life, p0: number): Life => ({ no: l.no < 0 ? at + FULL_MS : l.no, p: l.p < 0 ? p0 : l.p });
  const ga = s.ga.map((_, i) => fill(s.gaLife[i] ?? { no: -1, p: 0 }, 0));
  const bo = Array.from({ length: s.bo }, (_, i) => fill(s.boLife[i] ?? { no: -1, p: 0 }, 0));
  const fish = s.pond?.map((f) => ({ ...f, ...fill(f, Math.min(FISH_GROW_MS[f.k], Math.max(0, at - f.t))) }));
  const thung = { ...s.thung };
  const eat = (lives: Life[], feed: Feed): void => {
    for (;;) {
      if ((thung[feed] ?? 0) <= 0) return;
      let best: Life | null = null;
      for (const l of lives) if (l.no <= t && (!best || l.no < best.no)) best = l;
      if (!best) return;
      best.no = Math.max(best.no, at) + FULL_MS; // đói từ trước `at` → ăn lúc `at` (lúc vừa có món)
      thung[feed] = (thung[feed] ?? 0) - 1;
    }
  };
  // vịt / ngỗng ăn Thóc cùng hàng chờ với gà, thỏ ăn Cỏ khô cùng bò con (R-NONG-17)
  const thu = Object.fromEntries(THU.map((k) => [k, (s.thu?.[k] ?? []).map((l) => fill(l, 0))])) as Record<Thu, Life[]>;
  const of = (pen: 'ga' | 'bo'): Life[] => THU.filter((k) => THU_PEN[k] === pen).flatMap((k) => thu[k]);
  eat([...ga, ...of('ga')], FEED_OF.ga);
  eat([...bo, ...of('bo')], FEED_OF.bo);
  if (fish) eat(fish, FEED_OF.ca);
  const grow = <L extends Life>(l: L, cap: number): L => ({ ...l, p: Math.min(cap, l.p + Math.max(0, Math.min(t, l.no) - at)) });
  for (const k of FEEDS) if ((thung[k] ?? 0) <= 0) delete thung[k];
  const thuOut: NongState['thu'] = {};
  for (const k of THU) if (thu[k].length) thuOut[k] = thu[k].map((l) => grow(l, PRODUCE_MS));
  return {
    ...s,
    gaLife: ga.map((l) => grow(l, PRODUCE_MS)),
    boLife: bo.map((l) => grow(l, PRODUCE_MS)),
    thu: thuOut,
    ...(fish ? { pond: fish.map((f) => grow(f, FISH_GROW_MS[f.k])) } : {}),
    thung,
    at: t,
  };
}

/** Con mới (thả / ao khởi đầu): vừa no lúc [now], tiến độ 0. */
export const newLife = (now: number): Life => ({ no: Math.floor(now) + FULL_MS, p: 0 });

/** Còn bao lâu (ms) tới mốc [cap] nếu cứ no (đã tới → 0). */
export const lifeLeft = (l: Life, cap: number): number => Math.max(0, cap - l.p);
