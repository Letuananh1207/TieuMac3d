/// Nhân vật chính — giới tính Nam / Nữ (R-NV-1…3): chọn một lần, không đổi; người chơi cũ (đã có dữ liệu, chưa có giới tính) → Nam.
/// **Một nguồn luật** — bản TS chép ở `web/src/zones/gioiTinh.ts` (đổi luật → sửa cả hai, test cùng ví dụ sổ `NV.md`).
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
