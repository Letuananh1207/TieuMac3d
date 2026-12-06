# Phiếu thiết kế: hai trò vòng học Thung Trúc — vỏ tre cho "ghép đôi" + "nghe → chữ" (V-353)

- Trạng thái: **chờ thiết kế** (soạn 2026-12-06) — cần người dùng **chọn tên trò + chủ trò + đơn vị quỹ** (bảng dưới) rồi làm ảnh.
- Đợi bởi: kế hoạch `docs/tasks/2026-12-06-vong-hoc-thung-truc.md` (nhiệm vụ 9, 16). Luật: R-TRO-20 (hai trò, mã `mang-gio`, `gio-truc` — tạm), R-DIEM-1 (quỹ),
  R-VONG-1 (trò là bước 2, 3 của bài), R-TRO-17 (Tiểu Mặc + chủ trò trong màn), R-HUD-4 (không chữ trên hình).
- Cơ chế **giữ nguyên**: trò 1 = **Cua về vỏ** (R-TRO-10, ghép chữ ↔ nghĩa tính giờ, `web/src/tuVungTroCua.ts`); trò 2 = **Lặn theo tiếng tù và**
  (R-TRO-16, nghe → chọn chữ, `web/src/tuVungTroLan.ts`). Chỉ đổi **vỏ** (nền, nhân vật, vật mang chữ, HUD) + **màn chọn bài nhiều trang**.
- Làm: Claude Desktop ("làm ảnh Gemini phiếu 2026-12-06-tro-thung-truc") — **một tab Gemini, lần lượt**; nháp `C:/ai3d/gemini/ra/tro-thung-truc/`.
- Nơi lưu khi chốt: `design/concept/tro-thung-truc/` (`mg-nen.png`, `mg-mang.png`, `mg-gio.png`, `gt-nen-xa.png`, `gt-nen-gan.png`, `gt-la.png`, `chu-tro.png`,
  `tieu-mac-truc.png`) → cắt vào `web/src/ui/tro/mg-*.webp`, `gt-*.webp` bằng `tool/cat_tro_cung_ngoc_v2.py` (thêm khối `mg`, `gt`).

## Cần người dùng chọn (đề xuất — Claude không tự quyết)

| | Trò 1 (ghép đôi) | Trò 2 (nghe → chữ) |
|---|---|---|
| Tên đề xuất | **Măng về giỏ** — măng non mang chữ, kéo về giỏ tre mang nghĩa | **Gió qua rừng trúc** — nghe tiếng thầy đọc, bắt chiếc lá trúc mang đúng chữ trôi theo gió |
| Mã (tạm, đã dùng trong luật) | `mang-gio` | `gio-truc` |
| Đơn vị quỹ (R-DIEM-1) | **Măng non** | **Lá trúc** |
| Chủ trò (gợi ý) | Trúc Ông (NPC Trúc Lư có sẵn) | Cầm Nữ (NPC có sẵn, hợp trò nghe) |
| Hạn giờ / thua | cột **nắng tắt dần** (thay cột thuỷ triều) | **hơi sáo** cạn dần (thay khí bọt) |

## Cần vẽ
1. **Vỏ trò 1** (khung 844 × 390, bố cục y hệt Cua về vỏ: 4 hàng y = 172 · 225 · 278 · 331; vật trái tâm x = 158, vật phải x = 492): nền sân tre sáng;
   **măng non** (thay cua — bảng chữ kem bên phải) 4 tư thế (đứng, lắc lư, buồn, nhảy vui); **giỏ tre** 3 kiểu (thay vỏ ốc) + giỏ có măng; chủ trò trên
   tảng đá tâm (392, 338) 4 tư thế (chờ, khen, tiếc, gõ mõ tre); cột nắng mép phải.
2. **Vỏ trò 2** (bố cục y hệt Lặn tù và: 3 làn y = 184 · 256 · 328; Tiểu Mặc neo x = 150): nền rừng trúc 2 lớp cuộn ngang; **lá trúc** to mang chữ (thay
   bong bóng — lòng kem tròn trên phiến lá); vật cản = **chuồn chuồn / bướm** (thay sứa, hiền, không đáng sợ); Tiểu Mặc **cưỡi chiếc lá lớn bay** theo gió
   (thay bơi); chủ trò thổi sáo ở (588, 92); hàng hơi sáo góc trên trái.
3. **Màn chọn bài nhiều trang** (cả hai trò): HSK 1 = 40 bài, HSK 2 = 64 bài (màn hiện có chỉ 20 bài Long Cung một trang). Gợi ý: trang 10 ô + mũi tên /
   chấm trang, chọn cấp HSK 1 / 2 ở đầu; ô bài "Bài n · <chủ đề>" + sao tốt nhất + dấu "đã chơi" (cổng thử thách); bài chưa nghe giảng mờ khoá.
4. HUD: dùng lại kiểu HUD `mn-*` đổi chất liệu tre (ô đề, ô điểm + đơn vị quỹ, nút đóng, loa).

