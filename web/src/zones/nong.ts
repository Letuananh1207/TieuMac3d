/**
 * Nông trại ở Nhà của ta (R-NONG-1…15): chuồng gà, chuồng bò con, ao cá (đàn cá, cá lớn theo loài — V-130), thùng thức ăn chung + no / đói
 * từng con (V-145 — `nongNo.ts`), giàn bầu bí, kho + bán. **Bản TS chép luật
 * `app/lib/journey/nong.dart`** (Dart là gốc — đổi luật sửa cả hai, test hai phía cùng ví dụ sổ: `nong.test.ts` ↔
 * `app/test/rules/nong_test.dart`). Có Flutter: trang gửi `nongAct`; không Flutter: luật chạy trên ví thử (R-TIEN-7).
 * Thêm chữ hiển thị (tên, từ HSK) cho HUD. Thuần — không three, không DOM.
 */
import type { Garden } from './vuon';
import { FEED_OF, FISH_GROW_MS, isFeed, newLife, parseLife, PRODUCE_MS, settleNong, type Feed, type Life } from './nongNo';
import { FISH_SEEDS, isFishSeed, isThu, OLD_SEED, THU, THU_MAX, THU_PEN, THU_PRODUCT, type Pen, type Thu } from './nongLoai';

export type { Pen, Thu } from './nongLoai';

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
  'trung-vit': 6,
  'trung-ngong': 10,
  'long-tho': 8,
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
export const bigFishItem = (k: FishKind): NongProduct => `${k}-lon` as NongProduct;

/** Một con cá trong ao: loại + lúc thả (ms) + no / tiến độ lớn ([Life] — V-145). */
export interface Fish extends Life {
  k: FishKind;
  t: number;
}
/** Cá đã lớn (no cộng dồn đủ thời gian lớn của loài — R-NONG-10); [f] đã tính tới lúc xem ([settleNong]). */
export const isBigFish = (f: Fish): boolean => f.p >= FISH_GROW_MS[f.k];

/** Vật nuôi mua ở Cửa hàng nông trại → Kho nông trại (chưa thả) — R-NONG-12/13 (V-131); vịt · ngỗng · thỏ (V-196), cá giống từng loài (V-195). */
export const ANIMALS = ['ga-trang', 'ga-nau', 'vit', 'ngong', 'tho', 'bo-con', 'ca-diec-giong', 'ca-chep-giong', 'ca-vang-giong'] as const;
export type Animal = (typeof ANIMALS)[number];
export const isAnimal = (k: unknown): k is Animal => (ANIMALS as readonly unknown[]).includes(k);
/** Món mua ở Cửa hàng nông trại: vật nuôi vào kho nông trại / thức ăn cá vào kho (R-NONG-11). */
export type FarmGood = Animal | typeof FISH_FOOD;
/** Danh mục Cửa hàng nông trại theo thứ tự thẻ (ảnh mẫu `design/concept/kho-cua-hang-nong-trai/cua-hang.png`). */
export const FARM_GOODS: readonly { item: FarmGood; name: string; price: number }[] = [
  { item: 'ga-trang', name: 'Gà trắng', price: 20 },
  { item: 'ga-nau', name: 'Gà nâu', price: 25 },
  { item: 'vit', name: 'Vịt', price: 30 },
  { item: 'ngong', name: 'Ngỗng', price: 45 },
  { item: 'tho', name: 'Thỏ', price: 35 },
  { item: 'bo-con', name: 'Bò con', price: 60 },
  { item: 'ca-diec-giong', name: 'Cá diếc giống', price: 8 },
  { item: 'ca-chep-giong', name: 'Cá chép giống', price: 12 },
  { item: 'ca-vang-giong', name: 'Cá vàng giống', price: 20 },
  { item: FISH_FOOD, name: 'Thức ăn cá', price: FISH_FOOD_PRICE },
];
/** Màu gà trong sân (thứ tự = thứ tự con trong bầy) — R-NONG-13; không có gà sẵn (L-32). */
export type GaColor = 'trang' | 'nau';
/** 4 gà tặng sẵn của bản lưu trước L-32 (đứng đầu bầy) — chỉ để bỏ khi chuyển bản ([parseNong]). */
export const GA_GIFT: readonly GaColor[] = ['trang', 'nau', 'trang', 'nau'];
/** Sức chứa (R-NONG-13): sân gà 8 con, chuồng bò 2 con (ao 18 — [POND_MAX]). */
export const GA_MAX = 8;
export const BO_MAX = 2;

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
  'trung-vit': 'Trứng vịt',
  'trung-ngong': 'Trứng ngỗng',
  'long-tho': 'Lông thỏ',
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
  /** đàn gà trong sân theo thứ tự (R-NONG-13) — chỉ con đã thả (L-32); thiếu trong bản lưu = không có */
  ga: GaColor[];
  /** số bò con trong chuồng (0…2) — thiếu = 0 */
  bo: number;
  /** no / tiến độ trứng từng gà (cùng thứ tự `ga`); thiếu con = chưa biết ([settleNong] cho vừa no) — R-NONG-15 */
  gaLife: Life[];
  /** no / tiến độ sữa từng bò con */
  boLife: Life[];
  /** vịt / ngỗng / thỏ từng con (no / tiến độ sản phẩm — R-NONG-17, V-196); thiếu loài = chưa có con */
  thu: Partial<Record<Thu, Life[]>>;
  /** vật nuôi đã mua chưa thả (Kho nông trại — R-NONG-12) */
  nuoi: Partial<Record<Animal, number>>;
  /** đàn cá (R-NONG-10); thiếu = chưa có ao (bản cũ / người mới — tặng 3 cá lúc nạp: [withStarterPond]) */
  pond?: Fish[];
  /** thùng thức ăn chung (R-NONG-14): món → phần */
  thung: Partial<Record<Feed, number>>;
  /** lúc đã tính tới (ms; 0 = chưa — lần tính đầu lấy giờ lúc đó) */
  at: number;
  /** ao đang cấm câu (R-NONG-16 — V-172); thiếu = mở */
  camCau?: boolean;
  vines: Partial<Record<Vine, number>>;
  kho: Partial<Record<NongItem, number>>;
  /** dấu "số thật" (L-32): đã bỏ gà / bò / cá tặng của bản lưu cũ — thiếu = bản trước L-32, [parseNong] chuyển một lần */
  that?: true;
}

