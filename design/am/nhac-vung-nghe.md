# Nghe thử nhạc nền vùng (V-352 — R-NHAC-3)

Mỗi vùng phát một bộ 2–3 bài lặp vòng (đài phát theo giờ thật). File đã chọn nằm ở `web/src/nhac/vung/` (nghe thẳng bằng trình
phát nhạc trên máy, hoặc `cd web && npm run dev` rồi đi vào vùng). Mọi bài đều **CC0** trên chính trang bài OpenGameArt (nguồn đủ ở
`web/src/nhac/LICENSES.md`). Không thích bài nào → báo tên vùng + bài muốn thay (chọn trong cột "Dự phòng" hoặc gửi link CC0 khác);
Claude tải, đổi định dạng (mono 64 kbps, ≤ 1:50, nối mờ đuôi – đầu, −20 LUFS), thay file + dòng `NHAC_VUNG_BO` trong
`web/src/zones/nhacVung.ts`.

Bản gốc đã tải + công cụ đổi: `C:/ai3d/nhac-tai/` (`goc/`, `ra/`, `tool/xu-ly.py`).

| Vùng (mã cảnh) | Đang dùng | Dự phòng (CC0) |
|---|---|---|
| Khởi Nguyên Trấn (`tong-mon`) — phố trấn, ấm | `tong-mon-1` "Orient Peace Valley" (Tozan) · `tong-mon-2` "Tyhosi Sparrow" (Tozan) | "Tyhosiasian" — https://opengameart.org/content/tyhosiasian · "Hot Springs Town" (Kistol) — https://opengameart.org/content/hot-springs-town |
| Thôn Hạnh Hoa (`lang-que`) + Nhà của ta (`nha-ta`, `nha-ta-trong`) — làng quê, vui nhẹ | `lang-que-1` "RpJian" (Tozan, koto + dây) · `lang-que-2` "Bluebonnet" (Kistol) | "Apple Cider" (Zane Little) — https://opengameart.org/content/apple-cider · "Catmint" (Kistol) — https://opengameart.org/content/catmint · "Forget Me Not" (Kistol) — https://opengameart.org/content/forget-me-not |
| Thung Trúc Gió Hát (`rung-truc`) | `rung-truc-1` "Asianoriental1" (Tozan, koto + shakuhachi) · `rung-truc-2` "Lapsy Koto" (Tozan) | "Oriental Somber" (đang dùng cho trà lâu) — https://opengameart.org/content/oriental-somber · "Mysterious Sparrow Lake" (Tozan — bản gốc rất nhỏ tiếng) — https://opengameart.org/content/mysterious-sparrow-lake |
| Long Cung (`bong-lai`) — dưới nước, mơ màng | `bong-lai-1` "Underwater Theme II" · `bong-lai-2` "Underwater Theme" (CleytonKauffman) | "Crystal Cave (song18)" (cynicmusic) — https://opengameart.org/content/crystal-cave-song18 · "Another August" (cynicmusic) — https://opengameart.org/content/another-august |
| Chợ Đêm Đèn Hoa (`giang-nam`) | `giang-nam-1` "Tyhosi Asian Sparrow 4 Kimono Market Zone" · `giang-nam-2` "Asianoriental2" (Tozan) | "Tyhosiasian" — https://opengameart.org/content/tyhosiasian · "Oriental8" (Tozan) — https://opengameart.org/content/oriental8 |
| Rừng Nấm Tiên (`tu-cam-thanh`) | `tu-cam-thanh-1` "Meadow Thoughts" (Écrivain, đàn hạc) + mượn `rung-truc-2` | "Happy Lullaby (song17)" (cynicmusic, chuông — ngắn 40 s) — https://opengameart.org/content/happy-lullaby-song17 · "Morning Sky" — https://opengameart.org/content/morning-sky |
| Đỉnh Hạc Bay (`truong-thanh`) | `truong-thanh-1` "Orient 5" (Tozan, koto + piano) + mượn `rung-truc-1` | "Oriental Somber" — https://opengameart.org/content/oriental-somber · "Another August" — https://opengameart.org/content/another-august |
| Thành Cát Ngủ Quên (`to-lua`) | `to-lua-1` "Desert Loop" (iamoneabe, 1:01) + mượn `giang-nam-2` | "Desert Loop (Lo-Fi Remaster)" — https://opengameart.org/content/desert-loop-lo-fi-remaster |
| Trà lâu (R-NHAC-1, mọi cảnh có trà lâu) | `nhac/tra-lau-1` "Oriental Somber" (Tozan) | "RpJian" — https://opengameart.org/content/rpjian |

Tránh trùng 5 bài trò chơi (V-309): Tyhosi Garden 3, Orient Tune Again, Moonlit Mirage, Orien, Self Discipline.
Chưa nghe bằng tai — chọn theo mô tả + nhạc cụ trên trang bài; "Lapsy Koto" có vài nốt lệch cố ý, "Asianoriental2" tác giả tự nhận hơi
rời rạc → nếu nghe không ưng thì thay trước hai bài này.
