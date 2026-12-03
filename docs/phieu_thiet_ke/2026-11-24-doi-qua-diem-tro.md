# Phiếu: Điểm trò chơi + bảng Đổi quà ở NPC chủ trò (V-265)
- Trạng thái: đã áp (2026-12-02.2)
- Đã vẽ: 2026-12-02.2
- Đợi bởi: kế hoạch `docs/tasks/2026-11-24-diem-tro-choi.md` (nhiệm vụ 10) · việc V-265
- Liên quan: phiếu `2026-11-24-tro-cung-ngoc-ket-qua.md` (chờ thiết kế) — dòng "+n Văn tiền" / "Hôm nay trò chơi đã đủ thưởng" trên thẻ kết
  quả ván **thay bằng dòng điểm của phiếu này** (mục 2); hai phiếu vẽ cùng lúc thì vẽ thẻ kết quả một lần.
- Quà cụ thể (hình món) ở phiếu `2026-11-24-concept-qua-diem-tro.md`; phiếu này chỉ cần ô hình giữ chỗ.
- Tên đơn vị điểm (người dùng chốt 2026-11-24, nguồn nghiên cứu `docs/tham_khao/moly/diem-tro-choi.md`): Câu cá **Vảy cá** · Đưa cá về
  hang **Bọt biển** · Xâu chuỗi ngọc **Hạt ngọc** · Mò ngọc trai **Ngọc trai** · Ngũ Tử Kỳ **Quân cờ** · Đàn cầm **Nốt nhạc** (luật R-DIEM-1).
- Đợt 1 code đã làm (không giao diện mới): dòng "+n {đơn vị}" chỉ chữ trên thẻ kết quả có sẵn; "Đổi quà" trong thoại → chủ trò nói số đang có.

