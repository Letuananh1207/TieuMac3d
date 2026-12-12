# Thành phần dùng lại

Đang có trong app (vẽ mẫu trên artboard "Bảng token"). Màn mới nên dùng lại trước khi nghĩ thành phần mới.

> Luật R-HUD-4 (2026-11-14.29): thành phần không mang chữ Hán trang trí — triện "Xong" (không 畢), "Kênh chung" (không
> 傳音), đồng xu mặt trước trơn (không 文 錢). Chữ Hán chỉ ở nội dung học.

| Thành phần | Trong code | Token |
|---|---|---|
| Chip HUD (chấm trạng thái + chữ) | `web/index.html .chip`, CSS `.chip` | hud-glass, gold-line, paper, hud 13, pill |
| Nhãn tên trên đầu nhân vật | `#nameTag` / `.label`, `web/src/ui/hud.ts` | chữ trơn ngà #F4F1EA 13/700, viền mực .6 px + bóng mờ, không nền (2026-11-14.3) |
| Nút nổi trên cảnh | `.btns button` (`#btnCam`) | hud-glass, paper-line, hud 13, pill |
| Thẻ mời (eyebrow, tiêu đề có chữ Hán, nút chính + phụ) | `#card`, `web/src/ui/eventCard.ts` | ink, gold-line, eyebrow 11, card-title 17, accent 22, card 14, shadow.card |
| Nút chính / nút phụ | `button.primary` / `button` | lacquer · ink-2 + paper-line, body 15, pill |
| Bảng bài học (bảng đen khung gỗ) | `#lesson .board`, `web/src/ui/lessonBoard.ts` — **sẽ thay bằng màn Flutter ở mốc 3** | board, board-frame, board-chalk, board-text, han-hero, accent, board 6, shadow.board |
| Joystick (vòng + núm) | `#joy`, `#knob`, `#joyGhost`, `web/src/input/joystick.ts` | paper (trong suốt), ink |

## HUD hướng C (từ 2026-11-11.3 — thay các dòng HUD ở trên khi áp)

Một chất liệu: kính mờ `frost*` + viền `frost-line` / `frost-outline`, chữ `slate`, nhấn `jade`, chấm vàng `gold`.

| Thành phần | Artboard | Token |
|---|---|---|
| Chip tên khu (chấm vàng + "<nơi> · <khu>") | `HUD-thanh-phan`, `HUD-doc` | frost, frost-line, frost-outline, slate, jade, gold, hud 13, pill, shadow.hud, blur.hud |
| Nút nổi (góc nhìn) | `HUD-thanh-phan` | như chip; cao 44 |
| Nhãn tên | `HUD-thanh-phan` (cũ) | chữ trơn viền mực, không nền — 2026-11-14.3 |
| ~~Thẻ mời~~ — **bỏ** ở 2026-11-11.4 | — | — |
| Nút học nổi trên vật (chấm vàng + "Học chữ 快", mũi nhọn chỉ xuống) | `TrongNha-doc`, `TrongNha-ngang` | jade, on-jade, frost-line, gold, body 15, han 20, pill, shadow.primary |
| Thẻ tên khu (mới) | `HUD-doc-vao-khu`, `HUD-ngang-vao-khu` | frost-strong .80, area-han 52, area-name 20, jade, slate, gold |
| Dòng hướng dẫn | `HUD-doc`, `HUD-ngang` | frost .84, hud 13, radius 12 |
| Joystick (gợi ý / đang giữ) | `HUD-thanh-phan`, `HUD-doc-vao-khu` | frost-weak, frost-line, frost-outline, jade |
| Vạch trang trí (đường 1 px + chấm vàng giữa) | thẻ tên khu, màn tải | rgba(36,50,58,.3), gold |
| Màn tải (mới) | `ManTai-doc`, `ManTai-ngang` | mist, mist-far, mist-near, jade, slate, gold, loading-han 56, loading-title 24 |
| fps (chỉ gỡ lỗi) | `HUD-thanh-phan` | frost .8, mono 11 |

## Thêm ở 2026-11-13.9

| Thành phần | Artboard | Token |
|---|---|---|
| Cuộn bản đồ (trục + giấy, vật 3D) + lớp trạng thái 5 loại | `BanDo-giay`, `BanDo-doc` | map-paper, scroll-wood, jade, gold, lacquer, slate |
| Thẻ HUD "chưa đi được" (khoá / sắp mở) | `BanDo-doc`, `BanDo-ngang` | frost .92, lacquer 35 %, slate |
| Nút "Đóng bản đồ" (viên thuốc kính + ×) | `BanDo-doc` | frost .92, slate |
| Thẻ học bộ thủ (khung màn bài học) + dải "Từ hình đến chữ" | `TheBoThu-*` | mist, frost-strong, jade, lacquer, map-paper |
| Nút hành động tròn 68 / 52 (chính / kính) + nhãn | `HUD-hanh-dong-*`, `NutHanhDong-trang-thai` | jade, jade-press, frost, gold, action-main, action-sub |
| Nút "Nói chuyện" (kiểu nút học nổi + bảng tên) | `HUD-hanh-dong-*` | jade, frost |
| Khung thoại (chân dung, bảng tên, lời chạy, lựa chọn) | `HoiThoai-*` | frost .94, jade, slate, gold, dialog-option |

## Thêm ở 2026-11-13.19

| Thành phần | Artboard | Token |
|---|---|---|
| Chấm son đếm trên nút tròn | `TuLuyen-nut-trang-thai` | lacquer, count-badge |
| Vòng sáng nhập định (dưới đệm ngồi, vật 3D) + chữ hiện trên đầu | `TuLuyen-nhap-dinh-*`, `TuLuyen-trinh-tu` | aura-light, gold, jade |
| Chữ bay quanh người + hào quang theo tiến độ (người khác thấy) | `TuLuyen-nguoi-khac-thay` | jade, gold |
| Đốm linh tự + nút nổi "Lĩnh hội" (kiểu "Nói chuyện") | `TuLuyen-dom-linh-tu-doc` | aura-light, jade |

## Thêm ở 2026-11-13.25

