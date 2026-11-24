# Phiếu ảnh: NỀN SẠCH cho màn chơi 2D Cung Ngọc (xoá vật khỏi 5 ảnh mẫu 2026-11-24.2)
- Trạng thái: bỏ (thay bằng 2026-11-24-tro-cung-ngoc-rieng)
- Đợi bởi: kế hoạch `docs/tasks/2026-11-24-tro-cung-ngoc.md` (quyết định Q3 — người dùng 2026-11-24: "phiếu ảnh nhỏ nhờ Gemini xoá vật") · V-262
- Làm: **Claude Desktop** lái Gemini trên Chrome ("làm ảnh Gemini phiếu 2026-11-24-anh-nen-tro-cung-ngoc"), hoặc tay theo
  `C:/ai3d/gemini/HUONG-DAN-GOP.md` (`gemini_tay.py`).
- Mục đích: lấy **nền đáy biển trống** (không vật chơi, không khung HUD) để code đặt sprite lên — sprite vẫn **cắt từ chính ảnh mẫu**
  (bộ nhớ "giao diện bám mẫu"). Mỗi ảnh mẫu một bản nền sạch, **giữ y nguyên** bố cục, màu, mặt nước, tia nắng, cát, san hô, rong, lan can,
  đình nhỏ của ảnh gốc — chỉ xoá các vật liệt kê.
- Trong lúc chờ: code dùng nền tạm cắt từ ảnh mẫu (vật chơi còn lờ mờ dưới lớp sprite).
- 2026-11-24 (V-262 đợt 2): ảnh `dua-ca-ve-hang` **giữ** 3 hang + biển hình + bảng nhãn; `xau-chuoi-ngoc` **giữ** án xà cừ + dây + 2 nút mây — đó là cảnh tĩnh của màn (code không vẽ lại).
- Nơi lưu khi chốt: `design/screens/TroCungNgoc-<mẫu>-nen.png` (cùng cỡ ảnh gốc 1688 × 781) → `tool/cat_tro_cung_ngoc.py` lấy nền từ đây.
- Kiểm khi chốt: đặt bản nền lên ảnh gốc (nhấp nháy) — ngoài chỗ vật đã xoá không lệch; không thêm vật mới; không chữ; không mờ.

## Dán vào canvas
```text
PHIẾU ẢNH: nền sạch 5 màn trò 2D Cung Ngọc — sửa ảnh (xoá vật), giữ nguyên nền. Ngang 844×390 (lưu 1688×781).
Lưu design/screens/TroCungNgoc-<mẫu>-nen.png, mẫu: cau-ca, dua-ca-ve-hang, mo-ngoc-trai, xau-chuoi-ngoc, chon-man.
```

## Câu lệnh Gemini

```gemini-cau-hinh
ten: nen-tro-cung-ngoc
loai: concept
mau: khong
```

```gemini chung
EDIT the attached game screen image (do not redraw it from scratch): remove only the listed objects and repaint the area behind them so it looks like the empty seabed that was always there — continue the turquoise water gradient, the slanted soft sunbeams, the wavy water surface line, the small bubbles, the white sand floor, the coral, kelp, rocks and railings exactly as they appear around the removed object. Keep EVERYTHING else pixel-identical: same framing, same size and aspect ratio (wide 2.16:1, 1688 x 781), same colours, same flat 2D soft cartoon style, same line weight. Do not add any new object, character, text, letter, number or watermark. Do not crop, zoom, blur or change the lighting. The result is an empty background plate for a 2D game.
```

```gemini cau-ca
tham-chieu: design/screens/TroCungNgoc-cau-ca-ngang.png
Remove: the cream cloud-framed question plate at top centre, the three bait-hook icons top-left, the round cream score badge and the red close button top-right, the fishing rod, line and bubble float top-right, and all four fish (three carp with label ovals and the startled fish on the left). Keep the water surface, sunbeams, bubbles, sand, coral, kelp, the small pavilion bottom-left and the railings.
```

```gemini dua-ca-ve-hang
tham-chieu: design/screens/TroCungNgoc-dua-ca-ve-hang-ngang.png
Remove: the question plate, the three shell-pearl life icons, the score badge and the red close button, the fish with its label oval, the dotted trail and the pointing hand. KEEP the three rock caves with their picture signs and the empty cream plates below them exactly as they are (they are part of the background). Keep the water surface, sunbeams, bubbles, sand floor, coral and kelp.
```

```gemini mo-ngoc-trai
tham-chieu: design/screens/TroCungNgoc-mo-ngoc-trai-ngang.png
Remove: the question plate, the three shell-pearl life icons, the score badge and the red close button, the orange speaker button and its sound waves, the three giant open clams with their pearls and the light ring, and the pearl necklace slots at the bottom. Keep the water surface, sunbeams, bubbles, sand floor, railings, coral and kelp.
```

```gemini xau-chuoi-ngoc
tham-chieu: design/screens/TroCungNgoc-xau-chuoi-ngoc-ngang.png
Remove: the question plate, the three shell-pearl life icons, the score badge and the red close button, the long string with its cloud knots, the two strung pearls and the three dashed empty slots, and the five loose pearls with label ovals. KEEP the mother-of-pearl table, the long string on both sides and its two cloud knots (continue the bare string straight between the knots where the pearls were). Keep the sunbeams, bubbles, sand floor, coral and kelp.
```

```gemini chon-man
tham-chieu: design/screens/TroCungNgoc-chon-man-ngang.png
Remove: the question plate, the score badge and the red close button, all twenty numbered shell buttons with their stars and padlocks, the winding rope that connects them, the chibi child and its wooden disc, and the pagination arrows and page dots at the bottom. Keep the water surface, sunbeams, bubbles, sand floor, the carved stone on the left, coral and kelp.
```
