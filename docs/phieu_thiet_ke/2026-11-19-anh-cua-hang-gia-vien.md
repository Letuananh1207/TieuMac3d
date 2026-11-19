# Phiếu: Cửa hàng gia viên (kiểu 家園商店 摩尔 web) — ảnh mẫu Gemini (V-121)
- Trạng thái: chờ thiết kế (Gemini mẫu → người dùng chọn → code)
- Đợi bởi: V-20261119-121

Người dùng 2026-11-19: "tôi muốn bỏ hộp bán ở vườn và ngoài ra tôi muốn tạo 1 chỗ mua liên quan đến vườn như ở 摩尔 phiên bản
web" (ảnh: nút "家園商店" giỏ rau quả ở mép phải màn nhà; bảng cửa hàng tab 種子 / 道具, nhóm 速成 / 普通 / 長時…, thẻ hạt 4×2
có tên, hình hạt, giá, thời gian, thu hoạch, lật trang 1/2). Đã chốt: bán nông sản ở tab **Bán** trong cửa hàng (bỏ thùng thu
mua); mở bằng **nút hình mép phải, chỉ hiện ở nhà**; **Gemini vẽ mẫu trước**.

Giữ chất liệu túi đồ đã chốt "Giấy + son" (`design/concept/tui-do-kieu-moly/giay-son.png`): giấy kem, viền gỗ, điểm son,
chữ tiếng Việt (code viết), không chữ Hán. Ảnh 摩尔 chỉ là bố cục (`C:/ai3d/gemini/ref/moly-shop.png`, ngoài repo).
Tab: Hạt giống · Đạo cụ · Bán; nhóm hạt theo thời gian: Mau lớn · Thường · Lâu lớn.

## Câu lệnh Gemini

```gemini-cau-hinh
ten: cua-hang-gia-vien
loai: concept
tham-chieu: C:/ai3d/gemini/ref/moly-shop.png, design/concept/tui-do-kieu-moly/giay-son.png
mau: khong
```

```gemini chung
UI mockup for a cozy children's mobile game in a gentle ancient-Chinese fairy-tale world, landscape 16:9, one SHOP window floating over a softly blurred cute low-poly farm scene. Copy the LAYOUT of the first attached image (another game's garden shop — layout only, not its colours or characters) and the MATERIALS and colours of the second attached image (our game's bag window: cream rice-paper panels, warm wood-brown frame, vermilion-red accents, jade-green small details, soft rounded corners). Layout: a wide wooden-framed board; at the top centre a blank cream title plaque (no writing); a round vermilion close button at the top-right; under the title a row of THREE pill-shaped main tabs (first one selected, vermilion), and below it a row of THREE smaller folder tabs (first selected); the main area is a grid of 4 columns x 2 rows of item cards: each card has a blank small name strip on top, a big rounded parchment square with a cute seed or seed-pouch icon (sprout, peach pit, melon seed, bean, rice grain, flower bulb — all different), and under it three small rows each with a tiny icon and a number: a round copper coin + price, a small clock + time, a little harvest basket + yield; at the bottom a page switcher with two vermilion arrows and "1/2". A few soft vines and small flowers on the frame corners. Use ONLY digits and the arrows/"1/2" as text — NO letters, NO Chinese characters, no words anywhere; name strips and plaque stay blank. Polished, readable, cute, not cluttered.
```

```gemini ban-1
Version A: the wooden frame is simple and clean with gentle rounded corners, cards are light parchment with a thin brown inner line, selected tabs vermilion with cream icon-less blank labels.
```

```gemini ban-2
Version B: the frame looks like a small wooden market stall with a tiny tiled roof edge above the title plaque and two short posts at the sides wrapped with a green vine; cards slightly tilted parchment tags hung on little strings.
```

```gemini ban-3
Version C: the frame is a carved honey-wood board with jade-green round corner ornaments; cards are cream tiles with a soft vermilion top band; overall brighter and more playful.
```
