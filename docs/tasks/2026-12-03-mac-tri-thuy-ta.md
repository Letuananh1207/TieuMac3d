# Mặc Trì — thuỷ tạ chìa ra ao (V-317, hướng A)
- Yêu cầu: "/lead V-317" — người dùng chốt hướng A concept Mặc Trì (thiết kế 2026-12-03.4, `design/concept/mac-tri-dinh/a-thuy-ta.png`):
  "Chưa hài lòng với cái đình viện này vì vừa nhỏ vừa không có khả năng sử dụng".
- Loại: thêm (công trình đổi dáng + hoạt động) · Cỡ: lớn · Trạng thái: xong (chờ gộp; luật chưa chép online)
- Phiếu: ý tưởng `docs/y_tuong/2026-12-03-mac-tri-dinh.md`, concept `docs/phieu_thiet_ke/2026-12-03-concept-mac-tri-dinh.md`.

## Phạm vi
**Sẽ sửa**
- `design/scene/scene.json` — nới `water[2]` (12 × 9 — nửa cạnh ≤ 6 m để 水 neo giữa ao, AO_NHO), dời liễu / đá khắc / bồn hoa / đệm cói / ngỗng; `mac-tri-dinh` → kind `thuy-ta`.
- `web/src/scene/spec.ts` — kind `thuy-ta` + trường `ta` (mặc định `DEFAULT_TA`).
- `web/src/scene/kien_truc/thuy_ta.ts` (mới) — số đo thuần + dựng hình (sàn đá + ván chìa trên cọc tròn, 8 cột son, mái yết sơn
  thấp `maiCong`, vách sau cửa sổ tròn, mỹ nhân kháo, khe + 2 bậc, án đá + đệm cói + nghiên + ống bút + giấy).
- `web/src/scene/buildings.ts` — nhánh `thuy-ta`: chỗ ngồi, tấm đi được, cắt va chạm nước dưới sàn, chỗ cho cá.
- `web/src/scene/water.ts` — `addWater(..., cuts)`: hộp va chạm ao bỏ phần dưới sàn chìa / bậc.
- `web/src/scene/world.ts` — gom `cuts` + `feeds` của nhà; truyền `cuts` vào `addWater`.
- `web/src/scene/caAo.ts` (mới) — đàn cá chép trên mặt ao (InstancedMesh, chuyển động `FishSchool`), hạt mồi + gợn nước.
- `web/src/scene/aoCaNuoc.ts` — `FishSchool.attractAll` (cả đàn tụ, bơi nhanh hơn).
- `web/src/zones/choCa.ts` (mới, thuần) — tầm nút, nhịp rắc, thời gian cá tụ.
- `web/src/choCa.ts` (mới, ghép) + `web/src/ui/choCaButton.ts` (nút nổi cùng kiểu "Ngồi") + `index.html`/`style.css` (#feed).
- `web/src/zones/nutE.ts` — ứng viên `choCa` (R-DIEU-10).
- `web/src/zones/tuVat.ts`, `web/src/scene/vatTu.ts`, `app/lib/journey/tu_vat.dart` — loại vật `viet` 写, `ngoi` 坐, `but` 笔; 鱼 ở ao.
- Sổ: `docs/testing/quy_tac/DIEU.md` (R-NGOI-1, R-DIEU-10), `VAT.md` (R-VAT-1), nhóm mới `AO.md` (R-AO-1) + mục lục.
**Cần kiểm tra** `dinhMacTri.test.ts` (đã xoá — thay bằng `thuyTa.test.ts`), `ranhDong.test.ts`, `walls.test.ts` (Mặc Trì), `vatNeo.test.ts`,
`tuVat.test.ts`, `nutE.test.ts`, `nongThat.test.ts`, `aoCaNuoc.test.ts`, `areaMapScenes.test.ts`.
**Không đụng** `dongBien.ts` (đàn cá Long Cung — V-310 đang làm song song), `congTrinhBien.ts` (chỉ dùng lại cách dựng).

## Giả định / cần quyết định
- Mồi cá **miễn phí, không giới hạn**, không đụng ví (an toàn) — chờ người dùng xác nhận (có thể sau: tốn Văn tiền / giới hạn ngày).
- Mái làm **thấp hơn thân** theo phiếu (cao mái 1,25 m < cột 2,8 m), không to như ảnh.
- Dáng "quỳ rắc" dùng lại dáng gieo hạt (R-VUON-13) hai lần — chưa có dáng quỳ riêng.
- **Viết nước** (màn 2D) chưa có thiết kế → phiếu `docs/phieu_thiet_ke/2026-12-03-viet-nuoc.md`; án chỉ có vật + chỗ ngồi, không nút.

## Nhiệm vụ
- [x] 1. Sổ luật: R-NGOI-1 (6 ghế mỹ nhân kháo + đệm cói án), R-AO-1 cho cá ăn (nhóm mới AO), R-DIEU-10 (thêm "Cho cá ăn"), R-VAT-1 (写 坐 笔, 鱼 ao Mặc Trì).
- [x] 2. Đặc tả cảnh: ao 12 × 9, dời vật; `thuy-ta` (scene:check đạt).
- [x] 3. Dựng thuỷ tạ `kien_truc/thuy_ta.ts` + ghép `buildings.ts` / `water.ts` cắt / `world.ts`; test đi lên sàn, không lọt xuống ao, ghế.
- [x] 4. Cho cá ăn: `zones/choCa.ts` + `scene/caAo.ts` + `choCa.ts` + nút + phím E; test luật.
- [x] 5. Vật học 写 / 坐 / 笔 / 鱼 (TS + Dart), test.
- [x] 6. Phiếu Viết nước `/ui-apply phieu`.
- [x] 7. Ảnh so concept (tây bắc qua ao, gần sàn, ngồi ghế, cho cá ăn) `docs/tasks/anh/V317-*.jpg`; tam giác / draw call trước-sau.

## Kiểm tra cuối
dart tool/check.dart --changed · cd web && npx tsc --noEmit && npm test && npm run scene:check && npm run build · cd app && flutter test test/rules/tu_vat_test.dart · dart tool/rule_trace.dart

## Kết quả (2026-12-04)
- Ảnh: `docs/tasks/anh/V317-so-concept.jpg` (concept | dựng, cùng hướng), `V317-gan-san.jpg`, `V317-ngoi-ghe.jpg`, `V317-cho-ca.jpg`,
  `V317-do-hieu-nang.jpg`.
- Hiệu năng (Canvas 3D, cùng góc cam 20,10,5 → 33,15): 66 → 71 draw call (+5: mái riêng để ẩn được khi camera ngồi lọt vào — gộp theo
  vật liệu, đàn cá 1, hạt mồi 1), 110 052 → 112 902 tam giác (+2,9k). Ngân sách ≤ 150 / 150k đạt. Không bóng thật, Lambert.
- Mã luật đổi (chưa chép online): R-NGOI-1, R-DIEU-10, R-VAT-1, R-AO-1 (mới, nhóm AO).
