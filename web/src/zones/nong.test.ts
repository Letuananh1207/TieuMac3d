import { describe, expect, it } from 'vitest';
import {
  addHay,
  buyNong,
  catchFish,
  dropFeed,
  FARM_GOODS,
  GA_MAX,
  BO_MAX,
  releaseAnimal,
  penReady,
  FISH_FOOD,
  FISH_FOOD_PRICE,
  isBigFish,
  penReadyCount,
  POND_MAX,
  withStarterPond,
  type Fish,
  type NongState,
  freshNong,
  NONG_PRICES,
  parseNong,
  parseNongReply,
  pickVine,
  sellNong,
  setPondLock,
  sowVine,
  takePen,
  vineStage,
  type NongResult,
} from './nong';
import { FULL_MS, newLife, PRODUCE_MS, settleNong } from './nongNo';
import { freshGarden, parseGarden, type Garden } from './vuon';
import { nongTrialAct, nongTrialStart, newTrial } from './walletRules';

/** Đàn mẫu của ví dụ sổ (4 gà trắng / nâu xen kẽ + 1 bò con) — trước L-32 là đàn tặng sẵn, nay phải thả mới có (R-NONG-13). */
const farm4 = (): NongState => ({ ...freshNong(), ga: ['trang', 'nau', 'trang', 'nau'], bo: 1 });
/** Ao mẫu 2 diếc + 1 chép vừa thả lúc [t] (trước L-32 là ao tặng sẵn); có ao rồi → giữ. */
const pond3 = (s: NongState, t: number): NongState => (s.pond ? s : { ...s, pond: (['ca-diec', 'ca-diec', 'ca-chep'] as const).map((k) => ({ k, t: Math.floor(t), ...newLife(t) })) });


/** Giờ VN [h]:[m] ngày [day]/11/2026 → ms. */
const vn = (h: number, m = 0, day = 18): number => Date.UTC(2026, 10, day, h, m) - 7 * 3_600_000;
const H = 3_600_000;
const withLua = (n: number): Garden => ({ ...freshGarden(), barn: n > 0 ? { lua: n } : {} });
function ok(r: NongResult): Extract<NongResult, { ok: true }> {
  expect(r.ok).toBe(true);
  return r as Extract<NongResult, { ok: true }>;
}
const t8 = vn(8);
/** Nông trại mới, mọi con vừa no lúc 8:00 ngày 18/11, thùng [thung]. */
const at8 = (thung: NongState['thung'] = {}, extra: Partial<NongState> = {}): NongState => settleNong({ ...farm4(), ...extra, thung }, t8);

describe('chuồng gà, chuồng bò — trứng / sữa theo no (R-NONG-2, R-NONG-4, R-NONG-5, R-NONG-13)', () => {
  it('R-NONG-2: 4 gà vừa no 8:00, thùng 4 Thóc → 20:00 mỗi con ăn 1 (thùng 0) → 8:00 hôm sau 4 trứng → nhặt +4, tiến độ về 0', () => {
    const s = at8({ thoc: 4 });
    expect(settleNong(s, vn(19, 59)).thung.thoc).toBe(4);
    expect(settleNong(s, vn(20)).thung.thoc).toBeUndefined();
    expect(takePen(s, 'ga', vn(7, 59, 19))).toEqual({ ok: false, reason: 'none' });
    const r = ok(takePen(s, 'ga', vn(8, 0, 19)));
    expect([r.got, r.nong.kho.trung]).toEqual([4, 4]);
    expect(r.nong.gaLife.map((l) => l.p)).toEqual([0, 0, 0, 0]);
    expect(takePen(r.nong, 'ga', vn(8, 0, 19))).toEqual({ ok: false, reason: 'none' });
  });

  it('R-NONG-2: thùng 0 Thóc → 20:00 gà đói, 8:00 hôm sau mới no 12 giờ → chưa có trứng', () => {
    const s = settleNong(at8(), vn(8, 0, 19));
    expect(s.gaLife.every((l) => l.p === 12 * H && l.no === vn(20))).toBe(true);
    expect(penReadyCount(s, 'ga')).toBe(0);
  });

  it('R-NONG-4, R-NONG-13: 1 bò, thùng 1 Cỏ khô → 8:00 hôm sau +1 Sữa bò; 2 bò → 2 sữa', () => {
    const r = ok(takePen(at8({ 'co-kho': 1 }), 'bo', vn(8, 0, 19)));
    expect([r.got, r.nong.kho.sua, r.nong.thung['co-kho']]).toEqual([1, 1, undefined]);
    const two = ok(takePen(at8({ 'co-kho': 2 }, { bo: 2 }), 'bo', vn(8, 0, 19)));
    expect(two.got).toBe(2);
    expect(takePen(at8(), 'vit', t8)).toEqual({ ok: false, reason: 'bad' });
  });

  it('R-NONG-5: nhổ cỏ → +1 Cỏ khô mỗi lần (ví thử)', () => {
    expect(addHay(addHay(farm4(), 1), 1).kho['co-kho']).toBe(2);
  });
});

