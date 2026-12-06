# Mặc Ông chỉ dạy kiến thức cơ bản + bộ thủ (V-333)
- Yêu cầu: "Hãy sửa lại Mặc Ông chỉ dạy kiến thức cơ bản và bộ thủ, ngoài ra cơ chế học hãy tạm để sau để tôi quyết… Tất cả
  mọi nơi đều dạy theo giáo trình." (người dùng 2026-12-05)
- Bối cảnh: từ nay **mỗi vùng một thầy chính + kiến trúc dạy** cấp HSK của vùng theo giáo trình (Long Cung = Long Vương, HSK 4,
  《新HSK教程4》 — concept đang soạn ở V-332). Học Đường trấn (Mặc Ông) thôi dạy HSK.
- Loại: sửa hành vi + giao diện (bớt) + dữ liệu (nội dung "cơ bản" chưa có) · Cỡ: vừa · Trạng thái: **đang làm** — phần code xong (nhánh `viec/mac-ong`); còn nhiệm vụ 6 chờ thiết kế, 7 chờ người dùng
- Ngoài phạm vi (người dùng quyết sau): **cơ chế học của thầy vùng** (buổi học / kiểm tra / chứng chỉ ở vùng), cơ chế học của khoá
  "kiến thức cơ bản". Kế hoạch này **không thiết kế** các cơ chế đó.

## Hiện trạng (đã dò)

- Mặc Ông (`su-phu`, hiên Học Đường) mở **màn lớp** HTML (`web/src/ui/lopHocPanel.ts`) với **cột tab 8 khoá** `CAP_KHOA =
  [Bộ thủ(0), 1…6, 7]` (`web/src/zones/lopHoc.ts`; gốc Dart `courseLevels` ở `app/lib/journey/course.dart`). Có bài: Bộ thủ
  (36 buổi, `zones/boThu/`), HSK 1 (bài 01–25), HSK 2 (bài 26–50); HSK 3–9 "Đang biên soạn". Thoại `zones/lopHocThoai.ts`
  (`teacherDialog`): Đăng ký khoá học · Vào lớp — Buổi n · Làm bài kiểm tra · Thi ngay · Tạm biệt.
- Màn lớp là **HTML trong web**, không có màn Flutter riêng; Flutter chỉ giữ luật gốc + lưu (`course.dart`, `progress_store.dart`
  khoá `lop-hoc.dang-ky`, `lop-hoc.thi`; buổi đã học = `tu-vung.bai`) và cầu nối `courseAct` (`app/lib/scene/course_event.dart`
  ↔ `web/src/bridge/courseBridge.ts`).
- Tuyến nhiệm vụ (`web/src/zones/nhiemVu/chuong.ts`): chương HSK 1 / HSK 2 có bước `dang-ky` · `hoc-buoi` · `thi` cấp 1 / 2 —
  hôm nay làm ở Mặc Ông. Bước chỉ thành "Sắp có" khi khoá **không có bài** (`trangThai.ts` `coKhoa` = `coBai`).
- **"Kiến thức cơ bản" trong dữ liệu hiện có:**

  | Mảng | Có sẵn? | Ở đâu |
  |---|---|---|
  | Bộ thủ (214 bộ, 36 buổi, kiểm tra, chứng chỉ) | **có đủ** | `web/src/zones/boThu/`, R-LOP-3/4/5/8 |
  | Pinyin / thanh điệu | **chỉ công cụ**, không có bài | `zones/tuVung/thanh.ts` (tách âm tiết + thanh, dùng cho câu hỏi c); âm Trung từng từ (R-AM-5) |
  | Thanh mẫu · vận mẫu · biến điệu (不 / 一 / 3-3) | **chưa có** | — |
  | Nét bút cơ bản, quy tắc bút thuận | **chưa có**; R-TU-1 (2026-11-17) còn ghi "không học bộ thủ / tập viết" | — |
  | Cấu tạo chữ (tượng hình, chỉ sự, hội ý, hình thanh) | **chưa có** (chỉ có "chữ ví dụ có bộ" trong buổi Bộ thủ) | — |
  | Số đếm, chào hỏi… | nằm trong **HSK 1** (bài 01–25), không phải khoá riêng | `zones/sach/hsk30-1.ts`, bài `zones/tuVung/bai.ts` |

  → Ngoài Bộ thủ, nội dung "cơ bản" **phải soạn mới**; danh mục chờ người dùng quyết (câu 1). Kế hoạch này chỉ dọn chỗ.

