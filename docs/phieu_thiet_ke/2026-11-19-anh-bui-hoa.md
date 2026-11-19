# Phiếu: Bụi cỏ hoa — bộ ảnh 4 góc cho Tripo (V-118)
- Trạng thái: chờ tạo ảnh (`gemini-anh.sh tao`) → chọn bản → người dùng làm Tripo → `tripo.sh bui-hoa --loai cong-trinh`
- Đợi bởi: V-20261119-118 · Mục lục đợt: `docs/phieu_thiet_ke/2026-11-19-tripo-dot1.md`
- **Thước: nhân vật cao ≈ 2,1 m** (`GLB_HEIGHT`, `web/src/player/glbCharacter.ts`). Cỡ so với người: cao 1,1 m ≈ ½ em bé (ngang ngực).
- **Góc `so-co` chỉ để duyệt tỉ lệ (có em bé đứng cạnh), KHÔNG đưa vào Tripo** — Tripo chỉ nhận 4 góc truoc / trai / sau / phai
  (không người).

Bụi dùng lặp (instancing) ven lối, chân nhà, bờ rào: bụi lá tròn mềm + hoa nhỏ. Cỡ như bụi hiện có (`bushGeometry`,
`web/src/scene/cayChum.ts`): **cao ~1,1 m, rộng ~1,8 m**. Một khối (lá + hoa). **Giữ code**: lay nhẹ, biến thể màu hoa / co giãn
từng bụi, không va chạm (đi xuyên được) hoặc va chạm thấp tuỳ chỗ.

Hướng model: **mặt trước nhìn về nam (+z)**; góc ảnh theo phương: truoc = từ nam, trai = từ tây, sau = từ bắc, phai = từ đông
(như phiếu ao cá `2026-11-19-anh-ao-ca.md`). Tripo: Multiview Front `bui-hoa-truoc`, Left `bui-hoa-trai`, Back `bui-hoa-sau`,
Right `bui-hoa-phai`; không Rig, Export Skeleton tắt, Texture 1024; Polycount theo bảng ở mục lục đợt.

## Câu lệnh Gemini

```gemini-cau-hinh
ten: bui-hoa
loai: cong-trinh
tham-chieu: design/screens/Canh-tan-chum-tung.png, design/concept/nong-trai-nha/tong.png
mau: truoc
day: 75
ngang: 84
nen: #DDDDDD
```

```gemini chung
3D game asset concept for a cozy children's mobile game, soft low-poly cartoon style exactly like the attached picture: matte clay-like materials, gentle flat shading, chunky rounded shapes, pastel colours, no harsh shadows. The object: ONE low rounded garden bush with small flowers, about 1.8 m wide and 1.1 m tall: four puffy rounded leaf clumps with flat bottoms (one big in the middle-back, three smaller around the front and sides), fresh green (#6F9A4A) with lighter tops (#9CC06A); scattered small five-petal flowers sitting on the leaves — soft pink (#F2B8C6), cream white (#FFF6E0) and a few butter yellow (#F2D48A) with yellow centres; on the FRONT-RIGHT of the bush a small group of three taller grass blades and one taller pink flower stem sticks up. No ground, no pot. SCALE against the player character: a small chibi child about 2.1 m tall in game units: the bush (1.1 m) is about half the child's height (chest high) and about 0.85 child heights wide. Object alone, centred, on a plain flat light-grey background #DDDDDD, no other objects, no text, no letters, no logo, no watermark, square 1:1 image.
```

```gemini truoc
FRONT view: seen from the south, camera slightly above (about 25 degrees down); the tall grass blades and the tall pink flower stem stand at the FRONT-RIGHT of the bush. No people and no animals in this image.
```

```gemini trai
LEFT side view: seen from the west, camera about 25 degrees down; the tall grass blades and pink flower stem are now at the RIGHT side of the bush, towards the back. No people and no animals in this image.
```

```gemini sau
BACK view: seen from the north, camera about 25 degrees down; the tall grass blades and pink flower stem are at the far side, at the back-LEFT, partly hidden behind the big clump. No people and no animals in this image.
```

```gemini phai
RIGHT side view: seen from the east, camera about 25 degrees down; the tall grass blades and pink flower stem are at the LEFT side of the bush, closest to the camera. No people and no animals in this image.
```

```gemini so-co
tham-chieu: design/models/anh/nhan-vat-truoc.png
mau: truoc
SIZE CHECK view (this image ONLY): the same object, seen in three-quarter view from the south-east (front-right corner), camera about 20 degrees down, the whole object visible; ADD ONE small chibi child (the player character of the game, like the attached picture of the child character: big round head, black hair in a top bun with a small dark-blue ribbon, light-blue hanfu robe #C9DDEE with a dark-navy belt, dark shoes) standing on the ground right beside the front-right of the object, facing the camera, drawn at TRUE scale: the child is 2.1 m tall in game units; follow the SCALE given above exactly. Keep the object exactly the same design as in the attached front view of it. Same plain light-grey background, nothing else.
```
