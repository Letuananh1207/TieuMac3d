# Kế hoạch: Một cỡ chung cho mọi bảng giữa màn + bảng ao gọn (V-20261121-144)

- Yêu cầu (người dùng 2026-11-21): "kích thước của các bảng này bạn đang để rất lộn xộn lúc to lúc nhỏ cần có kiểu chung thống nhất
  có tham khảo các bảng của cửa hàng" — chọn: mọi bảng giữa màn cùng khung ngoài với **Cửa hàng gia viên**. Bảng ao: "bỏ hết các
  phần thanh thức ăn … chỉ khi lướt qua từng con cá thì mới hiện tiến độ lớn riêng, tình trạng riêng".
- Loại: giao diện (khung chung) + bớt chi tiết bảng ao · Cỡ: vừa · Trạng thái: xong (chờ gộp, chờ chép luật online)

## Phạm vi
- Bảng giữa màn (cùng khung): Cửa hàng gia viên (`cuaHangPanel`), Cửa hàng nông trại (`cuaHangNongPanel`), bảng ao (`bangAoCa`),
  túi đồ (`bagPanel`).
- Không tính: thanh đáy (Kho nông trại, dải kho Trang trí, tấm đáy vườn), thẻ nhỏ / hội thoại / bảng biểu cảm, và các **màn phủ
  toàn màn** đã có đặc tả riêng (Tạp hoá `#shopPanel`, Nhiệm vụ `#daily`, bài học `#lesson`, cách chơi `#guidePanel`, bản đồ lớn
  `.big-map`; sách / thư viện là màn Flutter).

## Nhiệm vụ
1. `web/src/ui/bang.css` + `bang.ts`: nguồn cỡ duy nhất — cỡ tự nhiên quầy gia viên 792 × 632 (ngang) / 464 × 826 (dọc), co đều vừa
   vùng an toàn trừ lề 12, không phóng to, tâm giữa vùng an toàn → `--bang-w`, `--bang-h`, `--bang-x`, `--bang-y`; `bangFit(el)` cho
   bảng co bằng `transform` (gia viên, túi đồ).
2. Gia viên: `scale()` dùng `bangFit`. Nông trại: thay `--W/--H` tự tính bằng `--bang-*`. Túi đồ: cỡ tự nhiên = cỡ gốc bảng, co bằng
   `bangFit` (ô `--cell` cố định theo hướng màn). Bảng ao: khung (kể cả phiến đá tiêu đề + đá lật trang nhô ra) vừa đúng khung chung,
   `--u` theo khung.
3. Bảng ao: bỏ huy hiệu bát, thanh đói, "Cho cá ăn", "Còn k gói"; lướt chuột / chạm một con → thẻ kính sương (kiểu nhãn luống đang
   lớn ở vườn — `#gardenLabel`): tên (+ "lớn ★"), thanh tiến độ lớn + "còn … → cá lớn" / "Đã lớn", tình trạng. Dữ liệu ở
   `zones/aoCa.ts` (test). Nút "Xem ao" bỏ "no n/1440". Lõi cho ăn giữ nguyên (chờ V-145).
4. Luật: R-HUD-5 "Cỡ bảng giữa màn" (mới), R-NONG-9/10/11 sửa; test `zones/aoCa.test.ts`, `zones/nongHud.test.ts`.
5. Ảnh `design/screens/Bang-co-chung.png`, `BangAoCa-ngang.png`.
