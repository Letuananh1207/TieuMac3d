# Lớp học HSK ở Khởi Nguyên Trấn + chỉ còn 2 nguồn học (V-20261122-206)
- Yêu cầu: "Bây giờ ở khởi nguyên trấn tôi cần thêm 1 lớp học ở nơi nào đó nhằm mục đích là nơi để người học đăng ký học chuyên
  nghiệp các cấp độ" · "Tất cả các quy luật học ở các map hãy bỏ đi, chỉ có 2 nguồn học chính : 1 là học ở lớp chính, 2 là học qua
  các từ gắn vào vật phẩm".
- Nghĩa (đã hỏi): **khoá học HSK theo cấp** — gặp thầy ở lớp → chọn cấp (HSK 1, 2 …) → đăng ký khoá: lộ trình bài theo buổi, bài kiểm
  tra cuối cấp, đạt thì nhận chứng chỉ + mở cấp sau. Offline, không tài khoản / backend.
- Loại: thêm tính năng + xoá tính năng + công trình mới · Cỡ: **lớn** (4 phần) · Trạng thái: **chờ duyệt** (chỉ kế hoạch, chưa sửa code)
- Phiếu concept: `docs/phieu_thiet_ke/2026-11-22-concept-lop-hoc.md` (chỗ đặt A/B/C + dáng nhà) · ảnh chỗ đặt
  `design/screens/LopHoc-cho-dat-tren.png` (trên xuống), `design/screens/LopHoc-cho-dat-a.png` (chỗ A nhìn từ đường Cổng Trấn).
- Phiếu giao diện (soạn sau khi chốt các câu "cần quyết định" — màn phụ thuộc câu trả lời): `docs/phieu_thiet_ke/2026-11-22-lop-hoc-hsk.md`.

## Kiểm kê các luồng "học" hiện có

