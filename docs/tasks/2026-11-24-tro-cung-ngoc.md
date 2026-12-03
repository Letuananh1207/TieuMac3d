# Trò chơi từ vựng 2D ở Cung Ngọc Đáy Biển (HSK 4) — khung chung + T1–T4 (V-262)
- Yêu cầu: phiếu ý tưởng `docs/y_tuong/2026-11-23-tro-choi-cung-ngoc.md` (người dùng chọn cả 4 trò 2026-11-23; "các game phải là 2D";
  nhiều màn ~10 từ / màn, ~100 màn / trò HSK 4, 20 màn / trang, 1–3 sao; **khoá màn**: qua màn trước mở màn sau, chơi lại lấy sao) +
  thiết kế `design/CHANGELOG.md` mục **2026-11-24.2** (5 ảnh mẫu ngang 844 × 390: `design/screens/TroCungNgoc-{cau-ca,dua-ca-ve-hang,
  mo-ngoc-trai,xau-chuoi-ngoc,chon-man}-ngang.png`).
- Loại: thêm tính năng (luật + dữ liệu + giao diện 2D + cầu nối + Flutter) · Cỡ: **lớn** (7 giai đoạn) · Trạng thái: **đang làm**
  (người dùng duyệt 2026-11-24, quyết 4 điểm — mục "Quyết định" cuối file). Đợt 1: K0 → K1 → K2 → K3 → K4 (T1) → K8; K5–K7 đợt sau.
- Bối cảnh: V-261 (`docs/tasks/2026-11-23-hoc-theo-vung.md` D1/D4 — mỗi vùng một cấp, Cung Ngọc = HSK 4, không khoá vùng / khoá học;
  khoá **màn trong trò** là riêng, người dùng chốt 2026-11-23).

## Phạm vi

**Sẽ sửa / thêm**
- Luật thuần (mới): `web/src/games/tuVungTro/` — `man.ts` (chia màn, khoá, sao), `de.ts` (sinh đề từ R-TU-2, số phương án theo trò, nghĩa
  ngắn), `van.ts` (máy ván chung: câu, mạng, giờ, kết quả), `cauCa.ts` · `duaCa.ts` · `moNgoc.ts` · `xauChuoi.ts` (tham số + luật riêng
  từng trò), `tachCau.ts` (tách câu ví dụ thành 4–7 "ngọc"), `tienDo.ts` (dạng lưu + gộp sao) — vitest cạnh từng file.
- Dữ liệu dùng lại: `web/src/zones/tuVung/{tu,cauHoi,am}.ts` (`napCap(4)`, `cauHoi`, `coAmTu`), `web/src/zones/sach/hsk30-4.ts` (đã có
  1 000 từ + câu ví dụ). `cauHoi.ts`: thêm tham số số phương án (mặc định 4 — không đổi lớp học).
- HUD 2D (mới): `web/src/ui/tro/` — `troCanvas.ts` (một `<canvas>` 2D phủ màn, khung 844 × 390 co vừa), `troArt.ts` (nạp sprite
  `ui/tro/*.webp` như `ui/aoArt.ts`), `chonManPaint.ts`, `cauCaPaint.ts`, `duaCaPaint.ts`, `moNgocPaint.ts`, `xauChuoiPaint.ts`,
  `troKetQua.ts` (chờ thiết kế), `tro.css`.
- Ghép (mới): `web/src/tuVungTro.ts` (như `gamePlay.ts` / `miniGames.ts`): chỗ vào trò, mở / đóng màn, `covered` (dừng vẽ 3D), đứng yên
  (R-VUNG-3), gửi cầu nối, ví thử; `main.ts` vài dòng.
- Đặc tả cảnh: `web/src/scene/spec.ts` `MiniGameSpec` thêm loại `tro-tu-vung` `{kind, game, at, guide?, cap}` (mặc định `[]` — cảnh cũ
  giữ nguyên); `design/scene/bong-lai.json` thêm 4 chỗ (việc `/canh` nhỏ, miễn concept — chỉ biển + nút); `zones/gameGuides.ts` 4 bảng
  cách chơi (R-GIAO-2).
- Cầu nối: `docs/bridge.md` (`getTro`, `troAct`, `setOrientation`), `web/src/bridge/{flutterBridge,browserStore}.ts`, mới
  `web/src/bridge/troBridge.ts`; Flutter `app/lib/journey/{tro.dart (mới), progress_store.dart, wallet.dart}`,
  `app/lib/scene/tro_event.dart` (mới), `app/lib/scene/scene_view.dart` (khoá ngang khi đang chơi); ví thử `web/src/zones/walletRules.ts`.
- Công cụ: `tool/cat_tro_cung_ngoc.py` (Pillow + numpy, như `tool/cat_bang_ao_ca.py`) → `design/icons/tro-cung-ngoc/*.png` +
  `LICENSES.md`, bản web `web/src/ui/tro/*.webp`.
- Sổ luật: nhóm mới `docs/testing/quy_tac/TRO.md` + mục lục; sửa R-TU-2, R-TIEN-3, R-TIEN-7, R-HANH-10 (dưới).
- `tool/check.dart`: không đổi LAYERS (`games/tuVungTro` thuộc `games` → chỉ import `zones`; `ui/tro` → `zones`; ghép ở gốc).

**Cần kiểm tra**: `main.ts` (`covered`, `paused`, lớp `mini-play` ẩn joystick / nút nổi), `ui/learnButton.ts` / nút nổi `miniGameSigns`
(dùng lại kiểu nút "Chơi …"), `zones/wallet.ts` `GameKind`, `app/lib/main.dart` (đang **xoay tự do** — dòng 30 không gọi
`setPreferredOrientations`; iOS Info.plist cho cả dọc + ngang), `.claude/skills/tai-nguyen/scripts/am-tu.sh` (chưa nhận cấp 4).

