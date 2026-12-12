# Phiếu hình minh hoạ: huy hiệu 4 viện — Rùa, Sóng, Chép, Thác (Hồi 1, V-363)
- Trạng thái: chờ thiết kế (ảnh Gemini)
- Đã vẽ: 2026-12-12.8
- Đợi bởi: không (thiết kế 2026-12-12.5 dùng huy hiệu tròn SVG giữ chỗ — mục đó đề xuất phiếu này)

Thiết kế 2026-12-12.5 ("Lễ Bốn Chuông + viện", `design/docs/screen_specs.md` mục (C) Huy hiệu) vẽ huy hiệu tròn: nền màu viện, hình trắng.
Cần 4 hình **cùng bộ hình minh hoạ đất sét đã duyệt** (neo `design/models/anh/dan-tranh-cheo.png`, `design/icons/nguon/gieo.png`,
`tuoi.png`): chính diện, khối tròn mềm, không viền nét, không chữ (R-HUD-4). Huy hiệu hiện ở cỡ 96 → 18 px (nhãn tên trên đầu) —
hình trong huy hiệu phải **một khối lớn, đơn giản**, đọc được khi thu nhỏ. Phân biệt viện bằng màu **và** hình (không chỉ màu).

| Ô | Mã hình | Màu đĩa (viện) | Hình nổi (trắng ngà) — gợi dấu thanh | Dùng ở |
|---|---|---|---|---|
| 1 | huy-hieu-rua | `#2E8C7A` xanh ngọc | con rùa nằm yên trên mặt nước phẳng (thanh 1 — ngang) | thẻ chọn viện, xác nhận, bảng điểm, nhãn tên |
| 2 | huy-hieu-song | `#D9781E` cam | ngọn sóng vút lên từ trái sang phải (thanh 2 — lên) | như trên |
| 3 | huy-hieu-chep | `#C24A3A` đỏ son | cá chép uốn thân võng xuống rồi ngóc lên (thanh 3 — võng) | như trên |
| 4 | huy-hieu-thac | `#4B4A8C` chàm | thác nước đổ thẳng từ gờ đá xuống (thanh 4 — xuống) | như trên |

## Câu lệnh Gemini

```gemini-cau-hinh
ten: huy-hieu-vien
loai: hinh
tham-chieu: design/models/anh/dan-tranh-cheo.png, design/icons/nguon/gieo.png, design/icons/nguon/tuoi.png
mau: khong
luoi: 2x2   # cột x hàng: MỘT ảnh lưới → cat_luoi.py
```

```gemini chung
Four round school-house crest badges in EXACTLY the same 3D rendering style, material, lighting and colour mood as the attached images: soft matte clay toy render, smooth rounded chunky shapes, no outlines, soft studio light. Each badge is a thick round clay medallion disc seen perfectly FRONT-ON (a flat circle facing the viewer, not tilted), with a soft rounded ivory rim, the disc face in one solid house colour, and ONE big simple raised emblem in warm ivory-white clay in the middle, bold and readable even when shrunk to a tiny size. Friendly ancient-academy mood — NOT royal, NOT metallic gold, NOT shiny, NOT modern. One badge per cell filling about 80 % of the cell, generous empty gaps between cells, nothing touching the cell edges. Plain flat light grey #DDDDDD background, no floor, no cast shadow, no frame. NO text, NO letters, NO numbers, NO Chinese characters, NO logos.
```

```gemini huy-hieu-rua
Teal jade-green disc (#2E8C7A). Emblem: a small cute turtle in side view resting calmly on a perfectly flat, level water line.
```

```gemini huy-hieu-song
Warm orange disc (#D9781E). Emblem: one ocean wave rising upward from lower-left to upper-right, its crest curling at the top.
```

```gemini huy-hieu-chep
Vermilion red disc (#C24A3A). Emblem: a carp fish whose body dips down in the middle and curves back up at head and tail, like a smile shape.
```

```gemini huy-hieu-thac
Deep indigo disc (#4B4A8C). Emblem: a waterfall pouring straight down from a small rock ledge at the top, a little splash at the bottom.
```

## Bước sau (khi có ảnh)
1. Cắt `gemini-anh.sh cat huy-hieu-vien`, soát `luoi-so.png`, người dùng chốt → `design/icons/nguon/<mã>.png` + mục `design/icons/hinh.json`
   (nhóm `vien`) → `npm run hinh` sinh `xuat/<mã>.webp`.
2. `/ui-apply`: thay huy hiệu SVG giữ chỗ ở thẻ chọn viện, xác nhận, bảng điểm viện, nhãn tên. Cỡ 96 / 64 / 52 / 40 code thêm vòng `gold` ngoài
   như thiết kế; cỡ nhỏ dùng nguyên hình.

## Ghi chú khó vẽ
- Gemini hay vẽ đĩa nghiêng / có bóng đổ → nhắc chính diện, phẳng; có chữ hay vân kim loại thì tạo lại.
- Màu đĩa phải gần mã màu viện (Nghe thanh dùng cùng màu) — lệch nhiều thì chỉnh màu sau khi cắt hoặc tạo lại.
