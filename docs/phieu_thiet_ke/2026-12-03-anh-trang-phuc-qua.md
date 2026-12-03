# Phiếu: bộ ảnh 4 góc 7 món trang phục quà điểm trò (V-287, phần C của V-265)
- Trạng thái: chờ ảnh (Claude Desktop làm Gemini → người dùng duyệt → Tripo → Claude cắt món)
- Đợi bởi: kế hoạch `docs/tasks/2026-11-24-diem-tro-choi.md` nhiệm vụ 11 (trang phục cắt món `model-tach.mjs` → `design/models/do/`); phiếu mẹ `2026-11-24-concept-qua-diem-tro.md` mục (C)
- **Thước: nhân vật cao ≈ 2,1 m** (`GLB_HEIGHT`); đầu ≈ 0,7 m cao × 0,6 m rộng; búi tóc đỉnh đầu cao ≈ 2,1 m.
- Mẫu làm theo: `2026-11-22-anh-4-goc-trang-phuc.md` (cùng quy ước, cùng cấu hình Tripo). Neo phong cách: ảnh nhân vật đã duyệt
  `design/models/anh/nhan-vat-*.png` (Nam), `nhan-vat-nu-*.png` (Nữ) + hình minh hoạ đã chốt 2026-12-03.1 `design/icons/nguon/qua-*.png`
  (đúng dáng / màu từng món).

## Khe (chỗ mặc) trong code — soát `web/src/zones/trangPhuc.ts`, `web/src/player/trangPhucRig.ts`
`OUTFIT_SLOTS` = dau · mat · co · tay · than · chan · trang-tri. **Cả 7 khe cần đều ĐÃ CÓ — không cần code khe mới** (phiếu mẹ ghi A12 Túi lưới =
"trang trí", nên không cần khe "lưng"; túi gắn xương `Hips` như `tui-sach`). Phần code còn lại là việc thường của nhiệm vụ 11 (không phải khe mới):
thêm dòng danh mục `trangPhuc.ts` ↔ `outfit.dart`, dòng `GAN_CUNG` món cứng, `BAN_NU` cho áo (xem dưới).

| # | Mã (= mã hình `qua-<mã>`) | Món · khe | Kiểu | Ảnh 4 góc là | Số ảnh |
|---|---|---|---|---|---|
| 1 | `can-cau-tre` | Cần câu tre · tay (A1) | cứng (`cung`, xương tay) | món riêng, không người | 4 |
| 2 | `vong-ngoc-trai` | Vòng ngọc trai · cổ (A8) | cứng (`cung`, xương cổ / Spine2 như `khan-lua`) | món riêng | 4 |
| 3 | `tram-ngoc-rong` | Trâm ngọc rồng · đầu (A9) | cứng (`cung`, xương Head như `tram-hoa-dao`) | món riêng | 4 |
| 4 | `tui-luoi` | Túi lưới mò ngọc · trang trí (A12) | cứng (`cung`, xương Hips như `tui-sach`) | món riêng | 4 |
| 5 | `sao-truc` | Sáo trúc · tay (B6) | cứng (`cung`, xương tay) | món riêng | 4 |
| 6 | `ao-toi` | Áo tơi ngư phủ · thân (A2) | lưới (`luoiThan`, che thân + tay) | Tiểu Mặc đủ người, đổi áo — **Nam** | 4 |
| 7 | `ao-toi-nu` | (như trên) — **Nữ** | lưới | Tiểu Mặc Nữ đủ người | 4 |
| 8 | `ao-cam-su` | Áo cầm sư · thân (B7) | lưới | Tiểu Mặc đủ người — **Nam** | 4 |
| 9 | `ao-cam-su-nu` | (như trên) — **Nữ** | lưới | Tiểu Mặc Nữ đủ người | 4 |

