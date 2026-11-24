/// Sự kiện trò từ vựng qua cầu nối (docs/bridge.md `getTro`, `troAct`, `setOrientation`) — R-TRO-3/7/8/9. Luật ở
/// `journey/tro.dart`.
library;

import '../journey/diem_tro.dart';
import '../journey/tro.dart';

Map<String, Object?>? _payload(List<dynamic> args, String type) {
  if (args.isEmpty) return null;
  final e = args.first;
  if (e is! Map || e['type'] != type) return null;
  final p = e['payload'];
  return p is Map ? p.cast<String, Object?>() : <String, Object?>{};
}

/// Sự kiện là `getTro`?
bool isGetTro(List<dynamic> args) => _payload(args, 'getTro') != null;

/// `troAct {act: 'xong', game, cap, man, sao, sai}` → một ván; sai dạng → `null` (trang nhận `{ok: false, reason: 'bad'}`
/// do kho không được gọi — trả `null` như mọi `*Act` sai dạng).
TroVan? troActArgs(List<dynamic> args) {
  final p = _payload(args, 'troAct');
  if (p == null || p['act'] != 'xong') return null;
  final game = p['game'];
  final cap = p['cap'];
  final man = p['man'];
  final sao = p['sao'];
  if (game is! String || cap is! int || man is! int || sao is! int) return null;
  final sai = p['sai'];
  return (game: game, cap: cap, man: man, sao: sao, sai: [if (sai is List) for (final x in sai) if (x is String) x]);
}

/// `setOrientation {lock: 'ngang' | null}` → `'ngang'` / `''` (trả tự do); không phải sự kiện này → `null`.
String? setOrientationArg(List<dynamic> args) {
  final p = _payload(args, 'setOrientation');
  if (p == null) return null;
  return p['lock'] == 'ngang' ? 'ngang' : '';
}

/// Trả lời `getTro`.
Map<String, Object?> getTroReply(TroLuu luu) => {'tro': troLuuJson(luu)};

/// Trả lời `troAct`: ghi được → tiến độ + sao mới + điểm của trò vừa cộng ([diem] — R-TRO-7, R-DIEM-2/3); không → lý do.
Map<String, Object?> troActReply(String game, TroKetQua r, DiemCong? diem) => switch (r) {
      TroGhi(:final luu, :final saoMoi) => {
          'ok': true,
          'tro': troLuuJson(luu),
          'saoMoi': saoMoi,
          if (diem != null) ...diemCongJson(game, diem),
        },
      TroTuChoi(:final reason) => {'ok': false, 'reason': reason},
    };
