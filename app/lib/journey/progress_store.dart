import 'dart:async';
import 'dart:convert';
import 'dart:math';

import 'package:shared_preferences/shared_preferences.dart';

import 'bo_thu.dart';
import 'course.dart' as lop;
import 'diem_tro.dart';
import 'diem_tro.dart' as diem_rules show doiQua;
import 'garden.dart' show Garden, GardenDone, GardenError, GardenRefused, GardenResult;
import 'garden.dart' as vuon;
import 'home.dart';
import 'journey.dart';
import 'mang.dart';
import 'mo_dau.dart';
import 'nhan_vat.dart';
import 'nhiem_vu.dart';
import 'nong.dart';
import 'outfit.dart';
import 'tro.dart';
import 'tu_vat.dart' show TuVatDone, TuVatResult, TuVatState, tuVatPick, tuVatPickAll;
import 'tu_vat.dart' as tu_vat show tuVatAct;
import 'wallet.dart';
import 'wallet.dart' as wallet show buyDecor, buyOutfit;
import 'wallet.dart' as rules show giveAlms;

/// Lưu tiến độ học trên máy (R-HANH-1: giữ qua những lần mở app sau). Dùng `shared_preferences` — kho khoá–giá trị
/// nhỏ của nền tảng (Android SharedPreferences, iOS NSUserDefaults, web localStorage).
/// Kèm bài / từ đã học (R-TU-1; tiến độ bộ thủ bản cũ, lịch ôn, nhiệm vụ hằng ngày, sách mượn cất, không đọc — R-TU-5), nhà của ta (R-NHA-3, R-NHA-4), ví Văn tiền (R-TIEN-1…4), vườn rau
/// (R-VUON-1…9, khoá `vuon.state`), măng Trúc Lâm (R-MANG-1…5, khoá `mang.state`), điểm trò chơi (R-DIEM-4, khoá `diem.tro`), nông trại (R-NONG-1…8, khoá `nong.state`), học từ vật (R-VAT-7, khoá `tu-vat.state`), trang phục (R-TP-2/6, khoá `phuc.*`), giới tính nhân vật
/// (R-NV-1…3, khoá `nv.gioi-tinh`), tên nhân vật (R-NV-5…8, khoá `nv.ten`).
class ProgressStore {
  /// [clock] = đồng hồ (test truyền giờ giả để đi qua nhiều ngày); [random] = số ngẫu nhiên 0…1 (con cá cắn câu — test truyền số cố định).
  ProgressStore(this._prefs, {DateTime Function()? clock, double Function()? random})
      : _clock = clock ?? DateTime.now,
        _random = random ?? Random().nextDouble,
        _lessonDays = _readLessons(_prefs),
        _words = [...?_prefs.getStringList(_wordsKey)],
        // đọc trước `_adoptOwned` (kho tự ghi `nha.so-luong` cả trên máy mới)
        _hadData = _prefs.getKeys().any((k) => k != _genderKey && k != _nameKey && k != _countKey && k != _introKey) {
    _adoptOwned();
    // máy mới: ghi ngay "chưa mở đầu" — lần mở sau (đã có khoá khác) vẫn là người mới tới khi `setIntro` (R-LANG-4)
    if (!_hadData && _prefs.get(_introKey) == null) unawaited(_prefs.setBool(_introKey, false));
  }

