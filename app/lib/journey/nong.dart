/// Nông trại ở Nhà của ta (R-NONG-1…11): chuồng gà (rắc thóc → trứng), chuồng bò con (cỏ khô → sữa), ao cá (đàn cá ≤ 18 con
/// mua cá giống thả vào, câu rút con trong ao, thanh đói trang trí, cá lớn sau 24 giờ — V-130), giàn bầu bí (2 gốc), kho sản phẩm
/// + bán ở cửa hàng gia viên. **Một nguồn luật** — bản TS chép ở `web/src/zones/nong.ts`
/// (đổi luật → sửa cả hai, test hai phía cùng ví dụ sổ). Nhịp ngày theo ngày giờ VN (`vnDay`). Thuần Dart, không lưu
/// (lưu: `progress_store.dart` khoá `nong.state`).
library;

import 'garden.dart' show Garden;

/// Giá bán ở cửa hàng gia viên (R-NONG-7) — Văn tiền / cái; không tính trần 60 của vườn. Cỏ khô không bán.
/// Cá lớn (`ca-…-lon`, R-NONG-10) bán ×2.
const nongPrices = {
  'trung': 4,
  'ca-diec': 3,
  'ca-chep': 6,
  'ca-vang': 12,
  'ca-diec-lon': 6,
  'ca-chep-lon': 12,
  'ca-vang-lon': 24,
  'sua': 12,
  'bau': 8,
  'dua-leo': 6,
};

/// Cỏ khô (R-NONG-5) — chỉ cho bò ăn.
const hayItem = 'co-kho';

/// Thức ăn cá (R-NONG-10) — mua ở cửa hàng, không bán.
const fishFood = 'thuc-an-ca';

/// Mọi mã trong kho nông trại.
const nongItems = [...['trung', 'ca-diec', 'ca-chep', 'ca-vang', 'ca-diec-lon', 'ca-chep-lon', 'ca-vang-lon', 'sua', 'bau', 'dua-leo'], hayItem, fishFood];

/// Ba loại cá trong ao (R-NONG-10) theo thứ tự xếp khi câu; trọng số cắn câu (R-NONG-3).
const fishKinds = ['ca-diec', 'ca-chep', 'ca-vang'];
const fishWeight = {'ca-diec': 3, 'ca-chep': 2, 'ca-vang': 1};

/// Danh mục nông trại (R-NONG-11) — tách khỏi hạt / phân vườn (sẽ chuyển sang Cửa hàng nông trại V-131): cá giống (Văn / con)
/// + thức ăn cá (Văn / gói).
const fishSeedPrices = {'ca-diec': 2, 'ca-chep': 4, 'ca-vang': 8};
const fishFoodPrice = 4;

/// Ao tối đa 18 con; thanh đói đầy 1440 (−1 / phút), 1 gói +480; ở ao ≥ 24 giờ → cá lớn (R-NONG-10).
const pondMax = 18;
const foodMax = 1440;
const foodPerPack = 480;
const bigFishMs = 24 * 3600 * 1000;

/// Mã kho của cá lớn loại [kind].
String bigFishItem(String kind) => '$kind-lon';

/// Một con cá trong ao: loại + lúc thả (ms).
class Fish {
  const Fish(this.k, this.t);

  final String k;
  final int t;

  Map<String, Object?> toJson() => {'k': k, 't': t};
}

/// Con [f] đã thành cá lớn lúc [now].
bool isBigFish(Fish f, int now) => now - f.t >= bigFishMs;

/// Mỗi lần nhặt: 3 trứng (R-NONG-2), 1 sữa (R-NONG-4).
const penYield = {'ga': 3, 'bo': 1};

/// Sản phẩm của chuồng.
const penProduct = {'ga': 'trung', 'bo': 'sua'};

/// Phút giờ thật tới chín của 2 gốc giàn (R-NONG-6) + số quả mỗi lần hái.
const vineMinutes = {'bau': 240, 'dua-leo': 180};
const vineYield = 3;

class NongState {
  const NongState({this.gaFed = -1, this.boFed = -1, this.pond, this.food = 0, this.foodAt = 0, this.vines = const {}, this.kho = const {}});

  /// Mới: chưa cho ăn, chưa có ao (lần nạp đầu tặng 3 cá — [withStarterPond]), giàn trống, kho trống.
  static const fresh = NongState();

  /// Ngày VN lần rắc thóc / cho cỏ còn chờ lấy sản phẩm; −1 = không.
  final int gaFed;
  final int boFed;

