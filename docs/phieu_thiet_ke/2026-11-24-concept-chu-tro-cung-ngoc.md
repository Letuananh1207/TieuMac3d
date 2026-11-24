# Phiếu concept: NPC chủ trò + cụm vật đặc trưng cho 4 trò ở Cung Ngọc Đáy Biển (vùng `bong-lai`, HSK 4)

- Trạng thái: chờ thiết kế
- Nơi lưu khi chốt: `design/concept/chu-tro-cung-ngoc/` — `tong-quan.png`, `cau-ca.png`, `dua-ca.png`, `xau-ngoc.png`, `mo-ngoc.png` (nháp `C:/ai3d/gemini/ra/chu-tro-cung-ngoc/`).
- Quyết định 0006 (ảnh concept trước). Liên quan: `docs/phieu_thiet_ke/2026-11-23-concept-tro-cung-ngoc.md` (ảnh màn chơi 2D, đã chốt), luật R-TRO-1.
- Không `/khao-cuu` riêng: dùng `docs/tham_khao/bong-lai.md`, `npc-ky-van-uyen.md` (mẫu "chủ trò": Kỳ Muội đứng cạnh sân chơi).

## Yêu cầu (người dùng 2026-11-24)
"Không hài lòng với cách tìm thấy game như hiện tại (biển gỗ) — phải có một mô hình để người dùng biết đó là trò chơi, và là đặc trưng riêng cho từng trò."
Đã chốt: **mỗi trò một NPC chủ trò đứng cạnh một cụm vật đặc trưng**; bấm / lại gần NPC để chơi; cụm vật **dựng bằng khối low-poly theo concept**
(không model AI). Phiếu này chỉ chốt **hình dáng**: NPC, cụm vật, dấu hiệu "đây là trò chơi", chỗ đặt. Game vẫn là màn 2D phủ lên cảnh (không đổi).

## Ý chung — cách người chơi nhận ra "đây là trò chơi"
1. **Bong bóng biểu tượng** nổi trên đầu NPC (cao ≈ 2,6 m, nhấp nhô nhẹ): một bong bóng lớn trong suốt có **hình vẽ đồ chơi của trò** bên trong
   (cá chép · cá về hang · chuỗi ngọc · tai + ngọc trai). Chỉ hình, **không chữ**. Dấu hiệu nhận từ xa; trong cảnh dựng bằng đĩa sprite hình + vòng sáng mờ.
2. **Cụm vật** ≈ 4–6 khối quanh NPC nói lên trò (câu cá = bến + cần; hang = ba hang màu…), trong vòng ≈ 4 m quanh NPC.
3. **Vòng cát sáng** (đĩa tròn ∅ ≈ 3 m, màu riêng từng trò) dưới chân NPC = "đứng đây để chơi" (cùng kiểu cho cả bốn).
4. Tên NPC + nút tròn trắng "Chơi …" hiện khi lại gần < 2,5 m (như R-TRO-1 hiện nay; biển gỗ cũ bỏ — xem "Sau khi chốt").

Màu nhận diện (tách bốn chỗ ngay từ xa): Câu cá **lam ngọc + vàng gỗ** · Đưa cá **cam san hô** · Xâu ngọc **tím xà cừ + trắng ngà** · Mò ngọc trai **hồng đào + xanh biển sâu**.

## Quy tắc phong cách (chung)
- Cổ trang / tiên hiệp bình dân, **low-poly hoạt hình mềm**, khối to bo tròn, màu phẳng + bóng nướng nhẹ ở chân (không shadow realtime, không phản chiếu — quyết định 0005);
  nền đáy biển cùng bảng màu `design/concept/cung-ngoc-day-bien/toan-canh.png` (nước ngọc `#5FB7B0` → `#2E7F8C`, cát trắng `#EFE6D2`, san hô hồng `#F08A7E` / cam `#F4A261` / tím `#B58BD6`, rong `#5E9C6A`, xà cừ `#F4E9DC`).