describe('vịt · ngỗng · thỏ — chuồng chung (R-NONG-17, V-196)', () => {
  it('R-NONG-17: ví 100 → mua Vịt × 2 → ví 40, kho Vịt 2; thả 1 → sân gà 1 vịt vừa no, kho 1', () => {
    const b = ok(buyNong(farm4(), 'vit', 100, 2));
    expect([b.amount, b.nong.nuoi.vit]).toEqual([-60, 2]);
    const r = ok(releaseAnimal(b.nong, 'vit', t8));
    expect([r.nong.thu.vit, r.nong.nuoi.vit, r.nong.ga.length]).toEqual([[newLife(t8)], 1, 4]);
  });

  it('R-NONG-17: sức chứa vịt 6 · ngỗng 3 · thỏ 4 — đầy → full, kho giữ', () => {
    const lives = (n: number) => Array.from({ length: n }, () => newLife(t8));
    const s = { ...farm4(), at: t8, nuoi: { vit: 1, ngong: 1, tho: 1 }, thu: { vit: lives(6), ngong: lives(3), tho: lives(4) } };
    for (const k of ['vit', 'ngong', 'tho'] as const) expect(releaseAnimal(s, k, t8)).toEqual({ ok: false, reason: 'full' });
    expect(parseNong({ thu: { vit: lives(9), meo: lives(1), tho: 'x' } }).thu).toEqual({ vit: lives(6) });
  });

  it('R-NONG-17: thùng 1 Thóc, gà hết no 20:00, vịt hết no 20:30 → gà ăn, vịt đói (chung hàng chờ Thóc)', () => {
    const s = settleNong({ ...farm4(), ga: ['trang'], gaLife: [{ no: vn(20), p: 0 }], thu: { vit: [{ no: vn(20, 30), p: 0 }] }, thung: { thoc: 1 }, at: t8 }, vn(21));
    expect([s.gaLife[0].no, s.thu.vit![0].no, s.thung.thoc]).toEqual([vn(20) + FULL_MS, vn(20, 30), undefined]);
  });

  it('R-NONG-17: vịt no 24 giờ + 4 gà có trứng → "Nhặt trứng" 5 → +4 Trứng gà, +1 Trứng vịt; thỏ cho lông ở chuồng bò', () => {
    const full = { no: vn(8, 0, 20), p: PRODUCE_MS };
    const s = { ...farm4(), gaLife: [full, full, full, full], thu: { vit: [full], ngong: [{ no: vn(8, 0, 20), p: 0 }], tho: [full] }, at: t8 };
    expect(penReadyCount(s, 'ga')).toBe(5);
    expect(penReady(s, 'ga')).toEqual([{ item: 'trung', n: 4 }, { item: 'trung-vit', n: 1 }]);
    const r = ok(takePen(s, 'ga', t8));
    expect([r.got, r.nong.kho.trung, r.nong.kho['trung-vit'], r.nong.thu.vit![0].p, r.nong.thu.tho![0].p]).toEqual([5, 4, 1, 0, PRODUCE_MS]);
    const b = ok(takePen({ ...s, boLife: [{ no: vn(8, 0, 20), p: 0 }] }, 'bo', t8));
    expect([b.got, b.nong.kho['long-tho'], b.nong.kho.sua]).toEqual([1, 1, undefined]);
  });

  it('R-NONG-17: kho 2 Lông thỏ → bán 1 cái +8', () => {
    const r = ok(sellNong({ ...farm4(), kho: { 'long-tho': 2 } }, 'long-tho', 1));
    expect([r.amount, r.nong.kho['long-tho']]).toEqual([8, 1]);
  });
});

