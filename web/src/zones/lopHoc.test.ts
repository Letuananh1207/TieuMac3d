import { describe, expect, test } from 'vitest';
import {
  applyCourseAct,
  buoiCua,
  capCuaBai,
  coNoiDay,
  coTienDoHsk,
  courseState,
  freshKhoa,
  KHOA_HOC_DUONG,
  KHOA_NHAP_MON,
  giayDaDat,
  khoaHocDuong,
  KHOA_SO_BAI,
  khoaDangHoc,
  parseCourseReply,
  parseKhoa,
  tenChungChi,
  THUONG_CHUNG_CHI,
  type CapView,
  type KhoaLuu,
} from './lopHoc';
import { GIAO_TRINH_HSK1, GIAO_TRINH_HSK2 } from './giaoTrinh/hsk12';
import { BAI_HOC } from './tuVung/bai';

const DAY = 20406; // một ngày giờ VN bất kỳ
const LEARN = 10;
/** Bài HSK 1 giáo trình HSK 3.0 (V-353) */
const ids = (from: number, to: number) => GIAO_TRINH_HSK1.slice(from - 1, to).map((b) => b.id);
/** Bài giáo trình cũ (trước V-353) */
const idsCu = (from: number, to: number) => BAI_HOC.slice(from - 1, to).map((b) => b.id);
const cap = (v: CapView[], n: number) => v.find((c) => c.cap === n)!;
const ok = (r: ReturnType<typeof applyCourseAct>) => {
  if (!r.ok) throw new Error(r.reason);
  return r;
};

describe('R-LOP-3: buổi = bài của giáo trình', () => {
  test('HSK 1 = 40 bài h1-01…, HSK 2 = 64 bài h2-01… (giáo trình HSK 3.0 — V-353); bài cũ bai-NN chỉ để đăng ký', () => {
    expect(KHOA_SO_BAI).toEqual({ 1: GIAO_TRINH_HSK1.length, 2: GIAO_TRINH_HSK2.length });
    expect(KHOA_SO_BAI).toEqual({ 1: 40, 2: 64 });
    for (const c of [1, 2]) {
      const b = buoiCua(c);
      expect(b).toHaveLength(KHOA_SO_BAI[c]);
      expect(b.every((x) => x.cap === c)).toBe(true);
    }
    expect(capCuaBai('h1-07')).toBe(1);
    expect(capCuaBai('h2-64')).toBe(2);
    expect(capCuaBai('h2-65')).toBe(-1);
    expect(capCuaBai('bai-07')).toBe(1);
    expect(capCuaBai('bai-26')).toBe(2);
    expect(capCuaBai('bai-99')).toBe(-1);
    expect(capCuaBai('x')).toBe(-1);
    expect(capCuaBai('bo-07')).toBe(0);
  });

  test('chỉ buổi kế (bài chưa có dấu ấn đầu tiên — R-VONG-1) hoặc buổi đã học; phải đăng ký trước; không giới hạn buổi mỗi ngày', () => {
    let k = freshKhoa();
    expect(applyCourseAct(k, [], { act: 'hoc-buoi', lesson: 'h1-01' }, DAY, LEARN)).toEqual({ ok: false, reason: 'chua-dang-ky' });
    k = ok(applyCourseAct(k, [], { act: 'dang-ky', cap: 1 }, DAY, LEARN)).khoa;
    expect(applyCourseAct(k, [], { act: 'hoc-buoi', lesson: 'h1-05' }, DAY, LEARN)).toEqual({ ok: false, reason: 'chua-den' });
    expect(applyCourseAct(k, [], { act: 'hoc-buoi', lesson: 'bai-01' }, DAY, LEARN)).toEqual({ ok: false, reason: 'bad' });
    const lessons: string[] = [];
    for (const id of ids(1, 10)) {
      const r = ok(applyCourseAct(k, lessons, { act: 'hoc-buoi', lesson: id }, DAY, LEARN));
      expect(r).toMatchObject({ amount: 10, lesson: id });
      lessons.push(id);
      expect(applyCourseAct(k, lessons, { act: 'hoc-buoi', lesson: ids(lessons.length + 1, lessons.length + 1)[0] }, DAY, LEARN)).toEqual({ ok: false, reason: 'chua-den' });
      k = { ...k, stamps: [...(k.stamps ?? []), id] }; // đạt thử thách → bài kế mở
    }
    // mở lại buổi đã học → xem, 0
    expect(ok(applyCourseAct(k, lessons, { act: 'hoc-buoi', lesson: 'h1-01' }, DAY, LEARN))).toEqual({ ok: true, khoa: k, amount: 0 });
    expect(cap(courseState(k, lessons, DAY), 1)).toMatchObject({ status: 'dang-hoc', done: 10, total: 40, next: { index: 11 } });
  });
});