- **NPC chibi đồng bộ NPC sẵn có** (Tô đại nương, Phúc đại thúc, Kỳ Muội…): đầu to, thân ngắn, cao ≈ 1,1 lần đệ tử, tay chữ A, mặt hiền, vinyl-toy mờ; dưới nước nhưng mặc **đồ thường dân** (không đuôi cá, không giáp).
- **Không chữ Hán, không chữ nào** trên vật / áo / bong bóng (R-HUD-4); không cung đình / hiện đại; không watermark.
- Dựng được bằng khối: cụm vật chỉ gồm hộp, trụ, cầu, nón, vòng xuyến, vỏ sò = nửa cầu dẹt; không dây mảnh dài, không chi tiết nhỏ hơn ≈ 8 cm.

## 1. CÂU CÁ — "Lão Ngư" (ông lão chài)
- **Vai**: lão ngư già vui tính, mê câu cá chữ. Xưng "lão", gọi "cháu" (R-NPC-11). Tên khung thoại: **Lão Ngư**.
- **Dáng / đồ**: ~65 tuổi, râu dê bạc ngắn, lưng hơi còng, mắt cười; **nón lá rộng** màu rơm, áo ngắn chàm vá hai miếng be, quần xắn, đai thừng;
  hai tay cầm **cần câu tre** chếch trước mặt (dài ≈ 1,6 m, dây ngắn, một phao đỏ tròn — tách thân, dễ dựng khối).
- **Vị trí**: giữ chỗ cũ — **Bến Câu**, mép bắc Sân Cát Trắng; NPC đứng đầu bến tại (11; 21,8) quay mặt nam (về phía người chơi đi lên).
- **Cụm vật (khối, cỡ m)**:
  1. **Bến gỗ nhỏ** — sàn ván 3,2 × 1,4 × 0,25, hai cọc tròn ∅ 0,3 cao 1,0, nhô ra phía bắc (nâu gỗ `#B0784A`);
  2. **Cần câu gác** thứ hai dựa vào cọc: trụ mảnh dày 0,08 dài 1,8 + phao đỏ cầu ∅ 0,25;
  3. **Giỏ tre đựng cá** — trụ tròn ∅ 0,7 cao 0,6, nắp hé, hai cá chép khối (dài 0,5) thò đầu;
  4. **Lưới phơi** — khung hình thang 1,6 × 1,2 căng lưới ô vuông (tấm phẳng sọc caro), dựa vào cọc;
  5. **Đèn lồng cá chép** cam treo trên cọc cao 1,8 (cầu dẹt, không chữ);
  6. (tuỳ) ghế đẩu thấp 0,45.
- **Dấu hiệu trò chơi**: bong bóng chứa **cá chép vàng ngậm một ô vuông trống** (ô để trống, không chữ); **phao đỏ lớn** (∅ 0,5) sáng nhịp nhàng trên đầu cọc, thấy từ sân cát. Vòng cát sáng **lam ngọc**.

## 2. ĐƯA CÁ VỀ HANG — "Lý Nhi" (cô bé chăn cá)
- **Vai**: bé gái chăn đàn cá, tinh nghịch, hay chạy "cá ơi về hang". Xưng "em", gọi "anh / chị" (≈ 12 tuổi; R-NPC-11). Tên khung thoại: **Lý Nhi**.
- **Dáng / đồ**: ~12 tuổi, thấp hơn đệ tử một chút (≈ 0,95), hai búi tóc tròn buộc dây cam, áo ngắn cam san hô viền kem, quần ống rộng xanh nhạt, chân trần;
  tay phải cầm **gậy dài đầu có vợt lưới nhỏ** (vợt tròn ∅ 0,35 — tách thân), tay trái giơ **cờ vải tam giác cam** nhỏ (trơn, không chữ).