export const freshNong = (): NongState => ({ ga: [], gaLife: [], bo: 0, boLife: [], thu: {}, nuoi: {}, thung: {}, at: 0, vines: {}, kho: {}, that: true });

const int = (v: unknown, d: number): number => (typeof v === 'number' && Number.isInteger(v) ? v : d);
const isVine = (k: string): k is Vine => k in VINE_MINUTES;
const isItem = (k: string): k is NongItem => (NONG_ITEMS as readonly string[]).includes(k);
const isFishKind = (k: unknown): k is FishKind => (FISH_KINDS as readonly unknown[]).includes(k);

/**
 * Đọc bản đã lưu (Flutter gửi / ví thử); sai dạng → trống; mã lạ / số ≤ 0 bỏ; ao ≤ 18 con; `fishDay` / `fishN` / `food` / `foodAt` cũ bỏ;
 * thiếu `ga` / `bo` → 0 gà / 0 bò; chưa dấu `that` (bản trước L-32) → bỏ con tặng ([dropGifts]); thiếu đời con → vừa no (bản trước V-145: `gaFed` / `boFed` ≥ 0 → mỗi con có sẵn 1 trứng / sữa);
 * `thu` (vịt / ngỗng / thỏ) ≤ sức chứa loài; Kho `ca-giong` cũ → `ca-diec-giong` (V-195). Như `NongState.fromJson`.
 */