  // Tiến độ chữ bản cũ ('hanh-trinh.chu', 'on-tap.lich') và của các luồng học đã bỏ (V-206): lịch ôn
  // 'tu-vung.lich', thưởng ôn 'tu-vung.thuong-on', nhiệm vụ 'nhiem-vu.ngay-xong', thưởng chuỗi 'tien.chuoi-da-thuong', sách mượn
  // 'tang-thu.dang-muon' / 'tang-thu.trang' — **cất**, không đọc, không xoá (R-TU-5).
  /// bài đã học: JSON {mã bài: ngày học} theo thứ tự học
  static const _lessonsKey = 'tu-vung.bai';
  /// từ đã học (mã từ) theo thứ tự học
  static const _wordsKey = 'tu-vung.da-hoc';
  /// bộ thủ đã học (mã bộ — khoá Bộ thủ, R-LOP-6): khoá của bản cũ, **đọc lại** từ V-261 (R-TU-5)
  static const _radicalsKey = 'hanh-trinh.bo-thu';
  static const _homeKey = 'nha.dat';
  static const _ownedKey = 'nha.so-huu';
  static const _countKey = 'nha.so-luong';
  static const _itemsKey = 'nha.do';
  static const _coinsKey = 'tien.so-du';
  static const _almsKey = 'tien.cho-tieu-khat';
  static const _gardenKey = 'vuon.state';
  static const _mangKey = 'mang.state';
  static const _nongKey = 'nong.state';
  static const _troKey = 'tro.sao';
  // Văn tiền trò hôm nay 'tien.tro-ngay' + bài đàn đã thưởng 'tien.dan-cam' (trước V-265) — cất, không đọc (R-DIEM-4).
  static const _diemKey = 'diem.tro';
  // tuyến nhiệm vụ (R-NHIEM-10) — khoá mới; 'nhiem-vu.ngay-xong' của nhiệm vụ hằng ngày cũ vẫn cất, không đọc (R-TU-5)
  static const _nhiemVuKey = 'nhiem-vu.tuyen';
  static const _tuVatKey = 'tu-vat.state';
  /// lớp học (R-LOP-6): cấp đã đăng ký (JSON danh sách) · kết quả thi theo cấp (JSON {cấp: {passDay, best, failDay}})
  static const _courseRegKey = 'lop-hoc.dang-ky';
  static const _courseExamKey = 'lop-hoc.thi';
  /// vòng học (R-VONG-6): bài có dấu ấn (JSON danh sách mã bài) · trò đã chơi theo bài (JSON {mã bài: [mã trò]})
  static const _loopStampKey = 'vong-hoc.dau-an';
  static const _loopGameKey = 'vong-hoc.tro';
  /// trang phục (R-TP-2, R-TP-6): món đã mua (JSON danh sách) · đang mặc (JSON {vị trí: mã})
  static const _outfitOwnedKey = 'phuc.co';
  static const _outfitWornKey = 'phuc.mac';
  /// giới tính nhân vật chính (R-NV-1…3): `'nam'` / `'nu'`; chưa có = chưa chọn
  static const _genderKey = 'nv.gioi-tinh';
  /// tên nhân vật chính (R-NV-5…8): chuỗi đã chuẩn hoá; chưa có = chưa đặt (không tính là dữ liệu cũ — như giới tính)
  static const _nameKey = 'nv.ten';
  // đã mở đầu ở Thôn Hạnh Hoa (R-LANG-3/4, V-335)
  static const _introKey = 'lang.mo-dau';

  final SharedPreferences _prefs;
  final DateTime Function() _clock;
  final double Function() _random;
  final Map<String, int> _lessonDays;
  final List<String> _words;

  /// Máy đã có dữ liệu app lúc mở kho (người chơi cũ — R-NV-3)? Không tính khoá giới tính và `nha.so-luong` (kho tự ghi khi mở).
  final bool _hadData;

  /// Khoản thưởng đã cộng vào ví mà màn Flutter chưa chạy hiệu ứng (R-TIEN-5) — lấy ra bằng [takeRewards].
  final List<Reward> _rewards = [];

  static Future<ProgressStore> open({DateTime Function()? clock, double Function()? random}) async =>
      ProgressStore(await SharedPreferences.getInstance(), clock: clock, random: random);

  Progress get progress => Progress(lessons: _lessonDays.keys.toList(), words: List.unmodifiable(_words));

  /// Giờ máy (theo đồng hồ của kho — test truyền giờ giả).
  DateTime get now => _clock();

  /// Hôm nay (số ngày theo giờ máy).
  int get today => dayOf(_clock());

  static Map<String, int> _readLessons(SharedPreferences p) {
    final raw = p.getString(_lessonsKey);
    if (raw == null) return {};
    try {
      final j = jsonDecode(raw);
      if (j is! Map) return {};
      return {for (final e in j.entries) if (e.key is String && e.value is int) e.key as String: e.value as int};
    } on FormatException {
      return {};
    }
  }

