/// Điểm trò chơi riêng từng trò + đổi quà (R-DIEM-1…6, V-265): danh mục trò + **tên đơn vị điểm** (một chỗ), bảng điểm, trần
/// 30 / trò / ngày giờ VN, danh mục quà, đổi quà. **Một nguồn luật** (docs/bridge.md `earnGame`, `troAct`, `getDiem`, `doiQua`);
/// trang chép ở `web/src/zones/diemTro.ts` cho ví thử — đổi luật sửa cả hai, test hai phía cùng ví dụ sổ. Thuần Dart, không lưu
/// (lưu: `progress_store.dart`, khoá `diem.tro`). Trò **không** cho Văn tiền (R-TIEN-3 đã bỏ).
library;

/// Một trò có quỹ điểm: [ten] tên trò, [don] tên đơn vị điểm (người dùng 2026-11-24 — `docs/tham_khao/moly/diem-tro-choi.md`).
typedef TroDiem = ({String ten, String don});

/// Mã trò → tên trò + đơn vị (R-DIEM-1). Trò mới thêm một dòng ở đây + `DIEM_TRO` của trang.
const diemTro = <String, TroDiem>{
  'co': (ten: 'Cờ caro', don: 'Quân cờ'),
  'dan-cam': (ten: 'Đàn cầm', don: 'Nốt nhạc'),
  'cau-ca': (ten: 'Câu chữ ghép từ', don: 'Vảy cá'),
  'dua-ca': (ten: 'Cua về vỏ', don: 'Bọt biển'),
  'xau-chuoi': (ten: 'Dây ngọc thành câu', don: 'Hạt ngọc'),
  'mo-ngoc': (ten: 'Lặn theo tiếng tù và', don: 'Ngọc trai'),
};

/// Tên đơn vị điểm của trò [game] ("Vảy cá"); lạ → rỗng.
String donDiem(String game) => diemTro[game]?.don ?? '';

/// Mỗi trò nhận tối đa chừng này mỗi ngày giờ VN (R-DIEM-3).
const diemTranNgay = 30;

/// Điểm gốc một ván theo kết quả (R-DIEM-2): Ngũ Tử Kỳ / Đàn cầm thắng 3 · hoà 2 · thua 1; trò / kết quả lạ → 0.
int diemKetQua(String game, String outcome) => game == 'co' || game == 'dan-cam'
    ? switch (outcome) {
        'thang' => 3,
        'hoa' => 2,
        'thua' => 1,
        _ => 0,
      }
    : 0;

/// Điểm gốc một ván trò có sao (R-DIEM-2, R-TRO-7): số sao đạt + 1 mỗi sao mới; thua (0 sao) → 0.
int diemSao(int sao, int saoMoi) => sao <= 0 ? 0 : sao + (saoMoi < 0 ? 0 : saoMoi);

/// Quỹ một trò: [tong] tổng, [homNay] đã nhận ngày [ngay] (mã ngày VN — `vnDay` ở `wallet.dart`).
typedef Quy = ({int tong, int ngay, int homNay});

const Quy quyTrong = (tong: 0, ngay: -1, homNay: 0);

/// Điểm đã lưu: quỹ từng trò + quà một lần đã đổi theo trò.
class DiemLuu {
  const DiemLuu({this.quy = const {}, this.doi = const {}});

  final Map<String, Quy> quy;
  final Map<String, List<String>> doi;

  static const empty = DiemLuu();

  Quy of(String game) => quy[game] ?? quyTrong;

  /// Đã nhận hôm nay [today] (ngày khác → 0).
  int homNay(String game, int today) {
    final q = of(game);
    return q.ngay == today ? q.homNay : 0;
  }

  Map<String, Object?> toJson() => {
        'quy': {for (final e in quy.entries) e.key: {'tong': e.value.tong, 'ngay': e.value.ngay, 'homNay': e.value.homNay}},
        'doi': {for (final e in doi.entries) if (e.value.isNotEmpty) e.key: e.value},
      };

