import { beforeAll, describe, expect, test } from 'vitest';
import { napCap, TU_SO, type Tu } from '../../zones/tuVung/tu';
import { GIAO_TRINH_HSK4 } from '../../zones/giaoTrinh/hskK4';
import { chonTuVan, LUOT_VAN, tuCuaBaiGT } from './bai';
import { nghiaNgan, tuCuaCap } from './de';
import { baiDuAm, cauNgheChu, GIO_MO, VanMo } from './moNgoc';
import { tuTheoMa } from '../../zones/tuVung/tu';

function rng(seed = 7) {
  let s = seed;
  return () => ((s = (s * 1103515245 + 12345) % 2 ** 31) / 2 ** 31);
}
const amCua = (p: string) => p.toLowerCase().replace(/\s+/g, '');

let hsk4: Tu[] = [];
beforeAll(async () => {
  await Promise.all([1, 2, 3, 4].map(napCap));
  hsk4 = tuCuaCap(TU_SO, 4);
});

describe('R-TRO-16: Lặn theo tiếng tù và — chọn từ, đề, màn đủ âm', () => {
  test('12 lượt / ván: chỉ từ có âm của bài, từ chưa hỏi trước, không trùng', () => {
    const bai = hsk4.slice(0, 40).map((t, i) => ({ ...t, am: i % 4 !== 0 })); // 30 từ có âm
    const coAm = (t: Tu) => t.am;
    const daHoi = new Set(bai.slice(0, 20).map((t) => t.id));
    for (let s = 1; s < 20; s++) {
      const tu = chonTuVan(bai, daHoi, rng(s), LUOT_VAN, coAm);
      expect(tu).toHaveLength(LUOT_VAN);
      expect(new Set(tu.map((t) => t.id)).size).toBe(LUOT_VAN);
      expect(tu.every(coAm)).toBe(true);
      // 10 từ có âm chưa hỏi (bai[20…39] bỏ i % 4 = 0) lên trước
      for (const t of tu.slice(0, 10)) expect(daHoi.has(t.id)).toBe(false);
    }
    // bài ít từ có âm hơn 12 → ván ngắn hơn
    expect(chonTuVan(bai.slice(0, 8), new Set(), rng(2), LUOT_VAN, coAm)).toHaveLength(6);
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

  test('bài chơi được khi ≥ 3 từ có âm (từ thiếu âm bỏ qua)', () => {
    const bai = hsk4.slice(0, 10).map((t) => ({ ...t, am: false }));
    expect(baiDuAm(bai)).toBe(false);
    expect(baiDuAm(bai.map((t, i) => ({ ...t, am: i < 3 })))).toBe(true);
    expect(baiDuAm([])).toBe(false);
    // giáo trình hiện có: đa số bài chơi được
    const bais = GIAO_TRINH_HSK4.map((b) => tuCuaBaiGT(b, tuTheoMa));
    expect(bais.filter(baiDuAm).length).toBeGreaterThanOrEqual(15);
  });
});

describe('R-TRO-16: Lặn theo tiếng tù và — vòng sáng 6 s, chọn, hết giờ', () => {
  const van = (r = rng(3)) => new VanMo(hsk4.slice(0, 5).map((t) => cauNgheChu(t, hsk4, r)));

  test('vòng sáng ngắn dần trong 6 s từ lúc trai mở xong; chưa mở → đầy', () => {
    const v = van();
    expect(v.conLai(0)).toBe(1);
    v.batDau(2);
    expect(v.conLai(2)).toBe(1);
    expect(v.conLai(2 + GIO_MO / 2)).toBeCloseTo(0.5);
    expect(v.conLai(2 + GIO_MO)).toBe(0);
  });

  test('chạm đúng → sang câu sau, vòng dừng chờ trai mở lại; chạm sai → lượt tính sai, bỏ phương án, vòng chạy tiếp', () => {
    const v = van();
    v.batDau(0);
    const c = v.hienTai!;
    const sai = c.dung === 0 ? 1 : 0;
    expect(v.chon(sai, 1)).toBe('sai');
    expect(v.daBo.has(sai)).toBe(true);
    expect(v.conLai(3)).toBeCloseTo(0.5);
    expect(v.chon(c.dung, 3)).toBe('dung');
    expect(v.daXong).toBe(1);
    expect(v.tick(20)).toBe(false); // chưa mở trai câu sau → không tính giờ
  });

  test('hết 6 s chưa chọn → sai (ghi từ sai, không thua), câu vẫn hỏi; mở lại → đếm lại 6 s', () => {
    const v = van();
    v.batDau(1);
    expect(v.tick(6.9)).toBe(false);
    expect(v.tick(7)).toBe(true);
    expect(v.daXong).toBe(0);
    expect(v.tick(9)).toBe(false); // đã khép — chờ mở lại
    v.batDau(8);
    expect(v.conLai(8)).toBe(1);
    expect(v.tick(14)).toBe(true);
    expect(v.tick(20)).toBe(false);
    v.batDau(21);
    expect(v.tick(27)).toBe(true);
    expect(v.ketThuc).toBe(false);
    expect(v.daXong).toBe(0);
    expect(v.ketQua().sai).toEqual([hsk4[0].id]);
  });

  test('5 câu, sai 1 → 80 % → 2 sao (R-TRO-4)', () => {
    const v = van();
    for (let i = 0; i < 5; i++) {
      v.batDau(i * 10);
      const c = v.hienTai!;
      if (i === 2) v.chon(c.dung === 0 ? 1 : 0, i * 10 + 1);
      v.chon(c.dung, i * 10 + 2);
    }
    expect(v.ketQua()).toMatchObject({ sao: 2, dungLanDau: 4, xong: 5 });
  });
});
