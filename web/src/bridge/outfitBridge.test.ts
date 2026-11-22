import { describe, expect, test } from 'vitest';
import { parseOutfitReply } from '../zones/trangPhuc';
import { parseOutfitSnapshot } from './outfitBridge';

describe('R-TP-6: cầu nối trang phục (docs/bridge.md)', () => {
  test('getOutfit: đồ đã mua + đang mặc + số dư; sai dạng → null', () => {
    expect(parseOutfitSnapshot({ outfit: { co: ['non-la'], mac: { than: 'ao-nhap-mon', chan: 'giay-nhap-mon' } }, balance: 70 })).toEqual({
      outfit: { co: ['non-la'], mac: { than: 'ao-nhap-mon', chan: 'giay-nhap-mon' } },
      balance: 70,
    });
    expect(parseOutfitSnapshot({ outfit: {} })).toBeNull();
    expect(parseOutfitSnapshot(null)).toBeNull();
  });

  test('outfitAct: được → đồ mới + tiền; không → lý do (+ số thiếu); lý do lạ → bad', () => {
    expect(parseOutfitReply({ ok: true, outfit: { co: ['non-la'], mac: {} }, balance: 0, amount: -70 })).toEqual({
      result: { ok: true, outfit: { co: ['non-la'], mac: { than: 'ao-nhap-mon', chan: 'giay-nhap-mon' } }, amount: -70 },
      balance: 0,
    });
    expect(parseOutfitReply({ ok: false, reason: 'short', short: 20, balance: 50 })).toEqual({ result: { ok: false, reason: 'short', short: 20 }, balance: 50 });
    expect(parseOutfitReply({ ok: false, reason: 'not-owned', balance: 50 })).toEqual({ result: { ok: false, reason: 'not-owned' }, balance: 50 });
    expect(parseOutfitReply({ ok: false, reason: '??', balance: 5 })?.result).toEqual({ ok: false, reason: 'bad' });
    expect(parseOutfitReply({ ok: true })).toBeNull();
  });
});
