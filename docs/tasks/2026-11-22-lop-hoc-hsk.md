# Lớp học HSK ở Khởi Nguyên Trấn + chỉ còn 2 nguồn học (V-20261122-206)
- Yêu cầu: "Bây giờ ở khởi nguyên trấn tôi cần thêm 1 lớp học ở nơi nào đó nhằm mục đích là nơi để người học đăng ký học chuyên
  nghiệp các cấp độ" · "Tất cả các quy luật học ở các map hãy bỏ đi, chỉ có 2 nguồn học chính : 1 là học ở lớp chính, 2 là học qua
  các từ gắn vào vật phẩm".
- Nghĩa (đã hỏi): **khoá học HSK theo cấp** — gặp thầy ở lớp → chọn cấp (HSK 1, 2 …) → đăng ký khoá: lộ trình bài theo buổi, bài kiểm
  tra cuối cấp, đạt thì nhận chứng chỉ + mở cấp sau. Offline, không tài khoản / backend.
- Trả lời người dùng (2026-11-22, lượt 2):
  - Chỗ đặt: không chọn A / B / C (bãi bằng) — "phải vừa gần các tiện ích như thư viện, vừa cao, … nên khoét trên núi" → 3 chỗ trên
    sườn núi trong phiếu concept (đề xuất chỗ 1).
  - "**Bỏ hết** vì tôi sẽ dùng cơ chế khác, và **Mặc Ông mới là thầy**" → bỏ mọi luồng học / ôn / đố từ ở các map (Tàng Thư Các, Trúc
    Lão, ôn theo lịch kể cả "Ôn ngay", Đấu chữ, Lưu Thương, Măng chữ). Thầy ở lớp = **Mặc Ông**.
  - Không giới hạn buổi / ngày; HSK 2 mở khi đạt kiểm tra HSK 1; có "Thi vượt cấp".
- Loại: thêm tính năng + xoá tính năng + công trình mới · Cỡ: **lớn** (4 phần) · Trạng thái: **đang làm** (phần D, A xong; B, C chờ)
- Phiếu concept: `docs/phieu_thiet_ke/2026-11-22-concept-lop-hoc.md` · ảnh chỗ đặt `design/screens/LopHoc-cho-dat-nui-tren.png`
  (trên xuống) + `LopHoc-cho-dat-nui-{1,2,3}.png` (từng chỗ). Ảnh A / B / C cũ (`LopHoc-cho-dat-{tren,a}.png`) — đã loại.
- Phiếu giao diện (soạn khi duyệt kế hoạch): `docs/phieu_thiet_ke/2026-11-22-lop-hoc-hsk.md`.

## Kiểm kê các luồng "học" — sau trả lời người dùng

