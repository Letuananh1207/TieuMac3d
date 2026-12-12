import 'package:flutter_test/flutter_test.dart';
import 'package:hoc_xa_3d/journey/journey.dart';
import 'package:hoc_xa_3d/journey/nhan_vat.dart';
import 'package:hoc_xa_3d/journey/progress_store.dart';
import 'package:hoc_xa_3d/scene/gender_event.dart';
import 'package:hoc_xa_3d/scene/scene_event.dart';
import 'package:shared_preferences/shared_preferences.dart';

/// Cùng ví dụ sổ `docs/testing/quy_tac/NV.md` như `web/src/zones/gioiTinh.test.ts`.
void main() {
  setUp(() => SharedPreferences.setMockInitialValues({}));

  group('luật thuần', () {
    test('R-NV-3: đã lưu → giữ; chưa có + có dữ liệu → Nam; máy mới → null', () {
      expect(pickGender('nu', hasOldData: true), Gender.nu);
      expect(pickGender('nam', hasOldData: false), Gender.nam);
      expect(pickGender(null, hasOldData: true), Gender.nam);
      expect(pickGender('la', hasOldData: true), Gender.nam);
      expect(pickGender(null, hasOldData: false), isNull);
    });

    test('R-NV-2: chưa có → được; đã có → da-chon (giữ giới cũ); lạ → bad', () {
      expect(chooseGender(null, 'nu'), (gender: Gender.nu, error: null));
      expect(chooseGender(Gender.nu, 'nam'), (gender: Gender.nu, error: GenderError.chosen));
      expect(chooseGender(null, 'x'), (gender: null, error: GenderError.bad));
      expect(chooseGender(Gender.nam, 3), (gender: Gender.nam, error: GenderError.bad));
    });
  });

  group('kho (R-NV-1…3)', () {
    test('R-NV-1: máy mới → chưa có giới tính; chọn Nữ → lưu, mở lại vẫn Nữ', () async {
      final store = await ProgressStore.open();
      expect(store.gender, isNull);
      expect((await store.setGender('nu')).error, isNull);
      final again = await ProgressStore.open();
      expect(again.gender, Gender.nu);
    });

    test('R-NV-2: đã chọn Nữ → setGender("nam") từ chối, vẫn Nữ', () async {
      SharedPreferences.setMockInitialValues({'nv.gioi-tinh': 'nu'});
      final store = await ProgressStore.open();
      final r = await store.setGender('nam');
      expect(setGenderReply(r), {'ok': false, 'reason': 'da-chon', 'gender': 'nu'});
      expect((await ProgressStore.open()).gender, Gender.nu);
    });

    test('R-NV-3: bản cũ đã học "Chào hỏi" → Nam, ghi luôn; setGender sau đó từ chối', () async {
      SharedPreferences.setMockInitialValues({'tu-vung.bai': '{"bai-01":20400}'});
      final store = await ProgressStore.open();
      expect(store.gender, Gender.nam);
      final prefs = await SharedPreferences.getInstance();
      expect(prefs.getString('nv.gioi-tinh'), 'nam');
      expect((await store.setGender('nu')).error, GenderError.chosen);
    });

    test('R-NV-3: chỉ khoá kho tự ghi (nha.so-luong) → vẫn là máy mới', () async {
      await ProgressStore.open(); // lần mở đầu ghi `nha.so-luong`
      final again = await ProgressStore.open();
      expect(again.gender, isNull);
    });
  });

  group('cầu nối', () {
    test('R-NV-1: getProgress gửi gender (null khi chưa chọn)', () {
      expect(progressReply(const Progress())['gender'], isNull);
      expect(progressReply(const Progress(), gender: Gender.nu)['gender'], 'nu');
    });

    test('R-NV-1: setGender đọc payload; sự kiện khác → null; trả lời được', () {
      expect(setGenderArg([
        {'type': 'setGender', 'payload': {'gender': 'nu'}}
      ]), 'nu');
      expect(setGenderArg([
        {'type': 'getProgress', 'payload': {}}
      ]), isNull);
      expect(setGenderReply((gender: Gender.nu, error: null)), {'ok': true, 'gender': 'nu'});
      expect(setGenderReply((gender: null, error: GenderError.bad)), {'ok': false, 'reason': 'bad', 'gender': null});
    });
  });

  group('tên (R-NV-5…8)', () {
    test('R-NV-6: chuẩn hoá khoảng trắng; ví dụ sổ', () {
      expect(checkName('  minh   an '), (name: 'minh an', error: null));
      expect(checkName('A').error, NameError.short);
      expect(checkName('').error, NameError.short);
      expect(checkName(null).error, NameError.short);
      expect(checkName('Nguyễn Thị Minh Khai').error, NameError.long);
      expect(checkName('Minh2010').error, NameError.chars);
      expect(checkName('An😀').error, NameError.chars);
      expect(checkName('小明').error, NameError.chars);
      expect(checkName('Minh_An').error, NameError.chars);
      expect(checkName('Đ M').error, NameError.bad);
      expect(checkName('F u c k').error, NameError.bad);
      expect(checkName('ĐỊT').error, NameError.bad);
      expect(checkName('Con Cặc').error, NameError.bad);
      expect(checkName('Long').error, isNull);
      expect(checkName('Cát Tường').error, isNull);
      expect(checkName('Đài Trang').error, isNull);
      expect(checkName('Hiệp').error, isNull);
      expect(checkName('Ánh Dương').error, isNull);
    });

    test('R-NV-6: 12 ký tự được, 13 → dai; câu báo tiếng Việt', () {
      expect(checkName('Thanh Phương').error, isNull);
      expect(checkName('Thanh PhươngA').error, NameError.long);
      expect(NameError.bad.message, 'Tên này không dùng được, chọn tên khác nhé.');
      expect([for (final e in NameError.values) e.wire], ['ky-tu', 'ngan', 'dai', 'xau']);
    });

    test('R-NV-5: mọi tên gợi ý hợp lệ; gợi ý vòng lại danh sách', () {
      for (final n in nameSuggestions) {
        expect(checkName(n), (name: n, error: null), reason: n);
      }
      expect(suggestName(0), nameSuggestions.first);
      expect(suggestName(nameSuggestions.length), nameSuggestions.first);
      expect(suggestName(-1), nameSuggestions[1]);
    });

    test('R-NV-8: đổi tên không giới hạn; tên lỗi → giữ tên cũ', () {
      expect(chooseName(null, 'Gia Huy'), (name: 'Gia Huy', error: null));
      expect(chooseName('Gia Huy', 'Hải Đăng'), (name: 'Hải Đăng', error: null));
      expect(chooseName('Hải Đăng', 'F u c k'), (name: 'Hải Đăng', error: NameError.bad));
      expect(pickName(null), isNull);
      expect(pickName(3), isNull);
      expect(pickName('dm'), isNull);
      expect(pickName('Minh'), 'Minh');
    });

    test('R-NV-5: máy mới chưa có tên; setName ghi, mở lại còn; đặt tên không làm máy thành "có dữ liệu"', () async {
      final store = await ProgressStore.open();
      expect(store.name, isNull);
      expect(await store.setName('  Minh   An '), (name: 'Minh An', error: null));
      final again = await ProgressStore.open();
      expect(again.name, 'Minh An');
      expect(again.gender, isNull); // R-NV-3: khoá tên không tính là dữ liệu cũ
    });

    test('R-NV-8: người chơi cũ (đã có giới) chưa có tên → null; đổi tên lỗi giữ tên cũ', () async {
      SharedPreferences.setMockInitialValues({'nv.gioi-tinh': 'nam'});
      final store = await ProgressStore.open();
      expect(store.name, isNull);
      await store.setName('Gia Huy');
      expect(await store.setName('Hải Đăng'), (name: 'Hải Đăng', error: null));
      final r = await store.setName('Đ M');
      expect(setNameReply(r), {'ok': false, 'reason': 'xau', 'name': 'Hải Đăng'});
      expect((await ProgressStore.open()).name, 'Hải Đăng');
    });

    test('R-NV-8: getProgress gửi name (null khi chưa đặt); setName đọc payload', () {
      expect(progressReply(const Progress())['name'], isNull);
      expect(progressReply(const Progress(), name: 'Minh')['name'], 'Minh');
      expect(setNameArg([
        {'type': 'setName', 'payload': {'name': 'Minh'}}
      ]), 'Minh');
      expect(setNameArg([
        {'type': 'setGender', 'payload': {'gender': 'nu'}}
      ]), isNull);
      expect(setNameReply((name: 'Minh', error: null)), {'ok': true, 'name': 'Minh'});
    });
  });
}