describe('thùng thức ăn + no / đói từng con (R-NONG-14, R-NONG-15)', () => {
  it('R-NONG-14: 5 Lúa, đổ 3 Thóc → Lúa 2, thùng 3; túi 0 Cỏ khô → no-feed; quá số trong túi → chỉ đổ số đang có; mã lạ → bad', () => {
    const r = ok(dropFeed(at8(), withLua(5), 'thoc', 3, t8));
    expect([r.garden?.barn.lua, r.nong.thung.thoc, r.got]).toEqual([2, 3, 3]);
    expect(dropFeed(at8(), withLua(5), 'co-kho', 1, t8)).toEqual({ ok: false, reason: 'no-feed' });
    const c = ok(dropFeed(at8({}, { kho: { 'co-kho': 2, [FISH_FOOD]: 1 } }), freshGarden(), 'co-kho', 9, t8));
    expect([c.got, c.nong.thung['co-kho'], c.nong.kho['co-kho'], c.garden]).toEqual([2, 2, undefined, undefined]);
    expect(dropFeed(at8(), withLua(5), 'ngo', 1, t8)).toEqual({ ok: false, reason: 'bad' });
  });

  it('R-NONG-15: con đang đói ăn ngay khi đổ (con hết no trước ăn trước); đói không tính tiến độ', () => {
    const s = settleNong(at8(), vn(21)); // cả 4 gà đói từ 20:00
    const r = ok(dropFeed(s, withLua(1), 'thoc', 1, vn(21)));
    expect(r.nong.thung.thoc).toBeUndefined(); // 1 con ăn ngay
    expect(r.nong.gaLife.filter((l) => l.no === vn(21) + FULL_MS)).toHaveLength(1);
    expect(r.nong.gaLife.every((l) => l.p === 12 * H)).toBe(true); // 20:00 → 21:00 đói, không cộng
  });

  it('R-NONG-15: 2 gà hết no 20:00 và 21:00, thùng 1 Thóc → con 20:00 ăn, con 21:00 đói', () => {
    const s: NongState = { ...farm4(), ga: ['trang', 'nau'], gaLife: [{ no: vn(21), p: 0 }, { no: vn(20), p: 0 }], thung: { thoc: 1 }, at: vn(19) };
    const v = settleNong(s, vn(22));
    expect(v.gaLife).toEqual([{ no: vn(21), p: 2 * H }, { no: vn(20) + FULL_MS, p: 3 * H }]);
  });

  it('R-NONG-15: tắt app 8:00 (4 gà vừa no, thùng 8 Thóc), mở 8:00 hai hôm sau → mỗi gà ăn 2 lần, thùng 0, mỗi gà 1 trứng chờ', () => {
    const v = settleNong(at8({ thoc: 8 }), vn(8, 0, 20));
    expect(v.thung).toEqual({});
    expect(v.gaLife.every((l) => l.no === vn(20, 0, 19) && l.p === PRODUCE_MS)).toBe(true);
    expect(penReadyCount(v, 'ga')).toBe(4);
  });

  it('R-NONG-15: tính từng chặng = tính một lần (mở app nhiều lần không đổi kết quả)', () => {
    const s = at8({ thoc: 5, 'co-kho': 1, [FISH_FOOD]: 2 });
    const stops = [vn(13), vn(20), vn(23, 30), vn(9, 0, 19), vn(21, 0, 19), vn(8, 0, 20)];
    const step = stops.reduce((a, t) => settleNong(a, t), pond3(s, t8));
    expect(step).toEqual(settleNong(pond3(s, t8), vn(8, 0, 20)));
  });

  it('R-NONG-15: bản lưu cũ (trước V-145) → thùng trống, mọi con vừa no; chuồng đã cho ăn còn chờ → sẵn 1 trứng mỗi gà; cá giữ tiến độ đã ở ao', () => {
    const t = vn(9);
    const old = parseNong({ that: true, ga: ['trang', 'nau', 'trang', 'nau'], bo: 1, gaFed: 20775, boFed: -1, pond: [{ k: 'ca-chep', t: t - 30 * H }, { k: 'ca-vang', t: t - 2 * H }], food: 1440, foodAt: t, kho: {} });
    const v = settleNong(old, t);
    expect(v.thung).toEqual({});
    expect([penReadyCount(v, 'ga'), penReadyCount(v, 'bo')]).toEqual([4, 0]);
    expect(v.gaLife.every((l) => l.no === t + FULL_MS)).toBe(true);
    expect(v.pond!.map((f) => [f.p, f.no])).toEqual([[16 * H, t + FULL_MS], [2 * H, t + FULL_MS]]);
    expect(v.at).toBe(t);
  });
});