**Tổng 9 bộ × 4 góc = 36 ảnh** (7 món; hai áo mỗi áo 2 bản giới). Lưu ý: `BAN_NU` ở code hiện **rỗng** (chưa áo nào có bản nữ riêng); hai áo này
là áo đầu tiên có bản nữ → nhiệm vụ 11 thêm `ao-toi`, `ao-cam-su` vào `BAN_NU` (file `do/<mã>-nu.glb`, hàm đã chọn sẵn — `trangPhuc.ts:156`). **Đó là
quyết định của phiên code, phiếu này chỉ cấp ảnh** (nếu muốn chỉ làm bản Nam trước thì bỏ mục 7, 9 — hỏi người dùng).

## Thứ tự làm (Claude Desktop, MỘT tab Gemini, lần lượt, xong món nào báo ngay)
1. Món cứng, dễ, không cần ảnh nền người: **1 `can-cau-tre` → 5 `sao-truc` → 3 `tram-ngoc-rong` → 2 `vong-ngoc-trai` → 4 `tui-luoi`**
   (bắt đầu hai món thanh dài để kiểm hướng "trái / phải của vật" sớm).
2. Món lưới: **6 `ao-toi` → 8 `ao-cam-su`** (Nam, đính `nhan-vat-*.png` đúng góc), rồi **7, 9** Nữ (đính `nhan-vat-nu-*.png`; giữ tóc / mặt / dáng
   Nữ, chỉ đổi áo).
3. Mỗi món: người dùng duyệt (điểm kiểm bên dưới) → `gemini-anh.sh chot` → `design/models/anh/<mã>-{truoc,trai,sau,phai}.png` (vuông 1024).
4. Sau chốt: người dùng chạy Tripo (cấu hình như phiếu mẫu: **cứng** = không rig, Polycount ≤ 8000, Texture 2K, Remove Lighting tắt; **lưới** =
   Multiview, Polycount 16000, Rig Humanoid Skeleton Mixamo; **Left ← `-trai`, Right ← `-phai`**) → `C:\ai3d\tripo\<mã>-lowpoly.glb` → Claude
   `node scripts/model-tach.mjs … --cung --ten <mã>` (cứng, kèm `GAN_CUNG`) / `--vung than,tay --ten <mã>` (lưới) → `design/models/do/`, dòng
   `design/models/LICENSES.md`, soát Canvas 3D 4 góc + đi / chạy / ngồi, nhiệm vụ 11.

## Quy ước chung (mọi món)
- Phong cách: đất sét mờ trầm ấm, mịn như đồ chơi vinyl, bề mặt tròn mềm (KHÔNG mảng phẳng low-poly), đồ dân dã / học trò thời Tống — không cung đình,
  không gấm vàng, không hiện đại. **Không chữ Hán, không chữ / số / logo trên đồ hay nền** (R-HUD-4).
- Nền trơn phẳng xám nhạt `#DDDDDD`, không đĩa bóng, không bóng đổ, ảnh vuông 1:1, chính giữa.
- **Món lưới**: mỗi góc đính đúng ảnh gốc cùng góc (Nam `design/models/anh/nhan-vat-{truoc,trai,sau,phai}.png`; Nữ `nhan-vat-nu-{…}.png`); CHỈ đổi áo,
  giữ NGUYÊN dáng chữ A (tay hơi dang, tay áo không chạm thân), tỉ lệ, đầu, tóc, mặt, tay, giày, góc máy, khung hình, nền.
- **Món cứng**: ảnh riêng món đó, không người, không giá treo, 4 góc orthographic ngang tầm, trục thẳng (cần câu / sáo / trâm đặt **thẳng đứng**,
  đầu trên — để Tripo dựng đúng trục; hướng chéo như hình minh hoạ chỉ để tham khảo màu / chi tiết).
- **Tên tệp** `<mã>-{truoc,trai,sau,phai}.png`; **`-trai` = bên TRÁI CỦA VẬT** (mặt / đầu trước chỉ sang TRÁI ảnh), `-phai` ngược lại; góc ngang đúng 90°,
  không 3/4; góc sau không thấy mặt. Nếu Gemini chỉ ra ¾ cho dáng tròn → dùng **bảng xoay 4 hình** ("3D CHARACTER / OBJECT TURNAROUND MODEL SHEET",
  trước · nghiêng trái · sau · nghiêng phải, cùng cỡ, cùng đường đất) rồi cắt hình 2 và 4.
