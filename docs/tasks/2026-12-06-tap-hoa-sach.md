# V-343 — Tạp hoá dạng sách (như Sách mẫu trang phục)

Người dùng 2026-12-06: "cách trình bày của cửa hàng đang xấu, tôi muốn cũng phải dưới dạng sách như ở quần áo"
(ảnh hiện trạng `docs/tasks/anh/V343-tap-hoa-hien-tai.png`). Hướng đã duyệt: dùng lại đúng component Sách mẫu trang phục.

## Việc

1. **Tách khung sách dùng chung** — `web/src/ui/sachKhung.ts` (vỏ: màn mờ, khung R-HUD-5, nút đóng son, bìa / trải, ‹ n/N ›, mép gấp,
   vuốt, ← →, phím số, hộp xác nhận, dải đánh dấu trang tuỳ chọn) + `ui/sachPhan.ts` (mảnh dựng chung: đặt chỗ, giá, chân trang, vỏ bìa).
   `zones/sach.ts` (kiểu trải, chữ chung). Sách mẫu trang phục chuyển sang khung chung, **không đổi hành vi** (test cũ giữ xanh).
2. **Tạp hoá dạng sách** — luật trang `zones/tapHoaSach.ts` (chia trang theo nhóm Ngoài trời / Trong nhà, nhóm → trang, trạng thái
   Mua / Thiếu n Văn, dòng kho, hộp xác nhận) + test; dựng `ui/tapHoaSach.ts` (bìa giấy nâu "Tạp hoá", thẻ món, dải đánh dấu trang).
   Bỏ `ui/shopPanel.ts` + `shop.css` + `#shopPanel`.
3. **App + web một cuốn sách** — cầu nối `shopAct {act:'buy', item, price}` (thay `openShop`; luật `wallet.dart buyDecor` là gốc,
   ví thử `buyTrial`). Bỏ màn Flutter `shop_screen.dart` / `shop_parts.dart` / `shop_confirm.dart` + test.
4. Sổ luật R-TIEN-4/6/7 sửa trước; bridge.md sửa trước. Ảnh so `docs/tasks/anh/V343-{bia,trang,doc}.png`.

Cửa hàng gia viên / chợ quê (`cuaHangPanel.ts`, `cuaHangNongPanel.ts`) là bảng khác hẳn (mua hạt × n, bán nông sản) → để nguyên.
