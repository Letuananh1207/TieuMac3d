# Học Đường mới ở Quảng Trường + Tổ Sư Đường (V-20261122-255)
- Yêu cầu: "học đường hiện tại chuyển thành tổ sư đường, còn ở đối diện chỗ tôi gửi ảnh hãy tạo ra học đường mới, thiết kế cũng mới"
  (người dùng 2026-11-22; quyết định đã chốt: `design/CHANGELOG.md` mục 2026-11-22.35, phiếu `docs/phieu_thiet_ke/2026-11-22-concept-hoc-duong-moi.md`)
- Loại: thêm công trình + sửa hành vi (dời lớp học) · Cỡ: lớn · Trạng thái: xong (chờ gộp + thử máy)
- Concept đã chốt: `design/concept/hoc-duong-moi/a-ngoai.png` (A thư viện sân trong), `a-trong.png` (lớp), `to-su-trong.png` (Tổ Sư Đường bên trong).
  Ảnh A đặt cổng quay ra camera — dựng **giữ hướng cửa theo chỗ 1** (cửa / cổng nhìn −z về lan can), ảnh chỉ quyết dáng.

## Hiện trạng (đã dò)
- Nhà `hoc-duong` (kind `hoc-duong`) tâm (0; −68,5) 17 × 9, rotY 0, y 18, model `giang-duong` (`scene/hocDuongModel.ts` thay hình ngoài, nhóm
  `HOC_DUONG_OUTER`). Dựng: `scene/kien_truc/hoc_duong.ts` `hocDuong` = `giangDuong` (dien.ts) + nội thất `lop-hoc` (`noi_that.ts`) + vách đá thác
  (`rockCorner`) + kệ; mốc buổi giảng `teacherSpot` / `lectureSpots` tính theo `b.w` / `b.d` (toạ độ nhà, cửa +z).
- Ghép: `scene/world.ts` (nhánh `b.kind === 'hoc-duong'` → bảng theo `camera.lecture.board`; model), `scene/rooms.ts` `WALK_IN['hoc-duong']`,
  `main.ts` 656–667 + `buoiGiangPreview.ts` tìm **`kind === 'hoc-duong'`** → `lectureSpots` + `ThayGiang` (`buoiGiangThay.ts`, quay theo `rotY`).
  ⇒ Học Đường mới giữ kind `hoc-duong` thì luồng vào lớp / bảng / thầy đi theo **không phải sửa** (chỉ cần gian giảng đúng dạng `hocDuong`).
- Lớp học 3 hàng án (như `a-trong.png`) cần thân gian giảng sâu **≥ 8,6 m** (`noi_that.ts`: hàng đầu cách tường sau 2,85, bước 1,6, chừa 1,25
  trước cửa); 2 hàng cần ≥ 7 m. Nền nhà nhô 1 m quanh thân + bậc ≈ 1,4 m.
- Chỗ 1: lan can `fences` z −17 (x −16,6…−6,1) và x −17 (z −16,6…−10); lối Quảng Trường ↔ Kỳ Văn Uyển mở ở x −17, z −10…10; lối cổng
  Thiên Bậc x −4,5…4,5. Trong khu chỉ có tùng bồn `trees.yard[7]` (−12,5; −12,5) và giếng `well` (−15; −15) **đang tắt**.
- Lão Canh `go-mo` tuyến … (−2,5; 18) → **(−8; 10) → (−8; −8)** → (−2,5; −14) → (−2,5; −19) … — đoạn x −8 cắt ngang khu mới.
- `site.areas` có khu "Học Đường" (−26,5; −75)…(26,5; −55) (chip tên khu + bản đồ — R-BANDO-2 đếm 13 khu).
- Câu chữ chỉ chỗ cũ ("trên núi, sau Truyền Tống Đài", "bậc đá phía đông"): `zones/dialogs.ts` dòng 68 (Tiểu Mặc), 91 (Mặc Ông), 215 (thủ thư),
  `lopHoc.ts` (chú thích / chữ), `zones/tuVatView.ts` 219 (chú thích), `zones/areaMap.ts` 20 (chú thích). `lopHocView.ts` `TEN_LOP` giữ.
- Không có "nhiệm vụ hằng ngày đến Học Đường" (bảng nhiệm vụ đã bỏ V-206) · vòng truyền tống (0; −57,5) trong hốc dưới sân nhà cũ — không dời.

