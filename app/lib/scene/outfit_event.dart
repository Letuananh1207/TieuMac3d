/// Sự kiện trang phục qua cầu nối (docs/bridge.md `getOutfit`, `outfitAct`) — R-TP-2, R-TP-3, R-TP-6. Luật ở
/// `journey/outfit.dart` + `journey/wallet.dart` `buyOutfit`.
library;

import '../journey/outfit.dart';

/// Sự kiện `getOutfit` (payload rỗng)?
bool isGetOutfit(List<dynamic> args) => args.isNotEmpty && args.first is Map && (args.first as Map)['type'] == 'getOutfit';

/// Trả lời `getOutfit`: đồ đã mua + đang mặc + số dư.
Map<String, Object?> outfitReply(OutfitState s, int balance) => {'outfit': s.toJson(), 'balance': balance};

/// Thao tác `outfitAct`: `buy` / `wear` (+ `item`) · `off` (+ `slot`) · `set` (+ `bo`). Sai dạng → `null` (trả `null`).
typedef OutfitActArgs = ({String act, String? item, String? slot, String? set});

OutfitActArgs? outfitActArgs(List<dynamic> args) {
  if (args.isEmpty) return null;
  final e = args.first;
  if (e is! Map || e['type'] != 'outfitAct') return null;
  final p = e['payload'];
  if (p is! Map || p['act'] is! String) return null;
  String? str(Object? v) => v is String ? v : null;
  return (act: p['act'] as String, item: str(p['item']), slot: str(p['slot']), set: str(p['bo']));
}

/// Trả lời `outfitAct`: được → đồ mới + số dư + tiền đổi (âm khi mua); không → lý do (+ số thiếu) + số dư.
Map<String, Object?> outfitActReply(OutfitResult r, int balance) => switch (r) {
      OutfitDone(:final outfit, :final amount) => {'ok': true, 'outfit': outfit.toJson(), 'balance': balance, 'amount': amount},
      OutfitRefused(:final error, :final short) => {
          'ok': false,
          'reason': error.wire,
          if (error == OutfitError.short) 'short': short,
          'balance': balance,
        },
    };
