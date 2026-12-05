import 'package:flutter/foundation.dart';
import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_inappwebview/flutter_inappwebview.dart';

import 'journey/home.dart' show placedCounts;
import 'journey/journey.dart';
import 'journey/nhiem_vu.dart' show nhiemVuReply;
import 'journey/progress_store.dart';
import 'journey/wallet.dart' show vnDay;
import 'lesson/reward_overlay.dart';
import 'lesson/shop_screen.dart';
import 'lesson/word_lesson_screen.dart';
import 'scene/course_event.dart';
import 'scene/diem_event.dart';
import 'scene/garden_event.dart';
import 'scene/gender_event.dart';
import 'scene/intro_event.dart';
import 'scene/mang_event.dart';
import 'scene/tu_vat_event.dart';
import 'scene/nong_event.dart';
import 'scene/outfit_event.dart';
import 'scene/scene_event.dart';
import 'scene/scene_server.dart';
import 'scene/scene_view.dart';
import 'scene/shop_event.dart';
import 'scene/tro_event.dart';
import 'theme/app_colors.dart';

Future<void> main() async {
  WidgetsFlutterBinding.ensureInitialized();

  // Vẽ tràn viền (dưới thanh trạng thái, thanh điều hướng, tai thỏ); trang web tự chừa safe area.
  // Xoay tự do: không gọi setPreferredOrientations (riêng màn trò từ vựng khoá ngang lúc mở — R-TRO-9, `setOrientation`).
  SystemChrome.setEnabledSystemUIMode(SystemUiMode.edgeToEdge);
  SystemChrome.setSystemUIOverlayStyle(const SystemUiOverlayStyle(
    statusBarColor: Colors.transparent,
    systemNavigationBarColor: Colors.transparent,
    // nền sáng (trời ban ngày, màn tải / nền HUD C #E9EEEC) → icon thanh trạng thái màu sẫm
    statusBarIconBrightness: Brightness.dark, // Android: màu icon
    statusBarBrightness: Brightness.light, // iOS: màu nền thanh → icon sẫm
    systemNavigationBarIconBrightness: Brightness.dark,
  ));

  // Bản debug trên Android: cho chrome://inspect soi WebView.
  // (trên web chạy bằng Chrome Android, defaultTargetPlatform vẫn là android → phải loại web ra)
  if (kDebugMode && !kIsWeb && defaultTargetPlatform == TargetPlatform.android) {
    await InAppWebViewController.setWebContentsDebuggingEnabled(true);
  }

  final server = SceneServer();
  String? startError;
  try {
    await server.start();
  } catch (e) {
    startError = 'Không mở được máy chủ nội bộ ở cổng ${server.port}: $e';
  }

  // tiến độ học (R-HANH-1); không mở được kho → vẫn chạy, không lưu
  ProgressStore? progress;
  try {
    progress = await ProgressStore.open();
  } catch (e) {
    debugPrint('Không mở được kho tiến độ: $e');
  }

  runApp(HocXaApp(server: server, startError: startError, progress: progress));
}

class HocXaApp extends StatelessWidget {
  const HocXaApp({super.key, required this.server, this.startError, this.progress});

