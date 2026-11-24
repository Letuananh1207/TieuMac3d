# Phiếu concept: NPC chủ trò (dân Long Cung) + cụm vật đặc trưng cho 4 trò ở Cung Ngọc Đáy Biển (vùng `bong-lai`, HSK 4)

- Trạng thái: đã chốt (2026-11-24.5)
- Đã vẽ: 2026-11-24.5 — 5 ảnh `design/concept/chu-tro-cung-ngoc/`. **Phong cách NPC chốt khác khối "gemini chung" dưới:** hoạt hình 3D cường điệu kiểu game
  Trung (≈ 4–5 đầu, không chibi, không quá thật), mỗi NPC một cá tính (Quy Thừa Tướng vui tính hơi ranh, Cua Tướng hống hách đáng yêu, Long Nữ uy nghi
  điềm tĩnh, Tôm Binh háo hức); câu lệnh dùng thật tóm tắt ở mục CHANGELOG 2026-11-24.5.
- Nơi lưu khi chốt: `design/concept/chu-tro-cung-ngoc/` — `tong-quan.png`, `cau-ca.png`, `dua-ca.png`, `xau-ngoc.png`, `mo-ngoc.png` (nháp `C:/ai3d/gemini/ra/chu-tro-cung-ngoc/`).
- Quyết định 0006 (ảnh concept trước). Liên quan: `docs/phieu_thiet_ke/2026-11-23-concept-tro-cung-ngoc.md` (ảnh màn chơi 2D, đã chốt), luật R-TRO-1.
- Không `/khao-cuu` riêng: dùng `docs/tham_khao/bong-lai.md`, `npc-ky-van-uyen.md` (mẫu "chủ trò").

## Yêu cầu (người dùng 2026-11-24)
"Không hài lòng với cách tìm thấy game như hiện tại (biển gỗ) — phải có một mô hình để người dùng biết đó là trò chơi, và là đặc trưng riêng cho từng trò."
Đã chốt: **mỗi trò một NPC chủ trò đứng cạnh một cụm vật đặc trưng**; bấm / lại gần NPC để chơi; cụm vật **dựng bằng khối low-poly theo concept** (không model AI).
**Cập nhật cùng ngày**: NPC chủ trò lấy hình tượng **dân Đông Hải Long Cung trong Tây Du Ký** (rùa thừa tướng, cua tướng, tôm binh, Long Nữ). Lấy từ **thần thoại / truyện gốc**,
**KHÔNG bắt chước tạo hình của một bản phim / hoạt hình cụ thể**. Phiếu chỉ chốt **hình dáng**: NPC, cụm vật, dấu hiệu "đây là trò chơi", chỗ đặt. Game vẫn là màn 2D phủ lên cảnh.
- **Long Vương (vua) chưa dùng — để dành cho Cung Vỏ Sò sau.**

## Ý chung — cách người chơi nhận ra "đây là trò chơi"
1. **Bong bóng biểu tượng** nổi trên đầu NPC (cao ≈ 2,6 m, nhấp nhô nhẹ): bong bóng lớn trong suốt có **hình vẽ đồ chơi của trò** (cá chép · cá về hang · chuỗi ngọc · tai + ngọc trai). Chỉ hình, **không chữ**.
2. **Cụm vật** ≈ 4–6 khối quanh NPC nói lên trò, trong vòng ≈ 4 m quanh NPC.
3. **Vòng cát sáng** (đĩa ∅ ≈ 3 m, màu riêng từng trò) dưới chân NPC = "đứng đây để chơi".
4. Tên NPC + nút tròn trắng "Chơi …" hiện khi lại gần < 2,5 m (như R-TRO-1 hiện nay; biển gỗ cũ bỏ — xem "Sau khi chốt").

Màu nhận diện: Câu cá **lam ngọc + vàng gỗ** · Đưa cá **cam san hô / đỏ** · Xâu ngọc **tím xà cừ + trắng ngà** · Mò ngọc trai **hồng đào + xanh biển sâu**.