- **Vị trí**: trước ba hang — NPC đứng tại (−9,5; 3,2) quay mặt nam; **biển gỗ cũ (−9,5; 6,5) bỏ**, cụm vật đặt quanh (−9,5; 1,5) (trước hang, như R-TRO-1).
- **Cụm vật**:
  1. **Ba hang cá** nhỏ xếp vòng cung trước vách san hô: mỗi hang là vòm đá / san hô cao 1,6, rộng 1,5, sâu 1,0 — **đỏ / lam / lục** (`#E0594F` · `#3F8FD0` · `#4FA66A`), mỗi vòm một **cờ tam giác** cùng màu cắm trên đỉnh;
  2. **Hàng rào san hô** thấp (cành hộp 0,5) ngăn giữa các hang;
  3. **Máng đá tròn** ∅ 1,2 giữa sân, có **ba viên bi màu** (đỏ lam lục);
  4. **Đàn cá nhỏ** lơ lửng (3–4 con khối dài 0,4) xoay quanh Lý Nhi, mỗi con một màu hang;
  5. **Xô gỗ** đựng thức ăn cá cạnh chân NPC (∅ 0,45 cao 0,4).
- **Dấu hiệu trò chơi**: bong bóng chứa **một con cá + mũi tên cong dẫn vào vòm hang**; **ba cờ tam giác** đỏ-lam-lục vẫy trên ba hang — nhìn từ xa là biết "ba hang = trò". Vòng cát sáng **cam san hô**.

## 3. XÂU CHUỖI NGỌC — "Châu Nương" (bà thợ xâu ngọc)
- **Vai**: bà thợ xâu ngọc hiền hậu, kiên nhẫn ("xâu đúng thứ tự mới thành chuỗi đẹp"). Xưng "bà", gọi "cháu" (R-NPC-11). Tên khung thoại: **Châu Nương**.
- **Dáng / đồ**: ~55 tuổi, mặt tròn phúc hậu, tóc búi cao cài một cành san hô nhỏ, áo giao lĩnh **tím xà cừ** viền trắng ngà, váy xám lam, chuỗi ngọc ngắn quàng cổ (không dài quá ngực);
  tay phải **nâng đĩa ngọc** (đĩa tròn nhỏ, 4–5 viên), tay trái **nâng chuỗi ngọc** buông ngắn (≤ 0,4 m, tách thân).
- **Vị trí**: **Án Ngọc**, cạnh bậc tím trước Cung Vỏ Sò — NPC đứng sau án tại (−2,5; 12,2) quay mặt nam; biển cũ (−2,5; 12,5) bỏ, án thế vào.
- **Cụm vật**:
  1. **Án ngọc dài** 2,2 × 0,8 × 0,8, mặt gỗ sẫm viền kem; trên mặt bày **dãy ngọc cầu** nhiều màu (hồng, xanh, vàng, tím — mỗi viên ∅ 0,16);
  2. **Giá chuỗi ngọc** — hai trụ cao 1,6 nối xà ngang, **ba chuỗi ngọc dài buông** (mỗi chuỗi 5 cầu ∅ 0,18 xếp dọc);
  3. **Rương ngọc** 0,7 × 0,5 × 0,5 nắp mở, ngọc trắng sáng;
  4. **Hai đèn ngọc** trụ ngắn đỉnh cầu trắng sáng (ăn khớp đèn quanh Cung Vỏ Sò);
  5. **Thảm tròn** tím nhạt ∅ 3 dưới án.
- **Dấu hiệu trò chơi**: bong bóng chứa **chuỗi ngọc 4 viên xâu trên sợi, viên cuối nhấp nháy** (không số, không chữ); **giá ba chuỗi ngọc** đung đưa nhẹ, thấy từ xa. Vòng cát sáng **tím xà cừ**.

