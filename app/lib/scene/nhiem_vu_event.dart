/// Sự kiện tuyến nhiệm vụ qua cầu nối (docs/bridge.md `getNhiemVu`, `nhiemVuAct`) — R-NHIEM-10. Lưu ở `journey/nhiem_vu.dart`.
library;

Map<String, Object?>? _payload(List<dynamic> args, String type) {
  if (args.isEmpty) return null;
  final e = args.first;
  if (e is! Map || e['type'] != type) return null;
  final p = e['payload'];
  return p is Map ? p.cast<String, Object?>() : <String, Object?>{};
}

/// Sự kiện là `getNhiemVu`?
bool isGetNhiemVu(List<dynamic> args) => _payload(args, 'getNhiemVu') != null;

/// `nhiemVuAct {act, …}` → thao tác (kiểm chi tiết ở `apNv`); sai dạng → `null`.
Map<String, Object?>? nhiemVuActArgs(List<dynamic> args) {
  final p = _payload(args, 'nhiemVuAct');
  return p != null && p['act'] is String ? p : null;
}