describe('R-LOP-2: không khoá cấp, đang biên soạn, đăng ký', () => {
  test('người mới: 8 khoá — Bộ thủ, HSK 1, HSK 2 mở (không khoá cấp — V-261), HSK 3–6, HSK 7–9 đang biên soạn', () => {
    const v = courseState(freshKhoa(), [], DAY);
    expect(v.map((c) => c.status)).toEqual(['mo', 'mo', 'mo', 'bien-soan', 'bien-soan', 'bien-soan', 'bien-soan', 'bien-soan']);
    expect(v.map((c) => c.name)).toEqual(['Bộ thủ', 'HSK 1', 'HSK 2', 'HSK 3', 'HSK 4', 'HSK 5', 'HSK 6', 'HSK 7–9']);
    expect(cap(v, 0)).toMatchObject({ total: 36, next: { index: 1, lesson: { id: 'bo-01', ten: 'Người và thân thể' } } });
    expect(cap(v, 1).next?.lesson.ten).toBe(GIAO_TRINH_HSK1[0].ten);
    expect(khoaDangHoc(v)).toBeNull();
  });

  test('đăng ký: cấp nào có bài cũng được ngay, nhiều cấp cùng lúc; đang biên soạn / đã đăng ký → không', () => {
    const k = freshKhoa();
    const k2 = ok(applyCourseAct(k, [], { act: 'dang-ky', cap: 2 }, DAY, LEARN)).khoa;
    expect(k2.registered).toEqual([2]);
    expect(khoaDangHoc(courseState(k2, [], DAY))).toMatchObject({ cap: 2, next: { index: 1, lesson: { id: 'h2-01', ten: GIAO_TRINH_HSK2[0].ten } } });
    expect(applyCourseAct(k, [], { act: 'dang-ky', cap: 3 }, DAY, LEARN)).toEqual({ ok: false, reason: 'bien-soan' });
    expect(applyCourseAct(k, [], { act: 'dang-ky', cap: 9 }, DAY, LEARN)).toEqual({ ok: false, reason: 'bad' });
    expect(applyCourseAct(k, [], { act: 'dang-ky', cap: 7 }, DAY, LEARN)).toEqual({ ok: false, reason: 'bien-soan' });
    const k1 = ok(applyCourseAct(k, [], { act: 'dang-ky', cap: 1 }, DAY, LEARN)).khoa;
    expect(k1.registered).toEqual([1]);
    expect(applyCourseAct(k1, [], { act: 'dang-ky', cap: 1 }, DAY, LEARN)).toEqual({ ok: false, reason: 'da-dang-ky' });
    expect(khoaDangHoc(courseState(k1, [], DAY))?.cap).toBe(1);
    expect(ok(applyCourseAct(k1, [], { act: 'dang-ky', cap: 2 }, DAY, LEARN)).khoa.registered).toEqual([1, 2]);
    // khoá Bộ thủ (mã 0) đứng đầu cột tab → đăng ký cả hai thì Bộ thủ là khoá đang học
    const kb = ok(applyCourseAct(k1, [], { act: 'dang-ky', cap: 0 }, DAY, LEARN)).khoa;
    expect(kb.registered).toEqual([0, 1]);
    expect(khoaDangHoc(courseState(kb, [], DAY))?.cap).toBe(0);
  });
});