| Thành phần | Artboard | Token |
|---|---|---|
| Dòng việc (vòng trạng thái 36 + tên + tiến độ chấm) | `NhiemVu-*` | jade, gold, slate |
| Dải chuỗi 7 ngày + số chuỗi + viên "Kỷ lục mới" | `NhiemVu-*` | jade, gold |
| Triện son 畢 "hôm nay đã xong" | `NhiemVu-doc-xong` | lacquer |
| Ô chữ nhỏ 34 (giấy, chữ Hán) | `NhiemVu-doc`, `OnTap-doc-tong-ket` | map-paper, jade |
| Nút phụ viền (Đóng bảng) | `NhiemVu-*` | slate, frost |
| Thanh trên màn ôn (× + "Bộ i / n" + tiến độ chia đoạn) | `OnTap-*` | jade, slate |
| Phương án câu đố (thường / chọn / đúng / sai / mờ) | `OnTap-*` | option-row, answer-right-bg, answer-wrong-bg |
| Khung phản hồi đúng / sai + "Câu tiếp" | `OnTap-doc-dung`, `OnTap-doc-sai` | answer-right-bg, answer-wrong-bg |
| Viên mức nhớ (3 mức) | `OnTap-muc-ket-qua` | answer-*-bg, jade, gold, lacquer |
| Nút nổi "Xem bảng" + chấm đếm | `XemBang-*` | jade, lacquer, count-badge |

## Thêm ở 2026-11-13.27

| Thành phần | Artboard | Token |
|---|---|---|
| Nút "Rời bàn" (viên thuốc kính + biểu tượng cửa ra) | `Co-*`, `Dau-*` | frost, slate |
| Viên tỉ số phiên (quân đen / trắng + số Lora) | `Co-*` | frost, jade |
| Viên lượt (lượt mình / NPC đang nghĩ + 3 chấm) | `Co-*`, `Dau-doc-mo-nghi` | frost, jade |
| Thẻ kết quả ván (chân dung, Thắng / Thua / Hoà, lời NPC, Ván mới / Rời bàn) | `Co-ket-qua`, `Dau-doc-ket-thuc` | frost .95, jade, lacquer |
| Thẻ điểm người chơi / NPC (đang lượt, vừa ghi điểm) | `Dau-*` | jade, gold |
| Viên tiến độ 10 câu | `Dau-*` | jade, lacquer |
| Ô nghĩa giấy (thường / đúng / sai / mờ / huy hiệu NPC chọn) | `Dau-*` | map-paper, jade, lacquer |

## Thêm ở 2026-11-13.28

| Thành phần | Artboard | Token |
|---|---|---|
| Kệ gỗ + bìa sách (mượn được / chọn / đang biên soạn / đang mượn / chỉ xem) | `DanhMuc-*` | shelf-wood, jade, slate, gold, lacquer |
| Thẻ xác nhận mượn (bìa mini + 2 nút) | `DanhMuc-doc-xac-nhan`, `DanhMuc-ngang` | frost .97, jade |
| Lời nhắc vàng (biểu tượng i) | `DanhMuc-doc-dang-giu` | gold |
| Trang sổ từ (giấy, dải son, từ / pinyin / nghĩa / ví dụ) | `SoTu-*` | map-paper, jade, lacquer |
| Thanh kéo tới trang + cặp nút lật trang | `SoTu-*` | jade |
| Thẻ "Đọc sách" (bìa mini + cấp) | `DocSach-*` | frost, jade |
| Nút nổi "Ngồi" / "Vào bàn" / "Ngồi xem" + vòng sáng chỗ ngồi | `NutNgoi-*`, `DocSach-*` | jade, aura-light, gold |

## Thêm ở 2026-11-13.31

