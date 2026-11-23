/// Giáo trình khoá Bộ thủ (V-261 B, R-LOP-3, R-LOP-6): mã buổi `bo-NN` → mã bộ theo thứ tự giảng. **Chép từ web**
/// `web/src/zones/boThu/buoi.ts` (một nguồn dữ liệu ở trang — test `buoi.test.ts` so hai file từng dòng); ở đây chỉ để tính buổi
/// Bộ thủ đã học nhờ **bộ đã học** (khoá `hanh-trinh.bo-thu`, gồm tiến độ 50 bộ bản cũ). Thuần Dart.
library;

/// Mã khoá Bộ thủ trên cầu nối (`cap` = 0 — docs/bridge.md `courseAct`).
const boThuLevel = 0;

/// 36 buổi theo thứ tự học.
const boThuSessions = <String, List<String>>{
  'bo-01': ['nhan', 'khau', 'thu', 'tuc', 'muc', 'tam'],
  'bo-02': ['nhat', 'nguyet', 'thuy', 'hoa', 'tho', 'son'],
  'bo-03': ['moc', 'thao', 'truc', 'hoa-lua', 'me', 'dien'],
  'bo-04': ['ngon', 'suoc', 'tau', 'xich', 'hanh', 'mon'],
  'bo-05': ['mien', 'nghiem', 'ho', 'vi', 'huyet-hang', 'han'],
  'bo-06': ['dai', 'tieu', 'luc', 'dao', 'cung', 'xa'],
  'bo-07': ['nu', 'tu', 'phu-cha', 'nhan-di', 'lao', 'than'],
  'bo-08': ['y', 'thuc', 'mich', 'nach', 'thi', 'dau-ruou'],
  'bo-09': ['kim', 'boi', 'ngoc', 'thach', 'bach', 'cong'],
  'bo-10': ['hiet', 'nhi-tai', 'tu-minh', 'dien-mat', 'thu-dau', 'nha'],
  'bo-11': ['nhuc', 'mao', 'bi', 'cach', 'cot', 'vu-long'],
  'bo-12': ['khuyen', 'nguu', 'duong', 'ma', 'thi-heo', 'dieu'],
  'bo-13': ['ngu', 'trung', 'chuy', 'loc', 'quy-rua', 'long'],
  'bo-14': ['phu', 'ap', 'ly', 'coc', 'xuyen', 'tich'],
  'bo-15': ['vu', 'phong', 'khi', 'bang', 'thanh', 'xich-do'],
  'bo-16': ['phoc', 'huu', 'thon', 'trao', 'thu-binh', 'qua'],
  'bo-17': ['lap', 'chi-dung', 'chi-den', 'nhap', 'sinh', 'truy'],
  'bo-18': ['kien', 'am', 'viet', 'khiem', 'thiet', 'cam'],
  'bo-19': ['nhat-mot', 'nhi', 'bat', 'thap', 'ky', 'phuong'],
  'bo-20': ['van', 'sac', 'hac', 'hoang', 'huyen', 'sam'],
  'bo-21': ['con', 'chu', 'phiet', 'at', 'quyet', 'dau'],
  'bo-22': ['quynh', 'mich-trum', 'kham', 'bao', 'phuong-tu', 'he'],
  'bo-23': ['chuy-thia', 'boc', 'tiet', 'khu', 'si', 'can'],
  'bo-24': ['thi-xac', 'ky-than', 'can-khan', 'yeu', 'ty-so', 'thi-ho'],
  'bo-25': ['dan', 'cung-chap', 'dac', 'ke', 'tuy', 'uong'],
  'bo-26': ['dau-dong', 'can-riu', 'chi', 'phien', 'dung', 'manh'],
  'bo-27': ['vo', 'dai-xau', 'vo-cho', 'phi', 'nhi-ma', 'tan'],
  'bo-28': ['qua-dua', 'ngoa', 'phau', 'cuu-coi', 'dau-hat', 'cach-dinh'],
  'bo-29': ['mau', 'thi-ten', 'vong', 'loi', 'duat', 'giac'],
  'bo-30': ['so', 'bat-gat', 'suyen', 'chu-thuyen', 'can-que', 'nhuu'],
  'bo-31': ['ho-van', 'trai', 'thu-chuot', 'manh-ech', 'quy', 'huyet'],
  'bo-32': ['mach', 'ma-gai', 'thu-nep', 'huong', 'cuu', 'triet'],
  'bo-33': ['than-thin', 'than-toi', 'truong', 'cao', 'a', 'tuong'],
  'bo-34': ['buu', 'xi', 'ty', 'phi-bay', 'bien', 'hao'],
  'bo-35': ['co', 'dinh', 'suong', 'duoc', 'chi-may'],
  'bo-36': ['dau-danh', 'dai-kip', 'vi-da', 'lo', 'te'],
};

/// Buổi Bộ thủ (`bo-07`)?
bool isBoThuLesson(String id) => boThuSessions.containsKey(id);

/// Buổi Bộ thủ có **mọi bộ** trong [radicals] (bộ đã học) — coi như đã học, không thưởng lại (R-LOP-6).
List<String> boThuLessonsKnown(Iterable<String> radicals) {
  final known = radicals.toSet();
  return [for (final e in boThuSessions.entries) if (e.value.every(known.contains)) e.key];
}
