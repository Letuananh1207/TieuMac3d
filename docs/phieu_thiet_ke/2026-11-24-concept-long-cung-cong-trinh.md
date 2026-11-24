# Phiếu concept: công trình Long Cung — bốn "nha môn" của chủ trò + cổng + quảng trường (vùng `bong-lai`, HSK 4)

- Trạng thái: đã chốt (design 2026-11-24.12)
- Làm: Claude Desktop ('làm ảnh Gemini phiếu 2026-11-24-concept-long-cung-cong-trinh')
- Nơi lưu khi chốt: `design/concept/long-cung-cong-trinh/` — `toan-canh.png`, `thuy-ta.png`, `thuy-trai.png`, `ngoc-cac.png`, `choi-tuan.png`,
  `cong-quang-truong.png` (nháp `C:/ai3d/gemini/ra/long-cung-cong-trinh/`).
- Quyết định 0006 (ảnh concept trước). Kế hoạch: `docs/tasks/2026-11-24-long-cung-cong-trinh.md` (V-275, bố cục A khuyên dùng).
  Hồ sơ phong cách: `docs/tham_khao/long-cung-cong-trinh.md`. Liên quan: R-HANH-10, R-TRO-1, R-NPC-12, concept `chu-tro-cung-ngoc` (đã chốt).

## Yêu cầu (người dùng 2026-11-24)
"Map Long Cung đang cảm giác **thiếu các công trình như Khởi Nguyên Trấn** và các NPC đang **đứng chơi vơi**, ngoài ra đang **co cụm lại 1 chỗ**."
Phiếu chốt **hình dáng + bố cục**: mỗi chủ trò đứng trước / dưới mái một công trình hợp chức vụ; bốn công trình rải ra bốn góc quanh
một quảng trường trước Cung Vỏ Sò; cổng bài phường đầu trục. NPC + cụm vật giữ như concept `chu-tro-cung-ngoc` (không vẽ lại thiết kế NPC).

## Quy tắc phong cách (chung)
- Cùng thế giới với `design/concept/cung-ngoc-day-bien/toan-canh.png`: low-poly hoạt hình mềm, màu phẳng mờ, bóng nướng nhẹ ở chân
  (không bóng đổ thật — quyết định 0005), nước ngọc `#5FB7B0` → `#2E7F8C`, cát trắng `#EFE6D2`, san hô `#F08A7E` / `#F4A261` / `#B58BD6`, rong `#5E9C6A`, xà cừ `#F4E9DC`.
- **Kiến trúc cổ trang Trung Hoa dựng dưới biển** (Thuỷ Tinh Cung, Tây Du Ký hồi 3): mái cong, đình, lầu, bài phường, cột cuốn rồng —
  vật liệu biển (cột san hô, mái lam ngọc / tím xà cừ, chóp ngọc trai, viền vỏ sò). **Không** Atlantis kiểu Tây, không nàng tiên cá, không chép phim.
- Vàng chỉ ở viền mái + chuông; mỗi công trình một màu nhận diện trùng vòng cát của trò: Thuỷ Tạ **lam ngọc** · Thuỷ Trại **cam san hô** ·
  Ngọc Các **tím xà cừ** · Chòi Tuần **hồng đào + lam biển sâu**.
- **Không chữ, không chữ Hán, không số** trên biển, cờ, cổng (R-HUD-4) — biển cổng để trống; code đặt chữ nếu cần.
- Dựng được bằng khối: hộp, trụ, cầu, nón, xuyến, nửa cầu; không chi tiết nhỏ hơn ≈ 8 cm. Dễ thương, rồng tròn trịa không dữ.

## Ảnh
1. `toan-canh` — toàn cảnh nhìn chéo từ trên (16:9), bố cục A: cung bắc, quảng trường giữa, cổng nam, bốn nha môn bốn góc.
2. `thuy-ta` — Thuỷ Tạ Câu (Quy Thừa Tướng): đình 4 cột mái lam ngọc trên sàn gỗ nhô ra vực xanh.
3. `thuy-trai` — Thuỷ Trại (Cua Tướng + 2 Tôm Binh): cổng trại, rào san hô, 2 lều vỏ sò, giá binh khí, ba hang cá.
4. `ngoc-cac` — Ngọc Các (Long Nữ): lầu lục giác hai tầng mái tím xà cừ trên nền tròn, án ngọc dưới mái.
5. `choi-tuan` — Chòi Tuần Biển (Tôm Binh Tuần Biển): chòi canh cao trên 4 cọc san hô, ốc loa kèn báo, bãi trai.
6. `cong-quang-truong` — cổng bài phường + phố nhà ốc + quảng trường (cột rồng, lầu chuông / trống, bệ Định Hải trống).