| Thành phần | Artboard | Token |
|---|---|---|
| Trình phát nhạc (đĩa, tên, thanh thời gian, 5 nút) | `Nhac-*` | frost, jade, map-paper, gold |
| Danh sách bài (dòng đang phát) | `Nhac-doc-danh-sach` | frost, jade |
| Viên "đang phát" thu nhỏ | `Nhac-trang-thai` | frost, jade |
| Nút nổi "Nghe nhạc" | `Nhac-doc-ngoi` | jade |
| Bảng cách chơi (kính sương .92 phủ cảnh tối .28; đầu bảng tên Hán + Việt; hình minh hoạ giấy `map-paper`; mục đánh số vòng `jade` 26; ô mẹo NPC vàng 16 %; nút "Đóng" đáy) | `CachChoi-*` | frost, frost-line, frost-outline, slate, jade, gold, map-paper, answer-right-bg |
| Mục đánh số (vòng `jade` 26 + số trắng 13/700, tiêu đề 15/700, đoạn 14/1,5) | `CachChoi-*` | jade, on-jade, slate |
| Ô mẹo của NPC (chân dung 40 + bong bóng góc trái trên 4, nền vàng 16 %, viền vàng 60 %) | `CachChoi-*` | gold, slate |
| Nút "Trò chuyện" (tròn 48 kính sương, biểu tượng bóng thoại 24, nhãn 11/700 dưới) — trên cụm hành động | `Chat-doc`, `Chat-ngang`, `Chat-trang-thai` | frost, frost-line, frost-outline, slate, shadow.hud |
| Khung kênh thu gọn (3 dòng cuối, viên kính .78 bo 8, chữ 13; mờ .55 / .8 / 1; không bắt chạm) | `Chat-doc`, `Chat-ngang` | frost, map-paper (NPC), jade (tên "Ta", NPC) |
| Khung kênh mở rộng (kính .93 bo 16, đầu 44 "Kênh chung 傳音" + ×, danh sách cuộn, viên "Tin mới") | `Chat-doc-go`, `Chat-trang-thai` | frost, jade, answer-right-bg (dòng của mình), map-paper (NPC) |
| Ô nhập + nút "Gửi" (thanh kính .96 trên bàn phím; ô trắng viền `jade` 2, cao 44; Gửi `jade` 44) | `Chat-doc-go`, `Chat-ngang-go`, `Chat-trang-thai` | jade, slate, lacquer (quá dài) |
| Bong bóng trên đầu (bo 12, đệm 7 11, chữ 14, rộng ≤ 168 dọc / 200 ngang, đuôi 12; mình: viền `jade` 1,5 · người khác: kính · NPC: `map-paper` viền vàng) | `Chat-*` | frost, jade, map-paper, gold |
| Nút "Ngồi ôn" (tròn 52 kính, biểu tượng người ngồi cầm cuộn sách 24; chấm son đếm; bật: `jade` viền `gold` + quầng) — thay nút Thiền / Tu luyện | `NgoiOn-nut-trang-thai`, `NgoiOn-*` | frost, frost-line, frost-outline, slate, jade, gold, lacquer |
| Cuộn treo (bảng chọn): 2 trục `scroll-wood` đầu `jade` viền `gold`, giấy `map-paper` viền bồi `jade` 12 %, ấn son chữ dọc | `NgoiOn-doc-*`, `NgoiOn-ngang-*` | scroll-wood, jade, gold, map-paper, lacquer |
| Mục chọn trên giấy (vòng biểu tượng + tiêu đề + dòng phụ + ›; nổi bật `jade` · thường trắng 72 % · mờ nét đứt + dòng lý do có biểu tượng) | `NgoiOn-doc-*`, `NgoiOn-ngang-*` | jade, slate, map-paper |
| Khung gợi ý (nền `jade` 8 %, viền `jade` 28 %, bo 12, biểu tượng 18) | `NgoiOn-doc-chua-hoc`, `NgoiOn-ngang-chua-hoc` | jade, slate |
| Ô bộ đã học (bo 14 kính .9; chữ Hán 40, tên 14/700, 7 chấm bậc nhớ, viên "Đến hạn" `lacquer` hoặc "Ôn sau n ngày"; đến hạn viền `lacquer` 45 %) | `BoDaHoc-*` | frost, jade, lacquer, slate |
| Cuộn sách trên tay (vật 3D: trục `scroll-wood` + đầu `jade`/`gold`, giấy `map-paper`, ấn son mặt sau) | `NgoiOn-cuon-sach` | scroll-wood, jade, gold, map-paper, lacquer |
| Ví Văn tiền (viên kính 36, xu 26 + số 15/700 tabular; vừa cộng viền `jade` + viên "+n", vừa trừ `lacquer`) — góc trên phải | `VanTien-*`, `CuaHang-*` | frost, frost-line, frost-outline, slate, jade, lacquer, size.wallet |
| Đồng xu Văn tiền 文錢 (lỗ vuông; vành `coin-rim`, mặt `gold`, chữ khắc `coin-ink` khi ≥ 30 px) | `VanTien-*`, `CuaHang-*`, `TrangTri-the-vat` | gold, coin-rim, coin-ink |
| Nhãn lý do thưởng (viên kính .94 cao 28, viền `jade` 35 %, xu 20 + chữ 13/700; trần ngày: nét đứt, không xu) | `VanTien-HUD-doc`, `VanTien-hieu-ung` | frost, jade, slate-muted |
| Thẻ "Văn tiền kiếm từ đâu" (kính .96, rộng 250, bo 14) | `VanTien-vi-trang-thai` | frost, jade, slate-muted |
| Tab lọc viên (cao 34; chọn: nền `slate` chữ trắng) | `CuaHang-*` | slate |
| Thẻ vật cửa hàng (ô hình `map-paper` + chữ Hán, giá số + số chữ Hán, nút Mua / Đã có / Còn thiếu) | `CuaHang-*` | map-paper, jade, slate-muted, gold |
| Tấm xác nhận mua (Đang có / Giá / Còn lại, "Thôi" + "Mua · n") — cùng họ tấm xác nhận Danh mục sách | `CuaHang-doc-xac-nhan` | frost, jade, lacquer |
| Tấm báo "Đã mua" (nền `slate`, chữ trắng, hình 48) | `CuaHang-doc-vua-mua` | slate, map-paper |
| Thẻ vật trang trí ở nhà: đang đặt (viền `jade` 2 + dấu chọn) · đã có · khoá (nét đứt, hình xám + khoá, giá) | `TrangTri-the-vat` | jade, slate, slate-muted, map-paper |
| Nút "Trang trí" (tròn 52 kính, mái nhà + bút) — chỉ ở Nhà của ta | `NhaTa-doc`, `NhaTa-ngang` | frost, frost-line, frost-outline, slate |
| Viên nhắc chế độ (kính .92 cao 36, vòng `jade` 24 + chữ 13/700) | `NhaTa-doc-*`, `NhaTa-ngang-o` | frost, jade |
| Nút "Xong" (viên `jade` cao 40, viền trắng 2, ✓) | `NhaTa-doc-*`, `NhaTa-ngang-o` | jade, on-jade |
| Dấu ô trang trí trong cảnh (elip trống nét đứt · có vật viền `gold` · chọn `jade` + quầng) + nút tròn 40 nổi trên ô, huy hiệu loại ô 18 | `NhaTa-doc-*`, `NhaTa-ngang-o` | frost, gold, jade, aura-light |
| Bảng danh mục trang trí (dọc tấm đáy 392 / ngang cột phải 310; đầu loại ô + "Gỡ" son; lưới 3 cột thẻ vật) | `NhaTa-doc-o-*`, `NhaTa-doc-the-khoa`, `NhaTa-ngang-o` | frost, jade, lacquer, slate-muted |
| Biểu tượng bản đồ "Nhà của ta" (tiểu viện) | `NhaTa-ban-do`, `scene/ban-do/ve-ban-do.html` | map-paper, lacquer |
| Bảng hướng dẫn khu (khung Bảng cách chơi dùng lại cho nơi không phải trò chơi; minh hoạ người ngồi + cuộn treo mini 3 mục) | `TuHoc-doc`, `TuHoc-doc-chua-hoc`, `TuHoc-ngang` | frost, jade, map-paper, scroll-wood, gold |
| Nút nổi "Hướng dẫn" trên biển khu (viên `jade` 46 + sách mở, đuôi, chip tên) | `TuHoc-doc-nut`, `TuHoc-ngang-nut` | jade, frost |
| Bản đồ nhỏ tròn (104 / 96; viền `gold` 2 + vành kính; dấu 北 `jade` trên vành xoay theo camera; dấu mép; viên "Tầng 2") | `BanDoVung-HUD-*`, `BanDoVung-nho-trang-thai` | map-paper, map-ink, map-cloud, gold, jade, frost |
| Bản đồ lớn trên tờ giấy kẹp hai trục gỗ (la bàn 北, chú giải, luật đặt chữ theo ưu tiên) | `BanDoVung-lon-*` | map-paper, map-ink, map-cloud, map-water, scroll-wood, jade, gold, lacquer |
| Bộ biểu tượng bản đồ vùng (vòng trận, cổng, cờ, Đấu chữ, Tạp hoá, tự học, bảng nhiệm vụ; đĩa giấy) + mũi tên "mình" | `BanDoVung-nho-trang-thai` | map-ink, jade, gold, lacquer, map-paper |
| Cuộn tay có mục (giấy 0,26 × 0,25 m ngửa 16°, hai trục; dòng mực thường / nổi bật / mờ / nhấn; "Đứng dậy" cuối giấy) — thay bảng chọn cuộn treo | `NgoiMat-on-*`, `NgoiMat-cham-*`, `NgoiMat-tuhoc-*`, `NgoiMat-bien-the` | map-paper, scroll-wood, jade, gold, lacquer, slate, slate-muted |
| Hai tay nhìn từ mắt (ống tay áo `robe-sleeve` viền `jade`, bàn tay `skin`; giữ trục / trỏ / đặt bàn / cầm chén / cầm thẻ) | `NgoiMat-*` | robe-sleeve, skin, jade |
| Gợi ý "Kéo để nhìn quanh" (viên kính cao 36, mũi tên hai chiều `jade`) | `NgoiMat-nhin-*` | frost, jade |

