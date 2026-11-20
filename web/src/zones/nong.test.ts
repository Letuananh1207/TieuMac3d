import { describe, expect, it } from 'vitest';
import { maNgayVN } from './gioVN';
import {
  addHay,
  BIG_FISH_MS,
  buyNong,
  catchFish,
  FARM_GOODS,
  GA_MAX,
  BO_MAX,
  releaseAnimal,
  seedKind,
  FISH_FOOD,
  FISH_FOOD_PRICE,
  FOOD_MAX,
  feedFish,
  feedPen,
  hungerNow,
  isBigFish,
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
  sowVine,
  takePen,
  vineStage,
  type NongResult,
} from './nong';
import { freshGarden, parseGarden, type Garden } from './vuon';
import { nongTrialAct, nongTrialStart, newTrial } from './walletRules';

/** Giờ VN [h]:[m] ngày [day]/11/2026 → ms. */
const vn = (h: number, m = 0, day = 18): number => Date.UTC(2026, 10, day, h, m) - 7 * 3_600_000;
const withLua = (n: number): Garden => ({ ...freshGarden(), barn: n > 0 ? { lua: n } : {} });
function ok(r: NongResult): Extract<NongResult, { ok: true }> {
  expect(r.ok).toBe(true);
  return r as Extract<NongResult, { ok: true }>;
}
const d18 = maNgayVN(vn(9));
const d19 = maNgayVN(vn(0, 0, 19));

describe('chuồng gà, chuồng bò (R-NONG-2, R-NONG-4, R-NONG-5)', () => {
  it('R-NONG-2, R-NONG-13: rắc thóc trừ 1 Lúa; 0:00 hôm sau có 4 trứng (4 gà — mỗi gà 1); nhặt xong cho ăn lại được', () => {
    const r = ok(feedPen(freshNong(), withLua(2), 'ga', d18));
    expect(r.garden!.barn.lua).toBe(1);
    expect(feedPen(r.nong, r.garden!, 'ga', d18)).toEqual({ ok: false, reason: 'fed' });
    expect(takePen(r.nong, 'ga', d18)).toEqual({ ok: false, reason: 'none' });
    expect(maNgayVN(vn(23, 59))).toBe(d18);
    expect(d19).toBe(d18 + 1);
    expect(feedPen(r.nong, r.garden!, 'ga', d19)).toEqual({ ok: false, reason: 'ready' });
    const t = ok(takePen(r.nong, 'ga', d19));
    expect(t.got).toBe(4);
    expect(t.nong.kho.trung).toBe(4);
    expect(feedPen(t.nong, r.garden!, 'ga', d19).ok).toBe(true);
  });

  it('R-NONG-2: không có Lúa → no-feed', () => {
    expect(feedPen(freshNong(), withLua(0), 'ga', d18)).toEqual({ ok: false, reason: 'no-feed' });
  });

  it('R-NONG-4: cho cỏ trừ 1 Cỏ khô; hôm sau 1 Sữa bò', () => {
    expect(feedPen(freshNong(), withLua(5), 'bo', d18)).toEqual({ ok: false, reason: 'no-feed' });
    const r = ok(feedPen(addHay(freshNong(), 1), freshGarden(), 'bo', d18));
    expect(r.garden).toBeUndefined();
    expect(r.nong.kho['co-kho']).toBeUndefined();
    const t = ok(takePen(r.nong, 'bo', d19));
    expect(t.got).toBe(1);
    expect(t.nong.kho.sua).toBe(1);
  });

  it('R-NONG-5: nhổ cỏ → +1 Cỏ khô mỗi lần (ví thử)', () => {
    expect(addHay(addHay(freshNong(), 1), 1).kho['co-kho']).toBe(2);
  });
});

