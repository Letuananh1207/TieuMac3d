# Phiếu: Cây phong đỏ — bộ ảnh 4 góc cho Tripo (V-118)
- Trạng thái: hoãn — người dùng 2026-11-22: "bỏ qua phần gen các cây và đá cuội đá tảng" (ảnh thử C:/ai3d/gemini/ra/cay-phong/ nếu có)
- Đợi bởi: V-20261119-118 · Mục lục đợt: `docs/phieu_thiet_ke/2026-11-19-tripo-dot1.md`
- **Thước: nhân vật cao ≈ 2,1 m** (`GLB_HEIGHT`, `web/src/player/glbCharacter.ts`). Cỡ so với người: cao 4,6 m ≈ 2,2 em bé; tán bắt đầu ngang đầu.
- **Góc `so-co` chỉ để duyệt tỉ lệ (có em bé đứng cạnh), KHÔNG đưa vào Tripo** — Tripo chỉ nhận 4 góc truoc / trai / sau / phai
  (không người).

Cây dùng lặp (instancing) cho điểm màu mùa thu (`trees.autumn` trong đặc tả). Cỡ như cây tán tròn: **cao ~4,6 m, tán ~3,6 m**.
Tán xếp **lệch** (chùm to bên phải) để 4 góc có mốc nhận diện. Tripo = thân + tán một khối. **Giữ code**: lay gió, lá rơi
(hạt), biến thể sắc đỏ / cam từng cây, LOD xa, va chạm thân.

Hướng model: **mặt trước nhìn về nam (+z)**; góc ảnh theo phương: truoc = từ nam, trai = từ tây, sau = từ bắc, phai = từ đông
(như phiếu ao cá `2026-11-19-anh-ao-ca.md`). Tripo: Multiview Front `cay-phong-truoc`, Left `cay-phong-trai`, Back `cay-phong-sau`,
Right `cay-phong-phai`; không Rig, Export Skeleton tắt, Texture 1024; Polycount theo bảng ở mục lục đợt.

## Câu lệnh Gemini

```gemini-cau-hinh
ten: cay-phong
loai: cong-trinh
tham-chieu: design/screens/Canh-tan-chum-tung.png, design/concept/nong-trai-nha/tong.png
mau: truoc
day: 75
ngang: 84
nen: #DDDDDD
```

```gemini chung
3D game asset concept for a cozy children's mobile game, soft low-poly cartoon style exactly like the attached picture: matte clay-like materials, gentle flat shading, chunky rounded shapes, pastel colours, no harsh shadows. The object: ONE stylised maple tree in autumn, about 4.6 m tall: a slender slightly curved warm brown trunk (#7A4E3A, about 0.3 m thick at the base) with three upward branches; a soft rounded but uneven crown about 3.6 m wide made of puffy leaf clumps in warm autumn colours — orange-red (#E07A3F), coral red (#C8553A) and golden orange highlights (#F2A65A) on the tops, darker red undersides (#9A3E2E); the biggest clump sits on the RIGHT side of the crown, a smaller lower clump on the LEFT. No ground, no fallen leaves, the trunk ends cleanly at the base. SCALE against the player character: a small chibi child about 2.1 m tall in game units: the tree (4.6 m) is about 2.2 times the child's height; the crown starts at about the child's head height. Object alone, centred, on a plain flat light-grey background #DDDDDD, no other objects, no text, no letters, no logo, no watermark, square 1:1 image.
```

```gemini truoc
FRONT view: seen from the south, camera slightly above (about 15 degrees down); whole tree visible; the biggest leaf clump is on the RIGHT of the crown, the smaller lower clump on the LEFT. No people and no animals in this image.
```

```gemini trai
LEFT side view: seen from the west, camera about 15 degrees down; the biggest leaf clump is now at the BACK of the crown (behind the trunk), the smaller lower clump points towards the camera. No people and no animals in this image.
```

```gemini sau
BACK view: seen from the north, camera about 15 degrees down; mirror of the front: the biggest leaf clump is on the LEFT of the crown, the smaller lower clump on the RIGHT. No people and no animals in this image.
```

```gemini phai
RIGHT side view: seen from the east, camera about 15 degrees down; the biggest leaf clump now points TOWARDS the camera (front of the crown), the smaller lower clump is behind. No people and no animals in this image.
```

```gemini so-co
tham-chieu: design/models/anh/nhan-vat-truoc.png
mau: truoc
SIZE CHECK view (this image ONLY): the same object, seen in three-quarter view from the south-east (front-right corner), camera about 20 degrees down, the whole object visible; ADD ONE small chibi child (the player character of the game, like the attached picture of the child character: big round head, black hair in a top bun with a small dark-blue ribbon, light-blue hanfu robe #C9DDEE with a dark-navy belt, dark shoes) standing on the ground right beside the front-right of the object, facing the camera, drawn at TRUE scale: the child is 2.1 m tall in game units; follow the SCALE given above exactly. Keep the object exactly the same design as in the attached front view of it. Same plain light-grey background, nothing else.
```
