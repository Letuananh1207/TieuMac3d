/**
 * Nông trại ở Nhà của ta (R-NONG-1…11): chuồng gà, chuồng bò con, ao cá (đàn cá, thanh đói, cá lớn — V-130), giàn bầu bí, kho + bán. **Bản TS chép luật
 * `app/lib/journey/nong.dart`** (Dart là gốc — đổi luật sửa cả hai, test hai phía cùng ví dụ sổ: `nong.test.ts` ↔
 * `app/test/rules/nong_test.dart`). Có Flutter: trang gửi `nongAct`; không Flutter: luật chạy trên ví thử (R-TIEN-7).
 * Thêm chữ hiển thị (tên, từ HSK) cho HUD. Thuần — không three, không DOM.
 */
import type { Garden } from './vuon';

/** Giá bán ở cửa hàng gia viên (R-NONG-7) — không tính trần 60 của vườn; cá lớn (R-NONG-10) ×2. */
export const NONG_PRICES = {
  trung: 4,
  'ca-diec': 3,
  'ca-chep': 6,
  'ca-vang': 12,
  'ca-diec-lon': 6,
  'ca-chep-lon': 12,
  'ca-vang-lon': 24,
  sua: 12,
  bau: 8,
  'dua-leo': 6,
} as const;
export type NongProduct = keyof typeof NONG_PRICES;
export const HAY = 'co-kho';
/** Thức ăn cá (R-NONG-10) — mua ở cửa hàng, không bán. */
export const FISH_FOOD = 'thuc-an-ca';
export type NongItem = NongProduct | typeof HAY | typeof FISH_FOOD;
export const NONG_ITEMS: readonly NongItem[] = [...(Object.keys(NONG_PRICES) as NongProduct[]), HAY, FISH_FOOD];

/** Ba loại cá trong ao theo thứ tự xếp khi câu + trọng số cắn câu (R-NONG-3, R-NONG-10). */
export const FISH_KINDS = ['ca-diec', 'ca-chep', 'ca-vang'] as const;
export type FishKind = (typeof FISH_KINDS)[number];
export const FISH_WEIGHT: Record<FishKind, number> = { 'ca-diec': 3, 'ca-chep': 2, 'ca-vang': 1 };
/** Cá giống (Văn / con) + thức ăn cá (Văn / gói) — R-NONG-11. */
export const FISH_SEED_PRICES: Record<FishKind, number> = { 'ca-diec': 2, 'ca-chep': 4, 'ca-vang': 8 };
export const FISH_FOOD_PRICE = 4;
export const POND_MAX = 18;
export const FOOD_MAX = 1440;
export const FOOD_PER_PACK = 480;
export const BIG_FISH_MS = 24 * 3_600_000;
export const bigFishItem = (k: FishKind): NongProduct => `${k}-lon` as NongProduct;

/** Một con cá trong ao: loại + lúc thả (ms). */
export interface Fish {
  k: FishKind;
  t: number;
}
export const isBigFish = (f: Fish, now: number): boolean => now - f.t >= BIG_FISH_MS;

/** Món mua của nông trại (R-NONG-11): cá giống thả vào ao / thức ăn cá vào kho. */
export type FarmGood = FishKind | typeof FISH_FOOD;
/**
 * Danh mục nông trại — **tách khỏi hạt / phân vườn** (mua qua `nongAct buy`); tạm hiện ở tab Đạo cụ cửa hàng gia viên, sau
 * chuyển sang Cửa hàng nông trại (V-131) chỉ đổi chỗ hiện.
 */
export const FARM_GOODS: readonly { item: FarmGood; name: string; price: number; note: string }[] = [
  { item: 'ca-diec', name: 'Cá diếc giống', price: FISH_SEED_PRICES['ca-diec'], note: 'thả vào ao' },
  { item: 'ca-chep', name: 'Cá chép giống', price: FISH_SEED_PRICES['ca-chep'], note: 'thả vào ao' },
  { item: 'ca-vang', name: 'Cá vàng giống', price: FISH_SEED_PRICES['ca-vang'], note: 'thả vào ao' },
  { item: FISH_FOOD, name: 'Thức ăn cá', price: FISH_FOOD_PRICE, note: 'no thêm 8 giờ' },
];

