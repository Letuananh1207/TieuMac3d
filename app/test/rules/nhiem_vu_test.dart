import 'package:flutter_test/flutter_test.dart';
import 'package:hoc_xa_3d/journey/nhiem_vu.dart';
import 'package:hoc_xa_3d/journey/progress_store.dart';
import 'package:hoc_xa_3d/scene/nhiem_vu_event.dart';
import 'package:shared_preferences/shared_preferences.dart';

// Ví dụ sổ docs/testing/quy_tac/NHIEM.md — cùng ví dụ ở web/src/zones/nhiemVu/luu.test.ts.
NhiemVuLuu _ap(NhiemVuLuu l, Map<String, Object?> a, [int today = 100]) => (apNv(l, a, today) as NvGhi).luu;

void main() {
  setUp(() => SharedPreferences.setMockInitialValues({}));

  test('R-NHIEM-1: chọn mục tiêu 1…7, đổi lại được; ngoài 1…7 → bad', () {
    final l = _ap(NhiemVuLuu.empty, {'act': 'muc-tieu', 'cap': 2});
    expect(l.mt, 2);
    expect(_ap(l, {'act': 'muc-tieu', 'cap': 7}).mt, 7);
    expect((apNv(l, {'act': 'muc-tieu', 'cap': 8}, 1) as NvTuChoi).reason, 'bad');
    expect((apNv(l, {'act': 'muc-tieu', 'cap': 0}, 1) as NvTuChoi).reason, 'bad');
  });

  test('R-NHIEM-6: nhận rồi mới trả; trả lần hai → da-xong; chưa nhận → chua-nhan', () {
    expect((apNv(NhiemVuLuu.empty, {'act': 'tra', 'viec': 'tieu-nhi-goi-mon'}, 1) as NvTuChoi).reason, 'chua-nhan');
    final n = _ap(NhiemVuLuu.empty, {'act': 'nhan', 'viec': 'tieu-nhi-goi-mon'});
    expect(n.phu['tieu-nhi-goi-mon'], 'nhan');
    final x = _ap(n, {'act': 'tra', 'viec': 'tieu-nhi-goi-mon'});
    expect(x.phu['tieu-nhi-goi-mon'], 'xong');
    expect((apNv(x, {'act': 'tra', 'viec': 'tieu-nhi-goi-mon'}, 1) as NvTuChoi).reason, 'da-xong');
  });

  test('R-NHIEM-5/8: trả chương ghi ngày VN; đeo chỉ danh hiệu đã có; null = mặc định', () {
    final l = _ap(NhiemVuLuu.empty, {'act': 'tra', 'viec': 'nhap-mon', 'chuong': true}, 321);
    expect(l.chuong, {'nhap-mon': 321});
    expect((apNv(l, {'act': 'deo', 'danhHieu': 'bo-thu'}, 1) as NvTuChoi).reason, 'bad');
    expect(_ap(l, {'act': 'deo', 'danhHieu': 'nhap-mon'}).deo, 'nhap-mon');
    expect(_ap(_ap(l, {'act': 'deo', 'danhHieu': 'nhap-mon'}), {'act': 'deo', 'danhHieu': null}).deo, isNull);
  });

  test('R-NHIEM-3: gặp / đến / sự kiện ghi một lần; mã lạ → bad', () {
    var l = _ap(NhiemVuLuu.empty, {'act': 'gap', 'npc': 'su-phu', 'canh': 'tong-mon'});
    l = _ap(l, {'act': 'gap', 'npc': 'su-phu', 'canh': 'tong-mon'});
    l = _ap(l, {'act': 'den', 'canh': 'rung-truc'});
    l = _ap(l, {'act': 'su', 'su': 'do:tieu-mac-do-bo#0'});
    expect([l.gap, l.den, l.su], [['su-phu@tong-mon'], ['rung-truc'], ['do:tieu-mac-do-bo#0']]);
    expect((apNv(l, {'act': 'den', 'canh': 'Rung Truc'}, 1) as NvTuChoi).reason, 'bad');
    expect((apNv(l, {'act': 'bay'}, 1) as NvTuChoi).reason, 'bad');
  });

  test('R-NHIEM-10: lưu giữ qua lần mở; hỏng → như mới; reply đúng dạng', () async {
    final p = await ProgressStore.open();
    final r = await p.nhiemVuAct({'act': 'muc-tieu', 'cap': 4});
    expect(nhiemVuReply(r), {'ok': true, 'state': p.nhiemVu.toJson()});
    expect((await ProgressStore.open()).nhiemVu.mt, 4);
    expect(NhiemVuLuu.fromJson('hỏng').mt, isNull);
    expect(NhiemVuLuu.fromJson({'mt': 9, 'gap': [1, 'su-phu@tong-mon'], 'phu': {'a': 'la'}}).toJson(),
        {'mt': null, 'gap': ['su-phu@tong-mon'], 'den': [], 'su': [], 'phu': {}, 'chuong': {}, 'deo': null, 'vien': null});
    expect(nhiemVuReply(NvTuChoi('bad')), {'ok': false, 'reason': 'bad'});
  });

  test('R-NHIEM-2 (V-360): bản lưu cũ có rung-truc / truc-ong / việc phụ măng → đọc được, giữ nguyên, không lỗi', () {
    final cu = NhiemVuLuu.fromJson({
      'mt': 2,
      'gap': ['truc-ong@rung-truc', 'su-phu@tong-mon'],
      'den': ['rung-truc', 'giang-nam'],
      'su': ['ban-mang'],
      'phu': {'mang-hai-giup': 'nhan', 'cam-tri-am': 'xong'},
      'chuong': {'nhap-mon': 20000},
      'deo': null,
    });
    expect(cu.mt, 2);
    expect(cu.gap, ['truc-ong@rung-truc', 'su-phu@tong-mon']);
    expect(cu.den, ['rung-truc', 'giang-nam']);
    expect(cu.phu, {'mang-hai-giup': 'nhan', 'cam-tri-am': 'xong'});
    // ghi tiếp bình thường (gặp Lão Trúc ở học viện)
    final l = _ap(cu, {'act': 'gap', 'npc': 'thanh-truc', 'canh': 'tong-mon'});
    expect(l.gap.last, 'thanh-truc@tong-mon');
  });

  test('R-NHIEM-10: sự kiện cầu nối getNhiemVu / nhiemVuAct', () {
    expect(isGetNhiemVu([{'type': 'getNhiemVu', 'payload': {}}]), isTrue);
    expect(nhiemVuActArgs([{'type': 'nhiemVuAct', 'payload': {'act': 'den', 'canh': 'bong-lai'}}]), {'act': 'den', 'canh': 'bong-lai'});
    expect(nhiemVuActArgs([{'type': 'nhiemVuAct', 'payload': {}}]), isNull);
  });

  test('R-NHIEM-10 / R-VIEN-1 (V-363): chọn viện một lần; lần hai → da-xong; mã lạ → bad; bản cũ không có vien đọc được', () {
    final l = _ap(NhiemVuLuu.empty, {'act': 'vien', 'vien': 'chep'});
    expect(l.vien, 'chep');
    expect((apNv(l, {'act': 'vien', 'vien': 'rua'}, 100) as NvTuChoi).reason, 'da-xong');
    expect((apNv(NhiemVuLuu.empty, {'act': 'vien', 'vien': 'rong'}, 100) as NvTuChoi).reason, 'bad');
    expect(NhiemVuLuu.fromJson({'mt': 2}).vien, isNull);
    expect(NhiemVuLuu.fromJson({'vien': 'song'}).vien, 'song');
    expect(NhiemVuLuu.fromJson({'vien': 'rong'}).vien, isNull);
    expect(l.toJson()['vien'], 'chep');
  });
}