| # | Luồng | Là gì | Luật | File chính | Quyết |
|---|---|---|---|---|---|
| 1 | Thầy **Trúc Lão** — học bài mới | NPC bãi hạc Thung Trúc Gió Hát → màn bài từ (6 từ, câu nhanh, "Đã lĩnh hội") | R-HANH-3, R-HANH-8 | `zones/trucLao.ts`, `trucLao.ts`, NPC `truc-lao` (`rung-truc.json`) | **BỎ** Trúc Lão dạy. Màn bài từ (`word_lesson_screen.dart`, `ui/lessonBoard.ts`) + giáo trình `zones/tuVung/bai.ts` **dùng lại** làm "buổi học" của lớp |
| 2 | **Tàng Thư Các** — mượn / đọc sổ từ | Thủ thư cho mượn, nút "Đọc sách", đọc trang từ | R-SACH-1…4 | `libraryDesk.ts`, `zones/{library,books}.ts`, `ui/readBookButton.ts`, `library_screen.dart`, `book_screen.dart`, `book_cover.dart` | **BỎ**. Toà nhà giữ làm cảnh; dữ liệu `zones/sach/hsk*.ts` giữ (nguồn từ của khoá) |
| 3 | **Khu tự học** tầng 2 Tàng Thư Các | Biển "Khu tự học" + bảng hướng dẫn | R-VA-5 (R-VA-4 bồ đoàn) | `zones/studyGuide.ts`, `kien_truc/lau_sach.ts` | **BỎ** biển + hướng dẫn; bồ đoàn giữ làm chỗ ngồi |
| 4 | **Ôn theo lịch** + nút "Ôn ngay" | Lịch bậc 1…120 ngày, lượt ôn ≤ 20 từ | R-ON-1…5, R-TIEN-2 (thưởng ôn) | `app/lib/journey/review.dart`, `lesson/review_{screen,session,parts}.dart`, cầu nối `openReview` | **BỎ** (phần câu hỏi `review_parts.dart` + `tuVung/cauHoi.ts` dùng lại cho bài kiểm tra) |
| 5 | **Bảng nhiệm vụ hằng ngày** | 2 việc "Lĩnh hội 1 bài" + "Ôn tập", chuỗi ngày, thưởng | R-NV-1…3, R-TIEN-2 | `zones/dailyBoard.ts`, `ui/dailyPanel.ts`, `daily_screen.dart`, `journey/daily.dart`, cầu nối `openDaily` | **BỎ** (đề xuất — cả hai việc đều là học / ôn; "cơ chế khác" của người dùng thay) — cần quyết 1 |
| 6 | **Cuộn Tĩnh toạ** | Ô "Đọc sách" · "Từ đã học" · "Nhiệm vụ hôm nay"; chấm son nút = số từ đến hạn | R-ON-8, R-DIEU-7 | `zones/{studyMenu,cuonMuc}.ts`, `ui/cuonMucPaint.ts` | Ô "Đọc sách", "Nhiệm vụ hôm nay", chấm son đến hạn **BỎ**; "Từ đã học" — cần quyết 2 |
| 7 | **Đấu chữ** (Kỳ Văn Uyển) | Đố nghĩa 10 câu với Mặc Ông | R-DAU-1/2, R-GIAO-2, R-TIEN-3 | `games/{charDuel,duelRound}.ts`, `gamePlay.ts`, bàn `ban-dau-chu` (`scene.json` `gameTables`) | **BỎ** (bàn + biển + luật + thưởng); Cờ caro giữ |
| 8 | **Lưu Thương** (Khúc Thuỷ Đài) | Ván ghép chữ thành từ với 3 văn nhân | R-LUU-1…5, R-TIEN-3, R-AM-3 | `games/{luuThuong,luuThuongRound,ghepTu}.ts`, `luuThuong.ts`, `ui/luuHud.*`, NPC `thi-ong` `tu-tai` `tai-nu` (`rung-truc.json`) | **BỎ** cả trò (lõi là đố từ) |
| 9 | **Măng chữ** | Hái măng to → đố 1 câu nghĩa | R-MANG-4 | `zones/mang.ts` ↔ `journey/mang.dart`, `ui/mangHud.ts` | **BỎ** phần đố (măng to hái thẳng, cố định số măng); hái / bán măng giữ |
| 10 | **Từ gắn vật**: bong bóng, thẻ từ, Nói theo, Sổ từ | Nguồn học 2 | R-VAT-1…4, 6, 7 | `tuVat.ts`, `zones/tuVat*.ts`, `journey/tu_vat.dart` | **GIỮ** |
| 11 | **Nghe rồi tìm** (Mặc Ông) | Tìm 3 vật theo tiếng, mỗi ngày | R-VAT-5 | `tuVat.ts` | **GIỮ** (thuộc nguồn vật); Mặc Ông mời chơi ở lớp |
| 12 | Nút "Học chữ 快" (`learnButton`) | Luồng bộ thủ cũ | — | `ui/learnButton.ts` | **BỎ** nếu còn chết |
| 13 | Vườn Bia (bia khắc) | Trang trí, không mở bài | — | `scene/vat_bia.ts` | không đụng |

