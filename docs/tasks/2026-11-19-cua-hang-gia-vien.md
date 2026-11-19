# Kế hoạch: Cửa hàng gia viên (V-20261119-121)

- Trạng thái: đang làm (người dùng đã duyệt qua `/task` 2026-11-19; thiết kế 2026-11-19.2 — mẫu `design/concept/cua-hang-gia-vien/ban-2.png`)
- Worktree `.claude/worktrees/cua-hang`, nhánh `viec/cua-hang`.

## Phạm vi
1. **Bỏ thùng thu mua** ở vườn Nhà của ta: khối `garden.bin` trong `design/scene/nha-ta.json` + `GardenSpec.bin` / `colors.bin`
   (`spec.ts`), lưới + va chạm (`vuonLuong.ts`), kiểm (`vuonLayout.ts`), vùng cấm đặt + đích đường đi (`decorArea.ts`), nút nổi
   "Bán" (`gardenHud.ts`, `pickSpot`), bảng kho (`gardenPanel.showStore`). Giá, trần 60, nông trại không trần — giữ nguyên.
2. **Nút "Cửa hàng gia viên"** mép phải dưới ví (hình `thu` — giỏ rau quả), chỉ ở cảnh có vườn (Nhà của ta), ẩn khi HUD vườn ẩn.
3. **Bảng cửa hàng** (`ui/cuaHangPanel.ts` + `ui/cuaHang.css`, chữ + số thuần `zones/cuaHang.ts`): quầy chợ mái ngói, dải
   tên, nút đóng son; tab Hạt giống · Đạo cụ · Bán; tab phụ Mau lớn (≤ 1 giờ) · Thường (2–4 giờ) · Lâu lớn (≥ 5 giờ); lưới 4×2
   thẻ giấy treo dây (màn dọc 2×3), lật trang. Mua: hộp xác nhận × 1 · × 5 · × 10 (`confirmView` của `shopView.ts`) →
   `gardenAct buy`. Bán: chạm thẻ = bán **1 cái** (`gardenAct` / `nongAct` `sell` + `count: 1` — cầu nối thêm trường), "Bán hết".
4. **Bỏ mục "Làm vườn" ở Tạp hoá** (web `walletRoom.ts`, Flutter `main.dart` không truyền `seeds`) — chỗ mua hạt / phân chỉ còn
   cửa hàng gia viên.
5. Luật: R-VUON-3/7/9/12, R-NONG-7, R-TIEN-4, R-TUI-1 sửa chỗ mua / bán; thêm **R-VUON-14** (cửa hàng gia viên).
6. Ảnh `design/screens/CuaHangGiaVien-*.png`; `docs/thiet_ke_da_ap.md`.

## Kiểm
tsc · vitest (cuaHang, vuon, nong, vuonHud, shopView, vuonLuong, nhaPhamVi, test nhắc `nha-ta`) · scene:check · build ·
flutter analyze + test rules/vuon, nong, scene · check.dart --changed.
