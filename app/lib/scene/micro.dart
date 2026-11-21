/// Quyền micro cho WebView (R-VAT-4 — Nói theo trên thẻ từ thu giọng bé vài giây, không gửi đi, không lưu).
/// Trang gọi `getUserMedia` → WebView hỏi `onPermissionRequest` → chỉ cho micro (camera / khác: từ chối). Android cần thêm quyền
/// RECORD_AUDIO lúc chạy (kênh `hoc_xa/micro` ở `MainActivity.kt`); iOS tự hỏi theo `NSMicrophoneUsageDescription`.
/// Không được quyền → trang quay về cách Nói theo cũ (R-TU-3).
library;

import 'package:flutter/foundation.dart';
import 'package:flutter/services.dart';
import 'package:flutter_inappwebview/flutter_inappwebview.dart';

const _channel = MethodChannel('hoc_xa/micro');

/// Yêu cầu chỉ xin micro (không kèm camera / tài nguyên khác)?
bool onlyMicrophone(List<PermissionResourceType> resources) =>
    resources.isNotEmpty && resources.every((r) => r == PermissionResourceType.MICROPHONE);

/// Trả lời yêu cầu quyền của trang: micro → (Android) xin quyền máy rồi cho / từ chối; còn lại → từ chối.
Future<PermissionResponse> answerPermission(PermissionRequest request) async {
  var ok = onlyMicrophone(request.resources);
  if (ok && !kIsWeb && defaultTargetPlatform == TargetPlatform.android) {
    try {
      ok = await _channel.invokeMethod<bool>('xin') ?? false;
    } on PlatformException {
      ok = false;
    } on MissingPluginException {
      ok = false;
    }
  }
  return PermissionResponse(resources: request.resources, action: ok ? PermissionResponseAction.GRANT : PermissionResponseAction.DENY);
}
