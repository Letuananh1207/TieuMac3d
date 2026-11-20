# Nguồn đồ hoạ bảng ao cá

| File | Nguồn | Xử lý | Ngày | Giấy phép |
|---|---|---|---|---|
| `*.png` ở thư mục này (khung đá: `goc-*`, `canh-*`; `phien-da`, `cuon-giay`, `huy-hieu`, `nut-dong`, `da-trang`, `mui-*`, `nuoc`, `ca-*`) và bản web `web/src/ui/ao/*.webp` | Cắt từ ảnh Gemini của người dùng `design/concept/bang-ao-ca/ban-1.png` (mẫu đã chọn) | `tool/cat_bang_ao_ca.py` (Pillow + numpy): tách nền theo nét viền / màu nước, bỏ nước, xoá chữ + mũi tên khỏi đá lật trang, nước = ô trống lật gương 2 × 2 | 2026-11-20 | theo điều khoản Google Gemini của người dùng |
