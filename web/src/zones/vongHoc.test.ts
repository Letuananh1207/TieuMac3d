import { describe, expect, test } from 'vitest';
import { GIAO_TRINH_HSK1, GIAO_TRINH_HSK2 } from './giaoTrinh/hsk12';
import { applyCourseAct, courseState, type CourseAct, type KhoaLuu } from './lopHoc';
import { buocBai, DAT_THU_THACH, SO_CAU_THU_THACH, soTienDo, THUONG_THU_THACH, VONG_TRO } from './vongHoc';

// Cùng ví dụ sổ docs/testing/quy_tac/VONG.md với app/test/rules/vong_hoc_test.dart.
const DAY = 20406;
const LEARN = 10;
const k1: KhoaLuu = { registered: [1], exams: {} };
const act = (k: KhoaLuu, l: string[], a: CourseAct) => applyCourseAct(k, l, a, DAY, LEARN);
const ok = (r: ReturnType<typeof applyCourseAct>) => {
  if (!r.ok) throw new Error(r.reason);
  return r;
};

describe('R-VONG-1: vòng một bài', () => {
  test('giảng → 2 trò (≥ 1 ván mỗi trò, sao bao nhiêu cũng được) → thử thách → xong; bài kế mở khi đạt', () => {
    expect(VONG_TRO).toEqual(['mang-gio', 'gio-truc']);
    expect(buocBai(k1, [], 'h1-01')).toBe('giang');
    expect(ok(act(k1, [], { act: 'hoc-buoi', lesson: 'h1-01' }))).toMatchObject({ amount: 10, lesson: 'h1-01' });
    const l = ['h1-01'];
    expect(buocBai(k1, l, 'h1-01')).toBe('tro');
    expect(act(k1, [], { act: 'tro', lesson: 'h1-01', game: 'mang-gio' })).toEqual({ ok: false, reason: 'chua-den' });
    expect(act(k1, l, { act: 'tro', lesson: 'h1-01', game: 'cau-ca' })).toEqual({ ok: false, reason: 'bad' });
    const s1 = ok(act(k1, l, { act: 'tro', lesson: 'h1-01', game: 'mang-gio' })).khoa;
    expect(act(s1, l, { act: 'thu-thach', lesson: 'h1-01', correct: 10, total: 10 })).toEqual({ ok: false, reason: 'chua-xong' });
    const s2 = ok(act(s1, l, { act: 'tro', lesson: 'h1-01', game: 'gio-truc' })).khoa;
    expect(s2.played).toEqual({ 'h1-01': ['mang-gio', 'gio-truc'] });
    expect(ok(act(s2, l, { act: 'tro', lesson: 'h1-01', game: 'gio-truc' })).khoa).toBe(s2);
    expect(buocBai(s2, l, 'h1-01')).toBe('thu-thach');
    expect(act(s2, l, { act: 'hoc-buoi', lesson: 'h1-02' })).toEqual({ ok: false, reason: 'chua-den' });
    const s3 = ok(act(s2, l, { act: 'thu-thach', lesson: 'h1-01', correct: 8, total: 10 })).khoa;
    expect(buocBai(s3, l, 'h1-01')).toBe('xong');
    expect(courseState(s3, l, DAY).find((v) => v.cap === 1)).toMatchObject({ done: 1, total: 40, next: { index: 2, lesson: { id: 'h1-02' } } });
    expect(ok(act(s3, l, { act: 'hoc-buoi', lesson: 'h1-02' })).lesson).toBe('h1-02');
  });
});

describe('R-VONG-2/3: thử thách + dấu ấn', () => {
  const s: KhoaLuu = { registered: [1], exams: {}, played: { 'h1-03': ['mang-gio', 'gio-truc'] } };
  const l = ['h1-01', 'h1-02', 'h1-03'];
  test('R-VONG-2: 10 câu, đạt ≥ 8; trượt → không đổi, làm lại ngay; sai dạng → bad; chưa nghe giảng → chưa đến', () => {
    expect([SO_CAU_THU_THACH, DAT_THU_THACH]).toEqual([10, 8]);
    const truot = ok(act(s, l, { act: 'thu-thach', lesson: 'h1-03', correct: 7, total: 10 }));
    expect(truot).toEqual({ ok: true, khoa: s, amount: 0, passed: false });
    expect(ok(act(truot.khoa, l, { act: 'thu-thach', lesson: 'h1-03', correct: 8, total: 10 })).passed).toBe(true);
    expect(act(s, l, { act: 'thu-thach', lesson: 'h1-03', correct: 11, total: 12 })).toEqual({ ok: false, reason: 'bad' });
    expect(act(s, l, { act: 'thu-thach', lesson: 'h1-03', correct: -1, total: 10 })).toEqual({ ok: false, reason: 'bad' });
    expect(act(s, l, { act: 'thu-thach', lesson: 'bai-03', correct: 9, total: 10 })).toEqual({ ok: false, reason: 'bad' });
    expect(act(s, l, { act: 'thu-thach', lesson: 'h1-04', correct: 9, total: 10 })).toEqual({ ok: false, reason: 'chua-den' });
  });

  test('R-VONG-3: đạt lần đầu → 1 dấu ấn + 10 Văn; đạt lại → không thưởng lần hai', () => {
    const r = ok(act(s, l, { act: 'thu-thach', lesson: 'h1-03', correct: 9, total: 10 }));
    expect(r).toMatchObject({ amount: THUONG_THU_THACH, passed: true, stamp: 'h1-03' });
    expect(r.khoa.stamps).toEqual(['h1-03']);
    const lai = ok(act(r.khoa, l, { act: 'thu-thach', lesson: 'h1-03', correct: 10, total: 10 }));
    expect(lai).toEqual({ ok: true, khoa: r.khoa, amount: 0, passed: true });
  });
});

describe('R-VONG-4: Sổ tiến độ HSK', () => {
  test('từ đã gặp chỉ đếm từ của cấp; bài = bài có dấu ấn; thi lên cấp = chứng chỉ', () => {
    const bai1 = GIAO_TRINH_HSK1[0];
    const k: KhoaLuu = { registered: [1], exams: {}, stamps: [bai1.id] };
    const gap = new Set([...bai1.tu, 'khong-co', GIAO_TRINH_HSK2[0].tu[0]]); // từ cấp 2 không tính vào HSK 1
    expect(soTienDo(k, 1, gap)).toEqual({ cap: 1, gap: bai1.tu.length, tong: 500, baiXong: 1, soBai: 40, dauAn: 1, thi: null });
    const cert: KhoaLuu = { registered: [], exams: { '1': { passDay: 20406, best: 26, failDay: -1 } } };
    expect(soTienDo(cert, 1, new Set()).thi).toEqual({ passDay: 20406, best: 26 });
    expect(soTienDo(k, 2, gap)).toMatchObject({ gap: 1, tong: 772, soBai: 64, dauAn: 0 });
  });
});
