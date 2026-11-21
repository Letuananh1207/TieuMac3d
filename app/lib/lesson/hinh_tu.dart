import 'package:flutter/widgets.dart';

import '../theme/app_hinh.g.dart';
import '../theme/hinh.dart';
import 'am_tu.dart';

/// Hình Gemini của từ HSK (thiết kế 2026-11-21.5) — cùng bản ảnh với thẻ từ / Sổ từ web (`hinhTu` ở `web/src/ui/hinh.ts`):
/// mã `tu-<mã điểm>` như tên tệp âm (`AmTu.tenTep`), danh sách có sẵn `AppHinh.tuVung` (file sinh — lô mới chốt chỉ cần
/// `cd web && npm run build`). Chưa vẽ → `null`: màn giữ chữ + pinyin như cũ.
abstract final class HinhTu {
  /// Đường dẫn asset hình của từ [tu] (mã từ / chữ Hán); chưa có → `null`.
  static String? asset(String tu) {
    final ma = 'tu-${AmTu.tenTep(tu)}';
    return AppHinh.tuVung.contains(ma) ? '${AppHinh.dir}/$ma.webp' : null;
  }

  /// Hình vuông [size] của từ [tu] đặt **cạnh trái** [child] (chữ to — như thẻ từ web: hình bên chữ, không thêm chiều cao);
  /// chưa có hình → nguyên [child].
  static Widget canh(String tu, {required double size, required Widget child, double gap = 12}) {
    final a = asset(tu);
    if (a == null) return child;
    return Row(
      mainAxisSize: MainAxisSize.min,
      children: [Hinh(a, size: size), SizedBox(width: gap), Flexible(child: child)],
    );
  }
}