  /// "Đã lĩnh hội" bài [id] (R-HANH-3) với các từ [words] (mã từ, thứ tự trang): bài thành đã học, từ thành từ đã học,
  /// thưởng +10 (R-TIEN-2; [title] cho nhãn). Buổi Bộ thủ (`bo-NN`): [words] = mã bộ → bộ đã học (`hanh-trinh.bo-thu`), không
  /// vào từ đã học / Sổ từ (R-LOP-3).
  /// Bài đã học / mã rỗng / không có từ → không đổi, `false`.
  Future<bool> learnLesson(String id, List<String> words, {String? title}) async {
    if (id.isEmpty || words.isEmpty || _lessonDays.containsKey(id)) return false;
    if (isBoThuLesson(id)) {
      _lessonDays[id] = today;
      await _prefs.setString(_lessonsKey, jsonEncode(_lessonDays));
      await _prefs.setStringList(_radicalsKey, {...radicals, ...words.where((w) => w.isNotEmpty)}.toList());
      await _credit([learnReward(title ?? id, '')]);
      return true;
    }
    final picked = tuVatPickAll(tuVat, words, 'bai'); // trước khi vào từ đã học (sẽ thành nguồn `cu`) — R-VAT-8
    _lessonDays[id] = today;
    for (final w in words) {
      if (w.isEmpty || _words.contains(w)) continue;
      _words.add(w);
    }
    await _prefs.setString(_lessonsKey, jsonEncode(_lessonDays));
    await _prefs.setStringList(_wordsKey, _words);
    await _saveTuVat(picked); // từ của bài vào Sổ từ, không thưởng (R-VAT-8)
    await _credit([learnReward(title ?? id, words.first)]);
    return true;
  }

  /// Bộ thủ đã học (mã bộ, thứ tự học — R-LOP-6).
  List<String> get radicals => [...?_prefs.getStringList(_radicalsKey)];

  /// Buổi đã học của lớp (R-LOP-6): bài đã học + buổi Bộ thủ có mọi bộ đã học (tiến độ bản cũ — không thưởng lại).
  List<String> get courseLessons {
    final l = _lessonDays.keys.toList();
    return [...l, ...boThuLessonsKnown(radicals).where((b) => !_lessonDays.containsKey(b))];
  }

  /// Khoá học ở lớp (R-LOP-6); chưa có / hỏng → chưa đăng ký, chưa thi. Buổi đã học = [courseLessons].
  lop.CourseState get course => lop.CourseState.fromJson(_json(_courseRegKey), _json(_courseExamKey), _json(_loopStampKey), _json(_loopGameKey));

  /// Một thao tác khoá học (docs/bridge.md `courseAct`, R-LOP-2…5) — ngày giờ VN. Buổi mới → như [learnLesson] ([words] = từ
  /// của bài, thiếu → `bad`; [title] = chủ đề); đạt kiểm tra → +50 (R-LOP-5); vòng học: `tro` ([game]) ghi trò đã chơi, `thu-thach`
  /// đạt lần đầu → dấu ấn + 10 (R-VONG-1…3). Làm được → ghi ngay.
  Future<lop.CourseResult> courseAct(String act,
      {int? level, String? lesson, List<String>? words, String? title, int? correct, int? total, bool skip = false, String? game}) async {
    final s = course;
    final r = lop.courseAct(s, courseLessons, act, vnDay(_clock()),
        level: level, lesson: lesson, correct: correct, total: total, skip: skip, game: game, learnCoins: learnCoins);
    if (r is! lop.CourseDone) return r;
    if (r.lesson != null && !await learnLesson(r.lesson!, words ?? const [], title: title)) return const lop.CourseRefused(lop.CourseError.bad);
    await _prefs.setString(_courseRegKey, jsonEncode(r.state.registered));
    await _prefs.setString(_courseExamKey, jsonEncode(r.state.toJson()['exams']));
    await _prefs.setString(_loopStampKey, jsonEncode(r.state.stamps));
    await _prefs.setString(_loopGameKey, jsonEncode(r.state.played));
    if (r.stamp != null && r.amount > 0) await _credit([challengeReward(title ?? r.stamp!, r.amount)]);
    if (r.passed == true && level != null) await _credit([certificateReward(lop.certificateName(level), r.amount)]);
    return r;
  }

  /// Trang phục đã có + đang mặc (R-TP-6); chưa có / hỏng → chỉ đồ nhập môn.
  OutfitState get outfit => OutfitState.fromJson(_json(_outfitOwnedKey), _json(_outfitWornKey));

  /// Một thao tác trang phục (docs/bridge.md `outfitAct`): `buy` ([item] — R-TP-2) · `wear` ([item]) · `off` ([slot]) · `set`
  /// ([set] — R-TP-3); lạ / thiếu tham số → `bad`. Làm được → ghi ngay đồ + số dư.
  Future<OutfitResult> outfitAct(String act, {String? item, String? slot, String? set}) async {
    final s = outfit;
    final OutfitResult r = switch ((act, item, slot, set)) {
      ('buy', final i?, _, _) => wallet.buyOutfit(balance: coins, outfit: s, item: i),
      ('wear', final i?, _, _) => wearOutfit(s, i),
      ('off', _, final sl?, _) => takeOffOutfit(s, sl),
      ('set', _, _, final b?) => wearOutfitSet(s, b),
      _ => const OutfitRefused(OutfitError.bad),
    };
    if (r is OutfitDone) {
      await _prefs.setString(_outfitOwnedKey, jsonEncode(r.outfit.owned));
      await _prefs.setString(_outfitWornKey, jsonEncode(r.outfit.worn));
      if (r.amount != 0) await _prefs.setInt(_coinsKey, coins + r.amount);
    }
    return r;
  }