## Quy tắc phong cách (chung)
- Cổ trang / tiên hiệp, **low-poly hoạt hình mềm**, khối to bo tròn, màu phẳng + bóng nướng nhẹ ở chân (không shadow realtime — quyết định 0005); nền đáy biển cùng bảng màu `design/concept/cung-ngoc-day-bien/toan-canh.png`
  (nước ngọc `#5FB7B0` → `#2E7F8C`, cát trắng `#EFE6D2`, san hô hồng `#F08A7E` / cam `#F4A261` / tím `#B58BD6`, rong `#5E9C6A`, xà cừ `#F4E9DC`).
- **Dễ thương cho người chơi trẻ, không đáng sợ**: mắt tròn to, miệng cười, càng / mai / vỏ bo tròn, không gai nhọn, không răng nanh, không mặt dữ.
- **NPC chibi đồng bộ NPC sẵn có**: đầu to, thân ngắn, cao ≈ 1,1 lần đệ tử (riêng Tôm Binh nhỏ hơn), vinyl-toy mờ; dáng người mặc đồ cổ trang kèm đặc điểm loài (mai rùa, càng cua, râu tôm, sừng rồng nhỏ).
- **Không chữ Hán, không chữ nào** trên vật / áo / cờ / bong bóng (R-HUD-4); không hiện đại; không watermark.
- Dựng được bằng khối: cụm vật chỉ gồm hộp, trụ, cầu, nón, vòng xuyến, nửa cầu dẹt; không dây mảnh dài, không chi tiết nhỏ hơn ≈ 8 cm.

## 1. CÂU CÁ — "Quy Thừa Tướng" (rùa già, thừa tướng Long Cung)
- **Vai**: cụ rùa thừa tướng điềm đạm, rảnh việc nước thì ngồi câu cá chữ. Xưng "lão", gọi "cháu" (R-NPC-11). Tên khung thoại: **Quy Thừa Tướng**. Mã `quy-thua-tuong`.
- **Dáng / đồ**: rùa già đi hai chân, mai tròn xanh rêu trên lưng (bo tròn, vân ô hình học), đầu to, **râu bạc dài vừa** (ngắn gọn, không quá ngực), mắt cười híp; **mũ quan văn** cánh chuồn ngắn màu chàm (trơn, không chữ), **áo bào** xanh lam viền be, đai vàng;
  **ngồi ghế đẩu cạnh đầu bến**, hai tay cầm **cần câu tre** chếch trước mặt (dài ≈ 1,6 m, dây ngắn, phao đỏ tròn — tách thân).
- **Vị trí**: giữ chỗ cũ — **Bến Câu**, mép bắc Sân Cát Trắng; NPC tại (11; 21,8) quay mặt nam.
- **Cụm vật (khối, cỡ m)**: (1) **bến gỗ nhỏ** sàn 3,2 × 1,4 × 0,25 + hai cọc ∅ 0,3 cao 1,0 (`#B0784A`); (2) **cần câu gác** thứ hai dựa cọc + phao đỏ ∅ 0,25; (3) **giỏ tre** ∅ 0,7 cao 0,6, hai cá chép khối thò đầu;
  (4) **lưới phơi** khung thang 1,6 × 1,2; (5) **đèn lồng cá chép** cam treo cọc cao 1,8 (không chữ); (6) ghế đẩu 0,45.
- **Dấu hiệu**: bong bóng chứa **cá chép vàng ngậm một ô vuông trống**; **phao đỏ lớn** ∅ 0,5 sáng nhịp trên đầu cọc. Vòng cát sáng **lam ngọc**.

## 2. ĐƯA CÁ VỀ HANG — "Cua Tướng" + hai "Tôm Binh" lùa cá
- **Vai**: Cua Tướng, tướng canh hang của Long Cung, nghiêm mà hiền, hô "cá về hang!"; hai Tôm Binh nhỏ lùa cá. Xưng "ta", gọi "cháu" (R-NPC-11). Tên khung thoại: **Cua Tướng**. Mã `cua-tuong` (NPC bấm chơi); hai tôm binh là **trang trí đi kèm** (mã `tom-binh` dùng chung, không bấm).
- **Dáng / đồ**: cua dáng người chắc, mai tròn **đỏ san hô** làm giáp (bo tròn, không gai), hai càng to bo tròn, mắt thò ngắn tròn dễ thương; **mũ giáp tròn đỏ** có túm lông trắng; **tay phải giơ cờ lệnh tam giác cam** (trơn, không chữ), càng trái chống hông.
  **Hai Tôm Binh** ≈ 0,6 lần đệ tử: thân hồng cam cong, râu ngắn, áo giáp tròn nhỏ, mỗi người một **vợt lưới nhỏ** lùa đàn cá.
