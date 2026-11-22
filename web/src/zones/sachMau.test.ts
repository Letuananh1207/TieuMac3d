import { describe, expect, it } from 'vitest';
import { bookMode, bookSpreads, bookTotal, buyKeys, buyState, confirmView, coverHint, itemColumns, refusalText, spreadItems } from './sachMau';
import { freshOutfit, outfitItem, type OutfitState } from './trangPhuc';

const item = (id: string) => outfitItem(id)!;

describe('Sách mẫu trang phục (R-TP-1, thiết kế 2026-11-22.28)', () => {
  it('R-TP-1: kiểu trải — dọc 2 bộ / trang, máy tính 2 bộ / trải, ngang điện thoại (khung co < 0,75) 1 bộ / lần lật', () => {
    expect(bookMode(true, 0.789)).toBe('doc');
    expect(bookMode(false, 1)).toBe('may');
    expect(bookMode(false, 0.579)).toBe('ngang');
    const ids = (m: Parameters<typeof bookSpreads>[0]) => bookSpreads(m).map((p) => p.map((s) => s.id));
    expect(ids('doc')).toEqual([['thu-sinh', 'nong-gia'], ['du-xuan']]);
    expect(ids('may')).toEqual([['thu-sinh', 'nong-gia'], ['du-xuan']]);
    expect(ids('ngang')).toEqual([['thu-sinh'], ['nong-gia'], ['du-xuan']]);
    expect(bookTotal('doc')).toBe(3); // bìa + 2 → "1/3…3/3"
    expect(bookTotal('ngang')).toBe(4); // "1/4…4/4"
    expect(coverHint(3)).toBe('3 bộ mới · mua lẻ từng món bằng Văn tiền');
  });

  it('R-TP-1: nút món — có 200: Áo giao lĩnh 180 "Mua"; đã có → "Đã có"; có 120: Áo ngắn vải thô 150 → "Thiếu 30 Văn"', () => {
    const s = freshOutfit();
    expect(buyState(item('ao-giao-linh'), s, 200)).toEqual({ k: 'buy' });
    const co: OutfitState = { ...s, co: ['ao-giao-linh'] };
    expect(buyState(item('ao-giao-linh'), co, 200)).toEqual({ k: 'owned' });
    expect(buyState(item('ao-vai-tho'), co, 120)).toEqual({ k: 'short', n: 30 });
    expect(buyState(item('giay-vai-den'), co, 20)).toEqual({ k: 'short', n: 50 });
  });

  it('R-TP-1: máy tính — phím 1…7 theo thứ tự món trên trải, chỉ ở nút đang "Mua"; cột trái 2 món đầu', () => {
    const [p1] = bookSpreads('may');
    expect(spreadItems(p1!).map((i) => i.id)).toEqual(['khan-vuong', 'ao-giao-linh', 'giay-vai-den', 'tui-sach', 'non-la', 'ao-vai-tho', 'giay-co']);
    const s: OutfitState = { ...freshOutfit(), co: ['ao-giao-linh'] };
    expect([...buyKeys(p1!, s, 120)]).toEqual([
      ['khan-vuong', 1],
      ['giay-vai-den', 3],
      ['tui-sach', 4],
      ['non-la', 5],
      ['giay-co', 7],
    ]);
    expect(itemColumns(['a', 'b', 'c'])).toEqual([['a', 'b'], ['c']]);
  });

  it('R-TP-1: hộp xác nhận — Đang có · Giá · Còn lại; từ chối → "Thiếu n Văn" / "Đã có {món}"', () => {
    expect(confirmView(item('khan-vuong'), 120)).toEqual({ title: 'Mua Khăn vuông thư sinh?', sub: 'Bộ Thư sinh · mặc ở Đầu · vào Túi đồ', have: 120, price: 80, left: 40 });
    expect(refusalText('short', item('ao-giao-linh'), 60)).toBe('Thiếu 60 Văn');
    expect(refusalText('owned', item('ao-giao-linh'))).toBe('Đã có Áo giao lĩnh xanh trúc');
  });
});
