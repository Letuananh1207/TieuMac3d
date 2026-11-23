/// Lớp học (R-LOP-2…6): khoá = **Bộ thủ** (mã 0 — `bo_thu.dart`) hoặc cấp HSK (1…6, 7 = "HSK 7–9"), buổi = bài giáo trình /
/// buổi bộ thủ, bài kiểm tra cuối khoá, chứng chỉ. **Một nguồn luật lưu +
/// thưởng** — bản TS chép ở `web/src/zones/lopHoc.ts` (chế độ thử trình duyệt R-LOP-7; test hai phía cùng ví dụ sổ
/// `docs/testing/quy_tac/LOP.md`). Dữ liệu từ / tên bài ở trang; ở đây chỉ mã bài `bai-NN`. Thuần Dart, không lưu (lưu:
/// `progress_store.dart`, khoá `lop-hoc.*`).
library;

import 'bo_thu.dart';

/// Các khoá theo thứ tự cột tab (R-LOP-2, V-261): Bộ thủ (0) · HSK 1…6 · HSK 7–9 (7, một khoá — chuẩn HSK 3.0).
const courseLevels = [boThuLevel, 1, 2, 3, 4, 5, 6, 7];

/// Bài của từng cấp có bài: (bài đầu, bài cuối) — `KHOA_PHAM_VI` ở web (giáo trình `zones/tuVung/bai.ts`).
const courseRanges = <int, (int, int)>{1: (1, 25), 2: (26, 50)};

/// Số câu bài kiểm tra · số câu đúng để đạt (R-LOP-4) · thưởng chứng chỉ (R-LOP-5, R-TIEN-2).
const examSize = 30;
const examPass = 24;
const certificateCoins = 50;

/// "Chứng chỉ HSK 1" · "Chứng chỉ Bộ thủ" · "Chứng chỉ HSK 7–9" (R-LOP-5, chữ Việt — R-HUD-4).
String certificateName(int level) => 'Chứng chỉ ${level == boThuLevel ? 'Bộ thủ' : level == 7 ? 'HSK 7–9' : 'HSK $level'}';

/// Mã đồ trang trí "Chứng chỉ HSK n" / Bộ thủ `chung-chi-0` (R-LOP-5) — tự có 1 cái khi đạt, treo ở gian trong; trùng `certDecorId` ở web `zones/decor.ts`.
String certificateDecor(int level) => 'chung-chi-$level';

/// Số cái đồ chứng chỉ theo khoá học [s]: mỗi cấp đã đạt 1 cái (R-LOP-5).
Map<String, int> certificateDecorCounts(CourseState s) => {
      for (final e in s.exams.entries)
        if (e.value.passed) certificateDecor(e.key): 1,
    };

/// Mã bài các buổi của khoá [level] theo thứ tự (Bộ thủ: `bo-01`…`bo-36`); chưa có bài → rỗng.
List<String> courseLessons(int level) {
  if (level == boThuLevel) return boThuSessions.keys.toList();
  final r = courseRanges[level];
  if (r == null) return const [];
  return [for (var i = r.$1; i <= r.$2; i++) 'bai-${i.toString().padLeft(2, '0')}'];
}

/// Khoá của bài [lesson] (`bai-07` → 1, `bo-03` → 0 Bộ thủ); lạ → −1.
int levelOfLesson(String lesson) {
  if (isBoThuLesson(lesson)) return boThuLevel;
  final m = RegExp(r'^bai-(\d+)$').firstMatch(lesson);
  if (m == null) return -1;
  final i = int.parse(m.group(1)!);
  for (final e in courseRanges.entries) {
    if (i >= e.value.$1 && i <= e.value.$2) return e.key;
  }
  return -1;
}

bool _hasLessons(int level) => level == boThuLevel || courseRanges.containsKey(level);

