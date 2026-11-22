# Phiếu: bộ ảnh 4 góc 8 món trang phục còn lại (V-240, nhiệm vụ 17)
- Trạng thái: đã chốt ảnh (2026-11-22.30) — chờ người dùng chạy Tripo 8 món
- Đợi bởi: V-20261122-240 (kế hoạch `docs/tasks/2026-11-22-trang-phuc.md`, mục E, nhiệm vụ 17 → 18)
- **Thước: nhân vật cao ≈ 2,1 m** (`GLB_HEIGHT`); đầu ≈ 0,7 m cao × 0,6 m rộng; búi tóc đỉnh đầu cao ≈ 2,1 m.

Phạm vi: mọi món trong `web/src/zones/trangPhuc.ts` TRỪ đồ nhập môn (`ao-nhap-mon`, `giay-nhap-mon` — là lưới gốc), `ao-giao-linh` và
`non-la` (đã có model, phiếu `2026-11-22-anh-poc-ao-giao-linh.md`, `2026-11-22-anh-poc-non-la.md`). Còn **8 món**:

| # | Mã | Món · vị trí · bộ | Loại | Ảnh 4 góc là |
|---|---|---|---|---|
| 1 | `giay-vai-den` | Giày vải đen · Chân · Thư sinh | lưới | Tiểu Mặc đủ người, đổi giày |
| 2 | `ao-vai-tho` | Áo ngắn vải thô · Thân · Nông gia | lưới | Tiểu Mặc đủ người, đổi áo |
| 3 | `giay-co` | Giày cỏ · Chân · Nông gia | lưới | Tiểu Mặc đủ người, đổi giày |
| 4 | `khan-vuong` | Khăn vuông thư sinh · Đầu · Thư sinh | cứng | món riêng, không người |
| 5 | `tui-sach` | Túi sách đeo hông · Trang trí · Thư sinh | cứng | món riêng, không người |
| 6 | `tram-hoa-dao` | Trâm hoa đào · Đầu · Du xuân | cứng | món riêng, không người |
| 7 | `khan-lua` | Khăn lụa quàng cổ · Cổ · Du xuân | cứng | món riêng, không người |
| 8 | `quat-tron` | Quạt tròn · Tay · Du xuân | cứng | món riêng, không người |

## Quy ước chung (mọi món)
- Phong cách: đất sét mờ trầm ấm, mịn như đồ chơi vinyl, bề mặt tròn mềm (KHÔNG mảng phẳng low-poly), đồ dân dã / học trò thời Tống —
  không cung đình, không gấm vàng, không hiện đại, không hoạ tiết lòe loẹt. **Không chữ Hán, không chữ / số / logo trên đồ hay nền.**
- Nền trơn phẳng xám nhạt `#DDDDDD`, không đĩa bóng, không bóng đổ, ảnh vuông 1:1, chính giữa.
- **Món lưới**: mỗi góc đính kèm đúng ảnh gốc cùng góc (`design/models/anh/nhan-vat-{truoc,trai,sau,phai}.png`); CHỈ đổi món đó, giữ NGUYÊN
  dáng chữ A (tay hơi dang, tay áo không chạm thân), tỉ lệ, đầu / tóc búi / trâm vàng / nơ xanh đậm, mặt, tay, áo dài + thắt lưng + ngọc bội
  gốc (khi không phải món bị đổi), góc máy, khung hình, nền; các món khác y bản gốc.
- **Món cứng**: ảnh riêng món đó, không người, không giá treo, 4 góc orthographic ngang tầm, trục thẳng.
- **Tên tệp** `<mã>-{truoc,trai,sau,phai}.png`; **`-trai` = bên TRÁI CỦA VẬT** (mặt / mũi / đầu trước của vật chỉ sang TRÁI ảnh),
  `-phai` ngược lại; góc ngang đúng 90°, không 3/4. Lưới: `-trai` = bên trái của chính nhân vật, mặt chỉ sang trái ảnh.
- Lưu `design/models/anh/` (qua `gemini-anh.sh chot`: chuẩn hoá vuông 1024).

