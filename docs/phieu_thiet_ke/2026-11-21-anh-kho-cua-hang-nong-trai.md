# Phiếu: Kho nông trại + Cửa hàng nông trại kiểu 摩尔牧场 — ảnh mẫu Gemini (V-131)
- Trạng thái: đã chốt (2026-11-21.1) — kho bản 1 (gỗ), cửa hàng, tab Tất cả · Gia cầm · Cá
- Đợi bởi: V-20261120-131

Người dùng 2026-11-20 (ảnh 摩尔 牧场): "trong giao diện nông trại tôi muốn có các chức năng như 摩尔 bản web" → chốt: **Cửa hàng
nông trại** chỉ bán **vật nuôi** (gà trắng, gà nâu, bò con, cá giống; thức ăn cá chuyển từ cửa hàng gia viên sang); **Kho nông trại** = thanh
ngang dưới màn chỉ hiện vật nuôi đang có trong kho (chưa thả), **chạm con vật trong thanh → thả vào nông trại**. Nút mở ở map Nông trại.
Ảnh 1 = ảnh 摩尔 牧场 người dùng gửi 2026-11-21 (`C:/ai3d/gemini/ref/moly-nong-trai.png` — thanh kho mở + 2 nút phải; `moly-nong-trai-nut.png` cận 2 nút). Lần 1 câu lệnh tả lỏng, người dùng: "không giống như ảnh của tôi" → lần 2 bám **sát bố cục ảnh 1**, chỉ đổi chất liệu / con vật; ảnh 2 = cửa hàng gia viên
đã chốt (khung sạp chợ, giấy kem / gỗ / son — dùng lại); ảnh 3 = cảnh nông trại trong game. Chữ do code viết — ảnh không chữ.

## Câu lệnh Gemini

```gemini-cau-hinh
ten: kho-cua-hang-nong-trai
loai: concept
tham-chieu: C:/ai3d/gemini/ref/moly-nong-trai.png, C:/ai3d/gemini/ref/moly-nong-trai-nut.png, design/concept/cua-hang-gia-vien/ban-2.png, design/screens/Canh-ga-tripo.png
mau: khong
```

```gemini chung
UI mockup for a cozy children's mobile game, landscape 16:9. RECREATE THE SAME SCREEN LAYOUT AS THE FIRST ATTACHED PICTURE, element by element, at the same positions and sizes (the SECOND picture is a close-up of its two right-side buttons). Only change the art: the world is the soft low-poly farm of the FOURTH picture (grass, bamboo chicken coop with a tiled roof, wooden cow shed, round pond ringed with pebbles and red round sitting cushions), and every UI piece uses the materials of the THIRD picture (warm wood, cream paper, vermilion red accents, soft rounded shapes) instead of the orange cartoon frame. Animals and items are cute round chibi soft 3D: white hen, light-brown hen, fluffy yellow chick, round yellow calf, small blue fish, little goldfish, bag of baby fish, egg. NO letters, NO words, NO Chinese characters anywhere — labels are blank strips; only small digits are allowed.
```

```gemini kho-1
FARM STORAGE OPEN — copy picture 1 exactly: (a) on the RIGHT EDGE, vertically stacked like picture 2: a farm-shop button = a small wooden bucket with a cute chick peeking out, with a blank cream ribbon label under it; right below, a farm-storage button = an empty woven bamboo basket, with a blank label; under them a small house-with-hammer button. (b) at the BOTTOM, a wide rounded panel spanning ~85 % of the width: on its top-left edge THREE folder tabs (first tab active, each tab = small icon + blank label: a 4-square grid icon, a chick icon, an egg-with-wings icon); inside, a long cream strip with a LEFT ARROW, then a single row of 10 rounded-square cards with thin wooden borders, each card one item with a small number at its bottom-right (yellow chick 1, goldfish 11, white hen 2, brown hen 1, egg 12, calf 1, blue fish 4, bag of baby fish 3, …), then a RIGHT ARROW; a round vermilion close X at the panel's top-right corner. (c) The farm fills the rest of the screen: animals walking, the pond with red cushions and fishing rods at the right.
```

```gemini kho-2
Same as above but the bottom panel frame is light bamboo instead of dark wood, the cards are cream paper squares with a soft green corner tab, and the right-side shop/storage buttons sit on small round stone bases.
```

```gemini cua-hang
FARM SHOP OPEN: same farm screen and same right-side buttons as picture 1; the farm-shop panel is open in the centre, built with the SAME market-stall frame as the THIRD picture (same awning, cream paper, vermilion buttons): a blank title plaque with a small bucket icon; a grid of product cards (white hen, brown hen, round yellow calf, bag of baby fish, bag of fish food), each with the picture, a blank name strip, a coin icon + price digits (20, 25, 60, 8, 3) and a vermilion buy button (blank); a coin counter top-left; a round vermilion close button top-right.
```