- Vật đối xứng (vòng ngọc trai, sáo, cần câu): có thể tạo một góc bên rồi `chot … phai=lat-trai`.
- Lấy ảnh qua "Sao chép hình ảnh" + clipboard nếu Chrome chặn tải; gặp lỗi mã 7 / trang CAPTCHA → dừng, báo người dùng (không mở nhiều tab).

## Cấu hình + câu lệnh Gemini

### 1. `can-cau-tre` — Cần câu tre (cứng, khe Tay)
Thước: dài ≈ 1,6 m (cao hơn nhân vật một chút, đặt thẳng đứng), thân tre ≈ 0,06 m, **không dây câu thõng dài / không phao** (dây ngắn quấn gọn quanh ngọn
cho mô hình gọn; phao đỏ trắng nhỏ buộc ở ngọn sát cần). Điểm kiểm: tre vàng #C9A85A, khoen kim loại xám nhỏ, cán bọc dây nâu #7A5C45 ở gốc, đúng tông hình `qua-can-cau-tre.png`.

```gemini-cau-hinh
ten: can-cau-tre
loai: cong-trinh
tham-chieu: design/models/anh/nhan-vat-truoc.png, design/icons/nguon/qua-can-cau-tre.png
mau: truoc
day: 75
ngang: 80
nen: #DDDDDD
```

```gemini chung
3D game asset for a cozy children's mobile game, in the soft matte clay / vinyl-toy style of the first attached picture (perfectly smooth rounded surfaces, gentle soft shading, NOT faceted low-poly planes). The second attached picture shows the exact object, colours and details: keep them. The object: ONE bamboo fishing rod standing perfectly upright (handle end down, tip up), about 1.6 m long and 0.06 m thick: straight golden bamboo #C9A85A with two small grey ring guides, a grip wrapped in brown cord #7A5C45 at the bottom with a small golden cap ring, and at the tip a very short thin line wound neatly with a tiny red-and-white float tied close to the rod (no long hanging line, no hook hanging down). Humble fisherman style: no gold, no decoration. Object alone, centred, on a plain flat light-grey background #DDDDDD, no shadow plate, no hand, no person, no other objects, no text, no logo, no watermark, square 1:1 image. Simple big shapes, few small details.
```

```gemini truoc
STRICT FRONT VIEW, orthographic, camera exactly level: the whole rod upright, ring guides facing the camera.
```

```gemini trai
STRICT SIDE VIEW from the LEFT of the rod, orthographic, camera exactly level, 90 degrees: the ring guides and the float point to the LEFT edge of the image.
```

```gemini sau
STRICT BACK VIEW, orthographic, camera exactly level, from directly behind: the rod seen from the side opposite the guides.
```

```gemini phai
STRICT SIDE VIEW from the RIGHT of the rod, orthographic, camera exactly level, 90 degrees: the ring guides and the float point to the RIGHT edge of the image.
```

### 2. `vong-ngoc-trai` — Vòng ngọc trai (cứng, khe Cổ)
Thước: vòng quanh cổ đường kính ngoài ≈ 0,5 m, hạt ngọc ≈ 0,06 m, **vòng hở không có cổ** (lòng rỗng), đặt đứng (trục vòng nằm ngang, mặt vòng quay ra trước), một viên ngọc hồng lớn ≈ 0,1 m ở giữa trước. Điểm kiểm: ngọc trắng ngà bóng mờ, viên giữa hồng nhạt #E8B4B8, khoá nhỏ ở sau gáy, không chữ.