describe('R-LOP-3: khoá Bộ thủ — 36 buổi, học lần lượt', () => {
  test('đăng ký Bộ thủ, học buổi 1 → +10, buổi kế = buổi 2; mở buổi 3 khi chưa học buổi 2 → không; đủ 36 buổi → chờ thi', () => {
    const k = ok(applyCourseAct(freshKhoa(), [], { act: 'dang-ky', cap: 0 }, DAY, LEARN)).khoa;
    expect(ok(applyCourseAct(k, [], { act: 'hoc-buoi', lesson: 'bo-01' }, DAY, LEARN))).toMatchObject({ amount: 10, lesson: 'bo-01' });
    expect(applyCourseAct(k, ['bo-01'], { act: 'hoc-buoi', lesson: 'bo-03' }, DAY, LEARN)).toEqual({ ok: false, reason: 'chua-den' });
    expect(cap(courseState(k, ['bo-01'], DAY), 0)).toMatchObject({ status: 'dang-hoc', done: 1, total: 36, next: { index: 2 } });
    const all = buoiCua(0).map((b) => b.id);
    expect(cap(courseState(k, all, DAY), 0)).toMatchObject({ status: 'cho-thi', canExam: true });
    expect(ok(applyCourseAct(k, all, { act: 'thi', cap: 0, correct: 26, total: 30 }, DAY, LEARN))).toMatchObject({ passed: true, amount: 50 });
    expect(tenChungChi(0)).toBe('Chứng chỉ Bộ thủ');
    expect(tenChungChi(7)).toBe('Chứng chỉ HSK 7–9');
  });

  test('R-LOP-6: buổi Bộ thủ đã học (kể cả nhờ bộ đã học bản cũ — Flutter gộp vào lessons) → khoá Bộ thủ coi như đã đăng ký', () => {
    const v = courseState(freshKhoa(), ['bo-01', 'bo-02', 'bo-03'], DAY);
    expect(cap(v, 0)).toMatchObject({ registered: true, status: 'dang-hoc', done: 3, next: { index: 4, lesson: { ten: 'Nói năng, đi lại' } } });
  });
});

describe('R-LOP-4: bài kiểm tra cuối cấp', () => {
  const all1 = ids(1, 40);
  /** HSK 1 đã đăng ký, mọi bài có dấu ấn (R-VONG-1) */
  const k1: KhoaLuu = { registered: [1], exams: {}, stamps: all1 };
  const thi = (k: KhoaLuu, lessons: string[], correct: number, day = DAY, vuot = false, c = 1) =>
    applyCourseAct(k, lessons, { act: 'thi', cap: c, correct, total: 30, vuot }, day, LEARN);

  test('thi thường cần xong hết bài (đủ dấu ấn — R-VONG-1)', () => {
    expect(thi({ registered: [1], exams: {} }, all1, 30)).toEqual({ ok: false, reason: 'chua-xong' });
    expect(thi({ ...k1, stamps: ids(1, 39) }, all1, 30)).toEqual({ ok: false, reason: 'chua-xong' });
    expect(thi(freshKhoa(), [], 30)).toEqual({ ok: false, reason: 'chua-dang-ky' });
    expect(cap(courseState(k1, all1, DAY), 1)).toMatchObject({ status: 'cho-thi', canExam: true });
  });

  test('đạt khi đúng ≥ 24 / 30; sai dạng → không', () => {
    expect(ok(thi(k1, all1, 25))).toMatchObject({ passed: true, amount: THUONG_CHUNG_CHI });
    expect(ok(thi(k1, all1, 24))).toMatchObject({ passed: true });
    expect(ok(thi(k1, all1, 23))).toMatchObject({ passed: false, amount: 0 });
    expect(applyCourseAct(k1, all1, { act: 'thi', cap: 1, correct: 20, total: 20 }, DAY, LEARN)).toEqual({ ok: false, reason: 'bad' });
    expect(applyCourseAct(k1, all1, { act: 'thi', cap: 1, correct: 31, total: 30 }, DAY, LEARN)).toEqual({ ok: false, reason: 'bad' });
  });

  test('trượt → thi lại từ ngày hôm sau (giờ VN); điểm cao nhất', () => {
    const k = ok(thi(k1, all1, 23)).khoa;
    expect(k.exams['1']).toEqual({ passDay: -1, best: 23, failDay: DAY });
    expect(thi(k, all1, 30)).toEqual({ ok: false, reason: 'chua-den-ngay' });
    expect(cap(courseState(k, all1, DAY), 1)).toMatchObject({ canExam: false, retakeDay: DAY + 1 });
    const k2 = ok(thi(k, all1, 20, DAY + 1)).khoa;
    expect(k2.exams['1'].best).toBe(23);
    expect(cap(courseState(k2, all1, DAY + 2), 1)).toMatchObject({ canExam: true, retakeDay: -1 });
  });

  test('"Thi ngay": không cần đăng ký / học đủ buổi, cấp nào có bài cũng được', () => {
    const r = ok(thi(freshKhoa(), [], 27, DAY, true, 2));
    expect(r).toMatchObject({ passed: true, amount: 50 });
    const v = courseState(r.khoa, [], DAY);
    expect(cap(v, 2).status).toBe('dat');
    expect(cap(v, 1).status).toBe('mo'); // HSK 1 chưa có chứng chỉ, vẫn đăng ký được
    expect(thi(freshKhoa(), [], 30, DAY, true, 3)).toEqual({ ok: false, reason: 'bien-soan' });
  });
});

