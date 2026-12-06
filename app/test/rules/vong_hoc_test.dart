import 'package:flutter_test/flutter_test.dart';
import 'package:hoc_xa_3d/journey/course.dart';
import 'package:hoc_xa_3d/journey/progress_store.dart';
import 'package:hoc_xa_3d/journey/wallet.dart';
import 'package:shared_preferences/shared_preferences.dart';

/// Vòng học theo vùng — ví dụ sổ `docs/testing/quy_tac/VONG.md`, cùng ví dụ `web/src/zones/vongHoc.test.ts`.
const day = 20406;
const k1 = CourseState(registered: [1]);

CourseDone done(CourseResult r) => r is CourseDone ? r : throw StateError('$r');
CourseResult tro(CourseState s, List<String> l, String b, String g) => courseAct(s, l, 'tro', day, lesson: b, game: g, learnCoins: learnCoins);
CourseResult thuThach(CourseState s, List<String> l, String b, int correct, {int total = 10}) =>
    courseAct(s, l, 'thu-thach', day, lesson: b, correct: correct, total: total, learnCoins: learnCoins);

void main() {
  test('R-VONG-1: bước của bài — giảng → 2 trò (≥ 1 ván mỗi trò, sao bao nhiêu cũng được) → thử thách → xong; bài kế mở khi đạt', () {
    expect(loopGames, ['mang-gio', 'gio-truc']);
    expect(hasLoop(1) && hasLoop(2) && !hasLoop(0) && !hasLoop(4), isTrue);
    expect(loopStep(k1, [], 'h1-01'), 'giang');
    // nghe giảng bài 1 (+10 — R-LOP-3)
    final g = done(studySession(k1, [], 'h1-01', learnCoins));
    expect((g.lesson, g.amount), ('h1-01', 10));
    final l = ['h1-01'];
    expect(loopStep(k1, l, 'h1-01'), 'tro');
    // trò khi chưa nghe giảng → chưa đến
    expect(tro(k1, [], 'h1-01', 'mang-gio'), const CourseRefused(CourseError.notNext));
    expect(tro(k1, l, 'h1-01', 'cau-ca'), const CourseRefused(CourseError.bad));
    final s1 = done(tro(k1, l, 'h1-01', 'mang-gio')).state;
    expect(loopStep(s1, l, 'h1-01'), 'tro');
    // trò 2 chưa chơi → thử thách khoá
    expect(thuThach(s1, l, 'h1-01', 10), const CourseRefused(CourseError.notStudied));
    final s2 = done(tro(s1, l, 'h1-01', 'gio-truc')).state;
    expect(s2.played, {
      'h1-01': ['mang-gio', 'gio-truc'],
    });
    expect(identical(done(tro(s2, l, 'h1-01', 'gio-truc')).state, s2), isTrue); // chơi lại: không đổi
    expect(loopStep(s2, l, 'h1-01'), 'thu-thach');
    // bài 2 chưa mở khi bài 1 chưa đạt thử thách
    expect(studySession(s2, l, 'h1-02', learnCoins), const CourseRefused(CourseError.notNext));
    final s3 = done(thuThach(s2, l, 'h1-01', 8)).state;
    expect(loopStep(s3, l, 'h1-01'), 'xong');
    expect(nextLesson(s3, l, 1), 'h1-02');
    expect(done(studySession(s3, l, 'h1-02', learnCoins)).lesson, 'h1-02');
  });

  test('R-VONG-2: thử thách 10 câu, đạt ≥ 8; trượt → không đổi, làm lại ngay; sai dạng → bad; chưa nghe giảng → chưa đến', () {
    const s = CourseState(registered: [1], played: {
      'h1-03': ['mang-gio', 'gio-truc'],
    });
    final l = ['h1-01', 'h1-02', 'h1-03'];
    final truot = done(thuThach(s, l, 'h1-03', 7));
    expect((truot.passed, truot.amount, truot.stamp), (false, 0, null));
    expect(truot.state.stamps, isEmpty);
    expect(done(thuThach(truot.state, l, 'h1-03', 8)).passed, isTrue); // làm lại ngay cùng ngày
    expect(thuThach(s, l, 'h1-03', 11, total: 12), const CourseRefused(CourseError.bad));
    expect(thuThach(s, l, 'h1-03', -1), const CourseRefused(CourseError.bad));
    expect(thuThach(s, l, 'bai-03', 9), const CourseRefused(CourseError.bad));
    expect(thuThach(s, l, 'h1-04', 9), const CourseRefused(CourseError.notNext));
    expect((challengeSize, challengePass), (10, 8));
  });

  test('R-VONG-3: đạt lần đầu → 1 dấu ấn + 10 Văn; đạt lại → không thưởng lần hai', () {
    const s = CourseState(registered: [1], played: {
      'h1-01': ['mang-gio', 'gio-truc'],
    });
    final r = done(thuThach(s, ['h1-01'], 'h1-01', 9));
    expect((r.passed, r.amount, r.stamp), (true, challengeCoins, 'h1-01'));
    expect(r.state.stamps, ['h1-01']);
    final lai = done(thuThach(r.state, ['h1-01'], 'h1-01', 10));
    expect((lai.passed, lai.amount, lai.stamp), (true, 0, null));
    expect(lai.state.stamps, ['h1-01']);
    expect(rewardLabel(challengeReward('Chào hỏi, lễ phép', 10)), '+10 · Thử thách Chào hỏi, lễ phép');
  });

  test('R-VONG-1, R-LOP-4: thi lên cấp thường cần mọi bài có dấu ấn; chứng chỉ cũ → mọi bài mở', () {
    final all = courseLessons(1);
    expect(levelStudied(1, all), isFalse);
    expect(levelStudied(1, const [], all), isTrue);
    const cert = CourseState(exams: {1: ExamRecord(passDay: 100, best: 26)});
    expect(done(studySession(cert, [], 'h1-30', learnCoins)).lesson, 'h1-30');
  });

  test('R-VONG-6: lưu vong-hoc.dau-an / vong-hoc.tro, giữ qua mở lại; thưởng thử thách; bài cũ → đã đăng ký; dữ liệu hỏng bỏ', () async {
    SharedPreferences.setMockInitialValues({'tu-vung.bai': '{"bai-01":1,"bai-02":1}', 'tien.so-du': 0});
    DateTime clock() => DateTime.utc(2026, 12, 6, 3);
    var store = await ProgressStore.open(clock: clock);
    expect(registeredLevels(store.course, store.courseLessons), {1});
    expect(nextLesson(store.course, store.courseLessons, 1), 'h1-01'); // bài mới không tự xong
    expect(await store.courseAct('hoc-buoi', lesson: 'h1-01', words: ['对不起', '没关系'], title: 'Chào hỏi, lễ phép'), isA<CourseDone>());
    expect(await store.courseAct('tro', lesson: 'h1-01', game: 'mang-gio'), isA<CourseDone>());
    expect(await store.courseAct('tro', lesson: 'h1-01', game: 'gio-truc'), isA<CourseDone>());
    store.takeRewards();
    final r = await store.courseAct('thu-thach', lesson: 'h1-01', correct: 9, total: 10, title: 'Chào hỏi, lễ phép');
    expect((r as CourseDone).stamp, 'h1-01');
    expect(store.coins, 20);
    expect(store.takeRewards(), [const Reward(RewardKind.challenge, 10, title: 'Chào hỏi, lễ phép')]);
    store = await ProgressStore.open(clock: clock);
    expect(store.course.stamps, ['h1-01']);
    expect(store.course.played['h1-01'], ['mang-gio', 'gio-truc']);
    final prefs = await SharedPreferences.getInstance();
    expect(prefs.getString('vong-hoc.dau-an'), '["h1-01"]');
    // hỏng / lạ → bỏ
    final dirty = CourseState.fromJson(null, null, ['h1-01', 'h1-99', 'bai-01', 3, 'h1-01'], {
      'h1-02': ['mang-gio', 'cau-ca', 'mang-gio'],
      'h9-01': ['mang-gio'],
      'h1-03': 'x',
    });
    expect(dirty.stamps, ['h1-01']);
    expect(dirty.played, {
      'h1-02': ['mang-gio'],
    });
  });
}
