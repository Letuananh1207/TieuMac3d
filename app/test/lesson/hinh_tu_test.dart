import 'package:flutter/widgets.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:hoc_xa_3d/lesson/hinh_tu.dart';
import 'package:hoc_xa_3d/theme/hinh.dart';

void main() {
  group('HinhTu — hình Gemini của từ (thiết kế 2026-11-21.5)', () {
    test('10 từ lô hsk-01 có hình, mã = tu-<mã điểm>', () {
      for (final tu in ['爱', '八', '爸爸', '杯子', '北京', '本', '不', '不客气', '菜', '茶']) {
        expect(HinhTu.asset(tu), isNotNull, reason: tu);
      }
      expect(HinhTu.asset('茶'), 'assets/scene/hinh/tu-8336.webp');
      expect(HinhTu.asset('爸爸'), 'assets/scene/hinh/tu-7238-7238.webp');
    });

    test('đủ 31 lô (thiết kế 2026-11-21.36): từ lô cuối cũng có hình', () {
      expect(HinhTu.asset('门'), 'assets/scene/hinh/tu-95e8.webp');
      for (final tu in ['准备', '走', '最', '左边']) {
        expect(HinhTu.asset(tu), isNotNull, reason: tu);
      }
    });

    test('chưa vẽ / không phải chữ Hán → null', () {
      expect(HinhTu.asset('麒麟'), isNull);
      expect(HinhTu.asset(''), isNull);
    });

    testWidgets('canh: có hình → hình cạnh chữ; không có → chỉ chữ', (tester) async {
      await tester.pumpWidget(Directionality(
        textDirection: TextDirection.ltr,
        child: Column(children: [HinhTu.canh('茶', size: 64, child: const Text('茶')), HinhTu.canh('麒麟', size: 64, child: const Text('麒麟'))]),
      ));
      expect(find.byType(Hinh), findsOneWidget);
      expect(find.text('麒麟'), findsOneWidget);
    });
  });
}
