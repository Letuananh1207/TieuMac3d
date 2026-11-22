# Phiếu: Cây tùng tầng mây — bộ ảnh 4 góc cho Tripo (V-118)
- Trạng thái: hoãn — người dùng 2026-11-22: "bỏ qua phần gen các cây và đá cuội đá tảng" (ảnh thử C:/ai3d/gemini/ra/cay-tung/ nếu có)
- Đợi bởi: V-20261119-118 · Mục lục đợt: `docs/phieu_thiet_ke/2026-11-19-tripo-dot1.md`
- **Thước: nhân vật cao ≈ 2,1 m** (`GLB_HEIGHT`, `web/src/player/glbCharacter.ts`). Cỡ so với người: cao 4,6 m ≈ 2,2 em bé; tầng lá thấp nhất ngang mắt.
- **Góc `so-co` chỉ để duyệt tỉ lệ (có em bé đứng cạnh), KHÔNG đưa vào Tripo** — Tripo chỉ nhận 4 góc truoc / trai / sau / phai
  (không người).

Cây dùng lặp nhiều chỗ (instancing): tùng 松 tán tầng mây như concept nông trại / ảnh `Canh-tan-chum-tung.png`. Cỡ hình mẫu
hiện có (`pineGeometry`, `web/src/scene/cayChum.ts`, `scale` 1): **cao ~4,6 m, tán rộng ~4 m**, thân vặn ~0,4 m gốc.
Tripo = thân + tán **một khối**. **Giữ code**: lay gió (toàn khối hoặc theo độ cao trong shader `softMaterial`), xoay / co giãn /
lệch màu từng cây, LOD xa (hình thô hiện có), va chạm thân (`TRUNK_SIZE`).

Hướng model: **mặt trước nhìn về nam (+z)**; góc ảnh theo phương: truoc = từ nam, trai = từ tây, sau = từ bắc, phai = từ đông
(như phiếu ao cá `2026-11-19-anh-ao-ca.md`). Tripo: Multiview Front `cay-tung-truoc`, Left `cay-tung-trai`, Back `cay-tung-sau`,
Right `cay-tung-phai`; không Rig, Export Skeleton tắt, Texture 1024; Polycount theo bảng ở mục lục đợt.

## Câu lệnh Gemini

```gemini-cau-hinh
ten: cay-tung
loai: cong-trinh
tham-chieu: design/screens/Canh-tan-chum-tung.png, design/concept/nong-trai-nha/tong.png
mau: truoc
day: 75
ngang: 84
nen: #DDDDDD
```

```gemini chung
3D game asset concept for a cozy children's mobile game, soft low-poly cartoon style exactly like the attached picture: matte clay-like materials, gentle flat shading, chunky rounded shapes, pastel colours, no harsh shadows. The object: ONE stylised cloud-pine tree (Chinese garden pine), about 4.6 m tall and 4 m wide: a gently twisted warm brown trunk (#8A5A44, about 0.4 m thick at the flared base) leaning slightly, with two short side branches; FOUR flat, wide, soft rounded cloud-like foliage layers stacked up the trunk and offset left and right (the lowest and widest layer sticks out to the RIGHT, the second to the LEFT, the third to the right, a small rounded top), each layer made of a few puffy rounded clumps, sage green (#7E9C6E) with lighter tops (#A3BC8E) and darker undersides (#5E7A55). No ground, no grass, the trunk ends cleanly at the base. SCALE against the player character: a small chibi child about 2.1 m tall in game units: the tree (4.6 m) is about 2.2 times the child's height; the lowest foliage layer starts at about the child's eye level. Object alone, centred, on a plain flat light-grey background #DDDDDD, no other objects, no text, no letters, no logo, no watermark, square 1:1 image.
```

```gemini truoc
FRONT view: seen from the south, camera slightly above (about 15 degrees down); the whole tree visible, trunk in the middle; the lowest widest foliage layer sticks out to the RIGHT, the second layer to the LEFT. No people and no animals in this image.
```

```gemini trai
LEFT side view: seen from the west, camera about 15 degrees down; the lowest widest foliage layer now points AWAY from the camera (behind the trunk), the second layer points TOWARDS the camera. No people and no animals in this image.
```

```gemini sau
BACK view: seen from the north, camera about 15 degrees down; mirror of the front: the lowest widest foliage layer sticks out to the LEFT, the second layer to the RIGHT. No people and no animals in this image.
```

```gemini phai
RIGHT side view: seen from the east, camera about 15 degrees down; the lowest widest foliage layer now points TOWARDS the camera (in front of the trunk), the second layer points away. No people and no animals in this image.
```

```gemini so-co
tham-chieu: design/models/anh/nhan-vat-truoc.png
mau: truoc
SIZE CHECK view (this image ONLY): the same object, seen in three-quarter view from the south-east (front-right corner), camera about 20 degrees down, the whole object visible; ADD ONE small chibi child (the player character of the game, like the attached picture of the child character: big round head, black hair in a top bun with a small dark-blue ribbon, light-blue hanfu robe #C9DDEE with a dark-navy belt, dark shoes) standing on the ground right beside the front-right of the object, facing the camera, drawn at TRUE scale: the child is 2.1 m tall in game units; follow the SCALE given above exactly. Keep the object exactly the same design as in the attached front view of it. Same plain light-grey background, nothing else.
```
