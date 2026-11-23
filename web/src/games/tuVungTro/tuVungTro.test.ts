import { beforeAll, describe, expect, test } from 'vitest';
import { napCap, TU_SO, tuTheoMa, type Tu } from '../../zones/tuVung/tu';
import { caTaiDiem, LAN_Y, tocDoCa, viTriCa, X_MAX, X_MIN, xepCa } from './cauCa';
import { cauNghiaChu, nghiaNgan, thuTuCau, tuCuaCap } from './de';
import { chiaMan, manMoCaoNhat, oNut, soTrang, trangCuaMan, trangThaiMan } from './man';
import { Van } from './van';

/** rng cố định (LCG) — lặp lại được */
function rng(seed = 7) {
  let s = seed;
  return () => ((s = (s * 1103515245 + 12345) % 2 ** 31) / 2 ** 31);
}

let hsk4: Tu[] = [];
beforeAll(async () => {
  await napCap(4);
  hsk4 = tuCuaCap(TU_SO, 4);
});

describe('R-TRO-2: chia màn', () => {
  test('HSK 4 (1 000 từ) → 100 màn × 10 từ, 5 trang; theo thứ tự sổ', () => {
    expect(hsk4).toHaveLength(1000);
    const man = chiaMan(hsk4);
    expect(man).toHaveLength(100);
    expect(man.every((m) => m.length === 10)).toBe(true);
    expect(man[0][0]).toBe(hsk4[0]);
    expect(soTrang(man.length)).toBe(5);
  });
  test('mảnh cuối < 5 từ gộp vào màn trước; ≥ 5 thành màn riêng', () => {
    const a = Array.from({ length: 1003 }, (_, i) => i);
    expect(chiaMan(a)).toHaveLength(100);
    expect(chiaMan(a)[99]).toHaveLength(13);
    const b = Array.from({ length: 1006 }, (_, i) => i);
    expect(chiaMan(b)).toHaveLength(101);
    expect(chiaMan(b)[100]).toHaveLength(6);
    expect(chiaMan([1, 2, 3])).toEqual([[1, 2, 3]]);
  });
  test('trang của màn: 1–20 trang 0, 21 trang 1', () => {
    expect(trangCuaMan(1)).toBe(0);
    expect(trangCuaMan(20)).toBe(0);
    expect(trangCuaMan(21)).toBe(1);
  });
});

describe('R-TRO-3: khoá màn, sao cao nhất, đường rắn', () => {
  test('mới chơi: màn 1 mở, màn 2 khoá; qua màn 1 → màn 2 mở', () => {
    expect(trangThaiMan([], 1)).toEqual({ kind: 'mo', sao: 0 });
    expect(trangThaiMan([], 2)).toEqual({ kind: 'khoa' });
    expect(trangThaiMan([2], 1)).toEqual({ kind: 'mo', sao: 2 });
    expect(trangThaiMan([2], 2)).toEqual({ kind: 'mo', sao: 0 });
    expect(trangThaiMan([2, 0], 3)).toEqual({ kind: 'khoa' });
  });
  test('màn mở cao nhất (chỗ Tiểu Mặc)', () => {
    expect(manMoCaoNhat([], 100)).toBe(1);
    expect(manMoCaoNhat([3, 1], 100)).toBe(3);
    expect(manMoCaoNhat([3, 3, 3], 3)).toBe(3);
  });
  test('hàng 1 trái → phải, hàng 2 phải → trái', () => {
    expect(oNut(0)).toEqual({ hang: 0, cot: 0 });
    expect(oNut(4)).toEqual({ hang: 0, cot: 4 });
    expect(oNut(5)).toEqual({ hang: 1, cot: 4 });
    expect(oNut(9)).toEqual({ hang: 1, cot: 0 });
    expect(oNut(10)).toEqual({ hang: 2, cot: 0 });
    expect(oNut(19)).toEqual({ hang: 3, cot: 0 });
  });
});

describe('R-TRO-5: nghĩa ngắn, đề nghĩa → chữ', () => {
  test('nghĩa con đầu, bỏ ngoặc, cắt dài', () => {
    expect(nghiaNgan('cô, dì (gọi phụ nữ lớn tuổi hơn); cô giúp việc')).toBe('cô');
    expect(nghiaNgan('trước đây (thời gian đã qua)')).toBe('trước đây');
    expect(nghiaNgan('a!, ồ! (thán từ, tỏ ý ngạc nhiên, thán phục)')).toBe('a!');
    const dai = nghiaNgan('một nghĩa rất là dài dài dài không có dấu phẩy nào cả');
    expect([...dai].length).toBeLessThanOrEqual(19);
    expect(dai.endsWith('…')).toBe(true);
  });
  test('4 phương án chữ khác nhau, đúng 1, nhiễu cùng cấp, không trùng nghĩa', () => {
    const r = rng(11);
    for (const t of hsk4.slice(0, 80)) {
      const c = cauNghiaChu(t, hsk4, r);
      expect(c.phuongAn).toHaveLength(4);
      expect(new Set(c.phuongAn.map((x) => x.han)).size).toBe(4);
      expect(c.phuongAn[c.dung]).toBe(t);
      expect(c.hoi).toBe(nghiaNgan(t.meaning));
      expect(c.phuongAn.every((x) => x.cap === 4)).toBe(true);
    }
  });
  test('trò ít phương án hơn: bỏ bớt nhiễu, giữ đáp án', () => {
    const c = cauNghiaChu(hsk4[5], hsk4, rng(2), 3);
    expect(c.phuongAn).toHaveLength(3);
    expect(c.phuongAn[c.dung]).toBe(hsk4[5]);
  });
});

