import { describe, expect, test } from 'vitest';
import { courseState, freshKhoa, type CapView, type KhoaLuu } from './lopHoc';
import {
  bacCap,
  bangThi,
  cuoi,
  capMoDau,
  chiTietChungChi,
  chungChiDaCo,
  deCau,
  giayChungNhan,
  kiemTraMo,
  loiKetQua,
  loiTrang,
  loiXongBuoi,
  luoiBuoi,
  moDuocBuoi,
  ngayCuaMa,
  ngayNgan,
  nhanTab,
  tienDo,
  trangCuaCap,
} from './lopHocView';
import { maNgayVN } from './gioVN';
import { GIAO_TRINH_HSK1 } from './giaoTrinh/hsk12';

const DAY = 20414; // 22/11/2025 giờ VN
const all1 = GIAO_TRINH_HSK1.map((b) => b.id); // 40 bài giáo trình HSK 3.0 (V-353)
const views = (k: KhoaLuu, lessons: string[] = []) => courseState(k, lessons, DAY);
const cap = (v: CapView[], n: number) => v.find((c) => c.cap === n)!;
const HAN = /\p{Script=Han}/u;

describe('R-LOP-2: cột tab 8 ô Bộ thủ · HSK 1…6 · HSK 7–9 + trang của tab (thiết kế 2026-11-22.19, 2026-11-24.1)', () => {
  test('người mới: Bộ thủ, HSK 1, HSK 2 Chưa học (không khoá cấp — V-261), HSK 3–6, HSK 7–9 Đang soạn; tab đầu = Bộ thủ, trang chọn khoá', () => {
    const v = views(freshKhoa());
    expect(v.map(nhanTab)).toEqual(['Chưa học', 'Chưa học', 'Chưa học', 'Đang soạn', 'Đang soạn', 'Đang soạn', 'Đang soạn', 'Đang soạn']);
    expect(v.map(trangCuaCap)).toEqual(['chon-cap', 'chon-cap', 'chon-cap', 'bien-soan', 'bien-soan', 'bien-soan', 'bien-soan', 'bien-soan']);
    expect(capMoDau(v)).toBe(0);
    expect(capMoDau(v, 2)).toBe(2);
    expect(capMoDau(v, 0)).toBe(0);
  });

  test('đăng ký HSK 1 → Đang học, trang lộ trình; đạt → Đã đạt, trang chứng chỉ, tab đầu = khoá mở đầu tiên (Bộ thủ)', () => {
    const dang = views({ registered: [1], exams: {} });
    expect(nhanTab(cap(dang, 1))).toBe('Đang học');
    expect(trangCuaCap(cap(dang, 1))).toBe('lo-trinh');
    const dat = views({ registered: [1], exams: { '1': { passDay: DAY, best: 26, failDay: -1 } } }, all1);
    expect(nhanTab(cap(dat, 1))).toBe('Đã đạt');
    expect(trangCuaCap(cap(dat, 1))).toBe('chung-chi');
    expect(nhanTab(cap(dat, 2))).toBe('Chưa học');
    expect(capMoDau(dat)).toBe(0);
  });

  test('lời thầy trên màn: xưng "lão", gọi "cháu" (R-NPC-11), chỉ tiếng Việt (R-HUD-4)', () => {
    const v = views(freshKhoa());
    for (const c of v) {
      expect(loiTrang(c)).not.toMatch(HAN);
      expect(loiTrang(c)).toMatch(/cháu/i);
    }
    expect(loiTrang(cap(v, 1))).toMatch(/Lão dạy/);
    expect(loiTrang(cap(v, 2))).toMatch(/đăng ký khoá HSK 2/);
    expect(loiXongBuoi(7, 7, 'Gia đình')).toMatch(/^Giỏi lắm! 7 từ về gia đình/);
    expect(loiKetQua(1, true)).toMatch(/chứng chỉ HSK 1 của Học Đường/);
    expect(loiKetQua(1, false)).toMatch(/mai thử lại/);
  });

  test('khoá Bộ thủ (thiết kế 2026-11-24.1): "Khoá Bộ thủ · Nhập môn", lời thầy về bộ; gọi "cháu"', () => {
    const v = views(freshKhoa());
    expect(bacCap(0)).toBe('Nhập môn');
    expect(loiTrang(cap(v, 0))).toBe('Chữ Hán nào cũng ghép từ bộ. Học đủ 214 bộ thủ, nhìn chữ lạ cháu cũng đoán được nghĩa.');
    expect(loiTrang(cap(views({ registered: [], exams: { '0': { passDay: DAY, best: 27, failDay: -1 } } }), 0))).toBe('Giờ chữ lạ nào cháu cũng tìm được bộ.');
    expect(loiKetQua(0, true)).toMatch(/chứng chỉ Bộ thủ/);
    expect(cuoi(0)).toBe('cuối khoá');
    expect(cuoi(1)).toBe('cuối cấp');
  });
});

