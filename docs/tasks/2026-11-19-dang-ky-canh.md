# Sổ đăng ký phần cảnh (tái cấu trúc, không đổi hình)

Ngày: 2026-11-19 · Nhánh `viec/dang-ky-canh` · Trạng thái: xong (chờ gộp)

## Vì sao

Mỗi map / khu mới (V-108…117) thêm vài dòng vào `scene/spec.ts`, `scene/specCheck.ts`, `scene/world.ts` → các việc song
song xung đột gộp liên tục. Sau việc này: thêm một phần cảnh **không chạm** ba file đó.

## Cách làm

1. `scene/sceneParts.ts` (thuần, không three): `definePart({ key, defaults, lists?, check? })` — `defaults` = các trường
   gốc của `SceneSpec` mà phần sở hữu; `lists(t)` = cách đọc danh sách (dùng `item`/`positive`… của `specCheck` truyền vào,
   tránh vòng import); `check(spec, t)` = kiểm chéo.
2. `scene/parts/index.ts` (thuần): danh sách phần duy nhất, thứ tự = thứ tự kiểm cũ. `SceneSpec extends PartSpecs`
   (kiểu suy từ danh sách); `DEFAULT_SCENE` trải `PART_DEFAULTS`; `specCheck` gộp `lists`, chạy `check` đúng chỗ cũ.
3. `scene/partBuild.ts` + `scene/parts/dung.ts` (phía three): `{ stage, padsFirst?, grassFree?, build(ctx) → { pads, update,
   glow, api } }`; `world.ts` gọi theo `stage` đúng chỗ cũ (`do-vat` · `vuon` · `cay` · `den`), giữ thứ tự nền (pad),
   quầng đèn, cập nhật. Bảng `PART_BUILDS: { [key]: … }` — thiếu phần dựng → tsc báo.
4. Chuyển: choDem (lanternTrees, stalls, piers, choDemStyle), fluteTower, mushroomForest (+ Nấm Mẹ), sandCity, seaFloor,
   pillarValley, farm (`World.farm` qua `PartApis`). Logic dựng / kiểm giữ nguyên file cũ (chỉ dời chỗ gọi).

## Kiểm (trước = sau)

Vân tay tạm (vitest, không commit) mọi cảnh: số draw call, tam giác, băm hình học + nền đi được + vật cản + đặc tả đã ghép;
`scene:check` so chữ; `npm test` đủ; `tsc`; `npm run build`; ZFIGHT (trong `npm test`).

## Kết quả

Vân tay 9 cảnh trước = sau (chỉ thứ tự khoá `DEFAULT_SCENE` đổi — trường phần cảnh trải đầu); `scene:check` y hệt; `npm test`
đạt hết (1440 test); `tsc`, `npm run build`, `check.dart --changed` (chỉ W-DAI cũ). Còn để nguyên: nhà, cổng, nước, cầu, cây,
vườn rau, chè, vòng trận, dây đèn lồng, mương, thành luỹ, ảo ảnh (logic gắn nhiều chỗ — chuyển dần khi đụng tới).
