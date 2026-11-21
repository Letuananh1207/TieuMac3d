import { describe, expect, it } from 'vitest';
import { POND_PER_PAGE, pondCell, pondView } from './aoCa';
import { BIG_FISH_MS, freshNong, withStarterPond } from './nong';

describe('bảng ao — dữ liệu (R-NONG-9)', () => {
  const t = 1_763_000_000_000;
  const H = 3_600_000;

  it('R-NONG-9: ao 3 con (2 diếc + 1 chép vừa thả) → chép trước rồi 2 diếc, 15 ô trống, trang 1/1', () => {
    const v = pondView(withStarterPond(freshNong(), t), t);
    expect(v.cells).toHaveLength(POND_PER_PAGE);
    expect(v.cells.slice(0, 3).map((c) => c && [c.kind, c.big])).toEqual([
      ['ca-chep', false],
      ['ca-diec', false],
      ['ca-diec', false],
    ]);
    expect(v.cells.filter((c) => c === null)).toHaveLength(15);
    expect([v.pageText, v.count]).toEqual(['1/1', 3]);
    expect(Object.keys(v)).not.toContain('hunger'); // bảng không còn thanh đói (V-144)
  });

  it('R-NONG-9: con đã thả ≥ 24 giờ → ô cá lớn; vàng đứng đầu; trang quá → trang cuối', () => {
    const s = { ...freshNong(), pond: [{ k: 'ca-diec' as const, t }, { k: 'ca-vang' as const, t: t + 1 }], food: 720, foodAt: t, kho: { 'thuc-an-ca': 2 } };
    const v = pondView(s, t + BIG_FISH_MS, 5);
    expect(v.cells.slice(0, 2).map((c) => c && [c.kind, c.big])).toEqual([
      ['ca-vang', false],
      ['ca-diec', true],
    ]);
    expect(v.page).toBe(0);
  });

  it('R-NONG-9/10: thẻ từng con — tiến độ lớn + tình trạng', () => {
    // chép thả 18 giờ 48 phút trước → còn 5 giờ 12 phút
    expect(pondCell('ca-chep', t, t + 18 * H + 48 * 60_000)).toMatchObject({
      name: 'Cá chép',
      big: false,
      growText: 'còn 5 giờ 12 phút → cá lớn',
      state: 'Đang lớn',
    });
    expect(pondCell('ca-chep', t, t + 12 * H).grow).toBeCloseTo(0.5);
    expect(pondCell('ca-chep', t, t).growText).toBe('còn 24 giờ → cá lớn');
    expect(pondCell('ca-chep', t, t + 25 * H)).toEqual({
      kind: 'ca-chep',
      big: true,
      name: 'Cá chép lớn',
      grow: 1,
      growText: 'Đã lớn',
      state: 'Đã lớn — câu được Cá chép lớn',
    });
  });
});
