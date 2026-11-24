# Phiếu ảnh: 4 trò Cung Ngọc — bối cảnh RIÊNG từng trò + nhân vật Tiểu Mặc (V-268)
- Trạng thái: đã áp (2026-11-24.9) — nền sạch v2: đã áp (2026-11-24.10)
- Đã vẽ: 2026-11-24.9 — 4 màn v2 + 4 tờ tư thế; **khác phiếu:** màn chơi không có NPC, camera xa (tầm nhìn rộng), câu cá nước sâu
- Đợi bởi: V-268 (người dùng 2026-11-24: "không hài lòng với giao diện bên trong của 4 trò chơi ở dưới cung ngọc vì đang giống nhau không có nét đặc trưng riêng của từng game, đồng thời bên trong màn chơi còn không có nhân vật của tôi không giống như game mẫu")
- Làm: **Claude Desktop** lái Gemini trên Chrome ("làm ảnh Gemini phiếu 2026-11-24-tro-cung-ngoc-rieng"), hoặc tay theo
  `C:/ai3d/gemini/HUONG-DAN-GOP.md` (`gemini_tay.py`).
- Thay phần NỀN của phiếu `2026-11-24-anh-nen-tro-cung-ngoc` (P3): 4 trò không còn dùng chung nền đáy biển. Màn **chọn màn** giữ nền cũ
  trừ khi chọn ảnh đề xuất cuối phiếu. Luật chơi từng trò **giữ nguyên** (chỉ đổi hình).
- Game mẫu: phadaotiengnhat.com/game (Câu cá có thuyền / người câu) — tư liệu `docs/tham_khao/tro-mau-hieu-ung-am.md`.
- Nền sạch v2 (xoá HUD / Tiểu Mặc / vật chơi khỏi 4 ảnh v2): phiếu `docs/phieu_thiet_ke/2026-11-24-anh-nen-sach-v2-tro-cung-ngoc.md`.
- Ảnh hiện tại (so sánh): `design/screens/TroCungNgoc-{cau-ca,dua-ca-ve-hang,xau-chuoi-ngoc,mo-ngoc-trai,chon-man}-ngang.png`, ảnh code `docs/tasks/anh/V262-*-so.jpg`.

## Người dùng đã chốt (2026-11-24)
- **Nhân vật = hình 2D vẽ sẵn** (Gemini, cùng nét nền), vài tư thế cố định mỗi trò: chờ · đúng (vui) · sai (buồn / giật mình) + 1 tư thế
  hành động của trò. Nhân vật chính là **Tiểu Mặc** (chibi: tóc đen búi cao buộc dải đỏ, má hồng, áo giao lĩnh trắng viền xanh ngọc, đai đen,
  giày đen, kiếm ngắn đeo lưng). Neo: `design/models/anh/tieu-mac-truoc.png` + `tieu-mac-thiet-ke.webp` (nhân vật) và
  `design/models/anh/dan-tranh-cheo.png` (nét minh hoạ đã duyệt; chính diện, không cung đình / hiện đại). Cùng MỘT người qua 4 trò.
- **Bối cảnh riêng**:

  | Trò | Bối cảnh | Nhân vật | NPC | Bảng màu | Khung đề / biểu tượng mạng |
  |---|---|---|---|---|---|
  | Câu cá | mặt biển ban ngày: nửa trên trời mây, nửa dưới nước, cá dưới sâu (như game mẫu) | ngồi **thuyền thúng** cầm cần câu | — | xanh trời – ngọc lam – cam san hô | **lưỡi câu** |
  | Đưa cá về hang | rạn san hô **tối**, 3 hang đá, đáy chàm | bơi, **cầm đèn lồng dẫn cá** | **Cua Tướng** gác cửa hang | chàm – tím than – vàng đèn – san hô | **đèn lồng** |
  | Xâu chuỗi ngọc | trong **điện Long Cung**: cột, rèm ngọc, sàn bóng | đứng bên **án xà cừ** xâu ngọc | **Long Nữ** bên cạnh | ngọc bích – vàng đồng – hồng ngọc trai | **hạt ngọc** |
  | Mò ngọc trai | **bãi cát sáng** dưới nước nông, nắng xuyên | **đội mũ bọt lặn** (mũ thuỷ tinh tròn kiểu cổ trang) xuống mò trai | **Tôm Binh** tuần biển | cát kem – lam nhạt – hồng vỏ sò | **vỏ sò** |

- Nút đóng / ô điểm / nút Nhạc-Tiếng **giữ cùng chỗ** (chung bố cục HUD: mạng trên trái, ô đề giữa trên, điểm + nút đóng trên phải) nhưng
  tô theo bảng màu trò. Không còn khung mây son–kem chung: mỗi trò khung đề một chất liệu (ván thuyền / giấy đèn lồng / xà cừ / vỏ sò).
