# 摩尔 — Hiệu ứng rê chuột trên bản đồ thế giới (khai thác 2026-11-22)
- Ảnh: `C:/ai3d/gemini/ref/moly-ban-do-hover-*.png` (ngoài repo, chụp cửa sổ Flash 1464 × 929). Phiếu `phieu-2026-11-22-ban-do-hover.md` (V-241, R-BANDO-7).
- Cách: Claude Desktop + Computer use, **chỉ rê chuột** (không bấm khu). Ảnh "trước" chung = `toan-canh.png` (con trỏ ở biển trống, góc dưới trái).
  So điểm ảnh bằng script (ngưỡng tổng |ΔRGB| > 30).

## Các khu đã thử
| Khu | Loại | Ảnh khi rê | Thấy gì | Điểm ảnh đổi |
|---|---|---|---|---|
| 摩爾城堡 | quần thể lâu đài giữa đảo | `lau-dai-re.png` (+ `re2`, `re3` cách ~0,4 s) | viền sáng bao cả mảng đồi xanh của khu; nhãn viên hồng; thẻ cao gần hết màn bên phải con trỏ | 18,1 % (phần lớn là thẻ) |
| 商業區 | phố (khinh khí cầu / tiệm) | `khinh-khi-cau-re.png` | viền bao mảng phố; thẻ 3 mục | 12,2 % |
| 東部沙灘樂園 | nhà cây ven biển (khu nhỏ) | `nha-cay-re.png` | nhãn viên hồng + **thẻ nhỏ chỉ có tên** (không mục) | 2,6 % |
| 尼爾拉塔 | đảo tuyết + cầu vồng | `dao-tuyet-re.png` | viền bao đường ngọn cây phủ tuyết; thẻ 2 mục | 10,9 % |
| núi lửa | trang trí | `nui-lua-re.png` | **không đổi** — không phải khu bấm được | 0 % |
| cối xay gió | trang trí / nông trại | `coi-xay-re.png` | **không đổi** | 0 % |
- Phóng to so sánh viền: `scratchpad` → ghi trong H1 (ảnh `cap` không lưu repo).

## Trả lời H1–H11
- **H1 Viền**: một dải **chuyển màu nhiều lớp** chạy sát **bên ngoài đường bao vùng**, từ ngoài vào trong: cam đỏ ≈ `#F07A0D` (lớp ngoài, ~2 px) →
  cam ≈ `#F0A000` → vàng tươi ≈ `#FDEC03` (giữa, ~3 px) → vàng nhạt / vàng chanh ≈ `#F5F924`–`#C4EC48` rồi tan vào ảnh. **Tổng ≈ 10–12 px** trên ảnh
  chụp 1464 px (sân khấu Flash gốc ước 960 px → ≈ 7–8 px gốc; ước bằng tỉ lệ cửa sổ). Viền mềm (khử răng cưa), **không quầng toả rộng** ra ngoài.
  Đo dọc cột x = 120 / 200 qua mép trên đảo tuyết (`dao-tuyet-re` vs `toan-canh`).
- **H2 Hoạt hình**: **không** — 3 ảnh giữ yên cách ~0,4 s khác 0,000 % điểm ảnh. Viền đứng yên, không thở, không vệt chạy.
- **H3 Bám gì**: bám **đường bao cả vùng / mảng nền** (đường ngọn cây, mép đồi, mép đảo), **khép kín**, gấp khúc theo hình vẽ (không bo đều, không hình
  chữ nhật). Không bao riêng từng toà nhà.
- **H4 Phóng / sáng**: **không** to lên, không nhấc, không đổi độ sáng **bên trong** vùng (màu trong vùng giữ nguyên); bóng không đổi.
- **H5 Tối phần còn lại**: **không** — độ sáng trung bình phần ngoài vùng 162,8 → 162,8.
- **H6 Nhãn tên**: chỉ hiện khi rê (lúc không rê chỉ có tranh). **Viên dài bo tròn** nền trắng hồng, viền đỏ nâu, chữ đỏ đậm (vd. "尼爾拉塔"), nằm **ngay
  cạnh / dưới con trỏ**, lệch trái so với thẻ, đè lên tranh. Không thấy hoạt hình xuất hiện (ảnh chụp sau 1,5 s).
