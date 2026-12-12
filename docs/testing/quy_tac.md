# Sổ quy tắc nghiệp vụ — Học Xá 3D

Nguồn sự thật cho test. Mỗi test ghi mã quy tắc nó kiểm ở đầu tên test, ví dụ
`test('R-VUNG-2: bấm Để sau → thẻ không hiện lại khi còn trong vùng', …)`.
**Đổi hành vi: sửa sổ này trước, rồi test, rồi code.**

- Cột **Xác nhận**: `chờ` · `đúng` · `sai: <đúng phải là gì>`. Quy tắc Claude rút từ code luôn bắt đầu `chờ`.
- Cột **App**: `ok` (code đã đúng) · `sửa` (code phải đổi theo quy tắc; test viết trước, đỏ tới khi sửa xong).
  Có thể thêm `miễn test (lý do)`.
- Máy kiểm: `dart tool/rule_trace.dart` (thiếu test cho quy tắc `ok` → thoát 1; `-v` in số test từng mã).

## Cách xác nhận

Tài liệu online: [Xác nhận quy tắc nghiệp vụ Học Xá 3D](https://claude.ai/artifact/UF5NiGq5yVL1imQWFeMgh6) — mỗi quy tắc một ô chọn Chờ / Đúng / Sai, Sai thì comment đúng phải là gì.

- **Xử lý xác nhận quy tắc** = đọc lựa chọn + comment trên tài liệu, chép vào cột Xác nhận ở đây.
  Quy tắc `sai` → sửa quy tắc, App thành `sửa`, viết test đỏ trước rồi sửa code.
- Sửa / thêm quy tắc trong sổ → phiên Claude **tự** đồng bộ lên tài liệu bằng skill `/dong-bo-quy-tac` (connector Claude
  Docs; nội dung đổi thì ô Xác nhận về Chờ; xong `--mark-synced`). Người dùng không chép tay. Quên thì hook Stop nhắc —
  chỉ phiên đã sửa sổ.

## Mục lục — mỗi nhóm một file

Sổ luật: `docs/testing/quy_tac/<NHOM>.md` — chỉ đọc file nhóm cần. Thêm nhóm mới: tạo file mới + thêm một dòng ở đây
(thứ tự dòng ở đây = thứ tự `rule_trace.dart` đọc).

| Nhóm | Nội dung | File | Số luật |
|---|---|---|---|
| VUNG | bài học (vật học trong cảnh) | [quy_tac/VUNG.md](quy_tac/VUNG.md) | 3 |
| TU | từ vựng (đơn vị học, bài, dạng câu) | [quy_tac/TU.md](quy_tac/TU.md) | 5 |
| VONG | vòng học theo vùng (thầy vùng dạy theo giáo trình: nghe giảng → 2 trò → thử thách, dấu ấn, Sổ tiến độ HSK, thi lên cấp — Lão Trúc HSK 1–2 ở Học Đường, V-353, V-360) | [quy_tac/VONG.md](quy_tac/VONG.md) | 7 |
| LOP | lớp học Học Đường (Mặc Ông: Nhập môn + Bộ thủ; khoá HSK rời sang thầy vùng — V-333): khoá, buổi học, bài kiểm tra, chứng chỉ | [quy_tac/LOP.md](quy_tac/LOP.md) | 10 |
| VAT | học từ vựng từ vật xung quanh (bong bóng, thẻ từ, Sổ từ; nghe rồi tìm đã bỏ — V-250) | [quy_tac/VAT.md](quy_tac/VAT.md) | 7 |
| DIEU | điều khiển | [quy_tac/DIEU.md](quy_tac/DIEU.md) | 10 |
| VA | va chạm | [quy_tac/VA.md](quy_tac/VA.md) | 7 |
| NPC | nhân vật không điều khiển | [quy_tac/NPC.md](quy_tac/NPC.md) | 16 |
| MAT | mắt nhân vật (chớp mắt, mắt theo biểu cảm, con ngươi động) | [quy_tac/MAT.md](quy_tac/MAT.md) | 4 |
| HUD | chữ trên màn, cỡ bảng giữa màn | [quy_tac/HUD.md](quy_tac/HUD.md) | 6 |
| HANH | hành trình nhiều vùng | [quy_tac/HANH.md](quy_tac/HANH.md) | 9 |
| ON | cuộn Tĩnh toạ (đã bỏ hết — V-206, V-288) | [quy_tac/ON.md](quy_tac/ON.md) | 0 |
| GIAO | khu giao lưu Kỳ Văn Uyển (Ngũ Tử Kỳ) | [quy_tac/GIAO.md](quy_tac/GIAO.md) | 5 |
| MANG | hái măng sau mưa — **tạm cất (V-360)** (vùng Thung Trúc Gió Hát đã bỏ; măng trong túi giữ) | [quy_tac/MANG.md](quy_tac/MANG.md) | 4 |
| CAM | đàn cầm ở bờ ao Hậu Sơn (Học Viện Vũ Môn — V-360) | [quy_tac/CAM.md](quy_tac/CAM.md) | 4 |
| TRO | trò chơi từ vựng 2D theo vùng: chỗ vào, màn + khoá màn, ván + sao, Câu cá, Đưa cá về hang, Xâu chuỗi ngọc, Mò ngọc trai, âm thanh + hiệu ứng + luồng kết thúc, nhạc nền + tiếng + hiệu ứng riêng từng trò (Long Cung — HSK 4; 2 trò vòng học Lão Trúc; cả Ngũ Tử Kỳ, Đàn cầm) | [quy_tac/TRO.md](quy_tac/TRO.md) | 21 |
| DIEM | điểm trò chơi riêng từng trò (Vảy cá, Quân cờ, Nốt nhạc…) + đổi quà ở NPC chủ trò | [quy_tac/DIEM.md](quy_tac/DIEM.md) | 7 |
| NHAC | chỗ ngồi trà lâu + tiểu nhị mang trà (nhạc nền map đã bỏ — V-355) | [quy_tac/NHAC.md](quy_tac/NHAC.md) | 2 |
| CHAT | trò chuyện kênh chung | [quy_tac/CHAT.md](quy_tac/CHAT.md) | 3 |
| AM | âm thanh trong cảnh, âm trò chơi đóng gói + trộn, ngâm bia, tiếng con vật, nền theo vùng | [quy_tac/AM.md](quy_tac/AM.md) | 11 |
| AO | ao cảnh trong học viện: cho cá ăn (Mặc Trì Thuỷ Tạ) | [quy_tac/AO.md](quy_tac/AO.md) | 1 |
| NHA | nhà của ta: nhà riêng, vườn, trang trí | [quy_tac/NHA.md](quy_tac/NHA.md) | 7 |
| TIEN | Văn tiền: ví, thưởng, Tạp hoá | [quy_tac/TIEN.md](quy_tac/TIEN.md) | 9 |
| VUON | vườn rau ở Nhà của ta: gieo, tưới, thu, bán | [quy_tac/VUON.md](quy_tac/VUON.md) | 14 |
| NONG | nông trại ở Nhà của ta: chuồng gà, ao cá, chuồng bò con, Cửa hàng + Kho nông trại | [quy_tac/NONG.md](quy_tac/NONG.md) | 20 |
| LANG | Thôn Hạnh Hoa — làng quê nơi sinh ra: khu nhà riêng (cảnh riêng, cổng ngõ), mở đầu người chơi mới, chợ quê, gia súc làng, thửa ruộng nhà mình, ao cá làng | [quy_tac/LANG.md](quy_tac/LANG.md) | 11 |
| BANDO | bản đồ vùng: bản đồ nhỏ + bản đồ lớn, trỏ vào khu / nơi, nhãn cấp trên bản đồ truyền tống | [quy_tac/BANDO.md](quy_tac/BANDO.md) | 8 |
| THANH | thanh công cụ đáy màn | [quy_tac/THANH.md](quy_tac/THANH.md) | 4 |
| BIEU | biểu cảm nhân vật | [quy_tac/BIEU.md](quy_tac/BIEU.md) | 3 |
| NV | nhân vật chính: giới tính Nam / Nữ (chọn một lần, người chơi cũ giữ Nam, model theo giới), tên nhân vật (đặt lần đầu, hợp lệ, hiện ở đâu, đổi tên) | [quy_tac/NV.md](quy_tac/NV.md) | 8 |
| NHIEM | tuyến nhiệm vụ theo mục tiêu HSK: chương chính (Bộ thủ → HSK n), việc phụ của NPC, câu đố trong thoại, danh hiệu, dấu chỉ đường | [quy_tac/NHIEM.md](quy_tac/NHIEM.md) | 11 |
| TRUYEN | mạch truyện Hồi 1 "Ngược dòng" (Học Viện Vũ Môn, năm 1): ba chương Tuần 1–3 thay Chương 0, thoại tiếng Trung, thẻ cảnh chuyển, ba kiểu đáp, cảnh chờ ở NPC, Mặc Ông dạy bốn thanh, việc truyện | [quy_tac/TRUYEN.md](quy_tac/TRUYEN.md) | 7 |
| VIEN | bốn viện = bốn thanh, Lễ Bốn Chuông (chọn viện), Vảy (điểm viện), Trăm Lời Chào | [quy_tac/VIEN.md](quy_tac/VIEN.md) | 4 |
| TUI | túi đồ | [quy_tac/TUI.md](quy_tac/TUI.md) | 1 |
| TP | trang phục: sách mẫu, mua, mặc / cởi, đồ đang mặc, Tiệm May | [quy_tac/TP.md](quy_tac/TP.md) | 7 |
| MAN | màn hình | [quy_tac/MAN.md](quy_tac/MAN.md) | 2 |
| HIEU | hiệu năng (mượt như game di động) | [quy_tac/HIEU.md](quy_tac/HIEU.md) | 2 |
| NGAY | ngày đêm theo giờ Việt Nam | [quy_tac/NGAY.md](quy_tac/NGAY.md) | 6 |
