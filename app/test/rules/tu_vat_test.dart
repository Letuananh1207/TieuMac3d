import 'package:flutter_inappwebview/flutter_inappwebview.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:hoc_xa_3d/journey/progress_store.dart';
import 'package:hoc_xa_3d/journey/tu_vat.dart';
import 'package:hoc_xa_3d/journey/wallet.dart';
import 'package:hoc_xa_3d/scene/micro.dart';
import 'package:hoc_xa_3d/scene/tu_vat_event.dart';
import 'package:shared_preferences/shared_preferences.dart';

/// Giờ VN [h]:00 ngày [day]/11/2026 (GMT+7) dưới dạng UTC.
DateTime vn(int h, [int day = 21]) => DateTime.utc(2026, 11, day, h).subtract(const Duration(hours: 7));

void main() {
  setUp(() => SharedPreferences.setMockInitialValues({}));
  final today = vnDay(vn(10));

  test('R-VAT-1: 15 từ gắn vật, không có cây / hoa / gà / bò / núi / đèn', () {
    expect(tuVatWords.length, 15);
    for (final no in ['树', '花', '鸡', '牛', '山', '灯']) {
      expect(tuVatWords, isNot(contains(no)));
    }
  });

  test('R-VAT-3: nhặt lần đầu +2, lần sau 0; mã lạ → bad', () {
    final r = tuVatAct(const TuVatState(), 'nhat', today, id: '鱼');
    expect(r, isA<TuVatDone>());
    r as TuVatDone;
    expect(r.amount, tuVatPickReward);
    expect(r.state.picked, ['鱼']);
    expect((tuVatAct(r.state, 'nhat', today, id: '鱼') as TuVatDone).amount, 0);
    expect(tuVatAct(r.state, 'nhat', today, id: '树'), const TuVatRefused(TuVatError.bad));
  });

  test('R-VAT-4: "Giống rồi" → sao, chưa nhặt thì nhặt luôn, không thưởng', () {
    final r = tuVatAct(const TuVatState(), 'noi', today, id: '水') as TuVatDone;
    expect(r.state.picked, ['水']);
    expect(r.state.said, ['水']);
    expect(r.amount, 0);
  });

  test('R-VAT-5: một lượt / ngày VN, tìm đủ +10 một lần; sang ngày lượt bỏ', () {
    var s = (tuVatAct(const TuVatState(), 'nhan', today, words: ['水', '书', '门']) as TuVatDone).state;
    expect(tuVatAct(s, 'nhan', today, words: ['水']), const TuVatRefused(TuVatError.taken));
    expect(tuVatAct(s, 'tim', today, id: '茶'), const TuVatRefused(TuVatError.notInHunt));
    expect(tuVatAct(const TuVatState(), 'nhan', today, words: ['水', '水']), const TuVatRefused(TuVatError.bad));
    var paid = 0;
    for (final w in ['水', '书', '门']) {
      final r = tuVatAct(s, 'tim', today, id: w) as TuVatDone;
      s = r.state;
      paid += r.amount;
    }
    expect(paid, tuVatHuntReward);
    expect((tuVatAct(s, 'tim', today, id: '水') as TuVatDone).amount, 0);
    expect(s.on(today + 1).hunt, isNull);
    expect(tuVatAct(s, 'nhan', today + 1, words: ['鱼']), isA<TuVatDone>());
  });

  test('R-VAT-7: lưu qua lần mở sau, cộng ví; cầu nối trả trạng thái + số dư', () async {
    final store = await ProgressStore.open(clock: () => vn(10));
    final before = store.coins;
    final r = await store.tuVatAct('nhat', id: '水');
    expect(tuVatActReply(r, store.coins), {'ok': true, 'tuVat': {'nhat': ['水'], 'noi': [], 'tim': null}, 'balance': before + 2, 'amount': 2});
    await store.tuVatAct('nhan', words: ['水', '书']);
    final again = await ProgressStore.open(clock: () => vn(20));
    expect(again.tuVat.picked, ['水']);
    expect(again.tuVat.hunt?.words, ['水', '书']);
    final next = await ProgressStore.open(clock: () => vn(10, 22));
    expect(next.tuVat.hunt, isNull);
    expect(next.tuVat.picked, ['水']);
    expect(tuVatReply(next.tuVat, vn(10, 22))['tuVat'], {'nhat': ['水'], 'noi': [], 'tim': null});
    expect(tuVatActReply(const TuVatRefused(TuVatError.taken), 5), {'ok': false, 'reason': 'da-nhan', 'balance': 5});
  });

  test('R-VAT-7: đọc sự kiện cầu nối; bản lưu hỏng → trống', () {
    final a = tuVatActArgs([
      {'type': 'tuVatAct', 'payload': {'act': 'nhan', 'words': ['水', 3]}}
    ])!;
    expect(a.act, 'nhan');
    expect(a.id, isNull);
    expect(a.words, ['水']);
    expect(isGetTuVat([
      {'type': 'getTuVat', 'payload': {}}
    ]), isTrue);
    expect(TuVatState.fromJson({'nhat': ['水', '树'], 'tim': {'day': 1, 'words': []}}).toJson(), {'nhat': ['水'], 'noi': [], 'tim': null});
  });

  test('R-VAT-4: WebView chỉ được micro, xin kèm camera → từ chối', () {
    expect(onlyMicrophone([PermissionResourceType.MICROPHONE]), isTrue);
    expect(onlyMicrophone([PermissionResourceType.MICROPHONE, PermissionResourceType.CAMERA]), isFalse);
    expect(onlyMicrophone([]), isFalse);
  });
}