export type Pen = 'ga' | 'bo';
export const PEN_YIELD: Record<Pen, number> = { ga: 3, bo: 1 };
export const PEN_PRODUCT: Record<Pen, NongProduct> = { ga: 'trung', bo: 'sua' };
export type Vine = 'bau' | 'dua-leo';
export const VINE_MINUTES: Record<Vine, number> = { bau: 240, 'dua-leo': 180 };
export const VINE_YIELD = 3;
export type VineStage = 'trong' | 'mam' | 'leo' | 'phu' | 'chin';

/** Tên tiếng Việt (R-HUD-4). */
export const NONG_NAMES: Record<NongItem, string> = {
  trung: 'Trứng gà',
  'ca-diec': 'Cá diếc',
  'ca-chep': 'Cá chép',
  'ca-vang': 'Cá vàng',
  sua: 'Sữa bò',
  bau: 'Bầu',
  'dua-leo': 'Dưa leo',
  'ca-diec-lon': 'Cá diếc lớn',
  'ca-chep-lon': 'Cá chép lớn',
  'ca-vang-lon': 'Cá vàng lớn',
  'co-kho': 'Cỏ khô',
  'thuc-an-ca': 'Thức ăn cá',
};

/** Từ HSK gắn với sản phẩm (R-NONG-8) — chỉ hiện khi đã học. */
export const NONG_WORDS: Partial<Record<NongItem, string>> = {
  trung: '鸡蛋',
  'ca-diec': '鱼',
  'ca-chep': '鱼',
  'ca-vang': '鱼',
  'ca-diec-lon': '鱼',
  'ca-chep-lon': '鱼',
  'ca-vang-lon': '鱼',
  sua: '牛奶',
};

export interface NongState {
  gaFed: number;
  boFed: number;
  /** đàn cá (R-NONG-10); thiếu = chưa có ao (bản cũ / người mới — tặng 3 cá lúc nạp: [withStarterPond]) */
  pond?: Fish[];
  /** thanh đói tại [foodAt] (ms) — giảm 1 / phút ([hungerNow]) */
  food: number;
  foodAt: number;
  vines: Partial<Record<Vine, number>>;
  kho: Partial<Record<NongItem, number>>;
}

export const freshNong = (): NongState => ({ gaFed: -1, boFed: -1, food: 0, foodAt: 0, vines: {}, kho: {} });

const int = (v: unknown, d: number): number => (typeof v === 'number' && Number.isInteger(v) ? v : d);
const isVine = (k: string): k is Vine => k in VINE_MINUTES;
const isItem = (k: string): k is NongItem => (NONG_ITEMS as readonly string[]).includes(k);
const isFishKind = (k: unknown): k is FishKind => (FISH_KINDS as readonly unknown[]).includes(k);

/** Đọc bản đã lưu (Flutter gửi / ví thử); sai dạng → trống; mã lạ / số ≤ 0 bỏ; ao ≤ 18 con; `fishDay` / `fishN` cũ bỏ. Như `NongState.fromJson`. */
export function parseNong(v: unknown): NongState {
  if (!v || typeof v !== 'object' || Array.isArray(v)) return freshNong();
  const o = v as Record<string, unknown>;
  const vines: NongState['vines'] = {};
  if (o.vines && typeof o.vines === 'object') for (const [k, t] of Object.entries(o.vines)) if (isVine(k) && int(t, 0) > 0) vines[k] = t as number;
  const kho: NongState['kho'] = {};
  if (o.kho && typeof o.kho === 'object') for (const [k, n] of Object.entries(o.kho)) if (isItem(k) && int(n, 0) > 0) kho[k] = n as number;
  const pond = Array.isArray(o.pond)
    ? o.pond
        .filter((f): f is Fish => !!f && typeof f === 'object' && isFishKind((f as Fish).k) && Number.isInteger((f as Fish).t))
        .slice(0, POND_MAX)
        .map((f) => ({ k: f.k, t: f.t }))
    : undefined;
  const food = Math.min(FOOD_MAX, Math.max(0, int(o.food, 0)));
  return { gaFed: int(o.gaFed, -1), boFed: int(o.boFed, -1), ...(pond ? { pond } : {}), food, foodAt: int(o.foodAt, 0), vines, kho };
}