## Câu lệnh Gemini

```gemini-cau-hinh
ten: long-cung-cong-trinh
loai: concept
tham-chieu: design/concept/cung-ngoc-day-bien/toan-canh.png, design/concept/chu-tro-cung-ngoc/tong-quan.png
```

```gemini chung
Use the first attached picture as the exact art direction for the underwater world (soft low-poly stylised, matte flat colours with gentle baked darkening at the base of objects, no hard cast shadows, turquoise-teal water #5FB7B0 fading to deeper #2E7F8C with distance, soft sunbeams, white sand #EFE6D2 with pebble borders, coral pink #F08A7E, orange #F4A261, purple #B58BD6, seaweed green #5E9C6A, nacre cream #F4E9DC). The big spiral conch palace with three coral horns and a coral plinth is the Crystal Palace of the Eastern Sea Dragon King from the classic Chinese novel Journey to the West; keep it exactly as in the first picture. Use the second attached picture as the exact look of the four cute Dragon Palace characters (old turtle prime minister, crab general with two small shrimp soldiers, dragon princess, patrol shrimp soldier) and their prop clusters; do not redesign them. The new task is ARCHITECTURE: turn the empty sand plaza into a small ancient-Chinese underwater royal town. Buildings are classic ancient-Chinese forms (curved-eave pavilions, a two-roof hexagonal tower, a three-bay memorial archway, a watchtower, tents of a military camp) rebuilt with sea materials: coral-red round pillars #D9776A on nacre-cream bases, roof tiles in jade-teal #3F8F9A or pearl-purple #B58BD6, thin gold trim #D4A64A only on roof ridges and edges, pearl finials, scallop-shell details. NOT a western Atlantis, NOT Greek columns, NOT glass domes, NOT a mermaid castle, NOT gaudy all-gold, NOT modern; do not imitate any specific film, TV series or game. Everything cute and friendly: rounded chunky shapes, dragons on pillars are round and smiling with no teeth. Everything must look buildable from simple low-poly blocks (boxes, cylinders, spheres, half-spheres, cones, torus rings; no thin strings, no tiny details). NO text, NO letters, NO Chinese characters, NO numbers, NO logo, NO watermark anywhere: every sign board, plaque and flag is plain and blank.
```

```gemini toan-canh
tham-chieu: design/concept/cung-ngoc-day-bien/toan-canh.png, design/concept/chu-tro-cung-ngoc/tong-quan.png, docs/tasks/anh/V269-sau-tren.jpg
One wide image (16:9), a bird's-eye three-quarter overview from the south, looking north, of the whole underwater royal town. The third attached picture is the CURRENT top-down game layout which feels empty and crowded in one spot: keep only the conch palace at the top centre, redesign everything else. Layout: a straight sandy royal avenue runs from the bottom centre (a small round sand landing where the player arrives, two coral gate pillars to the bottom-left) north to the palace steps. On the avenue, near the bottom: a three-bay coral memorial archway with three small jade-teal roofs and a blank plaque. Between the archway and the plaza: two small closed spiral-shell cottages on each side of the avenue and pearl lamp posts. In the middle: a round nacre-cream plaza in front of the palace steps with six coral pillars wrapped by cute round jade dragons flanking the steps, an empty round stone pedestal with a hole in its centre in the middle of the plaza, a small bell pavilion with a golden bell on the east side and a small drum pavilion with a red drum on the west side. FOUR separate building compounds clearly spread to the four corners, each about 18 metres from the avenue and joined to it by a short side path, each with its character standing in front facing the plaza, a glowing sand ring and a floating picture bubble: TOP-LEFT (north-west) the military water camp of the Crab General: a camp gate of two posts and a beam with three triangular flags red, blue and green, a low coral-stake fence, two round tents with scallop-shell roofs, a weapon rack of round-tipped staffs, three small coloured fish caves inside the yard, two small shrimp soldiers. BOTTOM-LEFT (south-west) the fishing pavilion of the Turtle Prime Minister: a square four-pillar pavilion with a curved jade-teal roof on a wooden deck overhanging a round deep-blue sinkhole, the old turtle sitting on a cushion under the roof with his bamboo rod over the water, basket, drying net and koi lantern on the deck. TOP-RIGHT (north-east, beside the palace) the Pearl Tower of the Dragon Princess: a hexagonal pavilion with two stacked pearl-purple roofs and a glowing pearl finial on a round two-step coral base, the princess behind her long pearl counter under the roof, pearl-string rack and chest beside. BOTTOM-RIGHT (south-east) the patrol watchtower of the Patrol Shrimp Soldier: a tall wooden-coral watchtower on four posts with a small platform, railing, ladder and a small pointed deep-sea-blue roof, a big spiral conch horn standing beside it, three giant open clams with pearls and sound-wave rings on the sand in front, the shrimp soldier at its foot. Clear open walking space everywhere, big coral trees (3 to 5 m tall) and kelp between compounds, small fish schools, soft sunbeams, rising bubbles. No text anywhere.
```