## 4. MÒ NGỌC TRAI NGHE ÂM — "A Hải" (thiếu niên thợ lặn) — chỗ MỚI
- **Vai**: thợ lặn mò ngọc trai, tai thính ("nghe tiếng là biết trai nào có ngọc"). Tuổi ≈ 16: xưng "anh", gọi "em" (R-NPC-11). Tên khung thoại: **A Hải**.
- **Dáng / đồ**: ~16 tuổi, nhanh nhẹn, cao bằng đệ tử, tóc buộc đuôi ngắn, **khăn quấn đầu hồng đào**, áo ngắn không tay **xanh biển sâu**, quần ngắn, túi lưới đeo chéo;
  tay phải **áp ốc loa lớn vào tai** (ốc xoắn kem hồng dài ≈ 0,5 — dấu hiệu "nghe"), tay trái **nâng viên ngọc trai sáng** tách thân.
- **Vị trí đề xuất**: **Bãi Trai** mới, đông Hang Cá — NPC tại **(7; 6)** quay mặt nam-tây (về phía người chơi đi từ Sân Cát Trắng lên); cách Hang Cá ≈ 16 m, Bến Câu ≈ 15 m, không đè lối lên Cung Vỏ Sò (trục x ≈ 0).
  Toạ độ chưa kiểm chạm — `/canh` kiểm bằng `scene:check` khi chốt; nếu vướng thì dời dọc bãi cát phía đông, giữ cách các chỗ khác ≥ 8 m.
- **Cụm vật**:
  1. **Ba vỏ trai khổng lồ** mở nắp (hai nửa cầu dẹt ∅ 1,4 ghép bản lề; trong lòng hồng đào `#F2C6C2`, ngoài `#F4E9DC`), mỗi vỏ một ngọc ∅ 0,35 trắng sáng;
  2. **Ốc loa khổng lồ** dựng đứng (nón xoắn cao 1,8, miệng quay về phía người chơi) — "loa nghe âm", cạnh NPC;
  3. **Tảng đá thấp** ∅ 1,6 cao 0,5 để túi ngọc;
  4. **Dải rong nhỏ** + **bong bóng trôi lên** từ vỏ trai (cột 5–6 cầu trong suốt);
  5. **Hai vòng "sóng âm"** xuyến mảnh đồng tâm ∅ 2,4 và 3,2 nằm trên cát quanh trai (nhấp nháy chậm).
- **Dấu hiệu trò chơi**: bong bóng chứa **cái tai + viên ngọc trai**; **vòng sóng âm** sáng mờ quanh trai; ngọc trong vỏ **nhấp sáng theo nhịp**. Vòng cát sáng **hồng đào**.

## NPC — dùng model sẵn có hay cần model mới?
Hiện trạng (`web/src/player/npc.ts`, R-NPC-1/10): mỗi NPC có mã riêng + model Tripo `design/models/<mã>.glb`, đứng tại chỗ theo `npcs[]` của đặc tả cảnh; **chưa có NPC nào cho trò từ vựng** (`bong-lai.json` đang `"npcs": []`).
Không dùng lại NPC sẵn có (Kỳ Muội `quan-su`, Cầm Nương `cam-nu`… đã có vai + chỗ riêng, và người dùng cần **nhân vật riêng từng trò**).
- **Cần 4 NPC MỚI**: `lao-ngu`, `ly-nhi`, `chau-nuong`, `a-hai`.
- **Bước đầu (không cần model)**: **nhân vật khối** như `createDiscipleCharacter` + `BLOCK_NPC_COLORS` (đổi màu áo / khăn / nón theo ảnh) — đủ để đặt, bấm, thử luồng.
- **Về sau (khi người dùng báo "lên model")**: bộ ảnh 4 góc + `so-co` (phiếu riêng) → `nhan-vat.sh` → `design/models/<mã>.glb` (xương Mixamo như `chuong-quy`); đồ cầm tay (cần câu, vợt, đĩa ngọc, ốc loa) nặn sẵn trong model, giữ tay (thêm vào `NPC_GIU_TAY`).

## Câu lệnh Gemini

```gemini-cau-hinh
ten: chu-tro-cung-ngoc
loai: concept
tham-chieu: design/concept/cung-ngoc-day-bien/toan-canh.png, design/models/anh/nhan-vat-truoc.png, design/models/anh/thu-thu-truoc.png
```

