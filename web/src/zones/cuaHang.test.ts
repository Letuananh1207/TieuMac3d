import { describe, expect, it } from 'vitest';
import { maNgayVN } from './gioVN';
import { CUA_TABS, buyCards, farmBoughtView, farmConfirmView, pageOf, pageText, SEED_SPEEDS, sellCards, sellFoot, speedOf, CUA_HANG_TITLE } from './cuaHang';
import { freshNong } from './nong';
import { farmStoreRows } from './nongHud';
import { CROPS, freshGarden, type Garden } from './vuon';

const today = maNgayVN(Date.UTC(2026, 10, 14, 3));

describe('cửa hàng gia viên (R-VUON-14)', () => {
  it('R-VUON-14: tên, 3 tab chính, 3 tab phụ theo thời gian lớn', () => {
    expect(CUA_HANG_TITLE).toBe('Cửa hàng gia viên');
    expect(CUA_TABS.map((t) => t.label)).toEqual(['Hạt giống', 'Đạo cụ', 'Bán']);
    expect(SEED_SPEEDS.map((t) => t.label)).toEqual(['Mau lớn', 'Thường', 'Lâu lớn']);
    const by = (s: string): string[] => CROPS.filter((c) => speedOf(c) === s).map((c) => c.name);
    expect(by('mau')).toEqual(['Cải ngọt', 'Củ cải']);
    expect(by('thuong')).toEqual(['Ngô', 'Lúa', 'Bí đỏ']);
    expect(by('lau')).toEqual(['Hoa cúc', 'Dưa hấu', 'Trà']);
  });

  it('R-VUON-14, R-VUON-9: thẻ hạt Mau lớn — giá, thời gian, thu hoạch 2–4, số trong túi; Đạo cụ = Phân bón 10', () => {
    const cards = buyCards('hat', 'mau', { cai: 3 });
    expect(cards.map((c) => [c.name, c.price, c.time, c.yieldText, c.inBag])).toEqual([
      ['Cải ngọt', 4, '30 phút', '2–4', 3],
      ['Củ cải', 6, '1 giờ', '2–4', 0],
    ]);
    expect(cards[0].entry.id).toBe('hat-cai'); // mua qua luồng hạt cũ (`shopView` confirmView, gardenAct buy)
    const tools = buyCards('dao-cu', 'mau', { phan: 2 });
    expect(tools.map((c) => [c.name, c.price, c.note, c.inBag])).toEqual([['Phân bón', 10, 'chín nhanh gấp đôi', 2]]);
  });

  it('R-NONG-11: Đạo cụ có thêm 3 cá giống + Thức ăn cá (danh mục nông trại riêng) — số trong ao / số gói', () => {
    const stock = { pond: { 'ca-diec': 2, 'ca-chep': 1 }, food: 3, room: 15 };
    const tools = buyCards('dao-cu', 'mau', { phan: 2 }, stock);
    expect(tools.map((c) => [c.name, c.price, c.note, c.inBag, c.farm])).toEqual([
      ['Phân bón', 10, 'chín nhanh gấp đôi', 2, null],
      ['Cá diếc giống', 2, 'thả vào ao', 2, 'ca-diec'],
      ['Cá chép giống', 4, 'thả vào ao', 1, 'ca-chep'],
      ['Cá vàng giống', 8, 'thả vào ao', 0, 'ca-vang'],
      ['Thức ăn cá', 4, 'no thêm 8 giờ', 3, 'thuc-an-ca'],
    ]);
    expect(buyCards('hat', 'mau', {}, stock).some((c) => c.farm)).toBe(false);
  });

  it('R-NONG-11: hộp mua cá giống — × 5 cắt theo chỗ còn trong ao; ao đầy → "Ao đã đầy"; thiếu tiền → Còn thiếu', () => {
    const stock = { pond: {}, food: 0, room: 3 };
    const v = farmConfirmView('ca-diec', 50, 5, stock);
    expect([v.before, v.buy, v.short, v.full]).toEqual(['Mua Cá diếc giống', 'Mua · 6', 0, false]);
    expect(v.rows[1]).toEqual(['Giá (3 con)', '−6']);
    expect(farmConfirmView('ca-diec', 50, 1, { ...stock, room: 0 })).toMatchObject({ buy: 'Ao đã đầy', full: true });
    expect(farmConfirmView('thuc-an-ca', 10, 5, stock)).toMatchObject({ buy: 'Còn thiếu 10', short: 10 });
    expect(farmConfirmView('ca-vang', 10, 1, stock)).toMatchObject({ buy: 'Mua · 8', short: 0 });
    expect(farmBoughtView('ca-vang').sub).toBe('Đã thả vào ao cá — câu ở đệm bờ tây.');
    expect(farmBoughtView('thuc-an-ca').sub).toBe('Thức ăn cá vào kho — cho cá ăn ở biển Ao cá.');
  });

  it('R-VUON-14, R-VUON-7, R-NONG-7: tab Bán — 8 loại rau + 3 sản phẩm nông trại = 11 thẻ, trang 1/2 có 8, trang 2 có 3', () => {
    const barn = Object.fromEntries(CROPS.map((c) => [c.id, 2]));
    const g: Garden = { ...freshGarden(), barn };
    const farm = farmStoreRows({ ...freshNong(), kho: { trung: 3, sua: 1, 'ca-chep': 2, 'co-kho': 4 } });
    const cards = sellCards(g, farm, today);
    expect(cards).toHaveLength(11);
    expect(cards[0]).toMatchObject({ name: 'Cải ngọt', count: 2, price: 3, farm: false, canSell: true });
    expect(cards.slice(8).map((c) => c.name)).toEqual(['Trứng gà', 'Cá chép', 'Sữa bò']);
    const p1 = pageOf(cards, 0, 8);
    expect([p1.cards.length, pageText(p1)]).toEqual([8, '1/2']);
    const p2 = pageOf(cards, 1, 8);
    expect([p2.cards.length, pageText(p2)]).toEqual([3, '2/2']);
    expect(pageOf(cards, 5, 8).page).toBe(1); // trang quá → trang cuối
    expect(pageText(pageOf([], 0, 8))).toBe('1/1');
  });

  it('R-VUON-7: đã bán đủ trần → thẻ rau mờ, thẻ nông trại vẫn bán; nút lớn và dải theo trần', () => {
    const capped: Garden = { ...freshGarden(), barn: { tra: 1, cai: 1 }, sellDay: today, soldToday: 59 };
    const farm = farmStoreRows({ ...freshNong(), kho: { trung: 3, sua: 1 } });
    const cards = sellCards(capped, farm, today);
    expect(cards.filter((c) => !c.farm).every((c) => !c.canSell)).toBe(true);
    expect(cards.filter((c) => c.farm).every((c) => c.canSell)).toBe(true);
    const f = sellFoot(capped, farm, today);
    expect([f.soldText, f.capped, f.allText]).toEqual(['Hôm nay đã bán 59 / 60 Văn tiền', true, 'Bán hết · +24']);

    const over: Garden = { ...freshGarden(), barn: { bi: 4, ngo: 2 }, sellDay: today, soldToday: 40 };
    const o = sellFoot(over, [], today);
    expect([o.allText, o.capLeft]).toEqual(['Bán · +19', 'Hôm nay còn bán được 20 — phần còn lại giữ trong kho']);
    const empty = sellFoot(freshGarden(), [], today);
    expect([empty.allText, empty.empty]).toEqual([null, 'Kho trống — thu hoạch rồi bán ở đây']);
  });
});
