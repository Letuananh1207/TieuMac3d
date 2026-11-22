import { describe, expect, it } from 'vitest';
import { freshNong, type NongState } from './nong';
import { PRODUCE_MS, settleNong } from './nongNo';
import { animalCard, bagText, droppedText, emptyBagText, feedCards, inThungText, pickCount } from './thungThucAn';
import { freshGarden } from './vuon';

/** Đàn mẫu của ví dụ sổ (4 gà trắng / nâu xen kẽ + 1 bò con) — trước L-32 là đàn tặng sẵn, nay phải thả mới có (R-NONG-13). */
const farm4 = (): NongState => ({ ...freshNong(), ga: ['trang', 'nau', 'trang', 'nau'], bo: 1 });


const t = 1_763_000_000_000;
const H = 3_600_000;

describe('thùng thức ăn — bảng (R-NONG-14)', () => {
  it('R-NONG-14: 3 thẻ Thóc · Cỏ khô · Thức ăn cá; số trên thẻ = trong thùng; trong túi Thóc = Lúa kho vườn; nguồn', () => {
    const s = { ...farm4(), thung: { 'co-kho': 2 }, kho: { 'thuc-an-ca': 4 } };
    const c = feedCards(s, { ...freshGarden(), barn: { lua: 5 } });
    expect(c.map((x) => [x.name, x.inThung, x.inBag, x.source])).toEqual([
      ['Thóc', 0, 5, 'Thu ở vườn'],
      ['Cỏ khô', 2, 0, 'Nhổ cỏ được'],
      ['Thức ăn cá', 0, 4, 'Mua ở Cửa hàng nông trại'],
    ]);
    expect([inThungText(c[1]), bagText(c[0])]).toEqual(['Trong thùng: 2', 'Trong túi: 5']);
    expect(emptyBagText(c[1])).toBe('Túi chưa có Cỏ khô — Nhổ cỏ được');
    expect(droppedText('thoc', 3)).toBe('Đã đổ 3 Thóc vào thùng');
  });

  it('R-NONG-14: chọn số lượng ‹ n › trong 1 … số trong túi', () => {
    expect([pickCount(1, 1, 5), pickCount(2, 1, 5), pickCount(5, 1, 5), pickCount(1, -1, 5)]).toEqual([2, 3, 5, 1]);
    expect(pickCount(1, 1, 0)).toBe(1);
  });
});

describe('thẻ con gà / bò (R-NONG-15)', () => {
  it('R-NONG-15: gà trắng no cộng dồn 18 giờ → vạch 75 %, còn 6 giờ → có trứng, No, Ăn: Thóc', () => {
    const s = { ...settleNong({ ...farm4() }, t), gaLife: [{ no: t + 2 * H, p: 18 * H }] };
    expect(animalCard(s, 'ga', 0, t)).toEqual({ name: 'Gà trắng', grow: 0.75, growText: 'còn 6 giờ → có trứng', done: false, hungry: false, fed: 'No', food: 'Ăn: Thóc' });
  });

  it('R-NONG-15: thùng 0 Thóc, gà hết no → một dòng Đói — đổ Thóc vào thùng (L-26); có trứng → nhặt ở ổ rơm', () => {
    const s = settleNong(settleNong({ ...farm4() }, t), t + 13 * H);
    expect(animalCard(s, 'ga', 1, t + 13 * H)).toMatchObject({ name: 'Gà nâu', growText: '', fed: 'Đói — đổ Thóc vào thùng', hungry: true });
    const ready = { ...s, gaLife: s.gaLife.map((l) => ({ ...l, p: PRODUCE_MS })), boLife: [{ no: t + 20 * H, p: PRODUCE_MS }] };
    expect(animalCard(ready, 'ga', 0, t + 13 * H)?.growText).toBe('Có trứng — nhặt ở ổ rơm');
    expect(animalCard(ready, 'bo', 0, t + 13 * H)).toMatchObject({ name: 'Bò con', growText: 'Có sữa — lấy ở chuồng bò', fed: 'No', food: 'Ăn: Cỏ khô' });
    expect(animalCard(s, 'bo', 1, t)).toBeNull();
  });
});
