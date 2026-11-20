# Kế hoạch: Nông trại thành map riêng, vào bằng vòng sáng ở sân nhà (V-20261121-137)

- Yêu cầu (người dùng 2026-11-21): "tôi không muốn bước qua nông trại bằng cầu mà muốn load như map mới qua vòng tròn sáng".
- Bố cục đảo nông trại giữ như đã duyệt (`design/concept/dao-nong-trai/tren.png` phần đảo phải, V-128) — chỉ dời về quanh gốc.
- Loại: cảnh mới (`nong-trai`) + đổi bố cục Nhà của ta · Cỡ: vừa · Trạng thái: xong (chờ gộp, chờ chép luật online)

## Phạm vi
- Đặc tả: `design/scene/nong-trai.json` (mới), `design/scene/nha-ta.json` (bỏ cầu, đảo nông trại, khối `farm`).
- Cơ chế sang cảnh: cổng có nhãn `via: nut` như vòng "Khởi Nguyên Trấn" ở Bến mây (vòng sáng + chữ nổi + nút nổi → màn tải → cảnh mới,
  đứng ở `arrive` của cổng ngược). Không đổi cầu nối Flutter (cảnh không được Flutter lưu — chỉ URL `?vung=`).
- Không đổi luật chơi nông trại / dữ liệu (`getNong`, `nongAct`, ví thử).

## Nhiệm vụ
1. **Cảnh `nong-trai`**: một đảo r 15,5 tâm (0; 0) — chuồng gà (−5; −7,5), chuồng bò (6,5; −5), ao cá (−1; 6) (dời −37,5 / +3 từ V-128);
   giàn bầu bí theo khối `farm` sang đảo (8; 1 … 4) trên lối đất N–S; lối đất từ vòng "Về nhà" (−12; −1,5) vào giữa đảo; trời / đèn /
   mây như nhà; `site.name` "Nhà của ta" (như gian trong), `loadName` + khu "Nông trại"; không vùng đặt đồ.
2. **Nhà của ta**: bỏ cầu, lối đất ra cầu (giữ đoạn ngắn tới vòng), đảo đông, khối `farm`, khu "Nông trại"; vùng đặt đồ chỉ đảo nhà (đồ cũ
   trên đảo nông trại tự dời — `settleScene`, R-NHA-3); vòng sáng "Nông trại" (12; −8) cạnh đông sân, nút "Vào Nông trại".
3. **Code**: `HOME_FARM` + `isHomeScene` gồm nông trại (nút Về nhà mờ, bản đồ "đang ở Nhà của ta"); nút cổng tới nông trại "Vào …";
   `NongTrai` chạy cả khi cảnh không có nông trại 3D (ở sân nhà: chỉ móc cửa hàng / nhổ cỏ → cỏ khô); ở nông trại: HUD vườn rỗng
   (`emptyGarden` — tấm báo, chữ nổi, cửa hàng gia viên) để nút nổi / câu / bảng ao chạy như cũ.
4. **Luật** NHA (1/3/5/7), NONG-1, BANDO-2, HANH-4/7 — file nhóm (không chép online).
5. **Test**: sửa test đọc `farm` của `nha-ta.json` → `nong-trai.json`; cổng hai chiều nhà ↔ nông trại; đi 8 hướng trên đảo; đồ cũ tự dời.
6. **Ảnh** `design/screens/Canh-map-nong-trai-{nha,vao,tren}.png`.

## Quyết định ghi lại
- Giàn bầu bí (thuộc khối `farm`) sang nông trại cùng các công trình khác — tách riêng phải làm khối `farm` thành từng phần tuỳ chọn.
- Nông trại không có nơi riêng trên bản đồ thế giới (thuộc Nhà của ta, như gian trong).