## Cấu hình Tripo (người dùng chạy sau khi chốt ảnh)
- **Lưới** (giày, áo — như áo giao lĩnh): Multiview Front `<mã>-truoc` · Back `-sau` · **Left ← `-trai` · Right ← `-phai`** · H3.1 Best Quality,
  Triangle 16000, Texture 2K, PBR tắt, Remove Lighting tắt · **Rig Humanoid, Skeleton Preset Mixamo** (không Animate) · Export GLB + Skeleton →
  `C:\ai3d\tripo\<mã>-lowpoly.glb`. Sau đó (Claude): `node scripts/model-tach.mjs C:/ai3d/tripo/<mã>-lowpoly.glb --vung than,tay --ten <mã>`
  (giày: `--vung chan`).
- **Cứng** (như nón lá): **không rig, không Animate** — Multiview như trên · H3.1 Best Quality · Texture 2K · Remove Lighting tắt · Polycount ≤ 8000
  (rồi `--tam-giac 1500`) · Export GLB không xương → `C:\ai3d\tripo\<mã>-lowpoly.glb`. Sau đó (Claude): `model-tach.mjs <file> --cung --ten <mã>`
  + thêm dòng `GAN_CUNG`.
- Tripo gói Professional của người dùng (giấy phép: `design/models/LICENSES.md`, dòng `do/ao-giao-linh`, `do/non-la`).

---

## 1. `giay-vai-den` — Giày vải đen (lưới, vị trí Chân)

Điểm kiểm khi duyệt: đúng đôi giày vải đen đế trắng dày mũi tròn (khác giày gốc xanh đậm); áo dài / tóc / mặt / dáng / nền y ảnh gốc; mắt cá +
gấu áo cùng chỗ cũ (đường nối chân); hai giày đối xứng, không chữ.

```gemini-cau-hinh
ten: giay-vai-den
loai: nhan-vat
tham-chieu: design/models/anh/nhan-vat-truoc.png
mau: truoc
nen: #DDDDDD
```

```gemini chung
Edit the attached reference picture of the chibi child character (Tieu Mac). Change ONLY the shoes; keep everything else EXACTLY identical to the reference: same pose (A-pose, arms slightly away from the body), same proportions, same head, face, black hair in a top bun with the small gold hairpin and dark-blue ribbon, same robe, same hands, same camera angle, same framing and scale, same soft matte clay / vinyl-toy 3D render, same plain flat light-grey background #DDDDDD, no shadow plate, no text, no logo, no watermark, square 1:1 image. The NEW shoes: simple traditional black cloth shoes (#2B2B2B) with thick plain white soles, rounded toes, no pattern, no laces, no decoration, same size and same position at the hem of the robe as the old shoes.
```

```gemini truoc
tham-chieu: design/models/anh/nhan-vat-truoc.png
STRICT FRONT VIEW, orthographic, exactly like the reference front picture: both black cloth shoes with white soles visible below the hem.
```

```gemini trai
tham-chieu: design/models/anh/nhan-vat-trai.png
STRICT SIDE PROFILE of the character's LEFT side, orthographic, exactly perpendicular (90 degrees, NOT three-quarter), exactly like the reference side picture: the face points to the LEFT edge of the image, the top bun to the right of the head; the shoe seen from the side with its thick white sole.
```

```gemini sau
tham-chieu: design/models/anh/nhan-vat-sau.png
STRICT BACK VIEW, orthographic, exactly like the reference back picture: seen from directly behind, no face visible; both black cloth shoes with white soles visible below the hem.
```

```gemini phai
tham-chieu: design/models/anh/nhan-vat-phai.png
STRICT SIDE PROFILE of the character's RIGHT side, orthographic, exactly perpendicular (90 degrees, NOT three-quarter), exactly like the reference right-side picture: the face points to the RIGHT edge of the image, the top bun to the left of the head; the shoe seen from the side with its thick white sole.
```

## 2. `ao-vai-tho` — Áo ngắn vải thô (lưới, vị trí Thân)
- **Người dùng chốt 2026-11-22**: áo ngắn **kèm quần ống rộng nâu thô** tới mắt cá, cắt chung một món Thân (`--vung than,tay` + phần đùi); kiểm mối nối đùi ↔ giày khi tách.

