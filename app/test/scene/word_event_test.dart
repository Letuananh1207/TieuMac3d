import 'package:flutter_test/flutter_test.dart';
import 'package:hoc_xa_3d/scene/word_event.dart';

Map<String, Object?> _word(String han, {String bai = 'bai-01'}) => {
      'id': han,
      'han': han,
      'pinyin': 'nǐ',
      'thanh': [3],
      'meaning': 'bạn',
      'example': {'han': '你好！', 'pinyin': 'Nǐ hǎo!', 'meaning': 'Xin chào!'},
      'cap': 1,
      'bai': bai,
      'am': false,
      'amCau': false,
    };

void main() {
  test('R-HANH-3: openWordLesson — bài + từ theo trang; không có từ → null', () {
    final w = OpenWordLessonRequest.parse([
      {
        'type': 'openWordLesson',
        'payload': {
          'lesson': {'id': 'bai-01', 'title': 'Chào hỏi', 'index': 1, 'total': 50},
          'words': [_word('你'), _word('我')],
          'learned': false,
          'region': 'Thung Trúc Gió Hát',
        },
      },
    ]);
    expect(w!.lessonId, 'bai-01');
    expect(w.title, 'Chào hỏi');
    expect(w.total, 50);
    expect(w.words.map((x) => x.han), ['你', '我']);
    expect(w.learned, isFalse);
    expect(
      OpenWordLessonRequest.parse([
        {'type': 'openWordLesson', 'payload': {'lesson': {'id': 'bai-01', 'title': 'x'}, 'words': []}},
      ]),
      isNull,
    );
  });
}