## Thêm ở 2026-11-15.29

| Thành phần | Artboard | Token |
|---|---|---|
| Nút nổi luống "Gieo" / "Tưới" / "Thu" / "Mở ô · giá" (viên `jade` 46 + mũi nhọn, kiểu "Hướng dẫn") | `VuonRau-nut-trang-thai`, `VuonRau-doc`, `VuonRau-ngang` | jade, gold |
| Nhãn luống đang lớn (kính sương bo 12, "{cây} · còn {thời gian}", vạch 96 × 3) | `VuonRau-nut-trang-thai` | frost, jade, slate-muted |
| Dấu luống trong cảnh: giọt nước (khát) · lấp lánh (chín) | `VuonRau-nut-trang-thai` | garden-water, gold, aura-light |
| Thẻ hạt (hình cây chín 64 `map-paper` + viên "còn n", thời gian, giá bán) | `VuonRau-hat-*` | map-paper, jade, slate-muted |
| Dòng kho nông sản (hình 40, "× n", giá / cái, nút "Bán" nhỏ) + chip túi hạt + vạch "đã bán hôm nay" | `VuonRau-kho-*` | jade, slate-muted, gold |
| Hình cây phẳng 8 loại (Cải ngọt, Củ cải, Ngô, Lúa, Bí đỏ, Hoa cúc, Dưa hấu, Trà) + gói hạt 26 | `VuonRau-*`, `CuaHang-hat-*` | map-paper |
| Chọn số lượng × 1 · × 5 · × 10 trong hộp xác nhận mua | `CuaHang-hat-xac-nhan-doc` | slate |

## Thêm ở 2026-11-15.35

| Thành phần | Artboard | Token |
|---|---|---|
| Thanh công cụ đáy (viên kính 5 ô; Bản đồ đĩa `jade`; chấm son Nhiệm vụ; ô nhấn / mờ / đang mở) | `ThanhCongCu-*` | frost, frost-line, frost-outline, jade, lacquer, slate |
| Nút "Đọc sách" viên `jade` 52 (biểu tượng sách + chữ) | `ThanhCongCu-nha-*` | jade, on-jade |
| Bảng Biểu cảm nổi trên thanh (4 × 2 ô, mũi nhọn) | `BieuCam-doc`, `BieuCam-ngang` | frost-strong, jade, slate |
| Bộ hình biểu cảm SVG hai màu (8) + bong bóng hình tròn 52 trên đầu | `BieuCam-bong-bong` | slate, gold, lacquer, jade |
| Tấm Túi đồ (4 mục cuộn: chip hạt / nông sản, hàng sách + "Đọc", thẻ đồ "Đang đặt", khung trống nét đứt) | `TuiDo-*` | frost-strong, jade, map-paper, slate-muted |

## Thêm ở 2026-11-15.42

| Thành phần | Artboard | Token |
|---|---|---|
| Khay túi đồ trang trí (dọc: khay đáy một hàng cuộn; ngang / máy: cột phải lưới 3) + viên đếm "n / 40 món" | `TrangTriTuDo-*` | frost-strong, jade, lacquer |
| Thẻ đồ trang trí theo số cái (× n · đặt hết · khoá + giá) | `TrangTriTuDo-*` | map-paper, jade, slate-muted, gold |
| Hàng nút cầm món: Xoay · Đặt (viên `jade` 56) · Cất · Huỷ | `TrangTriTuDo-cam-*` | jade, frost |
| Viên lý do đỏ (biểu tượng cấm + chữ) | `TrangTriTuDo-cam-do-*`, `TrangTriTuDo-dau` | lacquer |
| Dải gợi ý phím (phím chữ nổi) — máy tính | `TrangTriTuDo-cam-may`, `TrangTriTuDo-cam-do-may` | frost, slate |
| Dải "Đang cầm / Đang dời" thay khay túi khi cầm | `TrangTriTuDo-cam-*` | frost |
| Thẻ Tạp hoá "Trong túi: n · Đang đặt: m" (luôn Mua) | `CuaHang-theo-cai-*` | jade, map-paper |
| Hình phẳng 13 đồ trang trí (bản vẽ giữ chỗ) | `TrangTriTuDo-*`, `CuaHang-theo-cai-*` | map-paper |

## Thêm ở 2026-11-16.2

| Thành phần | Artboard | Token |
|---|---|---|
| Hình minh hoạ đất sét (ảnh WebP alpha, `design/icons/xuat/<mã>.webp`) thay biểu tượng nét — thanh công cụ, nút hành động, cột phải; hình người có bản `-nut` cắt nửa trên cho nút tròn | `HinhMinhHoa-dot1`, `HinhMinhHoa-HUD-doc` | (ảnh — không token) |

## Thêm ở 2026-11-16.3

| Thành phần | Artboard | Token |
|---|---|---|
| Hình minh hoạ đợt 2 — nút nổi bám vật / HUD trò chơi (hình 28 trong viên kính sương) và biểu cảm Tiểu Mặc (bản `-mat` cắt sát mặt cho ô 32 + bong bóng 34) | `HinhMinhHoa-dot2` | (ảnh — không token) |

## Thêm ở 2026-11-16.4

| Thành phần | Artboard | Token |
|---|---|---|
| Vòng công cụ quanh luống — ô giữa 58 + 5 ô tròn 48 bán kính 64, vành kính mờ, ô sáng / mờ / nên làm / nhấn / có số, mũi chỉ khi dịch | `VuonMole-*` | `gold`, `slate`, `slate-muted`, `map-paper` |
| Lưới hạt nổi (ô vuông 60 số góc dưới phải, bung từ ô Hạt giống) | `VuonMole-luoi-hat-*` | `slate` |
| Dấu trạng thái luống (đĩa trắng 22: khô · sâu · cỏ · bón được · chín) | `VuonMole-trang-thai` | `garden-water`, `aura-light` |
| Chữ nổi (trắng viền `slate`) + viên lý do (`slate` 92 %) | `VuonMole-trang-thai`, `VuonMole-chu-noi-doc` | `slate` |
| Túi đồ tab hình (5 tab, tab mở viền `jade`) — thay 4 mục cuộn | `TuiDo-vuon-*` | `jade` |