Điểm kiểm khi duyệt: áo ngắn tới ngang đùi, cổ chéo (vạt trái đè phải), tay ngắn rộng tới khuỷu, vải thô khaki #C9B48E đường may #8C7550, dây thừng
buộc eo; phần dưới là quần ống rộng nâu thô tới mắt cá + giày gốc (không còn áo dài); đầu / tóc / mặt / dáng / tỉ lệ / nền y ảnh gốc; không hoạ tiết.

```gemini-cau-hinh
ten: ao-vai-tho
loai: nhan-vat
tham-chieu: design/models/anh/nhan-vat-truoc.png
mau: truoc
nen: #DDDDDD
```

```gemini chung
Edit the attached reference picture of the chibi child character (Tieu Mac). Change ONLY the clothes; keep everything else EXACTLY identical to the reference: same pose (A-pose, arms slightly away from the body, sleeves not touching the torso), same proportions, same head, face, black hair in a top bun with the small gold hairpin and dark-blue ribbon, same hands, same dark-blue shoes with white soles, same camera angle, same framing and scale, same soft matte clay / vinyl-toy 3D render, same plain flat light-grey background #DDDDDD, no shadow plate, no text, no logo, no watermark, square 1:1 image. The NEW clothes: a short farmer's jacket of rough undyed hemp cloth, light khaki #C9B48E with darker seams #8C7550, cross collar (LEFT lapel over RIGHT lapel, a "y" shape at the chest), hip-length (ends at mid-thigh), short wide sleeves ending at the elbow, a plain brown twisted-cord belt #7A5C45 at the waist; below it loose plain coarse-cloth trousers in darker brown #8C7550 down to the ankles, tied with a cord just above each shoe. NO jade pendant, NO embroidery, NO pattern, NO gold, NO extra accessories. Humble village farmer style, simple, not imperial, not modern.
```

```gemini truoc
tham-chieu: design/models/anh/nhan-vat-truoc.png
STRICT FRONT VIEW, orthographic, exactly like the reference front picture: face straight at the camera, both arms visible, both shoes visible, the crossing lapels and the cord belt visible in front.
```

```gemini trai
tham-chieu: design/models/anh/nhan-vat-trai.png
STRICT SIDE PROFILE of the character's LEFT side, orthographic, exactly perpendicular (90 degrees, NOT three-quarter), exactly like the reference side picture: the face points to the LEFT edge of the image, the top bun to the right of the head; one arm visible; the short sleeve and the cord belt visible from the side.
```

```gemini sau
tham-chieu: design/models/anh/nhan-vat-sau.png
STRICT BACK VIEW, orthographic, exactly like the reference back picture: seen from directly behind, no face visible; the plain back of the jacket, the knot of the cord belt at the back, the back of the bun and ribbon, both shoes.
```

```gemini phai
tham-chieu: design/models/anh/nhan-vat-phai.png
STRICT SIDE PROFILE of the character's RIGHT side, orthographic, exactly perpendicular (90 degrees, NOT three-quarter), exactly like the reference right-side picture: the face points to the RIGHT edge of the image, the top bun to the left of the head; one arm visible; the short sleeve and the cord belt visible from the side.
```

## 3. `giay-co` — Giày cỏ (lưới, vị trí Chân)

Điểm kiểm khi duyệt: đôi dép / giày đan cỏ vàng rơm #C9A85A dây nâu #7A5C45 buộc qua mu và mắt cá (khác giày gốc); mọi thứ khác y ảnh gốc;
cùng cỡ, cùng chỗ với giày cũ; hai chiếc đối xứng.

```gemini-cau-hinh
ten: giay-co
loai: nhan-vat
tham-chieu: design/models/anh/nhan-vat-truoc.png
mau: truoc
nen: #DDDDDD
```

