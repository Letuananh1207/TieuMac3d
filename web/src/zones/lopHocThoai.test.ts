import { describe, expect, test } from 'vitest';
import { courseState, freshKhoa, type KhoaLuu } from './lopHoc';
import { teacherDialog } from './lopHocThoai';
import { BAI_HOC } from './tuVung/bai';

const DAY = 20406;
const all1 = BAI_HOC.slice(0, 25).map((b) => b.id);
const texts = (k: KhoaLuu, lessons: string[] = [], day = DAY) =>
  teacherDialog(courseState(k, lessons, day)).lines[0].choices.map((c) => c.text);

describe('R-LOP-2: thoại Mặc Ông theo tiến độ', () => {
  test('người mới: đăng ký · thi vượt cấp · nghe rồi tìm · tạm biệt', () => {
    const d = teacherDialog(courseState(freshKhoa(), [], DAY));
    expect(d.npc).toBe('su-phu');
    expect(d.name).toBe('Mặc Ông');
    expect(d.lines[0].choices.map((c) => c.text)).toEqual(['Đăng ký khoá học', 'Thi vượt cấp', 'Chơi nghe rồi tìm', 'Tạm biệt']);
    expect(d.lines[0].choices.map((c) => c.lop ?? c.action ?? null)).toEqual(['dang-ky', 'vuot-cap', 'vat', null]);
  });

  test('đang học: "Vào lớp — Buổi n · <chủ đề>" (R-LOP-2, V-243)', () => {
    expect(texts({ registered: [1], exams: {} })).toEqual(['Vào lớp — Buổi 1 · Chào hỏi', 'Thi vượt cấp', 'Chơi nghe rồi tìm', 'Tạm biệt']);
    expect(texts(freshKhoa(), all1.slice(0, 1))[0]).toBe('Vào lớp — Buổi 2 · Lễ phép');
  });

  test('đủ buổi: "Làm bài kiểm tra HSK 1"; trượt hôm nay → hẹn mai', () => {
    expect(texts({ registered: [1], exams: {} }, all1)[0]).toBe('Làm bài kiểm tra HSK 1');
    const truot: KhoaLuu = { registered: [1], exams: { '1': { passDay: -1, best: 20, failDay: DAY } } };
    expect(texts(truot, all1)).not.toContain('Làm bài kiểm tra HSK 1');
    expect(teacherDialog(courseState(truot, all1, DAY)).lines[0].text).toContain('mai');
    expect(texts(truot, all1, DAY + 1)[0]).toBe('Làm bài kiểm tra HSK 1');
  });

  test('đạt HSK 1 → đăng ký HSK 2; có cả hai chứng chỉ → không còn thi vượt cấp', () => {
    const d1: KhoaLuu = { registered: [1], exams: { '1': { passDay: DAY, best: 26, failDay: -1 } } };
    expect(texts(d1, all1)).toEqual(['Đăng ký khoá học', 'Thi vượt cấp', 'Chơi nghe rồi tìm', 'Tạm biệt']);
    const d2: KhoaLuu = { registered: [], exams: { '1': { passDay: DAY, best: 26, failDay: -1 }, '2': { passDay: DAY, best: 27, failDay: -1 } } };
    expect(texts(d2)).toEqual(['Chơi nghe rồi tìm', 'Tạm biệt']);
  });

  test('chữ chỉ tiếng Việt (R-HUD-4)', () => {
    const d = teacherDialog(courseState({ registered: [1], exams: {} }, all1.slice(0, 3), DAY));
    const all = [d.lines[0].text, ...d.lines[0].choices.map((c) => c.text)].join(' ');
    expect(/[一-鿿]/.test(all)).toBe(false);
  });
});
