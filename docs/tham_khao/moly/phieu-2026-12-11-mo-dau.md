# Phiếu tư liệu: đoạn mở đầu người mới của 摩尔 — cho Claude Desktop `/tu-lieu`
- Trạng thái: **chờ người dùng quyết** (xem "Cần người dùng quyết" — không chạy khi chưa có câu trả lời)
- Đợi bởi: V-355 (kịch bản + chỉnh mở đầu — `docs/y_tuong/2026-12-11-kich-ban.md` mục "Bổ sung")
- Ra: bổ sung `docs/tham_khao/moly/mo-dau.md` (mục "Chụp thật") + ảnh `C:/ai3d/gemini/ref/moly-mo-dau-*.png`

Hồ sơ `mo-dau.md` dựng từ nguồn web. Còn mấy chỗ **chưa xác minh**: có NPC dắt tay người mới không; cách dạy điều khiển; thời lượng;
đặt tên ở bước nào. Chụp thật thì bù được — nhưng chỉ khi thấy được màn người mới.

## Cần người dùng quyết (trước khi chạy)

Tài khoản đang dùng là tài khoản cũ: game **sẽ không hiện lại** 新手引导. Claude **không** tạo / đổi / đăng xuất tài khoản. Chọn một:
1. **Chỉ chụp thứ còn xem được ở tài khoản cũ** (khuyên, an toàn): sổ nhiệm vụ (tab 經典任務 / 世界故事 — có mục "新手" / chương đầu
   không), 小助手 (trợ giúp — có trang "người mới" không), bản đồ: lâu đài (城堡) và lời NPC ở đó (洛克, 么么公主), nhà dưới đất.
2. **Người dùng tự tạo tài khoản mới** (người dùng tự làm phần đăng ký, tự đặt tên), rồi gọi Claude Desktop chụp từ màn đầu tiên sau
   đăng nhập. Claude chỉ xem, không bấm nạp tiền, không chat.
3. **Không chụp** — hồ sơ web là đủ cho V-355.

## Cách chạy (Claude Desktop)

Trong Claude Desktop (dự án này, Computer use bật, game 摩尔 đang mở — cửa sổ Adobe Flash Player 32):
`/tu-lieu theo phiếu docs/tham_khao/moly/phieu-2026-12-11-mo-dau.md` + ghi rõ phương án (1 / 2). **Chỉ xem** (luật skill): không mua,
không nạp, không chat, không đổi tài khoản; tới hộp xác nhận thì chụp rồi **Huỷ**.

## Cần trả lời (mỗi câu kèm ảnh)

**Phương án 1 (tài khoản cũ)**
1. Sổ nhiệm vụ: có nhóm / chương dành cho người mới không? Tên, số bước, NPC giao, thưởng (chụp thẻ nhiệm vụ đầu tiên của mỗi tab).
2. 小助手: có trang hướng dẫn người mới không? Dạy điều khiển thế nào (chạm để đi, phím…)? Chụp từng trang.
3. Lâu đài (城堡): ai đứng ở đó, nói gì khi chạm (洛克, 么么公主…)? Có việc cho người mới không?
4. Nhà dưới đất + mảnh đất: thứ có sẵn từ đầu là gì (nếu nhìn được).

**Phương án 2 (tài khoản mới — người dùng đã tự tạo)**
5. Màn đầu tiên sau đăng nhập: cảnh nào, ai nói, chữ gì? Có hướng dẫn điều khiển không?
6. Chuỗi việc đầu: liệt kê theo thứ tự, mỗi việc mấy bước, mất bao lâu (ghi giờ chụp), thưởng gì.
7. Lúc nào người chơi được **tự do** (không còn mũi tên / khung chặn)?
8. 拉姆: được tặng hay phải mua? Lúc nào?

## Hồ sơ ra

Thêm mục **"Chụp thật (phương án n)"** vào `mo-dau.md`: mỗi câu một dòng + tên ảnh; dòng nào trùng / lệch với nguồn web thì ghi rõ.
Cập nhật cột Số ảnh ở `README.md`. Xong báo người dùng + đổi trạng thái phiếu thành "đã khai thác".
