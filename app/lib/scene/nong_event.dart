/// Sự kiện nông trại Nhà của ta qua cầu nối (docs/bridge.md `getNong`, `nongAct`) — R-NONG-1…11. Luật ở `journey/nong.dart`.
library;

import '../journey/nong.dart';

/// Thao tác `nongAct`: `do` (+ `item` món thùng, `count` — R-NONG-14) · `take` (+ `pen`) · `fish` · `cam` / `mo` (cấm / mở câu — R-NONG-16) · `sow` / `pick` (+ `vine`) · `sell` (+ `item`,
/// `null` = bán hết) · `buy` (+ `item` vật nuôi / `thuc-an-ca`, `count`) · `tha` (+ `item` vật nuôi trong Kho nông trại — R-NONG-13).
/// Sai dạng → `null` (trả `bad`).
/// `count` = số cái khi bán một loại (thiếu → `null` = bán hết loại đó; chạm thẻ cửa hàng gia viên gửi 1 — V-121).
typedef NongActArgs = ({String act, String? pen, String? vine, String? item, int? count});

NongActArgs? nongActArgs(List<dynamic> args) {
  if (args.isEmpty) return null;
  final e = args.first;
  if (e is! Map || e['type'] != 'nongAct') return null;
  final p = e['payload'];
  if (p is! Map) return null;
  final act = p['act'];
  if (act is! String) return null;
  String? s(Object? v) => v is String ? v : null;
  final n = p['count'];
  return (act: act, pen: s(p['pen']), vine: s(p['vine']), item: s(p['item']), count: n is num ? n.toInt() : null);
}

/// Sự kiện `getNong` (payload rỗng)?
bool isGetNong(List<dynamic> args) => args.isNotEmpty && args.first is Map && (args.first as Map)['type'] == 'getNong';

/// Trả lời `getNong`: nông trại + giờ máy (ms).
Map<String, Object?> nongReply(NongState s, DateTime now) => {'nong': s.toJson(), 'now': now.millisecondsSinceEpoch};

/// Trả lời `nongAct`: được → nông trại mới (+ vườn khi đổ Thóc) + số dư + tiền + số cái (+ loại cá); không → lý do + số dư.
Map<String, Object?> nongActReply(NongResult r, int balance) => switch (r) {
      NongDone(:final nong, :final garden, :final amount, :final got, :final item) => {
          'ok': true,
          'nong': nong.toJson(),
          if (garden != null) 'garden': garden.toJson(),
          'balance': balance,
          'amount': amount,
          'got': got,
          'item': ?item,
        },
      NongRefused(:final error, :final short) => {'ok': false, 'reason': error.wire, 'balance': balance, if (short > 0) 'short': short},
    };
