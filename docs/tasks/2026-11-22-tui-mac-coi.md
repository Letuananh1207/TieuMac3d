# Túi đồ: món đang mặc rời khỏi lưới, cởi bằng cách chạm lên người nhân vật (V-20261122-254)

Trạng thái: **xong code — chờ thử máy** (commit 918194cd)

Yêu cầu (người dùng): "trang phục khi mặc thì sẽ biến mất trong túi khi cởi, khi cởi ra thì sẽ có lại và có thể cởi như này"
(ảnh túi đồ 摩尔: chạm món trên người nhân vật ở thẻ nhân vật → hiện tên món).

Quyết định đã chốt:
1. Tab Trang phục: món đang mặc không hiện ở lưới (bỏ ✓); cởi → món về lưới.
2. Cởi: chạm một lần lên món trên người nhân vật ở thẻ nhân vật (khung 3D, kéo ngang vẫn xoay — ngưỡng di chuyển) → cởi + nhãn
   tên món hiện ngắn (dùng lại kiểu dải tên của túi, không viên thuốc trắng đỉnh màn).
3. Đồ nhập môn như món khác (ẩn khi mặc, về túi khi thay); cởi Thân / Chân → về đồ nhập môn; chạm đồ nhập môn trên người → chỉ hiện tên.
4. Dòng chi tiết: còn "Mặc"; ô Cả bộ giữ; số mỗi mục lọc = số món đang hiện ở lưới.

## Nhiệm vụ
1. Sổ luật: R-TP-3 (+ ví dụ), R-TUI-1 phần thẻ nhân vật — ô Xác nhận "chờ".
2. Test đỏ `zones/tuiDo.test.ts` (lưới bỏ món đang mặc, số lọc) + luật chọn món từ chỗ chạm (`zones/tuiDo.ts` `monChamTren`).
3. `zones/tuiDo.ts` + `ui/bagOutfit.ts`: bỏ món đang mặc / ✓ / nút Cởi.
4. `ui/bagPortrait.ts`: phân biệt chạm / kéo, raycast → báo lớp ghép; nhãn tên trong khung.
5. `player/trangPhucRig.ts`: đọc vị trí từ chỗ chạm (mesh `do-<mã>` hoặc vùng lưới gốc). `trangPhuc.ts`: thẻ nhân vật đổi theo đồ mới.
6. `ui/bagPanel.ts`: chạm → cởi (món thường) / chỉ tên (đồ nhập môn).
