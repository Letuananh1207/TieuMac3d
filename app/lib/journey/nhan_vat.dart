/// Nhân vật chính — giới tính Nam / Nữ (R-NV-1…3): chọn một lần, không đổi; người chơi cũ (đã có dữ liệu, chưa có giới tính) → Nam.
/// Tên nhân vật (R-NV-5…8): kiểm, đặt / đổi (cuối file — khoá `nv.ten`).
/// **Một nguồn luật** — bản TS chép ở `web/src/zones/gioiTinh.ts` + `web/src/zones/tenNhanVat.ts` (đổi luật → sửa cả hai, test cùng ví dụ sổ `NV.md`).
/// Lưu ở `progress_store.dart` (khoá `nv.gioi-tinh`); cầu nối `getProgress.gender`, `setGender` (docs/bridge.md). Thuần Dart.
library;

/// Giới tính nhân vật chính; [wire] = giá trị lưu + trên cầu nối.
enum Gender {
  nam('nam'),
  nu('nu');

  const Gender(this.wire);

  final String wire;

  /// Đọc mã `'nam'` / `'nu'`; lạ → `null`.
  static Gender? parse(Object? v) {
    for (final g in values) {
      if (g.wire == v) return g;
    }
    return null;
  }
}

/// Giới tính lúc vào (R-NV-1, R-NV-3): đã lưu hợp lệ → giữ; chưa có mà máy đã có dữ liệu ([hasOldData]) → Nam; máy mới → `null`
/// (màn chọn).
Gender? pickGender(Object? saved, {required bool hasOldData}) => Gender.parse(saved) ?? (hasOldData ? Gender.nam : null);

/// Lý do từ chối `setGender` — `wire` là `reason` trên cầu nối.
enum GenderError {
  /// đã có giới tính — không đổi được (R-NV-2)
  chosen('da-chon'),

  /// giá trị lạ
  bad('bad');

  const GenderError(this.wire);

  final String wire;
}

/// Kết quả chọn giới tính: [error] `null` = được, [gender] = giới tính sau thao tác (từ chối → giới đang lưu / `null`).
typedef GenderResult = ({Gender? gender, GenderError? error});

/// Chọn giới tính [want] khi đang lưu [saved] (R-NV-2): lạ → `bad`; đã có → `chosen` (giữ giới cũ); chưa có → được.
GenderResult chooseGender(Gender? saved, Object? want) {
  final g = Gender.parse(want);
  if (g == null) return (gender: saved, error: GenderError.bad);
  if (saved != null) return (gender: saved, error: GenderError.chosen);
  return (gender: g, error: null);
}

// ── Tên nhân vật (R-NV-5…8, V-364) ── bản TS chép `web/src/zones/tenNhanVat.ts` (cùng danh sách, test đối chiếu).

/// Độ dài tên (ký tự, tính cả khoảng trắng giữa từ — R-NV-6).
const int nameMin = 2;
const int nameMax = 12;

/// Chữ có dấu tiếng Việt (thường) → chữ gốc; hoa thì hạ thường trước. Dùng để kiểm ký tự + bỏ dấu khi lọc từ xấu.
const Map<String, String> _vnBase = {
  'àáảãạăằắẳẵặâầấẩẫậ': 'a',
  'èéẻẽẹêềếểễệ': 'e',
  'ìíỉĩị': 'i',
  'òóỏõọôồốổỗộơờớởỡợ': 'o',
  'ùúủũụưừứửữự': 'u',
  'ỳýỷỹỵ': 'y',
  'đ': 'd',
};

final Map<String, String> _fold = {
  for (final e in _vnBase.entries)
    for (final c in e.key.split('')) c: e.value,
};

/// Từ xấu so **nguyên từ** (từng từ đã bỏ dấu, và cả tên viết liền) — từ ngắn, so chuỗi con sẽ bắt nhầm tên đẹp ("Long" ⊃ "lon").
const List<String> badWholeWords = [
  'dm', 'dmm', 'dcm', 'dkm', 'dcmm', 'vl', 'vcl', 'vkl', 'cl', 'clm', 'cmm', 'cc', 'loz', 'lon', 'cac', 'buoi', 'dit', 'cho',
  'sex', 'gm',
];