/// Kết quả thi một cấp (ngày = [vnDay]; −1 = chưa).
class ExamRecord {
  const ExamRecord({this.passDay = -1, this.best = 0, this.failDay = -1});

  /// ngày đạt (có chứng chỉ)
  final int passDay;

  /// điểm cao nhất (câu đúng / 30)
  final int best;

  /// ngày trượt gần nhất — thi lại từ ngày sau
  final int failDay;

  bool get passed => passDay >= 0;

  Map<String, Object?> toJson() => {'passDay': passDay, 'best': best, 'failDay': failDay};

  @override
  bool operator ==(Object other) => other is ExamRecord && other.passDay == passDay && other.best == best && other.failDay == failDay;

  @override
  int get hashCode => Object.hash(passDay, best, failDay);

  @override
  String toString() => 'ExamRecord($passDay, $best, $failDay)';
}

/// Khoá học đã lưu (R-LOP-6): cấp đã đăng ký + kết quả thi theo cấp.
class CourseState {
  const CourseState({this.registered = const [], this.exams = const {}});

  final List<int> registered;
  final Map<int, ExamRecord> exams;

  static const fresh = CourseState();

  ExamRecord exam(int level) => exams[level] ?? const ExamRecord();

  /// Từ `lop-hoc.dang-ky` (danh sách cấp) + `lop-hoc.thi` (map cấp → bản ghi); hỏng / lạ → bỏ.
  factory CourseState.fromJson(Object? registered, Object? exams) {
    final reg = registered is List ? ({for (final c in registered) if (c is int && _hasLessons(c)) c}.toList()..sort()) : <int>[];
    final ex = <int, ExamRecord>{};
    if (exams is Map) {
      for (final e in exams.entries) {
        final level = int.tryParse('${e.key}');
        final v = e.value;
        if (level == null || !_hasLessons(level) || v is! Map) continue;
        int n(Object? x, int d) => x is int ? x : d;
        ex[level] = ExamRecord(passDay: n(v['passDay'], -1), best: n(v['best'], 0).clamp(0, examSize), failDay: n(v['failDay'], -1));
      }
    }
    return CourseState(registered: reg, exams: ex);
  }

  /// Dạng cầu nối (`getCourse.course` — như `KhoaLuu` của web).
  Map<String, Object?> toJson() => {
        'registered': registered,
        'exams': {for (final e in exams.entries) '${e.key}': e.value.toJson()},
      };
}

/// Cấp đã đăng ký: đã lưu + cấp có bài đã học (người cũ — R-LOP-6).
Set<int> registeredLevels(CourseState s, List<String> lessons) => {...s.registered, ...lessons.map(levelOfLesson).where((c) => c >= 0)};

/// Học đủ buổi của cấp.
bool levelStudied(int level, List<String> lessons) => courseLessons(level).every(lessons.contains);

/// Lý do không làm được — `wire` là `reason` trên cầu nối `courseAct` (docs/bridge.md).
enum CourseError {
  bad('bad'),
  draft('bien-soan'),
  registered('da-dang-ky'),
  passed('dat'),
  notRegistered('chua-dang-ky'),
  notNext('chua-den'),
  notStudied('chua-xong'),
  notToday('chua-den-ngay');

  const CourseError(this.wire);
  final String wire;
}

sealed class CourseResult {
  const CourseResult();
}

/// Làm được: khoá mới; [lesson] = buổi mới học (người gọi ghi bài + từ, +10); [passed] = kết quả thi; [amount] = thưởng.
class CourseDone extends CourseResult {
  const CourseDone(this.state, {this.amount = 0, this.lesson, this.passed});

  final CourseState state;
  final int amount;
  final String? lesson;
  final bool? passed;
}

class CourseRefused extends CourseResult {
  const CourseRefused(this.error);

  final CourseError error;

  @override
  bool operator ==(Object other) => other is CourseRefused && other.error == error;

  @override
  int get hashCode => error.hashCode;