  /// Đọc (JSON đã giải); hỏng / trò lạ / số âm bỏ (R-DIEM-4).
  static DiemLuu fromJson(Object? raw) {
    if (raw is! Map) return empty;
    int so(Object? v, [int lo = 0]) => v is int && v >= lo ? v : lo;
    final quy = <String, Quy>{};
    final q = raw['quy'];
    if (q is Map) {
      for (final e in q.entries) {
        if (!diemTro.containsKey(e.key) || e.value is! Map) continue;
        final m = e.value as Map;
        quy[e.key as String] = (tong: so(m['tong']), ngay: so(m['ngay'], -1), homNay: so(m['homNay']));
      }
    }
    final doi = <String, List<String>>{};
    final d = raw['doi'];
    if (d is Map) {
      for (final e in d.entries) {
        if (!diemTro.containsKey(e.key) || e.value is! List) continue;
        final ids = [for (final x in e.value as List) if (x is String && quaCuaTro(e.key as String, x) != null) x];
        if (ids.isNotEmpty) doi[e.key as String] = ids.toSet().toList();
      }
    }
    return DiemLuu(quy: quy, doi: doi);
  }

  /// Dạng gửi trang (`getDiem` — chỉ ngày hôm nay [today]).
  Map<String, Object?> reply(int today) => {
        'diem': {for (final e in quy.entries) e.key: {'tong': e.value.tong, 'homNay': homNay(e.key, today)}},
        'doi': {for (final e in doi.entries) e.key: e.value},
      };
}

/// Kết quả cộng điểm một ván: [diem] vừa cộng, [du] = hôm nay đủ trần.
typedef DiemCong = ({DiemLuu luu, int diem, int tong, int homNay, bool du});

/// Cộng [goc] điểm gốc cho trò [game] ngày [today] (R-DIEM-3): cắt cho vừa trần 30; trò lạ → 0, không ghi.
DiemCong congDiem(DiemLuu luu, String game, int goc, int today) {
  final q = luu.of(game);
  final da = luu.homNay(game, today);
  if (!diemTro.containsKey(game)) return (luu: luu, diem: 0, tong: 0, homNay: 0, du: false);
  final cho = (diemTranNgay - da).clamp(0, diemTranNgay);
  final diem = goc <= 0 ? 0 : (goc < cho ? goc : cho);
  final du = da + diem >= diemTranNgay;
  if (diem == 0) return (luu: luu, diem: 0, tong: q.tong, homNay: da, du: du);
  final moi = (tong: q.tong + diem, ngay: today, homNay: da + diem);
  return (luu: DiemLuu(quy: {...luu.quy, game: moi}, doi: luu.doi), diem: diem, tong: moi.tong, homNay: moi.homNay, du: du);
}

/// Dạng gửi trang của một lần cộng (`earnGame`, `troAct` — docs/bridge.md).
Map<String, Object?> diemCongJson(String game, DiemCong c) =>
    {'game': game, 'don': donDiem(game), 'diem': c.diem, 'tong': c.tong, 'homNay': c.homNay, 'du': c.du};

/// Loại quà (R-DIEM-6) — chuỗi cầu nối.
enum QuaLoai {
  trangPhuc('trang-phuc'),
  trongNha('trong-nha'),
  vuon('vuon'),
  vatNuoi('vat-nuoi');

  const QuaLoai(this.wire);
  final String wire;
}

/// Một món quà của trò [game]: [id] = mã món trong kho đích (trang phục / đồ trang trí / vật nuôi), [gia] bằng đơn vị của trò.
typedef Qua = ({String game, String id, String ten, QuaLoai loai, int gia});

