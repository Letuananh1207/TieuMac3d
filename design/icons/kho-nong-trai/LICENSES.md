# Nguồn đồ hoạ Kho nông trại + Cửa hàng nông trại

| File | Nguồn | Xử lý | Ngày | Giấy phép |
|---|---|---|---|---|
| `*.png` ở thư mục này (kho: `thanh`, `tab-on`, `tab-off`, `o`, `mui-*`, `nut-dong`, `icon-*`, `nut-cua-hang`, `nut-kho`, `nhan`; cửa hàng: `sap`, `the`, `nut-mua`, `xu`; hình: `ga-trang`, `ga-nau`, `bo-con`, `ca-giong`, `thuc-an-ca`) và bản web `web/src/ui/khoNong/*.webp` | Cắt từ ảnh Gemini người dùng chốt `design/concept/kho-cua-hang-nong-trai/kho.png` + `cua-hang.png` (design/CHANGELOG 2026-11-21.1) | `tool/cat_kho_nong_trai.py` (Pillow + numpy): tách nền theo nét viền / màu nền phẳng / viền dán trắng; thanh kho ghép đầu trái + dải giữa + đầu trái lật gương; lòng giấy sạp, ô kho, thẻ, tab: xoá hình / chữ mẫu (chép giấy trống / khuếch tán màu) | 2026-11-21 | theo điều khoản Google Gemini của người dùng |
