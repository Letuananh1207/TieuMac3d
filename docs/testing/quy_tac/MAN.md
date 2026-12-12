> Sổ luật — mục lục, cách đọc cột: [../quy_tac.md](../quy_tac.md)

## MAN — màn hình

Code: [app/lib/main.dart](../../../app/lib/main.dart), [app/lib/scene/](../../../app/lib/scene/), [web/src/style.css](../../../web/src/style.css), [web/src/ui/loadingScreen.ts](../../../web/src/ui/loadingScreen.ts)

| Mã | Quy tắc | Ví dụ | Xác nhận | App |
|---|---|---|---|---|
| R-MAN-1 | App xoay tự do theo máy (dọc và ngang). Cảnh 3D phủ kín màn hình, kể cả dưới tai thỏ và thanh hệ thống; chữ và nút của HUD luôn nằm ngoài vùng bị che. | Máy có tai thỏ xoay ngang, tai thỏ bên trái rộng 40 px → joystick cách mép trái ít nhất 40 px; cảnh vẫn vẽ tới sát mép. | đúng | ok · miễn test (chỉ kiểm được trên máy thật) |
| R-MAN-2 | Mở app, hoặc đổi vùng (bản đồ truyền tống R-HANH-2 / R-HANH-6, nút Về nhà R-HANH-7, bấm nút ở cổng R-HANH-4), thì màn tải (tên nơi tiếng Việt + thanh tiến trình; không chữ Hán — R-HUD-4) che kín màn hình tới khi cảnh 3D vẽ xong khung hình đầu tiên, rồi mờ dần 0,4 giây. Người chơi không điều khiển được trong lúc màn tải còn hiện. Không có tiến độ thật thì thanh chạy tới 90 % rồi chờ khung hình đầu. Đổi vùng bằng **bản đồ truyền tống** hoặc **nút Về nhà** cũng dùng màn tải (V-360 — cưỡi hạc + màn mây R-HANH-5 tạm cất tới đợt 2). Mở app, cổng (R-HANH-4 — bấm "Đi …" / "Về nhà" / "Vào nhà"…) vẫn dùng màn tải. | Mở app → thấy "Học Viện Vũ Môn", "Đang mở đường… 62%"; kéo joystick lúc đó → nhân vật không đi; cảnh hiện → màn tải mờ đi, kéo được. Đứng ở vòng "Về nhà" ngoài cổng xuống núi, bấm nút "Về nhà" → màn tải "Nhà của ta" hiện ngay, cảnh nhà vẽ xong thì mờ đi. Đứng vào vòng "Thôn Hạnh Hoa", bấm "Đi Thôn Hạnh Hoa" → màn tải "Thôn Hạnh Hoa". Ở vòng trận chạm "Long Cung" → màn tải "Long Cung" (không hạc — V-360). Đứng vòng sáng trước cửa nhà chính ở Nhà của ta, bấm "Vào nhà" → màn tải "Trong nhà" (V-68, V-96) → đứng trong gian trong; đứng trên thảm cửa bấm nút "Ra sân" (V-71) → màn tải "Nhà của ta". | chờ | ok |
