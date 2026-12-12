# Phiếu: Khung thoại tiếng Trung (Hồi 1 thử kín — V-363)
- Trạng thái: đã áp (2026-12-12.3)
- Đã vẽ: 2026-12-12.3
- Đợi bởi: docs/tasks/2026-12-12-hoi-1-thu-kin.md (nhiệm vụ 11–14; phiếu này chặn nhiệm vụ 11, `web/src/ui/thoaiTrung.ts`)
- Nguồn: kịch bản `docs/y_tuong/2026-12-12-kich-ban-hoc-vien.md` §9 cảnh 3, 4, 5, 6, 9, 12 + tuần 2–3; người dùng 2026-12-12 chốt đưa Hồi 1 vào thử kín.

## Hiện trạng (app đang có gì)
- `web/src/ui/dialogBox.ts` + `web/src/ui/moDau.ts` (`ThoaiTrang`): khung thoại trang — chân dung, tên NPC, lời chạy, lựa chọn; ≤ 3 trang, có "Bỏ qua" (R-NPC-2).
- `web/src/ui/noiTheo.ts` (`NoiTheo`): thu giọng → nghe mình → nghe mẫu, không chấm.
- Câu đố chọn câu hiện đang dùng lựa chọn thoại thường, tạm hiện chữ Hán + pinyin trong lời (R-NHIEM-7) — phiếu này thay chỗ tạm đó.

## Dán vào canvas

```text
PHIẾU THIẾT KẾ — Khung thoại có câu tiếng Trung (Học Xá 3D / Học Viện Tiếng Trung)

Màn: lớp HUD nổi trên cảnh 3D, màn NGANG 844×390 là chính; dọc 390×844 phải dùng được.
Cần gì: NPC nói TIẾNG TRUNG với người chơi (chào hỏi, hỏi tên, cảm ơn, hỏi lại, hỏi tuổi…). Mở khi nói chuyện với NPC đang ở cảnh truyện
Hồi 1 (người buôn phương xa, cá chép đồng, Quy Thừa Tướng, Tô Hũ, Lăng Ba…); đóng khi hết lượt thoại hoặc bấm "Bỏ qua".
Một lượt gồm: (1) lời NPC có câu tiếng Trung: dòng chữ Hán lớn + pinyin dưới + nghĩa Việt dưới nữa, nút loa nghe lại (tự phát một lần khi hiện);
(2) hàng 2–3 CÂU ĐÁP tiếng Trung (mỗi nút: chữ Hán + pinyin + nghĩa Việt nhỏ); (3) khi chọn sai: NPC nhắc lại (chữ · pinyin · nghĩa) rồi
cho chọn lại NGAY — không đếm lỗi, không lưu sai; (4) chỗ "Nói theo" dùng lại thành phần NoiTheo (thu → nghe mình → nghe mẫu, KHÔNG chấm điểm,
bấm "Tiếp" là qua); (5) kiểu "ba kiểu đáp" ở cảnh đò và cổng: ba lựa chọn tiếng Việt nhãn khác giọng (hài / ngầu / thật thà, mỗi nút có
biểu tượng nhỏ khác nhau, KHÔNG chữ "hài/ngầu/thật thà" nếu chật — dùng hình), chỉ đổi lời NPC đáp, không đổi điểm.
Trạng thái phải vẽ (dọc + ngang): lời NPC chỉ tiếng Việt · lời NPC có câu tiếng Trung (chữ Hán + pinyin + nghĩa + loa) · loa đang phát ·
hàng 2 đáp và hàng 3 đáp · đáp được chọn đúng · chọn sai + NPC nhắc lại · Nói theo (chờ thu / đang thu / đã thu nghe lại) · ba kiểu đáp ·
câu tên người chơi "我叫 [Tên]" (phần Tên hiện CHỮ VIỆT, nút chọn có sẵn tên, âm chỉ đọc "我叫") · câu dài nhất (≥ 12 chữ Hán,
chữ Hán không bị cắt, pinyin xuống dòng) · chạm sát safe area.
Luật (chép từ kế hoạch; luật mới chờ sổ):
- R-TRUYEN-2 Thoại tiếng Trung: câu NPC nói tiếng Trung hiện chữ Hán + pinyin + nghĩa, tự phát âm một lần, chạm loa nghe lại; câu người chơi đáp chọn trong 2–3 câu tiếng Trung; chọn sai → NPC nhắc (chữ · pinyin · nghĩa) rồi chọn lại ngay, không lưu sai, không hỏi lại sau (V-206); chỗ "nói" dùng Nói theo (thu → nghe mình → nghe mẫu, không chấm, bấm "Tiếp" là qua). Mọi khung ≤ 3 trang, có "Bỏ qua" (R-NPC-2).  (theo kế hoạch, chờ sổ)
- R-TRUYEN-4 Ba kiểu đáp (hài / ngầu / thật thà) ở cảnh 5, 6: chỉ đổi lời NPC, không đổi điểm.  (theo kế hoạch, chờ sổ)
- R-NPC-2 (khung thoại ≤ 3 trang, "Bỏ qua"), R-HUD-4, R-MAN-1.
Chuỗi có sẵn: "Nói chuyện", "Bỏ qua", "Tiếp". Chuỗi mới cần đặt: "Nghe lại", "Nói theo", "Thử lại nhé", "Gợi ý: {chữ Hán} · {pinyin} · {nghĩa}"
(chữ Hán chỉ là nội dung học nằm trong câu, không phải nhãn).
Luật chung: R-HUD-4 (biển, tên nơi, nhãn, nút, HUD chỉ tiếng Việt — chữ Hán CHỈ là nội dung học: câu tiếng Trung, thẻ từ), R-MAN-1 (safe area, `env(safe-area-inset-*)`), R-NPC-2 (khung thoại ≤ 3 trang, luôn có "Bỏ qua").
Không dùng: dải gợi ý / thông báo viên thuốc trắng đỉnh màn (chờ kiểu mới V-201); không ôn lại từ, không lưu từ sai (V-206).
Dùng lại (design/docs/components.md): khung thoại trang `HoiThoai-*` (chân dung, bảng tên, lời chạy, lựa chọn — frost .94, jade, slate, gold, dialog-option); nút tròn trắng kính + nhãn viên thuốc nhỏ dưới (cụm hành động); nút nổi giấy kem (NutNoi-*); token jade / on-jade / frost / frost-line / gold / lacquer. Thành phần mới cùng loại thì dùng lại, không lạ.
Gợi ý (không bắt buộc): chữ Hán cỡ lớn nhất khung (≥ 28), pinyin cỡ vừa, nghĩa Việt nhỏ nhạt (slate-muted); nút loa tròn 36 kính sương
cạnh dòng chữ Hán; hàng đáp tiếng Trung xếp ngang trên màn ngang (tối đa 3 ô), xếp dọc trên màn dọc; nhắc khi sai bằng viền gold chứ không đỏ gắt.
```
