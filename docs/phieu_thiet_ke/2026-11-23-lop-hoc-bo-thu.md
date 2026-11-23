# Phiếu: Lớp học — khoá Bộ thủ + chọn khoá Bộ thủ · HSK 1…9 (màn lớp học + bảng đen buổi giảng)
- Trạng thái: đã áp (2026-11-24.1) — V-261 B5, ảnh so `docs/tasks/anh/V261B-*.png`
- Đã vẽ: 2026-11-24.1 — 16 artboard `LopBoThu-*`; cột 8 ô (HSK 7–9 gộp), ô thưởng thứ ba "Treo ở Nhà của ta"
- Đợi bởi: kế hoạch `docs/tasks/2026-11-23-hoc-theo-vung.md` phần **B** (B5 — giao diện; B1–B4 logic + dữ liệu làm trước được) và phần **E**
  (đã làm: bỏ khoá cấp — V-261); việc V-20261123-261

## Dán vào canvas

**Màn / thành phần**: mở rộng **màn lớp học** ở Học Đường (bảng giữa màn "Giấy + son", thiết kế 2026-11-22.19 — mục "Lớp học HSK" của
`design/docs/screen_specs.md`, artboard `LopHoc-*`) và **bảng đen buổi giảng** (thiết kế 2026-11-22.25 — mục "Buổi giảng", artboard
`BuoiGiang-*`) cho **khoá Bộ thủ** mới, và cho cột chọn khoá có đủ **Bộ thủ + HSK 1 … HSK 9**. Không màn mới hoàn toàn: dùng lại khung, tab, lộ trình,
hộp xác nhận, giấy chứng nhận, bảng đen của lớp HSK — chỉ vẽ phần khác.

**Cần gì (mục đích)** — người dùng 2026-11-23: Khởi Nguyên Trấn dạy **đủ 214 bộ thủ** (khoá ở Học Đường, thầy Mặc Ông, theo buổi + kiểm tra như lớp
HSK hiện có); Học Đường **dạy đủ mọi cấp** (Bộ thủ + HSK 1–9, có buổi giảng); **không khoá gì** (cấp nào / khoá nào cũng đăng ký được ngay).
- Khoá **Bộ thủ**: 214 bộ Khang Hi, **~36 buổi × 6 bộ** theo **độ thường gặp** (gom theo nghĩa: người, nước, cây, tay…), bài kiểm tra **30 câu**, đạt
  ≥ 24 → **"Chứng chỉ Bộ thủ"** + 50 Văn tiền (như HSK). Buổi mới học xong lần đầu +10.
- Mỗi bộ thủ có: **dạng gốc** (Khang Hi, vd. 水) + **biến thể** khi đứng trong chữ (氵, 扌, 亻, 忄, 讠, 钅, 饣, 纟…; giản thể như nội dung HSK) · **tên Hán
  Việt** (vd. "Thuỷ") · **nghĩa Việt** ("nước") · tên gọi Trung để đọc (vd. 三点水 sān diǎn shuǐ) · số nét · **2–3 chữ ví dụ** lấy từ từ HSK 1–2 (vd. 河,
  汉, 没) kèm pinyin + nghĩa. Bộ tượng hình có thể kèm dải "Từ hình đến chữ" (SVG nét — 50 bộ cũ có sẵn trong git) nếu thiết kế cần.
- Cột chọn khoá: **11 ô** (Bộ thủ, HSK 1, 2, 3, 4, 5, 6, 7, 8, 9 — hoặc gộp 7–9 thành một ô nếu chuẩn HSK 3.0 ghép "7–9" — thiết kế chọn; cấp chưa có
  dữ liệu = "Đang soạn"). Cột tab hiện chỉ có 6 ô (HSK 1…6) — 10–11 ô không vừa chiều cao bảng dọc / ngang theo cỡ tab cũ.