## Quy tắc phong cách
Như bộ ảnh trò Cung Ngọc v2 / Cua về vỏ / Lặn tù và (`design/concept/tro-cua-ve-vo/*`, `design/concept/tro-lan-tu-va/*`): 2D vẽ tay mềm, viền nâu ấm mảnh,
pastel. Bảng màu Thung Trúc: lục trúc `#7D9A4A` / `#86AE5A`, tre khô `#C9B27A`, sương `#D9E3D6`, nắng `#FFE8B8`. **Không chữ, không chữ Hán, không số** trên
hình — bảng / nhãn là ô kem trống (chữ do code vẽ). Sprite trên nền trắng phẳng để cắt.

## Câu lệnh Gemini

```gemini-cau-hinh
ten: tro-thung-truc
loai: sprite
tham-chieu: design/concept/tro-cua-ve-vo/nen.png, design/concept/tro-lan-tu-va/nen-giua.png, design/concept/thung-truc-gio-hat/vao.png
mau: khong
```

```gemini chung
Flat 2D mobile game art in exactly the same soft cartoon hand-drawn style, thin warm-brown outlines, pastel palette and gentle gradients as the FIRST and SECOND attached game pictures, but the setting is the peaceful green bamboo valley of the THIRD attached picture: fresh bamboo green, dry bamboo beige, pale green morning mist, warm sunlight. Cute kawaii ancient-Chinese countryside mood (not imperial, not modern). ABSOLUTELY NO text, letters, Chinese characters, pinyin, numbers, logo or watermark anywhere — every sign, plate or leaf label is an EMPTY cream rounded plate.
```

```gemini mg-nen
One wide landscape background 2.16:1 (1688 x 781), no characters: a sunny bamboo-grove clearing with a pale earth and flagstone yard, tall bamboo only at the far left and far right edges, soft light rays, a few fallen bamboo leaves, a flat grey stone at the bottom centre (a stage for the game host), the right edge a little warmer and golden (where the sunlight column is). The middle and the two columns (left third and right-middle) stay calm and empty so game pieces can sit on them.
```

```gemini mg-mang
A sprite sheet on a plain white background, 4 x 1 grid, the same cute little BAMBOO SHOOT character in every cell (plump green-and-beige layered shoot, tiny round eyes, small leaf arms), facing right, holding the left edge of an EMPTY cream sign plate: 1 idle, 2 swaying, 3 sad (sweat drop), 4 happy jump. Same size and position in every cell.
```

```gemini mg-gio
A sprite sheet on a plain white background, 3 x 2 grid of woven bamboo baskets with the opening facing left: a round basket, a tall basket, a flat tray basket (beige bamboo). Row 2: the same three baskets WITH the little bamboo shoot sitting inside and peeking out happily, a few star sparkles. Same scale in every cell.
```

```gemini gt-nen-xa
One wide seamless horizontally tileable landscape background 2.16:1 (1688 x 781), no characters: a misty bamboo forest seen from the side, far layers of soft pale-green bamboo stalks fading into mist, gentle sky at the top, a soft breeze feeling with a few floating leaves.
```

```gemini gt-nen-gan
One wide seamless horizontally tileable strip 2.16:1 (1688 x 781) on a plain white background: near-layer bamboo stalks and leafy tips only along the bottom and the top edges, the middle completely empty for the game lanes.
```

```gemini gt-la
A sprite sheet on a plain white background, 4 x 2 grid. Row 1: a large floating bamboo leaf with an EMPTY round cream plate in the middle (for a word), in 4 slight tilts. Row 2: a small cute dragonfly (obstacle, friendly face), a small butterfly, a leaf bursting into sparkles (correct), a leaf wilting and falling (wrong). Same scale in every cell.
```

```gemini chu-tro
A sprite sheet on a plain white background, 4 cells in a row, the game host of the attached bamboo valley (a kind old bamboo-weaver grandpa in a beige robe and straw hat): 1 idle waiting, 2 praising (both hands raised, eyes closed happy, sparkles), 3 sorry (hands drooping, sweat drop), 4 beating a small bamboo wooden fish drum. Same size and baseline in every cell.
```

```gemini tieu-mac-truc
A sprite sheet on a plain white background, 4 cells in a row: the small main child character (chibi child in a pale-blue robe with a black hair bun) riding on a large flying bamboo leaf like a little boat in the wind, facing right, side view: 1 gliding, 2 leaning up, 3 leaning down, 4 cheering with both arms up. Same size in every cell.
```

## Người dùng chọn
- Tên trò 1 / trò 2: (để trống)
- Đơn vị quỹ: (để trống)
- Chủ trò: (để trống — Trúc Ông / Cầm Nữ / nhân vật mới)
- Ghi chú sửa: (để trống)

## Sau khi chốt
Ghi tên + đơn vị vào R-TRO-20 / R-DIEM-1 (sửa mã trò nếu đổi tên) → nhiệm vụ 9 (trò nhận giáo trình `hsk12`, Flutter `tro.dart` / `diem_tro.dart` thêm 2 mã + 2 quỹ)
→ `/ui-apply` cắt ảnh + vỏ trò (nhiệm vụ 16).
