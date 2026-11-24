import 'package:flutter_test/flutter_test.dart';
import 'package:hoc_xa_3d/journey/progress_store.dart';
import 'package:hoc_xa_3d/journey/tro.dart';
import 'package:hoc_xa_3d/scene/tro_event.dart';
import 'package:shared_preferences/shared_preferences.dart';

TroVan xong(int man, int sao, [List<String> sai = const []]) => (game: 'cau-ca', cap: 4, man: man, sao: sao, sai: sai);

void main() {
  setUp(() => SharedPreferences.setMockInitialValues({}));

  group('thưởng sao mới (R-TRO-7)', () {
    test('R-TRO-7: lần đầu ★★ → +2; chơi lại ★★★ → +1; chơi lại ★ → 0, giữ 3', () async {
      final store = await ProgressStore.open(clock: () => DateTime(2026, 11, 24, 10));
      expect((await store.troAct(xong(1, 2))).balance, 2);
      final b = await store.troAct(xong(1, 3));
      expect((b.result as TroGhi).amount, 1);
      final c = await store.troAct(xong(1, 1));
      expect((c.result as TroGhi).amount, 0);
      expect(store.coins, 3);
      expect(troCap(store.tro, 'cau-ca', 4).sao, [3]);
    });

    test('R-TRO-7: hôm nay đã 59 → ★★★ màn mới +1 (59 → 60), sao vẫn ghi 3', () {
      final r = ketThucVan({}, xong(1, 3), 59, 60) as TroGhi;
      expect((r.amount, r.capped, r.saoMoi), (1, true, 3));
      expect(troCap(r.luu, 'cau-ca', 4).sao, [3]);
      expect((ketThucVan({}, xong(1, 2), 60, 60) as TroGhi).amount, 0);
    });
  });

  group('lưu tiến độ (R-TRO-8)', () {
    test('R-TRO-8: qua màn 1, 2 rồi mở lại app → màn 3 mở, sao giữ', () async {
      final store = await ProgressStore.open();
      await store.troAct(xong(1, 3));
      await store.troAct(xong(2, 1));
      final reopened = await ProgressStore.open();
      final c = troCap(reopened.tro, 'cau-ca', 4);
      expect(c.sao, [3, 1]);
      expect(manDaMo(c.sao, 3), isTrue);
      expect(manDaMo(c.sao, 4), isFalse);
    });

    test('R-TRO-8: màn chưa mở → khoa, không ghi; sai dạng → bad', () async {
      final store = await ProgressStore.open();
      final r = await store.troAct(xong(2, 3));
      expect((r.result as TroTuChoi).reason, 'khoa');
      expect(store.tro, isEmpty);
      expect((ketThucVan({}, xong(1, 4), 0, 60) as TroTuChoi).reason, 'bad');
      for (final g in ['dua-ca', 'xau-chuoi', 'mo-ngoc']) {
        expect(ketThucVan({}, (game: g, cap: 4, man: 1, sao: 2, sai: const <String>[]), 0, 60), isA<TroGhi>()); // R-TRO-10/11/16
      }
      expect((ketThucVan({}, (game: 'la', cap: 4, man: 1, sao: 1, sai: const <String>[]), 0, 60) as TroTuChoi).reason, 'bad');
    });

    test('R-TRO-8: thua ghi từ sai, không mở màn sau; thắng sạch xoá từ sai của màn', () {
      final a = ketThucVan({}, xong(1, 0, ['阿姨', '阿姨', '爱好']), 0, 60) as TroGhi;
      expect(troCap(a.luu, 'cau-ca', 4).sai, {'1': ['阿姨', '爱好']});
      expect(manDaMo(troCap(a.luu, 'cau-ca', 4).sao, 2), isFalse);
      final b = ketThucVan(a.luu, xong(1, 3), 0, 60) as TroGhi;
      expect(troLuuJson(b.luu), {
        'cau-ca': {
          '4': {'sao': [3], 'sai': <String, List<String>>{}},
        },
      });
    });

    test('R-TRO-8: đọc bản lưu hỏng / mã lạ bỏ', () {
      expect(parseTroLuu(null), isEmpty);
      final l = parseTroLuu({
        'cau-ca': {
          '4': {
            'sao': [3, 9, 'x', 2, 0],
            'sai': {'1': ['阿姨', 3], 'x': ['a']},
          },
        },
        'la': {},
      });
      expect(troCap(l, 'cau-ca', 4).sao, [3, 0, 0, 2]);
      expect(troCap(l, 'cau-ca', 4).sai, {'1': ['阿姨']});
      expect(l.keys, ['cau-ca']);
    });

    test('R-TRO-8: cầu nối troAct / getTro / setOrientation', () {
      final v = troActArgs([
        {
          'type': 'troAct',
          'payload': {'act': 'xong', 'game': 'cau-ca', 'cap': 4, 'man': 2, 'sao': 1, 'sai': ['阿姨', 5]},
        },
      ]);
      expect((v!.game, v.cap, v.man, v.sao), ('cau-ca', 4, 2, 1));
      expect(v.sai, ['阿姨']);
      expect(troActArgs([{'type': 'troAct', 'payload': {'act': 'xong', 'game': 'cau-ca'}}]), isNull);
      expect(isGetTro([{'type': 'getTro', 'payload': {}}]), isTrue);
      expect(troActReply(const TroTuChoi('khoa'), 7, 0), {'ok': false, 'reason': 'khoa', 'balance': 7});
    });
  });

  test('R-TRO-9: setOrientation ngang / trả tự do', () {
    expect(setOrientationArg([{'type': 'setOrientation', 'payload': {'lock': 'ngang'}}]), 'ngang');
    expect(setOrientationArg([{'type': 'setOrientation', 'payload': {'lock': null}}]), '');
    expect(setOrientationArg([{'type': 'getTro', 'payload': {}}]), isNull);
  });
}
