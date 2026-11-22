/// Nông trại ở Nhà của ta (R-NONG-1…15): chuồng gà (no đủ 24 giờ → trứng), chuồng bò con (→ sữa), ao cá (đàn cá ≤ 18 con
/// thả cá giống từ Kho nông trại, câu rút con trong ao, cá lớn theo loài — V-130), **thùng thức ăn chung + no / đói từng con** (V-145:
/// hết no tự ăn 1 phần đúng món từ thùng — [settleNong]), giàn bầu bí (2 gốc), kho sản phẩm + bán ở cửa hàng gia viên. **Một nguồn luật** — bản TS chép ở `web/src/zones/nong.ts`
/// (đổi luật → sửa cả hai, test hai phía cùng ví dụ sổ). Nhịp ngày theo ngày giờ VN (`vnDay`). Thuần Dart, không lưu
/// (lưu: `progress_store.dart` khoá `nong.state`).
library;

import 'garden.dart' show Garden;
import 'nong_gian.dart';
import 'nong_loai.dart';
import 'nong_no.dart';

export 'nong_gian.dart';
export 'nong_loai.dart';
export 'nong_no.dart';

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
  'trung-vit': 6,
  'trung-ngong': 10,
  'long-tho': 8,
  'bau': 8,
  'dua-leo': 6,
};

/// Cỏ khô (R-NONG-5) — chỉ cho bò ăn.
const hayItem = 'co-kho';

/// Thức ăn cá (R-NONG-10) — mua ở cửa hàng, không bán.
const fishFood = 'thuc-an-ca';

/// Mọi mã trong kho nông trại.
final nongItems = [...nongPrices.keys, hayItem, fishFood];

/// Ba loại cá trong ao (R-NONG-10) theo thứ tự xếp khi câu; trọng số cắn câu (R-NONG-3).
const fishKinds = ['ca-diec', 'ca-chep', 'ca-vang'];
const fishWeight = {'ca-diec': 3, 'ca-chep': 2, 'ca-vang': 1};

/// Thức ăn cá (Văn / gói — R-NONG-11).
const fishFoodPrice = 3;

/// Vật nuôi mua ở Cửa hàng nông trại → Kho nông trại, chưa thả (R-NONG-12/13, V-131); vịt · ngỗng · thỏ (V-196), cá giống từng
/// loài (V-195).
const animals = ['ga-trang', 'ga-nau', 'vit', 'ngong', 'tho', 'bo-con', 'ca-diec-giong', 'ca-chep-giong', 'ca-vang-giong'];

/// Danh mục Cửa hàng nông trại (Văn / con · gói), theo thứ tự thẻ (R-NONG-11/17).
const farmGoods = {
  'ga-trang': 20,
  'ga-nau': 25,
  'vit': 30,
  'ngong': 45,
  'tho': 35,
  'bo-con': 60,
  'ca-diec-giong': 8,
  'ca-chep-giong': 12,
  'ca-vang-giong': 20,
  fishFood: fishFoodPrice,
};

/// 4 gà tặng sẵn của bản lưu trước L-?1 (đứng đầu bầy) — chỉ để bỏ khi chuyển bản ([NongState.fromJson]); không có gà sẵn
/// (R-NONG-13). Sức chứa sân gà 8, chuồng bò 2.
const gaGift = ['trang', 'nau', 'trang', 'nau'];
const gaMax = 8;
const boMax = 2;

/// Ao tối đa 18 con (R-NONG-10).
const pondMax = 18;

/// Mã kho của cá lớn loại [kind].
String bigFishItem(String kind) => '$kind-lon';

/// Một con cá trong ao: loại + lúc thả (ms) + [life] (no / tiến độ lớn — V-145).
class Fish {
  const Fish(this.k, this.t, [this.life = const Life(-1, -1)]);

  final String k;
  final int t;
  final Life life;

  Map<String, Object?> toJson() => {'k': k, 't': t, ...life.toJson()};

  @override
  bool operator ==(Object other) => other is Fish && other.k == k && other.t == t && other.life == life;

  @override
  int get hashCode => Object.hash(k, t, life);
}

/// Con [f] (đã tính tới lúc xem — [settleNong]) đã thành cá lớn (R-NONG-10).
bool isBigFish(Fish f) => f.life.p >= fishGrowMs[f.k]!;

