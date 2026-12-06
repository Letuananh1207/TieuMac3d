# Gửi lại thiết kế — 2026-12-06

Chỗ thiết kế lệch luật đã chốt / thiếu chi tiết khi áp → phiên `/ui-design` sửa artboard cho khớp khi tiện.

## Màn lớp thầy vùng + Sổ tiến độ (2026-12-06.4, V-353)

| Mục thiết kế | Thiết kế vẽ gì | Luật / nguồn nói gì | Code đang làm |
|---|---|---|---|
| `LopVung-khoa-{ngang,doc}` — màu băng tên, tab đang chọn, nút chính | Màu **son** | Đặc tả màn + CHANGELOG .4 + token mới `lop-truc` / `lop-lam`: thầy vùng mang **màu trúc** | Theo màu trúc (`--lop-truc`); ô "Học tiếp", vòng nấc tới, Ấn trúc vẫn son |
| `LopVung-khoa-*` — tab HSK 2 | Tab "HSK 2 · Khoá" | **R-LOP-2** / V-261: cấp không khoá — mở bài nào cũng được | Tab HSK 2 "Chưa học", bấm được |
| Hàng trò trên trang BÀI KẾ | "Đã chơi n ván" | R-VONG-1: trò xong khi chơi ≥ 1 ván; khoá học chỉ lưu đã chơi / chưa (`played`), không đếm ván | "Đã chơi" |
| Lời Lão Trúc | Gọi người chơi "con" | **R-NPC-11**: thầy vùng xưng hô "cháu" | "cháu" |
| Kết thử thách đạt | Ấn trúc rơi xuống rồi **bay về ô bài** | — | Chỉ rơi + nảy 0,4 s (chưa có hoạt cảnh bay — ô bài ở màn khác) |
| `TuiDo-so-tien-do-doc` | Chỉ vẽ dọc | — | Ngang: thẻ vẫn một cột ở trang phải (2 cột quá hẹp — chữ gãy dòng) |
| Hàng trò khi chưa có màn | — | Người dùng 2026-12-06: trò chưa có màn → "Sắp có" | Viên "Sắp có" + nút chính tắt |

Token mới `lop-truc`, `lop-lam`, `an-truc`: code ở `web/src/style.css` (`--lop-truc`, `--lop-truc-dark`, `--lop-lam`, `--lop-lam-dark`, `--an-truc`) — phiên thiết kế cập nhật cột `code` trong `design_tokens.json`.
