import 'dart:io';

import 'package:flutter_test/flutter_test.dart';
import 'package:hoc_xa_3d/journey/bo_thu.dart';
import 'package:hoc_xa_3d/journey/course.dart';
import 'package:hoc_xa_3d/journey/progress_store.dart';
import 'package:hoc_xa_3d/journey/wallet.dart';
import 'package:shared_preferences/shared_preferences.dart';

/// Cùng ví dụ sổ `docs/testing/quy_tac/LOP.md` với `web/src/zones/lopHoc.test.ts`.
const day = 20406;
List<String> lessons(int from, int to, [int level = 1]) => [for (var i = from; i <= to; i++) 'h$level-${i.toString().padLeft(2, '0')}'];
final all1 = lessons(1, 40);
const k1 = CourseState(registered: [1]);
/// HSK 1 đã đăng ký, mọi bài có dấu ấn (xong vòng học — R-VONG-1) → thi thường được.
final k1Xong = k1.copyWith(stamps: all1);

/// Mã 50 bộ bản cũ (tiến độ `hanh-trinh.bo-thu` — R-LOP-6), như `web/src/zones/boThu/boThu.test.ts`.
const maCu = ['truc', 'moc', 'thuy', 'son', 'thach', 'nhat', 'nguyet', 'vu', 'nhan', 'khau', 'muc', 'tam', 'thu', 'hoa', 'tho', 'dien', 'thao', 'dieu', 'ngu', 'mon', 'nu', 'tu', 'dai', 'tieu', 'ngon', 'mich', 'kim', 'suoc', 'dao', 'mien', 'boi', 'tuc', 'tau', 'xa', 'ma', 'y', 'thi', 'thuc', 'luc', 'huu', 'nghiem', 'xich', 'phu', 'ngoc', 'khuyen', 'nach', 'hoa-lua', 'me', 'hiet', 'bach'];

CourseDone done(CourseResult r) => r is CourseDone ? r : throw StateError('$r');
CourseResult exam(CourseState s, List<String> l, int correct, {int today = day, bool skip = false, int level = 1}) =>
    courseAct(s, l, 'thi', today, level: level, correct: correct, total: 30, skip: skip, learnCoins: learnCoins);