export function parseNong(v: unknown): NongState {
  if (!v || typeof v !== 'object' || Array.isArray(v)) return freshNong();
  const o = v as Record<string, unknown>;
  const vines: NongState['vines'] = {};
  if (o.vines && typeof o.vines === 'object') for (const [k, t] of Object.entries(o.vines)) if (isVine(k) && int(t, 0) > 0) vines[k] = t as number;
  const kho: NongState['kho'] = {};
  if (o.kho && typeof o.kho === 'object') for (const [k, n] of Object.entries(o.kho)) if (isItem(k) && int(n, 0) > 0) kho[k] = n as number;
  const pond0 = Array.isArray(o.pond)
    ? o.pond
        .filter((f): f is Fish => !!f && typeof f === 'object' && isFishKind((f as Fish).k) && Number.isInteger((f as Fish).t))
        .slice(0, POND_MAX)
        .map((f) => ({ k: f.k, t: f.t, ...parseLife(f, -1) }))
    : undefined;
  const ga0 = Array.isArray(o.ga) ? o.ga.filter((c): c is GaColor => c === 'trang' || c === 'nau').slice(0, GA_MAX) : [];
  const bo0 = Math.min(BO_MAX, Math.max(0, int(o.bo, 0)));
  const nuoi: NongState['nuoi'] = {};
  if (o.nuoi && typeof o.nuoi === 'object')
    for (const [k0, n] of Object.entries(o.nuoi)) {
      const k = k0 === OLD_SEED ? 'ca-diec-giong' : k0; // cá giống chung bản cũ = cá diếc giống (V-195)
      if (isAnimal(k) && int(n, 0) > 0) nuoi[k] = (nuoi[k] ?? 0) + (n as number);
    }
  const thu: NongState['thu'] = {};
  if (o.thu && typeof o.thu === 'object' && !Array.isArray(o.thu))
    for (const [k, v] of Object.entries(o.thu)) if (isThu(k) && Array.isArray(v) && v.length) thu[k] = v.slice(0, THU_MAX[k]).map((l) => parseLife(l, 0));
  const lives = (v: unknown, n: number, oldFed: unknown): Life[] => {
    const a = Array.isArray(v) ? v : [];
    const p0 = !Array.isArray(v) && int(oldFed, -1) >= 0 ? PRODUCE_MS : 0; // bản cũ đã cho ăn còn chờ → sẵn 1 sản phẩm
    return Array.from({ length: n }, (_, i) => parseLife(a[i], p0));
  };
  const thung: NongState['thung'] = {};
  if (o.thung && typeof o.thung === 'object') for (const [k, n] of Object.entries(o.thung)) if (isFeed(k) && int(n, 0) > 0) thung[k] = n as number;
  const gift = o.that === true ? { ga: 0, bo: 0, drop: new Set<number>() } : dropGifts(ga0, bo0, pond0);
  const ga = ga0.slice(gift.ga);
  const bo = bo0 - gift.bo;
  const pond = pond0?.filter((_, i) => !gift.drop.has(i));
  return {
    ga,
    gaLife: lives(o.gaLife, ga0.length, o.gaFed).slice(gift.ga),
    bo,
    boLife: lives(o.boLife, bo0, o.boFed).slice(gift.bo),
    thu,
    nuoi,
    ...(pond ? { pond } : {}),
    thung,
    at: Math.max(0, int(o.at, 0)),
    ...(o.camCau === true ? { camCau: true } : {}),
    vines,
    kho,
    that: true,
  };
}

/**
 * Con tặng sẵn của bản lưu trước L-32 (R-NONG-13): 4 gà đầu bầy đúng [GA_GIFT], bò con đầu, nhóm cá thả sớm nhất nếu chỉ diếc /
 * chép (≤ 2 diếc + ≤ 1 chép — 3 cá tặng, có thể đã câu bớt). Như `_dropGifts` của `nong.dart`.
 */
function dropGifts(ga: readonly GaColor[], bo: number, pond: readonly Fish[] | undefined): { ga: number; bo: number; drop: Set<number> } {
  const drop = new Set<number>();
  if (pond?.length) {
    const t0 = Math.min(...pond.map((f) => f.t));
    const first = pond.flatMap((f, i) => (f.t === t0 ? [i] : []));
    const n = (k: FishKind): number => first.filter((i) => pond[i].k === k).length;
    if (n('ca-diec') + n('ca-chep') === first.length && n('ca-diec') <= 2 && n('ca-chep') <= 1) for (const i of first) drop.add(i);
  }
  return { ga: GA_GIFT.every((c, i) => ga[i] === c) ? GA_GIFT.length : 0, bo: Math.min(bo, 1), drop };
}

export const NONG_REASONS = ['no-feed', 'fed', 'ready', 'none', 'busy', 'not-ripe', 'empty', 'short', 'full', 'locked', 'bad'] as const;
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

/** Loài ở chuồng [pen] (R-NONG-18): chủ chuồng (`ga` / `bo`) trước, rồi vịt · ngỗng / thỏ. */
export const penKinds = (pen: Pen): readonly (Pen | Thu)[] => [pen, ...THU.filter((k) => THU_PEN[k] === pen)];
/** Đời từng con của một loài. */
export const kindLives = (s: NongState, k: Pen | Thu): Life[] => (k === 'ga' ? s.gaLife : k === 'bo' ? s.boLife : (s.thu[k] ?? []));
/** Sản phẩm của một loài. */
export const kindProduct = (k: Pen | Thu): NongProduct => (k === 'ga' || k === 'bo' ? PEN_PRODUCT[k] : THU_PRODUCT[k]);
const ready = (l: Life): boolean => l.p >= PRODUCE_MS;

