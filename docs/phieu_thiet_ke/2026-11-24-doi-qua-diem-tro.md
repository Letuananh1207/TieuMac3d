# Phiếu: Điểm trò chơi + bảng Đổi quà ở NPC chủ trò (V-265)
- Trạng thái: chờ thiết kế
- Đợi bởi: kế hoạch `docs/tasks/2026-11-24-diem-tro-choi.md` (nhiệm vụ 10) · việc V-265
- Liên quan: phiếu `2026-11-24-tro-cung-ngoc-ket-qua.md` (chờ thiết kế) — dòng "+n Văn tiền" / "Hôm nay trò chơi đã đủ thưởng" trên thẻ kết
  quả ván **thay bằng dòng điểm của phiếu này** (mục 2); hai phiếu vẽ cùng lúc thì vẽ thẻ kết quả một lần.
- Quà cụ thể (hình món) ở phiếu `2026-11-24-concept-qua-diem-tro.md`; phiếu này chỉ cần ô hình giữ chỗ.

## Dán vào canvas
```text
PHIẾU: Điểm trò chơi riêng từng trò + bảng ĐỔI QUÀ ở NPC chủ trò (V-265)

Bối cảnh: trò chơi KHÔNG còn cho Văn tiền. Mỗi trò có một QUỸ ĐIỂM riêng ("Điểm Câu cá", "Điểm Cờ caro"…). Điểm chỉ đổi được quà
của chính trò đó, ở NPC chủ trò. 6 trò hiện có: Câu cá (Quy Thừa Tướng), Đưa cá về hang (Cua Tướng), Xâu chuỗi ngọc (Long Nữ),
Mò ngọc trai (Tôm Binh Tuần Biển) — Cung Ngọc Đáy Biển; Cờ caro / Ngũ Tử Kỳ (Tiểu Mặc ngồi bàn cờ) — Kỳ Văn Uyển; Đàn cầm theo bài
(Cầm Nương) — Thung Trúc Gió Hát. Sau này còn thêm trò → bảng phải dùng chung cho mọi trò (đổi tên trò, biểu tượng điểm, danh sách quà).

1. BIỂU TƯỢNG ĐIỂM (một dạng chung, đổi màu / hình nhỏ theo trò): cần một "đồng điểm" KHÁC hẳn đồng Văn tiền (xu vàng lỗ vuông) để trẻ
   không nhầm. Gợi ý: thẻ tre / phiếu giấy son có hình nhỏ của trò (cá chép · cá về hang · chuỗi ngọc · ngọc trai · quân cờ · nốt đàn).
   Vẽ 6 bản + quy tắc cho trò mới.

2. THẺ KẾT QUẢ (dòng điểm) — thay dòng "+n Văn tiền" trên mọi thẻ kết quả đang có:
   - thẻ kết quả ván Cờ caro (web/src/ui/gameHud.ts), thẻ kết quả bài Đàn cầm (`DanCam-*`, .dc-result), thẻ kết quả 4 trò Cung Ngọc
     (phiếu 2026-11-24-tro-cung-ngoc-ket-qua).
   - Trạng thái: (a) "+3 điểm Câu cá" bình thường; (b) có sao mới: tách "+2 sao · +2 sao mới" hoặc gộp "+4 điểm Câu cá" (thiết kế quyết);
     (c) vừa chạm trần: "+1 điểm Câu cá · Hôm nay đã đủ điểm"; (d) đã đủ trần từ trước: "Hôm nay Câu cá đã đủ điểm" (0, mờ); (e) thua trò có
     sao: không có dòng điểm (0 điểm); (f) thua cờ: "+1 điểm Cờ caro".
   - Có hiệu ứng nhận điểm khi về cảnh (như xu bay R-TIEN-5 bay vào Túi đồ) hay chỉ dòng trên thẻ? — thiết kế quyết, đề xuất CHỈ dòng trên
     thẻ (đỡ lẫn với Văn tiền). Nếu có hiệu ứng thì bay về đâu.

3. ĐIỂM Ở MÀN CHỌN MÀN (4 trò Cung Ngọc, bộ 2026-11-24.2 — TroCungNgoc-chon-man-ngang): chỗ đặt "Điểm Câu cá: 128" + "Hôm nay 12 / 30"
   (chỉ ngang 844×390). Có thể thêm nút nhỏ "Đổi quà" ở đây không? (đề xuất: không — đổi quà chỉ ở NPC, để NPC có việc; thiết kế quyết.)
   Cờ caro / Đàn cầm không có màn chọn màn → điểm chỉ hiện ở thẻ kết quả + bảng quà (hoặc tấm chọn đàn "Đàn tự do · Theo bài" có một dòng
   điểm? — thiết kế quyết).

4. BẢNG ĐỔI QUÀ — mở khi: nói chuyện với NPC chủ trò → chọn "Đổi quà" (khung thoại đóng, bảng mở; nhân vật đứng yên).
   Đóng khi: nút đóng / nút quay lại / Esc → về đứng trước NPC.
   Phải vẽ DỌC 390×844 + NGANG 844×390.
   Nội dung:
   - đầu bảng: tên trò "Quà Câu cá" + tên / mặt NPC chủ trò (tuỳ) + số điểm hiện có "128" với biểu tượng điểm của trò + "Hôm nay 12 / 30".
   - 3–5 thẻ món (bảng quà mỗi trò khác nhau, MỘT trò chỉ có 1–3 loại trong 4: trang phục · đồ trong nhà · đồ vườn · vật nuôi).
     Mỗi thẻ: ô hình món (giữ chỗ), tên món, nhãn loại nhỏ ("Trang phục" / "Trong nhà" / "Vườn" / "Vật nuôi"), giá bằng ĐIỂM (biểu tượng
     điểm, không phải xu), nút.
     Ít món (3–5) → không cần tab; nếu thiết kế muốn lọc theo loại thì chỉ hiện loại trò đó có.
   - Trạng thái thẻ phải vẽ:
     (i) ĐỦ ĐIỂM → nút "Đổi" (chính);
     (ii) THIẾU → "Còn thiếu n" (mờ, như "Thiếu n Văn" của sách mẫu);
     (iii) ĐÃ ĐỔI (trang phục — đổi 1 lần) → "Đã có" ✓;
     (iv) đồ trang trí / vật nuôi đổi nhiều lần → nút luôn "Đổi" + dòng "Trong túi: n" (trang trí) / "Trong kho: n" (vật nuôi) như thẻ Tạp
     hoá "Trong túi: n · Đang đặt: m".
   - Hộp xác nhận: "Đổi {món}?" · Đang có 128 · Giá 60 · Còn lại 68 · nút "Thôi" / "Đổi · 60".
   - Sau khi đổi: báo "Đã đổi {món}" + nơi nhận: trang phục "Mặc ở Túi đồ" · trang trí "Trong túi · về nhà để đặt" · vật nuôi "Vào Kho nông
     trại". (Dùng thông báo "vật phẩm bay" có sẵn — V-201 — nếu hợp.)
   - Trạng thái bảng: mới chơi 0 điểm (mọi thẻ "Còn thiếu"); đã đổi hết trang phục; tên món dài (≥ 16 ký tự, vd. "Vỏ trai khổng lồ có ngọc").

5. LỰA CHỌN "Đổi quà" TRONG KHUNG THOẠI — dùng đúng khung thoại NPC đang có (R-NPC-2): thứ tự "Chơi …" · "Cách chơi" · "Đổi quà" · "Tạm biệt"
   (Cầm Nương không có "Chơi" — vào đàn bằng nút "Ngồi đàn"). Không cần vẽ mới, chỉ xác nhận thứ tự / có biểu tượng nhỏ không.

Luật phải theo (rút gọn — sổ docs/testing/quy_tac/DIEM.md, sẽ viết theo kế hoạch 2026-11-24-diem-tro-choi):
- R-DIEM-1: mỗi trò một quỹ điểm riêng, dùng chung mọi cấp HSK của trò; không chuyển giữa trò; không đổi ra / từ Văn tiền.
- R-DIEM-2: trò có sao: điểm = số sao đạt (1–3) + 1 mỗi sao mới; thua 0. Cờ caro thắng 3 / hoà 2 / thua 1. Đàn cầm Tri âm 3 / Thanh nhã 2
  / Tập đàn 1. Rời giữa ván 0.
- R-DIEM-3: tối đa 30 điểm / trò / ngày (giờ Việt Nam); vượt thì cắt; đủ → "Hôm nay {trò} đã đủ điểm".
- R-DIEM-6: trang phục đổi 1 lần; đồ trang trí, vật nuôi đổi nhiều lần (mỗi lần 1 cái); quà không bán ở cửa hàng nào.
- R-HUD-4: chữ chỉ tiếng Việt (tên món, tên trò); không chữ Hán trên bảng.
- R-HUD (cỡ bảng giữa màn) như các bảng cửa hàng đang có.

Chuỗi mới: "Đổi quà", "Quà {trò}", "Điểm {trò}", "+{n} điểm {trò}", "Hôm nay {trò} đã đủ điểm", "Hôm nay {n} / 30", "Đổi", "Đổi · {n}",
"Đổi {món}?", "Đã đổi {món}", "Còn thiếu {n}" (có sẵn dạng "Còn thiếu"), "Đã có" (có sẵn), "Trong túi: {n}" (có sẵn), "Trong kho: {n}",
"Trang phục", "Trong nhà", "Vườn", "Vật nuôi", "Mặc ở Túi đồ", "Vào Kho nông trại", "Thôi" (có sẵn).

Dùng lại được (design/docs/components.md):
- Thẻ món bán sách mẫu 3 trạng thái Mua · Đã có · Thiếu n Văn, dạng đứng + nằm ngang (`SachMau-*`, 2026-11-22.28) → đổi "Mua" thành "Đổi",
  xu thành biểu tượng điểm.
- Hộp xác nhận khung gỗ (`SachMau-xac-nhan-*`).
- Thẻ Tạp hoá "Trong túi: n · Đang đặt: m" (`CuaHang-theo-cai-*`).
- Quầy chợ mái ngói của Cửa hàng gia viên / Cửa hàng nông trại (CHANGELOG 2026-11-19.2, `design/screens/CuaHang-*`) — gợi ý làm khung bảng
  quà để đồng bộ (mỗi trò có thể đổi màu băng tiêu đề / hoạ tiết theo vùng: biển cho Long Cung, trúc cho Thung Trúc, gỗ cho Kỳ Văn Uyển).
- Băng son tên bộ (`SachMau-trang-*`), thẻ kết quả bài Đàn cầm (`DanCam-*`), bộ ảnh trò 2026-11-24.2.

Gợi ý (không bắt buộc): bảng quà mỗi trò mang chất chủ trò (Long Cung: khung vỏ sò / san hô; cờ: bàn cờ gỗ; đàn: khung trúc).

App đang có:
- Không có bảng nào cho điểm. Thẻ kết quả ván cờ (web/src/ui/gameHud.ts), thẻ kết quả bài đàn (web/src/ui/danCamHud.ts), thẻ kết quả tạm của
  trò Cung Ngọc (web/src/ui/tro/troKetQua.ts — mượn .dc-result) đang ghi "+n Văn tiền".
- Khung thoại NPC chủ trò Long Cung có "Chơi …" · "Cách chơi" · "Tạm biệt" (web/src/zones/longCungThoai.ts).
- Cửa hàng: Tạp hoá (web/src/ui/shopPanel.ts), sách mẫu Tiệm May (web/src/ui/sachMau*.ts), Cửa hàng gia viên / nông trại
  (web/src/ui/cuaHangPanel.ts, cuaHangNongPanel.ts, cuaHangKhung.ts).

Lưu: design/screens/DoiQua-{du-diem,thieu-diem,da-doi,xac-nhan,vua-doi,moi-choi}-{doc,ngang}.png,
DoiQua-ket-qua-{diem,sao-moi,cham-tran,du-tran}-ngang.png, DoiQua-chon-man-diem-ngang.png, DoiQua-bieu-tuong-diem.png.
```
