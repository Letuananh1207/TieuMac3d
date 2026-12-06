# Nhạc nền trà lâu + tiếng trong cảnh — nguồn và giấy phép

Mỗi file nhạc trong thư mục này phải có một dòng dưới đây. Chỉ dùng bản thu **CC0 / phạm vi công cộng** (hoặc giấy
phép cho phép đóng gói vào app, ghi rõ điều kiện). Thêm file → sửa `TRACKS` trong `web/src/zones/music.ts`
(tên file + thời lượng giây đúng bài) → `npm test && npm run build`.

| File | Bài | Nguồn (link) | Người thu / biểu diễn | Giấy phép | Thời lượng |
|---|---|---|---|---|---|
| `tra-lau-1.mp3` | "Oriental Somber" (koto, shamisen, shakuhachi — chậm) — nhạc trà lâu R-NHAC-1 (V-352) | https://opengameart.org/content/oriental-somber | Tozan | CC0 | 1:50 |
| `mo.wav` | Tiếng mõ gỗ của Lão Canh (R-AM-1) — tự tổng hợp bằng `web/scripts/mo-wav.mjs` (sóng sin + nhiễu hạt giống cố định, không lấy mẫu của ai) | — | — | CC0 (tự tạo) | 0:00,28 |

## Nhạc nền + tiếng trò chơi (V-309 — R-TRO-18, R-AM-7) — `tro/`, `tro/tieng/`

Chỉ lấy từ trang CC0 chính thức (OpenGameArt lọc đúng giấy phép CC0 trên trang từng bài; gói Kenney — CC0, `License.txt` trong gói).
Đã đổi: mono 44,1 kHz MP3 64 kbps; nhạc nền cắt ~1,5–2 phút, nối mờ 3 s đuôi vào đầu (lặp liền), chuẩn âm lượng ~−19 LUFS; tiếng mẫu
cắt im đầu. Đóng gói vào bản build (Vite), không tải mạng lúc chạy.

| File | Dùng cho | Bản gốc · tác giả | Nguồn | Giấy phép |
|---|---|---|---|---|
| `tro/cau-ca.mp3` (1:58) | nhạc nền Câu cá | "Tyhosi Garden 3" (koto + shakuhachi) · Tozan | https://opengameart.org/content/tyhosi-garden-3 | CC0 |
| `tro/dua-ca.mp3` (1:59) | nhạc nền Đưa cá | "Orient Tune Again" · Tozan | https://opengameart.org/content/orient-tune-again | CC0 |
| `tro/xau-chuoi.mp3` (1:57) | nhạc nền Xâu ngọc | "Moonlit Mirage" (F ngũ cung, ambient) · Tsorthan Grove | https://opengameart.org/content/moonlit-mirage | CC0 |
| `tro/mo-ngoc.mp3` (1:58) | nhạc nền Mò ngọc | "Orien" (chậm, lững lờ) · Tozan | https://opengameart.org/content/orien | CC0 |
| `tro/co.mp3` (1:39) | nhạc nền Ngũ Tử Kỳ (bàn cờ) | "Self Discipline" (thiền, võ đường) · Tsorthan Grove | https://opengameart.org/content/self-discipline | CC0 |
| `tro/tieng/tap.mp3`, `dung`, `sai`, `keo`, `lo`, `can`, `dap`, `tinh`, `mo-trai`, `het-gio`, `hoa`, `hay`, `duoc`, `truot` | bấm nút, đúng, sai, kéo cá lên, cá lỡ, cá cắn câu, đập đá, ngọc "tinh", trai mở, hết giờ, hoà, Hay, Được, Trượt | Kenney "Interface Sounds" (`select_002`, `confirmation_001`, `error_006`, `maximize_003`, `minimize_003`, `pluck_002`, `drop_002`, `glass_001`, `open_002`, `question_001`, `confirmation_004`, `glass_002`, `glass_003`, `scratch_001`) | https://opengameart.org/content/interface-sounds | CC0 |
| `tro/tieng/nhat.mp3`, `lac`, `quan`, `quan-npc`, `vao-ban` | nhặt ngọc, ngọc sai lắc, đặt quân cờ (người / NPC), ngồi vào bàn | Kenney "Casino Audio" (`chips-collide-1`, `chip-lay-3`, `chip-lay-1`, `chip-lay-2`, `chips-stack-1`) | https://opengameart.org/content/54-casino-sound-effects-cards-dice-chips | CC0 |
| `tro/tieng/bong.mp3`, `nuoc`, `hoang` | cá vào hang, nước bắn khi câu lên, cá hoảng bơi đi | "Bubble sound effects" (`bubbles-single1/2/3.wav`) | https://opengameart.org/content/bubble-sound-effects | CC0 |
| `tro/tieng/nhac.mp3` | nhấc cá (Đưa cá) | "Bubbles pop" (`pop.ogg`) | https://opengameart.org/content/bubbles-pop | CC0 |
| `tro/tieng/combo.mp3`, `du-cau`, `sang` | combo (đúng liên tiếp), xâu đủ câu, 5 quân cờ sáng | "Bell dings/chimes" (`bell_ding2/1/3.wav`) | https://opengameart.org/content/bell-dingschimes | CC0 |

