# Phiếu: Thùng thu mua — bộ ảnh 4 góc cho Tripo (V-118)
- Trạng thái: chờ tạo ảnh (`gemini-anh.sh tao`) → chọn bản → người dùng làm Tripo → `tripo.sh thung-thu-mua --loai cong-trinh`
- Đợi bởi: V-20261119-118 · Mục lục đợt: `docs/phieu_thiet_ke/2026-11-19-tripo-dot1.md`
- **Thước: nhân vật cao ≈ 2,1 m** (`GLB_HEIGHT`, `web/src/player/glbCharacter.ts`). Cỡ so với người: thân 0,75 m ≈ ⅓ em bé; đỉnh mái 1,4 m ≈ ⅔ (ngang vai).
- **Góc `so-co` chỉ để duyệt tỉ lệ (có em bé đứng cạnh), KHÔNG đưa vào Tripo** — Tripo chỉ nhận 4 góc truoc / trai / sau / phai
  (không người).

Thùng bán nông sản cạnh vườn (`design/scene/nha-ta.json` `garden.bin` x 2,3 · z 5 · xoay 270°; cỡ thân `BIN_SIZE` **1,2 × 0,8 m,
cao 0,75 m** — `web/src/scene/vuonLayout.ts`). Thêm mái ngói nhỏ trên 2 cột sau → **cao tổng ~1,4 m** (nhãn bán đặt ở 1,3 m —
`BIN_ANCHOR_Y`, nếu mái che nhãn thì code chỉnh số). Tripo = thùng + nắp + mái. **Giữ code**: nảy khi bán, xu bay, nhãn,
va chạm (hộp `BIN_SIZE`). Hình hiện có: hộp gỗ nâu ở concept tổng (cạnh luống bên phải lối).

Hướng model: **mặt trước nhìn về nam (+z)**; góc ảnh theo phương: truoc = từ nam, trai = từ tây, sau = từ bắc, phai = từ đông
(như phiếu ao cá `2026-11-19-anh-ao-ca.md`). Tripo: Multiview Front `thung-thu-mua-truoc`, Left `thung-thu-mua-trai`, Back `thung-thu-mua-sau`,
Right `thung-thu-mua-phai`; không Rig, Export Skeleton tắt, Texture 1024; Polycount theo bảng ở mục lục đợt.

## Câu lệnh Gemini

```gemini-cau-hinh
ten: thung-thu-mua
loai: cong-trinh
tham-chieu: design/concept/nong-trai-nha/tong.png
mau: truoc
day: 75
ngang: 84
nen: #DDDDDD
```

```gemini chung
3D game asset concept for a cozy children's mobile game, soft low-poly cartoon style exactly like the attached picture: matte clay-like materials, gentle flat shading, chunky rounded shapes, pastel colours, no harsh shadows. The object: ONE small wooden farm selling crate (produce drop box), body 1.2 m wide, 0.8 m deep, 0.75 m tall, made of warm light-brown horizontal planks (#C79A6B) with darker corner posts and metal-free wooden strips (#8A6448); a slightly slanted wooden lid on top, closed, with a wide slot opening along its front edge to drop vegetables in; on the BACK edge two short wooden posts hold up a tiny dark grey curved tile roof (#4A5050, about 1.4 m wide, roof top about 1.4 m above the ground) that leans forward over the lid like a little canopy; on the FRONT face of the crate a blank empty wooden board panel (no writing) and a small carved round coin shape in relief (#E0BF6A, plain disc, no characters); the crate stands on four short stubby feet. SCALE against the player character: a small chibi child about 2.1 m tall in game units: the crate body (0.75 m) is only about one third of the child's height (mid-thigh); the little roof top (1.4 m) is at the child's shoulder (about two thirds of the child's height). Object alone, centred, on a plain flat light-grey background #DDDDDD, no other objects, no text, no letters, no logo, no watermark, square 1:1 image.
```

```gemini truoc
FRONT view: seen from the south, camera slightly above (about 25 degrees down); the front face with the blank board and round coin disc faces the camera, the little roof is at the back leaning towards the camera. No people and no animals in this image.
```

```gemini trai
LEFT side view: seen from the west, camera about 25 degrees down; side profile: the front face with the coin disc points to the RIGHT of the image, the two roof posts are on the LEFT. No people and no animals in this image.
```

```gemini sau
BACK view: seen from the north, camera about 25 degrees down; the plain back face of the crate with the two roof posts closest to the camera, the coin disc is hidden. No people and no animals in this image.
```

```gemini phai
RIGHT side view: seen from the east, camera about 25 degrees down; side profile: the front face with the coin disc points to the LEFT of the image, the two roof posts are on the RIGHT. No people and no animals in this image.
```

```gemini so-co
tham-chieu: design/models/anh/nhan-vat-truoc.png
mau: truoc
SIZE CHECK view (this image ONLY): the same object, seen in three-quarter view from the south-east (front-right corner), camera about 20 degrees down, the whole object visible; ADD ONE small chibi child (the player character of the game, like the attached picture of the child character: big round head, black hair in a top bun with a small dark-blue ribbon, light-blue hanfu robe #C9DDEE with a dark-navy belt, dark shoes) standing on the ground right beside the front-right of the object, facing the camera, drawn at TRUE scale: the child is 2.1 m tall in game units; follow the SCALE given above exactly. Keep the object exactly the same design as in the attached front view of it. Same plain light-grey background, nothing else.
```
