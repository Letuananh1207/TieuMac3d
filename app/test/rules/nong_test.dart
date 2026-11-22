import 'package:flutter_test/flutter_test.dart';
import 'package:hoc_xa_3d/journey/garden.dart';
import 'package:hoc_xa_3d/journey/nong.dart';
import 'package:hoc_xa_3d/journey/progress_store.dart';
import 'package:hoc_xa_3d/scene/nong_event.dart';
import 'package:shared_preferences/shared_preferences.dart';

/// Giờ VN [h]:[m] ngày [day]/11/2026 (GMT+7) dưới dạng UTC.
DateTime vn(int h, [int m = 0, int day = 18]) => DateTime.utc(2026, 11, day, h, m).subtract(const Duration(hours: 7));

/// ms của [vn].
int ms(int h, [int m = 0, int day = 18]) => vn(h, m, day).millisecondsSinceEpoch;

const hr = 3600 * 1000;

/// Vườn có [lua] Lúa trong kho.
Garden withLua(int lua) => Garden.fresh().copyWith(barn: lua > 0 ? {'lua': lua} : const {});

NongDone done(NongResult r) {
  expect(r, isA<NongDone>());
  return r as NongDone;
}

/// Đàn mẫu của ví dụ sổ (4 gà trắng / nâu xen kẽ + 1 bò con) — trước L-?1 là đàn tặng sẵn, nay phải thả mới có (R-NONG-13).
final farm4 = NongState.fresh.copyWith(ga: const ['trang', 'nau', 'trang', 'nau'], bo: 1);

/// Ao mẫu 2 diếc + 1 chép vừa thả lúc [t] (trước L-?1 là ao tặng sẵn); có ao rồi → giữ.
NongState pond3(NongState s, int t) => s.pond != null ? s : s.copyWith(pond: [for (final k in ['ca-diec', 'ca-diec', 'ca-chep']) Fish(k, t, Life.fresh(t))]);