```gemini chung
Edit the attached reference picture of the chibi child character (Tieu Mac). Change ONLY the shoes; keep everything else EXACTLY identical to the reference: same pose (A-pose, arms slightly away from the body), same proportions, same head, face, black hair in a top bun with the small gold hairpin and dark-blue ribbon, same robe, same hands, same camera angle, same framing and scale, same soft matte clay / vinyl-toy 3D render, same plain flat light-grey background #DDDDDD, no shadow plate, no text, no logo, no watermark, square 1:1 image. The NEW shoes: simple woven straw sandals, straw-gold #C9A85A with a thin flat woven sole and plain brown cord straps #7A5C45 tied over the instep and around the ankle, rounded toes, no decoration, same size and same position at the hem of the robe as the old shoes.
```

```gemini truoc
tham-chieu: design/models/anh/nhan-vat-truoc.png
STRICT FRONT VIEW, orthographic, exactly like the reference front picture: both straw sandals with the cord straps visible below the hem.
```

```gemini trai
tham-chieu: design/models/anh/nhan-vat-trai.png
STRICT SIDE PROFILE of the character's LEFT side, orthographic, exactly perpendicular (90 degrees, NOT three-quarter), exactly like the reference side picture: the face points to the LEFT edge of the image, the top bun to the right of the head; the sandal seen from the side with its woven sole and ankle cord.
```

```gemini sau
tham-chieu: design/models/anh/nhan-vat-sau.png
STRICT BACK VIEW, orthographic, exactly like the reference back picture: seen from directly behind, no face visible; both straw sandals with the ankle cords visible below the hem.
```

```gemini phai
tham-chieu: design/models/anh/nhan-vat-phai.png
STRICT SIDE PROFILE of the character's RIGHT side, orthographic, exactly perpendicular (90 degrees, NOT three-quarter), exactly like the reference right-side picture: the face points to the RIGHT edge of the image, the top bun to the left of the head; the sandal seen from the side with its woven sole and ankle cord.
```

## 4. `khan-vuong` — Khăn vuông thư sinh (cứng, vị trí Đầu, gắn xương Head)

Thước: ôm đầu rộng ≈ 0,7 m, cao ≈ 0,3 m; **trùm được búi tóc** (lòng khăn chứa búi cao ≈ 0,25 m trên đỉnh đầu, như nón lá). Trước = mép trán
(phía mặt), đuôi khăn rủ ở sau. Điểm kiểm: đen than #2E3A40, đỉnh vuông bo tròn, hai đuôi vải mềm ngắn rủ phía sau (chỉ thấy ở `sau`, mép bên ở
`trai` / `phai`), không chữ, không viền vàng, không phải mũ quan.

```gemini-cau-hinh
ten: khan-vuong
loai: cong-trinh
tham-chieu: design/models/anh/nhan-vat-truoc.png
mau: truoc
day: 75
ngang: 80
nen: #DDDDDD
```

```gemini chung
3D game asset for a cozy children's mobile game, in the soft matte clay / vinyl-toy style of the attached character picture (perfectly smooth rounded surfaces, gentle soft shading, NOT faceted low-poly planes). The object: ONE soft scholar's square head cloth (futou-like cap) of dark charcoal-black cloth #2E3A40, a rounded-square crown, hollow underneath like a cap shaped to fit a child's head with a top bun (about 0.7 m wide, 0.3 m tall), a plain slightly lighter band around the lower edge, and two short soft cloth tails hanging down at the back. Humble student style: no gold, no jade, no embroidery, not an official's hat. Object alone, upright, centred, on a plain flat light-grey background #DDDDDD, no shadow plate, no head, no person, no other objects, no text, no logo, no watermark, square 1:1 image. Simple big shapes, few small details. The FRONT of the cap is the side without tails.
```

```gemini truoc
STRICT FRONT VIEW, orthographic, camera exactly level: the plain front of the cap, band along the bottom edge, no tails visible (they are behind).
```

```gemini trai
STRICT SIDE VIEW of the cap's LEFT side, orthographic, camera exactly level, 90 degrees: the FRONT of the cap points to the LEFT edge of the image and the tails hang at the RIGHT.
```

```gemini sau
STRICT BACK VIEW, orthographic, camera exactly level, from directly behind: the two short soft cloth tails hanging side by side from the back of the cap.
```

