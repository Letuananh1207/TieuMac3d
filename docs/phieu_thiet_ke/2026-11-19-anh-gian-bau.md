# Phiếu: Giàn bầu (khung tre trống) — bộ ảnh 4 góc cho Tripo (V-118)
- Sửa 2026-11-19: người dùng "giàn bầu hãy tăng chiều cao lên 1 chút" → 2,9 → 3,4 m (code `farm.trellis` cũng nâng khi đặt model).
- Trạng thái: chờ tạo ảnh (`gemini-anh.sh tao`) → chọn bản → người dùng làm Tripo → `tripo.sh gian-bau --loai cong-trinh`
- Đợi bởi: V-20261119-118 · Mục lục đợt: `docs/phieu_thiet_ke/2026-11-19-tripo-dot1.md`
- **Thước: nhân vật cao ≈ 2,1 m** (`GLB_HEIGHT`, `web/src/player/glbCharacter.ts`). Cỡ so với người: cao 3,4 m ≈ 1,6 em bé; rộng 3,6 m ≈ 1,7 em bé — đi lọt thoải mái.
- **Góc `so-co` chỉ để duyệt tỉ lệ (có em bé đứng cạnh), KHÔNG đưa vào Tripo** — Tripo chỉ nhận 4 góc truoc / trai / sau / phai
  (không người).

Vòm giàn trên lối giữa (`farm.trellis`: dọc lối từ z 8 → 11 = **dài 3 m**, `half` 1,8 → **rộng 3,6 m**, **cao 3,4 m**). Tripo =
**chỉ khung tre**: 3 cung tre + thanh dọc + dây buộc. **Giữ code**: lá, dây leo, hoa, quả bầu / mướp (lay gió, lớn dần, hái),
va chạm 2 bên chân (lối giữa đi qua được). Ảnh concept đã chốt: `design/concept/nong-trai-nha/gian-dua.png` (bỏ hết lá quả).
Ở đây lối đi chạy **bắc – nam**: nhìn từ nam là nhìn xuyên đường hầm.

Hướng model: **mặt trước nhìn về nam (+z)**; góc ảnh theo phương: truoc = từ nam, trai = từ tây, sau = từ bắc, phai = từ đông
(như phiếu ao cá `2026-11-19-anh-ao-ca.md`). Tripo: Multiview Front `gian-bau-truoc`, Left `gian-bau-trai`, Back `gian-bau-sau`,
Right `gian-bau-phai`; không Rig, Export Skeleton tắt, Texture 1024; Polycount theo bảng ở mục lục đợt.

## Câu lệnh Gemini

```gemini-cau-hinh
ten: gian-bau
loai: cong-trinh
tham-chieu: design/concept/nong-trai-nha/gian-dua.png, design/concept/nong-trai-nha/tong.png
mau: truoc
day: 75
ngang: 84
nen: #DDDDDD
```

```gemini chung
3D game asset concept for a cozy children's mobile game, soft low-poly cartoon style exactly like the attached picture: matte clay-like materials, gentle flat shading, chunky rounded shapes, pastel colours, no harsh shadows. The object: an EMPTY bamboo garden arch tunnel (trellis frame) with NO leaves, NO vines, NO flowers, NO fruit — only the bare frame: THREE identical round-topped arches made of bent bamboo poles (#C9A86A, with darker rings at the bamboo nodes #A88550, pole about 8 cm thick), each arch 3.6 m wide and 3.4 m tall, standing one behind another 1.5 m apart along a straight line 3 m long, the tunnel axis pointing from FRONT to BACK; the three arches are joined by straight horizontal bamboo poles running front-to-back: one along the very top ridge and two on each side at mid height; small dark brown rope ties (#5A4636) at every joint; each arch leg stands on a small flat grey stone footing (#B9B5AD). No ground, no path under it. The open walkway inside the tunnel is clearly visible. SCALE against the player character: a small chibi child about 2.1 m tall in game units: each arch (3.4 m tall) is about 1.6 times the child's height and 3.6 m wide (about 1.7 child heights), so the child walks through the tunnel with clear headroom. Object alone, centred, on a plain flat light-grey background #DDDDDD, no other objects, no text, no letters, no logo, no watermark, square 1:1 image.
```

```gemini truoc
FRONT view: seen from the south, looking straight INTO the tunnel along its axis, camera slightly above (about 20 degrees down); the three arches appear one behind another, nested and centred, the walkway opening in the middle. No people and no animals in this image.
```

```gemini trai
LEFT side view: seen from the west, from the side of the tunnel, camera about 20 degrees down; the three arches appear as three upright pairs of bamboo legs side by side across the image, joined by the long horizontal side and top poles; the tunnel axis runs LEFT-RIGHT. No people and no animals in this image.
```

```gemini sau
BACK view: seen from the north, looking straight into the tunnel along its axis from the other end, camera about 20 degrees down; same nested arches as the front view. No people and no animals in this image.
```

```gemini phai
RIGHT side view: seen from the east, from the side of the tunnel, camera about 20 degrees down; three upright arches side by side, joined by the horizontal poles; the tunnel axis runs LEFT-RIGHT. No people and no animals in this image.
```

```gemini so-co
tham-chieu: design/models/anh/nhan-vat-truoc.png
mau: truoc
SIZE CHECK view (this image ONLY): the same object, seen in three-quarter view from the south-east (front-right corner), camera about 20 degrees down, the whole object visible; ADD ONE small chibi child (the player character of the game, like the attached picture of the child character: big round head, black hair in a top bun with a small dark-blue ribbon, light-blue hanfu robe #C9DDEE with a dark-navy belt, dark shoes) standing on the ground right beside the front-right of the object, facing the camera, drawn at TRUE scale: the child is 2.1 m tall in game units; follow the SCALE given above exactly. Keep the object exactly the same design as in the attached front view of it. Same plain light-grey background, nothing else.
```