## Phạm vi
**Sẽ sửa** — `web/src/zones/` (luật thuần khoá học mới `lopHoc.ts`, thoại Mặc Ông, `studyMenu.ts`/`cuonMuc.ts`, `mang.ts`, `tuVat.ts`
nguồn nhặt), ghép mới `web/src/lopHoc.ts` (thay `trucLao.ts`, `libraryDesk.ts`, phần ôn / bảng nhiệm vụ trong `main.ts`),
`gamePlay.ts` (bỏ Đấu chữ), `miniGames.ts` (bỏ Lưu Thương), `web/src/scene/` (nhà lớp trên núi + bậc đá + nội thất `lop-hoc` sẵn có),
`app/lib/journey/` (`course.dart` mới, `progress_store.dart`, `mang.dart`, `wallet.dart`), `app/lib/lesson/` (màn khoá học — chờ thiết kế;
xoá màn thư viện / ôn / nhiệm vụ), `docs/bridge.md`, sổ luật. Đặc tả `design/scene/scene.json` (nền khoét, bậc, nhà, Mặc Ông, bỏ bàn
Đấu chữ) + `rung-truc.json` (bỏ Trúc Lão, 3 văn nhân) — qua `/canh` sau khi concept chốt.
**Cần kiểm tra** — `main.ts` (dialogFor, closeLesson, readBook, openReview, openDaily), `walletRoom.ts`, `thanhCongCu` (Sổ từ),
`zones/gameGuides.ts` (bảng cách chơi Đấu chữ / Lưu Thương / Hái măng), `areaMap` (biểu tượng nơi mới), `townNpcs.ts`, `browserStore.ts`
(R-TIEN-7), `trucLamThoai.ts` (thoại văn nhân / Trúc Lão), Canvas 3D `trucLamPreview.ts` `trucLamHudPreview.ts`.
**Không đụng** — Nông trại, vườn, trang trí, chat, cưỡi hạc, đàn cầm, đàn tranh, trà lâu, Cờ caro.

## Cần quyết định
1. **Bảng nhiệm vụ hằng ngày** (biển ở Cổng Trấn + chuỗi ngày + thưởng +20 / +50): đề xuất **bỏ cả bảng** (không còn việc nào); khác: giữ
   1 việc "Học 1 buổi ở lớp" + chuỗi ngày.
2. **Ô "Từ đã học"** trên cuộn Tĩnh toạ: chỉ xem lại từ đã học (không dạy mới) — đề xuất **giữ**; nếu "bỏ hết" gồm cả nó thì cuộn chỉ còn
   "Đứng dậy" → bỏ luôn cuộn, Tĩnh toạ chỉ là ngồi.
3. **Mặc Ông**: hiện đứng gần Truyền Tống Đài (6,5; -38,5) và chơi Đấu chữ — đề xuất dời vào lớp (đứng bên bảng đen), bỏ chỗ cũ.
4. **Chỗ đặt**: 1 / 2 / 3 (phiếu concept) — đề xuất **1**.
5. Tiến độ cũ của lịch ôn (`tu-vung.lich`, `tu-vung.thuong-on`) và sách đang mượn (`tang-thu.*`): **cất, không đọc, không xoá** (như R-TU-5).

**Đã duyệt (người dùng, 2026-11-22):** 1 → **bỏ hẳn** bảng nhiệm vụ (bảng + ô "Nhiệm vụ hôm nay" trên cuộn + mọi chỗ mở bảng) ·
2 → **bỏ** ô "Từ đã học" (cuộn giữ với ô "Sắp có", cơ chế ngồi giữ — phần D) · 3 → Mặc Ông **dời vào lớp** (phần B; phần D giữ NPC đứng chỗ cũ,
chỉ gỡ vai trò Đấu chữ) · 4 → **chỗ 1** (đài sau Truyền Tống Đài, tâm (0; -64)) · 5 → như đề xuất (cất, không đọc).

