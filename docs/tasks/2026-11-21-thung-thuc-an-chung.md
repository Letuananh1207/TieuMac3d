# V-20261121-145 — Thùng thức ăn chung + thời gian no từng con

Người dùng duyệt 2026-11-21 (tư liệu `docs/tham_khao/moly/nong-truong.md` — "Máng ăn chung", "Tra cứu internet", "Đề xuất").

## Chốt cách làm (chọn an toàn, đơn giản cho trẻ em)

- **Thời gian no N = 12 giờ** (mỗi con 2 phần / ngày). 8 giờ làm ao 18 con ăn 54 gói / ngày (162 Văn) — quá nặng; 12 giờ: cá giống
  diếc lớn trong lần no đầu (10 giờ), chép / vàng cần 1 phần.
- Trứng / sữa: mỗi gà / bò con **no đủ 24 giờ** (cộng dồn, đói không tính) → 1 trứng / 1 sữa chờ nhặt (tối đa 1 cái chờ mỗi con).
- Cá lớn: diếc 10 · chép 16 · vàng 24 giờ no (cộng dồn).
- Con hết no tự ăn 1 phần đúng món từ thùng; thùng hết → Đói (ngừng tiến độ, không chết). Con mới thả / bản lưu cũ = vừa no.
  Bản cũ: chuồng đã cho ăn còn chờ (`gaFed` / `boFed` ≥ 0) → mỗi con có sẵn 1 trứng / sữa (giữ công đã cho ăn); cá cũ giữ tiến
  độ = thời gian đã ở ao (tối đa thời gian lớn).
- Tính theo giờ thật: lõi `settle(s, now)` (TS + Dart) — mọi thao tác + `getNong` tính lại tới lúc đó.
- Bỏ "Rắc thóc" / "Cho cỏ" / thanh đói ao (`feed`, `food`, `foodAt`, `gaFed`, `boFed`); thao tác mới `do` (đổ vào thùng).
- Thóc = Lúa trong kho vườn (nguồn "Thu ở vườn"); Cỏ khô, Thức ăn cá = kho nông trại.

## Việc

1. Sổ luật `NONG.md`: R-NONG-2/4/9/10/11/13 sửa, thêm **R-NONG-14** (thùng thức ăn) + **R-NONG-15** (no / đói, thẻ con).
2. Lõi TS `zones/nong.ts` + Dart `journey/nong.dart` (+ test hai phía cùng ví dụ sổ); `progress_store.dart`, `nong_event.dart`,
   ví thử `walletRules.ts`; `docs/bridge.md`.
3. Cảnh: `spec.farm.feeder` (mặc định `null`), `scene/thungThucAn.ts` (thùng gỗ 3 ngăn low-poly, đầy / vơi theo thùng),
   `design/scene/nong-trai.json` đặt ở (−7; −3,6) cạnh lối đất, trước sân gà.
4. HUD: bảng kệ `ui/thungThucAnPanel.ts` (khung bảng chung + sạp / thẻ Cửa hàng nông trại dùng lại), chọn số lượng ‹ n ›;
   nút nổi "Thùng thức ăn"; thẻ con (`ui/theCon.ts` — một kiểu cho cá trong bảng ao + gà / bò trong cảnh).
5. Kiểm + ảnh `design/screens/ThungThucAn-*.png`.

## Trạng thái
- [x] 1 · [x] 2 · [x] 3 · [x] 4 · [x] 5 — xong 2026-11-21 (chưa chép luật online — phiên chính chép). Ảnh `design/screens/ThungThucAn-*.png`.