  @override
  String toString() => 'CourseRefused($error)';
}

/// Đăng ký cấp [level] (R-LOP-2): cấp nào có bài cũng được ngay, không cần chứng chỉ cấp dưới (V-261).
CourseResult registerLevel(CourseState s, List<String> lessons, int level) {
  if (!courseLevels.contains(level)) return const CourseRefused(CourseError.bad);
  if (!_hasLessons(level)) return const CourseRefused(CourseError.draft);
  if (s.exam(level).passed) return const CourseRefused(CourseError.passed);
  if (registeredLevels(s, lessons).contains(level)) return const CourseRefused(CourseError.registered);
  return CourseDone(CourseState(registered: [...s.registered, level]..sort(), exams: s.exams));
}

/// Học buổi [lesson] (R-LOP-3): cấp đã đăng ký (hoặc có chứng chỉ); buổi kế hoặc đã học. Buổi mới → `lesson` + [learnCoins].
CourseResult studySession(CourseState s, List<String> lessons, String lesson, int learnCoins) {
  final level = levelOfLesson(lesson);
  if (level < 0) return const CourseRefused(CourseError.bad);
  if (lessons.contains(lesson)) return CourseDone(s);
  final cert = s.exam(level).passed;
  if (!cert && !registeredLevels(s, lessons).contains(level)) return const CourseRefused(CourseError.notRegistered);
  final next = courseLessons(level).where((b) => !lessons.contains(b)).firstOrNull;
  if (!cert && next != lesson) return const CourseRefused(CourseError.notNext);
  return CourseDone(s, amount: learnCoins, lesson: lesson);
}

/// Nộp bài kiểm tra cấp [level] (R-LOP-4/5) ngày [today]: [correct] / [total] (= 30). Thi thường cần đăng ký + đủ buổi; [skip]
/// ("Thi ngay" — cầu nối `vuot`) thì không. Trượt → thi lại từ ngày sau; đạt → chứng chỉ + 50.
CourseResult submitExam(CourseState s, List<String> lessons, int level, int correct, int total, int today, {bool skip = false}) {
  if (!courseLevels.contains(level) || total != examSize || correct < 0 || correct > total) return const CourseRefused(CourseError.bad);
  if (!_hasLessons(level)) return const CourseRefused(CourseError.draft);
  final t = s.exam(level);
  if (t.passed) return const CourseRefused(CourseError.passed);
  if (!skip) {
    if (!registeredLevels(s, lessons).contains(level)) return const CourseRefused(CourseError.notRegistered);
    if (!levelStudied(level, lessons)) return const CourseRefused(CourseError.notStudied);
  }
  if (t.failDay >= today) return const CourseRefused(CourseError.notToday);
  final passed = correct >= examPass;
  final next = ExamRecord(passDay: passed ? today : -1, best: correct > t.best ? correct : t.best, failDay: passed ? t.failDay : today);
  return CourseDone(CourseState(registered: s.registered, exams: {...s.exams, level: next}), amount: passed ? certificateCoins : 0, passed: passed);
}

/// Một thao tác khoá học (docs/bridge.md `courseAct`): `dang-ky` ([level]) · `hoc-buoi` ([lesson]) · `thi` ([level], [correct],
/// [total], [skip]). Lạ / thiếu tham số → `bad`.
CourseResult courseAct(
  CourseState s,
  List<String> lessons,
  String act,
  int today, {
  int? level,
  String? lesson,
  int? correct,
  int? total,
  bool skip = false,
  required int learnCoins,
}) =>
    switch ((act, level, lesson)) {
      ('dang-ky', final l?, _) => registerLevel(s, lessons, l),
      ('hoc-buoi', _, final b?) => studySession(s, lessons, b, learnCoins),
      ('thi', final l?, _) when correct != null && total != null => submitExam(s, lessons, l, correct, total, today, skip: skip),
      _ => const CourseRefused(CourseError.bad),
    };