**Không đụng**: lớp học / bài kiểm tra (R-LOP-*, chỉ thêm tham số mặc định vào `cauHoi`), cảnh 3D ngoài 4 chỗ vào trò (không mesh trò,
không khu mới), các vùng khác (khung dùng chung nhưng chỉ bật ở `bong-lai`), multiplayer / bảng xếp hạng.

## Phát hiện khi khoanh phạm vi
- **Hướng màn**: app không khoá hướng (`main.dart:30` "Xoay tự do"), trong khi 5 ảnh mẫu đều ngang → cần quyết định Q2.
- **Âm HSK 4 chưa có**: `design/am/tu-vung/` 662 tệp (từ + câu của giáo trình cũ HSK 1–2); `CAU_NGHE = false` (`cauHoi.ts` — màn lớp học
  chưa có nút loa). T3 là trò nghe duy nhất → Q4.
- **Ôn đã bỏ (V-206)** → "từ sai tự vào danh sách ôn" của phiếu ý tưởng không có chỗ đến; thay bằng: thẻ kết quả liệt kê từ sai (chữ +
  pinyin + nghĩa) và **ván sau của cùng màn hỏi từ sai trước** (lưu trong tiến độ trò).
- **Nghĩa dài** (`'cô, dì (gọi phụ nữ lớn tuổi hơn); cô giúp việc'`) không vừa ô đề / nhãn hang → `nghiaNgan()` = nghĩa con đầu, bỏ ngoặc,
  ≤ 18 ký tự; hai phương án trùng nghĩa ngắn → đổi nhiễu (dùng `trungNghia` có sẵn).
- **Câu ví dụ không tách từ** → `tachCau.ts` tách khớp-dài-nhất theo sổ HSK 1–4 (câu chỉ dùng chữ cấp ≤ 4 — `tu:check`), dấu câu dính mảnh
  trước, gộp mảnh 1 chữ cho đủ **4–7 ngọc**; câu không tách được 4–7 → bỏ, lấy câu của từ khác trong màn.
- **Ảnh mẫu `chon-man`**: số 1–20 vẽ sẵn trong vỏ sò, dây nối hàng 2 đi phải → trái nhưng số 6–10 đánh trái → phải (lệch kiểu rắn), nút 11 /
  16 hồng mà có khoá → khi dựng: số + khoá + sao do code vẽ theo trạng thái, đường dây do code (đường rắn đúng thứ tự), vỏ sò cắt **một**
  mẫu hồng + một mẫu xám đã xoá số.
- **Ô số của mạng / điểm**: ô điểm tròn trên-phải trống → code ghi số câu đúng / tổng.
- Hai vật trên đáy dùng chung giữa các ảnh (nền đáy biển, khung đề, ô điểm, nút ×) → cắt một lần, dùng cho cả 5 màn.

## Giai đoạn và nhiệm vụ

### K0 — Sổ luật + cầu nối trên giấy (làm đầu, sau khi chốt Q1–Q4)
- [x] 0.1 Sổ `docs/testing/quy_tac/TRO.md` (mã dưới) + mục lục `quy_tac.md`; sửa R-TU-2 (trò được 3 phương án), R-TIEN-3 (bảng thưởng trò
  từ vựng), R-TIEN-7 (tiến độ trò trong ví thử), R-HANH-10 (hang / vỏ trai / bậc Cung Vỏ Sò có chỗ vào trò). → `/dong-bo-quy-tac`.
  (`docs/testing` · xong khi `dart tool/rule_trace.dart --pending` liệt kê đủ và đã đồng bộ online.)
- [x] 0.2 `docs/bridge.md`: `getTro` · `troAct` · `setOrientation` (dạng ở mục **Cầu nối**). (xong khi hai phía có tên + ví dụ.)

### K1 — Lõi chung thuần `web/src/games/tuVungTro/` (không DOM, không three)
- [x] 1.1 `man.ts`: `chiaMan(tu[], 10)` theo thứ tự sổ (mảnh cuối < 5 từ gộp vào màn trước) → HSK 4 = 100 màn, 5 trang × 20;
  `trangThaiMan(tienDo, n)` = `mo` · `khoa` · `da-qua(sao)`; `moTiep` (qua màn n ≥ 1 sao → mở n + 1). Lớp `games`. Test: 1 000 từ → 100 màn,
  7 từ thừa gộp; màn 1 luôn mở; màn 3 khoá khi màn 2 chưa sao; chơi lại 1 sao sau 3 sao giữ 3. (R-TRO-2, R-TRO-3.)
- [x] 1.2 `de.ts`: `deCho(tro, tu, mau, rand)` dùng `cauHoi` (thêm tham số `soPhuongAn`), `nghiaNgan`, bỏ nhiễu trùng nghĩa ngắn; dạng
  theo trò: T1 d (nghĩa → chữ trên cá) · T2 a ngược (chữ trên cá → hang nghĩa) · T3 e (nghe → chữ) · T4 xếp câu. Test: 3 / 4 phương án khác
  nhau, đúng 1; nghĩa ngắn ≤ 18 ký tự; rand cố định cho kết quả cố định. (R-TRO-5.)
- [x] 1.3 `van.ts`: máy ván chung `{soCau, mang, giayMoiCau, tocDo}` → `chon(i)` / `hetGio()` / `ketQua()` `{dung, sai[], sao, thua}`;
  sao: hết câu còn mạng → đúng ngay lần đầu ≥ 90 % = 3, ≥ 70 % = 2, còn lại 1; hết mạng → 0 sao (thua, không mở màn sau). Từ sai của ván
  trước hỏi trước. Test bảng ví dụ R-TRO-4.
