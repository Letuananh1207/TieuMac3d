# Con giáp trên đỉnh nhật quỹ (V-20261123-256)
- Yêu cầu: "trên đầu của đồng hồ đá hiện ảnh biểu tượng con vật đúng theo giờ"
- Loại: thêm (cảnh 3D, hình minh hoạ) · Cỡ: vừa · Trạng thái: xong (người dùng đã chốt thiết kế 2026-11-23.1)

## Phạm vi
**Sẽ sửa** `web/src/scene/conGiap.ts` (mới — hàm thuần chọn hình theo canh giờ + nhấp nhô) · `web/src/scene/props.ts` (sprite
trên đĩa nhật quỹ, đổi theo `datGio`) · `web/src/scene/spec.ts` (trường `sundialZodiac` + mặc định) · `docs/testing/quy_tac/HUD.md`
(R-HUD-6 thêm câu) · `docs/thiet_ke_da_ap.md`.
**Cần kiểm tra** `scene/world.ts` (`datGioNhatQuy` → props), `main.ts` / `designPreview.ts` (đã đẩy `chiSoCanhGio` mỗi khung — không đổi).
**Không đụng** `zones/gioVN.ts` (nguồn giờ giữ nguyên), Tổ Sư Đường (V-257).

## Giả định
- Cùng chỉ số canh giờ `chi` mà ô sáng trên đĩa dùng → hình đổi đúng lúc "Giờ <canh>" đổi.
- Ảnh `./hinh/cg-<mã>@256.webp` (sinh bởi `npm run hinh` từ `design/icons/xuat/`), nạp 1 ảnh của giờ hiện tại, đổi giờ mới nạp ảnh mới.
- Nạp ảnh bằng fetch + createImageBitmap (`<img>`/TextureLoader không kịp trong chụp headless thời gian ảo).
- Draw call: +1 (một `THREE.Sprite`, AdditiveBlending, không depthWrite, không fog).

## Nhiệm vụ
- [x] 1. Sổ R-HUD-6 thêm câu con giáp (chưa chép online — phiên chính chép).
- [x] 2. `scene/conGiap.ts` + `conGiap.test.ts` (mã hình theo chi, vòng 0…11, nhấp nhô).
- [x] 3. `spec.ts` `sundialZodiac` (độ cao, cỡ, biên độ / chu kỳ nhấp nhô, độ sáng) + mặc định.
- [x] 4. `props.ts` sprite trên đỉnh nhật quỹ, nạp ảnh theo giờ, updater nhấp nhô.
- [x] 5. Build + ảnh headless ngày / đêm `design/screens/NhatQuy-con-giap-{ngay,dem}.png`.

## Nhiệm vụ thêm (người dùng 2026-11-23: ban ngày con giáp nhạt trên nền sáng)
- [x] 6. Sổ R-HUD-6 thêm nửa câu quầng sẫm ban ngày (chưa chép online — phiên chính chép).
- [x] 7. `spec.ts` `sundialZodiac.haloSize / haloOpacity / haloColor` + mặc định (1,7 m · 0,5 · `#24160c`; 0 = không quầng).
- [x] 8. `conGiap.ts` `quangAlpha` (ảnh tròn thuần → DataTexture) + test; `ngayDem.ts` `doMoBanNgay` + test.
- [x] 9. `conGiapSprite.ts` sprite quầng (NormalBlending, renderOrder 9, nét sáng 10), `apGio.ts` `userData.dayOpacity` mờ theo
  mức đêm `dem` (liên tục), đêm hẳn `material.visible = false` → +1 draw call chỉ ban ngày.
- [x] 10. Ảnh headless ngày / đêm ghi đè `design/screens/NhatQuy-con-giap-{ngay,dem}.png`.

## Kiểm tra cuối
dart tool/check.dart --changed · cd web && npx tsc --noEmit && npm test -- conGiap && npm run build · dart tool/rule_trace.dart

> `npm run build` đủ bước chưa chạy được trên nhánh: 4 webp con giáp vượt ngân sách `hinh-kiem` — main đã nén lại; bước gộp rebase lên main rồi build. Đã kiểm: tsc, vitest, scene:check, `vite build --mode design` (chép tay ảnh vào `public/hinh`).
