# Phiếu thiết kế: hình trò Lặn theo tiếng tù và (V-325)

- Trạng thái: **đã chốt ảnh (2026-12-04.1)**, chờ `/ui-apply`. Trước đó: chờ ảnh — màn đã chạy bằng **hình vẽ code tạm** (nền biển sâu 3 lớp cuộn, bong bóng chữ, sứa, Tôm Binh thổi tù và,
  hàng khí bọt) + Tiểu Mặc sprite bơi `tm-dc-*` + HUD vỏ sò `mn-*` + loa `mn-loa`; ảnh hiện tại: `docs/tasks/anh/V325-lan-ngang-*.jpg`,
  `V325-lan-doc-*.jpg`.
- Làm: Claude Desktop ("làm ảnh Gemini phiếu 2026-12-04-tro-lan-tu-va") — **một tab Gemini, lần lượt**; nháp `C:/ai3d/gemini/ra/tro-lan-tu-va/`.
- Nơi lưu khi chốt: `design/concept/tro-lan-tu-va/` (`nen-xa.png`, `nen-giua.png`, `nen-gan.png`, `bong-bong.png`, `sua.png`, `tom-binh.png`,
  `tieu-mac-lan.png`) → cắt vào `web/src/ui/tro/lt-*.webp` bằng `tool/cat_tro_cung_ngoc_v2.py` (thêm khối `lt`), thay các hàm vẽ trong
  `web/src/tuVungTroLan.ts` (`veNen`, `veBong`, `veSua`, `veTom`, sprite Tiểu Mặc) — vị trí giữ nguyên.
- Luật: R-TRO-16 (cơ chế), R-TRO-17 (Tiểu Mặc + Tôm Binh trong màn), R-HUD-4 (không chữ trên hình). Ý tưởng:
  `docs/y_tuong/2026-12-04-tro-long-cung-on-giao-trinh.md` §3.2, §8 (`lan-theo-tieng`).
- Tiếng: hiện dùng bộ V-309 (`mo-trai` báo lượt thay tiếng tù và, `bong` + `tinh` nổ bong bóng, `lac` + `sai`, `hoang` chạm sứa, `het-gio`
  hết khí, `nuoc`). Nên tìm thêm một mẫu CC0 **tiếng tù và / ốc thổi** ngắn (≤ 0,8 s) cho mã `tu-va` (R-TRO-18).

## Bố cục (khung 844 × 390, đã chạy)
3 làn tâm y = 184 · 256 · 328. Tiểu Mặc neo tóc x = 150 (cao ~70 điểm, quay phải, bơi ngang); mũi chạm x ≈ 205. Bong bóng bán kính 31,
chữ Hán 24 px trên lòng kem; cột 3 bong bóng trôi từ x = 880 sang trái. Sứa ~50 × 60 trong làn. Tôm Binh tâm (588, 92), lời nói bên phải.
Khí bọt góc trên trái (x 18–262, y 27–61). Cát đáy y ≥ 364. Ô đề vỏ sò giữa trên, ô điểm ốc + × + loa mép phải (giữ HUD `mn`).

## Quy tắc phong cách
Như bộ ảnh trò Cung Ngọc v2 (`design/screens/TroCungNgoc-*-v2-ngang.png`, tờ tư thế `design/concept/tro-cung-ngoc/*/tu-the.png`): 2D vẽ tay mềm,
viền nâu ấm mảnh, pastel. **Không chữ, không chữ Hán, không số** ở đâu cả — bong bóng có **lòng kem trống** (code viết chữ). Nền cuộn phải
**nối liền hai mép trái – phải** (lặp ngang). Sprite trên nền trắng phẳng để cắt.

## Câu lệnh Gemini

```gemini-cau-hinh
ten: tro-lan-tu-va
loai: sprite
tham-chieu: design/screens/TroCungNgoc-mo-ngoc-trai-v2-ngang.png, design/concept/tro-cung-ngoc/mo-ngoc-trai/tu-the.png, design/concept/chu-tro-cung-ngoc/tong-quan.png, design/models/anh/tieu-mac-truoc.png
mau: khong
```

