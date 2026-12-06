# Vòng học thầy Thung Trúc + Sổ tiến độ HSK + Thi lên cấp (V-353)
- Yêu cầu: chốt của người dùng 2026-12-06 (`docs/y_tuong/2026-12-06-chien-luoc-thi-truong.md` "Đã chốt" câu 5, 6 + §5 PHẢI):
  "Vòng học mỗi vùng: thầy giảng 3–5 phút → 2 trò dùng từ vừa học → thử thách cuối bài → dấu ấn / tiền", làm **Thung Trúc
  (HSK 1–2) trước** rồi nhân ra; giáo trình bám **đề cương HSK 3.0 + bài tự soạn** (không chép bài khoá 《新HSK教程》, không nêu
  tên sách); kèm **Sổ tiến độ HSK** ("HSK 1: 312/500 từ đã gặp · 9/40 bài") và **Thi lên cấp** cuối vùng (một lần, có chấm,
  giấy chứng nhận trong game).
- Loại: thêm + sửa hành vi + dữ liệu + giao diện · Cỡ: **lớn** (chia 6 đợt) · Trạng thái: **đang làm** (duyệt 2026-12-06)
- Nối tiếp: V-333 (`docs/tasks/2026-12-05-mac-ong-co-ban.md` — khoá HSK đã rời Học Đường, R-LOP-10 "cơ chế học ở vùng chờ người
  dùng quyết"), V-324/325 (khung trò Long Cung theo bài), V-243 (buổi giảng bảng đen).
- Đề xuất gộp: **gộp cả 3 phần vào một kế hoạch** — Thi lên cấp dùng lại ~80 % khoá học có sẵn (R-LOP-4/5: 30 câu, đạt 24, trượt thi
  lại ngày mai, giấy chứng nhận), Sổ tiến độ chỉ là phép đếm trên dữ liệu vòng học; tách ra thì phải sửa course.dart / cầu nối hai
  lần. Phần **giao diện mới** của cả ba đi chung một phiếu (đợt 4), chờ thiết kế.

## Hiện trạng (đã dò)

| Mảng | Có gì | Thiếu / lệch |
|---|---|---|
| Sổ từ HSK 3.0 | `zones/sach/hsk30-1.ts` **500 từ**, `hsk30-2.ts` **772 từ** (nghĩa Việt + câu tự soạn, `tu:check`) | — |
| Giáo trình bài | `zones/tuVung/bai.ts`: 50 bài × 6–7 từ (25 HSK 1 + 25 HSK 2) — **chỉ ≈ 310 từ, theo danh sách HSK 2.0 cũ**; course.dart `courseRanges {1: (1,25), 2: (26,50)}`; R-LOP-4 "HSK 1: 152 từ" | ≈ 960 từ HSK 3.0 cấp 1–2 **chưa thuộc bài nào** → phải chia lại bài |
| Âm | âm từ + câu (R-AM-5, `am.g.ts`); âm giảng tiếng Việt `design/am/giang/` 519 câu (Azure, `npm run am:giang -- --cap 1`) | âm giảng cho bài mới phải sinh lại; soát độ phủ âm từ cấp 1–2 |
| Buổi giảng | `buoiGiang.ts`, `buoiGiangKhung.ts`, `buoiGiangThay.ts`, `zones/lopHocGiang.ts`, `lopHocBuoi.ts`, `bangGiang*.ts`, `ui/bangDen.ts` (R-LOP-8/9) — bảng đen 3D, thầy nói, 3 câu hỏi xen | gắn chặt **trong nhà Học Đường** (`LectureSpec` hệ nhà, Mặc Ông đi lên bục) |
| Khoá + thi + chứng chỉ | `app/lib/journey/course.dart` (một nguồn luật), `zones/lopHoc*.ts`, `ui/lopHocPanel.ts` / `lopHocTrang.ts` (màn lớp: lộ trình buổi + ô kiểm tra), cầu nối `getCourse` / `courseAct` / `openCourse` | HSK 1–2 hiện **không học được ở đâu** (R-LOP-10); chưa có thử thách cuối bài, dấu ấn |
| Trò 2D | khung trò Long Cung theo bài (`tuVungTro*.ts`, `games/tuVungTro/*`, `zones/troLuu.ts`, Flutter `tro.dart` / `diem_tro.dart`, R-TRO-1…19, R-DIEM) — 4 cơ chế: ghép đôi tính giờ (Cua về vỏ), gợi nhớ chủ động (Câu chữ), câu (Dây ngọc), nghe → chữ (Lặn tù và) | **gắn cứng** giáo trình `GIAO_TRINH_HSK4` (20 bài), vỏ đáy biển |
| Thung Trúc | `design/scene/rung-truc.json`: Vọng Trúc Đình (đình 6 cạnh có ghế, (−31; −30)), Trúc Lư (nhà tranh), NPC `truc-ong` (lão tiều phu mua măng), `cam-nu`; trò hái măng chữ, Lưu Thương, đàn cầm | **chưa có thầy + chỗ dạy** |
| Tiền | Văn tiền: học buổi mới +10, chứng chỉ +50 (R-TIEN-2); trò cho điểm riêng từng quỹ (R-DIEM-1) | chưa có "dấu ấn" |
| Tiến độ | `progress_store.dart`: `tu-vung.bai`, `tu-vung.da-hoc`, `lop-hoc.dang-ky`, `lop-hoc.thi`, `tro.sao` | chưa có màn tổng tiến độ theo cấp |

## Vòng học đề xuất (một bài)

```
Nói thầy Thung Trúc ─► màn lớp (dùng lại màn lớp Mặc Ông, tab HSK 1 / HSK 2) ─► ô bài kế "Bài n · <chủ đề>"
  1. Nghe giảng   — ngồi ở chỗ dạy, bảng 3D, ~12 từ, 3–5 phút, 3 câu hỏi xen (R-LOP-8 nguyên nhịp)      → +10 Văn (như nay)
  2. Trò 1        — màn 2D, ván 12 lượt chỉ từ của bài (R-TRO-4: không hỏi lại từ sai)                    → điểm quỹ trò
  3. Trò 2        — trò thứ hai, cơ chế khác (ví dụ ghép đôi + nghe → chữ)                                   → điểm quỹ trò
  4. Thử thách    — 10 câu trên bảng (giao diện kiểm tra R-LOP-4 thu nhỏ), chỉ chấm khi nộp, đạt ≥ 8         → +1 dấu ấn + Văn (lần đầu)
Xong 4 bước = bài xong → bài kế mở. Hết bài của cấp → "Thi lên cấp" (R-LOP-4: 30 câu từ toàn cấp, đạt 24, trượt thi lại ngày mai)
  → giấy chứng nhận "HSK n · Thung Trúc Gió Hát · Thầy <tên>" + 50 Văn.
Sổ tiến độ (Túi đồ / màn lớp): "HSK 1 · 312 / 500 từ đã gặp · 9 / 40 bài · 9 dấu ấn · Thi lên cấp: chưa".
```

Ràng buộc giữ: **không** lịch ôn / đến hạn / hỏi lại từ sai / kho từ sai (V-206) — thử thách và thi là **kiểm tra một lần** (làm lại
được thì đề rút mới, không ưu tiên từ sai); trò là **màn 2D phủ cảnh** (R-TRO-1); màn **ngang là chính**; không backend; chữ Hán
chỉ là nội dung học (biển / dấu ấn / tên chỉ tiếng Việt — R-HUD-4).

## Phạm vi

**Sẽ sửa**
- Sổ luật: `docs/testing/quy_tac/LOP.md` (R-LOP-1/2/3/4/5/10), **nhóm mới `VONG.md`** (vòng học theo vùng) + mục lục
  `docs/testing/quy_tac.md`, `TRO.md` (R-TRO-1/2/3/19 + trò Thung Trúc), `DIEM.md` (R-DIEM-1 thêm 2 quỹ), `TIEN.md` (R-TIEN-2),
  `TU.md` (R-TU-1 giáo trình mới), `NHIEM.md` (R-NHIEM-4), `NPC.md` (thầy Thung Trúc) → `/dong-bo-quy-tac`.
- Dữ liệu: **mới** `web/src/zones/giaoTrinh/hsk12.ts` (giáo trình HSK 3.0 cấp 1–2 tự soạn: bài, chủ đề Việt, ~12 từ / bài) +
  test phủ đủ 500 + 772 từ; `zones/tuVung/bai.ts` / `tu.ts` (nguồn bài đổi sang giáo trình mới, giữ đọc mã `bai-01…50` cũ);
  `web/scripts/` sinh âm giảng (`am:giang`) cho bài mới.
- Logic web: `zones/lopHoc.ts`, `lopHocView.ts`, `lopHocThi.ts` (thêm thử thách 10 câu), `lopHocThoai.ts` (thoại thầy vùng, tham số
  hoá theo thầy), `zones/lopHocBuoi.ts` / `lopHocGiang.ts` (bài 12 từ, câu hỏi xen giữ ≤ 3), **mới** `zones/vongHoc.ts` (trạng thái 4
  bước, dấu ấn, sổ tiến độ — thuần), `games/tuVungTro/bai.ts` + `zones/troLuu.ts` (giáo trình theo vùng thay `GIAO_TRINH_HSK4` cứng),
  `zones/walletRules.ts` + `bridge/browserStore.ts` (ví thử), `zones/nhiemVu/trangThai.ts` + `chuong.ts` (bước HSK 1–2 hết "Sắp có",
  nơi làm = thầy Thung Trúc).
- Cảnh: `scene/spec.ts` (chỗ dạy theo vùng: `LectureSpec` + vị trí bảng / chỗ thầy / chỗ ngồi trong hệ cảnh, mặc định giữ Học Đường),
  `buoiGiang.ts` / `buoiGiangKhung.ts` / `buoiGiangThay.ts` (bỏ giả định "trong nhà Học Đường"), `player/npc.ts` (`NPC_IDS` thêm
  thầy), dựng bảng giảng ở chỗ dạy; `design/scene/rung-truc.json` **qua `/canh`** (NPC thầy, bảng, chỗ ngồi — không sửa tay trong
  phiên code).
- HUD: `ui/lopHocPanel.ts`, `ui/lopHocTrang.ts` (ô bài có 4 bước + dấu ấn), màn kết thử thách trên bảng (`zones/bangGiang.ts`,
  `ui/bangDen.ts`), Sổ tiến độ (`ui/bagPanel.ts` hoặc màn lớp — theo phiếu), 2 vỏ trò Thung Trúc (`tuVungTro*.ts`, `ui/tro/troArt.ts`).
- Ghép: `web/src/lopHoc.ts` (thầy vùng mở màn lớp), `web/src/tuVungTro.ts` (chỗ vào trò Thung Trúc), **mới** `web/src/vongHoc.ts`
  (nối giảng → trò → thử thách theo bài); `main.ts` chỉ vài dòng.
- Cầu nối: `docs/bridge.md` + `bridge/courseBridge.ts` + `app/lib/scene/course_event.dart` (`courseAct` thêm `thu-thach`;
  `getCourse` trả thêm `dauAn`; `openCourse` nhận `teacher` / `region` thầy vùng — đã có trường).
- Flutter: `app/lib/journey/course.dart` (khoảng bài theo giáo trình mới, thử thách, dấu ấn, bài xong = đủ 4 bước),
  `progress_store.dart` (khoá mới `vong-hoc.dau-an`, `vong-hoc.buoc`), `wallet.dart` (`RewardKind.stamp`), `tro.dart` /
  `diem_tro.dart` (2 trò + 2 quỹ mới); test `app/test/rules/lop_hoc_test.dart`, **mới** `vong_hoc_test.dart`.
- `.claude/skills/lead/SKILL.md` Bản đồ tính năng: dòng "vòng học vùng / thầy Thung Trúc / sổ tiến độ".

**Cần kiểm tra**
- Màn trò Long Cung (4 trò, 20 bài 《新HSK教程4》) vẫn chạy y nguyên sau khi tham số hoá giáo trình; dữ liệu `tro.sao` cấp lưu `0` / `4`
  (R-TRO-8) vẫn đọc được.
- Mặc Ông / khoá Bộ thủ (R-LOP-2/3, R-LOP-8 buổi Bộ thủ), Học Đường vào lớp / ra sân (R-LOP-9) — buổi giảng tham số hoá không lệch.
- Túi đồ · Sách: giấy chứng nhận HSK cũ (Thầy Mặc Ông) vẫn mở; đồ treo `chung-chi-1/2`.
- Trò Thung Trúc có sẵn (hái măng chữ, Lưu Thương, đàn cầm — R-MANG, R-CAM) không bị chỗ dạy / NPC mới chắn lối.
- Sổ từ (`tu-vung.da-hoc`), thẻ từ gắn vật (R-VAT) — nguồn "từ đã gặp".
- Canvas 3D `?dang=…` buổi giảng (`buoiGiangPreview.ts`), `designPreview.ts`.
- fps: thêm 1 NPC + 1 bảng + vài ghế ở Thung Trúc ≈ +3–5 draw call.

**Không đụng**
- Long Cung / Long Vương (V-332) — nhân vòng học sang các vùng khác là **việc sau** (kế hoạch này chỉ làm khung tham số hoá + Thung Trúc).
- Soát bài khoá `zones/giaoTrinh/hskK4*.ts` (rủi ro bản quyền §7) — việc riêng.
- Khoá Nhập môn của Mặc Ông (V-333 nhiệm vụ 7), onboarding "5 phút đầu", Firebase Analytics, mua trong app.
- Văn tiền / tiệm / quỹ điểm trò cũ — chỉ thêm khoản, không đổi giá.

## Đã chốt (người dùng 2026-12-06)

1. Cỡ bài **~12 từ** — HSK 1 = 40 bài, HSK 2 = 64 bài; trước mắt **chỉ từ + câu ví dụ**, ngữ pháp để sau.
2. Thầy + chỗ dạy: **xây học đường tre MỚI** (không dùng Vọng Trúc Đình) → ảnh concept trước (QĐ 0006): phiếu
   `docs/phieu_thiet_ke/2026-12-06-concept-hoc-duong-tre.md`, **chưa dựng công trình**. Thầy "Lão Trúc" (mã `thanh-truc` — đề xuất "Trúc Lâm tiên sinh" đổi vì "Trúc Lâm" là tên vùng cũ bị cấm, R-HANH-1) dựng **bằng khối**, đặt
   **tạm** ở chỗ trống gần lối chính Thung Trúc ("tạm, chờ học đường tre") để vòng học chạy được; phiếu ảnh 4 góc thầy cho `/tai-nguyen`.
   Trong lúc chờ học đường: buổi giảng / thử thách / thi của thầy vùng làm ở lớp chung (dùng lại chỗ dạy Học Đường) — xem nhiệm vụ 12.
3. Luật vòng học như đề xuất câu 4, 6, 7, 8: thử thách mở khi **mỗi trò đã chơi ≥ 1 ván**; thử thách **10 câu đạt ≥ 8**, trượt làm lại ngay,
   đề rút mới (không ưu tiên từ sai — V-206); đạt lần đầu **1 "Ấn trúc" + 10 Văn**, bài kế mở; giữ +10 Văn nghe giảng bài mới; thi lên cấp
   30 câu đạt 24, trượt thi lại hôm sau, đề rút đủ 500 / 772 từ; giấy chứng nhận ghi **vùng + thầy**.
4. Hai trò: dùng lại **ghép đôi** (Cua về vỏ) + **nghe → chữ** (Lặn tù và), vỏ tre; **Sổ tiến độ** ở Túi đồ · Sách + một dòng trên màn lớp.
5. Tiến độ cũ: từ đã học cũ tính **"đã gặp"**; bài mới không tự đánh xong; **chứng chỉ cũ giữ**.

## Giả định / cần quyết định (bản đề xuất gốc — đã trả lời ở mục "Đã chốt")

1. **Cỡ bài** (500 + 772 từ chia bao nhiêu bài?). Giảng 3–5 phút ≈ 10–13 từ theo nhịp R-LOP-8 (≈ 15 s / từ + 3 câu hỏi); trò ván 12 lượt
   cần ≥ 12 từ. → **Đề xuất A: ~12 từ / bài — HSK 1 = 40 bài, HSK 2 = 64 bài**, gom 5 bài / "chương" chỉ để hiện trên lộ trình.
   B: 20 từ / bài (25 + 39 bài) — giảng 6–7 phút, vượt 3–5 phút. C: giữ 50 bài cũ (chỉ ≈ 310 từ — không đạt "500 từ").
2. **Nội dung bài tự soạn**: A (**đề xuất**) chỉ từ + câu ví dụ đã có trong sổ (như buổi giảng nay) — làm được ngay; B thêm **1 điểm ngữ
   pháp đề cương HSK 3.0 / bài** (mẫu câu trên bảng + lời giảng) — đúng "bám đề cương" hơn nhưng phải soạn ~100 điểm + âm giảng +
   bảng mẫu câu mới → đề xuất làm **đợt sau** khi vòng chạy ổn.
3. **Thầy Thung Trúc + chỗ dạy** (memory: mỗi vùng 1 thầy + kiến trúc dạy; đóng băng cảnh đẹp). → **Đề xuất A: thầy mới "Trúc Lâm
   tiên sinh"** (ẩn sĩ áo trắng xanh, quạt lông — hợp đàn cầm / Lưu Thương của vùng), **dạy ở Vọng Trúc Đình có sẵn** + một bảng giảng
   tre / đá nhẵn (không chữ ngoài giờ học) + 4–6 đệm ngồi → việc nhỏ, **không cần concept** (QĐ 0006 miễn); thầy dựng **bằng khối** trước
   (R-NPC-1 cho phép), model `/tai-nguyen` sau. B: giao luôn cho **Trúc Ông** (đã có, nhưng là tiều phu mua măng). C: công trình dạy
   mới (thư đường trúc) → phiếu concept Gemini trước, chậm 1 vòng duyệt.
4. **Cổng giữa các bước**: A (**đề xuất**) đi đúng vòng — trò 1, trò 2 mở sau khi nghe giảng; thử thách mở khi **mỗi trò đã chơi hết ≥ 1
   ván** (sao bao nhiêu cũng được); bài kế mở khi **đạt thử thách**. B: chỉ bắt nghe giảng, trò tuỳ chọn. Xem lại bài cũ / chơi lại trò
   luôn được, không thưởng lại.
5. **2 trò của Thung Trúc**: → **Đề xuất: dùng lại 2 cơ chế đã có** đổi vỏ tre — **ghép đôi tính giờ** (cơ chế Cua về vỏ → "Măng về
   giỏ") + **nghe → chữ** (cơ chế Lặn tù và → "Gió qua rừng trúc"); tên trò, chủ trò (NPC có sẵn `cam-nu` / `truc-ong`?) và hình chờ phiếu.
   Trước khi có hình: trò chạy được với **khung hình Long Cung chỉ ở `npm run dev` / `?tro=`**, không vào app (không dựng tạm giao diện).
6. **Thử thách cuối bài**: → **Đề xuất: 10 câu = 10 từ khác nhau của bài**, dạng trộn R-TU-2 (a, c, d, b/e nghe), làm trên bảng giảng
   (giao diện kiểm tra R-LOP-4 có sẵn, chỉ chấm khi nộp), **đạt ≥ 8**; trượt → **làm lại ngay** được (đề rút lại ngẫu nhiên, không ưu tiên
   từ sai — V-206), không chờ ngày mai như thi lên cấp.
7. **Dấu ấn + tiền**: → **Đề xuất: đạt thử thách lần đầu = 1 dấu ấn "Ấn trúc"** (con dấu son, chữ Việt / hình trúc, không chữ Hán —
   R-HUD-4) **+10 Văn**; giữ +10 Văn khi nghe giảng bài mới (R-TIEN-2) → mỗi bài tối đa +20; dấu ấn chỉ để đếm / khoe trên Sổ tiến độ (đủ
   bài một chương = dấu ấn chương? → để sau). Thi lên cấp đạt +50 như R-LOP-5.
8. **Thi lên cấp**: → **Đề xuất giữ luật R-LOP-4/5** (30 câu, đạt 24, trượt thi lại từ 0 giờ hôm sau, "Thi ngay" vẫn có) nhưng đề rút từ
   **toàn bộ 500 / 772 từ HSK 3.0**, mở khi **xong hết bài của cấp**; làm ở chỗ dạy Thung Trúc; giấy chứng nhận ghi **vùng + thầy Thung
   Trúc**. "Khoe được" = mở giấy toàn màn để chụp màn hình; **nút chia sẻ ảnh** (gói `share_plus`) → để sau (cần quyết thêm gói).
9. **Tiến độ cũ** (bài `bai-01…50`, chứng chỉ HSK 1/2 thi theo bộ 152 từ): → **Đề xuất**: từ đã học cũ tính **"đã gặp"**; bài mới **không**
   tự đánh xong (người cũ học lại từ bài 1 theo giáo trình mới, không mất Văn đã nhận); **chứng chỉ cũ giữ nguyên, vẫn tính đã đạt cấp**
   (chưa ra mắt, người dùng thật gần như chưa có).
10. **"Từ đã gặp"** trong Sổ tiến độ: → **Đề xuất = từ của cấp đã được thầy giảng** (`tu-vung.da-hoc`) ∪ từ gặp qua thẻ vật (R-VAT); **không**
    tính từ chỉ thấy trong trò / nhiễu. Sổ tiến độ đặt ở **Túi đồ · Sách** (đầu ngăn) + một dòng tóm tắt trên màn lớp của thầy — vị trí chốt
    ở phiếu.

## Luật đề xuất (ghi sổ khi được duyệt — bản nháp, sửa theo trả lời câu 1–10)

- **Nhóm mới `VONG` — vòng học theo vùng** (`docs/testing/quy_tac/VONG.md`, mục lục thêm 1 dòng):
  - **R-VONG-1** Vòng một bài: nghe giảng → trò 1 → trò 2 → thử thách; cổng mở bước (câu 4); bài xong = đạt thử thách; bài kế mở; xem lại
    / chơi lại không thưởng lại. Ví dụ: bài 3 nghe giảng xong, trò 1 chơi 1 ván 0 sao, trò 2 chưa → thử thách khoá; trò 2 chơi xong → mở.
  - **R-VONG-2** Thử thách cuối bài: 10 câu, dạng trộn R-TU-2, chỉ chấm khi nộp, đạt ≥ 8, trượt làm lại ngay, đề rút lại, **không ưu tiên
    từ sai, không lưu từ sai** (V-206). Bỏ giữa chừng → không tính.
  - **R-VONG-3** Dấu ấn + thưởng: đạt lần đầu +1 dấu ấn + 10 Văn ("+10 · Thử thách bài n"); không thưởng lần hai.
  - **R-VONG-4** Sổ tiến độ HSK: mỗi cấp của vùng "<a> / <tổng> từ đã gặp · <b> / <số bài> bài · <c> dấu ấn · Thi lên cấp: chưa / đạt
    dd/mm (điểm)"; định nghĩa "đã gặp" (câu 10).
  - **R-VONG-5** Thầy vùng: Thung Trúc = thầy <tên> ở <chỗ dạy>, dạy HSK 1 + HSK 2 (tab màn lớp); các vùng khác "chưa có thầy" tới khi
    nhân ra (R-LOP-10 giữ cho vùng chưa có).
  - **R-VONG-6** Lưu + tiến độ cũ (câu 9) · **R-VONG-7** Chạy trình duyệt (ví thử, `?tien=xoa`).
- **LOP**: R-LOP-1/10 (HSK 1–2 có thầy Thung Trúc), R-LOP-3 (buổi = bài giáo trình HSK 3.0 mới, số bài theo câu 1), R-LOP-4 (đề rút từ
  500 / 772 từ; mở khi xong hết bài; làm ở chỗ dạy vùng), R-LOP-5 (giấy ghi vùng + thầy), R-LOP-8/9 (buổi giảng ở chỗ dạy của vùng —
  đình mở, thầy đi tới bảng, nhân vật ngồi đệm).
- **TRO**: R-TRO-1 (chỗ vào trò Thung Trúc qua bước vòng học), R-TRO-2/3 (màn = bài của giáo trình vùng; Thung Trúc HSK 1–2), R-TRO-19
  (tên 2 trò mới) + 1–2 dòng cơ chế (dùng lại R-TRO-10 / R-TRO-16 với vỏ tre). **DIEM** R-DIEM-1: 2 quỹ mới (đơn vị theo phiếu).
- **TIEN** R-TIEN-2: thêm "đạt thử thách bài lần đầu +10". **TU** R-TU-1: giáo trình bài HSK 3.0 tự soạn (`giaoTrinh/hsk12.ts`), mỗi từ
  cấp 1–2 thuộc đúng 1 bài. **NHIEM** R-NHIEM-4: bước HSK 1–2 hết "Sắp có", nơi làm = thầy Thung Trúc. **NPC**: thêm thầy Thung Trúc
  (thế khối khi thiếu model, cử chỉ sống động như NPC khác).

## Phiếu thiết kế cần soạn (`/ui-apply phieu`, `/tai-nguyen`)

| Phiếu | Nội dung | Chặn nhiệm vụ |
|---|---|---|
| `docs/phieu_thiet_ke/2026-12-06-vong-hoc-thung-truc.md` | màn lớp thầy vùng (dùng lại màn lớp + cột tab Mặc Ông — ghép với phiếu `2026-12-05-lop-mac-ong-co-ban.md`, không soạn trùng): ô bài có **4 bước + dấu ấn**, ô "Thi lên cấp"; bảng kết thử thách (dấu ấn đóng xuống); giấy chứng nhận bản Thung Trúc; **Sổ tiến độ HSK** (Túi đồ · Sách + dòng tóm tắt) — màn ngang trước | 13, 14, 15 |
| `docs/phieu_thiet_ke/2026-12-06-tro-thung-truc.md` | 2 vỏ trò tre (nền, Tiểu Mặc 4 tư thế, chủ trò, màn chọn bài nhiều trang cho 40 / 64 bài), tên trò + đơn vị quỹ — ảnh Gemini | 16 |
| `docs/phieu_thiet_ke/2026-12-06-nhan-vat-thay-thung-truc.md` | bộ ảnh 4 góc thầy (theo câu 3) → `/tai-nguyen` | 11 (model; thế khối không chặn) |
| (chỉ khi câu 3 chọn C) `2026-12-06-concept-thung-truc-cho-day.md` | concept công trình dạy | 10 |

## Nhiệm vụ

Ký hiệu: **[ngay]** làm được ngay khi kế hoạch duyệt · **[chờ TK]** chờ thiết kế · **[chờ QĐ n]** chờ trả lời câu n.

### Đợt 0 — quyết định + sổ luật
- [x] 0. Hỏi người dùng câu 1–10 (gom một lần), ghi trả lời vào "Giả định". (xong khi có trả lời) — xong 2026-12-06 (mục "Đã chốt").
- [x] 1. [ngay sau 0] Sổ luật: tạo `VONG.md` + sửa LOP / TRO / DIEM / TIEN / TU / NHIEM / NPC theo mục "Luật đề xuất" → `/dong-bo-quy-tac`
  (phiên chính chép một lượt sau gộp). (`docs/testing/quy_tac/*` · xong khi `dart tool/rule_trace.dart --pending` chỉ còn luật mới chờ chép) — xong: `VONG.md` R-VONG-1…7 + LOP/TRO/DIEM/TIEN/TU/NHIEM; chờ phiên chính chép online.
- [x] 2. [ngay sau 0] Soạn 3 phiếu thiết kế ở bảng trên (`/ui-apply phieu`, `/tai-nguyen` phiếu nhân vật). (xong khi phiếu nằm trong
  `docs/phieu_thiet_ke/` + dòng sổ việc "chờ thiết kế") — xong: 4 phiếu `2026-12-06-{concept-hoc-duong-tre,nhan-vat-thay-thung-truc,vong-hoc-thung-truc,tro-thung-truc}.md`.

### Đợt 1 — dữ liệu giáo trình (zones · làm ngay sau câu 1, 2)
- [x] 3. Giáo trình HSK 3.0 cấp 1–2 tự soạn: `zones/giaoTrinh/hsk12.ts` — bài (mã `h1-01…`, `h2-01…`), chủ đề tiếng Việt, ~12 từ / bài,
  thứ tự dễ → khó (chào hỏi, số, người… theo nhóm chủ đề đề cương, **không** theo thứ tự bài sách). Test `hsk12.test.ts`: mỗi từ của
  `hsk30-1/2` thuộc đúng 1 bài, bài ≥ 12 từ (ván trò), tên bài không chữ Hán; `npm run tu:check` xanh. (xong khi vitest + tu:check xanh) — xong: 40 + 64 bài, tu:check xanh.
- [x] 4. Nối nguồn bài: `zones/tuVung/bai.ts` / `tu.ts` đọc giáo trình mới cho cấp 1–2 (mã bài cũ `bai-01…50` vẫn tra được → "đã gặp");
  `baiKeTiep` theo giáo trình mới. Test `tu.test.ts`, `bai.test.ts`. (xong khi xanh) — xong (giáo trình mới qua `KHOA_SO_BAI`, bài cũ → đã đăng ký + đã gặp).
- [ ] 5. Âm: soát độ phủ âm từ + câu cấp 1–2 (`am-tu.sh --chi`), sinh âm giảng bài mới `npm run am:giang -- --cap 1` / `--cap 2`
  (máy người dùng, khoá Azure) → `npm run am`. (xong khi `lopHocGiang.g.ts` phủ mọi câu giảng bài mới; thiếu âm thì buổi đọc thầm như nay) — **chưa làm**: âm giảng bài mới cần Azure trên máy người dùng (`npm run am:giang -- --cap 1`, `--cap 2`); chưa có thì buổi đọc thầm.

### Đợt 2 — luật thuần + Flutter + cầu nối (làm ngay sau đợt 0; không dính giao diện)
- [x] 6. Flutter một nguồn luật: `course.dart` — khoảng bài theo giáo trình mới (thay `courseRanges` cứng), thử thách (`thuThach(level,
  lesson, correct, total)`: 10 câu, đạt 8, thưởng lần đầu), dấu ấn, cổng bước (câu 4: đọc `tro.sao` của 2 trò theo bài), thi lên cấp mở khi
  xong hết bài; `progress_store.dart` khoá `vong-hoc.dau-an` (+ `vong-hoc.buoc` nếu cần); `wallet.dart` `RewardKind.stamp`/khoản thử thách;
  tiến độ cũ (câu 9). Test `app/test/rules/lop_hoc_test.dart` + **mới** `vong_hoc_test.dart` (ví dụ của R-VONG-1…6). (xong khi `flutter test` xanh) — xong.
- [x] 7. Cầu nối: `docs/bridge.md` trước — `courseAct {act: 'thu-thach', cap, lesson, correct, total}` → `{state, amount, dauAn}`; `getCourse`
  thêm `dauAn: ['h1-01', …]`; `openCourse.teacher/region` = thầy Thung Trúc. Hai phía cùng lúc: `bridge/courseBridge.ts`,
  `app/lib/scene/course_event.dart`; test `course_event_test.dart`. (xong khi test hai phía xanh) — xong (`tro` / `thu-thach`, `stamp`, `stamps` / `played`).
- [x] 8. Luật web (chép từ Dart): `zones/lopHoc.ts` / `lopHocView.ts` (khoá theo thầy: Mặc Ông = Nhập môn + Bộ thủ, thầy Thung Trúc = HSK
  1, 2), **mới** `zones/vongHoc.ts` (trạng thái 4 bước mỗi bài, dấu ấn, `soTienDo(cap)` → {gap, tong, baiXong, soBai, dauAn, thi}),
  `zones/lopHocThi.ts` (đề thử thách 10 câu từ bài; đề thi cấp rút từ toàn 500 / 772 từ), `zones/walletRules.ts` + `bridge/browserStore.ts`
  (ví thử), `zones/nhiemVu/trangThai.ts` + `chuong.ts` (bước HSK 1–2 làm ở thầy Thung Trúc). Test `vongHoc.test.ts`, `lopHocThi.test.ts`,
  `lopHocView.test.ts`, `nhiemVu/*.test.ts`. (xong khi `npm test` xanh) — xong phần luật (`zones/vongHoc.ts`, `lopHoc.ts`, ví thử); đề thử thách / thi theo bài: dùng lại `lopHocThi.ts`.
- [ ] 9. Trò theo giáo trình vùng: `games/tuVungTro/bai.ts`, `zones/troLuu.ts`, `tuVungTro.ts` — bỏ `GIAO_TRINH_HSK4` cứng, nhận giáo trình
  từ chỗ vào trò (`troTuVung` của đặc tả: thêm `giaoTrinh: 'hsk4' | 'hsk12'`, mặc định `hsk4` giữ Long Cung); cấp lưu `tro.sao` cho giáo
  trình mới (không đụng cấp `0` / `4` cũ); Flutter `tro.dart` / `diem_tro.dart` nhận 2 mã trò mới + 2 quỹ. Test `games/tuVungTro/*.test.ts`,
  `app/test/rules/tro_test.dart`: Long Cung bài 1–20 như cũ; Thung Trúc bài `h1-03` ván chỉ từ bài đó. (xong khi xanh hai phía) — **chờ** phiếu `tro-thung-truc` (tên trò, quỹ).

### Đợt 3 — cảnh: thầy + chỗ dạy (sau câu 3)
- [ ] 10. Chỗ dạy (câu 3 A): `/canh` sửa `design/scene/rung-truc.json` — NPC thầy đứng ở Vọng Trúc Đình, bảng giảng tre / đá (không chữ),
  4–6 đệm ngồi, `lessons.lecture` (vị trí bảng, chỗ thầy, chỗ ngồi, camera nghe giảng). `scene/spec.ts`: trường mới + mặc định giữ Học Đường;
  `scene:check` xanh; ≈ +3–5 draw call, đo fps trước / sau. (scene · xong khi Canvas 3D chụp đình có bảng + thầy, màn ngang)
  → câu 3 C: **[chờ TK]** concept trước. — **đổi**: không dùng Vọng Trúc Đình; chờ concept `2026-12-06-concept-hoc-duong-tre.md`.
- [x] 11. NPC thầy: `player/npc.ts` `NPC_IDS` + thế khối (áo theo câu 3), cử chỉ sống động (memory NPC cử chỉ), thoại `lopHocThoai.ts` tham số
  hoá theo thầy (chào; "Vào lớp — Bài n · <chủ đề>"; "Thử thách bài n"; "Thi lên cấp HSK n"; "Sổ tiến độ"; "Tạm biệt") — dùng hộp thoại NPC
  có sẵn. Model `.glb`: **[chờ TK]** phiếu nhân vật → `/tai-nguyen`. Test `lopHocThoai.test.ts`. (xong khi nói thầy ở `npm run dev` ra đúng lựa chọn) — xong phần khối + thoại gọn (Lão Trúc, Sổ tiến độ); "Vào lớp" chờ 12; model chờ phiếu nhân vật.
- [ ] 12. Buổi giảng ngoài Học Đường: `buoiGiang.ts` / `buoiGiangKhung.ts` / `buoiGiangThay.ts` đọc chỗ dạy từ đặc tả cảnh hiện tại (không giả định
  nhà Học Đường); bài ~12 từ, câu hỏi xen sau từ 3, 7, 11 (≤ 3); hết buổi → bảng gợi ý bước kế "Chơi trò · <tên trò 1>". Test `lopHocGiang.test.ts`,
  `lopHocBuoi.test.ts`, `bangGiang.test.ts`; soát Học Đường Bộ thủ không đổi. (ghép · xong khi buổi bài 1 chạy trọn ở Thung Trúc và buổi Bộ thủ ở
  Học Đường như cũ) — **chờ** học đường tre (10).

### Đợt 4 — giao diện (chờ thiết kế, trừ phần dùng lại nguyên thành phần)
- [ ] 13. [ngay — dùng lại] Thử thách trên bảng: tái dùng bảng kiểm tra R-LOP-4 (`zones/bangGiang.ts`, `ui/bangDen.ts`) với "Thử thách bài n",
  10 câu, nộp → kết quả đạt / chưa đạt + "Làm lại". Chỗ **dấu ấn đóng xuống** trên bảng kết: **[chờ TK]** (`2026-12-06-vong-hoc-thung-truc.md`). — **chờ** 12 + 9/16 (thử thách cần trò; dấu ấn chờ TK). — V-353: trang kết thử thách (đạt / chưa đạt, Ấn trúc đóng, phần thưởng) đã dựng theo 2026-12-06.4 (`ui/lopVungTrang.ts` `trangKetThuThach`, `LopHoc.moKetThuThach`); bảng 10 câu chưa nối — chờ 12 + 9/16.
- [x] 14. Màn lớp thầy vùng: ô bài 4 bước + dấu ấn, ô "Thi lên cấp", giấy chứng nhận bản Thung Trúc (`ui/lopHocPanel.ts`,
  `lopHocTrang.ts`, `ui/lopHocHoc.ts`). — xong V-353 (2026-12-06.4): `ui/lopVungTrang.ts`, `zones/lopVungView.ts`; lối "Vào lớp" tắt (`LOP_VUNG_MO`) tới khi có học đường tre.
- [x] 15. Sổ tiến độ HSK (Túi đồ · Sách + dòng tóm tắt màn lớp) — `ui/bagPanel.ts` (+ file ui mới theo phiếu), số liệu từ `soTienDo`. — xong V-353: `ui/bagSoTienDo.ts` (`theTienDo`), dòng tóm tắt đầu màn lớp.
- [ ] 16. **[chờ TK]** 2 vỏ trò Thung Trúc (nền, chủ trò, Tiểu Mặc, màn chọn bài nhiều trang) — `tuVungTro*.ts`, `ui/tro/troArt.ts`; chỗ vào trò =
  bước vòng học trên màn lớp + (tuỳ phiếu) chủ trò đứng trong cảnh. Trước đó chỉ mở bằng `?tro=…&giaoTrinh=hsk12` ở `npm run dev`.

### Đợt 5 — ghép + build
- [ ] 17. Ghép `web/src/vongHoc.ts` (mới): thầy → màn lớp → giảng → trò 1 → trò 2 → thử thách → (hết bài) thi lên cấp; `main.ts` vài dòng;
  trình duyệt chạy ví thử. Bản đồ tính năng `lead/SKILL.md`. (ghép · xong khi đi trọn vòng bài 1 ở `npm run dev`, ngang) — một phần: `web/src/vongHoc.ts` ghép thoại thầy (Sổ tiến độ); vòng đầy đủ chờ 12–16.
- [ ] 18. Kiểm tra cuối + `npm run build` (PowerShell) + ghi "chờ thử máy": Android ngang, vòng bài 1–2, thi HSK 1 bằng "Thi ngay", fps Thung Trúc. — build + kiểm xong (V-353 đợt 5).

Thứ tự làm song song gợi ý (sau câu trả lời): **A** = 3 → 4 → 5 (dữ liệu) · **B** = 6 → 7 → 8 (luật, chung file course) · **C** = 9 (trò) ·
**D** = 10 → 11 → 12 (cảnh, sau câu 3) — B và C cùng chạm `tro.dart` / lưu trò → xếp C sau 6.

## Kiểm tra cuối
dart tool/check.dart --changed · cd web && npx tsc --noEmit && npm test && npm run tu:check && npm run scene:check && npm run build
(PowerShell) · cd app && flutter analyze · flutter test -r failures-only test/rules/lop_hoc_test.dart test/rules/vong_hoc_test.dart
test/rules/tro_test.dart test/rules/nhiem_vu_test.dart test/scene/course_event_test.dart · dart tool/rule_trace.dart · dart tool/guard.dart ·
thử trình duyệt (ngang): ví thử mới → nói thầy Thung Trúc → bài 1 giảng → 2 trò → thử thách đạt → dấu ấn + 20 Văn → Sổ tiến độ "HSK 1 · 12 /
500 từ đã gặp · 1 / 40 bài · 1 dấu ấn"; Long Cung 4 trò + Mặc Ông Bộ thủ chạy như cũ.
