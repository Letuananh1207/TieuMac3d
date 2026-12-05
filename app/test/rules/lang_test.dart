import 'package:flutter_test/flutter_test.dart';
import 'package:hoc_xa_3d/journey/garden.dart';
import 'package:hoc_xa_3d/journey/journey.dart';
import 'package:hoc_xa_3d/journey/mo_dau.dart';
import 'package:hoc_xa_3d/journey/progress_store.dart';
import 'package:hoc_xa_3d/scene/intro_event.dart';
import 'package:hoc_xa_3d/scene/scene_event.dart';
import 'package:shared_preferences/shared_preferences.dart';

/// Cùng ví dụ sổ `docs/testing/quy_tac/LANG.md` như `web/src/zones/langQue.test.ts`.
const t0 = 1763190000000;
const min = 60000;

Garden done(GardenResult r) => (r as GardenDone).garden;
Garden withSeeds(int lua) => Garden.fresh().copyWith(seeds: {'lua': lua, 'cai': 3});

void main() {
  setUp(() => SharedPreferences.setMockInitialValues({}));

  group('dấu đã mở đầu (R-LANG-4)', () {
    test('R-LANG-4: đã lưu → giữ; chưa có + có dữ liệu → đã mở đầu; máy mới → chưa', () {
      expect(pickIntro(true, hasOldData: false), isTrue);
      expect(pickIntro(false, hasOldData: true), isFalse);
      expect(pickIntro(null, hasOldData: true), isTrue);
      expect(pickIntro('la', hasOldData: true), isTrue);
      expect(pickIntro(null, hasOldData: false), isFalse);
    });

    test('R-LANG-4: máy mới → intro false; setIntro → true; mở lại → true', () async {
      final store = await ProgressStore.open();
      expect(store.intro, isFalse);
      expect(setIntroReply(await store.setIntro()), {'ok': true, 'intro': true});
      expect((await ProgressStore.open()).intro, isTrue);
    });

    test('R-LANG-4: máy mới mở app hai lần chưa nghe giới thiệu → vẫn là người mới', () async {
      final first = await ProgressStore.open();
      await first.setGender('nu');
      await first.learnLesson('bai-01', ['你']); // lần đầu đã có dữ liệu khác
      expect((await ProgressStore.open()).intro, isFalse);
    });

    test('R-LANG-4: bản cũ đã học "Chào hỏi" → đã mở đầu, ghi luôn', () async {
      SharedPreferences.setMockInitialValues({'tu-vung.bai': '{"bai-01":20400}'});
      final store = await ProgressStore.open();
      expect(store.intro, isTrue);
      final prefs = await SharedPreferences.getInstance();
      expect(prefs.getBool('lang.mo-dau'), isTrue);
    });

    test('R-LANG-4: getProgress gửi intro; không truyền → không gửi (trang coi đã mở đầu); setIntro đọc sự kiện', () {
      expect(progressReply(const Progress(), intro: false)['intro'], isFalse);
      expect(progressReply(const Progress()).containsKey('intro'), isFalse);
      expect(isSetIntro([
        {'type': 'setIntro', 'payload': {}}
      ]), isTrue);
      expect(isSetIntro([
        {'type': 'setGender', 'payload': {}}
      ]), isFalse);
      expect(isSetIntro([]), isFalse);
    });
  });

  group('thửa ruộng (R-LANG-7)', () {
    final lua = cropOf('lua')!;

    test('R-LANG-7: 6 thửa r-1 … r-6 trống; bản lưu cũ thiếu thửa → thửa trống, luống giữ', () {
      expect([for (final n in ruongNums) ruongId(n)], ['r-1', 'r-2', 'r-3', 'r-4', 'r-5', 'r-6']);
      for (final n in ruongNums) {
        expect(Garden.fresh().plot(ruongId(n)).crop, isNull);
      }
      final cu = Garden.fromJson({
        'plots': {'o-1': {'crop': 'cai', 'plantedAt': t0, 'watered': 1}},
      });
      expect(cu.plot('o-1').crop, 'cai');
      expect(cu.plot('r-6'), Plot.empty);
      expect(isRuong('r-7'), isFalse);
      expect(isRuong('o-1'), isFalse);
      expect(Garden.fromJson(cu.toJson()).plots.keys, containsAll(['r-1', 'r-6', 'o-1']));
    });

    test('R-LANG-7: chỉ cấy Lúa — 1 hạt / thửa; cây khác → bad', () {
      expect(done(sow(withSeeds(2), 'r-1', 'lua', t0)).seeds['lua'], 1);
      expect(sow(withSeeds(2), 'r-2', 'cai', t0), const GardenRefused(GardenError.bad));
      expect(sow(withSeeds(2), 'r-9', 'lua', t0), const GardenRefused(GardenError.bad));
    });

    test('R-LANG-7: giữ nước 2 lượt → gặt +6 Lúa; không giữ nước → +4; Lúa vào cùng kho vườn', () {
      var g = done(sow(withSeeds(2), 'r-1', 'lua', t0));
      g = done(water(g, 'r-1', t0));
      g = done(water(g, 'r-1', t0 + 90 * min));
      expect(plotState(g, 'r-1', t0 + 179 * min), PlotState.growing);
      final h = harvest(g, 'r-1', t0 + lua.minutes * min) as GardenDone;
      expect(h.got, 6);
      expect(h.garden.barn['lua'], 6);
      expect(h.garden.plot('r-1').crop, isNull);

      final k = done(sow(withSeeds(1), 'r-2', 'lua', t0));
      expect((harvest(k, 'r-2', t0 + lua.minutes * min) as GardenDone).got, 4);
    });

    test('R-LANG-7: không sâu, không cỏ; tấm báo chín chỉ đếm luống vườn; bán 6 Văn / Lúa', () {
      final g = done(sow(withSeeds(1), 'r-3', 'lua', t0));
      final late = t0 + lua.minutes * min;
      expect(catchBug(g, 'r-3', late), const GardenRefused(GardenError.noBug));
      expect(pullWeed(g, 'r-3', late), const GardenRefused(GardenError.noWeed));
      expect(ripeCount(g, late), 0);
      final h = done(harvest(g, 'r-3', late));
      final s = sell(h, 'lua', 20407, count: 1) as GardenDone;
      expect(s.amount, lua.sell);
      expect(s.got, 1);
    });
  });
}
