import { beforeAll, describe, expect, test } from 'vitest';
import { napCap, TU_SO, tuTheoMa, type Tu } from '../../zones/tuVung/tu';
import { caTaiDiem, LAN_Y, tocDoCa, viTriCa, X_MAX, X_MIN, xepCa } from './cauCa';
import { cauNghiaChu, nghiaNgan, tuCuaCap } from './de';
import { oNut, saoCuaMan, soTrang, trangCuaMan } from './man';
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

describe('R-TRO-3: màn chọn bài — 2 trang 4A / 4B, không khoá, đường rắn', () => {
  test('20 bài → 2 trang × 10; bài 1–10 trang 0, 11–20 trang 1', () => {
    expect(soTrang(20)).toBe(2);
    expect(trangCuaMan(1)).toBe(0);
    expect(trangCuaMan(10)).toBe(0);
    expect(trangCuaMan(11)).toBe(1);
    expect(trangCuaMan(20)).toBe(1);
  });
  test('sao cao nhất từng bài; bài chưa chơi = 0 (không khoá)', () => {
    expect(saoCuaMan([], 7)).toBe(0);
    expect(saoCuaMan([0, 0, 2], 3)).toBe(2);
  });
  test('hàng 1 trái → phải, hàng 2 phải → trái', () => {
    expect(oNut(0)).toEqual({ hang: 0, cot: 0 });
    expect(oNut(4)).toEqual({ hang: 0, cot: 4 });
    expect(oNut(5)).toEqual({ hang: 1, cot: 4 });
    expect(oNut(9)).toEqual({ hang: 1, cot: 0 });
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

describe('R-TRO-4: ván — không mạng, chạy hết lượt, sao theo % đúng lần đầu', () => {
  const cau = () => hsk4.slice(0, 10).map((t, i) => cauNghiaChu(t, hsk4, rng(i + 1)));
  const sai = (c: { dung: number }) => (c.dung + 1) % 4;
  test('10 lượt: sai 0 → ★★★ (100 %); sai 1 → ★★★ (90 %); sai 2 → ★★ (80 %); sai 4 → ★ (60 %); sai 6 → 0 sao, vẫn xong', () => {
    for (const [n, sao] of [[0, 3], [1, 3], [2, 2], [4, 1], [6, 0]] as const) {
      const v = new Van(cau());
      for (let i = 0; i < 10; i++) {
        if (i < n) expect(v.chon(sai(v.hienTai!))).toBe('sai');
        expect(v.chon(v.hienTai!.dung)).toBe('dung');
      }
      expect(v.ketThuc).toBe(true);
      const k = v.ketQua();
      expect(k).toMatchObject({ sao, xong: 10, tong: 10, dungLanDau: 10 - n });
    }
  });
  test('sai nhiều lần cùng một lượt: không thua, lượt vẫn hỏi tới khi đúng; từ sai không quay lại ở lượt sau', () => {
    const v = new Van(cau());
    const c = v.hienTai!;
    const sais = [0, 1, 2, 3].filter((k) => k !== c.dung);
    for (const k of sais) expect(v.chon(k)).toBe('sai');
    expect(v.ketThuc).toBe(false);
    expect(v.hienTai).toBe(c);
    v.chon(c.dung);
    const sau: string[] = [];
    while (!v.ketThuc) {
      sau.push(v.hienTai!.tu.id);
      v.chon(v.hienTai!.dung);
    }
    expect(sau).not.toContain(c.tu.id);
    expect(v.ketQua().sai).toEqual([c.tu.id]);
  });
  test('chạm cá đã bơi đi → bỏ qua', () => {
    const v = new Van(cau());
    const s = sai(v.hienTai!);
    v.chon(s);
    expect(v.chon(s)).toBe('bo-qua');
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