```gemini thuy-ta
tham-chieu: design/concept/cung-ngoc-day-bien/toan-canh.png, design/concept/chu-tro-cung-ngoc/cau-ca.png
One image (3:2), three-quarter view from slightly above, of the "Fishing Pavilion" compound. Use the second attached picture for the old turtle prime minister and his fishing props exactly. A square open pavilion (about 4 m by 4 m) with four coral-red round pillars 2.6 m tall on nacre-cream bases, a curved-eave hip roof in jade-teal tiles with thin gold ridge trim and a small pearl finial, low railing benches between the pillars except on two open sides. The pavilion stands on a warm wooden deck (about 6 m by 4 m, 0.4 m high, two steps) whose front edge overhangs a round deep-blue sinkhole about 8 m across, rimmed with pale stones and kelp, small fish glinting deep inside. The turtle sits on a round cushion under the roof at the deck edge holding his bamboo rod over the sinkhole with a red float; his woven fish basket, drying net on a frame and orange koi lantern on a post stand around the deck. Turquoise glowing sand ring on the sand at the foot of the steps, the koi picture bubble floating above him. The pavilion frames him from behind and above so he clearly belongs there. Same underwater world. No text.
```

```gemini thuy-trai
tham-chieu: design/concept/cung-ngoc-day-bien/toan-canh.png, design/concept/chu-tro-cung-ngoc/dua-ca.png
One image (3:2), three-quarter view from slightly above, of the "Water Camp" compound of the Dragon Palace soldiers. Use the second attached picture for the crab general, the two small shrimp soldiers and the three coloured fish caves exactly. A camp yard about 10 m by 8 m enclosed by a low fence of rounded coral stakes (0.8 m high). At the front, a camp gate: two coral posts 3.2 m tall joined by a wooden beam, three plain triangular flags on the beam, red, blue and green. The crab general stands in the gate opening raising his orange command flag, a shrimp soldier on each side. Inside the yard: two round soldiers' tents about 3 m wide and 2.6 m tall (cylindrical walls in cream canvas, roofs shaped like big ribbed scallop shells), a weapon rack with three staffs and halberds that all have ROUND ball tips (nothing sharp), the three small fish caves in red, blue and green in an arc at the back with matching little flags, a round stone trough with three coloured balls and a small wooden drum. Orange-coral glowing sand ring at the gate, the fish-and-arrow picture bubble above the crab. Same underwater world. No text, flags plain.
```

```gemini ngoc-cac
tham-chieu: design/concept/cung-ngoc-day-bien/toan-canh.png, design/concept/chu-tro-cung-ngoc/xau-ngoc.png
One image (3:2), three-quarter view from slightly above, of the "Pearl Tower" compound of the Dragon Princess, beside the conch palace. Use the second attached picture for the dragon princess and her pearl props exactly. A hexagonal open pavilion about 5 m across with six ivory-white round pillars 3 m tall, TWO stacked curved hexagonal roofs in pearl-purple tiles (the upper roof smaller, raised on a short drum), thin gold trim on ridges, a big softly glowing white pearl as the finial on top. It stands on a round coral-pink base of two low steps about 7 m across with scallop-shell edging. Under the roof: the princess behind her long dark-wood counter laid with coloured pearls, the wooden rack with three hanging pearl strings, the open chest of glowing pearls, two pearl lamps, a pale-purple round rug. Pearl-purple glowing sand ring in front of the steps, the pearl-string picture bubble above her. Part of the conch palace visible behind. Same underwater world. No text.
```

