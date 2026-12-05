# Phiếu concept: Long Cung — kiến trúc dạy học của Long Vương (V-332)

- Trạng thái: đã chốt (2026-12-05.2, hướng A — `design/concept/long-cung-giang-dien/a-thuy-tinh-giang-dien.png`); vị trí chưa chọn
- Làm: Claude Desktop ('làm ảnh Gemini phiếu 2026-12-05-concept-long-cung-giang-dien') — một tab Gemini, lần lượt 3 ảnh.
- Nơi lưu khi chốt: `design/concept/long-cung-giang-dien/` — `a-thuy-tinh-giang-dien.png`, `b-giang-duong-vo-trai.png`, `c-thu-duong-san-ho.png` (nháp `C:/ai3d/gemini/ra/long-cung-giang-dien/`).
- Quyết định 0006 (công trình mới → ảnh concept trước; chưa chốt thì chưa sửa `design/scene/bong-lai.json` / code).
- Hồ sơ: `docs/tham_khao/long-cung-cong-trinh.md` (quy ước thuỷ phủ, thứ bậc màu, cột rồng), `docs/tham_khao/kien-truc-chuan.md`.
  Liên quan: R-HUD-4 (không chữ Hán trên biển / bảng), phiếu nhân vật `2026-12-05-nhan-vat-long-vuong.md`.

## Yêu cầu (người dùng 2026-12-05)
Mỗi vùng có **một NPC thầy chính + một kiến trúc dạy học** theo giáo trình của cấp vùng. Long Cung (vùng `bong-lai`, HSK 4, giáo trình
《新HSK教程4》) có thầy là **Long Vương** — vua biển uy nghi mà hiền (thần thoại Trung Hoa; không chép phim / hoạt hình nào). Cần một công trình
để Long Vương **đứng giảng** và người chơi **ngồi / đứng nghe** — to hơn một đình trang trí, đọc được là "nơi học" ngay từ xa.

## Quy tắc phong cách (chung)
- Cùng thế giới Học Xá 3D: low-poly đất sét mềm, màu phẳng mờ, bóng nướng nhẹ ở chân (không bóng đổ thật — quyết định 0005). Neo bằng ảnh đã duyệt
  `design/concept/long-cung-cong-trinh/toan-canh.png` và `design/concept/long-cung-cong-trinh/thuy-ta.png` (cùng bảng màu Long Cung).
- Bảng màu thuỷ phủ (hồ sơ): cột san hô `#D9776A`, đá xà cừ kem `#EFE6D2`, mái lam ngọc `#3F8F9A` / lục ngọc `#4FA6A0`, viền kim `#D4A64A`
  (**vàng chỉ ở viền**), minh châu trắng sáng `#FFF6E0`; nước trong xanh, nền cát. Không cung đình loè loẹt, không hiện đại, không chép tạo hình phim.
- **Không chữ, không chữ Hán, không số** ở biển, hoành phi, bảng giảng, đá khắc (R-HUD-4). Bảng giảng để **trống** (mặt đá / ngọc nhẵn) hoặc chỉ
  hoa văn sóng / mây; không khung có chữ.
- Có **Tiểu Mặc** (bé chibi áo lam nhạt, búi tóc đen, cao ≈ 1,8–2,1 m) làm thước. Dựng được bằng khối (hộp, trụ, nón, nửa cầu, vỏ sò); không chi tiết < 8 cm.
- Có **Long Vương** đứng ở chỗ giảng (chỉ một dáng đứng nhỏ, đầu rồng hiền, bào lam ngọc, mũ miện, tay cầm hốt) để thấy chỗ đứng — chi tiết mặt không cần.
- Bối cảnh: đáy biển, tia sáng mặt biển rọi xuống, vài bong bóng, cá nhỏ, không cá mập / thú dữ.

## Ba hướng

### A — Thuỷ Tinh Giảng Điện (khuyên dùng)
- **Mô tả:** điện pha lê trong mờ trên nền xà cừ tròn nâng 3 bậc; mái cong ngói lam ngọc viền kim hai tầng nhẹ (mái thấp hơn thân, không nón nặng),
  chóp minh châu; thân mở bốn mặt giữa **tám cột san hô**; tường chỉ là các vách pha lê mỏng trong suốt ở hai bên và sau (tạo cảm giác "điện thuỷ tinh").
- **Công năng:** phía sau sâu trong điện có **đài giảng** nâng 0,4 m (Long Vương đứng, sau lưng là **bình phong pha lê** làm bảng giảng — mặt trống, ánh
  hoa văn sóng); trước đài là **sàn xà cừ rộng** cho người chơi đứng / ngồi nghe (đệm tròn san hô hoặc bậc ngồi 2 hàng cong); lối vào thẳng từ phía
  trước, bậc rộng.
- **Cỡ ước tính (Tiểu Mặc = 2,1 m trong cảnh):** nền tròn ∅ 12 m; điện vuông 9 × 9 m; cột cao 3,6 m; đỉnh chóp ≈ 7 m — gần bằng Cung Vỏ Sò hạng nhỏ,
  thấp hơn cung chính (chóp 13,5 m) để Cung Vỏ Sò vẫn là công trình lớn nhất.