| # | Luồng | Là gì | Luật | File chính | Đề xuất |
|---|---|---|---|---|---|
| 1 | Thầy **Trúc Lão** — học bài mới | NPC ở bãi hạc Thung Trúc Gió Hát: "Học bài mới — <chủ đề>" → màn bài từ (6 từ, câu nhanh, "Đã lĩnh hội") | R-HANH-3, R-HANH-8, R-VUNG-1/2 | `zones/trucLao.ts`, `trucLao.ts`, `zones/tuVung/bai.ts`, `app/lib/lesson/word_lesson_screen.dart`, NPC `truc-lao` trong `design/scene/rung-truc.json` | **CHUYỂN** vào lớp: màn bài từ thành "buổi học" của khoá; thầy ở lớp thay Trúc Lão (Trúc Lão chuyển về lớp hay ở lại làm NPC thường — cần quyết 4) |
| 2 | **Tàng Thư Các** — mượn / đọc sổ từ HSK | Thủ thư cho mượn 1 cuốn, nút "Đọc sách" theo người, đọc từng trang từ (vào Sổ từ) | R-SACH-1…4, R-VAT-8 (nguồn `sach`), R-ON-8 (ô "Đọc sách") | `libraryDesk.ts`, `zones/{library,books}.ts`, `ui/readBookButton.ts`, `app/lib/lesson/{library_screen,book_screen,book_cover}.dart`, cầu nối `openLibrary` `borrowBook` `returnBook` `openBook` | **BỎ** (đọc sổ = học từ mới ngoài lớp). Tra cứu đã có **Sổ từ** 304 từ (R-VAT-6). Dữ liệu `zones/sach/hsk*.ts` **giữ** (nguồn từ của khoá). Tàng Thư Các còn vai trò gì — cần quyết 2 |
| 3 | **Khu tự học** tầng 2 Tàng Thư Các | 24 bồ đoàn + biển "Khu tự học" → bảng hướng dẫn (nói học ở Trúc Lão) | R-VA-4, R-VA-5 | `zones/studyGuide.ts`, `scene/kien_truc/lau_sach.ts` | **BỎ** biển hướng dẫn (lời giảng sai sau đổi); bồ đoàn giữ làm chỗ ngồi — trừ khi chọn chỗ **C** (lớp đặt tại đây) |
| 4 | **Ôn theo lịch** (bậc 1…120 ngày) | Lượt ôn ≤ 20 từ đến hạn: "Ôn ngay" trên bảng nhiệm vụ, hoặc Trúc Lão "Ôn từ đến hạn" | R-ON-1…5, R-TIEN-2 | `app/lib/journey/review.dart`, `review_screen.dart`, `review_session.dart`, `zones/dailyBoard.ts` | **CHUYỂN** vào lớp (ôn là một phần khoá: thầy có "Ôn từ đến hạn"); nút "Ôn ngay" trên bảng nhiệm vụ — cần quyết 1 |
| 5 | **Bảng nhiệm vụ hằng ngày** | 2 việc: "Lĩnh hội 1 bài" + "Ôn tập"; chuỗi ngày | R-NV-1…3 | `zones/dailyBoard.ts`, `ui/dailyPanel.ts`, `daily_screen.dart`, `app/lib/journey/daily.dart` | **GIỮ** (không dạy gì): đổi chữ "Lĩnh hội 1 bài" → "Học 1 buổi ở lớp" |
| 6 | **Cuộn Tĩnh toạ** | Ô "Đọc sách" · "Từ đã học" · "Nhiệm vụ hôm nay" · "Sắp có"; câu gợi "gặp Trúc Lão…" | R-ON-8, R-DIEU-7 | `zones/{studyMenu,cuonMuc}.ts`, `ui/cuonMucPaint.ts` | **GIỮ** khung; ô "Đọc sách" **BỎ** (cùng Tàng Thư); "Từ đã học" giữ (tra cứu từ đã học, không học mới); câu gợi đổi "Đến lớp học ở Cổng Trấn…" |
| 7 | **Đấu chữ** (Kỳ Văn Uyển) | Đố nghĩa 10 câu từ **đã học**, đấu Mặc Ông, không ghi tiến độ | R-DAU-1/2, R-GIAO-2, R-TIEN-3 | `games/charDuel*`, `gamePlay.ts` | **GIỮ** (trò chơi trên từ đã học, không dạy từ mới) — cần quyết 3 |
| 8 | **Lưu Thương** ghép từ · **Măng chữ** | Đố trên từ **đã học** trong mini-game Thung Trúc | R-LUU-3, R-MANG-4 | `games/{ghepChu,luuThuongRound}.ts`, `zones/mang.ts` | **GIỮ** — cùng câu quyết 3 với Đấu chữ |
| 9 | **Từ gắn vật**: bong bóng, thẻ từ, Nói theo, Sổ từ | Nguồn học thứ 2 | R-VAT-1…4, 6, 7 | `tuVat.ts`, `zones/tuVat*.ts`, `app/lib/journey/tu_vat.dart` | **GIỮ** (nguồn 2) |
| 10 | **Nghe rồi tìm** (Mặc Ông) | Lượt hằng ngày tìm 3 vật theo tiếng | R-VAT-5 | `tuVat.ts`, `zones/tuVat.ts` | **GIỮ** (thuộc nguồn 2 — vật) |
| 11 | **Bảng bài HTML** (trình duyệt không Flutter) | Bản dự phòng màn bài từ | R-TIEN-7, R-VAT-8 | `ui/lessonBoard.ts`, `zones/tuVung/baiHtml.ts` | **CHUYỂN** (dùng cho buổi học khi thử trên web) |
| 12 | Nút "Học chữ 快" (`learnButton`) | Luồng học bộ thủ cũ (đã thay) | — | `ui/learnButton.ts` (vẫn import ở `main.ts`) | **BỎ** nếu còn chết (kiểm ở D1) |
| 13 | Vườn Bia (bia khắc chữ) | Trang trí, không mở bài | — | `scene/vat_bia.ts` | Không phải luồng học — **không đụng** |

