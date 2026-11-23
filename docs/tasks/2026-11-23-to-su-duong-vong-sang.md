# Tổ Sư Đường vào qua vòng sáng (V-257)
- Yêu cầu: "tổ sư đường không vào bên trong như hiện tại mà vào qua 1 vòng sáng" — người dùng chọn: bước vào vòng sáng
  trước cửa → **sang cảnh riêng** (nội thất thờ là một cảnh, có màn tải — như vòng "Vào nhà" sang gian trong Nhà của ta).
- Loại: sửa hành vi + cảnh mới (nội thất có sẵn) · Cỡ: vừa · Trạng thái: xong (chờ gộp + thử máy)
- Làm **sau khi V-255 (dời Học Đường) gộp** — chỉ đụng phần Tổ Sư Đường trong `design/scene/scene.json`.

## Mẫu đang có (làm y như vậy)
Nhà của ta ↔ Trong nhà: nhà chính `nha-o` `closed: true` (cửa đóng, mái không mờ) + cổng `{ scene: "nha-ta-trong",
label: "Vào nhà", via: "nut", ring: 0.75, marker: false }`; cảnh `design/scene/nha-ta-trong.json` = một nhà walk-in
(`gian-trong`) ở (0; 0), camera khung khoá (`camera.frame.lock`), `interior.backdrop`; `site.name` = nơi cha ("Nhà của ta"),
`site.loadName` = "Trong nhà"; `placeNames.ts` `HOME_INSIDE` + `isHomeScene` cho bản đồ / nút Về nhà; nhãn cửa miễn
`checkPortalLabels`.

## Phạm vi
**Sẽ sửa**
- `design/scene/scene.json` — nhà `to-su-duong` thêm `closed: true`; thêm cổng `{ scene: "to-su-duong", label: "Tổ Sư Đường",
  via: "nut", arrive: trước vòng nhìn nam (lưng về cửa) }` trên sân trước bậc thềm (xem Q1). (Sửa đặc tả do phiên code
  làm thay việc `/canh` — theo đúng `/canh`, chụp Canvas 3D cho người dùng xem.)
- `design/scene/to-su-duong.json` (mới) — mã cảnh `to-su-duong`; `site.name` "Khởi Nguyên Trấn", `site.loadName` "Tổ Sư Đường",
  `areas` một khu "Tổ Sư Đường"; một nhà `kind: "to-su-duong"` ở (0; 0), **không** `model` (đứng trong luôn thấy nội thất khối);
  nền / trời tối ấm như `nha-ta-trong.json`, `interior.backdrop`, camera khung khoá ôm gian thờ (17 × 9);
  `player.start` + cổng ra (vòng sáng sát cửa phía trong, `via: "nut"`, nhãn "Ra ngoài", `marker: false`) →
  `tong-mon`, `arrive` = đứng trước vòng ngoài trấn, quay mặt ra sân.
- `web/src/scene/kien_truc/to_su_duong.ts` — `b.closed` → chỉ dựng vỏ ngoài (không bàn thờ / tượng / bài vị… — đỡ draw call
  ở trấn), **đóng cửa gian giữa** (`addDoors` không chừa ô, hoặc cờ `open` qua `RoomParts`), thêm hộp va chạm ngang ô cửa;
  không `closed` → như cũ (nội thất đầy đủ, dùng ở cảnh mới).
- `web/src/scene/kien_truc/dien.ts` — `giangDuong` / `hallBody` nhận tuỳ chọn "cửa giữa đóng" (mặc định giữ cảnh cũ).
- `web/src/scene/world.ts` — nhánh `walkIn && b.closed`: Tổ Sư Đường kín vẫn gắn model `giang-duong` (`addHocDuongModel`
  hiện chỉ chạy ở nhánh vào được) và không ẩn model (không có "ở trong").
- `web/src/scene/placeNames.ts` — thay riêng lẻ `HOME_INSIDE` bằng bảng **cảnh trong → nơi cha**
  (`nha-ta-trong → nha-ta`, `to-su-duong → tong-mon`): `checkPortalLabels` miễn cổng cửa giữa nơi cha ↔ cảnh trong;
  `checkPlaceNames` đọc `site.name` của cảnh trong theo nơi cha; hàm `parentPlace(scene)` cho bản đồ.
- `web/src/scene/portals.ts` — `portalButtonText`: cổng tới cảnh trong → "Vào <nhãn>" ("Vào Tổ Sư Đường").
- `web/src/main.ts` — chỗ dùng `isHomeScene` cho "Bạn đang ở đây" / `placeStates`: ở `to-su-duong` tính là Khởi Nguyên Trấn;
  Về nhà / bản đồ từ trong → màn tải (không hạc, như "trong nhà" R-HANH-5/7).
- Sổ luật (trước code): `HANH.md` R-HANH-4 · `VA.md` R-VA-3 · `BANDO.md` R-BANDO-2 · `LOP.md` R-LOP-1 (câu "chỉ ngắm") ·
  R-HANH-5/7 nếu cần câu "trong Tổ Sư Đường → màn tải".
