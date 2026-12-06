# Phiếu: màn lớp thầy vùng (Thung Trúc) — bài 4 bước + dấu ấn, thử thách, Thi lên cấp, Sổ tiến độ HSK
- Trạng thái: đã áp (2026-12-06.4) — V-353; lối "Vào lớp" từ thoại tắt tới khi có học đường tre
- Đã vẽ: 2026-12-06.4
- Đợi bởi: kế hoạch `docs/tasks/2026-12-06-vong-hoc-thung-truc.md` (V-353, nhiệm vụ 13, 14, 15)
- Ghép với phiếu `2026-12-05-lop-mac-ong-co-ban.md` (cột tab khoá Mặc Ông: Nhập môn · Bộ thủ) — **cùng một màn lớp**, hai phiếu vẽ chung một
  lượt cho đồng bộ; phiếu này **không** vẽ lại phần cột tab Mặc Ông, chỉ phần lớp thầy vùng.

## Dán vào canvas

**Màn / thành phần**: màn lớp học của **thầy vùng** (đầu tiên: Lão Trúc, Thung Trúc Gió Hát — khoá **HSK 1** 40 bài + **HSK 2** 64 bài) — mở khi
chọn "Vào lớp" trong thoại thầy; cùng khung sổ "Giấy + son" của màn lớp Học Đường. Kèm: **bảng kết thử thách** (trên bảng giảng), **giấy chứng nhận bản
Thung Trúc**, **Sổ tiến độ HSK** (Túi đồ · Sách + một dòng trên màn lớp). **Màn ngang 844×390 trước** (memory: màn ngang là chính), dọc 390×844 sau.

**Vì sao vẽ mới**: người dùng 2026-12-06 — mỗi vùng một thầy dạy theo giáo trình; mỗi bài (~12 từ) học theo **vòng 4 bước**: Nghe giảng → Trò 1 → Trò 2 →
Thử thách; đạt thử thách lần đầu được **1 "Ấn trúc"** + 10 Văn và mở bài kế. Màn lớp hiện có chỉ có "lộ trình bài" 1 bước (nghe giảng) cho 25 bài / cấp —
không đủ chỗ cho 4 bước, dấu ấn, 40 / 64 bài.

**Cần vẽ**
1. **Trang khoá HSK n của thầy vùng** (ngang + dọc): tiêu đề "HSK 1 · Lão Trúc"; **dòng tóm tắt Sổ tiến độ** (xem 4); danh sách bài **nhiều trang
   / cuộn** (40 hoặc 64 ô — gợi ý nhóm 10 bài một trang, hoặc theo chủ đề): mỗi ô "Bài n · <chủ đề>" (vd. "Bài 1 · Người quanh ta 1") + **4 nấc bước**
   (Nghe giảng · Trò 1 · Trò 2 · Thử thách — nấc xong / nấc đang tới / nấc khoá) + **dấu Ấn trúc** khi xong. Trạng thái ô: khoá (bài trước chưa xong) ·
   đang học (nấc kế nổi bật, nút hành động: "Nghe giảng" / "Chơi <tên trò 1>" / "Chơi <tên trò 2>" / "Thử thách") · xong (dấu ấn, các nút "học lại" nhỏ).
   Ô cuối **"Thi lên cấp HSK n"**: khoá tới khi xong hết bài; mở → "Thi" (30 câu, đạt 24); trượt → "Thi lại từ mai"; có "Thi ngay" như cũ.
2. **Bảng kết thử thách** (trên bảng giảng — dùng lại bảng kiểm tra R-LOP-4 `LopHoc-kiem-tra-*`): "Thử thách bài n · 8 / 10" → **đạt**: dấu **Ấn trúc
   đóng xuống** (hoạt cảnh con dấu son hình lá trúc, chữ Việt "Ấn trúc", **không chữ Hán**) + "+10 Văn" + nút "Bài kế"; **chưa đạt** (≤ 7): "Cần 8 / 10 —
   làm lại ngay" + nút "Làm lại" (đề mới). Đạt lại bài đã có ấn: chỉ "Đạt", không ấn mới, không Văn.
