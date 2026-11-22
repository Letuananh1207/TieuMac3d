# Phiếu: Cụm đá cuội — bộ ảnh 4 góc cho Tripo (V-118)
- Trạng thái: hoãn — người dùng 2026-11-22: "bỏ qua phần gen các cây và đá cuội đá tảng" (ảnh thử C:/ai3d/gemini/ra/da-cuoi/ nếu có)
- Đợi bởi: V-20261119-118 · Mục lục đợt: `docs/phieu_thiet_ke/2026-11-19-tripo-dot1.md`
- **Thước: nhân vật cao ≈ 2,1 m** (`GLB_HEIGHT`, `web/src/player/glbCharacter.ts`). Cỡ so với người: tảng lớn 0,7 m ≈ ⅓ em bé; cả cụm ngang ≈ ¾ em bé.
- **Góc `so-co` chỉ để duyệt tỉ lệ (có em bé đứng cạnh), KHÔNG đưa vào Tripo** — Tripo chỉ nhận 4 góc truoc / trai / sau / phai
  (không người).

Đá trang trí dùng lặp (instancing): cụm 3 tảng đá tròn cùng chất đá bờ ao (`ao-ca-dich.png`), rải ven lối, chân cây, bờ ruộng;
thay đá rải thô (`terrain.rocks`). Cỡ cả cụm **~1,6 m ngang, cao ~0,7 m**. **Giữ code**: chỗ đặt, xoay / co giãn ngẫu nhiên,
va chạm (hộp tròn nếu cần).

Hướng model: **mặt trước nhìn về nam (+z)**; góc ảnh theo phương: truoc = từ nam, trai = từ tây, sau = từ bắc, phai = từ đông
(như phiếu ao cá `2026-11-19-anh-ao-ca.md`). Tripo: Multiview Front `da-cuoi-truoc`, Left `da-cuoi-trai`, Back `da-cuoi-sau`,
Right `da-cuoi-phai`; không Rig, Export Skeleton tắt, Texture 1024; Polycount theo bảng ở mục lục đợt.

## Câu lệnh Gemini

```gemini-cau-hinh
ten: da-cuoi
loai: cong-trinh
tham-chieu: design/concept/nong-trai-nha/ao-ca-dich.png, design/concept/nong-trai-nha/tong.png
mau: truoc
day: 75
ngang: 84
nen: #DDDDDD
```

```gemini chung
3D game asset concept for a cozy children's mobile game, soft low-poly cartoon style exactly like the attached picture: matte clay-like materials, gentle flat shading, chunky rounded shapes, pastel colours, no harsh shadows. The object: ONE small cluster of THREE smooth rounded river stones resting together, about 1.6 m across in total: a big stone (about 0.9 m wide, 0.7 m tall) in the BACK-LEFT, a medium stone (about 0.6 m) in the FRONT-RIGHT, and a small flat stone (about 0.35 m) in FRONT on the LEFT; soft warm grey (#B9B5AD) with lighter tops (#CFCBC2) and slightly darker bases (#9A958C), a few small soft moss patches (#8DB860) on the top of the big stone only. No ground, no grass. SCALE against the player character: a small chibi child about 2.1 m tall in game units: the stones are small — the big stone (0.7 m) is only about one third of the child's height (knee to mid-thigh), the small flat one is ankle high; the whole cluster is about three quarters of a child height across. Object alone, centred, on a plain flat light-grey background #DDDDDD, no other objects, no text, no letters, no logo, no watermark, square 1:1 image.
```

```gemini truoc
FRONT view: seen from the south, camera slightly above (about 25 degrees down); the big stone is at the back-LEFT, the medium stone at the front-RIGHT, the small flat stone at the front-LEFT. No people and no animals in this image.
```

```gemini trai
LEFT side view: seen from the west, camera about 25 degrees down; the big stone is now at the FRONT-LEFT (closest to the camera), the small flat stone at the front-RIGHT, the medium stone at the back-RIGHT. No people and no animals in this image.
```

```gemini sau
BACK view: seen from the north, camera about 25 degrees down; the big stone is at the FRONT-RIGHT (closest), the medium stone at the back-LEFT, the small flat stone hidden at the back-RIGHT. No people and no animals in this image.
```

```gemini phai
RIGHT side view: seen from the east, camera about 25 degrees down; the medium stone is at the FRONT-LEFT (closest), the big stone at the back-RIGHT, the small flat stone at the back-LEFT. No people and no animals in this image.
```

```gemini so-co
tham-chieu: design/models/anh/nhan-vat-truoc.png
mau: truoc
SIZE CHECK view (this image ONLY): the same object, seen in three-quarter view from the south-east (front-right corner), camera about 20 degrees down, the whole object visible; ADD ONE small chibi child (the player character of the game, like the attached picture of the child character: big round head, black hair in a top bun with a small dark-blue ribbon, light-blue hanfu robe #C9DDEE with a dark-navy belt, dark shoes) standing on the ground right beside the front-right of the object, facing the camera, drawn at TRUE scale: the child is 2.1 m tall in game units; follow the SCALE given above exactly. Keep the object exactly the same design as in the attached front view of it. Same plain light-grey background, nothing else.
```
