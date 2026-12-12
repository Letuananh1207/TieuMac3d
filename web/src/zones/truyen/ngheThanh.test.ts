import { describe, expect, it } from 'vitest';
import { cham, coDau, luaChon, maAmThanh, taoLuot, type Thanh } from './ngheThanh';

/** Bộ sinh số giả cố định (test lặp lại được). */
const gia = (hat: number) => () => ((hat = (hat * 16807) % 2147483647) - 1) / 2147483646;

describe('trò Nghe thanh (R-TRO-21, V-363)', () => {
  it('8 lượt, mỗi thanh đúng 2 lần; âm tiết trong danh sách', () => {
    for (let h = 1; h < 30; h++) {
      const l = taoLuot(gia(h));
      expect(l).toHaveLength(8);
      for (const t of [1, 2, 3, 4]) expect(l.filter((x) => x.thanh === t)).toHaveLength(2);
      for (const x of l) expect(['ma', 'ba', 'da', 'yi']).toContain(x.am);
    }
    expect(taoLuot(gia(3), 4, ['ma']).map((x) => x.am)).toEqual(['ma', 'ma', 'ma', 'ma']);
  });

  it('≥ 6 / 8 là qua, 5 / 8 trượt', () => {
    const l = taoLuot(gia(7));
    const dung = l.map((x) => x.thanh);
    const sai = (n: number): (Thanh | null)[] => dung.map((t, i) => (i < n ? (((t % 4) + 1) as Thanh) : t));
    expect(cham(l, sai(2))).toEqual({ dung: 6, qua: true });
    expect(cham(l, sai(3))).toEqual({ dung: 5, qua: false });
    expect(cham(l, dung)).toEqual({ dung: 8, qua: true });
  });

  it('bản tạm: 3 lựa chọn có thanh đúng, xếp tăng; âm có dấu + mã âm', () => {
    for (let h = 1; h < 20; h++)
      for (const t of [1, 2, 3, 4] as Thanh[]) {
        const c = luaChon(t, gia(h));
        expect(c).toHaveLength(3);
        expect(c).toContain(t);
        expect([...c].sort()).toEqual(c);
      }
    expect(coDau('ma', 3)).toBe('mǎ');
    expect(maAmThanh('yi', 2)).toBe('thanh-yi2');
  });
});