- **Vị trí**: trước ba hang — Cua Tướng tại (−9,5; 3,2) quay mặt nam, hai Tôm Binh hai bên (cách ≈ 1,2 m); **biển cũ (−9,5; 6,5) bỏ**, cụm vật quanh (−9,5; 1,5).
- **Cụm vật**: (1) **ba hang cá** vòng cung, vòm cao 1,6 rộng 1,5 sâu 1,0 — **đỏ / lam / lục** (`#E0594F` · `#3F8FD0` · `#4FA66A`), mỗi vòm một **cờ tam giác** cùng màu; (2) hàng rào san hô thấp 0,5;
  (3) máng đá tròn ∅ 1,2 có ba bi màu; (4) đàn cá nhỏ lơ lửng (3–4 con dài 0,4, mỗi con một màu hang); (5) trống gỗ nhỏ ∅ 0,6 (khối trụ, không chữ) bên Cua Tướng.
- **Dấu hiệu**: bong bóng chứa **cá + mũi tên cong vào vòm hang**; **ba cờ tam giác** đỏ-lam-lục vẫy trên ba hang. Vòng cát sáng **cam san hô**.

## 3. XÂU CHUỖI NGỌC — "Long Nữ" (công chúa Long Cung)
- **Vai**: công chúa Long Cung hiền dịu, giữ kho minh châu, dạy xâu chuỗi ngọc. Xưng "ta" hoặc "tỷ", gọi "em" (≈ 17 tuổi; R-NPC-11). Tên khung thoại: **Long Nữ**. Mã `long-nu`.
- **Dáng / đồ**: thiếu nữ mặt tròn dịu, **hai sừng rồng nhỏ bo tròn** (ngắn, màu ngọc nhạt) trên trán, tóc đen búi hai bên cài trâm san hô, **áo xanh ngọc** giao lĩnh viền trắng ngà, dải lụa trắng ngà vắt vai (gọn, ngắn), váy lam nhạt;
  **ôm minh châu** lớn ∅ 0,4 sáng nhạt trước ngực bằng hai tay (đồ cầm tách thân), không đồ trang sức cầu kỳ kiểu cung đình.
- **Vị trí**: **Án Ngọc**, cạnh bậc tím trước Cung Vỏ Sò — NPC sau án tại (−2,5; 12,2) quay mặt nam; biển cũ (−2,5; 12,5) bỏ.
- **Cụm vật**: (1) **án ngọc dài** 2,2 × 0,8 × 0,8, mặt gỗ sẫm viền kem, bày dãy ngọc cầu nhiều màu ∅ 0,16; (2) **giá chuỗi ngọc** hai trụ cao 1,6 + xà ngang, **ba chuỗi buông** (mỗi chuỗi 5 cầu ∅ 0,18);
  (3) **rương ngọc** 0,7 × 0,5 × 0,5 nắp mở, ngọc sáng; (4) **hai đèn ngọc** trụ ngắn đỉnh cầu trắng; (5) **thảm tròn** tím nhạt ∅ 3.
- **Dấu hiệu**: bong bóng chứa **chuỗi ngọc 4 viên, viên cuối nhấp nháy**; giá ba chuỗi ngọc đung đưa. Vòng cát sáng **tím xà cừ**.