## Phạm vi

**Sẽ sửa**
- `docs/testing/quy_tac/LOP.md` — R-LOP-1, 2, 4, 5, 6 + thêm R-LOP-10 (khoá HSK rời Học Đường); sổ trước, `/dong-bo-quy-tac`.
- `docs/testing/quy_tac/NHIEM.md` — R-NHIEM-4 (bước khoá HSK chưa có thầy dạy = Sắp có).
- `docs/testing/quy_tac/TU.md` — R-TU-1 chỉ khi câu 1 chốt có nét bút / pinyin (ghi lại phạm vi "không tập viết").
- `web/src/zones/lopHoc.ts` — thêm `KHOA_HOC_DUONG` (khoá Mặc Ông dạy: `[KHOA_BO_THU]`, sau thêm khoá cơ bản) + hàm lọc
  `khoaHocDuong(views)`; **giữ** `CAP_KHOA`, luật đăng ký / buổi / thi / lưu cho mọi cấp (thầy vùng dùng lại).
- `web/src/zones/lopHocThoai.ts` — `teacherDialog` chỉ xét khoá Học Đường; lời chào mới; câu chuyển lời cho người có tiến độ HSK.
- `web/src/zones/lopHocView.ts` — `capMoDau` / tab chỉ trong khoá Học Đường.
- `web/src/ui/lopHocPanel.ts` (+ `lopHocTrang.ts` nếu `tabCap` cần) — cột tab chỉ hiện khoá Học Đường (xem câu 3).
- `web/src/lopHoc.ts` — ghép: truyền view đã lọc vào thoại / màn; "Thi ngay" chỉ khoá Học Đường.
- `web/src/zones/nhiemVu/trangThai.ts` (+ nơi dựng `TienDo.khoa`) — `coBai` → "có bài **và có nơi dạy**"; bước HSK đã xong theo
  tiến độ cũ vẫn xong.
- Test: `zones/lopHocThoai.test.ts`, `zones/lopHocView.test.ts`, `zones/lopHoc.test.ts`, `zones/nhiemVu/*.test.ts`, `hocDuong.test.ts`.
- `.claude/skills/lead/SKILL.md` — dòng Bản đồ "lớp học HSK, Học Đường…" ghi Mặc Ông = Bộ thủ (+ cơ bản), HSK = thầy vùng.

**Cần kiểm tra** (dùng phần sẽ sửa, có thể không phải đổi)
- `app/lib/journey/course.dart`, `app/lib/scene/course_event.dart`, `web/src/bridge/courseBridge.ts` — luật gốc **không đổi**
  (vẫn nhận mọi cấp có bài); chỉ xác nhận không có chỗ Flutter tự mở màn HSK. `app/test/rules/lop_hoc_test.dart` vẫn xanh.
- `web/src/ui/bagPanel.ts` (Túi đồ · Sách: chứng chỉ HSK cũ vẫn hiện, "Xem" giấy), `zones/decor*.ts` (đồ treo `chung-chi-1/2` giữ).
- `web/src/buoiGiang*.ts`, `zones/lopHocBuoi.ts`, `zones/lopHocGiang.ts`, `zones/bangGiang*.ts`, `ui/bangDen.ts` — buổi giảng
  HSK không còn lối vào từ Mặc Ông; code giữ cho thầy vùng (không xoá).
- `web/src/zones/walletRules.ts` `courseTrialAct`, `bridge/browserStore.ts` — ví thử giữ dữ liệu HSK.
- `web/src/nhiemVu.ts`, `nhiemVuHud.ts` — khung nhiệm vụ góc màn với bước HSK "Sắp có".
- `web/src/designPreview.ts` / `buoiGiangPreview.ts` — Canvas 3D `?dang=…` buổi HSK còn mở được để soát.

**Không đụng**
- Dữ liệu + tiến độ HSK: `lop-hoc.*`, `tu-vung.bai`, chứng chỉ, Sổ từ, `zones/sach/hsk30-*.ts`, bài 01–50 — **không xoá, không
  chuyển** (thầy vùng sau đọc lại). Việc thay bài HSK 1/2 bằng giáo trình thật ("mọi nơi dạy theo giáo trình") để sau, cùng cơ chế
  thầy vùng.
