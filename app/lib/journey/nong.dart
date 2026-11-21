/// Nông trại ở Nhà của ta (R-NONG-1…15): chuồng gà (no đủ 24 giờ → trứng), chuồng bò con (→ sữa), ao cá (đàn cá ≤ 18 con
/// thả cá giống từ Kho nông trại, câu rút con trong ao, cá lớn theo loài — V-130), **thùng thức ăn chung + no / đói từng con** (V-145:
/// hết no tự ăn 1 phần đúng món từ thùng — [settleNong]), giàn bầu bí (2 gốc), kho sản phẩm + bán ở cửa hàng gia viên. **Một nguồn luật** — bản TS chép ở `web/src/zones/nong.ts`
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

/// Thức ăn cá (Văn / gói — R-NONG-11).
const fishFoodPrice = 3;

/// Vật nuôi mua ở Cửa hàng nông trại → Kho nông trại, chưa thả (R-NONG-12/13, V-131).
const animals = ['ga-trang', 'ga-nau', 'bo-con', 'ca-giong'];

/// Danh mục Cửa hàng nông trại (Văn / con · gói), theo thứ tự thẻ (R-NONG-11).
const farmGoods = {'ga-trang': 20, 'ga-nau': 25, 'bo-con': 60, 'ca-giong': 8, fishFood: fishFoodPrice};

/// Đàn gà sẵn có: 2 trắng + 2 nâu xen kẽ (màu theo thứ tự con); sức chứa sân gà 8, chuồng bò 2 (R-NONG-13).
const gaStart = ['trang', 'nau', 'trang', 'nau'];
const gaMax = 8;
const boMax = 2;

/// Ao tối đa 18 con (R-NONG-10).
const pondMax = 18;

const _h = 3600 * 1000;

/// Món trong thùng thức ăn chung (R-NONG-14): Thóc (gà — lấy từ Lúa kho vườn), Cỏ khô (bò con), Thức ăn cá (cá).
const feeds = ['thoc', hayItem, fishFood];

/// Ai ăn món gì (R-NONG-15).
const feedOf = {'ga': 'thoc', 'bo': hayItem, 'ca': fishFood};

/// Ăn 1 phần → no 12 giờ; no cộng dồn 24 giờ → 1 trứng / 1 sữa; cá lớn khi no cộng dồn đủ thời gian của loài (R-NONG-2/4/10/15).
const fullMs = 12 * _h;
const produceMs = 24 * _h;
const fishGrowMs = {'ca-diec': 10 * _h, 'ca-chep': 16 * _h, 'ca-vang': 24 * _h};

/// Mã kho của cá lớn loại [kind].
String bigFishItem(String kind) => '$kind-lon';

/// Đời một con: [no] = no tới lúc (ms; ≤ bây giờ = đói; −1 = chưa biết → [settleNong] cho vừa no), [p] = ms no cộng dồn tính tới
/// [NongState.at] (tối đa mốc; −1 = chưa biết).
class Life {
  const Life(this.no, this.p);

  /// Con mới (thả / ao khởi đầu): vừa no lúc [now], tiến độ 0.
  Life.fresh(int now) : this(now + fullMs, 0);

  final int no;
  final int p;

  Map<String, Object?> toJson() => {'no': no, 'p': p};

  /// Đọc từ bản lưu; thiếu / sai → `no` −1, `p` = [p0].
  static Life parse(Object? v, int p0) {
    final m = v is Map ? v : const {};
    final no = m['no'];
    final p = m['p'];
    return Life(no is int ? no : -1, p is int ? (p < -1 ? -1 : p) : p0);
  }

  @override
  bool operator ==(Object other) => other is Life && other.no == no && other.p == p;

  @override
  int get hashCode => Object.hash(no, p);

  @override
  String toString() => 'Life($no, $p)';
}

/// Con đói lúc [now] (trạng thái đã tính tới [now]).
bool isHungry(Life l, int now) => l.no <= now;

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

