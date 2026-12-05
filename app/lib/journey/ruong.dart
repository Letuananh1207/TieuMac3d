/// Thửa ruộng nhà mình ở Thôn Hạnh Hoa (R-LANG-7, V-335): 6 ô **loại ruộng** của vườn (`garden.dart` — lưu cùng `vuon.state`, cầu nối
/// `getGarden` / `gardenAct`). Chỉ cấy Lúa, giữ nước = lượt tưới, không sâu / cỏ, gặt 4 + lượt giữ nước. Bản TS chép ở
/// `web/src/zones/ruong.ts` (đổi luật → sửa cả hai, test cùng ví dụ sổ `LANG.md`). Thuần Dart.
library;

/// Số thứ tự các thửa ruộng.
const ruongNums = [1, 2, 3, 4, 5, 6];

/// Cây duy nhất cấy được ở thửa ruộng (mã cây `lua` của bảng vườn — cùng món Lúa trong kho).
const ruongCrop = 'lua';

/// Sản lượng gốc khi gặt một thửa (R-LANG-7).
const ruongBaseYield = 4;

/// Mã thửa ruộng thứ [n] (1 … 6).
String ruongId(int n) => 'r-$n';

/// [id] có phải mã thửa ruộng đang dùng không.
bool isRuong(String id) => id.startsWith('r-') && ruongNums.contains(int.tryParse(id.substring(2)) ?? 0);

/// Sản lượng khi gặt (R-LANG-7): 4 + số lượt giữ nước (0 … 2) → 4 … 6.
int ruongYield(int watered) => ruongBaseYield + watered.clamp(0, 2);