- [x] 1.4 `tienDo.ts`: dạng lưu `{[tro]: {[cap]: {sao: number[], sai: string[]}}}`, `gopSao` (giữ cao nhất), đọc bản lỗi → rỗng. Test.
- [x] 1.5 Thưởng: theo Q1 — `wallet.dart` (gốc) + chép `zones/walletRules.ts`, mã trò `tro-<ma>`; test hai phía cùng ví dụ sổ (trần 60).
- xong khi `npm test` xanh cho `games/tuVungTro/*`, `dart tool/check.dart --changed` sạch.

### K2 — Lưu tiến độ + cầu nối + khoá ngang (web + Flutter)
- [x] 2.1 Flutter `journey/tro.dart` (luật lưu + thưởng), `progress_store.dart` khoá `tro.sao` (JSON như 1.4), `scene/tro_event.dart`
  (`getTro`, `troAct`), test `app/test/journey/tro_test.dart`.
- [x] 2.2 Web `bridge/troBridge.ts` + `browserStore.ts` (ví thử giữ `tro`, `?tien=xoa` xoá cả `tro`). Test vitest ví thử.
- [x] 2.3 Hướng màn theo Q2: `setOrientation {lock: 'ngang' | null}` → `SystemChrome.setPreferredOrientations` landscape khi mở trò, trả
  xoay tự do khi đóng / app xuống nền; web không Flutter: khung 844 × 390 co vừa (contain), viền nền đáy biển kéo dài.
- xong khi `flutter analyze` + `flutter test test/journey/tro_test.dart` xanh; `npm run dev` lưu sao qua tải lại trang.

### K3 — Tách sprite từ ảnh mẫu + màn chọn màn 2D
- [x] 3.1 `tool/cat_tro_cung_ngoc.py`: cắt từ 5 ảnh mẫu (1688 × 781) theo hộp toạ độ ghi trong script, tách nền theo nét viền / màu nước
  như `cat_bang_ao_ca.py`: **chung** — nền đáy biển (theo Q3), khung đề mây son, ô điểm tròn, nút đóng ×, mạng (lưỡi câu; vỏ sò ngọc 3
  màu — bản xám bằng bộ lọc, không cắt riêng); **T1** cá chép ×2 kiểu (trơn, có râu) kèm ô chữ trống, cá hoảng (không ô), cần câu + phao;
  **T2** hang đá ×3 kèm biển hình (bong bóng / sò / sao biển), nhãn kem dưới cửa, bàn tay gợi ý; **T3** nút loa son, trai mở (một mẫu, đổi
  sắc bằng code), ngọc trai lớn, hạt chuỗi; **T4** móc mây hai đầu dây, ngọc có ô chữ, ngọc đã xâu + đế vàng, án xà cừ; **chọn màn** vỏ sò
  hồng (mở) + xám (khoá) đã xoá số, ổ khoá, sao vàng / xám, Tiểu Mặc chibi + đế gỗ, nút ‹ ›, chấm trang trống. Không cắt góc phải dưới
  (sao Gemini). Đường chấm, vòng sáng thu nhỏ, dây thừng, chỗ trống nét đứt: **vẽ bằng code** (nét đơn, đúng màu lấy từ ảnh).
  Ngân sách (không qua `hinh-kiem` — `hinh-kiem` chỉ cho hình vuông 160 / 256 ≤ 16 / 32 KB, tổng 1,5 MB; nền chữ nhật lớn đi đường
  `ui/ao/` như bảng ao cá): nền ≤ 180 KB (WebP 1688 × 781, q≈80), mỗi sprite ≤ 32 KB, **tổng `ui/tro/` ≤ 700 KB**; test vitest
  `ui/tro/nganSach.test.ts` đọc cỡ tệp. Ảnh so mẫu `docs/tasks/anh/tro-cung-ngoc-<màn>-so.png` (ảnh mẫu | bản dựng) mỗi màn.
- [x] 3.2 `ui/tro/troCanvas.ts`: một `<canvas>` phủ toàn màn, toạ độ thiết kế 844 × 390 → co vừa + safe area (`env(safe-area-inset-*)`
  đọc qua CSS biến), DPR ≤ 1,5, vòng vẽ `requestAnimationFrame` chỉ khi mở; chạm → toạ độ thiết kế → hit-test thuần (`games/tuVungTro`
  không biết canvas). Chữ Hán / pinyin / Việt vẽ `fillText` sau `document.fonts.load` (font đóng gói Noto Serif SC đã gồm chữ HSK 4 vì
  `subset-han` quét `sach/hsk30-4.ts`).
- [x] 3.3 `chonManPaint.ts`: 20 nút / trang theo đường rắn 4 hàng × 5 (1→5 trái→phải, 6→10 phải→trái …), dây vẽ nối đúng thứ tự, số + sao +
  khoá theo trạng thái, Tiểu Mặc đứng cạnh màn mở cao nhất, phân trang ‹ 1 … n › (n = số trang của cấp), ô đề đỉnh = tên trò (chữ Việt);
  chạm màn khoá → lắc nhẹ, không mở. R-TRO-3.
- [x] 3.4 Ghép `web/src/tuVungTro.ts` + nút đóng ×, Esc; `covered` = true khi mở (dừng `renderer.render` → 3D không tốn GPU lúc chơi),
  lớp `mini-play` (ẩn joystick / nút nổi), nhân vật đứng yên (R-VUNG-3). Thử: `?tro=cau-ca` mở thẳng màn chọn màn (Console `__hocXaTro`).
- xong khi màn chọn màn khớp ảnh mẫu (ảnh so), 3D dừng vẽ lúc mở, đóng về cảnh đúng chỗ.

### K4 — T1 Câu Cá Mang Chữ
- [x] 4.1 Luật `cauCa.ts`: 3 làn, 4 cá / câu (mỗi cá một chữ Hán, 1 đúng), cá bơi ngang tốc độ theo màn (màn 1 → 100 tăng dần, có trần),
  đề = nghĩa ngắn; chạm cá đúng → câu lên (+1 điểm); chạm sai → −1 mồi, cá sai mất ô chữ + bơi đi (gợi ý); 10 câu / ván (mỗi từ của màn một
  câu), 3 mồi. Test.