describe('R-TRO-4: ván — từ sai hỏi trước, mạng, sao = mạng còn lại', () => {
  const cau = () => hsk4.slice(0, 10).map((t, i) => cauNghiaChu(t, hsk4, rng(i + 1)));
  const sai = (c: { dung: number }) => (c.dung + 1) % 4;
  test('từ sai ván trước lên đầu, còn lại đủ', () => {
    const man = hsk4.slice(0, 10);
    const o = thuTuCau(man, [man[7].id, man[2].id], rng());
    expect(o.slice(0, 2)).toEqual([man[2], man[7]]);
    expect(new Set(o).size).toBe(10);
  });
  test('không sai → ★★★; sai 1 → ★★; sai 2 → ★', () => {
    for (const [n, sao] of [[0, 3], [1, 2], [2, 1]] as const) {
      const v = new Van(cau());
      for (let i = 0; i < n; i++) expect(v.chon((v.hienTai!.dung + 1 + i) % 4)).toBe('sai');
      while (!v.ketThuc) expect(v.chon(v.hienTai!.dung)).toBe('dung');
      const k = v.ketQua();
      expect(k.sao).toBe(sao);
      expect(k.thua).toBe(false);
      expect(k.xong).toBe(10);
      expect(k.dungLanDau).toBe(10 - (n > 0 ? 1 : 0));
    }
  });
  test('sai lần 3 → thua, 0 sao; từ sai ghi lại', () => {
    const v = new Van(cau());
    for (let i = 0; i < 6; i++) v.chon(v.hienTai!.dung);
    const c7 = v.hienTai!;
    v.chon(sai(c7));
    v.chon((sai(c7) + 1) % 4 === c7.dung ? (sai(c7) + 2) % 4 : (sai(c7) + 1) % 4);
    v.chon(v.hienTai!.dung);
    v.chon(sai(v.hienTai!));
    expect(v.ketThuc).toBe(true);
    const k = v.ketQua();
    expect(k).toMatchObject({ sao: 0, thua: true });
    expect(k.sai[0]).toBe(c7.tu.id);
  });
  test('chạm cá đã bơi đi → bỏ qua, không mất mạng', () => {
    const v = new Van(cau());
    const s = sai(v.hienTai!);
    v.chon(s);
    expect(v.chon(s)).toBe('bo-qua');
    expect(v.mang).toBe(2);
    expect(v.daBo.has(s)).toBe(true);
  });
});

describe('R-TRO-6: Câu cá — 3 làn, tốc độ theo màn, chạm cá', () => {
  test('4 cá: đủ 3 làn, mỗi cá một phương án', () => {
    const ca = xepCa(4, 1, rng(5));
    expect(new Set(ca.map((c) => c.lan)).size).toBe(3);
    expect(ca.map((c) => c.phuongAn)).toEqual([0, 1, 2, 3]);
  });
  test('màn 1 chậm nhất, màn 60 trở đi bằng nhau', () => {
    expect(tocDoCa(1)).toBeLessThan(tocDoCa(30));
    expect(tocDoCa(60)).toBe(tocDoCa(99));
  });
  test('chạm giữa cá → trúng cá đó; chạm nước trống → không; cá đã bỏ → không', () => {
    const ca = xepCa(4, 1, rng(9));
    const p = viTriCa(ca[1], 2);
    expect(caTaiDiem(ca, 2, p.x, p.y)).toBe(1);
    expect(caTaiDiem(ca, 2, p.x, p.y, new Set([1]))).not.toBe(1);
    expect(caTaiDiem(ca, 2, 422, 20)).toBeNull();
    expect(LAN_Y).toHaveLength(3);
  });
  test('cá bơi qua lại, luôn trong khung (chạm mép thì quay đầu)', () => {
    const ca = xepCa(4, 60, rng(1));
    for (const c of ca)
      for (let i = 0; i < 400; i++) {
        const p = viTriCa(c, i * 0.1);
        expect(p.x).toBeGreaterThanOrEqual(X_MIN - 1e-6);
        expect(p.x).toBeLessThanOrEqual(X_MAX + 1e-6);
      }
    const dau = viTriCa(ca[0], 0).huong;
    expect(Array.from({ length: 400 }, (_, i) => viTriCa(ca[0], i * 0.1).huong).some((h) => h !== dau)).toBe(true);
  });
});

test('dữ liệu: 阿姨 có trong HSK 4', () => {
  expect(tuTheoMa('阿姨')?.cap).toBe(4);
});