/// Phút giờ thật tới chín của 2 gốc giàn (R-NONG-6) + số quả mỗi lần hái.
const vineMinutes = {'bau': 240, 'dua-leo': 180};
const vineYield = 3;

class NongState {
  const NongState({
    this.ga = gaStart,
    this.gaLife = const [],
    this.bo = 1,
    this.boLife = const [],
    this.nuoi = const {},
    this.pond,
    this.thung = const {},
    this.at = 0,
    this.vines = const {},
    this.kho = const {},
  });

  /// Mới: chưa có ao (lần nạp đầu tặng 3 cá — [withStarterPond]), thùng trống, giàn trống, kho trống; mọi con vừa no lúc tính đầu.
  static const fresh = NongState();

  /// Đàn gà trong sân theo thứ tự (`trang` / `nau`) — R-NONG-13; bản lưu thiếu = 4 con sẵn có.
  final List<String> ga;

  /// No / tiến độ trứng từng gà (cùng thứ tự [ga]) — R-NONG-15; thiếu con = chưa biết ([settleNong] cho vừa no).
  final List<Life> gaLife;

  /// Số bò con trong chuồng (1–2); bản lưu thiếu = 1.
  final int bo;

  /// No / tiến độ sữa từng bò con.
  final List<Life> boLife;

  /// Vật nuôi đã mua chưa thả (Kho nông trại — R-NONG-12): mã → số con.
  final Map<String, int> nuoi;

  /// Đàn cá trong ao (R-NONG-10); `null` = chưa có ao (bản lưu cũ / người mới — chưa tặng cá khởi đầu).
  final List<Fish>? pond;

  /// Thùng thức ăn chung (R-NONG-14): món → phần.
  final Map<String, int> thung;

  /// Lúc đã tính tới (ms; 0 = chưa — lần tính đầu lấy giờ lúc đó).
  final int at;

  /// Lúc gieo (ms) gốc `bau` / `dua-leo`; không có = trống.
  final Map<String, int> vines;

  /// Kho nông trại: mã → số cái.
  final Map<String, int> kho;

  /// Cá trong ao (chưa có ao = trống).
  List<Fish> get fish => pond ?? const [];

  /// Đời con của chuồng [pen].
  List<Life> livesOf(String pen) => pen == 'ga' ? gaLife : boLife;

  NongState copyWith({
    List<String>? ga,
    List<Life>? gaLife,
    int? bo,
    List<Life>? boLife,
    Map<String, int>? nuoi,
    List<Fish>? pond,
    Map<String, int>? thung,
    int? at,
    Map<String, int>? vines,
    Map<String, int>? kho,
  }) =>
      NongState(
        ga: ga ?? this.ga,
        gaLife: gaLife ?? this.gaLife,
        bo: bo ?? this.bo,
        boLife: boLife ?? this.boLife,
        nuoi: nuoi ?? this.nuoi,
        pond: pond ?? this.pond,
        thung: thung ?? this.thung,
        at: at ?? this.at,
        vines: vines ?? this.vines,
        kho: kho ?? this.kho,
      );

  Map<String, Object?> toJson() => {
        'ga': ga,
        'gaLife': [for (final l in gaLife) l.toJson()],
        'bo': bo,
        'boLife': [for (final l in boLife) l.toJson()],
        'nuoi': {for (final e in nuoi.entries) if (e.value > 0) e.key: e.value},
        if (pond != null) 'pond': [for (final f in pond!) f.toJson()],
        'thung': {for (final e in thung.entries) if (e.value > 0) e.key: e.value},
        'at': at,
        'vines': vines,
        'kho': {for (final e in kho.entries) if (e.value > 0) e.key: e.value},
      };