## Phạm vi
**Sẽ sửa**
- `docs/testing/quy_tac/LOP.md` — R-LOP-1 (chỗ mới), R-LOP-9 (hiên ở sân trong); `VA.md` R-VA-3 (Học Đường mới + Tổ Sư Đường vào được), R-VA-2
  ("sân Học Đường" trên mái hốc → "sân Tổ Sư Đường"); `VUNG.md` R-VUNG-1; `HANH.md` R-HANH-2 (tên sân); `BANDO.md` R-BANDO-2 (14 khu).
- `web/src/scene/spec.ts` — kind mới `to-su-duong`; trường mới `BuildingSpec.court` (sân trong trước gian giảng, thiếu = không có — cảnh cũ giữ);
  `InteriorKind` thêm `tho-to` (đợt 2).
- `web/src/scene/specCheck.ts` — `model` cho `to-su-duong`; kiểm `court` (sâu ≥ 3, cổng ≥ 2, chữ biển không Hán).
- `web/src/scene/kien_truc/hoc_duong.ts` — `hocDuong` khi có `b.court`: gian giảng **không vách đá** + kệ hai vách + sân trong (mới).
- `web/src/scene/kien_truc/san_trong.ts` (mới) — sân trong: tường vôi thấp mái ngói, cổng nhỏ mái cong + 2 cột đỏ + hoành phi, hai hành lang,
  sân lát, giếng / chậu sen / mai; hộp va chạm + tấm nền.
- `web/src/scene/kien_truc/to_su_duong.ts` (mới) — vỏ `giangDuong` + vách đá rêu (chuyển `rockCorner` từ `hoc_duong.ts`) + nội thất thờ (đợt 2).
- `web/src/scene/kien_truc/noi_that.ts` — nội thất `tho-to` (đợt 2).
- `web/src/scene/rooms.ts` — `WALK_IN['to-su-duong']`; `web/src/scene/world.ts` — nhánh model cho cả `to-su-duong`;
  `web/src/scene/hocDuongModel.ts` — nhận kind `to-su-duong` (nhóm ngoài dùng chung tên).
- `design/scene/scene.json` — **việc `/canh`** (nhiệm vụ 4, ghi rõ bên dưới).
- `web/src/zones/dialogs.ts`, `web/src/lopHoc.ts`, `web/src/zones/tuVatView.ts`, `web/src/zones/areaMap.ts` — chữ / chú thích chỉ chỗ.
- Test: `web/src/hocDuong.test.ts` (viết lại theo chỗ mới), `web/src/scene/hocDuongVaCham.test.ts` (chuyển sang `to-su-duong`),
  `web/src/thienBac.test.ts` (Mặc Ông không còn z < −60), `web/src/areaMapScenes.test.ts` (14 khu, nhãn), test mới `web/src/toSuDuong.test.ts`.
- `.claude/skills/lead/SKILL.md` Bản đồ tính năng (dòng Học Đường + dòng Tổ Sư Đường) · `docs/thiet_ke_da_ap.md` (mục 2026-11-22.35).

**Cần kiểm tra**
- `main.ts` 656–667, `buoiGiang.ts`, `buoiGiangThay.ts`, `buoiGiangPreview.ts` — chạy đúng với nhà quay 180° (`toWorldXZ`, `hallYaw`).
- `camera.lecture.eye` (toạ độ nhà) — camera ngồi án nhìn bảng trong gian 11 m không đâm tường; `ui/bangDen.ts` phủ đúng mặt bảng.
- `scene/routeCheck.ts` + `routeCheck.test.ts` (tuyến Lão Canh mới không cắt tường khu), `scene/teaPath.ts` / `gridPath` (không đụng).
- `scene/vatTu.ts` + `vatKhu.test.ts`, `tuVat.test.ts` (Mặc Ông 老师 theo chỗ đứng mới; `nearestBuilding`).
- `thangDoiXung.test.ts`, `hocNui.ts`, `truyenTongDai.ts` — thang + hốc + sân y 18 vẫn đúng khi nhà đổi id / kind.
- `zones/areaTracker.ts` (khu khai trước thắng → khu "Học Đường" nhỏ phải đứng trước "Quảng Trường"), `ui/miniMap`, `areaMapPaint` (nhãn nhà).
- `ngayDem` / `apGio` (cửa sổ sáng, đèn hành lang ban đêm), `merge.ts` (gộp tĩnh), `designPreview.ts` (`?vung=` nhảy tới nhà).
- `app/lib/` — không có toạ độ / tên nhà (grep sạch); `course.dart`, `progress_store.dart` (`lop-hoc.*`) không gắn id nhà.

