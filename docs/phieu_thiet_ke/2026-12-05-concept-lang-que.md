# Phiếu concept: Làng quê nhỏ — nơi sinh ra của mọi nhân vật (V-335)

- Trạng thái: nháp — chờ người dùng chọn hướng
- Làm: Claude Desktop ('làm ảnh Gemini phiếu 2026-12-05-concept-lang-que') — một tab Gemini, lần lượt 3 ảnh toàn cảnh, rồi 2 ảnh chi tiết cho hướng được chọn.
- Nơi lưu khi chốt: `design/concept/lang-que/` — `a-thung-lung-bac-thang.png`, `b-lang-song-nuoc.png`, `c-doi-che-ruong.png`, `cho-que.png`, `nha-nguoi-choi.png` (nháp `C:/ai3d/gemini/ra/lang-que/`).
- Quyết định 0006 (map mới → ảnh concept trước; chưa chốt thì chưa sửa `design/scene/*.json` / code / gộp `nong-trai.json`).
- Hồ sơ liên quan: `docs/tham_khao/nha-rieng-game.md`, `docs/tham_khao/nha-vuon-bo-cuc.md`, `docs/tham_khao/thuc-vat-dep-nhe.md`, `docs/tham_khao/ten-map-kieu-moly.md`, `docs/tham_khao/npc-kieu-moly.md`. Luật R-HUD-4 (không chữ Hán trên biển / bảng).

## Yêu cầu (người dùng 2026-12-05)
Tạo **map làng quê nhỏ** — nơi mọi nhân vật được giới thiệu là sinh ra ở đây: ruộng lúa, gia súc…, chợ quê mua bán, nhiều hoạt động nông trại.
Đã quyết:
1. **Nhà của ta + nông trại riêng của người chơi nằm trong làng** (map Nông trại cũ gộp vào).
2. Người chơi mới **bắt đầu ở làng** (tỉnh dậy ở nhà mình), rồi theo đường lên Khởi Nguyên Trấn.
3. **Không có lớp / thầy** (chỉ từ gắn vật, không công trình dạy học).
4. **Chợ quê** bán nông sản lấy Văn tiền; mua giống / thức ăn / con giống.

## Quy tắc phong cách (chung)
- Cùng thế giới Học Xá 3D: low-poly đất sét mềm, màu phẳng mờ, bóng nướng nhẹ ở chân (không bóng đổ thật — quyết định 0005), không nét viền. Cổ trang Trung Hoa hoạt hình mềm; tham khảo không khí đồng quê vui của 摩尔庄园 nhưng không chép.
- Neo bằng ảnh đã duyệt: `design/concept/nong-trai-nha/tong.png` (nông trại hiện có: chuồng gà tre mái ngói xám, ruộng luống, giếng, ao sen, chuồng bò, giàn bầu, cây ăn quả), `design/concept/thung-truc-gio-hat/vao.png` (bảng màu / cây Thung Trúc), `design/concept/cho-dem-den-hoa/toan-canh.png` (cách dựng sạp chợ, đèn lồng).
- **Không chữ, không chữ Hán, không số** ở biển, sạp, cờ, bảng (R-HUD-4). Sạp chợ chỉ có hàng hoá + vải che màu; biển gỗ để trống hoặc vẽ hình (bó lúa, con gà).
- Có **Tiểu Mặc** (bé chibi áo lam nhạt, búi tóc đen, cao ≈ 1,8–2,1 m) làm thước ở lối vào / trước nhà.
- Dựng được bằng khối (hộp, trụ, nón, nửa cầu, mặt bậc thang); không chi tiết < 8 cm. Vật nuôi thấp poly, dạng khối tròn.
- Ánh sáng: ấm, sáng sớm / chiều nhẹ, sương mỏng ở nền xa. Không hiện đại (không điện, ô tô, nhựa), không cung đình.

## Mô tả làng (chung cho 3 hướng)
**Cỡ ước tính** (Tiểu Mặc = 2,1 m): vùng đi được ≈ 90 × 70 m (lớn hơn Nông trại cũ ≈ 40 × 40 m, nhỏ hơn Thành Cát); có ranh giới tự nhiên (núi / sông / đồi) ở bốn phía, **một** lối ra duy nhất lên trấn.

