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

  test('R-VAT-1: 27 từ HSK gắn vật (V-202) + 27 từ sổ "Quanh ta" (ngoài HSK: gà, cây, hoa, núi, đèn…)', () {
    expect(tuVatWords.length, 27 + 27);
    expect(tuVatWords.toSet().length, 27 + 27);
    for (final w in ['椅子', '杯子', '面条', '衣服', '西瓜', '房间', '路', '老师', '学生', '服务员', '小姐', '先生']) {
      expect(tuVatWords, contains(w));
    }
    for (final w in ['树', '花', '鸡', '牛', '山', '灯', '南瓜', '桥']) {
      expect(tuVatWords, contains(w));
    }
  });

  test('R-VAT-1, R-VAT-8: chạm vật mang từ ngoài HSK (鸡) → nhặt lần đầu +2 như từ HSK', () {
    final r = tuVatAct(const TuVatState(), 'nhat', today, id: '鸡');
    expect(r, isA<TuVatDone>());
    final d = r as TuVatDone;
    expect(d.state.picked, ['鸡']);
    expect(d.amount, tuVatPickReward);
  });

  test('R-VAT-1, R-VAT-5 (V-202): từ trên NPC nhặt được và vào lượt nghe rồi tìm được', () {
    final r = tuVatAct(const TuVatState(), 'nhat', today, id: '老师');
    expect(r, isA<TuVatDone>());
    expect((r as TuVatDone).amount, tuVatPickReward);
    final h = tuVatAct(const TuVatState(), 'nhan', today, words: ['老师', '服务员', '西瓜']);
    expect(h, isA<TuVatDone>());
    expect((h as TuVatDone).state.hunt?.words, ['老师', '服务员', '西瓜']);
  });

  test('R-VAT-3: nhặt lần đầu +2, lần sau 0; mã lạ → bad', () {
    final r = tuVatAct(const TuVatState(), 'nhat', today, id: '鱼');
    expect(r, isA<TuVatDone>());
    r as TuVatDone;
    expect(r.amount, tuVatPickReward);
    expect(r.state.picked, ['鱼']);
    expect((tuVatAct(r.state, 'nhat', today, id: '鱼') as TuVatDone).amount, 0);
    expect(tuVatAct(r.state, 'nhat', today, id: '龙'), const TuVatRefused(TuVatError.bad));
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
    expect(tuVatActReply(r, store.coins), {'ok': true, 'tuVat': {'nhat': ['水'], 'nguon': {'水': 'vat'}, 'noi': [], 'tim': null}, 'balance': before + 2, 'amount': 2});
    await store.tuVatAct('nhan', words: ['水', '书']);
    final again = await ProgressStore.open(clock: () => vn(20));
    expect(again.tuVat.picked, ['水']);
    expect(again.tuVat.hunt?.words, ['水', '书']);
    final next = await ProgressStore.open(clock: () => vn(10, 22));
    expect(next.tuVat.hunt, isNull);
    expect(next.tuVat.picked, ['水']);
    expect(tuVatReply(next.tuVat, vn(10, 22))['tuVat'], {'nhat': ['水'], 'nguon': {'水': 'vat'}, 'noi': [], 'tim': null});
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
    // bản lưu cũ (không có `nguon`) → từ đã nhặt giữ, nguồn vật; mã sai dạng bỏ; lượt chỉ từ gắn vật
    expect(TuVatState.fromJson({'nhat': ['水', 3, '', '水'], 'tim': {'day': 1, 'words': ['你']}}).toJson(), {'nhat': ['水'], 'nguon': {'水': 'vat'}, 'noi': [], 'tim': null});
  });

  test('R-VAT-8: luật nhặt chung — idempotent, giữ nguồn đầu tiên; +2 chỉ khi nhặt lần đầu bằng chạm vật', () {
    final a = tuVatPick(const TuVatState(), '你', 'bai');
    expect(a.isNew, isTrue);
    expect(a.state.toJson(), {'nhat': ['你'], 'nguon': {'你': 'bai'}, 'noi': [], 'tim': null});
    final b = tuVatPick(a.state, '你', 'sach');
    expect(b.isNew, isFalse);
    expect(b.state.sources['你'], 'bai');
    expect(tuVatPickAll(const TuVatState(), ['我', '好', '我'], 'on').picked, ['我', '好']);
    // đã học bài có 茶 rồi chạm vật 茶 → 0; chạm vật chỉ với từ gắn vật
    final hoc = tuVatPickAll(const TuVatState(), ['吃', '喝', '茶'], 'bai');
    expect((tuVatAct(hoc, 'nhat', today, id: '茶') as TuVatDone).amount, 0);
    expect(tuVatAct(const TuVatState(), 'nhat', today, id: '你'), const TuVatRefused(TuVatError.bad));
    // thẻ mở từ Sổ từ: "Giống rồi" với từ không gắn vật
    expect((tuVatAct(const TuVatState(), 'noi', today, id: '你') as TuVatDone).state.said, ['你']);
  });

  test('R-VAT-8: học xong bài / đọc trang sổ / ôn đúng 2/2 → Sổ từ, không thưởng thêm; từ đã học bản cũ tự vào (nguồn cu)', () async {
    // bản cũ: đã học 2 từ, Sổ từ có 水 (từ vật)
    SharedPreferences.setMockInitialValues({
      'tu-vung.da-hoc': ['朋友', '水'],
      'tu-vat.state': '{"nhat":["水"],"noi":[],"tim":null}',
    });
    final store = await ProgressStore.open(clock: () => vn(10));
    final coins = store.coins;
    expect(store.tuVat.picked, ['水', '朋友']);
    expect(store.tuVat.sources, {'水': 'vat', '朋友': 'cu'});
    expect(store.coins, coins);
    await store.learnLesson('bai-01', ['你', '我'], title: 'Chào hỏi');
    expect(store.tuVat.sources['你'], 'bai');
    // thưởng chỉ của học bài (R-TIEN-2) — nhặt từ không thêm khoản nào
    expect(store.takeRewards().where((r) => r.kind == RewardKind.learn).single.amount, learnCoins);
    final afterLearn = store.coins;
    await store.pickWord('爱', 'sach');
    await store.pickWord('爱', 'on');
    expect(store.tuVat.sources['爱'], 'sach');
    expect(store.coins, afterLearn);
    // chạm vật 水 đã có → không thưởng
    expect((await store.tuVatAct('nhat', id: '水') as TuVatDone).amount, 0);
    final again = await ProgressStore.open(clock: () => vn(12));
    expect(again.tuVat.picked, ['水', '朋友', '你', '我', '爱']);
  });

  test('R-VAT-4: WebView chỉ được micro, xin kèm camera → từ chối', () {
    expect(onlyMicrophone([PermissionResourceType.MICROPHONE]), isTrue);
    expect(onlyMicrophone([PermissionResourceType.MICROPHONE, PermissionResourceType.CAMERA]), isFalse);
    expect(onlyMicrophone([]), isFalse);
  });
}
