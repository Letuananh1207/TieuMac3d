# Phiếu concept: biển tên trong game (Nhà của ta, Tạp hoá, Quảng trường, Nông trại …) (V-188)
- Trạng thái: đã chốt (2026-11-22.3) — A hoành phi, cỡ nhỏ hơn
- Đợi bởi: V-20261122-188

Người dùng 2026-11-22 (ảnh biển "Nhà của ta": tấm chữ nhật phẳng nâu đen, viền vàng mảnh, chữ vàng serif): "tôi không hài lòng với các
biển tên trong game nó quá xấu". Biển dựng bằng code (`web/src/scene/signAtlas.ts` — mặt chữ vẽ canvas; khung là khối phẳng). Chữ do code
viết (tiếng Việt, R-HUD-4) — ảnh để **trống chỗ chữ** hoặc chữ giả không đọc được; game sẽ dùng khung / chất liệu từ ảnh chốt.

## Câu lệnh Gemini

```gemini-cau-hinh
ten: bien-ten
loai: concept
tham-chieu: design/concept/gia-vien-moi/san-nha.png, design/concept/cong-nong-trai/cong-tre-mai-rom.png
mau: khong
```

```gemini chung
Game asset concept sheet for a cozy children's mobile game in a gentle ancient-Chinese fairy-tale world, soft low-poly clay 3D style exactly like the attached pictures (matte, rounded, warm colours, soft light). Show ONE kind of wooden name signboard for buildings (like a house name plaque hung above a door), large and centred, front view slightly from below, on a plain light background, plus a small inset of the same sign mounted above the wooden door of the house from the first picture. The sign face has a BLANK area where the name will be written later — NO letters, NO Chinese characters, NO text of any kind. Landscape 16:9.
```

```gemini kieu-a
Style A "carved horizontal plaque" (hoành phi): a thick dark-red lacquered wooden plaque with a raised carved border of auspicious clouds in soft gold, rounded corners, two small carved cloud ears on the left and right ends, a smooth warm-cream inner panel for the name, hung by two short gold cords.
```

```gemini kieu-b
Style B "cozy hanging board": a chunky light honey-wood board with rounded edges and visible wood grain, hanging from two twisted ropes on a small wooden bar, a sprig of pink peach blossoms and a tiny green leaf tucked on one top corner, a soft cream painted panel in the middle for the name.
```

```gemini kieu-c
Style C "mini roofed signboard": a dark-wood sign framed by two slim red posts, crowned with a tiny grey tiled roof with curved eaves, a small red paper lantern hanging at each side, a vermilion inner panel with a thin gold edge for the name.
```

```gemini kieu-d
Style D "scroll banner": a horizontal cream paper scroll with dark-wood rollers at both ends and small red tassels, pinned on a short wooden board, a soft vermilion seal dot in one corner, the paper area blank for the name.
```

## Kết quả (2026-11-22)
- Ảnh `C:/ai3d/gemini/ra/bien-ten/luoi-4kieu-1.png`. Người dùng: "Tôi nghĩ A nhưng nó đang quá lớn" → biển quá to so với nhà → chốt A, dựng nhỏ lại (2026-11-22.3).