## Phần A — Dữ liệu + luật khoá học (cỡ **vừa**, 5 nhiệm vụ; không phụ thuộc thiết kế — làm trước được)
Khoá = cấp HSK. **Buổi = bài** của giáo trình sẵn có (`zones/tuVung/bai.ts`: HSK 1 = bài 01–25, 152 từ · HSK 2 = bài 26–50, 152 từ).
Buổi học = màn bài từ hiện có (trang từ, Nói theo, câu nhanh) — **không** đưa từ vào lịch ôn (lịch ôn đã bỏ). Bài kiểm tra cuối cấp:
**30 câu** rút từ toàn bộ từ của cấp, trộn 4 dạng câu R-TU-2, **đạt ≥ 24/30**; trượt → thi lại từ ngày hôm sau (giờ VN); đạt →
**chứng chỉ** "Chứng chỉ HSK 1" (chữ Việt, R-HUD-4) + mở cấp sau + thưởng (đề xuất +50 Văn). **Thi vượt cấp**: làm ngay bài kiểm tra
cấp đó (không cần học buổi) — đạt thì như học xong. Không giới hạn buổi / ngày. HSK 3–6: "Đang biên soạn". Bài đã học (`tu-vung.bai`)
= buổi đã học — người cũ không mất gì.
- [x] A1. Sổ luật nhóm mới **LOP** (`docs/testing/quy_tac/LOP.md` + dòng mục lục): R-LOP-1 lớp trên núi + bậc + Mặc Ông · R-LOP-2 đăng ký
  / chọn cấp (mở cấp, Đang biên soạn, thi vượt cấp) · R-LOP-3 buổi học (nội dung R-HANH-3 chuyển sang, bỏ phần lịch ôn) · R-LOP-4 bài
  kiểm tra · R-LOP-5 chứng chỉ · R-LOP-6 lưu + tiến độ cũ · R-LOP-7 chạy trình duyệt. Sửa / xoá luật ở mục dưới → `/dong-bo-quy-tac`.
- [x] A2. Luật thuần `web/src/zones/lopHoc.ts` (+ test): `COURSES`, `courseState`, `examQuestions(cap, seed)` (dùng `tuVung/cauHoi.ts`),
  `gradeExam`, `canRetake(day)`, `teacherDialog` (Mặc Ông: "Đăng ký khoá học" · "Học buổi tiếp — <chủ đề>" · "Làm bài kiểm tra HSK n" ·
  "Thi vượt cấp" · "Chơi nghe rồi tìm" (R-VAT-5) · "Tạm biệt"). (zones · vitest R-LOP-2/3/4)
- [x] A3. Dart một nguồn `app/lib/journey/course.dart` + khoá `lop-hoc.dang-ky`, `lop-hoc.thi` trong `progress_store.dart`. (Flutter · test R-LOP-4/6)
- [x] A4. Cầu nối `docs/bridge.md` trước: `getCourse`, `openCourse`, `courseAct` (`dang-ky`, `hoc-buoi`, `thi`); bản thử trình duyệt
  `browserStore.ts`. (bridge · test hai phía)
- [x] A5. Thưởng (R-TIEN-2): học 1 buổi mới +10 (giữ), đạt kiểm tra cấp +50; bỏ thưởng ôn, nhiệm vụ, chuỗi ngày. `wallet.dart` ↔ `walletRules.ts`.

**Phần A xong (worktree `lop-hoc-du-lieu`, V-230, 2026-11-22).** Ghi chú cho B / C (V-229, V-231):
- Luật thuần web: `zones/lopHoc.ts` (`KHOA_PHAM_VI`, `courseState` → `CapView[]` trạng thái `bien-soan|khoa|mo|dang-hoc|cho-thi|dat`,
  `khoaDangHoc`, `applyCourseAct`, `parseKhoa`), `zones/lopHocThi.ts` (`examQuestions(cap, seed)` 30 câu, `gradeExam`), `zones/lopHocThoai.ts`
  (`teacherDialog(views, again)` — lựa chọn `action: 'lop'` + `lop: 'dang-ky'|'hoc-buoi'|'thi'|'vuot-cap'`, đã có sẵn "Chơi nghe rồi tìm"
  `action: 'vat'`); `DialogChoice` thêm `action 'lop'` + trường `lop` (`zones/dialogs.ts`).
