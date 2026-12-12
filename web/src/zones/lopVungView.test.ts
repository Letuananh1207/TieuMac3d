import { describe, expect, test } from 'vitest';
import { baiHsk12 } from './giaoTrinh/hsk12';
import { courseState, type KhoaLuu } from './lopHoc';
import {
  buocKe,
  chuaHoc,
  giayVung,
  hangAn,
  hangBuoc,
  laGiayVung,
  loiThuThach,
  nhanTrang,
  nutChinh,
  oBaiVung,
  oThiLenCap,
  soTrang,
  theTienDo,
  trangCuaBai,
} from './lopVungView';
import { soTienDo, TEN_TRO } from './vongHoc';

// Màn lớp thầy vùng (thiết kế 2026-12-06.4) — ví dụ sổ R-VONG-1…4 (docs/testing/quy_tac/VONG.md).
const DAY = 20406;
const B1 = baiHsk12(1);
const v1 = (k: KhoaLuu, l: string[]) => courseState(k, l, DAY).find((v) => v.cap === 1)!;
const ds = (k: KhoaLuu, l: string[]) => oBaiVung(v1(k, l), B1, k, l);

/** Artboard `LopVung-khoa-ngang`: bài 1–3 có ấn, bài 4 đã nghe giảng + chơi trò 1. */
const K4: KhoaLuu = { registered: [1], exams: {}, stamps: ['h1-01', 'h1-02', 'h1-03'], played: { 'h1-04': ['mang-gio'] } };
const L4 = ['h1-01', 'h1-02', 'h1-03', 'h1-04'];

describe('R-VONG-1: ô bài 4 nấc + trang 10 bài', () => {
  test('bài xong = 4 nấc đặc · đang học = nấc tới vòng son · sau đó khoá', () => {
    const o = ds(K4, L4);
    expect(o.slice(0, 5).map((x) => x.state)).toEqual(['xong', 'xong', 'xong', 'dang', 'khoa']);
    expect(o[0].nac).toEqual(['xong', 'xong', 'xong', 'xong']);
    expect(o[3].nac).toEqual(['xong', 'xong', 'toi', 'khoa']);
    expect(o[4].nac).toEqual(['khoa', 'khoa', 'khoa', 'khoa']);
    expect(trangCuaBai(o)).toBe(0);
  });

  test('người mới: bài 1 đang học (nấc Nghe giảng tới); cấp có chứng chỉ → mọi bài mở', () => {
    const o = ds({ registered: [], exams: {} }, []);
    expect(o[0]).toMatchObject({ index: 1, state: 'dang', nac: ['toi', 'khoa', 'khoa', 'khoa'] });
    const dat: KhoaLuu = { registered: [], exams: { '1': { passDay: DAY, best: 26, failDay: -1 } } };
    expect(ds(dat, []).slice(0, 3).map((x) => x.state)).toEqual(['dang', 'mo', 'mo']);
  });

  test('HSK 1 = 4 trang, HSK 2 = 7 trang; nhãn "Bài 1 – 10", trang cuối "Bài 31 – 40"', () => {
    expect([soTrang(B1.length), soTrang(baiHsk12(2).length)]).toEqual([4, 7]);
    expect(nhanTrang(0, 40)).toBe('Bài 1 – 10');
    expect(nhanTrang(3, 40)).toBe('Bài 31 – 40');
    expect(nhanTrang(6, 64)).toBe('Bài 61 – 64');
  });
});

describe('R-VONG-1: trang "BÀI KẾ" — 4 hàng bước + nút chính', () => {
  test('bài 4: Nghe giảng xong · Trò 1 xong · Trò 2 bước kế · Thử thách khoá; nút chính "Chơi Gió qua rừng trúc"', () => {
    const o = ds(K4, L4)[3];
    const h = hangBuoc(o, K4, L4);
    expect(h.map((x) => [x.ten, x.state, x.nut])).toEqual([
      ['Nghe giảng', 'xong', 'Nghe lại'],
      ['Măng về giỏ', 'xong', 'Chơi lại'],
      ['Gió qua rừng trúc', 'ke', null],
      ['Thử thách', 'khoa', null],
    ]);
    expect(h[0].phu).toBe(`Đã nghe · ${o.bai.tu.length} từ`);
    expect(h[2].phu).toBe('Bước kế — chơi ít nhất 1 ván');
    expect(h[3].phu).toBe('Mở khi đã chơi đủ hai trò · 10 câu, đạt 8');
    expect(buocKe(o, K4, L4)).toBe('tro-2');
    expect(nutChinh('tro-2')).toBe(`Chơi ${TEN_TRO['gio-truc']}`);
  });

  test('chưa nghe giảng → trò khoá; đủ 2 trò → thử thách bước kế; bài xong → mọi hàng "Làm lại", không nút chính', () => {
    const o5 = ds(K4, L4)[4];
    expect(hangBuoc(o5, K4, L4).every((x) => x.state === 'khoa')).toBe(true);
    const k1: KhoaLuu = { registered: [1], exams: {} };
    const o1 = ds(k1, [])[0];
    expect(hangBuoc(o1, k1, []).map((x) => x.state)).toEqual(['ke', 'khoa', 'khoa', 'khoa']);
    expect(nutChinh(buocKe(o1, k1, [])!)).toBe('Nghe giảng');
    const k2: KhoaLuu = { registered: [1], exams: {}, played: { 'h1-01': ['gio-truc', 'mang-gio'] } };
    const o2 = ds(k2, ['h1-01'])[0];
    expect(hangBuoc(o2, k2, ['h1-01'])[3]).toMatchObject({ state: 'ke', phu: 'Bước kế — 10 câu, đạt 8' });
    expect(buocKe(o2, k2, ['h1-01'])).toBe('thu-thach');
    const o3 = ds(K4, L4)[0];
    expect(hangBuoc(o3, K4, L4).map((x) => x.nut)).toEqual(['Làm lại', 'Làm lại', 'Làm lại', 'Làm lại']);
    expect(buocKe(o3, K4, L4)).toBeNull();
  });

  test('chỉ chơi trò 2 trước → trò 1 là bước kế, trò 2 xong', () => {
    const k: KhoaLuu = { registered: [1], exams: {}, played: { 'h1-01': ['gio-truc'] } };
    const o = ds(k, ['h1-01'])[0];
    expect(hangBuoc(o, k, ['h1-01']).map((x) => x.state)).toEqual(['xong', 'ke', 'xong', 'khoa']);
  });
});

