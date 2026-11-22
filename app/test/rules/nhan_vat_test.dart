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
}