describe('ao cá — câu, lớn theo loài, mua, thả (R-NONG-3, R-NONG-10, R-NONG-11, R-NONG-13)', () => {
  const f = (k: Fish['k'], t = t8): Fish => ({ k, t, ...newLife(t) });
  const pond = (p: Fish[]): NongState => ({ ...farm4(), pond: p, at: t8 });

  it('R-NONG-3: ao 2 diếc + 1 chép + 1 vàng (trọng số 9) — r 0,10 diếc · 0,70 chép · 0,95 vàng; con đó rời ao', () => {
    const s = pond([f('ca-vang'), f('ca-chep'), f('ca-diec'), f('ca-diec')]);
    expect(ok(catchFish(s, t8, 0.1)).item).toBe('ca-diec');
    expect(ok(catchFish(s, t8, 0.7)).item).toBe('ca-chep');
    const r = ok(catchFish(s, t8, 0.95));
    expect([r.item, r.got, r.nong.kho['ca-vang']]).toEqual(['ca-vang', 1, 1]);
    expect(r.nong.pond!.map((e) => e.k)).toEqual(['ca-diec', 'ca-diec', 'ca-chep']);
  });

  it('R-NONG-3: không còn trần 5 / ngày — câu tới khi ao trống; ao trống → empty', () => {
    let s = pond(Array.from({ length: 7 }, () => f('ca-diec')));
    for (let i = 0; i < 7; i++) s = ok(catchFish(s, t8, 0.5)).nong;
    expect(s.kho['ca-diec']).toBe(7);
    expect(catchFish(s, t8, 0.5)).toEqual({ ok: false, reason: 'empty' });
    expect(catchFish(farm4(), t8, 0.5)).toEqual({ ok: false, reason: 'empty' });
  });

  it('R-NONG-10: ao mới 2 diếc + 1 chép 8:00, thùng 0 → 18:00 diếc lớn; chép đói từ 20:00, 8:00 hôm sau 12 / 16 giờ; đổ 3 Thức ăn cá → 12:00 chép lớn', () => {
    const s = pond3({ ...farm4(), at: t8, kho: { [FISH_FOOD]: 3 } }, t8);
    expect(ok(catchFish(s, vn(17, 59), 0)).item).toBe('ca-diec');
    expect(ok(catchFish(s, vn(18), 0)).item).toBe('ca-diec-lon');
    const m = settleNong(s, vn(8, 0, 19));
    const chep = m.pond!.find((x) => x.k === 'ca-chep')!;
    expect([chep.p, chep.no, isBigFish(chep)]).toEqual([12 * H, vn(20), false]);
    expect(ok(catchFish(s, vn(8, 0, 19), 0.99)).item).toBe('ca-chep'); // đói vẫn câu được
    const d = ok(dropFeed(m, freshGarden(), FISH_FOOD, 3, vn(8, 0, 19)));
    expect([d.nong.thung[FISH_FOOD], d.nong.kho[FISH_FOOD]]).toEqual([undefined, undefined]);
    expect(ok(catchFish(d.nong, vn(11, 59, 19), 0.99)).item).toBe('ca-chep');
    expect(ok(catchFish(d.nong, vn(12, 0, 19), 0.99)).item).toBe('ca-chep-lon');
    expect([NONG_PRICES['ca-diec-lon'], NONG_PRICES['ca-chep-lon'], NONG_PRICES['ca-vang-lon']]).toEqual([6, 12, 24]);
  });

  it('R-NONG-10 (L-32): chưa có ao → ao trống, không tặng cá; đã có ao → giữ nguyên', () => {
    expect(withStarterPond(farm4(), t8).pond).toEqual([]);
    const empty = pond([]);
    expect(withStarterPond(empty, t8)).toBe(empty);
    const one = pond([f('ca-vang')]);
    expect(withStarterPond(one, t8)).toBe(one);
    expect(parseNong({ kho: {} }).pond).toBeUndefined();
    expect(parseNong({ pond: [] }).pond).toEqual([]);
  });

  it('R-NONG-11, R-NONG-17: Cửa hàng nông trại — gà 20 / 25 · vịt 30 · ngỗng 45 · thỏ 35 · bò con 60 · cá giống 8 / 12 / 20 · thức ăn cá 3', () => {
    expect(FARM_GOODS.map((g) => [g.item, g.name, g.price])).toEqual([
      ['ga-trang', 'Gà trắng', 20],
      ['ga-nau', 'Gà nâu', 25],
      ['vit', 'Vịt', 30],
      ['ngong', 'Ngỗng', 45],
      ['tho', 'Thỏ', 35],
      ['bo-con', 'Bò con', 60],
      ['ca-diec-giong', 'Cá diếc giống', 8],
      ['ca-chep-giong', 'Cá chép giống', 12],
      ['ca-vang-giong', 'Cá vàng giống', 20],
      ['thuc-an-ca', 'Thức ăn cá', 3],
    ]);
    expect(FISH_FOOD_PRICE).toBe(3);
    const r = ok(buyNong(farm4(), 'ga-trang', 30));
    expect([r.amount, r.got, r.nong.nuoi['ga-trang'], r.nong.ga.length]).toEqual([-20, 1, 1, 4]);
    expect(buyNong(farm4(), 'bo-con', 50)).toEqual({ ok: false, reason: 'short', short: 10 });
    const b = ok(buyNong(pond([]), FISH_FOOD, 10, 3));
    expect([b.amount, b.nong.kho[FISH_FOOD]]).toEqual([-9, 3]);
    expect(buyNong(pond([]), 'ca-vang', 10)).toEqual({ ok: false, reason: 'bad' });
  });

  it('R-NONG-13: thả từ kho — gà vào sân (đúng màu, ≤ 8, vừa no), bò con vào chuồng (≤ 2), cá giống vào ao đúng loài (≤ 18 — V-195); đầy → full', () => {
    const s = { ...pond([f('ca-diec'), f('ca-diec'), f('ca-chep')]), nuoi: { 'ga-nau': 1, 'bo-con': 2, 'ca-vang-giong': 1, 'ca-chep-giong': 1 } as NongState['nuoi'] };
    const g = ok(releaseAnimal(s, 'ga-nau', t8));
    expect([g.nong.ga, g.nong.nuoi['ga-nau']]).toEqual([['trang', 'nau', 'trang', 'nau', 'nau'], undefined]);
    expect(g.nong.gaLife[4]).toEqual(newLife(t8));
    const c = ok(releaseAnimal(s, 'ca-vang-giong', t8));
    expect(c.nong.pond![3]).toEqual(f('ca-vang'));
    const ch = ok(releaseAnimal(s, 'ca-chep-giong', t8)); // chép đã nhiều hơn vàng vẫn thả chép (bỏ "loài ít nhất")
    expect([ch.nong.pond![3], ch.nong.nuoi['ca-chep-giong']]).toEqual([f('ca-chep'), undefined]);
    const b = ok(releaseAnimal(s, 'bo-con', t8));
    expect([b.nong.bo, b.nong.boLife.length, b.nong.nuoi['bo-con']]).toEqual([2, 2, 1]);
    expect(releaseAnimal(b.nong, 'bo-con', t8)).toEqual({ ok: false, reason: 'full' });
    expect(BO_MAX).toBe(2);
    const full = { ...s, ga: Array.from({ length: GA_MAX }, () => 'trang' as const) };
    expect(releaseAnimal(full, 'ga-nau', t8)).toEqual({ ok: false, reason: 'full' });
    expect(releaseAnimal(s, 'ga-trang', t8)).toEqual({ ok: false, reason: 'empty' });
    const pondFull = { ...pond(Array.from({ length: POND_MAX }, () => f('ca-diec'))), nuoi: { 'ca-diec-giong': 1 } as NongState['nuoi'] };
    expect(releaseAnimal(pondFull, 'ca-diec-giong', t8)).toEqual({ ok: false, reason: 'full' });
  });

  it('R-NONG-13: bản lưu cũ — Kho "cá giống" chung → cá diếc giống (cộng vào nếu đã có)', () => {
    expect(parseNong({ nuoi: { 'ca-giong': 3 } }).nuoi).toEqual({ 'ca-diec-giong': 3 });
    expect(parseNong({ nuoi: { 'ca-giong': 2, 'ca-diec-giong': 1, 'ca-vang-giong': 1 } }).nuoi).toEqual({ 'ca-diec-giong': 3, 'ca-vang-giong': 1 });
  });

  it('R-NONG-13, R-NONG-15 (L-32): lưu đàn + đời từng con + thùng qua JSON; bản cũ thiếu → 0 gà + 0 bò (không con tặng)', () => {
    const old = parseNong({ gaFed: -1, boFed: -1, kho: {} });
    expect([old.ga, old.bo, old.nuoi, old.thung, old.at]).toEqual([[], 0, {}, {}, 0]);
    const s = { ...at8({ thoc: 2, 'co-kho': 1 }, { ga: ['trang', 'nau', 'nau'], bo: 2, nuoi: { 'ca-chep-giong': 3 }, thu: { vit: [newLife(t8)] } }), pond: [f('ca-vang', 5)] };
    const back = parseNong(JSON.parse(JSON.stringify(s)));
    expect(back).toEqual(s);
    expect(parseNong({ that: true, bo: 9, nuoi: { 'ga-trang': 0, meo: 2 }, thung: { thoc: -1, ngo: 3 } })).toMatchObject({ bo: 2, nuoi: {}, thung: {} });
    const big = parseNong({ pond: [...Array.from({ length: 20 }, () => ({ k: 'ca-diec', t: 1 })), { k: 'ca-map', t: 1 }] });
    expect(big.pond).toHaveLength(POND_MAX);
  });
});

