# Phiếu: Thẻ cảnh chuyển 2D + 8 tranh (Hồi 1 thử kín — V-363)
- Trạng thái: đã áp (2026-12-12.2)
- Đã vẽ: 2026-12-12.2
- Đợi bởi: docs/tasks/2026-12-12-hoi-1-thu-kin.md (nhiệm vụ 11–14; phiếu này chặn nhiệm vụ 14, `web/src/ui/theCanh.ts`); 3 tranh có thác / sông chờ concept `nen-song-thac` (`2026-12-12-concept-nen-song-thac.md`)
- Phiếu ảnh 8 tranh: `docs/phieu_thiet_ke/2026-12-12-tranh-hoi-1.md`.

## Hiện trạng
Chưa có thẻ cảnh chuyển. Cảnh chưa có hoạt cảnh 3D (đò, cá nhảy, màn nước, thác cạn) — để giai đoạn sau; thử kín thay bằng tranh 2D toàn màn + lời Việt.
Trong lúc chờ tranh, thẻ chỉ hiện lời (không tranh) — thiết kế phải có biến thể "không tranh" đẹp.

## Dán vào canvas

```text
PHIẾU THIẾT KẾ — Thẻ cảnh chuyển (Học Xá 3D / Học Viện Tiếng Trung)

Màn: lớp phủ toàn màn trên cảnh 3D, NGANG 844×390 là chính; dọc 390×844 dùng được.
Cần gì: thay cho hoạt cảnh 3D tốn công — một TẤM TRANH 2D toàn màn + lời Việt ngắn (lời dẫn / lời NPC) + nút "Tiếp" + nút "Bỏ qua". Mở khi tới
mốc truyện Hồi 1: cá chép đồng vọt khỏi ruộng · đò ngược sông thấy thác chín bậc · Càng trèo lên đò · thuyền rồng nhà Tạ lướt qua · cổng màn
nước · bóng đeo mặt nạ bên nhật quỹ · Lăng Ba tóc ướt sũng · thác cạn lộ một bậc đá (kết hồi). Đóng khi bấm "Tiếp" hết các thẻ hoặc "Bỏ qua".
Một thẻ gồm: tranh phủ kín khung (cắt giữ tỉ lệ, không méo) · dải lời Việt kính sương đáy màn (1–3 dòng, có thể kèm tên người nói) · nút
"Tiếp" (nổi bật, jade) · "Bỏ qua" (phụ) · chấm tiến trình nhỏ nếu một cảnh có 2–3 tranh liền · chuyển cảnh mờ dần 300 ms.
Trạng thái phải vẽ (dọc + ngang): thẻ có tranh + lời dẫn · thẻ có lời NPC (có tên người nói) · thẻ KHÔNG tranh (tranh chưa có: nền giấy / gradient
đất sét + lời, vẫn đẹp, cùng bố cục) · chuỗi 2–3 thẻ liền (chấm tiến trình) · thẻ chương kết "Năm 1 · Chương 1 — Chép Ruộng" (dùng lại thẻ
chương có sẵn nếu hợp) · lời dài nhất (3 dòng) · chạm sát safe area · giảm chuyển động (không mờ dần, cắt thẳng).
Luật (chép từ kế hoạch; luật mới chờ sổ):
- R-TRUYEN-3 Thẻ cảnh chuyển: tranh 2D toàn màn + lời Việt + nút "Tiếp" / "Bỏ qua"; chữ chỉ tiếng Việt (R-HUD-4).  (theo kế hoạch, chờ sổ)
- R-HUD-4: không chữ Hán trên thẻ (kể cả trong tranh — tranh không có chữ); R-NPC-2 (≤ 3 trang, "Bỏ qua"); R-MAN-1.
Chuỗi có sẵn: "Tiếp", "Bỏ qua". Lời mỗi thẻ do code lấy từ `zones/truyen/hoi1.ts` (nhiệm vụ 3) — thiết kế chỉ cần chỗ chứa 3 dòng.
Luật chung: R-HUD-4 (biển, tên nơi, nhãn, nút, HUD chỉ tiếng Việt — chữ Hán CHỈ là nội dung học: câu tiếng Trung, thẻ từ), R-MAN-1 (safe area, `env(safe-area-inset-*)`), R-NPC-2 (khung thoại ≤ 3 trang, luôn có "Bỏ qua").
Không dùng: dải gợi ý / thông báo viên thuốc trắng đỉnh màn (chờ kiểu mới V-201); không ôn lại từ, không lưu từ sai (V-206).
Dùng lại (design/docs/components.md): khung thoại trang `HoiThoai-*` (chân dung, bảng tên, lời chạy, lựa chọn — frost .94, jade, slate, gold, dialog-option); nút tròn trắng kính + nhãn viên thuốc nhỏ dưới (cụm hành động); nút nổi giấy kem (NutNoi-*); token jade / on-jade / frost / frost-line / gold / lacquer. Thành phần mới cùng loại thì dùng lại, không lạ.
Tranh: 8 tranh tỉ lệ 16:9 (khung ngang 844×390 cắt giữa — chừa 18 % đáy cho dải lời, chủ thể nằm nửa trên), làm ở phiếu
`2026-12-12-tranh-hoi-1.md` (Gemini). Thiết kế vẽ khung với tranh giữ chỗ.
Gợi ý (không bắt buộc): dải lời đáy dùng kiểu khung thoại trang có sẵn (kính sương .94, bảng tên jade) để đồng bộ; nút "Tiếp" cùng kiểu nút jade
của thẻ chương.
```