**Sơ đồ chữ** (Bắc ở trên; đường lên trấn ở Bắc, người chơi mới xuất hiện ở nhà mình phía Nam):

```
 Bắc ─ đường lên Khởi Nguyên Trấn (cổng làng bằng hai cột tre + giàn hoa)
   ┌──────────────────────────────────────────────────┐
   │  [Ruộng lúa 1] ~~mương~~  [Cây đa + ĐÌNH/MIẾU]  [Chợ quê]  │
   │      │ cối xay nước        │ giếng làng        │ sạp ×4–5 │
   │  [Ruộng lúa 2]        TRUNG TÂM làng           │ quầy thu mua│
   │      │                  (sân phơi lúa)         │          │
   │  cụm nhà dân (3–4 nhà) ── đường đất ── bãi chăn (trâu/dê)    │
   │                    cầu tre ~~ suối ~~                      │
   │  [NHÀ CỦA TA] ngõ ─→ [NÔNG TRẠI RIÊNG]: ruộng luống, vườn rau,│
   │   (xuất hiện ở đây)    chuồng gà · chuồng bò · ao cá       │
   └──────────────────────────────────────────────────┘
 Nam ─ nền núi / đồi ôm làng
```

**Hạng mục (đủ trong ảnh toàn cảnh, hướng nào cũng có):**
- Lối vào / đường lên trấn: đường đất lát đá dẫn ra rìa, cổng làng mộc mạc (không chữ).
- Cụm nhà dân 3–4 nhà (tường vôi / đất, mái ngói xám hoặc mái tranh, sân nhỏ, giàn bầu).
- **Nhà của người chơi có ngõ riêng** (tường rào thấp / hàng rào tre, cổng gỗ nhỏ) + **nông trại riêng** giữ như hiện có: chuồng gà tre mái ngói, ao cá, chuồng bò mái gỗ, ruộng luống, vườn rau, cây ăn quả, giếng.
- Ruộng lúa (bậc thang hoặc phẳng tuỳ hướng), mương nước, **cối xay nước**, vườn rau chung, **giếng làng**.
- Gia súc: trâu / bò / gà / vịt / dê, thả ở bãi chăn, vịt trên ao / mương.
- **Cây đa đầu làng** + **đình / miếu nhỏ** (mái ngói, không bia chữ).
- **Chợ quê**: 4–5 sạp vải che màu (rau củ, trứng, gạo, giống / hạt, con giống trong lồng), một **quầy thu mua nông sản** có cân, đèn lồng giấy, thúng mẹt.
- **Sân phơi lúa** (nền đá / gạch phẳng, nia tròn phơi lúa), **cầu tre** bắc qua suối / mương.

**NPC gợi ý** (chỉ dẫn / bán / nói chuyện, **không dạy học**): Trưởng làng (ông già râu bạc, gậy trúc, ở đình), Bà bán hàng (sạp chính), Người thu mua (quầy cân), Người chăn trâu (bãi chăn), Bác nông dân (ruộng, dạy làm ruộng = hướng dẫn game), Bé chăn vịt, Bà cụ hàng xóm gần nhà người chơi.

## Ba hướng

### A — Làng thung lũng, ruộng bậc thang
Làng nằm trong thung lũng hẹp giữa hai sườn núi xanh; **ruộng lúa bậc thang** leo sườn phía Đông và Tây, nước chảy từ mương trên cao xuống qua cối xay nước; chợ + đình ở đáy thung lũng; nhà người chơi ở thấp nhất Nam, nhìn lên cả làng. Đường lên trấn là đường đá uốn lên đèo ở Bắc. Nét riêng: **độ cao, bậc thang xanh xen vàng**. Dựng: địa hình bậc (hộp xếp lớp) — dễ với mặt phẳng nghiêng, tốn vài mặt nhưng ổn.

### B — Làng sông nước kiểu Giang Nam, ruộng phẳng
Làng bên một **dòng sông / kênh uốn quanh**, ruộng phẳng chia ô vuông, **nhà ven nước có cầu tre / cầu đá vòm nhỏ**, thuyền nan buộc ở bến, chợ quê ngay bến nước (hàng hoá bán trên thuyền + sạp), vịt ngan trên sông, liễu rủ. Nhà người chơi có **bến nhỏ riêng** + ao cá nối sông. Đường lên trấn là đê đất ở Bắc. Nét riêng: **nước, cầu, liễu**; liên hệ với `design/scene/giang-nam.json`. Phẳng nhất → dựng rẻ nhất.