- NPC Long Cung theo tạo hình đã có: `design/models/anh/{cua-tuong,long-nu,tom-binh}-truoc.png` (2D hoá phẳng, giữ màu + nét nhận dạng).
- **Không chữ Hán, không chữ nào** trong ảnh; ô đề / ô chữ trên vật để **trống** (code điền). Ô đề đủ rộng cho 4 chữ Hán cỡ chữ ô đề; ô
  chữ trên cá / hang / trai / ngọc đủ rộng cho 2–4 chữ Hán (cỡ chữ ≥ 18 px trên màn 844×390).

## Nơi lưu khi chốt
- Màn: `design/screens/TroCungNgoc-<trò>-v2-ngang.png` (1688×781), `<trò>` = `cau-ca`, `dua-ca-ve-hang`, `xau-chuoi-ngoc`, `mo-ngoc-trai`
  (+ `chon-man` nếu chọn ảnh đề xuất).
- Tờ tư thế: `design/concept/tro-cung-ngoc/<trò>/tu-the.png` (nền trơn, cắt sprite bằng `tool/cat_tro_cung_ngoc.py` hoặc cắt tay).
- Nền sạch (không vật chơi, không nhân vật): **chưa làm** — sau khi người dùng chốt màn v2 sẽ soạn phiếu `…-nen-sach-v2` (xoá vật khỏi ảnh
  v2 như P3), vì sprite cắt từ chính ảnh chốt.

## Kiểm khi chốt
- 4 màn nhìn **khác nhau rõ** (che HUD vẫn đoán ra trò nào): trời – nước / tối / điện / cát sáng; bảng màu và khung đề / mạng khác nhau.
- Nhân vật **cùng một người** (Tiểu Mặc) qua 4 trò: tóc, dải đỏ, áo trắng viền xanh ngọc, mặt tròn má hồng; tờ tư thế đúng từng tư thế.
- Ô đề + ô chữ trên vật đủ rộng cho 2–4 chữ Hán; không chữ trong ảnh; vật chơi không bị nhân vật / NPC che; nhân vật nằm ở mép
  (không chắn vùng bấm giữa màn); HUD cùng chỗ 4 trò.

## Dán vào canvas
```text
PHIẾU ẢNH: 4 màn trò Cung Ngọc riêng từng trò + nhân vật Tiểu Mặc (V-268). Ngang 844×390 (lưu 1688×781), HUD cùng chỗ, bảng màu + khung riêng.
Lưu design/screens/TroCungNgoc-<trò>-v2-ngang.png và design/concept/tro-cung-ngoc/<trò>/tu-the.png.
```

## Câu lệnh Gemini

```gemini-cau-hinh
ten: tro-cung-ngoc-rieng
loai: concept
tham-chieu: design/models/anh/tieu-mac-truoc.png, design/models/anh/dan-tranh-cheo.png
mau: khong
```

```gemini chung
Flat 2D mobile game illustration in the same soft cartoon hand-drawn style, line weight and pastel palette as the attached style reference (dan-tranh-cheo) and the earlier Cung Ngoc underwater game screens: soft rounded shapes, thin warm outlines, gentle gradients, kawaii-fantasy ancient-Chinese (Song dynasty folk, not imperial, not modern) mood. The hero is "Tieu Mac", a chibi boy exactly like the first attached image: big round head, black hair in a high topknot tied with a red ribbon with two ribbon tails, rosy cheeks, small smile, white cross-collar hanfu with jade-green trim, black sash with a small jade pendant and red tassel, black boots, a short sword with a red tassel on his back — redrawn in flat 2D cartoon style (not a 3D render), the SAME character in every image. ABSOLUTELY NO text, letters, Chinese characters, numbers or watermark anywhere in the image. Plates, ovals and frames are left empty and blank.
```

