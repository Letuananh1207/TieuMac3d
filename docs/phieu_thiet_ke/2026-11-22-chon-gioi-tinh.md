# Phiếu: Màn chọn nhân vật Nam / Nữ (lần đầu vào game)
- Trạng thái: đã áp (2026-11-22.37) — dọn 2026-12-12
- Đã vẽ: 2026-11-22.37 — dựng theo ảnh mẫu A (bệ đá trước cổng học xá), đồ hoạ cắt `design/icons/chon-de-tu/`; hình nhân vật = ảnh tĩnh
- Đợi bởi: kế hoạch `docs/tasks/2026-11-22-gioi-tinh.md` phần C (nhiệm vụ 8–9), việc V-20261122-251
- Liên quan: phiếu concept `2026-11-22-concept-nhan-vat-nu.md` (hình nhân vật nữ — cần trước khi vẽ ảnh nữ trên màn)

## Dán vào canvas

**Màn / thành phần**: **Chọn nhân vật** — màn hiện **một lần duy nhất** khi người chơi mới mở app lần đầu (máy chưa có dữ liệu), trước
khi vào cảnh 3D: chọn đệ tử **Nam** hoặc **Nữ**. Người chơi cũ không thấy màn này (giữ Nam). Chọn rồi **không đổi lại được**.

**Cần gì (mục đích)**: người chơi nhận nhân vật của mình ngay từ đầu — thấy rõ hai đệ tử chibi mặc đồ nhập môn (nam: tóc búi trâm vàng, áo
xanh nhạt viền chàm — `design/models/anh/nhan-vat-truoc.png`; nữ: theo concept chốt), chạm một bên để chọn, xác nhận, rồi vào học xá.
Không đăng nhập, không đặt tên, không tuỳ chỉnh mặt / tóc ở đợt này.

**Các trạng thái phải vẽ** (dọc 390 × 844 + ngang 844 × 390):
1. **Chưa chọn**: tiêu đề + câu dẫn ngắn; hai nhân vật cạnh nhau (dọc: hai thẻ cạnh nhau hoặc trên / dưới — chọn cách vừa màn), nhãn
   "Nam" / "Nữ" dưới mỗi bên; nền giấy cổ / cảnh Khởi Nguyên Trấn mờ phía sau (màn tải đang hiện — R-MAN-2). Nút xác nhận mờ.
2. **Đã chạm một bên**: bên đó nổi (viền ngọc / vầng sáng, nhân vật vẫy tay hoặc cúi chào nếu dùng hình động), bên kia mờ; nút xác nhận sáng.
3. **Hộp xác nhận**: "Chọn đệ tử nữ? Sau này không đổi được." · nút **Chọn** / **Quay lại** (kiểu hộp xác nhận mua ở sách mẫu).
4. **Vào cảnh**: chuyển sang màn tải / cảnh (hiệu ứng nhẹ, không bắt buộc).

**Luật phải theo** (nháp — sổ `docs/testing/quy_tac/NV.md` sẽ soạn theo đúng ý dưới):
- R-NV-1 Máy chưa có dữ liệu → trước khi vào cảnh hiện màn chọn Nam / Nữ; có xác nhận; chọn xong lưu ngay, vào cảnh đúng nhân vật; **không có nút
  bỏ qua**.
- R-NV-2 Chọn một lần, không đổi được; mở lại app không hỏi nữa.
- R-NV-3 Người chơi cũ (đã có dữ liệu) không thấy màn này — giữ Nam.
- R-HUD-4 chỉ tiếng Việt, không chữ Hán trên màn · R-MAN-1 xoay dọc / ngang · safe-area mép màn.

**Chuỗi có sẵn**: không.
**Chuỗi mới cần đặt** (đề xuất, sửa được): tiêu đề "Chọn đệ tử" (hoặc "Nhập môn"), câu dẫn "Con muốn vào Học Xá là đệ tử nào?", "Nam",
"Nữ", nút "Vào Học Xá", hộp "Chọn đệ tử nam? / nữ? Sau này không đổi được.", "Chọn", "Quay lại".

**Dùng lại được**: màn tải (tên nơi + thanh tiến trình, R-MAN-2), giấy cổ / token `map-paper`, `jade`, `lacquer`, `gold`; nút viên ngọc `jade`
như "Mua" ở sách mẫu; hộp xác nhận mua của sách mẫu (2026-11-22.28); thẻ nhân vật 3D xoay của túi đồ (`TuiDo-*`, 2026-11-18.13) nếu muốn
hiện nhân vật 3D thay ảnh. Memory: thành phần cùng loại dùng lại component có sẵn; không dải gợi ý viên thuốc trắng ở đỉnh màn.

**Gợi ý (không bắt buộc)**: hai đệ tử đứng trên hai đĩa đá / bậc đá trước cổng học xá; hình là ảnh 4 góc đã chuẩn hoá (`nhan-vat-truoc.png`,
`nhan-vat-nu-truoc.png` khi có) hoặc thẻ 3D xoay chậm; Tiểu Mặc / Mặc Ông nói câu dẫn trong khung thoại kiểu cổ (lời NPC theo R-NPC-11).

**Câu hỏi cho phiên thiết kế**: hình nhân vật là ảnh tĩnh hay model 3D xoay (3D nặng hơn lúc mở app lần đầu — phải nạp cả hai model)?

**App đang có**: chưa có màn chọn; app vào thẳng cảnh với nhân vật nam (`web/src/player/playerCharacter.ts`). Màn sẽ dựng bằng HTML trong
trang 3D (`web/src/ui/chonGioiTinh.ts`, đề xuất — kế hoạch Q1), hiện trên màn tải trước khi nạp model nhân vật.
