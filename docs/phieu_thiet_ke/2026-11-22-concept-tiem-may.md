# Phiếu concept: tiệm may (trang phục) ở Khởi Nguyên Trấn (V-20261122-240)
- Trạng thái: đã chốt (2026-11-22.27) — chỗ 1 Phố Cổng Trấn, dáng A mặt tiền gỗ cổ
- Đợi bởi: V-20261122-240 (cửa hàng trang phục)

Người dùng 2026-11-22: thêm **tiệm trang phục** ở Khởi Nguyên Trấn. Công trình mới → ảnh concept trước (`decisions/0006`).
Tham khảo 摩尔 `docs/tham_khao/moly/trang-phuc.md`: một phòng có **quầy**, **gương**, **rèm phòng thử**, **sách mẫu đặt trên quầy**
(= chỗ chọn đồ, lật trang), người mẫu, NPC chủ tiệm. Dịch sang cổ trang: **tiệm may** một tầng mặt tiền gỗ. Biển **hoành phi**
(`design/concept/bien-ten/a-hoanh-phi.png`) để **trống chữ** — chữ do code viết, tiếng Việt (R-HUD-4); ảnh không có chữ Hán / số / chữ nào.

## 1. Chỗ đặt — người dùng chọn một
Toạ độ theo `npm run scene:check` (x đông, z nam) + `design/scene/scene.json` (plateaus, props, cây). Ảnh đánh dấu Canvas 3D
(`design/screens/TiemMay-cho-dat-*.png`): **chưa chụp** — Claude Desktop / phiên `/canh` chụp khi chọn (bước dưới).

| Chỗ | Ở đâu | Toạ độ / nền | Gần tiện ích | Vì sao | Điểm trừ |
|---|---|---|---|---|---|
| **1** (đề xuất) | **Phố Cổng Trấn, bờ đông, đối diện Tạp hoá** | tâm **(11; 30)**, nền ≈ **8 × 10 m** (x 7…15, z 25…35), quay **270°** (cửa nhìn tây ra đường chính), y = 0 | Tạp hoá (-11; 30) cách 22 m, hai bên đường rộng 8 m · đèn đá dọc phố · Quảng Trường 15 m · Cổng Trấn / bãi hạc đáp 20 m | "Phố mua sắm" thành hai dãy đối diện (Tạp hoá một bên, tiệm may một bên) giống phố 淘淘樂街; ai vào trấn cũng đi qua; nền phẳng sẵn | Bên đông chưa có bục `plateaus` (cần thêm bục y 0, x 7…16) và cây tùng (11; 22), (11; 38) sát hai đầu — giữ được nếu nhà ≤ 10 m |
| **2** | **Rìa đông Quảng Trường, trong Sân Cổ Thụ** | tâm **(22,5; -7,5)**, nền ≈ **9 × 7 m** (x 18…27, z -11…-4), quay **270°** (cửa nhìn tây ra quảng trường), y = 0 | Quảng Trường 5 m · Cổ thụ (21,5; -15,5) · Mặc Trì 15 m · Tạp hoá ≈ 40 m | Trung tâm hơn: người chơi thấy ngay từ quảng trường, cạnh cổ thụ lớn thành "góc phố thợ may" | Phải dời bồn hoa (25,6; -7), đá thái hồ (25,5; -11,5), đèn đá (26,5; -3) và đoạn lối lát (30; 3→-3) sát mép |

Nhà dùng khối kiểu mới (như `hoc-duong`): code đặt khối tạm + biển, model `.glb` thả sau (V-232 làm mẫu). Chọn xong → sửa dòng "SITE"
trong khối `chung` + `design/CHANGELOG.md` khi chốt.

## Câu lệnh Gemini

```gemini-cau-hinh
ten: tiem-may
loai: concept
tham-chieu: design/concept/gia-vien-moi/san-nha.png, design/concept/bien-ten/a-hoanh-phi.png, design/concept/lop-hoc/a-giang-duong-tua-vach.png
mau: khong
```