  final SceneServer server;
  final String? startError;
  final ProgressStore? progress;

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'Tiểu Mặc 3D',
      debugShowCheckedModeBanner: false,
      theme: ThemeData(
        brightness: Brightness.dark,
        colorScheme: ColorScheme.fromSeed(seedColor: AppColors.lacquer, brightness: Brightness.dark),
        scaffoldBackgroundColor: AppColors.sceneBackground,
      ),
      home: startError == null
          ? SceneView(
              url: server.url,
              // màn bài từ (tạm khung thẻ cũ — chờ thiết kế): "Đã lĩnh hội" → bài đã học; "Xuất định" → đứng dậy
              // lần đầu "Đã lĩnh hội" → +10 Văn tiền, hiệu ứng trên lớp phủ (R-HANH-3, R-TIEN-2, R-TIEN-5)
              onOpenWordLesson: (context, request) => Navigator.of(context).push(
                WordLessonScreen.route(
                  request,
                  () async {
                    await progress?.learnLesson(request.lessonId, [for (final w in request.words) w.id], title: request.title);
                  },
                  rewards: progress == null ? null : _rewards(progress!),
                ),
              ),
              onGetProgress: () {
                final store = progress;
                if (store == null) return progressReply(const Progress());
                return progressReply(store.progress, coins: store.coins, alms: store.alms, gender: store.gender, intro: store.intro);
              },
              // nhà của ta: món đang đặt + số cái mỗi vật, giữ qua tắt app (R-NHA-2…4); ô cũ chỉ gửi khi chưa chuyển (V-69)
              onGetHome: progress == null
                  ? null
                  : () => homeReply(
                        items: progress!.homeItems,
                        owned: progress!.ownedDecor,
                        placed: progress!.hasHomeItems ? null : progress!.homePlaced,
                      ),
              // hết ván cờ / bài Đàn cầm → điểm của trò, trần 30 / ngày (R-DIEM-2/3 — không còn Văn tiền); Tạp hoá: mua → trừ ví (R-TIEN-4)
              onEarnGame: progress == null
                  ? null
                  : (game, outcome, song) async => earnGameReply(game, await progress!.earnGame(game, outcome, song: song)),
              // Tiểu Líu Lo: cho 5 văn, mỗi ngày giờ VN một lần (R-TIEN-8)
              onGiveAlms: progress == null ? null : () async => giveAlmsReply(await progress!.giveAlms()),
              onOpenShop: progress == null
                  ? null
                  : (context, request) => Navigator.of(context).push(ShopScreen.route(
                        items: request.items,
                        balance: progress!.coins,
                        owned: progress!.ownedDecor,
                        placed: placedCounts(progress!.homeItems),
                        onBuy: (i) => progress!.buyDecor(i.id, i.price),
                        // V-121: hạt giống + phân bón không còn ở Tạp hoá — mua ở cửa hàng gia viên trong trang (gardenAct buy)
                      )),
              // vườn rau: gieo / tưới / thu / bán / mở ô, giữ qua tắt app (R-VUON-1…9)
              onGetGarden: progress == null ? null : () => gardenReply(progress!.garden, progress!.now),
              onGardenAct: progress == null
                  ? null
                  : (a) async {
                      final r = await progress!.gardenAct(a.act, plot: a.plot, crop: a.crop, item: a.item, count: a.count, sellCount: a.sellCount);
                      return gardenActReply(r, progress!.coins);
                    },
              // học từ vật: từ đã nhặt / nói được — giữ qua tắt app (R-VAT-7)
              onGetTuVat: progress == null ? null : () => tuVatReply(progress!.tuVat, progress!.now),
              onTuVatAct: progress == null
                  ? null
                  : (a) async => tuVatActReply(await progress!.tuVatAct(a.act, id: a.id), progress!.coins),
              // măng Trúc Lâm: hái / bán cho Măng bà bà, giữ qua tắt app (R-MANG-1…5)
              onGetMang: progress == null ? null : () => mangReply(progress!.mang, progress!.now),
              onMangAct: progress == null
                  ? null
                  : (a) async => mangActReply(await progress!.mangAct(a.act, id: a.id, kind: a.kind), progress!.coins),
              // nông trại Nhà của ta: chuồng gà, ao cá, chuồng bò, giàn — giữ qua tắt app (R-NONG-1…8)
              onGetNong: progress == null ? null : () => nongReply(progress!.nong, progress!.now),
              onNongAct: progress == null
                  ? null
                  : (a) async => nongActReply(await progress!.nongAct(a.act, pen: a.pen, vine: a.vine, item: a.item, count: a.count), progress!.coins),
              // lớp học: đăng ký cấp, học buổi, nộp bài kiểm tra — giữ qua tắt app (R-LOP-2…6); màn lớp học chờ thiết kế (V-231)
              onGetCourse: progress == null ? null : () => courseReply(progress!.course, progress!.courseLessons, vnDay(progress!.now)),
              onCourseAct: progress == null
                  ? null
                  : (a) async {
                      final r = await progress!.courseAct(a.act,
                          level: a.level, lesson: a.lesson, words: a.words, title: a.title, correct: a.correct, total: a.total, skip: a.skip);
                      // màn lớp học là bảng HTML (V-231): trang tự cho xu bay vào ví → bỏ khoản thưởng chờ màn Flutter (R-TIEN-5)
                      progress!.takeRewards();
                      return courseActReply(r, progress!.coins);
                    },
              // trang phục: mua ở sách mẫu, mặc / cởi ở túi đồ — giữ qua tắt app (R-TP-2/3/6); giao diện chờ thiết kế
              onGetOutfit: progress == null ? null : () => outfitReply(progress!.outfit, progress!.coins),
              onOutfitAct: progress == null
                  ? null
                  : (a) async => outfitActReply(await progress!.outfitAct(a.act, item: a.item, slot: a.slot, set: a.set), progress!.coins),
              // giới tính nhân vật chính: chọn một lần ở màn đầu (R-NV-1/2 — màn chọn chờ thiết kế)
              onSetGender: progress == null ? null : (g) async => setGenderReply(await progress!.setGender(g)),
              // mở đầu người chơi mới ở Thôn Hạnh Hoa (R-LANG-3/4): ghi "đã mở đầu" sau lời giới thiệu
              onSetIntro: progress == null ? null : () async => setIntroReply(await progress!.setIntro()),
              // trò từ vựng 2D (R-TRO-7/8): sao từng màn + điểm của trò (sao đạt + sao mới — R-DIEM-2)
              onGetTro: progress == null ? null : () => getTroReply(progress!.tro),
              onTroAct: progress == null
                  ? null
                  : (v) async {
                      final r = await progress!.troAct(v);
                      return troActReply(v.game, r.result, r.diem);
                    },
              // điểm trò chơi + đổi quà ở chủ trò (R-DIEM-4/6)
              onGetDiem: progress == null ? null : () => progress!.diemReply,
              onDoiQua: progress == null ? null : (game, qua) async => doiQuaReply(game, await progress!.doiQua(game, qua)),
              // tuyến nhiệm vụ (R-NHIEM-10): chỉ lưu — luật ở trang
              onGetNhiemVu: progress == null ? null : () => progress!.nhiemVu.toJson(),
              onNhiemVuAct: progress == null ? null : (a) async => nhiemVuReply(await progress!.nhiemVuAct(a)),
              onSetHome: (items) async => await progress?.setHomeItems(items) ?? false,
            )
          : Scaffold(body: SceneErrorView(detail: startError!)),
    );
  }
}

/// Khoản thưởng vừa cộng + số dư cho hiệu ứng nhận tiền trên màn Flutter (R-TIEN-5).
RewardFeed _rewards(ProgressStore store) => () => (rewards: store.takeRewards(), balance: store.coins);

