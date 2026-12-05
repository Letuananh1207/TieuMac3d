# Góc nhìn camera — đợt 1 (V-334, phương án C đợt 1 = B)
- Yêu cầu: người dùng chọn phương án C, làm đợt 1 ngay — camera lùi xa ~7,5 m, ~26°, FOV theo tỉ lệ màn, gặp vật cản nâng trước kéo
  gần sau; màn **chủ yếu ngang** (dọc chỉ cần dùng được); trong nhà **ẩn hẳn** mái + sàn tầng trên + tường giữa camera và nhân vật
  (nhà búp bê, ra ngoài hiện lại; mái ẩn không cản camera); **không thêm nút đổi góc**. Phiếu: `docs/y_tuong/2026-12-05-goc-nhin-camera.md`.
- Loại: sửa hành vi · Cỡ: vừa · Trạng thái: xong (chờ gộp + thử máy)

## Phạm vi
**Sẽ sửa**
- `docs/testing/quy_tac/DIEU.md` (R-DIEU-3, R-DIEU-4, thêm R-DIEU-11), `docs/testing/quy_tac/HUD.md` (R-HUD-2) — sổ trước.
- `web/src/input/orbitCamera.ts` — trong nhà: nâng góc thay kéo sát, không dò vật cản tường nhà mình; FOV theo tỉ lệ màn (hàm thuần).
- `web/src/input/tranhCan.ts` — vật đặc: nâng trước (giữ khoảng cách), hết nâng mới kéo gần.
- `web/src/scene/spec.ts` — trường mới `camera.minHFov`, `camera.maxFov`, `camera.room`, `camera.occlusion.raise` + mặc định.
- `web/src/scene/rooms.ts` — mái / tường trước / sàn tầng trên ẩn hẳn (không còn mờ 15 %).
- `web/src/ngoiMat.ts` — đặt fov camera thật theo tỉ lệ màn.
- `design/scene/*.json` — `camera.near` 7,5 m / 0,45 rad (người dùng duyệt 2026-12-05) + `design/CHANGELOG.md`.
- test: `input/orbitCamera.test.ts`, `input/tranhCan.test.ts`.

**Cần kiểm tra**: `main.ts` (gọi `orbit.update` với `room`), `buoiGiangKhung.ts` (trả fov), `designPreview.ts` (Canvas 3D), cảnh Long Cung,
Trà lâu / Tàng Thư Các tầng 2, ngồi (`ngoiMat`), bàn cờ (`gamePlay.tableCamera`).

**Không đụng**: khung phòng gian trong Nhà của ta (R-NHA-1), camera bao quát Trang trí / Kho, camera nghe giảng, camera bàn chơi, HUD (không nút mới).

## Quyết định (người dùng 2026-12-05)
- Đợt 1 = B; màn ngang là chính; trong nhà ẩn hẳn; không nút đổi góc. Đợt 2 (khung 2 người khi thoại) và đợt 3 (khung tiện ích) làm sau.

## Nhiệm vụ
- [x] 1. Sổ luật: R-DIEU-3 (góc chuẩn), R-DIEU-4 (nâng trước kéo sau, trong nhà theo R-HUD-2), R-DIEU-11 mới (FOV theo tỉ lệ màn),
      R-HUD-2 (ẩn hẳn, camera trong nhà nâng cao). Danh sách mã để phiên chính chép online.
- [x] 2. Test đỏ: tranhCan (nâng trước), orbitCamera (trong nhà nâng góc không kéo sát, FOV theo tỉ lệ).
- [x] 3. Code input/ + spec + rooms + ngoiMat. Đặc tả cảnh `camera.near`.
- [x] 4. tsc · npm test · build · đo fps trước / sau (`npm run bench`) · chụp `docs/tasks/anh/V334-dot1-*.jpg`.

## Kiểm tra cuối
dart tool/check.dart --changed · cd web && npx tsc --noEmit && npm test && npm run build · dart tool/rule_trace.dart

## Kết quả
- Luật đổi (chờ chép online — phiên chính): **R-DIEU-3, R-DIEU-4, R-DIEU-11 (mới), R-HUD-2**.
- Code: `input/khungMan.ts` (mới — `screenFov`, `roomPitch`), `input/orbitCamera.ts` (camera trong nhà `updateRoom`, nâng trước trượt êm,
  fov theo màn cho khung phòng / bao quát), `input/tranhCan.ts` (`raise` — nâng trước; `withGround` — đồi chắn), `scene/spec.ts`
  (`camera.minHFov` 40, `maxFov` 75, `occlusion.raise` 60, `room` {9 m, 50°}), `scene/rooms.ts` (ẩn hẳn), `kien_truc/tra_lau.ts` +
  `lau_sach.ts` (trần tầng 1 vào nhóm ẩn cùng sàn tầng 2 — trước đây che camera cao), `scene/buildings.ts` + `world.ts` (mái thuỷ tạ ẩn khi
  nhân vật đứng dưới, camera trên mép mái), `ngoiMat.ts` (fov theo màn), `designPreview.ts` (Canvas 3D dùng đúng camera app + `&cam-xoay=`),
  `scripts/bench.mjs` (`--ngang`). Đặc tả `design/scene/*.json` `camera.near` 7,5 m / 0,45 rad + `design/CHANGELOG.md` 2026-12-05.2.
- Đo (`npm run bench -- --ngang`, màn 844 × 390): GPU máy tính trước 60 / 58 / 60 / 60 fps, draw call 144 / 115 / 81 / 79 → sau 60 / 58 /
  60 / 60 fps, 143 / 117 / 83 / 81 (tam giác 269k → 254k đứng giữa sân). Máy yếu (SwiftShader + CPU ×4) trước 8 / 9 / 11 / 13 fps → sau
  6 / 13 / 16 / 16 (chặng đầu lẫn lúc nạp — số máy yếu dao động; draw call 137 → 139). Không thêm shadow / hậu kỳ, pixelRatio giữ ≤ 1,5.
- Còn lại / cần thử máy: đèn lồng treo trần trà lâu lơ lửng khi trần tầng 1 ẩn (nhìn từ trên); Học Đường gian nông → camera gần thẳng
  đứng (~70°); cây quanh thuỷ tạ chắn khi camera phía đông (app làm mờ cây — R-DIEU-4; Canvas 3D không mờ); đợt 2–3 (khung 2 người, khung
  tiện ích) chưa làm.
