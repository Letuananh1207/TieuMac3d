import 'package:flutter_test/flutter_test.dart';
import 'package:hoc_xa_3d/journey/diem_tro.dart';
import 'package:hoc_xa_3d/journey/progress_store.dart';
import 'package:hoc_xa_3d/journey/wallet.dart' show vnDay;
import 'package:hoc_xa_3d/scene/diem_event.dart';
import 'package:shared_preferences/shared_preferences.dart';

// Ví dụ sổ docs/testing/quy_tac/DIEM.md — cùng ví dụ ở web/src/zones/diemTro.test.ts.
void main() {
  setUp(() => SharedPreferences.setMockInitialValues({}));

  test('R-DIEM-1: mỗi trò một quỹ, đơn vị là vật của trò; mới cài 0', () {
    expect({for (final e in diemTro.entries) e.key: e.value.don}, {
      'co': 'Quân cờ',
      'dan-cam': 'Nốt nhạc',
      'cau-ca': 'Vảy cá',
      'dua-ca': 'Bọt biển',
      'xau-chuoi': 'Hạt ngọc',
      'mo-ngoc': 'Ngọc trai',
    });
    expect(DiemLuu.empty.of('cau-ca').tong, 0);
    final c = congDiem(DiemLuu.empty, 'co', 3, 100);
    expect((c.luu.of('co').tong, c.luu.of('cau-ca').tong), (3, 0));
    expect(congDiem(DiemLuu.empty, 'la', 3, 100).diem, 0);
  });

  test('R-DIEM-2: sao đạt + sao mới, thua 0; cờ / đàn 3 · 2 · 1; lạ 0', () {
    expect([diemSao(2, 2), diemSao(3, 1), diemSao(1, 0), diemSao(0, 0)], [4, 4, 1, 0]);
    expect([diemKetQua('co', 'thang'), diemKetQua('co', 'hoa'), diemKetQua('co', 'thua')], [3, 2, 1]);
    expect([diemKetQua('dan-cam', 'thang'), diemKetQua('dan-cam', 'hoa'), diemKetQua('dan-cam', 'thua')], [3, 2, 1]);
    expect([diemKetQua('co', 'roi-ban'), diemKetQua('dau-chu', 'thang')], [0, 0]);
  });

  test('R-DIEM-2: Đàn cầm cùng bài hai lần → +3, +3 (không giới hạn theo bài)', () async {
    final store = await ProgressStore.open(clock: () => DateTime.utc(2026, 11, 24, 3));
    expect((await store.earnGame('dan-cam', 'thang', song: 'suoi-truc')).diem, 3);
    expect((await store.earnGame('dan-cam', 'thang', song: 'suoi-truc')).diem, 3);
    expect((await store.earnGame('co', 'thua')).diem, 1);
    expect((store.diem.of('dan-cam').tong, store.diem.of('co').tong), (6, 1));
  });

  test('R-DIEM-3: trần 30 / trò / ngày VN — 28 → +2 đủ; ván sau 0; trò khác vẫn nhận; 0 giờ VN hôm sau lại được', () async {
    var now = DateTime.utc(2026, 11, 24, 3); // 10:00 VN
    final day = vnDay(now);
    SharedPreferences.setMockInitialValues({
      'diem.tro': '{"quy": {"cau-ca": {"tong": 50, "ngay": $day, "homNay": 28}}}',
    });
    final store = await ProgressStore.open(clock: () => now);
    final a = await store.troAct((game: 'cau-ca', cap: 4, man: 1, sao: 3, sai: const <String>[]));
    expect((a.diem!.diem, a.diem!.homNay, a.diem!.du, a.diem!.tong), (2, 30, true, 52));
    final b = await store.troAct((game: 'cau-ca', cap: 4, man: 2, sao: 3, sai: const <String>[]));
    expect((b.diem!.diem, b.diem!.du), (0, true));
    expect((await store.earnGame('co', 'thang')).diem, 3);
    now = DateTime.utc(2026, 11, 24, 17, 1); // 0:01 ngày 25 giờ VN
    expect((await store.troAct((game: 'cau-ca', cap: 4, man: 3, sao: 1, sai: const <String>[]))).diem!.diem, 2);
  });

  test('R-DIEM-4: ghi ngay, giữ qua mở lại; bản lưu hỏng / trò lạ bỏ; getDiem theo ngày VN', () async {
    final now = DateTime.utc(2026, 11, 24, 3);
    final store = await ProgressStore.open(clock: () => now);
    await store.earnGame('co', 'thang');
    await store.earnGame('co', 'thang');
    final reopened = await ProgressStore.open(clock: () => now);
    expect(reopened.diem.of('co').tong, 6);
    expect(reopened.diemReply, {
      'diem': {
        'co': {'tong': 6, 'homNay': 6},
      },
      'doi': <String, Object?>{},
    });
    expect(DiemLuu.fromJson({'quy': {'la': {'tong': 5}, 'co': {'tong': -3}}, 'doi': {'co': ['x']}}).toJson(), {
      'quy': {
        'co': {'tong': 0, 'ngay': -1, 'homNay': 0},
      },
      'doi': <String, Object?>{},
    });
    expect(DiemLuu.fromJson('hỏng').quy, isEmpty);
  });

  test('R-DIEM-6: 42 Vảy cá → đổi Cá vàng giống → còn 17, Kho nông trại +1; lần nữa → còn thiếu 8; Quân cờ không đổi được', () async {
    SharedPreferences.setMockInitialValues({
      'diem.tro': '{"quy": {"cau-ca": {"tong": 42, "ngay": 1, "homNay": 0}, "co": {"tong": 100, "ngay": 1, "homNay": 0}}}',
    });
    final store = await ProgressStore.open(clock: () => DateTime.utc(2026, 11, 24, 3));
    final r = await store.doiQua('cau-ca', 'ca-vang-giong');
    expect(r, isA<DoiDuoc>());
    expect(doiQuaReply('cau-ca', r), {'ok': true, 'game': 'cau-ca', 'qua': 'ca-vang-giong', 'tong': 17, 'loai': 'vat-nuoi'});
    expect(store.nong.nuoi['ca-vang-giong'], 1);
    expect(await store.doiQua('cau-ca', 'ca-vang-giong'), const DoiTuChoi('thieu', thieu: 8, tong: 17));
    expect(await store.doiQua('co', 'ca-vang-giong'), const DoiTuChoi('bad', tong: 100));
    expect(store.diem.of('co').tong, 100);
    expect(store.coins, 0);
    // vật nuôi đổi nhiều lần
    final again = doiQua(store.diem, 'cau-ca', 'ca-chep-giong') as DoiDuoc;
    expect(doiQua(again.luu, 'cau-ca', 'ca-chep-giong'), isA<DoiTuChoi>()); // 17 − 15 = 2 < 15
    expect(motLan(quaCuaTro('cau-ca', 'ca-chep-giong')!), isFalse);
    expect(doiQuaArgs([{'type': 'doiQua', 'payload': {'game': 'cau-ca', 'qua': 'ca-vang-giong'}}]), (game: 'cau-ca', qua: 'ca-vang-giong'));
    expect(doiQuaArgs([{'type': 'doiQua', 'payload': {'game': 3}}]), isNull);
    expect(isGetDiem([{'type': 'getDiem', 'payload': {}}]), isTrue);
  });
  test('R-DIEM-6: 100 Quân cờ → Bàn cờ gỗ có đệm còn thiếu 30; đổi Hộp quân cờ trúc → còn 60, túi đồ trang trí +1; lần nữa → còn 20, túi 2', () async {
    SharedPreferences.setMockInitialValues({
      'diem.tro': '{"quy": {"co": {"tong": 100, "ngay": 1, "homNay": 0}}}',
    });
    final store = await ProgressStore.open(clock: () => DateTime.utc(2026, 12, 3, 3));
    expect(await store.doiQua('co', 'ban-co-go'), const DoiTuChoi('thieu', thieu: 30, tong: 100));
    final r = await store.doiQua('co', 'hop-quan-co');
    expect(doiQuaReply('co', r), {'ok': true, 'game': 'co', 'qua': 'hop-quan-co', 'tong': 60, 'loai': 'trong-nha'});
    expect(store.ownedDecor['hop-quan-co'], 1);
    await store.doiQua('co', 'hop-quan-co');
    expect(store.ownedDecor['hop-quan-co'], 2);
    expect(store.diem.of('co').tong, 20);
    expect(store.diem.doi, isEmpty);
    // mỗi trò có đồ trang trí (V-286); trang phục chưa vào bảng (V-287)
    for (final game in diemTro.keys) {
      expect(quaDiem.any((q) => q.game == game && (q.loai == QuaLoai.vuon || q.loai == QuaLoai.trongNha)), isTrue, reason: game);
    }
    expect(quaDiem.where((q) => q.loai == QuaLoai.vuon || q.loai == QuaLoai.trongNha), hasLength(15));
  });
}