/// Chuồng hợp lệ.
const pens = ['ga', 'bo'];

/// Sản phẩm của chuồng.
const penProduct = {'ga': 'trung', 'bo': 'sua'};

class NongState {
  const NongState({
    this.ga = const [],
    this.gaLife = const [],
    this.bo = 0,
    this.boLife = const [],
    this.thu = const {},
    this.nuoi = const {},
    this.pond,
    this.thung = const {},
    this.at = 0,
    this.camCau = false,
    this.vines = const {},
    this.kho = const {},
  });

  /// Mới: không vật nuôi (L-?1), chưa có ao (lần nạp đầu → ao trống — [withStarterPond]), thùng trống, giàn trống, kho trống; mọi con vừa no lúc tính đầu.
  static const fresh = NongState();

  /// Đàn gà trong sân theo thứ tự (`trang` / `nau`) — R-NONG-13; chỉ con đã thả (L-?1), bản lưu thiếu = không có.
  final List<String> ga;

  /// No / tiến độ trứng từng gà (cùng thứ tự [ga]) — R-NONG-15; thiếu con = chưa biết ([settleNong] cho vừa no).
  final List<Life> gaLife;

  /// Số bò con trong chuồng (0–2); bản lưu thiếu = 0.
  final int bo;

  /// No / tiến độ sữa từng bò con.
  final List<Life> boLife;

  /// Vịt / ngỗng / thỏ từng con (no / tiến độ sản phẩm — R-NONG-17, V-196): loài → đời từng con; thiếu loài = chưa có con.
  final Map<String, List<Life>> thu;

  /// Vật nuôi đã mua chưa thả (Kho nông trại — R-NONG-12): mã → số con.
  final Map<String, int> nuoi;

  /// Đàn cá trong ao (R-NONG-10); `null` = chưa có ao (bản lưu cũ / người mới — chưa tặng cá khởi đầu).
  final List<Fish>? pond;

  /// Thùng thức ăn chung (R-NONG-14): món → phần.
  final Map<String, int> thung;

  /// Lúc đã tính tới (ms; 0 = chưa — lần tính đầu lấy giờ lúc đó).
  final int at;

  /// Ao đang cấm câu (R-NONG-16 — V-172); bản lưu thiếu = mở.
  final bool camCau;

  /// Lúc gieo (ms) gốc `bau` / `dua-leo`; không có = trống.
  final Map<String, int> vines;

  /// Kho nông trại: mã → số cái.
  final Map<String, int> kho;

  /// Cá trong ao (chưa có ao = trống).
  List<Fish> get fish => pond ?? const [];

  /// Đời từng con của loài [k] (`ga`, `bo`, `vit`, `ngong`, `tho`).
  List<Life> livesOf(String k) => k == 'ga' ? gaLife : (k == 'bo' ? boLife : (thu[k] ?? const []));

  NongState copyWith({
    List<String>? ga,
    List<Life>? gaLife,
    int? bo,
    List<Life>? boLife,
    Map<String, List<Life>>? thu,
    Map<String, int>? nuoi,
    List<Fish>? pond,
    Map<String, int>? thung,
    int? at,
    bool? camCau,
    Map<String, int>? vines,
    Map<String, int>? kho,
  }) =>
      NongState(
        ga: ga ?? this.ga,
        gaLife: gaLife ?? this.gaLife,
        bo: bo ?? this.bo,
        boLife: boLife ?? this.boLife,
        thu: thu ?? this.thu,
        nuoi: nuoi ?? this.nuoi,
        pond: pond ?? this.pond,
        thung: thung ?? this.thung,
        at: at ?? this.at,
        camCau: camCau ?? this.camCau,
        vines: vines ?? this.vines,
        kho: kho ?? this.kho,
      );

