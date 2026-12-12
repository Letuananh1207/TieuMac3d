/// Lưu tuyến nhiệm vụ (R-NHIEM-10, V-281) — khoá `nhiem-vu.tuyen`. **Flutter chỉ lưu**: luật tính bước / chương / danh hiệu ở
/// TS (`web/src/zones/nhiemVu/` — kế hoạch Q6, vì nhiệm vụ chỉ thưởng danh hiệu, không đụng tiền). File này chép
/// `web/src/zones/nhiemVu/luu.ts` (`docNv`, `apNv`, `docNvAct`) — đổi dạng sửa cả hai, test cùng ví dụ.
library;

final _ma = RegExp(r'^[a-z0-9][a-z0-9@:#-]{0,79}$');
const _tran = 400;

/// Mã hợp lệ (chữ thường, số, `-`, `@`, `:`, `#`, ≤ 80 ký tự).
bool laMaNv(Object? v) => v is String && _ma.hasMatch(v);

bool _laMucTieu(Object? v) => v is int && v >= 1 && v <= 7;

/// Bốn viện (R-VIEN-1, V-363): Rùa · Sóng · Chép · Thác.
const maVien = ['rua', 'song', 'chep', 'thac'];
bool laVien(Object? v) => v is String && maVien.contains(v);

/// Bản lưu nhiệm vụ: mục tiêu (1…7, 7 = HSK 7–9; `null` = chưa chọn), sự kiện, việc phụ, chương đã trả, danh hiệu đang đeo, viện
/// (R-VIEN-1 — `null` = chưa qua Lễ Bốn Chuông).
class NhiemVuLuu {
  const NhiemVuLuu({this.mt, this.gap = const [], this.den = const [], this.su = const [], this.phu = const {}, this.chuong = const {}, this.deo, this.vien});

  final int? mt;
  final List<String> gap;
  final List<String> den;
  final List<String> su;
  final Map<String, String> phu;
  final Map<String, int> chuong;
  final String? deo;
  final String? vien;

  static const empty = NhiemVuLuu();

  /// Đọc bản lưu; hỏng / lạ → như mới (R-NHIEM-10).
  factory NhiemVuLuu.fromJson(Object? raw) {
    if (raw is! Map) return empty;
    List<String> ds(Object? v) => v is List ? v.where(laMaNv).cast<String>().toSet().take(_tran).toList() : <String>[];
    final phu = <String, String>{};
    final p = raw['phu'];
    if (p is Map) {
      for (final e in p.entries) {
        if (laMaNv(e.key) && (e.value == 'nhan' || e.value == 'xong')) phu[e.key as String] = e.value as String;
      }
    }
    final chuong = <String, int>{};
    final c = raw['chuong'];
    if (c is Map) {
      for (final e in c.entries) {
        if (laMaNv(e.key) && e.value is int && (e.value as int) >= 0) chuong[e.key as String] = e.value as int;
      }
    }
    return NhiemVuLuu(
      mt: _laMucTieu(raw['mt']) ? raw['mt'] as int : null,
      gap: ds(raw['gap']),
      den: ds(raw['den']),
      su: ds(raw['su']),
      phu: phu,
      chuong: chuong,
      deo: laMaNv(raw['deo']) ? raw['deo'] as String : null,
      vien: laVien(raw['vien']) ? raw['vien'] as String : null,
    );
  }

  Map<String, Object?> toJson() => {'mt': mt, 'gap': gap, 'den': den, 'su': su, 'phu': phu, 'chuong': chuong, 'deo': deo, 'vien': vien};

  NhiemVuLuu _with({int? mt, List<String>? gap, List<String>? den, List<String>? su, Map<String, String>? phu, Map<String, int>? chuong, String? deo, bool boDeo = false, String? vien}) =>
      NhiemVuLuu(
        mt: mt ?? this.mt,
        gap: gap ?? this.gap,
        den: den ?? this.den,
        su: su ?? this.su,
        phu: phu ?? this.phu,
        chuong: chuong ?? this.chuong,
        deo: boDeo ? null : (deo ?? this.deo),
        vien: vien ?? this.vien,
      );
}

/// Kết quả `nhiemVuAct`: được → bản lưu mới; từ chối → lý do `bad` · `da-xong` · `chua-nhan`.
sealed class NvKetQua {}

class NvGhi extends NvKetQua {
  NvGhi(this.luu);
  final NhiemVuLuu luu;
}

class NvTuChoi extends NvKetQua {
  NvTuChoi(this.reason);
  final String reason;
}

List<String> _them(List<String> ds, String v) => ds.contains(v) || ds.length >= _tran ? ds : [...ds, v];

/// Áp thao tác `nhiemVuAct` [a] (docs/bridge.md) lên [l]; [today] = ngày giờ VN (chương đã trả). Chỉ kiểm dạng + nhận trước trả —
/// đủ điều kiện hay chưa do trang kiểm (luật một nguồn TS).
NvKetQua apNv(NhiemVuLuu l, Map<String, Object?> a, int today) {
  String? s(String k) => laMaNv(a[k]) ? a[k] as String : null;
  switch (a['act']) {
    case 'muc-tieu':
      return _laMucTieu(a['cap']) ? NvGhi(l._with(mt: a['cap'] as int)) : NvTuChoi('bad');
    case 'gap':
      final npc = s('npc'), canh = s('canh');
      return npc != null && canh != null ? NvGhi(l._with(gap: _them(l.gap, '$npc@$canh'))) : NvTuChoi('bad');
    case 'den':
      final canh = s('canh');
      return canh != null ? NvGhi(l._with(den: _them(l.den, canh))) : NvTuChoi('bad');
    case 'su':
      final su = s('su');
      return su != null ? NvGhi(l._with(su: _them(l.su, su))) : NvTuChoi('bad');
    case 'nhan':
      final viec = s('viec');
      if (viec == null) return NvTuChoi('bad');
      if (l.phu.containsKey(viec)) return NvTuChoi('da-xong');
      return NvGhi(l._with(phu: {...l.phu, viec: 'nhan'}));
    case 'tra':
      final viec = s('viec');
      if (viec == null) return NvTuChoi('bad');
      if (a['chuong'] == true) {
        if (l.chuong.containsKey(viec)) return NvTuChoi('da-xong');
        return NvGhi(l._with(chuong: {...l.chuong, viec: today}));
      }
      if (l.phu[viec] == 'xong') return NvTuChoi('da-xong');
      if (l.phu[viec] != 'nhan') return NvTuChoi('chua-nhan');
      return NvGhi(l._with(phu: {...l.phu, viec: 'xong'}));
    case 'deo':
      final dh = a['danhHieu'];
      if (dh == null) return NvGhi(l._with(boDeo: true));
      return laMaNv(dh) && l.chuong.containsKey(dh) ? NvGhi(l._with(deo: dh as String)) : NvTuChoi('bad');
    case 'vien':
      if (!laVien(a['vien'])) return NvTuChoi('bad');
      if (l.vien != null) return NvTuChoi('da-xong');
      return NvGhi(l._with(vien: a['vien'] as String));
    default:
      return NvTuChoi('bad');
  }
}

/// Trả lời `nhiemVuAct` (docs/bridge.md).
Map<String, Object?> nhiemVuReply(NvKetQua r) => switch (r) {
      NvGhi(:final luu) => {'ok': true, 'state': luu.toJson()},
      NvTuChoi(:final reason) => {'ok': false, 'reason': reason},
    };