describe('giàn bầu bí (đã bỏ V-139 — lõi cũ cho dữ liệu cũ)', () => {
  it('dưa leo 8:00 → 9:30 leo nửa, 11:00 chín → hái +3, gốc trống', () => {
    const s = ok(sowVine(farm4(), 'dua-leo', vn(8))).nong;
    expect(sowVine(s, 'dua-leo', vn(8))).toEqual({ ok: false, reason: 'busy' });
    expect(vineStage(s, 'dua-leo', vn(9, 30))).toBe('leo');
    expect(pickVine(s, 'dua-leo', vn(10, 59))).toEqual({ ok: false, reason: 'not-ripe' });
    const p = ok(pickVine(s, 'dua-leo', vn(11)));
    expect(p.got).toBe(3);
    expect(p.nong.kho['dua-leo']).toBe(3);
    expect(vineStage(p.nong, 'dua-leo', vn(11))).toBe('trong');
    expect(pickVine(p.nong, 'dua-leo', vn(8))).toEqual({ ok: false, reason: 'empty' });
  });

  it('bầu 4 giờ — mầm dưới 10 %, leo tới 50 %, phủ vòm sau đó', () => {
    const s = ok(sowVine(farm4(), 'bau', vn(8))).nong;
    expect(vineStage(s, 'bau', vn(8, 20))).toBe('mam');
    expect(vineStage(s, 'bau', vn(10))).toBe('leo');
    expect(vineStage(s, 'bau', vn(10, 1))).toBe('phu');
    expect(vineStage(s, 'bau', vn(12))).toBe('chin');
    expect(sowVine(s, 'bi-dao', vn(8))).toEqual({ ok: false, reason: 'bad' });
  });
});

