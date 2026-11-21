# Phiếu tư liệu: quy luật nông trường (牧场) của 摩尔 — cho Claude Desktop `/tu-lieu`
- Trạng thái: đã khai thác (2026-11-21 → `nong-truong.md`; lượt 2 máng ăn chung; tra mạng bù: cá ăn mồi cá từ thùng chung, ≈ 5 / ngày; số giờ lớn không có nguồn)
- Đợi bởi: V-20261121-145 (cơ chế nuôi cá / vật nuôi theo từng con)
- Ra: hồ sơ `docs/tham_khao/moly/nong-truong.md` + ảnh `C:/ai3d/gemini/ref/moly-nong-truong-*.png`; dòng mới trong `duong-di.md`

Người dùng 2026-11-21: bảng ao cá của game mình đang dùng **thanh đói chung cả ao** (703/1440) + nút "Cho cá ăn" — "bạn đang hiểu sai
phần thanh này, nó cũng giống như cây trồng vậy chỉ khi lướt qua từng con cá thì mới hiện tiến độ lớn riêng, tình trạng riêng". Muốn
biết 摩尔 vận hành nông trường thế nào để làm đúng.

## Cách chạy (Claude Desktop)

Trong Claude Desktop (dự án này, Computer use bật, game 摩尔 đang mở — cửa sổ Adobe Flash Player 32):
`/tu-lieu theo phiếu docs/tham_khao/moly/phieu-2026-11-21-nong-truong.md`. **Chỉ xem** (luật an toàn của skill): không mua, không bán,
không thả / thu hoạch thật trừ khi người dùng cho phép rõ lúc đó — tới hộp xác nhận thì chụp rồi **Huỷ**.

## Cần trả lời (mỗi câu kèm ảnh)

**A. Ao cá (鱼塘)**
1. Lướt chuột / chạm một con cá trong bảng ao → hiện gì? (tên, tiến độ lớn, thời gian còn lại, tình trạng đói / no / bệnh…, số lần cho ăn,
   sản lượng) — chụp thẻ của 2–3 con ở giai đoạn khác nhau.
2. Thanh trên đầu bảng (bát thức ăn + `n/1440`) là gì chính xác: thức ăn **dự trữ của ao** (đổ vào máng, cá tự ăn dần) hay độ no?
   Hết thì sao (cá ngừng lớn / chậm / chết / bỏ đi)?
3. Cho ăn: cho cả ao hay từng con? Dùng vật phẩm gì? Một lần thêm bao nhiêu?
4. Cá lớn qua mấy giai đoạn? Lớn hết thì làm gì (câu / thu hoạch / bán)? Có giới hạn số con?

**B. Vật nuôi trên cạn (gà, bò… / 幼仔)**
5. Lướt / chạm một con vật đang đi trong nông trường → hiện gì (tên, giai đoạn con non → trưởng thành, thời gian, đói / no, sản lượng)?
6. Cho ăn từng con hay cả chuồng (máng)? Không cho ăn thì sao?
7. Thu sản phẩm (trứng, sữa, lông…): khi nào có, lấy bằng cách nào, có hiện biểu tượng trên đầu con vật không?
8. Con non lớn lên thế nào; có bán / thả đi được không.

**C. Chung**
9. Thẻ / bong bóng thông tin khi lướt có kiểu chung cho cây trồng, cá, vật nuôi không (khung, vị trí, nội dung)? So với cây trồng ở vườn.
10. Các bảng giữa màn (cửa hàng, kho, ao) có cùng cỡ khung không?

## Hồ sơ ra

Theo mẫu mục 4 của skill `tu-lieu`; cuối hồ sơ có mục **"Đề xuất cho game mình"**: luật đề xuất cho ao cá + vật nuôi (từng con: tiến độ,
tình trạng, cho ăn) — để phiên VS Code soạn luật R-NONG và giao làm. Xong báo người dùng + đổi trạng thái phiếu thành "đã khai thác".
