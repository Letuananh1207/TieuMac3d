/// Học từ vựng từ vật xung quanh (R-VAT-3…8, V-148, V-161): từ đã nhặt (mọi từ của sổ HSK, kèm nguồn nhặt đầu tiên), đã nói
/// được và luật nhặt (chung mọi đường) / nói + thưởng. **Một nguồn luật** — bản TS chép ở `web/src/zones/tuVat.ts` (ví thử trình duyệt); đổi
/// luật → sửa cả hai, test hai phía cùng ví dụ sổ. Chỗ gắn từ trên vật tính ở trang (cần cảnh).
/// Thuần Dart, không lưu (lưu: `progress_store.dart` khoá `tu-vat.state`).
library;

/// Mọi từ gắn vật (R-VAT-1) — trùng `VAT_WORDS` ở `web/src/zones/tuVat.ts`.
const List<String> tuVatWords = [
  '水', '鱼', '门', '家', '茶', '书', '商店', '鸡蛋', '牛奶', '菜', '船', '猫', '狗', '桌子', '字',
  // V-202: gắn hết từ có vật trên các map + NPC
  '椅子', '杯子', '面条', '衣服', '西瓜', '房间', '路', '老师', '学生', '服务员', '小姐', '先生',
  // V-317: Mặc Trì Thuỷ Tạ — án viết chữ, ghế mỹ nhân kháo, ống bút
  '写', '坐', '笔',
  // sổ "Quanh ta" (từ ngoài HSK, 2026-11-22): con vật · cây trồng · cây hoa · cảnh vật / đồ vật
  '鸡', '牛', '鸭子', '鹅', '兔子', '鹤',
  '南瓜', '玉米', '萝卜', '水稻', '菊花',
  '树', '竹子', '松树', '柳树', '梅花', '桃花', '花', '荷花',
  '灯', '桥', '山', '石头', '亭子', '酒', '琴', '棋',
];

/// Đường nhặt từ (R-VAT-8) — trùng `NGUON_NHAT` ở TS: chạm vật · học xong bài · đọc trang sổ · ôn đúng 2/2 · "Giống rồi" ·
/// từ đã học trước V-161. Chỉ `vat` có thưởng.
const List<String> tuVatSources = ['vat', 'bai', 'sach', 'on', 'noi', 'cu'];

/// Mã từ hợp dạng (Dart không có sổ 304 từ — trang kiểm theo sổ; ở đây chỉ chặn rác): chuỗi 1…12 ký tự.
bool tuVatIsWordId(Object? w) => w is String && w.isNotEmpty && w.length <= 12;

/// Thưởng nhặt từ lần đầu bằng chạm vật (R-VAT-3) — Văn tiền, không tính trần trò chơi.
const tuVatPickReward = 2;

class TuVatState {
  const TuVatState({this.picked = const [], this.sources = const {}, this.said = const []});

  /// Từ đã nhặt (thứ tự nhặt) — `nhat` trên cầu nối; mọi từ của sổ HSK (V-161).
  final List<String> picked;

  /// Nguồn nhặt đầu tiên của từng từ đã nhặt (R-VAT-8) — `nguon`.
  final Map<String, String> sources;

  /// Từ đã "Giống rồi" (sao) — `noi`.
  final List<String> said;

  TuVatState _with({List<String>? picked, Map<String, String>? sources, List<String>? said}) =>
      TuVatState(picked: picked ?? this.picked, sources: sources ?? this.sources, said: said ?? this.said);

  Map<String, Object?> toJson() => {'nhat': picked, 'nguon': sources, 'noi': said};

  /// Đọc bản đã lưu; sai dạng → trống; mã lạ bỏ. Trường `tim` của bản cũ (nghe rồi tìm — bỏ V-250) bỏ qua.
  factory TuVatState.fromJson(Object? j) {
    if (j is! Map) return const TuVatState();
    List<String> ids(Object? v) => [
          for (final w in {...(v is List ? v : const [])})
            if (tuVatIsWordId(w)) w as String,
        ];
    final picked = ids(j['nhat']);
    final raw = j['nguon'] is Map ? j['nguon'] as Map : const {};
    // bản lưu trước V-161 không có nguồn → từ đã nhặt lúc đó chỉ có thể từ vật
    final sources = {for (final w in picked) w: tuVatSources.contains(raw[w]) ? raw[w] as String : 'vat'};
    return TuVatState(picked: picked, sources: sources, said: ids(j['noi']));
  }
}

/// Luật nhặt chung của mọi đường (R-VAT-8): mã sai dạng / đã nhặt → không đổi (giữ nguồn đầu tiên), `isNew` false; chưa → thêm
/// cuối, ghi [source]. Không tính thưởng — chỉ `tuVatAct` `nhat` (chạm vật) thưởng.
({TuVatState state, bool isNew}) tuVatPick(TuVatState s, String id, String source) {
  if (!tuVatIsWordId(id) || s.picked.contains(id)) return (state: s, isNew: false);
  return (state: s._with(picked: [...s.picked, id], sources: {...s.sources, id: source}), isNew: true);
}

/// Nhặt nhiều từ một lượt (học xong bài, gộp từ đã học) — không thưởng (R-VAT-8).
TuVatState tuVatPickAll(TuVatState s, Iterable<String> ids, String source) {
  var out = s;
  for (final id in ids) {
    out = tuVatPick(out, id, source).state;
  }
  return out;
}

/// Lỗi — `wire` là `reason` trên cầu nối `tuVatAct` (docs/bridge.md).
enum TuVatError {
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

/// Một thao tác: `nhat` ([id] — chạm vật, chỉ từ gắn vật) nhặt lần đầu +2, đã nhặt bằng đường khác → 0 ·
/// `noi` ([id] — mọi từ) sao (chưa nhặt thì nhặt luôn, không thưởng). Thao tác khác (cả `nhan` / `tim` của nghe rồi tìm đã bỏ —
/// V-250) → [TuVatError.bad].
TuVatResult tuVatAct(TuVatState s, String act, {String? id}) {
  switch (act) {
    case 'nhat':
      if (id == null || !tuVatWords.contains(id)) return const TuVatRefused(TuVatError.bad);
      final p = tuVatPick(s, id, 'vat');
      return TuVatDone(p.state, amount: p.isNew ? tuVatPickReward : 0);
    case 'noi':
      if (id == null || !tuVatIsWordId(id)) return const TuVatRefused(TuVatError.bad);
      final p = tuVatPick(s, id, 'noi').state;
      return TuVatDone(p.said.contains(id) ? p : p._with(said: [...p.said, id]));
  }
  return const TuVatRefused(TuVatError.bad);
}