- **H7 Con trỏ**: **không xem được** — ảnh chụp cửa sổ không ghi con trỏ.
- **H8 Âm thanh**: **không xem được** (Claude không nghe được âm thanh).
- **H9 Thời gian**: hiện **gần như tức thì** (ảnh chụp sớm nhất ~0,3 s sau khi rê đã đủ hiệu ứng) — không đo được mờ dần dưới 300 ms; rời khu là mất
  (ảnh núi lửa ngay sau đó trùng 100 % ảnh trước).
- **H10 Thẻ thông tin**: khung **gỗ cam bo góc, viền trắng kem trong**, tiêu đề tên khu trong viên kem ở mép trên; thân nền vàng kem chia **3 mục** có
  tiêu đề nâu: **莊園明星** (NPC … chỗ đứng), **莊園遊戲** (trò chơi … chỗ), **區域場景** (lưới 2 cột các cảnh con). Chữ nâu đỏ nhỏ ~12 px. Thẻ **cao
  theo nội dung** — khu lớn cao gần hết bản đồ, khu nhỏ chỉ một dòng tên. Vị trí: **bên phải con trỏ** (lâu đài, phố), **bên phải-dưới** (đảo tuyết
  ở mép trái), **bên trái** khi khu sát mép phải (nhà cây) → có né mép màn. Hiện cùng lúc với viền (không trễ thấy được).
- **H11 Khu khoá / đang ở**: không gặp khu khoá; dòng đỏ góc dưới trái ghi "你所在的伺服器是: 3.淘淘樂街" (máy chủ / nơi đang ở) — không có dấu "bạn ở
  đây" trên tranh. **Không xem được** hiệu ứng khu khoá.

## Dịch sang game mình
Tranh bản đồ của mình là **một ảnh phẳng** → tái tạo đúng kiểu 摩尔 như sau:
1. **Mặt nạ (mask) từng khu**: vẽ đường bao theo hình vùng (đường ngọn cây / mép đảo / mép đồi), xuất PNG đen trắng cùng cỡ ảnh bản đồ (hoặc SVG path).
2. **Viền**: dựng sẵn từ mask lúc build (không tính lúc chạy): dãn mask 3 nấc → lấy phần vành ngoài, tô **gradient từ ngoài vào: `#F07A0D` → `#F0A000` →
   `#FDEC03` → vàng nhạt trong suốt dần**, khử răng cưa nhẹ; tổng ≈ **1 % chiều rộng bản đồ** (8–10 px ở 960 px). Lưu thành ảnh viền riêng mỗi khu
   (PNG nền trong) → khi rê chỉ bật / tắt ảnh đó (`opacity` 0 → 1). Rẻ nhất cho WebView / Flutter: một ảnh chồng, không shader, không filter.
3. **Không** phóng khu, **không** làm sáng bên trong, **không** tối phần còn lại, **không** nhấp nháy — đúng 摩尔. Hiện / tắt ngay (≤ 80 ms; nếu muốn mềm:
   mờ 0,1 s).
4. **Nhãn tên** viên bo tròn cạnh con trỏ (tiếng Việt, R-HUD-4) + **thẻ thông tin** theo nội dung (NPC · trò chơi · cảnh con của vùng), đặt **bên phải
   con trỏ**, tự lật sang trái / xuống khi sát mép. Dựng bằng DOM (khung theo token của mình — kiểu "gỗ" chỉ nếu `/ui-design` vẽ).
5. Khu không bấm được (trang trí): **không** phản ứng.
- **So với 6 phương án đã thử**: gần nhất là **E** (biểu tượng viền vàng dày quầng cam) về màu, nhưng 摩尔 viền **bám đường bao vùng** chứ không viền
  biểu tượng, và **không quầng toả**; **F** (vùng sáng + viền nét đứt) đúng ý "bao vùng" nhưng sai: 摩尔 không làm sáng vùng, viền liền không đứt;
  **B** (vùng sáng) sai (không sáng); **vòng cam** / **D ngọc bội** khác hẳn; **C ruy băng tên** khớp phần nhãn (摩尔 dùng viên bo tròn, không đuôi ruy băng).
  → Đề xuất: **viền gradient cam → vàng theo đường bao vùng (từ mask) + nhãn viên + thẻ mục**, bỏ vùng sáng / quầng.
- **Cần từ `/ui-design`**: mask đường bao từng khu trên tranh bản đồ của mình (vẽ tay hoặc tách từ tranh), kiểu thẻ thông tin; luật R-BANDO-7 cập nhật
  theo mô tả trên.