```gemini chung
Flat 2D mobile game art in exactly the same soft cartoon hand-drawn style, thin warm-brown outlines, pastel palette and gentle gradients as the
attached Cung Ngoc game screens. Cute kawaii underwater Dragon Palace mood, ancient-Chinese folk flavour (not imperial, not modern).
ABSOLUTELY NO text, letters, Chinese characters, pinyin, numbers, logo or watermark anywhere — every plate or bubble centre is EMPTY cream.
```

```gemini nen-xa
One wide seamless horizontally-tileable background strip 4:1 (2048 x 512), the LEFT and RIGHT edges must match so it can repeat while scrolling.
Far layer of a deep underwater scene: soft blue water gradient (light turquoise at the top, deeper blue at the bottom), gentle sun rays from
the top, a far silhouette line of rounded coral reef hills and distant Dragon Palace rooftops in muted blue at the very bottom. No characters,
no fish in the middle, calm and low contrast so game pieces read on top.
```

```gemini nen-giua
A seamless horizontally-tileable sprite strip 4:1 (2048 x 512) on a plain white background, the LEFT and RIGHT edges must match: the MIDDLE
layer of the same underwater scene — tall swaying kelp and sea-grass clumps, a few pink and orange coral branches and round rocks, all rooted
on the bottom edge, with wide empty gaps between clumps (the upper two thirds stay empty white).
```

```gemini nen-gan
A seamless horizontally-tileable sprite strip 4:1 (2048 x 256) on a plain white background, the LEFT and RIGHT edges must match: the NEAR
layer — a pale golden sand seabed ribbon along the bottom with pebbles, little starfish and shells, and a few floating air bubbles and tiny
plankton specks scattered above it.
```

```gemini bong-bong
A sprite sheet on a plain white background, 4 cells in a row, the same big round glossy soap-like air bubble (light blue rim, white
highlight top-left, slightly transparent), each with an EMPTY cream circular plate inside the centre: 1 normal, 2 glowing gold (about to be
burst, a soft ring of light), 3 bursting into sparkles with a shining white pearl appearing in the middle, 4 a dull grey cracked bubble
breaking into grey droplets (wrong). Same size and centre in every cell.
```

```gemini sua
A sprite sheet on a plain white background, 3 cells in a row: a cute round pink jellyfish with a dome cap, two dot eyes, soft wavy
tentacles — 1 floating (tentacles relaxed), 2 pulsing (cap squeezed, tentacles spread), 3 zapping (little yellow spark lines around it, cheeky
face). Same size and baseline in every cell.
```

```gemini tom-binh
A sprite sheet on a plain white background, 4 cells in a row: TOM BINH from the attached overview (small shrimp soldier, coral-orange curled
body, blue round helmet with a gold knob, long antennae, holding a spear), swimming, side view facing LEFT: 1 idle swimming (spear upright),
2 blowing a big cream conch-shell horn held to the mouth with both front legs (curved sound-wave rings, no letters), 3 praising (spear waved
high, happy closed eyes, small sparkles), 4 sorry (antennae drooping, eyes down, sweat drop). Same size and baseline in every cell.
```

```gemini tieu-mac-lan
A sprite sheet on a plain white background, 4 cells in a row: TIEU MAC exactly like the attached Tieu Mac image (chibi boy, black topknot with
a red ribbon, white cross-collar hanfu with jade-green trim, black sash) swimming underwater to the RIGHT, wearing a round clear glass bubble
diving helmet, hair ribbon and sash streaming back, small bubbles from the helmet: 1 swimming calmly (legs kicking), 2 kicking hard to change
lane (body tilted, speed lines), 3 happy (arms up, sparkles), 4 dizzy (stung by a jellyfish — little stars circling, swirly eyes). Same size
and same head position in every cell.
```

## Kết quả
- Đã chốt 2026-12-04.1 → `design/concept/tro-lan-tu-va/`; chờ `/ui-apply` cắt + thay hình vẽ code tạm.