**Không đụng**: luật khoá học / buổi / thi / chứng chỉ (R-LOP-2…8), âm giảng (`design/am/giang/`), cầu nối `docs/bridge.md`, HUD lớp học
(`ui/lopHoc*.ts`), thang đá + hốc Truyền Tống Đài, model `giang-duong.glb` (giữ cho Tổ Sư Đường), màn Flutter.

## Cách dựng (low-poly bằng khối, model `.glb` để sau)
- **Nhà cũ** (0; −68,5): id `to-su-duong`, kind **`to-su-duong`**, title "Tổ Sư Đường", giữ `model: "giang-duong"` (ngoài y nguyên). Builder
  `toSuDuong` = `giangDuong` + vách đá rêu sau lưng (đúng `to-su-trong.png`) + nội thất `tho-to`; cửa gian giữa vào được (R-VA-3).
- **Nhà mới**: id `hoc-duong`, kind **`hoc-duong`** (luồng lớp theo kind — không sửa ghép), **rotY 180** (cửa nhìn −z về lan can). Thân =
  **gian giảng** 3 gian (`giangDuong`: nền đá thấp + bậc, cột son, cửa bức bàn mở, mái ngói xám) w 11 × d 8,6; nội thất `lop-hoc` (bảng
  4,6 × 3,1, bục, 3 hàng án) + kệ cuộn / sách hai vách, không vách đá.
- **Sân trong** = trường mới `court` (toạ độ nhà, phía +z trước cửa gian giảng), mặc định thiếu:
  `{ d: 4,5 (sâu sân), wallH: 2,2, corridor: 1,4 (hành lang mỗi bên, 0 = bỏ), gate: { w: 2,4, title?: = b.title } , well?: true, lotus?: true, plum?: true }`.
  Dựng bằng khối có sẵn: tường vôi + mái ngói tường (`tuong.ts` kiểu chụp mái tường), cổng mái cong nhỏ + 2 cột (`hinh.ts` `column`, mái kiểu cổng
  `lau`), hoành phi "Học Đường" (`hoanh_phi.ts` — chữ Việt R-HUD-4), hành lang = hàng cột đỏ + mái đơn + cuộn treo trống (khối mỏng), giếng
  (hình `well` có sẵn), chậu sen (hình prop `chau-sen`), mai (`cay_moi.ts`). Mái hành lang vào nhóm mờ khi đứng dưới (R-HUD-2). Va chạm: tường
  thấp `h: Infinity` theo R-DIEU-4 như tường gian giảng; khe cổng mở; giếng / chậu / gốc mai chặn (R-VA-1).
- **Khung chỗ 1** (đề xuất, `/canh` chốt số bằng `scene:check` + Canvas 3D): khu x −16,5…−5,5, z **−14** (tường cổng, sân trước ≈ 3 m tới lan can
  z −17) … ≈ **+1** (lưng gian giảng, nhìn ra giữa quảng trường) → gian giảng tâm ≈ (−11; −4,3); Mặc Ông đứng hiên ≈ (−11,9; −9,2) nhìn ra sân.
- **Ước draw call** (sau `mergeSoft`): sân trong + cổng + hành lang ≈ +8…10 (tường, mái ngói, cột, gỗ, sân lát, hoành phi 1, cuộn), giếng + chậu
  sen + mai ≈ +5; gian giảng mới ≈ bằng nội thất lớp cũ (chuyển chỗ, không tăng); Tổ Sư Đường bỏ án thư (−) thêm tượng / bàn thờ / bài vị / nến /
  rèm ≈ +5…7, quầng nến đêm +1…2 (`quangDen`). **Tổng Khởi Nguyên Trấn ≈ +15…20**, không đèn thật, không texture lớn — đo fps trước / sau
  (`?muc=`, Android tầm trung ≥ 30).

