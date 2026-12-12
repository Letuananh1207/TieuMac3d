import 'dart:convert';

import '../journey/home.dart';
import '../journey/journey.dart';
import '../journey/nhan_vat.dart';

/// Sự kiện qua cầu nối Flutter ↔ scene web. Hợp đồng (tên, dạng): docs/bridge.md.
/// Tên handler JS gọi sang: `window.flutter_inappwebview.callHandler('sceneEvent', {type, payload})`.
const sceneEventHandler = 'sceneEvent';

/// Loại sự kiện JS gửi sang (`type`), hoặc `null` nếu sai dạng.
String? sceneEventType(List<dynamic> args) {
  if (args.isEmpty) return null;
  final event = args.first;
  if (event is! Map) return null;
  final type = event['type'];
  return type is String ? type : null;
}

/// Trả lời `getProgress` (docs/bridge.md): bài + từ đã học (R-TU-1; không khoá vùng — R-HANH-1); [coins] = số dư Văn tiền
/// (R-TIEN-1; trò chơi không cho Văn tiền — `gameCoinsToday` bỏ, V-265) — [coins] `null` → không gửi (trang ẩn ví); [alms] = đã
/// cho Tiểu Líu Lo (R-TIEN-8); [gender] = giới tính nhân vật chính (R-NV-1…3 — `null` = máy mới chưa chọn); [name] = tên nhân vật chính (R-NV-7/8 — `null` = chưa đặt); [intro] = đã mở đầu ở Thôn Hạnh Hoa (R-LANG-4; `null` → không gửi, trang coi `true`). Trường của luồng đã bỏ (`due`, `dueSteps`, `daily`, `book` — V-206) không gửi nữa.
Map<String, Object?> progressReply(
  Progress p, {
  int? coins,
  ({int lastDay, int count})? alms,
  Gender? gender,
  String? name,
  bool? intro,
}) =>
    {
      'lessons': p.lessons,
      'words': p.words,
      'coins': ?coins,
      if (alms != null) 'alms': {'lastDay': alms.lastDay, 'count': alms.count},
      'gender': gender?.wire,
      'name': name,
      'intro': ?intro,
    };

/// Trả lời `getHome` (docs/bridge.md, R-NHA-3, R-NHA-4, V-69): [items] = món đang đặt; [owned] = số cái mỗi vật; [placed] =
/// ô cũ (chỉ gửi khi chưa có danh sách món — trang chuyển ô → món rồi `setHome`).
Map<String, Object?> homeReply({required List<PlacedDecor> items, required Map<String, int> owned, Map<String, String>? placed}) => {
      'items': [for (final i in items) i.toJson()],
      'owned': owned,
      if (placed != null && placed.isNotEmpty) 'placed': placed,
    };

/// Danh sách món thô của sự kiện `setHome` (docs/bridge.md, R-NHA-2) — kiểm dạng + số cái ở `ProgressStore.setHomeItems`.
/// Không phải `setHome` / thiếu `items` → `null`.
List<Object?>? setHomeArgs(List<dynamic> args) {
  if (args.isEmpty) return null;
  final e = args.first;
  if (e is! Map || e['type'] != 'setHome') return null;
  final p = e['payload'];
  final items = p is Map ? p['items'] : null;
  return items is List ? [...items] : null;
}

/// Đoạn JS gửi một sự kiện sang trang: `window.scene.handle({type, payload})`.
/// Trang chưa sẵn sàng (chưa có `window.scene`) thì bỏ qua, không văng lỗi.
String sceneEventScript(String type, [Map<String, Object?> payload = const {}]) =>
    'window.scene&&window.scene.handle(${jsonEncode({'type': type, 'payload': payload})});';

/// Nút quay lại của máy: trang trả `true` nếu đã xử lý (đóng bản đồ truyền tống — R-HANH-2), khác → Flutter thoát
/// như thường. Trang chưa sẵn sàng → `false`.
final backScript = 'window.scene?window.scene.handle(${jsonEncode({'type': 'back', 'payload': <String, Object?>{}})})===true:false;';

/// Đóng màn bài học / màn bài từ → cảnh chạy tiếp. `stand` = trang từ đã học đóng bằng "Xuất định" → nhân vật đang ngồi đứng dậy
/// (R-HANH-3, docs/bridge.md).
String resumeScript({bool stand = false}) => sceneEventScript('resume', stand ? {'stand': true} : const {});

/// App xuống nền / hiện lại → trang dừng / chạy vòng lặp vẽ (mốc 4).
String lifecycleScript({required bool visible}) =>
    sceneEventScript('lifecycle', {'state': visible ? 'visible' : 'hidden'});

/// Bật / tắt bảng gỡ lỗi (fps · draw call · tam giác).
String debugScript({required bool on}) => sceneEventScript('debug', {'on': on});
