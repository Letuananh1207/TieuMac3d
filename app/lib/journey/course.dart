/// Lớp học (R-LOP-2…6): khoá = **Bộ thủ** (mã 0 — `bo_thu.dart`) hoặc cấp HSK (1…6, 7 = "HSK 7–9"), buổi = bài giáo trình /
/// buổi bộ thủ, bài kiểm tra cuối khoá, chứng chỉ. **Vòng học** của thầy vùng (R-VONG-1…6, V-353 — HSK 1–2 của Lão Trúc ở Học Đường — V-360):
/// mỗi bài nghe giảng → 2 trò → thử thách 10 câu, dấu ấn. **Một nguồn luật lưu +
/// thưởng** — bản TS chép ở `web/src/zones/lopHoc.ts` (chế độ thử trình duyệt R-LOP-7; test hai phía cùng ví dụ sổ
/// `docs/testing/quy_tac/LOP.md`). Dữ liệu từ / tên bài ở trang; ở đây chỉ mã bài `bai-NN`. Thuần Dart, không lưu (lưu:
/// `progress_store.dart`, khoá `lop-hoc.*`).
library;

import 'bo_thu.dart';

/// Các khoá theo thứ tự cột tab (R-LOP-2, V-261): Bộ thủ (0) · HSK 1…6 · HSK 7–9 (7, một khoá — chuẩn HSK 3.0).
const courseLevels = [boThuLevel, 1, 2, 3, 4, 5, 6, 7];

/// Số bài của từng cấp có **vòng học** (giáo trình HSK 3.0 tự soạn `zones/giaoTrinh/hsk12.ts` — R-TU-1, R-VONG-1): mã bài
/// `h<cấp>-NN` — `KHOA_SO_BAI` ở web.
const courseLessonCounts = <int, int>{1: 40, 2: 64};

/// Bài giáo trình cũ (trước V-353, `bai-NN`): chỉ để coi cấp **đã đăng ký** với người học cũ (R-LOP-6, R-VONG-6).
const legacyRanges = <int, (int, int)>{1: (1, 25), 2: (26, 50)};

/// Hai trò của vòng học (R-TRO-20): trò 1 ghép đôi · trò 2 nghe → chữ — `VONG_TRO` ở web.
const loopGames = ['mang-gio', 'gio-truc'];

/// Thử thách cuối bài (R-VONG-2/3): số câu · số câu đúng để đạt · thưởng lần đầu.
const challengeSize = 10;
const challengePass = 8;
const challengeCoins = 10;

/// Cấp [level] học theo vòng học (R-VONG-1).
bool hasLoop(int level) => courseLessonCounts.containsKey(level);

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
  final n = courseLessonCounts[level];
  if (n == null) return const [];
  return [for (var i = 1; i <= n; i++) 'h$level-${i.toString().padLeft(2, '0')}'];
}

/// Khoá của bài [lesson] (`h1-07` → 1, `bo-03` → 0 Bộ thủ, bài cũ `bai-07` → 1 — R-VONG-6); lạ → −1.
int levelOfLesson(String lesson) {
  if (isBoThuLesson(lesson)) return boThuLevel;
  final h = RegExp(r'^h(\d)-(\d{2})$').firstMatch(lesson);
  if (h != null) {
    final level = int.parse(h.group(1)!), i = int.parse(h.group(2)!);
    final n = courseLessonCounts[level];
    return n != null && i >= 1 && i <= n ? level : -1;
  }
  final m = RegExp(r'^bai-(\d+)$').firstMatch(lesson);
  if (m == null) return -1;
  final i = int.parse(m.group(1)!);
  for (final e in legacyRanges.entries) {
    if (i >= e.value.$1 && i <= e.value.$2) return e.key;
  }
  return -1;
}

bool _hasLessons(int level) => level == boThuLevel || courseLessonCounts.containsKey(level);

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

/// Khoá học đã lưu (R-LOP-6): cấp đã đăng ký + kết quả thi theo cấp + vòng học (R-VONG-6): [stamps] = bài đã có dấu ấn (đạt
/// thử thách), [played] = bài → trò đã chơi ≥ 1 ván.
class CourseState {
  const CourseState({this.registered = const [], this.exams = const {}, this.stamps = const [], this.played = const {}});

