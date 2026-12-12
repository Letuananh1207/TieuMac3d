# Phiếu concept: Thung Trúc — học đường tre của Lão Trúc (V-353)

- Trạng thái: **bỏ (V-360)** — Lão Trúc dạy ở gian bên Học Đường, Thung Trúc bỏ (2026-12-12). Trước đó: chờ làm ảnh (soạn 2026-12-06). Chưa chốt thì **chưa** sửa `design/scene/rung-truc.json` / code (quyết định 0006).
- Làm: Claude Desktop ('làm ảnh Gemini phiếu 2026-12-06-concept-hoc-duong-tre') — một tab Gemini, lần lượt 3 ảnh.
- Nơi lưu khi chốt: `design/concept/hoc-duong-tre/` — `a-thu-duong-tre.png`, `b-dinh-giang-ben-suoi.png`, `c-lop-san-tre.png` (nháp `C:/ai3d/gemini/ra/hoc-duong-tre/`).
- Hồ sơ: `docs/tham_khao/rung-truc.md` (quy chế "kiến trúc thấp nhất hành trình", màu, sai thường gặp), `docs/tham_khao/kien-truc-chuan.md`,
  `docs/tham_khao/cong-trinh-noi-bat.md`. Liên quan: R-VONG-1/5 (vòng học, thầy vùng), R-HUD-4 (không chữ trên biển / bảng), kế hoạch
  `docs/tasks/2026-12-06-vong-hoc-thung-truc.md`, phiếu nhân vật `2026-12-06-nhan-vat-thay-thung-truc.md`.

## Yêu cầu (người dùng 2026-12-06)
Mỗi vùng có **một thầy + một kiến trúc dạy học**. Thung Trúc Gió Hát (HSK 1 + HSK 2) có thầy **Lão Trúc**; người dùng chọn **dựng học đường tre
mới**, **không** dùng Vọng Trúc Đình. Công trình cần: chỗ thầy **đứng giảng** + **bảng giảng**, chỗ người chơi **ngồi / đứng nghe**, đọc được là "nơi học"
ngay từ xa — nhưng vẫn **mộc, thấp**, đúng chất vùng đầu hành trình (không lấn Học Đường ở trấn, không cột son ngói lưu ly).

## Quy tắc phong cách (chung)
- Cùng thế giới Học Xá 3D: low-poly đất sét mềm, màu phẳng mờ, bóng nướng nhẹ ở chân, không bóng đổ thật (quyết định 0005). Neo bằng ảnh đã duyệt
  `design/concept/thung-truc-gio-hat/cong-trinh.png` và `design/concept/thung-truc-gio-hat/vao.png`.
- Bảng màu (hồ sơ rừng trúc): thân trúc `#7D9A4A` / tối `#4F7A35`, trúc già ngả vàng `#9AA86A`, tre khô làm cột / vách `#C9B27A`, mái tranh `#B49A6A`
  hoặc ngói xám `#4F5A63`, đá lối `#9A968C`, sương lục nhạt `#D9E3D6`, nắng sớm `#FFE8B8`. Không cột son, không ngói vàng / lưu ly, không hiện đại.
- **Không chữ, không chữ Hán, không số** ở biển, hoành phi, bảng giảng, câu đối (R-HUD-4). Bảng giảng **trống** (gỗ / giấy / thẻ trúc trơn).
- Có **Tiểu Mặc** (bé chibi áo lam nhạt, búi tóc đen, ≈ 2,1 m trong cảnh) làm thước; dựng được bằng khối (hộp, trụ, nón, tấm); không chi tiết < 8 cm.
- Có **thầy** đứng ở chỗ giảng (dáng nhỏ: ông đồ ẩn sĩ áo trắng xanh lục nhạt, râu bạc, tay quạt lông) — không cần chi tiết mặt.
- Bối cảnh: thung trúc sương sớm, trúc cao 12–18 m vây quanh, suối nhỏ, lối đá phiến.

## Ba hướng

### A — Thư đường tre (khuyên dùng)
- **Mô tả:** nhà ba gian dựng toàn tre (cột tre đốt, xà tre, vách phên tre đan) trên nền đá thấp 2 bậc; mái tranh dày hai mái, đầu hồi lộ khung tre; **mặt
  trước mở hẳn** (không vách) như lớp học ngoài trời; hiên rộng; hai bên cửa treo **mành trúc** cuộn lên; đèn lồng giấy trơn treo mép mái.