### C — Làng đồi chè + ruộng
Làng nằm trên **vùng đồi thấp**: luống chè uốn theo đường đồng mức, vài thửa ruộng lúa nhỏ ở trũng giữa, trâu gặm cỏ sườn đồi, chợ ở ngã ba đường đất với mái hiên dài, cây đa lớn ở đỉnh đồi nhỏ giữa làng (đình dưới gốc). Nhà người chơi ở lưng chừng đồi Nam, nông trại bậc nhỏ. Nét riêng: **đường cong mềm, màu chè xanh đậm, sương**. Rất hợp xanh bệt low-poly, nhưng chè cần lặp nhiều khối.

**Khuyên dùng: A hoặc B** — A cho cảm giác "làng sinh ra ở đây" ôm ấp và trục nhìn rõ từ nhà → trấn; B dựng rẻ nhất và hợp cổ trang Giang Nam. Ảnh chi tiết dưới đây soạn theo **hướng A** (đổi nếu người dùng chọn B / C: đổi câu "terraced valley" cho khớp).

## Câu lệnh Gemini

```gemini-cau-hinh
ten: lang-que
loai: concept
tham-chieu: design/concept/nong-trai-nha/tong.png, design/concept/thung-truc-gio-hat/vao.png, design/concept/cho-dem-den-hoa/toan-canh.png, design/models/anh/nhan-vat-truoc.png
mau: khong
ty-le: 16:9
```

```gemini chung
Concept art for a cozy children's mobile game set in a gentle Chinese fairy-tale countryside, soft low-poly clay 3D exactly like the FIRST attached picture (matte rounded shapes, warm muted colours, soft pastel greens and earth tones, gentle baked darkening at the foot of objects, no hard cast shadows, no outlines, thin mist in the far distance). Use the same farm vocabulary as the first picture (bamboo chicken coop with grey tile roof, wooden cattle shed, stone-ringed pond, stone well, vegetable plots, fruit trees, stone-paved paths) and the second and third pictures for plant and market-stall style. The small boy Tiny Mo in light-blue robe (fourth picture) stands near the foreground path as scale reference, about 2 m tall. Wide 16:9 landscape, bird's-eye three-quarter view from the south looking north, like a game's overview scene. Absolutely NO text, NO letters, NO Chinese characters, NO numbers, NO signboard writing, NO watermark, NO logo, NO UI. Not modern: no cars, no electric poles, no plastic. Not imperial-palace style: humble, rustic, friendly.
```

```gemini a-thung-lung-bac-thang
Draw design A, "the Terraced Valley Village": a small village (about 90 by 70 m in scene scale) in a narrow valley between two green hillsides. Rice terraces (mix of fresh green and golden) climb both the east and west slopes; a water channel runs down from above through a wooden water-wheel mill into a stream crossed by a small bamboo bridge. In the valley bottom: a stone-paved village square with a rice-drying yard (round woven flat baskets of golden rice), a big old banyan tree with a tiny roofed village shrine under it, a village well, and a small country market of four or five stalls with soft coloured cloth awnings (vegetables, eggs, rice sacks, seed baskets, small animals in cages) plus a buying counter with a balance scale and paper lanterns. Three or four grey-tile and thatched village houses with gourd trellises. At the bottom south: the player's own house with a small fenced lane and its private farm (bamboo chicken coop, fish pond, wooden cow shed, crop plots, vegetable garden, fruit trees, scarecrow). Buffalo, goats, chickens and ducks scattered. At the north end a winding stone road with a simple rustic gate of two bamboo posts and a flower arch leading up a pass to a distant town. Soft morning light, mist in the far valley.
```

