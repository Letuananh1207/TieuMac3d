# Ngồi chỉ là tư thế (V-288)
- Yêu cầu: "tôi muốn bỏ hoàn toàn việc khi ngồi sẽ giở sổ ra học, tôi chỉ muốn đơn giản là tư thế ngồi thôi" (người dùng 2026-12-03)
- Loại: xoá · Cỡ: vừa · Trạng thái: xong

## Phạm vi
**Sẽ sửa**
- `player/dongTac.ts`, `player/mixamoCharacter.ts` (+ test) — dáng ngồi xếp bằng
- sổ luật: `ON.md` (R-ON-8 bỏ), `DIEU.md` (R-DIEU-7, R-NGOI-1), `THANH.md` (R-THANH-2), `VA.md` (R-VA-4), `BIEU.md` (R-BIEU-2), `HANH.md` (R-HANH-3), `VUNG.md` (R-VUNG-1), `HUD.md` (R-HUD-4), mục lục `quy_tac.md`
- xoá: `scene/{cuonSach,cuonSachNhip,cuonSachNhip.test,nhapDinh}.ts`, `ui/{cuonTreo.ts,cuonTreo.css,cuonTreo/,cuonMucPaint,cuonMucHinh}.ts`, `zones/{cuonMuc,cuonMuc.test}.ts`, `tool/cat_cuon_treo.py`
- `ngoiMat.ts` — chỉ còn camera toàn cảnh khi ngồi (bỏ cuộn treo)
- `main.ts` — bỏ đếm 1 giây / `scrollOpen` / nhập định; "Xuất định" (`resume {stand}`) đứng dậy ngay
- `player/chibiPose.ts` (+ test) — tay ngồi đặt trên gối thay vì cầm cuộn
- `designPreview.ts` — bỏ cuộn ở `?dang=ngoi` / `ngoi-mat`
- `style.css`, `ui/thongBao.ts` — bỏ `scroll-open`
- `haiNguonHoc.test.ts`, chú thích `seat.ts` `seats.ts` `vao_trong.ts` `lauSach.test.ts` `bieuCam.test.ts` `tieuNhi.ts`

**Cần kiểm tra** `tieuNhi.ts`, `gamePlay.ts` (ngồi bàn chơi vẫn góc sau lưng), `thanhCongCu.ts` (nút Tĩnh toạ), bản đồ nhỏ.

**Không đụng** NPC cầm sách trong cảnh; biểu tượng nút "Tĩnh toạ" (tài sản thiết kế — giữ); cầu nối `resume {stand}` giữ nguyên dạng.

## Nhiệm vụ
- [x] 1. Sổ luật trước (R-ON-8 bỏ; R-DIEU-7, R-NGOI-1, R-THANH-2, R-VA-4, R-BIEU-2, R-HANH-3, R-VUNG-1, R-HUD-4)
- [x] 2. Xoá file cuộn / nhập định; `ngoiMat.ts` chỉ camera
- [x] 3. `main.ts`, `designPreview.ts`, CSS
- [x] 4. Tay ngồi trên gối (`chibiPose.ts` + test)
- [x] 4b. (bổ sung người dùng 2026-12-03: "tư thế ngồi cũng chưa được tự nhiên") dáng xếp bằng nhân vật xương Mixamo
  (`player/dongTac.ts` `NGOI` + `sit()`): đùi mở rộng, gối gập sâu, lưng tròn, đầu cúi, tay úp trong lòng, thở nhẹ;
  người chơi hạ hông sâu hơn (`mixamoCharacter.ts` `SIT_SEAT_PLAYER` 0,07) — gấu áo chạm đệm. Áo dài che chân nên
  không thấy cẳng chân bắt chéo (giới hạn model). R-DIEU-7 sửa mô tả dáng.
- [x] 5. Kiểm: check.dart, tsc, test liên quan, rule_trace, build

## Kiểm tra cuối
dart tool/check.dart --changed · cd web && npx tsc --noEmit && npm run build · dart tool/rule_trace.dart
