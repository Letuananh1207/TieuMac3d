# Phiếu: Sách mẫu trang phục + Túi đồ tab Trang phục (mặc / cởi)
- Trạng thái: đã chốt (thiết kế 2026-11-22.28) — chờ áp (`/ui-apply`, kế hoạch phần C nhiệm vụ 12–13)
- Đã vẽ: 2026-11-22.28 — `design/screens/SachMau-*.png` (12), `TuiTrangPhuc-*.png` (6); đặc tả `design/docs/screen_specs.md` mục "Sách mẫu trang phục + Túi đồ tab Trang phục"
- Đợi bởi: kế hoạch `docs/tasks/2026-11-22-trang-phuc.md` phần C (nhiệm vụ 12–14), việc V-20261122-240
- Liên quan: phiếu `2026-11-21-hinh-tab-trang-phuc.md` (hình tab, Claude Desktop làm), phiếu concept `2026-11-22-concept-tiem-may.md` (tiệm — việc khác)

## Dán vào canvas

**Màn / thành phần**: (1) **Sách mẫu trang phục** — quyển sách lật trang bày trang phục theo bộ, mua lẻ từng món bằng Văn tiền; mở khi chạm
quyển sách trên quầy **tiệm may trong Khởi Nguyên Trấn** (tiệm chưa dựng — chờ concept) hoặc nói chuyện với chủ tiệm; đóng bằng nút đóng /
chạm ngoài / Esc / nút quay lại. (2) **Túi đồ — tab Trang phục** có đồ thật: lọc theo vị trí, mặc / cởi, thẻ nhân vật đổi đồ ngay.

**Cần gì (mục đích)**: người chơi tiêu Văn tiền vào trang phục cổ trang và thấy nhân vật đổi đồ từng phần như 摩尔庄园 (tư liệu
`docs/tham_khao/moly/trang-phuc.md`: catalogue 摩爾時尚 — mỗi trang 2 bộ, mỗi bộ 3 món tách hai bên, giá + nút đổi; không có tab loại, duyệt
bằng lật trang; túi đồ lọc theo vị trí). Đợt 1 **không có**: lưu bộ phối, bán lại, sách gia cụ, tiền khác. Chỉ Văn tiền, không tiền thật.
- 7 vị trí: **Đầu · Mặt · Cổ · Tay · Thân · Chân · Trang trí**. Mỗi vị trí mặc một món; mặc món mới thay món cũ.
- Bộ đầu (10 món / 3 bộ, giá gợi ý): **Thư sinh** — Khăn vuông thư sinh 80 · Áo giao lĩnh xanh trúc 180 · Giày vải đen 70 · Túi sách đeo hông 50;
  **Nông gia** — Nón lá tre 70 · Áo ngắn vải thô 150 · Giày cỏ 60; **Du xuân** — Trâm hoa đào 60 · Khăn lụa quàng cổ 60 · Quạt tròn 70.
- **Bộ nhập môn** (đồ nhân vật đang mặc) luôn có, không bán: cởi Thân / Chân → về đồ nhập môn.

**Các trạng thái phải vẽ** (dọc 390 × 844 + ngang 844 × 390):
1. **Bìa sách mẫu**: tên sách, người mẫu Tiểu Mặc / đệ tử mặc bộ mới, "kỳ" (vd. "Kỳ Xuân") thay ngày phát hành của 摩尔; nút đóng; chỗ lật.
2. **Trang hàng** — 2 bộ một trang: người mẫu mặc cả bộ ở giữa, các món của bộ (2–4) tách hai bên, mỗi món: hình + tên + giá + nút.
   Trạng thái nút từng món: **Mua** (đủ tiền) · **Đã có** (mờ) · **Thiếu n Văn** (mờ) · đang mặc (nếu cần phân biệt).
   Số dư Văn tiền hiện trên sách. Lật trang: mép / góc trang + vuốt ngang; số trang "‹ 2/3 ›". Trang cuối (bộ lẻ) có 1 bộ.
3. **Mua**: chạm Mua → (nếu người dùng chọn có xác nhận — câu hỏi Q3 kế hoạch) hộp "Mua <tên> — n Văn?"; mua xong: món chuyển "Đã có",
   thông báo vật phẩm bay vào Túi đồ (thành phần có sẵn 2026-11-22.21), gợi ý "Mặc ngay".
