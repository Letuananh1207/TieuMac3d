# Phiếu: Kho nông trại + Cửa hàng nông trại kiểu 摩尔牧场 — ảnh mẫu Gemini (V-131)
- Trạng thái: chờ ảnh (người dùng làm tay trên Gemini)
- Đợi bởi: V-20261120-131

Người dùng 2026-11-20 (ảnh 摩尔 牧场): "trong giao diện nông trại tôi muốn có các chức năng như 摩尔 bản web" → chốt: **Cửa hàng
nông trại** chỉ bán **vật nuôi** (gà trắng, gà nâu, bò con, cá giống; thức ăn cá chuyển từ cửa hàng gia viên sang); **Kho nông trại** = thanh
ngang dưới màn chỉ hiện vật nuôi đang có trong kho (chưa thả), **chạm con vật trong thanh → thả vào nông trại**. Nút mở ở map Nông trại.
Ảnh 1 = ảnh 摩尔 người dùng gửi (chỉ học bố cục — dùng `C:/ai3d/gemini/ref/moly-shop.png` có sẵn; ảnh 摩尔 牧场 không lưu được); ảnh 2 = cửa hàng gia viên
đã chốt (khung sạp chợ, giấy kem / gỗ / son — dùng lại); ảnh 3 = cảnh nông trại trong game. Chữ do code viết — ảnh không chữ.

## Câu lệnh Gemini

```gemini-cau-hinh
ten: kho-cua-hang-nong-trai
loai: concept
tham-chieu: C:/ai3d/gemini/ref/moly-shop.png, design/concept/cua-hang-gia-vien/ban-2.png, design/screens/Canh-ga-tripo.png
mau: khong
```

```gemini chung
UI mockup for a cozy children's mobile game in a gentle ancient-Chinese fairy-tale world, landscape 16:9, over the cute low-poly farm scene of the THIRD attached picture (grass, bamboo chicken coop, wooden cow shed, round pond). Learn only the LAYOUT idea from the FIRST attached picture (another game's ranch — not its colours, characters or art). Use the materials and colours of the SECOND attached picture (our game's shop: wooden market-stall frame, cream paper cards, warm wood, vermilion accents). Animals drawn as cute round chibi soft 3D like the scene: a white hen, a light-brown hen, a round yellow calf, a small bag of baby fish. NO letters, NO words, NO Chinese characters anywhere — leave blank areas where text would go; only digits like "x2" or "30" allowed.
```

```gemini kho-1
FARM STORAGE BAR: the farm scene fills the screen; along the BOTTOM a long horizontal wooden shelf bar (cream paper inside a warm wood frame, rounded) holding 4 square cards in a row, each with one animal (white hen x2, brown hen x1, yellow calf x1, bag of baby fish x3) and a small number badge; a small rounded tab on the left end of the bar with a little barn icon (blank label area); a round vermilion close button at the right end. One card is highlighted with a soft glow and a small down-arrow showing "tap to release onto the farm". The rest of the screen is the farm, only a small round button at the top-right corner.
```

```gemini kho-2
Same FARM STORAGE BAR idea, Version B: the bar is smaller and floats above the bottom edge like a bamboo tray, cards are round wooden discs instead of squares, the animals peek out cutely; a tiny white hen is shown just landing on the grass near the coop with small sparkles, as if just released from the bar.
```

```gemini cua-hang
FARM SHOP panel in the SAME wooden market-stall frame as the SECOND attached picture (same roof/awning, same cream paper, same buttons), centred over the blurred farm: a blank title plaque at the top with a small barn icon; a grid of 4 big product cards (white hen, brown hen, yellow calf, bag of baby fish, then a bag of fish food), each card with the animal picture, a blank name strip, a coin icon with a price number (20, 25, 60, 8, 3) and a vermilion buy button (blank); a coin counter at the top-left; a round vermilion close button at the top-right.
```
