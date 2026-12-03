# Nguồn âm ngâm đọc bia — Vườn Bia (V-329, luật R-AM-8)

Người dùng 2026-12-04: lại gần bia được nghe câu trên bia, **giọng người thật**, chỉ bản ghi **giấy phép mở**
(CC0 / CC-BY / CC-BY-SA / phạm vi công cộng). Không dùng giọng máy, không bản có bản quyền / CC-NC / YouTube / ứng dụng.

Tên tệp = mã điểm Unicode từng chữ của **câu đầu** trên bia (chữ phồn thể như trên bia), nối `-`. `npm run am` chép sang
`web/public/am/bia/` và ghi `web/src/zones/biaNgam.g.ts`.

Hậu kỳ (ffmpeg): cắt đúng đoạn câu trên bia (bỏ lời giới thiệu LibriVox, "第…章", "子曰"), bỏ lặng đầu / cuối, chuẩn hoá
âm lượng (loudnorm I = −16 LUFS), MP3 mono 64 kbps 44,1 kHz. Đoạn cắt được kiểm bằng máy nghe Paraformer-zh (sherpa-onnx,
không vào app). Tệp gốc tải về ở `C:/ai3d/tts/bia-tai/` (ngoài repo).

| Tệp | Bia (câu) | Bản ghi gốc | Người đọc | Đoạn cắt | Giấy phép |
|---|---|---|---|---|---|
| `5b78-800c-6642-7fd2-4e4b.mp3` (2,9 s) | 學而時習之，不亦說乎 — Luận Ngữ · Học nhi 1.1 (bia rùa) | LibriVox *論語 Lun Yu (Analects of Confucius)*, mục 1 «学而第一» — [trang sách](https://librivox.org/lun-yu-or-analects-of-confucius-read-in-chinese/), [tệp](https://www.archive.org/download/lun_yu_0801_librivox/lunyu_01_confucius_64kb.mp3) | Huang Hsin-Yu | 18,12–21,07 s | Phạm vi công cộng (LibriVox: "LibriVox recordings are Public Domain in the USA") |
| `4e09-4eba-884c.mp3` (4,0 s) | 三人行，必有我師焉 — Luận Ngữ · Thuật nhi 7.22 | cùng sách, mục 7 «述而第七» — [tệp](https://www.archive.org/download/lun_yu_0801_librivox/lunyu_07_confucius_64kb.mp3) | Jc Guan | 292,30–296,50 s | Phạm vi công cộng (LibriVox) |
| `6eab-6545-800c-77e5-65b0.mp3` (4,6 s) | 溫故而知新，可以為師矣 — Luận Ngữ · Vi chính 2.11 | cùng sách, mục 2 «為政第二» — [tệp](https://www.archive.org/download/lun_yu_0801_librivox/lunyu_02_confucius_64kb.mp3) | HC | 168,94–173,42 s | Phạm vi công cộng (LibriVox) |
| `77e5-4e4b-70ba-77e5-4e4b.mp3` (6,4 s) | 知之為知之，不知為不知，是知也 — Luận Ngữ · Vi chính 2.17 | cùng tệp mục 2 | HC | 214,10–220,41 s | Phạm vi công cộng (LibriVox) |
| `767d-65e5-4f9d-5c71-76e1.mp3` (14,5 s) | 白日依山盡… 更上一層樓 — Vương Chi Hoán · Đăng Quán Tước lâu (cả bài) | LibriVox *唐诗三百首 卷五 Three Hundred Tang Poems, Volume 5*, mục 13 (bài 236) — [trang sách](https://librivox.org/three-hundred-tang-poems-volume-5-by-various/), [tệp](https://archive.org/download/three_hundred_tang_poems_volume_5_1501_librivox/300tangpoems5_13_various_64kb.mp3) | wxxw5775 ([trang người đọc](https://librivox.org/reader/7908)) | 23,35–40,22 s | Phạm vi công cộng (LibriVox; Internet Archive ghi `publicdomain/mark/1.0`) |

Phạm vi công cộng không buộc ghi công; vẫn ghi tên người đọc ở đây để cảm ơn (dự án chưa có trang giới thiệu trong game).

## Chưa có bản ghi mở — bia im (không giọng máy)

| Bia | Đã tìm |
|---|---|
| 千里之行，始於足下 — Đạo Đức Kinh 64 | LibriVox (chỉ có bản tiếng Anh / Đức), Wikimedia Commons, Internet Archive (chỉ bài giảng CC-BY-NC-ND) |
| 書山有路勤為徑，學海無涯苦作舟 — câu đối tương truyền Hàn Dũ | Commons, Internet Archive, LibriVox — không có |
| 黑髮不知勤學早，白首方悔讀書遲 — Nhan Chân Khanh · Khuyến học | Commons, Internet Archive (một bản «劝学» không ghi giấy phép), LibriVox — không có |
| 少壯不努力，老大徒傷悲 — Nhạc phủ · Trường ca hành | Commons, Internet Archive (không có bản giấy phép mở), LibriVox — không có |

Hướng khác (người dùng chọn): tự thu giọng người thật (người nhà / cộng tác viên đọc, ghi đồng ý CC0), hoặc tìm thêm ở
Common Voice zh-CN (CC0 — câu ngắn, phải tải cả bộ dữ liệu).
