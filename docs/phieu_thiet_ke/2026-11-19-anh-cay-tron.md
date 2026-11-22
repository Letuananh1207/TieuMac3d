# Phiếu: Cây tán tròn — bộ ảnh 4 góc cho Tripo (V-118)
- Trạng thái: hoãn — người dùng 2026-11-22: "bỏ qua phần gen các cây và đá cuội đá tảng" (ảnh thử C:/ai3d/gemini/ra/cay-tron/ nếu có)
- Đợi bởi: V-20261119-118 · Mục lục đợt: `docs/phieu_thiet_ke/2026-11-19-tripo-dot1.md`
- **Thước: nhân vật cao ≈ 2,1 m** (`GLB_HEIGHT`, `web/src/player/glbCharacter.ts`). Cỡ so với người: cao 5 m ≈ 2,4 em bé; tán bắt đầu ngay trên đầu.
- **Góc `so-co` chỉ để duyệt tỉ lệ (có em bé đứng cạnh), KHÔNG đưa vào Tripo** — Tripo chỉ nhận 4 góc truoc / trai / sau / phai
  (không người).

Cây dùng lặp (instancing): cây lá rộng tán tròn mềm, như cây ăn quả ở concept tổng nhưng **không quả** (quả nếu cần là code).
Cỡ hình mẫu hiện có (`broadleafGeometry`, `web/src/scene/cayChumLoai.ts`): **cao ~5 m, tán rộng ~3,8 m**, thân ~0,35 m gốc, tán
bắt đầu ~2,2 m. Tripo = thân + tán một khối. **Giữ code**: lay gió, quả / hoa theo mùa, biến thể màu từng cây, LOD xa, va chạm thân.

Hướng model: **mặt trước nhìn về nam (+z)**; góc ảnh theo phương: truoc = từ nam, trai = từ tây, sau = từ bắc, phai = từ đông
(như phiếu ao cá `2026-11-19-anh-ao-ca.md`). Tripo: Multiview Front `cay-tron-truoc`, Left `cay-tron-trai`, Back `cay-tron-sau`,
Right `cay-tron-phai`; không Rig, Export Skeleton tắt, Texture 1024; Polycount theo bảng ở mục lục đợt.

## Câu lệnh Gemini

```gemini-cau-hinh
ten: cay-tron
loai: cong-trinh
tham-chieu: design/screens/Canh-tan-chum-tung.png, design/concept/nong-trai-nha/tong.png
mau: truoc
day: 75
ngang: 84
nen: #DDDDDD
```

```gemini chung
3D game asset concept for a cozy children's mobile game, soft low-poly cartoon style exactly like the attached picture: matte clay-like materials, gentle flat shading, chunky rounded shapes, pastel colours, no harsh shadows. The object: ONE stylised round broadleaf tree, about 5 m tall: a short sturdy warm brown trunk (#8A5A44, about 0.35 m thick, flared roots at the base) splitting into two short branches; a big soft rounded crown about 3.8 m wide starting about 2.2 m above the ground, made of seven puffy rounded leaf clumps (one big centre clump, one on top, five around), fresh green (#6F9A4A) with sunny lighter tops (#9CC06A) and darker undersides (#4F7536); on the FRONT of the crown one clump bulges out a little lower than the others. NO fruit, NO flowers. No ground, no grass, the trunk ends cleanly at the base. SCALE against the player character: a small chibi child about 2.1 m tall in game units: the tree (5 m) is about 2.4 times the child's height; the crown starts just above the child's head (2.2 m). Object alone, centred, on a plain flat light-grey background #DDDDDD, no other objects, no text, no letters, no logo, no watermark, square 1:1 image.
```

```gemini truoc
FRONT view: seen from the south, camera slightly above (about 15 degrees down); the lower bulging clump of the crown faces the camera, in the middle of the object. No people and no animals in this image.
```

```gemini trai
LEFT side view: seen from the west, camera about 15 degrees down; the lower bulging leaf clump is now on the RIGHT side of the object. No people and no animals in this image.
```

```gemini sau
BACK view: seen from the north, camera about 15 degrees down; the lower bulging leaf clump is hidden behind the object, on the far side. No people and no animals in this image.
```

```gemini phai
RIGHT side view: seen from the east, camera about 15 degrees down; the lower bulging leaf clump is now on the LEFT side of the object. No people and no animals in this image.
```

```gemini so-co
tham-chieu: design/models/anh/nhan-vat-truoc.png
mau: truoc
SIZE CHECK view (this image ONLY): the same object, seen in three-quarter view from the south-east (front-right corner), camera about 20 degrees down, the whole object visible; ADD ONE small chibi child (the player character of the game, like the attached picture of the child character: big round head, black hair in a top bun with a small dark-blue ribbon, light-blue hanfu robe #C9DDEE with a dark-navy belt, dark shoes) standing on the ground right beside the front-right of the object, facing the camera, drawn at TRUE scale: the child is 2.1 m tall in game units; follow the SCALE given above exactly. Keep the object exactly the same design as in the attached front view of it. Same plain light-grey background, nothing else.
```
