/// Giàn bầu bí (R-NONG-6 — **đã bỏ V-139**, lõi cũ giữ cho dữ liệu cũ): 2 gốc `bau` / `dua-leo`, lớn theo giờ thật, hái +3 quả.
/// Tách từ `nong.dart` (export file này); bản TS ở `web/src/zones/nong.ts`.
library;

import 'nong.dart';

/// Phút giờ thật tới chín của 2 gốc giàn (R-NONG-6) + số quả mỗi lần hái.
const vineMinutes = {'bau': 240, 'dua-leo': 180};
const vineYield = 3;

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
  return NongDone(s.copyWith(vines: {...s.vines}..remove(vine), kho: _plusGian(s.kho, vine, vineYield)), got: vineYield);
}

Map<String, int> _plusGian(Map<String, int> m, String k, int n) {
  final out = {...m, k: (m[k] ?? 0) + n};
  if (out[k]! <= 0) out.remove(k);
  return out;
}
