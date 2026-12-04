# Phiếu thiết kế: hình trò Dây ngọc thành câu (V-325)

- Trạng thái: **đã chốt ảnh (2026-12-05.1)**, chờ `/ui-apply`. Trước đó: chờ ảnh — màn đã chạy bằng **hình vẽ code tạm** (hạt ngọc viên thuốc xà cừ, sợi dây vàng, khe nét đứt, xoáy nước, vỏ sò
  phóng, Long Nữ giơ vỏ sò) trên nền đại điện `xn-nen` + Tiểu Mặc sprite `tm-xn-*` + HUD xà cừ `xn-*`; ảnh hiện tại:
  `docs/tasks/anh/V325-day-ngang-*.jpg`, `V325-day-doc-*.jpg`.
- Làm: Claude Desktop ("làm ảnh Gemini phiếu 2026-12-04-tro-day-ngoc") — **một tab Gemini, lần lượt**; nháp `C:/ai3d/gemini/ra/tro-day-ngoc/`.
- Nơi lưu khi chốt: `design/concept/tro-day-ngoc/` (`hat-ngoc.png`, `day-xoay.png`, `vo-so.png`, `long-nu.png`) → cắt vào
  `web/src/ui/tro/dn-*.webp` bằng `tool/cat_tro_cung_ngoc_v2.py` (thêm khối `dn`), thay các hàm vẽ trong `web/src/tuVungTroDay.ts`
  (`veHat`, `veKhe`, `veDay`, `veXoay`, `veVo`, `veLongNu`) — vị trí giữ nguyên. Nền đại điện giữ `xn-nen` (án xà cừ đã có).
- Luật: R-TRO-11 (cơ chế), R-TRO-17 (Tiểu Mặc + Long Nữ trong màn), R-HUD-4 (không chữ trên hình). Ý tưởng:
  `docs/y_tuong/2026-12-04-tro-long-cung-on-giao-trinh.md` §3.4.
- Tiếng: hiện dùng bộ V-309 (`vut` bắn, `tinh` + `du-cau` + `dung` khớp, `lac` + `sai` ngọc đá, `truot` trượt, `hoang` + `nuoc` dây bị cuốn,
  `nhat` chọn ngọc) + đọc âm câu ví dụ (R-AM-5). Nên tìm thêm mẫu CC0 **"keng" ngọc khớp** và **"ực" xoáy nước** ngắn (≤ 0,6 s) (R-TRO-18).

## Bố cục (khung 844 × 390, đã chạy)
Dây ngọc ngang tâm y = 192, hạt cao 44, rộng 48 + 23 / chữ (1–4 chữ: 48 · 68 · 91 · 114), cách nhau 6; dây trôi từ x = 24 sang phải tới
xoáy nước tâm (800, 192) bán kính ~38 (dưới cột nút Nhạc / Tiếng). Vỏ sò quạt tâm (422, 276) ~92 × 50, ngọc nạp ngay trên (422, 250),
2 ngọc chờ hai bên thấp hơn (cỡ 0,75). Long Nữ đầu tâm (422, 322) — thấy từ ngực lên, hai tay giơ vỏ sò; lời nói bên phải đầu. Tiểu Mặc đầu
án trái (150, 372). Ô đề xà cừ giữa trên (nghĩa câu, 3 dòng), ô điểm + × mép phải (giữ HUD `xn`).

## Quy tắc phong cách
Như bộ ảnh trò Cung Ngọc v2 (`design/screens/TroCungNgoc-xau-chuoi-ngoc-v2-ngang.png`, tờ tư thế `design/concept/tro-cung-ngoc/*/tu-the.png`,
chủ trò `design/concept/chu-tro-cung-ngoc/xau-ngoc.png`): 2D vẽ tay mềm, viền nâu ấm mảnh, pastel xà cừ. **Không chữ, không chữ Hán, không
số** ở đâu cả — hạt ngọc có **lòng kem trống** (code viết chữ). Long Nữ hình tượng thần thoại (Tây Du Ký), không chép phim. Sprite trên nền
trắng phẳng để cắt.

## Câu lệnh Gemini

```gemini-cau-hinh
ten: tro-day-ngoc
loai: sprite
tham-chieu: design/screens/TroCungNgoc-xau-chuoi-ngoc-v2-ngang.png, design/concept/chu-tro-cung-ngoc/xau-ngoc.png, design/concept/chu-tro-cung-ngoc/tong-quan.png
mau: khong
```

```gemini chung
Flat 2D mobile game art in exactly the same soft cartoon hand-drawn style, thin warm-brown outlines, pastel mother-of-pearl palette and gentle
gradients as the attached Cung Ngoc game screens. Cute kawaii underwater Dragon Palace mood, ancient-Chinese folk flavour (not imperial, not
modern). ABSOLUTELY NO text, letters, Chinese characters, pinyin, numbers, logo or watermark anywhere — every bead centre is an EMPTY cream plate.
```

```gemini hat-ngoc
A sprite sheet on a plain white background, 2 rows x 4 cells. Each cell is one horizontal pill-shaped jewel bead (like a long rounded pearl
capsule, mother-of-pearl shimmer pink–mint–lilac, thin gold rim, a small white highlight top-left) with a big EMPTY cream plate in the middle.
Row 1, four lengths left to right: short round bead, 1.4x long, 1.9x long, 2.4x long (same height). Row 2: 1 the short bead glowing warm gold
(halo, matched), 2 an EMPTY slot — the same short bead outline drawn only as a dashed gold ring with a faint cream glow inside (a gap in the
string), 3 the short bead turned into a dull grey cracked stone with a few grey chips (wrong), 4 a sparkle burst of tiny gold stars and pearl
dust. Same height and centre line in every cell.
```

```gemini day-xoay
A sprite sheet on a plain white background, 3 cells in a row: 1 a long thin golden silk cord, slightly wavy, with a small gold cloud-knot
tassel at each end (wide strip 4:1), 2 a round sea whirlpool seen from the front, teal-blue water spiralling into a dark centre with white
foam swirl lines and a few small bubbles being sucked in (square), 3 the same whirlpool spinning faster (stronger white swirl, splashes).
```

```gemini vo-so
A sprite sheet on a plain white background, 3 cells in a row: a big pink fan-shaped scallop shell launcher held open upward (ribbed, pearly
inside, small gold rim) — 1 idle, 2 glowing (charging, soft gold light from the inside, small sparkles), 3 just fired (a puff of bubbles and a
short motion streak shooting straight up). The top of the shell is an empty cradle where a bead sits (no bead drawn).
```

```gemini long-nu
A sprite sheet on a plain white background, 4 cells in a row: LONG NU the dragon princess from the attached overview (young kind girl, black
hair in a high bun with a jade hairpin, two small golden dragon horns, pale pink and white layered hanfu with a mint-jade sash and floating
silk ribbons), seen from the front, from the waist up: 1 holding the scallop shell high above her head with both hands, gentle smile;
2 praising — clapping hands in front of her chest, eyes closed happily, small sparkles; 3 sorry — one hand covering her mouth, eyebrows sad,
small sweat drop; 4 pointing up-right with one hand, encouraging face. Same size and same head position in every cell.
```

## Kết quả
- Đã chốt 2026-12-05.1 → `design/concept/tro-day-ngoc/`; chờ `/ui-apply` cắt + thay hình vẽ code tạm.