void main() {
  test('R-LOP-3: buổi = bài giáo trình HSK 3.0 — HSK 1 h1-01…h1-40, HSK 2 h2-01…h2-64; bài cũ bai-NN chỉ để đăng ký; khớp KHOA_SO_BAI của web', () {
    expect(courseLessons(1), all1);
    expect(courseLessons(2).first, 'h2-01');
    expect(courseLessons(2), hasLength(64));
    expect(courseLessons(3), isEmpty);
    expect(levelOfLesson('h1-07'), 1);
    expect(levelOfLesson('h2-64'), 2);
    expect(levelOfLesson('h2-65'), -1);
    expect(levelOfLesson('bai-07'), 1);
    expect(levelOfLesson('bai-50'), 2);
    expect(levelOfLesson('bai-51'), -1);
    expect(levelOfLesson('bo-03'), 0);
    final src = File('../web/src/zones/lopHoc.ts').readAsStringSync();
    expect(src, contains('KHOA_SO_BAI: Readonly<Record<number, number>> = { 1: 40, 2: 64 }'));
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

  test('R-LOP-3: chỉ buổi kế (bài chưa có dấu ấn đầu tiên — R-VONG-1) hoặc buổi đã học; phải đăng ký; không giới hạn buổi mỗi ngày', () {
    expect(studySession(CourseState.fresh, [], 'h1-01', 10), const CourseRefused(CourseError.notRegistered));
    expect(studySession(k1, [], 'h1-05', 10), const CourseRefused(CourseError.notNext));
    expect(studySession(k1, [], 'bai-01', 10), const CourseRefused(CourseError.bad));
    var s = k1;
    final l = <String>[];
    for (final id in lessons(1, 10)) {
      final r = done(studySession(s, l, id, 10));
      expect((r.lesson, r.amount), (id, 10));
      l.add(id);
      s = s.copyWith(stamps: [...s.stamps, id]); // đạt thử thách → bài kế mở
    }
    final again = done(studySession(s, l, 'h1-01', 10));
    expect((again.lesson, again.amount), (null, 0));
    // có chứng chỉ (thi ngay) → mọi buổi mở
    const cert = CourseState(exams: {1: ExamRecord(passDay: day, best: 28)});
    expect(done(studySession(cert, [], 'h1-12', 10)).lesson, 'h1-12');
  });

  test('R-LOP-4: thi thường cần xong hết bài (đủ dấu ấn — R-VONG-1); đạt ≥ 24 / 30; sai dạng → không', () {
    expect(exam(k1, all1, 30), const CourseRefused(CourseError.notStudied));
    expect(exam(k1.copyWith(stamps: lessons(1, 39)), all1, 30), const CourseRefused(CourseError.notStudied));
    expect(exam(CourseState.fresh, [], 30), const CourseRefused(CourseError.notRegistered));
    expect(done(exam(k1Xong, all1, 24)).passed, isTrue);
    expect(done(exam(k1Xong, all1, 23)).passed, isFalse);
    expect(courseAct(k1, all1, 'thi', day, level: 1, correct: 20, total: 20, learnCoins: 10), const CourseRefused(CourseError.bad));
    expect(courseAct(k1, all1, 'thi', day, level: 1, learnCoins: 10), const CourseRefused(CourseError.bad));
  });

  test('R-LOP-4: trượt → thi lại từ ngày hôm sau (giờ VN); ghi điểm cao nhất', () {
    final s = done(exam(k1Xong, all1, 23)).state;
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
    final r = done(exam(k1Xong, all1, 26));
    expect(r.amount, certificateCoins);
    expect(r.state.exam(1), const ExamRecord(passDay: day, best: 26));
    expect(r.state.registered, [1]);
    expect(certificateName(1), 'Chứng chỉ HSK 1');
    expect(exam(r.state, all1, 30, today: day + 1), const CourseRefused(CourseError.passed));
  });

  test('R-LOP-6: lưu lop-hoc.*, giữ qua mở lại; bài đã học trước đây = buổi đã học, cấp coi như đã đăng ký', () async {
    SharedPreferences.setMockInitialValues({'tu-vung.bai': '{"bai-01":1,"bai-02":1,"bai-03":1}', 'tien.so-du': 5}); // bài cũ (R-VONG-6)
    DateTime clock() => DateTime.utc(2025, 11, 14, 3);
    var store = await ProgressStore.open(clock: clock);
    expect(registeredLevels(store.course, store.progress.lessons), {1});
    expect(await store.courseAct('dang-ky', level: 1), const CourseRefused(CourseError.registered));
    // bài giáo trình mới không tự xong (R-VONG-6): buổi kế = h1-01, mới → ghi bài + từ, +10
    expect(await store.courseAct('hoc-buoi', lesson: 'bai-04', words: ['七', '八'], title: 'Số đếm 7–10'), const CourseRefused(CourseError.bad));
    final r = await store.courseAct('hoc-buoi', lesson: 'h1-01', words: ['对不起', '没关系'], title: 'Chào hỏi, lễ phép');
    expect(r, isA<CourseDone>());
    expect(store.progress.lessons.last, 'h1-01');
    expect(store.coins, 15);
    expect(store.takeRewards().single.title, 'Chào hỏi, lễ phép');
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
      'stamps': <String>[],
      'played': <String, List<String>>{},
    });
  });

  test('R-LOP-2/3: khoá Bộ thủ (mã 0) — 36 buổi bo-01…bo-36, đăng ký, học buổi kế; HSK 7–9 (mã 7) đang biên soạn', () {
    expect(courseLevels, [0, 1, 2, 3, 4, 5, 6, 7]);
    expect(courseLessons(boThuLevel), hasLength(36));
    expect(courseLessons(boThuLevel).first, 'bo-01');
    expect(boThuSessions.values.expand((x) => x).toSet(), hasLength(214));
    expect(done(registerLevel(CourseState.fresh, [], 0)).state.registered, [0]);
    expect(registerLevel(CourseState.fresh, [], 7), const CourseRefused(CourseError.draft));
    const kb = CourseState(registered: [0]);
    expect(done(studySession(kb, [], 'bo-01', 10)).lesson, 'bo-01');
    expect(studySession(kb, [], 'bo-02', 10), const CourseRefused(CourseError.notNext));
    expect(studySession(CourseState.fresh, [], 'bo-01', 10), const CourseRefused(CourseError.notRegistered));
    expect(exam(kb, courseLessons(0).sublist(0, 35), 30, level: 0), const CourseRefused(CourseError.notStudied));
    expect(done(exam(kb, courseLessons(0), 26, level: 0)).passed, isTrue);
    expect(certificateName(0), 'Chứng chỉ Bộ thủ');
    expect(certificateName(7), 'Chứng chỉ HSK 7–9');
    expect(certificateDecor(0), 'chung-chi-0');
  });

  test('R-LOP-6: bộ đã học (hanh-trinh.bo-thu, cả 50 bộ bản cũ) → buổi Bộ thủ đủ bộ coi như đã học; học buổi Bộ thủ ghi bộ, không vào từ đã học', () async {
    SharedPreferences.setMockInitialValues({'hanh-trinh.bo-thu': maCu, 'tien.so-du': 0});
    DateTime clock() => DateTime.utc(2025, 11, 14, 3);
    final store = await ProgressStore.open(clock: clock);
    expect(store.courseLessons, ['bo-01', 'bo-02', 'bo-03']);
    expect(registeredLevels(store.course, store.courseLessons), {0});
    expect(store.progress.lessons, isEmpty);
    // buổi 1 đã học nhờ tiến độ cũ → xem lại, không thưởng
    final again = await store.courseAct('hoc-buoi', lesson: 'bo-01', words: boThuSessions['bo-01'], title: 'Người và thân thể');
    expect((again as CourseDone).amount, 0);
    expect(store.coins, 0);
    // buổi 4 (buổi kế) mới → +10, bộ vào bộ đã học, không vào từ đã học / Sổ từ
    final r = await store.courseAct('hoc-buoi', lesson: 'bo-04', words: boThuSessions['bo-04'], title: 'Nói năng, đi lại');
    expect((r as CourseDone).lesson, 'bo-04');
    expect(store.coins, 10);
    expect(store.progress.words, isEmpty);
    expect(store.radicals, containsAll(['hanh', 'ngon']));
    expect(store.courseLessons, ['bo-04', 'bo-01', 'bo-02', 'bo-03']);
    expect(store.takeRewards().single.title, 'Nói năng, đi lại');
    // thi ngay Bộ thủ đạt → chứng chỉ Bộ thủ, +50, đồ treo gian trong
    expect(await store.courseAct('thi', level: 0, correct: 26, total: 30, skip: true), isA<CourseDone>());
    expect(store.coins, 60);
    expect(store.takeRewards(), [const Reward(RewardKind.certificate, 50, title: 'Chứng chỉ Bộ thủ')]);
    expect(store.ownedDecor['chung-chi-0'], 1);
  });

  test('R-LOP-3: buổi mới thiếu từ → không ghi', () async {
    SharedPreferences.setMockInitialValues({});
    final store = await ProgressStore.open();
    await store.courseAct('dang-ky', level: 1);
    expect(await store.courseAct('hoc-buoi', lesson: 'h1-01'), const CourseRefused(CourseError.bad));
    expect(store.progress.lessons, isEmpty);
  });
}