- **Dựng:** `dinh` vuông cỡ lớn đổi màu + vách khối trong suốt (vật liệu cảnh mềm có alpha) + đài / bệ prop mới. Dễ dựng nhất.

### B — Giảng đường trong vỏ trai khổng lồ hé mở
- **Mô tả:** một **vỏ trai khổng lồ** hé mở nằm nghiêng nhẹ trên nền cát, nắp trên chống lên như mái, bên trong lót xà cừ hồng nhạt ánh ngọc; một **viên
  ngọc trai lớn** trên bệ giữa làm tâm; viền vỏ có hoa văn sóng / vân tròn, hai bên cắm cột san hô nhỏ chống mép.
- **Công năng:** Long Vương đứng trên **đài ngọc trai** ở phần sâu bản lề (nền cao dần); thành trong vỏ là **bảng giảng** — một mảng xà cừ phẳng trống
  hoặc tấm san hô trắng nhẵn; người chơi ngồi / đứng ở **lòng vỏ phía trước** (nền xà cừ lõm nhẹ, bậc ngồi cong theo vỏ); cửa vào là chỗ vỏ hé.
- **Cỡ ước tính:** vỏ rộng 11 m, sâu 9 m, mép nắp trên cao ≈ 5 m, khoảng hé ≈ 2,6 m ở phía cửa; viên ngọc ∅ 1,2 m.
- **Dựng:** nửa cầu dẹt hai nắp (bản lề xoay), gần giống hình Cung Vỏ Sò nhưng **mở ra** và **thấp, rộng**; cần phân biệt rõ với Cung Vỏ Sò (khác
  màu: hồng ngọc – kem; không có tháp xoắn).
- **Lưu ý:** dễ trùng chất "vỏ sò" của cung chính — chỉ chọn nếu người dùng muốn một công trình "kể chuyện" riêng.

### C — Thư đường san hô nhiều tầng có bảng đá
- **Mô tả:** thư đường dựng quanh **cây san hô khổng lồ** như cột trung tâm: ba tầng sàn gỗ san hô vòng quanh thân, tầng dưới rộng (lớp học), tầng giữa
  có **bảng đá** treo, tầng trên là gác mái lam ngọc nhỏ; mái cong nhiều lớp, đèn minh châu treo mép mái; cầu thang xoắn men thân san hô.
- **Công năng:** Long Vương giảng ở **sàn tầng dưới** trước một **bảng đá cẩm thạch lớn** dựng đứng (mặt trống; hoặc có khắc hoa văn sóng, không chữ);
  người chơi ngồi quanh nửa vòng sàn (ghế dài san hô); các tầng trên là trang trí / chỗ cho sách sau này.
- **Cỡ ước tính:** chân tròn ∅ 10 m; cao ≈ 8–9 m (tầng sàn 0 / 3,2 / 6 m); bảng đá 3,6 × 2,4 m.
- **Dựng:** phức tạp nhất (san hô khối nhánh + sàn nhiều tầng + cầu thang) — nên gom vào vài khối lớn; cần cân nhắc fps.

## Vị trí đề xuất trong bản đồ (hệ toạ độ cảnh, đã đối chiếu `design/scene/bong-lai.json` — khu, nhà, NPC, bãi cát)
Cung Vỏ Sò tâm (4; 4) nền r 10; Quảng Trường x −9…10, z 20…38 (Lầu Trống (−10,5; 17), Lầu Chuông (11,5; 17)); Phố San Hô x −14…15, z 39…51; Thuỷ Trại x −35…−17,
z 2…20; Thuỷ Tạ (−27,6; 52,8); Ngọc Các (31,6; 14,4). Đề xuất (chỉ dựa trên khu / nhà / NPC / bãi cát đã liệt kê — **cần `cd web && npm run scene:check` và xem Canvas 3D
khi chốt**, vì chưa soát hết cây / san hô / lối đi):
1. **Vị trí 1 (khuyên dùng): đông Quảng Trường, quanh (19; 31)**, mặt điện quay về tây (trục đường ngự) — nối với Lầu Chuông, cách Ngọc Các 15 m, gần lối
   từ bãi hạc, không đè khu nào có NPC. Cỡ A / B (∅ 12 m) vừa vặn.
2. **Vị trí 2: tây Quảng Trường, quanh (−19; 31)**, mặt quay về đông — đối xứng với 1, nằm giữa Thuỷ Trại (z ≤ 20) và Phố San Hô (z ≥ 39); dùng cho hướng C (cần
   nền rộng hơn, ∅ 10 m + sân).
Nếu cả hai đều va san hô / lối đi khi dựng, lùi ra ngoài trục thêm 3–4 m; vẫn giữ khoảng thấy rõ từ Phố San Hô và từ cung.

## Ảnh
1. `a-thuy-tinh-giang-dien` — **A (khuyên dùng)**.
2. `b-giang-duong-vo-trai` — **B**.
3. `c-thu-duong-san-ho` — **C**.

## Câu lệnh Gemini

