/// No / đói từng con + thùng thức ăn chung (R-NONG-14/15, V-145): mỗi gà, bò con, cá có thời gian no riêng; hết no → tự ăn 1 phần
/// đúng món loài nó từ thùng (no thêm 12 giờ); thùng hết → đói, tiến độ trứng / sữa / lớn dừng. Tính theo giờ thật: [settleNong].
/// Tách từ `nong.dart` (cùng một nguồn luật — `nong.dart` export file này); bản TS chép ở `web/src/zones/nongNo.ts`.
library;

import 'garden.dart' show Garden;
import 'nong.dart';

const _h = 3600 * 1000;

/// Món trong thùng thức ăn chung (R-NONG-14): Thóc (gà — lấy từ Lúa kho vườn), Cỏ khô (bò con), Thức ăn cá (cá).
const feeds = ['thoc', hayItem, fishFood];

/// Ai ăn món gì (R-NONG-15).
const feedOf = {'ga': 'thoc', 'bo': hayItem, 'ca': fishFood};

/// Ăn 1 phần → no 12 giờ; no cộng dồn 24 giờ → 1 trứng / 1 sữa; cá lớn khi no cộng dồn đủ thời gian của loài (R-NONG-2/4/10/15).
const fullMs = 12 * _h;
const produceMs = 24 * _h;
const fishGrowMs = {'ca-diec': 10 * _h, 'ca-chep': 16 * _h, 'ca-vang': 24 * _h};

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

  // vịt / ngỗng ăn Thóc cùng hàng chờ với gà, thỏ ăn Cỏ khô cùng bò con (R-NONG-17)
  final thu = {
    for (final k in thuKinds) k: [for (final l in s.livesOf(k)) fill(l, 0)],
  };
  List<List<int>> of(String pen) => [
        for (final k in thuKinds)
          if (thuPen[k] == pen) ...thu[k]!,
      ];
  eat([...ga, ...of('ga')], feedOf['ga']!);
  eat([...bo, ...of('bo')], feedOf['bo']!);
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
    thu: {
      for (final e in thu.entries)
        if (e.value.isNotEmpty) e.key: [for (final l in e.value) grow(l, produceMs)],
    },
    pond: pond == null ? null : [for (var i = 0; i < pond.length; i++) Fish(pond[i].k, pond[i].t, grow(fish![i], fishGrowMs[pond[i].k]!))],
    thung: thung,
    at: t,
  );
}

/// Số con của chuồng [pen] đang có trứng / sữa chờ ([s] đã tính tới lúc xem).
int penReadyCount(NongState s, String pen) => penKinds(pen).fold<int>(0, (a, k) => a + s.livesOf(k).where((l) => l.p >= produceMs).length);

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
  final fed = settleNong(s.copyWith(thung: _plus(s.thung, item, n)), now);
  if (item == feedOf['ga']) return NongDone(fed, garden: g.copyWith(barn: _plus(g.barn, 'lua', -n)), got: n);
  return NongDone(fed.copyWith(kho: _plus(fed.kho, item, -n)), got: n);
}

Map<String, int> _plus(Map<String, int> m, String k, int n) {
  final out = {...m, k: (m[k] ?? 0) + n};
  if (out[k]! <= 0) out.remove(k);
  return out;
}
