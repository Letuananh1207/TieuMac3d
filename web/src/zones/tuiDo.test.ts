import { describe, expect, it } from 'vitest';
import { BAG_TABS, BAG_TEXT, bagTabs, bagView, type BagSource } from './tuiDo';
import { freshGarden, type Garden } from './vuon';

const garden = (seeds: Garden['seeds'], barn: Garden['barn']): Garden => ({ ...freshGarden(), seeds, barn });
const empty: BagSource = { garden: garden({}, {}), coins: 0 };

describe('túi đồ (R-TUI-1)', () => {
  it('R-TUI-1: 4 tab theo thứ tự Trang phục · Đồ dùng · Nông sản · Sách — không có Trang trí; chưa có hình Trang phục → ẩn tab, tab đầu = Đồ dùng', () => {
    expect(BAG_TABS.map((t) => t.label)).toEqual(['Trang phục', 'Đồ dùng', 'Nông sản', 'Sách']);
    expect(bagTabs(true).map((t) => t.tab)).toEqual(['phuc', 'dung', 'nong', 'sach']);
    expect(bagTabs(false).map((t) => t.tab)).toEqual(['dung', 'nong', 'sach']);
    expect(BAG_TABS.some((t) => /Trang trí/.test(t.label))).toBe(false);
    expect(BAG_TEXT.bagOutfitEmpty).toBe('Chưa có trang phục');
  });

  it('R-TUI-1: Đồ dùng chỉ có món có số (hạt, phân, thức ăn) — không còn nông cụ', () => {
    expect(BAG_TEXT.bagUseEmpty).toBe('Chưa có đồ dùng');
    expect(bagView({ garden: freshGarden(), coins: 0 }).fert).toBe(3);
    expect(bagView({ garden: { ...freshGarden(), fert: 7 }, coins: 0 }).fert).toBe(7);
    expect(bagView({ garden: null, coins: 0 }).fert).toBe(0);
  });

  it('R-TUI-1: ở Thung Trúc Gió Hát, túi 3 hạt Cải ngọt, kho 4 Ngô, 5 Măng → Đồ dùng Cải ngọt × 3; Nông sản Ngô × 4, Măng × 5', () => {
    const v = bagView({ garden: garden({ cai: 3 }, { ngo: 4 }), coins: 1280, forest: { mang: 5 } });
    expect(v.seeds.items).toEqual([{ crop: 'cai', name: 'Cải ngọt', n: 3 }]);
    expect(v.crops.items).toEqual([{ crop: 'ngo', name: 'Ngô', n: 4 }]);
    expect(v.forest.items).toEqual([{ kind: 'mang', name: 'Măng', n: 5 }]);
    expect(v.crops.total).toBe(9);
    expect(v.coins).toBe(1280);
  });

  it('R-TUI-1: số trên đầu mục = tổng số hạt / nông sản; theo thứ tự bảng cây', () => {
    const v = bagView({ ...empty, garden: garden({ bi: 3, cai: 2, ngo: 1 }, { bi: 4, cai: 3, ngo: 2, lua: 5 }) });
    expect(v.seeds.items.map((x) => x.name)).toEqual(['Cải ngọt', 'Ngô', 'Bí đỏ']);
    expect(v.seeds.total).toBe(6);
    expect(v.crops.total).toBe(14);
  });

  it('R-TUI-1: lâm sản cuối ngăn Nông sản — Măng × n, Măng to × n', () => {
    const v = bagView({ ...empty, forest: { 'mang-to': 1, mang: 5 } });
    expect(v.forest.items).toEqual([
      { kind: 'mang', name: 'Măng', n: 5 },
      { kind: 'mang-to', name: 'Măng to', n: 1 },
    ]);
    expect(v.forest.total).toBe(6);
    expect(v.crops.total).toBe(6);
    expect(bagView(empty).forest).toEqual({ total: 0, items: [] });
  });

  it('R-TUI-1: mục trống → dòng chỉ chỗ lấy; chữ chỉ tiếng Việt', () => {
    const v = bagView(empty);
    expect(v.seeds.items).toEqual([]);
    expect(v.seeds.empty).toBe('Chưa có hạt — mua ở cửa hàng gia viên (Nhà của ta)');
    expect(v.crops.empty).toBe('Kho trống — thu hoạch ở vườn Nhà của ta, hái măng ở Thung Trúc Gió Hát');
    for (const s of Object.values(BAG_TEXT)) expect(s).not.toMatch(/\p{Script=Han}/u); // R-HUD-4
  });

  it('R-TUI-1: ví chưa biết → không số dư; vườn chưa có → túi trống', () => {
    const v = bagView({ garden: null, coins: null });
    expect(v.seeds.total).toBe(0);
    expect(v.crops.total).toBe(0);
    expect(v.coins).toBeNull();
  });
});

describe('túi đồ — nông trại (R-NONG-8)', () => {
  const base: BagSource = { garden: { ...freshGarden(), barn: { ngo: 2 } }, coins: 10 };
  it('R-NONG-8: ngăn Nông sản có thêm sản phẩm nông trại; Cỏ khô · Thức ăn cá ở ngăn Đồ dùng; từ HSK chỉ khi đã học', () => {
    const v = bagView({ ...base, farm: { trung: 3, 'co-kho': 1, 'thuc-an-ca': 4 }, learned: new Set(['鸡蛋']) });
    expect(v.crops.items.map((c) => c.name)).toEqual(['Ngô']);
    expect(v.farm.map((f) => [f.name, f.n, f.word])).toEqual([['Trứng gà', 3, '鸡蛋']]);
    expect(v.feed.map((f) => [f.name, f.n, f.price])).toEqual([
      ['Cỏ khô', 1, 'Cho bò con ăn'],
      ['Thức ăn cá', 4, 'Cho cá ăn'],
    ]);
    expect(v.crops.total).toBe(5);
    expect(bagView({ ...base, farm: { trung: 3 } }).farm[0].word).toBeNull();
    expect(bagView(base).farm).toEqual([]);
    expect(bagView(base).feed).toEqual([]);
  });

  it('R-TUI-1: ngăn Sách có ô Sổ từ "n/N" (R-VAT-6) cả khi không mượn sách', () => {
    const v = bagView({ garden: null, coins: 0, soTu: '2/15' });
    expect(v.book.soTu).toBe('2/15');
    expect(bagView({ garden: null, coins: 0 }).book.soTu).toBeNull();
  });

  it('R-TUI-1 / R-LOP-5: ngăn Sách có ô chứng chỉ (tên + "điểm/30 · ngày"); chưa có → dòng chỉ chỗ lấy ở Học Đường', () => {
    const v = bagView({ garden: null, coins: 0, soTu: '2/15', certs: [{ cap: 1, best: 26, passDay: 20414 }] });
    expect(v.book.certs).toEqual([{ cap: 1, name: 'Chứng chỉ HSK 1', detail: '26/30 · 22/11/2025' }]);
    expect(bagView({ garden: null, coins: 0 }).book.certs).toEqual([]);
    expect(v.book.empty).toBe('Chưa có chứng chỉ — đạt kiểm tra ở Học Đường sẽ cất ở đây');
  });
});
