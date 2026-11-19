# Phiếu: Chuồng bò — bộ ảnh 4 góc cho Tripo (V-118)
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
tham-chieu: design/concept/nong-trai-nha/chuong-bo.png, design/concept/nong-trai-nha/tong.png
mau: truoc
day: 75
ngang: 84
nen: #DDDDDD
```

```gemini chung
3D game asset concept for a cozy children's mobile game, soft low-poly cartoon style exactly like the attached picture: matte clay-like materials, gentle flat shading, chunky rounded shapes, pastel colours, no harsh shadows. The object: an EMPTY small cow pen, about 5 m wide and 4 m deep, with NO cow and NO animals: (1) over the BACK half (north) an open-sided shed: four square wooden posts (#8A6448, about 2.6 m high) and a single sloping dark grey tile roof (#4A5050) on dark wooden beams (#5A4636), the roof higher at the back; under the roof the ground is covered with a thick soft layer of golden straw (#E0BF6A); (2) the FRONT half is open grass ground (#A6CC66) enclosed by a rustic wooden fence of round posts with TWO horizontal rails (#8A6448, about 1 m high) on the left, front and right sides, with a 1.2 m open gap in the RIGHT part of the front fence; (3) a long empty wooden feeding trough (about 1.6 m long, 0.5 m wide) standing inside against the LEFT fence; (4) outside the shed at the back-right corner, a rounded haystack and two tied straw bundles (#E0BF6A). SCALE against the player character: a small chibi child about 2.1 m tall in game units: the shed posts (2.6 m) are about 1.25 times the child's height; the fence (1 m) reaches the child's chest (about half the child's height); the trough rim (0.6 m) is at the child's knee; the haystack (1.2 m) is a bit over half the child's height. Object alone, centred, on a plain flat light-grey background #DDDDDD, no other objects, no text, no letters, no logo, no watermark, square 1:1 image.
```

```gemini truoc
FRONT view: seen from the south, camera slightly above (about 25 degrees down); the open fenced half is closest to the camera, the roofed shed with straw is at the BACK; the feeding trough is along the LEFT fence, the fence gap is on the RIGHT of the front fence, the haystack peeks out at the back-right. No people and no animals in this image.
```

```gemini trai
LEFT side view: seen from the west, camera about 25 degrees down; the feeding trough is in FRONT, right behind the fence closest to the camera; the shed is on the LEFT side of the image, the open fenced part on the RIGHT. No people and no animals in this image.
```

```gemini sau
BACK view: seen from the north, camera about 25 degrees down; the shed with its high back roof edge is closest to the camera, the haystack is at the front-LEFT corner of the image; the trough is on the RIGHT, the open fenced part is behind. No people and no animals in this image.
```

```gemini phai
RIGHT side view: seen from the east, camera about 25 degrees down; the haystack and straw bundles are in FRONT, closest to the camera; the shed is on the RIGHT side of the image, the open fenced part on the LEFT, the trough along the far fence. No people and no animals in this image.
```

```gemini so-co
tham-chieu: design/models/anh/nhan-vat-truoc.png
mau: truoc
SIZE CHECK view (this image ONLY): the same object, seen in three-quarter view from the south-east (front-right corner), camera about 20 degrees down, the whole object visible; ADD ONE small chibi child (the player character of the game, like the attached picture of the child character: big round head, black hair in a top bun with a small dark-blue ribbon, light-blue hanfu robe #C9DDEE with a dark-navy belt, dark shoes) standing on the ground right beside the front-right of the object, facing the camera, drawn at TRUE scale: the child is 2.1 m tall in game units; follow the SCALE given above exactly. Keep the object exactly the same design as in the attached front view of it. Same plain light-grey background, nothing else.
```