- Dart một nguồn `journey/course.dart` (chỉ mã bài `bai-NN`, giáo trình chép dải 1–25 / 26–50 — test hai phía); lưu `ProgressStore.course`,
  `ProgressStore.courseAct(act, …)` (khoá `lop-hoc.dang-ky`, `lop-hoc.thi`; buổi mới đi qua `learnLesson`), thưởng `RewardKind.certificate`
  "+50 · Chứng chỉ HSK n" (`wallet.dart` `certificateReward`).
- Cầu nối `getCourse` · `courseAct` · `openCourse` (docs/bridge.md; web `bridge/courseBridge.ts` `getCourse` `courseAct` `openCourse`
  `coursePayload`; Flutter `scene/course_event.dart`, `SceneView.onGetCourse/onCourseAct/onOpenCourse`). `main.dart` nối `getCourse` +
  `courseAct`; **`onOpenCourse` chưa nối** (màn — V-231) → trang nhận `false`.
- Ví thử: `TrialWallet.course` + `courseTrialAct` (`zones/walletRules.ts`).
- Chọn an toàn (chưa hỏi người dùng): thi vượt cấp được mọi cấp có bài chưa có chứng chỉ (kể cả cấp chưa mở); đạt vượt cấp không tự ghi
  các buổi là đã học (buổi mở hết, lần đầu học vẫn +10); cấp có bài đã học (người cũ) coi như đã đăng ký; bỏ dở bài kiểm tra không tính.
- Buổi học trong app hiện vẫn mở bằng `openWordLesson` → "Đã lĩnh hội" ghi qua `learnLesson` (không qua kiểm buổi kế) — trang phải chỉ mở
  buổi kế / buổi đã học (`CapView.next`).

## Phần B — Lớp học trên núi (cỡ **lớn**, 5 nhiệm vụ; **chờ thiết kế (concept lop-hoc)**)
- [x] B1. `/canh`: thêm vào `scene.json` nền khoét (`terrain.plateaus` mới ở độ cao chỗ đã chọn, `blend` nhỏ để có vách), bậc đá
  (`terrain.stairs`) từ trấn lên, khu mới trong `site.areas` (tên tiếng Việt, ví dụ "Học Đường"), lan can mép nền, đèn đá; bỏ cây rừng
  tùng `groves` đè lên nền; `scene:check` không lỗi; chụp Canvas 3D. Ước tính +10…18 draw call (nhà gộp `merge.ts`, bậc, lan can).
- [x] B2. Nhà học đường kiểu mới (`buildings[].kind` mới) dựng khối trong `scene/kien_truc/` theo concept, hoặc model AI qua `/tai-nguyen`;
  biển hoành phi (concept `bien-ten/a-hoanh-phi.png`), chữ Việt từ `signAtlas`.
- [x] B3. Vào trong: nội thất `lop-hoc` sẵn có (`noi_that.ts` — bảng đen, chỗ thầy) + hàng bàn thấp / bồ đoàn theo concept nội thất.
- [x] B4. Mặc Ông (`su-phu`) dời vào lớp (`npcs`), ghép `web/src/lopHoc.ts` (thoại A2; `main.ts` vài dòng). (test thoại R-LOP-1/2)
- [x] B5. Bản đồ vùng: nơi mới + đường bậc (`zones/areaMap.ts`), chip khu (`areaTracker`).

**Phần B xong (worktree `lop-hoc-canh`, V-20261122-229, design 2026-11-22.21).** Ghi chú:
- Đài x −12…12, z −75…−57, y 18 (nới từ 18 × 10 cho sân trước + khớp lưới 2 m); bậc lên **phía đông** gấp khúc qua chiếu nghỉ y 11,75 (trục
  giữa chỉ còn 4 m, chênh 12,5 m). Nhà kiểu mới `hoc-duong` (`kien_truc/hoc_duong.ts`) = khối tạm + `model: "giang-duong"` (thả
  `design/models/giang-duong.glb` là thay — V-232, `scene/hocDuongModel.ts`). Biển "Học Đường".
