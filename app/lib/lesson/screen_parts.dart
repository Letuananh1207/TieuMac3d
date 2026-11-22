import 'package:flutter/material.dart';

import '../theme/app_colors.dart';
import '../theme/app_fonts.g.dart';
import '../theme/app_text_size.dart';

/// Phần dùng chung của các màn native theo khung màn bài học (thiết kế 2026-11-13.25):
/// nền `mist` + núi, thẻ lụa, nút chính ngọc bích, nút phụ viền.

const uiText = TextStyle(fontFamily: AppFonts.ui, fontFamilyFallback: AppFonts.uiFallback, color: AppColors.slate);
const hanText = TextStyle(fontFamilyFallback: AppFonts.han, fontWeight: FontWeight.w700, color: AppColors.jade);
const displayText = TextStyle(
  fontFamily: AppFonts.display,
  fontFamilyFallback: AppFonts.displayFallback,
  fontWeight: FontWeight.w700,
  color: AppColors.jade,
);

/// Màn chuyển mờ dần như thẻ bộ thủ.
Route<T> fadeRoute<T>(Widget page) => PageRouteBuilder<T>(
      transitionDuration: const Duration(milliseconds: 220),
      reverseTransitionDuration: const Duration(milliseconds: 180),
      pageBuilder: (_, _, _) => page,
      transitionsBuilder: (_, a, _, child) => FadeTransition(opacity: a, child: child),
    );

/// Nền + núi + lề an toàn (dọc: 16 hai bên, 12 trên, 16 dưới; ngang: 12 mọi phía, cộng safe area).
class ScreenFrame extends StatelessWidget {
  const ScreenFrame({super.key, required this.builder});

  final Widget Function(BuildContext context, bool landscape) builder;

  @override
  Widget build(BuildContext context) {
    final mq = MediaQuery.of(context);
    final landscape = mq.size.width > mq.size.height;
    final safe = mq.viewPadding;
    final padding = landscape
        ? EdgeInsets.fromLTRB(safe.left + 12, safe.top + 12, safe.right + 12, safe.bottom + 12)
        : EdgeInsets.fromLTRB(safe.left + 16, safe.top + 12, safe.right + 16, safe.bottom + 16);
    return Scaffold(
      backgroundColor: AppColors.sceneBackground,
      body: Stack(
        fit: StackFit.expand,
        children: [
          Positioned(left: 0, right: 0, bottom: 0, child: LessonMountains(landscape: landscape)),
          Padding(padding: padding, child: builder(context, landscape)),
        ],
      ),
    );
  }
}

/// Dòng eyebrow 11/700 hoa, giãn chữ .12em.
class Eyebrow extends StatelessWidget {
  const Eyebrow(this.text, {super.key, this.align = TextAlign.center});

  final String text;
  final TextAlign align;

  @override
  Widget build(BuildContext context) => Text(
        text.toUpperCase(),
        textAlign: align,
        style: uiText.copyWith(fontSize: AppTextSize.eyebrow, fontWeight: FontWeight.w700, letterSpacing: AppTextSize.eyebrow * .12),
      );
}

/// Thẻ lụa `frost` .86 bo 16, bóng thẻ; nội dung cuộn được khi màn thấp.
class SilkCard extends StatelessWidget {
  const SilkCard({super.key, required this.child, required this.padding, this.overlay});

  final Widget child;
  final EdgeInsets padding;

  /// vẽ đè góc thẻ (triện 畢)
  final Widget? overlay;

  @override
  Widget build(BuildContext context) {
    return DecoratedBox(
      decoration: BoxDecoration(
        color: AppColors.frostStrong,
        border: Border.all(color: AppColors.frostOutline),
        borderRadius: BorderRadius.circular(16),
        boxShadow: const [BoxShadow(color: AppColors.cardShadow, offset: Offset(0, 12), blurRadius: 32)],
      ),
      child: Stack(
        children: [
          Positioned.fill(
            child: LayoutBuilder(
              builder: (context, box) => SingleChildScrollView(
                padding: padding,
                child: ConstrainedBox(
                  constraints: BoxConstraints(minHeight: (box.maxHeight - padding.vertical).clamp(0, double.infinity)),
                  child: IntrinsicHeight(child: child),
                ),
              ),
            ),
          ),
          ?overlay,
        ],
      ),
    );
  }
}

/// Nút chính ngọc bích (bo 12, bóng ngọc); [onPressed] `null` → vô hiệu (nền ngọc 35 %, không bóng).
class PrimaryButton extends StatelessWidget {
  const PrimaryButton({super.key, required this.label, this.icon, this.trailing, this.onPressed, this.height = 52});

  final String label;
  final IconData? icon;
  final IconData? trailing;
  final VoidCallback? onPressed;
  final double height;

  @override
  Widget build(BuildContext context) {
    final enabled = onPressed != null;
    return DecoratedBox(
      decoration: BoxDecoration(
        borderRadius: BorderRadius.circular(12),
        boxShadow: enabled ? const [BoxShadow(color: AppColors.primaryShadow, offset: Offset(0, 4), blurRadius: 12)] : null,
      ),
      child: FilledButton(
        onPressed: onPressed,
        style: FilledButton.styleFrom(
          minimumSize: Size.fromHeight(height),
          backgroundColor: AppColors.jade,
          foregroundColor: AppColors.onJade,
          disabledBackgroundColor: AppColors.jade.withValues(alpha: .35),
          disabledForegroundColor: AppColors.onJade,
          shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
          textStyle: uiText.copyWith(fontSize: AppTextSize.body, fontWeight: FontWeight.w700),
        ),
        child: _label(label, icon, trailing),
      ),
    );
  }
}