- [x] 4.2 `cauCaPaint.ts`: cá sprite lật theo hướng bơi, ô chữ code, dây câu + phao kéo cá lên khi đúng, mồi xám khi mất. Ảnh so mẫu.
- [x] 4.3 Kết quả + thưởng + lưu (`troAct`) — thẻ kết quả theo thiết kế 2026-12-02.2 (V-284: `ui/tro/troKetQua.ts`, hộp Rời ván, viên điểm). Cũ: thẻ **tạm** bằng `.dc-result` Đàn cầm — **chờ thiết kế** thẻ kết quả (phiếu P1); trong lúc chờ: luật + lưu xong, thẻ chưa dựng.
- xong khi chơi trọn màn 1 → màn 2 mở, sao lưu, fps ≥ 30 (Android tầm trung), 60 trên máy bàn.

### K5 — T2 Đưa Cá Về Hang (màn kéo-thả dùng chung với T4)
- [x] 5.1 Luật `duaCa.ts`: 3 hang mỗi hang nhãn nghĩa ngắn (biển hình bong bóng / sò / sao chỉ trang trí), cá mang chữ bơi ra từng con,
  6 s / cá, 10 cá / ván; kéo vào đúng hang; sai → cá quay về, −1 ngọc hộ mệnh (3); hết giờ = sai. Hit-test kéo thả thuần (`keoTha.ts`). Test.
- [x] 5.2 `duaCaPaint.ts`: hang, nhãn dưới cửa, cá theo ngón tay, bàn tay gợi ý **chỉ ván đầu tiên** của trò, đường chấm vẽ code. Ảnh so.

### K6 — T3 Mò Ngọc Trai Nghe Âm (phụ thuộc Q4)
- [x] 6.1 Luật `moNgoc.ts`: loa tự phát âm từ (bấm loa nghe lại), 3 trai mở hiện 3 chữ (ô chữ trên ngọc), 6 s vòng sáng thu nhỏ → khép =
  sai; 5 câu / ván rút từ 10 từ của màn (ưu tiên từ sai / chưa hỏi), 3 mạng; chuỗi 5 hạt dưới đáy. Màn chỉ chơi được khi đủ âm (`coAmTu`
  cả 10 từ) — thiếu → nút màn mờ "Đang biên soạn" (R-TRO-8). Test.
- [x] 6.2 `moNgocPaint.ts` + phát âm qua `ui/amTu.ts` (`phatTu`). Ảnh so.
- [ ] 6.3 (việc riêng, song song) âm HSK 4: `am-tu.sh` nhận `--cap 4` (đang chỉ giáo trình cũ) → 1 000 âm từ → người dùng nghe duyệt
  (`design/am/mau-nghe.md`) → `npm run am`. Ước dung lượng ≈ 1 000 × ~8 KB ≈ 8 MB thêm vào app.

### K7 — T4 Xâu Chuỗi Ngọc Thành Câu
- [x] 7.1 Luật `xauChuoi.ts` + `tachCau.ts`: 3 câu / ván (câu ví dụ của 3 từ trong màn), xáo 4–7 ngọc, kéo vào chỗ trống theo thứ tự (dùng
  `keoTha.ts`); sai chỗ → ngọc bật về, −1 mạng; ô đề = nghĩa Việt của câu; xong câu → hiện pinyin câu. Test tách câu trên toàn bộ 1 000 câu
  HSK 4: ≥ 95 % tách được 4–7 mảnh (báo câu rơi).
- [x] 7.2 `xauChuoiPaint.ts` (số chỗ trống theo số mảnh, dây cong vẽ code). Ảnh so.

### K8 — Chỗ vào trò trong cảnh Cung Ngọc
- [x] 8.1 `/canh` (nhỏ, miễn concept): 4 chỗ trong `design/scene/bong-lai.json` `miniGames` loại `tro-tu-vung` — T1 Sân Cát Trắng (11; 24)
  biển "Bến Câu", T2 hang (−9,5; 1,5) biển "Hang Cá", T3 vỏ trai (−6; 9) biển "Vỏ Trai", T4 bậc tím (1; 11) biển "Chuỗi Ngọc" (chữ Việt
  — R-HUD-4; `scene:check` bắt chữ Hán). Biển gỗ đứng có sẵn (`gameSign`), không model mới (+4 draw call ước tính, gộp `merge`).
