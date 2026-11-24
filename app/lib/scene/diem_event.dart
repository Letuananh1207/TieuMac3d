/// Sự kiện điểm trò chơi qua cầu nối (docs/bridge.md `getDiem`, `doiQua`) — R-DIEM-4/6. Luật ở `journey/diem_tro.dart`.
library;

import '../journey/diem_tro.dart';

Map<String, Object?>? _payload(List<dynamic> args, String type) {
  if (args.isEmpty) return null;
  final e = args.first;
  if (e is! Map || e['type'] != type) return null;
  final p = e['payload'];
  return p is Map ? p.cast<String, Object?>() : <String, Object?>{};
}

/// Sự kiện là `getDiem`?
bool isGetDiem(List<dynamic> args) => _payload(args, 'getDiem') != null;

/// `doiQua {game, qua}` → trò + mã quà; sai dạng → `null`.
({String game, String qua})? doiQuaArgs(List<dynamic> args) {
  final p = _payload(args, 'doiQua');
  final game = p?['game'], qua = p?['qua'];
  if (game is! String || qua is! String) return null;
  return (game: game, qua: qua);
}

/// Trả lời `doiQua` (docs/bridge.md).
Map<String, Object?> doiQuaReply(String game, DoiKetQua r) => switch (r) {
      DoiDuoc(:final qua, :final tong) => {'ok': true, 'game': game, 'qua': qua.id, 'tong': tong, 'loai': qua.loai.wire},
      DoiTuChoi(:final reason, :final thieu, :final tong) => {'ok': false, 'reason': reason, if (reason == 'thieu') 'thieu': thieu, 'tong': tong},
    };
