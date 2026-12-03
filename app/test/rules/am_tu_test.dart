import 'dart:io';

import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:hoc_xa_3d/lesson/am_tu.dart';
import 'package:hoc_xa_3d/lesson/word_lesson_screen.dart';
import 'package:hoc_xa_3d/scene/word_event.dart';

const _xieXie = Word(id: '谢谢', han: '谢谢', pinyin: 'xièxie', meaning: 'cảm ơn', audio: true, exampleAudio: true);
const _zaiJian = Word(id: '再见', han: '再见', pinyin: 'zàijiàn', meaning: 'tạm biệt', audio: true);
const _chuaAm = Word(id: '你', han: '你', pinyin: 'nǐ', meaning: 'bạn');

void main() {
  tearDown(() => AmTu.phatThu = null);

  test('R-AM-5: tên tệp âm = mã điểm từng chữ (như tenTepAm của web), đường dẫn asset scene/am/{tu,cau}', () {
    expect(AmTu.tenTep('朋友'), '670b-53cb');
    expect(AmTu.tenTep('因为…所以'), '56e0-4e3a-6240-4ee5');
    expect(AmTu.tenTep('长#zhang3'), '957f_zhang3'); // mục trùng mặt chữ (R-TU-4)
    expect(AmTu.tenTep('多#2'), '591a_2');
    expect(AmTu.tenTep('AI眼镜'), '41-49-773c-955c'); // chữ Latin giữ lại, khác tệp 眼镜 (V-321)
    expect(AmTu.asset(_xieXie), 'scene/am/tu/8c22-8c22.mp3');
    expect(AmTu.asset(_xieXie, cau: true), 'scene/am/cau/8c22-8c22.mp3');
    expect(AmTu.asset(_chuaAm), isNull);
  });

  test('R-AM-5: âm đóng gói — pubspec khai báo thư mục âm, nguồn duyệt có file của từ mẫu', () {
    final pubspec = File('pubspec.yaml').readAsStringSync();
    expect(pubspec, contains('- assets/scene/am/tu/'));
    expect(pubspec, contains('- assets/scene/am/cau/'));
    expect(File('../design/am/tu-vung/tu/8c22-8c22.mp3').existsSync(), isTrue);
    expect(File('../design/am/tu-vung/cau/8c22-8c22.mp3').existsSync(), isTrue);
  });

  testWidgets('R-AM-5: màn bài từ tự phát âm một lần khi lật tới trang; chưa có âm → im', (tester) async {
    tester.view.physicalSize = const Size(390, 844);
    tester.view.devicePixelRatio = 1;
    addTearDown(tester.view.reset);
    final played = <String>[];
    AmTu.phatThu = (a) async => played.add(a);
    const req = OpenWordLessonRequest(
      lessonId: 'bai-01',
      title: 'Chào hỏi',
      words: [_xieXie, _zaiJian, _chuaAm],
      region: 'Thung Trúc Gió Hát',
    );
    await tester.pumpWidget(MaterialApp(home: WordLessonScreen(request: req, onLearn: () async {})));
    expect(played, ['scene/am/tu/8c22-8c22.mp3']);
    await tester.tap(find.text('Tiếp'));
    await tester.pump();
    expect(played, ['scene/am/tu/8c22-8c22.mp3', 'scene/am/tu/518d-89c1.mp3']);
    await tester.tap(find.text('Tiếp'));
    await tester.pump();
    expect(played, hasLength(2)); // 你 chưa có âm → không phát
    await tester.tap(find.text('Trước'));
    await tester.pump();
    expect(played.last, 'scene/am/tu/518d-89c1.mp3');
  });
}
