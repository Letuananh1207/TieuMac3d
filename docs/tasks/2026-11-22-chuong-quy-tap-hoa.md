# Chưởng quỹ Tạp hoá (V-20261122-253)
- Yêu cầu: "Tạp hoá ở Khởi Nguyên Trấn chưa có người bán. Thêm NPC ông chưởng quỹ trung niên đứng sau quầy; bấm
  'Nói chuyện' với ông → lời chào + nút mở cửa hàng Văn tiền. Model chưa có (V-252) → thế bằng khối như Tô đại nương."
- Loại: thêm + sửa hành vi (cách mở Tạp hoá) · Cỡ: vừa · Trạng thái: xong (chờ thử máy)

## Hiện nay mở Tạp hoá thế nào
- R-TIEN-6: đứng cách **cửa** tiệm (`zones/shop.ts` `shopDoor` — giữa mặt tiền, (−8; 30)) dưới 2,5 m **hoặc** đứng trong
  tiệm (`roomId === 'tap-hoa'`) → nút nổi "Vào tiệm" (`ui/shopButton.ts`, DOM `#shop` / `#shopBtn` trong `index.html`,
  hình `vao-tiem`); bấm → `walletRoom.ts` `openShop()` (có Flutter: `bridge.openShop(SHOP_ITEMS)` → `shop_screen.dart`;
  không Flutter: `ui/shopPanel.ts` + ví thử R-TIEN-7). Sổ ghi "Chưa có chủ tiệm NPC (để sau khi có model)".
- Nút "Vào tiệm" **không** nằm trong luật "một nút gần hơn" của R-NPC-2 (chỉ có test `nutCongTran.test.ts` chứng minh
  Tiểu Mặc ở xa). Đặt NPC trong tiệm mà giữ nút → trong tiệm sẽ hiện **cùng lúc** "Vào tiệm" và "Nói chuyện".

## Đề xuất
- **Mã** `chuong-quy` (trùng mã phiếu concept `2026-11-22-concept-npc-cua-hang.md`, V-252 — model sau này
  `design/models/chuong-quy.glb` thay khối không cần đổi code).
- **Tên** "Phúc đại thúc" (danh xưng trung niên "… đại thúc" + tên riêng — R-NPC-11; Phúc = may mắn, hợp tiệm buôn).
  Xưng "ta". Cách gọi người chơi: xem điểm cần quyết 2.
- **Vị trí**: sau quầy, giữa quầy và kệ. Quầy `cua_hang.ts` ở z nhà −1 (sâu 0,7), kệ z nhà −2,55 (sâu 0,5) → khe
  −1,35 … −2,3; NPC ở z nhà **−1,8**, x nhà 0 → **thế giới (−12,8; 30), `rotY` 90** (nhìn đông ra cửa, cùng hướng nhà).
  Đứng trước quầy (≈ (−11,3; 30)) cách 1,5 m → "Nói chuyện"; đứng ở cửa (−8; 30) cách 4,8 m → không nút.
- **Thế khối** (R-NPC-1): thêm `chuong-quy` vào `NPC_IDS` + `GAME_NPC_IDS`, màu `BLOCK_NPC_COLORS` theo concept B
  (áo nâu vàng, viền nâu sẫm, tóc đen): `{ robe: '#9a7440', trim: '#4f3b28', hair: '#2a2420', jade: '#c9a24a' }`.
  +2 draw call (1 khối gộp + đĩa bóng), ẩn từ 35 m.
- **Thoại** (`zones/dialogs.ts`, mẫu Tô đại nương): câu chào "{Goi} vào xem hàng à? Tiệm ta có đủ đồ bày nhà: cây cảnh,
  đèn lồng, tranh chữ, bàn trà…" → lựa chọn **"Cho xem hàng"** (`action: 'tap-hoa'` → đóng thoại, mở Tạp hoá) ·
  "Tiệm bán những gì?" (câu phụ: đồ trang trí mua ở đây, về Nhà của ta để đặt; hạt giống / phân bón ở cửa hàng gia viên —
  R-VUON-9/14) · "Tạm biệt".
- **Giao diện**: **không cần thiết kế mới** — dùng lại nút "Nói chuyện" + khung thoại (R-NPC-2), màn Tạp hoá Flutter /
  HTML giữ nguyên. Khung thoại chưa có ảnh mặt → không ảnh (như Tô đại nương — `npcFace.test.ts` bộ `waiting`).
- **Bản đồ lớn**: thẻ khu tự lấy tên NPC từ thoại (`mapHover.ts`) → thẻ Tạp hoá sẽ có "Phúc đại thúc" — chỉ cần kiểm.

## Phạm vi
**Sẽ sửa**
- `design/scene/scene.json` — thêm `npcs[]` `{ id: 'chuong-quy', x: -12.8, z: 30, rotY: 90 }` (việc thiết kế: đặt NPC,
  miễn concept — làm theo `/canh`, hoặc người dùng cho phiên code làm thay theo skill `/canh` rồi duyệt).
