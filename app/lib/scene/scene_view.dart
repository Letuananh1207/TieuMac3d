import 'package:flutter/foundation.dart';
import 'package:flutter/gestures.dart';
import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_inappwebview/flutter_inappwebview.dart';

import '../journey/tro.dart' show TroVan;
import '../theme/app_colors.dart';
import 'course_event.dart';
import 'diem_event.dart';
import 'garden_event.dart';
import 'gender_event.dart';
import 'intro_event.dart';
import 'mang_event.dart';
import 'micro.dart';
import 'nhiem_vu_event.dart';
import 'tu_vat_event.dart';
import 'nong_event.dart';
import 'outfit_event.dart';
import 'safe_area_script.dart';
import 'scene_event.dart';
import 'word_event.dart';
import 'shop_event.dart';
import 'tro_event.dart';

/// Màn chính: WebView phủ toàn màn hình, hiển thị scene 3D.
class SceneView extends StatefulWidget {
  const SceneView({
    super.key,
    required this.url,
    this.onOpenWordLesson,
    this.onGetProgress,
    this.onGetHome,
    this.onSetHome,
    this.onEarnGame,
    this.onGiveAlms,
    this.onShopAct,
    this.onGetGarden,
    this.onGardenAct,
    this.onGetMang,
    this.onMangAct,
    this.onGetNong,
    this.onNongAct,
    this.onGetTuVat,
    this.onTuVatAct,
    this.onGetCourse,
    this.onCourseAct,
    this.onOpenCourse,
    this.onGetOutfit,
    this.onOutfitAct,
    this.onSetGender,
    this.onSetName,
    this.onSetIntro,
    this.onGetTro,
    this.onTroAct,
    this.onGetDiem,
    this.onDoiQua,
    this.onGetNhiemVu,
    this.onNhiemVuAct,
  });

  final WebUri url;

  /// Mở màn bài từ native (`openWordLesson` — R-HANH-3); Future xong khi đóng → gửi `resume`. `null` → trả `false`. Kết quả
  /// `true` = đóng bằng "Xuất định" → `resume {stand: true}` (nhân vật đứng dậy).
  final Future<bool?> Function(BuildContext context, OpenWordLessonRequest request)? onOpenWordLesson;

  /// Trả lời `getProgress` (vùng đã mở — R-HANH-1). `null` → trang dùng mặc định (chỉ Rừng trúc).
  final Map<String, Object?> Function()? onGetProgress;

  /// Trả lời `getHome` — nhà của ta đã lưu (R-NHA-3). `null` → trang coi như nhà trống.
  final Map<String, Object?> Function()? onGetHome;

  /// Ghi cả danh sách món của nhà (`setHome` — R-NHA-2, R-NHA-3; dạng thô, kho kiểm). `null` → trả `false`, trang giữ trong bộ
  /// nhớ trang.
  final Future<bool> Function(List<Object?> items)? onSetHome;

  /// Hết một ván cờ / một bài Đàn cầm (`earnGame` — R-DIEM-2/3): Flutter tính + ghi điểm của trò, trả `earnGameReply`. `null`
  /// → trả `null` (trang không ghi điểm).
  final Future<Map<String, Object?>> Function(String game, String outcome, String? song)? onEarnGame;

  /// Cho Tiểu Líu Lo (`giveAlms` — R-TIEN-8): Flutter tính + ghi, trả `giveAlmsReply`. `null` → trả `null` (không cho được).
  final Future<Map<String, Object?>> Function()? onGiveAlms;

  /// Mua 1 cái ở sách Tạp hoá (`shopAct` — R-TIEN-4, V-343): Flutter tính + ghi, trả `shopActReply`. `null` → trả `null` (trang dùng ví thử).
  final Future<Map<String, Object?>> Function(ShopActArgs args)? onShopAct;

  /// Trả lời `getGarden` — vườn rau đã lưu (R-VUON-1…9). `null` → trả `null`, trang coi vườn mới chỉ xem.
  final Map<String, Object?> Function()? onGetGarden;

