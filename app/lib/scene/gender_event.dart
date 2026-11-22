/// Sự kiện giới tính qua cầu nối (docs/bridge.md `getProgress.gender`, `setGender`) — R-NV-1…3. Luật ở `journey/nhan_vat.dart`.
library;

import '../journey/nhan_vat.dart';

/// Sự kiện `setGender` `{gender}` → giá trị thô (kiểm ở [chooseGender]); không phải `setGender` → `null`.
Object? setGenderArg(List<dynamic> args) {
  if (args.isEmpty) return null;
  final e = args.first;
  if (e is! Map || e['type'] != 'setGender') return null;
  final p = e['payload'];
  return p is Map ? (p['gender'] ?? '') : '';
}

/// Trả lời `setGender` (docs/bridge.md).
Map<String, Object?> setGenderReply(GenderResult r) => {
      'ok': r.error == null,
      if (r.error != null) 'reason': r.error!.wire,
      'gender': r.gender?.wire,
    };
