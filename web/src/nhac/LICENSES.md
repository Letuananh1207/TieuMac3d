# Nhạc nền trà lâu + tiếng trong cảnh — nguồn và giấy phép

Mỗi file nhạc trong thư mục này phải có một dòng dưới đây. Chỉ dùng bản thu **CC0 / phạm vi công cộng** (hoặc giấy
phép cho phép đóng gói vào app, ghi rõ điều kiện). Thêm file → sửa `TRACKS` trong `web/src/zones/music.ts`
(tên file + thời lượng giây đúng bài) → `npm test && npm run build`.

| File | Bài | Nguồn (link) | Người thu / biểu diễn | Giấy phép | Thời lượng |
|---|---|---|---|---|---|
| `giu-cho.wav` | Giữ chỗ — 4 giây im lặng (tự tạo, không phải nhạc) | — | — | CC0 (tự tạo) | 0:04 |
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