```gemini chung
Use the first attached picture as the exact art direction for the underwater world (soft low-poly stylised, matte flat colours with gentle baked darkening at the base of objects, turquoise-teal water #5FB7B0 fading to deeper #2E7F8C with distance, soft sunbeams, white sand #EFE6D2, coral in pink #F08A7E, orange #F4A261, purple #B58BD6, seaweed green #5E9C6A, nacre cream #F4E9DC). Use the second attached picture (chibi boy disciple) and the third (adult NPC) as the exact style, scale and proportion guide for every character: soft matte clay / vinyl-toy 3D look, big head, short body, kind face, A-pose with arms slightly away from the body, no outline, ancient-Chinese common folk clothes, NOT palace, NOT modern, no mermaid tails, no armour. Props must look buildable from simple low-poly blocks (boxes, cylinders, spheres, half-spheres, cones, torus rings; no thin strings, no tiny details). NO text, NO letters, NO Chinese characters, NO numbers, NO logo, NO watermark anywhere on any object, sign, bubble or clothing. Above each NPC floats one big transparent bubble containing a simple toy-like picture symbol of the game (picture only, no writing) so the place reads as a mini-game spot from far away. A soft glowing sand ring lies under each NPC's feet.
```

```gemini tong-quan
tham-chieu: design/concept/cung-ngoc-day-bien/toan-canh.png, design/models/anh/nhan-vat-truoc.png, design/models/anh/thu-thu-truoc.png
One wide image (16:9), a bird's-eye three-quarter overview of the underwater plaza of the Shell Palace: the big spiral conch palace at the top centre, a white sand courtyard in the middle, and FOUR separate mini-game spots, clearly spread out and each readable as different from the others, each with its own friendly NPC standing next to a cluster of low-poly props, a floating symbol bubble above the NPC and a glowing sand ring under its feet. SPOT 1 (right-front, on the northern edge of the sand court): "Lao Ngu", an old fisherman with a wide straw conical hat, patched indigo short jacket, small white goatee, holding a long bamboo fishing rod; beside him a short wooden jetty with two round posts, a woven fish basket with two koi carp peeking out, a drying net on a trapezoid frame, an orange koi-shaped lantern on a post; bubble shows a golden koi carp; sand ring turquoise. SPOT 2 (left, in front of a coral cliff): "Ly Nhi", a cheerful 12-year-old girl with two round hair buns tied in orange cords, orange-coral short jacket, pale-blue wide trousers, holding a long pole with a small round net and a small orange triangular flag; behind her three small fish caves in a gentle arc, red, blue and green, each topped with a small flag of the same colour, a round stone trough with three coloured balls, a few small fish circling; bubble shows a fish with a curved arrow into a cave; sand ring orange coral. SPOT 3 (centre-left, near the steps of the palace): "Chau Nuong", a kindly 55-year-old pearl stringer with a high bun pinned with a small coral branch, nacre-purple cross-collar robe with ivory trim, holding a small dish of pearls in one hand and a short pearl string in the other; in front of her a long dark-wood counter laid with a row of coloured pearls, a rack with three dangling pearl strings, an open treasure chest with white glowing pearls, two white pearl lamps; bubble shows a string of four pearls with the last glowing; sand ring pearl-purple. SPOT 4 (right-middle, a sandy bank): "A Hai", a nimble 16-year-old pearl diver with a peach-pink headscarf, deep-sea-blue sleeveless short shirt, a mesh bag across the chest, pressing a big spiral conch shell to his ear with one hand and holding up a glowing pearl in the other; beside him three giant open clam shells (cream outside, peach-pink inside) each with a big pearl, a tall standing conch horn, a low stone, two thin concentric sound-wave rings on the sand; bubble shows an ear and a pearl; sand ring peach pink. Clear walking space between the four spots. Soft sunbeams, small bubbles drifting up, no text anywhere.
```

