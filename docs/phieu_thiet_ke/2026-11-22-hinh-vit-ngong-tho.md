# Phiếu hình minh hoạ: vịt, ngỗng, thỏ + trứng vịt, trứng ngỗng, lông thỏ (V-20261122-214)
- Trạng thái: đã vẽ (2026-11-22.11) — chờ áp (`/ui-apply`)
- Đợi bởi: V-20261122-214

Người dùng 2026-11-22 (Cửa hàng nông trại, tab Vật nuôi): hình minh hoạ vịt, ngỗng, thỏ đang xấu hơn các con vật khác. Gà trắng / gà nâu / bò con là hình cắt từ ảnh mẫu Gemini `design/concept/kho-cua-hang-nong-trai/cua-hang.png` (`tool/cat_kho_nong_trai.py` → `web/src/ui/khoNong/*.webp`); vịt / ngỗng / thỏ hiện là hình vẽ tạm bằng code (`web/src/ui/vatNuoiArt.ts`), cùng hình sản phẩm tạm trứng vịt / trứng ngỗng / lông thỏ. Cần 6 hình **cùng phong cách** gà / bò con trong ảnh mẫu.

| Ô | Mã hình | Nội dung |
|---|---|---|
| 1 | vit | vịt trắng, mỏ cam |
| 2 | ngong | ngỗng trắng, bướu mỏ cam, cổ dài |
| 3 | tho | thỏ trắng kem, tai hồng (giống model `tho-truoc.png`) |
| 4 | trung-vit | trứng vịt vỏ xanh nhạt, vài quả trong giỏ tre nhỏ |
| 5 | trung-ngong | trứng ngỗng to, trắng ngà, vài quả trong giỏ tre nhỏ |
| 6 | long-tho | cuộn len lông thỏ trắng mềm |

## Câu lệnh Gemini

```gemini-cau-hinh
ten: hinh-vit-ngong-tho
loai: hinh
tham-chieu: design/concept/kho-cua-hang-nong-trai/cua-hang.png, design/models/anh/tho-truoc.png, design/models/anh/vit-truoc.png, design/models/anh/ngong-truoc.png
mau: khong
nen: #F5ECD9
luoi: 3x2   # cột x hàng: MỘT ảnh lưới → cat_luoi.py
```

```gemini chung
Game illustration for a cozy children's farm game shop. Draw it in EXACTLY the same style as the white chicken, brown chicken and calf illustrated in the FIRST attached picture (the approved shop mockup - copy it: cute cartoon look, soft brown outline, warm friendly colouring, gentle soft shading, slightly 3/4 turned pose, big kind eyes). Do NOT copy the shop layout, panels, buttons or any text from that picture - only the style of the animal / item pictures. The other attached pictures only show the look of the rabbit, duck and goose (shape and colours): keep those looks. One single subject per cell, standing alone, filling about 80 % of its cell, plain flat cream background #F5ECD9 with NO shadow plate, NO frame, nothing touching the cell edges or other cells. ABSOLUTELY NO text, no letters, no numerals, no Chinese characters, no logos.
```

```gemini vit
A cute white duck with a bright orange beak and orange feet, plump round body, small tuft of feathers on its head, standing and looking slightly to the side.
```

```gemini ngong
A cute white goose with an orange beak topped by a small orange knob, orange feet, a long graceful curved neck, plump body, standing proudly, slightly turned.
```

```gemini tho
A cute cream-white rabbit with long upright ears with soft pink insides, a small pink nose, round fluffy body and a little cotton-ball tail, sitting, slightly turned (same look as the attached rabbit picture).
```

```gemini trung-vit
A small woven bamboo basket holding three pale blue-green duck eggs, one more egg resting in front of the basket.
```

```gemini trung-ngong
A small woven bamboo basket holding two big ivory-white goose eggs (clearly larger than chicken eggs), one more big egg resting in front of the basket.
```

```gemini long-tho
A fluffy soft ball / skein of white rabbit-fur wool with a few loose wispy tufts of fur around it, looking light and cuddly.
```

## Bước sau (khi có ảnh)
1. Cắt bằng `gemini-anh.sh cat hinh-vit-ngong-tho` (= `cat_luoi.py`), soát `luoi-so.png`, `chot` ô đạt.
2. Đặt thành `web/src/ui/khoNong/{vit,ngong,tho,trung-vit,trung-ngong,long-tho}.webp` (cùng cách / cỡ với `ga-trang`… hiện có).
3. Thay `thuArt` (`web/src/ui/vatNuoiArt.ts`) cho vịt / ngỗng / thỏ và hình sản phẩm tạm trứng vịt / trứng ngỗng / lông thỏ bằng các webp này (`/ui-apply`).

## Ghi chú khó vẽ
- Gemini hay chép cả bố cục / chữ của ảnh mẫu → nếu có chữ hoặc khung, tạo lại.
- Nền phải kem phẳng, các ô không dính nhau (cat_luoi.py cần khoảng trống giữa ô).

## Kết quả (2026-11-22)
- Ảnh `C:/ai3d/gemini/ra/hinh-vit-ngong-tho/luoi-1.png`, cắt `luoi-so.png`. Người dùng "Chốt cả 6" → 2026-11-22.11.