**Các trạng thái phải vẽ** (dọc 390 × 844 + ngang 844 × 390; máy tính 1280 × 720 khi ô phím khác):
1. **Cột chọn khoá** đủ Bộ thủ + HSK 1…9 (dọc + ngang): ô "Bộ thủ" đứng đầu (cách gọi, màu riêng khác các ô HSK), nhãn phụ `Chưa học` · `Đang học` ·
   `Đã đạt` (✓ son) · `Đang soạn` (mờ) — **không còn trạng thái "Khoá"** (E, V-261). Cách cuộn / thu gọn khi 10–11 ô không vừa (cuộn dọc, hai cột,
   gộp nhóm Sơ / Trung / Cao cấp…) — thiết kế chọn.
2. **Chọn khoá Bộ thủ / đăng ký** (dọc + ngang): lời thầy, "Khoá Bộ thủ" + 4 dòng thông tin (36 buổi · 214 bộ · kiểm tra 30 câu đạt 24 · không giới hạn
   buổi / ngày), ô thưởng khi đạt, nút "Đăng ký khoá học" + "Thi ngay".
3. **Lộ trình Bộ thủ** 36 buổi (dọc + ngang): lưới 36 ô (lưới HSK là 25 ô 5 × 5 — 36 ô cần bố cục khác, vd. 6 × 6 dọc; ngang 18 + 18), ô đã học / buổi kế /
   chưa mở, ô "Bài kiểm tra cuối khoá", thẻ "Buổi kế" (chip **bộ thủ** thay chip từ: dạng gốc + biến thể + tên Hán Việt).
4. **Bảng đen buổi giảng bộ thủ** (dọc + ngang, như `BuoiGiang-giang-*`): một bộ trên bảng — dạng gốc to + biến thể + tên Hán Việt + nghĩa + tên gọi
   Trung (pinyin) + số nét + 2–3 chữ ví dụ (chữ ví dụ có bộ được tô / gạch chân phấn vàng chỗ bộ thủ nếu làm được, kèm pinyin + nghĩa); góc trên phải:
   các bộ đã giảng mờ. Trạng thái: đang giảng · **câu hỏi xen** dạng bộ thủ (4 ô phấn) · đúng / sai (thầy viết dòng "<bộ> <Hán Việt> = <nghĩa>") ·
   **hết buổi** ("Hết buổi n · <chủ đề>", các bộ mới, +10, "Học tiếp buổi n+1?").
5. **Bài kiểm tra Bộ thủ trên bảng** (dọc + ngang, như `BuoiGiang-kiem-tra-*`): "Kiểm tra Bộ thủ" + "Câu i / 30" — đề theo 5 dạng mới (dưới); kết quả
   đạt / chưa đạt như HSK.
6. **Chứng chỉ Bộ thủ** (dọc + ngang): giấy chứng nhận như HSK, dòng cấp = "Bộ thủ · Nhập môn" (hoặc tên thiết kế đặt), số liệu "214 bộ thủ · 36 buổi ·
   điểm kiểm tra n / 30"; ô trong Túi đồ tab Sách + đồ treo gian trong "Chứng chỉ Bộ thủ" (như `chung-chi-n`).
7. **Ô thưởng khi đạt** (chọn khoá + kết quả, cả HSK lẫn Bộ thủ): ô thứ ba cũ "Mở HSK n+1" **đã bỏ** ở E (chứng chỉ không còn mở cấp) — app tạm chỉ hiện
   2 ô (chứng chỉ · +50). Cần thiết kế lại hàng ô thưởng (2 ô, hoặc ô thứ ba mới — vd. "Treo ở Nhà của ta").

**Dạng câu bộ thủ** (kế hoạch B2 — sẽ thêm vào R-TU-2, chưa vào sổ): bộ → nghĩa · bộ → tên Hán Việt · nghĩa → bộ · "Chữ 河 có bộ nào?" · nghe tên bộ → bộ.
Câu hỏi xen trong buổi dùng 2 dạng (bộ → nghĩa / nghĩa → bộ) xen kẽ như HSK.

