import { describe, expect, test } from 'vitest';
import { courseState, freshKhoa, type KhoaLuu } from './lopHoc';
import { LOI_CHUYEN_HSK, teacherDialog } from './lopHocThoai';
import { BAI_HOC } from './tuVung/bai';

const DAY = 20406;
const all1 = BAI_HOC.slice(0, 25).map((b) => b.id);
const texts = (k: KhoaLuu, lessons: string[] = [], day = DAY) =>
  teacherDialog(courseState(k, lessons, day)).lines[0].choices.map((c) => c.text);

describe('R-LOP-2: thoại Mặc Ông theo tiến độ', () => {
  test('người mới: đăng ký · thi ngay · tạm biệt (không còn nghe rồi tìm — V-250)', () => {
    const d = teacherDialog(courseState(freshKhoa(), [], DAY));
    expect(d.npc).toBe('su-phu');
    expect(d.name).toBe('Mặc Ông');
    expect(d.lines[0].choices.map((c) => c.text)).toEqual(['Đăng ký khoá học', 'Thi ngay', 'Tạm biệt']);
    expect(d.lines[0].choices.map((c) => c.lop ?? c.action ?? null)).toEqual(['dang-ky', 'thi-ngay', null]);
  });

  test('đang học Bộ thủ: "Vào lớp — Buổi n · <chủ đề>" (R-LOP-2, V-243)', () => {
    expect(texts({ registered: [0], exams: {} })).toEqual(['Vào lớp — Buổi 1 · Người và thân thể', 'Thi ngay', 'Tạm biệt']);
    expect(texts({ registered: [0], exams: {} }, ['bo-01'])).toContain('Vào lớp — Buổi 2 · Trời đất');
  });

  test('V-333 / R-LOP-10: khoá HSK rời Học Đường — không vào lớp / thi HSK; có tiến độ HSK → câu chuyển lời', () => {
    // đã đăng ký HSK 1, 1 buổi → không có buổi HSK, vẫn mời Bộ thủ
    expect(texts({ registered: [1], exams: {} }, all1.slice(0, 1))).toEqual(['Đăng ký khoá học', 'Thi ngay', 'Tạm biệt']);
    expect(texts({ registered: [1, 2], exams: {} }, all1)).not.toContain('Làm bài kiểm tra HSK 1');
    const d = teacherDialog(courseState({ registered: [1], exams: {} }, all1.slice(0, 7), DAY));
    expect(d.lines[0].text).toBe(LOI_CHUYEN_HSK);
    expect(d.lines[0].giu).toBe(true); // thoại gọn không thay bằng câu chào xoay vòng
    // mở lại sau buổi học → câu "học tiếp" như cũ; người mới → không chuyển lời
    expect(teacherDialog(courseState({ registered: [1], exams: {} }, [], DAY), true).lines[0].text).not.toBe(LOI_CHUYEN_HSK);
    expect(teacherDialog(courseState(freshKhoa(), [], DAY)).lines[0].text).not.toBe(LOI_CHUYEN_HSK);
    // chỉ có chứng chỉ HSK cũ cũng là có tiến độ
    const cc: KhoaLuu = { registered: [], exams: { '2': { passDay: DAY, best: 27, failDay: -1 } } };
    expect(teacherDialog(courseState(cc, [], DAY)).lines[0].text).toBe(LOI_CHUYEN_HSK);
  });

  test('đủ 36 buổi Bộ thủ: "Làm bài kiểm tra Bộ thủ"; trượt hôm nay → hẹn mai', () => {
    const allBo = Array.from({ length: 36 }, (_, i) => `bo-${String(i + 1).padStart(2, '0')}`);
    expect(texts({ registered: [0], exams: {} }, allBo)).toContain('Làm bài kiểm tra Bộ thủ');
    const truot: KhoaLuu = { registered: [0], exams: { '0': { passDay: -1, best: 20, failDay: DAY } } };
    expect(texts(truot, allBo)).not.toContain('Làm bài kiểm tra Bộ thủ');
    expect(teacherDialog(courseState(truot, allBo, DAY)).lines[0].text).toContain('mai');
    expect(texts(truot, allBo, DAY + 1)).toContain('Làm bài kiểm tra Bộ thủ');
  });

  test('có chứng chỉ Bộ thủ → chỉ "Tạm biệt" (Nhập môn đang soạn)', () => {
    const d: KhoaLuu = { registered: [], exams: { '0': { passDay: DAY, best: 28, failDay: -1 } } };
    expect(texts(d)).toEqual(['Tạm biệt']);
    expect(teacherDialog(courseState(d, [], DAY)).lines[0].text).toContain('Bộ thủ');
  });

  test('chữ chỉ tiếng Việt (R-HUD-4)', () => {
    const d = teacherDialog(courseState({ registered: [1], exams: {} }, all1.slice(0, 3), DAY));
    const all = [d.lines[0].text, ...d.lines[0].choices.map((c) => c.text)].join(' ');
    expect(/[一-鿿]/.test(all)).toBe(false);
  });
});