## Phạm vi
**Sẽ sửa** — `web/src/zones/` (dữ liệu khoá + luật thuần mới `lopHoc.ts`, `trucLao.ts` → thầy lớp, `studyMenu.ts`/`cuonMuc.ts`,
`dailyBoard.ts`, `tuVat.ts` nguồn `sach`), ghép mới `web/src/lopHoc.ts` (thay `trucLao.ts`, `libraryDesk.ts` trong `main.ts`),
`web/src/scene/` (nhà lớp học + nội thất `noi_that.ts` `lop-hoc` đã có), `app/lib/journey/{progress_store,course}.dart` (mới),
`app/lib/lesson/` (màn khoá học, kiểm tra, chứng chỉ — chờ thiết kế), `docs/bridge.md`, sổ luật VUNG / HANH / SACH / ON / NV / VAT /
TIEN / VA + nhóm mới **LOP**. Đặc tả cảnh `design/scene/scene.json` (nhà lớp, lối, thầy) và `rung-truc.json` (bỏ / giữ Trúc Lão) —
qua `/canh` sau khi concept chốt.
**Cần kiểm tra** — `main.ts` (dialogFor, closeLesson, readBook, `trucLao?.resume`), `walletRoom.ts` (thưởng học), `zones/journeyMap.ts`,
`areaMap` (biểu tượng nơi mới), `thanhCongCu` (Sổ từ), `townNpcs.ts` (đường gõ mõ đi qua chỗ A?), `browserStore.ts` (R-TIEN-7).
**Không đụng** — Nông trại, vườn, trang trí, chat, cưỡi hạc, đàn, trà lâu.

## Giả định / cần quyết định
1. **Ôn tập mở ở đâu?** Đề xuất: ôn là một phần khoá — **thầy ở lớp** có "Ôn từ đến hạn (n)"; nút **"Ôn ngay" trên bảng nhiệm vụ giữ**
   (bảng đứng ngay cạnh chỗ A — đều ở Cổng Trấn), các nơi khác (Trúc Lão, cuộn) không có ôn. Khác: bỏ hẳn "Ôn ngay", chỉ ôn trong lớp.
2. **Tàng Thư Các còn làm gì?** Đề xuất: **bỏ mượn / đọc sách**, thủ thư chỉ chào + chỉ đường "Muốn học thì sang lớp ở Cổng Trấn";
   toà nhà giữ làm cảnh / chỗ ngồi. Nếu chọn chỗ **C** thì lớp học đặt luôn ở Tàng Thư Các (không xây nhà mới).
3. **Trò chơi dùng từ đã học** (Đấu chữ, Lưu Thương ghép từ, Măng chữ) có tính là "học" không? Đề xuất **giữ** — chỉ đố trên từ đã học ở
   lớp / nhặt từ vật, không dạy từ mới, không đổi lịch ôn.
4. **Thầy là ai?** Đề xuất: **thầy Trúc Lão chuyển về lớp** (người cũ đã quen); ở Thung Trúc Gió Hát bỏ NPC (bãi hạc trống) — hoặc giữ
   làm NPC chỉ nói chuyện, không dạy.
5. **Mở cấp**: đề xuất HSK 1 mở sẵn; HSK 2 mở khi **đạt kiểm tra HSK 1**; thêm "Thi vượt cấp" (làm thẳng bài kiểm tra HSK 1 để mở HSK 2)
   cho người đã biết? Đề xuất **có** (người lớn học lại không phải học lại 25 buổi). HSK 3–6 hiện "Đang biên soạn".
6. **Nhịp học**: không giới hạn buổi / ngày (nhiệm vụ gợi 1 buổi / ngày) — đề xuất giữ tự do như hiện nay.
7. **Chỗ đặt**: A / B / C (phiếu concept) — đề xuất **A**.

