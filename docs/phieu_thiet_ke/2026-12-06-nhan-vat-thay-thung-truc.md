# Phiếu ảnh nhân vật: Thanh Trúc tiên sinh — thầy vùng Thung Trúc (V-353)

- Trạng thái: **chờ làm ảnh** (soạn 2026-12-06). Hiện thầy là **NPC khối** đứng tạm (`thanh-truc`, (4,2; 29) trong `design/scene/rung-truc.json` — R-VONG-5).
- Làm: Claude Desktop tự lái Gemini ('làm ảnh Gemini phiếu 2026-12-06-nhan-vat-thay-thung-truc') — một tab, lần lượt.
- Nơi lưu khi chốt: `design/models/anh/thanh-truc-{truoc,trai,sau,phai,so-co}.png` (nháp `C:/ai3d/gemini/ra/thanh-truc/`); rồi `/tai-nguyen` → `design/models/thanh-truc.glb`.
  Độc lập với phiếu concept học đường tre (`2026-12-06-concept-hoc-duong-tre.md`) — làm song song được.
- Vai trò: **thầy chính** vùng Thung Trúc Gió Hát (HSK 1 + HSK 2), giảng ở học đường tre. Hình tượng **ẩn sĩ văn nhân rừng trúc** (kiểu "trúc lâm thất hiền"
  trong tranh cổ) — thiết kế riêng, không chép nhân vật phim / hoạt hình. Tên chỉ tiếng Việt; **không** gọi "Trúc Lâm" (tên vùng cũ — R-HANH-1).

