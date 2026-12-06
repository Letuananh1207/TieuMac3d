import 'package:flutter_test/flutter_test.dart';
import 'package:hoc_xa_3d/journey/diem_tro.dart';
import 'package:hoc_xa_3d/journey/wallet.dart';
import 'package:hoc_xa_3d/scene/shop_event.dart';

void main() {
  // dạng JS gửi (docs/bridge.md `shopAct`, web/src/bridge/flutterBridge.ts) — sách Tạp hoá V-343
  Map<String, Object?> shopAct(Map<String, Object?> p) => {'type': 'shopAct', 'payload': p};

  test('R-TIEN-4: shopAct — đọc mã + giá; sai dạng / loại khác → null', () {
    expect(shopActArgs([shopAct({'act': 'buy', 'item': 'mai', 'price': 60})]), (act: 'buy', item: 'mai', price: 60));
    expect(shopActArgs([shopAct({'act': 'buy', 'item': 'mai'})]), isNull);
    expect(shopActArgs([{'type': 'openShop', 'payload': {'items': []}}]), isNull); // trang cũ: openShop đã bỏ
    expect(shopActArgs([]), isNull);
  });

  test('R-TIEN-4: shopAct — có 200 mua Mai 60 → còn 140, Mai 1 cái, tiền đổi −60; có 40 mua Tùng 80 → thiếu 40', () {
    final ok = buyDecor(balance: 200, owned: const {}, item: 'mai', price: 60);
    expect(shopActReply(ok, balanceBefore: 200), {'ok': true, 'balance': 140, 'owned': {'mai': 1}, 'amount': -60});
    final no = buyDecor(balance: 40, owned: const {}, item: 'tung', price: 80);
    expect(shopActReply(no, balanceBefore: 40), {'ok': false, 'reason': 'short', 'short': 40, 'balance': 40});
    expect(shopActReply(buyDecor(balance: 40, owned: const {}, item: '', price: 80), balanceBefore: 40), {'ok': false, 'reason': 'invalid', 'balance': 40});
    expect(shopActBad(7), {'ok': false, 'reason': 'bad', 'balance': 7});
  });

  test('R-DIEM-2: earnGame — đọc trò + kết quả; trả điểm vừa cộng, quỹ, hôm nay, đủ trần, đơn vị', () {
    expect(earnGameArgs([{'type': 'earnGame', 'payload': {'game': 'co', 'outcome': 'thang'}}]), (game: 'co', outcome: 'thang'));
    expect(earnGameArgs([{'type': 'earnGame', 'payload': {'game': 3}}]), isNull);
    expect(earnGameArgs([{'type': 'openShop', 'payload': {}}]), isNull);
    expect(earnGameReply('co', (luu: DiemLuu.empty, diem: 3, tong: 128, homNay: 15, du: false)), {
      'game': 'co',
      'don': 'Quân cờ',
      'diem': 3,
      'tong': 128,
      'homNay': 15,
      'du': false,
    });
    // R-CAM-4: đọc mã bài (chỉ để ghi)
    expect(earnGameSong([{'type': 'earnGame', 'payload': {'game': 'dan-cam', 'outcome': 'thang', 'song': 'suoi-truc'}}]), 'suoi-truc');
    expect(earnGameSong([{'type': 'earnGame', 'payload': {'game': 'co', 'outcome': 'thang'}}]), isNull);
  });
}