```gemini-cau-hinh
ten: vong-ngoc-trai
loai: cong-trinh
tham-chieu: design/models/anh/nhan-vat-truoc.png, design/icons/nguon/qua-vong-ngoc-trai.png
mau: truoc
day: 75
ngang: 80
nen: #DDDDDD
```

```gemini chung
3D game asset for a cozy children's mobile game, in the soft matte clay / vinyl-toy style of the first attached picture (perfectly smooth rounded surfaces, gentle soft shading, NOT faceted low-poly planes). The second attached picture shows the exact object: keep its pearls and colours. The object: ONE pearl necklace shaped as a round ring standing upright like a collar (the ring plane faces the camera; the middle is an EMPTY hole, NO neck, NO head, NO person, NO mannequin), about 0.5 m across, about 24 round soft ivory-white pearls (each about 0.06 m) in a single row, with ONE larger soft pink pearl #E8B4B8 (about 0.1 m) at the bottom centre of the front and a tiny plain clasp at the back. No gold, no jade, no tassel, no pattern. Object alone, centred, on a plain flat light-grey background #DDDDDD, no shadow plate, no other objects, no text, no logo, no watermark, square 1:1 image. Simple big shapes. The FRONT is the side with the large pink pearl.
```

```gemini truoc
STRICT FRONT VIEW, orthographic, camera exactly level: the ring faces the camera, the large pink pearl at the bottom centre.
```

```gemini trai
STRICT SIDE VIEW from the LEFT of the necklace, orthographic, camera exactly level, 90 degrees: the ring seen edge-on as a thin line of pearls; the FRONT (pink pearl) is toward the LEFT edge of the image.
```

```gemini sau
STRICT BACK VIEW, orthographic, camera exactly level, from directly behind: the inside of the ring with the tiny clasp at the top-back, the pink pearl hidden at the front.
```

```gemini phai
STRICT SIDE VIEW from the RIGHT of the necklace, orthographic, camera exactly level, 90 degrees: the ring seen edge-on; the FRONT (pink pearl) is toward the RIGHT edge of the image.
```

### 3. `tram-ngoc-rong` — Trâm ngọc rồng (cứng, khe Đầu)
Thước: dài ≈ 0,5 m, **đặt thẳng đứng** (rồng ở trên, mũi nhọn ở dưới), rồng cuộn ≈ 0,16 m rộng ôm một viên ngọc trai trắng. Điểm kiểm: ngọc bích xanh nhạt #A8D5BA (như hình minh hoạ), thân trâm tròn mịn, rồng chibi bụ bẫm cuộn tròn nhìn sang TRÁI ở góc trước, viên ngọc trai trắng ở giữa vòng rồng; không vàng, không tua rua; vật cắm búi nên đuôi trâm không quá nhọn dài.

```gemini-cau-hinh
ten: tram-ngoc-rong
loai: cong-trinh
tham-chieu: design/models/anh/nhan-vat-truoc.png, design/icons/nguon/qua-tram-ngoc-rong.png
mau: truoc
day: 75
ngang: 80
nen: #DDDDDD
```

```gemini chung
3D game asset for a cozy children's mobile game, in the soft matte clay / vinyl-toy style of the first attached picture (perfectly smooth rounded surfaces, gentle soft shading, NOT faceted low-poly planes). The second attached picture shows the exact object and colours: keep them. The object: ONE pale-green jade hairpin standing perfectly upright (dragon end up, pointed tip down), about 0.5 m long: a smooth round jade shaft #A8D5BA, and at the top a chunky cute chibi dragon curled in a loop, about 0.16 m wide, holding one round white pearl in the middle of its coil. Simple rounded shapes, no fine scales, no gold, no tassels. Object alone, centred, on a plain flat light-grey background #DDDDDD, no shadow plate, no hair, no person, no other objects, no text, no logo, no watermark, square 1:1 image. Simple big shapes, few small details. The FRONT is the side where the dragon's face and the pearl face the camera.
```

```gemini truoc
STRICT FRONT VIEW, orthographic, camera exactly level: the dragon coil with the white pearl facing straight at the camera, the shaft below.
```