```gemini man-cau-ca
tham-chieu: design/models/anh/tieu-mac-truoc.png, design/screens/TroCungNgoc-cau-ca-ngang.png
Wide game screen 2.16:1 (1688 x 781), landscape mobile fishing game, same layout idea as a classic web fishing game: the image is split by the sea surface at about 30% from the top. TOP 30%: bright blue daytime sky with soft white clouds and a distant tiny island with a small pagoda; on the sea surface at the left of the sky area Tieu Mac sits in a round bamboo basket-boat (thuyen thung, woven bamboo coracle) holding a bamboo fishing rod, line going down into the water with a small round float and hook. BOTTOM 70%: deep turquoise water with soft slanted sunbeams, bubbles, kelp and coral at the edges, a few sand mounds at the bottom, and FOUR fat cartoon carp swimming at different depths, each with an EMPTY cream oval label on its body (wide enough for 4 Chinese characters), one of them looking startled. HUD (same positions in all four games): top-left three FISH-HOOK life icons (two bright, one grey); top centre a wide question plate made of warm wooden boat-plank with rope trim, EMPTY inside; top right a round score badge in bamboo-wood and a red round close button with a white cross. Palette: sky blue, lagoon turquoise, coral orange, warm wood. The boat and fisherman stay at the left edge, not covering the middle. No text anywhere.
```

```gemini tuthe-cau-ca
tham-chieu: design/models/anh/tieu-mac-truoc.png, design/models/anh/dan-tranh-cheo.png
CHARACTER POSE SHEET on a flat plain light-grey background (#E8E8E8), a 2 x 2 grid, four separate poses of the SAME Tieu Mac sitting in the SAME round woven bamboo basket-boat holding a bamboo fishing rod, each pose clearly separated with wide empty margins, full figure and full boat visible, same size, three-quarter view facing right, no ground shadow, no text. Pose 1 WAITING: calm, rod held in both hands, small smile. Pose 2 CORRECT: delighted, eyes closed smiling, rod pulled up, one fist raised, sparkles. Pose 3 WRONG: startled and sad, sweat drop, rod drooping, wavy mouth. Pose 4 REELING: leaning back and pulling the rod up hard with effort, tongue out concentrating.
```

```gemini man-dua-ca-ve-hang
tham-chieu: design/models/anh/tieu-mac-truoc.png, design/models/anh/cua-tuong-truoc.png, design/screens/TroCungNgoc-dua-ca-ve-hang-ngang.png
Wide game screen 2.16:1 (1688 x 781), landscape mobile game: a DARK coral reef on the deep sea floor at dusk — deep indigo and navy water, faint cold light shafts from above, glowing jellyfish and plankton specks, dark purple coral and rocks. Along the bottom three round rock caves (hang da) side by side, each with a warm glowing entrance and a small EMPTY cream plate hanging above it; next to the right-most cave stands CUA TUONG (a stout cartoon crab general with a small armour vest and helmet, big claws crossed, guarding the cave — faithful to the attached Cua Tuong reference, redrawn flat 2D). Tieu Mac swims at the left-middle in his white-and-jade hanfu with hair and ribbons floating, holding a round paper LANTERN (red-gold glowing, tassel) on a short pole in front of him, leading a small round fish that follows the lantern light, the fish with an EMPTY cream oval label on its body. HUD in the same positions as the other games: top-left three LANTERN life icons (two lit, one dark); top centre a wide question plate shaped like a paper-lantern banner in deep red and gold with tassels, EMPTY inside; top right a round score badge like a small lantern and a red round close button with a white cross. Palette: indigo, navy, purple, lantern gold, coral pink. No text anywhere.
```

```gemini tuthe-dua-ca-ve-hang
tham-chieu: design/models/anh/tieu-mac-truoc.png, design/models/anh/dan-tranh-cheo.png
CHARACTER POSE SHEET on a flat plain light-grey background (#E8E8E8), a 2 x 2 grid, four separate poses of the SAME Tieu Mac swimming underwater (hair, sleeves and sash floating) holding a glowing red-gold paper lantern on a short pole, each pose clearly separated with wide empty margins, full figure visible, same size, three-quarter view facing right, no shadow, no text. Pose 1 WAITING: gently floating, lantern held forward, small smile. Pose 2 CORRECT: joyful, lantern raised high with bright sparkle rays. Pose 3 WRONG: startled, lantern lowered and flickering dim, sad worried mouth, sweat drop. Pose 4 LEADING: swimming forward fast, one arm stretched, lantern held far ahead like pulling someone along.
```

```gemini man-xau-chuoi-ngoc
tham-chieu: design/models/anh/tieu-mac-truoc.png, design/models/anh/long-nu-truoc.png, design/screens/TroCungNgoc-xau-chuoi-ngoc-ngang.png
Wide game screen 2.16:1 (1688 x 781), landscape mobile game set INSIDE the Dragon Palace hall (Long Cung): a grand underwater hall with tall jade-green and vermilion pillars on both sides, hanging pearl curtains (rem ngoc) across the back, soft glowing sea-light through arched windows, a polished pale jade floor with reflections, drifting bubbles. In the centre-bottom a long mother-of-pearl table (an xa cu) with a long bare string laid across it and two cloud-shaped knots, with five loose pearls scattered above it, each pearl with an EMPTY cream oval label under it. Tieu Mac stands at the left side of the table, hands near the string as if threading pearls, happy concentrated face; LONG NU (the dragon-maiden, faithful to the attached Long Nu reference, redrawn flat 2D) stands at the right side of the table, graceful, watching with a gentle smile. HUD in the same positions: top-left three PEARL life icons (two shining, one grey); top centre a wide question plate of mother-of-pearl with gold filigree, EMPTY inside; top right a round score badge in pearl-white and a red round close button with a white cross. Palette: jade, antique gold, pearl pink and white, deep teal. No text anywhere.
```

