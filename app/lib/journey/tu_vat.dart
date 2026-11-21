/// Học từ vựng từ vật xung quanh (R-VAT-3…7, V-148): từ đã nhặt, đã nói được, lượt "nghe rồi tìm" của ngày giờ VN và luật
/// nhặt / nói / nhận / tìm + thưởng. **Một nguồn luật** — bản TS chép ở `web/src/zones/tuVat.ts` (ví thử trình duyệt); đổi
/// luật → sửa cả hai, test hai phía cùng ví dụ sổ. Chọn từ cho lượt + chỗ gắn từ trên vật tính ở trang (cần cảnh).
/// Thuần Dart, không lưu (lưu: `progress_store.dart` khoá `tu-vat.state`).
library;

/// Mọi từ gắn vật (R-VAT-1) — trùng `VAT_WORDS` ở `web/src/zones/tuVat.ts`.
const List<String> tuVatWords = ['水', '鱼', '门', '家', '茶', '书', '商店', '鸡蛋', '牛奶', '菜', '船', '猫', '狗', '桌子', '字'];

/// Thưởng nhặt từ lần đầu (R-VAT-3), xong lượt nghe rồi tìm (R-VAT-5) — Văn tiền, không tính trần trò chơi.
const tuVatPickReward = 2;
const tuVatHuntReward = 10;

/// Số từ tối đa một lượt (R-VAT-5).
const tuVatHuntSize = 3;

/// Lượt nghe rồi tìm của ngày giờ VN [day].
class TuVatHunt {
  const TuVatHunt({required this.day, required this.words, this.found = const [], this.paid = false});

  final int day;
  final List<String> words;
  final List<String> found;
  final bool paid;

  Map<String, Object?> toJson() => {'day': day, 'words': words, 'found': found, 'paid': paid};
}

class TuVatState {
  const TuVatState({this.picked = const [], this.said = const [], this.hunt});

  /// Từ đã nhặt (thứ tự nhặt) — `nhat` trên cầu nối.
  final List<String> picked;

  /// Từ đã "Giống rồi" (sao) — `noi`.
  final List<String> said;

  /// Lượt nghe rồi tìm (chỉ của hôm nay) — `tim`.
  final TuVatHunt? hunt;

  /// Sang ngày [today]: lượt của ngày khác bỏ.
  TuVatState on(int today) => hunt != null && hunt!.day != today ? TuVatState(picked: picked, said: said) : this;

  Map<String, Object?> toJson() => {'nhat': picked, 'noi': said, 'tim': hunt?.toJson()};

  /// Đọc bản đã lưu; sai dạng → trống; mã lạ bỏ.
  factory TuVatState.fromJson(Object? j) {
    if (j is! Map) return const TuVatState();
    List<String> words(Object? v) => [
          for (final w in {...(v is List ? v : const [])})
            if (w is String && tuVatWords.contains(w)) w,
        ];
    TuVatHunt? hunt;
    final t = j['tim'];
    if (t is Map && t['day'] is int) {
      final w = words(t['words']).take(tuVatHuntSize).toList();
      if (w.isNotEmpty) {
        hunt = TuVatHunt(
          day: t['day'] as int,
          words: w,
          found: [for (final f in words(t['found'])) if (w.contains(f)) f],
          paid: t['paid'] == true,
        );
      }
    }
    return TuVatState(picked: words(j['nhat']), said: words(j['noi']), hunt: hunt);
  }
}

/// Lỗi — `wire` là `reason` trên cầu nối `tuVatAct` (docs/bridge.md).
enum TuVatError {
  taken('da-nhan'),
  notInHunt('khong-co'),
  bad('bad');

  const TuVatError(this.wire);

  final String wire;
}

sealed class TuVatResult {
  const TuVatResult();
}

/// Làm được: trạng thái mới + [amount] Văn tiền cộng.
class TuVatDone extends TuVatResult {
  const TuVatDone(this.state, {this.amount = 0});

  final TuVatState state;
  final int amount;
}

class TuVatRefused extends TuVatResult {
  const TuVatRefused(this.error);

  final TuVatError error;

  @override
  bool operator ==(Object other) => other is TuVatRefused && other.error == error;

  @override
  int get hashCode => error.hashCode;

  @override
  String toString() => 'TuVatRefused($error)';
}

/// Một thao tác lúc ngày VN [today]: `nhat` ([id]) lần đầu +2 · `noi` ([id]) sao (chưa nhặt thì nhặt luôn, không thưởng) ·
/// `nhan` ([words] 1…3 từ khác nhau; có lượt hôm nay → [TuVatError.taken]) · `tim` ([id] thuộc lượt; đủ cả → +10 một lần).
TuVatResult tuVatAct(TuVatState s0, String act, int today, {String? id, List<String>? words}) {
  final s = s0.on(today);
  switch (act) {
    case 'nhat':
      if (id == null || !tuVatWords.contains(id)) return const TuVatRefused(TuVatError.bad);
      if (s.picked.contains(id)) return TuVatDone(s);
      return TuVatDone(TuVatState(picked: [...s.picked, id], said: s.said, hunt: s.hunt), amount: tuVatPickReward);
    case 'noi':
      if (id == null || !tuVatWords.contains(id)) return const TuVatRefused(TuVatError.bad);
      return TuVatDone(TuVatState(
        picked: s.picked.contains(id) ? s.picked : [...s.picked, id],
        said: s.said.contains(id) ? s.said : [...s.said, id],
        hunt: s.hunt,
      ));
    case 'nhan':
      final w = words ?? const <String>[];
      if (w.isEmpty || w.length > tuVatHuntSize || w.toSet().length != w.length || !w.every(tuVatWords.contains)) {
        return const TuVatRefused(TuVatError.bad);
      }
      if (s.hunt != null) return const TuVatRefused(TuVatError.taken);
      return TuVatDone(TuVatState(picked: s.picked, said: s.said, hunt: TuVatHunt(day: today, words: w)));
    case 'tim':
      final h = s.hunt;
      if (h == null || id == null || !h.words.contains(id)) return const TuVatRefused(TuVatError.notInHunt);
      if (h.found.contains(id)) return TuVatDone(s);
      final found = [...h.found, id];
      final done = found.length == h.words.length && !h.paid;
      return TuVatDone(
        TuVatState(picked: s.picked, said: s.said, hunt: TuVatHunt(day: h.day, words: h.words, found: found, paid: h.paid || done)),
        amount: done ? tuVatHuntReward : 0,
      );
  }
  return const TuVatRefused(TuVatError.bad);
}
