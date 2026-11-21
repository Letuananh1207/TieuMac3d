# Phiếu hình minh hoạ: hình tab Trang phục của Túi đồ (V-164)
- Trạng thái: chờ (Claude Desktop làm ảnh Gemini — "làm ảnh Gemini phiếu hinh-tab-trang-phuc")
- Đợi bởi: V-20261121-164 (túi đồ phân loại kiểu 摩尔 — R-TUI-1)

Túi đồ còn 4 tab **Trang phục · Đồ dùng · Nông sản · Sách** (người dùng 2026-11-21: "học cách phân loại của 摩尔"). Tab
**Trang phục** đứng đầu (như 摩尔), để sẵn cho áo quần sau. Chưa có hình → code **ẩn tab** (không vẽ tạm); có mã `trang-phuc` trong
`web/src/ui/hinh.g.ts` thì tab tự hiện (`web/src/ui/bagPanel.ts` — `OUTFIT`). Hình tab cỡ nhỏ (≈ 40 px trên cột tab gỗ, nền son khi
chọn) → vật phải rõ dáng, ít chi tiết, đứng cạnh các hình tab đã có: `tuoi` (Đồ dùng), `thu` (Nông sản).

Vật: **bộ áo hanfu xanh nhạt gấp gọn** (vuông vức, cổ áo chéo giao lĩnh lộ ở mặt trên) + **dải thắt lưng** vải màu son nhạt vắt ngang
/ thắt nơ nhỏ. Áo học trò làng quê thời Tống — không gấm vóc cung đình, không hiện đại. Phong cách như các hình đã duyệt
(`design/icons/nguon/` — đất sét mềm, chính diện, màu dịu, không viền), neo vào ảnh đàn tranh đã duyệt.

Xong (người dùng chốt) → `design/icons/nguon/trang-phuc.png` + mục `"ma": "trang-phuc"` (nhóm `nut-noi` như `tuoi` / `thu`, đợt mới, `co: [160]`) trong
`design/icons/hinh.json` + `design/icons/xuat/trang-phuc.webp` → `cd web && npm run hinh` → tab Trang phục hiện (không cần sửa code).

## Câu lệnh Gemini

```gemini-cau-hinh
ten: hinh-tab-trang-phuc
loai: hinh
tham-chieu: design/models/anh/dan-tranh-cheo.png, design/icons/nguon/tui-do.png, design/icons/nguon/thu.png
mau: khong
```

```gemini trang-phuc
Create a single game icon illustration of a neatly folded light celadon-blue ancient Chinese scholar robe (hanfu) — a soft square stack of cloth with the crossed wrap collar visible on top, and a soft muted-vermilion fabric sash laid across it, tied in a small simple bow at the front, in EXACTLY the same 3D rendering style, material, lighting and colour mood as the attached images: soft matte clay toy render, smooth rounded chunky shapes, no outlines, soft studio light, warm natural muted colours (wood, ivory, soft vermilion, indigo, moss green). An object from an ordinary ancient Song-dynasty Chinese village or scholar academy — NOT royal, NOT luxurious, NOT modern, no embroidery, no gold. FRONT VIEW, straight on, symmetrical, seen from very slightly above. NO text, NO letters, NO numbers, NO Chinese characters, NO logos. Object centred, filling about 80% of the square frame, even margin. Background: plain flat light grey #DDDDDD, no floor, no cast shadow, no frame, no badge. Square 1:1.
```
