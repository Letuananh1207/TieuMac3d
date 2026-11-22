# Phiếu: Lớp học HSK — chọn cấp / đăng ký, lộ trình, buổi học, bài kiểm tra, chứng chỉ
- Trạng thái: đã chốt (2026-11-22.19) — chờ áp (`/ui-apply`)
- Đợi bởi: kế hoạch `docs/tasks/2026-11-22-lop-hoc-hsk.md` phần C (C1–C5), V-20261122-206 / việc V-20261122-231
- Đã vẽ: 2026-11-22.19 (25 artboard `LopHoc-*`, ảnh `design/screens/LopHoc-*.png`; người dùng duyệt 2026-11-22)

## Dán vào canvas

**Màn / thành phần**: bảng giữa màn của **lớp học trên núi** (giảng đường tựa vách sau Truyền Tống Đài, concept
`design/concept/lop-hoc/a-giang-duong-tua-vach.png`, nội thất `design/concept/lop-hoc/trong-lop.png`). Mở khi nói chuyện với thầy **Mặc Ông**
trong lớp (thoại: "Đăng ký khoá học" · "Học buổi tiếp — <chủ đề>" · "Làm bài kiểm tra HSK n" · "Thi vượt cấp" · "Chơi nghe rồi tìm" · "Tạm biệt").
Năm màn: (1) chọn cấp / đăng ký, (2) lộ trình khoá, (3) đầu + cuối buổi học, (4) bài kiểm tra cuối cấp + kết quả, (5) chứng chỉ.

**Cần gì (mục đích)**: học từ vựng tiếng Trung **có lộ trình** theo cấp HSK — nguồn học chính duy nhất ngoài "từ gắn vật" (người dùng 2026-11-22).
- Khoá = một cấp HSK 1…6. **HSK 1, 2 có dữ liệu** (mỗi cấp 25 buổi, 152 từ — giáo trình `web/src/zones/tuVung/bai.ts`); **HSK 3–6 "Đang biên soạn"**.
- Mỗi buổi = một bài của giáo trình (6–7 từ), học trong **màn bài từ đang có** (trang từ: chữ to, pinyin, nghĩa, câu ví dụ, loa, Nói theo →
  câu nhanh). **Không giới hạn buổi / ngày.** Buổi mới học xong lần đầu: +10 Văn tiền.
- **Kiểm tra cuối cấp**: 30 câu rút từ toàn bộ từ của cấp, trộn các dạng câu R-TU-2; **đạt ≥ 24/30** → **chứng chỉ** + mở cấp sau + **+50 Văn tiền**.
  Chưa đạt → thi lại từ ngày hôm sau (giờ VN).
- **Thi vượt cấp**: làm ngay bài kiểm tra của một cấp mà không học buổi — đạt thì như học xong cấp đó (kể cả cấp còn khoá).
- Offline, không tài khoản; tiến độ lưu trên máy (khoá `lop-hoc.*`).

**Các trạng thái phải vẽ** (dọc 390 × 844 + ngang 844 × 390; máy tính 1280 × 720 có ô phím ở chỗ khác điện thoại):
1. **Chọn cấp / đăng ký**: cấp mở chưa đăng ký (nút "Đăng ký khoá học", "Thi vượt cấp") · cấp khoá (chưa có chứng chỉ cấp trước — đăng ký không
   được, thi vượt cấp được) · cấp "Đang biên soạn" · cấp đã có chứng chỉ · hộp xác nhận thi vượt cấp.
2. **Lộ trình**: 25 buổi (đã học / buổi kế / chưa mở), % tiến độ, ô "Bài kiểm tra cuối cấp" (khoá → mở khi học xong 25 buổi), nút học buổi kế.
3. **Buổi học**: chỉ phần đầu (tiêu đề "Buổi n / 25 · <chủ đề>", đường về lộ trình) và phần cuối (sau câu nhanh: "Hoàn thành buổi", thưởng,
   "Học tiếp", "Về lộ trình"). Thân trang từ = màn bài từ đang có.
4. **Bài kiểm tra**: câu hỏi (4 phương án), đếm "Câu n / 30", chuyển câu, nộp bài (xác nhận), dừng giữa chừng (xác nhận), **kết quả đạt / chưa đạt**
   (điểm, ngày thi lại, từ làm sai).
5. **Chứng chỉ**: giấy chứng nhận cổ trang — tên cấp, tên người học, ngày, chữ ký thầy, **ấn son chữ Việt**; xem lại ở đâu (đề xuất: tab cấp đã đạt
   trong chính bảng lớp học — người dùng quyết; khác: Túi đồ / treo ở Nhà của ta).

