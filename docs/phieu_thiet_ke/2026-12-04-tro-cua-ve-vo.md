# Phiếu thiết kế: hình trò Cua về vỏ (V-325)

- Trạng thái: **đã chốt ảnh (2026-12-04.1)**, chờ `/ui-apply`. Trước đó: chờ ảnh — màn đã chạy bằng **hình vẽ code tạm** (cua ký cư, vỏ ốc 3 kiểu, Cua Tướng mũ trụ, cột thuỷ triều) trên nền
  Mò ngọc `mn-nen` + HUD vỏ xà cừ `mn-*`; ảnh hiện tại: `docs/tasks/anh/V325-cua-ngang-*.jpg`.
- Làm: Claude Desktop ("làm ảnh Gemini phiếu 2026-12-04-tro-cua-ve-vo") — **một tab Gemini, lần lượt**; nháp `C:/ai3d/gemini/ra/tro-cua-ve-vo/`.
- Nơi lưu khi chốt: `design/concept/tro-cua-ve-vo/` (`nen.png`, `cua.png`, `vo.png`, `cua-tuong.png`) → cắt vào `web/src/ui/tro/cv-*.webp`
  bằng `tool/cat_tro_cung_ngoc_v2.py` (thêm khối `cv`), thay các hàm vẽ trong `web/src/tuVungTroCua.ts` (vị trí giữ nguyên).
- Luật: R-TRO-10 (cơ chế), R-TRO-17 (Tiểu Mặc + Cua Tướng trong màn), R-HUD-4 (không chữ trên hình). Ý tưởng: `docs/y_tuong/2026-12-04-tro-long-cung-on-giao-trinh.md` §3.1, §8.

## Bố cục (khung 844 × 390, đã chạy)
4 hàng y = 172 · 225 · 278 · 331. Cua: tâm thân x = 158, bảng chữ kem bên phải (cao 38). Vỏ: tâm x = 492, nhãn kem bên phải (cao 32, rộng ≤ 190).
Cua Tướng trên tảng đá tâm (392, 338). Tiểu Mặc mép trái (dùng sprite `tm-mn-*`). Cột thuỷ triều mép phải x ≥ 790, cao 262.

## Quy tắc phong cách
Như bộ ảnh trò Cung Ngọc v2 (`design/screens/TroCungNgoc-*-v2-ngang.png`, tờ tư thế `design/concept/tro-cung-ngoc/*/tu-the.png`): 2D vẽ tay mềm,
viền nâu ấm mảnh, pastel. **Không chữ, không chữ Hán, không số** ở đâu cả — bảng / nhãn là ô kem trống. Nền trong suốt cho sprite (tờ sprite
trên nền trắng phẳng để cắt).

## Câu lệnh Gemini

```gemini-cau-hinh
ten: tro-cua-ve-vo
loai: sprite
tham-chieu: design/screens/TroCungNgoc-mo-ngoc-trai-v2-ngang.png, design/concept/tro-cung-ngoc/mo-ngoc-trai/tu-the.png, design/concept/chu-tro-cung-ngoc/tong-quan.png
mau: khong
```

```gemini chung
Flat 2D mobile game art in exactly the same soft cartoon hand-drawn style, thin warm-brown outlines, pastel palette and gentle gradients as the
attached Cung Ngoc game screens. Cute kawaii underwater Dragon Palace mood, ancient-Chinese folk flavour (not imperial, not modern).
ABSOLUTELY NO text, letters, Chinese characters, pinyin, numbers, logo or watermark anywhere — every sign or plate is an EMPTY cream rounded plate.
```

```gemini nen
One wide landscape background 2.16:1 (1688 x 781), no characters: a bright shallow sandy seabed beach at golden afternoon, sun rays from the
top, soft caustic light on pale sand, a few starfish and pebbles near the edges, sea grass and coral clumps only at the far left and far right,
a flat grey rock at the bottom centre (a stage for the crab general), the right edge a little deeper blue (where the tide rises). The middle
and the two columns (left third and right-middle) stay calm and empty so game pieces can sit on them.
```

```gemini cua
A sprite sheet on a plain white background, 4 x 2 grid, same little hermit crab WITHOUT a shell in every cell, facing right, side-three-quarter
view: orange-red body, soft curled pink abdomen, two big round eyes on stalks, right claw raised holding the left edge of an EMPTY cream sign
plate. Row 1: idle, claw tapping the sign, eyes looking left, eyes looking right. Row 2: walking (legs mid-step, two frames), shaking claws
upset (sweat drop), happy jump. Same size and same position in every cell so frames can be swapped.
```

```gemini vo
A sprite sheet on a plain white background, 3 x 2 grid of empty seashells lying on their side with the opening facing left (where a hermit
crab goes in): a spiral conch (peach), a fan scallop (cream), a long horn shell (pink). Row 2: the same three shells WITH the little hermit crab
peeking out of the opening, eyes on stalks and legs showing, a few star sparkles around. Same scale in every cell.
```

```gemini cua-tuong
A sprite sheet on a plain white background, 4 cells in a row: CUA TUONG from the attached overview (stout red crab general, small gold helmet
with a red plume, short red cape), front view, standing: 1 idle waiting (claws relaxed, slight smile), 2 praising (both claws raised high,
eyes closed happy, small sparkles), 3 sorry (claws drooping, eyes looking down, sweat drop), 4 beating a small red war drum (drum at his
side). Same size and baseline in every cell.
```

## Kết quả
- Đã chốt 2026-12-04.1 → `design/concept/tro-cua-ve-vo/`; chờ `/ui-apply` cắt + thay hình vẽ code tạm.
