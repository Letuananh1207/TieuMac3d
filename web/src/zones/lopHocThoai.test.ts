import { describe, expect, test } from 'vitest';
import { courseState, freshKhoa, type KhoaLuu } from './lopHoc';
import { teacherDialog } from './lopHocThoai';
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

  test('đang học: "Vào lớp — Buổi n · <chủ đề>" (R-LOP-2, V-243)', () => {
    // khoá chưa đăng ký (Bộ thủ, HSK 2) → vẫn mời đăng ký (không khoá cấp — V-261)
    expect(texts({ registered: [1], exams: {} })).toEqual(['Đăng ký khoá học', 'Vào lớp — Buổi 1 · Chào hỏi', 'Thi ngay', 'Tạm biệt']);
    expect(texts({ registered: [2], exams: {} })).toEqual(['Đăng ký khoá học', 'Vào lớp — Buổi 1 · Gia đình (2)', 'Thi ngay', 'Tạm biệt']);
    expect(texts({ registered: [0, 1, 2], exams: {} })).toEqual(['Vào lớp — Buổi 1 · Người và thân thể', 'Thi ngay', 'Tạm biệt']);
    expect(texts({ registered: [0, 1, 2], exams: {} }, ['bo-01'])).toContain('Vào lớp — Buổi 2 · Trời đất');
    expect(texts(freshKhoa(), all1.slice(0, 1))).toContain('Vào lớp — Buổi 2 · Lễ phép');
  });

  test('đủ buổi: "Làm bài kiểm tra HSK 1"; trượt hôm nay → hẹn mai', () => {
    expect(texts({ registered: [1, 2], exams: {} }, all1)).toContain('Làm bài kiểm tra HSK 1');
    const truot: KhoaLuu = { registered: [1], exams: { '1': { passDay: -1, best: 20, failDay: DAY } } };
    expect(texts(truot, all1)).not.toContain('Làm bài kiểm tra HSK 1');
    expect(teacherDialog(courseState(truot, all1, DAY)).lines[0].text).toContain('mai');
    expect(texts(truot, all1, DAY + 1)).toContain('Làm bài kiểm tra HSK 1');
  });

  test('đạt HSK 1 → đăng ký HSK 2 / Bộ thủ; có cả ba chứng chỉ (Bộ thủ, HSK 1, HSK 2) → không còn thi ngay', () => {
    const d1: KhoaLuu = { registered: [1], exams: { '1': { passDay: DAY, best: 26, failDay: -1 } } };
    expect(texts(d1, all1)).toEqual(['Đăng ký khoá học', 'Thi ngay', 'Tạm biệt']);
    const d2: KhoaLuu = { registered: [], exams: { '1': { passDay: DAY, best: 26, failDay: -1 }, '2': { passDay: DAY, best: 27, failDay: -1 } } };
    expect(texts(d2)).toEqual(['Đăng ký khoá học', 'Thi ngay', 'Tạm biệt']); // còn khoá Bộ thủ
    const d3: KhoaLuu = { ...d2, exams: { ...d2.exams, '0': { passDay: DAY, best: 28, failDay: -1 } } };
    expect(texts(d3)).toEqual(['Tạm biệt']);
  });

  test('chữ chỉ tiếng Việt (R-HUD-4)', () => {
    const d = teacherDialog(courseState({ registered: [1], exams: {} }, all1.slice(0, 3), DAY));
    const all = [d.lines[0].text, ...d.lines[0].choices.map((c) => c.text)].join(' ');
    expect(/[一-鿿]/.test(all)).toBe(false);
  });
});