  /// Một thao tác ở vườn (`gardenAct`): Flutter tính + ghi, trả `gardenActReply`. `null` → trả `null` (không làm gì).
  final Future<Map<String, Object?>> Function(GardenActArgs args)? onGardenAct;

  /// Trả lời `getTuVat` — học từ vật đã lưu (R-VAT-7). `null` → trả `null`, trang coi như chưa nhặt gì, chỉ xem.
  final Map<String, Object?> Function()? onGetTuVat;

  /// Một thao tác học từ vật (`tuVatAct`): Flutter tính + ghi, trả `tuVatActReply`. `null` → trả `null` (không làm gì).
  final Future<Map<String, Object?>> Function(TuVatActArgs args)? onTuVatAct;

  /// Trả lời `getMang` — măng Trúc Lâm đã lưu (R-MANG-1…5). `null` → trả `null`, trang coi túi trống chỉ xem.
  final Map<String, Object?> Function()? onGetMang;

  /// Một thao tác măng (`mangAct`): Flutter tính + ghi, trả `mangActReply`. `null` → trả `null` (không làm gì).
  final Future<Map<String, Object?>> Function(MangActArgs args)? onMangAct;

  /// Trả lời `getNong` — nông trại Nhà của ta đã lưu (R-NONG-1…8). `null` → trả `null`, trang coi nông trại trống chỉ xem.
  final Map<String, Object?> Function()? onGetNong;

  /// Một thao tác nông trại (`nongAct`): Flutter tính + ghi, trả `nongActReply`. `null` → trả `null` (không làm gì).
  final Future<Map<String, Object?>> Function(NongActArgs args)? onNongAct;

  /// Trả lời `getCourse` — khoá học đã lưu (R-LOP-6). `null` → trả `null`, trang dùng ví thử / chỉ xem.
  final Map<String, Object?> Function()? onGetCourse;

  /// Một thao tác khoá học (`courseAct` — R-LOP-2…5): Flutter tính + ghi, trả `courseActReply`. `null` → trả `null`.
  final Future<Map<String, Object?>> Function(CourseActArgs args)? onCourseAct;

  /// Mở màn lớp học (`openCourse`); đóng → `resume`. `null` (màn chờ thiết kế — V-231) → trả `false`, trang tự xử lý.
  final Future<void> Function(BuildContext context, OpenCourseRequest request)? onOpenCourse;

  /// Trả lời `getOutfit` — trang phục đã có + đang mặc (R-TP-6). `null` → trả `null`, trang dùng ví thử / đồ nhập môn.
  final Map<String, Object?> Function()? onGetOutfit;

  /// Một thao tác trang phục (`outfitAct` — R-TP-2/3): Flutter tính + ghi, trả `outfitActReply`. `null` → trả `null`.
  final Future<Map<String, Object?>> Function(OutfitActArgs args)? onOutfitAct;

  /// Chọn giới tính lần đầu (`setGender` — R-NV-1/2; giá trị thô, kho kiểm): Flutter ghi, trả `setGenderReply`. `null` → trả `null`.
  final Future<Map<String, Object?>> Function(Object? gender)? onSetGender;

  /// Đặt / đổi tên nhân vật (`setName` — R-NV-5/8; giá trị thô, kho kiểm): Flutter ghi, trả `setNameReply`. `null` → trả `null`.
  final Future<Map<String, Object?>> Function(Object? name)? onSetName;

  /// Người chơi mới nghe xong lời giới thiệu ở Thôn Hạnh Hoa (`setIntro` — R-LANG-3/4): Flutter ghi, trả `setIntroReply`. `null` → trả `null`.
  final Future<Map<String, Object?>> Function()? onSetIntro;

  /// Trả lời `getTro` — tiến độ trò từ vựng (R-TRO-8). `null` → trả `null`, trang coi như chưa qua màn nào, chỉ xem.
  final Map<String, Object?> Function()? onGetTro;