export const NONG_REASONS = ['no-feed', 'fed', 'ready', 'none', 'busy', 'not-ripe', 'empty', 'short', 'full', 'bad'] as const;
export type NongReason = (typeof NONG_REASONS)[number];
export type NongResult =
  | { ok: true; nong: NongState; garden?: Garden; amount: number; got: number; item?: NongProduct }
  | { ok: false; reason: NongReason; /** còn thiếu (`short`) */ short?: number };

const no = (reason: NongReason, short = 0): NongResult => (short > 0 ? { ok: false, reason, short } : { ok: false, reason });
const done = (nong: NongState, extra: Partial<{ garden: Garden; amount: number; got: number; item: NongProduct }> = {}): NongResult => ({ ok: true, nong, amount: 0, got: 0, ...extra });

function add<K extends string>(m: Partial<Record<K, number>>, k: K, n: number): Partial<Record<K, number>> {
  const out = { ...m, [k]: (m[k] ?? 0) + n } as Partial<Record<K, number>>;
  if ((out[k] ?? 0) <= 0) delete out[k];
  return out;
}

const fedOf = (s: NongState, pen: Pen): number => (pen === 'ga' ? s.gaFed : s.boFed);
const withFed = (s: NongState, pen: Pen, day: number): NongState => (pen === 'ga' ? { ...s, gaFed: day } : { ...s, boFed: day });

/** Chuồng [pen] có sản phẩm chờ lấy hôm [today]. */
export const penReady = (s: NongState, pen: Pen, today: number): boolean => fedOf(s, pen) >= 0 && today > fedOf(s, pen);
/** Hôm nay đã cho ăn (chờ mai). */
export const penFedToday = (s: NongState, pen: Pen, today: number): boolean => fedOf(s, pen) === today;

/** Rắc thóc (1 Lúa kho vườn) / cho cỏ (1 Cỏ khô) — R-NONG-2, R-NONG-4. */
export function feedPen(s: NongState, g: Garden, pen: string, today: number): NongResult {
  if (pen !== 'ga' && pen !== 'bo') return no('bad');
  if (penReady(s, pen, today)) return no('ready');
  if (fedOf(s, pen) === today) return no('fed');
  if (pen === 'ga') {
    if ((g.barn.lua ?? 0) <= 0) return no('no-feed');
    return done(withFed(s, pen, today), { garden: { ...g, barn: add(g.barn, 'lua', -1) } });
  }
  if ((s.kho[HAY] ?? 0) <= 0) return no('no-feed');
  return done({ ...withFed(s, pen, today), kho: add(s.kho, HAY, -1) });
}

/** Nhặt trứng / lấy sữa. */
export function takePen(s: NongState, pen: string, today: number): NongResult {
  if (pen !== 'ga' && pen !== 'bo') return no('bad');
  if (!penReady(s, pen, today)) return no('none');
  const n = PEN_YIELD[pen];
  return done({ ...withFed(s, pen, -1), kho: add(s.kho, PEN_PRODUCT[pen], n) }, { got: n });
}

/** Cá trong ao (chưa có ao = trống). */
export const pondFish = (s: NongState): Fish[] => s.pond ?? [];

/** Thanh đói lúc [now]: giảm 1 / phút từ `foodAt`, 0…1440 (R-NONG-10 — chỉ trang trí). */
export const hungerNow = (s: NongState, now: number): number => Math.min(FOOD_MAX, Math.max(0, s.food - Math.floor((now - s.foodAt) / 60000)));

/** Chưa có ao → tặng 2 diếc + 1 chép thả lúc [now], đói đầy (R-NONG-10); có rồi → chính [s]. */
export const withStarterPond = (s: NongState, now: number): NongState =>
  s.pond ? s : { ...s, pond: [{ k: 'ca-diec', t: now }, { k: 'ca-diec', t: now }, { k: 'ca-chep', t: now }], food: FOOD_MAX, foodAt: now };