void main() {
  setUp(() => SharedPreferences.setMockInitialValues({}));
  final t8 = ms(8);

  /// Nông trại mới, mọi con vừa no lúc 8:00 ngày 18/11, thùng [thung].
  NongState at8([Map<String, int> thung = const {}, int bo = 1]) => settleNong(farm4.copyWith(thung: thung, bo: bo), t8);

  group('chuồng gà, chuồng bò — trứng / sữa theo no (R-NONG-2, R-NONG-4, R-NONG-5, R-NONG-13)', () {
    test('R-NONG-2: 4 gà vừa no 8:00, thùng 4 Thóc → 20:00 mỗi con ăn 1 (thùng 0) → 8:00 hôm sau 4 trứng → nhặt +4, tiến độ về 0', () {
      final s = at8({'thoc': 4});
      expect(settleNong(s, ms(19, 59)).thung['thoc'], 4);
      expect(settleNong(s, ms(20)).thung['thoc'], isNull);
      expect(takePen(s, 'ga', ms(7, 59, 19)), const NongRefused(NongError.none));
      final r = done(takePen(s, 'ga', ms(8, 0, 19)));
      expect([r.got, r.nong.kho['trung']], [4, 4]);
      expect(r.nong.gaLife.map((l) => l.p), [0, 0, 0, 0]);
      expect(takePen(r.nong, 'ga', ms(8, 0, 19)), const NongRefused(NongError.none));
    });

    test('R-NONG-2: thùng 0 Thóc → 20:00 gà đói, 8:00 hôm sau mới no 12 giờ → chưa có trứng', () {
      final s = settleNong(at8(), ms(8, 0, 19));
      expect(s.gaLife.every((l) => l.p == 12 * hr && l.no == ms(20)), isTrue);
      expect(penReadyCount(s, 'ga'), 0);
    });

    test('R-NONG-4, R-NONG-13: 1 bò, thùng 1 Cỏ khô → 8:00 hôm sau +1 Sữa bò; 2 bò → 2 sữa', () {
      final r = done(takePen(at8({'co-kho': 1}), 'bo', ms(8, 0, 19)));
      expect([r.got, r.nong.kho['sua'], r.nong.thung['co-kho']], [1, 1, null]);
      expect(done(takePen(at8({'co-kho': 2}, 2), 'bo', ms(8, 0, 19))).got, 2);
      expect(takePen(at8(), 'vit', t8), const NongRefused(NongError.bad));
    });

    test('R-NONG-5: nhổ cỏ → +1 Cỏ khô (lưu qua kho)', () async {
      final store = await ProgressStore.open(clock: () => vn(9));
      expect(store.nong.kho['co-kho'] ?? 0, 0);
      expect(addHay(addHay(farm4, 1), 1).kho['co-kho'], 2);
    });
  });

  group('vịt · ngỗng · thỏ — chuồng chung (R-NONG-17, V-196)', () {
    test('R-NONG-17: ví 100 → mua Vịt × 2 → ví 40, kho Vịt 2; thả 1 → sân gà 1 vịt vừa no, kho 1', () {
      final b = done(buyNong(farm4, 'vit', 100, count: 2));
      expect([b.amount, b.nong.nuoi['vit']], [-60, 2]);
      final r = done(releaseAnimal(b.nong, 'vit', t8));
      expect([r.nong.thu['vit'], r.nong.nuoi['vit'], r.nong.ga.length], [[Life.fresh(t8)], 1, 4]);
    });

    test('R-NONG-17: sức chứa vịt 6 · ngỗng 3 · thỏ 4 — đầy → full, kho giữ', () {
      List<Life> lives(int n) => List.filled(n, Life.fresh(t8));
      final s = farm4.copyWith(at: t8, nuoi: {'vit': 1, 'ngong': 1, 'tho': 1}, thu: {'vit': lives(6), 'ngong': lives(3), 'tho': lives(4)});
      for (final k in ['vit', 'ngong', 'tho']) {
        expect(releaseAnimal(s, k, t8), const NongRefused(NongError.full));
      }
      final p = NongState.fromJson({
        'thu': {'vit': [for (final l in lives(9)) l.toJson()], 'meo': [Life.fresh(t8).toJson()], 'tho': 'x'},
      });
      expect(p.thu, {'vit': lives(6)});
    });

    test('R-NONG-17: thùng 1 Thóc, gà hết no 20:00, vịt hết no 20:30 → gà ăn, vịt đói (chung hàng chờ Thóc)', () {
      final s = settleNong(
        farm4.copyWith(ga: ['trang'], gaLife: [Life(ms(20), 0)], thu: {'vit': [Life(ms(20, 30), 0)]}, thung: {'thoc': 1}, at: t8),
        ms(21),
      );
      expect([s.gaLife[0].no, s.thu['vit']![0].no, s.thung['thoc']], [ms(20) + fullMs, ms(20, 30), null]);
    });

    test('R-NONG-17: vịt no 24 giờ + 4 gà có trứng → "Nhặt trứng" 5 → +4 Trứng gà, +1 Trứng vịt; thỏ cho lông ở chuồng bò', () {
      final full = Life(ms(8, 0, 20), produceMs);
      final s = farm4.copyWith(gaLife: List.filled(4, full), thu: {'vit': [full], 'ngong': [Life(ms(8, 0, 20), 0)], 'tho': [full]}, at: t8);
      expect(penReadyCount(s, 'ga'), 5);
      expect(penReady(s, 'ga'), {'trung': 4, 'trung-vit': 1});
      final r = done(takePen(s, 'ga', t8));
      expect([r.got, r.nong.kho['trung'], r.nong.kho['trung-vit'], r.nong.thu['vit']![0].p, r.nong.thu['tho']![0].p], [5, 4, 1, 0, produceMs]);
      final b = done(takePen(s.copyWith(boLife: [Life(ms(8, 0, 20), 0)]), 'bo', t8));
      expect([b.got, b.nong.kho['long-tho'], b.nong.kho['sua']], [1, 1, null]);
    });

    test('R-NONG-17: kho 2 Lông thỏ → bán 1 cái +8', () {
      final r = done(sellNong(farm4.copyWith(kho: {'long-tho': 2}), 'long-tho', count: 1));
      expect([r.amount, r.nong.kho['long-tho']], [8, 1]);
    });
  });

  group('thùng thức ăn + no / đói từng con (R-NONG-14, R-NONG-15)', () {
    test('R-NONG-14: 5 Lúa, đổ 3 Thóc → Lúa 2, thùng 3; túi 0 Cỏ khô → no-feed; quá số trong túi → chỉ đổ số đang có; mã lạ → bad', () {
      final r = done(dropFeed(at8(), withLua(5), 'thoc', 3, t8));
      expect([r.garden?.barn['lua'], r.nong.thung['thoc'], r.got], [2, 3, 3]);
      expect(dropFeed(at8(), withLua(5), 'co-kho', 1, t8), const NongRefused(NongError.noFeed));
      final c = done(dropFeed(at8().copyWith(kho: {'co-kho': 2, fishFood: 1}), Garden.fresh(), 'co-kho', 9, t8));
      expect([c.got, c.nong.thung['co-kho'], c.nong.kho['co-kho'], c.garden], [2, 2, null, null]);
      expect(dropFeed(at8(), withLua(5), 'ngo', 1, t8), const NongRefused(NongError.bad));
    });

    test('R-NONG-15: con đang đói ăn ngay khi đổ (con hết no trước ăn trước); đói không tính tiến độ', () {
      final s = settleNong(at8(), ms(21));
      final r = done(dropFeed(s, withLua(1), 'thoc', 1, ms(21)));
      expect(r.nong.thung['thoc'], isNull);
      expect(r.nong.gaLife.where((l) => l.no == ms(21) + fullMs).length, 1);
      expect(r.nong.gaLife.every((l) => l.p == 12 * hr), isTrue);
    });

    test('R-NONG-15: 2 gà hết no 20:00 và 21:00, thùng 1 Thóc → con 20:00 ăn, con 21:00 đói', () {
      final s = farm4.copyWith(ga: ['trang', 'nau'], gaLife: [Life(ms(21), 0), Life(ms(20), 0)], thung: {'thoc': 1}, at: ms(19));
      expect(settleNong(s, ms(22)).gaLife, [Life(ms(21), 2 * hr), Life(ms(20) + fullMs, 3 * hr)]);
    });

    test('R-NONG-15: tắt app 8:00 (4 gà vừa no, thùng 8 Thóc), mở 8:00 hai hôm sau → mỗi gà ăn 2 lần, thùng 0, mỗi gà 1 trứng chờ', () {
      final v = settleNong(at8({'thoc': 8}), ms(8, 0, 20));
      expect(v.thung, isEmpty);
      expect(v.gaLife.every((l) => l.no == ms(20, 0, 19) && l.p == produceMs), isTrue);
      expect(penReadyCount(v, 'ga'), 4);
    });

    test('R-NONG-15: tính từng chặng = tính một lần (mở app nhiều lần không đổi kết quả)', () {
      final s = pond3(at8({'thoc': 5, 'co-kho': 1, fishFood: 2}), t8);
      final stops = [ms(13), ms(20), ms(23, 30), ms(9, 0, 19), ms(21, 0, 19), ms(8, 0, 20)];
      final step = stops.fold(s, settleNong);
      expect(step.toJson(), settleNong(s, ms(8, 0, 20)).toJson());
    });

    test('R-NONG-15: bản lưu cũ (trước V-145) → thùng trống, mọi con vừa no; chuồng đã cho ăn còn chờ → sẵn 1 trứng mỗi gà; cá giữ tiến độ đã ở ao', () {
      final t = ms(9);
      final old = NongState.fromJson({
        'that': true,
        'ga': ['trang', 'nau', 'trang', 'nau'],
        'bo': 1,
        'gaFed': 20775,
        'boFed': -1,
        'pond': [{'k': 'ca-chep', 't': t - 30 * hr}, {'k': 'ca-vang', 't': t - 2 * hr}],
        'food': 1440,
        'foodAt': t,
        'kho': {},
      });
      final v = settleNong(old, t);
      expect(v.thung, isEmpty);
      expect([penReadyCount(v, 'ga'), penReadyCount(v, 'bo')], [4, 0]);
      expect(v.gaLife.every((l) => l.no == t + fullMs), isTrue);
      expect(v.fish.map((f) => f.life), [Life(t + fullMs, 16 * hr), Life(t + fullMs, 2 * hr)]);
      expect(v.at, t);
    });
  });

  group('ao cá — câu, lớn theo loài, mua, thả (R-NONG-3, R-NONG-10, R-NONG-11, R-NONG-13)', () {
    Fish f(String k, [int? t]) => Fish(k, t ?? t8, Life.fresh(t ?? t8));
    NongState pond(List<Fish> p) => farm4.copyWith(pond: p, at: t8);

    test('R-NONG-3: ao 2 diếc + 1 chép + 1 vàng (trọng số 9) — r 0,10 diếc · 0,70 chép · 0,95 vàng; con đó rời ao', () {
      final s = pond([f('ca-vang'), f('ca-chep'), f('ca-diec'), f('ca-diec')]);
      expect(done(catchFish(s, t8, 0.10)).item, 'ca-diec');
      expect(done(catchFish(s, t8, 0.70)).item, 'ca-chep');
      final r = done(catchFish(s, t8, 0.95));
      expect([r.item, r.got, r.nong.kho['ca-vang']], ['ca-vang', 1, 1]);
      expect(r.nong.fish.map((e) => e.k), ['ca-diec', 'ca-diec', 'ca-chep']);
    });

    test('R-NONG-3: không còn trần 5 / ngày — câu tới khi ao trống; ao trống → empty', () {
      var s = pond([for (var i = 0; i < 7; i++) f('ca-diec')]);
      for (var i = 0; i < 7; i++) {
        s = done(catchFish(s, t8, 0.5)).nong;
      }
      expect(s.kho['ca-diec'], 7);
      expect(s.fish, isEmpty);
      expect(catchFish(s, t8, 0.5), const NongRefused(NongError.empty));
      expect(catchFish(farm4, t8, 0.5), const NongRefused(NongError.empty));
    });

    test('R-NONG-10: ao mới 2 diếc + 1 chép 8:00, thùng 0 → 18:00 diếc lớn; chép đói từ 20:00, 8:00 hôm sau 12 / 16 giờ; đổ 3 Thức ăn cá → 12:00 chép lớn', () {
      final s = pond3(farm4.copyWith(at: t8, kho: {fishFood: 3}), t8);
      expect(done(catchFish(s, ms(17, 59), 0)).item, 'ca-diec');
      expect(done(catchFish(s, ms(18), 0)).item, 'ca-diec-lon');
      final m = settleNong(s, ms(8, 0, 19));
      final chep = m.fish.firstWhere((x) => x.k == 'ca-chep');
      expect([chep.life.p, chep.life.no, isBigFish(chep)], [12 * hr, ms(20), false]);
      expect(done(catchFish(s, ms(8, 0, 19), 0.99)).item, 'ca-chep'); // đói vẫn câu được
      final d = done(dropFeed(m, Garden.fresh(), fishFood, 3, ms(8, 0, 19)));
      expect([d.nong.thung[fishFood], d.nong.kho[fishFood]], [null, null]);
      expect(done(catchFish(d.nong, ms(11, 59, 19), 0.99)).item, 'ca-chep');
      expect(done(catchFish(d.nong, ms(12, 0, 19), 0.99)).item, 'ca-chep-lon');
      expect([nongPrices['ca-diec-lon'], nongPrices['ca-chep-lon'], nongPrices['ca-vang-lon']], [6, 12, 24]);
    });

    test('R-NONG-10 (L-?1): chưa có ao → ao trống, không tặng cá; đã có ao → giữ nguyên', () {
      expect(withStarterPond(farm4, t8).pond, isEmpty);
      final empty = pond([]);
      expect(identical(withStarterPond(empty, t8), empty), isTrue);
      final one = pond([f('ca-vang')]);
      expect(identical(withStarterPond(one, t8), one), isTrue);
      expect(NongState.fromJson({'kho': {}}).pond, isNull);
      expect(NongState.fromJson({'pond': []}).pond, isEmpty);
    });

    test('R-NONG-11, R-NONG-17: Cửa hàng nông trại — gà 20 / 25 · vịt 30 · ngỗng 45 · thỏ 35 · bò con 60 · cá giống 8 / 12 / 20 · thức ăn cá 3', () {
      expect(farmGoods.entries.map((e) => (e.key, e.value)), [
        ('ga-trang', 20),
        ('ga-nau', 25),
        ('vit', 30),
        ('ngong', 45),
        ('tho', 35),
        ('bo-con', 60),
        ('ca-diec-giong', 8),
        ('ca-chep-giong', 12),
        ('ca-vang-giong', 20),
        ('thuc-an-ca', 3),
      ]);
      final r = done(buyNong(farm4, 'ga-trang', 30));
      expect([r.amount, r.got, r.nong.nuoi['ga-trang'], r.nong.ga.length], [-20, 1, 1, 4]);
      expect(buyNong(farm4, 'bo-con', 50), const NongRefused(NongError.short, short: 10));
      final b = done(buyNong(pond([]), fishFood, 10, count: 3));
      expect([b.amount, b.nong.kho[fishFood]], [-9, 3]);
      expect(buyNong(pond([]), 'ca-vang', 10), const NongRefused(NongError.bad));
    });

    test('R-NONG-13: thả từ kho — gà vào sân (đúng màu, ≤ 8, vừa no), bò con vào chuồng (≤ 2), cá giống vào ao đúng loài (≤ 18 — V-195); đầy → full', () {
      final s = pond([f('ca-diec'), f('ca-diec'), f('ca-chep')]).copyWith(nuoi: {'ga-nau': 1, 'bo-con': 2, 'ca-vang-giong': 1, 'ca-chep-giong': 1});
      final g = done(releaseAnimal(s, 'ga-nau', t8));
      expect(g.nong.ga, ['trang', 'nau', 'trang', 'nau', 'nau']);
      expect(g.nong.gaLife[4], Life.fresh(t8));
      expect(g.nong.nuoi['ga-nau'], isNull);
      final c = done(releaseAnimal(s, 'ca-vang-giong', t8));
      expect(c.nong.fish[3], f('ca-vang'));
      final ch = done(releaseAnimal(s, 'ca-chep-giong', t8)); // chép đã nhiều hơn vàng vẫn thả chép (bỏ "loài ít nhất")
      expect([ch.nong.fish[3], ch.nong.nuoi['ca-chep-giong']], [f('ca-chep'), null]);
      final bo = done(releaseAnimal(s, 'bo-con', t8));
      expect([bo.nong.bo, bo.nong.boLife.length, bo.nong.nuoi['bo-con']], [2, 2, 1]);
      expect(releaseAnimal(bo.nong, 'bo-con', t8), const NongRefused(NongError.full));
      expect(releaseAnimal(s.copyWith(ga: List.filled(gaMax, 'trang')), 'ga-nau', t8), const NongRefused(NongError.full));
      expect(releaseAnimal(s, 'ga-trang', t8), const NongRefused(NongError.empty));
      final full = pond([for (var i = 0; i < pondMax; i++) f('ca-diec')]).copyWith(nuoi: {'ca-diec-giong': 1});
      expect(releaseAnimal(full, 'ca-diec-giong', t8), const NongRefused(NongError.full));
    });

    test('R-NONG-13: bản lưu cũ — Kho "cá giống" chung → cá diếc giống (cộng vào nếu đã có)', () {
      expect(NongState.fromJson({'nuoi': {'ca-giong': 3}}).nuoi, {'ca-diec-giong': 3});
      expect(NongState.fromJson({'nuoi': {'ca-giong': 2, 'ca-diec-giong': 1, 'ca-vang-giong': 1}}).nuoi, {'ca-diec-giong': 3, 'ca-vang-giong': 1});
    });

    test('R-NONG-13, R-NONG-15 (L-?1): lưu đàn + đời từng con + thùng qua JSON; bản cũ thiếu → 0 gà + 0 bò (không con tặng)', () {
      final old = NongState.fromJson({'gaFed': -1, 'boFed': -1, 'kho': {}});
      expect([old.ga, old.bo, old.nuoi, old.thung, old.at], [[], 0, {}, {}, 0]);
      final s = settleNong(farm4.copyWith(ga: ['trang', 'nau', 'nau'], bo: 2, nuoi: {'ca-chep-giong': 3}, thu: {'vit': [Life.fresh(t8)]}, thung: {'thoc': 2, 'co-kho': 1}), t8)
          .copyWith(pond: [f('ca-vang', 5)]);
      expect(NongState.fromJson(s.toJson()).toJson(), s.toJson());
      final bad = NongState.fromJson({'that': true, 'bo': 9, 'nuoi': {'ga-trang': 0, 'meo': 2}, 'thung': {'thoc': -1, 'ngo': 3}});
      expect([bad.bo, bad.nuoi, bad.thung], [2, {}, {}]);
      final big = NongState.fromJson({'pond': [for (var i = 0; i < 20; i++) {'k': 'ca-diec', 't': 1}, {'k': 'ca-map', 't': 1}]});
      expect(big.fish.length, pondMax);
    });
  });

  group('giàn bầu bí (đã bỏ V-139 — lõi cũ cho dữ liệu cũ)', () {
    test('gieo dưa leo 8:00 → 9:30 leo nửa, 11:00 chín → hái +3, gốc trống', () {
      final r = done(sowVine(farm4, 'dua-leo', t8));
      expect(sowVine(r.nong, 'dua-leo', t8), const NongRefused(NongError.busy));
      expect(vineStage(r.nong, 'dua-leo', ms(9, 30)), 'leo');
      expect(pickVine(r.nong, 'dua-leo', ms(10, 59)), const NongRefused(NongError.notRipe));
      expect(vineStage(r.nong, 'dua-leo', ms(11)), 'chin');
      final p = done(pickVine(r.nong, 'dua-leo', ms(11)));
      expect(p.got, 3);
      expect(p.nong.kho['dua-leo'], 3);
      expect(vineStage(p.nong, 'dua-leo', ms(11)), 'trong');
      expect(pickVine(p.nong, 'dua-leo', t8), const NongRefused(NongError.empty));
    });

    test('bầu 4 giờ; dáng mầm dưới 10 %, leo tới 50 %, phủ vòm sau đó', () {
      final s = done(sowVine(farm4, 'bau', t8)).nong;
      expect(vineStage(s, 'bau', ms(8, 20)), 'mam');
      expect(vineStage(s, 'bau', ms(10)), 'leo');
      expect(vineStage(s, 'bau', ms(10, 1)), 'phu');
      expect(vineStage(s, 'bau', ms(11, 59)), 'phu');
      expect(vineStage(s, 'bau', ms(12)), 'chin');
      expect(sowVine(s, 'bi-dao', t8), const NongRefused(NongError.bad));
    });
  });

  group('bán (R-NONG-7)', () {
    test('R-NONG-7: giá; bán hết không tính trần, không bán Cỏ khô', () {
      expect(nongPrices, {
        'trung': 4,
        'ca-diec': 3,
        'ca-chep': 6,
        'ca-vang': 12,
        'ca-diec-lon': 6,
        'ca-chep-lon': 12,
        'ca-vang-lon': 24,
        'sua': 12,
        'trung-vit': 6,
        'trung-ngong': 10,
        'long-tho': 8,
        'bau': 8,
        'dua-leo': 6,
      });
      final s = farm4.copyWith(kho: {'trung': 3, 'sua': 1, 'co-kho': 2});
      final r = done(sellNong(s, null));
      expect(r.amount, 24);
      expect(r.got, 4);
      expect(r.nong.kho, {'co-kho': 2});
      expect(sellNong(r.nong, null), const NongRefused(NongError.empty));
      expect(sellNong(s, 'co-kho'), const NongRefused(NongError.bad));
      expect(done(sellNong(s, 'trung')).amount, 12);
    });

    test('R-NONG-7: kho 3 Trứng gà, chạm thẻ Trứng gà (cửa hàng gia viên) → bán 1 cái +4, còn 2', () {
      final r = done(sellNong(farm4.copyWith(kho: {'trung': 3}), 'trung', count: 1));
      expect([r.amount, r.got, r.nong.kho['trung']], [4, 1, 2]);
      final a = nongActArgs([
        {'type': 'nongAct', 'payload': {'act': 'sell', 'item': 'trung', 'count': 1}},
      ])!;
      expect(a.count, 1);
      expect(nongActArgs([
        {'type': 'nongAct', 'payload': {'act': 'sell', 'item': null}},
      ])!.count, isNull);
    });
  });

  group('lưu + cầu nối (R-NONG-8, R-NONG-14, R-NONG-15)', () {
    test('R-NONG-14: nongAct do ghi nông trại + vườn; mở lại hôm sau tính bù (gà ăn từ thùng, có trứng) → nhặt, bán', () async {
      SharedPreferences.setMockInitialValues({
        'vuon.state': '{"open":6,"barn":{"lua":5}}',
        'nong.state': '{"that":true,"ga":["trang","nau","trang","nau"],"bo":1}',
        'tien.so-du': 10,
      });
      var store = await ProgressStore.open(clock: () => vn(9));
      final r = done(await store.nongAct('do', item: 'thoc', count: 4));
      expect([store.garden.barn['lua'], r.garden!.barn['lua'], store.nong.thung['thoc']], [1, 1, 4]);
      store = await ProgressStore.open(clock: () => vn(9, 0, 19));
      expect(store.nong.thung['thoc'], isNull); // 21:00 mỗi gà ăn 1
      expect(penReadyCount(store.nong, 'ga'), 4);
      done(await store.nongAct('take', pen: 'ga'));
      final s = done(await store.nongAct('sell'));
      expect(s.amount, 16); // 4 trứng × 4 (4 gà — R-NONG-13)
      expect(store.coins, 26);
      expect(store.nong.kho, isEmpty);
      expect(await store.nongAct('feed', pen: 'ga'), const NongRefused(NongError.bad)); // bỏ rắc thóc (V-145)
    });

    test('R-NONG-10 (L-?1): mở kho lần đầu (chưa có ao) → ao trống, không tặng; thả cá giống mới có; câu qua nongAct rút 1 con', () async {
      SharedPreferences.setMockInitialValues({'nong.state': '{"gaFed":-1,"fishDay":20775,"fishN":5,"kho":{"trung":1}}', 'tien.so-du': 10});
      var store = await ProgressStore.open(clock: () => vn(9), random: () => 0.95);
      expect([store.nong.fish.length, store.nong.ga.length, store.nong.bo], [0, 0, 0]);
      expect(store.nong.kho, {'trung': 1});
      expect(await store.nongAct('fish'), const NongRefused(NongError.empty));
      final b = done(await store.nongAct('buy', item: 'ca-diec-giong'));
      expect([b.amount, store.coins, store.nong.nuoi['ca-diec-giong']], [-8, 2, 1]);
      final t = done(await store.nongAct('tha', item: 'ca-diec-giong')); // thả từ Kho nông trại (R-NONG-13)
      expect([t.got, store.nong.fish.length, store.nong.nuoi['ca-diec-giong']], [1, 1, null]);
      store = await ProgressStore.open(clock: () => vn(10), random: () => 0.95);
      expect(store.nong.fish.map((e) => e.k), ['ca-diec']); // lưu đúng số thật qua lần mở lại
      expect(done(await store.nongAct('fish')).item, 'ca-diec');
      expect(store.nong.fish, isEmpty);
      expect(await store.nongAct('buy', item: 'thuc-an-ca', count: 2), const NongRefused(NongError.short, short: 4));
      expect(await store.nongAct('do', item: fishFood, count: 1), const NongRefused(NongError.noFeed));
      expect(nongActReply(const NongRefused(NongError.short, short: 2), 2), {'ok': false, 'reason': 'short', 'balance': 2, 'short': 2});
    });

    test('R-NONG-5: gardenAct weed thành công → Cỏ khô +1 trong nong.state', () async {
      final store = await ProgressStore.open(clock: () => vn(9));
      expect(await store.addHayFromWeed(), 1);
      expect(store.nong.kho['co-kho'], 1);
    });

    test('R-NONG-8: đọc bản hỏng → nông trại trống; đọc mã lạ bỏ qua', () {
      final s = NongState.fromJson({'that': true, 'ga': ['trang', 'nau', 'trang', 'nau'], 'gaFed': 'x', 'kho': {'trung': 2, 'vit': 3, 'sua': -1}, 'vines': {'bau': 5}});
      expect(s.gaLife.map((l) => l.p), [0, 0, 0, 0]);
      expect(s.kho, {'trung': 2});
      expect(s.vines, {'bau': 5});
      expect(NongState.fromJson('?').kho, isEmpty);
    });

    test('R-NONG-14: sự kiện nongAct do đọc đủ tham số; trả lời có garden khi đổ Thóc', () {
      final a = nongActArgs([
        {'type': 'nongAct', 'payload': {'act': 'do', 'item': 'thoc', 'count': 3}},
      ]);
      expect(a, (act: 'do', pen: null, vine: null, item: 'thoc', count: 3));
      expect(nongActArgs([{'type': 'gardenAct', 'payload': {}}]), isNull);
      expect(isGetNong([{'type': 'getNong'}]), isTrue);
      final reply = nongActReply(NongDone(farm4, garden: withLua(1), got: 1), 5);
      expect([reply['ok'], (reply['garden'] as Map)['barn'], reply['got']], [true, {'lua': 1}, 1]);
      expect(nongActReply(const NongRefused(NongError.noFeed), 5), {'ok': false, 'reason': 'no-feed', 'balance': 5});
    });
  });
  group('cấm câu (R-NONG-16, V-172)', () {
    test('R-NONG-16: cấm → câu bị từ chối (locked), ao giữ nguyên; mở → câu được; lưu qua toJson / fromJson', () {
      final s = pond3(farm4.copyWith(at: t8), t8);
      final locked = done(setPondLock(s, true)).nong;
      expect(locked.camCau, isTrue);
      expect(catchFish(locked, t8, 0.5), const NongRefused(NongError.locked));
      expect(NongState.fromJson(locked.toJson()).camCau, isTrue); // tắt app mở lại → vẫn cấm
      expect(s.toJson().containsKey('camCau'), isFalse); // bản cũ = mở
      final open = done(setPondLock(locked, false)).nong;
      expect(open.camCau, isFalse);
      expect(done(catchFish(open, t8, 0.1)).item, 'ca-diec');
      expect(nongActReply(const NongRefused(NongError.locked), 3), {'ok': false, 'reason': 'locked', 'balance': 3});
    });

    test('R-NONG-16: cấm câu 8:00, ao mới 2 diếc + 1 chép → 18:00 hai diếc vẫn thành cá lớn', () {
      final s = done(setPondLock(pond3(farm4.copyWith(at: t8), t8), true)).nong;
      final m = settleNong(s, ms(18));
      expect(m.fish.where(isBigFish).map((x) => x.k), ['ca-diec', 'ca-diec']);
      expect(m.camCau, isTrue);
    });

    test('R-NONG-16: nongAct cam / mo ghi ngay, fish lúc cấm → locked', () async {
      final store = await ProgressStore.open(clock: () => vn(9));
      expect(await store.nongAct('cam'), isA<NongDone>());
      expect(store.nong.camCau, isTrue);
      expect(await store.nongAct('fish'), const NongRefused(NongError.locked));
      await store.nongAct('mo');
      expect(store.nong.camCau, isFalse);
    });
  });

  group('vật nuôi thật — không con tặng sẵn (R-NONG-13, L-?1)', () {
    Map<String, int> count(NongState s) => {
          'gaTrang': s.ga.where((c) => c == 'trang').length,
          'gaNau': s.ga.where((c) => c == 'nau').length,
          'vit': s.thu['vit']?.length ?? 0,
          'ngong': s.thu['ngong']?.length ?? 0,
          'tho': s.thu['tho']?.length ?? 0,
          'bo': s.bo,
          'ca': s.pond?.length ?? 0,
        };
    const none = {'gaTrang': 0, 'gaNau': 0, 'vit': 0, 'ngong': 0, 'tho': 0, 'bo': 0, 'ca': 0};

    test('R-NONG-13 (L-?1): chưa thả con nào → 0 gà trắng, 0 gà nâu, 0 vịt, 0 ngỗng, 0 thỏ, 0 bò con, 0 cá', () async {
      expect(count(NongState.fresh), none);
      expect(count(NongState.fromJson(const <String, Object?>{})), none);
      final store = await ProgressStore.open(clock: () => vn(9));
      expect(count(store.nong), none);
    });

    test('R-NONG-13 (L-?1): thả từ Kho → đúng số con mỗi loài đã thả; lưu / đọc lại giữ đúng', () {
      var s = NongState.fresh.copyWith(at: t8, nuoi: {'ga-nau': 1, 'ga-trang': 2, 'vit': 1, 'ngong': 1, 'tho': 1, 'bo-con': 1, 'ca-chep-giong': 1});
      for (final item in ['ga-nau', 'ga-trang', 'ga-trang', 'vit', 'ngong', 'tho', 'bo-con', 'ca-chep-giong']) {
        s = done(releaseAnimal(s, item, t8)).nong;
      }
      const want = {'gaTrang': 2, 'gaNau': 1, 'vit': 1, 'ngong': 1, 'tho': 1, 'bo': 1, 'ca': 1};
      expect(count(s), want);
      expect(count(NongState.fromJson(s.toJson())), want);
    });

    test('R-NONG-13 (L-?1): bản lưu trước L-?1 (chưa dấu `that`) → bỏ 4 gà + 1 bò + 3 cá tặng, giữ con đã thả; có dấu → giữ nguyên', () {
      final life = {'no': t8, 'p': 0};
      final old = <String, Object?>{
        'ga': ['trang', 'nau', 'trang', 'nau', 'nau'],
        'gaLife': [life, life, life, life, {'no': t8, 'p': 5}],
        'bo': 2,
        'boLife': [life, {'no': t8, 'p': 7}],
        'pond': [{'k': 'ca-diec', 't': 100, ...life}, {'k': 'ca-chep', 't': 100, ...life}, {'k': 'ca-vang', 't': 200, ...life}],
      };
      final s = NongState.fromJson(old);
      expect(count(s), {'gaTrang': 0, 'gaNau': 1, 'vit': 0, 'ngong': 0, 'tho': 0, 'bo': 1, 'ca': 1});
      expect(s.gaLife, [Life(t8, 5)]);
      expect(s.boLife, [Life(t8, 7)]);
      expect(s.pond!.single.k, 'ca-vang');
      expect(count(NongState.fromJson({...old, 'that': true})), {'gaTrang': 2, 'gaNau': 3, 'vit': 0, 'ngong': 0, 'tho': 0, 'bo': 2, 'ca': 3});
      expect(count(NongState.fromJson(s.toJson())), count(s)); // chuyển một lần
    });
  });
}
