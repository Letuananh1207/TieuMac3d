# Phiếu thiết kế: hình trò Câu chữ ghép từ (V-325)

- Trạng thái: **đã chốt ảnh (2026-12-04.1)**, chờ `/ui-apply`. Trước đó: chờ ảnh. Màn đã chạy trên nền biển `cc-nen`, cá `cc-ca-*`, thuyền Tiểu Mặc `tm-cc-*`, HUD ván thuyền `cc-*` (bộ v2). Phần còn là
  **hình vẽ code tạm**: Quy Thừa Tướng + mỏm đá, hàng ô ghép, vòng ngắm, lưỡi câu. Ảnh hiện tại: `docs/tasks/anh/V325-cau-*.jpg`.
- Làm: Claude Desktop ("làm ảnh Gemini phiếu 2026-12-04-tro-cau-chu"), **một tab Gemini, làm lần lượt**; nháp để ở `C:/ai3d/gemini/ra/tro-cau-chu/`.
- Nơi lưu khi chốt: `design/concept/tro-cau-chu/` (`quy-thua-tuong.png`, `o-ghep.png`, `ca-can.png`). Cắt vào `web/src/ui/tro/cg-*.webp`
  bằng `tool/cat_tro_cung_ngoc_v2.py` (thêm khối `cg`), rồi thay `veQuy` / `veO` / phần cá cắn trong `web/src/tuVungTroCau.ts`. Vị trí giữ nguyên.
- Luật: R-TRO-6 (cơ chế), R-TRO-17 (Tiểu Mặc + Quy Thừa Tướng trong màn), R-HUD-4 (không có chữ trên hình). Ý tưởng: `docs/y_tuong/2026-12-04-tro-long-cung-on-giao-trinh.md` §3.3, §8.

## Bố cục (khung 844 × 390, đã chạy)
Mặt nước y ≈ 121. Thuyền Tiểu Mặc mép trái (giữ nguyên v2). Đề (nghĩa) trong khung ván thuyền giữa trên. **Hàng ô ghép** tâm y = 98, ô 36 × 36,
khe 8, giữa x = 422 (1–4 ô). **Quy Thừa Tướng** ngồi mỏm đá tâm (742, 112), cao ≈ 80 trên mặt nước; bong bóng lời ở bên trái ông.
Cá 4 làn y = 176 · 226 · 276 · 326, 6–8 con, mỗi con một ô tròn kem (đường kính 30) giữa thân để code viết chữ Hán.

## Quy tắc phong cách
Như bộ ảnh trò Cung Ngọc v2 (`design/screens/TroCungNgoc-cau-ca-v2-ngang.png`, tờ tư thế `design/concept/tro-cung-ngoc/cau-ca/tu-the.png`):
2D vẽ tay mềm, viền nâu ấm mảnh, màu pastel. **Không có chữ, chữ Hán hay số ở bất kỳ đâu**: ô ghép / ô trên cá là ô kem để trống. Sprite vẽ trên
nền trắng phẳng để dễ cắt.

## Câu lệnh Gemini

```gemini-cau-hinh
ten: tro-cau-chu
loai: sprite
tham-chieu: design/screens/TroCungNgoc-cau-ca-v2-ngang.png, design/concept/tro-cung-ngoc/cau-ca/tu-the.png, design/concept/chu-tro-cung-ngoc/tong-quan.png
mau: khong
```

```gemini chung
Flat 2D mobile game art in exactly the same soft cartoon hand-drawn style, thin warm-brown outlines, pastel palette and gentle gradients as the
attached Cung Ngoc fishing game screen. Cute kawaii underwater Dragon Palace mood, ancient-Chinese folk flavour (Song dynasty folk, not imperial,
not modern). ABSOLUTELY NO text, letters, Chinese characters, pinyin, numbers, logo or watermark anywhere — every plate is an EMPTY cream plate.
```

```gemini quy-thua-tuong
A sprite sheet on a plain white background, 4 cells in a row: QUY THUA TUONG from the attached overview (old green sea-turtle minister, black
official hat with two side wings, long white beard, blue robe, green shell on his back) sitting on a small grey sea rock, three-quarter view
facing left. 1 waiting: stroking his beard, calm smile. 2 praising: nodding with eyes closed happily, one sleeve raised, small sparkles.
3 sorry: shaking his head, eyebrows down, small sweat drop. 4 pointing with his sleeve to the left (giving a hint). Same size, same rock and
same baseline in every cell.
```

```gemini o-ghep
A sprite sheet on a plain white background, 3 cells in a row, each one square word tile about the size of a stamp, made of light cream
paper on a thin carved wooden frame: 1 empty tile (plain), 2 empty tile glowing gold at the edge (the next tile to fill), 3 empty tile with a
soft green glow and tiny golden sparkles (completed). Absolutely empty in the middle — no marks.
```

```gemini ca-can
A sprite sheet on a plain white background, 4 cells in a row: the same chubby orange koi carp as in the attached fishing screen, side view
facing right, with an EMPTY round cream badge in the middle of its body. 1 biting a fishing hook (mouth open, line going up, small bubbles),
2 being pulled up out of the water (body curved, water drops flying), 3 wriggling free and falling back (motion lines, splash), 4 a small water
splash ring alone (for a hook landing on empty water).
```

## Kết quả
- Đã chốt 2026-12-04.1 → `design/concept/tro-cau-chu/`; chờ `/ui-apply` cắt + thay hình vẽ code tạm.