  Map<String, Object?> toJson() => {
        'ga': ga,
        'gaLife': [for (final l in gaLife) l.toJson()],
        'bo': bo,
        'boLife': [for (final l in boLife) l.toJson()],
        if (thu.values.any((l) => l.isNotEmpty))
          'thu': {
            for (final e in thu.entries)
              if (e.value.isNotEmpty) e.key: [for (final l in e.value) l.toJson()],
          },
        'nuoi': {for (final e in nuoi.entries) if (e.value > 0) e.key: e.value},
        if (pond != null) 'pond': [for (final f in pond!) f.toJson()],
        'thung': {for (final e in thung.entries) if (e.value > 0) e.key: e.value},
        'at': at,
        if (camCau) 'camCau': true,
        'vines': vines,
        'kho': {for (final e in kho.entries) if (e.value > 0) e.key: e.value},
        'that': true, // dấu "số thật" (L-?1): đã bỏ con tặng của bản cũ
      };

  /// Đọc bản đã lưu; sai dạng → mặc định; mã lạ / số ≤ 0 bỏ; ao quá 18 con cắt bớt; `fishDay` / `fishN` / `food` / `foodAt` bản cũ bỏ
  /// qua; thiếu `ga` / `bo` → 0 gà / 0 bò; chưa dấu `that` (bản trước L-?1) → bỏ con tặng ([_gifts]); thiếu đời con → vừa no (bản trước V-145: `gaFed` / `boFed` ≥ 0 → mỗi con có
  /// sẵn 1 trứng / sữa); `thu` (vịt / ngỗng / thỏ) ≤ sức chứa loài; Kho `ca-giong` cũ → `ca-diec-giong` (V-195).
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
          if (e is Map && fishKinds.contains(e['k']) && e['t'] is int) Fish(e['k'] as String, e['t'] as int, Life.parse(e, -1)),
      ].take(pondMax).toList();
    }
    final g = j['ga'];
    final ga0 = g is List ? [for (final c in g) if (c == 'trang' || c == 'nau') c as String].take(gaMax).toList() : <String>[];
    final bo = i(j['bo'], 0);
    final nuoi = <String, int>{};
    final n = j['nuoi'];
    if (n is Map) {
      for (final e in n.entries) {
        final key = e.key == oldSeed ? 'ca-diec-giong' : e.key; // cá giống chung bản cũ = cá diếc giống (V-195)
        if (animals.contains(key) && e.value is int && (e.value as int) > 0) nuoi[key as String] = (nuoi[key] ?? 0) + (e.value as int);
      }
    }
    final thu = <String, List<Life>>{};
    final th = j['thu'];
    if (th is Map) {
      for (final e in th.entries) {
        final v = e.value;
        if (thuKinds.contains(e.key) && v is List && v.isNotEmpty) {
          thu[e.key as String] = [for (final l in v.take(thuMax[e.key]!)) Life.parse(l, 0)];
        }
      }
    }
    final boN = bo < 0 ? 0 : (bo > boMax ? boMax : bo);
    List<Life> lives(Object? v, int n, Object? oldFed) {
      final a = v is List ? v : const [];
      final p0 = v is! List && i(oldFed, -1) >= 0 ? produceMs : 0; // bản cũ đã cho ăn còn chờ → sẵn 1 sản phẩm
      return [for (var k = 0; k < n; k++) Life.parse(k < a.length ? a[k] : null, p0)];
    }

    final thung = <String, int>{};
    final t = j['thung'];
    if (t is Map) {
      for (final e in t.entries) {
        if (feeds.contains(e.key) && e.value is int && (e.value as int) > 0) thung[e.key as String] = e.value as int;
      }
    }
    final at = i(j['at'], 0);
    final gift = j['that'] == true ? (ga: 0, bo: 0, drop: const <int>{}) : _gifts(ga0, boN, pond);
    return NongState(
      ga: ga0.sublist(gift.ga),
      gaLife: lives(j['gaLife'], ga0.length, j['gaFed']).sublist(gift.ga),
      bo: boN - gift.bo,
      boLife: lives(j['boLife'], boN, j['boFed']).sublist(gift.bo),
      thu: thu,
      nuoi: nuoi,
      pond: pond == null ? null : [for (var k = 0; k < pond.length; k++) if (!gift.drop.contains(k)) pond[k]],
      thung: thung,
      at: at < 0 ? 0 : at,
      camCau: j['camCau'] == true,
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
  locked('locked'),
  bad('bad');

  const NongError(this.wire);

  final String wire;
}

sealed class NongResult {
  const NongResult();
}