## 4. MÒ NGỌC TRAI NGHE ÂM — "Tôm Binh Tuần Biển" — chỗ MỚI
- **Vai**: lính tuần biển Long Cung, tai thính nghe tiếng biết trai nào có ngọc, tính tình vui vẻ. Xưng "tôi/anh" kiểu lính trẻ, gọi "bạn/em" (≈ trẻ; R-NPC-11). Tên khung thoại: **Tôm Binh Tuần Biển**. Mã `tom-binh` (cùng mã với hai tôm binh ở trò Đưa cá, đổi màu / dáng cầm).
- **Dáng / đồ**: tôm đứng hai chân, vóc ≈ 0,85 lần đệ tử, thân **hồng đào** cong nhẹ, hai râu ngắn cong, mắt tròn to, **mũ giáp tròn xanh biển sâu** có sao biển nhỏ, giáp ngực tròn xanh biển sâu (không gai);
  **tay phải áp ốc loa lớn lên tai / thổi** (ốc xoắn kem hồng dài ≈ 0,5), tay trái **nâng ngọc trai sáng** tách thân; **giáo ngắn có đầu tròn** cắm cạnh chân (đầu cầu, không nhọn).
- **Vị trí đề xuất**: **Bãi Trai** mới, đông Hang Cá — tại **(7; 6)** quay mặt nam-tây; cách Hang Cá ≈ 16 m, Bến Câu ≈ 15 m, không đè lối lên Cung Vỏ Sò (x ≈ 0). Chưa kiểm chạm — `/canh` chạy `scene:check` khi chốt; vướng thì dời dọc bãi cát đông, giữ cách chỗ khác ≥ 8 m.
- **Cụm vật**: (1) **ba vỏ trai khổng lồ** mở nắp (hai nửa cầu dẹt ∅ 1,4 ghép bản lề; trong hồng đào `#F2C6C2`, ngoài `#F4E9DC`), mỗi vỏ một ngọc ∅ 0,35; (2) **ốc loa khổng lồ** dựng đứng cao 1,8 miệng quay về người chơi;
  (3) **tảng đá thấp** ∅ 1,6 cao 0,5; (4) dải rong nhỏ + **cột bong bóng** trôi lên từ trai; (5) **hai vòng "sóng âm"** xuyến mảnh ∅ 2,4 và 3,2 trên cát, nhấp nháy chậm.
- **Dấu hiệu**: bong bóng chứa **cái tai + viên ngọc trai**; vòng sóng âm sáng mờ; ngọc trong vỏ nhấp sáng theo nhịp. Vòng cát sáng **hồng đào**.

## NPC — dùng model sẵn có hay cần model mới?
Hiện trạng (`web/src/player/npc.ts`, R-NPC-1/10): mỗi NPC có mã riêng + model Tripo `design/models/<mã>.glb`, đặt theo `npcs[]` của đặc tả cảnh; **chưa có NPC nào cho trò từ vựng** (`bong-lai.json`: `"npcs": []`).
Không dùng lại NPC sẵn có (người, vai + chỗ riêng; còn đây là nhân vật loài biển riêng từng trò).
- **Cần NPC MỚI**: `quy-thua-tuong`, `cua-tuong`, `long-nu`, `tom-binh` (một mã, dùng cho 3 thể: 2 lính lùa cá + 1 tuần biển, đổi màu / dáng cầm bằng tham số). **Long Vương chưa dùng — để dành cho Cung Vỏ Sò sau.**
- **Bước đầu (không cần model)**: nhân vật khối như `createDiscipleCharacter` + `BLOCK_NPC_COLORS`, thêm phụ kiện khối theo loài (mai rùa = nửa cầu sau lưng, càng cua = hai cầu, râu tôm = hai nón cong, sừng rồng = hai nón nhỏ) — đủ đặt, bấm, thử luồng.
- **Về sau (khi người dùng báo "lên model")**: bộ ảnh 4 góc + `so-co` → `nhan-vat.sh` → `design/models/<mã>.glb` (xương Mixamo như `chuong-quy`; dáng loài biển có thể lệch xương người → kiểm khi làm); đồ cầm tay nặn sẵn trong model, giữ tay (`NPC_GIU_TAY`).

## Câu lệnh Gemini

```gemini-cau-hinh
ten: chu-tro-cung-ngoc
loai: concept
tham-chieu: design/concept/cung-ngoc-day-bien/toan-canh.png, design/models/anh/nhan-vat-truoc.png, design/models/anh/thu-thu-truoc.png
```

