/// Trang phục (R-TP-1…3, R-TP-6): 7 vị trí, danh mục món / bộ + giá, đồ đã có / đang mặc, luật mặc / cởi.
/// **Một nguồn luật** — bản TS chép ở `web/src/zones/trangPhuc.ts` (đổi luật → sửa cả hai, test cùng ví dụ sổ `TP.md`).
/// Mua ở `wallet.dart` `buyOutfit`; lưu ở `progress_store.dart` (khoá `phuc.co`, `phuc.mac`). Thuần Dart.
library;

/// 7 vị trí (như 摩尔, bỏ "Nền") theo thứ tự lọc của túi đồ (R-TP-3).
const outfitSlots = ['dau', 'mat', 'co', 'tay', 'than', 'chan', 'trang-tri'];

/// Một món trang phục: [price] Văn tiền (0 = đồ nhập môn, không bán).
typedef OutfitItem = ({String id, String name, String slot, String set, int price});

/// Một bộ: các món theo thứ tự trên trang sách mẫu.
typedef OutfitSet = ({String id, String name, List<String> items});

/// Bộ nhập môn — đồ nhân vật đang mặc: luôn có, không bán, không vào sách mẫu (R-TP-2, R-TP-3).
const baseSet = 'nhap-mon';

/// Danh mục đợt 1 (sổ `TP.md`) — thứ tự = thứ tự trang sách mẫu (R-TP-1).
const List<OutfitItem> outfitItems = [
  (id: 'ao-nhap-mon', name: 'Áo nhập môn', slot: 'than', set: baseSet, price: 0),
  (id: 'giay-nhap-mon', name: 'Giày nhập môn', slot: 'chan', set: baseSet, price: 0),
  (id: 'khan-vuong', name: 'Khăn vuông thư sinh', slot: 'dau', set: 'thu-sinh', price: 80),
  (id: 'ao-giao-linh', name: 'Áo giao lĩnh xanh trúc', slot: 'than', set: 'thu-sinh', price: 180),
  (id: 'giay-vai-den', name: 'Giày vải đen', slot: 'chan', set: 'thu-sinh', price: 70),
  (id: 'tui-sach', name: 'Túi sách đeo hông', slot: 'trang-tri', set: 'thu-sinh', price: 50),
  (id: 'non-la', name: 'Nón lá tre', slot: 'dau', set: 'nong-gia', price: 70),
  (id: 'ao-vai-tho', name: 'Áo ngắn vải thô', slot: 'than', set: 'nong-gia', price: 150),
  (id: 'giay-co', name: 'Giày cỏ', slot: 'chan', set: 'nong-gia', price: 60),
  (id: 'tram-hoa-dao', name: 'Trâm hoa đào', slot: 'dau', set: 'du-xuan', price: 60),
  (id: 'khan-lua', name: 'Khăn lụa quàng cổ', slot: 'co', set: 'du-xuan', price: 60),
  (id: 'quat-tron', name: 'Quạt tròn', slot: 'tay', set: 'du-xuan', price: 70),
];

/// Bộ (Bộ nhập môn đầu tiên — ô "Cả bộ" luôn có; sách mẫu bỏ bộ này).
const List<OutfitSet> outfitSets = [
  (id: baseSet, name: 'Bộ nhập môn', items: ['ao-nhap-mon', 'giay-nhap-mon']),
  (id: 'thu-sinh', name: 'Thư sinh', items: ['khan-vuong', 'ao-giao-linh', 'giay-vai-den', 'tui-sach']),
  (id: 'nong-gia', name: 'Nông gia', items: ['non-la', 'ao-vai-tho', 'giay-co']),
  (id: 'du-xuan', name: 'Du xuân', items: ['tram-hoa-dao', 'khan-lua', 'quat-tron']),
];

/// Món theo mã; lạ → `null`.
OutfitItem? outfitItem(String id) {
  for (final i in outfitItems) {
    if (i.id == id) return i;
  }
  return null;
}

/// Món nhập môn (luôn có, không bán)?
bool isBaseItem(String id) => outfitItem(id)?.set == baseSet;

/// Món nhập môn của vị trí (Thân / Chân — cởi thì về món này); vị trí khác → `null`.
String? baseItemOf(String slot) => switch (slot) {
      'than' => 'ao-nhap-mon',
      'chan' => 'giay-nhap-mon',
      _ => null,
    };

/// Đồ đã mua ([owned], thứ tự mua — không gồm đồ nhập môn) + đang mặc ([worn]: vị trí → mã; Thân / Chân luôn có).
class OutfitState {
  const OutfitState({this.owned = const [], this.worn = defaultWorn});

