# Sổ việc — lưu trữ (việc đã xong)

Chuyển từ `docs/viec/so_viec.md`.

| Mã | Việc | Skill | Trạng thái | Nhánh / kế hoạch / lỗi | Cần người dùng |
|---|---|---|---|---|---|
| V-20261114-04 | Catalog kiến trúc | lead | xong — 4 đợt đã duyệt 2026-11-14 (5c6f2ff) | `docs/tasks/2026-11-14-catalog-kien-truc.md` | — |
| V-20261114-11 | Áp thiết kế 2026-11-14.1 – .8 | ui-apply | xong (30a5ca5 — cả 8 mục đã có trong code, chỉ ghi nhật ký) | `docs/thiet_ke_da_ap.md`; còn ngoài phạm vi: bản đồ kéo / phóng (cần kế hoạch riêng) | thử máy: ghim đầu nhân vật + huy hiệu đồng hồ trên bản đồ, nhãn tên viền mực, tên app trên màn hình chính |
| V-20261114-13 | Áp thiết kế 2026-11-14.16: chữ vòng trận ở Nhà của ta = 我家 | ui-apply | xong — phiên khác đã làm trên main (ef61868); nhánh trùng của /task bỏ | `docs/tasks/2026-11-14-chu-vong-tran.md` | thử: vào Nhà của ta thấy 我家 trên vòng trận, trấn vẫn 起源 |
| V-20261114-36 | Tiểu Mặc đứng ngay bên phải bảng nhiệm vụ hằng ngày (vị trí bảng hiện tại cạnh Tạp hoá) | canh | xong (gộp 2026-11-15, luật đã đồng bộ) | R-NPC-1/2, R-NV-3 | duyệt ảnh |
| V-20261114-37 | Bản đồ nhỏ đổi sang hình vuông và to hơn | ui-apply / lead | xong (gộp 2026-11-15, luật đã đồng bộ) | R-BANDO-1/3 | duyệt ảnh |
| V-20261114-47 | Nhà của ta: bỏ vòng trận truyền tống | canh | xong — đã gộp 2026-11-15 (bố cục nhà sẽ thay bởi V-48) | R-NHA-1, R-HANH-2/5, R-BANDO-2 | duyệt ảnh |
| V-20261114-50 | Đổi tên các vùng cho có chất (vd. Rừng trúc → Rừng Trúc Tân Thủ…) | lead (kế hoạch) | xong — thay bởi V-53 (người dùng chốt bộ tên Hán Việt) | R-HUD-4, R-HANH-*, R-MAN-2 | chọn tên |
| V-20261114-51 | Nhà của ta: xoá cổng đứng "Nhà của ta / Khởi Nguyên Trấn" (0; 11,5) | canh | xong — đã gộp 2026-11-15 | R-NHA-1, R-BANDO-2 | duyệt ảnh |
| V-20261114-59 | Nối các vùng bằng cổng đi bộ theo bản đồ (7 cặp: trấn↔Trúc Lâm có sẵn, Trúc Lâm↔Yên Vũ Lâu, Trúc Lâm↔Nhạn Môn Quan, Nhạn Môn Quan↔Đôn Hoàng Lộ, Nhạn Môn Quan↔Tử Cấm Thành, Yên Vũ Lâu↔Tử Cấm Thành, Yên Vũ Lâu↔Bồng Lai Đảo) + đường bộ trên bản đồ | canh | xong — gộp 2026-11-15 (CHANGELOG .28) | R-HANH-4, R-BANDO-2 | duyệt ảnh |
| V-20261116-78 | Sửa L-13: bộ quét zfight coi InstancedMesh là khối đặc | loi sua | xong — đã gộp dc62fb2; quét đúng lộ 37 chỗ chớp thật (ghi ở L-13, dập thuộc L-10) | L-13 | — |
| V-20261116-80 | Sửa L-14 (guard trong worktree) + L-15 (viec.dart cấp nhầm mã mẫu) | loi sua | xong — đã gộp 7e796e5 | L-14, L-15 | — |
| V-20261116-81 | Động tác bằng code cho xương Mixamo (Tripo): đi / đứng mềm, nhìn người chơi, gật khi thoại, phòng thử | lead | xong — NV1–6 gộp; NV7: người dùng thử 2026-11-16 "tạm ổn", giữ bộ số mặc định (chỉnh sau nếu cần) | `docs/tasks/2026-11-16-dong-tac-code-mixamo.md` | — |
| V-20261116-82 | Đặt thủ thư `thu-thu` vào tầng 1 Tàng Thư Các | canh | xong — người dùng thử 2026-11-16 "tạm ổn" | `docs/tasks/2026-11-13-tang-thu-cac-muon-sach.md` NV11 | thử (app): vào Tàng Thư Các → thủ thư sau án đọc nhìn ra cửa; đứng trước án → Nói chuyện → mượn / trả sách; thủ thư nhìn theo, gật mỗi câu |
| V-20261116-83 | Nhân vật chính làm lại bằng Tripo (xương Mixamo) + đợt 2 động tác: biểu cảm, ngồi, nhảy, chào, làm vườn + đồ cầm tay | tai-nguyen + lead | xong — đợt 2 gộp, nhân vật chính bản Tripo vào app (`b69fdbd`); gõ mõ: dáng giơ dùi cần xem khi chạy thật | `docs/tasks/2026-11-16-dong-tac-dot-2.md` | Tripo: Multiview `design/models/anh/nhan-vat-{truoc,trai,sau,phai}.png` → Retopo Triangle ~16k → Rig humanoid → Export `C:\ai3d\tripo\nhan-vat-lowpoly.glb` |
| V-20261116-97 | Icon tiện ích ở thanh công cụ (bản máy tính) khá lớn → thu nhỏ ~1/4 (76 → 56 px) | lead nhỏ | xong — đã gộp (máy tính 56 px; người dùng duyệt ảnh) | R-THANH-1 | duyệt ảnh trước / sau |
| V-20261116-102 | Tiểu Khất tỉ lệ quá nhỏ (scale 0,8) → bằng các NPC khác (1,0) | canh nhỏ | xong — đã gộp: Tiểu Khất tạm gỡ khỏi cảnh (chỗ cũ ghi CHANGELOG 2026-11-16.23); chờ model mới | R-NPC-6 | duyệt ảnh |
| V-20261122-247 | "đang bị lỗi ở đây không đi qua được" (tường vô hình sân Học Đường) + lan can Học Đường / đường lên bị hổng + "dịch chuyển 2 cây mọc bên học đường sang mọc lên từ vách núi để không vướng lối vào ngách" | loi sua + canh | xong (89896452, 7d625fe6, 1a75262e) | L-34, L-35 | đi ngang sân + hai lối bên nền Học Đường không bị chặn; lan can liền góc; 2 tùng trên sườn núi |