```gemini chung
Use the first attached picture as the exact art direction for the underwater world (soft low-poly stylised, matte flat colours with gentle baked darkening at the base of objects, turquoise-teal water #5FB7B0 fading to deeper #2E7F8C with distance, soft sunbeams, white sand #EFE6D2, coral in pink #F08A7E, orange #F4A261, purple #B58BD6, seaweed green #5E9C6A, nacre cream #F4E9DC). Use the second attached picture (chibi boy disciple) and the third (adult NPC) as the exact style, scale and proportion guide: soft matte clay / vinyl-toy 3D look, big head, short body, A-pose with arms slightly away from the body, no outline. The characters are the folk of the Eastern Sea Dragon Palace from the classic Chinese novel Journey to the West, drawn from the myth and the original story only: an old turtle prime minister, a crab general, small shrimp soldiers and a dragon princess. DO NOT imitate the look of any specific film, TV series or animated adaptation; invent a fresh, original, cute design. Everything must be adorable and friendly for young players, NOT scary: big round eyes, smiling mouths, rounded shells, claws and armour with no spikes, no sharp teeth, no fierce faces. Ancient-Chinese fantasy costume, NOT palace-gaudy, NOT modern. Props must look buildable from simple low-poly blocks (boxes, cylinders, spheres, half-spheres, cones, torus rings; no thin strings, no tiny details). NO text, NO letters, NO Chinese characters, NO numbers, NO logo, NO watermark anywhere on any object, flag, sign, bubble or clothing. Above each main NPC floats one big transparent bubble containing a simple toy-like picture symbol of the game (picture only, no writing) so the place reads as a mini-game spot from far away. A soft glowing sand ring lies under each main NPC's feet.
```

```gemini tong-quan
tham-chieu: design/concept/cung-ngoc-day-bien/toan-canh.png, design/models/anh/nhan-vat-truoc.png, design/models/anh/thu-thu-truoc.png
One wide image (16:9), a bird's-eye three-quarter overview of the underwater plaza of the Shell Palace: the big spiral conch palace at the top centre, a white sand courtyard in the middle, and FOUR separate mini-game spots, clearly spread out and each readable as different, each run by a cute Dragon Palace character standing beside a cluster of low-poly props, with a floating symbol bubble above and a glowing sand ring under the feet. SPOT 1 (right-front, northern edge of the sand court): "Turtle Prime Minister", an old cute turtle walking on two legs, round mossy-green shell, neat short silver beard, smiling closed eyes, a short dark-indigo scholar's hat and a blue robe with beige trim and a golden sash, sitting on a stool holding a bamboo fishing rod with a red float; beside him a short wooden jetty with two posts, a woven basket with two koi carp peeking out, a drying net on a trapezoid frame, an orange koi lantern; bubble shows a golden koi carp; sand ring turquoise. SPOT 2 (left, in front of a coral cliff): "Crab General", a sturdy friendly crab in a round coral-red shell armour (no spikes) with big rounded claws, a round red helmet with a white tuft, raising an orange triangular command flag, flanked by two small pink-orange shrimp soldiers with round armour holding small fishing nets and herding fish; behind them three small fish caves in an arc, red, blue and green, each with a small flag of the same colour, a round stone trough with three coloured balls, a small wooden drum; bubble shows a fish with a curved arrow into a cave; sand ring orange coral. SPOT 3 (centre-left near the palace steps): "Dragon Princess", a gentle teenage girl with two tiny rounded jade horns, black hair in two side buns pinned with coral, jade-green cross-collar robe with ivory trim and a short ivory sash, hugging a large softly glowing pearl in both hands; in front of her a long dark-wood counter laid with coloured pearls, a rack with three dangling pearl strings, an open chest of glowing pearls, two pearl lamps; bubble shows a string of four pearls with the last glowing; sand ring pearl-purple. SPOT 4 (right-middle, a sandy bank): "Patrol Shrimp Soldier", a small cheerful shrimp soldier with peach-pink body, curved short whiskers, a round deep-sea-blue helmet with a small starfish and a round breastplate, pressing a big spiral conch shell to his ear with one hand and holding up a glowing pearl in the other, a short spear with a round ball tip stuck in the sand; beside him three giant open clam shells (cream outside, peach-pink inside) each with a big pearl, a tall standing conch horn, a low stone, two thin concentric sound-wave rings on the sand; bubble shows an ear and a pearl; sand ring peach pink. Clear walking space between the spots. Soft sunbeams, small bubbles drifting up, no text anywhere.
```