```gemini trai
STRICT SIDE VIEW from the LEFT of the pin, orthographic, camera exactly level, 90 degrees: the dragon coil seen edge-on, the dragon's head points toward the LEFT edge of the image.
```

```gemini sau
STRICT BACK VIEW, orthographic, camera exactly level, from directly behind: the back of the dragon coil and the back of the pearl setting, the shaft below.
```

```gemini phai
STRICT SIDE VIEW from the RIGHT of the pin, orthographic, camera exactly level, 90 degrees: the dragon coil seen edge-on, the dragon's head points toward the RIGHT edge of the image.
```

### 4. `tui-luoi` — Túi lưới mò ngọc (cứng, khe Trang trí, gắn Hips)
Thước: túi lưới ≈ 0,4 m cao × 0,3 m rộng × 0,2 m dày (to hơn nắm tay), dây đeo thành vòng kín gọn ≈ 0,5 m (không thõng chạm đất), bên trong thấy một vỏ trai mở có ngọc hồng. Điểm kiểm: dây thừng gai vàng nhạt #C9B48E, mắt lưới thưa to (không li ti), vỏ trai xám nâu + ruột ngọc trắng hồng, không chữ.

```gemini-cau-hinh
ten: tui-luoi
loai: cong-trinh
tham-chieu: design/models/anh/nhan-vat-truoc.png, design/icons/nguon/qua-tui-luoi.png
mau: truoc
day: 75
ngang: 80
nen: #DDDDDD
```

```gemini chung
3D game asset for a cozy children's mobile game, in the soft matte clay / vinyl-toy style of the first attached picture (perfectly smooth rounded surfaces, gentle soft shading, NOT faceted low-poly planes). The second attached picture shows the exact object and colours: keep them. The object: ONE fisherman's rope-net bag for gathering pearls, upright, about 0.4 m tall, 0.3 m wide and 0.2 m thick: a pear-shaped bag of coarse light-hemp rope #C9B48E with BIG loose net squares (no tiny mesh), a gathered neck at the top tied with a rope knot, a shoulder rope #C9B48E gathered into a neat short closed loop (not hanging to the floor), and inside the net two grey-brown oyster shells, one open showing a soft white-pink pearl. Humble fisherman style: no gold, no decoration. Object alone, centred, on a plain flat light-grey background #DDDDDD, no shadow plate, no person, no other objects, no text, no logo, no watermark, square 1:1 image. Simple big shapes, few small details. The FRONT is the side where the open oyster with the pearl is visible.
```

```gemini truoc
STRICT FRONT VIEW, orthographic, camera exactly level: the net bag with the open oyster and pearl visible, the rope loop rising behind.
```

```gemini trai
STRICT SIDE VIEW of the bag's LEFT side, orthographic, camera exactly level, 90 degrees: the FRONT (open oyster side) faces the LEFT edge of the image; the rope loop at the top.
```

```gemini sau
STRICT BACK VIEW, orthographic, camera exactly level, from directly behind: the plain net from the back, the closed shells inside, the rope loop.
```

```gemini phai
STRICT SIDE VIEW of the bag's RIGHT side, orthographic, camera exactly level, 90 degrees: the FRONT (open oyster side) faces the RIGHT edge of the image; the rope loop at the top.
```

### 5. `sao-truc` — Sáo trúc (cứng, khe Tay)
Thước: dài ≈ 0,7 m (sáo ngang cỡ nhỏ cho tay chibi), đường kính ≈ 0,05 m, **đặt thẳng đứng**, 6 lỗ thẳng hàng một mặt, tua đỏ nhỏ ngắn ở đầu trên. Điểm kiểm: trúc vàng xanh #C9B556, hai đốt, ba dây quấn nâu đỏ #A0522D, tua đỏ son #C0392B ngắn (≈ 0,12 m, không thõng dài), lỗ nâu đậm; không chữ.