3. **Giấy chứng nhận bản Thung Trúc**: như `LopHoc-chung-chi-*` nhưng ghi **vùng + thầy** ("Thung Trúc Gió Hát · Lão Trúc"), cấp, ngày, điểm / 30;
   có thể có hình trúc / Ấn trúc thay ấn Học Đường. Chứng chỉ cũ (thầy Mặc Ông) giữ nguyên mẫu cũ.
4. **Sổ tiến độ HSK**: (a) **Túi đồ · Sách** — khối đầu ngăn Sách, mỗi cấp một thẻ: "HSK 1 · 12 / 500 từ đã gặp · 1 / 40 bài · 1 Ấn trúc · Thi lên cấp:
   chưa" (hoặc "đạt 14/11 (26 / 30)"), gợi ý thanh tiến độ từ + bài, hàng dấu ấn thu nhỏ; chạm → mở màn lớp thầy của cấp đó (nếu ở đúng vùng) hoặc chỉ xem.
   (b) **một dòng** trên đầu trang khoá ở màn lớp (mục 1). Cấp chưa học: thẻ mờ "Chưa học — gặp Lão Trúc ở Thung Trúc".

**Luật phải theo** (nguyên văn rút gọn — sổ `docs/testing/quy_tac/VONG.md`, `LOP.md`):
- R-VONG-1: "Mỗi bài 4 bước theo thứ tự: 1 Nghe giảng → 2 Trò 1 → 3 Trò 2 → 4 Thử thách. Cổng: trò mở sau khi đã nghe giảng bài đó; thử thách mở khi mỗi trò
  đã chơi ≥ 1 ván … bài xong = đạt thử thách (có dấu ấn); bài kế mở khi bài trước xong. … làm lại luôn được, không thưởng lại. Không lịch ôn, không hỏi
  lại từ sai (V-206). Cấp đã có chứng chỉ → mọi bài mở."
- R-VONG-2: "10 câu … chỉ chấm khi nộp; đạt khi đúng ≥ 8 / 10. Trượt → làm lại ngay, đề rút lại ngẫu nhiên — không ưu tiên từ sai."
- R-VONG-3: "đạt thử thách bài lần đầu → 1 dấu ấn 'Ấn trúc' (con dấu son hình trúc + chữ Việt, không chữ Hán) + 10 Văn tiền."
- R-VONG-4: dòng Sổ tiến độ như mục 4; "từ đã gặp" = từ đã được thầy giảng ∪ từ nhặt qua thẻ vật.
- R-LOP-4/5: thi lên cấp 30 câu đạt 24, trượt thi lại từ hôm sau, đề rút từ toàn 500 / 772 từ, chỉ mở khi xong hết bài; giấy ghi vùng + thầy.
- **Không** có "Ôn hôm nay", "đến hạn", kho từ sai (memory không ôn lại từ). R-HUD-4: chữ chỉ tiếng Việt (chữ Hán chỉ là nội dung học). R-HUD-5: khung bảng chung.

**Dùng lại**: khung sổ + cột tab `LopHoc-*` / `LopBoThu-*`; ô lộ trình bài hiện có; bảng kiểm tra `LopHoc-kiem-tra-*` (bảng đen); giấy `LopHoc-chung-chi-*`;
ngăn Sách Túi đồ (`LopHoc-code-tui-do-doc.png`). Thành phần mới cùng loại dùng lại component có sẵn (memory giao diện đồng bộ).

**App đang có**: `web/src/ui/lopHocPanel.ts`, `web/src/ui/lopHocTrang.ts`, `web/src/ui/lopHocHoc.ts`, `web/src/ui/bangDen.ts`, `web/src/ui/bagPanel.ts`;
số liệu sẵn: `web/src/zones/vongHoc.ts` (`buocBai`, `soTienDo`, `TEN_DAU_AN`), `web/src/zones/vongHocThoai.ts` (`dongSoTienDo`), giáo trình
`web/src/zones/giaoTrinh/hsk12.ts`. Hiện Sổ tiến độ chỉ đọc qua thoại thầy ("Sổ tiến độ").
