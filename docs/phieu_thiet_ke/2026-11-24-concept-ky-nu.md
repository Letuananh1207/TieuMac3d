# Phiếu concept: Kỳ nữ — chủ trò khu cờ Kỳ Văn Uyển (V-265)
- Trạng thái: bỏ (người dùng 2026-11-24 chọn giữ Kỳ Muội `quan-su` làm kỳ nữ khu cờ — phương án A)
- Đợi bởi: kế hoạch `docs/tasks/2026-11-24-diem-tro-choi.md` · luật R-NPC-13

Người dùng 2026-11-24: "Ở khu cờ thì tất cả chung đều là kỳ nữ" — chủ trò mọi bàn cờ Kỳ Văn Uyển là một thiếu nữ chơi cờ, thay Tiểu Mặc
làm đối thủ ở bàn, có thoại + "Đổi quà" (quỹ **Quân cờ**).

## 1. Đã làm trong code (đợt 1) — dùng NPC có sẵn
Kỳ Văn Uyển **đã có** thiếu nữ chơi cờ: **Kỳ Muội** (mã `quan-su`, R-NPC-4, hồ sơ `docs/tham_khao/npc-ky-van-uyen.md` — thiếu nữ ≈ 16 tuổi,
hai búi tóc, áo ngắn hồng đào viền ngọc lục, váy xanh ngọc thẫm; **đã có model** `design/models/quan-su.glb`; xưng "tỷ", gọi "em"). Phiên code
đã cho Kỳ Muội làm **đối thủ ở mọi bàn cờ** + thêm **"Đổi quà"** vào thoại của cô (R-NPC-13) — không thêm NPC mới, không cần ảnh mới.

**Người dùng chọn:**
- **A (đang làm, đề xuất)**: "kỳ nữ" = Kỳ Muội có sẵn → phiếu này **bỏ**.
- **B**: muốn một kỳ nữ **khác** Kỳ Muội (vd. Kỳ Muội chỉ trông sân, kỳ nữ ngồi đánh cờ) → làm ảnh theo mục 2, rồi `/tai-nguyen` ảnh 4 góc →
  model `design/models/<mã>.glb`; code đổi `gameTables[].npc` + thêm thoại (việc nhỏ).

## 2. Câu lệnh Gemini (chỉ khi chọn B)
Phong cách NPC: neo ảnh đã duyệt — chibi vinyl mờ đồng bộ NPC sẵn có (`design/models/anh/cam-nu-truoc.png`, `design/models/anh/nhan-vat-nu-so-co.png`),
khác Kỳ Muội (hồng đào) để không nhầm: tông **chàm nhạt + trắng ngà + đen mực** (màu quân cờ). Không chữ, không chữ Hán (R-HUD-4).

```gemini-cau-hinh
ten: concept-ky-nu
loai: concept
tham-chieu: design/models/anh/cam-nu-truoc.png, design/models/anh/nhan-vat-nu-so-co.png, design/concept/gia-vien-moi/san-nha.png
mau: khong
```

```gemini kieu-3
ONE single image split into 3 equal side-by-side panels separated by thin cream gaps, NO text, NO letters, NO Chinese characters anywhere. Every panel: the same soft matte vinyl-toy chibi style as the first two attached pictures (big round head, short body, gentle smile, about 1.1 times the height of the chibi disciple in the second picture), a young woman go-player of an ancient Song-dynasty academy, kind calm face, standing beside a long grey stone go table with a 13 x 13 grid and a few black and white stones, a pine tree and stone paving behind like the third picture. Panel left "ink and ivory": ivory cross-collar short robe with ink-black trim, pale indigo skirt, hair in one low bun with a plain wooden pin, holding a small round bamboo box of white stones. Panel middle "indigo scholar": light indigo long robe with ivory collar, ink-black sash with a tiny white-and-black stone pendant, hair in two small side buns, a folded fan in hand. Panel right "black-white checker": ivory robe with a subtle black-and-white square trim at the hem and cuffs, dark grey vest, high ponytail tied with an ivory ribbon, one hand raised holding a black stone between two fingers. Front view, full body, plain composition.
```

```gemini 4-goc
Character turnaround sheet of the chosen kỳ nữ (replace this line with the chosen panel description from block kieu-3): same chibi vinyl-toy style, 4 views in one row — front, left side 90°, back, right side 90° — same size, T-less relaxed A-pose with arms slightly away from the body, plain flat cream background, NO text, NO letters, NO Chinese characters.
```

## Kết quả
- Chờ người dùng chọn A / B. B → Claude Desktop "làm ảnh Gemini phiếu concept-ky-nu" → chọn ô → `4-goc` (bảng xoay, cắt theo memory "góc nghiêng
  bằng bảng xoay") → `/tai-nguyen` → `design/models/<mã>.glb` + mục `design/CHANGELOG.md`.
