# Phiếu ảnh: NỀN SẠCH v2 cho 4 màn trò 2D Cung Ngọc (xoá vật khỏi 4 ảnh mẫu 2026-11-24.9)
- Trạng thái: đã chốt (2026-11-24.10)
- Đã vẽ: 2026-11-24.10 — 4 nền sạch `design/screens/TroCungNgoc-<trò>-v2-nen.png`, sao Gemini đã gỡ
- Đợi bởi: V-268 (4 màn trò Cung Ngọc riêng từng trò; thiết kế 2026-11-24.9 — `design/CHANGELOG.md`)
- Làm: **Claude Desktop** lái Gemini trên Chrome ("làm ảnh Gemini phiếu 2026-11-24-anh-nen-sach-v2-tro-cung-ngoc"), hoặc tay theo
  `C:/ai3d/gemini/HUONG-DAN-GOP.md` (`gemini_tay.py`).
- Mục đích: lấy **nền tĩnh sạch** của từng màn v2 (không HUD, không Tiểu Mặc, không vật chơi) để code đặt HUD, sprite nhân vật (cắt từ tờ tư thế
  `design/concept/tro-cung-ngoc/<trò>/tu-the.png`) và vật chơi lên. Giữ y nguyên cảnh tĩnh của màn, chỉ xoá các vật liệt kê.
- Thay phiếu cũ `2026-11-24-anh-nen-tro-cung-ngoc` (nền đáy biển chung, đã bỏ).
- Ảnh gốc: `design/screens/TroCungNgoc-{cau-ca,dua-ca-ve-hang,xau-chuoi-ngoc,mo-ngoc-trai}-v2-ngang.png` (1688 × 781).
- Nơi lưu khi chốt: `design/screens/TroCungNgoc-<trò>-v2-nen.png` (cùng cỡ 1688 × 781).
- Kiểm khi chốt: đặt bản nền lên ảnh gốc (nhấp nháy) — ngoài chỗ vật đã xoá không lệch; không thêm vật mới; không chữ; không mờ;
  **dấu sao Gemini góc phải dưới đã xoá** (vá bằng nền quanh).

## Dán vào canvas
```text
PHIẾU ẢNH: nền sạch v2 của 4 màn trò 2D Cung Ngọc — sửa ảnh (xoá vật), giữ nguyên nền. Ngang 844×390 (lưu 1688×781).
Lưu design/screens/TroCungNgoc-<trò>-v2-nen.png, trò: cau-ca, dua-ca-ve-hang, xau-chuoi-ngoc, mo-ngoc-trai.
```

## Câu lệnh Gemini

```gemini-cau-hinh
ten: nen-sach-v2-tro-cung-ngoc
loai: concept
mau: khong
```

```gemini chung
EDIT the attached game screen image (do not redraw it from scratch): remove only the listed objects and repaint the area behind them so it looks like the empty scene that was always there — continue the water gradient, the sunbeams, the surface line, the bubbles, the sand, coral, kelp, rocks, pillars and curtains exactly as they appear around each removed object. Keep EVERYTHING else pixel-identical: same framing, same size and aspect ratio (wide 2.16:1, 1688 x 781), same colours, same flat 2D soft cartoon style, same line weight. Also remove the small four-pointed Gemini sparkle star in the bottom-right corner and repaint it with the surrounding background. Do not add any new object, character, text, letter, number or watermark. Do not crop, zoom, blur or change the lighting. The result is an empty background plate for a 2D game.
```

```gemini cau-ca
tham-chieu: design/screens/TroCungNgoc-cau-ca-v2-ngang.png
Remove: the hanging wooden title plank at top centre with its two ropes, the three fish-hook life icons top-left, the round wooden score badge and the red close button top-right, the boy (Tieu Mac) AND the whole round wicker boat he sits in, the fishing rod, the fishing line, the hook and the orange float, and all five fish with their cream label ovals. Repaint the water where the boat was (continue the wavy surface line and the deep teal water). Keep the sky strip, the clouds, the small distant island with its pagoda, the water surface, the sunbeams, the bubbles, the deep gradient and the dim kelp silhouettes at the bottom corners. Remove the Gemini sparkle star bottom-right.
```

```gemini dua-ca-ve-hang
tham-chieu: design/screens/TroCungNgoc-dua-ca-ve-hang-v2-ngang.png
Remove: the red-gold lantern scroll banner at top centre with its hanging cords, the three lantern life icons top-left, the lantern score pill and the red close button top-right, the boy (Tieu Mac) with his lantern pole and lantern, the small fish and its speech-bubble label oval. KEEP the three rock caves with their empty cream signs below/above the entrances and glowing cave mouths exactly as they are, the coral reef, the glowing jellyfish, the kelp, the sunbeams, the sand and the glowing particles. Remove the Gemini sparkle star bottom-right (it sits on the right cave rock area: repaint the rock).
```

```gemini xau-chuoi-ngoc
tham-chieu: design/screens/TroCungNgoc-xau-chuoi-ngoc-v2-ngang.png
Remove: the gold-framed cream title plate at top centre, the three clamshell-pearl life icons top-left, the round cream score badge and the red close button top-right, the boy (Tieu Mac) standing at the left end of the table, all five large pearls and their five cream label ovals floating above the table. KEEP the whole throne hall (dragon pillars, hanging pearl curtains, drapes, arched aquarium windows, distant colonnade, tiled floor), the mother-of-pearl table, and the bare gold string lying along the table with its two cloud knots at both ends (the string stays empty, with no pearls on it). Remove the Gemini sparkle star bottom-right (repaint the floor).
```

```gemini mo-ngoc-trai
tham-chieu: design/screens/TroCungNgoc-mo-ngoc-trai-v2-ngang.png
Remove: the pink scallop-shell title frame at top centre, the three scallop life icons top-left, the conch score badge, the red close button and the orange speaker button with its sound waves top-right, the boy (Tieu Mac) with his diving bubble helmet at the left, the three open giant clams with their pearls, their cream oval labels on top and the small cream plates beside them. Repaint the sand where they were. Keep the sunlit white sand floor with its ripples, the sunbeams, the water gradient, the distant small fish, the kelp, the wooden fences, the coral, and the small loose shells and starfish on the sand. Remove the Gemini sparkle star bottom-right.
```
