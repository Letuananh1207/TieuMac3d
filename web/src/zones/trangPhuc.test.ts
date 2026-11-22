import { describe, expect, test } from 'vitest';
import {
  bookPages,
  outfitForGender,
  setsForGender,
  freshOutfit,
  OUTFIT_ITEMS,
  OUTFIT_SETS,
  OUTFIT_SLOTS,
  outfitItem,
  parseOutfit,
  takeOffOutfit,
  wearOutfit,
  wearOutfitSet,
  type OutfitResult,
  type OutfitState,
} from './trangPhuc';
import { buyOutfit, newTrial, outfitTrialAct, parseTrial } from './walletRules';

/** Cùng ví dụ sổ `docs/testing/quy_tac/TP.md` như `app/test/rules/trang_phuc_test.dart`. */
const done = (r: OutfitResult): OutfitState => {
  if (!r.ok) throw new Error(r.reason);
  return r.outfit;
};

test('R-TP-1: danh mục 7 vị trí, 3 bộ bán + Bộ nhập môn, giá theo sổ; trang sách mẫu 2 bộ / trang', () => {
  expect(OUTFIT_SLOTS).toEqual(['dau', 'mat', 'co', 'tay', 'than', 'chan', 'trang-tri']);
  expect(OUTFIT_SETS.map((b) => b.id)).toEqual(['nhap-mon', 'thu-sinh', 'nong-gia', 'du-xuan']);
  const total = (bo: string): number => OUTFIT_ITEMS.filter((i) => i.bo === bo).reduce((a, i) => a + i.gia, 0);
  expect([total('thu-sinh'), total('nong-gia'), total('du-xuan')]).toEqual([380, 280, 190]);
  for (const b of OUTFIT_SETS) expect(b.mon.every((id) => outfitItem(id)?.bo === b.id)).toBe(true);
  expect(bookPages().map((p) => p.map((b) => b.ten))).toEqual([['Thư sinh', 'Nông gia'], ['Du xuân']]);
});

describe('mua (R-TP-2)', () => {
  test('R-TP-2: có 200 mua Áo giao lĩnh → còn 20, vào đã có, không tự mặc; mua lại → owned', () => {
    const r = buyOutfit({ balance: 200, outfit: freshOutfit(), item: 'ao-giao-linh' });
    expect(r).toMatchObject({ ok: true, amount: -180 });
    const s = done(r);
    expect(s.co).toEqual(['ao-giao-linh']);
    expect(s.mac.than).toBe('ao-nhap-mon');
    expect(buyOutfit({ balance: 20, outfit: s, item: 'ao-giao-linh' })).toEqual({ ok: false, reason: 'owned' });
  });

  test('R-TP-2: thiếu → short + số thiếu; đồ nhập môn / mã lạ → invalid', () => {
    expect(buyOutfit({ balance: 50, outfit: freshOutfit(), item: 'giay-vai-den' })).toEqual({ ok: false, reason: 'short', short: 20 });
    expect(buyOutfit({ balance: 500, outfit: freshOutfit(), item: 'ao-nhap-mon' })).toEqual({ ok: false, reason: 'invalid' });
    expect(buyOutfit({ balance: 500, outfit: freshOutfit(), item: 'ao-la' })).toEqual({ ok: false, reason: 'invalid' });
  });

  test('R-TP-2: ví thử trừ đúng giá; thiếu → ví giữ nguyên; giữ qua đọc lại', () => {
    let w = { ...newTrial(), coins: 200 };
    w = outfitTrialAct(w, { act: 'buy', item: 'ao-giao-linh' }).wallet;
    const r = outfitTrialAct(w, { act: 'buy', item: 'giay-vai-den' });
    expect(r.result).toEqual({ ok: false, reason: 'short', short: 50 });
    expect(r.wallet).toBe(w);
    const again = parseTrial(JSON.parse(JSON.stringify(w)));
    expect(again.coins).toBe(20);
    expect(again.outfit.co).toEqual(['ao-giao-linh']);
  });
});

