import { describe, expect, it } from 'vitest';
import { decorItem } from './decor';
import { chiaTrai, chiaTrang, danhDauNhom, hopMua, khoDong, nutMon, phimMua, traiCua, tuChoi, daMua } from './tapHoaSach';

const it_ = (id: string) => decorItem(id)!;
const ids = (m: Parameters<typeof chiaTrai>[0]) => chiaTrai(m).map((sp) => sp.map((p) => `${p.nhom}:${p.mon.length}`));

describe('Tạp hoá dạng sách (R-TIEN-4, V-343)', () => {
  it('R-TIEN-4: chia trang theo nhóm — mỗi trang một nhóm, Ngoài trời trước Trong nhà; 13 vật có giá', () => {
    expect(chiaTrang('may').flatMap((p) => p.mon).length).toBe(13);
    expect(ids('may')).toEqual([['ngoai:6', 'ngoai:3'], ['trong:4']]); // "1/3…3/3"
    expect(ids('doc')).toEqual([['ngoai:9'], ['trong:4']]);
    expect(ids('ngang')).toEqual([['ngoai:3', 'ngoai:3'], ['ngoai:3', 'trong:3'], ['trong:1']]); // "1/4…4/4"
    expect(chiaTrang('may')[0]!.mon.map((m) => m.id)[0]).toBe('truc-canh'); // thứ tự danh mục
    expect(chiaTrang('may').some((p) => p.mon.some((m) => m.id.startsWith('chung-chi')))).toBe(false); // chứng chỉ không bán
  });

  it('R-TIEN-4: dải đánh dấu trang — nhóm → trải đầu nhóm; xoay máy giữ món đang xem', () => {
    expect(danhDauNhom('may')).toEqual([
      { nhom: 'ngoai', ten: 'Ngoài trời', trai: 0 },
      { nhom: 'trong', ten: 'Trong nhà', trai: 1 },
    ]);
    expect(danhDauNhom('ngang').map((d) => d.trai)).toEqual([0, 1]);
    expect(traiCua('ngang', 'ban-tra')).toBe(traiCua('ngang', chiaTrang('ngang').find((p) => p.mon.some((m) => m.id === 'ban-tra'))!.mon[0]!.id));
    expect(traiCua('doc', 'trong')).toBe(1);
    expect(traiCua('may', 'khong-co')).toBe(-1);
  });

  it('R-TIEN-4: nút — có 40: Tùng 80 → "Thiếu 40 Văn", Đèn lồng 30 → Mua; mua lặp được (không "Đã có")', () => {
    expect(nutMon(it_('tung'), 40)).toEqual({ k: 'short', n: 40 });
    expect(nutMon(it_('den-long'), 40)).toEqual({ k: 'buy' });
    expect(nutMon(it_('mai'), 60)).toEqual({ k: 'buy' });
    expect(tuChoi('short', 40)).toBe('Thiếu 40 Văn');
  });

  it('R-TIEN-4: dòng kho "Trong túi n · Đang đặt m" / "Chưa có"; hộp xác nhận Đang có · Giá · Còn lại', () => {
    const kho = { owned: { mai: 2 }, placed: { mai: 1 } };
    expect(khoDong(it_('mai'), kho).dong).toEqual(['Trong túi 1', 'Đang đặt 1']);
    expect(khoDong(it_('tung'), kho).dong).toEqual(['Chưa có']);
    const v = hopMua(it_('mai'), 200, kho);
    expect(v).toMatchObject({ title: 'Mua Mai?', have: 200, price: 60, left: 140 });
    expect(v.sub).toContain('đặt ở sân');
    expect(hopMua(it_('ke-sach'), 200, kho).sub).toContain('gian trong');
    expect(daMua(it_('mai'), 2)).toEqual({ title: 'Đã mua Mai', sub: 'Trong túi 2 · về nhà để đặt' });
  });

  it('R-TIEN-4: máy tính — phím 1…9 theo thứ tự món trên trải, chỉ ở nút đang "Mua"', () => {
    const sp = chiaTrai('may')[0]!;
    const k = phimMua(sp, 50); // đủ: Trúc cảnh 30, Đèn lồng 30, Chậu lan 50
    expect([...k.keys()].sort()).toEqual(['chau-lan', 'den-long', 'truc-canh']);
    const order = sp.flatMap((p) => p.mon.map((m) => m.id));
    expect(k.get('den-long')).toBe(order.indexOf('den-long') + 1);
  });
});
