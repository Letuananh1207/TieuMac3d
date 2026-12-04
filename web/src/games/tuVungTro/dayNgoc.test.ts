import { beforeAll, describe, expect, test } from 'vitest';
import { napCap, TU_SO, tuTheoMa, type Tu } from '../../zones/tuVung/tu';
import { GIAO_TRINH_HSK4 } from '../../zones/giaoTrinh/hskK4';
import { tuCuaBaiGT } from './bai';
import { chonCauDay, chuTrenNgoc, DAY, NGOC_VO, rongHat, SAP_TU, tachCauKhe, tocDay, VanDay, type CauDay } from './dayNgoc';

function rng(seed = 7) {
  let s = seed;
  return () => ((s = (s * 1103515245 + 12345) % 2 ** 31) / 2 ** 31);
}

let bai: Tu[][] = [];
let tuDien = new Set<string>();
beforeAll(async () => {
  await Promise.all([1, 2, 3, 4].map(napCap));
  bai = GIAO_TRINH_HSK4.map((b) => tuCuaBaiGT(b, tuTheoMa));
  tuDien = new Set(TU_SO.filter((t) => t.cap >= 1 && t.cap <= 4).map((t) => t.han));
});

/** Bắn ngọc [k] trúng giữa khe. */
const banKhe = (v: VanDay, k: number) => v.ban(v.tamHat(v.hienTai!.khe), k);
const kDung = (c: CauDay) => c.ngoc.findIndex((t) => t.han === chuTrenNgoc(c.manh[c.khe]));
/** Làm đúng câu đang làm rồi chờ sang câu sau. */
function lamDung(v: VanDay): void {
  const c = v.hienTai!;
  expect(c.kieu === 'dien' ? banKhe(v, kDung(c)) : v.doi(c.khe, c.doi)).toBe('dung');
  v.chay(DAY.giuDung + 0.01);
}