```gemini cau-ca
tham-chieu: design/concept/cung-ngoc-day-bien/toan-canh.png, design/models/anh/nhan-vat-truoc.png, design/models/anh/thu-thu-truoc.png
One image (3:2), three-quarter view from slightly above, full body, of the mini-game spot "Fishing" in the underwater sand plaza. NPC "Lao Ngu": an old fisherman about 65, kind laughing eyes, short white goatee, slightly bent back, wide straw conical hat, patched indigo short jacket with two beige patches, rolled trousers, rope belt, holding a bamboo fishing rod in front of him with a short line and a round red float (rod kept clear of his body). Beside him, in simple low-poly blocks: a short wooden jetty (3.2 m x 1.4 m planks, two round posts) jutting out, a second bamboo rod leaning on a post with a red float, a woven round fish basket with the lid half open and two koi carp heads peeking out, a drying net stretched on a trapezoid wooden frame, an orange koi-shaped paper lantern hanging on a post. Above his head floats one big transparent bubble containing a golden koi carp holding an empty blank square tile in its mouth. A big round red float glows on top of the nearest post, visible from far away. Turquoise glowing sand ring under his feet. The chibi boy disciple of the second attached picture stands beside him as a size guide (the old man about 1.1 times his height). Background: the same underwater plaza, white sand and distant coral.
```

```gemini dua-ca
tham-chieu: design/concept/cung-ngoc-day-bien/toan-canh.png, design/models/anh/nhan-vat-truoc.png, design/models/anh/thu-thu-truoc.png
One image (3:2), three-quarter view from slightly above, full body, of the mini-game spot "Bring the fish home" in front of a coral cliff. NPC "Ly Nhi": a cheerful 12-year-old village girl, slightly shorter than the chibi disciple of the second attached picture (about 0.95 of his height), two round hair buns tied with orange cords, orange-coral short jacket with cream trim, pale-blue wide trousers, bare feet, right hand holding a long pole with a small round fishing-net hoop at the end (held clear of the body), left hand raising a small orange triangular cloth flag (plain, no pattern, no writing). Behind her, in simple low-poly blocks: three small fish caves in a gentle arc, each a rounded dome 1.6 m high, one RED, one BLUE, one GREEN, each with a small triangular flag of the same colour on top; low coral fence pieces between them; a round stone trough with three coloured balls (red, blue, green); a small wooden bucket at her feet; three or four small fish in the same three colours circling in the water around her. Above her head floats one big transparent bubble containing a fish with a curved arrow leading into a cave. Orange-coral glowing sand ring under her feet. Same underwater world style.
```

```gemini xau-ngoc
tham-chieu: design/concept/cung-ngoc-day-bien/toan-canh.png, design/models/anh/nhan-vat-truoc.png, design/models/anh/thu-thu-truoc.png
One image (3:2), three-quarter view from slightly above, full body, of the mini-game spot "Pearl stringing" near the purple steps of the shell palace. NPC "Chau Nuong": a kindly pearl stringer about 55, round gentle face, high bun pinned with one small coral branch, nacre-purple cross-collar robe with ivory trim, blue-grey skirt, a short pearl necklace (not below the chest), right hand holding up a small round dish with four or five pearls, left hand holding a short pearl string hanging no more than 0.4 m (both held clear of the body). She stands behind a long dark-wood counter (2.2 m x 0.8 m, cream trim) laid with a row of coloured pearls (pink, blue, yellow, purple); next to it a wooden rack made of two posts and a crossbar with three long pearl strings hanging down (each a column of five round beads); an open treasure chest with glowing white pearls; two short pillars topped with white glowing pearl lamps; a pale-purple round rug under the counter. Above her head floats one big transparent bubble containing a string of four pearls on a thread, the last pearl glowing. Pearl-purple glowing sand ring under her feet. Same underwater world style.
```