## Phần A — Dữ liệu + luật khoá học (cỡ **vừa**, 5 nhiệm vụ; không phụ thuộc thiết kế — làm trước được)
Khoá = cấp HSK. **Buổi = bài** của giáo trình sẵn có (`zones/tuVung/bai.ts`: HSK 1 = bài 01–25, 152 từ · HSK 2 = bài 26–50, 152 từ).
Bài kiểm tra cuối cấp: **30 câu** rút từ toàn bộ từ của cấp, trộn 4 dạng câu (R-TU-2 a/b/c/d), **đạt ≥ 24/30 (80 %)**; trượt → thi lại
được từ ngày hôm sau (giờ VN); đạt → **chứng chỉ** "Chứng chỉ HSK 1" (chữ Việt, R-HUD-4) + mở cấp sau + thưởng Văn tiền (đề xuất +50).
Tiến độ người đang dùng: bài đã học (`tu-vung.bai`) = buổi đã học → không mất gì; đã học hết 25 bài HSK 1 → mở ngay bài kiểm tra.
- [ ] A1. Sổ luật: tạo nhóm **LOP** (`docs/testing/quy_tac/LOP.md` + dòng mục lục): R-LOP-1 lớp + thầy + vào lớp · R-LOP-2 đăng ký / chọn
  cấp (mở cấp, Đang biên soạn, thi vượt cấp) · R-LOP-3 buổi học (= màn bài từ cũ, chuyển nội dung R-HANH-3) · R-LOP-4 ôn trong lớp ·
  R-LOP-5 bài kiểm tra cuối cấp · R-LOP-6 chứng chỉ (xem lại ở đâu) · R-LOP-7 lưu + chuyển tiến độ cũ · R-LOP-8 chạy trình duyệt. Sửa
  các luật ở mục "Luật" dưới → `/dong-bo-quy-tac` (phiên chính chép online). (`docs/` · xong khi `rule_trace` liệt kê mã mới `sửa`)
- [ ] A2. Luật thuần `web/src/zones/lopHoc.ts` (+ `lopHoc.test.ts`): `COURSES` (cấp → danh sách buổi từ `BAI_HOC`, số từ, `ready`),
  `courseState(learnedLessons, exams)` (buổi kế, % xong, mở thi, mở cấp sau), `examQuestions(cap, seed)` (30 câu từ `tuVung/cauHoi.ts`),
  `gradeExam`, `canRetake(day)`. Không three / DOM. (zones · vitest R-LOP-2/3/5 · xong khi test xanh)
- [ ] A3. Dart một nguồn `app/lib/journey/course.dart` (luật gốc, như `wallet.dart`) + khoá lưu mới trong `progress_store.dart`:
  `lop-hoc.dang-ky` (cấp đang học), `lop-hoc.thi` (`{cap: {diem, ngay, dat}}`), chứng chỉ suy từ `dat`. Không đổi `tu-vung.bai`
  (buổi đã học) / `tu-vung.lich` (ôn). (Flutter · `flutter test test/journey/course_test.dart` R-LOP-5/7)
- [ ] A4. Cầu nối `docs/bridge.md` trước: `getCourse` (JS → Flutter: cấp, buổi kế, thi, chứng chỉ) · `openCourse` (mở màn khoá học) ·
  `courseAct` (`dang-ky`, `hoc-buoi`, `thi`) — hai phía cùng lúc; `web/src/bridge/browserStore.ts` bản thử trình duyệt (R-TIEN-7).
  (bridge · test `flutterBridge` + Dart event)
- [ ] A5. Thưởng: R-TIEN-2 ("học 1 bài" → "học 1 buổi"), thêm "đạt kiểm tra cấp +50" ở `wallet.dart` ↔ `walletRules.ts`.
  (journey + zones · test R-TIEN-2)

## Phần B — Lớp học trong cảnh (cỡ **lớn**, 5 nhiệm vụ; **chờ thiết kế (concept lop-hoc)**)
- [ ] B1. `/canh`: đặt nhà lớp vào `design/scene/scene.json` theo chỗ + dáng đã chốt (khu mới trong `site.areas`, ví dụ "Học Đường"
  — tên tiếng Việt; bục nền, lối đá nối đường chính, đèn đá, cây); `scene:check` không lỗi; chụp Canvas 3D. (đặc tả · chờ concept)