```gemini phai
STRICT SIDE VIEW of the cap's RIGHT side, orthographic, camera exactly level, 90 degrees: the FRONT of the cap points to the RIGHT edge of the image and the tails hang at the LEFT.
```

## 5. `tui-sach` — Túi sách đeo hông (cứng, vị trí Trang trí)

Thước: thân túi ≈ 0,4 m rộng × 0,35 m cao × 0,12 m dày; quai dài khép vòng kín (như đeo chéo vai, vòng quai vừa quanh thân người trẻ — nhưng vẽ
quai rủ gọn thành vòng, không thõng chạm đất). Trước = mặt có nắp. Điểm kiểm: vải nâu #8C6F4F, nắp bo tròn có khuy gỗ tròn trơn, một cuộn thẻ tre
cuộn tròn nhô khỏi miệng túi (không chữ trên thẻ — mặt thẻ trơn), quai nâu đậm #7A5C45.

```gemini-cau-hinh
ten: tui-sach
loai: cong-trinh
tham-chieu: design/models/anh/nhan-vat-truoc.png
mau: truoc
day: 75
ngang: 80
nen: #DDDDDD
```

```gemini chung
3D game asset for a cozy children's mobile game, in the soft matte clay / vinyl-toy style of the attached character picture (perfectly smooth rounded surfaces, gentle soft shading, NOT faceted low-poly planes). The object: ONE small student's cloth satchel bag, brown cloth #8C6F4F, a rounded flap with a plain round wooden button, about 0.4 m wide, 0.35 m tall and 0.12 m thick, a darker brown #7A5C45 shoulder strap gathered into a neat short closed loop (not hanging to the floor), and ONE rolled bamboo scroll with a plain blank surface (no writing) peeking out of the top of the bag. Humble scholar style: no gold, no embroidery, no pattern. Object alone, upright (standing on nothing), centred, on a plain flat light-grey background #DDDDDD, no shadow plate, no person, no other objects, no text, no logo, no watermark, square 1:1 image. Simple big shapes, few small details. The FRONT of the bag is the side with the flap and button.
```

```gemini truoc
STRICT FRONT VIEW, orthographic, camera exactly level: the flap and wooden button in the middle, the scroll tip peeking out above, the strap loop rising behind.
```

```gemini trai
STRICT SIDE VIEW of the bag's LEFT side, orthographic, camera exactly level, 90 degrees: the FRONT (flap side) faces the LEFT edge of the image; the thin side of the bag and the strap attachment visible.
```

```gemini sau
STRICT BACK VIEW, orthographic, camera exactly level, from directly behind: the plain back of the bag (no flap), the scroll tip behind the top edge, the strap loop.
```

```gemini phai
STRICT SIDE VIEW of the bag's RIGHT side, orthographic, camera exactly level, 90 degrees: the FRONT (flap side) faces the RIGHT edge of the image; the thin side of the bag and the strap attachment visible.
```

## 6. `tram-hoa-dao` — Trâm hoa đào (cứng, vị trí Đầu)

Thước: dài ≈ 0,45 m, **đặt thẳng đứng** (đầu hoa ở trên, mũi nhọn ở dưới), cụm hoa rộng ≈ 0,15 m. Trước = mặt hoa nở nhìn thẳng. Điểm kiểm:
thân trâm gỗ ấm #9A7449 tròn mịn, cụm 3 bông đào hồng #F2A7B8 nhuỵ vàng nhạt + 2 lá xanh nhỏ, bông to mềm (không cánh li ti), không ngọc, không vàng,
không tua rua dài.

```gemini-cau-hinh
ten: tram-hoa-dao
loai: cong-trinh
tham-chieu: design/models/anh/nhan-vat-truoc.png
mau: truoc
day: 75
ngang: 80
nen: #DDDDDD
```