  final List<int> registered;
  final Map<int, ExamRecord> exams;
  final List<String> stamps;
  final Map<String, List<String>> played;

  CourseState copyWith({List<String>? stamps, Map<String, List<String>>? played, List<int>? registered, Map<int, ExamRecord>? exams}) =>
      CourseState(registered: registered ?? this.registered, exams: exams ?? this.exams, stamps: stamps ?? this.stamps, played: played ?? this.played);

  static const fresh = CourseState();

  ExamRecord exam(int level) => exams[level] ?? const ExamRecord();

  /// Từ `lop-hoc.dang-ky` (danh sách cấp) + `lop-hoc.thi` (map cấp → bản ghi); hỏng / lạ → bỏ.
  factory CourseState.fromJson(Object? registered, Object? exams, [Object? stamps, Object? played]) {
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
    bool loopLesson(Object? b) => b is String && hasLoop(levelOfLesson(b)) && b.startsWith('h');
    final st = stamps is List ? {for (final b in stamps) if (loopLesson(b)) b as String}.toList() : <String>[];
    final pl = <String, List<String>>{};
    if (played is Map) {
      for (final e in played.entries) {
        final v = e.value;
        if (!loopLesson(e.key) || v is! List) continue;
        final g = {for (final x in v) if (loopGames.contains(x)) x as String}.toList();
        if (g.isNotEmpty) pl[e.key as String] = g;
      }
    }
    return CourseState(registered: reg, exams: ex, stamps: st, played: pl);
  }

  /// Dạng cầu nối (`getCourse.course` — như `KhoaLuu` của web).
  Map<String, Object?> toJson() => {
        'registered': registered,
        'exams': {for (final e in exams.entries) '${e.key}': e.value.toJson()},
        'stamps': stamps,
        'played': played,
      };
}

/// Cấp đã đăng ký: đã lưu + cấp có bài đã học (người cũ — R-LOP-6).
Set<int> registeredLevels(CourseState s, List<String> lessons) => {...s.registered, ...lessons.map(levelOfLesson).where((c) => c >= 0)};

/// Học đủ buổi của cấp; cấp có vòng học: mọi bài có dấu ấn (R-VONG-1, R-LOP-4).
bool levelStudied(int level, List<String> lessons, [List<String> stamps = const []]) =>
    courseLessons(level).every(hasLoop(level) ? stamps.contains : lessons.contains);

/// Bước của bài [lesson] trong vòng học (R-VONG-1): `giang` chưa nghe giảng · `tro` chưa chơi đủ 2 trò · `thu-thach` · `xong` có dấu ấn.
String loopStep(CourseState s, List<String> lessons, String lesson) {
  if (s.stamps.contains(lesson)) return 'xong';
  if (!lessons.contains(lesson)) return 'giang';
  final g = s.played[lesson] ?? const [];
  return loopGames.every(g.contains) ? 'thu-thach' : 'tro';
}

/// Bài kế của cấp: cấp có vòng học → bài chưa có dấu ấn đầu tiên; khác → buổi chưa học đầu tiên; hết → `null`.
String? nextLesson(CourseState s, List<String> lessons, int level) =>
    courseLessons(level).where((b) => !(hasLoop(level) ? s.stamps.contains(b) : lessons.contains(b))).firstOrNull;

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

/// Làm được: khoá mới; [lesson] = buổi mới học (người gọi ghi bài + từ, +10); [passed] = kết quả thi / thử thách; [amount] =
/// thưởng; [stamp] = bài vừa có dấu ấn (thử thách đạt lần đầu — R-VONG-3).
class CourseDone extends CourseResult {
  const CourseDone(this.state, {this.amount = 0, this.lesson, this.passed, this.stamp});

  final CourseState state;
  final int amount;
  final String? lesson;
  final bool? passed;
  final String? stamp;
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
  return CourseDone(s.copyWith(registered: [...s.registered, level]..sort()));
}