**Cần kiểm tra** `web/scripts/check-scene.mjs` + `specCheck.ts` / `checkPortals` (cặp cổng hai chiều, vòng phẳng, cách cổng
khác ≥ 3 m — vòng trận (0; −57,5) ở hốc dưới y 5,5, vòng mới ở sân y 18: nếu kiểm theo x–z thì cần tính độ cao / miễn khác tầng) ·
`areaMap` (bản đồ lớn cảnh trong: chân nhà, cổng "Ra ngoài") · `vongCong.ts` (vòng + chữ nổi) · `zones/areaTracker.ts`
(chip "Tổ Sư Đường") · `homeDecor.ts` / `decorLegacy.ts` (chỉ cảnh nhà — không nhận cảnh mới) · Canvas 3D `?vung=to-su-duong`.
**Không đụng** Học Đường / Quảng Trường (V-255) · hình nội thất (đã có concept `design/concept/hoc-duong-moi/to-su-trong.png`
— **không cần ảnh concept mới**) · model `giang-duong.glb` · cầu nối Flutter (đổi cảnh trong web, không sự kiện mới) ·
`design/scene/ban-do/ban-do.json` (Tổ Sư Đường không thành nơi trên bản đồ truyền tống).

## Luật đổi (câu mới — chép online sau khi gộp)
- **R-HANH-4**: thêm cặp cổng "Khởi Nguyên Trấn ↔ Tổ Sư Đường (V-257)". Câu: "**Tổ Sư Đường** (V-257): cửa đóng; vòng sáng
  nhỏ trên sân trước bậc thềm, chữ nổi 'Tổ Sư Đường' — đứng trong vòng hiện nút 'Vào Tổ Sư Đường' → màn tải 'Tổ Sư Đường' →
  đứng trong gian thờ sau cửa nhìn vào bàn thờ; vòng sáng sát cửa phía trong (không chữ nổi) nút 'Ra ngoài' → màn tải
  'Khởi Nguyên Trấn' → đứng trước vòng ngoài, quay mặt ra sân. Như cửa nhà: nhãn không phải tên nơi trên bản đồ truyền tống."
- **R-VA-3**: Tổ Sư Đường bỏ khỏi danh sách "nhà vào được ở trấn": "cửa đóng, đi tới cửa / tường thì dừng, mái không mờ; bên
  trong là cảnh riêng (R-HANH-4): bàn thờ, bục tượng, đèn đá, vách đá chặn; bồ đoàn ngồi được". Ví dụ: "từ sân lên bậc tới cửa
  giữa → dừng ở cửa; trong cảnh Tổ Sư Đường đi thẳng → dừng trước bàn thờ".
- **R-BANDO-2**: bản đồ lớn trấn thêm dấu cổng "Tổ Sư Đường" trước nhà; bản đồ lớn cảnh trong: khu "Tổ Sư Đường", chân gian
  thờ, cổng "Ra ngoài", không vòng trận.
- **R-LOP-1**: "Tổ Sư Đường (chỉ ngắm — R-VA-3)" → "(cảnh riêng qua vòng sáng — R-HANH-4; chỉ ngắm)".
- Bản đồ truyền tống / nút Về nhà / Bản đồ (R-HANH-6/7): trong Tổ Sư Đường "Bạn đang ở đây" = Khởi Nguyên Trấn; Về nhà → màn tải.

## Giả định / cần quyết định
- **Q1 — chỗ vòng sáng ngoài**: (a, **đề xuất**) trên sân, ngay chân bậc thềm giữa trục, tâm ≈ (0; −60,5) (đo lại bằng
  `scene:check` sau V-255) — sân phẳng đủ vòng 2 m, nhìn thấy khi lên tới đầu thang; (b) trên hiên sát cửa — hiên chỉ ≈ 1,4 m
  sâu, vòng 2 m tràn mép nền / bậc nên phải nới nền.
- **Q2 — vòng ra trong cảnh**: (a, **đề xuất**) vòng sáng sát cửa phía trong, không chữ nổi, nút "Ra ngoài" — như cửa nhà;
  (b) có chữ nổi "Khởi Nguyên Trấn", nút "Về Khởi Nguyên Trấn" như cổng vùng.
- Giả định: cổng ra dùng `via: "nut"` (bấm mới đi, R-HANH-4); mở app / tải lại khi đang trong Tổ Sư Đường → như mọi cảnh
  (đứng ở cổng trấn (0; 48), R-HANH-2). Vòng ngoài có chữ nổi "Tổ Sư Đường" (người dùng nêu nhãn), khác cửa nhà.

## Nhiệm vụ
- [x] 0. Chờ V-255 gộp; `EnterWorktree to-su-duong-vong` + `dart tool/viec.dart chuan-bi`.
- [x] 1. Sổ luật: sửa R-HANH-4, R-VA-3, R-BANDO-2, R-LOP-1 (câu trên) — chép online để phiên chính làm sau gộp. (docs ·
  xong khi `rule_trace --pending` liệt kê đủ.)
