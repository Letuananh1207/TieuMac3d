/// Sự kiện mở đầu qua cầu nối (docs/bridge.md `getProgress.intro`, `setIntro`) — R-LANG-3/4, V-335. Luật ở `journey/mo_dau.dart`.
library;

/// Có phải sự kiện `setIntro` không.
bool isSetIntro(List<dynamic> args) {
  if (args.isEmpty) return false;
  final e = args.first;
  return e is Map && e['type'] == 'setIntro';
}

/// Trả lời `setIntro` (docs/bridge.md).
Map<String, Object?> setIntroReply(bool intro) => {'ok': true, 'intro': intro};
