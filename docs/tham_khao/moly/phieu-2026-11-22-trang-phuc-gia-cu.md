# Phiếu tư liệu: mua trang phục (服装) và gia cụ / đồ nội thất (家具) của 摩尔 — cho Claude Desktop `/tu-lieu`
- Trạng thái: đã khai thác (2026-11-22) — còn thiếu: hộp xác nhận mua (A5, B3), nhấc / xoay / xếp chồng (B6), giới hạn + cấp nhà (B8–B9), hồ sơ (A11) — xem `trang-phuc.md`, `gia-cu.md`
- Đợi bởi: V-20261122-239 (chuẩn bị xây cơ chế mua trang phục + gia cụ)
- Ra: hồ sơ `docs/tham_khao/moly/trang-phuc.md` + `docs/tham_khao/moly/gia-cu.md`, ảnh `C:/ai3d/gemini/ref/moly-<tên>.png`; dòng mới trong `duong-di.md`

Người dùng 2026-11-22: "tôi chuẩn bị xây cơ chế mua trang phục và gia cụ, hãy soạn phiếu để bên Claude tìm hiểu trong game thật".

## Cách chạy (Claude Desktop)

Dán vào Claude Desktop (dự án này, Computer use bật, game 摩尔 đang mở — cửa sổ Adobe Flash Player 32):

`/tu-lieu theo phiếu docs/tham_khao/moly/phieu-2026-11-22-trang-phuc-gia-cu.md`

**Chỉ xem** (luật an toàn của skill `tu-lieu`): không nạp tiền thật, không mua bằng tiền thật, không chat, không đổi tài khoản.
Không mua / bán / tặng / vứt / đặt / dọn đồ thật trừ khi người dùng cho phép rõ lúc đó — tới hộp xác nhận thì chụp rồi **Huỷ**.
Phòng thử đồ / xem trước thì được bấm (không tốn tiền). Giá bằng tiền nạp chỉ **ghi nhận**, không bấm mua. Bắt đầu từ sổ đường đi
`duong-di.md` (nhà, cửa hàng đã biết); chụp bằng `.claude/skills/tu-lieu/scripts/chup.ps1 -Ten <tên> -CuaSo "Flash Player"`.

## A. Trang phục (服装) — ghi vào `trang-phuc.md`

