import { beforeAll, describe, expect, test } from 'vitest';
import { napCap, TU_SO, type Tu } from '../../zones/tuVung/tu';
import { tuCuaCap } from './de';
import { chonCauXau, chuTrenNgoc, tachCau, VanXau } from './xauChuoi';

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