  /// Giới tính nhân vật chính (R-NV-1, R-NV-3): đã chọn → giới đó; chưa có mà máy đã có dữ liệu (người chơi cũ) → **Nam**, ghi
  /// luôn; máy mới → `null` (màn chọn).
  Gender? get gender {
    final saved = _prefs.get(_genderKey);
    final g = pickGender(saved, hasOldData: _hadData);
    if (g != null && Gender.parse(saved) == null) unawaited(_prefs.setString(_genderKey, g.wire)); // bộ nhớ đệm đổi ngay
    return g;
  }

  /// Chọn giới tính (`setGender` — R-NV-1/2): chỉ ghi khi chưa có; đã có / lạ → từ chối, giữ nguyên.
  Future<GenderResult> setGender(Object? want) async {
    final r = chooseGender(gender, want);
    if (r.error == null) await _prefs.setString(_genderKey, r.gender!.wire);
    return r;
  }

  /// Tên nhân vật chính (R-NV-7/8): đã đặt và còn hợp lệ → tên đó; chưa có / không còn hợp lệ → `null` (bước Đặt tên).
  String? get name => pickName(_prefs.get(_nameKey));

  /// Đặt / đổi tên (`setName` — R-NV-5/6/8): hợp lệ → ghi ngay (đổi không giới hạn — offline); lỗi → từ chối, giữ tên cũ.
  Future<NameResult> setName(Object? want) async {
    final r = chooseName(name, want);
    if (r.error == null) await _prefs.setString(_nameKey, r.name!);
    return r;
  }

  /// Đã mở đầu ở Thôn Hạnh Hoa chưa (R-LANG-4): đã lưu → giữ; chưa có mà máy đã có dữ liệu (người chơi cũ) → `true`, ghi luôn;
  /// máy mới → `false`.
  bool get intro {
    final saved = _prefs.get(_introKey);
    final v = pickIntro(saved, hasOldData: _hadData);
    if (saved is! bool) unawaited(_prefs.setBool(_introKey, v));
    return v;
  }

  /// Ghi **đã mở đầu** (`setIntro` — R-LANG-3/4); gọi lại khi đã có vẫn `true`.
  Future<bool> setIntro() async {
    await _prefs.setBool(_introKey, true);
    return true;
  }

  /// Số dư Văn tiền (R-TIEN-1): mới cài / bản cũ → 0; không bao giờ âm.
  int get coins {
    final v = _prefs.get(_coinsKey);
    return v is int && v > 0 ? v : 0;
  }

  /// Lấy (và xoá khỏi hàng) các khoản thưởng chưa chạy hiệu ứng, theo thứ tự cộng (R-TIEN-5).
  List<Reward> takeRewards() {
    final out = List<Reward>.of(_rewards);
    _rewards.clear();
    return out;
  }

  Future<void> _credit(List<Reward> rewards) async {
    final sum = rewards.fold(0, (a, r) => a + r.amount);
    _rewards.addAll(rewards);
    if (sum > 0) await _prefs.setInt(_coinsKey, coins + sum);
  }

  /// Điểm trò chơi (R-DIEM-1/4, khoá `diem.tro`); chưa có / hỏng → 0 mọi quỹ.
  DiemLuu get diem => DiemLuu.fromJson(_json(_diemKey));

  /// Tuyến nhiệm vụ đã lưu (R-NHIEM-10, khoá `nhiem-vu.tuyen`); chưa có / hỏng → như mới.
  NhiemVuLuu get nhiemVu => NhiemVuLuu.fromJson(_json(_nhiemVuKey));

  /// Áp thao tác `nhiemVuAct` (docs/bridge.md) rồi ghi ngay.
  Future<NvKetQua> nhiemVuAct(Map<String, Object?> a) async {
    final r = apNv(nhiemVu, a, vnDay(_clock()));
    if (r is NvGhi) await _prefs.setString(_nhiemVuKey, jsonEncode(r.luu.toJson()));
    return r;
  }