```gemini chung
3D game asset for a cozy children's mobile game, in the soft matte clay / vinyl-toy style of the attached character picture (perfectly smooth rounded surfaces, gentle soft shading, NOT faceted low-poly planes). The object: ONE wooden hairpin standing perfectly upright (blossom end up, pointed tip down), about 0.45 m long, a smooth round warm-wood shaft #9A7449 and, at the top end, a small cluster of three chunky soft pink peach blossoms #F2A7B8 with pale-yellow centres and two tiny green leaves, the cluster about 0.15 m wide. Humble spring style: no gold, no jade, no long dangling tassels. Object alone, centred, on a plain flat light-grey background #DDDDDD, no shadow plate, no hair, no person, no other objects, no text, no logo, no watermark, square 1:1 image. Simple big shapes, few small details. The FRONT is the side where the blossom cluster faces the camera.
```

```gemini truoc
STRICT FRONT VIEW, orthographic, camera exactly level: the blossom cluster facing straight at the camera, the shaft below.
```

```gemini trai
STRICT SIDE VIEW from the LEFT of the pin, orthographic, camera exactly level, 90 degrees: the cluster seen edge-on, blossoms leaning slightly toward the LEFT edge of the image.
```

```gemini sau
STRICT BACK VIEW, orthographic, camera exactly level, from directly behind: the backs of the blossoms and the leaves, the shaft below.
```

```gemini phai
STRICT SIDE VIEW from the RIGHT of the pin, orthographic, camera exactly level, 90 degrees: the cluster seen edge-on, blossoms leaning slightly toward the RIGHT edge of the image.
```

## 7. `khan-lua` — Khăn lụa quàng cổ (cứng, vị trí Cổ)

Thước: vòng quanh cổ rộng ≈ 0,55 m (đường kính ngoài), dày ≈ 0,12 m; làm dạng **vòng hở không có cổ** (lòng rỗng để chừa cổ người), hai đầu khăn
rủ phía **trước** dài ≈ 0,3 m. Điểm kiểm: lụa hồng nhạt #E8A0A8, nếp gấp to mềm (không nếp nhỏ), không hoạ tiết, không tua rua; hai đầu rủ chỉ thấy rõ ở
`truoc`, vòng thắt nằm sau gáy ở `sau`.

```gemini-cau-hinh
ten: khan-lua
loai: cong-trinh
tham-chieu: design/models/anh/nhan-vat-truoc.png
mau: truoc
day: 75
ngang: 80
nen: #DDDDDD
```

```gemini chung
3D game asset for a cozy children's mobile game, in the soft matte clay / vinyl-toy style of the attached character picture (perfectly smooth rounded surfaces, gentle soft shading, NOT faceted low-poly planes). The object: ONE soft light pink silk scarf #E8A0A8 shaped as a thick loose ring as if draped around a neck, but with NO neck, NO head and NO person inside (the middle is an empty hole), about 0.55 m across and 0.12 m thick with big soft folds, a simple loose knot at the back of the ring and the two ends hanging straight down in FRONT about 0.3 m. Plain colour, no pattern, no fringe, no embroidery. Object alone, upright, centred, on a plain flat light-grey background #DDDDDD, no shadow plate, no person, no other objects, no text, no logo, no watermark, square 1:1 image. Simple big shapes, few small details. The FRONT is the side where the two ends hang.
```

```gemini truoc
STRICT FRONT VIEW, orthographic, camera exactly level: the ring with the two soft ends hanging down in front.
```

```gemini trai
STRICT SIDE VIEW from the LEFT of the scarf, orthographic, camera exactly level, 90 degrees: the FRONT (hanging ends) is toward the LEFT edge of the image, the knot at the RIGHT.
```

```gemini sau
STRICT BACK VIEW, orthographic, camera exactly level, from directly behind: the simple knot at the back of the ring; the hanging ends hidden in front.
```

```gemini phai
STRICT SIDE VIEW from the RIGHT of the scarf, orthographic, camera exactly level, 90 degrees: the FRONT (hanging ends) is toward the RIGHT edge of the image, the knot at the LEFT.
```

## 8. `quat-tron` — Quạt tròn (cứng, vị trí Tay)