  /// Đọc bản đã lưu; sai dạng → mặc định; mã lạ / số ≤ 0 bỏ; ao quá 18 con cắt bớt; `fishDay` / `fishN` / `food` / `foodAt` bản cũ bỏ
  /// qua; thiếu `ga` / `bo` → 4 gà / 1 bò (bản trước V-131); thiếu đời con → vừa no (bản trước V-145: `gaFed` / `boFed` ≥ 0 → mỗi con có
  /// sẵn 1 trứng / sữa).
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
    final ga = g is List ? [for (final c in g) if (c == 'trang' || c == 'nau') c as String].take(gaMax).toList() : gaStart;
    final bo = i(j['bo'], 1);
    final nuoi = <String, int>{};
    final n = j['nuoi'];
    if (n is Map) {
      for (final e in n.entries) {
        if (animals.contains(e.key) && e.value is int && (e.value as int) > 0) nuoi[e.key as String] = e.value as int;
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
    return NongState(
      ga: ga,
      gaLife: lives(j['gaLife'], ga.length, j['gaFed']),
      bo: boN,
      boLife: lives(j['boLife'], boN, j['boFed']),
      nuoi: nuoi,
      pond: pond,
      thung: thung,
      at: at < 0 ? 0 : at,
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

/// Tính nông trại tới [now] (R-NONG-15): điền con chưa biết (vừa no lúc `at`; cá cũ: tiến độ = thời gian đã ở ao, tối đa thời gian
/// lớn), cho từng con hết no ăn đúng món từ thùng theo thứ tự hết no (đói từ trước `at` → ăn lúc `at`), cộng tiến độ thời gian no
/// (tối đa mốc), `at` = [now]. Đồng hồ lùi → không cộng.
NongState settleNong(NongState s, int now) {
  final at = s.at > 0 ? s.at : now;
  final t = now > at ? now : at;
  List<int> fill(Life l, int p0) => [l.no < 0 ? at + fullMs : l.no, l.p < 0 ? p0 : l.p];
  final ga = [for (var i = 0; i < s.ga.length; i++) fill(i < s.gaLife.length ? s.gaLife[i] : const Life(-1, 0), 0)];
  final bo = [for (var i = 0; i < s.bo; i++) fill(i < s.boLife.length ? s.boLife[i] : const Life(-1, 0), 0)];
  final pond = s.pond;
  final fish = pond == null
      ? null
      : [
          for (final f in pond) fill(f.life, () {
            final d = at - f.t < 0 ? 0 : at - f.t;
            final cap = fishGrowMs[f.k]!;
            return d > cap ? cap : d;
          }()),
        ];
  final thung = {...s.thung};
  void eat(List<List<int>> lives, String feed) {
    while ((thung[feed] ?? 0) > 0) {
      List<int>? best;
      for (final l in lives) {
        if (l[0] <= t && (best == null || l[0] < best[0])) best = l;
      }
      if (best == null) return;
      best[0] = (best[0] > at ? best[0] : at) + fullMs;
      thung[feed] = thung[feed]! - 1;
    }
  }

  eat(ga, feedOf['ga']!);
  eat(bo, feedOf['bo']!);
  if (fish != null) eat(fish, feedOf['ca']!);
  Life grow(List<int> l, int cap) {
    final end = t < l[0] ? t : l[0];
    final p = l[1] + (end - at > 0 ? end - at : 0);
    return Life(l[0], p > cap ? cap : p);
  }

  thung.removeWhere((_, v) => v <= 0);
  return s.copyWith(
    gaLife: [for (final l in ga) grow(l, produceMs)],
    boLife: [for (final l in bo) grow(l, produceMs)],
    pond: pond == null ? null : [for (var i = 0; i < pond.length; i++) Fish(pond[i].k, pond[i].t, grow(fish![i], fishGrowMs[pond[i].k]!))],
    thung: thung,
    at: t,
  );
}

/// Số con của chuồng [pen] đang có trứng / sữa chờ ([s] đã tính tới lúc xem).
int penReadyCount(NongState s, String pen) => s.livesOf(pen).where((l) => l.p >= produceMs).length;

/// Sản lượng tối đa một lần nhặt (R-NONG-13): mỗi gà 1 trứng, mỗi bò con 1 sữa.
int penYield(NongState s, String pen) => pen == 'ga' ? s.ga.length : s.bo;

/// Nhặt trứng / lấy sữa lúc [now] (R-NONG-2, R-NONG-4): mỗi con no đủ 24 giờ → 1 cái, tiến độ con đó về 0.
NongResult takePen(NongState s0, String pen, int now) {
  if (!pens.contains(pen)) return const NongRefused(NongError.bad);
  final s = settleNong(s0, now);
  final n = penReadyCount(s, pen);
  if (n <= 0) return const NongRefused(NongError.none);
  final reset = [for (final l in s.livesOf(pen)) l.p >= produceMs ? Life(l.no, 0) : l];
  final next = pen == 'ga' ? s.copyWith(gaLife: reset) : s.copyWith(boLife: reset);
  return NongDone(next.copyWith(kho: _add(s.kho, penProduct[pen]!, n)), got: n);
}

/// Trong túi bao nhiêu món [feed]: Thóc = Lúa kho vườn, còn lại = kho nông trại (R-NONG-14).
int feedInBag(NongState s, Garden g, String feed) => feed == feedOf['ga'] ? (g.barn['lua'] ?? 0) : (s.kho[feed] ?? 0);

/// Đổ [count] món [item] từ túi vào thùng (R-NONG-14): túi −n, thùng +n (n ≤ số trong túi); con đang đói ăn ngay.
/// Mã lạ → `bad`; túi không có → `no-feed`.
NongResult dropFeed(NongState s0, Garden g, String item, int count, int now) {
  if (!feeds.contains(item)) return const NongRefused(NongError.bad);
  final s = settleNong(s0, now);
  final have = feedInBag(s, g, item);
  if (have <= 0) return const NongRefused(NongError.noFeed);
  final want = count < 1 ? 1 : count;
  final n = want > have ? have : want;
  final fed = settleNong(s.copyWith(thung: _add(s.thung, item, n)), now);
  if (item == feedOf['ga']) return NongDone(fed, garden: g.copyWith(barn: _add(g.barn, 'lua', -n)), got: n);
  return NongDone(fed.copyWith(kho: _add(fed.kho, item, -n)), got: n);
}

/// Chưa có ao → tặng 2 diếc + 1 chép thả lúc [now], vừa no (R-NONG-10); đã có ao → giữ nguyên.
NongState withStarterPond(NongState s, int now) => s.pond != null
    ? s
    : s.copyWith(pond: [for (final k in ['ca-diec', 'ca-diec', 'ca-chep']) Fish(k, now, Life.fresh(now))]);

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

/// Loại cá giống thả vào ao (R-NONG-13): loại đang ít con nhất trong ao, bằng nhau → diếc → chép → vàng.
String seedKind(List<Fish> pond) {
  var best = fishKinds.first;
  int count(String k) => pond.where((f) => f.k == k).length;
  for (final k in fishKinds) {
    if (count(k) < count(best)) best = k;
  }
  return best;
}

/// Thả 1 vật nuôi từ Kho nông trại (R-NONG-13): gà → sân gà (≤ 8, đúng màu), bò con → chuồng (≤ 2), cá giống → ao (≤ 18, lúc thả
/// = [now]). Không có trong kho → `empty`; đầy → `full` (giữ trong kho).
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
  if (s.fish.length >= pondMax) return const NongRefused(NongError.full);
  return NongDone(s.copyWith(nuoi: nuoi, pond: [...s.fish, Fish(seedKind(s.fish), now, Life.fresh(now))]), got: 1);
}

/// Giật cần đúng lúc (R-NONG-3): 1 con trong ao rời ao vào kho — chọn theo trọng số loại với số ngẫu nhiên [r] ∈ [0; 1);
/// đã lớn (R-NONG-10) → cá lớn; đói vẫn câu được. Ao trống → `empty`.
NongResult catchFish(NongState s0, int now, double r) {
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
