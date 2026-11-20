/**
 * Nông trại ở Nhà của ta (R-NONG-1…13): chuồng gà, chuồng bò con, ao cá (đàn cá, thanh đói, cá lớn — V-130), giàn bầu bí, kho + bán. **Bản TS chép luật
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
/** Thức ăn cá (Văn / gói) — R-NONG-11. */
export const FISH_FOOD_PRICE = 3;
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

/** Vật nuôi mua ở Cửa hàng nông trại → Kho nông trại (chưa thả) — R-NONG-12, R-NONG-13 (V-131). */
export const ANIMALS = ['ga-trang', 'ga-nau', 'bo-con', 'ca-giong'] as const;
export type Animal = (typeof ANIMALS)[number];
export const isAnimal = (k: unknown): k is Animal => (ANIMALS as readonly unknown[]).includes(k);
/** Món mua ở Cửa hàng nông trại: vật nuôi vào kho nông trại / thức ăn cá vào kho (R-NONG-11). */
export type FarmGood = Animal | typeof FISH_FOOD;
/** Danh mục Cửa hàng nông trại theo thứ tự thẻ (ảnh mẫu `design/concept/kho-cua-hang-nong-trai/cua-hang.png`). */
export const FARM_GOODS: readonly { item: FarmGood; name: string; price: number }[] = [
  { item: 'ga-trang', name: 'Gà trắng', price: 20 },
  { item: 'ga-nau', name: 'Gà nâu', price: 25 },
  { item: 'bo-con', name: 'Bò con', price: 60 },
  { item: 'ca-giong', name: 'Cá giống', price: 8 },
  { item: FISH_FOOD, name: 'Thức ăn cá', price: FISH_FOOD_PRICE },
];
/** Màu gà trong sân (thứ tự = thứ tự con trong bầy); sẵn có 2 trắng + 2 nâu xen kẽ (R-NONG-1). */
export type GaColor = 'trang' | 'nau';
export const GA_START: readonly GaColor[] = ['trang', 'nau', 'trang', 'nau'];
/** Sức chứa (R-NONG-13): sân gà 8 con, chuồng bò 2 con (ao 18 — [POND_MAX]). */
export const GA_MAX = 8;
export const BO_MAX = 2;

export type Pen = 'ga' | 'bo';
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
  /** đàn gà trong sân theo thứ tự (R-NONG-13) — thiếu trong bản lưu = 4 con sẵn có */
  ga: GaColor[];
  /** số bò con trong chuồng — thiếu = 1 */
  bo: number;
  /** vật nuôi đã mua chưa thả (Kho nông trại — R-NONG-12) */
  nuoi: Partial<Record<Animal, number>>;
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

export const freshNong = (): NongState => ({ ga: [...GA_START], bo: 1, nuoi: {}, gaFed: -1, boFed: -1, food: 0, foodAt: 0, vines: {}, kho: {} });

const int = (v: unknown, d: number): number => (typeof v === 'number' && Number.isInteger(v) ? v : d);
const isVine = (k: string): k is Vine => k in VINE_MINUTES;
const isItem = (k: string): k is NongItem => (NONG_ITEMS as readonly string[]).includes(k);
const isFishKind = (k: unknown): k is FishKind => (FISH_KINDS as readonly unknown[]).includes(k);

/** Đọc bản đã lưu (Flutter gửi / ví thử); sai dạng → trống; mã lạ / số ≤ 0 bỏ; ao ≤ 18 con; `fishDay` / `fishN` cũ bỏ; thiếu `ga` / `bo` → 4 gà / 1 bò. Như `NongState.fromJson`. */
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
  const ga = Array.isArray(o.ga) ? o.ga.filter((c): c is GaColor => c === 'trang' || c === 'nau').slice(0, GA_MAX) : [...GA_START];
  const bo = Math.min(BO_MAX, Math.max(0, int(o.bo, 1)));
  const nuoi: NongState['nuoi'] = {};
  if (o.nuoi && typeof o.nuoi === 'object') for (const [k, n] of Object.entries(o.nuoi)) if (isAnimal(k) && int(n, 0) > 0) nuoi[k] = n as number;
  return { ga, bo, nuoi, gaFed: int(o.gaFed, -1), boFed: int(o.boFed, -1), ...(pond ? { pond } : {}), food, foodAt: int(o.foodAt, 0), vines, kho };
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

/** Sản lượng một lần nhặt (R-NONG-13): mỗi gà 1 trứng, mỗi bò con 1 sữa. */
export const penYield = (s: NongState, pen: Pen): number => (pen === 'ga' ? s.ga.length : s.bo);

/** Nhặt trứng / lấy sữa. */
export function takePen(s: NongState, pen: string, today: number): NongResult {
  if (pen !== 'ga' && pen !== 'bo') return no('bad');
  if (!penReady(s, pen, today)) return no('none');
  const n = penYield(s, pen);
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

const goodPrice = (item: string): number | null => FARM_GOODS.find((g) => g.item === item)?.price ?? null;

/** Mua [count] món ở Cửa hàng nông trại với [coins] Văn (R-NONG-11): vật nuôi → Kho nông trại (chưa thả), thức ăn cá → kho. */
export function buyNong(s: NongState, item: string, coins: number, count = 1): NongResult {
  const n = Math.max(1, Math.floor(count));
  const price = goodPrice(item);
  if (price === null) return no('bad');
  const cost = n * price;
  if (coins < cost) return no('short', cost - coins);
  const next: NongState = isAnimal(item) ? { ...s, nuoi: add(s.nuoi, item, n) } : { ...s, kho: add(s.kho, FISH_FOOD, n) };
  return done(next, { amount: -cost, got: n });
}

/** Loại cá giống thả vào ao (R-NONG-13): loại đang ít con nhất trong ao, bằng nhau → diếc → chép → vàng. */
export function seedKind(p: readonly Fish[]): FishKind {
  let best: FishKind = FISH_KINDS[0];
  for (const k of FISH_KINDS) if (p.filter((f) => f.k === k).length < p.filter((f) => f.k === best).length) best = k;
  return best;
}

/** Thả 1 vật nuôi từ Kho nông trại (R-NONG-13): gà → sân gà (≤ 8), bò con → chuồng (≤ 2), cá giống → ao (≤ 18, lúc thả = [now]). */
export function releaseAnimal(s: NongState, item: string, now: number): NongResult {
  if (!isAnimal(item)) return no('bad');
  if ((s.nuoi[item] ?? 0) <= 0) return no('empty');
  const nuoi = add(s.nuoi, item, -1);
  if (item === 'ga-trang' || item === 'ga-nau') {
    if (s.ga.length >= GA_MAX) return no('full');
    return done({ ...s, nuoi, ga: [...s.ga, item === 'ga-trang' ? 'trang' : 'nau'] }, { got: 1 });
  }
  if (item === 'bo-con') {
    if (s.bo >= BO_MAX) return no('full');
    return done({ ...s, nuoi, bo: s.bo + 1 }, { got: 1 });
  }
  const p = pondFish(s);
  if (p.length >= POND_MAX) return no('full');
  return done({ ...s, nuoi, pond: [...p, { k: seedKind(p), t: Math.floor(now) }] }, { got: 1 });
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
  | { act: 'tha'; item: Animal }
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
      return buyNong(s, a.item, o.coins ?? 0, a.count);
    case 'tha':
      return releaseAnimal(s, a.item, now);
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
