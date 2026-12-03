import 'package:audioplayers/audioplayers.dart';
import 'package:flutter/foundation.dart';

import '../scene/word_event.dart';

/// Phát âm từ trong màn Flutter (R-AM-5) — cùng file MP3 với trang web (`web/src/ui/amTu.ts`): `npm run build` chép
/// `design/am/tu-vung/` → `app/assets/scene/am/{tu,cau}/<mã điểm>.mp3` (đóng gói, offline). Tên tệp = mã điểm Unicode
/// từng chữ Hán nối "-" (như `tenTepAm` của `web/src/zones/tuVung/am.ts`).
///
/// Một máy phát dùng lại: phát âm mới → âm đang phát dừng (mỗi lúc một âm). Từ chưa có âm (`audio == false`) → không
/// làm gì. Lỗi phát (thiếu file, máy không có plugin như trong test) → im lặng, không báo lỗi.
abstract final class AmTu {
  /// Tên tệp (không thư mục, không đuôi) của mã từ [id]: mã điểm hex từng chữ Hán (và chữ / số Latin như `AI眼镜`), nối "-"
  /// ("…" bỏ qua); mã có hậu tố
  /// mục trùng (`长#zhang3`, `多#2` — R-TU-4) thêm "_" + hậu tố (`957f_zhang3`).
  static String tenTep(String id) {
    final k = id.indexOf('#');
    final chu = k < 0 ? id : id.substring(0, k);
    final ma = [
      for (final r in chu.runes)
        if ((r >= 0x3400 && r <= 0x4dbf) ||
            (r >= 0x4e00 && r <= 0x9fff) ||
            (r >= 0x30 && r <= 0x39) ||
            (r >= 0x41 && r <= 0x5a) ||
            (r >= 0x61 && r <= 0x7a))
          r.toRadixString(16),
    ].join('-');
    if (k < 0) return ma;
    final hauTo = id.substring(k + 1).toLowerCase().replaceAll(RegExp('[^0-9a-z]'), '');
    return hauTo.isEmpty ? ma : '${ma}_$hauTo';
  }

  /// Đường dẫn asset (bỏ tiền tố `assets/` — quy ước `AssetSource`) của âm từ / âm câu ví dụ; chưa có âm → `null`.
  static String? asset(Word w, {bool cau = false}) {
    if (cau ? !w.exampleAudio : !w.audio) return null;
    return 'scene/am/${cau ? 'cau' : 'tu'}/${tenTep(w.id)}.mp3';
  }

  /// Thay cách phát (test): nhận đường dẫn asset.
  @visibleForTesting
  static Future<void> Function(String asset)? phatThu;

  static AudioPlayer? _player;

  /// Phát âm từ [w] (hoặc câu ví dụ); chưa có âm → `false`.
  static bool phat(Word w, {bool cau = false}) {
    final a = asset(w, cau: cau);
    if (a == null) return false;
    final thu = phatThu;
    if (thu != null) {
      thu(a);
      return true;
    }
    _play(a);
    return true;
  }

  static Future<void> _play(String a) async {
    try {
      final p = _player ??= AudioPlayer()..setReleaseMode(ReleaseMode.stop);
      await p.stop();
      await p.play(AssetSource(a));
    } catch (e) {
      debugPrint('AmTu: không phát được $a ($e)');
    }
  }

  /// Dừng âm đang phát (đóng màn, app xuống nền).
  static Future<void> dung() async {
    try {
      await _player?.stop();
    } catch (_) {}
  }
}
