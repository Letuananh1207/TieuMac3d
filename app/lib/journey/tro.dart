/// Tiến độ trò từ vựng theo vùng (R-TRO-3/7/8, V-262): sao từng màn + từ sai ván gần nhất mỗi màn, thưởng **+1 mỗi sao mới**
/// trong trần trò chơi 60 / ngày (R-TIEN-3). **Một nguồn luật** lưu + thưởng (docs/bridge.md `getTro`, `troAct`); trang chép ở
/// `web/src/zones/troLuu.ts` cho ví thử. Thuần Dart, không lưu (lưu: `progress_store.dart`, khoá `tro.sao`).
library;

/// Mã trò (`troAct.game`): Câu cá, Đưa cá về hang, Xâu chuỗi ngọc; trò mới thêm vào đây + `TRO_MA` của trang.
const troGames = ['cau-ca', 'dua-ca', 'xau-chuoi', 'mo-ngoc'];

/// Tiến độ một trò ở một cấp: [sao] cao nhất từng màn (chỉ số 0 = màn 1, 0 = chưa qua), [sai] = mã từ sai ván gần nhất theo
/// số màn (bắt đầu 1, khoá chuỗi).
class TroCap {
  const TroCap(this.sao, this.sai);

  final List<int> sao;
  final Map<String, List<String>> sai;

  static const empty = TroCap([], {});

  Map<String, Object?> toJson() => {'sao': sao, 'sai': sai};
}

/// Tiến độ mọi trò: mã trò → cấp (chuỗi) → [TroCap].
typedef TroLuu = Map<String, Map<String, TroCap>>;

int _sao(Object? v) => v is int && v >= 0 && v <= 3 ? v : 0;

List<int> _trim(List<int> s) {
  final out = [...s];
  while (out.isNotEmpty && out.last == 0) {
    out.removeLast();
  }
  return out;
}

TroCap _cap(Object? v) {
  if (v is! Map) return TroCap.empty;
  final sao = _trim(v['sao'] is List ? [for (final x in v['sao'] as List) _sao(x)] : []);
  final sai = <String, List<String>>{};
  final raw = v['sai'];
  if (raw is Map) {
    for (final e in raw.entries) {
      final k = e.key;
      if (k is! String || !RegExp(r'^[1-9]\d{0,3}$').hasMatch(k) || e.value is! List) continue;
      final ids = [for (final x in e.value as List) if (x is String && x.isNotEmpty && x.length <= 16) x];
      if (ids.isNotEmpty) sai[k] = ids.take(40).toList();
    }
  }
  return TroCap(sao, sai);
}

/// Đọc tiến độ đã lưu (JSON đã giải); hỏng / mã lạ bỏ (R-TRO-8).
TroLuu parseTroLuu(Object? raw) {
  final out = <String, Map<String, TroCap>>{};
  if (raw is! Map) return out;
  for (final e in raw.entries) {
    if (!troGames.contains(e.key) || e.value is! Map) continue;
    out[e.key as String] = {
      for (final c in (e.value as Map).entries)
        if (c.key is String && RegExp(r'^[0-9]$').hasMatch(c.key as String)) c.key as String: _cap(c.value),
    };
  }
  return out;
}

/// Dạng gửi trang / ghi máy.
Map<String, Object?> troLuuJson(TroLuu luu) => {
      for (final e in luu.entries) e.key: {for (final c in e.value.entries) c.key: c.value.toJson()},
    };

/// Tiến độ của trò [game] ở cấp [cap] (chưa có → rỗng).
TroCap troCap(TroLuu luu, String game, int cap) => luu[game]?['$cap'] ?? TroCap.empty;

/// Màn [man] (bắt đầu 1) đã mở chưa: màn 1 luôn mở, màn n cần màn n − 1 ≥ 1 sao (R-TRO-3).
bool manDaMo(List<int> sao, int man) => man == 1 || (man > 1 && man - 2 < sao.length && sao[man - 2] > 0);

/// Một ván vừa xong (`troAct {act: 'xong'}`).
typedef TroVan = ({String game, int cap, int man, int sao, List<String> sai});

/// Kết quả ghi một ván.
sealed class TroKetQua {
  const TroKetQua();
}

class TroGhi extends TroKetQua {
  const TroGhi(this.luu, this.amount, this.capped, this.saoMoi);

  final TroLuu luu;
  final int amount;
  final bool capped;
  final int saoMoi;
}

class TroTuChoi extends TroKetQua {
  const TroTuChoi(this.reason);

  /// `khoa` (màn chưa mở) · `bad` (sai dạng)
  final String reason;
}

/// Ghi một ván (R-TRO-7/8): giữ sao cao nhất, ghi từ sai ván này, thưởng +1 mỗi sao mới cắt cho vừa trần [tran]
/// (`earnedToday` = Văn tiền trò hôm nay).
TroKetQua ketThucVan(TroLuu luu, TroVan v, int earnedToday, int tran) {
  if (!troGames.contains(v.game) || v.cap < 0 || v.cap > 9 || v.man < 1 || v.man > 9999 || v.sao < 0 || v.sao > 3) {
    return const TroTuChoi('bad');
  }
  final cu = troCap(luu, v.game, v.cap);
  if (!manDaMo(cu.sao, v.man)) return const TroTuChoi('khoa');
  final saoCu = v.man - 1 < cu.sao.length ? cu.sao[v.man - 1] : 0;
  final saoMoi = v.sao > saoCu ? v.sao - saoCu : 0;
  final sao = [...cu.sao];
  while (sao.length < v.man) {
    sao.add(0);
  }
  sao[v.man - 1] = saoCu > v.sao ? saoCu : v.sao;
  final sai = {...cu.sai};
  final ids = <String>[];
  for (final x in v.sai) {
    if (x.isNotEmpty && !ids.contains(x)) ids.add(x);
  }
  if (ids.isNotEmpty) {
    sai['${v.man}'] = ids;
  } else {
    sai.remove('${v.man}');
  }
  final room = (tran - earnedToday).clamp(0, tran);
  final amount = saoMoi < room ? saoMoi : room;
  final next = {
    for (final e in luu.entries) e.key: {...e.value},
  };
  (next[v.game] ??= {})['${v.cap}'] = TroCap(_trim(sao), sai);
  return TroGhi(next, amount, earnedToday + amount >= tran, saoMoi);
}