- `web/src/scene/spec.ts` — `NPC_IDS`, `GAME_NPC_IDS` thêm `chuong-quy`.
- `web/src/player/npc.ts` — `BLOCK_NPC_COLORS['chuong-quy']`.
- `web/src/scene/kien_truc/cua_hang.ts` — xuất `CUA_HANG_OWNER = { x: 0, z: -1.8 }` (chỗ chủ tiệm, như `TIEM_MAY_OWNER`)
  cho test khớp đặc tả.
- `web/src/zones/dialogs.ts` — hội thoại `chuong-quy`; `DialogChoice.action` thêm `'tap-hoa'`.
- `web/src/walletRoom.ts` — `handles(c)` / `act(c)` (như `sachMauGhep.ts`), `openShop()` gọi từ thoại; bỏ (hoặc giữ —
  điểm 1) `ShopButton`.
- `web/src/main.ts` — 1 dòng ở chỗ `afterSay` (cạnh dòng `sachMau.handles`): `walletRoom.handles(c)` → `walletRoom.act(c)`.
- Nếu bỏ nút (điểm 1): xoá `web/src/ui/shopButton.ts`, DOM `#shop`/`#shopBtn` (`web/index.html`), CSS `#shop` trong
  `web/src/style.css`, `shopButtonShown` + `SHOP_RANGE` (`zones/shop.ts` — giữ `SHOP_ID`, `shopDoor` cho bản đồ),
  test tương ứng trong `zones/shop.test.ts`, `nutCongTran.test.ts` (ca R-TIEN-6). Hình `vao-tiem` trong `design/icons/`
  để nguyên (design chỉ đọc) — ghi chú "không còn dùng".
- `web/src/ui/npcFace.test.ts` — thêm `chuong-quy` vào bộ `waiting`.
- Sổ: `docs/testing/quy_tac/TIEN.md` (R-TIEN-6), `NPC.md` (R-NPC-1, có thể R-NPC-11).
- Mới: `web/src/tapHoa.test.ts` (mẫu `tiemMay.test.ts`).

**Cần kiểm tra**
- `web/src/zones/mapHover.ts` / `areaMap.ts` (thẻ khu Tạp hoá thêm tên NPC; dấu Tạp hoá vẫn vẽ ở `shopDoor`).
- `web/src/chat/npcChatter.ts`, `townNpcs.ts` (NPC mới không cần nói kênh chung — chỉ chắc không vỡ).
- `scripts/check-scene.mjs` (NPC trong nhà, không đè va chạm quầy / kệ — vòng 0,45 m vừa khe 0,95 m).
- `walletRoom.ts` `update` (bỏ nút thì `this.shop` hết; `opening` / `shopOpen` vẫn giữ cho ví chờ R-TIEN-5).
- Flutter: `openShop` qua cầu nối **không đổi** — `app/lib/scene/shop_event.dart`, `shop_screen.dart` không sửa.

**Không đụng**: cầu nối `docs/bridge.md` (vẫn `openShop`), giá / danh mục (R-TIEN-4), cửa hàng gia viên, Tiệm May,
`app/lib/`, model (V-252 — khi có `chuong-quy.glb` thì `/tai-nguyen` đặt file, bỏ khỏi `GAME_NPC_IDS` nếu muốn).

## Luật sẽ đổi (sửa sổ trước → `/dong-bo-quy-tac` do phiên chính chép một lượt)
- **R-TIEN-6** (câu mới): "**Mở Tạp hoá**: tiệm **Tạp hoá** (cờ dọc "Tạp hoá") ở Khởi Nguyên Trấn, vào được; sau quầy có
  **chưởng quỹ Phúc đại thúc** (mã `chuong-quy`, trung niên, xưng "ta" — R-NPC-11; chưa có model → thế khối áo nâu vàng —
  R-NPC-1) đứng nhìn ra cửa, nói chuyện được từ trước quầy (R-NPC-2). Chọn **"Cho xem hàng"** → khung thoại đóng, mở Tạp
  hoá (R-TIEN-4). **Không có Flutter → Tạp hoá bản web** (cùng thiết kế, ví thử — R-TIEN-7); "Đóng" / Esc → về đứng trước
  quầy. **Không còn nút nổi "Vào tiệm"**." Ví dụ: "Phúc đại thúc ở (−12,8; 30) nhìn 90°; đứng trước quầy (−11,3; 30) cách
  1,5 → "Nói chuyện" → "… vào xem hàng à? …"; chọn "Cho xem hàng" → màn Tạp hoá; "Đóng" → về trước quầy. Đứng ở cửa
  (−8; 30) → không nút nào. `npm run dev`: như trên, mở Tạp hoá HTML."
  (Nếu điểm 1 chọn giữ nút: thay câu cuối bằng "Nút 'Vào tiệm' chỉ hiện **ngoài** cửa (cách cửa < 2,5 m, không đứng trên
  sàn tiệm); trong tiệm chỉ có 'Nói chuyện'.")
