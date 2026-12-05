# Phiếu ảnh nhân vật: Long Vương — thầy chính vùng Long Cung (V-332)

- Trạng thái: **đã chốt lại ảnh (2026-12-05.6, thay bản 2026-12-05.3)** → `design/models/anh/long-vuong-{truoc,trai,sau,phai,so-co}.png`; chờ người dùng **chạy lại** Tripo (GLB hiện có — 2026-12-05.5 — là bản rồng đỏ cũ) → `/tai-nguyen` ghi đè `design/models/long-vuong.glb`
- Làm: Claude Desktop tự lái Gemini ('làm ảnh Gemini phiếu 2026-12-05-nhan-vat-long-vuong') — một tab, lần lượt.
- Nơi lưu khi chốt: `design/models/anh/long-vuong-{truoc,trai,sau,phai,so-co}.png` (nháp `C:/ai3d/gemini/ra/long-vuong/`). Có thể làm trước khi chốt kiến trúc giảng điện
  (phiếu `2026-12-05-concept-long-cung-giang-dien.md`) — hai việc độc lập.
- Vai trò: **thầy chính** của vùng Long Cung (`bong-lai`, HSK 4, giáo trình 《新HSK教程4》), đứng giảng ở kiến trúc dạy học. Phiên bản thần thoại Trung Hoa
  (vua biển Đông Hải trong truyện cổ), **không chép** hình nhân vật phim / hoạt hình nào (không áo vàng cung đình điển hình của phim, không mặt người nổi tiếng).