describe('R-LOP-5: chứng chỉ', () => {
  test('đạt HSK 1 → chứng chỉ, +50 một lần (không mở cấp — HSK 2 mở sẵn); không thi lại', () => {
    const all1 = ids(1, 40);
    const r = ok(applyCourseAct({ registered: [1], exams: {}, stamps: all1 }, all1, { act: 'thi', cap: 1, correct: 26, total: 30 }, DAY, LEARN));
    expect(r.amount).toBe(50);
    expect(r.khoa.exams['1']).toEqual({ passDay: DAY, best: 26, failDay: -1 });
    const v = courseState(r.khoa, all1, DAY);
    expect(cap(v, 1)).toMatchObject({ status: 'dat', canSkip: false });
    expect(cap(v, 2).status).toBe('mo');
    expect(tenChungChi(1)).toBe('Chứng chỉ HSK 1');
    expect(applyCourseAct(r.khoa, all1, { act: 'thi', cap: 1, correct: 30, total: 30 }, DAY + 1, LEARN)).toEqual({ ok: false, reason: 'dat' });
  });

  test('có chứng chỉ (thi ngay) → mọi buổi của cấp mở, buổi mới vẫn +10', () => {
    const k: KhoaLuu = { registered: [], exams: { '1': { passDay: DAY, best: 28, failDay: -1 } } };
    expect(ok(applyCourseAct(k, [], { act: 'hoc-buoi', lesson: 'h1-12' }, DAY, LEARN))).toMatchObject({ amount: 10, lesson: 'h1-12' });
  });
});