```gemini-cau-hinh
ten: sao-truc
loai: cong-trinh
tham-chieu: design/models/anh/nhan-vat-truoc.png, design/icons/nguon/qua-sao-truc.png
mau: truoc
day: 75
ngang: 80
nen: #DDDDDD
```

```gemini chung
3D game asset for a cozy children's mobile game, in the soft matte clay / vinyl-toy style of the first attached picture (perfectly smooth rounded surfaces, gentle soft shading, NOT faceted low-poly planes). The second attached picture shows the exact object and colours: keep them. The object: ONE bamboo flute standing perfectly upright, about 0.7 m long and 0.05 m thick: a smooth golden-green bamboo tube #C9B556 with two soft joints, three thin brown-red cord wraps #A0522D (one at each end and one at a joint), six round dark-brown finger holes in a straight line on the FRONT side only, and one short vermilion tassel #C0392B (about 0.12 m, short) tied at the top. Humble musician style: no gold, no jade, no decoration. Object alone, centred, on a plain flat light-grey background #DDDDDD, no shadow plate, no hand, no person, no other objects, no text, no logo, no watermark, square 1:1 image. Simple big shapes, few small details. The FRONT is the side with the finger holes.
```

```gemini truoc
STRICT FRONT VIEW, orthographic, camera exactly level: the flute upright, the row of six holes facing the camera, tassel at the top.
```

```gemini trai
STRICT SIDE VIEW from the LEFT of the flute, orthographic, camera exactly level, 90 degrees: the FRONT (holes) faces the LEFT edge of the image; the tassel hangs at the top.
```

```gemini sau
STRICT BACK VIEW, orthographic, camera exactly level, from directly behind: the smooth plain back of the tube without holes, cord wraps and tassel.
```

```gemini phai
STRICT SIDE VIEW from the RIGHT of the flute, orthographic, camera exactly level, 90 degrees: the FRONT (holes) faces the RIGHT edge of the image; the tassel hangs at the top.
```

### 6–7. `ao-toi` / `ao-toi-nu` — Áo tơi ngư phủ (lưới, khe Thân)
Áo tơi = **áo choàng bện rơm / lá cọ nhiều lớp phủ vai và thân** (như hình `qua-ao-toi.png`: cổ tròn, dây buộc nơ trước ngực, ba tầng rơm xoè rủ tua), mặc ngoài. Lưới Thân che luôn thân + tay → áo tơi phải **ôm vai tới ngang hông / đùi, không xoè rộng quá tay** (giữ dáng chữ A; tầng rơm rủ gọn, mép tua ngắn) để Tripo rig / tách được. Phần dưới thân nhân vật thấy áo dài gốc + giày gốc. Điểm kiểm: rơm vàng #C9A85A bện ba tầng, dây buộc rơm nơ trước cổ, đúng màu hình minh hoạ; đầu / tóc / mặt / dáng / giày y ảnh gốc; không hoạ tiết, không nón (nón lá là món khác); Nữ: tóc / mặt Nữ y `nhan-vat-nu`.

Bản **Nam** (mã `ao-toi`):

```gemini-cau-hinh
ten: ao-toi
loai: nhan-vat
tham-chieu: design/models/anh/nhan-vat-truoc.png, design/icons/nguon/qua-ao-toi.png
mau: truoc
nen: #DDDDDD
```

```gemini chung
Edit the first attached reference picture of the chibi child character (Tieu Mac). Change ONLY the upper clothes; keep everything else EXACTLY identical to the reference: same pose (A-pose, arms slightly away from the body, sleeves not touching the torso), same proportions, same head, face, black hair in a top bun with the small gold hairpin and dark-blue ribbon, same hands, same shoes, same camera angle, same framing and scale, same soft matte clay / vinyl-toy 3D render, same plain flat light-grey background #DDDDDD, no shadow plate, no text, no logo, no watermark, square 1:1 image. The NEW clothes: a fisherman's straw rain cape (the second attached picture shows the exact cape, colours and ties: keep them) worn over the shoulders and torso over the original long robe: three soft layered tiers of woven straw #C9A85A with short soft fringed edges, a round collar closed by a straw rope tied in a bow at the neck, the cape ends at hip level and does NOT flare wider than the A-pose arms (compact, tiers hanging close to the body, short fringe). The original long robe hem and the shoes remain visible below the cape. NO hat, NO jade pendant, NO embroidery, NO gold, no extra accessories. Humble fisherman style, not imperial, not modern.
```