## Giao diện mới
Không có màn / HUD mới: chỉ biển 3D (hoành phi "Học Đường", "Tổ Sư Đường"), nhãn bản đồ / chip tên khu có sẵn, nút "Nói chuyện" có sẵn.

## Luật đổi (sửa sổ trước → `/dong-bo-quy-tac` — phiên chính chép một lượt sau khi gộp)
- **R-LOP-1** (thay đoạn chỗ): "**Học Đường** (V-255, người dùng 2026-11-22 — concept `design/concept/hoc-duong-moi/`) ở **góc tây nam Quảng
  Trường** Khởi Nguyên Trấn, kiểu **thư viện sân trong**: tường vôi thấp mái ngói, **cổng quay về lan can** (nhìn sang Truyền Tống Đài + Tổ Sư
  Đường), sân trước ≈ 3 m; qua cổng là sân trong (giếng / chậu sen, mai, hai hành lang), **gian giảng** cuối sân; vào lớp bằng cửa gian giữa
  (R-VA-3). Mặc Ông (`su-phu`) đứng ở **hiên gian giảng** nhìn ra sân …" (phần thoại / R-LOP-9 giữ). Cột "Thử": "Từ Quảng Trường đi qua cổng
  Học Đường vào sân trong → Mặc Ông ở hiên, 'Nói chuyện' → lựa chọn lớp."
- **R-VA-3**: Học Đường "vào bằng cổng sân trong + cửa gian giữa; tường sân, giếng, chậu sen, gốc mai, cột hành lang chặn; tường, bục, án, kệ trong
  lớp chặn" · thêm **Tổ Sư Đường** (nhà trên đài y 18 sau Truyền Tống Đài, ngoài như cũ): "vào bằng bậc + cửa gian giữa; bàn thờ, bục tượng, đèn
  đá, vách đá chặn; bồ đoàn trước bàn thờ ngồi được (như chỗ ngồi thường); không NPC, không học".
- **R-VUNG-1**: "lớp học ở Khởi Nguyên Trấn — **Học Đường** ở góc tây nam Quảng Trường (V-255)".
- **R-VA-2**, **R-HANH-2**: "sân Học Đường" (mái hốc, y 18) → "sân Tổ Sư Đường".
- **R-BANDO-2**: 14 khu — thêm "Học Đường" (góc Quảng Trường), khu trên núi đổi tên "Tổ Sư Đường".

## Giả định / cần quyết định
1. **Cỡ khu** — 11 × 9 m không chứa nổi sân trong + gian giảng (riêng gian giảng 3 hàng án đã cần ≈ 11 × 8,6, cộng nền + bậc ≈ 10,6).
   **Đề xuất: khu ≈ 11 × 15** (z −14 … +1; gian giảng 3 hàng án như `a-trong.png`, sân trong ≈ 3 m phẳng + bậc, hành lang 1,4 m) — Quảng Trường
   mất ≈ 1/7. Phương án khác: gian giảng 2 hàng án → khu ≈ 11 × 13.
2. **Lối Kỳ Văn Uyển phía tây** (khe x −17, z −10…10): khu mới che đoạn z −10…+1, còn khe z +1…10 (≈ 9 m). **Đề xuất: chấp nhận** (lối vẫn rộng);
   khác: thu khu về x −16…−5 để chừa một lối 0,5 m sát lan can (không khuyên — hẹp, dễ kẹt).
3. **Tổ Sư Đường có tương tác không** — **đề xuất: chỉ ngắm + bồ đoàn ngồi được** (chỗ ngồi thường, không thưởng, không luật mới ngoài R-VA-3);
   bái lạy / thắp nhang có thưởng → để ý tưởng sau (`/y-tuong`).
- Giả định (không hỏi): tùng bồn (−12,5; −12,5) dời ra ngoài khu (`/canh` chọn chỗ trống, đề xuất góc đông nam sân trước); giếng `well` tắt ở
  (−15; −15) để nguyên (giếng sân trong là hình trong `court`); không làm model `.glb` cho Học Đường mới đợt này.

