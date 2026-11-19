# Phiếu: Chuồng bò — bộ ảnh 4 góc cho Tripo (V-118)
- Sửa 2026-11-19: người dùng — bản đầu "phức tạp hơn" ảnh mẫu → bám `design/concept/nong-trai-nha/chuong-bo-dich.png` (lán 4 cột mái hai dốc, góc rào ngắn + máng, đống rơm + bình sữa; không nền lớn, không rào bao).
- Trạng thái: chờ tạo ảnh (`gemini-anh.sh tao`) → chọn bản → người dùng làm Tripo → `tripo.sh chuong-bo --loai cong-trinh`
- Đợi bởi: V-20261119-118 · Mục lục đợt: `docs/phieu_thiet_ke/2026-11-19-tripo-dot1.md`
- **Thước: nhân vật cao ≈ 2,1 m** (`GLB_HEIGHT`, `web/src/player/glbCharacter.ts`). Cỡ so với người: cột lán 2,6 m ≈ 1,25 em bé; rào 1 m = ngang ngực (½); máng 0,6 m = đầu gối.
- **Góc `so-co` chỉ để duyệt tỉ lệ (có em bé đứng cạnh), KHÔNG đưa vào Tripo** — Tripo chỉ nhận 4 góc truoc / trai / sau / phai
  (không người).

Nông trại ở nhà (`farm.cowPen`: **5 × 4 m**, phía đông nam vườn, cạnh ao). Tripo = **phần tĩnh**: lán gỗ mái ngói nửa sau,
nền rơm, rào gỗ 2 thanh có lối vào, máng cỏ gỗ (rỗng), đống rơm + bó rơm. **Giữ code**: con bò (model `bo-con` riêng), cỏ
trong máng khi cho ăn, va chạm rào, vùng tương tác. Ảnh concept đã chốt: `design/concept/nong-trai-nha/chuong-bo.png`.

Hướng model: **mặt trước nhìn về nam (+z)**; góc ảnh theo phương: truoc = từ nam, trai = từ tây, sau = từ bắc, phai = từ đông
(như phiếu ao cá `2026-11-19-anh-ao-ca.md`). Tripo: Multiview Front `chuong-bo-truoc`, Left `chuong-bo-trai`, Back `chuong-bo-sau`,
Right `chuong-bo-phai`; không Rig, Export Skeleton tắt, Texture 1024; Polycount theo bảng ở mục lục đợt.

## Câu lệnh Gemini

```gemini-cau-hinh
ten: chuong-bo
loai: cong-trinh
tham-chieu: design/concept/nong-trai-nha/chuong-bo-dich.png
mau: truoc
day: 75
ngang: 84
nen: #DDDDDD
```

```gemini chung
3D game asset concept for a cozy children's mobile game, soft low-poly cartoon style EXACTLY like the attached picture — copy that picture's design closely and keep it SIMPLE, but with NO cow and NO person. The object, small and simple: (1) a small open wooden shed: only FOUR square brown wooden posts (#8A6448, about 2.4 m high) joined by plain beams at the top, NO walls and NO extra side rails, covered by a steep symmetric GABLE roof sloping to BOTH sides, made of dark grey roof tiles (#5A6066) with a thick dark wooden ridge beam whose ends curve slightly upward; (2) under the shed a soft rounded mound of golden straw bedding (#E0BF6A); (3) at the FRONT-LEFT only two short pieces of rustic wooden fence (two rails each, about 1 m high), forming a small corner, NOT a full enclosure; (4) a long wooden feeding trough filled with a little straw, standing right behind the front fence piece; (5) at the RIGHT side outside the shed a rounded haystack and a small clay milk jar on a little three-legged wooden stool. NO big ground slab or platform: the pieces stand directly on a very thin patch of grass only as big as the shed and fence. Footprint about 4 m wide and 3.5 m deep. SCALE against the player character (a small chibi child about 2.1 m tall in game units): shed posts about 1.15 times the child's height; fence reaches the child's chest; trough rim at the child's knee; haystack about half the child's height. Object alone, centred, on a plain flat light-grey background #DDDDDD, nothing else, no text, no letters, no logo, no watermark, square 1:1 image.
```

```gemini truoc
FRONT view: seen from the south, camera slightly above (about 25 degrees down); the fence corner with the feeding trough is at the front-LEFT, the shed with straw behind it, the haystack and milk jar on the RIGHT. No people and no animals in this image.
```

```gemini trai
LEFT side view: seen from the west, camera about 25 degrees down; the fence corner and trough are in FRONT-RIGHT, closest to the camera; the gable end of the roof faces the camera; the haystack and jar are hidden behind at the back. No people and no animals in this image.
```

```gemini sau
BACK view: seen from the north, camera about 25 degrees down; the back of the shed is closest to the camera; the haystack and milk jar are at the LEFT; the fence corner and trough are at the far RIGHT behind the shed. No people and no animals in this image.
```

```gemini phai
RIGHT side view: seen from the east, camera about 25 degrees down; the haystack and milk jar on its stool are in FRONT, closest to the camera; the gable end of the roof faces the camera; the fence corner and trough are at the far side. No people and no animals in this image.
```

```gemini so-co
tham-chieu: design/models/anh/nhan-vat-truoc.png
mau: truoc
SIZE CHECK view (this image ONLY): the same object, seen in three-quarter view from the south-east (front-right corner), camera about 20 degrees down, the whole object visible; ADD ONE small chibi child (the player character of the game, like the attached picture of the child character: big round head, black hair in a top bun with a small dark-blue ribbon, light-blue hanfu robe #C9DDEE with a dark-navy belt, dark shoes) standing on the ground right beside the front-right of the object, facing the camera, drawn at TRUE scale: the child is 2.1 m tall in game units; follow the SCALE given above exactly. Keep the object exactly the same design as in the attached front view of it. Same plain light-grey background, nothing else.
```