  /// Hết một ván trò từ vựng (`troAct` — R-TRO-7/8): Flutter tính + ghi, trả `troActReply`. `null` → trả `null` (không lưu).
  final Future<Map<String, Object?>> Function(TroVan v)? onTroAct;

  /// Trả lời `getDiem` — điểm từng trò + quà một lần đã đổi (R-DIEM-4). `null` → trả `null`.
  final Map<String, Object?> Function()? onGetDiem;

  /// Đổi quà (`doiQua` — R-DIEM-6): Flutter trừ điểm + cho quà vào kho, trả `doiQuaReply`. `null` → trả `null` (không đổi).
  final Future<Map<String, Object?>> Function(String game, String qua)? onDoiQua;

  /// Trả lời `getNhiemVu` — bản lưu tuyến nhiệm vụ (R-NHIEM-10). `null` → trả `null`.
  final Map<String, Object?> Function()? onGetNhiemVu;

  /// Ghi một thao tác nhiệm vụ (`nhiemVuAct`), trả `nhiemVuReply`. `null` → trả `null` (không ghi).
  final Future<Map<String, Object?>> Function(Map<String, Object?> act)? onNhiemVuAct;

  @override
  State<SceneView> createState() => _SceneViewState();
}

class _SceneViewState extends State<SceneView> {
  InAppWebViewController? _controller;
  bool _loaded = false;
  EdgeInsets? _sentInsets;
  String? _error;

  /// Theo dõi app xuống nền / hiện lại → báo trang dừng vòng lặp vẽ (docs/bridge.md `lifecycle`).
  late final AppLifecycleListener _lifecycle = AppLifecycleListener(
    onHide: () => _send(lifecycleScript(visible: false)),
    onShow: () => _send(lifecycleScript(visible: true)),
  );

  void _send(String js) {
    final c = _controller;
    if (_loaded && c != null) c.evaluateJavascript(source: js);
  }

  @override
  void initState() {
    super.initState();
    _lifecycle; // tạo listener ngay
  }

  @override
  void dispose() {
    _lifecycle.dispose();
    super.dispose();
  }