describe('ao cá — câu, đàn cá, thanh đói, mua (R-NONG-3, R-NONG-10, R-NONG-11)', () => {
  const t8 = vn(8);
  const f = (k: Fish['k'], t = t8): Fish => ({ k, t });
  const pond = (p: Fish[], food = FOOD_MAX, at = t8): NongState => ({ ...freshNong(), pond: p, food, foodAt: at });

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
    expect(catchFish(freshNong(), t8, 0.5)).toEqual({ ok: false, reason: 'empty' });
  });

  it('R-NONG-10: thả ≥ 24 giờ → câu được cá lớn (mã riêng, bán ×2); chưa đủ 24 giờ → cá thường', () => {
    const s = pond([f('ca-diec')]);
    expect(ok(catchFish(s, vn(7, 59, 19), 0)).item).toBe('ca-diec');
    const r = ok(catchFish(s, vn(8, 0, 19), 0));
    expect([r.item, r.nong.kho['ca-diec-lon']]).toEqual(['ca-diec-lon', 1]);
    expect([NONG_PRICES['ca-diec-lon'], NONG_PRICES['ca-chep-lon'], NONG_PRICES['ca-vang-lon']]).toEqual([6, 12, 24]);
    expect(isBigFish(f('ca-chep'), t8 + BIG_FISH_MS)).toBe(true);
  });

  it('R-NONG-10: thanh đói −1 / phút, tối thiểu 0; đói 0 vẫn câu được (chỉ trang trí)', () => {
    const s = pond([f('ca-chep')]);
    expect(hungerNow(s, vn(18))).toBe(840);
    expect(hungerNow(s, vn(9, 0, 19))).toBe(0);
    expect(catchFish(s, vn(9, 0, 19), 0).ok).toBe(true);
  });

  it('R-NONG-10: cho ăn −1 Thức ăn cá → +480 (tối đa 1440); đầy → fed; hết gói → no-feed', () => {
    const kho = { [FISH_FOOD]: 2 };
    const a = ok(feedFish({ ...pond([], 100), kho }, t8));
    expect([hungerNow(a.nong, t8), a.nong.kho[FISH_FOOD]]).toEqual([580, 1]);
    expect(hungerNow(ok(feedFish({ ...pond([], 1200), kho }, t8)).nong, t8)).toBe(FOOD_MAX);
    expect(feedFish({ ...pond([]), kho }, t8)).toEqual({ ok: false, reason: 'fed' });
    expect(feedFish(pond([], 0), t8)).toEqual({ ok: false, reason: 'no-feed' });
  });

  it('R-NONG-10: chưa có ao → tặng 2 diếc + 1 chép vừa thả, đói 1440; đã có ao (kể cả trống) → không tặng', () => {
    const s = withStarterPond(freshNong(), t8);
    expect(s.pond).toEqual([f('ca-diec'), f('ca-diec'), f('ca-chep')]);
    expect(hungerNow(s, t8)).toBe(FOOD_MAX);
    const empty = pond([]);
    expect(withStarterPond(empty, t8)).toBe(empty);
    expect(parseNong({ kho: {} }).pond).toBeUndefined();
    expect(parseNong({ pond: [] }).pond).toEqual([]);
  });

  it('R-NONG-11: Cửa hàng nông trại — gà trắng 20 · gà nâu 25 · bò con 60 · cá giống 8 · thức ăn cá 3; vật nuôi vào kho (chưa thả)', () => {
    expect(FARM_GOODS.map((g) => [g.item, g.name, g.price])).toEqual([
      ['ga-trang', 'Gà trắng', 20],
      ['ga-nau', 'Gà nâu', 25],
      ['bo-con', 'Bò con', 60],
      ['ca-giong', 'Cá giống', 8],
      ['thuc-an-ca', 'Thức ăn cá', 3],
    ]);
    expect(FISH_FOOD_PRICE).toBe(3);
    const r = ok(buyNong(freshNong(), 'ga-trang', 30));
    expect([r.amount, r.got, r.nong.nuoi['ga-trang'], r.nong.ga.length]).toEqual([-20, 1, 1, 4]);
    expect(buyNong(freshNong(), 'bo-con', 50)).toEqual({ ok: false, reason: 'short', short: 10 });
    const b = ok(buyNong(pond([]), FISH_FOOD, 10, 3));
    expect([b.amount, b.nong.kho[FISH_FOOD]]).toEqual([-9, 3]);
    expect(buyNong(pond([]), 'ca-vang', 10)).toEqual({ ok: false, reason: 'bad' });
  });

  it('R-NONG-13: thả từ kho — gà vào sân (đúng màu, ≤ 8), bò con vào chuồng (≤ 2), cá giống vào ao (≤ 18, loại ít nhất); đầy → full, giữ trong kho', () => {
    const s = { ...pond([f('ca-diec'), f('ca-diec'), f('ca-chep')]), nuoi: { 'ga-nau': 1, 'bo-con': 2, 'ca-giong': 1 } as NongState['nuoi'] };
    const g = ok(releaseAnimal(s, 'ga-nau', t8));
    expect([g.nong.ga, g.nong.nuoi['ga-nau']]).toEqual([['trang', 'nau', 'trang', 'nau', 'nau'], undefined]);
    const c = ok(releaseAnimal(s, 'ca-giong', t8));
    expect(c.nong.pond![3]).toEqual(f('ca-vang'));
    expect(seedKind([f('ca-diec'), f('ca-vang')])).toBe('ca-chep');
    const b = ok(releaseAnimal(s, 'bo-con', t8));
    expect([b.nong.bo, b.nong.nuoi['bo-con']]).toEqual([2, 1]);
    expect(releaseAnimal(b.nong, 'bo-con', t8)).toEqual({ ok: false, reason: 'full' });
    expect(BO_MAX).toBe(2);
    const full = { ...s, ga: Array.from({ length: GA_MAX }, () => 'trang' as const) };
    expect(releaseAnimal(full, 'ga-nau', t8)).toEqual({ ok: false, reason: 'full' });
    expect(releaseAnimal(s, 'ga-trang', t8)).toEqual({ ok: false, reason: 'empty' });
    const pondFull = { ...pond(Array.from({ length: POND_MAX }, () => f('ca-diec'))), nuoi: { 'ca-giong': 1 } as NongState['nuoi'] };
    expect(releaseAnimal(pondFull, 'ca-giong', t8)).toEqual({ ok: false, reason: 'full' });
    const y = ok(takePen({ ...b.nong, boFed: d18 }, 'bo', d19));
    expect(y.got).toBe(2); // 2 bò → 2 sữa
  });

  it('R-NONG-13: lưu đàn + kho vật nuôi qua JSON; bản cũ thiếu → 4 gà (trắng, nâu xen kẽ) + 1 bò', () => {
    const old = parseNong({ gaFed: -1, boFed: -1, kho: {} });
    expect([old.ga, old.bo, old.nuoi]).toEqual([['trang', 'nau', 'trang', 'nau'], 1, {}]);
    const s = { ...freshNong(), ga: ['trang', 'nau', 'nau'] as NongState['ga'], bo: 2, nuoi: { 'ca-giong': 3 } as NongState['nuoi'] };
    const back = parseNong(JSON.parse(JSON.stringify(s)));
    expect([back.ga, back.bo, back.nuoi]).toEqual([['trang', 'nau', 'nau'], 2, { 'ca-giong': 3 }]);
    expect(parseNong({ bo: 9, nuoi: { 'ga-trang': 0, meo: 2 } })).toMatchObject({ bo: 2, nuoi: {} });
  });

  it('R-NONG-10: lưu ao + đói qua JSON; mã lạ bỏ, tối đa 18 con', () => {
    const s = pond([f('ca-diec'), f('ca-vang', 5)], 700, 9);
    const back = parseNong(JSON.parse(JSON.stringify(s)));
    expect(back.pond).toEqual([f('ca-diec'), f('ca-vang', 5)]);
    expect([back.food, back.foodAt]).toEqual([700, 9]);
    const big = parseNong({ pond: [...Array.from({ length: 20 }, () => ({ k: 'ca-diec', t: 1 })), { k: 'ca-map', t: 1 }] });
    expect(big.pond).toHaveLength(POND_MAX);
  });
});