```gemini chung
Concept art for a cozy children's mobile game in a gentle ancient-Chinese fairy-tale world, soft low-poly clay 3D exactly like the first attached picture (matte, rounded, warm colours, soft daylight, chibi child in a pale-blue hanfu with a black hair bun, 2.1 m tall for scale; the third attached picture shows the same clay style for a building). The subject is a TAILOR SHOP / clothing boutique of the old-style town: a single-storey wooden-fronted shop, about 8 m wide and 7 m deep, grey tiled roof with gently upturned eaves, warm wooden shopfront with a lattice window and a wide open doorway, a wooden counter visible inside. In front of the door: a wooden clothes rack hung with colourful hanfu robes and sashes, and one wooden mannequin dressed in a robe. Dyed-cloth curtains in indigo, madder-red and ochre hang under the eaves as a canopy. Above the entrance hangs a horizontal name plaque in exactly the style of the second attached picture (dark-red lacquer, carved gold cloud border, cream inner panel) — the plaque face is BLANK. NO letters, NO Chinese characters, NO numbers, no text anywhere. SITE: on a stone-paved old street of the town, a plain stone-paved street with stone lanterns and a pine tree beside it. View from the street, slightly from above, three-quarter angle. Landscape 16:9.
```

```gemini kieu-4
ONE single image split into a 2 x 2 grid of four equal panels separated by thin cream gaps, NO text, NO letters, NO Chinese characters anywhere, blank plaques only. Every panel: soft low-poly clay 3D exactly like the attached pictures, the SAME stone-paved street with a stone lantern and a pine tree, a single-storey tailor shop with a wooden front, a counter inside, a clothes rack of hanfu robes and a wooden mannequin in front of the door, dyed-cloth curtains, a blank dark-red hoanh-phi plaque above the door, the chibi child standing in front for scale. Panel top-left "classic wooden front": symmetrical shop, red pillars, lattice windows both sides of the door, indigo cloth awning, a long clothes rack along the front, mannequin at the left. Panel top-right "corner shop with side wing": L-shaped, a main shop plus a small fitting-room wing at the side behind a madder-red curtain door, round window, mannequin pair in the window. Panel bottom-left "shop with bolts of cloth": half-open front, rolled bolts of dyed fabric stacked on a wooden shelf on the porch, hanging lengths of cloth dyeing red, ochre and indigo like banners from the eaves, a low bench, one mannequin. Panel bottom-right "gabled shop with raised porch": a few steps up to a covered porch, a big round moon window beside the door, upturned hip-and-gable roof in green-grey tiles, two mannequins and a hanging rack on the porch, a small stone lantern at the step.
```

```gemini kieu-chon
tham-chieu: C:/ai3d/gemini/ra/tiem-may/kieu-4-1.png
Large version of the chosen panel from the attached 2 x 2 sheet (replace this line with the chosen style's description from block kieu-4 before running): same stone street, same tailor shop about 8–10 m wide, roof ridge about 5 m above the ground (about 2.4 times the child), clothes rack, mannequin, dyed-cloth curtains, blank plaque.
```

```gemini trong-tiem
Interior of the old-style tailor shop, same soft low-poly clay style: a warm wooden room seen from the doorway, a long wooden COUNTER across the middle with a big open pattern BOOK (sample catalogue, pages blank, no text) lying on it with a small brass abacus, a large standing bronze MIRROR in a carved wooden frame on the right wall, a hanging fitting-room CURTAIN in madder-red cloth in the back-left corner, a wooden shelf of folded dyed cloth in indigo, ochre and green on the left wall, a wooden mannequin in a robe beside the counter, hanging robes on a rail. Behind the counter the shop owner NPC: a friendly middle-aged woman tailor with a bun and a wooden pin, a cream apron over a plum-coloured robe, a measuring tape around her neck. A chibi child in a pale-blue hanfu stands by the counter for scale. Paper lattice windows let in soft daylight. NO letters, NO Chinese characters, NO numbers, no text anywhere. Landscape 16:9.
```

## Kết quả
- Chờ Claude Desktop làm: `kieu-4` (lưới 2×2) + `trong-tiem` — "làm ảnh Gemini phiếu tiem-may" → `C:/ai3d/gemini/ra/tiem-may/`.
- Sau đó: người dùng chọn **chỗ 1 / 2** + **ô** → chụp Canvas 3D đánh dấu chỗ (`design/screens/TiemMay-cho-dat-1.png`, `-2.png`; `npm run build:design`)
  → `kieu-chon` → chốt `design/concept/tiem-may/<kieu>.png`, `trong-tiem.png` + mục `design/CHANGELOG.md` → mới sửa đặc tả / code.
- 2026-11-22: ảnh `C:/ai3d/gemini/ra/tiem-may/kieu-4-1.png` (4 dáng), `trong-tiem-1.png`, `kieu-chon-1.png` (bản to dáng A). Người dùng chọn **chỗ 1 + dáng A** → 2026-11-22.27.