## Đặc điểm (đề xuất — người dùng duyệt ở ảnh)
- **Dáng:** ông đồ già gầy, cao, lưng thẳng, hiền và hơi hóm; mắt híp cười, lông mày bạc dài rủ, **râu bạc dài** tới ngực.
- **Tóc:** búi tóc bạc trên đỉnh, cài **trâm trúc** (một đoạn trúc xanh nhỏ); hoặc **khăn lụa** xanh lục nhạt buộc búi — không mũ quan.
- **Áo:** trường bào **trắng ngà** (#EEF0E6) khoác ngoài áo lót **xanh lục nhạt** (#E6EEE2 — trùng màu NPC khối hiện có), viền cổ / tay áo / gấu **xanh trúc**
  (#5F8A5A), tay áo rộng; đai vải xanh đậm buộc lỏng, rủ một **ống thẻ trúc** nhỏ bên hông; giày vải đen mũi tròn.
- **Tay:** tay phải cầm **quạt lông trắng** (vũ phiến) ngang ngực; tay trái buông, hơi tách thân. Không cầm sách có chữ.
- **Màu chủ đạo:** trắng – lục nhạt – xanh trúc; nhìn từ xa phân biệt với Mặc Ông (sư phụ tông môn) và Trúc Ông (NPC Trúc Lư).
- Không chữ, không chữ Hán, không số (R-HUD-4).

## Tỉ lệ
- Tiểu Mặc = 1,0. Thanh Trúc tiên sinh cao **≈ 1,35** (thấp hơn Long Vương 1,45 — vùng đầu, thầy hiền); dáng 4,5 đầu, không chibi mập.
- Ảnh `-so-co` chỉ để duyệt, **không** đưa vào Tripo; nếu Gemini vẽ sai tỉ lệ thì ghép bằng code đúng 1,35.

## Ảnh gửi kèm Gemini
- Ảnh 1: `design/models/anh/su-phu-truoc.png` (lấy chất liệu / nét vẽ cùng thế giới, **không** lấy thiết kế mặt / áo).
- Ảnh 2: `design/models/anh/quan-su-truoc.png` (cùng kiểu NPC văn nhân, cỡ người lớn).
- Ảnh 3: `design/models/anh/nhan-vat-truoc.png` (thước cỡ nhân vật chính, đúng khung / camera).

## Câu lệnh Gemini

```gemini-cau-hinh
ten: thanh-truc
loai: nhan-vat
tham-chieu: design/models/anh/su-phu-truoc.png, design/models/anh/quan-su-truoc.png, design/models/anh/nhan-vat-truoc.png
mau: truoc
rieng: mat
```

```gemini chung
Concept character art for a children's mobile game. The first and second attached pictures are two NPCs of the same game: copy their exact art style only (stylised 3D cartoon, soft matte clay / vinyl-toy 3D render, soft even studio light, NO outline); do NOT copy their faces, designs or colours. The third attached picture is the main character of the same game: use it only as the framing and scale guide. Draw THANH TRUC, a kind old hermit scholar who teaches children in a bamboo forest (original design inspired by classical Chinese paintings of scholars in bamboo groves, not any film or cartoon character). SILHOUETTE: tall and slender, about 4.5 heads tall (NOT chibi, NOT chubby), straight back, calm relaxed stance with the feet slightly apart. FACE: gentle smiling narrow eyes, long drooping white eyebrows, rosy cheeks, a long flowing white beard reaching the chest, a subtle playful smile. HAIR: white hair in a topknot held by a small hairpin made of a short green bamboo segment. CLOTHES: a long ivory-white outer robe (#EEF0E6) over a pale-green inner robe (#E6EEE2), bamboo-green trim (#5F8A5A) on the crossed collar, wide sleeves and hem, a loosely tied dark-green cloth sash with a small bamboo tube of blank bamboo slips hanging at his hip, black round-toed cloth shoes. HANDS: his right hand holds a white feather fan in front of his chest; his left arm hangs relaxed, slightly away from the body. Colours calm and fresh: white, pale green, bamboo green. Full body, orthographic camera, PURE PLAIN WHITE background, no shadow plate, no text, no letters, no Chinese characters, no numbers, no logo, no watermark, square 1:1 image.
```

```gemini truoc
STRICT FRONT VIEW, facing the camera directly, the top of the topknot about 10 percent from the top edge, the shoes about 92 percent from the top, centred.
```

```gemini rieng-mat
Close-up front portrait of the same old scholar, head and upper chest only, to check the face: smiling narrow eyes, long white eyebrows and beard, bamboo hairpin. Same design and colours as the attached full-body picture. Plain flat light-grey background #DDDDDD, no text, square 1:1.
```

```gemini trai
STRICT SIDE PROFILE showing the character's LEFT side, camera on the character's left, the face pointing to the LEFT edge of the image, exactly 90 degrees, same design and proportions as the attached front picture.
```

```gemini sau
STRICT BACK VIEW, seen from directly behind, no face visible, show the white topknot with the bamboo hairpin, the back of the ivory robe with green trim and the sash knot, same design and proportions as the attached front picture.
```

```gemini phai
STRICT SIDE PROFILE showing the character's RIGHT side, camera on the character's right, the face pointing to the RIGHT edge of the image, exactly 90 degrees, same design and proportions as the attached front picture.
```

```gemini so-co
Three-quarter front view from the south, the old scholar standing next to the small main child character of the third attached picture, the scholar exactly 1.35 times as tall as the child. Same design as the attached scholar front picture. Plain flat light-grey background, no text. For size review only.
```

### Nếu Gemini không ra nghiêng 90° từng góc
Xin **bảng xoay 4 hình** (trước, trái, sau, phải trong một ảnh 4 ô hàng ngang, cùng cỡ, cùng nền) rồi cắt từng ô; Chrome chặn tải → lấy ảnh qua clipboard.

## Ghi chú cho bước model (`/tai-nguyen`)
- Tripo (người dùng chạy): Multiview Front `-truoc` · Back `-sau` · **Left ← `-trai` · Right ← `-phai`** · H3.1 Best Quality · Triangle 16000, Texture 2K,
  PBR tắt · **Rig Humanoid (Mixamo)**. Export GLB → `C:\ai3d\tripo\thanh-truc-lowpoly.glb` rồi:

```sh
bash .claude/skills/tai-nguyen/scripts/tripo.sh thanh-truc --loai nhan-vat
cd web && npm run model:clean -- C:/ai3d/tripo/thanh-truc-lowpoly.glb --loai nhan-vat --ten thanh-truc
cd web && npm run model:mat -- thanh-truc
```

- Rủi ro: quạt lông dính tay khi rig → dựng quạt **tách rời** (khối gắn tay); râu dài + tay áo rộng dính thân → chừa kẽ; bào dài chạm đất → chân đi nhỏ.
- Cử chỉ sống động (như NPC khác): chớp mắt, phe phẩy quạt khi rảnh, nhún khi thoại, quay nhìn người chơi.
- Có model → bỏ màu khối `thanh-truc` trong `web/src/player/npc.ts` (BLOCK_NPC_COLORS), thêm `tinh` ở `player/cuChi.ts`, ảnh mặt cho thẻ thoại (test npcFace đang
  để `thanh-truc` trong danh sách chờ).