describe('R-LOP-6: lưu + tiến độ cũ', () => {
  test('người đã học bài cũ (trước V-353): cấp đó coi như đã đăng ký; bài giáo trình mới không tự xong — học từ bài 1 (R-VONG-6)', () => {
    const v = courseState(freshKhoa(), idsCu(1, 3), DAY);
    expect(cap(v, 1)).toMatchObject({ registered: true, status: 'dang-hoc', done: 0, next: { index: 1, lesson: { id: 'h1-01' } } });
  });

  test('R-VONG-6: vòng học đọc lại; mã lạ / trò lạ bỏ', () => {
    expect(parseKhoa({ registered: [1], exams: {}, stamps: ['h1-01', 'h1-99', 'bai-01', 3, 'h1-01'], played: { 'h1-02': ['mang-gio', 'cau-ca'], 'h9-01': ['mang-gio'], 'h1-03': 'x' } })).toEqual({
      registered: [1],
      exams: {},
      stamps: ['h1-01'],
      played: { 'h1-02': ['mang-gio'] },
    });
  });

  test('dữ liệu hỏng / lạ → chưa đăng ký, chưa thi', () => {
    expect(parseKhoa(null)).toEqual(freshKhoa());
    expect(parseKhoa('x')).toEqual(freshKhoa());
    expect(parseKhoa({ registered: [2, 1, 1, 7, 'a', 0], exams: { '1': { passDay: 5, best: 99 }, '9': {}, x: 1, '0': { passDay: 3, best: 25, failDay: -1 } } })).toEqual({
      registered: [0, 1, 2],
      exams: { '1': { passDay: 5, best: 30, failDay: -1 }, '0': { passDay: 3, best: 25, failDay: -1 } },
    });
  });

  test('câu trả lời courseAct của Flutter', () => {
    expect(parseCourseReply({ ok: true, course: { registered: [1], exams: {} }, amount: 0, balance: 12 })).toEqual({
      ok: true,
      khoa: { registered: [1], exams: {} },
      amount: 0,
      balance: 12,
    });
    expect(parseCourseReply({ ok: true, course: { registered: [1], exams: {}, stamps: ['h1-01'] }, amount: 10, passed: true, stamp: 'h1-01', balance: 22 })).toMatchObject({
      khoa: { stamps: ['h1-01'] },
      stamp: 'h1-01',
      passed: true,
    });
    expect(parseCourseReply({ ok: false, reason: 'chua-den', balance: 3 })).toEqual({ ok: false, reason: 'chua-den', balance: 3 });
    expect(parseCourseReply(null)).toBeNull();
  });
});

describe('R-LOP-2 / R-LOP-10: khoá Học Đường (V-333)', () => {
  const DAY = 20406;
  test('Mặc Ông chỉ còn Nhập môn (Đang biên soạn) · Bộ thủ; HSK giữ trong courseState', () => {
    expect(KHOA_HOC_DUONG).toEqual([KHOA_NHAP_MON, 0]);
    const all = courseState(freshKhoa(), [], DAY);
    expect(all.map((v) => v.cap)).toEqual([0, 1, 2, 3, 4, 5, 6, 7]);
    const hd = khoaHocDuong(all);
    expect(hd.map((v) => [v.name, v.status])).toEqual([
      ['Nhập môn', 'bien-soan'],
      ['Bộ thủ', 'mo'],
    ]);
    expect(hd[0].canSkip).toBe(false);
    expect([0, 1, 2, 7].map(coNoiDay)).toEqual([true, false, false, false]);
  });

  test('R-LOP-5: giấy chứng nhận HSK cũ mở thẳng từ Túi đồ — không thêm tab tạm vào cột Mặc Ông', () => {
    const k: KhoaLuu = { registered: [], exams: { '2': { passDay: DAY, best: 27, failDay: -1 } } };
    const all = courseState(k, [], DAY);
    expect(khoaHocDuong(all).map((v) => v.cap)).toEqual([KHOA_NHAP_MON, 0]);
    expect(giayDaDat(all, 2)).toMatchObject({ cap: 2, status: 'dat', passDay: DAY });
    expect(giayDaDat(all, 1)).toBeNull(); // chưa đạt → không có giấy
    expect(giayDaDat(all, 9)).toBeNull();
  });

  test('có tiến độ HSK: đăng ký / buổi đã học / chứng chỉ / đã thi; Bộ thủ không tính', () => {
    expect(coTienDoHsk(courseState(freshKhoa(), [], DAY))).toBe(false);
    expect(coTienDoHsk(courseState({ registered: [0], exams: {} }, ['bo-01'], DAY))).toBe(false);
    expect(coTienDoHsk(courseState({ registered: [1], exams: {} }, [], DAY))).toBe(true);
    expect(coTienDoHsk(courseState(freshKhoa(), ['bai-03'], DAY))).toBe(true);
    expect(coTienDoHsk(courseState({ registered: [], exams: { '2': { passDay: -1, best: 20, failDay: DAY - 3 } } }, [], DAY))).toBe(true);
  });
});
