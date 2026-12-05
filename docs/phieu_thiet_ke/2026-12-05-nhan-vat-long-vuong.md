# Phiếu ảnh nhân vật: Long Vương — thầy chính vùng Long Cung (V-332)

- Trạng thái: chờ tạo ảnh Gemini (chính diện trước, duyệt rồi mới xin bảng xoay 4 góc)
- Làm: Claude Desktop tự lái Gemini ('làm ảnh Gemini phiếu 2026-12-05-nhan-vat-long-vuong') — một tab, lần lượt.
- Nơi lưu khi chốt: `design/models/anh/long-vuong-{truoc,trai,sau,phai,so-co}.png` (nháp `C:/ai3d/gemini/ra/long-vuong/`). Có thể làm trước khi chốt kiến trúc giảng điện
  (phiếu `2026-12-05-concept-long-cung-giang-dien.md`) — hai việc độc lập.
- Vai trò: **thầy chính** của vùng Long Cung (`bong-lai`, HSK 4, giáo trình 《新HSK教程4》), đứng giảng ở kiến trúc dạy học. Phiên bản thần thoại Trung Hoa
  (vua biển Đông Hải trong truyện cổ), **không chép** hình nhân vật phim / hoạt hình nào (không áo vàng cung đình điển hình của phim, không mặt người nổi tiếng).

## Đặc điểm (khoá)
- **Đầu rồng hiền**: mặt rồng tròn, mõm ngắn, mắt to hiền, **không** nanh dữ; hai sừng nai ngọc xanh – vàng nhạt cong ra sau, tai vây xanh ngọc; bờm / tóc
  rồng dài mềm màu xanh lục ngọc xuôi ra sau vai; **râu dài** hai sợi mảnh rủ xuống ngực + chòm râu cằm bạc (uy nghi mà hiền); da / vảy xanh ngọc nhạt,
  mặt mũi bóng nhẹ, nụ cười điềm đạm.
- **Mũ miện**: mũ miện nhỏ kiểu quan cổ trang, dải vàng nhạt, dây ngọc rủ hai bên (không rèm châu quá dài che mặt), ngọc xanh ở trước (mũ **không chữ**).
  Vàng chỉ ở viền (quy chế thứ bậc thuỷ phủ — hồ sơ `docs/tham_khao/long-cung-cong-trinh.md`).
- **Áo bào**: bào dài rộng tay màu **lam ngọc đậm** (có thể chuyển lục ngọc) thêu sóng nước + mây bạc / vàng nhạt (hoạ tiết sóng, **KHÔNG chữ**),
  cổ áo chéo trắng ngà, đai ngọc vàng, dải thắt ngọc rủ trước, vạt dưới có sóng bạc; chân áo chạm đất, mũi giày cong lộ ra.
- **Đồ cầm**: dáng thầy giảng — **một tay cầm hốt** (笏 hốt ngọc dài, mặt **trống**, không chữ) giơ ngang ngực; tay kia cầm **quyển sách cuộn** rủ xuống
  (hoặc mở một nửa, mặt trống). Đạo cụ nên **tách rời** khi làm model (xem ghi chú model); trong ảnh vẽ nắm chặt cho đúng dáng.
- **Dáng**: đứng thẳng chữ A thoáng, ngực ưỡn nhẹ, tay áo rộng; ánh nhìn điềm tĩnh như đang giảng. Không ngồi ngai.
- **Phong cách khoá**: giống các NPC Long Cung đã chốt (`design/models/anh/quy-thua-tuong-*.png`, `cua-tuong-*.png`, `long-nu-*.png`) — hoạt hình 3D cường điệu
  mềm, đầu / thân là rồng thật, mặc áo quan cổ trang; **không chữ, không chữ Hán** trên mũ / áo / hốt / sách (R-HUD-4).

## Tỉ lệ
- Cùng hệ với nhân vật chính Tiểu Mặc (= 1,0) và NPC Long Cung khác (Cua Tướng ≈ 1,3, Long Nữ ≈ 1,2 kể cả sừng): Long Vương cao **≈ 1,3** (kể cả mũ và sừng),
  thân ≈ 4,5 đầu (**không chibi đầu to** — bằng Quy / Cua / Long Nữ; chỉ "dễ thương" hơn người thật), vai rộng hơn Long Nữ, bào dài chạm đất.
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
Concept character art for a children's mobile game. The first and second attached pictures are two NPCs of the same game (Long Nu the dragon-clan lady, and Cua Tuong the crab general): copy their exact art style only (stylised 3D cartoon, about 4.5 heads tall, expressive Chinese fairy-tale game style, soft matte clay / vinyl-toy 3D render, soft even studio light, NO outline) and the same colour mood; do NOT copy their faces or designs. The third attached picture is the main character of the same game: use it as the exact framing, camera and scale guide. Draw LONG VUONG ("the Dragon King") ALONE, a kind and dignified sea king teacher from Chinese mythology (original design, not any film or cartoon character): a gentle DRAGON head (round friendly face, short muzzle, big kind eyes, calm closed-mouth smile, NO fangs), two curved jade-green and pale-gold antler-like horns sweeping back, jade-green fin-shaped ears, long soft jade-green mane flowing behind the shoulders, two thin long whiskers draping down the chest and a small silver-white chin tuft, pale jade-green scaled skin with a soft sheen; a small official crown with thin pale-gold bands, short jade bead strings at both sides and one jade-green gem at the front (no writing); a long wide-sleeved deep jade-blue robe embroidered with silver and pale-gold wave and cloud patterns (pattern only, NO writing), ivory crossed collar, jade-and-gold belt with a jade pendant, wave hem touching the ground with the curled toes of his shoes peeking out; gold only as thin trim. His right hand holds a long jade court tablet (hu) across his chest, its surface completely BLANK, his left hand holds a rolled scroll hanging down, also BLANK. Pose: standing upright like a gentle teacher about to lecture, relaxed A-pose with slightly open sleeves, calm attentive look. Height about 1.3 times the main character including crown and horns, body about 4.5 heads tall (NOT a big-head chibi). Full body, orthographic camera, plain flat light-grey background #DDDDDD, no shadow plate, no text, no letters, no Chinese characters, no numbers, no logo, no watermark, square 1:1 image. Keep a small gap between the sleeves and the body, and between the whiskers and the robe where possible.
```

```gemini truoc
STRICT FRONT VIEW, facing the camera directly, the top of the crown and horns about 10 percent from the top edge, the hem and shoes about 90 percent from the top, centred.
```

```gemini rieng-mat
Close-up front portrait of the same Dragon King, head and upper chest only, to check the face: kind eyes, gentle smile, whiskers, crown and horns. Same design and colours as the attached full-body picture. Plain flat light-grey background #DDDDDD, no text, square 1:1.
```

```gemini trai
STRICT SIDE PROFILE showing the character's LEFT side, camera on the character's left, the face pointing to the LEFT edge of the image, exactly 90 degrees, same design and proportions as the attached front picture.
```

```gemini sau
STRICT BACK VIEW, seen from directly behind, no face visible, show the flowing mane, the back of the crown, and the robe with a wave pattern on the back, same design and proportions as the attached front picture.
```

```gemini phai
STRICT SIDE PROFILE showing the character's RIGHT side, camera on the character's right, the face pointing to the RIGHT edge of the image, exactly 90 degrees, same design and proportions as the attached front picture.
```

```gemini so-co
Three-quarter front view from the south, the Dragon King standing next to the small main child character of the third attached picture, the Dragon King exactly 1.3 times as tall as the child (including crown and horns). Same design as the attached Dragon King front picture. Plain flat light-grey background, no text. For size review only.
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
