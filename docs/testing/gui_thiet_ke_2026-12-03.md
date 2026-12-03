# Gửi lại thiết kế — 2026-12-03

Chỗ thiết kế lệch luật đã chốt / thiếu chi tiết khi áp → phiên `/ui-design` sửa artboard cho khớp khi tiện.

## Sổ nhiệm vụ làm lại (2026-12-03.3, V-283)

| Mục thiết kế | Thiết kế vẽ gì | Luật nói gì | Code đang làm |
|---|---|---|---|
| `SoNhiemVu-{ngang,trong-ngang,cac-buoc-ngang,thanh-tich-ngang}` — cỡ khung ngang | Sổ ngang **1180 × 572** co 0,62 (rộng ~732 px trên 844 × 390) | **R-HUD-5**: mọi bảng giữa màn dùng **cùng khung** 792 × 632 (ngang) / 464 × 826 (dọc), không ngoại lệ cho sổ | Khung chung 792 × 632 (844 × 390 → 459 × 366), hai trang khác vai như thiết kế. Thiết kế cần vẽ lại ngang ở 792 × 632, hoặc người dùng chốt ngoại lệ R-HUD-5 |
| `SoNhiemVu-ngang` — mở các bước khi ngang | Thẻ Việc bây giờ ngang **không** có dòng "Xem các bước"; trang phải đổi sang "CÁC BƯỚC" "khi mở" nhưng không vẽ chỗ bấm | R-NHIEM-11 (sổ sửa 2026-12-03): ngang trang phải = việc phụ **hoặc** các bước | Giữ dòng "Xem các bước · x / y" ở chân thẻ cả khi ngang (bấm → trang phải thành CÁC BƯỚC, bấm lại → việc phụ) |
| "Chương khác" | Ghi chú: hiện "khi có chương chờ / chưa mở"; ảnh `SoNhiemVu-doc` (có chương chưa mở) **không** vẽ dòng này | R-NHIEM-11 (sổ sửa 2026-12-03) | Chỉ hiện khi có chương **chờ nội dung** (khớp mọi ảnh); khi mở liệt kê cả chương chưa mở |
| Đạt mục tiêu → "Để sau" | Không vẽ sau khi bấm | — | Thu khối Đạt về ô "ĐÃ ĐẠT MỤC TIÊU" (bỏ lời Mặc Ông + nút), việc phụ vẫn bên dưới |
