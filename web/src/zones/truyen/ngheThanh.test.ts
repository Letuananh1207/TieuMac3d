import { describe, expect, it } from 'vitest';
import { cham, coDau, luaChon, maAmThanh, saoNghe, taoLuot, VanNghe, type Thanh } from './ngheThanh';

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

  it('sao: 8/8 = 3, 7/8 = 2, 6/8 = 1, ít hơn = 0 (thiết kế 2026-12-12.4)', () => {
    expect([8, 7, 6, 5, 0].map((d) => saoNghe(d, 8))).toEqual([3, 2, 1, 0, 0]);
    expect(saoNghe(4, 4)).toBe(3);
  });

  it('ván: chọn một lần mỗi lượt, sai vẫn đi tiếp; Chuông Rùa (dat 0) luôn qua', () => {
    const l = taoLuot(gia(5));
    const v = new VanNghe(l);
    v.tiep(); // chưa trả lời → đứng yên
    expect(v.i).toBe(0);
    const sai = (((l[0].thanh % 4) + 1) as Thanh);
    expect(v.tra(sai)).toBe(false);
    expect(v.tra(l[0].thanh)).toBe(false); // chọn lại không đổi câu trả lời đầu
    v.tiep();
    for (let i = 1; i < 8; i++) {
      expect(v.cuoi).toBe(i === 7);
      expect(v.tra(l[i].thanh)).toBe(true);
      v.tiep();
    }
    expect(v.het).toBe(true);
    expect(v.ketQua()).toEqual({ dung: 7, qua: true, sao: 2 });
    const r = new VanNghe(taoLuot(gia(9), 4, ['ma']));
    for (let i = 0; i < 4; i++) {
      r.tra(1);
      r.tiep();
    }
    expect(r.ketQua(0).qua).toBe(true);
  });
});
