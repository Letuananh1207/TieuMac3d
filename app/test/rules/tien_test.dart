import 'package:flutter_test/flutter_test.dart';
import 'package:hoc_xa_3d/journey/progress_store.dart';
import 'package:hoc_xa_3d/journey/journey.dart';
import 'package:hoc_xa_3d/journey/wallet.dart';
import 'package:hoc_xa_3d/scene/scene_event.dart';
import 'package:hoc_xa_3d/scene/shop_event.dart';
import 'package:shared_preferences/shared_preferences.dart';

void main() {
  setUp(() => SharedPreferences.setMockInitialValues({}));

  group('ví (R-TIEN-1)', () {
    test('R-TIEN-1: số ngăn nghìn bằng dấu cách', () {
      expect(formatCoins(0), '0');
      expect(formatCoins(160), '160');
      expect(formatCoins(1280), '1 280');
      expect(formatCoins(99999), '99 999');
      expect(formatCoins(1234567), '1 234 567');
    });

    test('R-TIEN-1: mới cài app → 0; có 120 → tắt app mở lại vẫn 120', () async {
      final store = await ProgressStore.open();
      expect(store.coins, 0);
      await store.learnLesson('bai-01', ['你'], title: 'Chào hỏi');
      final reopened = await ProgressStore.open(); // cùng kho trên máy
      expect(reopened.coins, store.coins);
      expect(reopened.coins, 10); // +10 học bài (thưởng nhiệm vụ ngày đã bỏ — V-206)
    });

    test('R-TIEN-1: đã học 12 bộ thủ ở bản cũ → lên bản mới ví 0, không truy thưởng', () async {
      SharedPreferences.setMockInitialValues({'hanh-trinh.bo-thu': [for (var i = 0; i < 12; i++) 'bo-$i']});
      final store = await ProgressStore.open();
      expect(store.coins, 0);
      expect(store.takeRewards(), isEmpty);
    });

    test('R-TIEN-1: số dư lưu hỏng / âm → 0, không bao giờ âm', () async {
      SharedPreferences.setMockInitialValues({'tien.so-du': -40});
      expect((await ProgressStore.open()).coins, 0);
    });
  });

  group('thưởng học (R-TIEN-2)', () {
    test('R-TIEN-2: bảng thưởng — học 1 bài +10 (xu khắc chữ đầu); thưởng ôn / nhiệm vụ / chuỗi đã bỏ (V-206)', () {
      expect(learnReward('Chào hỏi', '你'), const Reward(RewardKind.learn, 10, char: '你', title: 'Chào hỏi'));
      expect(RewardKind.values, [RewardKind.learn, RewardKind.gameWin, RewardKind.gameDraw, RewardKind.gameLose, RewardKind.gameCapped, RewardKind.certificate]);
      // đạt kiểm tra cuối cấp +50 (R-LOP-5)
      expect(rewardLabel(certificateReward('Chứng chỉ HSK 1', 50)), '+50 · Chứng chỉ HSK 1');
    });

    test('R-TIEN-2: học bài Chào hỏi → +10; mở lại → 0', () async {
      final store = await ProgressStore.open();
      expect(await store.learnLesson('bai-01', ['你', '我'], title: 'Chào hỏi'), isTrue);
      expect(store.takeRewards(), [const Reward(RewardKind.learn, 10, char: '你', title: 'Chào hỏi')]);
      expect(await store.learnLesson('bai-01', ['你', '我'], title: 'Chào hỏi'), isFalse);
      expect(store.takeRewards(), isEmpty);
      expect(store.coins, 10);
    });

    test('R-TU-5: khoá cũ của luồng đã bỏ (lịch ôn, nhiệm vụ, sách mượn) cất — không đọc, không thưởng, không xoá', () async {
      SharedPreferences.setMockInitialValues({
        'tu-vung.lich': '{"你": {"step": 0, "due": 1}}',
        'tu-vung.thuong-on': '{"day": 1, "n": 5}',
        'nhiem-vu.ngay-xong': ['1', '2', '3', '4', '5', '6'],
        'tien.chuoi-da-thuong': ['6'],
        'tang-thu.dang-muon': 'hsk1',
        'tang-thu.trang': '{"hsk1": 3}',
      });
      final store = await ProgressStore.open();
      await store.learnLesson('bai-01', ['你']);
      expect(store.takeRewards().map((r) => r.amount), [10]);
      final prefs = await SharedPreferences.getInstance();
      expect(prefs.getString('tang-thu.dang-muon'), 'hsk1');
      expect(prefs.getStringList('nhiem-vu.ngay-xong'), hasLength(6));
    });
  });

  group('thưởng trò chơi (R-TIEN-3)', () {
    test('R-TIEN-3: Ngũ Tử Kỳ mọi kết quả +3; Đấu chữ / Lưu Thương đã bỏ (V-206) và trò lạ → 0', () {
      for (final o in ['thang', 'hoa', 'thua']) {
        expect(gameBase('co', o), 3);
      }
      expect(gameBase('co', 'roi-ban'), 0);
      expect(gameBase('dau-chu', 'thang'), 0);
      expect(gameBase('luu-thuong', 'thang'), 0);
      expect(gameBase('xuc-xac', 'thang'), 0);
    });

    test('R-TIEN-3: trần 60 / ngày — 58 → thắng cờ +2; ván sau 0 + đủ thưởng', () {
      expect(gameEarn('co', 'thang', 0), (amount: 3, capped: false));
      expect(gameEarn('co', 'thang', 58), (amount: 2, capped: true));
      expect(gameEarn('co', 'thua', 60), (amount: 0, capped: true));
      expect(gameEarn('co', 'roi-ban', 10), (amount: 0, capped: false));
    });

    test('R-TIEN-3: kho — ghi ngay, trần theo ngày, sáng mai lại được', () async {
      var now = DateTime(2026, 11, 13, 21);
      SharedPreferences.setMockInitialValues({});
      final probe = await ProgressStore.open(clock: () => now);
      SharedPreferences.setMockInitialValues({
        'tien.tro-ngay': '{"day": ${probe.today}, "total": 58}',
      });
      final store = await ProgressStore.open(clock: () => now);
      expect(store.gameCoinsToday, 58);
      final r1 = await store.earnGame('co', 'thang');
      expect(r1, (amount: 2, balance: 2, gameToday: 60, capped: true, songDone: false));
      final r2 = await store.earnGame('co', 'thua');
      expect(r2, (amount: 0, balance: 2, gameToday: 60, capped: true, songDone: false));
      now = DateTime(2026, 11, 14, 8);
      expect(store.gameCoinsToday, 0);
      final r3 = await store.earnGame('co', 'hoa');
      expect(r3, (amount: 3, balance: 5, gameToday: 3, capped: false, songDone: false));
      expect((await ProgressStore.open(clock: () => now)).coins, 5);
    });

    test('R-CAM-4: Đàn cầm Tri âm / Thanh nhã / Tập đàn +5 / +3 / +1; nhãn theo hạng bài', () {
      expect([gameBase('dan-cam', 'thang'), gameBase('dan-cam', 'hoa'), gameBase('dan-cam', 'thua')], [5, 3, 1]);
      expect(rewardLabel(gameReward('dan-cam', 'thang', 5)), '+5 · Tri âm');
      expect(rewardLabel(gameReward('dan-cam', 'hoa', 3)), '+3 · Thanh nhã');
      expect(rewardLabel(gameReward('dan-cam', 'thua', 1)), '+1 · Tập đàn');
    });

    test('R-CAM-4: mỗi bài thưởng 1 lần / ngày giờ VN; thiếu mã bài → 0; sáng mai lại được', () async {
      var now = DateTime.utc(2026, 11, 15, 3); // 10:00 giờ VN
      final store = await ProgressStore.open(clock: () => now);
      expect((await store.earnGame('dan-cam', 'thang', song: 'suoi-truc')).amount, 5);
      final again = await store.earnGame('dan-cam', 'thang', song: 'suoi-truc');
      expect((again.amount, again.songDone), (0, true));
      expect((await store.earnGame('dan-cam', 'hoa', song: 'mua-mang')).amount, 3);
      expect((await store.earnGame('dan-cam', 'thang')).amount, 0); // thiếu bài
      expect(store.coins, 8);
      now = DateTime.utc(2026, 11, 15, 17, 30); // 0:30 ngày 16 giờ VN
      expect((await store.earnGame('dan-cam', 'thang', song: 'suoi-truc')).amount, 5);
    });
  });

  group('Tạp hoá — mua (R-TIEN-4)', () {
    test('R-TIEN-4: có 200, mua Mai 60 → còn 140, Mai 1 cái; mua lần nữa → còn 80, Mai 2 cái', () {
      final r = buyDecor(balance: 200, owned: starterCounts, item: 'mai', price: 60);
      expect(r, isA<Bought>());
      r as Bought;
      expect(r.balance, 140);
      expect(r.owned, {'truc-canh': 1, 'den-long': 1, 'tranh-chu': 1, 'mai': 1});
      final r2 = buyDecor(balance: r.balance, owned: r.owned, item: 'mai', price: 60) as Bought;
      expect(r2.balance, 80);
      expect(r2.owned['mai'], 2);
    });

    test('R-TIEN-4: có 40, Tùng 80 → còn thiếu 40, không mua; vật đã có vẫn mua thêm được', () {
      expect(buyDecor(balance: 40, owned: starterCounts, item: 'tung', price: 80), const BuyRefused(BuyError.short, short: 40));
      final again = buyDecor(balance: 999, owned: starterCounts, item: 'truc-canh', price: 30) as Bought;
      expect(again.owned['truc-canh'], 2);
      expect(buyDecor(balance: 999, owned: starterCounts, item: '', price: 30), const BuyRefused(BuyError.invalid));
      expect(buyDecor(balance: 999, owned: starterCounts, item: 'mai', price: 0), const BuyRefused(BuyError.invalid));
    });

    test('R-TIEN-4: kho — mua trừ đúng giá, số cái giữ qua mở lại; thiếu tiền không trừ', () async {
      SharedPreferences.setMockInitialValues({'tien.so-du': 100});
      final store = await ProgressStore.open();
      expect(await store.buyDecor('tung', 80), isA<Bought>());
      expect(store.coins, 20);
      expect(await store.buyDecor('mai', 60), const BuyRefused(BuyError.short, short: 40));
      expect(store.coins, 20);
      final reopened = await ProgressStore.open();
      expect(reopened.coins, 20);
      expect(reopened.ownedDecor, {'truc-canh': 1, 'den-long': 1, 'tranh-chu': 1, 'tung': 1});
    });
  });

  group('hiệu ứng nhận tiền (R-TIEN-5)', () {
    test('R-TIEN-5: 1 xu / 5 Văn tiền, làm tròn lên, tối đa 5', () {
      expect(coinsToFly(0), 0);
      expect(coinsToFly(2), 1);
      expect(coinsToFly(5), 1);
      expect(coinsToFly(8), 2);
      expect(coinsToFly(10), 2);
      expect(coinsToFly(20), 4);
      expect(coinsToFly(50), 5);
    });

    test('R-TIEN-5: nhãn lý do', () {
      expect(rewardLabel(learnReward('Chào hỏi', '你')), '+10 · Học bài Chào hỏi');
      expect(rewardLabel(gameReward('co', 'thang', 3)), '+3 · Thắng Cờ caro');
      expect(rewardLabel(gameReward('co', 'thua', 3)), '+3 · Thua Cờ caro');
      expect(rewardLabel(gameReward('co', 'hoa', 3)), '+3 · Hoà Cờ caro');
      expect(rewardLabel(gameReward('co', 'thang', 0)), 'Hôm nay trò chơi đã đủ thưởng');
    });
  });

  group('cho Tiểu Líu Lo (R-TIEN-8)', () {
    DateTime vn(int d, int h, [int mi = 0]) => DateTime.utc(2026, 11, d, h - 7, mi);
    final day14 = vnDay(vn(14, 10));

    test('R-TIEN-8: có 12, 10 giờ ngày 14 → cho → còn 7; 23:59 cùng ngày → không; 0:01 ngày 15 (GMT+7) → cho lại', () {
      final r = giveAlms(12, noAlms, day14)!;
      expect(r.balance, 7);
      expect(r.alms, (lastDay: day14, count: 1));
      expect(giveAlms(7, r.alms, vnDay(vn(14, 23, 59))), isNull);
      expect(almsRefusal(7, r.alms, vnDay(vn(14, 23, 59))), AlmsError.given);
      final r2 = giveAlms(7, r.alms, vnDay(vn(15, 0, 1)))!;
      expect(r2.balance, 2);
      expect(r2.alms, (lastDay: day14 + 1, count: 2));
    });

    test('R-TIEN-8: có 3 → không trừ được, ví vẫn 3', () {
      expect(giveAlms(3, noAlms, day14), isNull);
      expect(almsRefusal(3, noAlms, day14), AlmsError.short);
    });

    test('R-TIEN-8: máy múi giờ London 18 giờ ngày 14 = 1 giờ sáng ngày 15 VN → đã sang ngày mới', () {
      final london = DateTime.utc(2026, 11, 14, 18);
      expect(vnDay(london), vnDay(vn(15, 0, 1)));
      expect(vnDay(london), vnDay(vn(14, 23, 59)) + 1);
      // giờ địa phương của máy không đổi kết quả
      expect(vnDay(london.toLocal()), vnDay(london));
    });

    test('R-TIEN-5: nhãn trừ tiền "−5 · Cho Tiểu Líu Lo"', () {
      expect(almsLabel(), '−5 · Cho Tiểu Líu Lo');
    });
  });

  group('cho Tiểu Líu Lo — lưu + cầu nối (R-TIEN-8)', () {
    test('R-TIEN-8: cho trên app → −5, lưu ngày + số lần qua lần mở lại; cùng ngày không cho lần hai', () async {
      var now = DateTime.utc(2026, 11, 14, 3); // 10 giờ sáng ngày 14 giờ VN
      SharedPreferences.setMockInitialValues({'tien.so-du': 12});
      final store = await ProgressStore.open(clock: () => now);
      final r = await store.giveAlms();
      expect(r.ok, isTrue);
      expect(r.balance, 7);
      final again = await ProgressStore.open(clock: () => now);
      expect(again.coins, 7);
      expect(again.alms.count, 1);
      expect(again.alms.lastDay, vnDay(now));
      now = DateTime.utc(2026, 11, 14, 16, 59); // 23:59 VN
      final same = await again.giveAlms();
      expect((same.ok, same.reason, same.balance), (false, 'given', 7));
      now = DateTime.utc(2026, 11, 14, 17, 1); // 0:01 ngày 15 VN
      expect((await again.giveAlms()).balance, 2);
      expect(again.alms.count, 2);
    });

    test('R-TIEN-8: ví 3 → không trừ, lý do short; lưu hỏng → chưa cho lần nào', () async {
      SharedPreferences.setMockInitialValues({'tien.so-du': 3, 'tien.cho-tieu-khat': '{hỏng'});
      final store = await ProgressStore.open();
      expect(store.alms, noAlms);
      final r = await store.giveAlms();
      expect((r.ok, r.reason, r.balance), (false, 'short', 3));
      expect(giveAlmsReply(r), {'ok': false, 'reason': 'short', 'balance': 3});
      expect(store.coins, 3);
    });

    test('R-TIEN-8: getProgress gửi alms; giveAlms trả {ok, balance, alms}', () {
      final reply = progressReply(const Progress(), coins: 7, alms: (lastDay: 20771, count: 1));
      expect(reply['alms'], {'lastDay': 20771, 'count': 1});
      expect(
        giveAlmsReply((ok: true, reason: null, balance: 7, alms: (lastDay: 20771, count: 1))),
        {'ok': true, 'balance': 7, 'alms': {'lastDay': 20771, 'count': 1}},
      );
      expect(isGiveAlms([{'type': 'giveAlms', 'payload': {}}]), isTrue);
      expect(isGiveAlms([{'type': 'earnGame'}]), isFalse);
    });
  });
}