describe('R-TRO-11: Dây ngọc thành câu', () => {
  test('tách câu: từ đáp án là một hạt, phần còn lại khớp từ dài nhất, dấu câu dính hạt trước', () => {
    expect(tachCauKhe('阿姨，请问医院怎么走？', '医院', tuDien)).toEqual({ manh: ['阿姨，', '请问', '医院', '怎么', '走？'], khe: 2 });
    expect(tachCauKhe('我想申请奖学金。', '奖学金', tuDien)?.manh.slice(-1)[0]).toBe('奖学金。');
    expect(tachCauKhe('我想申请奖学金。', '签证', tuDien)).toBeNull(); // câu không chứa từ
  });

  test('8 câu, chỉ từ của bài có câu ví dụ, từ khác nhau; 3 ngọc trên vỏ sò cùng bài; câu 7–8 sắp lại trật tự', () => {
    let du = 0;
    bai.forEach((tu, b) => {
      const c = chonCauDay(tu, new Set(), tuDien, rng(b + 1));
      const coCau = tu.filter((t) => tachCauKhe(t.example.han, t.han, tuDien)).length;
      expect(c.length).toBe(Math.min(8, coCau));
      if (c.length === 8) du++;
      expect(new Set(c.map((x) => x.tu.id)).size).toBe(c.length);
      const ids = new Set(tu.map((t) => t.id));
      for (const [i, x] of c.entries()) {
        expect(ids.has(x.tu.id)).toBe(true);
        expect(x.tu.example.han).toBeTruthy();
        expect(x.manh.join('')).toContain(x.tu.han);
        expect(chuTrenNgoc(x.manh[x.khe])).toBe(x.tu.han);
        expect(x.ngoc).toHaveLength(NGOC_VO);
        expect(x.ngoc.filter((t) => t.han === x.tu.han)).toHaveLength(1);
        for (const n of x.ngoc) expect(ids.has(n.id)).toBe(true);
        expect(x.kieu).toBe(i >= SAP_TU && c.length > SAP_TU ? 'sap' : 'dien');
        if (x.kieu === 'sap') expect(chuTrenNgoc(x.manh[x.doi])).not.toBe(x.tu.han);
      }
    });
    expect(du).toBeGreaterThanOrEqual(15); // phần lớn bài đủ 8 câu
    // từ chưa có câu ví dụ → bỏ
    const khongCau = { ...bai[0][0], id: 'x', example: { han: '', pinyin: '', meaning: '' } };
    expect(chonCauDay([khongCau], new Set(), tuDien, rng(1))).toEqual([]);
    // từ chưa hỏi trước
    const tu = bai[0];
    const daHoi = new Set(tu.slice(0, 30).map((t) => t.id));
    const c = chonCauDay(tu, daHoi, tuDien, rng(3));
    const moi = tu.slice(30).filter((t) => tachCauKhe(t.example.han, t.han, tuDien)).length;
    expect(c.slice(0, Math.min(8, moi)).every((x) => !daHoi.has(x.tu.id))).toBe(true);
  });

  test('khe: bắn đúng → khớp, dây lùi, câu sau; sai → ngọc bị loại, dây nhanh hơn, mất đúng lần đầu; lệch khe → trượt', () => {
    const c = chonCauDay(bai[0], new Set(), tuDien, rng(2));
    const v = new VanDay(c);
    const c0 = v.hienTai!;
    const toc0 = v.toc;
    v.chay(5);
    expect(v.dau).toBeCloseTo(v.dauVao + toc0 * 5);
    // lệch xa khe → trượt, không tính
    const xa = v.tamHat(c0.khe) + rongHat(c0.manh[c0.khe]) / 2 + DAY.hut + 5;
    expect(v.ban(xa, kDung(c0))).toBe('truot');
    // lệch ≤ 30 điểm mép khe → vẫn hút vào
    const sai = c0.ngoc.findIndex((t) => t.han !== c0.tu.han);
    expect(v.ban(v.tamHat(c0.khe) + rongHat(c0.manh[c0.khe]) / 2 + DAY.hut - 2, sai)).toBe('sai');
    expect(v.daBo.has(sai)).toBe(true);
    expect(banKhe(v, sai)).toBe('bo-qua'); // ngọc đã loại
    expect(v.toc).toBeCloseTo(toc0 * (1 + DAY.nacSai));
    const dau = v.dau;
    expect(banKhe(v, kDung(c0))).toBe('dung');
    expect(v.dau).toBeCloseTo(Math.max(v.dauVao, dau - DAY.lui));
    expect(v.daKhop).toBe(true);
    expect(v.toc).toBe(0); // đang giữ câu đúng
    expect(v.chay(DAY.giuDung + 0.01)).toEqual([{ loai: 'cau-moi' }]);
    expect(v.daXong).toBe(1);
    expect(v.nac).toBe(0);
    while (!v.ketThuc) lamDung(v);
    // 7 / 8 câu đúng lần đầu = 87,5 % → ★★
    expect(v.ketQua()).toMatchObject({ sao: 2, dungLanDau: 7, xong: 8, tong: 8, sai: [c0.tu.id] });
  });

  test('sắp lại trật tự: đổi đúng 2 hạt → câu gốc; đổi sai → mất đúng lần đầu, nhanh hơn', () => {
    const c = chonCauDay(bai[1], new Set(), tuDien, rng(5));
    const v = new VanDay(c);
    for (let i = 0; i < SAP_TU; i++) lamDung(v);
    const s = v.hienTai!;
    expect(s.kieu).toBe('sap');
    expect(chuTrenNgoc(v.hien[s.doi])).toBe(s.tu.han); // từ đang nằm sai chỗ
    expect(v.ban(v.tamHat(s.khe), 0)).toBe('bo-qua'); // câu sắp không bắn
    const khac = v.hien.findIndex((_, j) => j !== s.khe && j !== s.doi);
    expect(v.doi(s.khe, khac)).toBe('sai');
    expect(v.nac).toBe(1);
    expect(v.doi(s.doi, s.khe)).toBe('dung');
    expect(v.hien).toEqual(s.manh);
    v.chay(DAY.giuDung + 0.01);
    lamDung(v);
    expect(v.ketQua()).toMatchObject({ dungLanDau: 7, xong: 8 });
  });

  test('không thua: dây chạm xoáy → kéo về đầu, mất combo, câu giữ nguyên, không tính sai; nhịp tăng dần', () => {
    const v = new VanDay(chonCauDay(bai[2], new Set(), tuDien, rng(9)));
    lamDung(v);
    expect(v.combo).toBe(1);
    const cau = v.hienTai;
    let ev: { loai: string }[] = [];
    for (let i = 0; i < 2000 && !ev.length; i++) ev = v.chay(0.1);
    expect(ev).toEqual([{ loai: 'cuon' }]);
    expect(v.dau).toBe(v.dauVao);
    expect(v.combo).toBe(0);
    expect(v.hienTai).toBe(cau);
    expect(v.ketThuc).toBe(false);
    for (let i = 0; i < 5000; i++) v.chay(0.1); // để trôi rất lâu: vẫn không thua
    expect(v.ketThuc).toBe(false);
    expect(v.soCuon).toBeGreaterThan(1);
    while (!v.ketThuc) lamDung(v);
    expect(v.ketQua()).toMatchObject({ sao: 3, dungLanDau: 8, sai: [] });
    expect(tocDay(0, 8)).toBe(DAY.tocDau);
    expect(tocDay(7, 8)).toBe(DAY.tocCuoi);
    expect(tocDay(3, 8)).toBeGreaterThan(tocDay(2, 8));
  });
});