/// Làm được: nông trại mới; [garden] vườn mới (chỉ khi đổ Thóc vào thùng — kho Lúa trừ n); [amount] Văn tiền cộng (bán);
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

/// Loài ở chuồng [pen] (R-NONG-18): chủ chuồng (`ga` / `bo`) trước, rồi vịt · ngỗng / thỏ.
List<String> penKinds(String pen) => [pen, for (final k in thuKinds) if (thuPen[k] == pen) k];

/// Sản phẩm của loài [k].
String kindProduct(String k) => penProduct[k] ?? thuProduct[k]!;

/// Sản lượng tối đa một lần nhặt (R-NONG-13/17): mỗi con của chuồng 1 cái.
int penYield(NongState s, String pen) =>
    (pen == 'ga' ? s.ga.length : s.bo) + penKinds(pen).skip(1).fold<int>(0, (a, k) => a + s.livesOf(k).length);

/// Sản phẩm chờ của chuồng [pen] theo loại (thứ tự loài trong chuồng), bỏ loại 0 ([s] đã tính tới lúc xem).
Map<String, int> penReady(NongState s, String pen) => {
      for (final k in penKinds(pen))
        if (s.livesOf(k).any((l) => l.p >= produceMs)) kindProduct(k): s.livesOf(k).where((l) => l.p >= produceMs).length,
    };

/// Nhặt trứng / lấy sữa lúc [now] (R-NONG-2/4/17): mỗi con của chuồng (mọi loài ở chung — R-NONG-18) no đủ 24 giờ → 1 sản phẩm loài
/// nó, tiến độ con đó về 0.
NongResult takePen(NongState s0, String pen, int now) {
  if (!pens.contains(pen)) return const NongRefused(NongError.bad);
  final s = settleNong(s0, now);
  final n = penReadyCount(s, pen);
  if (n <= 0) return const NongRefused(NongError.none);
  List<Life> reset(String k) => [for (final l in s.livesOf(k)) l.p >= produceMs ? Life(l.no, 0) : l];
  var kho = s.kho;
  for (final e in penReady(s, pen).entries) {
    kho = _add(kho, e.key, e.value);
  }
  final thu = {
    for (final e in s.thu.entries) e.key: thuPen[e.key] == pen ? reset(e.key) : e.value,
  };
  final next = pen == 'ga' ? s.copyWith(gaLife: reset('ga')) : s.copyWith(boLife: reset('bo'));
  return NongDone(next.copyWith(thu: thu, kho: kho), got: n);
}

/// Chưa có ao → ao trống (R-NONG-10 — L-?1: bỏ tặng 3 cá; [now] giữ cho chữ ký cũ); đã có ao → giữ nguyên.
NongState withStarterPond(NongState s, int now) => s.pond != null ? s : s.copyWith(pond: const []);

/// Con tặng sẵn của bản lưu trước L-?1 (R-NONG-13): 4 gà đầu bầy đúng [gaGift], bò con đầu, nhóm cá thả sớm nhất nếu chỉ diếc /
/// chép (≤ 2 diếc + ≤ 1 chép — 3 cá tặng, có thể đã câu bớt). Như `dropGifts` của `web/src/zones/nong.ts`.
({int ga, int bo, Set<int> drop}) _gifts(List<String> ga, int bo, List<Fish>? pond) {
  final drop = <int>{};
  if (pond != null && pond.isNotEmpty) {
    final t0 = pond.map((f) => f.t).reduce((a, b) => a < b ? a : b);
    final first = [for (var k = 0; k < pond.length; k++) if (pond[k].t == t0) k];
    int n(String kind) => first.where((k) => pond[k].k == kind).length;
    if (n('ca-diec') + n('ca-chep') == first.length && n('ca-diec') <= 2 && n('ca-chep') <= 1) drop.addAll(first);
  }
  var isGift = ga.length >= gaGift.length;
  for (var k = 0; isGift && k < gaGift.length; k++) {
    isGift = ga[k] == gaGift[k];
  }
  return (ga: isGift ? gaGift.length : 0, bo: bo > 0 ? 1 : 0, drop: drop);
}

