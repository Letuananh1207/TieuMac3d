# Phiếu concept: Nền sông thác — Học Viện Vũ Môn trên cao nguyên (V-360)

- Trạng thái: **chờ làm ảnh** → người dùng chọn / chốt ở `/ui-design`
- Làm: Claude Desktop ("làm ảnh Gemini phiếu 2026-12-12-concept-nen-song-thac") — **một tab** Gemini, lần lượt 4 ảnh; hoặc `bash .claude/skills/ui-design/scripts/gemini-anh.sh tao docs/phieu_thiet_ke/2026-12-12-concept-nen-song-thac.md`.
- Nơi lưu khi chốt: `design/concept/nen-song-thac/` — `toan-canh.png`, `chan-troi-tu-san.png`, `nha-ben-song.png`, `ben-do.png` (nháp `C:/ai3d/gemini/ra/nen-song-thac/`).
- Quyết định 0006 (đổi dáng lớn → ảnh concept trước; chưa chốt thì chưa sửa `design/scene/*.json` / code nền). Kế hoạch dùng ảnh: `docs/tasks/2026-12-12-bo-vung-nen-song-thac.md` (đợt 2).
- Kịch bản: `docs/y_tuong/2026-12-12-kich-ban-hoc-vien.md` (§2a, mục "Đã chốt 2026-12-12"). Luật R-HUD-4 (không chữ Hán trên biển / bảng).

## Yêu cầu (người dùng 2026-12-12)
"Bỏ các vùng đó, thay nền mây bằng sông thác." Người dùng **rất ghét mô-típ mây / "Tầng Mây"**: không đảo nổi, không biển mây, không mây bồng bềnh quanh chân
công trình, không cưỡi hạc bay mây. Thế giới chỉ còn: **Học Viện Vũ Môn** (map trung tâm) · **Thôn Hạnh Hoa** · **Long Cung** · **Nhà của ta** — trên **đất liền**.

## Thế giới (một dòng sông nối mọi nơi)
```
 Núi cao (nền xa, đá xám xanh + rừng tùng; KHÔNG mây quấn)
   │  Cửa Vũ Môn (cổng đá cổ, hai trụ khắc cá chép) trên đỉnh thác
   │  THÁC VŨ MÔN chín bậc — chín gờ đá rộng, nước trắng đổ bậc nọ xuống bậc kia
   ▼  ao chân thác (Hậu Sơn)
 [CAO NGUYÊN] HỌC VIỆN VŨ MÔN — quảng trường, Học Đường khoét sườn núi, trà lâu đỉnh bậc đá, đồi chè, vườn bia
   │  bậc đá dài đổ xuống bến đò học viện (cổng nam)
   ▼  sông lớn uốn khúc xuống thung lũng
 [HẠ NGUỒN] THÔN HẠNH HOA — ruộng bậc thang, cây đa, chợ quê, bến đò làng
   │  nhánh sông nhỏ → NHÀ CỦA TA bên sông (sân, vườn, bến nhỏ riêng)
   ▼  sông mở rộng ra cửa biển
 [CỬA BIỂN] lối xuống LONG CUNG — cổng san hô dưới nước, cột đá ngọc nhô khỏi sóng
```
Đi giữa các nơi: **đò** (thuyền gỗ mui tre) xuôi / ngược sông — thay cưỡi hạc.

## Quy tắc phong cách (chung)
- Cùng thế giới Học Xá 3D: low-poly đất sét mềm, màu phẳng mờ, bóng nướng nhẹ ở chân (không bóng đổ thật — quyết định 0005), không nét viền. Cổ trang Trung
  Hoa hoạt hình mềm, ấm; phiêu lưu, sáng sủa — **không** u buồn, **không** cung đình lộng lẫy.
- Neo bằng ảnh đã duyệt: `design/concept/hoc-duong-moi/a-ngoai.png` (kiến trúc học viện), `design/concept/lang-que/a-thung-lung-bac-thang.png` (làng, ruộng bậc
  thang, bảng màu đất), `design/concept/long-cung-cong-trinh/toan-canh.png` (Long Cung), `design/models/anh/nhan-vat-truoc.png` (Tiểu Mặc làm thước, cao ≈ 2 m).
- **CẤM:** mây bồng bềnh, biển mây, đảo nổi, núi lơ lửng, công trình trên mây, hạc bay đàn, sương dày che chân núi. Được: trời xanh vài cụm mây nhỏ **xa trên cao**,
  bụi nước mỏng ở chân thác, sương rất mỏng ở đường chân trời.
- **Không chữ, không chữ Hán, không số** trên biển, cờ, cổng, bia, thuyền (R-HUD-4). Biển gỗ để trống hoặc vẽ hình (cá chép, sóng).
- Dựng được bằng khối: thác = các mặt nước bậc + dải trắng; sông = dải nước phẳng uốn; núi xa = khối tam giác lớn 2–3 lớp màu nhạt dần.
- Ánh sáng: nắng chiều vàng ấm (golden hour) hoặc sáng trong; nước xanh ngọc trong.

## Câu lệnh Gemini

```gemini-cau-hinh
ten: nen-song-thac
loai: concept
tham-chieu: design/concept/hoc-duong-moi/a-ngoai.png, design/concept/lang-que/a-thung-lung-bac-thang.png, design/concept/long-cung-cong-trinh/toan-canh.png, design/models/anh/nhan-vat-truoc.png
mau: khong
ty-le: 16:9
```