/// Học buổi [lesson] (R-LOP-3): cấp đã đăng ký (hoặc có chứng chỉ); buổi kế hoặc đã học. Buổi mới → `lesson` + [learnCoins].
CourseResult studySession(CourseState s, List<String> lessons, String lesson, int learnCoins) {
  final level = levelOfLesson(lesson);
  if (level < 0 || !courseLessons(level).contains(lesson)) return const CourseRefused(CourseError.bad);
  if (lessons.contains(lesson)) return CourseDone(s);
  final cert = s.exam(level).passed;
  if (!cert && !registeredLevels(s, lessons).contains(level)) return const CourseRefused(CourseError.notRegistered);
  if (!cert && nextLesson(s, lessons, level) != lesson) return const CourseRefused(CourseError.notNext);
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
    if (!levelStudied(level, lessons, s.stamps)) return const CourseRefused(CourseError.notStudied);
  }
  if (t.failDay >= today) return const CourseRefused(CourseError.notToday);
  final passed = correct >= examPass;
  final next = ExamRecord(passDay: passed ? today : -1, best: correct > t.best ? correct : t.best, failDay: passed ? t.failDay : today);
  return CourseDone(s.copyWith(exams: {...s.exams, level: next}), amount: passed ? certificateCoins : 0, passed: passed);
}

/// Bài [lesson] thuộc vòng học (mã `hN-NN` của cấp có vòng học).
bool _loopLesson(String lesson) {
  final level = levelOfLesson(lesson);
  return hasLoop(level) && courseLessons(level).contains(lesson);
}

/// Hết một ván trò [game] của bài [lesson] (R-VONG-1, R-TRO-20): ghi trò đã chơi (sao bao nhiêu cũng được). Bài chưa nghe giảng → `chua-den`.
CourseResult playLoopGame(CourseState s, List<String> lessons, String lesson, String game) {
  if (!_loopLesson(lesson) || !loopGames.contains(game)) return const CourseRefused(CourseError.bad);
  if (!lessons.contains(lesson)) return const CourseRefused(CourseError.notNext);
  final g = s.played[lesson] ?? const <String>[];
  if (g.contains(game)) return CourseDone(s);
  return CourseDone(s.copyWith(played: {...s.played, lesson: [...g, game]}));
}

/// Nộp thử thách bài [lesson] (R-VONG-2/3): [correct] / [total] (= 10), đạt ≥ 8. Đạt lần đầu → dấu ấn + 10; đã có dấu ấn → chấm,
/// không thưởng; trượt → không đổi (làm lại ngay, không lưu từ sai — V-206). Chưa nghe giảng → `chua-den`; chưa đủ 2 trò → `chua-xong`.
CourseResult submitChallenge(CourseState s, List<String> lessons, String lesson, int correct, int total) {
  if (!_loopLesson(lesson) || total != challengeSize || correct < 0 || correct > total) return const CourseRefused(CourseError.bad);
  final passed = correct >= challengePass;
  final step = loopStep(s, lessons, lesson);
  if (step == 'xong') return CourseDone(s, passed: passed);
  if (step == 'giang') return const CourseRefused(CourseError.notNext);
  if (step == 'tro') return const CourseRefused(CourseError.notStudied);
  if (!passed) return CourseDone(s, passed: false);
  return CourseDone(s.copyWith(stamps: [...s.stamps, lesson]), amount: challengeCoins, passed: true, stamp: lesson);
}

/// Một thao tác khoá học (docs/bridge.md `courseAct`): `dang-ky` ([level]) · `hoc-buoi` ([lesson]) · `thi` ([level], [correct],
/// [total], [skip]) · `tro` ([lesson], [game] — R-VONG-1) · `thu-thach` ([lesson], [correct], [total] — R-VONG-2). Lạ / thiếu tham số → `bad`.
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
  String? game,
  required int learnCoins,
}) =>
    switch ((act, level, lesson)) {
      ('dang-ky', final l?, _) => registerLevel(s, lessons, l),
      ('hoc-buoi', _, final b?) => studySession(s, lessons, b, learnCoins),
      ('thi', final l?, _) when correct != null && total != null => submitExam(s, lessons, l, correct, total, today, skip: skip),
      ('tro', _, final b?) when game != null => playLoopGame(s, lessons, b, game),
      ('thu-thach', _, final b?) when correct != null && total != null => submitChallenge(s, lessons, b, correct, total),
      _ => const CourseRefused(CourseError.bad),
    };