/// Nút phụ: viền `slate` 30 %, nền trắng .55 ("Đóng bảng").
class SecondaryButton extends StatelessWidget {
  const SecondaryButton({super.key, required this.label, this.icon, required this.onPressed, this.height = 52, this.wide = true});

  final String label;
  final IconData? icon;

  /// `null` → tắt (mờ 40 % — "Trang trước" ở trang đầu)
  final VoidCallback? onPressed;
  final double height;

  /// `false` → rộng theo chữ (đặt trong hàng, vd. "Chọn cuốn khác")
  final bool wide;

  @override
  Widget build(BuildContext context) => Opacity(opacity: onPressed == null ? .4 : 1, child: _button());

  Widget _button() => OutlinedButton(
        onPressed: onPressed,
        style: OutlinedButton.styleFrom(
          minimumSize: wide ? Size.fromHeight(height) : Size(0, height),
          padding: wide ? null : const EdgeInsets.symmetric(horizontal: 16),
          backgroundColor: AppColors.onJade.withValues(alpha: .55),
          foregroundColor: AppColors.slate,
          disabledForegroundColor: AppColors.slate,
          side: BorderSide(color: AppColors.slate.withValues(alpha: .3)),
          shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
          textStyle: uiText.copyWith(fontSize: AppTextSize.body, fontWeight: FontWeight.w700),
        ),
        child: _label(label, icon, null),
      );
}

Widget _label(String label, IconData? icon, IconData? trailing) => Row(
      mainAxisSize: MainAxisSize.min,
      children: [
        if (icon != null) ...[Icon(icon, size: 20), const SizedBox(width: 8)],
        Flexible(child: Text(label, overflow: TextOverflow.ellipsis)),
        if (trailing != null) ...[const SizedBox(width: 8), Icon(trailing, size: 18)],
      ],
    );

/// Vạch kẻ mảnh có chấm vàng ở giữa (như màn tải) — dùng chung với thẻ bộ thủ.
class GoldRule extends StatelessWidget {
  const GoldRule({super.key, required this.vertical});

  final bool vertical;

  @override
  Widget build(BuildContext context) {
    final line = vertical
        ? const Expanded(child: SizedBox(width: 1, child: ColoredBox(color: AppColors.divider)))
        : const Expanded(child: SizedBox(height: 1, child: ColoredBox(color: AppColors.divider)));
    final dot = Container(
      width: 5,
      height: 5,
      margin: vertical ? const EdgeInsets.symmetric(vertical: 8) : const EdgeInsets.symmetric(horizontal: 8),
      decoration: const BoxDecoration(color: AppColors.gold, shape: BoxShape.circle),
    );
    final children = [line, dot, line];
    return ExcludeSemantics(
      child: vertical
          ? SizedBox(height: 200, child: Column(children: children))
          : Row(children: children),
    );
  }
}

/// Hai lớp núi mờ ở chân màn (như màn tải) — dùng chung với thẻ bộ thủ.
class LessonMountains extends StatelessWidget {
  const LessonMountains({super.key, required this.landscape});

  final bool landscape;

  @override
  Widget build(BuildContext context) {
    return ExcludeSemantics(
      child: LayoutBuilder(
        builder: (context, box) {
          final w = box.maxWidth;
          final h = landscape ? 160.0 : w * 300 / 390;
          return CustomPaint(size: Size(w, h), painter: _MountainPainter(landscape));
        },
      ),
    );
  }
}

class _MountainPainter extends CustomPainter {
  _MountainPainter(this.landscape);

  final bool landscape;

  // cùng đường viền với artboard (viewBox 390 × 300 dọc, 844 × 160 ngang)
  static const _far = <double>[0, 150, 40, 110, 78, 132, 130, 70, 170, 112, 205, 92, 250, 128, 300, 64, 350, 118, 390, 96];
  static const _near = <double>[0, 210, 50, 172, 96, 196, 150, 150, 200, 190, 240, 168, 292, 206, 340, 176, 390, 200];
  static const _farWide = <double>[0, 80, 70, 50, 140, 70, 230, 20, 310, 62, 380, 44, 470, 74, 560, 18, 650, 66, 740, 40, 844, 60];
  static const _nearWide = <double>[0, 120, 90, 96, 180, 114, 280, 82, 370, 110, 450, 96, 550, 124, 640, 100, 740, 118, 844, 104];

  @override
  void paint(Canvas canvas, Size size) {
    final vw = landscape ? 844.0 : 390.0;
    final vh = landscape ? 160.0 : 300.0;
    final sx = size.width / vw;
    final sy = size.height / vh;
    void ridge(List<double> pts, Color color) {
      final path = Path()..moveTo(pts[0] * sx, pts[1] * sy);
      for (var i = 2; i < pts.length; i += 2) {
        path.lineTo(pts[i] * sx, pts[i + 1] * sy);
      }
      path
        ..lineTo(size.width, size.height)
        ..lineTo(0, size.height)
        ..close();
      canvas.drawPath(path, Paint()..color = color);
    }

    ridge(landscape ? _farWide : _far, AppColors.mistFar);
    ridge(landscape ? _nearWide : _near, AppColors.mistNear);
  }

  @override
  bool shouldRepaint(_MountainPainter old) => old.landscape != landscape;
}
