# Phiếu concept: Làng quê nhỏ — nơi sinh ra của mọi nhân vật (V-335)

- Trạng thái: **đã chốt (2026-12-05.4)** → `design/concept/lang-que/{a-thung-lung-bac-thang,cho-que}.png`; tiếp: `/canh` dựng `lang-que.json` theo bảng "Bố cục theo chức năng"
- Làm: Claude Desktop ('làm ảnh Gemini phiếu 2026-12-05-concept-lang-que') — một tab Gemini, lần lượt 3 ảnh toàn cảnh, rồi 2 ảnh chi tiết cho hướng được chọn.
- Nơi lưu khi chốt: `design/concept/lang-que/` — `a-thung-lung-bac-thang.png`, `b-lang-song-nuoc.png`, `c-doi-che-ruong.png`, `cho-que.png`, `nha-nguoi-choi.png` (nháp `C:/ai3d/gemini/ra/lang-que/`).
- Quyết định 0006 (map mới → ảnh concept trước; chưa chốt thì chưa sửa `design/scene/*.json` / code / gộp `nong-trai.json`).
- Hồ sơ liên quan: `docs/tham_khao/nha-rieng-game.md`, `docs/tham_khao/nha-vuon-bo-cuc.md`, `docs/tham_khao/thuc-vat-dep-nhe.md`, `docs/tham_khao/ten-map-kieu-moly.md`, `docs/tham_khao/npc-kieu-moly.md`. Luật R-HUD-4 (không chữ Hán trên biển / bảng).

## Yêu cầu (người dùng 2026-12-05)
Tạo **map làng quê nhỏ** — nơi mọi nhân vật được giới thiệu là sinh ra ở đây: ruộng lúa, gia súc…, chợ quê mua bán, nhiều hoạt động nông trại.
Đã quyết:
1. ~~Nhà của ta + nông trại riêng nằm trong làng~~ → **sửa (người dùng 2026-12-05): khu nhà + nông trại riêng là cảnh riêng**, vào bằng cổng ngõ trong làng (chuyển cảnh). Trong làng chỉ có cổng ngõ + 6 thửa ruộng lúa của người chơi (sổ việc V-335: "khu nhà tách cảnh, 6 thửa ruộng, cửa hàng vào chợ"). Tên làng: Thôn Hạnh Hoa.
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

## Bố cục theo chức năng — hướng A (người dùng chọn 2026-12-05)
Người dùng: "Hướng A ổn nhưng … suy nghĩ bố cục sao cho phù hợp chức năng, đừng nhét mọi thứ không cần thiết."
Ảnh A đầu (`a-thung-lung-bac-thang-1.png`) chỉ giữ **không khí** (thung lũng, bậc thang hai sườn, cây đa, đường đá lên đèo).
Bố cục làm lại theo nguyên tắc `docs/tham_khao/nha-vuon-bo-cuc.md` (một trục đón; việc hằng ngày gom trong ~15 m; chừa đất trống có chủ đích).

