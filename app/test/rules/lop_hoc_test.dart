import 'dart:io';

import 'package:flutter_test/flutter_test.dart';
import 'package:hoc_xa_3d/journey/course.dart';
import 'package:hoc_xa_3d/journey/progress_store.dart';
import 'package:hoc_xa_3d/journey/wallet.dart';
import 'package:shared_preferences/shared_preferences.dart';

/// Cùng ví dụ sổ `docs/testing/quy_tac/LOP.md` với `web/src/zones/lopHoc.test.ts`.
const day = 20406;
List<String> lessons(int from, int to) => [for (var i = from; i <= to; i++) 'bai-${i.toString().padLeft(2, '0')}'];
final all1 = lessons(1, 25);
const k1 = CourseState(registered: [1]);

CourseDone done(CourseResult r) => r is CourseDone ? r : throw StateError('$r');
CourseResult exam(CourseState s, List<String> l, int correct, {int today = day, bool skip = false, int level = 1}) =>
    courseAct(s, l, 'thi', today, level: level, correct: correct, total: 30, skip: skip, learnCoins: learnCoins);

void main() {
  test('R-LOP-3: buổi = bài — HSK 1 bài 01–25, HSK 2 bài 26–50; khớp KHOA_PHAM_VI của web', () {
    expect(courseLessons(1), all1);
    expect(courseLessons(2).first, 'bai-26');
    expect(courseLessons(2), hasLength(25));
    expect(courseLessons(3), isEmpty);
    expect(levelOfLesson('bai-07'), 1);
    expect(levelOfLesson('bai-50'), 2);
    expect(levelOfLesson('bai-51'), 0);
    final src = File('../web/src/zones/lopHoc.ts').readAsStringSync();
    expect(src, contains('KHOA_PHAM_VI: Readonly<Record<number, readonly [number, number]>> = { 1: [1, 25], 2: [26, 50] }'));
  });

  test('R-LOP-2: không khoá cấp — cấp có bài đăng ký được ngay, nhiều cấp cùng lúc; HSK 3–6 đang biên soạn; đăng ký một lần', () {
    expect(done(registerLevel(CourseState.fresh, [], 2)).state.registered, [2]);
    expect(registerLevel(CourseState.fresh, [], 3), const CourseRefused(CourseError.draft));
    expect(registerLevel(CourseState.fresh, [], 9), const CourseRefused(CourseError.bad));
    final s = done(registerLevel(CourseState.fresh, [], 1)).state;
    expect(s.registered, [1]);
    expect(registerLevel(s, [], 1), const CourseRefused(CourseError.registered));
    expect(done(registerLevel(s, [], 2)).state.registered, [1, 2]);
    const cert = CourseState(exams: {1: ExamRecord(passDay: day, best: 26)});
    expect(registerLevel(cert, [], 1), const CourseRefused(CourseError.passed));
  });

  test('R-LOP-3: chỉ buổi kế hoặc buổi đã học; phải đăng ký; không giới hạn buổi mỗi ngày', () {
    expect(studySession(CourseState.fresh, [], 'bai-01', 10), const CourseRefused(CourseError.notRegistered));
    expect(studySession(k1, [], 'bai-05', 10), const CourseRefused(CourseError.notNext));
    final l = <String>[];
    for (final id in lessons(1, 10)) {
      final r = done(studySession(k1, l, id, 10));
      expect((r.lesson, r.amount), (id, 10));
      l.add(id);
    }
    final again = done(studySession(k1, l, 'bai-01', 10));
    expect((again.lesson, again.amount), (null, 0));
    // có chứng chỉ (thi ngay) → mọi buổi mở
    const cert = CourseState(exams: {1: ExamRecord(passDay: day, best: 28)});
    expect(done(studySession(cert, [], 'bai-12', 10)).lesson, 'bai-12');
  });

  test('R-LOP-4: thi thường cần đủ 25 buổi; đạt ≥ 24 / 30; sai dạng → không', () {
    expect(exam(k1, lessons(1, 24), 30), const CourseRefused(CourseError.notStudied));
    expect(exam(CourseState.fresh, [], 30), const CourseRefused(CourseError.notRegistered));
    expect(done(exam(k1, all1, 24)).passed, isTrue);
    expect(done(exam(k1, all1, 23)).passed, isFalse);
    expect(courseAct(k1, all1, 'thi', day, level: 1, correct: 20, total: 20, learnCoins: 10), const CourseRefused(CourseError.bad));
    expect(courseAct(k1, all1, 'thi', day, level: 1, learnCoins: 10), const CourseRefused(CourseError.bad));
  });

  test('R-LOP-4: trượt → thi lại từ ngày hôm sau (giờ VN); ghi điểm cao nhất', () {
    final s = done(exam(k1, all1, 23)).state;
    expect(s.exam(1), const ExamRecord(best: 23, failDay: day));
    expect(exam(s, all1, 30), const CourseRefused(CourseError.notToday));
    final s2 = done(exam(s, all1, 20, today: day + 1)).state;
    expect(s2.exam(1).best, 23);
    expect(done(exam(s2, all1, 25, today: day + 2)).passed, isTrue);
  });

  test('R-LOP-4: "Thi ngay" — không cần đăng ký / học đủ buổi, cấp nào có bài cũng được', () {
    final r = done(exam(CourseState.fresh, [], 27, skip: true, level: 2));
    expect((r.passed, r.amount), (true, 50));
    expect(r.state.exam(2).passed, isTrue);
    expect(r.state.exam(1).passed, isFalse);
    expect(exam(CourseState.fresh, [], 30, skip: true, level: 3), const CourseRefused(CourseError.draft));
  });

  test('R-LOP-5: đạt HSK 1 → chứng chỉ, +50 một lần (không mở cấp — đã mở sẵn); không thi lại', () {
    final r = done(exam(k1, all1, 26));
    expect(r.amount, certificateCoins);
    expect(r.state.exam(1), const ExamRecord(passDay: day, best: 26));
    expect(r.state.registered, [1]);
    expect(certificateName(1), 'Chứng chỉ HSK 1');
    expect(exam(r.state, all1, 30, today: day + 1), const CourseRefused(CourseError.passed));
  });

  test('R-LOP-6: lưu lop-hoc.*, giữ qua mở lại; bài đã học trước đây = buổi đã học, cấp coi như đã đăng ký', () async {
    SharedPreferences.setMockInitialValues({'tu-vung.bai': '{"bai-01":1,"bai-02":1,"bai-03":1}', 'tien.so-du': 5});
    DateTime clock() => DateTime.utc(2025, 11, 14, 3);
    var store = await ProgressStore.open(clock: clock);
    expect(registeredLevels(store.course, store.progress.lessons), {1});
    expect(await store.courseAct('dang-ky', level: 1), const CourseRefused(CourseError.registered));
    // buổi 4 mới: ghi bài + từ, +10
    final r = await store.courseAct('hoc-buoi', lesson: 'bai-04', words: ['七', '八'], title: 'Số đếm 7–10');
    expect(r, isA<CourseDone>());
    expect(store.progress.lessons.last, 'bai-04');
    expect(store.coins, 15);
    expect(store.takeRewards().single.title, 'Số đếm 7–10');
    // thi ngay HSK 2 đạt → +50, chứng chỉ lưu
    expect(await store.courseAct('thi', level: 2, correct: 25, total: 30, skip: true), isA<CourseDone>());
    expect(store.coins, 65);
    expect(store.takeRewards(), [const Reward(RewardKind.certificate, 50, title: 'Chứng chỉ HSK 2')]);
    // R-LOP-5: chứng chỉ thành đồ trang trí gian trong — tự có 1 cái, đặt được (setHome), không ghi vào số cái đã mua
    expect(store.ownedDecor[certificateDecor(2)], 1);
    expect(store.ownedDecor.containsKey(certificateDecor(1)), isFalse);
    final cert = {'item': certificateDecor(2), 'scene': 'gian-trong', 'x': 0, 'z': -2, 'rot': 0};
    expect(await store.setHomeItems([cert]), isTrue);
    expect(await store.setHomeItems([cert, cert]), isFalse);
    store = await ProgressStore.open(clock: clock);
    expect(store.course.exam(2), ExamRecord(passDay: vnDay(clock()), best: 25));
    final prefs = await SharedPreferences.getInstance();
    expect(prefs.getString('lop-hoc.dang-ky'), '[]');
    // dữ liệu hỏng → chưa đăng ký, chưa thi
    expect(CourseState.fromJson('x', [1]).registered, isEmpty);
    final dirty = CourseState.fromJson([2, 1, 1, 7], {
      '1': {'passDay': 5, 'best': 99},
      '9': <String, Object?>{},
    });
    expect(dirty.toJson(), {
      'registered': [1, 2],
      'exams': {
        '1': {'passDay': 5, 'best': 30, 'failDay': -1},
      },
    });
  });

  test('R-LOP-3: buổi mới thiếu từ → không ghi', () async {
    SharedPreferences.setMockInitialValues({});
    final store = await ProgressStore.open();
    await store.courseAct('dang-ky', level: 1);
    expect(await store.courseAct('hoc-buoi', lesson: 'bai-01'), const CourseRefused(CourseError.bad));
    expect(store.progress.lessons, isEmpty);
  });
}
