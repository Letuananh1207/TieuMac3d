import 'package:flutter_test/flutter_test.dart';
import 'package:hoc_xa_3d/journey/progress_store.dart';
import 'package:hoc_xa_3d/journey/wallet.dart' show vnDay;
import 'package:hoc_xa_3d/journey/tro.dart';
import 'package:hoc_xa_3d/scene/tro_event.dart';
import 'package:shared_preferences/shared_preferences.dart';

TroVan xong(int man, int sao, [List<String> sai = const []]) => (game: 'cau-ca', cap: 4, man: man, sao: sao, sai: sai);

void main() {
  setUp(() => SharedPreferences.setMockInitialValues({}));

  group('điểm của trò (R-TRO-7)', () {
    test('R-TRO-7: lần đầu ★★ → +4 Vảy cá; chơi lại ★★★ → +4; chơi lại ★ → +1, giữ 3; thua 0; không Văn tiền', () async {
      final store = await ProgressStore.open(clock: () => DateTime(2026, 11, 24, 10));
      final a = await store.troAct(xong(1, 2));
      expect((a.diem!.diem, (a.result as TroGhi).saoMoi), (4, 2));
      expect((await store.troAct(xong(1, 3))).diem!.diem, 4);
      expect((await store.troAct(xong(1, 1))).diem!.diem, 1);
      expect((await store.troAct(xong(1, 0))).diem!.diem, 0);
      expect(store.coins, 0);
      expect(store.diem.of('cau-ca').tong, 9);
      expect(troCap(store.tro, 'cau-ca', 4).sao, [3]);
    });

    test('R-TRO-7: hôm nay đã 28 → ★★★ màn mới +2 (28 → 30), sao vẫn ghi 3', () async {
      final now = DateTime.utc(2026, 11, 24, 3);
      final day = vnDay(now);
      SharedPreferences.setMockInitialValues({
        'diem.tro': '{"quy": {"cau-ca": {"tong": 28, "ngay": $day, "homNay": 28}}}',
      });
      final store = await ProgressStore.open(clock: () => now);
      final r = await store.troAct(xong(1, 3));
      expect((r.diem!.diem, r.diem!.du), (2, true));
      expect(troCap(store.tro, 'cau-ca', 4).sao, [3]);
      expect(troActReply('cau-ca', r.result, r.diem)['don'], 'Vảy cá');
    });
  });

  group('lưu tiến độ (R-TRO-8)', () {
    test('R-TRO-8: chơi bài 1, 2 rồi mở lại app → sao giữ', () async {
      final store = await ProgressStore.open();
      await store.troAct(xong(1, 3));
      await store.troAct(xong(2, 1));
      final reopened = await ProgressStore.open();
      final c = troCap(reopened.tro, 'cau-ca', 4);
      expect(c.sao, [3, 1]);
    });

    test('R-TRO-8: không khoá — bài nào cũng ghi (giáo trình ở cấp 0, cũ ở cấp 4 giữ); sai dạng → bad', () async {
      final store = await ProgressStore.open();
      final r = await store.troAct((game: 'cau-ca', cap: capGiaoTrinh, man: 15, sao: 2, sai: const <String>[]));
      expect(r.result, isA<TroGhi>());
      expect(troCap(store.tro, 'cau-ca', capGiaoTrinh).sao.length, 15);
      expect(troCap(store.tro, 'cau-ca', capGiaoTrinh).sao.last, 2);
      expect(troCap(store.tro, 'cau-ca', 4).sao, isEmpty);
      expect((ketThucVan({}, xong(1, 4)) as TroTuChoi).reason, 'bad');
      for (final g in ['dua-ca', 'xau-chuoi', 'mo-ngoc']) {
        expect(ketThucVan({}, (game: g, cap: 4, man: 1, sao: 2, sai: const <String>[])), isA<TroGhi>()); // R-TRO-10/11/16
      }
      expect((ketThucVan({}, (game: 'la', cap: 4, man: 1, sao: 1, sai: const <String>[])) as TroTuChoi).reason, 'bad');
    });

    test('R-TRO-8: dữ liệu cũ có từ sai vẫn ghi / đọc được; thắng sạch xoá từ sai của màn', () {
      final a = ketThucVan({}, xong(1, 0, ['阿姨', '阿姨', '爱好'])) as TroGhi;
      expect(troCap(a.luu, 'cau-ca', 4).sai, {'1': ['阿姨', '爱好']});
      final b = ketThucVan(a.luu, xong(1, 3)) as TroGhi;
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
      expect(troActReply('cau-ca', const TroTuChoi('khoa'), null), {'ok': false, 'reason': 'khoa'});
    });
  });

  test('R-TRO-9: setOrientation ngang / trả tự do', () {
    expect(setOrientationArg([{'type': 'setOrientation', 'payload': {'lock': 'ngang'}}]), 'ngang');
    expect(setOrientationArg([{'type': 'setOrientation', 'payload': {'lock': null}}]), '');
    expect(setOrientationArg([{'type': 'getTro', 'payload': {}}]), isNull);
  });
}