  /// Trả lời `getDiem` (docs/bridge.md): quỹ từng trò, đã nhận hôm nay theo ngày giờ VN.
  Map<String, Object?> get diemReply => diem.reply(vnDay(_clock()));

  Future<DiemCong> _cong(String game, int goc) async {
    final c = congDiem(diem, game, goc, vnDay(_clock()));
    if (c.diem > 0) await _prefs.setString(_diemKey, jsonEncode(c.luu.toJson()));
    return c;
  }

  /// Hết một ván cờ / một bài Đàn cầm (docs/bridge.md `earnGame`, R-DIEM-2/3): điểm của trò theo kết quả, trần 30 / trò / ngày
  /// giờ VN, ghi ngay. Không cộng Văn tiền (R-TIEN-3 đã bỏ). [song] (Đàn cầm) chỉ để ghi — không còn giới hạn theo bài.
  Future<DiemCong> earnGame(String game, String outcome, {String? song}) => _cong(game, diemKetQua(game, outcome));

  /// Tiến độ trò từ vựng (R-TRO-8, khoá `tro.sao`); chưa có / hỏng → rỗng.
  TroLuu get tro {
    final raw = _prefs.getString(_troKey);
    if (raw == null) return {};
    try {
      return parseTroLuu(jsonDecode(raw));
    } on FormatException {
      return {};
    }
  }

  /// Hết một ván trò từ vựng (docs/bridge.md `troAct`, R-TRO-7/8): ghi sao cao nhất + từ sai, điểm của trò = sao đạt + 1 mỗi
  /// sao mới trong trần 30 / ngày (R-DIEM-2/3), ghi ngay. Màn chưa mở / sai dạng → không ghi, [diem] `null`.
  Future<({TroKetQua result, DiemCong? diem})> troAct(TroVan v) async {
    final r = ketThucVan(tro, v);
    if (r is! TroGhi) return (result: r, diem: null);
    await _prefs.setString(_troKey, jsonEncode(troLuuJson(r.luu)));
    return (result: r, diem: await _cong(v.game, diemSao(v.sao, r.saoMoi)));
  }

  /// Đổi quà [qua] bằng điểm của trò [game] (docs/bridge.md `doiQua`, R-DIEM-6): được → trừ điểm, quà vào kho có sẵn (trang phục
  /// → đồ đã có, đồ trang trí → túi +1, vật nuôi → Kho nông trại), ghi ngay.
  Future<DoiKetQua> doiQua(String game, String qua) async {
    final q = quaCuaTro(game, qua);
    final r = diem_rules.doiQua(diem, game, qua, daCo: q != null && q.loai == QuaLoai.trangPhuc && outfit.owns(qua));
    if (r is! DoiDuoc) return r;
    switch (r.qua.loai) {
      case QuaLoai.trangPhuc:
        final o = outfit;
        await _prefs.setString(_outfitOwnedKey, jsonEncode([...o.owned, qua]));
      case QuaLoai.trongNha || QuaLoai.vuon:
        final certs = lop.certificateDecorCounts(course);
        final owned = {...ownedDecor}..removeWhere((k, _) => certs.containsKey(k));
        await _prefs.setString(_countKey, jsonEncode({...owned, qua: (owned[qua] ?? 0) + 1}));
      case QuaLoai.vatNuoi:
        final n = nong;
        await _prefs.setString(_nongKey, jsonEncode(n.copyWith(nuoi: {...n.nuoi, qua: (n.nuoi[qua] ?? 0) + 1}).toJson()));
    }
    await _prefs.setString(_diemKey, jsonEncode(r.luu.toJson()));
    return r;
  }

  /// Măng của người chơi (R-MANG-1…5), đã chuyển sang hôm nay (giờ VN); chưa có / hỏng → túi trống.
  MangState get mang {
    final day = vnDay(_clock());
    final raw = _prefs.getString(_mangKey);
    if (raw == null) return MangState.fresh(day);
    try {
      return MangState.fromJson(jsonDecode(raw)).on(day);
    } on FormatException {
      return MangState.fresh(day);
    }
  }

  /// Một thao tác măng (docs/bridge.md `mangAct`): `pick` (hái [id]; măng to → 2) · `sell` ([kind], `null` =
  /// bán hết). Làm được → ghi ngay măng + số dư.
  Future<MangResult> mangAct(String act, {String? id, String? kind}) async {
    final s = mang;
    final MangResult r = switch ((act, id)) {
      ('pick', final i?) => pickMang(s, i, _clock()),
      ('sell', _) => sellMang(s, kind),
      _ => const MangRefused(MangError.bad),
    };
    if (r is MangDone) {
      await _prefs.setString(_mangKey, jsonEncode(r.mang.toJson()));
      if (r.amount != 0) await _prefs.setInt(_coinsKey, coins + r.amount);
    }
    return r;
  }

