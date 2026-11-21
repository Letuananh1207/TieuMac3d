/// Sự kiện học từ vật qua cầu nối (docs/bridge.md `getTuVat`, `tuVatAct`) — R-VAT-3…7. Luật ở `journey/tu_vat.dart`.
library;

import '../journey/tu_vat.dart';

/// Thao tác `tuVatAct`: `nhat` / `noi` / `tim` (+ `id`) · `nhan` (+ `words`). Sai dạng → `null` (trả `null`).
typedef TuVatActArgs = ({String act, String? id, List<String>? words});

TuVatActArgs? tuVatActArgs(List<dynamic> args) {
  if (args.isEmpty) return null;
  final e = args.first;
  if (e is! Map || e['type'] != 'tuVatAct') return null;
  final p = e['payload'];
  if (p is! Map) return null;
  final act = p['act'], id = p['id'], words = p['words'];
  if (act is! String) return null;
  return (
    act: act,
    id: id is String ? id : null,
    words: words is List ? [for (final w in words) if (w is String) w] : null,
  );
}

/// Sự kiện `getTuVat` (payload rỗng)?
bool isGetTuVat(List<dynamic> args) => args.isNotEmpty && args.first is Map && (args.first as Map)['type'] == 'getTuVat';

/// Trả lời `getTuVat`: trạng thái + giờ máy (ms).
Map<String, Object?> tuVatReply(TuVatState s, DateTime now) => {'tuVat': s.toJson(), 'now': now.millisecondsSinceEpoch};

/// Trả lời `tuVatAct`: được → trạng thái mới + số dư + tiền; không → lý do + số dư.
Map<String, Object?> tuVatActReply(TuVatResult r, int balance) => switch (r) {
      TuVatDone(:final state, :final amount) => {'ok': true, 'tuVat': state.toJson(), 'balance': balance, 'amount': amount},
      TuVatRefused(:final error) => {'ok': false, 'reason': error.wire, 'balance': balance},
    };