- [ ] B2. Nhà: kiểu nhà mới (`buildings[].kind` mới, ví dụ `hoc-duong`) dựng bằng khối trong `scene/kien_truc/` theo concept, hoặc
  model AI qua `/tai-nguyen` nếu là công trình nổi bật; biển tên kiểu **hoành phi** (concept `bien-ten/a-hoanh-phi.png`, chữ Việt từ
  `signAtlas`). Ước tính +8…15 draw call (gộp `merge.ts`), ≤ 3k tam giác bản khối. (scene · chờ concept)
- [ ] B3. Vào trong: dùng nội thất `lop-hoc` sẵn có (`noi_that.ts` `lopHoc` — bảng đen, chỗ thầy) + `rooms.ts` `addWalkIn`; thêm
  hàng bàn thấp + bồ đoàn cho học trò theo concept nội thất. (scene · test `rooms` / `khungPhong`)
- [ ] B4. Thầy NPC trong lớp (`npcs` đặc tả, mã theo quyết 4) + thoại `zones/lopHoc.ts` `teacherDialog` (thay `trucLaoDialog`):
  "Đăng ký khoá học" / "Học buổi tiếp — <chủ đề>" / "Ôn từ đến hạn (n)" / "Làm bài kiểm tra HSK n" / "Tạm biệt"; ghép `web/src/lopHoc.ts`
  (file ghép riêng, `main.ts` vài dòng). (zones + ghép · test thoại R-LOP-1/2)
- [ ] B5. Bản đồ vùng + bản đồ truyền tống: biểu tượng / tên nơi mới (`zones/areaMap.ts`); chip khu (`areaTracker`). (zones · test areaMap)

## Phần C — Giao diện (cỡ **lớn**, 5 nhiệm vụ; **chờ thiết kế (`docs/phieu_thiet_ke/2026-11-22-lop-hoc-hsk.md`)**)
Màn mới chưa có trên canvas → không dựng tạm. Phiếu `/ui-apply phieu` soạn sau khi người dùng trả lời 1–6, gồm:
- [ ] C1. **Đăng ký / chọn cấp**: danh sách cấp HSK 1…6 (mở / khoá / Đang biên soạn / đã có chứng chỉ), số buổi, số từ, nút
  "Đăng ký" / "Thi vượt cấp". (Flutter `app/lib/lesson/course_screen.dart` + bản HTML)
- [ ] C2. **Lộ trình khoá**: 25 buổi theo hàng (đã học / buổi kế / chưa mở), % hoàn thành, ô "Bài kiểm tra cuối cấp" cuối lộ trình.
- [ ] C3. **Buổi học**: dùng lại màn bài từ (`word_lesson_screen.dart`) — chỉ đổi tiêu đề "Buổi n / 25 · <chủ đề>" + nút cuối "Hoàn thành
  buổi" → về lộ trình.
- [ ] C4. **Bài kiểm tra**: 30 câu, thanh tiến độ, không xem đáp án giữa chừng; kết quả điểm / đạt / trượt, ngày thi lại.
  (dùng lại phần câu hỏi `review_parts.dart`)
- [ ] C5. **Chứng chỉ**: tờ giấy son có ấn (chữ Việt), mở lại được (đề xuất: trong Túi đồ tab "Giấy tờ" hoặc treo ở Nhà của ta — hỏi trong phiếu).

## Phần D — Gỡ các luồng học bị BỎ + sửa luật (cỡ **vừa**, 6 nhiệm vụ; D1–D4 làm được ngay sau khi chốt quyết 1–4)
- [ ] D1. Tàng Thư Các mượn sách (quyết 2): xoá `web/src/libraryDesk.ts` (+ test), `zones/library.ts` (+ test), `ui/readBookButton.ts`,
  phần `main.ts` (`desk`, `readBook`, `LIBRARIAN` thoại → thoại chào thường); Flutter `library_screen.dart`, `book_screen.dart`,
  `book_cover.dart` + test, sự kiện `openLibrary` `borrowBook` `returnBook` `openBook` (bridge + `scene_event.dart`); khoá
  `tang-thu.dang-muon`, `tang-thu.trang` **cất, không đọc** (như R-TU-5). Chuỗi thành rác: "Mượn sách", "Trả sách", "Đọc sách", "Đang
  biên soạn" (danh mục), CSS `.read-book*`. `zones/books.ts` giữ phần dữ liệu (`bookWords`) cho khoá học; `zones/sach/hsk*.ts` giữ.
  `learnButton.ts` + import: xoá nếu không còn ai gọi. (test: xoá test cũ, `tsc` + `flutter analyze` sạch)