- Mục tiêu HSK + tuyến chương với Mặc Ông (R-NHIEM-1/2): Mặc Ông **vẫn** giao chương / nhận báo, vẫn "Đổi mục tiêu học".
- Cảnh Học Đường 3D, chỗ đứng Mặc Ông, vào lớp / ra sân (R-LOP-9), buổi giảng Bộ thủ (R-LOP-8) — giữ nguyên.
- Long Vương / Long Cung (V-332), trò Long Cung `zones/giaoTrinh/hskK4.ts` (R-TRO-2).

## Người dùng duyệt 2026-12-05 — quyết định

1. "Kiến thức cơ bản" = khoá **Nhập môn** đứng trước Bộ thủ (pinyin: thanh mẫu, vận mẫu, 4 thanh, biến điệu · nét bút / bút thuận
   nhận biết · cấu tạo chữ). Nội dung bài + cách học **chưa làm** (chờ người dùng) — khoá hiện "Đang biên soạn".
2. **Ẩn ngay hết HSK** khỏi Mặc Ông (phương án A): tiến độ / chứng chỉ giữ nguyên, bước nhiệm vụ HSK chưa làm → "Sắp có", Mặc Ông
   nói một câu chuyển lời (thầy vùng dạy theo giáo trình).
3. Màn lớp: ẩn ô HSK khỏi cột tab; soạn phiếu `/ui-apply phieu` cho cột mới Nhập môn + Bộ thủ (không dựng tạm giao diện mới).
4. Chứng chỉ cũ giữ "Thầy dạy Mặc Ông".

Ghi khi làm: ô Nhập môn dùng nguyên ô tab cũ (nhãn "Đang soạn", trang "Đang biên soạn" có sẵn) — cột mới chờ phiếu. Giấy HSK cũ mở từ
Túi đồ hiện thêm **tab tạm** của cấp đó cuối cột (không nút lộ trình / đăng ký). Câu chuyển lời thay câu chào xoay vòng của thoại gọn
(`DialogLine.giu`); Mặc Ông đang có việc nhiệm vụ thì lời việc mở đầu như cũ. Tên "Nhập môn" trùng chữ bậc của Bộ thủ ("Bộ thủ ·
Nhập môn" trên giấy) — giữ, phiếu thiết kế xem lại. Ảnh: `docs/tasks/anh/V333-*.jpg`.

## Giả định / cần quyết định (đã hỏi — trả lời ở trên)

1. **"Kiến thức cơ bản" gồm những gì?** Hiện chỉ có Bộ thủ; phần còn lại chưa có dữ liệu. Đề xuất: một khoá **"Nhập môn"**
   đứng trước Bộ thủ gồm (a) **pinyin**: thanh mẫu, vận mẫu, 4 thanh + thanh nhẹ, biến điệu 不 / 一 / hai thanh 3; (b) **nét bút**
   cơ bản + quy tắc bút thuận — **chỉ nhận biết**, không tập viết (giữ tinh thần R-TU-1); (c) **cấu tạo chữ** (tượng hình · chỉ sự
   · hội ý · hình thanh). Nguồn: phần nhập môn của giáo trình HSK 1 (theo "mọi nơi dạy theo giáo trình"). Cách học (buổi giảng như
   Bộ thủ hay khác) → người dùng quyết sau; trước mắt chỉ chốt **danh mục**.
2. **Khoảng trống HSK 1–2**: Thung Trúc (HSK 1–2) **chưa có thầy vùng**; ẩn HSK khỏi Mặc Ông là hết chỗ học HSK 1–2. Đề xuất
   **A — ẩn ngay** (đúng lời người dùng): tiến độ / chứng chỉ giữ nguyên; bước nhiệm vụ đăng ký / học buổi / thi HSK chưa xong →
   "Sắp có" tới khi thầy vùng có; người đang học dở được Mặc Ông báo một câu ("Khoá HSK nay do thầy mỗi vùng dạy theo giáo trình;
   buổi cháu đã học lão vẫn ghi đủ."). Phương án B: giữ HSK 1–2 ở Mặc Ông tới khi thầy Thung Trúc ra đời.
3. **Màn lớp còn 1–2 khoá**: cột tab 8 ô thành 1 ô (Bộ thủ) — 2 ô khi có Nhập môn. Đề xuất: **bước này chỉ ẩn ô HSK** (bớt mục
   khỏi thành phần đã có, không dựng mới); soạn phiếu **`/ui-apply phieu` "màn lớp Mặc Ông — Nhập môn + Bộ thủ"** để canvas vẽ
   lại cột tab 2 ô + trang khoá Nhập môn — nhiệm vụ đó **chờ thiết kế** và chờ câu 1.
4. **Chứng chỉ HSK đã có** ghi "Học Đường Khởi Nguyên Trấn · Thầy dạy Mặc Ông": đề xuất **giữ nguyên** chứng chỉ cũ (không mất,
   R-LOP-5); chứng chỉ HSK cấp về sau ghi thầy vùng — quyết cùng cơ chế thầy vùng.

## Luật đề xuất (ghi sổ khi được duyệt — nguyên văn dòng mới / đoạn thay)

- **R-LOP-1** — thay câu thầy: "Thầy là **Mặc Ông** (`su-phu`) … dạy **kiến thức cơ bản + Bộ thủ** (người dùng 2026-12-05,
  V-333); khoá HSK do **thầy chính của từng vùng** dạy theo giáo trình (R-LOP-10)."
- **R-LOP-2** — mở đầu thay bằng: "**Khoá ở Học Đường** (V-333): **Bộ thủ** (214 bộ — R-LOP-3; mã 0) [+ **Nhập môn** khi có nội
  dung — chờ người dùng]. Khoá **HSK 1 … 6, HSK 7–9** không còn ở Mặc Ông (R-LOP-10). Cột tab màn lớp chỉ hiện khoá Học Đường."
  Phần thoại: lựa chọn "Đăng ký khoá học" / "Vào lớp — Buổi n" / "Làm bài kiểm tra Bộ thủ" / "Thi ngay" **chỉ xét khoá Học
  Đường**; ví dụ thay: "Người mới: 'Đăng ký khoá học' · 'Thi ngay' · 'Tạm biệt' → trang khoá Bộ thủ. Có chứng chỉ Bộ thủ → chỉ
  còn 'Tạm biệt' (+ 'Hỏi chuyện')."