Thước: mặt quạt tròn đường kính ≈ 0,45 m, tay cầm dài ≈ 0,25 m, tổng cao ≈ 0,7 m; **đặt thẳng đứng** (tay cầm xuống dưới), mỏng ≈ 0,04 m. Trước =
mặt quạt có cành đào. Điểm kiểm: mặt lụa kem, một cành hoa đào hồng #F2A7B8 vẽ đơn giản (khối lớn, không chữ, không thơ), viền gỗ ấm #9A7449, tay cầm gỗ
ngắn có tua đỏ son nhỏ; ở góc `trai` / `phai` thấy mỏng như tấm; mặt `sau` cùng lụa kem trơn (không cành đào).

```gemini-cau-hinh
ten: quat-tron
loai: cong-trinh
tham-chieu: design/models/anh/nhan-vat-truoc.png
mau: truoc
day: 75
ngang: 80
nen: #DDDDDD
```

```gemini chung
3D game asset for a cozy children's mobile game, in the soft matte clay / vinyl-toy style of the attached character picture (perfectly smooth rounded surfaces, gentle soft shading, NOT faceted low-poly planes). The object: ONE round silk hand fan standing perfectly upright, handle down: a round cream silk face about 0.45 m across with ONE simple blossoming peach branch in soft pink #F2A7B8 and green on the FRONT face only (big simple shapes, no writing, no poem), a thin warm-wood rim #9A7449 about 0.04 m thick, a short smooth wooden handle about 0.25 m long with one small vermilion tassel. The BACK face is plain cream silk without the branch. No gold, no jade, no embroidery. Object alone, centred, on a plain flat light-grey background #DDDDDD, no shadow plate, no hand, no person, no other objects, no text, no logo, no watermark, square 1:1 image. Simple big shapes, few small details.
```

```gemini truoc
STRICT FRONT VIEW, orthographic, camera exactly level: the face of the fan with the peach branch facing straight at the camera, handle and tassel below.
```

```gemini trai
STRICT SIDE VIEW from the LEFT of the fan, orthographic, camera exactly level, 90 degrees: the fan seen edge-on as a thin disc on its handle; the FRONT face (branch side) is toward the LEFT edge of the image.
```

```gemini sau
STRICT BACK VIEW, orthographic, camera exactly level, from directly behind: the plain cream silk back face, wood rim, handle and tassel below.
```

```gemini phai
STRICT SIDE VIEW from the RIGHT of the fan, orthographic, camera exactly level, 90 degrees: the fan seen edge-on as a thin disc on its handle; the FRONT face (branch side) is toward the RIGHT edge of the image.
```

---

## Lệnh cho Claude Desktop
**"làm ảnh Gemini phiếu 2026-11-22-anh-4-goc-trang-phuc"** — làm lần lượt từng món (8 món × 4 góc = 32 ảnh); lưới: đính ảnh gốc cùng góc từ
`design/models/anh/nhan-vat-*.png`, góc đầu `truoc` dùng `chung` + `truoc`, 3 góc sau "giữ y hệt, xoay …" (cứng: cùng vật, chỉ đổi góc); mỗi món
xong báo ngay (xem `.claude/skills/ui-design/references/gemini.md`).
- Lưu: `design/models/anh/<mã>-{truoc,trai,sau,phai}.png` (qua `gemini-anh.sh chot`, vuông 1024).
- Người dùng duyệt từng món (điểm kiểm trên) → chạy Tripo theo mục "Cấu hình Tripo" → Claude `model-tach` / `model:clean` → `design/models/do/<mã>.glb`,
  `GAN_CUNG` (cứng), dòng `LICENSES.md` (nhiệm vụ 18).

## Kết quả (2026-11-22)
- Ảnh `C:/ai3d/gemini/ra/<mã>/`. Người dùng chốt cả 8 → 2026-11-22.30. Giày cỏ: ảnh trái vẽ bù; khăn vuông: hai ảnh bên vẽ lại (`trai-2`, `phai-2`), ảnh sau = ảnh 2 lượt đầu; khăn lụa: sau + hai bên vẽ lại (`*-2`). Túi sách theo hình minh hoạ 2026-11-22.29 (túi vải chàm buộc dây).
