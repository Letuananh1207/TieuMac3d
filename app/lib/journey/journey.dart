/// Tiến độ học của hành trình (R-HANH-1). Vùng **không khoá** theo tiến độ: mọi vùng đã dựng cảnh đều đi được
/// (trang 3D tự biết vùng nào có cảnh). Ở đây chỉ còn bài / từ đã học — dùng cho tu luyện (R-HANH-3).
library;

/// Tên hiển thị của các nơi theo mã nơi trên bản đồ (R-HANH-1, V-50). Nguồn là `ten` trong `design/scene/ban-do/ban-do.json`
/// (test `region_names_test.dart` so khớp); mã không đổi. V-360: chỉ còn 3 nơi (học viện `van-uyen`, Thôn Hạnh Hoa, Long Cung)
/// — 5 vùng cũ đã bỏ. Chuỗi giao diện nêu tên nơi thì lấy ở đây.
const regionNames = <String, String>{
  'van-uyen': 'Học Viện Vũ Môn',
  'lang-que': 'Thôn Hạnh Hoa',
  'bong-lai': 'Long Cung',
};

/// Nơi học bài từ (Lão Trúc dạy HSK 1–2 ở Học Đường trong học viện — R-HANH-3, V-360) — mặc định của `region` khi trang
/// không gửi.
const firstRegion = 'Học Viện Vũ Môn';

/// Giáo trình từ vựng (R-TU-1): số bài + số từ — khớp `BAI_HOC` / `TONG_TU` của `web/src/zones/tuVung/` (test
/// `tu_vung_test.dart` đọc `bai.ts` so số bài).
const tuVungLessonCount = 50;
const tuVungWordCount = 304;

/// Tiến độ học (R-TU-1): các bài đã học và các từ của chúng (mỗi thứ một lần). Tiến độ bộ thủ cũ không đọc (R-TU-5).
class Progress {
  const Progress({this.lessons = const [], this.words = const []});

  /// mã bài theo thứ tự đã học
  final List<String> lessons;

  /// mã từ theo thứ tự đã học
  final List<String> words;
}

/// Số ngày của [t] theo giờ máy (ngày mới bắt đầu lúc 0 giờ). Hai thời điểm cùng ngày lịch → cùng số; cộng trừ không vướng
/// giờ mùa hè.
int dayOf(DateTime t) => DateTime.utc(t.year, t.month, t.day).difference(DateTime.utc(1970)).inDays;