```gemini b-lang-song-nuoc
Draw design B, "the Jiangnan River Village": a small flat village (about 90 by 70 m in scene scale) beside a gently winding river canal. Flat rice paddies divided into neat squares with water channels, drooping willows along the banks, whitewashed houses with grey tile roofs on the waterside, a small arched stone bridge and a bamboo bridge, wooden boats tied at a small landing. The country market sits right at the landing: four or five stalls with soft coloured cloth awnings and baskets of vegetables, eggs, rice and seeds, one little boat selling goods, a buying counter with a balance scale, paper lanterns. A big old banyan by the village centre with a tiny roofed shrine, a village well, a rice-drying yard with round woven flat baskets, a water-wheel mill on a side channel. At the bottom south: the player's own house with a small fenced lane and its own little jetty, and its private farm (bamboo chicken coop, fish pond connected to the river, wooden cow shed, crop plots, vegetable garden, fruit trees). Ducks on the river, buffalo and goats on the bank. At the north end a raised earth dyke road with a simple rustic gate of two bamboo posts leading toward a distant town. Soft hazy morning light.
```

```gemini c-doi-che-ruong
Draw design C, "the Tea Hills Village": a small village (about 90 by 70 m in scene scale) on gentle rolling hills. Curving rows of dark-green tea bushes follow the hill contours, a few small golden-green rice paddies in the hollow between hills, a buffalo grazing on a slope. At the road junction in the middle: a country market with a long low-eaved roof and four or five soft-coloured cloth stalls (vegetables, eggs, rice sacks, seed baskets, animals in cages) and a buying counter with a balance scale, paper lanterns. On a small central hilltop a huge old banyan tree with a tiny roofed village shrine below it. A wooden water-wheel mill on a stream with a small bamboo bridge, a village well, a rice-drying yard with round woven flat baskets, three or four grey-tile and thatched houses with gourd trellises. Mid-slope at the south: the player's own house with a small fenced lane and its private farm (bamboo chicken coop, fish pond, wooden cow shed, crop plots, vegetable garden, fruit trees). Goats, chickens and ducks scattered. At the north an earth road with a simple rustic gate of two bamboo posts leading over the hills to a distant town. Soft misty morning light.
```

### Ảnh chi tiết (cho hướng được chọn)

```gemini cho-que
Detail picture, "the Village Market" for the chosen village design (keep the chosen design's colours and style, same low-poly clay look as the first attached picture, three-quarter view from slightly above and from the front): a small country market square about 20 by 14 m in scene scale, with four or five open stalls with soft coloured cloth awnings in muted red, ochre, teal and cream, wooden counters and woven baskets holding vegetables, eggs, rice, seed packets, fruit; a small stall with chicks, ducklings and a piglet in woven cages; a buying counter with a big balance scale and stacked crates and sacks for farm produce; paper lanterns on strings between posts; a village well and a big old tree at one edge; stone-paved floor with a few cobbles. Two or three simple villagers (a woman seller, a man at the scale, a child) as small figures, plus Tiny Mo as scale. NO text, NO letters, NO Chinese characters, NO numbers, NO signboard writing (blank wooden boards only), NO watermark.
```

```gemini nha-nguoi-choi
Detail picture, "the Player's Home in the Village" for the chosen village design (same low-poly clay look as the first attached picture, three-quarter view from the south, slightly above): a modest one-storey house with whitewashed walls, dark grey tile roof and a small porch with two paper lanterns, set behind a low bamboo fence with a small wooden gate and a stone-paved lane leading out to the village road; a fruit tree and a gourd trellis by the gate. Behind and beside the house the private farm, matching the first attached picture: bamboo chicken coop with hens, small fish pond with a plank jetty, wooden cow shed with a calf, crop plots (some empty tilled soil, some growing rice and vegetables), vegetable garden, scarecrow, stone well, beehives, a few fruit trees. A glimpse of the neighbouring village houses and the village path at the edge so the home clearly sits inside the village. Tiny Mo stands at the gate as scale. NO text, NO letters, NO Chinese characters, NO numbers, NO signboard writing, NO watermark.
```

## Người dùng chọn

- Hướng chọn: (để trống — A / B / C / trộn: ____ )
- Chợ quê / nhà người chơi: (để trống — dùng / sửa: ____ )
- Ghi chú sửa: (để trống)

## Sau khi chốt
Chốt ảnh vào `design/concept/lang-que/` → phiếu `/canh` dựng map mới (`design/scene/lang-que.json`: toạ độ, địa hình, chợ, nhà dân; gộp `nong-trai.json` + `nha-ta.json` vào làng, điểm xuất hiện người chơi mới ở nhà) → `/lead` cho luồng "bắt đầu ở làng" và hoạt động nông trại / chợ (Văn tiền), NPC (`/tai-nguyen` nếu cần model).
