# V-309 — Âm thanh + hiệu ứng riêng từng trò chơi (2026-12-03)

Người dùng: "âm thanh của các trò chơi đang quá sơ sài, hiệu ứng thì tệ đơn giản, các trò chơi cần có âm thanh và hiệu ứng riêng và phải có
nhạc nền riêng". Đã chốt: nguồn **CC0** (OpenGameArt CC0, Kenney…), nhạc nền ~64 kbps, đóng gói offline.

## Kế hoạch (đã làm)

1. **Trò chơi đang có**: Long Cung 4 trò 2D (Câu cá, Đưa cá, Xâu ngọc, Mò ngọc — `tuVungTro*.ts`), Ngũ Tử Kỳ / cờ caro ở bàn cờ
   (`gamePlay.ts`, có câu "Đấu chữ" cũ trong HUD), Đàn cầm "Theo bài" (`danCam.ts`). Hái măng là hoạt động cảnh (có tiếng riêng `lamSound`),
   không phải màn trò — ngoài phạm vi. Âm có trước: tiếng + nhạc tự tổng hợp (R-TRO-12, `ui/tro/troSound.ts`), tiếng đàn Karplus–Strong.
2. **Âm thanh** (`ui/tro/troBoAm.ts` bảng thuần + `ui/tro/troAm.ts` Web Audio, một bộ chung `troAm()`): nhạc nền bản thu lặp liền
   (`AudioBufferSourceNode.loop`, bỏ đệm MP3 đầu file), lên / xuống 0,5 s, tab ẩn → `suspend`; tiếng mẫu CC0 thay bản tổng hợp khi nạp xong;
   tối đa 6 tiếng cùng lúc; combo; trộn nhạc 0,35 / tiếng 0,7. Nút Nhạc / Tiếng (localStorage) chung mọi trò.
3. **Hiệu ứng hình**: `PhanHoi` (canvas Long Cung) thêm loé sáng + hạt sao, "+1" bay vào ô điểm, đỏ nhạt khi sai, chữ "Liên tiếp ×n";
   `ui/phaoChung.ts` pháo giấy dùng lại nhịp `phaoGiay` cho Ngũ Tử Kỳ / Đàn cầm; Đàn cầm thêm chữ combo (`danCamHud`). Giảm chuyển động tôn trọng.
4. Luật: **R-TRO-18** (nhạc / tiếng / hiệu ứng từng trò), **R-AM-7** (nguồn CC0, đóng gói, trộn) — chờ chép online.

## Còn chờ quyết định

- Ngũ Tử Kỳ / Đàn cầm **chưa có nút Nhạc / Tiếng riêng** trên HUD (giao diện mới cần thiết kế — chưa dựng tạm); hai trò theo lựa chọn đã
  lưu ở nút của Long Cung. Cần phiếu `/ui-apply phieu` nếu muốn nút ở đó.
- Chọn bài / tiếng theo mô tả + đo (không nghe được trong phiên làm): người dùng nghe duyệt; đổi bài chỉ cần thay file cùng tên + `giay` trong `NHAC_BAI`.

## Bảng file (thêm ≈ 4,46 MB: nhạc 4,31 MB + tiếng 0,15 MB)

| File (`web/src/nhac/tro/`) | Dung lượng | Dùng cho | Nguồn | Giấy phép |
|---|---|---|---|---|
| `cau-ca.mp3` 1:58 | 922 KB | nhạc Câu cá | "Tyhosi Garden 3" · Tozan — opengameart.org/content/tyhosi-garden-3 | CC0 |
| `dua-ca.mp3` 1:59 | 929 KB | nhạc Đưa cá | "Orient Tune Again" · Tozan — opengameart.org/content/orient-tune-again | CC0 |
| `xau-chuoi.mp3` 1:57 | 915 KB | nhạc Xâu ngọc | "Moonlit Mirage" · Tsorthan Grove — opengameart.org/content/moonlit-mirage | CC0 |
| `mo-ngoc.mp3` 1:58 | 922 KB | nhạc Mò ngọc | "Orien" · Tozan — opengameart.org/content/orien | CC0 |
| `co.mp3` 1:39 | 776 KB | nhạc Ngũ Tử Kỳ | "Self Discipline" · Tsorthan Grove — opengameart.org/content/self-discipline | CC0 |
| `tieng/` 14 file (tap, dung, sai, keo, lo, can, dap, tinh, mo-trai, het-gio, hoa, hay, duoc, truot) | ~38 KB | xem `LICENSES.md` | Kenney "Interface Sounds" — opengameart.org/content/interface-sounds | CC0 |
| `tieng/` nhat, lac, quan, quan-npc, vao-ban | ~10 KB | ngọc, quân cờ | Kenney "Casino Audio" — opengameart.org/content/54-casino-sound-effects-cards-dice-chips | CC0 |
| `tieng/` bong, nuoc, hoang | ~10 KB | bọt nước | "Bubble sound effects" — opengameart.org/content/bubble-sound-effects | CC0 |
| `tieng/nhac.mp3` | 2 KB | nhấc cá | "Bubbles pop" — opengameart.org/content/bubbles-pop | CC0 |
| `tieng/` combo, du-cau, sang | ~43 KB | chuông | "Bell dings/chimes" — opengameart.org/content/bell-dingschimes | CC0 |

Tiếng vẫn tự tổng hợp (R-TRO-12): `vut`, `khep`, `thang`, `thua`, `sao` (`tom` của Câu cá nay là `can` + `nuoc`).
