import { describe, expect, it } from 'vitest';
import { SHOP_ITEMS, STARTER_COUNTS } from './decor';
import { bagKey, boughtView, isFertEntry, confirmView, SEED_ITEMS, SEED_QTY, seedCrop, FERT_SHORT, stockLine, type ShopEntry } from './shopView';

const item = (id: string): ShopEntry => {
  const d = SHOP_ITEMS.find((i) => i.id === id);
  const it = d && { id: d.id, name: d.name, slot: d.where, price: d.price };
  if (!it) throw new Error(id);
  return it;
};

describe('Thẻ đồ trang trí + hộp xác nhận (R-TIEN-4 — dữ liệu chung; Tạp hoá dạng sách: tapHoaSach.test.ts)', () => {
  it('R-TIEN-4: thẻ "Trong túi: n · Đang đặt: m"; chưa có cái nào → "Chưa có"; mới cài Trúc cảnh "Trong túi: 1"', () => {
    const stock = { owned: { ...STARTER_COUNTS, mai: 2 }, placed: { mai: 1 } };
    expect(stockLine(item('mai'), stock)).toEqual({ inBag: 1, placed: 1, has: true, text: 'Trong túi: 1 · Đang đặt: 1' });
    expect(stockLine(item('truc-canh'), stock)?.text).toBe('Trong túi: 1 · Đang đặt: 0');
    expect(stockLine(item('tung'), stock)).toMatchObject({ has: false, text: 'Chưa có' });
    expect(stockLine(SEED_ITEMS[1], stock)).toBeNull();
  });

  it('R-TIEN-4: hộp xác nhận × 1 — đang có / giá / còn lại, "Mỗi lần mua 1 cái vào túi …"; báo "Đã mua … · Trong túi k"', () => {
    expect(confirmView(item('da-thai-ho'), 160, undefined, { owned: {}, placed: {} })).toEqual({
      before: 'Mua Đá Thái Hồ',
      after: 'với 160 Văn tiền?',
      sub: 'Mỗi lần mua 1 cái vào túi · đặt ở sân Nhà của ta. Đang có: 0 trong túi, 0 đang đặt.',
      rows: [['Đang có', '160'], ['Giá', '−160'], ['Còn lại', '0']],
      buy: 'Mua · 160',
      short: 0,
    });
    expect(confirmView(item('ke-sach'), 200, undefined, { owned: { 'ke-sach': 2 }, placed: { 'ke-sach': 1 } }).sub).toBe(
      'Mỗi lần mua 1 cái vào túi · đặt ở gian trong Nhà của ta. Đang có: 1 trong túi, 1 đang đặt.',
    );
    expect(confirmView(item('mai'), 100).rows[2]).toEqual(['Còn lại', '40']);
    expect(boughtView(item('ban-tra'), 2)).toEqual({ title: 'Đã mua Bàn trà', sub: 'Trong túi 2 · về nhà để đặt' });
  });
});

describe('Hạt giống + phân bón — cửa hàng gia viên (R-VUON-9/12)', () => {
  it('R-VUON-9: 8 thẻ hạt + phân; mã cây; tấm đã mua', () => {
    expect(SEED_ITEMS.map((i) => `${i.name} ${i.price}`)).toEqual([
      'Phân bón 10', 'Hạt Cải ngọt 4', 'Hạt Củ cải 6', 'Hạt Ngô 8', 'Hạt Lúa 10', 'Hạt Bí đỏ 12', 'Hạt Hoa cúc 14', 'Hạt Dưa hấu 16', 'Hạt Trà 20',
    ]);
    const cai = SEED_ITEMS[1];
    expect(seedCrop(cai)?.id).toBe('cai');
    expect(boughtView(cai)).toEqual({ title: 'Đã mua Hạt Cải ngọt', sub: 'Về Vườn rau để gieo — hạt ở trong túi hạt.' });
  });

  it('R-VUON-9: có 1 280, × 5 Hạt Ngô → "Giá (5 hạt) −40", "Mua · 40"; có 50, × 10 → "Còn thiếu 30"', () => {
    const ngo = SEED_ITEMS[3];
    const v = confirmView(ngo, 1280, { count: 5, inBag: 1 });
    expect(`${v.before} ${v.after}`).toBe('Mua Hạt Ngô · 8 Văn tiền / hạt');
    expect(v.sub).toBe('Hạt vào túi hạt · gieo ở Vườn rau. Trong túi: 1.');
    expect(v.rows).toEqual([['Đang có', '1 280'], ['Giá (5 hạt)', '−40'], ['Còn lại', '1 240']]);
    expect(v.buy).toBe('Mua · 40');
    expect(v.short).toBe(0);
    const s = confirmView(ngo, 50, { count: 10, inBag: 0 });
    expect(s.short).toBe(30);
    expect(s.buy).toBe('Còn thiếu 30');
    expect(s.rows[2]).toEqual(['Còn lại', '—']);
    expect(SEED_QTY).toEqual([1, 5, 10]);
  });

  it('R-VUON-12: thẻ Phân bón 10 Văn / bao đứng đầu tab Làm vườn; có 40, × 5 → "Giá (5 bao) −50", "Còn thiếu 10"; tấm đã mua', () => {
    const phan = SEED_ITEMS[0];
    expect(FERT_SHORT).toBe('chín nhanh gấp đôi');
    expect(isFertEntry(phan)).toBe(true);
    expect(bagKey(phan)).toBe('phan');
    const v = confirmView(phan, 40, { count: 5, inBag: 3 });
    expect(`${v.before} ${v.after}`).toBe('Mua Phân bón · 10 Văn tiền / bao');
    expect(v.sub).toBe('Phân vào túi · bón ở Vườn rau cho mau lớn. Trong túi: 3.');
    expect(v.rows[1]).toEqual(['Giá (5 bao)', '−50']);
    expect(v.buy).toBe('Còn thiếu 10');
    expect(boughtView(phan).sub).toBe('Về Vườn rau để bón — phân ở trong túi.');
  });
});
