# Phiếu hình minh hoạ: ruộng lúa — bó mạ, liềm, bông lúa, dấu giọt nước, dấu lấp lánh (V-335)
- Trạng thái: chờ thiết kế (ảnh Gemini)
- Đã vẽ: 2026-12-12.7
- Đợi bởi: kế hoạch `docs/tasks/2026-12-05-lang-que.md` đợt 5 (vòng công cụ ruộng đã áp 2026-12-06.7 với hình SVG tạm)

Thiết kế 2026-12-06.7 ("Ruộng lúa", artboard `design/source/Ruong-trang-thai.dc.html`) dùng hình giữ chỗ SVG cho 5 hình — code đang vẽ đúng
các SVG đó (`web/src/ui/vuonIcons.ts` `SEEDLINGS`, `SICKLE`; dấu `DROP` / `SPARKLE` ở `web/src/ui/cropArt.ts`). Ô **Giữ nước** đã dùng
`design/icons/xuat/tuoi.webp` (xô gỗ + gáo — hợp nghĩa, giữ). Cần 5 hình **cùng bộ hình minh hoạ đất sét đã duyệt** (neo
`design/models/anh/dan-tranh-cheo.png` + hai hình vòng luống `design/icons/nguon/gieo.png`, `tuoi.png`): chính diện, khối tròn mềm, không viền,
màu tự nhiên trầm ấm, đồ dân dã cổ trang — không cung đình, không hiện đại, không chữ (R-HUD-4).

| Ô | Mã hình | Nội dung | Dùng ở |
|---|---|---|---|
| 1 | bo-ma | bó mạ xanh non, gốc buộc lạt rơm, rễ dính chút bùn | ô Cấy (48) |
| 2 | liem | cái liềm cán gỗ, lưỡi cong sắt xám, vài bông lúa vàng | ô giữa Gặt (58) |
| 3 | bong-lua | ba bông lúa chín vàng trĩu hạt, cuống buộc chung | bông lúa bay vào Túi đồ, thẻ món Lúa |
| 4 | dau-giot-nuoc | một giọt nước xanh trong, tròn mềm | dấu thửa "tới lượt giữ nước" (18–22) |
| 5 | dau-lap-lanh | ngôi sao lấp lánh vàng ấm bốn cánh | dấu thửa "chín" (18–22) |

## Câu lệnh Gemini

```gemini-cau-hinh
ten: hinh-ruong-lua
loai: hinh
tham-chieu: design/models/anh/dan-tranh-cheo.png, design/icons/nguon/gieo.png, design/icons/nguon/tuoi.png
mau: khong
luoi: 3x2   # cột x hàng: MỘT ảnh lưới (ô 6 để trống) → cat_luoi.py
```

```gemini chung
Game icon illustration in EXACTLY the same 3D rendering style, material, lighting and colour mood as the attached images: soft matte clay toy render, smooth rounded chunky shapes, no outlines, soft studio light, warm natural muted colours (wood, straw, moss green, ivory, soft water blue). FRONT VIEW, object facing the viewer straight on, centred, one single object per cell filling about 80 % of the cell, generous empty gaps between cells, nothing touching the cell edges. Plain flat light grey #DDDDDD background, no floor, no cast shadow, no frame. Humble Vietnamese countryside rice-farming mood of an ancient village — NOT royal, NOT luxurious, NOT modern. The bottom-right cell stays EMPTY. NO text, NO letters, NO numbers, NO Chinese characters, NO logos.
```

```gemini bo-ma
A small bundle of young green rice seedlings, the base tied together with a twisted straw band, a few short roots with a little dark mud at the bottom, leaves fanning out softly at the top.
```

```gemini liem
A traditional farmer's sickle: short round wooden handle, curved grey iron blade forming a crescent, with three small golden ripe rice ears resting against the blade.
```

```gemini bong-lua
Three ripe golden rice ears (panicles) heavy with grain, gently drooping, their stems tied together with a thin straw band.
```

```gemini dau-giot-nuoc
A single plump round water drop, clear soft blue with a small white highlight, simple and readable at a tiny size.
```

```gemini dau-lap-lanh
A single warm golden four-pointed sparkle star with soft rounded points and a faint light-cream glow around it, simple and readable at a tiny size.
```

## Bước sau (khi có ảnh)
1. Cắt `gemini-anh.sh cat hinh-ruong-lua` (= `cat_luoi.py`), soát `luoi-so.png`, người dùng chốt ô đạt → `design/icons/nguon/<mã>.png` + mục trong
   `design/icons/hinh.json` (nhóm `nut-noi` như `gieo` / `tuoi`) → `npm run hinh` sinh `design/icons/xuat/<mã>.webp`.
2. `/ui-apply`: `slotArt` (`web/src/ui/gardenRing.ts`) đổi `SEEDLINGS` → `hinhImg('bo-ma')`, `SICKLE` → `hinhImg('liem')`; dấu thửa
   (`web/src/ui/gardenHud.ts` `badgeArt`: `kho` của thửa ruộng, `chin`) → `dau-giot-nuoc`, `dau-lap-lanh`; `bong-lua` cho báo nhận món Lúa.

## Ghi chú khó vẽ
- Gemini hay vẽ nghiêng 3/4 → nhắc chính diện; nếu có chữ / khung thì tạo lại.
- Dấu (ô 4, 5) hiện rất nhỏ (18 px) — hình phải đơn giản, đặc, đọc được khi thu nhỏ.