- [x] 8.2 Nút nổi **"Chơi {tên trò}"** dùng lại kiểu nút nổi có sẵn (nút tròn trắng + nhãn viên thuốc, cùng cột — bộ nhớ "giao diện đồng
  bộ") khi đứng < 2,5 m + nút "Cách chơi" (R-GIAO-2) → mở màn chọn màn của trò đó.
- xong khi đứng cạnh từng chỗ → nút đúng trò; `npm run scene:check` sạch; fps cảnh Cung Ngọc không giảm (đo trước / sau).

## Sổ luật — nhóm mới `TRO` (đề xuất, nội dung ngắn)
| Mã | Nội dung |
|---|---|
| R-TRO-1 | **Chỗ vào trò**: vùng có trò từ vựng có biển chữ Việt + nút nổi "Chơi {tên}" (< 2,5 m, như R-GIAO-2) + "Cách chơi" → mở **màn chọn màn 2D** phủ cảnh; cảnh 3D dừng vẽ, nhân vật đứng yên (R-VUNG-3); × / Esc / nút quay lại → về đứng chỗ cũ. Cung Ngọc = 4 trò, cấp **HSK 4**. |
| R-TRO-2 | **Chia màn**: từ của cấp theo thứ tự sổ, **10 từ / màn** (mảnh cuối < 5 từ gộp vào màn trước) → HSK 4 = 100 màn; **20 màn / trang**, phân trang ‹ 1 2 … ›. Cấp chưa có dữ liệu → trò mờ "Đang biên soạn". |
| R-TRO-3 | **Khoá màn** (mỗi trò riêng): màn 1 mở; qua màn n (≥ 1 sao) → mở màn n + 1; màn khoá xám + ổ khoá, chạm không mở; màn đã qua chơi lại được, **giữ sao cao nhất**. Không khoá vùng / khoá học (V-261). |
| R-TRO-4 | **Ván + sao**: hết câu còn mạng → đúng ngay lần đầu ≥ 90 % = ★★★, ≥ 70 % = ★★, còn lại ★; hết mạng → thua, 0 sao, không mở màn sau. Rời giữa ván → không lưu, không thưởng. Ván sau của cùng màn hỏi **từ sai lần trước** trước. |
| R-TRO-5 | **Đề**: dùng dạng R-TU-2 với **3 hoặc 4 phương án** theo trò; nghĩa hiện **nghĩa ngắn** (nghĩa con đầu, bỏ ngoặc); nhiễu cùng cấp, không trùng nghĩa ngắn; chữ trên cá / ngọc là chữ Hán (nội dung học — R-HUD-4 cho phép). |
| R-TRO-6 | **T1 Câu Cá Mang Chữ**: đề nghĩa Việt; 4 cá bơi ngang 3 làn mang 4 chữ; chạm cá đúng → câu lên; sai → −1 mồi (3), cá sai mất chữ bơi đi; 10 câu / ván; cá nhanh dần theo số màn. |
| R-TRO-7 | **T2 Đưa Cá Về Hang**: 3 hang nhãn nghĩa ngắn; cá mang chữ bơi ra từng con, 6 s / cá; kéo vào hang đúng; sai / hết giờ → cá quay về, −1 ngọc hộ mệnh (3); 10 cá / ván. |
| R-TRO-8 | **T3 Mò Ngọc Trai Nghe Âm**: loa phát âm từ (chạm nghe lại); 3 trai hiện 3 chữ, 6 s vòng sáng thu nhỏ, khép = sai; 5 câu / ván, chuỗi 5 hạt; màn thiếu âm → "Đang biên soạn" (theo Q4). |
| R-TRO-9 | **T4 Xâu Chuỗi Ngọc Thành Câu**: đề nghĩa Việt của câu ví dụ; câu tách 4–7 ngọc xáo trộn; kéo vào chỗ trống đúng thứ tự, sai → ngọc bật về, −1 mạng; 3 câu / ván; xong câu hiện pinyin câu. |
| R-TRO-10 | **Thưởng** (theo Q1, trong trần 60 / ngày R-TIEN-3) + **lưu**: sao từng màn lưu trên máy (Flutter `tro.sao`; trình duyệt → ví thử R-TIEN-7), giữ qua lần mở app. |
| R-TRO-11 | **Hướng màn**: màn trò thiết kế ngang 844 × 390 (theo Q2: app khoá ngang khi mở trò, trả xoay tự do khi đóng; trình duyệt co vừa). |

Sửa luật cũ: R-TU-2 (ngoại lệ 3 phương án cho trò R-TRO-5) · R-TIEN-3 (thêm dòng trò từ vựng) · R-TIEN-7 (tiến độ trò trong ví thử,
`?tien=xoa` xoá) · R-HANH-10 (hang / vỏ trai / bậc Cung Vỏ Sò: có chỗ vào trò, phần còn lại vẫn chỉ để nhìn).

## Cầu nối (sửa `docs/bridge.md` trước)
- `getTro` JS → Flutter `{}` → `{tro: {'cau-ca': {'4': {sao: [3, 2, 0, …], sai: ['阿姨']}}, …}, gameToday: 32}`; `null` → ví thử.
- `troAct` JS → Flutter `{act: 'xong', game: 'cau-ca' | 'dua-ca' | 'mo-ngoc' | 'xau-chuoi', cap: 4, man: 12, sao: 0…3, sai: ['…']}` →
  `{ok: true, tro, amount, balance, gameToday, capped}` (Flutter tính sao cao nhất + thưởng theo Q1, ghi ngay; `man` > màn đã mở + 1 → `bad`)
  · `{ok: false, reason: 'bad' | 'khoa'}`. Thay `earnGame` cho trò này (một lần gọi, không tính hai lần).
- `setOrientation` JS → Flutter `{lock: 'ngang' | null}` → `true` (theo Q2).

## Phiếu thiết kế còn thiếu (giao diện chưa có trong 5 ảnh mẫu — không dựng tạm)
- **P1 `docs/phieu_thiet_ke/2026-11-24-tro-cung-ngoc-ket-qua.md`** (soạn bằng `/ui-apply phieu`): thẻ **kết quả ván** — thắng 1–3 sao /
  thua (hết mồi / ngọc), số đúng / tổng, dòng "+n Văn tiền" (hoặc "đủ thưởng"), danh sách từ sai (chữ + pinyin + nghĩa), nút Chơi lại /
  Màn sau / Chọn màn; nền chung bộ ảnh 2026-11-24.2. Chặn: 4.3 và thẻ kết quả T2–T4.
- **P2 (gộp vào P1)**: phản hồi đúng / sai trong ván (lấp lánh, rung, "+1"), hộp hỏi "Rời ván?" khi chạm × giữa ván (hoặc dùng lại hộp xác
  nhận có sẵn — `/ui-apply` kiểm), trạng thái "Đang biên soạn" của màn / trò, màn đếm ngược bắt đầu ván (nếu cần).
- Cảnh: biển 4 chỗ vào trò — biển gỗ có sẵn, **không cần phiếu**. Nút "Chơi …" dùng lại kiểu có sẵn — **không cần phiếu**.
- Theo Q3: có thể thêm phiếu ảnh **P3 nền sạch** (Gemini sửa ảnh `gemini-anh.sh sua`: bỏ cá / hang / trai / vỏ sò khỏi ảnh mẫu, giữ nền).

## Hiệu năng
- Một `<canvas>` 2D, sprite giải mã sẵn (`createImageBitmap` lúc mở trò), ≤ ~15 `drawImage` / khung + vài `fillText`; DPR ≤ 1,5
  (giống rule 4). Khi màn trò mở **dừng vẽ 3D** (`covered`) → GPU chỉ vẽ 2D, kỳ vọng 60 fps trên Android tầm trung; đo bằng HUD fps trước /
  sau ở K4 (rule 4: ≥ 30, mục tiêu 60). DOM chỉ cho nút đóng / phân trang nếu cần trợ năng — vẽ chính bằng canvas (tránh layout lại mỗi khung
  khi cá bơi).
- Nạp: sprite ~700 KB nạp lười khi mở trò lần đầu (không nạp dưới màn tải); `napCap(4)` đã nạp động (chunk riêng).

## Rủi ro
- **Cắt sprite từ ảnh AI**: vật đè lên tia nắng / nền → viền lem; nền không có bản sạch (Q3). Giảm: tách theo nét viền như bảng ao cá, ảnh so
  mẫu từng màn cho người dùng duyệt.
- **Thứ tự sổ = thứ tự màn**: sửa sổ HSK 4 (thêm / bớt từ) làm lệch nội dung màn đã lưu sao → giữ sao theo số màn (chấp nhận), ghi trong
  R-TRO-2; thêm test "số từ HSK 4 = 1 000" để biết khi đổi.
- **Tách câu T4** sai ranh giới từ (khớp-dài-nhất) → câu lạ; test toàn bộ + bỏ câu xấu.
- **Âm HSK 4**: 1 000 tệp TTS cần người dùng nghe duyệt, +~8 MB app; trước khi có thì T3 không chơi được (Q4).
- **Khoá ngang** trên iOS cần `UIRequiresFullScreen` / gọi lại xoay; Flutter web không khoá được → co vừa.
- Nghĩa ngắn cắt mất sắc thái ("cô, dì" → "cô") — chấp nhận cho trò, thẻ kết quả hiện nghĩa đủ.

## Điểm cần quyết định (mỗi điểm có đề xuất)
1. **Q1 Thưởng Văn tiền**: (a) như phiếu ý tưởng — mỗi trò **lần đầu mỗi ngày** +1 / +2 / +3 theo sao; (b) **mỗi sao mới** (lần đầu đạt
   ★ thứ k của một màn) +1 Văn, chơi lại không thêm sao → 0. Cả hai trong trần 60 / ngày. **Đề xuất (b)**: gắn với tiến độ màn, không cày
   lại một màn, 4 trò × 100 màn × 3 sao = 1 200 Văn trải dài.
2. **Q2 Hướng màn**: app đang xoay tự do. (a) mở trò → app **khoá ngang** (cầu nối `setOrientation`), đóng → trả tự do; (b) không khoá,
   dọc thì co khung ngang vừa bề rộng (nhỏ, nhiều viền). **Đề xuất (a)** — ảnh mẫu chỉ có ngang; trình duyệt / Flutter web dùng (b).
3. **Q3 Nền đáy biển**: ảnh mẫu không có bản nền trống (cá, hang, trai, vỏ sò đè lên). (a) công cụ cắt tự vá chỗ trống (lật / kéo dải nền
   như `cat_bang_ao_ca.py`); (b) một phiếu ảnh nhỏ P3: Gemini **sửa** ảnh mẫu bỏ vật, giữ nguyên nền → cắt từ bản sạch. **Đề xuất (b)** —
   một ảnh, nền dùng chung 5 màn, sạch hơn vá tay; sprite vẫn cắt từ chính ảnh mẫu (bộ nhớ "giao diện bám mẫu").
4. **Q4 T3 khi chưa có âm HSK 4**: (a) sinh âm HSK 4 trước (`am-tu.sh --cap 4`, người dùng nghe duyệt), T3 mờ "Đang biên soạn" tới khi đủ;
   (b) T3 tạm chơi dạng a (thấy chữ → chọn nghĩa) không nghe. **Đề xuất (a)** — trò này tồn tại để luyện nghe; làm T3 sau T1, T2, T4 (thứ tự
   K4 → K5 → K7 → K6), âm sinh song song.

## Thứ tự làm đề xuất
K0 → K1 → K2 → K3 → K4 (T1) → K8 (chỗ vào — thử được trên máy sớm) → K5 (T2) → K7 (T4) → K6 (T3, khi có âm). Thẻ kết quả chờ P1; luật,
lưu, thưởng làm trước. Mỗi giai đoạn một commit; xong K4 + K8 báo người dùng thử máy rồi mới sang T2.

## Kiểm tra cuối
dart tool/check.dart --changed · cd web && npx tsc --noEmit && npm test && npm run build · cd app && flutter analyze ·
flutter test -r failures-only test/journey/tro_test.dart · dart tool/rule_trace.dart · ảnh so mẫu 5 màn · đo fps Cung Ngọc trước / sau.

## Quyết định (người dùng 2026-11-24)
1. **Q1 → (b)**: mỗi **sao mới** (lần đầu đạt sao thứ k của một màn) **+1 Văn tiền**, trong trần 60 / ngày (R-TIEN-3); chơi lại không thêm
   sao → 0.
2. **Q2 → (a)**: app **khoá ngang** khi mở trò (`setOrientation`), đóng trò trả xoay tự do; trình duyệt / Flutter web co khung vừa màn.
3. **Q3 → (b)**: phiếu ảnh nhỏ **P3** `docs/phieu_thiet_ke/2026-11-24-anh-nen-tro-cung-ngoc.md` — Gemini xoá vật khỏi 5 ảnh mẫu, giữ nền
   (Claude Desktop làm); sprite vẫn cắt từ ảnh mẫu. Trong lúc chờ: **nền tạm cắt từ ảnh mẫu**.
4. **Q4 → (a)**: phiên chính tạo âm HSK 4 trước; T3 làm sau cùng, chưa có âm → "Đang biên soạn".
- Thẻ kết quả / đúng-sai / rời ván / đang biên soạn: phiếu **P1** `docs/phieu_thiet_ke/2026-11-24-tro-cung-ngoc-ket-qua.md`; trong lúc chờ
  dựng tối thiểu bằng thành phần có sẵn (không vẽ mới), ghi "chờ P1".

## Đợt 1 — đã làm (2026-11-24)
- K0: sổ `TRO.md` (R-TRO-1…9) + mục lục; R-TU-2, R-TIEN-3, R-TIEN-7, R-HANH-10 sửa phần của trò; `docs/bridge.md` `getTro` · `troAct` ·
  `setOrientation`. **Chưa đồng bộ online** (phiên chính chép một lượt): R-TU-2, R-HANH-10, R-TIEN-3, R-TIEN-7, R-TRO-1…9.
- K1: `web/src/games/tuVungTro/{man,de,van,cauCa}.ts` + `tuVungTro.test.ts`; `web/src/zones/troLuu.ts` (chép `app/lib/journey/tro.dart`) +
  `walletRules.troTrialAct` (ví thử). Khác kế hoạch: **sao = số mồi còn lại** (3 mạng, 10 câu → 0 / 1 / 2 lần sai = 3 / 2 / 1 sao — dễ
  hiểu hơn tỉ lệ %, có đủ 1–3 sao); cá **bơi qua lại** trong khung (không vòng ra ngoài) — luôn thấy đủ 4 cá. Đề Câu cá dùng `cauHoi`
  nguyên bản (4 phương án) — không sửa `cauHoi.ts` (V-261 B đang sửa).
- K2: Flutter `journey/tro.dart`, `ProgressStore.tro` / `troAct` (khoá `tro.sao`), `scene/tro_event.dart`, `scene_view.dart` (`getTro`,
  `troAct`, `setOrientation` → `SystemChrome.setPreferredOrientations`, trang tải lại → trả tự do), `main.dart`; test `app/test/rules/tro_test.dart`.
  Web `bridge/troBridge.ts`.
- K3: `tool/cat_tro_cung_ngoc.py` cắt 18 hình từ ảnh mẫu `cau-ca` + `chon-man` → `design/icons/tro-cung-ngoc/*.png`, `web/src/ui/tro/*.webp`
  + `viTri.json` (chỗ đặt như mẫu); tổng ≈ 150 KB (nền tạm 42 KB) — test `ui/tro/nganSach.test.ts`. **Nền tạm** = ảnh Câu cá bỏ vật, vá màu
  nước (push-pull) — chờ P3. Vẽ: `ui/tro/{troCanvas,troArt,troKetQua}.ts` + `tro.css`, màn ở `web/src/tuVungTroVe.ts` (ghép games + ui —
  `ui` không được import `games`), ghép `web/src/tuVungTro.ts`, `main.ts` vài dòng. Thử: `?vung=bong-lai&tro=cau-ca[&man=1][&tro-seed=3]`,
  Console `__hocXaTro.mo() / tra(true|false) / dong()`.
- K4: Câu cá chơi trọn: đề nghĩa ngắn, 4 cá 3 làn, sai → mồi xám + cá hoảng bơi đi, đúng → cá lên phao; hết ván → `troAct` / ví thử → thẻ
  kết quả tạm (sao, đúng / tổng, +n Văn tiền, từ sai, Màn sau / Chơi lại / Chọn màn).
- K8: biển gỗ "Bến Câu" ở (11; 21) (`design/scene/bong-lai.json` `troTuVung`, đặc tả mới `TroTuVungSpec` mặc định `[]`), nút "Cách chơi" +
  nút tròn trắng "Câu cá" ở cột phải (dùng lại `CuaHangButton`, ảnh cá cắt từ mẫu), bảng cách chơi `zones/gameGuides.ts` `cau-ca`.
  Ba trò kia **chưa đặt** chỗ vào (an toàn hơn biển "Đang biên soạn" chưa có thiết kế).
- Ảnh so mẫu: `docs/tasks/anh/V262-chon-man-so.jpg`, `docs/tasks/anh/V262-cau-ca-so.jpg` (2 vòng: vòng 2 dây thừng dày + rãnh phân trang).
- Đo fps (Chrome headless SwiftShader, 844 × 390): cảnh Cung Ngọc 52–53 fps · 24 draw call; mở màn trò 58–59 fps · 0 draw call 3D (cảnh dừng vẽ).
- Kiểm: `npx tsc --noEmit` sạch · `npm test` 247 tệp / 1 871 test xanh · `npm run build` xanh · `scene:check` sạch · `flutter analyze` (chỉ cảnh
  báo thư mục asset sinh) · `flutter test test/rules/tro_test.dart test/rules/tien_test.dart test/scene` xanh · `check.dart --changed` chỉ
  W-DAI `main.ts` (có từ trước) · `rule_trace`: thiếu test R-VUON-8, R-NONG-6 (có từ trước, không thuộc việc này).
- Còn chờ: P1 (thẻ kết quả / đúng-sai / rời ván / đang biên soạn) · P3 (nền sạch — rồi chạy lại `tool/cat_tro_cung_ngoc.py`, tự lấy
  `design/screens/TroCungNgoc-cau-ca-nen.png`) · âm HSK 4 (T3) · đợt sau K5 (T2), K7 (T4), K6 (T3) · thử máy thật (khoá ngang Android / iOS,
  fps). `design/CHANGELOG.md` chưa ghi mục cho biển Bến Câu (việc nhỏ `/canh` — để phiên chính ghi khi gộp, tránh trùng số mục với V-261).

## Đợt 2 — đã làm (2026-11-24, nhánh `viec/tro-cung-ngoc-2`)
- K5 **Đưa cá về hang** (R-TRO-10): `games/tuVungTro/duaCa.ts` (miệng hang, làn bơi 9 → 5 s theo màn, hang tại điểm thả), `Van.lo()`
  (cá bơi hết làn = mất ngọc, không loại hang), `de.cauChuNghia` (3 nghĩa ngắn khác nhau); màn `web/src/tuVungTroKeo.ts`: kéo cá thả vào
  hang, sai → hang mờ + cá quay về làn, gợi ý đường chấm + bàn tay (màn 1, cá đầu).
- K7 **Xâu chuỗi ngọc** (R-TRO-11): `games/tuVungTro/xauChuoi.ts` (`tachCau` khớp từ dài nhất theo sổ HSK 1–4 → 4–7 ngọc, ≥ 80 % câu ví dụ
  HSK 4 tách được — test; `chonCauXau` 3 câu / ván; `VanXau`); màn `web/src/tuVungTroXau.ts`: chạm hoặc kéo ngọc lên dây, sai → ngọc lắc
  + mất ngọc hộ mệnh, đủ câu → pinyin 2 s. Kéo thả: `TroCanh.keo` / `tha` (troCanvas bắt pointermove / pointerup).
- Hình: `tool/cat_tro_cung_ngoc.py` thêm ngọc hộ mệnh, bàn tay, ngọc, ngọc đã xâu, 2 nút mây; nền tạm **riêng từng màn** (`nen-dua-ca` giữ
  3 hang + biển hình + bảng nhãn, `nen-xau-ngoc` giữ án + đầu dây + nút mây) — phiếu P3 sửa cho giữ các cảnh tĩnh đó. Nền vẽ đúng khung
  844 × 390 (nhãn / ngọc khớp hang / án ở mọi tỉ lệ màn). Tổng `ui/tro/` ≈ 270 KB.
- Chỗ vào: biển "Hang Cá" (−9,5; 6,5) → nút "Đưa cá", "Án Ngọc" (−2,5; 12,5) → nút "Xâu ngọc" (`bong-lai.json`, thiết kế 2026-11-24.4);
  mỗi trò một nút cùng chỗ cột phải; bảng cách chơi `gameGuides.ts`. Mò ngọc trai chưa có chỗ vào (chờ âm HSK 4).
- Luật: R-TRO-1/4/5 sửa, thêm R-TRO-10/11; `troGames` / `TRO_MA` thêm `dua-ca`, `xau-chuoi` (cầu nối không đổi dạng).
- Ảnh so mẫu: `docs/tasks/anh/V262-dua-ca-so.jpg`, `docs/tasks/anh/V262-xau-ngoc-so.jpg` (vòng 2: ngọc rời to + nằm trên án, ngọc xâu cỡ mẫu).
- Còn chờ: P1 (thẻ kết quả vẫn tạm), P3 (nền), âm HSK 4 → K6 Mò ngọc trai.

## Đợt 3 — đã làm (2026-11-24, nhánh `viec/mo-ngoc`)
- K6 **Mò ngọc trai** (R-TRO-16 mới): `games/tuVungTro/moNgoc.ts` (`chonTuMo` 5 câu — sai trước, rồi từ chưa hỏi trong lần mở trò;
  `cauNgheChu` 3 chữ khác nghĩa ngắn + **khác âm**; `VanMo` vòng sáng 6 s, hết giờ = `Van.lo()`; `manDuAm`) + `moNgoc.test.ts`; màn
  `web/src/tuVungTroMo.ts` (thay tên `moNgocPaint.ts` cho cùng kiểu 3 màn kia): loa tự đọc + chạm nghe lại (`TroAm.docTu` → `amTu.phatTu`,
  theo nút "Tiếng", **hạ nhạc nền còn 1/4 ~1,6 s**), 3 trai mở, trai khép = nắp lật úp quanh bản lề (mẫu không có trai khép), chuỗi 5 hạt.
  Màn thiếu âm → vỏ sò mờ "Đang biên soạn" (`ChonManMo.bienSoan`); hiện HSK 4 **100 / 100 màn đủ âm**.
- Âm: tông nhạc Son cung `mo-ngoc`, tiếng `khep` (R-TRO-12). Thua: "Hết ngọc trai".
- Hình: `tool/cat_tro_cung_ngoc.py` cắt `trai` (nửa trái vỏ phải lật đối xứng — nửa phải dính san hô; chỗ ngọc vá màu lòng vỏ), `ngoc-trai`,
  `hat`, `loa`, `trai-mang-1…3`, nền tạm `nen-mo-ngoc` (P3 cần thêm nền sạch cho màn này).
- Chỗ vào: `troTuVung` thêm Bãi Trai (16; 15) `mo-ngoc` / `tom-binh` → nút "Mò ngọc" + lời Tôm Binh "Chơi Mò ngọc / Cách chơi / Tạm biệt";
  bảng cách chơi `gameGuides.ts`. Luật sửa R-TRO-1/4/12/13/14/15, R-NPC-12; `TRO_MA` / `troGames` / `TRO_GAMES` + `docs/bridge.md` thêm `mo-ngoc`.
- Ảnh so: `docs/tasks/anh/V262-mo-ngoc-so.jpg` (vòng 2: dòng "Chính xác!" dời xuống dưới loa, nắp khép sâu hơn, vá nền vỏ trái).