describe('R-LOP-4: ô "Thi lên cấp HSK n"', () => {
  test('khoá tới khi xong 40 bài · trượt hôm nay → thi lại từ mai · đạt', () => {
    const s = soTienDo(K4, 1, new Set());
    expect(oThiLenCap(v1(K4, L4), s)).toEqual({ state: 'khoa', ten: 'Thi lên cấp HSK 1', phu: '30 câu · mở khi xong 40 bài' });
    const all: KhoaLuu = { registered: [1], exams: {}, stamps: B1.map((b) => b.id) };
    expect(oThiLenCap(v1(all, []), soTienDo(all, 1, new Set())).state).toBe('mo');
    const truot: KhoaLuu = { ...all, exams: { '1': { passDay: -1, best: 20, failDay: DAY } } };
    expect(oThiLenCap(v1(truot, []), soTienDo(truot, 1, new Set())).phu).toBe('Thi lại từ mai');
  });
});

describe('R-VONG-2/3: lời thầy trên trang kết thử thách', () => {
  test('đạt lần đầu · đạt lại · chưa đạt (không liệt kê từ sai)', () => {
    const r = { cap: 1, index: 4, ten: 'Người quanh ta 3', correct: 9, passed: true, lanDau: true, baiKe: { index: 5, ten: 'x' } };
    expect(loiThuThach(r)).toBe('Vững như gốc trúc! Ấn trúc bài 4 là của cháu. Sang bài 5 nhé.');
    expect(loiThuThach({ ...r, lanDau: false })).toContain('đã có Ấn trúc');
    expect(loiThuThach({ ...r, correct: 6, passed: false })).toContain('làm lại ngay');
  });
});

describe('R-VONG-4: thẻ Sổ tiến độ ở Túi đồ · Sách', () => {
  test('HSK 1 đã bắt đầu: số từ / bài / ấn; HSK 2 chưa học → thẻ mờ', () => {
    const gap = new Set(B1.slice(0, 4).flatMap((b) => b.tu));
    const [a, b] = theTienDo(K4, gap);
    expect(a).toMatchObject({ ten: 'HSK 1', thay: 'Lão Trúc', vung: 'Học Đường', batDau: true, baiXong: 3, soBai: 40, dauAn: 3, thiText: 'chưa' });
    expect(a.gap).toBe(gap.size);
    expect(b).toMatchObject({ ten: 'HSK 2', batDau: false });
    expect(chuaHoc(b)).toBe('Chưa học — gặp Lão Trúc ở Học Đường');
  });

  test('chứng chỉ cũ → đã bắt đầu, "đạt dd/mm (điểm / 30)"; hàng ấn tối đa 10, thừa "+n"', () => {
    const [a] = theTienDo({ registered: [], exams: { '1': { passDay: DAY, best: 26, failDay: -1 } } }, new Set());
    expect(a.batDau).toBe(true);
    expect(a.thiText).toMatch(/^đạt \d{2}\/\d{2} \(26 \/ 30\)$/);
    expect(hangAn(3)).toEqual({ hien: 3, thua: 0 });
    expect(hangAn(14)).toEqual({ hien: 10, thua: 4 });
  });
});

describe('R-LOP-5: giấy chứng nhận bản vùng', () => {
  test('có Ấn trúc của cấp → giấy thầy vùng (V-360: HỌC VIỆN VŨ MÔN); chứng chỉ cũ không ấn → giấy Học Đường', () => {
    expect(laGiayVung(K4, 1)).toBe(true);
    expect(laGiayVung({ registered: [], exams: { '1': { passDay: DAY, best: 26, failDay: -1 } } }, 1)).toBe(false);
    const all: KhoaLuu = { registered: [1], exams: {}, stamps: B1.map((b) => b.id) };
    const g = giayVung(soTienDo(all, 1, new Set()), { best: 26, passDay: DAY }, '');
    expect(g).toMatchObject({ school: 'HỌC VIỆN VŨ MÔN', name: 'Đệ tử', level: 'HSK 1 · Sơ cấp', teacher: 'Lão Trúc', stats: `${soTienDo(all, 1, new Set()).tong} từ · 40 bài · 40 Ấn trúc · điểm thi 26 / 30` });
  });
});
