> Sổ luật — mục lục, cách đọc cột: [../quy_tac.md](../quy_tac.md)

## VUNG — bài học (vật học trong cảnh)

Code: [web/src/zones/](../../../web/src/zones/), [web/src/ui/](../../../web/src/ui/), [web/src/scene/kien_truc/](../../../web/src/scene/kien_truc/)

| Mã | Quy tắc | Ví dụ | Xác nhận | App |
|---|---|---|---|---|
| R-VUNG-1 | **Chỉ hai nguồn học** (người dùng 2026-11-22, V-206): **lớp học** ở Khởi Nguyên Trấn — **Học Đường** trên bãi cỏ cạnh chân Thiên Bậc, cổng quay về Quảng Trường (V-255, sửa 2026-11-23 — nhà cũ trên núi sau Truyền Tống Đài nay là Tổ Sư Đường, không học; Mặc Ông dạy ở lớp — nhóm luật LOP) và **từ gắn vào vật** (R-VAT-1…8). Mọi luồng học / ôn / đố từ ở các map **bỏ**: Tàng Thư Các không cho mượn / đọc sách, thầy Trúc Lão không dạy bài, không ôn theo lịch / "Ôn ngay", không bảng nhiệm vụ hằng ngày, không Đấu chữ, không Lưu Thương, măng to không đố. Tàng Thư Các, khu giao lưu, Khúc Thuỷ Đài chỉ để đi lại, tụ tập, vui chơi. Cuộn khi ngồi (R-ON-8) không có mục học / ôn. Cảnh của vùng là **của chung**, không đặt vật học theo tiến độ từng người (không bia, không bảng). | Đứng ở quảng trường (0; 12) hay trong Tàng Thư Các → không có nút học nào trong cảnh, thủ thư chỉ chào; bấm Tĩnh toạ → cuộn 4 ô "Sắp có". Đi khắp Thung Trúc Gió Hát → không có Trúc Lão, không có văn nhân ở Khúc Thuỷ Đài, không bia, không nút học; chạm vật có bong bóng → thẻ từ (R-VAT-3). | chờ | ok |
| R-VUNG-2 | Chạm vào cảnh (mặt đất, nhà, cây, đồ đạc) không mở bài học ở bất kỳ đâu — chỉ vật có bong bóng chữ mở **thẻ từ** (R-VAT-3); bài học chỉ mở ở lớp học (R-LOP-2). Không còn nút học nổi trên vật trong nhà, bảng bài HTML, màn bài một chữ (`openLesson`) — bỏ V-250. | Ở trấn chạm vào bàn trà, sạp hàng, bảng vinh danh → không mở gì. Ở Thung Trúc Gió Hát chạm vào mặt đất, đá, sân đá → không mở gì. | chờ | ok |
| R-VUNG-3 | Bài học đang mở thì nhân vật đứng yên (joystick, phím, điểm chạm đều không có tác dụng) tới khi đóng bài. | Mở màn bài từ (`openWordLesson` — nền buổi học của lớp) → giữ joystick → không đi; "Xuất định" đóng bài → về cảnh, đi được. | chờ | ok · `app/test/lesson/word_lesson_screen_test.dart` |