describe('bán + lưu (R-NONG-7, R-NONG-8)', () => {
  it('R-NONG-7: giá; bán hết không tính trần, không bán Cỏ khô', () => {
    expect(NONG_PRICES).toEqual({ trung: 4, 'ca-diec': 3, 'ca-chep': 6, 'ca-vang': 12, 'ca-diec-lon': 6, 'ca-chep-lon': 12, 'ca-vang-lon': 24, sua: 12, 'trung-vit': 6, 'trung-ngong': 10, 'long-tho': 8, bau: 8, 'dua-leo': 6 });
    const s = { ...farm4(), kho: { trung: 3, sua: 1, 'co-kho': 2 } };
    const r = ok(sellNong(s, null));
    expect([r.amount, r.got]).toEqual([24, 4]);
    expect(r.nong.kho).toEqual({ 'co-kho': 2 });
    expect(sellNong(r.nong, null)).toEqual({ ok: false, reason: 'empty' });
    expect(sellNong(s, 'co-kho')).toEqual({ ok: false, reason: 'bad' });
  });

  it('R-NONG-7: kho 3 Trứng gà, chạm thẻ Trứng gà → bán 1 cái +4, còn 2', () => {
    const r = ok(sellNong({ ...farm4(), kho: { trung: 3 } }, 'trung', 1));
    expect([r.amount, r.got, r.nong.kho.trung]).toEqual([4, 1, 2]);
  });

  it('R-NONG-8: đọc bản hỏng → trống; mã lạ bỏ; trả lời cầu nối', () => {
    const s = parseNong({ that: true, ga: ['trang', 'nau', 'trang', 'nau'], gaFed: 'x', kho: { trung: 2, vit: 3, sua: -1 }, vines: { bau: 5 } });
    expect(s.gaLife.map((l) => l.p)).toEqual([0, 0, 0, 0]);
    expect(s.kho).toEqual({ trung: 2 });
    expect(s.vines).toEqual({ bau: 5 });
    expect(parseNong('?')).toEqual(freshNong());
    expect(parseNongReply({ ok: false, reason: 'no-feed', balance: 5 }, parseGarden)).toEqual({ ok: false, reason: 'no-feed', balance: 5 });
    expect(parseNongReply({ ok: false, reason: 'short', short: 3, balance: 1 }, parseGarden)).toEqual({ ok: false, reason: 'short', short: 3, balance: 1 });
    const r = parseNongReply({ ok: true, nong: {}, garden: { open: 6 }, balance: 9, amount: 0, got: 1, item: 'ca-chep' }, parseGarden);
    expect(r && r.ok && r.item).toBe('ca-chep');
    expect(r && r.ok && r.garden?.open).toBe(8);
  });

  it('R-NONG-8, R-NONG-14: ví thử — đổ Thóc trừ Lúa trong vườn ví thử, bán cộng ví', () => {
    const w = { ...newTrial(), garden: withLua(1), nong: { ...farm4(), kho: { sua: 1 } } };
    const a = nongTrialAct(w, { act: 'do', item: 'thoc', count: 1 }, vn(9));
    expect(a.wallet.garden.barn.lua).toBeUndefined();
    expect(a.wallet.nong.thung.thoc).toBe(1);
    const b = nongTrialAct(a.wallet, { act: 'sell', item: null }, vn(9));
    expect(b.wallet.coins).toBe(w.coins + 12);
  });

  it('R-NONG-11, R-NONG-13: ví thử — mua cá giống trừ ví vào kho, thả → ao +1; câu rút con trong ao; ví thử chưa có ao → ao trống (L-32)', () => {
    const w = nongTrialStart({ ...newTrial(), coins: 10 }, vn(9));
    expect(w.nong.pond).toEqual([]);
    expect(nongTrialStart(w, vn(10))).toBe(w);
    const a0 = nongTrialAct(w, { act: 'buy', item: 'ca-diec-giong' }, vn(9));
    expect([a0.wallet.coins, a0.wallet.nong.pond!.length, a0.wallet.nong.nuoi['ca-diec-giong']]).toEqual([2, 0, 1]);
    const a = nongTrialAct(a0.wallet, { act: 'tha', item: 'ca-diec-giong' }, vn(9));
    expect([a.wallet.coins, a.wallet.nong.pond!.length, a.wallet.nong.nuoi['ca-diec-giong']]).toEqual([2, 1, undefined]);
    const b = nongTrialAct({ ...a.wallet, nong: pond3({ ...a.wallet.nong, pond: undefined }, vn(9)) }, { act: 'fish' }, vn(9), 1, () => 0.99);
    expect(b.result.ok && b.result.item).toBe('ca-chep'); // ao 2 diếc + 1 chép → rút con cuối theo trọng số
    expect(b.wallet.nong.pond).toHaveLength(2);
    const c = nongTrialAct({ ...b.wallet, coins: 3 }, { act: 'buy', item: 'thuc-an-ca' }, vn(9));
    const d = nongTrialAct(c.wallet, { act: 'do', item: 'thuc-an-ca', count: 1 }, vn(20));
    expect([d.wallet.coins, d.wallet.nong.thung['thuc-an-ca'], d.wallet.nong.kho['thuc-an-ca']]).toEqual([0, 1, undefined]);
    const e = nongTrialAct(d.wallet, { act: 'sell', item: 'ca-chep', count: 1 }, vn(20));
    expect([e.wallet.coins, e.wallet.nong.kho['ca-chep']]).toEqual([6, undefined]);
  });
});

