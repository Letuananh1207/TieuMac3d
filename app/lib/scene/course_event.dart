/// Sự kiện lớp học qua cầu nối (docs/bridge.md `getCourse`, `courseAct`, `openCourse`) — R-LOP-2…6. Luật ở
/// `journey/course.dart`; dữ liệu từ / tên bài / đề kiểm tra do trang gửi (một nguồn ở web).
library;

import '../journey/course.dart';
import 'word_event.dart';

/// Sự kiện `getCourse` (payload rỗng)?
bool isGetCourse(List<dynamic> args) => args.isNotEmpty && args.first is Map && (args.first as Map)['type'] == 'getCourse';

/// Trả lời `getCourse`: khoá đã lưu + bài đã học + mã ngày giờ VN (thi lại — R-LOP-4).
Map<String, Object?> courseReply(CourseState s, List<String> lessons, int today) => {'course': s.toJson(), 'lessons': lessons, 'today': today};

/// Thao tác `courseAct`: `dang-ky` (+ `cap`) · `hoc-buoi` (+ `lesson`, `words`, `title`) · `thi` (+ `cap`, `correct`, `total`, `vuot`) ·
/// `tro` (+ `lesson`, `game` — R-VONG-1) · `thu-thach` (+ `lesson`, `correct`, `total`, `title` — R-VONG-2).
typedef CourseActArgs = ({String act, int? level, String? lesson, List<String>? words, String? title, int? correct, int? total, bool skip, String? game});

/// Sai dạng → `null` (trả `null`).
CourseActArgs? courseActArgs(List<dynamic> args) {
  if (args.isEmpty) return null;
  final e = args.first;
  if (e is! Map || e['type'] != 'courseAct') return null;
  final p = e['payload'];
  if (p is! Map || p['act'] is! String) return null;
  int? n(Object? v) => v is num && v == v.roundToDouble() ? v.toInt() : null;
  final words = p['words'], lesson = p['lesson'], title = p['title'], game = p['game'];
  return (
    act: p['act'] as String,
    level: n(p['cap']),
    lesson: lesson is String ? lesson : null,
    words: words is List ? [for (final w in words) if (w is String) w] : null,
    title: title is String ? title : null,
    correct: n(p['correct']),
    total: n(p['total']),
    skip: p['vuot'] == true,
    game: game is String ? game : null,
  );
}

/// Trả lời `courseAct`: được → khoá mới + thưởng (+ buổi mới / kết quả thi) + số dư; không → lý do + số dư.
Map<String, Object?> courseActReply(CourseResult r, int balance) => switch (r) {
      CourseDone(:final state, :final amount, :final lesson, :final passed, :final stamp) => {
          'ok': true,
          'course': state.toJson(),
          'amount': amount,
          'lesson': ?lesson,
          'passed': ?passed,
          'stamp': ?stamp,
          'balance': balance,
        },
      CourseRefused(:final error) => {'ok': false, 'reason': error.wire, 'balance': balance},
    };

/// Một buổi trong lộ trình (`openCourse.sessions`).
typedef CourseSession = ({String id, String title, int index, int total, List<Word> words});

/// Một câu bài kiểm tra (`openCourse.exam.questions` — dạng `CauThi` của web, R-TU-2).
typedef ExamQuestion = ({Word word, String kind, List<String> options, int answer});

/// JS nhờ mở màn lớp học (`openCourse`): chọn cấp (C1) · lộ trình (C2) · bài kiểm tra (C4). Màn chờ thiết kế (V-231).
class OpenCourseRequest {
  const OpenCourseRequest({
    required this.view,
    this.level,
    this.region,
    this.levels = const [],
    this.sessions = const [],
    this.examLevel,
    this.skip = false,
    this.questions = const [],
  });

  /// `chon-cap` | `lo-trinh` | `thi`
  final String view;
  final int? level;
  final String? region;

  /// các cấp như trang tính (`CapView` — trạng thái, số buổi, buổi kế…) — dạng thô, màn đọc
  final List<Map<String, Object?>> levels;
  final List<CourseSession> sessions;

  /// bài kiểm tra: cấp · "Thi ngay" (`vuot`) · 30 câu
  final int? examLevel;
  final bool skip;
  final List<ExamQuestion> questions;

  static const views = ['chon-cap', 'lo-trinh', 'thi'];

  /// Sai dạng / `thi` không có đủ 30 câu → `null` (Flutter trả `false`).
  static OpenCourseRequest? parse(List<dynamic> args) {
    if (args.isEmpty) return null;
    final e = args.first;
    if (e is! Map || e['type'] != 'openCourse') return null;
    final p = e['payload'];
    if (p is! Map || !views.contains(p['view'])) return null;
    int? n(Object? v) => v is num ? v.toInt() : null;
    final levels = p['levels'], sessions = p['sessions'], exam = p['exam'];
    final ss = <CourseSession>[
      if (sessions is List)
        for (final s in sessions)
          if (s is Map && s['id'] is String && s['title'] is String)
            (id: s['id'] as String, title: s['title'] as String, index: n(s['index']) ?? 1, total: n(s['total']) ?? 1, words: parseWords(s['words'])),
    ];
    final qs = <ExamQuestion>[
      if (exam is Map && exam['questions'] is List)
        for (final q in exam['questions'] as List)
          if (q is Map && parseWord(q['word']) != null && q['kind'] is String && q['options'] is List && n(q['answer']) != null)
            (
              word: parseWord(q['word'])!,
              kind: q['kind'] as String,
              options: [for (final o in q['options'] as List) if (o is String) o],
              answer: n(q['answer'])!,
            ),
    ];
    if (p['view'] == 'thi' && qs.length != examSize) return null;
    return OpenCourseRequest(
      view: p['view'] as String,
      level: n(p['cap']),
      region: p['region'] is String ? p['region'] as String : null,
      levels: [if (levels is List) for (final l in levels) if (l is Map) l.cast<String, Object?>()],
      sessions: ss,
      examLevel: exam is Map ? n(exam['cap']) : null,
      skip: exam is Map && exam['vuot'] == true,
      questions: qs,
    );
  }
}