## Nhiệm vụ
### Đợt 1 — dời lớp + Học Đường mới bằng khối
- [x] 1. **Sổ luật**: sửa R-LOP-1, R-VA-3, R-VUNG-1, R-VA-2, R-HANH-2, R-BANDO-2 như trên; trạng thái "chờ". (`docs/testing/quy_tac/{LOP,VA,VUNG,HANH,BANDO}.md`
  · sổ · xong khi `rule_trace.dart --pending` liệt kê đủ; phiên chính `/dong-bo-quy-tac` sau gộp.)
- [x] 2. **Đặc tả (kiểu)**: `BUILDING_KINDS` + `to-su-duong`; `BuildingSpec.court?: CourtSpec` + giá trị mặc định khi có `court` mà thiếu trường; specCheck
  (model cho `to-su-duong`, `court` hợp lệ, chữ biển không Hán). (`scene/spec.ts`, `scene/specCheck.ts` · cảnh · test `specCheck` trong
  `toSuDuong.test.ts` · xong khi `scene:check` cảnh hiện tại không đổi kết quả.)
- [x] 3. **Dựng**: `kien_truc/san_trong.ts` (sân trong — tường, cổng + hoành phi, hành lang, giếng, chậu sen, mai, va chạm); `hoc_duong.ts` khi có
  `court` bỏ `rockCorner`, kệ hai vách, gọi `sanTrong`; `kien_truc/to_su_duong.ts` (vỏ + vách đá rêu, đợt 1 sàn trống); `rooms.ts` `WALK_IN`,
  `world.ts` + `hocDuongModel.ts` model cho `to-su-duong`. (cảnh `scene/` · test va chạm `hocDuong.test.ts`: cổng thông, sân đi được, tường /
  giếng / mai chặn · xong khi Canvas 3D `?vung=hoc-duong` thấy sân trong đúng dáng `a-ngoai.png`, cửa nhìn −z.)
- [x] 4. **`/canh` — sửa `design/scene/scene.json`** (vai thiết kế; trong worktree việc này, cho người dùng xem ảnh Canvas 3D trước khi chốt):
  `buildings`: nhà cũ → `id/kind "to-su-duong"`, `title "Tổ Sư Đường"` (giữ x, z, w, d, model); thêm `hoc-duong` (kind `hoc-duong`, ≈ (−11; −4,3),
  w 11, d 8,6, rotY 180, title "Học Đường", `court {…}`); `npcs.su-phu` → hiên gian giảng mới (rotY nhìn ra sân); `trees.yard[7]` tùng bồn dời;
  `npcs.go-mo.route` (−8; 10) → (−8; −8) dời về x ≈ −3,5 (giữ trong Quảng Trường, ngoài lối Thiên Bậc nếu được); `site.areas`: khu cũ → "Tổ Sư
  Đường", thêm "Học Đường" (khung khu mới) **trước** "Quảng Trường". (· xong khi `npm run scene:check` + `check-scene --thu-npc` sạch; ảnh so
  concept `design/screens/HocDuongMoi-dung.png`.)
- [x] 5. **Chữ / dữ liệu**: `dialogs.ts` (Tiểu Mặc chỉ đường "Học Đường ở góc Quảng Trường, cổng quay về phía Truyền Tống Đài"; Mặc Ông "Cháu tới
  Học Đường rồi đấy à…"; thủ thư "…lớp của Mặc Ông ở Học Đường góc Quảng Trường"); `lopHoc.ts`, `tuVatView.ts`, `areaMap.ts` chú thích. (zones ·
  test `hocDuong.test.ts` R-NPC-11 · xong khi grep "trên núi" chỉ còn ở Tổ Sư Đường.)
- [x] 6. **Ghép** — dự kiến không sửa `main.ts`; kiểm `ThayGiang` + buổi giảng với rotY 180 (thầy hiên → bục, trò cổng/hiên → án ≤ 6 s, đứng dậy
  thầy ra hiên). (`main.ts`, `buoiGiang*.ts` · test `hocDuong.test.ts` "tự đi ≤ 6 s", "đường thầy không cắt án" chạy trên nhà mới.)
- [x] 7. **Test**: viết lại `hocDuong.test.ts` (R-LOP-1 chỗ mới: trong Quảng Trường, cửa −z, sân trước ≥ 2,5 m tới lan can, mái ≤ 9 m, title "Học
  Đường"); `hocDuongVaCham.test.ts` → `to-su-duong`; `thienBac.test.ts` (bỏ `su-phu z < −60`); `areaMapScenes.test.ts` (14 khu, nhãn "Học Đường" +
  "Tổ Sư Đường"); `routeCheck.test.ts` tuyến mới đạt. (xong khi `npm test` xanh.)
