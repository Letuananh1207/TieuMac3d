# Góc nhìn khi ngồi: toàn cảnh nghiêng + cuộn bảng chọn treo trái (V-181)
- Yêu cầu: "Làm ngay" — áp concept 2026-11-21.40 (`design/concept/goc-ngoi/toan-canh.png`): bỏ góc nhìn từ mắt thấy hai tay.
- Loại: sửa hành vi + giao diện · Cỡ: lớn · Trạng thái: xong

## Quyết định (người dùng 2026-11-21)
- Mọi kiểu ngồi đổi sang toàn cảnh, kể cả bàn chơi (camera sau lưng ngắm bàn).
- Bảng chọn: cuộn treo trái theo ảnh mẫu, trục gỗ cắt từ ảnh, ô giữ nội dung + cách chạm cũ.
- Kéo màn: xoay quanh chỗ ngồi có giới hạn, thả tay đứng yên.

## Phạm vi
**Sẽ sửa** sổ R-DIEU-1, R-DIEU-7, R-NGOI-1, R-ON-8, R-VA-4, R-GIAO-1, R-TRA-1 · `web/src/scene/spec.ts` + `specCheck.ts` (`camera.seatView`) ·
`web/src/input/seatView.ts` (mới, thuần) · `web/src/ngoiMat.ts` (viết lại) · `web/src/ui/cuonTreo.ts` + `.css` (mới) ·
`web/src/zones/cuonMuc.ts` (`cuonLayoutTreo`) · `web/src/ui/cuonMucPaint.ts` (đầu cuộn trọn bề ngang, "Đứng dậy" giữa) ·
`tool/cat_cuon_treo.py` (cắt dây + trục) · `main.ts`, `designPreview.ts`, `tieuNhiPreview.ts` (gọi theo API mới).
**Xoá** `scene/tayNgoi.ts`, `scene/tayNgoiDang.ts` (+ test), `ngoiMatKhung.test.ts` — tay khối / khung cuộn trước mắt không còn.
**Không đụng** dáng ngồi ngoài cảnh, cuộn trước ngực (`nhapDinh.ts`), luật bàn chơi, tiểu nhị mang trà (chỗ đứng giữ nguyên).

## Nhiệm vụ
- [x] 1. Sổ luật (7 luật) — chép online sau khi gộp.
- [x] 2. `camera.seatView` + `seatView.ts` + test (`input/seatView.test.ts`).
- [x] 3. `NgoiMat` góc toàn cảnh, thân luôn hiện, bỏ tay / cuộn trước mắt.
- [x] 4. Cuộn treo trái: bố cục 2 × 2 (`cuonLayoutTreo`, test `zones/cuonMuc.test.ts`), HUD + trục cắt từ ảnh mẫu, thu theo chiều cao.
- [x] 5. Canvas 3D `?dang=ngoi-mat&cho=on|co` — dọc 390 × 844 / ngang 844 × 390 đã xem.

## Còn để ý
- Bàn cờ ở góc mới nhỏ hơn trước (mỗi ô ~15 px màn ngang) — thử trên máy xem đi quân có dễ không.
- Chén trà / quyển sách cầm tay của góc cũ bỏ hẳn; muốn có chén trên bàn sau khi rót → việc riêng.
- Camera lùi 6 m có thể chạm tường / mái ở chỗ chật (trà lâu tầng 2) — chưa có né vật cản.