## Đặc điểm (khoá) — bản người dùng chốt lại 2026-12-05.6: "hướng A — rồng xanh ngọc, áo huyền", bản a2
Người dùng: bản rồng đỏ áo kiểu phim (2026-12-05.3) "không khớp và lạc quẻ với các nhân vật ở map" → thử chibi cùng khuôn NPC Long Cung (không nhận) →
"ý tôi là bản này" (hướng A `truoc-a1/a2`) "bỏ đáy và vật trên tay" → chọn **a2** (`a2-bo-1.png`) → bảng xoay, sửa đầu hai mặt ở góc nghiêng, sửa **bờm hất lên**
(người dùng: "tóc đằng sau … đang hướng xuống") → `xoay-a2f-1.png` = ảnh chốt.
- **Đầu rồng xanh ngọc** (#1F7A8C), cổ họng vảy ngọc nhạt, mày gồ, mắt vàng nghiêm mà hiền, mõm dài; **sừng nai ngà mũi vàng** dài; **hai râu mép bạc** rất dài bay cong; chòm râu cằm bạc ngắn.
- **Bờm bạc hất ngược lên** như ngọn lửa / bọt sóng: lọn rời cong lên sau đầu, cao hơn đỉnh đầu ở mặt sau, **lộ gáy** — không rủ xuống cổ áo.
- **Mũ miện** (冕) đen đỉnh phẳng chữ nhật, viền vàng, **rèm chuỗi ngọc trắng** trước trán, một ngọc đỏ giữa trán; nhìn nghiêng thấy tấm mũ ngang + chuỗi ngọc hai đầu.
- **Áo**: bào huyền xanh đen (#14304A) thêu rồng – mây – sóng vàng, cổ giao lĩnh ngà, cầu vai vàng ngắn, tay áo rộng **lót đỏ son**, đai ngọc vàng với dây ngọc bích rủ, tấm vạt trước thêu rồng vàng,
  **lưng thêu một rồng vàng lớn**, gấu xoè chạm đất viền sóng vàng; đi giày (không thấy chân rồng).
- **Tay**: tay rồng xanh ngọc móng ngà, **không cầm gì** (bỏ hốt ngọc, viên ngọc, xoáy nước). **Không bệ sóng** dưới chân.
- **Dáng mẫu Tripo**: đứng thẳng, hai tay buông hơi tách thân. Dáng giảng làm bằng rig.
- Không chữ, không chữ Hán (R-HUD-4).
- Rủi ro Tripo: vạt áo xoè kín chân → rig chân khó (dáng đi có thể cứng); bờm nhiều lọn rời, râu mép dài mảnh, rèm chuỗi ngọc → có thể dính khối / vỡ.

## Tỉ lệ
- Tiểu Mặc = 1,0. Long Vương cao **≈ 1,45** kể cả sừng — to nhất Long Cung (Cua Tướng ≈ 1,3, Long Nữ ≈ 1,2); vai rộng, dáng nặng. Ảnh `-so-co` ghép bằng code đúng 1,45 (Gemini vẽ ra 1,75 — bỏ).
- Ảnh `-so-co` (chỉ để duyệt): Long Vương cạnh Tiểu Mặc chính diện chéo 3/4, đúng tỉ lệ cao; **không** đưa vào Tripo.

## Ảnh gửi kèm Gemini
- Ảnh 1: `design/models/anh/long-nu-truoc.png` (lấy chất liệu / nét vẽ cùng thế giới, **không** lấy thiết kế mặt người của nàng).
- Ảnh 2: `design/models/anh/cua-tuong-truoc.png` (cùng cỡ cao, cùng kiểu áo quan).
- Ảnh 3: `design/models/anh/nhan-vat-truoc.png` (thước cỡ nhân vật chính, đúng khung / camera).
(Nếu thiếu file thì đổi sang ảnh concept `design/concept/chu-tro-cung-ngoc/tong-quan.png`, bỏ cảnh chỉ lấy phong cách.)

## Câu lệnh Gemini

```gemini-cau-hinh
ten: long-vuong
loai: nhan-vat
tham-chieu: design/models/anh/long-nu-truoc.png, design/models/anh/cua-tuong-truoc.png, design/models/anh/nhan-vat-truoc.png
mau: truoc
rieng: mat
```

```gemini chung
Concept character art for a children's mobile game. The first and second attached pictures are two NPCs of the same game (Long Nu the dragon-clan lady, and Cua Tuong the crab general): copy their exact art style only (stylised 3D cartoon, soft matte clay / vinyl-toy 3D render, soft even studio light, NO outline); do NOT copy their faces, designs or proportions. The third attached picture is the main character of the same game: use it only as the framing and scale guide. Draw LONG VUONG, the MAJESTIC Dragon King of the East Sea, a powerful yet kind sea emperor and teacher from Chinese mythology (original design, not any film or cartoon character). SILHOUETTE: tall and imposing, about 5 heads tall (NOT chibi, NOT chubby), broad shoulders clearly wider than the hips, proud upright stance with the feet slightly apart. HEAD: a real azure dragon head with deep teal-blue scales (#1F7A8C) and pale aqua throat scales, strong brow ridges, sharp intelligent golden eyes that look wise and noble (not angry), a longer muzzle, closed mouth with a subtle confident smile; LARGE branching dragon antlers in ivory with gold tips sweeping up and back, about as tall as the head; a silver-white mane flaring upward and backward like breaking sea waves; two very long silver whiskers floating in graceful curves in the air, a silver chin beard. CROWN: an emperor's mian crown with a flat rectangular top board, black and gold, a SHORT curtain of white pearl strings only along the front edge above the eyes (eyes clearly visible), one red jewel at the front, no writing. ROBE: layered imperial robe in very dark navy-black with a blue sheen (#14304A), richly embroidered with bright gold dragon, cloud and sea-wave patterns (pattern only, NO writing), wide sleeves with vermilion-red lining, ivory crossed collar, a short gold shoulder collar, a jade-and-gold belt with hanging jade pendants, a gold sea-wave band along the hem. HANDS: his right hand raises a white jade court tablet (hu) diagonally in front of his chest, its surface completely BLANK; his left hand is open at his side with a small swirl of sea water lifting a glowing pearl above the palm. A ring of stylised sea waves and white cloud swirls curls around his feet. Strong radiant contrast: dark navy, bright gold, silver and teal - majestic and splendid. Full body, orthographic camera, PURE PLAIN WHITE background, no shadow plate, no text, no letters, no Chinese characters, no numbers, no logo, no watermark, square 1:1 image.
```

```gemini truoc
STRICT FRONT VIEW, facing the camera directly, the top of the crown and horns about 10 percent from the top edge, the wave ring at his feet about 92 percent from the top, centred.
```

```gemini rieng-mat
Close-up front portrait of the same Dragon King, head and upper chest only, to check the face: wise noble golden eyes, confident smile, floating whiskers, crown and antlers. Same design and colours as the attached full-body picture. Plain flat light-grey background #DDDDDD, no text, square 1:1.
```

```gemini trai
STRICT SIDE PROFILE showing the character's LEFT side, camera on the character's left, the face pointing to the LEFT edge of the image, exactly 90 degrees, same design and proportions as the attached front picture.
```

```gemini sau
STRICT BACK VIEW, seen from directly behind, no face visible, show the flaring silver mane, the back of the crown and antlers, and the navy robe with a gold dragon and wave pattern on the back, same design and proportions as the attached front picture.
```

```gemini phai
STRICT SIDE PROFILE showing the character's RIGHT side, camera on the character's right, the face pointing to the RIGHT edge of the image, exactly 90 degrees, same design and proportions as the attached front picture.
```

```gemini so-co
Three-quarter front view from the south, the Dragon King standing next to the small main child character of the third attached picture, the Dragon King exactly 1.45 times as tall as the child (including crown and horns). Same design as the attached Dragon King front picture. Plain flat light-grey background, no text. For size review only.
```

### Nếu Gemini không ra nghiêng 90° từng góc
Theo ghi chú đã dùng cho NPC Long Cung: xin **bảng xoay 4 hình** (trước, trái, sau, phải trong một ảnh 4 ô hàng ngang, cùng cỡ, cùng nền) rồi cắt từng ô — hơi mềm
nét nhưng nghiêng thật 90°. Chrome chặn tải → lấy ảnh qua clipboard.

## Ghi chú cho bước model (`/tai-nguyen`)
- Lưu ảnh chốt `design/models/anh/long-vuong-{truoc,trai,sau,phai}.png`. Tripo (người dùng chạy): Multiview Front `-truoc` · Back `-sau` ·
  **Left ← `-trai` · Right ← `-phai`** · H3.1 Best Quality · Triangle 16000, Texture 2K, PBR tắt · **Rig Humanoid (Mixamo)** — cho cử chỉ giảng (giơ hốt, quay nhìn, nhún).
  Export GLB → `C:\ai3d\tripo\long-vuong-lowpoly.glb` rồi:

```sh
bash .claude/skills/tai-nguyen/scripts/tripo.sh long-vuong --loai nhan-vat
cd web && npm run model:clean -- C:/ai3d/tripo/long-vuong-lowpoly.glb --loai nhan-vat --ten long-vuong
cd web && npm run model:mat -- long-vuong
```

  Đặt `design/models/long-vuong.glb`.
- Rủi ro: (1) **hốt và cuộn sách** dễ dính tay khi rig — dựng **tách rời** (khối thẳng gắn tay), model chỉ có bàn tay nắm hờ chừa kẽ; (2) **râu dài + bờm + tay áo rộng**
  dính thân — chừa kẽ lúc vẽ, nếu dính thì cắt tay áo / râu thành nhánh gọn; (3) bào dài chạm đất làm rig chân khó — chân đi nhỏ, ưu tiên cử chỉ thân trên;
  (4) vàng chỉ ở viền: nếu model nướng quá nhiều vàng thì chỉnh bảng màu (`model:mat`).
- Cử chỉ sống động (memory NPC cử chỉ): chớp mắt, nhún khi thoại, quay nhìn người chơi; đứng ở đài giảng của kiến trúc đã chốt, quay mặt về khu nghe.
- Bước sau (khi ảnh chốt): thêm `long-vuong` vào `npcs` của `design/scene/bong-lai.json` (vị trí theo kiến trúc giảng điện) và lời thoại / bài giảng từ giáo trình HSK 4 —
  phiếu riêng, không làm trong phiếu này.

## Kết quả ảnh (nháp, chờ chốt)
- Chính diện duyệt: `C:/ai3d/gemini/ra/long-vuong/rong-3f-1.png` (dáng mời, áo choàng bay — chỉ để tham khảo thần thái).
- Bảng xoay: `xoay-a-1.png` (Gemini, một ảnh 4 ô) → cắt `xoay-{truoc,trai,sau,phai}.png` 1024² (trai: mặt chỉ trái ảnh; phai: mặt chỉ phải ảnh — đã soát).
- So cỡ: `so-co-ghep.png` (ghép code, Tiểu Mặc từ `design/models/anh/nhan-vat-truoc.png`).
