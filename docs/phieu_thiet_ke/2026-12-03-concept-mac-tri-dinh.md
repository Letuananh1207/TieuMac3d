# Phiếu concept: Mặc Trì — đình bên ao thành chỗ luyện chữ (V-317)

- Trạng thái: đã chốt (2026-12-03.4, hướng A — `design/concept/mac-tri-dinh/a-thuy-ta.png`; B / C không làm)
- Làm: Claude Desktop ('làm ảnh Gemini phiếu 2026-12-03-concept-mac-tri-dinh') — một tab Gemini, lần lượt 3 ảnh.
- Nơi lưu khi chốt: `design/concept/mac-tri-dinh/` — `a-thuy-ta.png`, `b-dinh-giua-ao.png`, `c-tai-cho.png` (nháp `C:/ai3d/gemini/ra/mac-tri-dinh/`).
- Quyết định 0006 (công trình đổi dáng → ảnh concept trước). Phiếu ý tưởng + hoạt động + số đo: `docs/y_tuong/2026-12-03-mac-tri-dinh.md`.
  Hồ sơ: `docs/tham_khao/kien-truc-chuan.md` (dòng `dinh`, `ta`, `lan-can`). Liên quan: R-NGOI-1, R-VAT-1, R-HUD-4.

## Yêu cầu (người dùng 2026-12-03, ảnh `docs/tasks/anh/V317-mac-tri-dinh.png`)
"Chưa hài lòng với cái đình viện này vì **vừa nhỏ vừa không có khả năng sử dụng** — hãy nghiên cứu kỹ bối cảnh, suy nghĩ người dùng sẽ dùng để
làm gì, từ đó cải thiện." Hiện: đình vuông 5,6 m, 4 cột son 3 m, mái chóp xám to nặng, lan can ghế đỏ quây kín, đứng **cạnh** ao 10 × 6 m (không
ra mặt nước), lưng dựa hàng tùng / trúc + sườn dốc. Phiếu chốt **dáng công trình + bố cục với ao**; hoạt động (viết nước, cho cá, nghe câu, sen
theo ngày) chỉ cần **thấy được chỗ** trong ảnh, giao diện 2D làm phiếu riêng sau.

## Quy tắc phong cách (chung)
- Cùng thế giới Khởi Nguyên Trấn: low-poly đất sét mềm, màu phẳng mờ ấm, bóng nướng nhẹ ở chân (không bóng đổ thật — quyết định 0005) — neo
  bằng ảnh đã duyệt `design/concept/gia-vien-moi/san-nha.png`; bối cảnh thật của khu bằng `docs/tasks/anh/V297-sau-xa.jpg` (ảnh không có nhãn tên
  người chơi — **không gửi** `V317-mac-tri-dinh.png` vì có nhãn tên; nếu cần thì che nhãn trước).
- Vườn văn nhân Giang Nam thời Tống – Minh (Tô Châu): ao rửa bút nghiên của thư sinh, thuỷ tạ / đình lục giác / cầu chữ chi, **美人靠** (ghế lan can
  tựa cong ra ngoài), án đá, ống bút. Cột son trầm `#9a3b32`, ngói xám `#3a3e46`, đá xám `#a39d92`, gỗ `#3a2418`, nước `#3d6e86`. **Mái nhẹ,
  thấp hơn thân** (không nón to), thân **mở** nhìn xuyên ra ao.
- Giữ cây / vật có sẵn: hàng trúc xen tùng phía sau (đông + nam), liễu, mai hồng, bồn hoa vuông, đôi thiên nga trắng trên ao, đá khắc bên bờ.
- **Không chữ, không chữ Hán, không số** ở biển, hoành phi, câu đối, đá khắc, giấy trên án (R-HUD-4 — biển để trống; giấy trên án chỉ có vệt
  nước / vệt mực mờ không ra chữ). Không cung đình, không vàng loè loẹt, không hiện đại.
- Có **Tiểu Mặc** (bé chibi áo lam nhạt, búi tóc đen, cao ≈ 1,8 m) làm thước. Dựng được bằng khối (hộp, trụ, nón, nửa cầu); không chi tiết < 8 cm.

