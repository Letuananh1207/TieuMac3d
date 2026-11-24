import { beforeAll, describe, expect, test } from 'vitest';
import { napCap, TU_SO, type Tu } from '../../zones/tuVung/tu';
import { chiaMan } from './man';
import { nghiaNgan, tuCuaCap } from './de';
import { CAU_MO, cauNgheChu, chonTuMo, GIO_MO, manDuAm, VanMo } from './moNgoc';

function rng(seed = 7) {
  let s = seed;
  return () => ((s = (s * 1103515245 + 12345) % 2 ** 31) / 2 ** 31);
}
const amCua = (p: string) => p.toLowerCase().replace(/\s+/g, '');

let hsk4: Tu[] = [];
beforeAll(async () => {
  await napCap(4);
  hsk4 = tuCuaCap(TU_SO, 4);
});

describe('R-TRO-16: Mò ngọc — chọn từ, đề, màn đủ âm', () => {
  test('5 câu / ván: từ sai ván trước trước, rồi từ chưa hỏi, không trùng', () => {
    const man = hsk4.slice(0, 10);
    const sai = [man[7].id];
    const daHoi = new Set(man.slice(0, 5).map((t) => t.id));
    for (let s = 1; s < 20; s++) {
      const tu = chonTuMo(man, sai, daHoi, rng(s));
      expect(tu).toHaveLength(CAU_MO);
      expect(new Set(tu.map((t) => t.id)).size).toBe(CAU_MO);
      expect(tu[0]).toBe(man[7]);
      // 4 câu còn lại: trong 5 từ chưa hỏi (man[5…9] bỏ man[7] đã dùng)
      for (const t of tu.slice(1)) expect(man.slice(5)).toContain(t);
    }
    // đã hỏi hết → lấy lại từ mọi từ
    expect(chonTuMo(man, [], new Set(man.map((t) => t.id)), rng(2))).toHaveLength(CAU_MO);
    // màn ít từ hơn 5 → hỏi hết
    expect(chonTuMo(man.slice(0, 3), [], new Set(), rng(2))).toHaveLength(3);
  });

  test('3 ngọc, 1 đúng; nhiễu khác chữ, khác nghĩa ngắn, khác âm', () => {
    const r = rng(5);
    for (const t of hsk4.slice(0, 120)) {
      const c = cauNgheChu(t, hsk4, r);
      expect(c.phuongAn).toHaveLength(3);
      expect(c.phuongAn[c.dung]).toBe(t);
      expect(new Set(c.phuongAn.map((x) => x.han)).size).toBe(3);
      expect(new Set(c.phuongAn.map((x) => nghiaNgan(x.meaning).toLowerCase())).size).toBe(3);
      for (const x of c.phuongAn) if (x !== t) expect(amCua(x.pinyin)).not.toBe(amCua(t.pinyin));
    }
  });

  test('màn chỉ chơi được khi cả 10 từ có âm', () => {
    const man = hsk4.slice(0, 10).map((t) => ({ ...t, am: true }));
    expect(manDuAm(man)).toBe(true);
    expect(manDuAm([...man.slice(0, 9), { ...man[9], am: false }])).toBe(false);
    expect(manDuAm([])).toBe(false);
    // HSK 4 hiện có: đa số màn chơi được
    const mans = chiaMan(hsk4);
    expect(mans.filter(manDuAm).length).toBeGreaterThanOrEqual(90);
  });
});

describe('R-TRO-16: Mò ngọc — vòng sáng 6 s, chọn, hết giờ', () => {
  const van = (r = rng(3)) => new VanMo(hsk4.slice(0, 5).map((t) => cauNgheChu(t, hsk4, r)));

  test('vòng sáng ngắn dần trong 6 s từ lúc trai mở xong; chưa mở → đầy', () => {
    const v = van();
    expect(v.conLai(0)).toBe(1);
    v.batDau(2);
    expect(v.conLai(2)).toBe(1);
    expect(v.conLai(2 + GIO_MO / 2)).toBeCloseTo(0.5);
    expect(v.conLai(2 + GIO_MO)).toBe(0);
  });

  test('chạm đúng → sang câu sau, vòng dừng chờ trai mở lại; chạm sai → mất mạng, bỏ phương án, vòng chạy tiếp', () => {
    const v = van();
    v.batDau(0);
    const c = v.hienTai!;
    const sai = c.dung === 0 ? 1 : 0;
    expect(v.chon(sai, 1)).toBe('sai');
    expect(v.mang).toBe(2);
    expect(v.daBo.has(sai)).toBe(true);
    expect(v.conLai(3)).toBeCloseTo(0.5);
    expect(v.chon(c.dung, 3)).toBe('dung');
    expect(v.daXong).toBe(1);
    expect(v.tick(20)).toBe(false); // chưa mở trai câu sau → không tính giờ
    expect(v.mang).toBe(2);
  });

  test('hết 6 s chưa chọn → sai (mất mạng, ghi từ sai), câu vẫn hỏi; mở lại → đếm lại 6 s', () => {
    const v = van();
    v.batDau(1);
    expect(v.tick(6.9)).toBe(false);
    expect(v.tick(7)).toBe(true);
    expect(v.mang).toBe(2);
    expect(v.daXong).toBe(0);
    expect(v.tick(9)).toBe(false); // đã khép — chờ mở lại
    v.batDau(8);
    expect(v.conLai(8)).toBe(1);
    expect(v.tick(14)).toBe(true);
    expect(v.tick(20)).toBe(false);
    v.batDau(21);
    expect(v.tick(27)).toBe(true);
    expect(v.ketThuc).toBe(true);
    const kq = v.ketQua();
    expect(kq).toMatchObject({ thua: true, sao: 0, xong: 0, tong: 5 });
    expect(kq.sai).toEqual([hsk4[0].id]);
  });

  test('5 câu đúng hết → 3 sao; sai 1 → 2 sao (R-TRO-4)', () => {
    const v = van();
    for (let i = 0; i < 5; i++) {
      v.batDau(i * 10);
      const c = v.hienTai!;
      if (i === 2) v.chon(c.dung === 0 ? 1 : 0, i * 10 + 1);
      v.chon(c.dung, i * 10 + 2);
    }
    expect(v.ketQua()).toMatchObject({ thua: false, sao: 2, dungLanDau: 4, xong: 5 });
  });
});