  /// Đàn cá trong ao (R-NONG-10); `null` = chưa có ao (bản lưu cũ / người mới — chưa tặng cá khởi đầu).
  final List<Fish>? pond;

  /// Thanh đói tại lúc [foodAt] (ms) — giảm 1 / phút sau đó ([hungerNow]).
  final int food;
  final int foodAt;

  /// Lúc gieo (ms) gốc `bau` / `dua-leo`; không có = trống.
  final Map<String, int> vines;

  /// Kho nông trại: mã → số cái.
  final Map<String, int> kho;

  /// Cá trong ao (chưa có ao = trống).
  List<Fish> get fish => pond ?? const [];

  int fedOf(String pen) => pen == 'ga' ? gaFed : boFed;

  NongState copyWith({int? gaFed, int? boFed, List<Fish>? pond, int? food, int? foodAt, Map<String, int>? vines, Map<String, int>? kho}) => NongState(
        gaFed: gaFed ?? this.gaFed,
        boFed: boFed ?? this.boFed,
        pond: pond ?? this.pond,
        food: food ?? this.food,
        foodAt: foodAt ?? this.foodAt,
        vines: vines ?? this.vines,
        kho: kho ?? this.kho,
      );

  NongState withFed(String pen, int day) => pen == 'ga' ? copyWith(gaFed: day) : copyWith(boFed: day);

  Map<String, Object?> toJson() => {
        'gaFed': gaFed,
        'boFed': boFed,
        if (pond != null) 'pond': [for (final f in pond!) f.toJson()],
        'food': food,
        'foodAt': foodAt,
        'vines': vines,
        'kho': {for (final e in kho.entries) if (e.value > 0) e.key: e.value},
      };

  /// Đọc bản đã lưu; sai dạng → mặc định; mã lạ / số ≤ 0 bỏ; ao quá 18 con cắt bớt; `fishDay` / `fishN` bản cũ bỏ qua.
  factory NongState.fromJson(Object? j) {
    if (j is! Map) return fresh;
    int i(Object? v, int d) => v is int ? v : d;
    final vines = <String, int>{};
    final v = j['vines'];
    if (v is Map) {
      for (final e in v.entries) {
        if (vineMinutes.containsKey(e.key) && e.value is int && (e.value as int) > 0) vines[e.key as String] = e.value as int;
      }
    }
    final kho = <String, int>{};
    final k = j['kho'];
    if (k is Map) {
      for (final e in k.entries) {
        if (nongItems.contains(e.key) && e.value is int && (e.value as int) > 0) kho[e.key as String] = e.value as int;
      }
    }
    List<Fish>? pond;
    final p = j['pond'];
    if (p is List) {
      pond = [
        for (final e in p)
          if (e is Map && fishKinds.contains(e['k']) && e['t'] is int) Fish(e['k'] as String, e['t'] as int),
      ].take(pondMax).toList();
    }
    final food = i(j['food'], 0);
    return NongState(
      gaFed: i(j['gaFed'], -1),
      boFed: i(j['boFed'], -1),
      pond: pond,
      food: food < 0 ? 0 : (food > foodMax ? foodMax : food),
      foodAt: i(j['foodAt'], 0),
      vines: vines,
      kho: kho,
    );
  }
}

/// Lỗi — `wire` là `reason` trên cầu nối `nongAct` (docs/bridge.md).
enum NongError {
  noFeed('no-feed'),
  fed('fed'),
  ready('ready'),
  none('none'),
  busy('busy'),
  notRipe('not-ripe'),
  empty('empty'),
  short('short'),
  full('full'),
  bad('bad');

  const NongError(this.wire);

  final String wire;
}

sealed class NongResult {
  const NongResult();
}

/// Làm được: nông trại mới; [garden] vườn mới (chỉ khi rắc thóc — kho Lúa trừ 1); [amount] Văn tiền cộng (bán);
/// (âm = trừ khi mua — R-NONG-11); [got] số cái vào kho / đã bán / đã mua; [item] mã kho của cá vừa câu (cá lớn `ca-…-lon`).
class NongDone extends NongResult {
  const NongDone(this.nong, {this.garden, this.amount = 0, this.got = 0, this.item});

  final NongState nong;
  final Garden? garden;
  final int amount;
  final int got;
  final String? item;
}

class NongRefused extends NongResult {
  const NongRefused(this.error, {this.short = 0});

  final NongError error;

  /// Còn thiếu bao nhiêu Văn tiền (`short`).
  final int short;

