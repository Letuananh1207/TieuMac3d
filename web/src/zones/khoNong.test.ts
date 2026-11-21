import { describe, expect, it } from 'vitest';
import { boughtText, farmBuyLabel, khoCells, khoPage, KHO_TABS, NONG_SHOP_TABS, nongConfirmView, releasedText, releaseRefusedText, shopCards, shortText } from './khoNong';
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
  it('R-NONG-11: 2 tab Vật nuôi · Thức ăn; thẻ giá · thời gian · sản phẩm (kiểu gia viên, V-171)', () => {
    expect(NONG_SHOP_TABS.map((t) => t.label)).toEqual(['Vật nuôi', 'Thức ăn']);
    const s = withNuoi({ 'ga-trang': 1 }, { kho: { 'thuc-an-ca': 2 } });
    expect(shopCards(s, 'vat-nuoi').map((c) => [c.name, c.price, c.time, c.yieldText, c.have])).toEqual([
      ['Gà trắng', 20, '24 giờ no', 'Trứng', 1],
      ['Gà nâu', 25, '24 giờ no', 'Trứng', 0],
      ['Bò con', 60, '24 giờ no', 'Sữa', 0],
      ['Cá giống', 8, '10–24 giờ', 'Cá', 0],
    ]);
    expect(shopCards(s, 'thuc-an').map((c) => [c.name, c.price, c.time, c.note, c.have])).toEqual([['Thức ăn cá', 3, 'no 12 giờ', 'Đổ vào thùng', 2]]);
  });

  it('R-NONG-11: hộp xác nhận × n — số trong kho, giá, còn lại, thiếu tiền', () => {
    const s = withNuoi({ 'ga-trang': 1 }, { kho: { 'thuc-an-ca': 2 } });
    const [ga] = shopCards(s, 'vat-nuoi');
    const v = nongConfirmView(ga, 30, 1);
    expect([v.title, v.sub, v.buy, v.short]).toEqual(['Mua Gà trắng · 20 Văn tiền / con', 'Vào Kho nông trại · thả ở sân gà. Trong kho: 1.', 'Mua · 20', 0]);
    expect(v.rows).toEqual([
      ['Đang có', '30'],
      ['Giá (1 con)', '−20'],
      ['Còn lại', '10'],
    ]);
    const bo = shopCards(s, 'vat-nuoi')[2];
    expect(nongConfirmView(bo, 50, 1)).toMatchObject({ buy: 'Còn thiếu 10', short: 10 });
    const food = nongConfirmView(shopCards(s, 'thuc-an')[0], 10, 5);
    expect([food.sub, food.rows[1], food.buy]).toEqual(['Vào túi · đổ vào thùng thức ăn. Đang có: 2 gói.', ['Giá (5 gói)', '−15'], 'Còn thiếu 5']);
  });

  it('R-NONG-11: câu báo, nhãn ví', () => {
    expect(boughtText('bo-con')).toBe('Đã mua Bò con — vào Kho nông trại');
    expect(boughtText('ga-trang', 5)).toBe('Đã mua 5 Gà trắng — vào Kho nông trại');
    expect(boughtText('thuc-an-ca')).toBe('Đã mua Thức ăn cá — đổ vào thùng thức ăn'); // V-145
    expect(shortText(36)).toBe('Còn thiếu 36 Văn tiền');
    expect(farmBuyLabel('ga-nau', -25)).toBe('−25 · Gà nâu');
  });
});