  /// Học từ vật (R-VAT-7): từ đã nhặt / nói được; chưa có / hỏng → trống. Từ **đã học**
  /// (lịch ôn) luôn có trong từ đã nhặt — bản trước V-161 gộp vào ở đây, nguồn `cu`, không thưởng (R-VAT-8); ghi ở lần ghi kế.
  TuVatState get tuVat {
    final raw = _prefs.getString(_tuVatKey);
    var s = const TuVatState();
    if (raw != null) {
      try {
        s = TuVatState.fromJson(jsonDecode(raw));
      } on FormatException {
        s = const TuVatState();
      }
    }
    return tuVatPickAll(s, _words, 'cu');
  }

  /// Nhặt từ [id] vào Sổ từ bằng đường [source] (`sach` đọc trang sổ, `on` ôn đúng… — R-VAT-8): đã nhặt → không đổi; không thưởng.
  Future<void> pickWord(String id, String source) async {
    final p = tuVatPick(tuVat, id, source);
    if (p.isNew) await _saveTuVat(p.state);
  }

  Future<void> _saveTuVat(TuVatState s) => _prefs.setString(_tuVatKey, jsonEncode(s.toJson()));

  /// Một thao tác học từ vật (docs/bridge.md `tuVatAct`, R-VAT-3/4). Làm được → ghi ngay trạng thái + số dư.
  Future<TuVatResult> tuVatAct(String act, {String? id}) async {
    final r = tu_vat.tuVatAct(tuVat, act, id: id);
    if (r is TuVatDone) {
      await _saveTuVat(r.state);
      if (r.amount != 0) await _prefs.setInt(_coinsKey, coins + r.amount);
    }
    return r;
  }

  /// Đã cho Tiểu Líu Lo (R-NPC-6, R-TIEN-8): ngày VN lần cho gần nhất + số lần; chưa có / hỏng → chưa cho lần nào.
  AlmsRecord get alms {
    final raw = _prefs.getString(_almsKey);
    if (raw == null) return noAlms;
    try {
      final j = jsonDecode(raw);
      if (j is Map && j['lastDay'] is int && j['count'] is int && (j['count'] as int) >= 0) {
        return (lastDay: j['lastDay'] as int, count: j['count'] as int);
      }
    } on FormatException {
      return noAlms;
    }
    return noAlms;
  }

  /// Cho Tiểu Líu Lo 5 văn (docs/bridge.md `giveAlms`, R-TIEN-8): mỗi ngày giờ VN một lần, ví ≥ 5 → trừ + ghi ngay.
  Future<({bool ok, String? reason, int balance, AlmsRecord alms})> giveAlms() async {
    final day = vnDay(_clock());
    final err = almsRefusal(coins, alms, day);
    if (err != null) return (ok: false, reason: err.name, balance: coins, alms: alms);
    final r = rules.giveAlms(coins, alms, day)!;
    await _prefs.setInt(_coinsKey, r.balance);
    await _prefs.setString(_almsKey, jsonEncode({'lastDay': r.alms.lastDay, 'count': r.alms.count}));
    return (ok: true, reason: null, balance: r.balance, alms: r.alms);
  }

  /// Vườn rau đã lưu (R-VUON-1…9); chưa có / hỏng → vườn mới (6 luống trống, túi 3 hạt Cải ngọt).
  Garden get garden {
    final raw = _prefs.getString(_gardenKey);
    if (raw == null) return Garden.fresh();
    try {
      return Garden.fromJson(jsonDecode(raw));
    } on FormatException {
      return Garden.fresh();
    }
  }

