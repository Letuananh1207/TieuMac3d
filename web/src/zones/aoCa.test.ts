import { describe, expect, it } from 'vitest';
import { POND_PER_PAGE, pondView } from './aoCa';
import { BIG_FISH_MS, freshNong, withStarterPond } from './nong';

describe('bảng ao — dữ liệu (R-NONG-9)', () => {
  const t = 1_763_000_000_000;

  it('R-NONG-9: ao 3 con (2 diếc + 1 chép vừa thả) → chép trước rồi 2 diếc, 15 ô trống, trang 1/1, đói 1440/1440', () => {
    const v = pondView(withStarterPond(freshNong(), t), t);
    expect(v.cells).toHaveLength(POND_PER_PAGE);
    expect(v.cells.slice(0, 3)).toEqual([
      { kind: 'ca-chep', big: false },
      { kind: 'ca-diec', big: false },
      { kind: 'ca-diec', big: false },
    ]);
    expect(v.cells.filter((c) => c === null)).toHaveLength(15);
    expect([v.pageText, v.count, v.hungerText, v.frac, v.packs]).toEqual(['1/1', 3, '1440/1440', 1, 0]);
  });

  it('R-NONG-9: con đã thả ≥ 24 giờ → ô cá lớn; vàng đứng đầu; trang quá → trang cuối', () => {
    const s = { ...freshNong(), pond: [{ k: 'ca-diec' as const, t }, { k: 'ca-vang' as const, t: t + 1 }], food: 720, foodAt: t, kho: { 'thuc-an-ca': 2 } };
    const v = pondView(s, t + BIG_FISH_MS, 5);
    expect(v.cells.slice(0, 2)).toEqual([
      { kind: 'ca-vang', big: false },
      { kind: 'ca-diec', big: true },
    ]);
    expect([v.page, v.hunger, v.packs]).toEqual([0, 0, 2]);
  });
});