```gemini cau-ca
tham-chieu: design/concept/cung-ngoc-day-bien/toan-canh.png, design/models/anh/nhan-vat-truoc.png, design/models/anh/thu-thu-truoc.png
One image (3:2), three-quarter view from slightly above, full body, of the mini-game spot "Fishing". NPC "Turtle Prime Minister" of the Dragon Palace: an old cute turtle walking on two legs, big head, smiling closed eyes, short neat silver beard (not below the chest), round mossy-green shell on his back with simple geometric patterns, a short dark-indigo scholar's hat with small flat side wings (plain, no writing), a blue robe with beige trim and a golden sash; he sits on a low stool at the end of the jetty holding a bamboo fishing rod in front of him with a short line and a round red float (rod clear of his body). Beside him, simple low-poly blocks: a short wooden jetty (3.2 m x 1.4 m, two round posts), a second bamboo rod leaning on a post with a red float, a round woven fish basket with the lid half open and two koi carp peeking out, a drying net on a trapezoid frame, an orange koi-shaped paper lantern on a post. Above his head floats one big transparent bubble containing a golden koi carp holding an empty blank square tile in its mouth. A big round red float glows on the nearest post. Turquoise glowing sand ring under him. The chibi boy disciple of the second picture stands beside as size guide (the turtle about 1.1 times his height). Same underwater plaza background.
```

```gemini dua-ca
tham-chieu: design/concept/cung-ngoc-day-bien/toan-canh.png, design/models/anh/nhan-vat-truoc.png, design/models/anh/thu-thu-truoc.png
One image (3:2), three-quarter view from slightly above, full body, of the mini-game spot "Bring the fish home" in front of a coral cliff. NPC "Crab General" of the Dragon Palace: a sturdy friendly crab standing upright, round coral-red shell armour (rounded, no spikes), two big rounded claws, short round eyes on tiny stalks, a smiling mouth, a round red helmet with a small white tuft; his right claw raises an orange triangular command flag (plain, no pattern, no writing) held clear of the body, his left claw rests on his hip. On each side stands a small cheerful pink-orange shrimp soldier (about 0.6 of the boy disciple's height, curved short whiskers, small round armour) each holding a small round fishing net and herding fish. Behind them, simple low-poly blocks: three small fish caves in a gentle arc, rounded domes 1.6 m high, one RED, one BLUE, one GREEN, each with a small triangular flag of the same colour; low coral fence pieces between them; a round stone trough with three coloured balls; a small wooden drum; three or four small fish in the same three colours circling. Above the Crab General floats one big transparent bubble containing a fish with a curved arrow leading into a cave. Orange-coral glowing sand ring under him. Same underwater world style.
```

```gemini xau-ngoc
tham-chieu: design/concept/cung-ngoc-day-bien/toan-canh.png, design/models/anh/nhan-vat-truoc.png, design/models/anh/thu-thu-truoc.png
One image (3:2), three-quarter view from slightly above, full body, of the mini-game spot "Pearl stringing" near the purple steps of the shell palace. NPC "Dragon Princess" of the Dragon Palace: a gentle teenage girl of about 17, round soft face, two tiny rounded jade-coloured dragon horns on her forehead, black hair in two side buns pinned with small coral branches, a jade-green cross-collar robe with ivory trim, a short ivory sash over the shoulder, light-blue skirt, hugging a large softly glowing pearl (about 0.4 m) in both hands in front of her chest (held clear of the body), simple not gaudy. She stands behind a long dark-wood counter (2.2 m x 0.8 m, cream trim) laid with a row of coloured pearls (pink, blue, yellow, purple); next to it a wooden rack of two posts and a crossbar with three long pearl strings hanging down (each a column of five round beads); an open treasure chest of glowing pearls; two short pillars topped with white glowing pearl lamps; a pale-purple round rug. Above her head floats one big transparent bubble containing a string of four pearls on a thread, the last glowing. Pearl-purple glowing sand ring under her feet. Same underwater world style.
```

