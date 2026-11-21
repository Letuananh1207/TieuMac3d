import { describe, expect, it } from 'vitest';
import { boughtText, farmBuyLabel, haveText, khoCells, khoPage, KHO_TABS, releasedText, releaseRefusedText, shopCards, shortText } from './khoNong';
import { freshNong, type NongState } from './nong';

const withNuoi = (nuoi: NongState['nuoi'], extra: Partial<NongState> = {}): NongState => ({ ...freshNong(), nuoi, ...extra });

describe('Kho nông trại (R-NONG-12)', () => {
  it('R-NONG-12: 3 tab Tất cả · Gia cầm · Cá; chỉ ô số > 0; bò con chỉ ở Tất cả', () => {
    expect(KHO_TABS.map((t) => t.label)).toEqual(['Tất cả', 'Gia cầm', 'Cá']);
    const s = withNuoi({ 'ga-nau': 2, 'bo-con': 1, 'ca-giong': 3 });
    expect(khoCells(s, 'tat-ca').map((c) => [c.name, c.count])).toEqual([
      ['Gà nâu', 2],
      ['Bò con', 1],
      ['Cá giống', 3],
    ]);
    expect(khoCells(s, 'gia-cam').map((c) => c.item)).toEqual(['ga-nau']);
    expect(khoCells(s, 'ca').map((c) => c.item)).toEqual(['ca-giong']);
    expect(khoCells(freshNong(), 'tat-ca')).toEqual([]);
  });

  it('R-NONG-12: quá số ô → lật trang; trang quá → trang cuối', () => {
    expect(khoPage([1, 2, 3, 4, 5], 1, 3)).toEqual({ cells: [4, 5], page: 1, pages: 2 });
    expect(khoPage([1, 2], 9, 3)).toEqual({ cells: [1, 2], page: 0, pages: 1 });
  });

  it('R-NONG-13: câu báo thả — được / sân, chuồng, ao đầy', () => {
    expect(releasedText('ga-trang')).toBe('Đã thả Gà trắng vào sân gà');
    expect(releasedText('ca-giong')).toBe('Đã thả Cá giống vào ao cá');
    expect(releaseRefusedText(withNuoi({}, { bo: 2 }), 'bo-con', 'full')).toBe('Chuồng bò đã đủ 2 con — để lại trong kho');
    expect(releaseRefusedText(freshNong(), 'ga-nau', 'full')).toBe('Sân gà đã đủ 8 con — để lại trong kho');
  });
});

describe('Cửa hàng nông trại (R-NONG-11)', () => {
  it('R-NONG-11: 5 thẻ theo mẫu + đang có + đủ tiền; câu báo, nhãn ví', () => {
    const cards = shopCards(withNuoi({ 'ga-trang': 1 }, { kho: { 'thuc-an-ca': 2 } }), 24);
    expect(cards.map((c) => [c.name, c.price, c.have, c.canBuy])).toEqual([
      ['Gà trắng', 20, 1, true],
      ['Gà nâu', 25, 0, false],
      ['Bò con', 60, 0, false],
      ['Cá giống', 8, 0, true],
      ['Thức ăn cá', 3, 2, true],
    ]);
    expect([haveText(cards[0]), haveText(cards[4])]).toEqual(['Trong kho: 1', 'Đang có: 2 gói']);
    expect(boughtText('bo-con')).toBe('Đã mua Bò con — vào Kho nông trại');
    expect(boughtText('thuc-an-ca')).toBe('Đã mua Thức ăn cá — để trong kho'); // V-144: bảng ao chưa có chỗ cho ăn
    expect(shortText(36)).toBe('Còn thiếu 36 Văn tiền');
    expect(farmBuyLabel('ga-nau', -25)).toBe('−25 · Gà nâu');
  });
});
