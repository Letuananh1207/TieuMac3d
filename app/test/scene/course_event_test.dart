import 'package:flutter_test/flutter_test.dart';
import 'package:hoc_xa_3d/journey/course.dart';
import 'package:hoc_xa_3d/scene/course_event.dart';

Map<String, Object?> word(String id) => {'id': id, 'han': id, 'pinyin': 'nǐ', 'meaning': 'bạn', 'cap': 1, 'bai': 'bai-01'};

void main() {
  test('R-LOP-6: getCourse / courseAct — dạng hai phía (docs/bridge.md)', () {
    expect(isGetCourse([
      {'type': 'getCourse', 'payload': <String, Object?>{}},
    ]), isTrue);
    const s = CourseState(registered: [1], exams: {1: ExamRecord(best: 20, failDay: 9)});
    expect(courseReply(s, ['bai-01'], 10), {
      'course': {
        'registered': [1],
        'exams': {
          '1': {'passDay': -1, 'best': 20, 'failDay': 9},
        },
        'stamps': <String>[],
        'played': <String, List<String>>{},
      },
      'lessons': ['bai-01'],
      'today': 10,
    });
    final a = courseActArgs([
      {
        'type': 'courseAct',
        'payload': {'act': 'thi', 'cap': 1, 'correct': 25, 'total': 30, 'vuot': true},
      },
    ])!;
    expect((a.act, a.level, a.correct, a.total, a.skip), ('thi', 1, 25, 30, true));
    final b = courseActArgs([
      {
        'type': 'courseAct',
        'payload': {
          'act': 'hoc-buoi',
          'lesson': 'bai-01',
          'words': ['你', 3],
          'title': 'Chào hỏi',
        },
      },
    ])!;
    expect((b.lesson, b.title), ('bai-01', 'Chào hỏi'));
    expect(b.words, ['你']);
    expect(courseActArgs([
      {'type': 'courseAct', 'payload': <String, Object?>{}},
    ]), isNull);
    expect(courseActReply(const CourseDone(s, amount: 50, passed: true), 70), {
      'ok': true,
      'course': s.toJson(),
      'amount': 50,
      'passed': true,
      'balance': 70,
    });
    expect(courseActReply(const CourseRefused(CourseError.notToday), 3), {'ok': false, 'reason': 'chua-den-ngay', 'balance': 3});
  });

  test('R-VONG-1/2: courseAct tro / thu-thach — dạng hai phía (docs/bridge.md)', () {
    final t = courseActArgs([
      {
        'type': 'courseAct',
        'payload': {'act': 'tro', 'lesson': 'h1-03', 'game': 'mang-gio'},
      },
    ])!;
    expect((t.act, t.lesson, t.game), ('tro', 'h1-03', 'mang-gio'));
    final c = courseActArgs([
      {
        'type': 'courseAct',
        'payload': {'act': 'thu-thach', 'lesson': 'h1-03', 'correct': 8, 'total': 10, 'title': 'Người quanh ta 2'},
      },
    ])!;
    expect((c.act, c.lesson, c.correct, c.total, c.title), ('thu-thach', 'h1-03', 8, 10, 'Người quanh ta 2'));
    const s = CourseState(registered: [1], stamps: ['h1-03'], played: {
      'h1-03': ['mang-gio', 'gio-truc'],
    });
    expect(courseActReply(const CourseDone(s, amount: 10, passed: true, stamp: 'h1-03'), 30), {
      'ok': true,
      'course': s.toJson(),
      'amount': 10,
      'passed': true,
      'stamp': 'h1-03',
      'balance': 30,
    });
    expect(s.toJson()['stamps'], ['h1-03']);
    expect(s.toJson()['played'], {
      'h1-03': ['mang-gio', 'gio-truc'],
    });
  });

  test('R-LOP-4: openCourse — bài kiểm tra cần đủ 30 câu', () {
    Map<String, Object?> q(int i) => {
          'word': word('你$i'),
          'kind': 'chu-nghia',
          'options': ['a', 'b', 'c', 'd'],
          'answer': 1,
        };
    final ok = OpenCourseRequest.parse([
      {
        'type': 'openCourse',
        'payload': {
          'view': 'thi',
          'cap': 1,
          'levels': [
            {'cap': 1, 'status': 'cho-thi'},
          ],
          'exam': {
            'cap': 1,
            'vuot': false,
            'questions': [for (var i = 0; i < 30; i++) q(i)],
          },
        },
      },
    ])!;
    expect((ok.view, ok.examLevel, ok.skip, ok.questions.length, ok.levels.single['status']), ('thi', 1, false, 30, 'cho-thi'));
    expect(
      OpenCourseRequest.parse([
        {
          'type': 'openCourse',
          'payload': {
            'view': 'thi',
            'exam': {
              'cap': 1,
              'questions': [q(0)],
            },
          },
        },
      ]),
      isNull,
    );
    final route = OpenCourseRequest.parse([
      {
        'type': 'openCourse',
        'payload': {
          'view': 'lo-trinh',
          'cap': 1,
          'sessions': [
            {
              'id': 'bai-01',
              'title': 'Chào hỏi',
              'index': 1,
              'total': 25,
              'words': [word('你')],
            },
          ],
        },
      },
    ])!;
    expect((route.sessions.single.title, route.sessions.single.words.single.id), ('Chào hỏi', '你'));
    expect(OpenCourseRequest.parse([
      {
        'type': 'openCourse',
        'payload': {'view': 'x'},
      },
    ]), isNull);
  });
}