## Ảnh
1. `a-thuy-ta` — **A (khuyên dùng)**: thuỷ tạ 3 gian chìa ra ao đã nới to, mỹ nhân kháo ba mặt nước, án đá viết chữ, khe bậc cho cá ăn.
2. `b-dinh-giua-ao` — **B**: đình lục giác giữa ao trên đảo đá + cầu chữ chi + đá bước, ban đêm trăng.
3. `c-tai-cho` — **C**: đình bát giác tại chỗ, mái cong hai tầng nhẹ, mỹ nhân kháo, sàn gỗ nhỏ chìa ra ao.

## Câu lệnh Gemini

```gemini-cau-hinh
ten: mac-tri-dinh
loai: concept
tham-chieu: design/concept/gia-vien-moi/san-nha.png, docs/tasks/anh/V297-sau-xa.jpg, design/models/anh/nhan-vat-truoc.png
mau: khong
```

```gemini chung
Concept art for a cozy children's mobile game set in a gentle ancient-Chinese fairy-tale town, soft low-poly clay 3D exactly like the FIRST attached picture (matte rounded shapes, warm muted colours, soft daylight, gentle baked darkening at the foot of objects, no hard cast shadows). The SECOND attached picture is the CURRENT game corner we are redesigning: a small rectangular pond with two white swans, a too-small square pavilion with four red pillars and a heavy grey pyramid roof squeezed at the pond's edge, a dense row of bamboo and pine trees behind, a weeping willow, pink plum trees and square stone flower planters, grey stone paving around. It feels small and useless. The chibi child from the THIRD attached picture (pale-blue hanfu, black hair bun, about 1.8 m tall) stands in the scene for scale. The place is the town's "Ink Pond": in Chinese legend the great calligrapher Wang Xizhi practised writing beside a pond and washed his brush in it until the water turned dark, and he loved watching geese. Redesign it as a scholar's garden by the water in the style of Song–Ming Suzhou gardens, a place where a child sits down to practise writing characters, feeds the carp and leans on the railing to watch the water. Architecture: deep muted red round pillars #9a3b32, light grey tile roofs #3a3e46 that are LIGHT and LOW compared with the open body (no huge hat-like roof), dark wood #3a2418, grey stone #a39d92, calm blue-green water #3d6e86 with orange-red and white koi carp, a few lotus pads. "Beauty's rest" benches (low bench with a curved wooden backrest leaning outward over the water) instead of closed railings, so the body of the building is open and you see the pond through it. Keep the bamboo-and-pine row behind, the willow, the plum trees and the swans. Everything cute, chunky and buildable from simple low-poly blocks (boxes, cylinders, cones, half-spheres; no thin strings, no tiny ornaments). NO text, NO letters, NO Chinese characters, NO numbers, NO logo, NO watermark anywhere: plaques, couplet boards, the carved stone and the paper on the desk are plain and blank (paper may only show a faint wet brush smear that is not a character).
```

```gemini a-thuy-ta
One image (3:2), three-quarter view from slightly above, from the north-west across the pond. Version A "Water Pavilion": the pond is enlarged to about 13 m by 9.5 m with a pale stone rim. On its east bank, a three-bay open water pavilion about 7.2 m wide and 4.8 m deep facing the pond, on a stone-and-wooden-plank deck about 8 m by 7.5 m, 0.45 m high, whose front 3 m stretches OUT OVER THE WATER on six round stone posts. Eight deep-red round pillars 2.8 m tall (about one and a half times the child), a light rolled-ridge hip-and-gable roof in grey tiles with gently upturned corners, the roof clearly lower than the open body. The back (east) wall is a dark wooden screen with one big round moon window showing the bamboo behind; the two ends are open. Curved "beauty's rest" benches run along the three water sides of the deck (six seats), with ONE opening in the middle of the front where two stone steps go down to the water surface: the child kneels there scattering fish food and a swirl of koi carp crowds below with little ripples. In the middle bay, a long low grey stone writing desk (1.8 m by 0.7 m) with a round straw cushion, an inkstone, a brush pot with a few brushes and a brush rest, a plain sheet of paper with a faint wet smear. A few lotus pads and two pink lotus flowers on the water, the two white swans gliding nearby, the blank carved stone on the west bank, two straw cushions on the south bank, the willow on the north bank. Sunny afternoon, calm and inviting. No text anywhere.
```