## Nhạc nền vùng (V-352 — R-NHAC-3/4) — `vung/`

Chỉ bài có giấy phép **CC0 duy nhất** trên chính trang bài OpenGameArt (bỏ bài CC-BY / OGA-BY / nhiều giấy phép, bỏ bài người đăng
không phải tác giả). Đã đổi như V-309: mono 44,1 kHz MP3 64 kbps, bỏ im đầu / cuối, cắt ≤ 1:50, nối mờ 3 s đuôi vào đầu (lặp liền),
chuẩn âm lượng −20 LUFS (ffmpeg `loudnorm` hai lượt). Bộ bài theo cảnh: `web/src/zones/nhacVung.ts`; nghe thử + bài dự phòng:
`design/am/nhac-vung-nghe.md`.

| File | Vùng | Bài · tác giả | Nguồn | Giấy phép | Thời lượng |
|---|---|---|---|---|---|
| `vung/tong-mon-1.mp3` | Khởi Nguyên Trấn | "Orient Peace Valley" · Tozan | https://opengameart.org/content/orient-peace-valley | CC0 | 1:50 |
| `vung/tong-mon-2.mp3` | Khởi Nguyên Trấn | "Tyhosi Sparrow" · Tozan | https://opengameart.org/content/tyhosi-sparrow | CC0 | 1:50 |
| `vung/lang-que-1.mp3` | Thôn Hạnh Hoa, Nhà của ta | "RpJian" (koto + dây, êm) · Tozan | https://opengameart.org/content/rpjian | CC0 | 1:50 |
| `vung/lang-que-2.mp3` | Thôn Hạnh Hoa, Nhà của ta | "Bluebonnet" (bản looped) · Kistol | https://opengameart.org/content/bluebonnet | CC0 | 1:46 |
| `vung/rung-truc-1.mp3` | Thung Trúc Gió Hát, Đỉnh Hạc Bay | "Asianoriental1" (koto, shakuhachi, dây) · Tozan | https://opengameart.org/content/asianoriental1 | CC0 | 1:40 |
| `vung/rung-truc-2.mp3` | Thung Trúc Gió Hát, Rừng Nấm Tiên | "Lapsy Koto" · Tozan | https://opengameart.org/content/lapsy-koto | CC0 | 1:50 |
| `vung/bong-lai-1.mp3` | Long Cung | "Underwater Theme II" · CleytonKauffman | https://opengameart.org/content/underwater-theme-ii | CC0 | 1:42 |
| `vung/bong-lai-2.mp3` | Long Cung | "Underwater Theme" (chuông, sáo, rải hợp âm) · CleytonKauffman | https://opengameart.org/content/underwater-theme | CC0 | 1:50 |
| `vung/giang-nam-1.mp3` | Chợ Đêm Đèn Hoa | "Tyhosi Asian Sparrow 4 Kimono Market Zone" · Tozan | https://opengameart.org/content/tyhosi-asian-sparrow-4-kimono-market-zone | CC0 | 1:39 |
| `vung/giang-nam-2.mp3` | Chợ Đêm Đèn Hoa, Thành Cát Ngủ Quên | "Asianoriental2" (kiểu Trung Hoa) · Tozan | https://opengameart.org/content/asianoriental2 | CC0 | 1:50 |
| `vung/tu-cam-thanh-1.mp3` | Rừng Nấm Tiên | "Meadow Thoughts" (đàn hạc độc tấu) · Écrivain | https://opengameart.org/content/meadow-thoughts | CC0 | 1:50 |
| `vung/truong-thanh-1.mp3` | Đỉnh Hạc Bay | "Orient 5" (koto, piano) · Tozan | https://opengameart.org/content/orient-5 | CC0 | 1:50 |
| `vung/to-lua-1.mp3` | Thành Cát Ngủ Quên | "Desert Loop" · iamoneabe | https://opengameart.org/content/desert-loop | CC0 | 1:01 |

