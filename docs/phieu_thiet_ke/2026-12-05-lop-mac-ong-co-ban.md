# Phiếu: màn lớp Học Đường — cột tab mới "Nhập môn · Bộ thủ" (Mặc Ông chỉ dạy cơ bản + bộ thủ)
- Trạng thái: đã áp (2026-12-06.4) — V-353 (cột tab + trang Nhập môn "Đang biên soạn"; nội dung học chờ người dùng)
- Đã vẽ: 2026-12-06.4
- Đợi bởi: kế hoạch `docs/tasks/2026-12-05-mac-ong-co-ban.md` (V-333, nhiệm vụ 6)

## Dán vào canvas

**Màn / thành phần**: màn lớp học của Mặc Ông (Học Đường Khởi Nguyên Trấn) — **cột tab khoá** mép phải + trang khoá
**Nhập môn**. Mở khi chọn lựa chọn lớp trong thoại Mặc Ông; đóng bằng nút đóng son / Esc / nút quay lại.

**Vì sao vẽ lại**: người dùng 2026-12-05 — "Mặc Ông chỉ dạy kiến thức cơ bản và bộ thủ … Tất cả mọi nơi đều dạy theo
giáo trình." Khoá HSK 1…6, HSK 7–9 rời Học Đường (mỗi vùng sẽ có thầy chính dạy theo giáo trình). Cột tab 8 ô
(thiết kế 2026-11-22.19 + 2026-11-24.1) nay chỉ còn **2 khoá**: **Nhập môn** (mới) · **Bộ thủ** (ngọc, giữ nguyên các trang).
Trong code hiện tạm **ẩn ô HSK**, ô Nhập môn dùng nguyên kiểu ô tab cũ (nhãn phụ "Đang soạn") — cột 2 ô thấp 66/69 trông
trống, cần vẽ lại cho cân.

**Cần vẽ**
1. **Cột tab 2 khoá** (dọc 390×844 + ngang 844×390): Nhập môn · Bộ thủ — trạng thái nhãn phụ Chưa học · Đang học · Đã đạt ·
   Đang soạn; ô đang chọn; dấu son ✓ khi đạt. Màu riêng cho Nhập môn (Bộ thủ đang ngọc, HSK son — gợi ý: màu khác hai màu đó).
   Có thể đổi hẳn dạng (vd. hai thẻ ngang trên đầu sổ thay cột) nếu cân hơn.
2. **Trang Nhập môn "Đang biên soạn"** (nội dung + cách học chưa có, người dùng quyết sau): tiêu đề "Nhập môn · Đang biên soạn",
   dòng phụ "Thầy Mặc Ông đang soạn khoá này: pinyin, nét bút, cấu tạo chữ. Học Bộ thủ trước nhé.", lời thầy
   "Pinyin, nét bút, cách chữ ghép nên — lão soạn kỹ rồi mới dạy. Cháu học Bộ thủ trước đã." Có thể thêm 3 mục sẽ học (Pinyin
   · Nét bút · Cấu tạo chữ) dạng mờ "sắp có" — không cần vẽ trang bài học / lộ trình Nhập môn (chưa có cơ chế).
3. **Tab tạm giấy chứng nhận HSK cũ**: người đã đạt HSK 1 / 2 trước thay đổi, chạm "Xem" ở Túi đồ (tab Sách) → màn lớp mở giấy
   chứng nhận cấp đó; code hiện thêm một ô "HSK n · Đã đạt" cuối cột, trang chỉ có giấy + "Xem lại ở Túi đồ (tab Sách) · treo
   vách ở Nhà của ta." (không nút lộ trình / đăng ký). Vẽ cách hiện tốt hơn nếu cần (vd. giấy mở riêng, không qua cột tab).

**Luật phải theo** (nguyên văn rút gọn — sổ `docs/testing/quy_tac/LOP.md`):
- R-LOP-2: "**Khoá ở Học Đường** (người dùng 2026-12-05, V-333): **Nhập môn** (kiến thức cơ bản — pinyin: thanh mẫu, vận
  mẫu, 4 thanh, biến điệu · nét bút / bút thuận (nhận biết) · cấu tạo chữ; … **"Đang biên soạn"**: nội dung + cách học chờ
  người dùng) · **Bộ thủ** … Khoá **HSK 1 … 6, HSK 7–9** … **không còn ở Mặc Ông** — không có trong thoại, không có ô trên cột tab."
- R-LOP-5: chứng chỉ HSK cũ giữ nguyên (giấy vẫn "Thầy dạy Mặc Ông"); "Xem" từ Túi đồ → giấy chứng nhận, không nút lộ trình /
  đăng ký.
- R-HUD-4: chữ chỉ tiếng Việt (chữ Hán chỉ là nội dung học). R-HUD-5: khung bảng chung.

**Dùng lại**: khung sổ "Giấy + son" + cột tab `LopHoc-*` / `LopBoThu-*` (2026-11-22.19, 2026-11-24.1); trang "Đang biên soạn"
(chồng cuộn) của HSK 3–6 cũ; giấy chứng nhận `LopHoc-chung-chi-*`.

**App đang có**: `web/src/ui/lopHocPanel.ts` (cột tab, trang), `web/src/ui/lopHocTrang.ts` (`tabCap`, `trangBienSoan`,
`trangChungChi`), `web/src/ui/lopHoc.css`; dữ liệu `web/src/zones/lopHoc.ts` (`KHOA_HOC_DUONG`, `khoaHocDuong`).
Ảnh tạm hiện trạng: `docs/tasks/anh/V333-*.jpg`.