**Luật phải theo** (chép nguyên văn từ sổ `docs/testing/quy_tac/LOP.md`, `HUD.md`; R-LOP-2/3/5/8 sẽ sửa thêm cho khoá Bộ thủ ở B3–B4):
- R-LOP-2 (đã sửa V-261): "**Khoá học theo cấp + thoại Mặc Ông**: mỗi khoá = **một cấp HSK** (HSK 1 … HSK 6). Cấp có bài: HSK 1, HSK 2; HSK 3–6 **"Đang
  biên soạn"** (không đăng ký, không thi — có bài thì mở như cấp khác). **Không khoá cấp** (người dùng 2026-11-23, V-261 — bỏ "HSK n+1 mở khi có chứng chỉ
  HSK n"): mọi cấp có bài **đăng ký được ngay**, không theo thứ tự, không cần chứng chỉ cấp dưới; đăng ký nhiều cấp cùng lúc được. **Đăng ký** cấp → vào
  lộ trình của cấp (đăng ký rồi không đăng ký lại; cấp đã có chứng chỉ không cần đăng ký). Mọi cấp có bài chưa có chứng chỉ **thi ngay** được (R-LOP-4).
  Lựa chọn của Mặc Ông theo tiến độ (ngoài "Tạm biệt" luôn có; "Chơi nghe rồi tìm" bỏ — V-250): có cấp có bài chưa đăng ký, chưa có chứng chỉ →
  **"Đăng ký khoá học"** · khoá đang học (cấp nhỏ nhất đã đăng ký, chưa có chứng chỉ) còn buổi → **"Vào lớp — Buổi n · <chủ đề>"** (V-243) · khoá đó học
  đủ buổi → **"Làm bài kiểm tra HSK n"** (chưa tới ngày thi lại → câu thầy hẹn mai, không có lựa chọn này) · còn cấp có bài chưa có chứng chỉ → **"Thi
  ngay"** (tên cũ "Thi vượt cấp"). **Màn lớp học** (thiết kế 2026-11-22.19): sổ "Giấy + son" của Sổ từ (khung bảng chung R-HUD-5), **cột tab HSK 1…6** mép
  phải = chỗ chọn cấp (nhãn phụ Chưa học · Đang học · Đã đạt · Đang soạn — không còn "Khoá"); "Đăng ký khoá học" → trang **chọn cấp** của cấp chưa đăng
  ký nhỏ nhất (nút "Đăng ký khoá học" + "Thi ngay"; Đang biên soạn: không nút); đăng ký xong → **lộ trình**. …" (phần còn lại: vào lớp / đóng màn —
  không đổi)
- R-LOP-3 (trích): "Học **theo thứ tự**: chỉ mở được **buổi kế** (buổi chưa học đầu tiên của cấp) hoặc **buổi đã học** (xem lại, không thưởng) … **Lộ
  trình** của cấp: lưới 25 ô buổi — đã học (dấu ngọc ✓) · **buổi kế** (viền son, "Học tiếp") · chưa mở (mờ, ổ khoá); thẻ "Buổi kế" (chủ đề, chip từ,
  "Học buổi n") … **Không giới hạn số buổi mỗi ngày**; không lịch ôn."
- R-LOP-4 (trích): "**30 câu** … **Đạt khi đúng ≥ 24 / 30.** … **"Thi ngay"** — làm ngay, không cần đăng ký / học đủ buổi … **Làm ngồi tại án, đề viết
  trên bảng đen** … **Chỉ chấm khi nộp** …"
- R-LOP-5 (trích): "đạt bài kiểm tra HSK n → **"Chứng chỉ HSK n"** (chữ Việt — R-HUD-4) lưu ngày đạt + điểm; **không mở cấp nào** … thưởng **+50 Văn tiền**
  một lần … **Xem lại ở ba chỗ**: (a) tab cấp đã đạt … (b) Túi đồ · tab Sách … (c) đồ trang trí gian trong …"