## Thêm ở 2026-11-16.12

| Thành phần | Artboard | Token |
|---|---|---|
| Cuộn Tĩnh toạ 16 : 9 (đầu cuộn, ấn son "Tĩnh", "Đứng dậy" góc) | `Cuon-*` | map-paper, scroll-wood, jade, gold, lacquer, size.scroll-stand-hit |
| Ô triện gỗ trên cuộn (thường / mờ / nhấn / lắc / vừa cập nhật / sắp có) | `Cuon-*`, `Cuon-so-do` | size.scroll-tile, count-badge, jade, gold |
| Hình nét mực trong ô: bìa mini, bó thẻ tre, bảng gỗ | `Cuon-1-tran-*` | slate, lacquer, scroll-wood |

## Thêm ở 2026-11-16.13

| Thành phần | Artboard | Token |
|---|---|---|
| Thẻ câu ghép chữ (khung ghép 3 kiểu, ô bộ thủ trống, vạch 20 giây) | `LuuThuong-kieu-ghep`, `LuuThuong-*` | map-paper, jade, lacquer, gold |
| Ô bộ thủ thẻ trúc (thường / đúng / sai / mờ / huy hiệu NPC / phím) | `LuuThuong-*` | bamboo-slip, size.radical-tile, answer-right-bg, answer-wrong-bg |
| Thẻ điểm đứng 4 người (dọc) | `LuuThuong-doc-*` | frost, jade, gold |
| Viên "Uống phạt một chén!" | `LuuThuong-doc-sai` | gold, answer-partial-bg |
| Bảng xếp hạng 4 dòng trong Thẻ kết quả + ấn "Thi khôi" | `LuuThuong-ket-qua-*` | jade, lacquer |
| Nút nổi "Hái" (thường / măng to) + nhãn bay "+1 Măng" | `TrucLam-nut-trang-thai`, `HaiMang-*` | jade, gold |
| Chip lứa măng (4 trạng thái) | `TrucLam-nut-trang-thai` | frost |
| Thẻ măng chữ (vỏ măng khắc bộ thủ + 3 phương án) | `HaiMang-doc-the*` | frost, size.option-row |
| Bảng bán măng (dòng + Bán hết) | `BanMang-*` | jade, map-paper |
| Tab Túi đồ "Lâm sản" | `TuiDo-lam-san-*` | jade, slate |
| Tấm chọn đàn, danh sách bài, bàn dây 10 phím, làn nốt rơi, thẻ kết quả bài | `DanCam-*` | qin-lacquer, size.qin-key, gold, jade |

## Thêm ở 2026-11-22.14

| Thành phần | Artboard | Token |
|---|---|---|
| Hàng nút ở đáy thẻ con (`.ao-tip`) — viên cao 32: Dắt đi dạo / Dắt con này (`jade`), Thả về (trắng viền `jade`) | `DatDiDao-*` | `jade` |
| Chỉ báo đang dắt — nút tròn cột phải (cùng kiểu Cửa hàng / Kho) + ảnh con + huy hiệu dấu chân + bóng "Đang dắt {Tên}" · Thả về | `DatDiDao-dang-dat-*` | `jade`, kính sương |

## Thêm ở 2026-11-22.19

| Thành phần | Artboard | Token |
|---|---|---|
| Sổ lớp học = khung Sổ từ / túi đồ (`.bg-book` + `.st-dai` + `.bg-close`) với **cột tab HSK 1…6** có nhãn phụ trạng thái (Chưa học / Đang học / Đã đạt ✓ son / Khoá / Đang soạn mờ) | `LopHoc-chon-cap-*`, `LopHoc-lo-trinh-*`, `LopHoc-chung-chi-*` | son, wood, paper |
| Bóng lời Mặc Ông (ảnh tròn viền gỗ + bóng giấy, tên son) | `LopHoc-*` | paper-2, line, son |
| Ô buổi học (đã học ✓ ngọc · buổi kế viền son + "Học tiếp" · chưa mở mờ + khoá) + ô "Bài kiểm tra cuối cấp" (khoá nét đứt / mở viền son) | `LopHoc-lo-trinh-*` | slot, son, jade |
| Thẻ "Buổi kế" (chip từ Hán + pinyin, nút son) · chip từ dùng lại ở cuối buổi / từ làm sai | `LopHoc-lo-trinh-*`, `LopHoc-buoi-xong-*`, `LopHoc-ket-qua-chua-dat-doc` | slot, line |
| Phương án câu hỏi bài kiểm tra (vòng A–D, chọn viền son, không báo đúng / sai) + vạch 30 đoạn | `LopHoc-kiem-tra-*` | son, jade |
| Ô điểm + ấn son "Đạt" / dấu xám "Chưa đạt" · ấn son "Xong" cuối buổi | `LopHoc-ket-qua-*`, `LopHoc-buoi-xong-*` | son, jade |
| Giấy chứng nhận cổ trang (viền chỉ son / vàng, góc hoa văn, ấn son "MẶC / ÔNG") + chứng chỉ mini trong ô thưởng | `LopHoc-chung-chi-*` | son, gold, wood |
| Ô chứng chỉ trong Túi đồ tab Sách (chứng chỉ mini + chip cấp, dòng chi tiết + "Xem") | `LopHoc-tui-do-doc` | son, slot |
| Chứng chỉ treo vách (khung gỗ + dây, giấy thu nhỏ, ấn son) — đồ trong nhà tự có khi đạt | `LopHoc-treo-nha-doc` | wood, son, jade |

## Thêm ở 2026-11-22.21 (thông báo kiểu vật phẩm bay, V-201)

Một bộ thông báo chung thay mọi dải / viên thuốc trắng và tấm báo phẳng (bảng thay thế: `screen_specs.md` mục "Thông báo").

