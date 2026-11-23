import { describe, expect, it } from 'vitest';
import { bagCards, capCuaDecor, certCounts, certDecorId, cleanHome, decorItem, SHOP_ITEMS } from './decor';
import { bagStock } from './decorStock';
import { DECOR_ENTRIES } from './shopView';
import { buyTrial, newTrial } from './walletRules';

describe('R-LOP-5: chứng chỉ thành đồ trang trí gian trong (thiết kế 2026-11-22.19 `LopHoc-treo-nha-doc`)', () => {
  it('mã chung-chi-n ↔ cấp; chỉ cấp có trong danh mục (HSK 1, 2) mới thành đồ', () => {
    expect(certDecorId(2)).toBe('chung-chi-2');
    expect(capCuaDecor('chung-chi-1')).toBe(1);
    expect(capCuaDecor('chung-chi-0')).toBe(0);
    expect(capCuaDecor('tranh-chu')).toBe(-1);
    expect(certCounts([1, 2, 3])).toEqual({ 'chung-chi-1': 1, 'chung-chi-2': 1 });
    expect(decorItem('chung-chi-1')).toMatchObject({ name: 'Chứng chỉ HSK 1', where: 'trong', price: 0 });
  });

  it('không bán ở Tạp hoá (R-TIEN-4): không có trong hàng bán; ví thử mua → không được', () => {
    expect(SHOP_ITEMS.some((i) => i.id.startsWith('chung-chi'))).toBe(false);
    expect(DECOR_ENTRIES.some((e) => e.id.startsWith('chung-chi'))).toBe(false);
    const w = newTrial();
    expect(buyTrial(w, 'chung-chi-1').result.ok).toBe(false);
  });

  it('đạt → 1 cái trong túi trang trí gian trong, đặt được; chưa đạt → không có ở dải kho', () => {
    const home = cleanHome({ items: [], owned: { 'tranh-chu': 1, ...certCounts([1]) } });
    expect(home.owned['chung-chi-1']).toBe(1);
    expect(bagStock(home, 'trong').map((c) => c.item.id)).toContain('chung-chi-1');
    expect(bagStock(home, 'trong').map((c) => c.item.id)).not.toContain('chung-chi-2');
    expect(bagCards(home, 'ngoai').some((c) => c.item.id.startsWith('chung-chi'))).toBe(false);
    const placed = cleanHome({ items: [{ item: 'chung-chi-1', scene: 'gian-trong', x: 0, z: -2, rot: 0 }], owned: { ...certCounts([1]) } });
    expect(placed.items).toHaveLength(1);
  });
});