- **Công năng:** gian giữa phía sau là **bục giảng thấp** (0,3 m) + **bảng giảng** = tấm phên / bảng gỗ trơn treo vách sau, cạnh đó **giá treo thẻ trúc**
  (trơn); trước bục 2–3 hàng **chiếu + bàn thấp** cho người chơi ngồi; sân đá trước nhà cho người đứng nghe.
- **Cỡ ước tính:** nền 11 × 7 m; cột 3 m; nóc ≈ 5,5 m — thấp hơn ngọn trúc rất nhiều (công trình "nằm trong" rừng). Lớn hơn đình lục giác (∅ 6,5) một chút.
- **Dựng:** kiểu `nha-tranh` mở mặt trước + cột tre (trụ có vòng đốt dùng lại từ cây trúc) + bục / bảng / bàn thấp là prop mới. Dễ dựng.

### B — Đình giảng bên suối
- **Mô tả:** đình vuông lớn mái chóp tứ giác tranh, bốn mặt mở, dựng trên **sàn tre nhô ra mặt suối** (một nửa trên bờ, một nửa trên cọc), cầu tre nhỏ dẫn
  vào; quanh sàn là lan can tre thấp.
- **Công năng:** thầy giảng ở mép sàn phía bờ, sau lưng là **bình phong tre** dựng đứng (mặt trống); người chơi ngồi bồ đoàn hình nửa vòng, nghe tiếng suối.
- **Cỡ ước tính:** sàn 9 × 9 m, cột 3,2 m, chóp ≈ 6 m.
- **Dựng:** `dinh` 4 góc cỡ lớn + sàn / cọc / lan can tre mới; cần chỗ có suối (suối hiện có chạy (6; −45) → (15; 40)).
- **Lưu ý:** gần giống đình nên dễ lẫn với Vọng Trúc Đình — người dùng đã bảo không dùng đình cũ; chỉ chọn nếu muốn "nghe giảng bên suối".

### C — Lớp sân tre (học đường lộ thiên có cổng)
- **Mô tả:** khoảnh sân lát đá phiến tròn giữa rừng, vây bằng **hàng rào tre thấp**, vào qua **cổng tre** mái tranh nhỏ; trong sân một **mái che nhỏ** cho thầy
  (hai cột tre + mái tranh dốc một bên) che bục + bảng; người chơi ngồi chiếu dưới tán trúc, xung quanh các **giá thẻ trúc** và chậu mực đá.
- **Cỡ ước tính:** sân ∅ 14 m; mái che 4 × 3 m, cao 3,5 m; cổng cao 3,2 m.
- **Dựng:** khối nhỏ, nhiều vật rời; ít "công trình" nhất, nhìn xa kém nổi.

## Vị trí đề xuất (hệ toạ độ cảnh — đối chiếu `design/scene/rung-truc.json`: lối chính x = 0 từ cổng trấn (0; 34) đi nam, nhánh đông z = 4 tới x 60,
Trúc Lư (−35; 24,5), Vọng Trúc Đình (−31; −30), thầy tạm (4,2; 29))
Chưa soát hết cây / đá / sàn mạt chược / trò — **cần `cd web && npm run scene:check` và xem Canvas 3D khi chốt**:
1. **Vị trí 1 (khuyên dùng): đông lối chính, quanh (13; 20)**, mặt nhà quay về tây ra lối — người chơi vừa từ cổng trấn vào đã thấy; thay chỗ đứng tạm của thầy.
2. **Vị trí 2: tây lối chính, quanh (−14; −8)**, mặt quay về đông — giữa vùng, gần nhánh tây z = 4.
Nếu va cây / lối, lùi ra ngoài thêm 3–4 m; giữ thấy được từ lối chính.

## Ảnh
1. `a-thu-duong-tre` — **A (khuyên dùng)**.
2. `b-dinh-giang-ben-suoi` — **B**.
3. `c-lop-san-tre` — **C**.

## Câu lệnh Gemini

```gemini-cau-hinh
ten: hoc-duong-tre
loai: concept
tham-chieu: design/concept/thung-truc-gio-hat/cong-trinh.png, design/concept/thung-truc-gio-hat/vao.png, design/models/anh/nhan-vat-truoc.png
mau: khong
```