/** Thứ tự câu: diếc → chép → vàng, cùng loại con thả trước đứng trước (R-NONG-3). */
export const pondOrder = (p: readonly Fish[]): Fish[] => [...p].sort((a, b) => FISH_KINDS.indexOf(a.k) - FISH_KINDS.indexOf(b.k) || a.t - b.t);

/** Cho cá ăn: −1 Thức ăn cá → +480, tối đa 1440 (R-NONG-10). */
export function feedFish(s: NongState, now: number): NongResult {
  const h = hungerNow(s, now);
  if (h >= FOOD_MAX) return no('fed');
  if ((s.kho[FISH_FOOD] ?? 0) <= 0) return no('no-feed');
  return done({ ...s, food: Math.min(FOOD_MAX, h + FOOD_PER_PACK), foodAt: Math.floor(now), kho: add(s.kho, FISH_FOOD, -1) });
}

/** Mua [count] cá giống (thả vào ao lúc [now], cắt theo chỗ còn) / gói thức ăn cá với [coins] Văn (R-NONG-11). */
export function buyNong(s: NongState, item: string, coins: number, now: number, count = 1): NongResult {
  const want = Math.max(1, Math.floor(count));
  const fish = isFishKind(item);
  if (!fish && item !== FISH_FOOD) return no('bad');
  const room = POND_MAX - pondFish(s).length;
  if (fish && room <= 0) return no('full');
  const n = fish ? Math.min(want, room) : want;
  const cost = n * (fish ? FISH_SEED_PRICES[item] : FISH_FOOD_PRICE);
  if (coins < cost) return no('short', cost - coins);
  const t = Math.floor(now);
  const next: NongState = fish ? { ...s, pond: [...pondFish(s), ...Array.from({ length: n }, () => ({ k: item, t }))] } : { ...s, kho: add(s.kho, FISH_FOOD, n) };
  return done(next, { amount: -cost, got: n });
}

/** Giật cần đúng lúc (R-NONG-3): 1 con trong ao rời ao vào kho theo trọng số với [r] ∈ [0; 1); ≥ 24 giờ → cá lớn. */
export function catchFish(s: NongState, now: number, r: number): NongResult {
  const order = pondOrder(pondFish(s));
  if (!order.length) return no('empty');
  const total = order.reduce((a, f) => a + FISH_WEIGHT[f.k], 0);
  let x = Math.min(Math.max(r, 0), 0.999999) * total;
  let pick = order[order.length - 1];
  for (const f of order) {
    x -= FISH_WEIGHT[f.k];
    if (x < 0) {
      pick = f;
      break;
    }
  }
  const item = isBigFish(pick, now) ? bigFishItem(pick.k) : pick.k;
  return done({ ...s, pond: order.filter((f) => f !== pick), kho: add(s.kho, item, 1) }, { got: 1, item });
}

/** Tiến độ 0…1+ của gốc [vine] (không có = −1). */
export function vineFrac(s: NongState, vine: Vine, now: number, speed = 1): number {
  const t = s.vines[vine];
  return t === undefined ? -1 : ((now - t) * speed) / (VINE_MINUTES[vine] * 60000);
}

/** Dáng gốc giàn (R-NONG-6). */
export function vineStage(s: NongState, vine: string, now: number, speed = 1): VineStage {
  if (!isVine(vine)) return 'trong';
  const f = vineFrac(s, vine, now, speed);
  if (f < 0) return 'trong';
  if (f >= 1) return 'chin';
  if (f > 0.5) return 'phu';
  if (f >= 0.1) return 'leo';
  return 'mam';
}

export function sowVine(s: NongState, vine: string, now: number): NongResult {
  if (!isVine(vine)) return no('bad');
  if (s.vines[vine] !== undefined) return no('busy');
  return done({ ...s, vines: { ...s.vines, [vine]: Math.floor(now) } });
}

export function pickVine(s: NongState, vine: string, now: number, speed = 1): NongResult {
  if (!isVine(vine)) return no('bad');
  if (s.vines[vine] === undefined) return no('empty');
  if (vineStage(s, vine, now, speed) !== 'chin') return no('not-ripe');
  const vines = { ...s.vines };
  delete vines[vine];
  return done({ ...s, vines, kho: add(s.kho, vine, VINE_YIELD) }, { got: VINE_YIELD });
}