```gemini chung
Concept art for a cozy children's mobile game set in an ancient Chinese fairy-tale world, soft low-poly clay 3D exactly like the attached pictures (matte rounded chunky shapes, warm muted colours, gentle baked darkening at the foot of objects, no hard cast shadows, no outlines). Use the FIRST picture for the academy architecture (grey-tile curved roofs, red-brown timber, white plaster walls, stone terraces), the SECOND picture for the village, rice terraces and earth tones, the THIRD picture for the Dragon Palace style. The small boy Tiny Mo in light-blue robe (FOURTH picture) appears as scale reference, about 2 m tall. Grounded landscape on SOLID EARTH: mountains, plateau, river, waterfalls, valley. Absolutely NO sea of clouds, NO floating islands, NO floating mountains, NO buildings on clouds, NO thick fog around the mountain feet, NO flocks of cranes. Only a few small distant clouds high in a clear blue sky. Absolutely NO text, NO letters, NO Chinese characters, NO numbers, NO writing on signs, gates, banners or boats, NO watermark, NO logo, NO UI. Not modern: no cars, no electric poles, no plastic.
```

```gemini toan-canh
Wide 16:9 bird's-eye establishing shot at golden hour, from high above the south looking north. In the upper middle: a green mountain plateau at the head of a big river, holding an ancient academy — a stone-paved main square with a sundial and four tiled-roof gates, a lecture hall carved into the mountainside, a two-storey teahouse on top of a long stone stairway, a library pavilion, terraced tea hills and a small garden of blank stone steles. Directly behind the academy, a tall cliff with a NINE-STEP WATERFALL: nine wide stone ledges, white water pouring from each ledge to the next, a light mist of spray only at the bottom, a clear pool at its foot; on the very top of the falls an ancient stone gate with two pillars carved with leaping carp and a curved tiled roof. From the pool a wide jade-green river flows south past a wooden boat landing at the foot of the academy's stone stairway, winds down through a valley to a small village with rice terraces, a huge banyan tree and a little market with a riverside ferry landing (lower left); a small side stream leads to a single cozy house with a garden and its own tiny jetty on the river bank (lower centre). At the bottom right the river widens into a bright sea mouth where pale coral-and-jade pillars and a coral gate rise from the waves (the way down to the Dragon Palace). A wooden ferry boat with a bamboo canopy is on the river. Far behind: two or three layers of solid grey-green mountains with pine forests fading in colour, clear sky. Plenty of open ground.
```

```gemini chan-troi-tu-san
Eye-level 16:9 view standing in the academy's stone-paved main square (sundial in the foreground, Tiny Mo beside it), looking out over the low stone balustrade at the plateau edge toward the south: below, the jade-green river winds away through a green valley with rice terraces and a tiny village with a big banyan tree; a ferry boat on the river; further away the river widens to a shining sea on the horizon. On both sides, solid mountain ridges with pine trees step down in two or three layers of softer colour — the horizon line is land and sea, NOT clouds. Warm late-afternoon light, a few small high clouds only. One of the square's tiled-roof gates frames the left edge. No fog banks, no floating rocks.
```

```gemini nha-ben-song
Three-quarter 16:9 view from slightly above: the player's own home on the bank of a small calm river side-channel, on solid ground surrounded by gentle green hills — a modest one-storey house with white walls, dark grey tile roof and a small porch with two paper lanterns; a fenced front yard with open grass left empty for decorating; a few crop plots and a stone well to the side; a short wooden jetty with rope railings and a small moored boat on the river in front; willows on the bank; across the water a stone path and a little arched stone bridge leading toward the village. Behind, distant mountains and, very far and small, the white line of the nine-step waterfall under the academy plateau. Tiny Mo on the porch as scale. NOT an island, NO cloud sea, NO cliff edge falling into clouds. Calm, cozy, uncluttered.
```

```gemini ben-do
Three-quarter 16:9 view of the academy's river landing at the foot of the mountain: a long stone stairway climbs from the river up to the academy gate on the plateau above (gate partly visible at top, plain blank boards, no writing). At the bottom, a wooden pier on thick posts over jade-green water, rope railings between short posts, two wooden lantern poles with blank paper lanterns at the pier end. A wooden ferry boat with a curved bamboo canopy is docked, a few chibi kids with bundles stepping off; an old ferryman with a long pole and a conical hat. Upriver in the background, the nine-step waterfall pours down the cliff beside the plateau with spray at its foot. River banks of rocks, reeds and pines; NO clouds below the pier, NO floating anything — water and solid earth only. Tiny Mo on the pier as scale. Bright morning light.
```

## Người dùng chọn

- Toàn cảnh: (để trống — ghi `toan-canh` / số bản / "làm lại: …")
- Đường chân trời từ sân: (để trống)
- Nhà của ta bên sông: (để trống)
- Bến đò: (để trống)
- Ghi chú sửa: (để trống)

## Sau khi chốt
Chốt ảnh vào `design/concept/nen-song-thac/` → `/canh` sửa đặc tả nền (`scene.json`, `nha-ta.json`, `nha-ta-trong.json`, `lang-que.json`, nền xa `bong-lai.json`)
theo đợt 2 kế hoạch `docs/tasks/2026-12-12-bo-vung-nen-song-thac.md` (nhiệm vụ 11–15) → `/lead tiếp` làm code nền, hoạt cảnh đò thay hạc, bản đồ.
Thác Vũ Môn chín bậc + Cửa Vũ Môn **dựng chi tiết** là việc riêng (giai đoạn 1 kịch bản) — ảnh ở đây chỉ chốt **bố cục và nền**, có thể dùng làm neo cho phiếu đó.