```gemini b-dinh-giua-ao
One image (3:2), three-quarter view from slightly above, from the north bank, at early night with a big soft full moon in a blue-violet sky and its reflection in the pond (night is calm and still clearly readable, warm paper lanterns glowing softly). Version B "Moon and Breeze Pavilion in the pond": the pond is enlarged to about 15 m by 11.5 m and the old pavilion is gone. In the middle of the pond, a round stone islet about 8 m across holds a hexagonal open pavilion about 6 m across: six deep-red round pillars 2.8 m tall, a light hexagonal roof with gently upturned eave tips (one roof, or two small stacked tiers), a small round finial, five sides lined with curved "beauty's rest" benches and inside a round stone table with four drum stools (one with an inkstone and brush pot). A low zig-zag bridge 1.6 m wide with three bends and low railings, only 0.3 m above the water, leads from the north bank to the islet; five flat stepping stones cross from the west bank. The child stands in the middle of the zig-zag bridge scattering food, koi gathering below. Lotus pads, the two white swans asleep near the bank, bamboo and pine row behind, the willow, plum trees. No text anywhere.
```

```gemini c-tai-cho
One image (3:2), three-quarter view from slightly above, from the north-west across the pond. Version C "upgrade in place": the pond stays small (about 12 m by 7 m). The pavilion stays on the east bank where it is now but becomes an octagonal open pavilion about 7 m across on a low stone base with two steps: eight deep-red round pillars 2.8 m tall, a light two-tier octagonal roof in grey tiles with gently upturned corners (both tiers clearly lighter than the old heavy pyramid), curved "beauty's rest" benches on five sides (the north and south entrances and the pond side left open), a small square stone writing desk with a straw cushion, inkstone and brush pot inside. On the pond side a small wooden deck about 3 m by 2 m sticks out over the water; the child sits at its edge scattering food, koi gathering below. Lotus pads, the two white swans, bamboo and pine row behind, willow, plum trees. No text anywhere.
```

## Kết quả
- 2026-12-03.4: người dùng chốt hướng A ("Chốt luôn hướng A"). Ảnh vẽ sa bàn nền be + mái hơi to — dựng theo phiếu (mái nhẹ, đặt trong sân).
- Chờ Claude Desktop làm 3 ảnh → `C:/ai3d/gemini/ra/mac-tri-dinh/` → người dùng chọn hướng (A / B / C, hoặc ghép: vd. A ban ngày + trăng của B) / sửa
  (màu mái, bỏ / thêm cầu, cỡ ao) → **chốt** `design/concept/mac-tri-dinh/*.png` + mục `design/CHANGELOG.md` (loại: concept).

## Sau khi chốt (việc code — `/lead`)
Cảnh (`/canh`): nới `water[2]`, dời liễu / đá khắc / bồn hoa, kind công trình mới (`ta`, dùng lại sàn + cọc Thuỷ Tạ Long Cung `congTrinhBien.ts`,
`maiCong`, ghế `dinhBenches` kiểu cong) hoặc mở rộng `dinh` (`sides: 8`, sàn chìa) → sổ R-NGOI-1, R-VAT-1, nhóm mới R-VIET (viết nước), cá ao trấn
→ `/dong-bo-quy-tac` → test → ảnh so concept 3 góc + đo draw call / tam giác / fps (Android tầm trung ≥ 30). Màn **Viết nước** 2D: phiếu `/ui-apply phieu`.

## Đề xuất
**Khuyên hướng A — thuỷ tạ chìa ra ao**: đúng tích "ao rửa bút" (ngồi viết sát mặt nước), một công trình cho đủ cả viết chữ + cho cá + tựa lan can,
công vừa phải và dùng lại sàn / cọc thuỷ tạ Long Cung.