  /// Một thao tác ở vườn (docs/bridge.md `gardenAct`): tính theo `garden.dart`, làm được → ghi ngay vườn + số dư.
  /// [act] = `sow` | `water` | `harvest` | `bug` | `weed` | `fert` | `sell` | `buy` (hạt: [crop]; phân: [item] `phan`);
  /// lạ / thiếu tham số → `bad`.
  /// [sellCount] = số cái khi bán một loại (`null` = hết loại đó — V-121).
  Future<GardenResult> gardenAct(String act, {String? plot, String? crop, String? item, int count = 1, int? sellCount}) async {
    final g = garden;
    final now = _clock().millisecondsSinceEpoch;
    final GardenResult r = switch ((act, plot, crop)) {
      ('sow', final p?, final c?) => vuon.sow(g, p, c, now),
      ('water', final p?, _) => vuon.water(g, p, now),
      ('harvest', final p?, _) => vuon.harvest(g, p, now),
      ('bug', final p?, _) => vuon.catchBug(g, p, now),
      ('weed', final p?, _) => vuon.pullWeed(g, p, now),
      ('fert', final p?, _) => vuon.fertilize(g, p, now),
      ('sell', _, _) => vuon.sell(g, crop, vnDay(_clock()), count: sellCount),
      ('buy', _, _) when item == vuon.fertItem => vuon.buyFert(g, coins, count: count),
      ('buy', _, final c?) => vuon.buySeed(g, c, coins, count: count),
      _ => const GardenRefused(GardenError.bad),
    };
    if (r is GardenDone) {
      await _prefs.setString(_gardenKey, jsonEncode(r.garden.toJson()));
      if (r.amount != 0) await _prefs.setInt(_coinsKey, coins + r.amount);
      if (act == 'weed') await addHayFromWeed(); // nhổ cỏ → +1 Cỏ khô (R-NONG-5)
    }
    return r;
  }

  /// Nông trại đã lưu (R-NONG-1…15), **tính tới giờ máy** (con hết no ăn từ thùng, tiến độ — R-NONG-15) và ghi lại ngay; chưa có /
  /// hỏng → trống. Chưa có ao (người mới / bản cũ) → ao trống (R-NONG-10); không có vật nuôi tặng sẵn (L-32).
  NongState get nong {
    final j = _json(_nongKey);
    final now = _clock().millisecondsSinceEpoch;
    final s = settleNong(withStarterPond(j == null ? NongState.fresh : NongState.fromJson(j), now), now);
    unawaited(_prefs.setString(_nongKey, jsonEncode(s.toJson()))); // bộ nhớ đệm prefs đổi ngay, ghi đĩa sau
    return s;
  }

  /// +1 Cỏ khô (nhổ cỏ — R-NONG-5); trả số Cỏ khô mới.
  Future<int> addHayFromWeed() async {
    final s = addHay(nong, 1);
    await _prefs.setString(_nongKey, jsonEncode(s.toJson()));
    return s.kho[hayItem] ?? 0;
  }

  /// Một thao tác nông trại (docs/bridge.md `nongAct`): `do` ([item] món, [count] — đổ vào thùng) · `take` ([pen]) · `fish` · `cam` / `mo` (cấm / mở câu — R-NONG-16) · `sow` / `pick`
  /// ([vine]) · `sell` ([item], `null` = bán hết) · `buy` ([item] vật nuôi / thức ăn cá, [count]) · `tha` ([item] vật nuôi trong kho).
  /// Làm được → ghi ngay nông trại
  /// (+ vườn khi đổ Thóc) + số dư.
  Future<NongResult> nongAct(String act, {String? pen, String? vine, String? item, int? count}) async {
    final s = nong;
    final now = _clock();
    final ms = now.millisecondsSinceEpoch;
    final NongResult r = switch ((act, pen, vine)) {
      ('do', _, _) when item != null => dropFeed(s, garden, item, count ?? 1, ms),
      ('take', final p?, _) => takePen(s, p, ms),
      ('fish', _, _) => catchFish(s, ms, _random()),
      ('cam' || 'mo', _, _) => setPondLock(s, act == 'cam'),
      ('buy', _, _) when item != null => buyNong(s, item, coins, count: count ?? 1),
      ('tha', _, _) when item != null => releaseAnimal(s, item, ms),
      ('sow', _, final v?) => sowVine(s, v, ms),
      ('pick', _, final v?) => pickVine(s, v, ms),
      ('sell', _, _) => sellNong(s, item, count: count),
      _ => const NongRefused(NongError.bad),
    };
    if (r is NongDone) {
      await _prefs.setString(_nongKey, jsonEncode(r.nong.toJson()));
      if (r.garden != null) await _prefs.setString(_gardenKey, jsonEncode(r.garden!.toJson()));
      if (r.amount != 0) await _prefs.setInt(_coinsKey, coins + r.amount);
    }
    return r;
  }