```gemini mo-ngoc
tham-chieu: design/concept/cung-ngoc-day-bien/toan-canh.png, design/models/anh/nhan-vat-truoc.png, design/models/anh/thu-thu-truoc.png
One image (3:2), three-quarter view from slightly above, full body, of the mini-game spot "Listen and dive for the pearl" on a sandy bank. NPC "A Hai": a nimble 16-year-old pearl diver, about the same height as the chibi disciple of the second attached picture, hair tied in a short ponytail, peach-pink headscarf, deep-sea-blue sleeveless short shirt, short trousers, a mesh bag worn across the chest, bare feet; his right hand presses a big spiral conch shell (cream-pink, about 0.5 m long) to his ear as if listening, his left hand holds up a glowing white pearl clear of his body. Beside him, in simple low-poly blocks: three giant open clam shells (outer shell nacre cream, inside peach-pink, each made of two flattened half-spheres 1.4 m wide joined at a hinge, each holding one big pearl), a tall standing conch horn 1.8 m high with its mouth facing the viewer, a low flat stone with a mesh bag on it, a short column of small bubbles rising from one clam, two thin concentric sound-wave rings lying on the sand around the clams. Above his head floats one big transparent bubble containing an ear and a pearl. Peach-pink glowing sand ring under his feet. Same underwater world style.
```

## Kết quả
- Chờ Claude Desktop làm 5 ảnh (`tong-quan`, `cau-ca`, `dua-ca`, `xau-ngoc`, `mo-ngoc`) → `C:/ai3d/gemini/ra/chu-tro-cung-ngoc/` → người dùng chọn / sửa (đổi dáng NPC, bớt / thêm vật, đổi chỗ Bãi Trai) → **chốt** `design/concept/chu-tro-cung-ngoc/*.png` + mục `design/CHANGELOG.md` (loại: concept).

## Sau khi chốt (việc code — `/canh`, `/lead`)
1. **Đặc tả `design/scene/bong-lai.json`** — mục `troTuVung[]` (hiện 3 chỗ biển: `cau-ca` (11; 21), `dua-ca` (−9,5; 6,5), `xau-chuoi` (−2,5; 12,5)):
   - thêm chỗ thứ 4 `mo-ngoc` tại Bãi Trai ≈ (7; 6) (kiểm `scene:check`);
   - thêm trường cụm vật cho từng chỗ (danh sách khối: hình, kích thước, vị trí tương đối, màu — theo ảnh chốt), màu vòng cát sáng, hình bong bóng; giá trị mặc định = biển gỗ cũ để cảnh khác không đổi (quy tắc 8);
   - `npcs[]` (đang rỗng): thêm `lao-ngu`, `ly-nhi`, `chau-nuong`, `a-hai` (toạ độ + hướng); dời tâm "chỗ vào" mỗi trò về NPC (lại gần < 2,5 m → nút "Chơi …").
2. **Code**: file ghép riêng ở gốc `web/src/` (vd. `chuTro.ts`; `main.ts` chỉ thêm vài dòng) — dựng cụm vật bằng khối + sprite bong bóng + đĩa cát sáng; NPC khối (`createDiscipleCharacter` + `BLOCK_NPC_COLORS`) trước, model Tripo sau; ẩn khi ngoài tầm 35 m (R-NPC-1).
3. **Luật**: sửa **R-TRO-1** (`docs/testing/quy_tac/TRO.md`): bỏ "biển gỗ đứng + nút Cách chơi trên biển", thay bằng "NPC chủ trò + cụm vật + bong bóng biểu tượng"; bốn chỗ Bến Câu / Hang Cá / Án Ngọc / Bãi Trai; **Mò ngọc trai có chỗ vào** (bỏ câu "chưa có chỗ vào"); "Cách chơi" chuyển thành lời NPC (R-NPC-2). Thêm **R-NPC** mới cho 4 chủ trò (tên, xưng hô theo tuổi, vị trí, lời giới thiệu — R-NPC-11). Sổ trước → `/dong-bo-quy-tac` → test → code.
4. **Phiếu tiếp (khi người dùng báo "lên model")**: ảnh 4 góc + `so-co` cho 4 NPC → `nhan-vat.sh` → `design/models/<mã>.glb`.
5. Ảnh màn chơi 2D (`design/screens/TroCungNgoc-*`) không đổi.