## Tiếng cảnh bản thu thật (V-354 — R-AM-3/4/9/10) — `canh/`

Nguồn **Mixkit** (https://mixkit.co/free-sound-effects/), giấy phép **Mixkit Sound Effects Free License**
(https://mixkit.co/license/#sfxFree): được đóng gói vào app / game, dùng thương mại, **không bắt ghi công**; **không được phát tán lại
file như một kho âm riêng** (bán / chia sẻ lại nguyên file, đưa vào thư viện âm thanh khác). Vì vậy file chỉ nằm trong bản build của app,
không đưa lên kho / trang tải riêng. Tải bản `https://assets.mixkit.co/active_storage/sfx/<id>/<id>-preview.mp3` (trang tìm theo số `<id>`).
Đã đổi: mono 44,1 kHz; tiếng ngắn MP3 64 kbps, cắt im đầu, cắt ngắn + mờ cuối 60 ms, chuẩn ~−18 LUFS (đỉnh ≤ −1 dBFS); nền MP3 48 kbps,
cắt 11,5–24 s, nối mờ 2,5–3 s đuôi vào đầu (công suất đều — lặp liền không nghe chỗ nối), chuẩn −22 LUFS. Đóng gói qua Vite, không tải mạng
lúc chạy. Tổng ≈ 1,0 MB.

| File | Dùng cho | Bản gốc Mixkit (id) | Đoạn lấy |
|---|---|---|---|
| `canh/chim-vuon.mp3` (24 s, lặp) | nền ngày Thôn Hạnh Hoa, Nhà của ta | "Morning sound in a garden" (2464) | 10–36,5 s |
| `canh/chim-rung.mp3` (24 s, lặp) | nền ngày Khởi Nguyên Trấn, Thung Trúc, Rừng Nấm Tiên | "Birds in forest loop" (1239) | 4–30,5 s |
| `canh/de-men.mp3` (24 s, lặp) | nền đêm (19:00 – 5:00) các vùng trên | "Summer night crickets loop" (1789) | 2–28,5 s |
| `canh/gio-truc.mp3` (11,5 s, lặp) | gió lùa trúc Thung Trúc | "Breeze through the trees" (2427) | 0,5–14,5 s |
| `canh/gio-nui.mp3` (24 s, lặp) | gió núi Đỉnh Hạc Bay, Thành Cát Ngủ Quên | "Wind in the top of the mountain" (1267) | 2–29 s |
| `canh/nuoc.mp3` (20 s, lặp) | róc rách mương Khúc Thuỷ Đài (R-AM-3) | "Water flowing ambience loop" (3126) | 3–25,5 s |
| `canh/mua.mp3` (12 s, lặp) | mưa phùn Thung Trúc (R-AM-3) | "Light rain loop" (2393) | 0,5–15 s |
| `canh/trau-1.mp3`, `trau-2` | trâu (phát chậm 0,85 — trầm), bò nông trại | "Cow single moo" (1747), "Cow moo" (1744) | cả tiếng |
| `canh/de-1.mp3`, `de-2` | dê | "Goat single baa" (1760), "Farm goat baa" (1763) | cả tiếng |
| `canh/ga-1.mp3`, `ga-2`, `ga-gay` | gà cục tác, gà trống gáy sớm | "Chickens clucking short" (1772), "Chickens crying" (1766), "Short rooster crowing" (2470) | cả tiếng |
| `canh/vuon-rac.mp3` | gieo hạt (R-AM-4) | "Sand swish" (1494) | 0–1,1 s |
| `canh/vuon-tuoi.mp3` | tưới | "Water garden sprinkler" (1305) | 0,3–1,4 s |
| `canh/vuon-tach.mp3` | bắt sâu (sột soạt lá) | "Dry leaves sound" (2428) | 0–0,47 s |
| `canh/vuon-nho.mp3` | nhổ cỏ | "Handling grass" (1925) | 12,8–13,6 s |
| `canh/vuon-phan.mp3` | bón phân | "Garden digging" (1917) | 0–0,45 s |
| `canh/vuon-thu.mp3` | thu hoạch | "Garden digging single" (1916) | 0–0,42 s |
| `canh/vuon-ting.mp3` | cây vừa chín | "Relaxing bell chime" (3109) | 0–1,1 s |
| `canh/mang-be.mp3` | "rắc" hái măng (R-AM-3, R-MANG-3) | "Twig breaking" (2945) | 0–0,6 s |
| `canh/xu.mp3` | mua / đổi tại quầy, nhận / trừ Văn tiền | "Coins handling" (1939) | 0–0,6 s |