  @override
  bool operator ==(Object other) => other is NongRefused && other.error == error && other.short == short;

  @override
  int get hashCode => Object.hash(error, short);

  @override
  String toString() => 'NongRefused($error, short: $short)';
}

Map<String, int> _add(Map<String, int> m, String k, int n) {
  final out = {...m, k: (m[k] ?? 0) + n};
  if (out[k]! <= 0) out.remove(k);
  return out;
}

/// Chuồng [pen] có sản phẩm chờ lấy hôm [today]: đã cho ăn hôm trước.
bool penReady(NongState s, String pen, int today) => s.fedOf(pen) >= 0 && today > s.fedOf(pen);

/// Rắc thóc (`ga`, 1 Lúa kho vườn — R-NONG-2) / cho cỏ (`bo`, 1 Cỏ khô — R-NONG-4) ngày VN [today].
NongResult feedPen(NongState s, Garden g, String pen, int today) {
  if (!penYield.containsKey(pen)) return const NongRefused(NongError.bad);
  if (penReady(s, pen, today)) return const NongRefused(NongError.ready);
  if (s.fedOf(pen) == today) return const NongRefused(NongError.fed);
  if (pen == 'ga') {
    final lua = g.barn['lua'] ?? 0;
    if (lua <= 0) return const NongRefused(NongError.noFeed);
    return NongDone(s.withFed(pen, today), garden: g.copyWith(barn: _add(g.barn, 'lua', -1)));
  }
  if ((s.kho[hayItem] ?? 0) <= 0) return const NongRefused(NongError.noFeed);
  return NongDone(s.withFed(pen, today).copyWith(kho: _add(s.kho, hayItem, -1)));
}

/// Nhặt trứng / lấy sữa (R-NONG-2, R-NONG-4).
NongResult takePen(NongState s, String pen, int today) {
  if (!penYield.containsKey(pen)) return const NongRefused(NongError.bad);
  if (!penReady(s, pen, today)) return const NongRefused(NongError.none);
  final n = penYield[pen]!;
  return NongDone(s.withFed(pen, -1).copyWith(kho: _add(s.kho, penProduct[pen]!, n)), got: n);
}

/// Thanh đói lúc [now] (ms): giảm 1 / phút từ [NongState.foodAt], 0 … 1440 (R-NONG-10 — chỉ trang trí).
int hungerNow(NongState s, int now) {
  final n = s.food - ((now - s.foodAt) ~/ 60000);
  return n < 0 ? 0 : (n > foodMax ? foodMax : n);
}

/// Chưa có ao → tặng 2 diếc + 1 chép thả lúc [now], thanh đói đầy (R-NONG-10); đã có ao → giữ nguyên.
NongState withStarterPond(NongState s, int now) =>
    s.pond != null ? s : s.copyWith(pond: [Fish('ca-diec', now), Fish('ca-diec', now), Fish('ca-chep', now)], food: foodMax, foodAt: now);

/// Cá trong ao theo thứ tự câu: diếc → chép → vàng, cùng loại con thả trước đứng trước (R-NONG-3).
List<Fish> pondOrder(List<Fish> pond) {
  final out = [...pond];
  out.sort((a, b) {
    final k = fishKinds.indexOf(a.k).compareTo(fishKinds.indexOf(b.k));
    return k != 0 ? k : a.t.compareTo(b.t);
  });
  return out;
}

/// Cho cá ăn (R-NONG-10): −1 Thức ăn cá → thanh +480, tối đa 1440; đầy → `fed`; hết gói → `no-feed`.
NongResult feedFish(NongState s, int now) {
  final h = hungerNow(s, now);
  if (h >= foodMax) return const NongRefused(NongError.fed);
  if ((s.kho[fishFood] ?? 0) <= 0) return const NongRefused(NongError.noFeed);
  final n = h + foodPerPack;
  return NongDone(s.copyWith(food: n > foodMax ? foodMax : n, foodAt: now, kho: _add(s.kho, fishFood, -1)));
}

