import 'package:flutter_test/flutter_test.dart';
import 'package:hoc_xa_3d/journey/outfit.dart';
import 'package:hoc_xa_3d/journey/progress_store.dart';
import 'package:hoc_xa_3d/journey/wallet.dart';
import 'package:hoc_xa_3d/scene/outfit_event.dart';
import 'package:shared_preferences/shared_preferences.dart';

/// Cùng ví dụ sổ `docs/testing/quy_tac/TP.md` như `web/src/zones/trangPhuc.test.ts`.
OutfitState done(OutfitResult r) => (r as OutfitDone).outfit;

void main() {
  setUp(() => SharedPreferences.setMockInitialValues({}));

  test('R-TP-1: danh mục 7 vị trí, 3 bộ bán + Bộ nhập môn, giá theo sổ', () {
    expect(outfitSlots, ['dau', 'mat', 'co', 'tay', 'than', 'chan', 'trang-tri']);
    expect([for (final b in outfitSets) b.id], ['nhap-mon', 'thu-sinh', 'nong-gia', 'du-xuan']);
    int total(String set) => outfitItems.where((i) => i.set == set).fold(0, (a, i) => a + i.price);
    expect((total('thu-sinh'), total('nong-gia'), total('du-xuan')), (380, 280, 190));
    for (final b in outfitSets) {
      expect(b.items.every((id) => outfitItem(id)?.set == b.id), isTrue);
    }
  });

  group('mua (R-TP-2)', () {
    test('R-TP-2: có 200 mua Áo giao lĩnh → còn 20, vào đã có, không tự mặc; mua lại → owned', () {
      final r = buyOutfit(balance: 200, outfit: const OutfitState(), item: 'ao-giao-linh');
      expect((r as OutfitDone).amount, -180);
      expect(r.outfit.owned, ['ao-giao-linh']);
      expect(r.outfit.worn['than'], 'ao-nhap-mon');
      expect(buyOutfit(balance: 20, outfit: r.outfit, item: 'ao-giao-linh'), const OutfitRefused(OutfitError.owned));
    });

    test('R-TP-2: thiếu → short + số thiếu; đồ nhập môn / mã lạ → invalid', () {
      expect(buyOutfit(balance: 50, outfit: const OutfitState(), item: 'giay-vai-den'), const OutfitRefused(OutfitError.short, short: 20));
      expect(buyOutfit(balance: 500, outfit: const OutfitState(), item: 'ao-nhap-mon'), const OutfitRefused(OutfitError.invalid));
      expect(buyOutfit(balance: 500, outfit: const OutfitState(), item: 'ao-la'), const OutfitRefused(OutfitError.invalid));
    });

    test('R-TP-2: kho trừ đúng giá, giữ qua mở lại; thiếu → ví giữ nguyên', () async {
      SharedPreferences.setMockInitialValues({'tien.so-du': 200});
      final store = await ProgressStore.open();
      expect(await store.outfitAct('buy', item: 'ao-giao-linh'), isA<OutfitDone>());
      expect(await store.outfitAct('buy', item: 'giay-vai-den'), const OutfitRefused(OutfitError.short, short: 50));
      final again = await ProgressStore.open();
      expect(again.coins, 20);
      expect(again.outfit.owned, ['ao-giao-linh']);
    });
  });

  group('mặc / cởi (R-TP-3)', () {
    const s = OutfitState(owned: ['ao-giao-linh', 'ao-vai-tho', 'khan-vuong', 'tui-sach']);

    test('R-TP-3: mới cài Thân / Chân = đồ nhập môn, vị trí khác trống', () {
      expect(const OutfitState().worn, {'than': 'ao-nhap-mon', 'chan': 'giay-nhap-mon'});
    });

    test('R-TP-3: mặc thay món cùng vị trí; cởi Thân → áo nhập môn, cởi Đầu → trống', () {
      final a = done(wearOutfit(s, 'ao-giao-linh'));
      expect(a.worn['than'], 'ao-giao-linh');
      final b = done(wearOutfit(a, 'ao-vai-tho'));
      expect(b.worn['than'], 'ao-vai-tho');
      expect(done(takeOffOutfit(b, 'than')).worn['than'], 'ao-nhap-mon');
      final c = done(wearOutfit(b, 'khan-vuong'));
      expect(done(takeOffOutfit(c, 'dau')).worn.containsKey('dau'), isFalse);
      expect(takeOffOutfit(c, 'canh'), const OutfitRefused(OutfitError.invalid));
    });

    test('R-TP-3: chưa có → not-owned; mã lạ → invalid', () {
      expect(wearOutfit(s, 'non-la'), const OutfitRefused(OutfitError.notOwned));
      expect(wearOutfit(s, 'ao-la'), const OutfitRefused(OutfitError.invalid));
    });

    test('R-TP-3: Cả bộ = mặc mọi món đã có của bộ, vị trí khác giữ; bộ chưa có món → not-owned', () {
      final t = done(wearOutfitSet(done(wearOutfit(s, 'ao-vai-tho')), 'thu-sinh'));
      expect(t.worn, {'dau': 'khan-vuong', 'than': 'ao-giao-linh', 'chan': 'giay-nhap-mon', 'trang-tri': 'tui-sach'});
      expect(done(wearOutfitSet(t, 'nhap-mon')).worn['than'], 'ao-nhap-mon');
      expect(wearOutfitSet(s, 'du-xuan'), const OutfitRefused(OutfitError.notOwned));
      expect(wearOutfitSet(s, 'bo-la'), const OutfitRefused(OutfitError.invalid));
    });
  });

  group('lưu đồ đang mặc (R-TP-6)', () {
    test('R-TP-6: mặc Áo giao lĩnh + Quạt tròn → mở lại vẫn thế', () async {
      SharedPreferences.setMockInitialValues({'tien.so-du': 300});
      final store = await ProgressStore.open();
      await store.outfitAct('buy', item: 'ao-giao-linh');
      await store.outfitAct('buy', item: 'quat-tron');
      await store.outfitAct('wear', item: 'ao-giao-linh');
      await store.outfitAct('wear', item: 'quat-tron');
      expect(await store.outfitAct('fly'), const OutfitRefused(OutfitError.bad));
      final again = await ProgressStore.open();
      expect(again.outfit.worn, {'tay': 'quat-tron', 'than': 'ao-giao-linh', 'chan': 'giay-nhap-mon'});
      expect(again.coins, 50);
    });

    test('R-TP-6: kho hỏng / món lạ / chưa có / sai vị trí → bỏ; Thân trống → áo nhập môn', () async {
      SharedPreferences.setMockInitialValues({
        'phuc.co': '["khan-vuong","ao-la","khan-vuong","ao-nhap-mon"]',
        'phuc.mac': '{"than":"ao-la","dau":"khan-vuong","chan":"khan-vuong","co":"khan-lua"}',
      });
      final store = await ProgressStore.open();
      expect(store.outfit.owned, ['khan-vuong']);
      expect(store.outfit.worn, {'dau': 'khan-vuong', 'than': 'ao-nhap-mon', 'chan': 'giay-nhap-mon'});
      SharedPreferences.setMockInitialValues({'phuc.co': '{hỏng', 'phuc.mac': '3'});
      expect((await ProgressStore.open()).outfit.worn, OutfitState.defaultWorn);
    });

    test('R-TP-6: getOutfit / outfitAct — dạng hai phía (docs/bridge.md)', () {
      expect(isGetOutfit([
        {'type': 'getOutfit', 'payload': <String, Object?>{}},
      ]), isTrue);
      expect(outfitReply(const OutfitState(owned: ['non-la']), 70), {
        'outfit': {
          'co': ['non-la'],
          'mac': {'than': 'ao-nhap-mon', 'chan': 'giay-nhap-mon'},
        },
        'balance': 70,
      });
      final a = outfitActArgs([
        {
          'type': 'outfitAct',
          'payload': {'act': 'set', 'bo': 'thu-sinh'},
        },
      ])!;
      expect((a.act, a.item, a.slot, a.set), ('set', null, null, 'thu-sinh'));
      expect(outfitActArgs([
        {'type': 'outfitAct', 'payload': <String, Object?>{}},
      ]), isNull);
      expect(outfitActReply(const OutfitRefused(OutfitError.short, short: 20), 50), {'ok': false, 'reason': 'short', 'short': 20, 'balance': 50});
      expect(outfitActReply(const OutfitRefused(OutfitError.notOwned), 50), {'ok': false, 'reason': 'not-owned', 'balance': 50});
      expect(outfitActReply(OutfitDone(const OutfitState(owned: ['non-la']), amount: -70), 0)['amount'], -70);
    });
  });
}