- [x] 8. **Hiệu năng + build**: đo fps / draw call trước–sau (Canvas 3D `?muc=` + điện thoại), ghi số vào kế hoạch; `npm run build`.

### Đợt 2 — nội thất Tổ Sư Đường (sau khi đợt 1 gộp)
- [x] 9. **Nội thất `tho-to`** (`noi_that.ts` hoặc `to_su_duong.ts`, theo `to-su-trong.png`): bàn thờ sơn đỏ dài; bục + **tượng tổ sư ngồi** bằng
  khối (thân áo rộng hình thang, tay chắp, đầu tròn, mũ nho, râu; màu trầm, không thếp vàng); hàng 5–7 **bài vị** gỗ trống; lư đồng (hình
  `dinh-dong` thu nhỏ) + khói mảnh (`khoiMem` nếu nhẹ); đôi nến đỏ (+ quầng đèn đêm `quangDen`); đĩa đào / bánh; hoành phi "Tổ Sư Đường" trong +
  đôi câu đối **trống** (R-HUD-4); rèm lụa vàng buộc hai bên; đôi đèn đá; **bồ đoàn** = `Shell.seats` (ngồi được). Va chạm bàn thờ / bục / đèn.
  (cảnh · test `toSuDuong.test.ts`: vào cửa giữa tới trước bàn thờ, bàn thờ chặn, bồ đoàn ngồi được, không chữ Hán · xong khi ảnh so
  `to-su-trong.png` duyệt.)
- [x] 10. Đo fps + `npm run build`; `docs/thiet_ke_da_ap.md` mục 2026-11-22.35; Bản đồ tính năng trong `.claude/skills/lead/SKILL.md`.

## Kiểm tra cuối
dart tool/check.dart --changed · cd web && npx tsc --noEmit && npm run scene:check && npm test && npm run build · cd app && flutter analyze ·
flutter test -r failures-only · dart tool/rule_trace.dart · Canvas 3D: Quảng Trường góc tây nam (ngày + đêm), vào lớp một buổi, Tổ Sư Đường.
Thử trên máy: đi qua cổng → nói chuyện Mặc Ông → "Vào lớp" → ngồi án, camera nhìn bảng; fps Quảng Trường.

## Người dùng duyệt (2026-11-22)
- Cỡ khu 11 × 15 m (z −14 … +1), lớp 3 hàng án; chấp nhận lối sang Kỳ Văn Uyển còn ≈ 9 m.
- Tổ Sư Đường: chỉ vào ngắm + bồ đoàn ngồi được, không thưởng (bái / thắp nhang có thưởng để /y-tuong sau).
- Duyệt kế hoạch, làm cả đợt 1 + đợt 2 trong một nhánh.

## Kết quả (2026-11-23, nhánh `viec/hoc-duong-moi`)
- Số chốt: gian giảng `hoc-duong` (−11; −4,3) **8,5 × 8,6** (không phải 11 — `columnXs` cần số gian lẻ để cửa gian giữa đúng tâm; nền 10,5 m vừa khung 11),
  `rotY` 180, `court { d 4,4, wallH 2,2, corridor 1,4, gate 2,4 }` → khu x −16,25 … −5,75, z −14,1 … +1. Bục giảng co theo phòng (`min(6k, 2·xi − 1)`),
  kệ hai vách phía bục. Chậu sen / mai trong sân là `props` / `trees.yard` của đặc tả (không là trường của `court`); không làm giếng.
- Tổ Sư Đường: nội thất (đợt 2) trong `to_su_duong.ts` (không thêm `InteriorKind`); bồ đoàn = `Shell.seats`; nến + ô đèn đá dùng `lampMaterial` (sáng ban đêm), chưa
  thêm quầng `quangDen`.
- Draw call / tam giác (Canvas 3D `web/dist-design`, GPU máy tính) trước → sau: góc chơi Quảng Trường 83 → 92 · 147k → 166k; trên cao góc tây nam 85 → 95 ·
  149k → 183k; trong lớp 76 → 80 · 144k → 148k; trong Tổ Sư Đường 29 → 30 · 110k → 97k. Tam giác thêm ở Quảng Trường phần lớn là **Mặc Ông (model) dời xuống
  Quảng Trường** (ẩn từ 35 m) — vượt ngân sách 150k ở góc nhìn trên cao.
