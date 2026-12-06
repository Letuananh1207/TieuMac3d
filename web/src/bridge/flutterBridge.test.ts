import { describe, expect, it } from 'vitest';
import { SHOP_ITEMS } from '../zones/decor';
import { parseAlmsReply, parseProgress, parseShopReply } from './flutterBridge';

describe('getProgress (docs/bridge.md)', () => {
  it('R-HANH-1: không khoá vùng — trả lời không cần `open` / `need`, đọc bài + từ đã học', () => {
    const p = parseProgress({ lessons: ['bai-01', 1], words: ['你', 2] });
    expect(p?.lessons).toEqual(['bai-01']);
    expect(p?.words).toEqual(['你']);
    expect(p && 'open' in p).toBe(false);
    expect(p && 'need' in p).toBe(false);
  });

  it('R-TU-5: khoá cũ không đọc — bộ thủ, lịch ôn, nhiệm vụ, sách mượn (luồng đã bỏ) bỏ qua, không lỗi', () => {
    const p = parseProgress({ due: ['你', '好'], dueSteps: [3], daily: { learned: 1 }, book: 'hsk1', radicals: ['truc'], chars: 4 });
    expect(p?.lessons).toEqual([]);
    for (const k of ['radicals', 'due', 'dueSteps', 'daily', 'book']) expect(p && k in p, k).toBe(false);
  });
});

describe('Văn tiền (docs/bridge.md)', () => {
  it('R-TIEN-1: getProgress đọc số dư (bản cũ còn gửi gameCoinsToday → bỏ qua); thiếu coins → ví ẩn (null)', () => {
    const p = parseProgress({ lessons: [], coins: 1280, gameCoinsToday: 24 });
    expect(p?.coins).toBe(1280);
    expect(p && 'gameCoinsToday' in p).toBe(false);
    expect(parseProgress({ lessons: [] })?.coins).toBeNull();
    expect(parseProgress({ lessons: [], coins: -3 })?.coins).toBe(0);
  });

  it('R-TIEN-4: shopAct (V-343) — được → số dư + số cái + tiền đổi; không → lý do (+ số thiếu); sai dạng → null', () => {
    expect(parseShopReply({ ok: true, balance: 80, owned: { mai: 2, la: 3, 'den-long': 0 }, amount: -60 })).toEqual({ ok: true, balance: 80, owned: { mai: 2 }, amount: -60 });
    expect(parseShopReply({ ok: false, reason: 'short', short: 40, balance: 40 })).toEqual({ ok: false, reason: 'short', short: 40, balance: 40 });
    expect(parseShopReply({ ok: false, reason: '??', balance: 5 })).toEqual({ ok: false, reason: 'bad', balance: 5 });
    expect(parseShopReply({ ok: true, balance: 1 })).toBeNull();
    expect(parseShopReply(null)).toBeNull();
    expect(SHOP_ITEMS).toHaveLength(13); // một nguồn giá decor.ts
  });
});

describe('giveAlms + getProgress.alms (docs/bridge.md)', () => {
  it('R-TIEN-8: getProgress.alms đọc ngày cho + số lần; thiếu (bản cũ) → chưa cho lần nào', () => {
    expect(parseProgress({ lessons: [], alms: { lastDay: 20771, count: 3 } })?.alms).toEqual({ lastDay: 20771, count: 3 });
    expect(parseProgress({ lessons: [] })?.alms).toEqual({ lastDay: -1, count: 0 });
  });

  it('R-TIEN-8: câu trả lời giveAlms — được / đã cho / thiếu; sai dạng → null', () => {
    expect(parseAlmsReply({ ok: true, balance: 7, alms: { lastDay: 20771, count: 1 } })).toEqual({ ok: true, balance: 7, alms: { lastDay: 20771, count: 1 } });
    expect(parseAlmsReply({ ok: false, reason: 'short', balance: 3 })).toEqual({ ok: false, reason: 'short', balance: 3 });
    expect(parseAlmsReply({ ok: false, reason: 'given', balance: 7 })).toEqual({ ok: false, reason: 'given', balance: 7 });
    for (const v of [null, true, { ok: true, balance: 7 }, { ok: false, reason: 'x', balance: 1 }, { ok: true, balance: -1, alms: { lastDay: 1, count: 1 } }]) {
      expect(parseAlmsReply(v)).toBeNull();
    }
  });
});