/// Bảng quà (R-DIEM-6). Đợt 1: hai món có sẵn của Câu cá; đợt 2 (V-286, concept 2026-12-03.2): 15 đồ trang trí (mã = mã vật trong
/// `web/src/zones/decor.ts`). Trang phục (7 món) thêm khi có model (V-287). Trùng `QUA_DIEM` của trang.
const quaDiem = <Qua>[
  (game: 'cau-ca', id: 'ca-chep-giong', ten: 'Cá chép giống', loai: QuaLoai.vatNuoi, gia: 15),
  (game: 'cau-ca', id: 'ca-vang-giong', ten: 'Cá vàng giống', loai: QuaLoai.vatNuoi, gia: 25),
  (game: 'cau-ca', id: 'den-ca-chep', ten: 'Đèn cá chép', loai: QuaLoai.vuon, gia: 90),
  (game: 'dua-ca', id: 'co-lenh', ten: 'Cờ lệnh cam', loai: QuaLoai.vuon, gia: 40),
  (game: 'dua-ca', id: 'trong-cua', ten: 'Trống cua đỏ', loai: QuaLoai.trongNha, gia: 70),
  (game: 'dua-ca', id: 'be-ca-tron', ten: 'Bể cá tròn', loai: QuaLoai.trongNha, gia: 140),
  (game: 'dua-ca', id: 'non-bo-san-ho', ten: 'Hòn non bộ san hô', loai: QuaLoai.vuon, gia: 200),
  (game: 'xau-chuoi', id: 'den-ngoc', ten: 'Đèn ngọc xà cừ', loai: QuaLoai.trongNha, gia: 120),
  (game: 'xau-chuoi', id: 'ruong-xa-cu', ten: 'Rương xà cừ', loai: QuaLoai.trongNha, gia: 180),
  (game: 'mo-ngoc', id: 'den-vo-so', ten: 'Đèn vỏ sò', loai: QuaLoai.vuon, gia: 80),
  (game: 'mo-ngoc', id: 'vo-trai-lon', ten: 'Vỏ trai khổng lồ có ngọc', loai: QuaLoai.vuon, gia: 200),
  (game: 'co', id: 'hop-quan-co', ten: 'Hộp quân cờ trúc', loai: QuaLoai.trongNha, gia: 40),
  (game: 'co', id: 'tranh-danh-co', ten: 'Tranh hai lão đánh cờ', loai: QuaLoai.trongNha, gia: 80),
  (game: 'co', id: 'ban-co-go', ten: 'Bàn cờ gỗ có đệm', loai: QuaLoai.trongNha, gia: 130),
  (game: 'co', id: 'ban-co-da', ten: 'Bàn cờ đá dưới tùng', loai: QuaLoai.vuon, gia: 220),
  (game: 'dan-cam', id: 'chuong-gio', ten: 'Chuông gió trúc', loai: QuaLoai.vuon, gia: 50),
  (game: 'dan-cam', id: 'co-cam', ten: 'Cổ cầm trên án', loai: QuaLoai.trongNha, gia: 180),
];

/// Quà [id] của trò [game]; không có / không thuộc trò → `null`.
Qua? quaCuaTro(String game, String id) {
  for (final q in quaDiem) {
    if (q.game == game && q.id == id) return q;
  }
  return null;
}

/// Trang phục đổi một lần; đồ trang trí + vật nuôi đổi nhiều lần (R-DIEM-6).
bool motLan(Qua q) => q.loai == QuaLoai.trangPhuc;

sealed class DoiKetQua {
  const DoiKetQua();
}

/// Đổi được: điểm mới + món vào kho ([qua] — nơi gọi cộng vào đúng kho theo [Qua.loai]).
class DoiDuoc extends DoiKetQua {
  const DoiDuoc(this.luu, this.qua, this.tong);

  final DiemLuu luu;
  final Qua qua;
  final int tong;
}

class DoiTuChoi extends DoiKetQua {
  const DoiTuChoi(this.reason, {this.thieu = 0, this.tong = 0});

  /// `thieu` · `da-doi` · `bad`
  final String reason;
  final int thieu;
  final int tong;

  @override
  bool operator ==(Object other) => other is DoiTuChoi && other.reason == reason && other.thieu == thieu && other.tong == tong;

  @override
  int get hashCode => Object.hash(reason, thieu, tong);

  @override
  String toString() => 'DoiTuChoi($reason, $thieu, $tong)';
}

/// Đổi quà [id] bằng điểm của trò [game] (R-DIEM-6); [daCo] = trang phục đã có sẵn (mua ở Tiệm May) → `da-doi`.
DoiKetQua doiQua(DiemLuu luu, String game, String id, {bool daCo = false}) {
  final q = quaCuaTro(game, id);
  final tong = luu.of(game).tong;
  if (q == null) return DoiTuChoi('bad', tong: tong);
  if (motLan(q) && (daCo || (luu.doi[game] ?? const []).contains(id))) return DoiTuChoi('da-doi', tong: tong);
  if (tong < q.gia) return DoiTuChoi('thieu', thieu: q.gia - tong, tong: tong);
  final cu = luu.of(game);
  final doi = motLan(q) ? {...luu.doi, game: [...?luu.doi[game], id]} : luu.doi;
  return DoiDuoc(DiemLuu(quy: {...luu.quy, game: (tong: tong - q.gia, ngay: cu.ngay, homNay: cu.homNay)}, doi: doi), q, tong - q.gia);
}
