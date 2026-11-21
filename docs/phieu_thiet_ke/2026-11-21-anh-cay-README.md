# Rau củ model Tripo — 8 loại cây chín (V-20261121-179)

Mục tiêu: rau củ trong vườn đẹp như `design/concept/gia-vien-moi/san-nha.png` (đất sét mềm, nhiều lá tròn). Cây chín = model Tripo

> Ghi chú 2026-11-22: ảnh cây làm theo quy ước cũ (`-trai` = nhìn từ tây, mũi vật chỉ sang phải; nạp Tripo chéo). Quy ước mới: `-trai` = bên trái của chính vật; không đổi tên ảnh cây.
(cây + gốc đất tròn nhỏ); cây đang lớn = cùng model thu nhỏ, mầm vẽ bằng code. Mỗi phiếu 4 góc cho Tripo (trước / trái / sau; phải = lật trái) + `so-co` để duyệt tỉ lệ.

## Thứ tự làm
1. `cai` (Cải ngọt 0,35 m) · 2. `cu-cai` (0,35 m) · 3. `bi` (Bí đỏ 0,5 m) · 4. `dua` (Dưa hấu 0,4 m) ·
5. `ngo` (Ngô 1,6 m) · 6. `lua` (Lúa 0,9 m) · 7. `cuc` (Hoa cúc 0,5 m) · 8. `tra` (Trà 0,8 m).
Làm cải trước, duyệt phong cách rồi mới làm 7 loại còn lại.

## Bước 1 — Ảnh (Claude Desktop, mỗi phiếu một lệnh riêng)
- "làm ảnh Gemini phiếu 2026-11-21-anh-cay-cai"
- "làm ảnh Gemini phiếu 2026-11-21-anh-cay-cu-cai" · `…-bi` · `…-dua` · `…-ngo` · `…-lua` · `…-cuc` · `…-tra`
Duyệt ảnh `so-co` (tỉ lệ với em bé), rồi chốt (`phai=lat-trai`).

## Bước 2 — Tripo (người dùng)
Slot: Front `cay-<id>-truoc` · Back `cay-<id>-sau` · Left `cay-<id>-phai` · Right `cay-<id>-trai`.
Cài đặt: **H3.1, 2K, Triangle, ~8000 mặt** (nhiều cây cùng lúc trên luống), **không Rig**.
Xuất `C:\ai3d\tripo\cay-<id>-lowpoly.glb`.

## Bước 3
Báo phiên VS Code: "cây <id> xong Tripo" → chạy `tripo.sh` + lắp vào `web/src/zones/vuon.ts` (CROPS: `cai`, `cu-cai`, `ngo`, `lua`, `bi`, `cuc`, `dua`, `tra`).