describe('mặc / cởi (R-TP-3)', () => {
  const s: OutfitState = { co: ['ao-giao-linh', 'ao-vai-tho', 'khan-vuong', 'tui-sach'], mac: { than: 'ao-nhap-mon', chan: 'giay-nhap-mon' } };

  test('R-TP-3: mới cài Thân / Chân = đồ nhập môn, vị trí khác trống', () => {
    expect(freshOutfit().mac).toEqual({ than: 'ao-nhap-mon', chan: 'giay-nhap-mon' });
    expect(newTrial().outfit).toEqual(freshOutfit());
  });

  test('R-TP-3: mặc thay món cùng vị trí; cởi Thân → áo nhập môn, cởi Đầu → trống', () => {
    const a = done(wearOutfit(s, 'ao-giao-linh'));
    expect(a.mac.than).toBe('ao-giao-linh');
    const b = done(wearOutfit(a, 'ao-vai-tho'));
    expect(b.mac.than).toBe('ao-vai-tho');
    expect(done(takeOffOutfit(b, 'than')).mac.than).toBe('ao-nhap-mon');
    const c = done(wearOutfit(b, 'khan-vuong'));
    expect('dau' in done(takeOffOutfit(c, 'dau')).mac).toBe(false);
    expect(takeOffOutfit(c, 'canh')).toEqual({ ok: false, reason: 'invalid' });
  });

  test('R-TP-3: chưa có → not-owned; mã lạ → invalid', () => {
    expect(wearOutfit(s, 'non-la')).toEqual({ ok: false, reason: 'not-owned' });
    expect(wearOutfit(s, 'ao-la')).toEqual({ ok: false, reason: 'invalid' });
  });

  test('R-TP-3: Cả bộ = mặc mọi món đã có của bộ, vị trí khác giữ; bộ chưa có món → not-owned', () => {
    const t = done(wearOutfitSet(done(wearOutfit(s, 'ao-vai-tho')), 'thu-sinh'));
    expect(t.mac).toEqual({ dau: 'khan-vuong', than: 'ao-giao-linh', chan: 'giay-nhap-mon', 'trang-tri': 'tui-sach' });
    expect(done(wearOutfitSet(t, 'nhap-mon')).mac.than).toBe('ao-nhap-mon');
    expect(wearOutfitSet(s, 'du-xuan')).toEqual({ ok: false, reason: 'not-owned' });
    expect(wearOutfitSet(s, 'bo-la')).toEqual({ ok: false, reason: 'invalid' });
  });
});

describe('lưu đồ đang mặc (R-TP-6)', () => {
  test('R-TP-6: mặc Áo giao lĩnh + Quạt tròn → đọc lại ví thử vẫn thế', () => {
    let w = { ...newTrial(), coins: 300 };
    const acts = [
      { act: 'buy', item: 'ao-giao-linh' },
      { act: 'buy', item: 'quat-tron' },
      { act: 'wear', item: 'ao-giao-linh' },
      { act: 'wear', item: 'quat-tron' },
    ] as const;
    for (const a of acts) w = outfitTrialAct(w, a).wallet;
    const again = parseTrial(JSON.parse(JSON.stringify(w)));
    expect(again.outfit.mac).toEqual({ tay: 'quat-tron', than: 'ao-giao-linh', chan: 'giay-nhap-mon' });
    expect(again.coins).toBe(50);
  });

  test('R-TP-6: dữ liệu hỏng / món lạ / chưa có / sai vị trí → bỏ; Thân trống → áo nhập môn', () => {
    const o = parseOutfit({ co: ['khan-vuong', 'ao-la', 'khan-vuong', 'ao-nhap-mon'], mac: { than: 'ao-la', dau: 'khan-vuong', chan: 'khan-vuong', co: 'khan-lua' } });
    expect(o.co).toEqual(['khan-vuong']);
    expect(o.mac).toEqual({ dau: 'khan-vuong', than: 'ao-nhap-mon', chan: 'giay-nhap-mon' });
    expect(parseOutfit(3)).toEqual(freshOutfit());
    expect(parseTrial({ coins: 10 }).outfit).toEqual(freshOutfit()); // ví thử bản cũ chưa có trang phục
  });
});

describe('trang phục theo giới (R-TP-1, R-TP-6, V-251)', () => {
  const ids = (g: 'nam' | 'nu'): Record<string, readonly string[]> => Object.fromEntries(setsForGender(g).map((b) => [b.id, b.mon]));

  test('R-TP-1: người chơi nữ — món Thân / Chân chưa có bản nữ ẩn; Trâm hoa đào + Khăn vuông tạm ẩn; đồ cứng khác + đồ nhập môn giữ; Nam đủ', () => {
    expect(ids('nu')).toEqual({
      'nhap-mon': ['ao-nhap-mon', 'giay-nhap-mon'],
      'thu-sinh': ['tui-sach'],
      'nong-gia': ['non-la'],
      'du-xuan': ['khan-lua', 'quat-tron'],
    });
    expect(setsForGender('nam')).toEqual(OUTFIT_SETS);
  });

  test('R-TP-6: nữ đang mặc món chưa có bản nữ → hiện đồ nhập môn, dữ liệu giữ nguyên; món cứng vẫn mặc', () => {
    const s = parseOutfit({ co: ['ao-giao-linh', 'non-la'], mac: { than: 'ao-giao-linh', dau: 'non-la' } });
    expect(outfitForGender(s, 'nu')).toEqual({ co: ['non-la'], mac: { dau: 'non-la', than: 'ao-nhap-mon', chan: 'giay-nhap-mon' } });
    expect(outfitForGender(s, 'nam')).toEqual(s);
    expect(s.co).toEqual(['ao-giao-linh', 'non-la']);
  });

  test('R-TP-6: nữ đã mua + đang đội Trâm hoa đào → không hiện trên người / túi; Nam hiện lại', () => {
    const s = parseOutfit({ co: ['tram-hoa-dao', 'khan-vuong', 'khan-lua'], mac: { dau: 'tram-hoa-dao', co: 'khan-lua' } });
    expect(outfitForGender(s, 'nu')).toEqual({ co: ['khan-lua'], mac: { co: 'khan-lua', than: 'ao-nhap-mon', chan: 'giay-nhap-mon' } });
    expect(outfitForGender(s, 'nam').mac.dau).toBe('tram-hoa-dao');
  });
});