  static const defaultWorn = {'than': 'ao-nhap-mon', 'chan': 'giay-nhap-mon'};

  final List<String> owned;
  final Map<String, String> worn;

  /// Đã có [id] (đã mua hoặc đồ nhập môn)?
  bool owns(String id) => isBaseItem(id) || owned.contains(id);

  /// Đọc từ kho (R-TP-6): món lạ / trùng / nhập môn bỏ khỏi đã mua; món đang mặc lạ / chưa có / sai vị trí bỏ; Thân / Chân
  /// trống → đồ nhập môn.
  factory OutfitState.fromJson(Object? owned, Object? worn) {
    final co = <String>[
      if (owned is List)
        for (final v in owned)
          if (v is String && outfitItem(v) != null && !isBaseItem(v)) v,
    ];
    final s = OutfitState(owned: co.toSet().toList(), worn: const {});
    final mac = <String, String>{};
    if (worn is Map) {
      for (final e in worn.entries) {
        final k = e.key, v = e.value;
        if (k is String && v is String && outfitItem(v)?.slot == k && s.owns(v)) mac[k] = v;
      }
    }
    return OutfitState(owned: s.owned, worn: _withBase(mac));
  }

  Map<String, Object?> toJson() => {'co': owned, 'mac': worn};
}

/// Thêm đồ nhập môn vào Thân / Chân còn trống; thứ tự theo [outfitSlots].
Map<String, String> _withBase(Map<String, String> m) => {
      for (final s in outfitSlots) s: ?(m[s] ?? baseItemOf(s)),
    };

/// Lỗi — `wire` là `reason` trên cầu nối `outfitAct` (docs/bridge.md).
enum OutfitError {
  /// thiếu tiền ([OutfitRefused.short] = còn thiếu)
  short('short'),

  /// đã có món này (mua trùng)
  owned('owned'),

  /// chưa có món / bộ chưa có món nào (mặc)
  notOwned('not-owned'),

  /// mã món / vị trí / bộ lạ, món nhập môn (mua)
  invalid('invalid'),

  /// thao tác lạ / thiếu tham số
  bad('bad');

  const OutfitError(this.wire);

  final String wire;
}

sealed class OutfitResult {
  const OutfitResult();
}

/// Làm được: trạng thái mới + tiền đổi ([amount] âm khi mua).
class OutfitDone extends OutfitResult {
  const OutfitDone(this.outfit, {this.amount = 0});

  final OutfitState outfit;
  final int amount;
}

class OutfitRefused extends OutfitResult {
  const OutfitRefused(this.error, {this.short = 0});

  final OutfitError error;
  final int short;

  @override
  bool operator ==(Object other) => other is OutfitRefused && other.error == error && other.short == short;

  @override
  int get hashCode => Object.hash(error, short);

  @override
  String toString() => 'OutfitRefused($error, $short)';
}

/// Mặc [id] (R-TP-3): lạ → `invalid`; chưa có → `notOwned`; được → thay món cùng vị trí.
OutfitResult wearOutfit(OutfitState s, String id) {
  final item = outfitItem(id);
  if (item == null) return const OutfitRefused(OutfitError.invalid);
  if (!s.owns(id)) return const OutfitRefused(OutfitError.notOwned);
  return OutfitDone(OutfitState(owned: s.owned, worn: _withBase({...s.worn, item.slot: id})));
}

/// Cởi vị trí [slot] (R-TP-3): Thân / Chân → đồ nhập môn, vị trí khác → trống; vị trí lạ → `invalid`.
OutfitResult takeOffOutfit(OutfitState s, String slot) {
  if (!outfitSlots.contains(slot)) return const OutfitRefused(OutfitError.invalid);
  return OutfitDone(OutfitState(owned: s.owned, worn: _withBase({...s.worn}..remove(slot))));
}

/// Mặc cả bộ [set] (R-TP-3): mọi món **đã có** của bộ; bộ lạ → `invalid`; chưa có món nào → `notOwned`.
OutfitResult wearOutfitSet(OutfitState s, String set) {
  final b = outfitSets.where((x) => x.id == set).firstOrNull;
  if (b == null) return const OutfitRefused(OutfitError.invalid);
  final have = b.items.where(s.owns).toList();
  if (have.isEmpty) return const OutfitRefused(OutfitError.notOwned);
  return OutfitDone(OutfitState(owned: s.owned, worn: _withBase({...s.worn, for (final id in have) outfitItem(id)!.slot: id})));
}
