# Phiếu: Bảng ao cá kiểu 摩尔鱼塘 — ảnh mẫu Gemini (V-130)
- Trạng thái: chờ thiết kế (Gemini mẫu → người dùng chọn → code; cơ chế nuôi cá theo kế hoạch `docs/tasks/2026-11-20-nuoi-ca.md`)
- Đợi bởi: V-20261120-130

Người dùng 2026-11-20: "khi click vào ao cá thì sẽ hiện như này như 摩尔 web" (ảnh: bảng khung đá cuội, biển đá tiêu đề "Ao
cá" có hình cá vàng, dòng nhắc cách câu, thanh đói của đàn cá + số, lưới 6×3 ô nước có cá các loài, lật trang, nút đóng).
Chốt: **nuôi cá như 摩尔** (đàn cá trong ao, thả cá giống mua ở Cửa hàng gia viên, thanh đói, cho ăn); **Gemini vẽ mẫu trước**.
Ảnh 摩尔 chỉ là bố cục (`C:/ai3d/gemini/ref/moly-ao-ca.png`, ngoài repo). Chất liệu game: giấy kem / gỗ / son của túi đồ
(`design/concept/tui-do-kieu-moly/giay-son.png`) + đá cuội xám của ao (`design/screens/Canh-ao-ca-moly.png`). Chữ do code viết.

## Câu lệnh Gemini

```gemini-cau-hinh
ten: bang-ao-ca
loai: concept
tham-chieu: C:/ai3d/gemini/ref/moly-ao-ca.png, design/concept/tui-do-kieu-moly/giay-son.png, design/screens/Canh-ao-ca-moly.png
mau: khong
```

```gemini chung
UI mockup for a cozy children's mobile game in a gentle ancient-Chinese fairy-tale world, landscape 16:9: one FISH POND panel floating over a softly blurred cute low-poly farm scene with a pond. Copy the LAYOUT of the first attached image (another game's fish pond panel — layout only, not its colours, fish designs or characters); use the colours/materials of the second image (cream paper, warm wood, vermilion accents) and the smooth light-grey pebble stones of the third image. Layout: the whole panel framed by a ring of big smooth rounded pale-grey pebbles; at the top centre a big flat stone plaque with a small cute goldfish icon and a BLANK area for a title; under it a thin blank strip for a hint line; at the top-left a round wooden badge with a small fish-food bowl icon next to a horizontal bar (soft teal fill, almost full) with a number "1440/1440"; the main area is a light blue-teal water surface with gentle ripple pattern divided by thin white lines into a grid of 6 columns x 3 rows; each cell holds one cute chibi fish or pond creature seen from the side (crucian carp, koi, little goldfish, catfish, river shrimp, small turtle — soft low-poly 3D look, pastel, friendly eyes), a few cells empty; at the bottom centre a small stone with two vermilion arrows and "1/1"; a round vermilion close button at the top-right. Only digits, "/" and arrows as text — NO letters, NO Chinese characters, no words anywhere; plaque and hint strip blank. Polished, readable, cute.
```

```gemini ban-1
Version A: pebble frame thick and chunky, water area bright clear teal, fish cells with very faint round shadows.
```

```gemini ban-2
Version B: pebble frame thinner with small green moss and two tiny lotus leaves on the corners, water a deeper jade-teal, the hunger bar in warm orange.
```

```gemini ban-3
Version C: the frame mixes pebbles with a wooden plank top bar holding the title plaque, cells look like little round lily-pad pools.
```
