# Phiếu: Đoạn luống chè đã xén — bộ ảnh 4 góc cho Tripo (V-347 phần B)

- Trạng thái: chờ làm ảnh Gemini (soạn 2026-12-06, phiên VS Code — việc V-347) · không chờ để sửa code (phần A đã làm bằng lõi tán).
- Vì sao: người dùng "cây trà ở đồi chè đang thấp và xấu". `bui-che.glb` (giảm từ `cay-tra.glb` — cây chè nông trại
  đứng một mình) là **cây**, không phải **luống xén**: tán lởm chởm tam giác nhọn, thưa. V-347 đã vá bằng lõi tán vòm trong
  lá (`web/src/scene/luongChe.ts`, ảnh `docs/tasks/anh/V347-sau.png`, `V347-nhan-vat.png`) — model riêng này để đẹp hẳn.
- **Thước: nhân vật cao ≈ 2,1 m** (`GLB_HEIGHT`, `web/src/player/glbCharacter.ts`). Đoạn luống: **dài ~2 m (≈ 1 em bé), cao
  ~1 m (≈ ½ em bé — ngang thắt lưng / ngực Tiểu Mặc), ngang ~0,9 m**.
- **Góc `so-co` chỉ để duyệt tỉ lệ (có Tiểu Mặc đứng cạnh), KHÔNG đưa vào Tripo** — Tripo chỉ nhận truoc / trai / sau / phai.
- Đoạn đối xứng trái – phải: chỉ tạo góc `trai`, chốt `phai=lat-trai`.
- Ảnh kèm: `design/models/anh/cay-tra-so-co.png` (chè + Tiểu Mặc, chất liệu đã duyệt) + `design/screens/Canh-doi-che.png`
  (cảnh Đồi Chè hiện có — giữ phong cách low-poly đất sét mềm, màu).
- Ảnh ra: `C:\ai3d\gemini\ra\doan-luong-che\`. Hướng dẫn làm tay: `C:/ai3d/gemini/venv/Scripts/python.exe
  .claude/skills/ui-design/scripts/gemini_tay.py 2026-12-06-concept-doan-luong-che` → `C:/ai3d/gemini/HUONG-DAN-GOP.md`.

Dùng trong game: mỗi luống = 3 đoạn nối dài (instancing, 1 draw call), **≤ 1 500 tam giác / đoạn** (10 luống × 3 = 30 đoạn
≤ 45k — dưới trần 60k cả đồi). Hai đầu đoạn tròn kín (đoạn nối chồng mép nhau thành luống liền), mặt dưới không cần.
**Giữ code**: gió lay ngọn, tô màu đỉnh theo độ cao + đọt non (`teaStyle`), va chạm hộp luống, bướm, sương.

Hướng model: **mặt trước (sườn dài) nhìn về nam (+z)**; truoc = từ nam, trai = bên trái của chính đoạn luống (đầu tây
của luống, đầu luống chỉ sang TRÁI ảnh), sau = từ bắc. Tripo: Multiview Front `doan-luong-che-truoc`, Left `-trai`,
Back `-sau`, Right `-phai` (lật từ `-trai`); không Rig, Texture 1024, Polycount ~1 500.

## Câu lệnh Gemini

```gemini-cau-hinh
ten: doan-luong-che
loai: cong-trinh
tham-chieu: design/models/anh/cay-tra-so-co.png, design/screens/Canh-doi-che.png
mau: truoc
day: 75
ngang: 84
nen: #DDDDDD
```

```gemini chung
3D game asset concept for a cozy children's mobile game, soft low-poly cartoon style exactly like the attached pictures: matte clay-like materials, gentle flat shading, chunky rounded shapes, no harsh shadows. The object: ONE short SECTION of a CLIPPED TEA HEDGE ROW from a tea plantation (like the neat rows on Chinese / Vietnamese tea hills), about 2 m long, 1 m tall and 0.9 m wide: a long rounded loaf / capsule shape; the TOP is a wide, gently domed, almost flat plucking table, densely covered with small overlapping oval tea leaves (no gaps, no holes, no spiky points), fresh tea green (#5D8A3A sides, #8BBF4A top) with many tiny lime-yellow new shoots (#D2E65A) dotted over the top surface; the sides fall down softly and get darker towards the bottom (#3E6A2E); both ENDS are rounded and closed (the section can be lined up end to end to make a long continuous row); at the bottom, a few short knobbly brown woody stems (#6B4A32) are visible under the foliage for the lowest 15 cm, standing on a flat cut base. No soil mound, no ground, no flowers, no pot. SCALE against the player character: a small chibi child about 2.1 m tall in game units: the hedge section is about as long as the child is tall and about HALF the child's height (reaching the child's waist / chest). Object alone, centred, on a plain flat light-grey background #DDDDDD, no other objects, no text, no letters, no logo, no watermark, square 1:1 image.
```

```gemini truoc
FRONT view: seen from the south, straight on at the long side, camera slightly above (about 15 degrees down); the whole 2 m section visible from end to end, the long axis runs LEFT–RIGHT across the image, the domed leafy top clearly visible. No people and no animals in this image.
```

```gemini trai
LEFT side view: the subject's LEFT end, camera on the subject's left, looking straight along the row (strict 90° end view, not three-quarter): we see only the rounded END of the hedge — a soft dome / arch cross-section about 0.9 m wide and 1 m tall, leafy all over, brown stems at the bottom. The long side is NOT visible. Camera about 15 degrees down. No people and no animals in this image.
```

```gemini sau
BACK view: seen from the north, straight on at the other long side, camera about 15 degrees down; same as the front view (the hedge looks almost the same from behind), the whole section visible end to end. No people and no animals in this image.
```

```gemini so-co
tham-chieu: design/models/anh/nhan-vat-truoc.png
mau: truoc
SIZE CHECK view (this image ONLY): the same object, seen in three-quarter view from the south-east (front-right corner), camera about 20 degrees down, the whole object visible; ADD ONE small chibi child (the player character of the game, like the attached picture of the child character: big round head, black hair in a top bun with a small dark-blue ribbon, light-blue hanfu robe #C9DDEE with a dark-navy belt, dark shoes) standing on the ground right beside the front-right end of the hedge, facing the camera, drawn at TRUE scale: the child is 2.1 m tall in game units, the hedge is 1 m tall (reaching the child's waist / chest) and 2 m long (as long as the child is tall); follow the SCALE given above exactly. Keep the object exactly the same design as in the attached front view of it. Same plain light-grey background, nothing else.
```

## Chốt (sau khi người dùng chọn)

`gemini-anh.sh chot doan-luong-che truoc=<n>,trai=<n>,sau=<n>,phai=lat-trai,so-co=<n>` → `design/models/anh/doan-luong-che-*.png`
→ `/tai-nguyen` (Tripo 4 góc) → `npm run model:clean -- <file.glb> --loai cong-trinh --ten doan-luong-che` → thay hình bụi
trong `luongChe.ts` (mỗi luống 3 đoạn), soát cạnh Tiểu Mặc + đo fps.