| Thành phần | Artboard | Token |
|---|---|---|
| **Chữ trên cảnh** (`.tb-chu`) — không khung: trắng 700/800, viền `notice-outline` (text-shadow 8 hướng 2 px; bản mỏng 1,5 px cho nhãn ≤ 16) + bóng mờ; dùng cho sự kiện, thông tin, nhãn gợi ý | `ThongBao-*` | notice-text, notice-outline |
| **Món nhận được** (`.tb-nhan`) — hình món to giữa màn + vầng sáng + 6 sao lấp lánh + "Tên x{n}" dưới; thu nhỏ bay theo vệt chấm vào nút Túi đồ (hoặc ô dải kho / tai thanh thu gọn khi Túi đồ ẩn); Văn tiền dùng chung (xu to) | `ThongBao-su-kien-*`, `-bay-doc`, `-gop-doc` | notice-glow, notice-spark, notice-trail, notice-count |
| **Dòng báo** (`.tb-dong`) — lỗi (chữ `notice-error` viền `notice-error-outline`, rung ngang; hình món mờ xám + dấu ✕ son 18 nếu có) hoặc thông tin (chữ trắng mỏng, hình nhỏ 34 bên trái nếu có) | `ThongBao-loi-*`, `ThongBao-tin-*` | notice-error, lacquer |
| **Hàng gợi ý thao tác** (`.tb-goi-y`) — dùng lại **ô phím chung** `ui/phimNho.ts` ở cỡ hàng (`.phim-o.phim-hang`: cao 22, chữ 11,5/700, đệm 0 7; cùng nền / viền chip) + nhãn chữ trên cảnh 14 (máy) / 13 (cảm ứng); cảm ứng: chip cùng cỡ chứa **biểu tượng chạm** thay chữ phím | `ThongBao-goi-y-*`, `ThongBao-su-kien-may` | notice-text, (chip phimNho) |

## Thêm ở 2026-11-22.28 (sách mẫu trang phục + túi đồ Trang phục, V-240)

