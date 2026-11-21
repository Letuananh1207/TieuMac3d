# Phiếu: Trà (cây chín, model Tripo) — bộ ảnh 4 góc (V-179)
- Trạng thái: chờ người dùng — Claude Desktop làm ảnh 4 góc rồi Tripo
- Đợi bởi: V-20261121-179
- **Thước: nhân vật cao ≈ 2,1 m** (`GLB_HEIGHT`). Trà cao ≈ 0.8 m (about four tenths of a small child's height).

Người dùng 2026-11-21: rau củ trong vườn xấu, muốn đẹp như ảnh `design/concept/gia-vien-moi/san-nha.png` (rau cải, cà rốt,
bắp cải tròn mềm nhiều lá, đất sét mềm) → làm model Tripo cho **cây chín**; cây đang lớn = cùng model thu nhỏ, mầm vẽ bằng code.
Ảnh chỉ có **cây + gốc đất nhỏ tròn** (đặt lên luống), không có ô đất vuông. Cây đối xứng: không có "mặt"; bên ngang 90°.
Quy tắc ảnh Tripo (`.claude/skills/ui-design/references/gemini.md`): góc thẳng, bên ngang 90° không nghiêng; phải = lật gương trái
(`chot … phai=lat-trai`); Tripo: Front `cay-tra-truoc` · Back `cay-tra-sau` · **Left ← `cay-tra-phai` · Right ← `cay-tra-trai`**;
góc `so-co` chỉ để duyệt tỉ lệ, không đưa vào Tripo.

## Câu lệnh Gemini

```gemini-cau-hinh
ten: cay-tra
loai: cong-trinh
tham-chieu: design/concept/gia-vien-moi/san-nha.png
mau: truoc
day: 75
ngang: 70
nen: #DDDDDD
```

```gemini chung
3D game asset for a cozy children's mobile game, SMOOTH ROUNDED soft-clay cartoon style exactly like the vegetables in the attached picture (the leafy greens, carrots and round cabbages) — soft vinyl / polymer-clay toy look, perfectly smooth continuous plump surfaces, big rounded soft leaves, gentle soft shading, natural warm colours, NO faceted low-poly planes, no thin wire-like parts. The object: ONE ripe mature trà plant, fully grown and ready to harvest: a compact rounded tea bush: a dense dome of glossy deep-green oval leaves (#4F9A4B, lighter fresh-green new tips #9BCB5E) with a few small white five-petal flowers with yellow centres (#FFF7E0) among them, thick short woody brown trunk base (#8B6B4A) barely visible. It stands on a small round mound of soft dark-brown clay soil (#6B4A33), about 0.25 m across, with a flat bottom, so it can be placed on a garden bed; nothing else on the ground. About 0.8 m tall (plant) — about four tenths of a small child's height — up to the child's HIP. Object alone, centred, on a plain flat light-grey background #DDDDDD, no shadow plate, no other objects, no people, no text, no letters, no logo, no watermark, square 1:1 image.
```

```gemini truoc
STRICT FRONT VIEW, orthographic, camera exactly level with the plant and directly in front of it: the plant is symmetric left and right as much as possible, seen straight on, the round soil mound at the bottom centre. No people.
```

```gemini trai
STRICT SIDE VIEW, orthographic, camera exactly level and exactly perpendicular (90 degrees to the front view, NOT three-quarter): pure side silhouette of the same plant — the dome-shaped bush seen from the side, white flowers dotted on it; the soil mound at the bottom. No people.
```

```gemini sau
STRICT BACK VIEW, orthographic, camera exactly level and directly behind the plant: the same plant seen from the opposite side of the front view, same shape and colours, the soil mound at the bottom centre. No people.
```

```gemini so-co
tham-chieu: design/models/anh/nhan-vat-truoc.png
mau: truoc
SIZE CHECK view (this image ONLY): the same trà plant seen in three-quarter view from the front-right, camera slightly above; ADD ONE small chibi child (the player character: big round head, black hair in a top bun with a small dark-blue ribbon, light-blue hanfu robe, dark shoes) standing beside it facing the camera, drawn at TRUE scale: the child is 2.1 m tall, the plant is 0.8 m — about four tenths of a small child's height — up to the child's HIP. Same plain light-grey background.
```