```gemini tuthe-xau-chuoi-ngoc
tham-chieu: design/models/anh/tieu-mac-truoc.png, design/models/anh/dan-tranh-cheo.png
CHARACTER POSE SHEET on a flat plain light-grey background (#E8E8E8), a 2 x 2 grid, four separate poses of the SAME Tieu Mac standing beside a table (no table drawn), each pose clearly separated with wide empty margins, full figure visible, same size, three-quarter view facing right, no shadow, no text. Pose 1 WAITING: hands together in front at waist height holding a thin string, small smile. Pose 2 CORRECT: delighted, holding up a string with a shining pearl, sparkles. Pose 3 WRONG: surprised, a dropped pearl rolling off, sad worried face, sweat drop. Pose 4 THREADING: bending slightly forward, one hand holding the string, the other threading a pearl onto it, tongue out concentrating.
```

```gemini man-mo-ngoc-trai
tham-chieu: design/models/anh/tieu-mac-truoc.png, design/models/anh/tom-binh-truoc.png, design/screens/TroCungNgoc-mo-ngoc-trai-ngang.png
Wide game screen 2.16:1 (1688 x 781), landscape mobile game on a BRIGHT shallow sandy seabed: very light turquoise water, strong golden sunbeams, wide cream-white sand with ripples, scattered pastel shells and starfish, a few tiny pale corals, old wooden stakes of a fishing weir on the horizon, tiny silver fish far away. Three giant open clams (trai) sit on the sand in a row, each with a glowing pearl inside and an EMPTY cream oval plate on the shell rim. Tieu Mac wears a round glass bubble diving helmet (a transparent sphere with a brass collar and a tiny bubble tube, ancient-fantasy style), stands at the left side of the sand reaching toward the first clam, face visible through the glass; TOM BINH (a small cartoon shrimp soldier with a light helmet and spear, faithful to the attached Tom Binh reference, redrawn flat 2D) patrols at the right side on the sand. HUD in the same positions: top-left three SEASHELL life icons (two pink, one grey); top centre a wide question plate shaped like a big pink scallop shell, EMPTY inside; top right a round score badge in the shape of a small spiral shell and a red round close button with a white cross; an orange round speaker button kept at the right edge below them. Palette: cream sand, light aqua, shell pink, gold. No text anywhere.
```

```gemini tuthe-mo-ngoc-trai
tham-chieu: design/models/anh/tieu-mac-truoc.png, design/models/anh/dan-tranh-cheo.png
CHARACTER POSE SHEET on a flat plain light-grey background (#E8E8E8), a 2 x 2 grid, four separate poses of the SAME Tieu Mac wearing a round transparent glass bubble diving helmet with a brass collar (face clearly visible inside, helmet over the topknot), each pose clearly separated with wide empty margins, full figure visible, same size, three-quarter view facing right, no shadow, no text. Pose 1 WAITING: standing, hands at sides, small smile. Pose 2 CORRECT: overjoyed, holding a shining pearl up high, sparkles. Pose 3 WRONG: startled, hands up in fright, wide eyes, big sweat drop, bubbles. Pose 4 DIVING: bending forward reaching down with both hands to pick something from the ground, helmet bubbles rising.
```

```gemini man-chon-man-de-xuat
tham-chieu: design/screens/TroCungNgoc-chon-man-ngang.png, design/models/anh/tieu-mac-truoc.png
(Đề xuất, không bắt buộc.) Same wide level-select screen 2.16:1 (1688 x 781) as the attached chon-man image — keep its layout exactly (twenty numbered shell buttons on a winding rope, pagination arrows and dots, HUD positions) — but make the scene a SHARED lobby for the four games: a small harbour of the Dragon Palace with four little corner vignettes tinted like the four games (a tiny basket-boat at the top left, a lantern-lit cave at the bottom left, a pearl hall pillar at the top right, a bright sandy patch at the bottom right), and Tieu Mac, in the same flat 2D style, standing on a wooden disc at the left looking toward the rope. All plates and shells blank, no text.
```
