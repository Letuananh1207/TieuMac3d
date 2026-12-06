/// Sự kiện Văn tiền qua cầu nối (docs/bridge.md `shopAct` — mua ở sách Tạp hoá, V-343; `earnGame` — điểm trò, R-DIEM-2) — R-TIEN-4.
/// Danh mục + giá do trang giữ (`SHOP_ITEMS` ở `web/src/zones/decor.ts` — một nguồn giá); luật tiền ở `journey/wallet.dart`.
library;

import '../journey/diem_tro.dart';
import '../journey/wallet.dart';

/// Loại hàng (nhóm) — cùng chuỗi `DecorWhere` của web (V-69); `hat` = mục vườn (`seedShopItems`).
enum SlotKind {
  ngoai('Ngoài trời'), // shopTabOutdoor
  trong('Trong nhà'), // shopTabIndoor

  /// hạt giống + phân bón Vườn rau (R-VUON-9/12) — trang không gửi loại này, Flutter tự thêm từ `garden.dart`
  hat('Làm vườn'); // shopTabGarden (2026-11-16.4 — trước "Hạt giống")

  const SlotKind(this.label);

  final String label;
}

/// Một món bày bán (mục vườn ở cửa hàng gia viên — `garden_event.dart` `seedShopItems`).
class ShopItem {
  const ShopItem({required this.id, required this.name, required this.slot, required this.price});

  final String id;

  /// tên Việt (không kèm chữ Hán — R-HUD-4)
  final String name;
  final SlotKind slot;
  final int price;
}

/// Thao tác `shopAct` (docs/bridge.md, V-343): `{act: 'buy', item, price}` — mua 1 cái đồ trang trí ở sách Tạp hoá. Sai dạng / loại khác → `null`.
typedef ShopActArgs = ({String act, String item, int price});

ShopActArgs? shopActArgs(List<dynamic> args) {
  final p = _payload(args, 'shopAct');
  final act = p?['act'], item = p?['item'], price = p?['price'];
  if (act is! String || item is! String || price is! num) return null;
  return (act: act, item: item, price: price.toInt());
}

/// Trả lời `shopAct`: được → số dư + số cái mỗi vật + tiền đổi (âm); không → lý do (`short` + số thiếu · `invalid`) + số dư.
Map<String, Object?> shopActReply(BuyResult r, {required int balanceBefore}) => switch (r) {
      Bought(:final balance, :final owned) => {'ok': true, 'balance': balance, 'owned': owned, 'amount': balance - balanceBefore},
      BuyRefused(:final error, :final short) => {
          'ok': false,
          'reason': error.name,
          if (error == BuyError.short) 'short': short,
          'balance': balanceBefore,
        },
    };

/// Thao tác lạ (không phải `buy`) → `{ok: false, reason: 'bad'}`.
Map<String, Object?> shopActBad(int balance) => {'ok': false, 'reason': 'bad', 'balance': balance};

/// Trò + kết quả của sự kiện `earnGame`; sai dạng → `null` (luật điểm tự trả 0 cho trò / kết quả lạ).
({String game, String outcome})? earnGameArgs(List<dynamic> args) {
  final p = _payload(args, 'earnGame');
  final game = p?['game'], outcome = p?['outcome'];
  if (game is! String || outcome is! String) return null;
  return (game: game, outcome: outcome);
}

/// Mã bài của `earnGame` `dan-cam` (chỉ để ghi — R-CAM-4); thiếu / sai dạng → `null`.
String? earnGameSong(List<dynamic> args) {
  final s = _payload(args, 'earnGame')?['song'];
  return s is String && s.isNotEmpty ? s : null;
}

/// Trả lời `earnGame` (docs/bridge.md): điểm của trò [game] vừa cộng (R-DIEM-2/3).
Map<String, Object?> earnGameReply(String game, DiemCong c) => diemCongJson(game, c);

/// Trả lời `giveAlms` (docs/bridge.md, R-TIEN-8): được → số dư + bản ghi mới; không → lý do (`given` / `short`) + số dư.
Map<String, Object?> giveAlmsReply(({bool ok, String? reason, int balance, ({int lastDay, int count}) alms}) r) => r.ok
    ? {'ok': true, 'balance': r.balance, 'alms': {'lastDay': r.alms.lastDay, 'count': r.alms.count}}
    : {'ok': false, 'reason': r.reason, 'balance': r.balance};

/// Sự kiện `giveAlms` (payload rỗng)?
bool isGiveAlms(List<dynamic> args) => args.isNotEmpty && args.first is Map && (args.first as Map)['type'] == 'giveAlms';

Map<dynamic, dynamic>? _payload(List<dynamic> args, String type) {
  if (args.isEmpty) return null;
  final e = args.first;
  if (e is! Map || e['type'] != type) return null;
  final p = e['payload'];
  return p is Map ? p : null;
}