- **R-LOP-4** — "Thi ngay" ở Học Đường: "chỉ khoá Học Đường có bài (hôm nay: Bộ thủ)".
- **R-LOP-5** — thêm: "Chứng chỉ HSK đã đạt ở Học Đường trước V-333 **giữ nguyên** (giấy, Túi đồ, đồ treo)."
- **R-LOP-6** — thêm: "Tiến độ HSK (đăng ký, buổi đã học, thi) **giữ nguyên trên máy** sau V-333 — thầy vùng đọc lại, không học lại."
- **R-LOP-10 (mới)** | **Khoá HSK rời Học Đường** (người dùng 2026-12-05, V-333): mỗi vùng có **thầy chính** dạy cấp HSK của
  vùng **theo giáo trình** (Long Cung = Long Vương, HSK 4 — 《新HSK教程4》); cơ chế học ở vùng **chờ người dùng quyết**. Tới khi
  vùng có thầy: khoá HSK cấp đó **không học được ở đâu**; dữ liệu + tiến độ + chứng chỉ giữ nguyên. Mặc Ông, khi người học có
  tiến độ HSK, nói một câu chuyển lời (không lựa chọn mới). | Đã học HSK 1 buổi 1–7 → nói với Mặc Ông: chỉ khoá Bộ thủ + câu
  chuyển lời; Sổ từ vẫn đủ từ bài 01–07; Túi đồ vẫn chứng chỉ HSK 2 nếu đã đạt. | chờ | — |
- **R-NHIEM-4** — thêm vào danh sách Sắp có: "bước đăng ký / học buổi / kiểm tra **khoá HSK chưa có thầy vùng dạy** (R-LOP-10)
  — trừ bước đã xong theo tiến độ cũ (vẫn xong)". Ví dụ hôm nay: "khoá HSK 1–9 Sắp có (chưa thầy vùng)".

## Nhiệm vụ

- [x] 0. **Hỏi người dùng 4 câu trên**, ghi trả lời vào mục "Giả định". (xong khi có trả lời)
- [x] 1. (sổ đã sửa — **chưa chép online**: R-LOP-1, 2, 4, 5, 6, 10, R-NHIEM-4) **Sổ luật**: sửa R-LOP-1/2/4/5/6, thêm R-LOP-10, sửa R-NHIEM-4 (+ R-TU-1 nếu câu 1 cần) → `/dong-bo-quy-tac` (phiên chính
  chép một lượt sau gộp). (`docs/testing/quy_tac/{LOP,NHIEM,TU}.md` · tài liệu · xong khi `rule_trace --pending` sạch)