/** Sản lượng tối đa một lần nhặt (R-NONG-13/17): mỗi con của chuồng 1 cái. */
export const penYield = (s: NongState, pen: Pen): number =>
  (pen === 'ga' ? s.ga.length : s.bo) + penKinds(pen).slice(1).reduce((a, k) => a + kindLives(s, k).length, 0);

/** Số con của chuồng [pen] (mọi loài ở chung — R-NONG-18) đang có sản phẩm chờ ([s] đã tính tới lúc xem — [settleNong]). */
export const penReadyCount = (s: NongState, pen: Pen): number => penKinds(pen).reduce((a, k) => a + kindLives(s, k).filter(ready).length, 0);

/** Sản phẩm chờ của chuồng theo loại (thứ tự loài trong chuồng), bỏ loại 0 — nút + chữ nổi "+2 Trứng gà · +1 Trứng vịt". */
export const penReady = (s: NongState, pen: Pen): { item: NongProduct; n: number }[] =>
  penKinds(pen).flatMap((k) => {
    const n = kindLives(s, k).filter(ready).length;
    return n > 0 ? [{ item: kindProduct(k), n }] : [];
  });

/** Nhặt trứng / lấy sữa (R-NONG-2/4/17): mỗi con của chuồng đủ 24 giờ no → 1 sản phẩm loài nó, tiến độ con đó về 0. */
export function takePen(s0: NongState, pen: string, now: number): NongResult {
  if (pen !== 'ga' && pen !== 'bo') return no('bad');
  const s = settleNong(s0, now);
  const n = penReadyCount(s, pen);
  if (n <= 0) return no('none');
  const reset = (k: Pen | Thu): Life[] => kindLives(s, k).map((l) => (ready(l) ? { ...l, p: 0 } : l));
  let kho = s.kho;
  for (const r of penReady(s, pen)) kho = add(kho, r.item, r.n);
  const thu = { ...s.thu };
  for (const k of THU) if (THU_PEN[k] === pen && thu[k]) thu[k] = reset(k);
  return done({ ...s, ...(pen === 'ga' ? { gaLife: reset('ga') } : { boLife: reset('bo') }), thu, kho }, { got: n });
}

/** Trong túi bao nhiêu món [feed] để đổ vào thùng: Thóc = Lúa kho vườn, còn lại = kho nông trại (R-NONG-14). */
export const feedInBag = (s: NongState, g: Garden, feed: Feed): number => (feed === FEED_OF.ga ? (g.barn.lua ?? 0) : (s.kho[feed] ?? 0));

/** Đổ [count] món [item] từ túi vào thùng (R-NONG-14): túi −n, thùng +n (n ≤ số trong túi); con đang đói ăn ngay. */
export function dropFeed(s0: NongState, g: Garden, item: string, count: number, now: number): NongResult {
  if (!isFeed(item)) return no('bad');
  const s = settleNong(s0, now);
  const have = feedInBag(s, g, item);
  if (have <= 0) return no('no-feed');
  const n = Math.min(have, Math.max(1, Math.floor(count)));
  const fed = settleNong({ ...s, thung: add(s.thung, item, n) }, now);
  if (item === FEED_OF.ga) return done(fed, { garden: { ...g, barn: add(g.barn, 'lua', -n) }, got: n });
  return done({ ...fed, kho: add(fed.kho, item, -n) }, { got: n });
}

/** Cá trong ao (chưa có ao = trống). */
export const pondFish = (s: NongState): Fish[] => s.pond ?? [];

/** Chưa có ao → ao trống (R-NONG-10 — L-32: bỏ tặng 3 cá; [now] giữ cho chữ ký cũ); có rồi → chính [s]. */
export const withStarterPond = (s: NongState, _now?: number): NongState => (s.pond ? s : { ...s, pond: [] });

/** Thứ tự câu: diếc → chép → vàng, cùng loại con thả trước đứng trước (R-NONG-3). */
export const pondOrder = (p: readonly Fish[]): Fish[] => [...p].sort((a, b) => FISH_KINDS.indexOf(a.k) - FISH_KINDS.indexOf(b.k) || a.t - b.t);