```gemini truoc
tham-chieu: design/models/anh/nhan-vat-truoc.png
STRICT FRONT VIEW, orthographic, exactly like the reference front picture: face straight at the camera, the straw cape tiers and the bow at the neck visible in front, both arms visible.
```

```gemini trai
tham-chieu: design/models/anh/nhan-vat-trai.png
STRICT SIDE PROFILE of the character's LEFT side, orthographic, exactly perpendicular (90 degrees, NOT three-quarter), exactly like the reference side picture: the face points to the LEFT edge of the image, the top bun to the right of the head; the layered straw cape seen from the side.
```

```gemini sau
tham-chieu: design/models/anh/nhan-vat-sau.png
STRICT BACK VIEW, orthographic, exactly like the reference back picture: seen from directly behind, no face visible; the plain layered straw tiers on the back, the back of the bun and ribbon.
```

```gemini phai
tham-chieu: design/models/anh/nhan-vat-phai.png
STRICT SIDE PROFILE of the character's RIGHT side, orthographic, exactly perpendicular (90 degrees, NOT three-quarter), exactly like the reference right-side picture: the face points to the RIGHT edge of the image, the top bun to the left of the head; the layered straw cape seen from the side.
```

Bản **Nữ** (mã `ao-toi-nu`): dùng đúng khối `chung` / 4 góc trên, nhưng ở cấu hình đổi `ten: ao-toi-nu`, `tham-chieu: design/models/anh/nhan-vat-nu-truoc.png, design/icons/nguon/qua-ao-toi.png`, mỗi góc đính `design/models/anh/nhan-vat-nu-{truoc,trai,sau,phai}.png` thay `nhan-vat-*`, và trong `chung` đổi "(Tieu Mac)" thành "(the girl version of Tieu Mac)" + "same hair, hairpin and ribbon as the reference" (bỏ chi tiết "black hair in a top bun…" nếu tóc Nữ khác — soát ảnh `nhan-vat-nu-truoc.png` trước, KHÔNG đoán kiểu tóc).

```gemini-cau-hinh
ten: ao-toi-nu
loai: nhan-vat
tham-chieu: design/models/anh/nhan-vat-nu-truoc.png, design/icons/nguon/qua-ao-toi.png
mau: truoc
nen: #DDDDDD
```

### 8–9. `ao-cam-su` / `ao-cam-su-nu` — Áo cầm sư (lưới, khe Thân)
Áo giao lĩnh dài tới đầu gối, màu kem ngà #F1E8D0, viền cổ / cửa tay / gấu xanh xám #7A8FA8, tay áo **rộng loe** (rộng hơn áo giao lĩnh xanh trúc, nhưng vẫn dang chữ A, không chạm thân), đai lưng xanh xám buộc nơ bên trước, vạt trái đè vạt phải. Như hình `qua-ao-cam-su.png`. Điểm kiểm: kem + xanh xám đúng hình, cổ chéo chữ "y", đai + nơ trước bụng, tay rộng; không hoạ tiết, không ngọc bội, không vàng; khác áo giao lĩnh xanh trúc (màu, viền, tay rộng hơn); đầu / tóc / mặt / dáng / giày y ảnh gốc.

Bản **Nam** (mã `ao-cam-su`):

```gemini-cau-hinh
ten: ao-cam-su
loai: nhan-vat
tham-chieu: design/models/anh/nhan-vat-truoc.png, design/icons/nguon/qua-ao-cam-su.png
mau: truoc
nen: #DDDDDD
```

