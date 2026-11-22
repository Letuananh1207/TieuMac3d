# Phiếu: Tảng đá lớn — bộ ảnh 4 góc cho Tripo (V-118)
- Trạng thái: hoãn — người dùng 2026-11-22: "bỏ qua phần gen các cây và đá cuội đá tảng" (ảnh thử C:/ai3d/gemini/ra/da-tang/ nếu có)
- Đợi bởi: V-20261119-118 · Mục lục đợt: `docs/phieu_thiet_ke/2026-11-19-tripo-dot1.md`
- **Thước: nhân vật cao ≈ 2,1 m** (`GLB_HEIGHT`, `web/src/player/glbCharacter.ts`). Cỡ so với người: cao 1,3 m ≈ 0,6 em bé (ngang vai); ngang 2,2 m ≈ 1 em bé.
- **Góc `so-co` chỉ để duyệt tỉ lệ (có em bé đứng cạnh), KHÔNG đưa vào Tripo** — Tripo chỉ nhận 4 góc truoc / trai / sau / phai
  (không người).

Đá dùng lặp (instancing): một tảng lớn mặt trên hơi phẳng (ngồi / đứng lên được về sau), đặt điểm nhấn ven đồi, bờ suối,
góc vườn. Cỡ **~2,2 m ngang, ~1,6 m sâu, cao ~1,3 m**. **Giữ code**: chỗ đặt, co giãn, va chạm (hộp / trụ theo cỡ).

Hướng model: **mặt trước nhìn về nam (+z)**; góc ảnh theo phương: truoc = từ nam, trai = từ tây, sau = từ bắc, phai = từ đông
(như phiếu ao cá `2026-11-19-anh-ao-ca.md`). Tripo: Multiview Front `da-tang-truoc`, Left `da-tang-trai`, Back `da-tang-sau`,
Right `da-tang-phai`; không Rig, Export Skeleton tắt, Texture 1024; Polycount theo bảng ở mục lục đợt.

## Câu lệnh Gemini

```gemini-cau-hinh
ten: da-tang
loai: cong-trinh
tham-chieu: design/concept/nong-trai-nha/ao-ca-dich.png, design/concept/nong-trai-nha/tong.png
mau: truoc
day: 75
ngang: 84
nen: #DDDDDD
```

```gemini chung
3D game asset concept for a cozy children's mobile game, soft low-poly cartoon style exactly like the attached picture: matte clay-like materials, gentle flat shading, chunky rounded shapes, pastel colours, no harsh shadows. The object: ONE large smooth rounded boulder, about 2.2 m wide, 1.6 m deep and 1.3 m tall, with a gently flattened top and softly rounded sides, slightly lopsided: the RIGHT end is taller and rounder, the LEFT end lower with a small step ledge; soft warm grey (#A39E94) with lighter top faces (#C4BFB5) and a darker base (#86817A); one soft moss patch (#8DB860) on the top near the FRONT-LEFT, and a small separate pebble (about 0.3 m) leaning against the FRONT-RIGHT foot. No ground, no grass. SCALE against the player character: a small chibi child about 2.1 m tall in game units: the boulder (1.3 m tall) reaches the child's shoulder (about 0.6 of the child's height) and is about as wide (2.2 m) as the child is tall. Object alone, centred, on a plain flat light-grey background #DDDDDD, no other objects, no text, no letters, no logo, no watermark, square 1:1 image.
```

```gemini truoc
FRONT view: seen from the south, camera slightly above (about 25 degrees down); the long side faces the camera: the tall rounded end on the RIGHT, the low step ledge on the LEFT, the moss patch on the top front-left, the pebble at the front-right foot. No people and no animals in this image.
```

```gemini trai
LEFT side view: seen from the west, camera about 25 degrees down; the short end with the low step ledge faces the camera; the moss patch and the pebble are on the RIGHT side (front side of the boulder). No people and no animals in this image.
```

```gemini sau
BACK view: seen from the north, camera about 25 degrees down; the plain back long side faces the camera: the tall rounded end on the LEFT, the low ledge on the RIGHT, the pebble hidden behind. No people and no animals in this image.
```

```gemini phai
RIGHT side view: seen from the east, camera about 25 degrees down; the tall rounded end faces the camera; the pebble and the moss patch are on the LEFT side (front side of the boulder). No people and no animals in this image.
```

```gemini so-co
tham-chieu: design/models/anh/nhan-vat-truoc.png
mau: truoc
SIZE CHECK view (this image ONLY): the same object, seen in three-quarter view from the south-east (front-right corner), camera about 20 degrees down, the whole object visible; ADD ONE small chibi child (the player character of the game, like the attached picture of the child character: big round head, black hair in a top bun with a small dark-blue ribbon, light-blue hanfu robe #C9DDEE with a dark-navy belt, dark shoes) standing on the ground right beside the front-right of the object, facing the camera, drawn at TRUE scale: the child is 2.1 m tall in game units; follow the SCALE given above exactly. Keep the object exactly the same design as in the attached front view of it. Same plain light-grey background, nothing else.
```