const goodPrice = (item: string): number | null => FARM_GOODS.find((g) => g.item === item)?.price ?? null;

/** +1 vật nuôi [item] vào Kho nông trại (chưa thả) — quà đổi điểm trò chơi (R-DIEM-6); không phải vật nuôi → giữ nguyên. */
export const addAnimal = (s: NongState, item: string): NongState => (isAnimal(item) ? { ...s, nuoi: add(s.nuoi, item, 1) } : s);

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

/**
 * Thả 1 vật nuôi từ Kho nông trại (R-NONG-13/17): gà / vịt / ngỗng → sân gà, bò con / thỏ → chuồng bò (sức chứa từng loài), cá giống
 * → ao đúng loài (≤ 18, lúc thả = [now] — V-195).
 */
export function releaseAnimal(s0: NongState, item: string, now: number): NongResult {
  if (!isAnimal(item)) return no('bad');
  const s = settleNong(s0, now);
  if ((s.nuoi[item] ?? 0) <= 0) return no('empty');
  const nuoi = add(s.nuoi, item, -1);
  if (item === 'ga-trang' || item === 'ga-nau') {
    if (s.ga.length >= GA_MAX) return no('full');
    return done({ ...s, nuoi, ga: [...s.ga, item === 'ga-trang' ? 'trang' : 'nau'], gaLife: [...s.gaLife, newLife(now)] }, { got: 1 });
  }
  if (item === 'bo-con') {
    if (s.bo >= BO_MAX) return no('full');
    return done({ ...s, nuoi, bo: s.bo + 1, boLife: [...s.boLife, newLife(now)] }, { got: 1 });
  }
  if (isThu(item)) {
    const l = s.thu[item] ?? [];
    if (l.length >= THU_MAX[item]) return no('full');
    return done({ ...s, nuoi, thu: { ...s.thu, [item]: [...l, newLife(now)] } }, { got: 1 });
  }
  const p = pondFish(s);
  if (p.length >= POND_MAX || !isFishSeed(item)) return no('full');
  return done({ ...s, nuoi, pond: [...p, { k: FISH_SEEDS[item], t: Math.floor(now), ...newLife(now) }] }, { got: 1 });
}

/** Giật cần đúng lúc (R-NONG-3): 1 con trong ao rời ao vào kho theo trọng số với [r] ∈ [0; 1); đã lớn (R-NONG-10) → cá lớn; đói vẫn câu được. */
export function catchFish(s0: NongState, now: number, r: number): NongResult {
  if (s0.camCau) return no('locked'); // ao đang cấm câu (R-NONG-16)
  const s = settleNong(s0, now);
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
  const item = isBigFish(pick) ? bigFishItem(pick.k) : pick.k;
  return done({ ...s, pond: order.filter((f) => f !== pick), kho: add(s.kho, item, 1) }, { got: 1, item });
}

/** Cấm câu ([on]) / mở câu ao (R-NONG-16): chỉ đổi cờ — cá vẫn ăn, lớn. */
export function setPondLock(s: NongState, on: boolean): NongResult {
  const next: NongState = { ...s };
  if (on) next.camCau = true;
  else delete next.camCau;
  return done(next);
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
  | { act: 'do'; item: Feed; count: number }
  | { act: 'take'; pen: Pen }
  | { act: 'fish' }
  | { act: 'cam' | 'mo' }
  | { act: 'buy'; item: FarmGood; count?: number }
  | { act: 'tha'; item: Animal }
  | { act: 'sow' | 'pick'; vine: Vine }
  | { act: 'sell'; item: NongProduct | null; /** có [item]: số cái (thiếu = hết) */ count?: number };

/** Chạy một thao tác (chế độ thử — Flutter chạy bản Dart). [coins] số dư (mua); [rand] 0…1 (câu). */
export function applyNongAct(s: NongState, g: Garden, a: NongAct, now: number, o: { speed?: number; coins?: number; rand?: () => number } = {}): NongResult {
  const speed = o.speed ?? 1;
  switch (a.act) {
    case 'do':
      return dropFeed(s, g, a.item, a.count, now);
    case 'take':
      return takePen(s, a.pen, now);
    case 'fish':
      return catchFish(s, now, (o.rand ?? Math.random)());
    case 'cam':
    case 'mo':
      return setPondLock(s, a.act === 'cam');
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
