import 'package:flutter_test/flutter_test.dart';
import 'package:hoc_xa_3d/journey/garden.dart';
import 'package:hoc_xa_3d/journey/nong.dart';
import 'package:hoc_xa_3d/journey/progress_store.dart';
import 'package:hoc_xa_3d/journey/wallet.dart';
import 'package:hoc_xa_3d/scene/nong_event.dart';
import 'package:shared_preferences/shared_preferences.dart';

/// Giờ VN [h]:[m] ngày [day]/11/2026 (GMT+7) dưới dạng UTC.
DateTime vn(int h, [int m = 0, int day = 18]) => DateTime.utc(2026, 11, day, h, m).subtract(const Duration(hours: 7));

/// Vườn có [lua] Lúa trong kho.
Garden withLua(int lua) => Garden.fresh().copyWith(barn: lua > 0 ? {'lua': lua} : const {});

NongDone done(NongResult r) {
  expect(r, isA<NongDone>());
  return r as NongDone;
}

void main() {
  setUp(() => SharedPreferences.setMockInitialValues({}));
  final d18 = vnDay(vn(9));
  final d19 = vnDay(vn(0, 0, 19));

  group('chuồng gà, chuồng bò (R-NONG-2, R-NONG-4)', () {
    test('R-NONG-2, R-NONG-13: rắc thóc trừ 1 Lúa; hôm đó chưa có trứng, 0:00 hôm sau có 4 trứng (4 gà — mỗi gà 1); nhặt xong cho ăn lại được', () {
      final r = done(feedPen(NongState.fresh, withLua(2), 'ga', d18));
      expect(r.garden!.barn['lua'], 1);
      expect(r.nong.gaFed, d18);
      expect(feedPen(r.nong, r.garden!, 'ga', d18), const NongRefused(NongError.fed));
      expect(takePen(r.nong, 'ga', d18), const NongRefused(NongError.none));
      expect(vnDay(vn(23, 59)), d18);
      expect(d19, d18 + 1);
      expect(feedPen(r.nong, r.garden!, 'ga', d19), const NongRefused(NongError.ready));
      final t = done(takePen(r.nong, 'ga', d19));
      expect(t.got, 4);
      expect(t.nong.kho['trung'], 4);
      expect(t.nong.gaFed, -1);
      expect(feedPen(t.nong, r.garden!, 'ga', d19), isA<NongDone>());
    });

    test('R-NONG-2: không có Lúa → no-feed, không trừ gì', () {
      expect(feedPen(NongState.fresh, withLua(0), 'ga', d18), const NongRefused(NongError.noFeed));
    });

    test('R-NONG-4: cho cỏ trừ 1 Cỏ khô; hôm sau lấy 1 Sữa bò; không có Cỏ khô → no-feed', () {
      expect(feedPen(NongState.fresh, withLua(5), 'bo', d18), const NongRefused(NongError.noFeed));
      final s = addHay(NongState.fresh, 1);
      final r = done(feedPen(s, Garden.fresh(), 'bo', d18));
      expect(r.garden, isNull);
      expect(r.nong.kho['co-kho'] ?? 0, 0);
      final t = done(takePen(r.nong, 'bo', d19));
      expect(t.got, 1);
      expect(t.nong.kho['sua'], 1);
    });

    test('R-NONG-5: nhổ cỏ → +1 Cỏ khô (lưu qua kho)', () async {
      final store = await ProgressStore.open(clock: () => vn(9));
      expect(store.nong.kho['co-kho'] ?? 0, 0);
      expect(addHay(addHay(NongState.fresh, 1), 1).kho['co-kho'], 2);
    });
  });

  group('ao cá — câu, đàn cá, thanh đói, mua (R-NONG-3, R-NONG-10, R-NONG-11)', () {
    final t8 = vn(8).millisecondsSinceEpoch;
    Fish f(String k, [int? t]) => Fish(k, t ?? t8);
    NongState pond(List<Fish> p, {int food = foodMax, int? at}) => NongState.fresh.copyWith(pond: p, food: food, foodAt: at ?? t8);

    test('R-NONG-3: ao 2 diếc + 1 chép + 1 vàng (trọng số 9) — r 0,10 diếc · 0,70 chép · 0,95 vàng; con đó rời ao', () {
      final s = pond([f('ca-vang'), f('ca-chep'), f('ca-diec'), f('ca-diec')]);
      expect(done(catchFish(s, t8, 0.10)).item, 'ca-diec');
      expect(done(catchFish(s, t8, 0.70)).item, 'ca-chep');
      final r = done(catchFish(s, t8, 0.95));
      expect(r.item, 'ca-vang');
      expect(r.got, 1);
      expect(r.nong.kho['ca-vang'], 1);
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
      expect(catchFish(NongState.fresh, t8, 0.5), const NongRefused(NongError.empty));
    });

    test('R-NONG-10: thả ≥ 24 giờ → câu được cá lớn (mã riêng, bán ×2); chưa đủ 24 giờ → cá thường', () {
      final s = pond([f('ca-diec')]);
      expect(done(catchFish(s, vn(7, 59, 19).millisecondsSinceEpoch, 0)).item, 'ca-diec');
      final r = done(catchFish(s, vn(8, 0, 19).millisecondsSinceEpoch, 0));
      expect(r.item, 'ca-diec-lon');
      expect(r.nong.kho['ca-diec-lon'], 1);
      expect([nongPrices['ca-diec-lon'], nongPrices['ca-chep-lon'], nongPrices['ca-vang-lon']], [6, 12, 24]);
      expect(isBigFish(f('ca-chep'), t8 + bigFishMs), isTrue);
    });

    test('R-NONG-10: thanh đói −1 / phút, tối thiểu 0; đói 0 vẫn câu được (chỉ trang trí)', () {
      final s = pond([f('ca-chep')], food: foodMax, at: t8);
      expect(hungerNow(s, vn(18).millisecondsSinceEpoch), 840);
      expect(hungerNow(s, vn(9, 0, 19).millisecondsSinceEpoch), 0);
      expect(catchFish(s, vn(9, 0, 19).millisecondsSinceEpoch, 0), isA<NongDone>());
    });

    test('R-NONG-10: cho ăn −1 Thức ăn cá → +480 (tối đa 1440); đầy → fed; hết gói → no-feed', () {
      final kho = {fishFood: 2};
      final a = done(feedFish(pond([], food: 100).copyWith(kho: kho), t8));
      expect(hungerNow(a.nong, t8), 580);
      expect(a.nong.kho[fishFood], 1);
      expect(hungerNow(done(feedFish(pond([], food: 1200).copyWith(kho: kho), t8)).nong, t8), foodMax);
      expect(feedFish(pond([]).copyWith(kho: kho), t8), const NongRefused(NongError.fed));
      expect(feedFish(pond([], food: 0), t8), const NongRefused(NongError.noFeed));
    });

    test('R-NONG-10: chưa có ao → tặng 2 diếc + 1 chép vừa thả, đói 1440; đã có ao (kể cả trống) → không tặng', () {
      final s = withStarterPond(NongState.fresh, t8);
      expect(s.fish.map((e) => (e.k, e.t)), [('ca-diec', t8), ('ca-diec', t8), ('ca-chep', t8)]);
      expect(hungerNow(s, t8), foodMax);
      final empty = pond([]);
      expect(identical(withStarterPond(empty, t8), empty), isTrue);
      expect(NongState.fromJson({'kho': {}}).pond, isNull);
      expect(NongState.fromJson({'pond': []}).pond, isEmpty);
    });

    test('R-NONG-11: Cửa hàng nông trại — gà trắng 20 · gà nâu 25 · bò con 60 · cá giống 8 · thức ăn cá 3; vật nuôi vào kho (chưa thả)', () {
      expect(farmGoods.entries.map((e) => (e.key, e.value)), [('ga-trang', 20), ('ga-nau', 25), ('bo-con', 60), ('ca-giong', 8), ('thuc-an-ca', 3)]);
      final r = done(buyNong(NongState.fresh, 'ga-trang', 30));
      expect([r.amount, r.got, r.nong.nuoi['ga-trang'], r.nong.ga.length], [-20, 1, 1, 4]);
      expect(buyNong(NongState.fresh, 'bo-con', 50), const NongRefused(NongError.short, short: 10));
      final b = done(buyNong(pond([]), fishFood, 10, count: 3));
      expect([b.amount, b.nong.kho[fishFood]], [-9, 3]);
      expect(buyNong(pond([]), 'ca-vang', 10), const NongRefused(NongError.bad));
    });

    test('R-NONG-13: thả từ kho — gà vào sân (đúng màu, ≤ 8), bò con vào chuồng (≤ 2), cá giống vào ao (≤ 18, loại ít nhất); đầy → full', () {
      final s = pond([f('ca-diec'), f('ca-diec'), f('ca-chep')]).copyWith(nuoi: {'ga-nau': 1, 'bo-con': 2, 'ca-giong': 1});
      final g = done(releaseAnimal(s, 'ga-nau', t8));
      expect(g.nong.ga, ['trang', 'nau', 'trang', 'nau', 'nau']);
      expect(g.nong.nuoi['ga-nau'], isNull);
      final c = done(releaseAnimal(s, 'ca-giong', t8));
      expect((c.nong.fish[3].k, c.nong.fish[3].t), ('ca-vang', t8));
      expect(seedKind([f('ca-diec'), f('ca-vang')]), 'ca-chep');
      final bo = done(releaseAnimal(s, 'bo-con', t8));
      expect([bo.nong.bo, bo.nong.nuoi['bo-con']], [2, 1]);
      expect(releaseAnimal(bo.nong, 'bo-con', t8), const NongRefused(NongError.full));
      expect(releaseAnimal(s.copyWith(ga: List.filled(gaMax, 'trang')), 'ga-nau', t8), const NongRefused(NongError.full));
      expect(releaseAnimal(s, 'ga-trang', t8), const NongRefused(NongError.empty));
      final full = pond([for (var i = 0; i < pondMax; i++) f('ca-diec')]).copyWith(nuoi: {'ca-giong': 1});
      expect(releaseAnimal(full, 'ca-giong', t8), const NongRefused(NongError.full));
      expect(done(takePen(bo.nong.copyWith(boFed: d18), 'bo', d19)).got, 2); // 2 bò → 2 sữa
    });

    test('R-NONG-13: lưu đàn + kho vật nuôi qua JSON; bản cũ thiếu → 4 gà (trắng, nâu xen kẽ) + 1 bò', () {
      final old = NongState.fromJson({'gaFed': -1, 'boFed': -1, 'kho': {}});
      expect([old.ga, old.bo, old.nuoi], [['trang', 'nau', 'trang', 'nau'], 1, {}]);
      final s = NongState.fresh.copyWith(ga: ['trang', 'nau', 'nau'], bo: 2, nuoi: {'ca-giong': 3});
      final back = NongState.fromJson(s.toJson());
      expect([back.ga, back.bo, back.nuoi], [['trang', 'nau', 'nau'], 2, {'ca-giong': 3}]);
      final bad = NongState.fromJson({'bo': 9, 'nuoi': {'ga-trang': 0, 'meo': 2}});
      expect([bad.bo, bad.nuoi], [2, {}]);
    });

    test('R-NONG-10: lưu ao + đói qua JSON; mã lạ bỏ, tối đa 18 con', () {
      final s = pond([f('ca-diec'), f('ca-vang', 5)], food: 700, at: 9);
      final back = NongState.fromJson(s.toJson());
      expect(back.fish.map((e) => (e.k, e.t)), [('ca-diec', t8), ('ca-vang', 5)]);
      expect([back.food, back.foodAt], [700, 9]);
      final big = NongState.fromJson({'pond': [for (var i = 0; i < 20; i++) {'k': 'ca-diec', 't': 1}, {'k': 'ca-map', 't': 1}]});
      expect(big.fish.length, pondMax);
    });
  });

  group('giàn bầu bí (đã bỏ V-139 — lõi cũ cho dữ liệu cũ)', () {
    final t8 = vn(8).millisecondsSinceEpoch;
    test('gieo dưa leo 8:00 → 9:30 leo nửa, 11:00 chín → hái +3, gốc trống', () {
      final r = done(sowVine(NongState.fresh, 'dua-leo', t8));
      expect(sowVine(r.nong, 'dua-leo', t8), const NongRefused(NongError.busy));
      expect(vineStage(r.nong, 'dua-leo', vn(9, 30).millisecondsSinceEpoch), 'leo');
      expect(pickVine(r.nong, 'dua-leo', vn(10, 59).millisecondsSinceEpoch), const NongRefused(NongError.notRipe));
      expect(vineStage(r.nong, 'dua-leo', vn(11).millisecondsSinceEpoch), 'chin');
      final p = done(pickVine(r.nong, 'dua-leo', vn(11).millisecondsSinceEpoch));
      expect(p.got, 3);
      expect(p.nong.kho['dua-leo'], 3);
      expect(vineStage(p.nong, 'dua-leo', vn(11).millisecondsSinceEpoch), 'trong');
      expect(pickVine(p.nong, 'dua-leo', t8), const NongRefused(NongError.empty));
    });

    test('bầu 4 giờ; dáng mầm dưới 10 %, leo tới 50 %, phủ vòm sau đó', () {
      final s = done(sowVine(NongState.fresh, 'bau', t8)).nong;
      expect(vineStage(s, 'bau', vn(8, 20).millisecondsSinceEpoch), 'mam');
      expect(vineStage(s, 'bau', vn(10).millisecondsSinceEpoch), 'leo');
      expect(vineStage(s, 'bau', vn(10, 1).millisecondsSinceEpoch), 'phu');
      expect(vineStage(s, 'bau', vn(11, 59).millisecondsSinceEpoch), 'phu');
      expect(vineStage(s, 'bau', vn(12).millisecondsSinceEpoch), 'chin');
      expect(sowVine(s, 'bi-dao', t8), const NongRefused(NongError.bad));
    });
  });

  group('bán (R-NONG-7)', () {
    test('R-NONG-7: giá; bán hết không tính trần, không bán Cỏ khô', () {
      expect(nongPrices, {'trung': 4, 'ca-diec': 3, 'ca-chep': 6, 'ca-vang': 12, 'ca-diec-lon': 6, 'ca-chep-lon': 12, 'ca-vang-lon': 24, 'sua': 12, 'bau': 8, 'dua-leo': 6});
      final s = NongState.fresh.copyWith(kho: {'trung': 3, 'sua': 1, 'co-kho': 2});
      final r = done(sellNong(s, null));
      expect(r.amount, 24);
      expect(r.got, 4);
      expect(r.nong.kho, {'co-kho': 2});
      expect(sellNong(r.nong, null), const NongRefused(NongError.empty));
      expect(sellNong(s, 'co-kho'), const NongRefused(NongError.bad));
      expect(done(sellNong(s, 'trung')).amount, 12);
    });

    test('R-NONG-7: kho 3 Trứng gà, chạm thẻ Trứng gà (cửa hàng gia viên) → bán 1 cái +4, còn 2', () {
      final r = done(sellNong(NongState.fresh.copyWith(kho: {'trung': 3}), 'trung', count: 1));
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

  group('lưu + cầu nối (R-NONG-8)', () {
    test('R-NONG-8: nongAct ghi nông trại + vườn + số dư, qua lần mở sau', () async {
      SharedPreferences.setMockInitialValues({'vuon.state': '{"open":6,"barn":{"lua":2}}', 'tien.so-du': 10});
      var store = await ProgressStore.open(clock: () => vn(9));
      final r = done(await store.nongAct('feed', pen: 'ga'));
      expect(store.garden.barn['lua'], 1);
      expect(r.garden!.barn['lua'], 1);
      store = await ProgressStore.open(clock: () => vn(9, 0, 19));
      expect(store.nong.gaFed, d18);
      done(await store.nongAct('take', pen: 'ga'));
      final s = done(await store.nongAct('sell'));
      expect(s.amount, 16); // 4 trứng × 4 (4 gà — R-NONG-13)
      expect(store.coins, 26);
      expect(store.nong.kho, isEmpty);
    });

    test('R-NONG-10: mở kho lần đầu (chưa có ao) → tặng 3 cá, ghi lại; câu qua nongAct rút 1 con ngẫu nhiên', () async {
      SharedPreferences.setMockInitialValues({'nong.state': '{"gaFed":-1,"fishDay":20775,"fishN":5,"kho":{"trung":1}}', 'tien.so-du': 10});
      var store = await ProgressStore.open(clock: () => vn(9), random: () => 0.95);
      expect(store.nong.fish.map((e) => e.k), ['ca-diec', 'ca-diec', 'ca-chep']);
      expect(store.nong.kho, {'trung': 1});
      final r = done(await store.nongAct('fish'));
      expect(r.item, 'ca-chep');
      store = await ProgressStore.open(clock: () => vn(10));
      expect(store.nong.fish.map((e) => e.k), ['ca-diec', 'ca-diec']);
      final b = done(await store.nongAct('buy', item: 'ca-giong'));
      expect([b.amount, store.coins, store.nong.nuoi['ca-giong']], [-8, 2, 1]);
      final t = done(await store.nongAct('tha', item: 'ca-giong')); // thả từ Kho nông trại (R-NONG-13)
      expect([t.got, store.nong.fish.length, store.nong.nuoi['ca-giong']], [1, 3, null]);
      expect(await store.nongAct('buy', item: 'thuc-an-ca', count: 2), const NongRefused(NongError.short, short: 4));
      expect(await store.nongAct('feed', pen: 'ao'), const NongRefused(NongError.noFeed)); // 1 giờ sau tặng: 1380, chưa có gói
      expect(nongActReply(const NongRefused(NongError.short, short: 2), 2), {'ok': false, 'reason': 'short', 'balance': 2, 'short': 2});
    });

    test('R-NONG-5: gardenAct weed thành công → Cỏ khô +1 trong nong.state', () async {
      final store = await ProgressStore.open(clock: () => vn(9));
      expect(await store.addHayFromWeed(), 1);
      expect(store.nong.kho['co-kho'], 1);
    });

    test('R-NONG-8: đọc bản hỏng → nông trại trống; đọc mã lạ bỏ qua', () {
      final s = NongState.fromJson({'gaFed': 'x', 'kho': {'trung': 2, 'vit': 3, 'sua': -1}, 'vines': {'bau': 5}});
      expect(s.gaFed, -1);
      expect(s.kho, {'trung': 2});
      expect(s.vines, {'bau': 5});
      expect(NongState.fromJson('?').kho, isEmpty);
    });

    test('R-NONG-8: sự kiện nongAct đọc đủ tham số; trả lời có garden khi rắc thóc', () {
      final a = nongActArgs([
        {'type': 'nongAct', 'payload': {'act': 'feed', 'pen': 'ga'}},
      ]);
      expect(a, (act: 'feed', pen: 'ga', vine: null, item: null, count: null));
      expect(nongActArgs([{'type': 'gardenAct', 'payload': {}}]), isNull);
      expect(isGetNong([{'type': 'getNong'}]), isTrue);
      final reply = nongActReply(const NongRefused(NongError.fed), 5);
      expect(reply, {'ok': false, 'reason': 'fed', 'balance': 5});
    });
  });
}