```gemini chung
Edit the first attached reference picture of the chibi child character (Tieu Mac). Change ONLY the clothes; keep everything else EXACTLY identical to the reference: same pose (A-pose, arms slightly away from the body, sleeves not touching the torso), same proportions, same head, face, black hair in a top bun with the small gold hairpin and dark-blue ribbon, same hands, same shoes, same camera angle, same framing and scale, same soft matte clay / vinyl-toy 3D render, same plain flat light-grey background #DDDDDD, no shadow plate, no text, no logo, no watermark, square 1:1 image. The NEW clothes: a zither player's cross-collar robe (the second attached picture shows the exact robe, colours and trim: keep them): knee-length, cream-ivory cloth #F1E8D0, blue-grey trim #7A8FA8 along the collar, lapel, cuffs and hem, WIDE flared sleeves that hang open but stay clear of the body (A-pose), LEFT lapel over RIGHT lapel (a "y" shape at the chest), a blue-grey cloth sash #7A8FA8 around the waist tied in a soft bow at the front. NO jade pendant, NO embroidery, NO pattern, NO gold, no extra accessories. Scholarly musician style, simple, not imperial, not modern.
```

```gemini truoc
tham-chieu: design/models/anh/nhan-vat-truoc.png
STRICT FRONT VIEW, orthographic, exactly like the reference front picture: face straight at the camera, both wide sleeves visible, the crossing lapels and the sash bow visible in front, both shoes visible.
```

```gemini trai
tham-chieu: design/models/anh/nhan-vat-trai.png
STRICT SIDE PROFILE of the character's LEFT side, orthographic, exactly perpendicular (90 degrees, NOT three-quarter), exactly like the reference side picture: the face points to the LEFT edge of the image, the top bun to the right of the head; one wide sleeve and the sash seen from the side.
```

```gemini sau
tham-chieu: design/models/anh/nhan-vat-sau.png
STRICT BACK VIEW, orthographic, exactly like the reference back picture: seen from directly behind, no face visible; the plain back of the robe, the back of the sash, the back of the bun and ribbon, both shoes.
```

```gemini phai
tham-chieu: design/models/anh/nhan-vat-phai.png
STRICT SIDE PROFILE of the character's RIGHT side, orthographic, exactly perpendicular (90 degrees, NOT three-quarter), exactly like the reference right-side picture: the face points to the RIGHT edge of the image, the top bun to the left of the head; one wide sleeve and the sash seen from the side.
```

Bản **Nữ** (mã `ao-cam-su-nu`): làm giống bản Nam, chỉ đổi như `ao-toi-nu` (cấu hình `ten: ao-cam-su-nu`, đính `nhan-vat-nu-*` đúng góc + `qua-ao-cam-su.png`, "girl version", giữ tóc / mặt Nữ theo ảnh gốc).

```gemini-cau-hinh
ten: ao-cam-su-nu
loai: nhan-vat
tham-chieu: design/models/anh/nhan-vat-nu-truoc.png, design/icons/nguon/qua-ao-cam-su.png
mau: truoc
nen: #DDDDDD
```

---

## Lệnh cho Claude Desktop
**"làm ảnh Gemini phiếu anh-trang-phuc-qua"** — làm lần lượt từng món theo "Thứ tự làm" (một tab Gemini, mỗi ảnh một chat mới, xong món nào báo
ngay); 36 ảnh = 9 bộ × 4 góc. Lưới: đính ảnh gốc cùng góc; cứng: góc đầu `truoc` dùng `chung` + `truoc`, 3 góc sau "giữ y hệt, xoay …" (cùng vật,
chỉ đổi góc) hoặc bảng xoay 4 hình nếu ra ¾ (xem `.claude/skills/ui-design/references/gemini.md`).
- Lưu `design/models/anh/<mã>-{truoc,trai,sau,phai}.png` (qua `gemini-anh.sh chot`, vuông 1024).

## Kết quả
- (chờ ảnh)