/// Mua [count] [item] (cá giống `ca-diec` / `ca-chep` / `ca-vang` thả vào ao lúc [now] · `thuc-an-ca` vào kho) với [coins] Văn
/// (R-NONG-11). Cá cắt theo chỗ còn trong ao; ao đầy → `full`; thiếu tiền → `short` (+ số thiếu).
NongResult buyNong(NongState s, String item, int coins, int now, {int count = 1}) {
  final want = count < 1 ? 1 : count;
  final seed = fishSeedPrices[item];
  if (seed == null && item != fishFood) return const NongRefused(NongError.bad);
  final room = pondMax - s.fish.length;
  if (seed != null && room <= 0) return const NongRefused(NongError.full);
  final n = seed != null && want > room ? room : want;
  final cost = n * (seed ?? fishFoodPrice);
  if (coins < cost) return NongRefused(NongError.short, short: cost - coins);
  final next = seed != null ? s.copyWith(pond: [...s.fish, for (var i = 0; i < n; i++) Fish(item, now)]) : s.copyWith(kho: _add(s.kho, fishFood, n));
  return NongDone(next, amount: -cost, got: n);
}

/// Giật cần đúng lúc (R-NONG-3): 1 con trong ao rời ao vào kho — chọn theo trọng số loại với số ngẫu nhiên [r] ∈ [0; 1);
/// đã ở ao ≥ 24 giờ → cá lớn. Ao trống → `empty`.
NongResult catchFish(NongState s, int now, double r) {
  final order = pondOrder(s.fish);
  if (order.isEmpty) return const NongRefused(NongError.empty);
  final total = order.fold<int>(0, (a, f) => a + fishWeight[f.k]!);
  var x = r.clamp(0, 0.999999) * total;
  var pick = order.last;
  for (final f in order) {
    x -= fishWeight[f.k]!;
    if (x < 0) {
      pick = f;
      break;
    }
  }
  final item = isBigFish(pick, now) ? bigFishItem(pick.k) : pick.k;
  final rest = [...order]..remove(pick);
  return NongDone(s.copyWith(pond: rest, kho: _add(s.kho, item, 1)), got: 1, item: item);
}

/// Dáng gốc giàn [vine] lúc [now] (ms): `trong` · `mam` (< 10 %) · `leo` (≤ 50 %) · `phu` (< 100 %) · `chin` (R-NONG-6).
/// [speed] chỉ dùng ở chế độ thử.
String vineStage(NongState s, String vine, int now, {double speed = 1}) {
  final t = s.vines[vine];
  final m = vineMinutes[vine];
  if (t == null || m == null) return 'trong';
  final f = (now - t) * speed / (m * 60000);
  if (f >= 1) return 'chin';
  if (f > 0.5) return 'phu';
  if (f >= 0.1) return 'leo';
  return 'mam';
}

/// Gieo gốc [vine] (miễn phí — R-NONG-6).
NongResult sowVine(NongState s, String vine, int now) {
  if (!vineMinutes.containsKey(vine)) return const NongRefused(NongError.bad);
  if (s.vines.containsKey(vine)) return const NongRefused(NongError.busy);
  return NongDone(s.copyWith(vines: {...s.vines, vine: now}));
}

/// Hái gốc [vine] đã chín → +3 quả, gốc trống (R-NONG-6).
NongResult pickVine(NongState s, String vine, int now, {double speed = 1}) {
  if (!vineMinutes.containsKey(vine)) return const NongRefused(NongError.bad);
  if (!s.vines.containsKey(vine)) return const NongRefused(NongError.empty);
  if (vineStage(s, vine, now, speed: speed) != 'chin') return const NongRefused(NongError.notRipe);
  return NongDone(s.copyWith(vines: {...s.vines}..remove(vine), kho: _add(s.kho, vine, vineYield)), got: vineYield);
}

/// +[n] Cỏ khô (nhổ cỏ — R-NONG-5).
NongState addHay(NongState s, int n) => s.copyWith(kho: _add(s.kho, hayItem, n));

/// Bán [item] (`null` = bán hết) ở cửa hàng gia viên — không trần (R-NONG-7); có [item] và [count] → tối đa [count] cái
/// (chạm thẻ = 1 — V-121).
NongResult sellNong(NongState s, String? item, {int? count}) {
  if (item != null && !nongPrices.containsKey(item)) return const NongRefused(NongError.bad);
  final kinds = item == null ? nongPrices.keys : [item];
  final kho = {...s.kho};
  var amount = 0;
  var got = 0;
  final max = item != null && count != null ? (count < 1 ? 1 : count) : null;
  for (final k in kinds) {
    final have = kho[k] ?? 0;
    final n = max != null && max < have ? max : have;
    if (n <= 0) continue;
    amount += n * nongPrices[k]!;
    got += n;
    if (have - n > 0) {
      kho[k] = have - n;
    } else {
      kho.remove(k);
    }
  }
  if (got == 0) return const NongRefused(NongError.empty);
  return NongDone(s.copyWith(kho: kho), amount: amount, got: got);
}
