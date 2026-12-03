import { beforeAll, describe, expect, test } from 'vitest';
import { GIAO_TRINH_HSK4 } from '../../zones/giaoTrinh/hskK4';
import { napCap, tuTheoMa, type Tu } from '../../zones/tuVung/tu';
import { chonTuVan, LUOT_VAN, SO_BAI, tuCuaBaiGT } from './bai';
import { giayTrieu, LUOT_PINYIN, nhanVo, SO_O, TRIEU, VanCua } from './cuaVeVo';

function rng(seed = 7) {
  let s = seed;
  return () => ((s = (s * 1103515245 + 12345) % 2 ** 31) / 2 ** 31);
}

let bai: Tu[][] = [];
beforeAll(async () => {
  await Promise.all([1, 2, 3, 4].map(napCap));
  bai = GIAO_TRINH_HSK4.map((b) => tuCuaBaiGT(b, tuTheoMa));
});

/** Ô vỏ đúng / một ô vỏ sai của cua ô [o]. */
const voDung = (v: VanCua, o: number): number => v.voDungCua(o) ?? -1;
const voSai = (v: VanCua, o: number): number => v.vo.findIndex((x, i) => x !== null && i !== voDung(v, o) && v.cap[x].nhan !== v.cap[v.cua[o] ?? 0].nhan);

describe('R-TRO-10: Cua về vỏ — ghép đôi tính giờ', () => {
  test('ván 12 cặp chỉ từ của bài; bàn 4 cua + 4 vỏ là đúng các cặp đang trên bàn', () => {
    for (let b = 0; b < SO_BAI; b++) {
      const tu = bai[b];
      const ids = new Set(tu.map((t) => t.id));
      const v = new VanCua(chonTuVan(tu, new Set(), rng(b + 1)), rng(b));
      expect(v.tong).toBe(LUOT_VAN);
      expect(v.cap.every((c) => ids.has(c.tu.id))).toBe(true);
      expect(new Set(v.cap.map((c) => c.tu.id)).size).toBe(LUOT_VAN);
      expect(v.cua.filter((c) => c !== null)).toHaveLength(SO_O);
      expect([...v.vo].sort()).toEqual([...v.cua].sort());
    }
  });

  test('nửa đầu vỏ ghi nghĩa ngắn, nửa sau ghi pinyin', () => {
    const t = bai[0][0];
    expect(nhanVo(t, 0).kieu).toBe('nghia');
    expect(nhanVo(t, LUOT_PINYIN).kieu).toBe('pinyin');
    expect(nhanVo(t, LUOT_PINYIN).nhan).toBe(t.pinyin);
  });

  test('ghép đúng hết 12 cặp → ★★★, bàn tự nạp tới khi hết; mọi cặp đều vào bàn', () => {
    const v = new VanCua(chonTuVan(bai[0], new Set(), rng(3)), rng(4));
    const daVao = new Set<number>();
    while (!v.ketThuc) {
      v.cua.forEach((c) => c !== null && daVao.add(c));
      const o = v.cua.findIndex((c) => c !== null);
      expect(v.ghep(o, voDung(v, o)).kq).toBe('dung');
      expect([...v.vo].filter((x) => x !== null).sort()).toEqual([...v.cua].filter((x) => x !== null).sort());
    }
    expect(daVao.size).toBe(LUOT_VAN);
    expect(v.ketQua()).toMatchObject({ sao: 3, dungLanDau: 12, xong: 12, tong: 12, sai: [] });
  });

  test('sai → cua đó mất "đúng lần đầu", vẫn ghép lại được; nước dâng 3 s; % đúng lần đầu ra sao', () => {
    const v = new VanCua(chonTuVan(bai[1], new Set(), rng(5)), rng(6));
    let saiCon = 3;
    while (!v.ketThuc) {
      const o = v.cua.findIndex((c) => c !== null);
      const s = voSai(v, o);
      if (saiCon > 0 && s >= 0) {
        const truoc = v.nuoc;
        const r = v.ghep(o, s);
        expect(r.kq).toBe('sai');
        if (r.kq === 'sai') expect(r.voDung).toBe(voDung(v, o));
        expect(v.nuoc).toBeCloseTo(truoc + TRIEU.saiGiay / giayTrieu(v.daXong, v.tong));
        // sai lần nữa cùng cua không trừ thêm
        v.ghep(o, s);
        saiCon--;
      }
      expect(v.ghep(o, voDung(v, o)).kq).toBe('dung');
    }
    const kq = v.ketQua();
    expect(kq.sai).toHaveLength(3);
    expect(kq.dungLanDau).toBe(9); // 75 %
    expect(kq.sao).toBe(2);
  });

  test('ô trống / hết ván → bỏ qua', () => {
    const v = new VanCua(chonTuVan(bai[2], new Set(), rng(1)).slice(0, 2), rng(2));
    expect(v.cua.filter((c) => c === null)).toHaveLength(2);
    expect(v.ghep(3, 0).kq).toBe('bo-qua');
  });

  test('thuỷ triều: nhanh dần theo số cặp; đầy → Sóng tràn, vỏ xáo, nước rút, không mất lượt', () => {
    expect(giayTrieu(0, 12)).toBe(TRIEU.dau);
    expect(giayTrieu(12, 12)).toBe(TRIEU.cuoi);
    expect(giayTrieu(6, 12)).toBeLessThan(giayTrieu(3, 12));
    const v = new VanCua(chonTuVan(bai[3], new Set(), rng(8)), rng(9));
    expect(v.chay(TRIEU.dau - 1)).toBe(false);
    const truoc = [...v.vo].sort();
    expect(v.chay(1.5)).toBe(true);
    expect(v.nuoc).toBe(TRIEU.sauTran);
    expect(v.soTran).toBe(1);
    expect([...v.vo].sort()).toEqual(truoc);
    expect(v.daXong).toBe(0);
    expect(v.ketThuc).toBe(false);
  });
});