- [x] 2. Test đỏ trước: `web/src/toSuDuong.test.ts` — R-VA-3 cũ (đi qua cửa vào trong) → "ở trấn: cửa đóng, đi thẳng dừng ở
  cửa; cảnh `to-su-duong`: đi thẳng dừng trước bàn thờ, bồ đoàn ngồi được"; R-HANH-4: cặp cổng hai chiều, nút "Vào Tổ Sư
  Đường" / "Ra ngoài", tới nơi đứng ngoài vòng, quay mặt vào trong; `areaMapScenes.test.ts`: "đủ 9 cảnh", dấu cổng ở trấn,
  bản đồ cảnh trong; `placeNames` test: cảnh trong → nơi cha. `hocDuongVaCham.test.ts` (bậc, lan can sân) giữ nguyên — phải
  vẫn xanh. (vitest)
- [x] 3. `placeNames.ts` + `portals.ts` (bảng cảnh trong → nơi cha, nhãn nút "Vào …", miễn kiểm nhãn). (scene · thuần)
- [x] 4. `dien.ts` + `to_su_duong.ts`: cửa giữa đóng + hộp chặn khi `closed`; `closed` bỏ nội thất. (scene/kien_truc)
- [x] 5. `world.ts`: nhánh kín gắn model `giang-duong`. (scene · xong khi Canvas 3D trấn thấy model, cửa đóng, không mờ mái)
- [x] 6. Đặc tả: `scene.json` (`closed`, cổng) + `design/scene/to-su-duong.json` mới; `npm run scene:check` sạch; chụp Canvas 3D
  (trấn: vòng trước cửa; `?vung=to-su-duong`: gian thờ khung khoá) cho người dùng xem. (design / spec)
- [x] 7. `main.ts`: ở `to-su-duong` "Bạn đang ở đây" = trấn, Về nhà / Bản đồ → màn tải; chip khu "Tổ Sư Đường". (ghép)
- [x] 8. Đo fps / draw call trước – sau (Canvas 3D trấn đứng sân Tổ Sư Đường; cảnh trong). Ước tính: trấn **giảm** (bỏ
  ≈ 35 khối nội thất, hoặc vài draw call nếu đã gộp) **+2** (vòng sáng + chữ nổi); cảnh trong ≈ cỡ nhà walk-in hiện nay
  + 1 vòng — dưới xa ngân sách. `npm run build`. (build)

## Kiểm tra cuối
dart tool/check.dart --changed · cd web && npx tsc --noEmit && npm test && npm run scene:check && npm run build (PowerShell) ·
cd app && flutter analyze · dart tool/rule_trace.dart · thử máy: lên sân Tổ Sư Đường → vòng sáng → "Vào Tổ Sư Đường" → màn
tải → ngồi bồ đoàn → "Ra ngoài" → đứng trước cửa ở trấn.

## Người dùng duyệt (2026-11-23)
- Q1: vòng vào đặt **trên hiên, sát cửa** (nới nền hiên cho đủ chỗ đứng vòng — hiên hiện sâu ≈ 1,4 m).
- Q2: vòng ra sát cửa, không chữ nổi, nút "Ra ngoài" (đề xuất).
- Duyệt kế hoạch; làm sau khi V-255 (dời Học Đường ra bãi cỏ) gộp.

## Kết quả (2026-11-23)
- Vòng ngoài: tâm (0; −62,2) (không phải −63: mép hiên model `giang-duong` cao hơn nền khối, che nửa sau vòng) — nền nới `porch: 2`;
  về đứng (0; −61,1) ở đầu bậc nhìn nam. Vòng trong: `ring` 0,75 tâm (0; 3), đứng tới (0; 1,9) nhìn bàn thờ.
- Cảnh trong: cửa giữa vẫn đóng (chặn lối ra — ra bằng vòng), mái + mặt trước ẩn (khung phòng như gian trong).
- Vòng sáng cổng giờ đặt trên nền nhà (`world.ts` `deckGround` thêm nền nhà kín / nhà vào được) — các vòng cũ không đổi độ cao.
- Không đo được fps trước – sau (headless); draw call sau: trấn trước hiên 42, cảnh trong 36.

## Hoàn nguyên (V-259, 2026-11-23)

Bỏ Tổ Sư Đường: chỗ (0; −68,5) lại là Học Đường cũ đi thẳng vào được. Xoá `kien_truc/to_su_duong.ts`, `toSuDuong.test.ts`, cảnh
`design/scene/to-su-duong.json`, kind `to-su-duong`, trường `porch` (+ `HallOpts` trong `dien.ts`), `TO_SU_INSIDE` / `INNER_SCENES` /
`isDoorPair` / `parentPlace` (`placeNames.ts`, `portals.ts`, `main.ts`), vòng sáng trên nền nhà (`world.ts` `deckGround` về như cũ).
Trường `closed` giữ (có trước V-255, nhà kín `nha-o` dùng). CHANGELOG 2026-11-23.3.