  static final _settings = InAppWebViewSettings(
    // Trang tự lo cảm ứng (joystick, xoay, chụm): tắt mọi zoom / cuộn / menu của WebView.
    supportZoom: false,
    builtInZoomControls: false,
    displayZoomControls: false,
    disableHorizontalScroll: true,
    disableVerticalScroll: true,
    verticalScrollBarEnabled: false,
    horizontalScrollBarEnabled: false,
    overScrollMode: OverScrollMode.NEVER,
    disallowOverScroll: true,
    disableContextMenu: true,
    disableLongPressContextMenuOnLinks: true,
    supportMultipleWindows: false,
    // Nền trong suốt: lúc chưa tải thấy màu nền Flutter (cùng màu trang) thay vì chớp trắng.
    transparentBackground: true,
    // iOS: không tự chừa lề cho tai thỏ — trang tự xử lý safe area.
    contentInsetAdjustmentBehavior: ScrollViewContentInsetAdjustmentBehavior.NEVER,
    // iOS 16.4+: cho Safari Web Inspector soi ở bản debug. Android bật ở main.dart.
    isInspectable: kDebugMode,
  );

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    _sendInsets(); // xoay máy / đổi thanh hệ thống → MediaQuery đổi → gọi lại
  }

  void _sendInsets() {
    final insets = MediaQuery.viewPaddingOf(context);
    final c = _controller;
    if (!_loaded || c == null || insets == _sentInsets) return;
    _sentInsets = insets;
    c.evaluateJavascript(source: safeAreaScript(insets));
  }

  /// Sự kiện từ trang (docs/bridge.md). Giá trị trả về là kết quả `callHandler` phía JS.
  Object? _onSceneEvent(List<dynamic> args) {
    final type = sceneEventType(args);
    if (type == 'getProgress') return widget.onGetProgress?.call();
    if (type == 'getHome') return widget.onGetHome?.call();
    if (type == 'setHome') {
      final a = setHomeArgs(args);
      final set = widget.onSetHome;
      return set != null && a != null ? set(a) : false;
    }
    if (type == 'earnGame') {
      final a = earnGameArgs(args);
      final earn = widget.onEarnGame;
      return earn != null && a != null ? earn(a.game, a.outcome, earnGameSong(args)) : null;
    }
    if (type == 'getTro' && isGetTro(args)) return widget.onGetTro?.call();
    if (type == 'troAct') {
      final a = troActArgs(args);
      final act = widget.onTroAct;
      return act != null && a != null ? act(a) : null;
    }
    if (type == 'getDiem' && isGetDiem(args)) return widget.onGetDiem?.call();
    if (type == 'doiQua') {
      final a = doiQuaArgs(args);
      final doi = widget.onDoiQua;
      return doi != null && a != null ? doi(a.game, a.qua) : null;
    }
    if (type == 'getNhiemVu' && isGetNhiemVu(args)) return widget.onGetNhiemVu?.call();
    if (type == 'nhiemVuAct') {
      final a = nhiemVuActArgs(args);
      final act = widget.onNhiemVuAct;
      return act != null && a != null ? act(a) : null;
    }
    if (type == 'setOrientation') {
      final lock = setOrientationArg(args);
      if (lock == null) return false;
      // màn trò từ vựng dựng ngang (R-TRO-9): khoá hai chiều ngang khi mở, trả xoay tự do (danh sách rỗng) khi đóng
      SystemChrome.setPreferredOrientations(
        lock == 'ngang' ? const [DeviceOrientation.landscapeLeft, DeviceOrientation.landscapeRight] : const [],
      );
      return true;
    }
    if (type == 'getTuVat' && isGetTuVat(args)) return widget.onGetTuVat?.call();
    if (type == 'tuVatAct') {
      final a = tuVatActArgs(args);
      final act = widget.onTuVatAct;
      return act != null && a != null ? act(a) : null;
    }
    if (type == 'getCourse' && isGetCourse(args)) return widget.onGetCourse?.call();
    if (type == 'courseAct') {
      final a = courseActArgs(args);
      final act = widget.onCourseAct;
      return act != null && a != null ? act(a) : null;
    }
    if (type == 'openCourse') {
      final f = widget.onOpenCourse;
      final req = OpenCourseRequest.parse(args);
      if (f == null || req == null) return false;
      f(context, req).whenComplete(() => _controller?.evaluateJavascript(source: resumeScript()));
      return true;
    }
    if (type == 'getOutfit' && isGetOutfit(args)) return widget.onGetOutfit?.call();
    if (type == 'outfitAct') {
      final a = outfitActArgs(args);
      final act = widget.onOutfitAct;
      return act != null && a != null ? act(a) : null;
    }
    if (type == 'setGender') {
      final a = setGenderArg(args);
      final set = widget.onSetGender;
      return set != null && a != null ? set(a) : null;
    }
    if (type == 'setName') {
      final a = setNameArg(args);
      final set = widget.onSetName;
      return set != null && a != null ? set(a) : null;
    }
    if (type == 'setIntro' && isSetIntro(args)) return widget.onSetIntro?.call();
    if (type == 'getMang' && isGetMang(args)) return widget.onGetMang?.call();
    if (type == 'mangAct') {
      final a = mangActArgs(args);
      final act = widget.onMangAct;
      return act != null && a != null ? act(a) : null;
    }
    if (type == 'getNong' && isGetNong(args)) return widget.onGetNong?.call();
    if (type == 'nongAct') {
      final a = nongActArgs(args);
      final act = widget.onNongAct;
      return act != null && a != null ? act(a) : null;
    }
    if (type == 'giveAlms' && isGiveAlms(args)) {
      final give = widget.onGiveAlms;
      return give?.call();
    }
    if (type == 'getGarden' && isGetGarden(args)) return widget.onGetGarden?.call();
    if (type == 'gardenAct') {
      final a = gardenActArgs(args);
      final act = widget.onGardenAct;
      return act != null && a != null ? act(a) : null;
    }
    if (type == 'shopAct') {
      final a = shopActArgs(args);
      final act = widget.onShopAct;
      return act != null && a != null ? act(a) : null;
    }
    if (type == 'openWordLesson') {
      final openR = widget.onOpenWordLesson;
      final req = OpenWordLessonRequest.parse(args);
      if (openR == null || req == null) return false;
      openR(context, req).then(
        (stand) => _controller?.evaluateJavascript(source: resumeScript(stand: stand == true)),
        onError: (_) => _controller?.evaluateJavascript(source: resumeScript()),
      );
      return true;
    }
    return false; // loại lạ (cả `openLesson` bài một chữ cũ — bỏ V-250) → trang tự lo
  }

  /// Nút quay lại của máy: hỏi trang trước (đóng bản đồ truyền tống — docs/bridge.md `back`); trang không xử lý → thoát.
  Future<void> _onBack() async {
    final c = _controller;
    var handled = false;
    if (_loaded && c != null) {
      try {
        handled = await c.evaluateJavascript(source: backScript) == true;
      } catch (_) {
        handled = false;
      }
    }
    if (!handled) await SystemNavigator.pop();
  }

  @override
  Widget build(BuildContext context) {
    return PopScope(
      canPop: false,
      onPopInvokedWithResult: (didPop, _) {
        if (!didPop) _onBack();
      },
      child: _scaffold(context),
    );
  }

  Widget _scaffold(BuildContext context) {
    return Scaffold(
      backgroundColor: AppColors.sceneBackground,
      body: Stack(
        fit: StackFit.expand,
        children: [
          InAppWebView(
            initialUrlRequest: URLRequest(url: widget.url),
            initialSettings: _settings,
            // Mọi chạm đi thẳng vào WebView, Flutter không giữ lại để đoán cử chỉ.
            gestureRecognizers: {Factory<OneSequenceGestureRecognizer>(EagerGestureRecognizer.new)},
            onWebViewCreated: (c) {
              _controller = c;
              c.addJavaScriptHandler(handlerName: sceneEventHandler, callback: _onSceneEvent);
            },
            onLoadStop: (c, url) {
              _loaded = true;
              _sentInsets = null;
              SystemChrome.setPreferredOrientations(const []); // trang mới tải: không còn màn trò khoá ngang (R-TRO-9)
              _sendInsets();
              // bản debug: bảng gỡ lỗi (fps · draw call · tam giác) — bản phát hành không bật
              if (kDebugMode) c.evaluateJavascript(source: debugScript(on: true));
            },
            onReceivedError: (c, request, error) {
              if (request.isForMainFrame ?? true) {
                setState(() => _error = error.description);
              }
            },
            // Nói theo trên thẻ từ (R-VAT-4): trang xin micro → chỉ cho micro, Android xin thêm quyền máy
            onPermissionRequest: (c, request) => answerPermission(request),
            onConsoleMessage: kDebugMode ? (c, m) => debugPrint('[scene] ${m.message}') : null,
          ),
          if (_error != null) SceneErrorView(detail: _error!),
        ],
      ),
    );
  }
}

/// Báo lỗi khi không tải được cảnh 3D.
class SceneErrorView extends StatelessWidget {
  const SceneErrorView({super.key, required this.detail});

  final String detail;

  @override
  Widget build(BuildContext context) {
    return ColoredBox(
      color: AppColors.errorBackground,
      child: SafeArea(
        child: Center(
          child: Padding(
            padding: const EdgeInsets.all(24),
            child: Column(
              mainAxisSize: MainAxisSize.min,
              children: [
                Text(
                  'Không tải được cảnh 3D',
                  style: Theme.of(context).textTheme.titleLarge?.copyWith(color: AppColors.paper),
                  textAlign: TextAlign.center,
                ),
                const SizedBox(height: 8),
                Text(
                  'Bản dựng cảnh có thể chưa được chép vào app (chạy npm run build trong web/).\n$detail',
                  style: Theme.of(context).textTheme.bodyMedium?.copyWith(color: AppColors.paper),
                  textAlign: TextAlign.center,
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }
}
