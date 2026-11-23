# Phiếu: Ảnh concept chỗ chơi từ vựng ở Cung Ngọc Đáy Biển (vùng `bong-lai`, HSK 4)

- Trạng thái: chờ thiết kế
- Việc: V-262. Phiếu ý tưởng: `docs/y_tuong/2026-11-23-tro-choi-cung-ngoc.md`. Quyết định 0006 (concept trước).
- Cảnh hiện tại: `design/scene/bong-lai.json` (dựng V-110 theo concept `design/concept/cung-ngoc-day-bien/`); hang cá, vỏ trai hiện chỉ để nhìn.
- Mục đích: cho thấy **chỗ chơi** trong cảnh (bến câu, hang cá, vỏ trai, bậc cung) trông thế nào trước khi dựng. **Không** vẽ màn trò (màn 2D qua `/ui-apply phieu`).
- Nơi lưu khi chốt: `design/concept/tro-cung-ngoc/ben-cau.png`, `hang-ca.png`, `vo-trai.png`, `bac-cung.png`.

## Bố cục (toạ độ m theo `bong-lai.json`, x đông, z nam)
| Trò | Chỗ | Toạ độ |
|---|---|---|
| Câu Cá Mang Chữ | bãi Sân Cát Trắng, cạnh san hô | (11; 24) |
| Đưa Cá Về Hang | Hang Cá, ba hang | (−9,5; 1,5), (−18; 7), (−23,5; 21) |
| Mò Ngọc Trai | ba vỏ trai mở | (−21; 28), (−6; 9), (22; 31) |
| Xâu Chuỗi Ngọc | bậc tím trước cửa Cung Vỏ Sò | ≈ (1; 11) |

## Ghi chú kỹ thuật
Như phiếu `2026-11-17-concept-cung-ngoc-day-bien.md`: không hậu kỳ, không shadow realtime, không caustics / bokeh; nước = sương + màu đỉnh + vài vệt nắng.
Mỗi chỗ chơi chỉ thêm **một biển nhỏ + một vật tạo chỗ đứng**, không công trình lớn. **Không chữ Hán, không chữ nào trong ảnh** (biển để trống; chữ Việt thêm khi dựng — R-HUD-4).
Vật dựng được bằng khối thấp; "nhãn" hang bằng **hình** (bong bóng, sò, sao biển), không chữ.

## Phong cách
Như concept đã chốt `design/concept/cung-ngoc-day-bien/*.png`: low-poly hoạt hình mềm, màu phấn, nước `#5FB7B0` → `#2E7F8C`, cát `#EFE6D2`, san hô hồng `#F08A7E` / cam `#F4A261` / tím `#B58BD6`.

## Tiêu chí chốt
Nhận ra ngay từng chỗ chơi là gì (câu cá, hang, trai, chuỗi ngọc) không cần chữ; cùng bảng màu cảnh có sẵn; đứng gần được, không chắn lối cát.

## Dán vào canvas
```text
PHIẾU CONCEPT: Chỗ chơi từ vựng, Cung Ngọc Đáy Biển (bong-lai) — 2026-11-23
4 chỗ chơi nhỏ trong cảnh đã có: bến câu bong bóng (11;24) trên bãi cát; hang cá (−9,5;1,5) có hình bong bóng / sò làm "nhãn" trên cửa; vỏ trai mở có ngọc (22;31) với vòng sáng; bậc tím trước Cung Vỏ Sò (1;11) có án xà cừ xâu ngọc. Không chữ nào, không hậu kỳ.
Lưu design/concept/tro-cung-ngoc/.
```

## Câu lệnh Gemini

```gemini-cau-hinh
ten: tro-cung-ngoc
loai: concept
tham-chieu: design/concept/cung-ngoc-day-bien/toan-canh.png, design/concept/cung-ngoc-day-bien/cong-trinh.png
mau: ben-cau, hang-ca, vo-trai, bac-cung
```

```gemini chung
Concept art for a cozy children's mobile game about learning Chinese vocabulary (gentle ancient-Chinese fairy-tale world, light xianxia, cute, friendly — not realistic, not scary, not modern). Rendering style: EXACTLY like the attached images — soft low-poly 3D, faceted flat shading, matte clay-like materials, pastel colours, simple chunky shapes. The place: "Jade Palace under the Sea", a calm sunny seabed, same palette and look as the attached images. The underwater feeling must come ONLY from colour and haze: everything tinted soft turquoise, distant things fade into a thick even turquoise haze (#5FB7B0 near, #2E7F8C far), the "sky" is the same water colour, a few soft slanted sunbeams, a few small bubbles. NO post-processing effects: no depth blur, no bokeh, no caustics, no glow bloom, no reflections. Each image shows ONE small play spot that blends into the existing scene (white sand, coral, kelp, pebble edges). ABSOLUTELY NO text, letters, numbers or Chinese characters anywhere (signs are blank wooden or coral plates). Include a small chibi child in pale blue hanfu inside a thin clear air bubble standing nearby for scale.
```

```gemini ben-cau
Three-quarter view from the south-west, eye level slightly above the child: a round white-sand spot with a fishing post made of two coral poles and a bamboo-and-coral rod hanging a glowing bubble float over the sand edge; a blank wooden sign plate; two or three small round fish with soft patterns swimming past; coral and kelp around, pebble edge.
```

```gemini hang-ca
Close three-quarter view of three small rock caves side by side in the sand, each cave mouth decorated with a different PICTURE sign above it instead of text (a round bubble, a scallop shell, a tiny starfish carved in coral), little fish drifting toward the caves; sandy path, coral and kelp on the sides.
```

```gemini vo-trai
Three open giant pearl-oyster clams on white sand in a gentle arc, each holding a large soft-glowing pearl; a thin ring of light on the sand around each; small fish passing; coral and kelp behind; low camera, three-quarter view.
```

```gemini bac-cung
View from the south of the violet coral steps in front of the Seashell Palace door: on the lowest step a small mother-of-pearl table with a loose string of white and pink pearls laid in a row, a blank coral plate, two pearl lamps beside; the child stands at the table; the palace shell softly fading in turquoise haze behind.
```
