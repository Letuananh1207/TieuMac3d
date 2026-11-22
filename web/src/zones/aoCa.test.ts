import { describe, expect, it } from 'vitest';
import { POND_PER_PAGE, pondCell, pondView } from './aoCa';
import { freshNong, type Fish, type NongState } from './nong';
import { newLife } from './nongNo';

/** Đàn mẫu của ví dụ sổ (4 gà trắng / nâu xen kẽ + 1 bò con) — trước L-32 là đàn tặng sẵn, nay phải thả mới có (R-NONG-13). */
const farm4 = (): NongState => ({ ...freshNong(), ga: ['trang', 'nau', 'trang', 'nau'], bo: 1 });
/** Ao mẫu 2 diếc + 1 chép vừa thả lúc [t] (trước L-32 là ao tặng sẵn); có ao rồi → giữ. */
const pond3 = (s: NongState, t: number): NongState => (s.pond ? s : { ...s, pond: (['ca-diec', 'ca-diec', 'ca-chep'] as const).map((k) => ({ k, t: Math.floor(t), ...newLife(t) })) });


describe('bảng ao — dữ liệu (R-NONG-9)', () => {
  const t = 1_763_000_000_000;
  const H = 3_600_000;
  const f = (k: Fish['k'], p: number, no = t + 12 * H): Fish => ({ k, t, no, p });

  it('R-NONG-9: ao 3 con (2 diếc + 1 chép vừa thả) → chép trước rồi 2 diếc, 15 ô trống, trang 1/1', () => {
    const v = pondView(pond3(farm4(), t), t);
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

  it('R-NONG-9/10: diếc no 10 giờ → ô cá lớn; vàng đứng đầu; trang quá → trang cuối', () => {
    const s = { ...farm4(), pond: [{ k: 'ca-diec' as const, t, ...newLife(t) }, { k: 'ca-vang' as const, t: t + 1, ...newLife(t) }], at: t };
    const v = pondView(s, t + 10 * H, 5);
    expect(v.cells.slice(0, 2).map((c) => c && [c.kind, c.big])).toEqual([
      ['ca-vang', false],
      ['ca-diec', true],
    ]);
    expect(v.page).toBe(0);
  });

  it('R-NONG-9/10/15: thẻ từng con — lớn theo loài, No / Đói, món ăn', () => {
    // chép đang no, đã no 10 giờ 48 phút → còn 5 giờ 12 phút
    expect(pondCell(f('ca-chep', 10 * H + 48 * 60_000), t)).toMatchObject({
      name: 'Cá chép',
      big: false,
      growText: 'còn 5 giờ 12 phút → cá lớn',
      state: 'Đang lớn',
      fed: 'No',
      food: 'Ăn: Thức ăn cá',
      hungry: false,
    });
    expect(pondCell(f('ca-chep', 8 * H), t).grow).toBeCloseTo(0.5);
    expect(pondCell(f('ca-vang', 0), t).growText).toBe('còn 24 giờ → cá lớn');
    expect(pondCell(f('ca-diec', 0), t).growText).toBe('còn 10 giờ → cá lớn');
    expect(pondCell(f('ca-chep', 12 * H, t - 1), t)).toMatchObject({ growText: '', state: '', fed: 'Đói — đổ Thức ăn cá vào thùng', hungry: true }); // (L-26): đói chỉ một dòng
    expect(pondCell(f('ca-chep', 16 * H), t)).toEqual({
      kind: 'ca-chep',
      big: true,
      done: true,
      name: 'Cá chép lớn',
      grow: 1,
      growText: 'Đã lớn',
      state: 'Đã lớn — câu được Cá chép lớn',
      hungry: false,
      fed: 'No',
      food: 'Ăn: Thức ăn cá',
    });
  });
});