describe('giàn bầu bí (đã bỏ V-139 — lõi cũ cho dữ liệu cũ)', () => {
  it('dưa leo 8:00 → 9:30 leo nửa, 11:00 chín → hái +3, gốc trống', () => {
    const s = ok(sowVine(freshNong(), 'dua-leo', vn(8))).nong;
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
    const s = ok(sowVine(freshNong(), 'bau', vn(8))).nong;
    expect(vineStage(s, 'bau', vn(8, 20))).toBe('mam');
    expect(vineStage(s, 'bau', vn(10))).toBe('leo');
    expect(vineStage(s, 'bau', vn(10, 1))).toBe('phu');
    expect(vineStage(s, 'bau', vn(12))).toBe('chin');
    expect(sowVine(s, 'bi-dao', vn(8))).toEqual({ ok: false, reason: 'bad' });
  });
});

describe('bán + lưu (R-NONG-7, R-NONG-8)', () => {
  it('R-NONG-7: giá; bán hết không tính trần, không bán Cỏ khô', () => {
    expect(NONG_PRICES).toEqual({ trung: 4, 'ca-diec': 3, 'ca-chep': 6, 'ca-vang': 12, 'ca-diec-lon': 6, 'ca-chep-lon': 12, 'ca-vang-lon': 24, sua: 12, bau: 8, 'dua-leo': 6 });
    const s = { ...freshNong(), kho: { trung: 3, sua: 1, 'co-kho': 2 } };
    const r = ok(sellNong(s, null));
    expect([r.amount, r.got]).toEqual([24, 4]);
    expect(r.nong.kho).toEqual({ 'co-kho': 2 });
    expect(sellNong(r.nong, null)).toEqual({ ok: false, reason: 'empty' });
    expect(sellNong(s, 'co-kho')).toEqual({ ok: false, reason: 'bad' });
  });

  it('R-NONG-7: kho 3 Trứng gà, chạm thẻ Trứng gà → bán 1 cái +4, còn 2', () => {
    const r = ok(sellNong({ ...freshNong(), kho: { trung: 3 } }, 'trung', 1));
    expect([r.amount, r.got, r.nong.kho.trung]).toEqual([4, 1, 2]);
  });

  it('R-NONG-8: đọc bản hỏng → trống; mã lạ bỏ; trả lời cầu nối', () => {
    const s = parseNong({ gaFed: 'x', kho: { trung: 2, vit: 3, sua: -1 }, vines: { bau: 5 } });
    expect(s.gaFed).toBe(-1);
    expect(s.kho).toEqual({ trung: 2 });
    expect(s.vines).toEqual({ bau: 5 });
    expect(parseNong('?')).toEqual(freshNong());
    expect(parseNongReply({ ok: false, reason: 'fed', balance: 5 }, parseGarden)).toEqual({ ok: false, reason: 'fed', balance: 5 });
    expect(parseNongReply({ ok: false, reason: 'short', short: 3, balance: 1 }, parseGarden)).toEqual({ ok: false, reason: 'short', short: 3, balance: 1 });
    const r = parseNongReply({ ok: true, nong: {}, garden: { open: 6 }, balance: 9, amount: 0, got: 1, item: 'ca-chep' }, parseGarden);
    expect(r && r.ok && r.item).toBe('ca-chep');
    expect(r && r.ok && r.garden?.open).toBe(6);
  });

  it('R-NONG-8: ví thử — rắc thóc trừ Lúa trong vườn ví thử, bán cộng ví', () => {
    const w = { ...newTrial(), garden: withLua(1), nong: { ...freshNong(), kho: { sua: 1 } } };
    const a = nongTrialAct(w, { act: 'feed', pen: 'ga' }, vn(9));
    expect(a.wallet.garden.barn.lua).toBeUndefined();
    expect(a.wallet.nong.gaFed).toBe(d18);
    const b = nongTrialAct(a.wallet, { act: 'sell', item: null }, vn(9));
    expect(b.wallet.coins).toBe(w.coins + 12);
  });

  it('R-NONG-11, R-NONG-13: ví thử — mua cá giống trừ ví vào kho, thả → ao +1; câu rút con trong ao; ví thử cũ chưa có ao → tặng 3 con', () => {
    const w = nongTrialStart({ ...newTrial(), coins: 10 }, vn(9));
    expect(w.nong.pond).toHaveLength(3);
    expect(nongTrialStart(w, vn(10))).toBe(w);
    const a0 = nongTrialAct(w, { act: 'buy', item: 'ca-giong' }, vn(9));
    expect([a0.wallet.coins, a0.wallet.nong.pond!.length, a0.wallet.nong.nuoi['ca-giong']]).toEqual([2, 3, 1]);
    const a = nongTrialAct(a0.wallet, { act: 'tha', item: 'ca-giong' }, vn(9));
    expect([a.wallet.coins, a.wallet.nong.pond!.length, a.wallet.nong.nuoi['ca-giong']]).toEqual([2, 4, undefined]);
    const b = nongTrialAct(a.wallet, { act: 'fish' }, vn(9), 1, () => 0.99);
    expect(b.result.ok && b.result.item).toBe('ca-vang');
    expect(b.wallet.nong.pond).toHaveLength(3);
    expect(nongTrialAct(b.wallet, { act: 'feed', pen: 'ao' }, vn(9)).result).toEqual({ ok: false, reason: 'fed' });
    const c = nongTrialAct({ ...b.wallet, coins: 3 }, { act: 'buy', item: 'thuc-an-ca' }, vn(9));
    const d = nongTrialAct(c.wallet, { act: 'feed', pen: 'ao' }, vn(20)); // 11 giờ sau: 780 → 1260
    expect([d.wallet.coins, hungerNow(d.wallet.nong, vn(20)), d.wallet.nong.kho['thuc-an-ca']]).toEqual([0, 1260, undefined]);
    const e = nongTrialAct(d.wallet, { act: 'sell', item: 'ca-vang', count: 1 }, vn(20));
    expect([e.wallet.coins, e.wallet.nong.kho['ca-vang']]).toEqual([12, undefined]);
  });
});