- B4: `web/src/lopHoc.ts` (ghép) + `zones/lopHocThoai.ts`: Mặc Ông có "Đăng ký khoá học" → câu tạm "Lớp đang chuẩn bị khoá HSK…" — C1 thay
  bằng mở màn đăng ký ở `LopHoc.dialog`. Thoại Mặc Ông / Tiểu Mặc đổi chỗ (Học Đường thay Truyền Tống Đài).
- Luật: test `web/src/hocDuong.test.ts` phủ **R-LOP-1** (lúc rebase lên phần A đã đổi từ mã tạm). Đã sửa R-VUNG-1, R-VA-3,
  R-BANDO-2 (12 khu, bậc đá vẽ như lối). Chưa chép online.

## Phần C — Giao diện (cỡ **lớn**, 5 nhiệm vụ; **chờ thiết kế (`docs/phieu_thiet_ke/2026-11-22-lop-hoc-hsk.md`)**)
- [x] C1. Đăng ký / chọn cấp (HSK 1…6: mở / khoá / Đang biên soạn / đã có chứng chỉ; "Đăng ký", "Thi vượt cấp").
- [x] C2. Lộ trình khoá: 25 buổi (đã học / buổi kế / chưa mở), %, ô "Bài kiểm tra cuối cấp".
- [x] C3. Buổi học: dùng lại màn bài từ — tiêu đề "Buổi n / 25 · <chủ đề>", nút cuối "Hoàn thành buổi".
- [x] C4. Bài kiểm tra 30 câu + kết quả (điểm, đạt / trượt, ngày thi lại).
- [x] C5. Chứng chỉ (giấy son có ấn, chữ Việt) — xem lại ở đâu (Túi đồ / treo nhà) hỏi trong phiếu.

**Phần C xong (worktree `lop-hoc-giao-dien`, V-20261122-231, design 2026-11-22.19).** Màn HTML trên cảnh (`web/src/lopHoc.ts`, `ui/lopHocPanel.ts`); chứng chỉ ở tab cấp
+ Túi đồ tab Sách + đồ trang trí gian trong `chung-chi-n` (giá đứng như Tranh chữ — chưa có ô vách). Luật R-LOP-2…5, R-TUI-1, R-HANH-3, R-NHA-4 sửa sổ, chưa chép online.
Ghi chú áp: `docs/thiet_ke_da_ap.md` mục 2026-11-22.19.

## Phần D — Gỡ các luồng học bị bỏ (cỡ **lớn**, 8 nhiệm vụ; làm được ngay sau khi duyệt, song song phần A)
Mỗi nhiệm vụ: xoá file + test, gỡ chỗ gọi, chuỗi giao diện, CSS, sự kiện cầu nối (hai phía), dữ liệu đặc tả (qua `/canh`), luật; khoá lưu
cũ **cất, không đọc**. Kiểm: `tsc`, `npm test`, `flutter analyze`, `flutter test`, `rule_trace` sạch.
- [x] D1. **Tàng Thư Các mượn / đọc**: `libraryDesk.ts` (+ test), `zones/library.ts` (+ test), `ui/readBookButton.ts`, `main.ts` (`desk`,
  `readBook`, thoại thủ thư → chào thường); `library_screen.dart`, `book_screen.dart`, `book_cover.dart` + `library_screen_test.dart`;
  sự kiện `openLibrary` `borrowBook` `returnBook` `openBook`; khoá `tang-thu.*`. Chuỗi rác: "Mượn sách", "Trả sách", "Đọc sách", "Đang
  biên soạn" (danh mục). `zones/books.ts` chỉ giữ `bookWords` nếu khoá cần.