```gemini choi-tuan
tham-chieu: design/concept/cung-ngoc-day-bien/toan-canh.png, design/concept/chu-tro-cung-ngoc/mo-ngoc.png
One image (3:2), three-quarter view from slightly above, of the "Patrol Watchtower" compound on the sandy south-east bank. Use the second attached picture for the patrol shrimp soldier and the clam props exactly. A cute chunky watchtower: four coral-red round posts 3.6 m tall, a square wooden platform about 2.6 m by 2.6 m at 2.4 m height with a simple railing, a short wooden ladder, a small pointed four-sided roof in deep-sea blue #2E5F8C with a starfish finial. A huge cream-pink spiral conch horn about 1.8 m tall stands on a stand beside the tower as the alarm horn, its mouth facing the viewer. The shrimp soldier stands at the foot of the tower pressing a conch to his ear and holding up a glowing pearl, his round-tipped spear stuck in the sand. In front: three giant open clam shells with big pearls, a low flat stone, two thin concentric sound-wave rings on the sand, a column of bubbles rising from one clam. Peach-pink glowing sand ring under him, the ear-and-pearl picture bubble above. Same underwater world. No text.
```

```gemini cong-quang-truong
tham-chieu: design/concept/cung-ngoc-day-bien/toan-canh.png, design/concept/cung-ngoc-day-bien/cong-trinh.png
One wide image (16:9), view from the south at player height slightly raised, looking north along the royal avenue to the conch palace (keep the palace exactly as in the pictures). Foreground: a three-bay four-pillar memorial archway about 9 m wide and 6 m tall over the avenue: four coral-red round pillars on nacre-cream square bases, three small curved roofs in jade-teal tiles (the middle one higher), thin gold trim, a pearl finial on the middle roof, a BLANK plain plaque under the middle roof. Through the archway: a short street with two small closed spiral-shell cottages on each side (each about 3.5 m tall, cream / pink / lilac bands like the palace, arched doors closed with seaweed curtains), pearl lamp posts (coral posts 1.6 m topped by a glowing white pearl) and big coral trees. Then a round nacre-cream plaza about 12 m across with a pebble border; in its centre an empty round grey-green stone pedestal with a hole in the middle and a faint glowing ring around it (where a legendary pillar once stood); six coral pillars wrapped by cute round smiling jade dragons flank the purple palace steps; on the right a small square pavilion with a jade-teal roof hanging a big golden bell, on the left a matching pavilion holding a big red drum. Soft sunbeams, bubbles, small fish. No text anywhere, plaque blank.
```

## Kết quả
- **Đã chốt 2026-11-24.12** — 6 ảnh ở `design/concept/long-cung-cong-trinh/` (bố cục A). Sửa: cổng Thuỷ Trại torii → Trung Hoa, giáo nhọn → đầu tròn, lều mái vỏ sò.
- Chờ Claude Desktop làm 6 ảnh → `C:/ai3d/gemini/ra/long-cung-cong-trinh/` → người dùng chọn / sửa (bố cục A hay nới B, màu mái, bớt / thêm
  công trình) → **chốt** `design/concept/long-cung-cong-trinh/*.png` + mục `design/CHANGELOG.md` (loại: concept).

## Sau khi chốt (việc code — `/canh`, `/lead tiếp` V-275)
Theo "Thứ tự làm" bước 2 của kế hoạch: đặc tả `bong-lai.json` (`buildings[]` `dinh` đổi màu, `gates[]` không biển, `site.areas`, lối, toạ độ
NPC / cụm) → trường mới + kiểu mới trong `web/src/scene/` (gộp lưới, ẩn theo tầm) → sổ R-HANH-10, R-TRO-1, R-NPC-12 → `/dong-bo-quy-tac`
→ `cungNgoc.test.ts` → ảnh so concept 3 góc + đo draw call / tam giác / fps.
