# Phiếu: Lễ Bốn Chuông — tiến độ chuông, chọn viện, huy hiệu, bảng điểm viện (Hồi 1 thử kín — V-363)
- Trạng thái: đã áp (2026-12-12.5)
- Đã vẽ: 2026-12-12.5
- Đợi bởi: docs/tasks/2026-12-12-hoi-1-thu-kin.md (nhiệm vụ 11–14; phiếu này chặn nhiệm vụ 13, `web/src/ui/leBonChuong.ts`)
- Nguồn: kịch bản §4 "Lễ Bốn Chuông", §9 cảnh 10, 13. Bốn viện đã chốt: Rùa (thanh 1) · Sóng (2) · Chép (3) · Thác (4).

## Hiện trạng
Chưa có khái niệm viện / chuông / điểm viện trong app. Có sẵn: nhãn tên nổi trên đầu nhân vật; Sổ nhiệm vụ (`zones/nhiemVu/*`); Túi đồ; thẻ chương "Việc đầu tiên"
(`theViecDau`, `ui/moDau.ts`); hình minh hoạ đất sét đã duyệt (`design/icons/`, neo `design/models/anh/dan-tranh-cheo.png`).

## Dán vào canvas

```text
PHIẾU THIẾT KẾ — Lễ Bốn Chuông + viện (Học Xá 3D / Học Viện Tiếng Trung)

Màn: lớp HUD nổi trên cảnh 3D (Quảng Trường Học Viện), NGANG 844×390 là chính; dọc 390×844 dùng được.
Cần gì (4 phần, cùng một bộ hình):
(A) TIẾN ĐỘ 4 CHUÔNG — trong buổi lễ, người chơi lần lượt làm 4 thử thách: chuông Rùa (trò Nghe thanh), chuông Sóng (chọn câu hỏi lại),
    chuông Chép (ghép 5 từ đã gặp), chuông Thác (Nói theo tên mình). Cần một thanh / cụm 4 chuông nhỏ (chưa làm · đang làm · xong), nhìn được khi
    đang đứng ở Quảng Trường; mở khi bắt đầu lễ, đóng khi chọn viện xong.
(B) "HAI CHUÔNG GỌI CON" + CHỌN VIỆN — sau 4 thử thách, hai chuông cao điểm nhất "gọi" người chơi (hai viện gợi ý); người chơi chọn MỘT
    trong hai. Thẻ lớn: hai ô viện (huy hiệu + tên viện + một câu ngắn tiếng Việt về tính cách viện), nút "Chọn viện này" / "Xem lại"; có xác nhận
    nhẹ vì chưa đổi được ở thử kín.
(C) HUY HIỆU 4 VIỆN — bốn huy hiệu tròn nhỏ, MỖI viện một hình minh hoạ dấu thanh trong nước / cá: Rùa = thanh 1 (đường ngang phẳng, mặt hồ),
    Sóng = thanh 2 (sóng lên), Chép = thanh 3 (cá chép uốn xuống rồi lên), Thác = thanh 4 (nước đổ mạnh xuống); mỗi viện một màu + tên. KHÔNG chữ Hán.
    Dùng làm huy hiệu cạnh nhãn tên người chơi (và NPC cùng viện) trong cảnh và trong Sổ.
(D) BẢNG ĐIỂM VIỆN + TRĂM LỜI CHÀO — mở từ Sổ nhiệm vụ / Túi đồ: bốn thanh bar "Vảy" của 4 viện (viện của mình nổi bật; ba viện còn lại là bạn
    NPC) + dòng "Trăm Lời Chào: {n} / 100" (bộ đếm = lời chào của mình + của các bạn) + dòng nhỏ "Còn {m} người nữa mới chào hết" tuỳ chọn.
Trạng thái phải vẽ (dọc + ngang): thanh 4 chuông ở 0/1/2/4 chuông xong · chuông đang làm nhấp nháy nhẹ · thẻ hai chuông gọi + chọn viện (chưa chọn /
đã chọn một ô / hộp xác nhận) · hoà điểm (vẫn hai ô, thứ tự Rùa, Sóng, Chép, Thác) · bốn huy hiệu cỡ lớn + cỡ 18 px cạnh nhãn tên ·
bảng điểm viện (đầu năm điểm thấp / đã có điểm) · Trăm Lời Chào 0 / 37 / 100 · giảm chuyển động.
Luật (chép từ kế hoạch; luật mới chờ sổ):
- R-VIEN-1 Bốn viện Rùa (thanh 1) · Sóng (2) · Chép (3) · Thác (4) — tên, màu, biểu tượng dấu thanh (không chữ Hán).  (theo kế hoạch, chờ sổ)
- R-VIEN-2 Lễ Bốn Chuông: 4 thử thách (Rùa = Nghe thanh, Sóng = chọn câu hỏi lại, Chép = ghép 5 từ đã gặp, Thác = Nói theo tên) → điểm từng chuông → hai chuông cao nhất gợi ý (hoà → thứ tự Rùa, Sóng, Chép, Thác) → người chơi chọn một trong hai. Lưu viện; chưa đổi được ở thử kín.  (theo kế hoạch, chờ sổ)
- R-VIEN-3 Vảy (điểm viện) tính lại từ tiến độ, không lưu riêng: +5 mỗi bài có dấu ấn, +10 mỗi chương truyện trả, +1 mỗi lời chào trong Trăm Lời Chào; không trừ vì sai. Ba viện còn lại = bạn NPC có điểm giả lập theo ngày (cố định theo ngày VN, không ngẫu nhiên mỗi lần mở).  (theo kế hoạch, chờ sổ)
- R-VIEN-4 Trăm Lời Chào bản máy: chào 你好 với 10 NPC khác nhau (mỗi NPC một lần) — bộ đếm = lời chào của mình + của "các bạn" NPC.  (theo kế hoạch, chờ sổ)
- R-HUD-4: tên viện / nhãn / số chỉ tiếng Việt + số; không chữ Hán trên huy hiệu, thẻ, bảng. R-MAN-1.
Chuỗi mới: tên bốn viện (Rùa · Sóng · Chép · Thác), "Hai chuông gọi con", "Chọn viện này", "Xem lại", "Vảy", "Trăm Lời Chào".
Luật chung: R-HUD-4 (biển, tên nơi, nhãn, nút, HUD chỉ tiếng Việt — chữ Hán CHỈ là nội dung học: câu tiếng Trung, thẻ từ), R-MAN-1 (safe area, `env(safe-area-inset-*)`), R-NPC-2 (khung thoại ≤ 3 trang, luôn có "Bỏ qua").
Không dùng: dải gợi ý / thông báo viên thuốc trắng đỉnh màn (chờ kiểu mới V-201); không ôn lại từ, không lưu từ sai (V-206).
Dùng lại (design/docs/components.md): khung thoại trang `HoiThoai-*` (chân dung, bảng tên, lời chạy, lựa chọn — frost .94, jade, slate, gold, dialog-option); nút tròn trắng kính + nhãn viên thuốc nhỏ dưới (cụm hành động); nút nổi giấy kem (NutNoi-*); token jade / on-jade / frost / frost-line / gold / lacquer. Thành phần mới cùng loại thì dùng lại, không lạ.
Dùng lại: thẻ kính sương (frost), nút tròn trắng + nhãn viên thuốc của HUD, thẻ chương `theViecDau`, hình minh hoạ đất sét (huy hiệu vẽ cùng bộ —
phiếu hình riêng nếu cần, thiết kế đề xuất). Không dựng kiểu thẻ mới.
Gợi ý (không bắt buộc): bốn màu viện thuộc họ màu nước / ngọc (không đỏ lẫn lacquer của nút nguy hiểm); thanh 4 chuông nằm cạnh mép trên bên trái
dưới cụm bản đồ nhỏ, KHÔNG phải dải viên thuốc đỉnh màn.
```