- [x] 2. **Lọc khoá Học Đường** (dữ liệu / luật thuần): `KHOA_HOC_DUONG`, `khoaHocDuong(views)`; `capMoDau` chỉ trong danh sách
  đó. (`web/src/zones/lopHoc.ts`, `lopHocView.ts` · zones · test `lopHoc.test.ts` / `lopHocView.test.ts`: views lọc chỉ còn cấp 0;
  luật `dangKy` / `hocBuoi` / `nopThi` cấp 1–2 vẫn chạy · xong khi vitest xanh)
- [x] 3. **Thoại Mặc Ông**: `teacherDialog` nhận view đã lọc; lời chào mới không nhắc "từng cấp HSK"; câu chuyển lời khi có tiến
  độ HSK (chuỗi mới: "Khoá HSK nay do thầy mỗi vùng dạy theo giáo trình; buổi cháu đã học lão vẫn ghi đủ."; khi xong Bộ thủ:
  "Bộ thủ cháu nắm chắc rồi. Chữ ở mỗi vùng đã có thầy vùng ấy dạy."). (`zones/lopHocThoai.ts` · zones · test
  `lopHocThoai.test.ts`: người có HSK 1 dở → không có "Vào lớp — Buổi n · <HSK>"; có câu chuyển lời · xong khi xanh)
- [x] 4. **Màn lớp**: cột tab chỉ khoá Học Đường; Q / E đổi tab không ra cấp HSK; "Đăng ký khoá học" mở trang Bộ thủ. (`ui/lopHocPanel.ts`,
  `ui/lopHocTrang.ts`, ghép `web/src/lopHoc.ts` · ui + ghép · test `hocDuong.test.ts` / `lopHocView.test.ts` · xong khi thử
  `npm run dev`: nói Mặc Ông → màn chỉ Bộ thủ)
- [x] 5. **Nhiệm vụ**: `coBai` thành "có bài và có nơi dạy" (cấp 0 = Học Đường; HSK = chưa, tới khi có thầy vùng); bước HSK đã xong
  theo tiến độ cũ giữ "xong". (`zones/nhiemVu/trangThai.ts` + nơi dựng `TienDo` · zones · test `zones/nhiemVu/*.test.ts`: mục
  tiêu HSK 2, chưa học → chương HSK 1 bước đăng ký "Sắp có"; đã có chứng chỉ HSK 1 → chương HSK 1 vẫn xong · xong khi xanh)
- [x] 6. (phiếu đã soạn — dựng cột mới **chờ thiết kế**) **Phiếu thiết kế** màn lớp Mặc Ông 2 khoá (Nhập môn + Bộ thủ): `/ui-apply phieu` → `docs/phieu_thiet_ke/2026-12-05-lop-mac-ong-co-ban.md`.
  **chờ thiết kế** + chờ câu 1 (danh mục). Dựng trang Nhập môn = việc sau, cùng lúc người dùng quyết cơ chế học. — V-353 (2026-12-06.4): cột tab cao Nhập môn · Bộ thủ + trang Nhập môn "Đang biên soạn" đã dựng (`ui/lopHocNhapMon.ts`); nội dung học chờ câu 1.
- [ ] 7. **Nội dung "cơ bản"** (dữ liệu pinyin / nét / cấu tạo): **chờ người dùng quyết** (câu 1) — không làm trong việc này.
- [x] 8. Bản đồ tính năng `lead/SKILL.md` dòng lớp học: ghi Mặc Ông = Bộ thủ (+ Nhập môn), HSK = thầy vùng (R-LOP-10).

## Kiểm tra cuối
dart tool/check.dart --changed · cd web && npx tsc --noEmit && npm test && npm run build (PowerShell) · cd app && flutter analyze ·
flutter test -r failures-only test/rules/lop_hoc_test.dart test/rules/nhiem_vu_test.dart test/scene/course_event_test.dart ·
dart tool/rule_trace.dart · thử trình duyệt: ví thử có HSK 1 dở + chứng chỉ HSK 2 → Mặc Ông chỉ Bộ thủ, Túi đồ vẫn chứng chỉ.