| Thành phần | Artboard | Token |
|---|---|---|
| **Bìa sách vải chàm** — vải #3F5F82→#2A4361 + sợi, viền gỗ, nẹp góc vàng, nhãn giấy viền vàng (tên Lora), ấn kỳ son xoay −6°, ô cửa vòm người mẫu, viên ngọc lật | `SachMau-bia-*` | book-indigo, book-indigo-light, gold, paper, lacquer, coin-rim |
| **Băng son** tên bộ (đuôi cắt V, bóng son đậm) — dùng lại cho đầu trang sách mẫu / sách gia cụ sau | `SachMau-trang-*` | `--son` / `--son-dark` (bag.css) |
| **Thẻ món bán** — ô túi đồ + tên + giá xu + nút viên thuốc 3 trạng thái **Mua** (`jade`) · **Đã có** (giấy, ✓) · **Thiếu n Văn** (giấy, nét đứt son, mờ); dạng đứng (máy / dọc) và dạng **nằm ngang** 352 × 122 (ngang điện thoại, 1 bộ / lần lật) | `SachMau-trang-*` | jade, jade-press, `--paper-2`, `--line`, `--son-dark` |
| **Người mẫu trên đĩa cỏ** (ảnh nhân vật mặc bộ + đĩa cỏ #8DBF62 như khung thẻ nhân vật) | `SachMau-*`, ô Cả bộ | cỏ `.bg-frame` (bag.css) |
| **Mép trang gấp** 46 — góc dưới giấy gấp lộ gỗ = chạm lật (cạnh ‹ n/N ›) | `SachMau-trang-*` | `--wood`, `--paper-2` |
| **Hộp xác nhận khung gỗ** — khung gỗ 6 + giấy, ô hình + "Mua {món}?", 3 dòng Đang có / Giá / Còn lại, nút Thôi / Mua · n | `SachMau-xac-nhan-*` | jade, lacquer, `--line` |
| **Viên lọc thả xuống** "Vị trí: … ▾" + bảng chọn 9 dòng (chọn nền son, số 0 mờ) — dùng chung cho túi đồ khi > 5 lựa chọn | `TuiTrangPhuc-*`, `-loc-doc` | `--paper-2`, `--son` |
| **Huy hiệu đang mặc** — tròn ngọc 26 viền trắng, ✓ trắng, góc trên phải ô | `TuiTrangPhuc-*` | `--ngoc` #7CC7A6 |
| **Nút dòng chi tiết Mặc / Cởi / Mặc cả bộ** — son đặc (như "Đọc") / trắng viền son nhạt | `TuiTrangPhuc-*` | `--son`, `--son-dark` |

## Thêm ở 2026-11-24.1 (khoá Bộ thủ, V-261)

| Thành phần | Artboard | Token |
|---|---|---|
| Cột tab chọn khoá **8 ô** (Bộ thủ · HSK 1…6 · HSK 7–9), ô 66 / 69 cao; ô **Bộ thủ màu ngọc** (thường `#E4F3EA` sọc `#3E9B78`, chọn `#2F8F6A`) + băng tiêu đề ngọc cho trang khoá Bộ thủ | `LopBoThu-chon-*`, `-lo-trinh-*`, `-chung-chi-*` | jade, son, wood |
| Ô thưởng "Treo ở Nhà của ta" (hình nhà nhỏ) — ô thứ ba hàng thưởng, thay "Mở HSK n+1" | `LopBoThu-chon-*`, `-ket-qua-dat-doc` | slot, son |
| Ô buổi **có bộ tiêu biểu** (Hán + số) lưới 6 × 6 · chip bộ thủ (gốc + biến thể + Hán Việt) | `LopBoThu-lo-trinh-*` | slot, line |
| Bảng đen bộ thủ: dạng gốc + biến thể vàng + Hán Việt + chữ ví dụ **tô phấn vàng phần bộ** (chồng chữ cắt `clip-path`) · ô đáp án Hán + Hán Việt | `LopBoThu-giang-*`, `-kiem-tra-*` | phấn (Buổi giảng) |

## Thêm ở 2026-12-02.1 (nhiệm vụ, V-281)
| Thành phần | Artboard | Token / màu |
|---|---|---|
| Biển danh hiệu (triện gỗ bo 7, nền kem, viền gỗ 3 + chỉ trong, chữ Lora 700, ấn son vuông góc; Tiến sĩ trở lên nền vàng viền đồng; chưa có = xám) | `NhiemVu-danh-hieu-doc`, `NhiemVu-bao-danh-hieu-*` | `#A8714A`, `#B8862E`, lacquer |
| Dấu "!" vàng / "?" son (tròn viền trắng, 16–40) | `NhiemVu-dau-npc`, `NhiemVu-khung-trang-thai` | gold, lacquer |
| Khung nhiệm vụ góc màn (giấy kính dưới bản đồ nhỏ, 8 trạng thái + thu gọn) | `NhiemVu-khung-trang-thai`, `NhiemVu-HUD-*` | `#FBF5EA`, `#D6BC9C`, lacquer |
| Dòng chương (đang làm viền son / khoá nét đứt / Sắp có / xong ✓) + dòng việc phụ (ảnh NPC 30) | `NhiemVu-so-*` | lacquer, jade |
| Danh sách bước 4 trạng thái (xong · đang làm · chưa tới · Sắp có) | `NhiemVu-chi-tiet-doc` | jade, lacquer |
| Đích theo dõi ngọc (vòng + cờ) · mũi tên chữ V dưới chân · nút mép màn | `NhiemVu-ban-do` | jade |
| Dòng danh hiệu dưới nhãn tên | `NhiemVu-dau-npc` | `#F3D9A0`, `#FFE08A`, lacquer |

## Thêm ở 2026-12-02.2 (điểm trò + đổi quà V-265, kết quả trò Cung Ngọc V-262/263)
| Thành phần | Artboard | Token / màu |
|---|---|---|
| 6 hình đơn vị điểm trò (SVG `design/icons/diem/`) — không đĩa tròn, khác xu Văn tiền | `DoiQua-don-vi` | riêng từng trò |
| Dòng điểm trên thẻ kết quả (7 trạng thái) | `DoiQua-don-vi`, `TroCungNgoc-ket-qua-*` | jade, muted |
| Bảng Đổi quà (khung gỗ / trúc + băng tên theo vùng + ô điểm đầu bảng) | `DoiQua-*` | `#A8714A`, `#8DB873`, `#FBF5EA` |
| Thẻ món quà nằm / đứng (Đổi · Còn thiếu n · Đã có; Trong túi / kho) + nhãn loại 4 màu | `DoiQua-doc`, `DoiQua-ngang` | jade, lacquer |
| Lựa chọn thoại có hình đơn vị + số đang có | `DoiQua-thoai-*` | — |
| Thẻ kết quả trò kem viền mây + ô đề mây tiêu đề + sao 50/64 + danh sách từ cuộn + ô đáp án | `TroCungNgoc-ket-qua-*` | `#FBF3E1`, `#E7B98F` |
| Nút trò son / kem (bộ đáy biển) · nút tròn Nhạc / Tiếng | `TroCungNgoc-*` | `#F68A78`, `#C99D74` |

## Thêm ở 2026-12-02.3 (câu nghe + nút loa)
| Thành phần | Artboard | Token / màu |
|---|---|---|
| Nút loa 3 trạng thái (chờ · đang phát vòng son · không có âm), cỡ 50 / 36 | `NutLoa-trang-thai` | `#D2B38F`, lacquer |
| Loa phấn trên bảng (chờ · đang đọc sóng vàng · không có âm) | `NutLoa-trang-thai`, `CauNghe-*` | phấn `#F6F3EA`, `#EBD38A` |
| Nút HUD "Đang đọc đề" (nút tròn 52 + vòng ngọc chạy) | `CauNghe-*` | jade |
| "Nói theo" khi chưa có âm | `NutLoa-trang-thai` | — |

## Thêm ở 2026-12-03.3 (sổ nhiệm vụ làm lại, V-283)
| Thành phần | Artboard | Token / màu |
|---|---|---|
| Thẻ "Việc bây giờ" 6 dòng (nhãn · bước 21 · vạch + đếm · câu cách làm · dòng chỉ đường · "Xem các bước") | `SoNhiemVu-*` | lacquer, jade |
| Dòng chỉ đường: bật (ngọc nhạt + "Tắt") / tắt (nút son "Chỉ đường tới {nơi}") — thay "Theo dõi" + "Đi tới" | `SoNhiemVu-doc`, `SoNhiemVu-chi-duong-doc` | jade, lacquer |
| Nhóm việc phụ "Bạn đang ở đây" / "Nơi khác" + dòng việc phụ một chỉ số, mở tại chỗ | `SoNhiemVu-doc`, `-dai-doc`, `-chi-duong-doc` | jade, lacquer |
| Nút viên "Thành tích" (cúp) + trang Thành tích (danh hiệu + đã xong) | `SoNhiemVu-thanh-tich-*` | `#E2C79F`, lacquer |
| Dòng "Chương khác" nét đứt mở được | `SoNhiemVu-chuong-doc` | `#CDB898` |

## Thêm ở 2026-12-06.4 (lớp thầy vùng V-353, cột tab Mặc Ông V-333)
| Thành phần | Artboard | Token / màu |
|---|---|---|
| **Ấn trúc** — con dấu son vuông bo góc, lá trúc trắng + chữ "Ấn trúc" (không chữ Hán); cỡ lớn (thử thách, chứng chỉ) / nhỏ 14–18 (ô bài, sổ, Túi đồ) | `LopVung-*`, `TuiDo-so-tien-do-doc` | `an-truc` `#C8402C`, viền `#F6D2C6`, bóng `#9E2E1F` |
| Ô bài 66 × 70: số + chủ đề + **4 nấc bước** (xong · đang tới · khoá) + Ấn trúc góc; trạng thái xong / đang học "Học tiếp" / khoá | `LopVung-khoa-*` | `lop-truc`, son |
| Hàng bước (số tròn · tên · dòng phụ · nút nhỏ "Nghe lại" / "Chơi lại"; bước kế nổi nền kem viền son; khoá mờ) | `LopVung-khoa-*` | `lop-truc`, son |
| Dòng Sổ tiến độ (bài · từ · ấn · 2 vạch · Thi lên cấp · "Thi ngay") + thẻ cấp HSK trong Túi đồ (thẻ mờ "Chưa học") | `LopVung-khoa-*`, `TuiDo-so-tien-do-doc` | `lop-truc` |
| Trang chia 10 bài: "Bài 1 – 10" + ‹ › + chấm trang | `LopVung-khoa-*` | — |
| Ô tab cao có hình (96 × 118 / 82 × 100) — Nhập môn lam, Bộ thủ ngọc | `LopHoc-nhap-mon-*` | `lop-lam`, ngọc `#2F8F6A` |

## Thêm ở 2026-12-06.5 (nút nổi hành động, V-340)
| Thành phần | Artboard | Token / màu |
|---|---|---|
| **Nút nổi giấy kem** (thân 46 + huy hiệu ngọc 40 + chữ mực + phím E trong thân + mũi giữa) — thay nút nổi viên ngọc cũ cho mọi hành động gần vật | `NutNoi-*` | `float-paper`, `float-ink`, gold, jade |
| Nhãn tên dưới mũi (viên ngọc 22) · nút chỉ hình tròn 46 (Nghe lại bia) · trạng thái nhấn / vô hiệu | `NutNoi-trang-thai` | jade, gold |

## Thêm ở 2026-12-06.6 (mở đầu ở làng, V-335)
| Thành phần | Artboard | Token / màu |
|---|---|---|
| Khung thoại **dạng trang** (chấm trang + "Tiếp" / "Bỏ qua", trang cuối một nút) — biến thể khung thoại NPC cho lời nhiều trang | `MoDau-loi-*` | jade, frost |
| Thẻ "Việc đầu tiên" (thẻ Việc bây giờ thu gọn + vầng sáng sự kiện) bay vào khung nhiệm vụ góc | `MoDau-viec-*` | son, `#E4F0E9` |
| Lớp mở mắt (vignette chớp mắt) + tên nơi chữ trên cảnh | `MoDau-tinh-day-ngang` | notice-text |

## Thêm ở 2026-12-06.7 (ruộng lúa, V-335)
| Thành phần | Artboard | Token / màu |
|---|---|---|
| Vòng ruộng — biến thể vòng công cụ luống: ô giữa Gặt + 3 ô cách 120°; ô có số dạng "n/2" | `Ruong-*` | `#FBF7EE`, gold, `#F7D774` |
| Nhãn thửa 2 dòng (kính) khi đứng gần | `Ruong-nhan-*`, `Ruong-chin-dau-ngang` | frost, slate |

## Thêm ở 2026-12-12.2 (thẻ cảnh chuyển, V-363)
| Thành phần | Artboard | Token / màu |
|---|---|---|
| Thẻ cảnh chuyển: tranh toàn màn + dải lời (khung thoại dạng trang không chân dung) | `TheCanh-*` | frost, jade, slate |
| Nền giấy đất sét + hoạ tiết (giữ chỗ khi chưa có tranh) | `TheCanh-khong-tranh-*`, `TheCanh-chuong-*` | `#F6EDDD`, `#D8BF9A`, `#B98B5C` |
| Thẻ chương kết (chữ trên cảnh trên nền tối) | `TheCanh-chuong-*` | `#FFE08A`, notice-text |

## Thêm ở 2026-12-12.3 (khung thoại tiếng Trung, V-363)
| Thành phần | Artboard | Token / màu |
|---|---|---|
| Khối câu tiếng Trung NPC: loa 36 + chữ Hán · pinyin · nghĩa | `ThoaiTrung-cau-*`, `-loa-*` | jade, slate, `#2F5E4E` |
| Ô câu đáp tiếng Trung (thường / đúng / sai vàng / mờ) | `ThoaiTrung-cau-*`, `-dung-*`, `-sai-*` | `#E4F0E9`, `#FFF6DF`, `#D4A64A` |
| Ô ba kiểu đáp (câu Việt + hình phân giọng) | `ThoaiTrung-ba-kieu-*` | `#F2B33D`, `#5B6BD6`, `#3E8C6A` |
| Nút "Bỏ qua" nhỏ góc khung thoại | `ThoaiTrung-*` | slate 6 % |
| Nói theo trong khung thoại (dùng lại `tt-mic`) | `ThoaiTrung-noi-*` | son |

## Thêm ở 2026-12-12.4 (trò Nghe thanh, V-363)
| Thành phần | Artboard | Token / màu |
|---|---|---|
| Ô thanh điệu (màu viện + hình viện + số thanh + âm tiết có dấu + đường cao độ) | `NgheThanh-*` | Rùa `#2E8C7A` · Sóng `#D9781E` · Chép `#C24A3A` · Thác `#4B4A8C` |
| Hình viện tròn (dấu thanh trong nước, 16–20) — dùng chung cho Lễ Bốn Chuông | `NgheThanh-*` | màu viện |
| Nút "Nghe lại" của trò (loa cam `mn-loa` trong viên kem) + trạng thái đang phát | `NgheThanh-vao-*`, `-phat-*` | kem `#C99D74` |
| Dải 8 chấm tiến độ lượt | `NgheThanh-*` | `#2E9E64`, `#C9BBA8`, son |

## Thêm ở 2026-12-12.5 (Lễ Bốn Chuông + viện, V-363)
| Thành phần | Artboard | Token / màu |
|---|---|---|
| Huy hiệu viện tròn (96 / 64 / 52 / 40 có vòng vàng; 30 / 28 / 18 viền trắng) | `LeBonChuong-huy-hieu` | màu viện, `gold` |
| Chuông viện nhỏ (chưa / đang / xong) + cụm 4 chuông dưới bản đồ nhỏ | `LeBonChuong-chuong-*` | kính sương, màu viện, `#2E9E64` |
| Ô viện (huy hiệu + châm ngôn + Chuông ngân + "Chọn viện này") | `LeBonChuong-goi-*` | màu viện nhạt, `jade` |
| Hàng điểm viện (huy hiệu 30 + thanh Vảy) + ô Trăm Lời Chào | `LeBonChuong-diem-*` | màu viện, `jade`, `gold` |
| Nhãn tên kèm huy hiệu 18 | `LeBonChuong-nhan-ten-ngang` | chữ trên cảnh |

## Thêm ở 2026-12-12.6 (Chợ quê gộp, V-335)
| Thành phần | Artboard | Token / màu |
|---|---|---|
| Tab sạp (hình 26 + tên sạp) trên quầy chợ mái ngói; dọc: hình trên chữ | `ChoQue-*` | như `.ch-tab` |
| Dòng sạp dưới tab (NPC + bán gì; dọc kèm ô xu) | `ChoQue-*` | chữ `#FBEBD6` / trắng trên gỗ |
| Dải "đã bán / 60" ở chân quầy | `ChoQue-ban-*` | `.ch-bar` ngọc |

## Thêm ở 2026-12-12.9 (Đặt tên đệ tử, V-364)

| Thành phần | Artboard | Token / màu |
|---|---|---|
| Ô nhập giấy (9 lát `nhan.png` qua `border-image`) + đếm "n/12" trong ô; vòng ngọc khi gõ, viền son khi lỗi | `DatTen-*` | chữ #5B3B26, đếm #A88B70 / `lacquer` |
| Dải lỗi giấy (9 lát `nhan.png`, cao 30) + chấm than tròn son | `DatTen-loi-*`, `-dai-*` | `lacquer` #A8322A |
| Nút "Gợi ý tên" = `nut-mo` + xúc xắc 17 | `DatTen-*` | chữ #5B3B26 |
| Viên "✎ Đổi tên" trên trang Thành tích (như viên "Thành tích") | `DatTen-so-ngang` | trắng, viền #E2C79F, bút son |