**Luật phải theo** (ý chính):
- R-HUD-5: bảng giữa màn dùng **khung bảng chung** (cỡ gốc 792 × 632 ngang / 464 × 826 dọc, co theo vùng an toàn — `web/src/ui/bang.css`).
- R-HUD-4: tiêu đề, tên nơi, ấn son, chữ trang trí **chỉ tiếng Việt**; chữ Hán chỉ ở nội dung học (từ của buổi, câu hỏi, từ làm sai).
- R-TU-2: dạng câu a `chu-nghia` · c `chu-pinyin` · d `nghia-chu` (b / e câu nghe đang tạm tắt). R-HANH-3: luồng màn bài từ. R-AM-5: loa. R-TU-3: Nói theo.
- R-TIEN-2: +10 buổi mới, +50 đạt kiểm tra. R-DIEU-9: ô phím nhỏ chung (`ui/phimNho.ts`) trên bản máy tính.
- Giao diện đồng bộ (người dùng): thành phần cùng loại dùng lại component có sẵn; **không** dải viên thuốc trắng đỉnh màn.

**Chuỗi**: có sẵn — tên bài (chủ đề tiếng Việt) trong `bai.ts`, "Nói theo", "Câu ví dụ", "‹ Quay lại". Mới cần đặt — xem `design/l10n/vi.arb`
khoá `course*` (tiêu đề dải, nút, dòng phụ, hộp xác nhận, kết quả, chứng chỉ).

**Dùng lại được**: khung **Sổ từ / túi đồ** "Giấy + son" (`web/src/ui/bag.css` `.bg-book` `.bg-paper` `.bg-tabs` `.bg-close`, `tuVat.css` `.st-dai`,
`soTu.css` `.st-tai`) — cột tab bên phải đổi thành **HSK 1…6**; nút son / nút giấy kiểu Cửa hàng (`cuaHang.css` `.ch-buy` `.ch-cancel`), hộp xác nhận
(`.ch-confirm`), dòng biểu tượng (`.ch-row`), ô giấy (`.bg-cell`), chip cấp (`.tv-cap.cap-1/2`), loa (`.tv-nghe`), trang từ Sổ từ (`.st-tp-*`).

**App đang có**: màn bài từ Flutter `app/lib/lesson/word_lesson_screen.dart` (tạm khung "Thẻ học bộ thủ"), khung câu hỏi `review_parts.dart`,
bộ dựng câu `web/src/zones/tuVung/cauHoi.ts`. Chưa có màn nào của lớp học; lớp trên núi chưa dựng (phần B).

**Dọn chuỗi cũ (từ phần D, việc của phiên thiết kế)**: `design/l10n/vi.arb` còn `studyGuide*`, `daily*`, `library*`, `book*`, `review*`,
`scrollTile*`, cuộn "Đọc sách / Từ đã học / Nhiệm vụ hôm nay"; dòng gợi ý Tạp hoá `shopPoorHint` đổi tạm "Học bài mới +10 · …" cần chốt lại.
Đã xoá khi chốt (2026-11-22.19): 146 khoá; `bagBooksEmpty` đổi cho tab Sách giữ chứng chỉ. `shopPoorHint` chưa đổi (ngoài phiếu).

## Thiết kế đã chốt — tóm tắt

- Khung: **sổ Giấy + son** của Sổ từ / túi đồ (khung bảng chung R-HUD-5), dải son trên đầu, nút đóng son góc, **cột tab HSK 1…6** mép phải
  (tab chọn = nền son; nhãn phụ "Chưa học / Đang học / Đã đạt / Khoá / Đang soạn"; đã đạt có dấu son ✓; khoá có ổ khoá; đang soạn mờ).
  Tab = chọn cấp → không cần màn danh sách riêng. Buổi học, bài kiểm tra, kết quả: cùng sổ nhưng **không cột tab**.
- Mặc Ông hiện bằng ảnh tròn cắt từ concept nội thất + bóng lời (giấy `paper-2`), trên mọi màn cần lời thầy.
- Nền giữ chỗ: ảnh concept nội thất lớp (sẽ là cảnh 3D thật).
- Chi tiết số đo: `design/docs/screen_specs.md` mục "Lớp học HSK".

## Người dùng trả lời khi duyệt (2026-11-22)
1. Khung sổ như Sổ từ — đồng ý. 2. Buổi học dùng trang từ Sổ từ — đồng ý. 3. Bài kiểm tra **chỉ chấm khi nộp**.
4. Chứng chỉ xem lại ở **cả ba nơi**: tab cấp trong lớp + **Túi đồ (tab Sách)** + **treo vách ở gian trong Nhà của ta** (vẽ thêm `LopHoc-tui-do-doc`,
   `LopHoc-treo-nha-doc`). 5. Tên lớp **"Học Đường"**; tên người học = tên nhân vật người chơi (biến). 6. Ô kiểm tra khoá tới khi xong 25 buổi, thi sớm
   bằng "Thi vượt cấp" — đồng ý.