- Còn: mái hành lang không mờ khi đứng dưới (R-HUD-2 chưa áp cho sân); model `.glb` Học Đường mới; thử máy (fps Quảng Trường, vào lớp một buổi).

## Người dùng sửa (2026-11-23)
- "học đường bạn đang hiểu nhầm ý tôi ý tôi là nó phải ngược với hướng hiện tại và ngoài ra nằm ở vùng đất trống cạnh cầu thang" → xác nhận: Học Đường dời ra **bãi cỏ bên kia lan can** (chỗ biển "Vườn Bia", ≈ x −16,5…−4,5; z −19…−32 — chỗ 2 trong phiếu concept), sát Thiên Bậc; **cổng quay về Quảng Trường** (nhìn +z), từ quảng trường thấy mặt tiền; mở lối qua lan can + vài bậc; dời biển Vườn Bia + lối đá cũ; góc tây nam Quảng Trường **trả lại như cũ** (tùng bồn (−12,5; −12,5), tuyến Lão Canh x −8). Sân trong nông hơn cho vừa bãi ≈ 12 × 13.

### Đợt 3 — làm lại chỗ đặt (người dùng sửa 2026-11-23, nhánh `viec/hoc-duong-bai-co`)
- [x] 11. **Đặc tả (`/canh`)**: `hoc-duong` → (−11; −27,5) `rotY` 0 (cổng nhìn +z về Quảng Trường), `court.d` 3,5 (gian giảng giữ 8,6 — 3 hàng án vừa);
  bục y 0 cho bãi + sân lát sân trong; khe lan can bắc x −12,6…−9,4; bỏ lối đá chéo (−5; −21,5)→(−20; −35,6) + biển "Vườn Bia" (gộp vào biển
  "Thư viện · Vườn Bia" khe tây); chậu sen / mai / Mặc Ông theo nhà mới; khu "Học Đường" khung mới. (· xong khi `scene:check` + `--thu-npc` sạch.)
- [x] 12. **Trả góc Quảng Trường**: tùng bồn (−12,5; −12,5), Lão Canh làn x −8 (`scene.json` + `scene/npcDraft.ts` khôi phục bản trước V-255).
- [x] 13. **Chữ + sổ luật**: thoại Tiểu Mặc / thủ thư chỉ "cạnh chân Thiên Bậc"; chú thích `lopHoc.ts`, `tuVatView.ts`, `hoc_duong.ts`; R-LOP-1, R-VA-1, R-VA-3,
  R-VUNG-1, R-BANDO-2 (chờ đồng bộ — phiên chính chép); Bản đồ tính năng `lead/SKILL.md`.
- [x] 14. **Test + đo**: `hocDuong.test.ts` (chỗ mới, khe lan can, nền phẳng, trả góc Quảng Trường), `thienBac.test.ts`, `areaMapScenes.test.ts`; draw call trước → sau
  (Canvas 3D): Quảng Trường 83 → 83, trên cao 77 → 76, trong lớp 80 → 65; ảnh `design/screens/HocDuongMoi-{ngoai,tren,trong}.png`; CHANGELOG 2026-11-22.38.

## Hoàn nguyên (V-259, 2026-11-23)

Người dùng: "hãy cho học đường quay trở lại ở chỗ tổ sư đường như cũ" → **hoàn nguyên hẳn**. Học Đường mới kiểu sân trong ở bãi cỏ
cạnh Thiên Bậc gỡ hết (nhà, bục, chậu sen / mai, khe lan can — lan can z −17 liền lại, lối + biển "Vườn Bia" như cũ); Học Đường
về chỗ cũ (0; −68,5) đúng như trước V-255. Mã sân trong xoá: `kien_truc/san_trong.ts`, `BuildingSpec.court`, `CourtSpec`,
`COURT_DEFAULTS`, `courtOk`. Sổ luật + test về bản trước V-255. Ảnh `docs/tasks/anh/V259-{hoc-duong,bai-co}.png`. CHANGELOG 2026-11-23.3.