```gemini mo-ngoc
tham-chieu: design/concept/cung-ngoc-day-bien/toan-canh.png, design/models/anh/nhan-vat-truoc.png, design/models/anh/thu-thu-truoc.png
One image (3:2), three-quarter view from slightly above, full body, of the mini-game spot "Listen and dive for the pearl" on a sandy bank. NPC "Patrol Shrimp Soldier" of the Dragon Palace: a cute cheerful shrimp standing on two legs (about 0.85 of the chibi disciple's height), peach-pink gently curved body, short curved whiskers, big round eyes, smiling, a round deep-sea-blue helmet with a small starfish ornament and a round deep-sea-blue breastplate (no spikes); his right hand presses a big spiral conch shell (cream-pink, about 0.5 m) to his ear as if listening, his left hand holds up a glowing white pearl clear of his body; a short spear with a round ball tip stands stuck in the sand beside him. Next to him, simple low-poly blocks: three giant open clam shells (outer nacre cream, inside peach-pink, each two flattened half-spheres 1.4 m wide joined at a hinge, each holding one big pearl), a tall standing conch horn 1.8 m high with its mouth facing the viewer, a low flat stone, a short column of small bubbles rising from one clam, two thin concentric sound-wave rings lying on the sand around the clams. Above his head floats one big transparent bubble containing an ear and a pearl. Peach-pink glowing sand ring under his feet. Same underwater world style.
```

## Kết quả
- Chờ Claude Desktop làm 5 ảnh → `C:/ai3d/gemini/ra/chu-tro-cung-ngoc/` → người dùng chọn / sửa (đổi dáng NPC, bớt / thêm vật, đổi chỗ Bãi Trai) → **chốt** `design/concept/chu-tro-cung-ngoc/*.png` + mục `design/CHANGELOG.md` (loại: concept).

## Sau khi chốt (việc code — `/canh`, `/lead`)
1. **Đặc tả `design/scene/bong-lai.json`** — `troTuVung[]` (hiện 3 chỗ biển: `cau-ca` (11; 21), `dua-ca` (−9,5; 6,5), `xau-chuoi` (−2,5; 12,5)): thêm chỗ thứ 4 `mo-ngoc` ≈ (7; 6) (kiểm `scene:check`);
   thêm trường cụm vật từng chỗ (khối: hình, kích thước, vị trí tương đối, màu), màu vòng cát sáng, hình bong bóng; mặc định = biển gỗ cũ (quy tắc 8). `npcs[]` (đang rỗng): thêm `quy-thua-tuong`, `cua-tuong`, `long-nu`, `tom-binh` (×3: hai lính lùa cá không bấm + một tuần biển) với toạ độ + hướng; dời tâm "chỗ vào" mỗi trò về NPC chính (< 2,5 m → nút "Chơi …").
2. **Code**: file ghép riêng ở gốc `web/src/` (vd. `chuTro.ts`; `main.ts` thêm vài dòng) — cụm vật bằng khối + sprite bong bóng + đĩa cát sáng; NPC khối kèm phụ kiện loài trước, model Tripo sau; ẩn khi ngoài 35 m (R-NPC-1).
3. **Luật**: sửa **R-TRO-1** (`docs/testing/quy_tac/TRO.md`): bỏ "biển gỗ đứng + nút Cách chơi trên biển" → "NPC chủ trò + cụm vật + bong bóng biểu tượng"; bốn chỗ Bến Câu / Hang Cá / Án Ngọc / Bãi Trai; **Mò ngọc trai có chỗ vào**; "Cách chơi" thành lời NPC (R-NPC-2). Thêm **R-NPC** mới cho Quy Thừa Tướng, Cua Tướng, Long Nữ, Tôm Binh Tuần Biển (tên, xưng hô — R-NPC-11, vị trí, lời giới thiệu). Sổ trước → `/dong-bo-quy-tac` → test → code.
4. **Phiếu tiếp (khi báo "lên model")**: ảnh 4 góc + `so-co` → `nhan-vat.sh` → `design/models/<mã>.glb`. Long Vương dành cho phiếu Cung Vỏ Sò sau.
5. Ảnh màn chơi 2D (`design/screens/TroCungNgoc-*`) không đổi.
