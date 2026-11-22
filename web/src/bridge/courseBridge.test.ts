import { describe, expect, test } from 'vitest';
import { buoiCua, courseState, freshKhoa } from '../zones/lopHoc';
import { examQuestions } from '../zones/lopHocThi';
import { coursePayload, parseCourseSnapshot } from './courseBridge';

describe('R-LOP-6: cầu nối lớp học (docs/bridge.md)', () => {
  test('getCourse: khoá + bài đã học + ngày; sai dạng → null', () => {
    expect(parseCourseSnapshot({ course: { registered: [1], exams: {} }, lessons: ['bai-01', 3], today: 20406 })).toEqual({
      khoa: { registered: [1], exams: {} },
      lessons: ['bai-01'],
      today: 20406,
    });
    expect(parseCourseSnapshot({ course: {} })).toBeNull();
    expect(parseCourseSnapshot(null)).toBeNull();
  });

  test('openCourse: cấp (buổi kế = mã bài), 25 buổi kèm từ, đề 30 câu', () => {
    const levels = courseState(freshKhoa(), [], 20406);
    const p = coursePayload('lo-trinh', levels, { cap: 1, sessions: buoiCua(1) });
    expect(p).toMatchObject({ view: 'lo-trinh', teacher: 'Mặc Ông', cap: 1 });
    const l = p.levels as Record<string, unknown>[];
    expect(l).toHaveLength(6);
    expect(l[0]).toMatchObject({ cap: 1, status: 'mo', next: 'bai-01', total: 25 });
    const s = p.sessions as { id: string; index: number; total: number; words: unknown[] }[];
    expect(s).toHaveLength(25);
    expect(s[0]).toMatchObject({ id: 'bai-01', title: 'Chào hỏi', index: 1, total: 25 });
    expect(s[0].words).toHaveLength(6);
    const t = coursePayload('thi', levels, { cap: 1, exam: { cap: 1, vuot: true, questions: examQuestions(1, 1) } });
    expect((t.exam as { questions: unknown[] }).questions).toHaveLength(30);
    expect(JSON.parse(JSON.stringify(t))).toEqual(t); // gửi được qua cầu nối
  });
});
