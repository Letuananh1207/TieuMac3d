# V-316 — Phím bản máy tính: E tương tác chung + soát chỗ còn chỉ chạm / chuột

Người dùng 2026-12-03: "để nói chuyện được với NPC thì cũng dùng E được vì hiện tại có rất nhiều thứ có thể dùng E, nên hãy suy
nghĩ xem còn những chỗ nào nữa để chuyển qua bàn phím". Chỉ bản máy tính (`body.ban-may`, R-DIEU-1); cảm ứng giữ nguyên.

## 1. Phím E = tương tác chung (R-DIEU-10) — đã làm

- Ứng viên = nút nổi **đang hiện**: Nói chuyện (R-NPC-2) · vào trò từ vựng (R-TRO-1) · Ngồi / Vào bàn / Ngồi đàn (R-NGOI-1) ·
  Cách chơi trên biển trò (R-GIAO-2) · cổng / cửa "Về nhà", "Đi …", "Ra sân" (V-71).
- Luật: NPC có dấu nhiệm vụ "!" / "?" thắng → còn lại **gần nhất** (khoảng cách ngang tới NPC / chỗ ngồi / chủ trò / biển / tâm cổng)
  → cách nhau < 0,05 m: Nói chuyện › trò › Ngồi › Cách chơi › cổng. Trong tầm nói chuyện có NPC mang dấu → nút "Nói chuyện"
  nhắm NPC đó (không phải NPC gần nhất).
- Chỉ nút được chọn giữ ô phím "E" (component `ui/phimNho.ts`); nút khác cùng hiện tắt ô. Nói chuyện, Cách chơi, nút vào trò
  nay có ô "E" (trước chưa có).
- Giữ trước luật chung (chỗ riêng, không trùng chỗ với các nút trên): hái măng (`haiMang.ts`), vòng công cụ vườn (R-VUON-2), nút
  nông trại / vuốt con (R-NONG-1, R-NONG-19). Trang trí: E = xoay (R-NHA-6, nuốt trước). Sổ từ: E = tab sau. Đàn cầm: E = nốt.
  Đang thoại / bảng mở → E không chạy nút nổi.
- Code: `web/src/zones/nutE.ts` (luật, test `nutE.test.ts`), `web/src/phimE.ts` (ghép ô + bấm), `main.ts` (vài dòng),
  `player/npc.ts` `npcInTalkRange(…, uuTien)` (test `player/npcUuTien.test.ts`), `nhiemVuHud.coDau`, `GuideButton.current`,
  `TuVungTro.khoangNut / vaoNut`.

## 2. Soát chỗ còn chỉ chạm / chuột

| Chỗ | Thao tác hiện tại | Phím đề xuất | Xung đột? | Trạng thái |
|---|---|---|---|---|
| Nút "Nói chuyện" (R-NPC-2) | chạm / chuột | E | không — luật ưu tiên E | **đã làm** |
| Nút "Cách chơi" trên biển trò (R-GIAO-2) | chạm | E | không | **đã làm** |
| Nút vào trò từ vựng (cá / ngọc…, R-TRO-1) | chạm | E | không | **đã làm** |
| Ngồi / Vào bàn / cổng / cửa | E (đã có) | E theo luật gần nhất | trước: Ngồi luôn thắng cổng | **đã làm** (gần nhất) |
| Đóng bảng: túi đồ, biểu cảm, bản đồ lớn, sổ nhiệm vụ, hướng dẫn, thoại, chat, cửa hàng, kho, ao, thùng, sách mẫu, Đổi quà, lớp học, thẻ / Sổ từ, trò 2D | nút ✕ | Esc | không | **đã có** (chuỗi `back` trong `main.ts` + bảng tự bắt) |
| Hộp thoại NPC: qua trang | chạm | Space / E | E ngoài thoại = nút nổi; đang thoại E không tới nút nổi → không xung đột | để **V-315** (`dialogBox.ts`) |
| Hộp thoại NPC: chọn lựa chọn | chạm | 1 / 2 / 3 … | số = bong bóng từ (R-DIEU-9) — đang thoại bong bóng ẩn → không xung đột | để **V-315** |
| Hộp hỏi xác nhận (mua, Đổi quà, Dừng buổi học, bán măng) | chạm | Enter / Esc | không | **đã có** (doiQua, sachMau, mang, buoiGiang) |
| Chuyển tab trong bảng (lớp học, Sổ từ) | chạm | Q / E | trang trí không mở cùng lúc | **đã có** (`phimLop`, `phimLuoi`) |
| Tab túi đồ / cửa hàng (nếu có tab) | chạm | Q / E | không | đề xuất, chưa làm |
| Trò 2D: tạm dừng / thoát | ✕ | Esc | không | **đã có** (`troCanvas` onEsc) |
| Trò 2D: chọn đáp án (câu cá, đưa cá, xâu chuỗi, mò ngọc) | chạm vật bay / kéo thả | 1–4 theo nhãn số trên vật | cần nhãn số trên vật đang bay — giao diện mới | đề xuất, chờ thiết kế |
| Ngũ Tử Kỳ (cờ caro) | chạm ô | mũi tên chọn ô + Enter đặt quân | WASD đang khoá khi ngồi chơi → dùng được | đề xuất |
| Đàn cầm | đã phím (Q W E R T…) | — | E = nốt khi đang chơi | **đã có** |
| Tĩnh toạ C · Chào F · Nhảy Space · Trò chuyện Enter · L sổ nhiệm vụ · N bản đồ · T dắt đi dạo · M H G B J thanh | phím | — | — | **đã có** |
| Nút "Trang trí" (Nhà của ta) | chạm | đề xuất V (trống) | không | đề xuất |
| Nút "Cửa hàng" / "Kho" nông trại, gia viên | chạm | đề xuất K (kho) / U (cửa hàng) | không | đề xuất |
| Thẻ con vật: Vuốt / Cho ăn (R-NONG) | E (Vuốt) / chạm | — | — | đã có một phần |
| Chạm nhà chính để vào (R-NHA-1) | chạm mái / tường | E khi trong vòng cửa | trùng nút cổng → đã là E | đã có (vòng cửa) |
| Chạm luống / con vật / vật có bong bóng | chạm cảnh | số (bong bóng) / E | — | đã có |

Các mục "đề xuất" để việc sau (cần giao diện / nhãn mới hoặc người dùng chọn phím).