**Mỗi chỗ phải có việc để làm** (người chơi đi tới để làm gì):
| Khu | Việc | Chỗ (Bắc trên, trục chính Nam → Bắc) |
|---|---|---|
| 1. Cổng ngõ nhà ta + ruộng nhà mình (cuối Nam) | đi qua cổng ngõ → **chuyển cảnh** sang khu nhà + nông trại riêng (cảnh riêng, đã có concept `nong-trai-nha`); về làng xuất hiện trước cổng ngõ; cấy / giữ nước / gặt 6 thửa ruộng lúa của mình (R-LANG-6) | cổng gỗ trong rào tre ở cuối Nam, lối nhỏ khuất sau đồi; 6 thửa ruộng ngay cạnh cổng (≤ 10 m); không vẽ nhà / chuồng / ao trong làng |
| 2. Đường làng | đi lại | **một** đường đá rộng ≈ 3 m chạy thẳng Nam → Bắc; nhánh rẽ chỉ khi có việc |
| 3. Chợ quê dưới cây đa (trung tâm, cách nhà ≈ 30 m ~ 9 s) | bán nông sản lấy Văn tiền, mua giống / thức ăn / con giống, gặp Trưởng làng (nhiệm vụ, chỉ đường) | một sân đá tròn dưới cây đa: 3 sạp (giống + hạt · thức ăn + dụng cụ · con giống trong lồng) + 1 quầy thu mua có cân; Trưởng làng ngồi ghế đá dưới gốc đa — **gộp đình / miếu vào cây đa** |
| 4b. **Ao cá lớn của làng** (nhánh Tây, cuối suối) | **chỗ câu cá duy nhất** (người dùng 2026-12-05: "chỉ muốn có 1 cái ao cá lớn ở làng thôi") — câu cá, vịt bơi; ao nhỏ ở khu nhà / các ao khác bỏ | suối từ bậc thang đổ vào ao ≈ 18 × 12 m bờ đá thấp + một cầu ván / chòi câu; bãi chăn sát bờ ao |
| 4. Bãi chăn bên suối (nhánh Tây) | xem / học từ gắn vật nuôi (trâu, dê, vịt), Người chăn trâu | suối từ bậc thang Tây chảy xuống, **một** cầu tre là lối sang |
| 5. Ruộng chung bậc thang | Bác nông dân hướng dẫn làm ruộng (bậc dưới cùng sườn Đông đi được) | các bậc cao hơn là **hậu cảnh không đi được** = ranh giới tự nhiên |
| 6. Cổng làng (Bắc) | ra Khởi Nguyên Trấn | hai cột tre + thanh ngang; đường đá uốn lên đèo |

**Bỏ / gộp** so với ảnh A đầu: mọi ao khác (chỉ một ao cá lớn của làng — câu cá chuyển từ ao nông trại riêng sang đây, cần sửa luật R-NONG câu cá ở `/lead`); sân phơi lúa + nia (chỉ trang trí, chiếm quảng trường), giếng làng (trùng giếng nông trại), miếu riêng (gộp vào gốc đa),
giàn hoa giữa đường (chặn trục), nhà / chuồng / ao nhà ta (cảnh riêng), nhà dân dư (giữ **2**: nhà bà hàng xóm gần cổng ngõ, nhà bà bán hàng sau chợ), cối xay nước (giữ **một** ở suối làm mốc nhìn, không tương tác),
sạp thứ 4–6. Vật nuôi chỉ ở bãi chăn + chuồng nhà ta, không rải khắp nơi.

**Nhịp đi** (3,2 m/s): xuất hiện trước cổng ngõ → thửa ruộng gần ≤ 10 m · cổng ngõ → chợ ≈ 30 m · chợ → cổng ≈ 25 m · chợ → bãi chăn ≈ 15 m.
Vùng đi được thu còn ≈ 60 × 70 m (sườn bậc thang là nền, không phải đất đi).
Màn ngang là chính (camera nhìn từ Nam lên Bắc): trục đường nằm giữa khung, khu 3–4–5 trải hai bên.