/** +[n] Cỏ khô (nhổ cỏ — R-NONG-5). */
export const addHay = (s: NongState, n: number): NongState => ({ ...s, kho: add(s.kho, HAY, n) });

/** Bán [item] (`null` = bán hết) — không trần (R-NONG-7); có [item] → tối đa [count] cái (chạm thẻ cửa hàng gia viên = 1 — V-121). */
export function sellNong(s: NongState, item: string | null, count = Infinity): NongResult {
  if (item !== null && !(item in NONG_PRICES)) return no('bad');
  const kinds = (item === null ? Object.keys(NONG_PRICES) : [item]) as NongProduct[];
  const max = item === null ? Infinity : Math.max(1, Math.floor(count));
  const kho = { ...s.kho };
  let amount = 0;
  let got = 0;
  for (const k of kinds) {
    const have = kho[k] ?? 0;
    const n = Math.min(have, max);
    if (n <= 0) continue;
    amount += n * NONG_PRICES[k];
    got += n;
    if (have - n > 0) kho[k] = have - n;
    else delete kho[k];
  }
  return got === 0 ? no('empty') : done({ ...s, kho }, { amount, got });
}

/** Tổng Văn tiền nếu bán hết sản phẩm nông trại. */
export const nongWorth = (s: NongState): number => (Object.keys(NONG_PRICES) as NongProduct[]).reduce((a, k) => a + (s.kho[k] ?? 0) * NONG_PRICES[k], 0);

/** Thao tác `nongAct` (docs/bridge.md). */
export type NongAct =
  | { act: 'feed'; pen: Pen | 'ao' }
  | { act: 'take'; pen: Pen }
  | { act: 'fish' }
  | { act: 'buy'; item: FarmGood; count?: number }
  | { act: 'sow' | 'pick'; vine: Vine }
  | { act: 'sell'; item: NongProduct | null; /** có [item]: số cái (thiếu = hết) */ count?: number };

/** Chạy một thao tác (chế độ thử — Flutter chạy bản Dart). [today] = ngày VN của [now]; [coins] số dư (mua); [rand] 0…1 (câu). */
export function applyNongAct(s: NongState, g: Garden, a: NongAct, now: number, today: number, o: { speed?: number; coins?: number; rand?: () => number } = {}): NongResult {
  const speed = o.speed ?? 1;
  switch (a.act) {
    case 'feed':
      return a.pen === 'ao' ? feedFish(s, now) : feedPen(s, g, a.pen, today);
    case 'take':
      return takePen(s, a.pen, today);
    case 'fish':
      return catchFish(s, now, (o.rand ?? Math.random)());
    case 'buy':
      return buyNong(s, a.item, o.coins ?? 0, now, a.count);
    case 'sow':
      return sowVine(s, a.vine, now);
    case 'pick':
      return pickVine(s, a.vine, now, speed);
    case 'sell':
      return sellNong(s, a.item, a.count);
  }
}

/** Đọc câu trả lời `nongAct`; sai dạng → `null`. */
export function parseNongReply(v: unknown, parseGarden: (g: unknown) => Garden): (NongResult & { balance: number }) | null {
  if (!v || typeof v !== 'object') return null;
  const o = v as Record<string, unknown>;
  const balance = typeof o.balance === 'number' && o.balance >= 0 ? o.balance : null;
  if (balance === null) return null;
  const n = (x: unknown): number => (typeof x === 'number' && Number.isFinite(x) ? x : 0);
  if (o.ok === true) {
    const item = typeof o.item === 'string' && o.item in NONG_PRICES ? (o.item as NongProduct) : undefined;
    return { ok: true, nong: parseNong(o.nong), ...(o.garden ? { garden: parseGarden(o.garden) } : {}), amount: n(o.amount), got: n(o.got), ...(item ? { item } : {}), balance };
  }
  if (o.ok === false && (NONG_REASONS as readonly unknown[]).includes(o.reason)) {
    const short = n(o.short);
    return { ok: false, reason: o.reason as NongReason, ...(short > 0 ? { short } : {}), balance };
  }
  return null;
}