4. **Túi đồ — tab Trang phục**: lọc vị trí (**Tất cả · Cả bộ · Đầu · Mặt · Cổ · Tay · Thân · Chân · Trang trí** — 摩尔 dùng danh sách thả "全部 ▾";
   chọn cách hợp sổ hai trang + màn dọc); lưới ô 3×4 như các tab khác, **ô đang mặc có dấu**; chạm ô → dòng chi tiết (tên, vị trí, bộ) + nút
   **Mặc** / **Cởi**; "Cả bộ" = mỗi bộ một ô (đủ / thiếu món), chạm → **Mặc cả bộ** (mặc các món đã có); thẻ nhân vật 3D bên trái đổi đồ ngay.
   Trạng thái trống: "Chưa có trang phục — mua ở tiệm may Khởi Nguyên Trấn".
5. Hình món (ô túi + trang sách): hình minh hoạ đất sét như bộ hình đã duyệt (cần quyết cách: ảnh Gemini từng món hay chụp model 3D).

**Luật phải theo** (nháp — sổ `docs/testing/quy_tac/TP.md` sẽ soạn theo đúng ý dưới):
- R-TP-1 Sách mẫu trang phục lật trang: bìa → các trang hàng, mỗi trang 2 bộ, mỗi bộ 2–4 món (người mẫu mặc cả bộ giữa trang, các món tách hai
  bên); mỗi món tên + giá + nút "Mua" (mua lẻ, không có nút mua cả bộ ở đợt 1); món đã có → nút mờ "Đã có"; thiếu tiền → nút mờ "Thiếu n Văn";
  lật bằng mép trang / vuốt; chữ chỉ tiếng Việt.
- R-TP-2 Trang phục chỉ mua bằng Văn tiền: đủ tiền → trừ đúng giá, món vào túi (mỗi món một cái, không mua trùng); thiếu → từ chối kèm số thiếu.
- R-TP-3 Túi đồ tab Trang phục: lọc theo vị trí (Tất cả · Cả bộ · Đầu · Mặt · Cổ · Tay · Thân · Chân · Trang trí); ô đang mặc có dấu; chạm ô →
  chi tiết + "Mặc" / "Cởi"; mặc món mới cùng vị trí thay món cũ; "Cả bộ" chạm → mặc mọi món đã có của bộ; nhân vật trong cảnh + thẻ nhân vật đổi ngay.
- R-TP-6 Đồ đang mặc lưu lại: mở lại app / sang cảnh khác vẫn đúng bộ; cởi Thân / Chân → về đồ nhập môn.
- R-TUI-1 (túi đồ sổ hai trang, lưới 3×4, tab hình dọc mép phải, Trang phục là tab đầu) · R-HUD-4 (không chữ Hán trên giao diện) ·
  R-TIEN-* (Văn tiền).

**Chuỗi có sẵn**: `bagOutfit` "Trang phục", `bagOutfitEmpty` "Chưa có trang phục", `bagClose` "Đóng" (`web/src/zones/tuiDo.ts`).
**Chuỗi mới cần đặt**: tên sách (đề xuất "Sách mẫu trang phục" hoặc tên cổ hơn), "Mua", "Đã có", "Thiếu n Văn", "Mặc", "Cởi", "Mặc cả bộ",
"Đang mặc", nhãn 7 vị trí + "Tất cả" + "Cả bộ", dòng trống túi, tên 3 bộ + 10 món (ở trên — sửa được).

**Dùng lại được**: sổ hai trang Túi đồ + thẻ nhân vật 3D xoay (`TuiDo-*`, 2026-11-18.13), lưới ô 3×4 + lật "‹ 1/2 ›", nút đóng tròn son,
thẻ Tạp hoá "Mua" / giá (`CuaHang-theo-cai-*`), thông báo vật phẩm bay (2026-11-22.21), giấy cổ / token `map-paper`, `jade`, `lacquer`, `gold`;
hình minh hoạ đất sét (2026-11-16.2, memory: neo ảnh `design/models/anh/dan-tranh-cheo.png`, không cung đình / hiện đại).

**Gợi ý (không bắt buộc)**: sách giấy cổ bìa vải xanh / chàm như "phổ" áo; người mẫu là ảnh chụp model 3D của chính nhân vật mặc bộ đó; nút Mua
viên `jade` như Tạp hoá; lật trang có hiệu ứng mép cuộn nhẹ.

**App đang có**: Túi đồ `web/src/ui/bagPanel.ts` + `ui/bagPortrait.ts` (tab Trang phục trống, ẩn khi chưa có hình `trang-phuc`); Tạp hoá HTML
`web/src/ui/shopPanel.ts`; cửa hàng Flutter `app/lib/lesson/shop_screen.dart`. Chưa có sách mẫu, chưa có tiệm may.