| # | Câu hỏi | Ảnh cần chụp (`moly-<tên>.png`) |
|---|---|---|
| A1 | Cửa hàng quần áo ở đâu trên bản đồ (tên khu, tên cửa hàng, NPC bán)? Đường đi từ chỗ xuất hiện / từ nhà. Có nhiều cửa hàng (thường / thương hiệu / sự kiện) không? | `trang-phuc-ban-do`, `trang-phuc-cua-hang-ngoai`, `trang-phuc-npc` |
| A2 | Bố cục màn cửa hàng: khung, tab phân loại (mũ, áo, quần, giày, phụ kiện, bộ, khác…), lưới ô (mấy cột × hàng, phân trang hay cuộn), thông tin trên mỗi ô (hình, giá, nhãn mới / hot / giảm giá) | `trang-phuc-cua-hang`, `trang-phuc-tab-<loai>` (mỗi tab một ảnh) |
| A3 | Giá và tiền tệ: tiền thường (米粒 / tiền trong game) vs tiền nạp (米币…) — ô nào dùng loại nào, biểu tượng, vị trí số dư trên màn. Chỉ ghi nhận, không nạp | `trang-phuc-gia`, `trang-phuc-tien-te` |
| A4 | Bấm một món (chưa mua): hiện gì (tên, mô tả, giá, yêu cầu cấp / giới tính / mùa)? Có xem thử trên người (phòng thử, khung nhân vật xoay, thử nhiều món cùng lúc, nút "bỏ thử") không? | `trang-phuc-chi-tiet`, `trang-phuc-thu-do`, `trang-phuc-xoay` |
| A5 | Quy trình mua: nút mua → hộp xác nhận (nội dung, số lượng, tổng tiền) → kết quả. Chụp tới hộp xác nhận rồi **Huỷ**. Mua nhiều món / giỏ hàng không? | `trang-phuc-xac-nhan` |
| A6 | Mua xong đồ vào đâu: túi đồ tab nào, hay thẳng tủ đồ? Có thông báo / nhãn "mới" không? Mặc luôn được không? | `trang-phuc-tui-do`, `trang-phuc-thong-bao` |
| A7 | Mặc / cởi ở đâu: màn trang phục / tủ đồ / bấm nhân vật? Bố cục (ô trang bị: mũ, áo, quần, giày, phụ kiện; danh sách đồ đang có; nhân vật xem trước) | `trang-phuc-tu-do`, `trang-phuc-dang-mac` |
| A8 | Lưu bộ phối: có lưu nhiều bộ (mấy chỗ), đặt tên, đổi nhanh một chạm không? Mở thêm chỗ lưu thế nào (cấp, tiền)? | `trang-phuc-bo-phoi` |
| A9 | Giới hạn: yêu cầu cấp, giới tính, đồ theo mùa / lễ hội, đồ giới hạn thời gian (đếm ngược?), đồ chỉ nhận qua sự kiện / nhiệm vụ không bán, đồ có hạn dùng | `trang-phuc-gioi-han`, `trang-phuc-su-kien` |
| A10 | Bán lại / tặng / đổi: bán lại cho cửa hàng được không (giá)? tặng bạn? đồ ghép / nâng cấp? Chỉ chụp tới hộp xác nhận | `trang-phuc-ban-lai`, `trang-phuc-tang` |
| A11 | Trang phục có hiện ở bảng hồ sơ nhân vật / khi người khác nhìn không? | `trang-phuc-ho-so` |

## B. Gia cụ / đồ nội thất (家具) — ghi vào `gia-cu.md`

| # | Câu hỏi | Ảnh cần chụp (`moly-<tên>.png`) |
|---|---|---|
| B1 | Cửa hàng nội thất ở đâu (tên khu, NPC)? Đường đi. Có chỗ khác bán (cửa hàng sự kiện, bảng trong nhà)? | `gia-cu-cua-hang-ngoai`, `gia-cu-npc` |
| B2 | Phân loại / tab: bàn ghế, giường, tủ, tường / sàn / giấy dán, cửa sổ, đèn, cây cảnh, đồ treo tường, đồ ngoài vườn, bộ nội thất… (ghi đúng tab thấy được). Lưới ô, trang, thông tin mỗi ô | `gia-cu-cua-hang`, `gia-cu-tab-<loai>` |
| B3 | Cách mua: giá, tiền tệ (thường / nạp — chỉ ghi nhận), mua theo gói bộ, mua số lượng nhiều, hộp xác nhận (chụp rồi **Huỷ**) | `gia-cu-gia`, `gia-cu-goi-bo`, `gia-cu-xac-nhan` |
| B4 | Xem trước: có xem món / gói bộ trước khi mua (hình lớn, xoay, kích thước ô chiếm, "đặt thử vào nhà")? | `gia-cu-xem-truoc`, `gia-cu-chi-tiet` |
| B5 | Kho đồ nội thất: mua xong vào đâu (kho riêng / túi đồ tab nào)? Bố cục kho, số lượng từng món, giới hạn sức chứa, đồ đang đặt vs trong kho | `gia-cu-kho`, `gia-cu-kho-tab` |
| B6 | Chế độ sắp xếp nhà: vào bằng nút gì; thanh công cụ (đặt, xoay, cất lại kho, xoá, xếp chồng); lưới / ô dính; nhấc món thế nào; dấu đỏ / xanh khi đặt được / không; xoay mấy hướng; đặt lên tường / trên bàn / xếp chồng; góc nhìn (ngang / chéo 2.5D); phím tắt | `gia-cu-sap-xep`, `gia-cu-thanh-cong-cu`, `gia-cu-dat-do`, `gia-cu-xoay`, `gia-cu-xep-chong`, `gia-cu-treo-tuong` |
| B7 | Đổi hình nền: tường, sàn, giấy dán, cửa sổ, ngoài trời — chọn ở đâu, áp cho cả phòng hay từng mảng, có xem thử | `gia-cu-nen-tuong`, `gia-cu-nen-san` |
| B8 | Giới hạn số đồ: tối đa bao nhiêu món trong nhà; báo gì khi đầy; giới hạn theo cấp nhà | `gia-cu-gioi-han` |
| B9 | Nâng cấp nhà / mở thêm phòng: điều kiện (cấp, tiền, vật phẩm), các cấp nhà (kích thước, số phòng), ảnh từng cấp nếu thấy được | `gia-cu-nang-cap`, `gia-cu-phong-<n>` |
| B10 | Khách đến thăm: người khác vào nhà thấy gì (đồ nội thất, nhãn tên, có đụng / dọn được không, lời nhắn, thích nhà)? Chỉ xem nhà mình + nhà bạn nếu game cho, **không chat** | `gia-cu-khach`, `gia-cu-nha-ban` |
| B11 | Đồ nội thất tương tác (ngồi ghế, nằm giường, bật đèn): bấm vào có hiệu ứng gì? Có cho thưởng / điểm gì không | `gia-cu-tuong-tac` |