- [x] D2. **Khu tự học**: `zones/studyGuide.ts` (+ test), biển "Khu tự học" (`lau_sach.ts`, `STUDY_KIND`, `guideButton`), hình `tu-hoc`,
  chuỗi `studyGuide*` (`design/l10n/vi.arb` — ghi vào phiếu C cho phiên thiết kế xoá).
- [x] D3. **Trúc Lão**: `trucLao.ts`, `zones/trucLao.ts` (+ test), NPC `truc-lao` (`rung-truc.json`, `GAME_NPC_IDS`), thoại nhắc thầy trong
  `trucLamThoai.ts`, `cuonMuc.ts` `CUON_HINT`.
- [x] D4. **Ôn theo lịch + "Ôn ngay"**: `journey/review.dart`, `review_screen.dart`, `review_session.dart` (+ test `review_*`), sự kiện
  `openReview`; `due` trong `getProgress`; chấm son nút Tĩnh toạ (R-DIEU-7); khoá `tu-vung.lich`, `tu-vung.thuong-on` cất. Giữ
  `review_parts.dart` (khung câu hỏi) cho C4.
- [x] D5. **Bảng nhiệm vụ** (nếu quyết 1 = bỏ): biển + prop `bang` ở Cổng Trấn, `zones/dailyBoard.ts` (+ test), `ui/dailyPanel.ts`,
  `daily_screen.dart`, `daily_parts.dart`, `journey/daily.dart` (+ `daily_test`, `daily_screen_test`), sự kiện `openDaily`, khoá
  `nhiem-vu.ngay-xong`, `tien.chuoi-da-thuong`; thoại Tiểu Mặc "Hôm nay có việc gì?"; cuộn ô "Nhiệm vụ hôm nay".
- [x] D6. **Đấu chữ**: `games/charDuel.ts`, `games/duelRound.ts` (+ test), nhánh `dau-chu` trong `gamePlay.ts`, `GAME_KINDS`, bàn
  `ban-dau-chu` + biển "Đấu chữ" (`scene.json` `gameTables`), bảng cách chơi (`gameGuides.ts`), thưởng `earnGame` Đấu chữ.
- [x] D7. **Lưu Thương**: `games/{luuThuong,luuThuongRound,ghepTu}.ts` (+ test), `luuThuong.ts`, `ui/luuHud.ts` + `luuHud.css`, `luu-thuong`
  trong `MINI_GAME_KINDS` / `miniGames` đặc tả, NPC `thi-ong` `tu-tai` `tai-nu` (`rung-truc.json` — Khúc Thuỷ Đài để trống làm cảnh, chén
  trôi trang trí giữ), thưởng `luu-thuong` (`wallet.dart`, `walletRules.ts`), `__hocXaLuu`, bảng cách chơi, `trucLamHudPreview` `&hud=luu`.
- [x] D8. **Măng chữ** + nguồn nhặt Sổ từ: bỏ thẻ đố khi hái măng to (`zones/mang.ts` ↔ `journey/mang.dart`, `ui/mangHud.ts`), măng to
  luôn được **2 Măng to**; R-VAT-8 bỏ đường nhặt `sach` / `on`, `bai` → "học buổi"; `learnButton.ts` nếu chết.

**Phần D xong (worktree `go-luong-hoc`, 2026-11-22).** Ghi chú khi làm:
- Đã xoá luật: R-SACH-1…4, R-NV-1…3, R-LUU-1…5 (xoá cả 3 nhóm), R-ON-1…5, R-DAU-1/2, R-HANH-8, R-MANG-4, R-VA-5. Sửa: R-ON-8 (cuộn 4 ô
  "Sắp có"), R-DIEU-7 (bỏ chấm son), R-VUNG-1/2/3, R-HANH-3 (chỗ mở = lớp học, chưa có), R-GIAO-1/2, R-TIEN-2/3 (+ nhãn R-TIEN-5…7),
  R-MANG-3 (măng to luôn 2), R-VA-4, R-AM-3/5, R-TU-1/2/3/5, R-VAT-6/8, R-NPC-1/2/4/6/11, R-HUD-4, R-BANDO-2, R-TUI-1, R-THANH-1. Chưa chép
  online — phiên chính chép một lượt sau khi gộp.
