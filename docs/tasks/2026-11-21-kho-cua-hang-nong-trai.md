# Kho nông trại + Cửa hàng nông trại (V-20261120-131)

Trạng thái: **xong** (chờ thử máy). Thiết kế `design/CHANGELOG.md` 2026-11-21.1, mẫu `design/concept/kho-cua-hang-nong-trai/{kho,cua-hang}.png`.

## Phạm vi (người dùng chốt, kiểu 摩尔牧场)

- Map `nong-trai`: mép phải 2 nút **Cửa hàng nông trại** (thùng có gà con) + **Kho nông trại** (giỏ tre).
- Cửa hàng: gà trắng 20 · gà nâu 25 · bò con 60 · cá giống 8 · thức ăn cá 3; cá giống + thức ăn cá **chuyển khỏi** cửa hàng gia viên.
  Mua vật nuôi → Kho (chưa thả); thức ăn cá → kho như cũ.
- Kho: thanh đáy, 3 tab Tất cả · Gia cầm · Cá, ô số > 0, mũi tên lật, nút X. Chạm con → thả: gà vào sân, bò vào chuồng, cá giống vào ao.

## Quyết định (không hỏi — phương án an toàn, đơn giản)

- Sức chứa: sân gà **8**, chuồng bò **2**, ao **18** (luật cũ). Đầy → báo, giữ trong kho.
- Sản lượng: **1 trứng / gà**, **1 sữa / bò** (4 gà sẵn có → 4 trứng thay 3 cũ).
- Cá giống là một loại; thả → loại cá đang **ít con nhất** trong ao (bằng nhau diếc → chép → vàng) — tất định, test được hai phía.
- Mua = 1 cái mỗi lần chạm "Mua" (mẫu không có hộp × 1 / × 5 / × 10); thiếu tiền → báo "Còn thiếu n Văn tiền".
- Dữ liệu: `NongState` thêm `ga` (màu từng con theo thứ tự), `bo`, `nuoi` (kho vật nuôi); bản lưu cũ → 4 gà + 1 bò. `nongAct` thêm `tha`.
- Kho mở vẫn hiện 2 nút (như mẫu); ẩn khi bảng ao / cửa hàng mở.

## Nhiệm vụ

1. [x] `tool/cat_kho_nong_trai.py` cắt đồ hoạ từ 2 ảnh mẫu → `design/icons/kho-nong-trai/` + `web/src/ui/khoNong/*.webp`.
2. [x] Luật TS `zones/nong.ts` (+ `zones/khoNong.ts` chữ / số), test; bỏ thẻ cá khỏi `zones/cuaHang.ts` / `ui/cuaHangPanel.ts`.
3. [x] UI `ui/khoNongPanel.ts`, `ui/cuaHangNongPanel.ts`, `ui/khoNongButtons.ts`, `ui/khoNong.css` (đơn vị `--u` = 1 px ảnh mẫu, 9-slice).
4. [x] 3D: `scene/gaBay.ts` bầy đổi số / màu lúc chạy (dựng sẵn 8 chỗ), bò con thứ 2 (`scene/nongTrai.ts`).
5. [x] Ghép `web/src/nongTrai.ts` (+ `balance` ở `main.ts`).
6. [x] Dart `nong.dart`, `progress_store.dart` (`tha`), test `test/rules/nong_test.dart`; `docs/bridge.md`.
7. [x] Sổ `NONG.md`: R-NONG-2/4/9/10/11 sửa, R-NONG-12/13 mới (chưa chép online — phiên chính chép).
8. [x] Ảnh `design/screens/{KhoNongTrai,CuaHangNongTrai}-{ngang,doc}.png`, `KhoNongTrai-so-mau.png`.
