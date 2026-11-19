> Sổ luật — mục lục, cách đọc cột: [../quy_tac.md](../quy_tac.md)

## VUNG — bài học (vật học trong cảnh)

Code: [web/src/zones/](../../../web/src/zones/), [web/src/ui/](../../../web/src/ui/), [web/src/scene/kien_truc/](../../../web/src/scene/kien_truc/)

| Mã | Quy tắc | Ví dụ | Xác nhận | App |
|---|---|---|---|---|
| R-VUNG-1 | Khởi Nguyên Trấn (trấn chung, nơi mọi người bắt đầu) **không có lớp học**: không nhà nào trong trấn có nút học hay vật học; Tàng Thư Các, khu giao lưu chỉ để đi lại, tụ tập, vui chơi. **Bài từ mới** chỉ học ở các vùng của hành trình (Thung Trúc Gió Hát: nói chuyện với thầy **Trúc Lão**, R-HANH-8). **Ôn** từ đã học thì được ở trấn: nút "Ôn ngay" trên bảng nhiệm vụ (R-NV-3 — mở ở bảng, hỏi Tiểu Mặc, nút Nhiệm vụ trên thanh công cụ, hoặc ô "Nhiệm vụ hôm nay" trên cuộn khi ngồi — R-ON-8), bàn **Đấu chữ** ở Kỳ Văn Uyển (R-DAU-1 — không ghi tiến độ). Cuộn khi ngồi (R-ON-8) không có mục ôn / học bài mới ở bất kỳ đâu. Cảnh của vùng là **của chung**, không đặt vật học theo tiến độ từng người (không bia, không bảng); thầy Trúc Lão là NPC đứng cho mọi người — lựa chọn theo tiến độ riêng chỉ nằm trong khung thoại. | Đứng ở quảng trường (0; 12) hay trong Tàng Thư Các → không có nút học nào trong cảnh; bấm Tĩnh toạ → cuộn có "Đọc sách", "Từ đã học", "Nhiệm vụ hôm nay", không có mục học / ôn. Đi khắp Thung Trúc Gió Hát → không có bia, không có nút học nào; chỉ nói chuyện với Trúc Lão mới mở bài. | chờ | sửa |
| R-VUNG-2 | Chạm vào cảnh (mặt đất, nhà, cây, đồ đạc) không mở bài học ở bất kỳ đâu — bài học / lượt ôn chỉ mở từ thầy Trúc Lão (R-HANH-8), bảng nhiệm vụ (R-NV-3) hoặc bàn Đấu chữ (R-DAU-1); cuộn khi ngồi (R-ON-8) chỉ mở lại từ **đã học** ("Từ đã học") và mở bảng nhiệm vụ. | Ở trấn chạm vào bàn trà, sạp hàng, bảng vinh danh → không mở gì. Ở Thung Trúc Gió Hát chạm vào mặt đất, đá, sân đá → không mở gì. | chờ | ok |
| R-VUNG-3 | Bài học đang mở thì nhân vật đứng yên (joystick, phím, điểm chạm đều không có tác dụng) tới khi đóng bài. | Ở Thung Trúc Gió Hát nói chuyện với Trúc Lão → chọn "Học bài mới — Chào hỏi" → màn bài từ mở; giữ joystick → không đi; đóng bài → khung thoại Trúc Lão hiện lại; "Tạm biệt" → đi được. | chờ | ok |