describe('R-LOP-3: lộ trình buổi (HSK 1 = 40 bài)', () => {
  test('đã học = xong, buổi kế = kế (một ô), còn lại khoá; ô khoá không mở được', () => {
    const v = cap(views({ registered: [1], exams: {}, stamps: all1.slice(0, 5) }, all1.slice(0, 5)), 1);
    const o = luoiBuoi(v, new Set(all1.slice(0, 5)));
    expect(o).toHaveLength(40);
    expect(o.map((x) => x.state).slice(0, 7)).toEqual(['xong', 'xong', 'xong', 'xong', 'xong', 'ke', 'khoa']);
    expect(o[5].lesson.ten).toBe(GIAO_TRINH_HSK1[5].ten);
    expect(o.filter((x) => x.state === 'ke')).toHaveLength(1);
    expect(moDuocBuoi(o[0])).toBe(true);
    expect(moDuocBuoi(o[5])).toBe(true);
    expect(moDuocBuoi(o[6])).toBe(false);
    const td = tienDo(v, new Set(all1.slice(0, 5)));
    expect(td).toMatchObject({ done: 5, total: 40, pct: 12, wordsTotal: 500 });
  });

  test('R-LOP-5: cấp có chứng chỉ (thi vượt) — buổi chưa học đều mở', () => {
    const v = cap(views({ registered: [], exams: { '1': { passDay: DAY, best: 25, failDay: -1 } } }), 1);
    const o = luoiBuoi(v, new Set());
    expect(new Set(o.map((x) => x.state))).toEqual(new Set(['mo']));
    expect(o.every(moDuocBuoi)).toBe(true);
  });

  test('R-LOP-3: lộ trình Bộ thủ 36 ô — tiến độ theo bộ (n/214)', () => {
    const bo = Array.from({ length: 5 }, (_, i) => `bo-0${i + 1}`);
    const v = cap(views({ registered: [0], exams: {} }, bo), 0);
    const o = luoiBuoi(v, new Set(bo));
    expect(o).toHaveLength(36);
    expect(o[5]).toMatchObject({ state: 'ke', lesson: { ten: 'To nhỏ, sức lực' } });
    expect(tienDo(v, new Set(bo))).toMatchObject({ done: 5, total: 36, words: 30, wordsTotal: 214, pct: 13 });
  });

  test('R-LOP-4: ô kiểm tra khoá tới khi xong hết bài (đủ dấu ấn — R-VONG-1)', () => {
    expect(kiemTraMo(cap(views({ registered: [1], exams: {}, stamps: all1.slice(0, 39) }, all1), 1))).toBe(false);
    expect(kiemTraMo(cap(views({ registered: [1], exams: {} }, all1), 1))).toBe(false);
    expect(kiemTraMo(cap(views({ registered: [1], exams: {}, stamps: all1 }, all1), 1))).toBe(true);
  });
});

describe('R-LOP-4: thẻ câu + hộp "Thi ngay"', () => {
  test('đề theo dạng: a / c hiện chữ Hán, d hiện nghĩa', () => {
    expect(deCau('chu-nghia')).toEqual({ de: 'Từ này nghĩa là gì?', hien: 'han' });
    expect(deCau('chu-pinyin').hien).toBe('han');
    expect(deCau('nghia-chu').hien).toBe('nghia');
  });

  test('bảng hộp: 30 câu, cần 24, đạt → chứng chỉ + 50, chưa đạt → thi lại từ ngày mai', () => {
    expect(bangThi(2)).toEqual([
      ['Số câu', '30'],
      ['Cần đạt', '24 câu'],
      ['Đạt', 'Chứng chỉ HSK 2 · +50'],
      ['Chưa đạt', 'thi lại từ ngày mai'],
    ]);
  });
});

describe('R-LOP-5: giấy chứng nhận + chứng chỉ trong túi', () => {
  test('ngày giờ VN: mã ngày → dd/mm', () => {
    expect(ngayCuaMa(DAY)).toEqual({ d: 22, m: 11, y: 2025 });
    expect(ngayNgan(DAY + 1)).toBe('23/11');
    expect(ngayCuaMa(maNgayVN(Date.UTC(2026, 10, 21, 18)))).toEqual({ d: 22, m: 11, y: 2026 }); // 1 giờ sáng 22/11 giờ VN
  });

  test('giấy: "HỌC ĐƯỜNG KHỞI NGUYÊN TRẤN", tên người học (thiếu → "Đệ tử"), cấp, số từ, điểm, ngày; ấn "MẶC / ÔNG"; không chữ Hán', () => {
    const g = giayChungNhan(1, { best: 26, passDay: DAY }, 'Tiểu Long');
    expect(g.school).toBe('HỌC ĐƯỜNG KHỞI NGUYÊN TRẤN');
    expect(g.title).toBe('Giấy Chứng Nhận');
    expect(g.name).toBe('Tiểu Long');
    expect(g.level).toBe('HSK 1 · Sơ cấp');
    expect(g.stats).toBe('500 từ vựng · 40 buổi · điểm kiểm tra 26 / 30');
    expect(g.date).toBe('Ngày 22 tháng 11 năm 2025');
    expect(g.seal).toEqual(['MẶC', 'ÔNG']);
    const b = giayChungNhan(0, { best: 27, passDay: DAY }, 'Tiểu Long');
    expect([b.level, b.stats, b.body]).toEqual(['Bộ thủ · Nhập môn', '214 bộ thủ · 36 buổi · điểm kiểm tra 27 / 30', 'đã hoàn thành khoá học và đạt kiểm tra cuối khoá']);
    expect(giayChungNhan(1, { best: 26, passDay: DAY }, ' ').name).toBe('Đệ tử');
    expect(Object.values(g).join(' ')).not.toMatch(HAN);
  });

  test('túi đồ: chỉ cấp đã đạt, theo cấp; dòng "điểm/30 · ngày"', () => {
    const k: KhoaLuu = { registered: [1], exams: { '2': { passDay: DAY, best: 27, failDay: -1 }, '1': { passDay: -1, best: 20, failDay: DAY } } };
    expect(chungChiDaCo(k)).toEqual([{ cap: 2, best: 27, passDay: DAY }]);
    expect(chiTietChungChi({ cap: 2, best: 27, passDay: DAY })).toBe('27/30 · 22/11/2025');
    expect(chungChiDaCo(null)).toEqual([]);
  });
});