## Hồ sơ ra

Theo mẫu mục 4 của skill `tu-lieu`. Mỗi hồ sơ: bảng bố cục từng màn (vị trí khung, tab, lưới, nút), luồng bấm từng bước (số bước,
số lần xác nhận), số liệu thấy được (giá, giới hạn, cấp), ảnh tham chiếu. Cuối mỗi hồ sơ có mục **"Đề xuất cho game mình"**: luật
đề xuất (R-… mới) để phiên VS Code soạn và giao làm. Cập nhật `duong-di.md` (đường vào cửa hàng quần áo, cửa hàng nội thất, tủ đồ,
chế độ sắp xếp nhà). Xong: báo người dùng + đổi trạng thái phiếu thành "đã khai thác". Câu nào không xem được (cần tiền thật / cấp cao)
→ ghi "không xem được vì …", đừng bịa.

## Liên hệ với dự án (để biết chỗ cần chú ý khi so)

Học Xá 3D hiện đã có:
- **Trang phục**: túi đồ có tab Trang phục (V-164) — `web/src/ui/bagPanel.ts`. So: bố cục tab / lưới / ô trang bị, có phòng thử không,
  mặc / cởi ở đâu, lưu bộ phối (game mình chưa có), đồ theo mùa / giới hạn. Chưa có cửa hàng quần áo.
- **Gia cụ**: Nhà của ta có trang trí + kho + Tạp hoá / cửa hàng gia cụ — `web/src/zones/decor.ts`, `web/src/zones/homeDecor.ts`. So: phân loại
  tab, cách mua, kho, chế độ sắp xếp (lưới, xoay, xếp chồng, treo tường), giới hạn số đồ, nâng cấp nhà, khách thăm.
- **Tiền**: Văn tiền — `web/src/zones/walletRules.ts` (một loại tiền; game mình không bán tiền thật). So: có mấy loại tiền, đồ nào dùng loại
  nào, mức giá so với thu nhập hằng ngày (chỉ ghi nhận mức để cân đối).
- **Cửa hàng nông trại** (hạt giống, thức ăn): bố cục cửa hàng + hộp xác nhận mua đã có — so xem cửa hàng quần áo / nội thất của 摩尔 có
  cùng khung với cửa hàng nông trại không (`nong-truong.md`, `man-chinh.md`).

Chú ý điểm khác với game mình (loại tiền, xem thử, lưu bộ, sắp xếp 2.5D so với 3D, giới hạn) và ghi rõ trong "Đề xuất cho game mình".
Game mình: biển / tên chỉ tiếng Việt; tên món chữ Hán của 摩尔 chỉ ghi để tham khảo.