- **R-NPC-1**: danh sách NPC trò chơi thế khối thêm "chưởng quỹ Phúc đại thúc `chuong-quy` Tạp hoá — R-TIEN-6, áo nâu vàng".
- **R-NPC-11** (chỉ khi điểm 2 chọn A): thêm ngoại lệ "**chủ tiệm** (chưởng quỹ Tạp hoá) gọi khách theo giới
  ("công tử" / "tiểu thư" — `{goi}`) dù là trung niên"; ví dụ "Phúc đại thúc: 'Công tử vào xem hàng à?' / nữ: 'Tiểu thư …'".

## Giả định / cần quyết định
1. **Nút "Vào tiệm" ngoài cửa** — *đề xuất: bỏ hẳn*, chỉ mở qua chưởng quỹ (giống Tiệm May; tránh hai nút cùng lúc
   trong tiệm). Khác: giữ nút nhưng chỉ ngoài cửa (lối tắt, thêm một nhánh luật + test).
2. **Chưởng quỹ gọi người chơi** — *đề xuất A: "{Goi}" (công tử / tiểu thư)* — đúng giọng chưởng quỹ mời khách, dùng
   xưng hô V-251; cần thêm ngoại lệ R-NPC-11. B: "cháu" như Tô đại nương, không đổi R-NPC-11.
3. **Tên** — *đề xuất "Phúc đại thúc"*; khác: "Lão Phúc" (nghe già hơn tuổi trung niên), hoặc người dùng đặt tên.

## Nhiệm vụ
- [x] 0. Sổ luật: sửa R-TIEN-6, R-NPC-1 (+ R-NPC-11 nếu 2A) trong `docs/testing/quy_tac/{TIEN,NPC}.md` (trạng thái
  `chờ`) — phiên chính chạy `/dong-bo-quy-tac` sau khi gộp. Xong khi `dart tool/rule_trace.dart --pending` liệt kê đúng mã.
- [x] 1. Đặc tả cảnh: `npcs[]` thêm `chuong-quy` (−12,8; 30) `rotY` 90 trong `design/scene/scene.json` (vai thiết kế `/canh`;
  `npm run scene:check` đạt). Xong khi Canvas 3D thấy khối đứng sau quầy Tạp hoá.
- [x] 2. Dữ liệu NPC: `spec.ts` `NPC_IDS` + `GAME_NPC_IDS`; `npc.ts` `BLOCK_NPC_COLORS`; `cua_hang.ts` `CUA_HANG_OWNER`
  (lớp `scene/`, `player/`). Test: `npcBlock.test.ts` (khối dựng được, 2 draw call), `npcFace.test.ts` `waiting`.
- [x] 3. Thoại: hội thoại `chuong-quy` + `action: 'tap-hoa'` trong `zones/dialogs.ts` (lớp `zones/`). Chuỗi mới: tên
  "Phúc đại thúc", câu chào, "Cho xem hàng", "Tiệm bán những gì?", câu phụ. Test: `checkDialog` không lỗi; xưng hô
  `xungHo.test.ts` (không "thiếu hiệp", không "khách quan"; 2A: có `{Goi}`).
- [x] 4. Ghép: `walletRoom.ts` `handles` / `act` → `openShop()`; `main.ts` 1 dòng `afterSay`; bỏ nút "Vào tiệm" (điểm 1) —
  `ui/shopButton.ts`, `#shop` DOM + CSS, `shopButtonShown` / `SHOP_RANGE`, test cũ. Xong khi `npm run dev`: vào tiệm →
  "Nói chuyện" → "Cho xem hàng" → Tạp hoá HTML; Đóng / Esc → về trước quầy, đi lại được.
- [x] 5. Test mới `web/src/tapHoa.test.ts` (R-TIEN-6, R-NPC-1): NPC trong đặc tả khớp `CUA_HANG_OWNER` sau xoay nhà;
  không nằm trong hộp va chạm quầy / kệ; điểm trước quầy đi tới được và cách NPC < `NPC_TALK_DIST`; cửa (−8; 30) cách
  ≥ `NPC_TALK_DIST`; thoại có lựa chọn `action: 'tap-hoa'`; tên không có chữ Hán (R-HUD-4).
- [x] 6. Build + bản đồ: `npm run build`; kiểm thẻ khu Tạp hoá trên bản đồ lớn có "Phúc đại thúc"; ghi dòng Bản đồ tính
  năng (skill lead) mục Văn tiền / NPC thêm `chuong-quy`.

## Kiểm tra cuối
dart tool/check.dart --changed · cd web && npx tsc --noEmit && npm test && npm run build (PowerShell) · cd app && flutter
analyze · dart tool/rule_trace.dart · thử máy: vào Tạp hoá, nói chuyện, mở / đóng cửa hàng (app + trình duyệt).

## Người dùng duyệt (2026-11-22)
- Bỏ hẳn nút "Vào tiệm" — chỉ mở Tạp hoá qua chưởng quỹ.
- Gọi người chơi "công tử" / "tiểu thư" qua `{Goi}` (ngoại lệ chủ tiệm ở R-NPC-11).
- Tên: Phúc đại thúc.
- Duyệt kế hoạch, làm luôn.