## Dán vào canvas
```text
PHIẾU: Điểm trò chơi riêng từng trò + bảng ĐỔI QUÀ ở NPC chủ trò (V-265)

Bối cảnh: trò chơi KHÔNG còn cho Văn tiền. Mỗi trò có một QUỸ ĐIỂM riêng, đơn vị là MỘT VẬT CỦA TRÒ (người dùng chốt; nghiên cứu
docs/tham_khao/moly/diem-tro-choi.md): Câu cá → Vảy cá · Đưa cá về hang → Bọt biển · Xâu chuỗi ngọc → Hạt ngọc · Mò ngọc trai → Ngọc trai
· Ngũ Tử Kỳ (Cờ caro) → Quân cờ · Đàn cầm theo bài → Nốt nhạc. Chuỗi: "+3 Vảy cá"; NPC: "Cháu đang có 42 Vảy cá". Điểm chỉ đổi được quà
của chính trò đó, ở NPC chủ trò: Câu cá (Quy Thừa Tướng), Đưa cá về hang (Cua Tướng), Xâu chuỗi ngọc (Long Nữ), Mò ngọc trai (Tôm Binh
Tuần Biển) — Cung Ngọc Đáy Biển; Cờ caro (Kỳ Muội — thiếu nữ trông sân, đối thủ mọi bàn cờ) — Kỳ Văn Uyển; Đàn cầm theo bài (Cầm Nương)
— Thung Trúc Gió Hát. Sau này còn thêm trò → bảng dùng chung cho mọi trò (đổi tên trò, hình đơn vị, danh sách quà).

1. HÌNH 6 ĐƠN VỊ ĐIỂM (bắt buộc): 6 hình nhỏ — Vảy cá · Bọt biển · Hạt ngọc · Ngọc trai · Quân cờ · Nốt nhạc — CÙNG HỆ HÌNH với đồng xu
   Văn tiền đang có (cỡ 18–20 px trên dòng chữ, 26–32 px ở đầu bảng quà; cùng nét / bóng / độ đậm như xu ví — R-TIEN-5), nhưng khác hình
   rõ để trẻ không nhầm với Văn tiền. Kèm quy tắc vẽ hình cho trò mới (một vật của trò, cùng khung).

2. THẺ KẾT QUẢ (dòng điểm) — thay dòng "+n Văn tiền" trên mọi thẻ kết quả đang có:
   - thẻ kết quả ván Cờ caro (web/src/ui/gameHud.ts), thẻ kết quả bài Đàn cầm (`DanCam-*`, .dc-result), thẻ kết quả 4 trò Cung Ngọc
     (phiếu 2026-11-24-tro-cung-ngoc-ket-qua).
   - Trạng thái: (a) "+3 Vảy cá" bình thường (hình Vảy cá trước số); (b) có sao mới: tách "+2 · +2 sao mới" hoặc gộp "+4 Vảy cá" (thiết kế
     quyết — code hiện gộp); (c) vừa chạm trần: "+2 Vảy cá · Hôm nay đã đủ 30"; (d) đã đủ trần từ trước: "Hôm nay đã đủ 30 Vảy cá" (mờ);
     (e) thua trò có sao: không có dòng; (f) thua cờ: "+1 Quân cờ"; (g) Đàn cầm: "+3 Nốt nhạc".
   - Có hiệu ứng nhận điểm khi về cảnh (như xu bay R-TIEN-5 bay vào Túi đồ) hay chỉ dòng trên thẻ? — thiết kế quyết, đề xuất CHỈ dòng trên
     thẻ (đỡ lẫn với Văn tiền). Nếu có hiệu ứng thì bay về đâu.

3. ĐIỂM Ở MÀN CHỌN MÀN (4 trò Cung Ngọc, bộ 2026-11-24.2 — TroCungNgoc-chon-man-ngang): chỗ đặt "128 Vảy cá" (hình đơn vị) + "Hôm nay 12 / 30"
   (chỉ ngang 844×390). Có thể thêm nút nhỏ "Đổi quà" ở đây không? (đề xuất: không — đổi quà chỉ ở NPC, để NPC có việc; thiết kế quyết.)
   Cờ caro / Đàn cầm không có màn chọn màn → điểm chỉ hiện ở thẻ kết quả + bảng quà (hoặc tấm chọn đàn "Đàn tự do · Theo bài" có một dòng
   điểm? — thiết kế quyết).

4. BẢNG ĐỔI QUÀ — mở khi: nói chuyện với NPC chủ trò → chọn "Đổi quà" (khung thoại đóng, bảng mở; nhân vật đứng yên).
   Đóng khi: nút đóng / nút quay lại / Esc → về đứng trước NPC.
   Phải vẽ DỌC 390×844 + NGANG 844×390.
   Nội dung:
   - đầu bảng: tên trò "Quà Câu cá" + tên / mặt NPC chủ trò (tuỳ) + số đang có "128" với hình đơn vị (Vảy cá) + "Hôm nay 12 / 30".
   - 3–5 thẻ món (bảng quà mỗi trò khác nhau, MỘT trò chỉ có 1–3 loại trong 4: trang phục · đồ trong nhà · đồ vườn · vật nuôi).
     Mỗi thẻ: ô hình món (giữ chỗ), tên món, nhãn loại nhỏ ("Trang phục" / "Trong nhà" / "Vườn" / "Vật nuôi"), giá bằng ĐƠN VỊ CỦA TRÒ (hình
     đơn vị, không phải xu), nút.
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
   (Cầm Nương không có "Chơi" — vào đàn bằng nút "Ngồi đàn"; Kỳ Muội: "Ngũ Tử Kỳ chơi thế nào?" · "Đổi quà" · "Tạm biệt"). Chủ trò
   Long Cung giờ có 4 lựa chọn (khung thoại cột dọc) — xác nhận dọc + ngang vẫn vừa, có biểu tượng nhỏ không.

Luật phải theo (rút gọn — sổ docs/testing/quy_tac/DIEM.md, sẽ viết theo kế hoạch 2026-11-24-diem-tro-choi):
- R-DIEM-1: mỗi trò một quỹ điểm riêng, đơn vị là vật của trò (Vảy cá, Bọt biển, Hạt ngọc, Ngọc trai, Quân cờ, Nốt nhạc), dùng chung mọi
  cấp HSK của trò; không chuyển giữa trò; không đổi ra / từ Văn tiền.
- R-DIEM-2: trò có sao: điểm = số sao đạt (1–3) + 1 mỗi sao mới; thua 0. Cờ caro thắng 3 / hoà 2 / thua 1. Đàn cầm Tri âm 3 / Thanh nhã 2
  / Tập đàn 1. Rời giữa ván 0.
- R-DIEM-3: tối đa 30 / trò / ngày (giờ Việt Nam); vượt thì cắt; đủ → "Hôm nay đã đủ 30 {đơn vị}".
- R-DIEM-6: trang phục đổi 1 lần; đồ trang trí, vật nuôi đổi nhiều lần (mỗi lần 1 cái); quà không bán ở cửa hàng nào.
- R-HUD-4: chữ chỉ tiếng Việt (tên món, tên trò); không chữ Hán trên bảng.
- R-HUD (cỡ bảng giữa màn) như các bảng cửa hàng đang có.

Chuỗi mới: "Đổi quà", "Quà {trò}", "+{n} {đơn vị}", "Hôm nay đã đủ 30 {đơn vị}", "{Cháu/Em} đang có {n} {đơn vị}", "Hôm nay {n} / 30", "Đổi", "Đổi · {n}",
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
  trò Cung Ngọc (web/src/ui/tro/troKetQua.ts — mượn .dc-result) đã đổi sang dòng chữ "+n {đơn vị}" (đợt 1 V-265, chưa có hình đơn vị).
- Khung thoại NPC chủ trò có thêm "Đổi quà" (web/src/zones/longCungThoai.ts, chuTroThoai.ts, dialogs.ts — Kỳ Muội); chọn → NPC nói số đang có.
- Cửa hàng: Tạp hoá (web/src/ui/shopPanel.ts), sách mẫu Tiệm May (web/src/ui/sachMau*.ts), Cửa hàng gia viên / nông trại
  (web/src/ui/cuaHangPanel.ts, cuaHangNongPanel.ts, cuaHangKhung.ts).

Nguồn tham khảo cách 摩尔 / game cùng loại đặt tên + hiện điểm trò: docs/tham_khao/moly/diem-tro-choi.md.

Lưu: design/screens/DoiQua-{du-diem,thieu-diem,da-doi,xac-nhan,vua-doi,moi-choi}-{doc,ngang}.png,
DoiQua-ket-qua-{diem,sao-moi,cham-tran,du-tran}-ngang.png, DoiQua-chon-man-diem-ngang.png, DoiQua-don-vi-{vay-ca,bot-bien,hat-ngoc,ngoc-trai,quan-co,not-nhac}.png (+ bản xuất hình nhỏ ở design/icons/xuat/).
```