```gemini chung
Concept art for a cozy children's mobile game set in a gentle Chinese fairy-tale bamboo valley, soft low-poly clay 3D exactly like the FIRST and SECOND attached pictures (matte rounded shapes, warm muted colours, soft morning light with light green mist, gentle baked darkening at the foot of objects, no hard cast shadows, no outlines). Keep the same bamboo valley palette: tall green bamboo #7D9A4A with a few older yellowish stems #9AA86A, dry bamboo poles #C9B27A for building, thatched roofs #B49A6A, grey flagstone paths #9A968C, pale green mist #D9E3D6. The THIRD attached picture is the small main child character of the game (chibi child in a pale-blue robe with a black hair bun, about 2 m tall in scene scale): draw exactly this child, 2 or 3 of them, as a size reference, sitting or standing as listening students. Also draw one small standing figure of the TEACHER on the lecturing spot (a kind old hermit scholar in a white and pale-green robe with a long white beard and a feather fan, seen small from far away, not detailed). This is a humble LEARNING place in the forest: it must clearly have a low lecturing platform for the teacher, a teaching board behind him, and a listening area in front for students. The teaching board is EMPTY: plain wood, plain paper or plain bamboo slats. Absolutely NO text, NO letters, NO Chinese characters, NO numbers, NO signs with writing, NO couplets, NO logo, NO watermark anywhere. Rustic and modest: no red pillars, no golden or glazed roof tiles, not a palace, not modern. Tall bamboo stalks rise far above the roof all around. Whole building in view, high three-quarter bird's-eye camera (about 40 degrees from above), the building centred, a bit of surrounding bamboo forest and path visible, 16:9 landscape image.
```

```gemini a-thu-duong-tre
Draw design A, "the Bamboo Study Hall": a three-bay hall built entirely of bamboo (jointed bamboo pillars about 3 m tall, bamboo beams, woven bamboo-mat side and back walls) on a low stone base with two steps, about 11 by 7 m in scene scale. Thick two-slope thatched roof, the bamboo frame visible at the gable ends, ridge about 5.5 m high. The whole front is OPEN like an open-air classroom, with rolled-up bamboo blinds hanging at the top and plain paper lanterns under the eaves. Inside, at the back of the middle bay, a low platform about 0.3 m high where the small teacher figure stands, behind him a large plain wooden teaching board hanging on the back wall and a rack of blank bamboo slips beside it; in front two or three rows of straw mats with low wooden desks where child students sit; a small flagstone yard in front where one child stands listening.
```

```gemini b-dinh-giang-ben-suoi
Draw design B, "the Streamside Lecture Pavilion": a large square open pavilion with a four-sided pointed thatched roof (about 6 m to the tip, pillars about 3.2 m), standing on a bamboo deck about 9 by 9 m that is half on the bank and half over a clear shallow stream on bamboo stilts, a low bamboo railing around the deck and a small bamboo footbridge leading in. On the bank side of the deck the small teacher figure stands in front of a tall plain bamboo folding screen used as the teaching board (blank, no marks); child students sit on round straw cushions in a half circle facing him, the stream flowing under the deck with a few smooth stones.
```

```gemini c-lop-san-tre
Draw design C, "the Bamboo Yard Classroom": a round flagstone yard about 14 m wide in a clearing of the bamboo forest, enclosed by a low woven bamboo fence, entered through a small bamboo gate with a tiny thatched roof (about 3.2 m high). At the back of the yard a small lean-to shelter (two bamboo pillars, one-slope thatched roof, about 4 by 3 m, 3.5 m high) covers a low platform where the small teacher figure stands in front of a plain wooden teaching board; child students sit on straw mats in the yard under the shade of the bamboo, with a few racks of blank bamboo slips and a stone ink basin around.
```

## Người dùng chọn

- Hướng chọn: (để trống — A / B / C)
- Vị trí chọn: (để trống — 1 đông lối (13; 20) / 2 tây lối (−14; −8) / khác: ____ )
- Ghi chú sửa: (để trống)

## Sau khi chốt
Chốt ảnh vào `design/concept/hoc-duong-tre/` → `/canh`: công trình mới trong `design/scene/rung-truc.json` (toạ độ, cỡ, màu; kiểu dựng mới nếu cần) + gắn
`hoc-duong` cho buổi giảng (R-LOP-8 chỉ giảng ở cảnh có học đường) → dời Lão Trúc từ chỗ tạm (4,2; 29) vào bục giảng → mở "Vào lớp" trong
thoại thầy (R-VONG-5; nhiệm vụ 12 kế hoạch V-353).