describe('cấm câu (R-NONG-16, V-172)', () => {
  it('R-NONG-16: cấm → câu bị từ chối (locked), ao giữ nguyên; mở → câu được; lưu qua parseNong', () => {
    const s = pond3({ ...farm4(), at: t8 }, t8);
    const locked = ok(setPondLock(s, true)).nong;
    expect(locked.camCau).toBe(true);
    expect(catchFish(locked, t8, 0.5)).toEqual({ ok: false, reason: 'locked' });
    expect(parseNong(JSON.parse(JSON.stringify(locked))).camCau).toBe(true); // tắt app mở lại → vẫn cấm
    expect(parseNong({ ...JSON.parse(JSON.stringify(s)) }).camCau).toBeUndefined(); // bản cũ = mở
    const open = ok(setPondLock(locked, false)).nong;
    expect('camCau' in open).toBe(false);
    expect(ok(catchFish(open, t8, 0.1)).item).toBe('ca-diec');
  });
  it('R-NONG-16: cấm câu 8:00, ao mới 2 diếc + 1 chép → 18:00 hai diếc vẫn thành cá lớn; thả cá giống vẫn được', () => {
    const s = ok(setPondLock(pond3({ ...farm4(), at: t8, nuoi: { 'ca-diec-giong': 1 } }, t8), true)).nong;
    const m = settleNong(s, vn(18));
    expect(m.pond!.filter(isBigFish).map((x) => x.k)).toEqual(['ca-diec', 'ca-diec']);
    expect(m.camCau).toBe(true);
    const r = ok(releaseAnimal(s, 'ca-diec-giong', vn(9)));
    expect([r.nong.pond!.length, r.nong.camCau]).toEqual([4, true]);
  });
  it('R-NONG-16: ví thử — nongAct cam / mo đổi cờ, không đổi tiền', () => {
    const w = nongTrialStart(newTrial(), t8);
    const a = nongTrialAct(w, { act: 'cam' }, t8);
    expect([a.result.ok, a.wallet.nong.camCau, a.wallet.coins]).toEqual([true, true, w.coins]);
    expect(nongTrialAct(a.wallet, { act: 'fish' }, t8).result).toMatchObject({ ok: false, reason: 'locked' });
    expect(nongTrialAct(a.wallet, { act: 'mo' }, t8).wallet.nong.camCau).toBeUndefined();
  });
});