- A5 làm trước một phần: thưởng ôn / nhiệm vụ / chuỗi ngày đã gỡ (`wallet.dart`, `RewardKind` còn learn + game*); thưởng lớp (+50) là A.
- `openWordLesson` (cầu nối + màn bài từ Flutter) giữ nguyên cho buổi học (A/C3); `main.ts` không còn chỗ mở (đã gỡ `openWordLesson` phía
  ghép) — phần B4 thêm lại khi có `lopHoc.ts`. `tuVung/cauHoi.ts` giữ bộ dựng câu (bỏ `luotOn`, `dangTheoBac`); `review_parts.dart` giữ.
- Chuỗi thiết kế còn trong `design/l10n/vi.arb` (studyGuide*, daily*, library*, book*, review*, scrollTile*, cuộn "Đọc sách / Từ đã
  học / Nhiệm vụ hôm nay") — phiên thiết kế xoá; dải gợi ý Tạp hoá (`shopPoorHint`) đổi tạm "Học bài mới +10 · chơi cờ, gảy đàn cầm, bán
  nông sản cũng có Văn tiền." — cần chốt lại ở phiếu C. Ảnh hình `xem-bang`, `doc-sach-nut`, `tu-hoc` trong `design/icons/` không còn dùng.
- `learnButton` + `zones/zones.ts` (`ZONE_CONTENT` rỗng) còn — dọn chung với `openLesson` cũ (gđ 6 V-80), ngoài phần D.

## Luật sẽ sửa / xoá / thêm
- **Thêm**: nhóm LOP R-LOP-1…7.
- **Xoá (đánh "bỏ")**: R-SACH-1…4 · R-HANH-3, R-HANH-8 · R-ON-1…5 (R-ON-8 thu về cuộn còn lại, hoặc bỏ nếu quyết 2) · R-NV-1…3 (nếu quyết 1)
  · R-DAU-1, R-DAU-2 · R-LUU-1…5 · R-MANG-4 · R-VA-5.
- **Sửa**: R-VUNG-1 (trấn **có** lớp học trên núi; từ mới chỉ học ở lớp + từ gắn vật; không ôn / đố ở đâu khác) · R-VUNG-2 · R-VUNG-3 (bài
  mở từ Mặc Ông) · R-TU-1 (nguồn "sổ từ Tàng Thư Các" → dữ liệu khoá; bỏ chỗ hình ở trang sổ / kết quả ôn) · R-TU-2 (dùng cho buổi học +
  bài kiểm tra, bỏ "ôn") · R-TU-5 (thêm khoá cất mới) · R-VAT-8 · R-TIEN-2, R-TIEN-3 · R-AM-3, R-AM-5 · R-DIEU-7 · R-GIAO-1/2 (bỏ bàn Đấu chữ) ·
  R-NPC-* (Mặc Ông ở lớp; thủ thư thôi cho mượn; văn nhân / Trúc Lão bỏ) · R-HUD-4 (thêm màn khoá học, chứng chỉ) · R-VA-4 (bồ đoàn không
  còn "tự học").
- **Giữ nguyên**: R-VAT-1…7, R-MANG-1…3/5, R-CO-*, R-CAM-*.

## Thứ tự làm đề xuất
Trả lời 1–5 → A1 (sổ + đồng bộ online) → D1–D8 + A2–A5 (song song: worktree "go-luong-hoc" (D) và "lop-hoc-du-lieu" (A); D6/D7 đụng đặc
tả → qua `/canh` một lượt) → concept chốt → B1–B5 → phiếu UI chốt → C1–C5 → build + thử máy.

## Kiểm tra cuối
dart tool/check.dart --changed · cd web && npx tsc --noEmit && npm test && npm run build · cd app && flutter analyze ·
flutter test -r failures-only test/journey test/lesson · dart tool/rule_trace.dart
