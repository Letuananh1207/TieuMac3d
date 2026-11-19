# Phiếu: Chuồng gà — bộ ảnh 4 góc cho Tripo (V-118)
- Trạng thái: chờ tạo ảnh (`gemini-anh.sh tao`) → chọn bản → người dùng làm Tripo → `tripo.sh chuong-ga --loai cong-trinh`
- Đợi bởi: V-20261119-118 · Mục lục đợt: `docs/phieu_thiet_ke/2026-11-19-tripo-dot1.md`
- **Thước: nhân vật cao ≈ 2,1 m** (`GLB_HEIGHT`, `web/src/player/glbCharacter.ts`). Cỡ so với người: rào 0,8 m = ngang hông (0,4 em bé); chòi 2,4 m ≈ 1,15 em bé; sân 7 m ≈ 3,3 em bé.
- **Góc `so-co` chỉ để duyệt tỉ lệ (có em bé đứng cạnh), KHÔNG đưa vào Tripo** — Tripo chỉ nhận 4 góc truoc / trai / sau / phai
  (không người).

Nông trại ở nhà (`design/scene/nha-ta.json` khối `farm.coop`: sân **7 × 5 m**, góc tây bắc vườn). Tripo = **phần tĩnh**:
chòi gà gỗ mái ngói trên chân cột + cầu ván + ổ rơm, sân rào tre thấp có lối vào, máng ăn gỗ, bát nước đá (rỗng).
**Giữ code**: gà (4 con, đi lại / mổ thóc), trứng trong ổ, thóc rắc, nước trong bát, va chạm rào (hộp theo `w`/`d`), vùng
tương tác. Ảnh concept đã chốt: `design/concept/nong-trai-nha/chuong-ga.png`.

Hướng model: **mặt trước nhìn về nam (+z)**; góc ảnh theo phương: truoc = từ nam, trai = từ tây, sau = từ bắc, phai = từ đông
(như phiếu ao cá `2026-11-19-anh-ao-ca.md`). Tripo: Multiview Front `chuong-ga-truoc`, Left `chuong-ga-trai`, Back `chuong-ga-sau`,
Right `chuong-ga-phai`; không Rig, Export Skeleton tắt, Texture 1024; Polycount theo bảng ở mục lục đợt.

## Câu lệnh Gemini

```gemini-cau-hinh
ten: chuong-ga
loai: cong-trinh
tham-chieu: design/concept/nong-trai-nha/chuong-ga.png, design/concept/nong-trai-nha/tong.png
mau: truoc
day: 75
ngang: 84
nen: #DDDDDD
```

```gemini chung
3D game asset concept for a cozy children's mobile game, soft low-poly cartoon style exactly like the attached picture: matte clay-like materials, gentle flat shading, chunky rounded shapes, pastel colours, no harsh shadows. The object: an EMPTY chicken coop yard, about 7 m wide and 5 m deep, with NO chickens and NO eggs: (1) a low fence of vertical bamboo slats (#C9A86A, about 0.8 m high) with round bamboo posts every 1.2 m, enclosing a flat rectangle of soft green grass ground (#A6CC66); a 1 m wide open gap (entrance) in the middle of the FRONT (south) fence; (2) in the BACK-LEFT corner (north-west) inside the fence, a small wooden hen house about 2 m wide, 1.6 m deep, 2.4 m tall, made of warm brown planks (#8A6448), raised on four short legs about 0.6 m high, with a dark grey curved tile gable roof (#4A5050) and a round-topped door opening facing the FRONT; a small wooden nesting box filled with yellow straw (#E0BF6A) sticks out of its right side, and a little plank ramp with cross slats goes from the door down to the ground towards the front; (3) inside the yard near the front-left, a long low empty wooden feeding trough (#8A6448, about 1.4 m long); (4) in the middle-left, a round shallow empty grey stone water bowl (#B9B5AD, about 0.9 m across, no water). SCALE against the player character: a small chibi child about 2.1 m tall in game units: the bamboo fence (0.8 m) reaches the child's waist (about 0.4 of the child's height); the hen house (2.4 m) is just a little taller than the child (about 1.15 times); its legs (0.6 m) are at the child's knee; the whole yard (7 m) is about 3.3 child heights wide. Object alone, centred, on a plain flat light-grey background #DDDDDD, no other objects, no text, no letters, no logo, no watermark, square 1:1 image.
```

```gemini truoc
FRONT view: seen from the south, camera slightly above (about 25 degrees down) so the inside of the yard is visible; the entrance gap is in the middle of the fence closest to the camera; the hen house is at the BACK-LEFT corner of the yard, its door and ramp facing the camera. No people and no animals in this image.
```

```gemini trai
LEFT side view: seen from the west, camera about 25 degrees down; the hen house is in the FRONT-LEFT corner of the image, close to the camera, its door and ramp facing to the RIGHT; the entrance gap is in the fence on the RIGHT side. No people and no animals in this image.
```

```gemini sau
BACK view: seen from the north, camera about 25 degrees down; the plain back wall of the hen house is in the FRONT-RIGHT corner, closest to the camera, door hidden; the entrance gap is in the far fence. No people and no animals in this image.
```

```gemini phai
RIGHT side view: seen from the east, camera about 25 degrees down; the hen house is at the BACK-RIGHT corner of the yard, far from the camera, its door facing to the LEFT; the entrance gap is in the fence on the LEFT side. No people and no animals in this image.
```

```gemini so-co
tham-chieu: design/models/anh/nhan-vat-truoc.png
mau: truoc
SIZE CHECK view (this image ONLY): the same object, seen in three-quarter view from the south-east (front-right corner), camera about 20 degrees down, the whole object visible; ADD ONE small chibi child (the player character of the game, like the attached picture of the child character: big round head, black hair in a top bun with a small dark-blue ribbon, light-blue hanfu robe #C9DDEE with a dark-navy belt, dark shoes) standing on the ground right beside the front-right of the object, facing the camera, drawn at TRUE scale: the child is 2.1 m tall in game units; follow the SCALE given above exactly. Keep the object exactly the same design as in the attached front view of it. Same plain light-grey background, nothing else.
```
