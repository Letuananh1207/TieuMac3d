import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:hoc_xa_3d/lesson/am_tu.dart';
import 'package:hoc_xa_3d/lesson/word_lesson_screen.dart';
import 'package:hoc_xa_3d/scene/word_event.dart';

const _ni = Word(id: '你', han: '你', pinyin: 'nǐ', meaning: 'bạn');

void main() {
  tearDown(() => AmTu.phatThu = null);

  testWidgets('R-VUNG-3: màn bài từ che cảnh tới khi đóng — "Xuất định" đóng màn, về cảnh (kết quả true = đứng dậy)', (tester) async {
    tester.view.physicalSize = const Size(390, 844);
    tester.view.devicePixelRatio = 1;
    addTearDown(tester.view.reset);
    AmTu.phatThu = (_) async {};
    const req = OpenWordLessonRequest(lessonId: 'bai-01', title: 'Chào hỏi', words: [_ni], learned: true, region: 'Khởi Nguyên Trấn');
    bool? closed;
    await tester.pumpWidget(MaterialApp(
      home: Builder(
        builder: (context) => Scaffold(
          body: TextButton(
            onPressed: () async => closed = await Navigator.of(context).push(WordLessonScreen.route(req, () async {})),
            child: const Text('cảnh'),
          ),
        ),
      ),
    ));
    await tester.tap(find.text('cảnh'));
    await tester.pumpAndSettle();
    expect(find.byType(WordLessonScreen), findsOneWidget);
    await tester.tap(find.text('Xuất định'));
    await tester.pumpAndSettle();
    expect(find.byType(WordLessonScreen), findsNothing);
    expect(find.text('cảnh'), findsOneWidget);
    expect(closed, isTrue);
  });
}