- R-LOP-8 (trích): "**không bong bóng thoại, không thẻ / bảng nổi** — mọi chữ … **viết trên bảng đen 3D** (4,6 × 3,1 m); thầy **giảng bằng tiếng nói** …
  **Câu hỏi** sau từ 2, 4, 6 (≤ 3 câu / buổi) …"
- R-HUD-4: "**Chỉ tiếng Việt trên biển, tên và chữ trang trí** … Chữ Hán chỉ xuất hiện ở **nội dung học** …" — bộ thủ là **nội dung học** (chữ Hán trên
  bảng / thẻ / chip được); nhãn tab, tiêu đề khoá, giấy chứng nhận, ấn son chỉ tiếng Việt ("Bộ thủ", không "部首").
- R-HUD-5: khung bảng chung 792 × 632 / 464 × 826.

**Chuỗi có sẵn**: khoá `course*` (màn lớp, 93 khoá), `lecture*` + `board*` (buổi giảng, 45 khoá) trong `l10n/vi.arb`. **Chuỗi mới cần đặt**: tên khoá
"Bộ thủ" + nhãn bậc, dòng thông tin khoá bộ thủ, nhãn bảng đen ("Dạng gốc", "Biến thể", "Hán Việt", "Chữ ví dụ", "Số nét"…), đề 5 dạng câu bộ thủ, dòng
cấp + số liệu trên giấy chứng nhận Bộ thủ, ô thưởng thứ ba (nếu có), cách gọi cột khi cuộn.

**Dùng lại được**: khung sổ "Giấy + son" + cột tab Sổ từ (`bag.css`, `tuVat.css` `.st-dai`, `soTu.css`), tab `.lh-tab`, ô buổi `.lh-o-*`, ô kiểm tra
`.lh-o-thi`, thẻ "Buổi kế" `.lh-ke`, hộp xác nhận `.ch-confirm`, giấy chứng nhận `.lh-gcn`, chứng chỉ mini `.lh-mini`, bảng đen buổi giảng (bố cục
356 × 240, màu phấn), HUD buổi giảng (nút tròn trắng 52 + nhãn viên thuốc), ô phím `ui/phimNho.ts` — `design/docs/components.md`, token hiện có. Thiết
kế cũ **"Thẻ học bộ thủ"** (mục 2026-11-13.9, artboard `TheBoThu-*` — màn Flutter đã gỡ) có bố cục bộ thủ (dạng chính 120 + "dạng đủ", tên "thuỷ — nước",
dải "Từ hình đến chữ", bảng "Chữ có bộ này") — tham khảo cho bảng đen.

**Gợi ý (không bắt buộc)**: ô "Bộ thủ" đầu cột màu ngọc / vàng riêng (khác viền ngọc HSK 1, son HSK 2); cột tab cuộn dọc giữ ô đang chọn trong tầm mắt;
bảng đen bộ thủ: trái = dạng gốc 60 + biến thể (nhỏ hơn, có nhãn "khi đứng trong chữ"), phải = tên Hán Việt + nghĩa + tên gọi Trung, dưới vạch = 2–3 chữ
ví dụ (Hán 22 + pinyin + nghĩa) với phần bộ tô vàng.

**App đang có**: màn lớp `web/src/ui/lopHocPanel.ts` + `ui/lopHocTrang.ts` (tab HSK 1…6, chọn cấp, lộ trình 25 ô, chứng chỉ), hộp `ui/lopHocHoc.ts`;
bảng đen `web/src/ui/bangDen.ts` + kịch bản `zones/lopHocGiang.ts`, ghép `web/src/buoiGiang.ts`; luật `zones/lopHoc.ts` ↔ `app/lib/journey/course.dart`.
Ảnh hiện có: `design/screens/LopHoc-*.png`, `design/screens/BuoiGiang-*.png`. Chưa có dữ liệu bộ thủ (B1 — `web/src/zones/boThu/` sẽ có).