```gemini-cau-hinh
ten: long-cung-giang-dien
loai: concept
tham-chieu: design/concept/long-cung-cong-trinh/toan-canh.png, design/concept/long-cung-cong-trinh/thuy-ta.png, design/models/anh/nhan-vat-truoc.png
mau: khong
```

```gemini chung
Concept art for a cozy children's mobile game set in a gentle Chinese fairy-tale undersea Dragon Palace, soft low-poly clay 3D exactly like the FIRST and SECOND attached pictures (matte rounded shapes, warm muted colours, soft turquoise underwater light with gentle rays from above, gentle baked darkening at the foot of objects, no hard cast shadows, no outlines). Keep the same Dragon Palace colour palette: coral-red pillars #D9776A, creamy mother-of-pearl floors #EFE6D2, jade-teal roofs #3F8F9A with thin gold trim only on the edges, glowing pearl lanterns, sandy seabed with a few corals, tiny fish and a few bubbles. The THIRD attached picture is the small main child character of the game (chibi child in a pale-blue robe with a black hair bun, about 2 m tall in scene scale): draw exactly this child, 2 or 3 of them, as a size reference, standing or sitting as listening students. Also draw one small standing figure of the DRAGON KING teacher on the lecturing spot (a kind dignified dragon-headed sea king in a long jade-blue robe with a small crown and a tablet in his hands, seen small from far away, not detailed). This is a LEARNING hall: it must clearly have a lecturing platform for the teacher, a teaching board behind him, and a listening area in front for students. The teaching board is EMPTY: smooth blank stone / pearl surface or only a soft wave pattern. Absolutely NO text, NO letters, NO Chinese characters, NO numbers, NO signs with writing, NO logo, NO watermark anywhere. Not a real-life or movie design, not modern, not a palace of gold. Whole building in view, high three-quarter bird's-eye camera (about 40 degrees from above), the building centred, a bit of surrounding seabed visible, 16:9 landscape image.
```

```gemini a-thuy-tinh-giang-dien
Draw design A, "the Crystal Lecture Hall": a round mother-of-pearl base raised three steps, about 12 m wide in scene scale. On it a roughly 9 by 9 m open hall of translucent crystal: eight coral-red pillars about 3.6 m tall, thin transparent crystal wall panels on the left, right and back, a gently curved two-tier jade-teal roof (lower than the walls' mass, not a heavy cone) with thin gold edges and a glowing pearl finial. Inside at the back a low lecture platform (about 0.4 m high) where the small Dragon King figure stands, behind him a tall blank crystal folding screen as the teaching board with only a faint wave pattern; in front a wide pearl floor with two curved rows of low round coral cushions and a few child students sitting and standing. Wide steps at the front entrance, pearl lanterns hanging under the eaves, a few coral branches beside the base. The hall is clearly smaller than a grand palace (about 7 m to the top of the finial).
```

```gemini b-giang-duong-vo-trai
Draw design B, "the Clam Shell Lecture Hall": a giant pearly clam shell about 11 m wide and 9 m deep lying slightly tilted on the sandy seabed, its upper shell propped open like a roof (about 5 m high at the rim, about 2.6 m opening at the front), inner surface soft pink-cream mother-of-pearl with gentle wave patterns, outer rim cream and pale pink with a few ridges, thin coral pillars propping the rim at both sides. Inside, a raised pearl dais at the deep hinge end where the small Dragon King figure stands, beside him a large glossy pearl on a low pedestal, and the smooth blank inner wall of the shell behind him acting as the teaching board (blank mother-of-pearl, no marks). In front a slightly sunken pearl floor with curved tiered seats where child students sit. Soft glowing light inside. It must look clearly different from the grand spiral-shell palace: lower, wider, open, pink-cream, no spiral tower.
```

```gemini c-thu-duong-san-ho
Draw design C, "the Coral Study Hall": a three-level study hall built around one huge pale coral tree trunk as the central column, round base about 10 m wide and about 8 to 9 m tall in total. Three wooden-coral round platforms at about 0 m, 3.2 m and 6 m, a spiral stair winding around the trunk, a small curved jade-teal pavilion roof with gold edges on top, pearl lanterns hanging from the roof edges. On the bottom platform the small Dragon King figure stands in front of a large upright blank marble teaching board (about 3.6 by 2.4 m, smooth empty surface, only a faint wave carving, no writing), half-circle coral benches in front where child students sit; the upper platforms have empty shelves with a few scrolls (blank, no writing) and a few fish swimming through the coral branches.
```

## Người dùng chọn

- Hướng chọn: **A** (người dùng 2026-12-05)
- Vị trí chọn: (để trống — 1 đông Quảng Trường / 2 tây Quảng Trường / khác: ____ )
- Ghi chú sửa: (để trống)

## Sau khi chốt
Chốt ảnh vào `design/concept/long-cung-giang-dien/` → phiếu việc dựng cảnh (`/canh`: toạ độ, kích thước, màu, công trình mới trong `bong-lai.json` + code
dựng nếu cần kiểu mới) và model Long Vương (phiếu `2026-12-05-nhan-vat-long-vuong.md`). Hoạt động giảng (nội dung 《新HSK教程4》, giao diện) là phiếu riêng sau.
