/// Mở đầu người chơi mới ở Thôn Hạnh Hoa (R-LANG-3/4, V-335): dấu **đã mở đầu**. Người chơi cũ (đã có dữ liệu, chưa có dấu) → coi như
/// đã mở đầu. **Một nguồn luật** — bản TS chép ở `web/src/zones/moDau.ts` (đổi luật → sửa cả hai, test cùng ví dụ sổ `LANG.md`).
/// Lưu ở `progress_store.dart` (khoá `lang.mo-dau`); cầu nối `getProgress.intro`, `setIntro` (docs/bridge.md). Thuần Dart.
library;

/// Đã mở đầu chưa (R-LANG-4): đã lưu `true` / `false` → giữ; chưa có mà máy đã có dữ liệu ([hasOldData]) → `true`; máy mới → `false`.
bool pickIntro(Object? saved, {required bool hasOldData}) => saved is bool ? saved : hasOldData;
