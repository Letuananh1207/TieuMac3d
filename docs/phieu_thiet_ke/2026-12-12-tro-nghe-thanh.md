# Phiếu: Trò Nghe thanh — 4 thanh điệu (Hồi 1 thử kín — V-363)
- Trạng thái: đã áp (2026-12-12.4)
- Đã vẽ: 2026-12-12.4
- Đợi bởi: docs/tasks/2026-12-12-hoi-1-thu-kin.md (nhiệm vụ 11–14; phiếu này chặn nhiệm vụ 12, `web/src/ui/ngheThanh.ts`)
- Nguồn: kịch bản §9 cảnh 8 (Mặc Ông dạy bốn thanh), Lễ Bốn Chuông (chuông Rùa), tuần 2 (Lam Yên sửa thanh → chơi lại).

## Hiện trạng
Bộ trò 2D hiện có (Câu cá / Đưa cá / Xâu ngọc / Mò ngọc — `web/src/ui/tro/*`): khung ngang 844×390, ô đề, ô điểm, viền xanh / đỏ + rung khi đúng / sai
(R-TRO-13), thẻ kết quả "Hoàn thành!" + sao + danh sách từ (R-TRO-14), nút tròn Nhạc / Tiếng + nút son ×. Chưa có trò nào cho thanh điệu.

## Dán vào canvas

```text
PHIẾU THIẾT KẾ — Trò "Nghe thanh" (Học Xá 3D / Học Viện Tiếng Trung)

Màn: trò 2D phủ lên cảnh, khoá NGANG 844×390 (dọc 390×844 chỉ để co khung vừa màn — R-TRO-9).
Cần gì: dạy NGHE phân biệt 4 thanh điệu tiếng Trung. Mở khi: Mặc Ông dạy bốn thanh (cảnh 8), thử thách chuông Rùa ở Lễ Bốn Chuông,
tuần 2 (Lam Yên sửa thanh). Đóng khi: xong ván (thẻ kết quả) hoặc "Rời ván".
Cách chơi: 8 lượt; mỗi lượt phát MỘT âm tiết (ma / ba / da / yi — mỗi âm đủ 4 thanh, 16 âm tiết có sẵn), người chơi chạm 1 trong 4 ô thanh
(1 ngang, 2 sắc lên, 3 xuống rồi lên, 4 xuống mạnh). Mỗi ô: BẢNG thanh mā má mǎ mà (chữ pinyin có dấu, to rõ) + hình dấu thanh / đường cao độ
nhỏ + màu riêng theo bốn viện (Rùa · Sóng · Chép · Thác — mỗi viện một thanh; màu phân biệt được cả khi người xem mù màu: có dấu thanh + hình
đường cao độ, không chỉ dựa vào màu). Nút "Nghe lại" (loa tròn) phát lại âm tiết hiện tại, không giới hạn lần.
Trạng thái phải vẽ (dọc + ngang): màn vào ván (lượt 1/8, loa sẵn sàng) · đang phát âm (loa sáng, ô chờ) · chọn đúng (ô viền xanh, dòng
"Chính xác! mā · thanh 1" 1,3 s, ô điểm nảy) · chọn sai (ô đề rung ngang, viền đỏ, HIỆN ĐÚNG ô đáp, đi tiếp — không chặn) · lượt cuối ·
thẻ kết quả ĐẠT (≥ 6/8: "Hoàn thành!" + sao + danh sách 8 âm tiết, từ sai đánh dấu "sai", loa nghe lại từng âm) · thẻ kết quả TRƯỢT
(< 6/8: "Chưa qua — nghe lại nhé" + nút "Chơi lại" nổi bật, chơi lại ngay) · hộp "Rời ván?" (như trò hiện có) · giảm chuyển động.
Luật (chép từ kế hoạch; luật mới chờ sổ):
- R-TRO-21 Nghe thanh: 8 lượt, mỗi lượt phát 1 âm tiết, chạm 1 trong 4 thanh; ≥ 6/8 qua; sai → hiện đúng, đi tiếp; trượt → chơi lại ngay. Màn ngang (R-TRO-9).  (theo kế hoạch, chờ sổ)
- R-TRO-9 (màn ngang, khoá xoay), R-TRO-13 (hiệu ứng đúng / sai: viền xanh / đỏ, rung ±5 điểm 320 ms, dòng "Chính xác!" / "Chưa đúng, thử lại nhé!"), R-TRO-14 (thẻ kết quả: "Hoàn thành!", sao bật 120 / 250 / 380 ms, danh sách từ cuộn được, "Rời ván?"), R-HUD-4, R-MAN-1.
- Không lưu âm sai, không ôn lại (V-206): chơi lại là ván mới; sai chỉ hiện đúng ngay lượt đó.
Chuỗi có sẵn: "Hoàn thành!", "Chơi lại", "Rời ván?", "Ở lại", "Rời ván", "Chính xác!", "Chưa đúng, thử lại nhé!". Chuỗi mới: "Nghe lại",
"Thanh 1/2/3/4", "Chưa qua — nghe lại nhé".
Luật chung: R-HUD-4 (biển, tên nơi, nhãn, nút, HUD chỉ tiếng Việt — chữ Hán CHỈ là nội dung học: câu tiếng Trung, thẻ từ), R-MAN-1 (safe area, `env(safe-area-inset-*)`), R-NPC-2 (khung thoại ≤ 3 trang, luôn có "Bỏ qua").
Không dùng: dải gợi ý / thông báo viên thuốc trắng đỉnh màn (chờ kiểu mới V-201); không ôn lại từ, không lưu từ sai (V-206).
Dùng lại (design/docs/components.md): khung thoại trang `HoiThoai-*` (chân dung, bảng tên, lời chạy, lựa chọn — frost .94, jade, slate, gold, dialog-option); nút tròn trắng kính + nhãn viên thuốc nhỏ dưới (cụm hành động); nút nổi giấy kem (NutNoi-*); token jade / on-jade / frost / frost-line / gold / lacquer. Thành phần mới cùng loại thì dùng lại, không lạ.
Dùng lại nguyên bộ trò: ô đề, ô điểm, thẻ kết quả kem viền mây, nút tròn Nhạc / Tiếng + nút son ×, đáy biển / nền trò có sẵn (khung
co vừa màn, phần thừa là nền kéo dài). Không dựng kiểu thẻ mới.
Gợi ý (không bắt buộc): bốn ô to xếp ngang một hàng ở nửa dưới (dễ chạm một tay), loa lớn giữa phía trên; ô thanh nhấn nhẹ khi đang chạm.
```
