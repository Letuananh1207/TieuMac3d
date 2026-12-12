import 'package:flutter_test/flutter_test.dart';
import 'package:hoc_xa_3d/journey/home.dart';
import 'package:hoc_xa_3d/journey/journey.dart';
import 'package:hoc_xa_3d/scene/scene_event.dart';

void main() {
  test('resume: gọi window.scene.handle, trang chưa sẵn sàng thì bỏ qua', () {
    expect(resumeScript(), 'window.scene&&window.scene.handle({"type":"resume","payload":{}});');
    // R-HANH-3: thẻ bộ thủ đóng bằng "Xuất định" → nhân vật đứng dậy
    expect(resumeScript(stand: true), 'window.scene&&window.scene.handle({"type":"resume","payload":{"stand":true}});');
  });

  test('lifecycle / debug: đúng tên và dạng trong docs/bridge.md', () {
    expect(lifecycleScript(visible: false), contains('{"type":"lifecycle","payload":{"state":"hidden"}}'));
    expect(lifecycleScript(visible: true), contains('{"type":"lifecycle","payload":{"state":"visible"}}'));
    expect(debugScript(on: true), contains('{"type":"debug","payload":{"on":true}}'));
  });

  test('getProgress: nhận loại sự kiện, trả bài + từ đã học — không khoá vùng (docs/bridge.md, R-HANH-1, R-TU-1)', () {
    expect(sceneEventType([{'type': 'getProgress', 'payload': {}}]), 'getProgress');
    expect(sceneEventType([]), isNull);
    expect(sceneEventType(['x']), isNull);
    expect(progressReply(const Progress(lessons: ['bai-01'], words: ['你', '我'])), {
      'lessons': ['bai-01'],
      'words': ['你', '我'],
      'gender': null, // máy mới chưa chọn giới tính (R-NV-1)
      'name': null, // chưa đặt tên (R-NV-8)
    });
  });

  test('R-TU-5: getProgress không còn gửi trường của luồng đã bỏ (due, dueSteps, daily, book — V-206)', () {
    final r = progressReply(const Progress(lessons: ['bai-01'], words: ['你']), coins: 5);
    for (final k in ['due', 'dueSteps', 'daily', 'book']) {
      expect(r.containsKey(k), isFalse, reason: k);
    }
  });

  test('back: hỏi trang, trả true khi trang đã xử lý (docs/bridge.md)', () {
    expect(backScript, contains('"type":"back"'));
    expect(backScript, contains('===true'));
    expect(backScript, startsWith('window.scene?'));
  });

  test('setHome: đọc danh sách món thô (docs/bridge.md); không phải setHome / thiếu items → null', () {
    final mon = {'item': 'mai', 'scene': 'nha-ta', 'x': 8, 'z': 4, 'rot': 45};
    expect(setHomeArgs([{'type': 'setHome', 'payload': {'items': [mon]}}]), [mon]);
    expect(setHomeArgs([{'type': 'setHome', 'payload': {'items': []}}]), isEmpty);
    expect(setHomeArgs([{'type': 'setHome', 'payload': {}}]), isNull);
    expect(setHomeArgs([{'type': 'setDecor', 'payload': {'items': [mon]}}]), isNull);
    expect(setHomeArgs([]), isNull);
  });

  test('R-TIEN-1: getProgress kèm số dư (docs/bridge.md; trò không cho Văn tiền — không còn gameCoinsToday); không có ví → không gửi', () {
    final r = progressReply(const Progress(), coins: 1280);
    expect(r['coins'], 1280);
    expect(r.containsKey('gameCoinsToday'), isFalse);
    expect(progressReply(const Progress()).containsKey('coins'), isFalse);
  });

  test('R-NHA-4: getHome kèm số cái mỗi vật + món; ô cũ chỉ khi còn (docs/bridge.md)', () {
    const mai = PlacedDecor(item: 'mai', scene: 'nha-ta', x: 8, z: 4.5, rot: 45);
    expect(homeReply(items: const [mai], owned: {'mai': 3}), {
      'items': [
        {'item': 'mai', 'scene': 'nha-ta', 'x': 8, 'z': 4.5, 'rot': 45},
      ],
      'owned': {'mai': 3},
    });
    expect(homeReply(items: const [], owned: const {}, placed: {'vuon-1': 'mai'})['placed'], {'vuon-1': 'mai'});
    expect(homeReply(items: const [], owned: const {}, placed: const {}).containsKey('placed'), isFalse);
  });
}