/// Cá trong ao theo thứ tự câu: diếc → chép → vàng, cùng loại con thả trước đứng trước (R-NONG-3).
List<Fish> pondOrder(List<Fish> pond) {
  final out = [...pond];
  out.sort((a, b) {
    final k = fishKinds.indexOf(a.k).compareTo(fishKinds.indexOf(b.k));
    return k != 0 ? k : a.t.compareTo(b.t);
  });
  return out;
}

/// Mua [count] [item] ở Cửa hàng nông trại với [coins] Văn (R-NONG-11): vật nuôi → Kho nông trại (chưa thả), `thuc-an-ca` → kho.
/// Mã lạ → `bad`; thiếu tiền → `short` (+ số thiếu).
NongResult buyNong(NongState s, String item, int coins, {int count = 1}) {
  final n = count < 1 ? 1 : count;
  final price = farmGoods[item];
  if (price == null) return const NongRefused(NongError.bad);
  final cost = n * price;
  if (coins < cost) return NongRefused(NongError.short, short: cost - coins);
  final next = animals.contains(item) ? s.copyWith(nuoi: _add(s.nuoi, item, n)) : s.copyWith(kho: _add(s.kho, fishFood, n));
  return NongDone(next, amount: -cost, got: n);
}

/// Thả 1 vật nuôi từ Kho nông trại (R-NONG-13/17): gà → sân gà (≤ 8, đúng màu), vịt / ngỗng → sân gà, bò con → chuồng (≤ 2), thỏ
/// → chuồng bò (sức chứa từng loài — [thuMax]), cá giống → ao **đúng loài** (≤ 18, lúc thả = [now] — V-195). Không có trong kho →
/// `empty`; đầy → `full` (giữ trong kho).
NongResult releaseAnimal(NongState s0, String item, int now) {
  if (!animals.contains(item)) return const NongRefused(NongError.bad);
  final s = settleNong(s0, now);
  if ((s.nuoi[item] ?? 0) <= 0) return const NongRefused(NongError.empty);
  final nuoi = _add(s.nuoi, item, -1);
  if (item == 'ga-trang' || item == 'ga-nau') {
    if (s.ga.length >= gaMax) return const NongRefused(NongError.full);
    return NongDone(s.copyWith(nuoi: nuoi, ga: [...s.ga, item == 'ga-trang' ? 'trang' : 'nau'], gaLife: [...s.gaLife, Life.fresh(now)]), got: 1);
  }
  if (item == 'bo-con') {
    if (s.bo >= boMax) return const NongRefused(NongError.full);
    return NongDone(s.copyWith(nuoi: nuoi, bo: s.bo + 1, boLife: [...s.boLife, Life.fresh(now)]), got: 1);
  }
  if (thuKinds.contains(item)) {
    final l = s.livesOf(item);
    if (l.length >= thuMax[item]!) return const NongRefused(NongError.full);
    return NongDone(s.copyWith(nuoi: nuoi, thu: {...s.thu, item: [...l, Life.fresh(now)]}), got: 1);
  }
  final kind = fishSeeds[item];
  if (s.fish.length >= pondMax || kind == null) return const NongRefused(NongError.full);
  return NongDone(s.copyWith(nuoi: nuoi, pond: [...s.fish, Fish(kind, now, Life.fresh(now))]), got: 1);
}

/// Cấm câu ([on]) / mở câu ao (R-NONG-16): chỉ đổi cờ — cá vẫn ăn, lớn.
NongResult setPondLock(NongState s, bool on) => NongDone(s.copyWith(camCau: on));

/// Giật cần đúng lúc (R-NONG-3): 1 con trong ao rời ao vào kho — chọn theo trọng số loại với số ngẫu nhiên [r] ∈ [0; 1);
/// đã lớn (R-NONG-10) → cá lớn; đói vẫn câu được. Ao trống → `empty`.
NongResult catchFish(NongState s0, int now, double r) {
  if (s0.camCau) return const NongRefused(NongError.locked); // ao đang cấm câu (R-NONG-16)
  final s = settleNong(s0, now);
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
  final item = isBigFish(pick) ? bigFishItem(pick.k) : pick.k;
  final rest = [...order]..remove(pick);
  return NongDone(s.copyWith(pond: rest, kho: _add(s.kho, item, 1)), got: 1, item: item);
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