/// Từ xấu so **chuỗi con** trong tên viết liền đã bỏ dấu (chèn khoảng trắng vẫn bắt) — từ dài, không trùng tên đẹp.
const List<String> badParts = [
  'fuck', 'fuk', 'shit', 'bitch', 'dick', 'pussy', 'cunt', 'porn', 'sexy', 'nigger', 'nigga', 'asshole', 'whore', 'slut',
  'hitler', 'rape', 'penis', 'vagina', 'boobs', 'dume', 'duma', 'dumme', 'dumay', 'ditme', 'ditmay', 'ditcon', 'concac',
  'conlon', 'occho', 'occac', 'nungloz', 'damdang', 'thangngu', 'admin', 'quantri', 'moderator',
];

/// Tên gợi ý an toàn (nút "Gợi ý tên" — R-NV-5).
const List<String> nameSuggestions = [
  'An Nhiên', 'Minh Khang', 'Tiểu Vân', 'Gia Huy', 'Bảo An', 'Ngọc Lan', 'Thiên Ân', 'Khánh Linh', 'Hải Đăng', 'Mai Anh',
  'Tiểu Long', 'Như Ý', 'Phúc An', 'Tuệ Minh', 'Thanh Phong', 'Vân Khê',
];

/// Lý do tên không hợp lệ — `wire` là `reason` trên cầu nối (R-NV-6).
enum NameError {
  chars('ky-tu', 'Tên chỉ gồm chữ cái, không số hay ký hiệu.'),
  short('ngan', 'Tên cần ít nhất 2 chữ.'),
  long('dai', 'Tên dài tối đa 12 chữ.'),
  bad('xau', 'Tên này không dùng được, chọn tên khác nhé.');

  const NameError(this.wire, this.message);

  final String wire;

  /// Câu báo dưới ô nhập (tiếng Việt).
  final String message;
}

/// Kết quả kiểm tên: [error] `null` = được, [name] = tên đã chuẩn hoá.
typedef NameCheck = ({String name, NameError? error});

/// Chuẩn hoá tên (R-NV-6): bỏ khoảng trắng đầu / cuối, gộp khoảng trắng giữa thành một. (NFC: trang chuẩn hoá trước khi gửi — Dart
/// không có bảng NFC; chuỗi dựng sẵn dấu rời bị coi là `ky-tu`.)
String normalizeName(Object? raw) => raw is String ? raw.trim().split(RegExp(r'\s+')).where((w) => w.isNotEmpty).join(' ') : '';

/// Bỏ dấu + hạ thường một chuỗi; ký tự ngoài chữ cái tiếng Việt giữ nguyên.
String foldName(String s) => s.toLowerCase().split('').map((c) => _fold[c] ?? c).join();

/// Kiểm tên [raw] (R-NV-6) theo thứ tự `ky-tu` → `ngan` → `dai` → `xau`.
NameCheck checkName(Object? raw) {
  final name = normalizeName(raw);
  final folded = foldName(name);
  if (!RegExp(r'^[a-z ]*$').hasMatch(folded)) return (name: name, error: NameError.chars);
  final len = name.runes.length;
  if (len < nameMin) return (name: name, error: NameError.short);
  if (len > nameMax) return (name: name, error: NameError.long);
  final joined = folded.replaceAll(' ', '');
  final words = [...folded.split(' '), joined];
  if (words.any(badWholeWords.contains) || badParts.any(joined.contains)) {
    return (name: name, error: NameError.bad);
  }
  return (name: name, error: null);
}

/// Kết quả đặt / đổi tên: [error] `null` = được, [name] = tên sau thao tác (từ chối → tên đang lưu / `null`).
typedef NameResult = ({String? name, NameError? error});

/// Đặt hay đổi tên [want] khi đang lưu [saved] (R-NV-5, R-NV-8): hợp lệ → được (đổi không giới hạn — offline); lỗi → giữ tên cũ.
NameResult chooseName(String? saved, Object? want) {
  final c = checkName(want);
  return c.error == null ? (name: c.name, error: null) : (name: saved, error: c.error);
}

/// Tên đã lưu còn hợp lệ → tên đó; chưa có / không còn hợp lệ → `null` (bước Đặt tên — R-NV-8).
String? pickName(Object? saved) {
  if (saved is! String) return null;
  final c = checkName(saved);
  return c.error == null ? c.name : null;
}

/// Tên gợi ý thứ [seed] (vòng lại danh sách).
String suggestName(int seed) => nameSuggestions[seed.abs() % nameSuggestions.length];