```gemini a-gon
Redraw the FIRST attached picture (our approved "Terraced Valley Village" concept: same art style, same valley, same terraced rice slopes on both sides, same big banyan tree, same stone road up the pass, same low-poly clay look and colours, same bird's-eye three-quarter view from the south looking north, 16:9) with a SIMPLER layout where every place has a purpose and there is open walking space. IMPORTANT: the player's house and private farm are NOT in this village picture (they are a separate area) — there is NO player house, NO fenced farm, NO chicken coop, NO cow shed, NO fish pond at the bottom.
- ONE straight stone-paved main road, about 3 m wide, from the bottom centre (south) to the top (north). Nothing blocks it.
- Bottom (south): the main road starts at a small rustic wooden gate in a low bamboo fence, with a narrow dirt lane behind it that disappears behind a low green hill (the way home). Right beside the gate, six small flooded rice paddies in a neat 2 by 3 grid with low earth banks (young green rice, some golden), the player's own fields. Tiny Mo (second picture) stands in front of the gate. One small neighbour house near the gate.
- Centre: a round stone-paved market square around the big banyan tree: THREE small market stalls with soft cloth awnings (seed sacks, animal feed and tools, chicks and ducklings in woven cages) and ONE buying counter with a big balance scale around the edge, a stone bench at the trunk, open middle. No shrine, no well. One house behind the market.
- West: a stream from the terraces with ONE water-wheel and ONE bamboo bridge leading to a small fenced pasture with a water buffalo, two goats, ducks on the stream.
- East: the lowest rice terrace is a walkable strip beside the road; higher terraces are scenery.
- Top (north): a simple village gate of two bamboo posts with a crossbar where the road leaves the valley up the pass to a distant town.
- No rice-drying yard, no drying baskets, no extra houses, no arch, no animals on the road.
Plenty of clean open ground. Absolutely NO text, NO letters, NO Chinese characters, NO numbers, NO watermark, NO logo, NO UI.
```

### Ảnh chi tiết (cho hướng được chọn)
`nha-nguoi-choi` **bỏ** (khu nhà là cảnh riêng, đã có concept `design/concept/nong-trai-nha/`); chỉ làm `cho-que`.

```gemini cho-que
Detail picture, "the Village Market under the Banyan" of the FIRST attached picture (same village, same low-poly clay look and colours), three-quarter view from slightly above, from the south: a round stone-paved square about 16 m across around the huge old banyan tree. Only THREE small open stalls with soft cloth awnings (muted red, ochre, teal): one with seed sacks and seed baskets, one with animal feed sacks and simple farm tools (hoe, watering can of wood, basket), one with chicks and ducklings in woven cages; ONE buying counter with a big balance scale and a few crates and sacks of produce; a stone bench at the foot of the banyan where an old village chief with a white beard and bamboo staff sits; a few paper lanterns hung from the banyan branches. The main stone road passes through the square from south to north and stays clear. Small figures: a woman seller, a man at the scale, and Tiny Mo (second picture) as scale. Open, uncluttered floor. NO text, NO letters, NO Chinese characters, NO numbers, NO signboard writing (blank boards only), NO watermark.
```

```gemini nha-nguoi-choi
Detail picture, "the Player's Home" of the FIRST attached picture (same village, same low-poly clay look and colours), three-quarter view from the north-east, slightly above, looking at the front of the house with the valley road in the foreground: a modest one-storey house with whitewashed walls, dark grey tile roof and a small porch with two paper lanterns, facing north toward the village road. Tightly around it, all within a few steps of the porch: four tilled crop plots (two empty soil, two with young vegetables), a stone well beside the plots, a wooden produce drop-box beside the plots, a small bamboo chicken coop with hens, a small wooden cow shed with one cow, a small round fish pond with a plank to sit and fish. A low bamboo fence with a wooden gate opening onto the stone main road. A patch of empty grass in front of the house left open for decorating. A small neighbour house just beyond the fence. Tiny Mo (second picture) stands on the porch as scale. Uncluttered. NO text, NO letters, NO Chinese characters, NO numbers, NO watermark.
```

## Người dùng chọn

- Hướng chọn: **A gọn theo chức năng** (khu nhà cảnh riêng, một ao cá lớn)
- Chợ quê: dùng `cho-que` · nhà người chơi: bỏ (cảnh riêng)
- Ghi chú sửa: (để trống)

## Sau khi chốt
Chốt ảnh vào `design/concept/lang-que/` → phiếu `/canh` dựng map mới (`design/scene/lang-que.json`: toạ độ, địa hình, chợ, nhà dân; gộp `nong-trai.json` + `nha-ta.json` vào làng, điểm xuất hiện người chơi mới ở nhà) → `/lead` cho luồng "bắt đầu ở làng" và hoạt động nông trại / chợ (Văn tiền), NPC (`/tai-nguyen` nếu cần model).