- [ ] D2. Trúc Lão (quyết 4): xoá `web/src/trucLao.ts`, `zones/trucLao.ts` (+ test) — logic chuyển sang `zones/lopHoc.ts`; NPC `truc-lao`
  trong `rung-truc.json` bỏ / giữ qua `/canh`; thoại `trucLamThoai.ts` nhắc thầy → chỉ đường về lớp.
- [ ] D3. Khu tự học (R-VA-5): xoá `zones/studyGuide.ts` (+ test), biển "Khu tự học" (`lau_sach.ts`, `STUDY_KIND` ở `guideButton`,
  `gameGuides`), hình `tu-hoc` trong bảng; chuỗi `studyGuide*` trong `design/l10n/vi.arb` → ghi vào phiếu C để phiên thiết kế xoá.
- [ ] D4. Cuộn Tĩnh toạ: bỏ ô `book` ("Đọc sách", lý do `noBook`) khỏi `SCROLL_ITEMS` / `cuonMuc.ts` / `cuonMucPaint.ts`; ô trống thành
  "Sắp có" (hay "Sổ từ" — hỏi trong phiếu C); `CUON_HINT` → "Chưa học từ nào. Đến lớp học ở <tên nơi> để đăng ký khoá HSK 1."
- [ ] D5. Ôn (quyết 1): `ON-5` mở ôn ở thầy lớp (+ bảng nhiệm vụ nếu giữ); bỏ đường Trúc Lão; `dailyBoard.ts` chữ "Lĩnh hội" → "Học 1 buổi".
- [ ] D6. Sổ từ nguồn nhặt (R-VAT-8): bỏ đường `sach` (đọc trang), `bai` → "học buổi"; dữ liệu cũ nguồn `sach` vẫn đọc được (hiện như cũ).

## Luật sẽ sửa / xoá / thêm
- **Thêm**: nhóm LOP R-LOP-1…8 (A1).
- **Sửa**: R-VUNG-1 (trấn **có** lớp học; từ mới chỉ học ở lớp + từ gắn vật; ôn ở lớp [+ bảng nhiệm vụ]) · R-VUNG-2 (bài / ôn chỉ mở từ thầy
  lớp [+ bảng NV]) · R-TU-1 (nguồn "sổ từ Tàng Thư Các" → "dữ liệu khoá học"; trang sổ Tàng Thư bỏ) · R-ON-5, R-ON-8 · R-NV-1, R-NV-3 ·
  R-TIEN-2 · R-VAT-8 · R-AM-5 (bỏ loa trang sổ Tàng Thư) · R-DIEU-7 nếu nhắc Trúc Lão · R-HUD-4 (thêm "màn khoá học, chứng chỉ" vào danh
  sách chữ Việt) · R-NPC (thầy mới / thủ thư thôi cho mượn).
- **Xoá (đánh "bỏ")**: R-SACH-1…4 · R-HANH-3, R-HANH-8 (chuyển vào R-LOP-3/1) · R-VA-5 (biển Khu tự học) · R-VA-4 nếu chọn C.
- **Giữ nguyên**: R-VAT-1…7, R-DAU-1/2, R-LUU-3, R-MANG-4 (nếu quyết 3 = giữ), R-ON-1…4.

## Thứ tự làm đề xuất
Trả lời 1–7 → A1 (sổ + đồng bộ online) → A2–A5 + D1–D6 (song song được, 2 worktree: "lop-hoc-du-lieu", "go-luong-hoc") →
concept chốt → B1–B5 → phiếu UI chốt → C1–C5 → build + thử máy.

## Kiểm tra cuối
dart tool/check.dart --changed · cd web && npx tsc --noEmit && npm test && npm run build · cd app && flutter analyze ·
flutter test -r failures-only test/journey test/lesson · dart tool/rule_trace.dart