  /// Mua [count] hạt [crop] (× 1 · × 5 · × 10) ở Tạp hoá (R-VUON-9) — dạng kết quả như mua đồ để màn Tạp hoá dùng chung.
  Future<BuyResult> buySeed(String crop, {int count = 1}) async {
    final r = await gardenAct('buy', crop: crop, count: count);
    return switch (r) {
      GardenDone() => Bought(coins, ownedDecor),
      GardenRefused(error: GardenError.short, :final short) => BuyRefused(BuyError.short, short: short),
      GardenRefused() => const BuyRefused(BuyError.invalid),
    };
  }

  /// Mua [count] bao phân bón (× 1 · × 5 · × 10) ở Tạp hoá (R-VUON-12) — dạng kết quả như mua hạt.
  Future<BuyResult> buyFert({int count = 1}) async {
    final r = await gardenAct('buy', item: vuon.fertItem, count: count);
    return switch (r) {
      GardenDone() => Bought(coins, ownedDecor),
      GardenRefused(error: GardenError.short, :final short) => BuyRefused(BuyError.short, short: short),
      GardenRefused() => const BuyRefused(BuyError.invalid),
    };
  }

  /// Số cái sở hữu mỗi vật trang trí (R-NHA-4 — đang đặt + trong túi) + chứng chỉ lớp học đã đạt (1 cái mỗi cấp — R-LOP-5,
  /// tính từ khoá học, không lưu riêng).
  Map<String, int> get ownedDecor {
    final j = _json(_countKey);
    final bought = j is! Map
        ? <String, int>{}
        : {for (final e in j.entries) if (e.key is String && e.value is int && (e.value as int) > 0) e.key as String: e.value as int};
    return {...bought, ...lop.certificateDecorCounts(course)};
  }

  /// Mua 1 cái [item] giá [price] ở Tạp hoá (R-TIEN-4): đủ tiền → trừ ví + số cái + 1 (giữ qua tắt app).
  Future<BuyResult> buyDecor(String item, int price) async {
    final r = wallet.buyDecor(balance: coins, owned: ownedDecor, item: item, price: price);
    if (r is Bought) {
      await _prefs.setInt(_coinsKey, r.balance);
      final certs = lop.certificateDecorCounts(course);
      await _prefs.setString(_countKey, jsonEncode({...r.owned}..removeWhere((k, _) => certs.containsKey(k)))); // chứng chỉ tính từ khoá học
    }
    return r;
  }

  /// Chưa có khoá số cái (mới cài, bản có ô, bản trước Văn tiền — R-NHA-4, V-69): chuyển từ `nha.so-huu` + ô cũ rồi xoá
  /// `nha.so-huu`. Chỗ đặt ô cũ (`nha.dat`) giữ tới khi trang gửi `setHome` (trang chuyển ô → món — R-NHA-3).
  void _adoptOwned() {
    if (_prefs.getString(_countKey) != null) return;
    _prefs.setString(_countKey, jsonEncode(migrateOwnedCounts(_prefs.getStringList(_ownedKey), homePlaced.values)));
    _prefs.remove(_ownedKey);
  }

  /// Dữ liệu ô cũ (trước V-69): mã ô → mã vật; chỉ còn khi trang chưa gửi `setHome` lần nào (R-NHA-3 — trang chuyển).
  Map<String, String> get homePlaced {
    final j = _json(_homeKey);
    if (j is! Map) return {};
    return {for (final e in j.entries) if (e.key is String && e.value is String) e.key as String: e.value as String};
  }

  /// Món đang đặt ở mọi nơi trong nhà (R-NHA-3); món hỏng bỏ qua.
  List<PlacedDecor> get homeItems {
    final j = _json(_itemsKey);
    return j is List ? [for (final e in j) ?PlacedDecor.fromJson(e)] : [];
  }

  /// Đã có danh sách món (đã lên bản trang trí tự do) chưa.
  bool get hasHomeItems => _prefs.getString(_itemsKey) != null;

  /// Ghi cả danh sách món (`setHome` — R-NHA-2, R-NHA-3): hợp lệ + mỗi vật ≤ số cái sở hữu → ghi, xoá dữ liệu ô cũ, `true`;
  /// sai → không ghi, `false`.
  Future<bool> setHomeItems(Object? raw) async {
    final items = checkHomeItems(raw, ownedDecor);
    if (items == null) return false;
    await _prefs.setString(_itemsKey, jsonEncode([for (final i in items) i.toJson()]));
    await _prefs.remove(_homeKey);
    return true;
  }

  Object? _json(String key) {
    final raw = _prefs.getString(key);
    if (raw == null) return null;
    try {
      return jsonDecode(raw);
    } on FormatException {
      return null;
    }
  }

}
