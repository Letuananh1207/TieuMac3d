import { beforeAll, describe, expect, test } from 'vitest';
import { napCap, TU_SO, type Tu } from '../../zones/tuVung/tu';
import { cauChuNghia, nghiaNgan, tuCuaCap } from './de';
import { caHetLan, giayMoiCa, hangTaiDiem, HANG, viTriCaBoi } from './duaCa';
import { chonCauXau, chuTrenNgoc, tachCau, VanXau } from './xauChuoi';
import { Van } from './van';

function rng(seed = 7) {
  let s = seed;
  return () => ((s = (s * 1103515245 + 12345) % 2 ** 31) / 2 ** 31);
}

let hsk4: Tu[] = [];
let tuDien = new Set<string>();
beforeAll(async () => {
  await Promise.all([napCap(3), napCap(4)]);
  hsk4 = tuCuaCap(TU_SO, 4);
  tuDien = new Set(TU_SO.filter((t) => t.cap >= 1 && t.cap <= 4).map((t) => t.han));
});

describe('R-TRO-10: Đưa cá về hang', () => {
  test('3 hang mang 3 nghĩa ngắn khác nhau, đúng 1', () => {
    const r = rng(3);
    for (const t of hsk4.slice(0, 80)) {
      const c = cauChuNghia(t, hsk4, r);
      expect(c.phuongAn).toHaveLength(3);
      expect(c.phuongAn[c.dung]).toBe(t);
      expect(new Set(c.phuongAn.map((x) => nghiaNgan(x.meaning).toLowerCase())).size).toBe(3);
      expect(c.hoi).toBe(t.han);
    }
  });
  test('thả gần miệng hang → hang đó; xa → không', () => {
    expect(hangTaiDiem(HANG[1].x + 20, HANG[1].y - 30)).toBe(1);
    expect(hangTaiDiem(422, 60)).toBeNull();
  });
  test('cá bơi hết làn trong 9 s ở màn 1, 5 s từ màn 60; lỡ = lượt tính sai (không mạng), không loại hang, câu vẫn hỏi', () => {
    expect(giayMoiCa(1)).toBe(9);
    expect(giayMoiCa(80)).toBe(5);
    expect(caHetLan(8.9, 1)).toBe(false);
    expect(caHetLan(9, 1)).toBe(true);
    expect(viTriCaBoi(0, 1).x).toBeLessThan(0);
    const v = new Van([cauChuNghia(hsk4[0], hsk4, rng(1))]);
    expect(v.lo()).toBe('sai');
    expect(v.ketThuc).toBe(false);
    expect(v.daBo.size).toBe(0);
    expect(v.ketQua().sai).toEqual([hsk4[0].id]);
  });
});

describe('R-TRO-11: Xâu chuỗi ngọc', () => {
  test('tách câu khớp từ dài nhất, dấu câu dính mảnh trước, 4–7 mảnh', () => {
    expect(tachCau('阿姨，请问医院怎么走？', tuDien)).toEqual(['阿姨，', '请问', '医院', '怎么', '走？']);
    const m = tachCau('我们一起去看看吧。', tuDien)!;
    expect(m.length).toBeGreaterThanOrEqual(4);
    expect(m.join('')).toBe('我们一起去看看吧。');
  });
  test('≥ 80 % câu ví dụ HSK 4 tách được 4–7 ngọc, mỗi ngọc ≤ 4 chữ', () => {
    let ok = 0;
    for (const t of hsk4) {
      const m = tachCau(t.example.han, tuDien);
      if (!m) continue;
      ok++;
      expect(m.length).toBeGreaterThanOrEqual(4);
      expect(m.length).toBeLessThanOrEqual(7);
      expect(m.join('')).toBe(t.example.han.trim());
    }
    expect(ok / hsk4.length).toBeGreaterThanOrEqual(0.8);
  });
  test('mỗi ván chọn 8 câu khác từ; từ chưa hỏi trước; bỏ từ chưa có câu; ngọc không xếp sẵn đúng thứ tự', () => {
    for (let i = 0; i < 400; i += 40) {
      const bai = hsk4.slice(i, i + 40);
      const daHoi = new Set(bai.slice(0, 30).map((t) => t.id));
      const c = chonCauXau(bai, daHoi, tuDien, rng(i + 1));
      expect(c.length).toBe(8);
      expect(new Set(c.map((x) => x.tu.id)).size).toBe(8);
      const moi = bai.slice(30).filter((t) => tachCau(t.example.han, tuDien)).length;
      expect(c.slice(0, moi).every((x) => !daHoi.has(x.tu.id))).toBe(true);
      for (const x of c) expect(x.xao.some((v, j) => v !== j)).toBe(true);
    }
    const khongCau = { ...hsk4[0], id: 'x', example: { han: '', pinyin: '', meaning: '' } };
    expect(chonCauXau([khongCau], new Set(), tuDien, rng(1))).toEqual([]);
  });
  test('xâu đúng thứ tự → câu sau; sai → câu tính sai, không thua; sao theo % câu đúng lần đầu', () => {
    const c = chonCauXau(hsk4.slice(0, 40), new Set(), tuDien, rng(2), 3);
    const v = new VanXau(c);
    const cau0 = v.hienTai!;
    expect(v.xau(cau0.manh.findIndex((m) => chuTrenNgoc(m) !== chuTrenNgoc(cau0.manh[0])))).toBe('sai');
    for (let k = 0; k < cau0.manh.length; k++) expect(v.xau(k)).toBe('dung');
    expect(v.daXong).toBe(1);
    while (!v.ketThuc) {
      const n = v.hienTai!.manh.length;
      for (let k = 0; k < n; k++) expect(v.xau(k)).toBe('dung');
    }
    // 2 / 3 câu đúng lần đầu = 67 % → ★
    expect(v.ketQua()).toMatchObject({ sao: 1, dungLanDau: 2, xong: 3, sai: [cau0.tu.id] });
    const w = new VanXau(c);
    const sai = w.hienTai!.manh.findIndex((m) => chuTrenNgoc(m) !== chuTrenNgoc(w.hienTai!.manh[0]));
    for (let k = 0; k < 5; k++) expect(w.xau(sai)).toBe('sai');
    expect(w.ketThuc).toBe(false);
  });
});
