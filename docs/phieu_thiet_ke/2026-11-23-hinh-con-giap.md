# Phiếu hình minh hoạ: 12 con giáp Việt Nam trên đỉnh nhật quỹ (V-20261123-256)
- Trạng thái: đã chốt (2026-11-23.2) — nét Sơn Hải Kinh bản A, màu đèn hổ phách, không huy hiệu
- Đợi bởi: việc code sprite con giáp lơ lửng trên đỉnh đồng hồ đá (Quảng Trường Khởi Nguyên Trấn) — cần 12 hình theo giờ

Người dùng 2026-11-23: "trên đầu của đồng hồ đá hiện ảnh biểu tượng con vật đúng theo giờ". Chọn: ảnh **nổi lơ lửng trên đỉnh nhật quỹ,
luôn quay về người chơi (sprite)**; 12 con giáp **Việt Nam** (Mão = MÈO, Sửu = trâu, Hợi = lợn). Cùng bộ hình minh hoạ đất sét đã duyệt
(neo `design/models/anh/dan-tranh-cheo.png`, hình tab `design/icons/nguon/trang-phuc.png`): chính diện, mờ, tròn, màu ấm trầm — không cung
đình, không hiện đại, không chữ / chữ Hán (R-HUD-4). Mỗi con = chibi dễ thương nhìn chính diện, nằm trong **huy hiệu tròn** có viền sáng
(kem / vàng nhạt) để đọc rõ từ xa trên cả trời đêm lẫn ngày.

| Ô | Mã hình | Con giáp · giờ |
|---|---|---|
| 1 | cg-ty | Tý — chuột (23–1h) |
| 2 | cg-suu | Sửu — trâu (1–3h) |
| 3 | cg-dan | Dần — hổ (3–5h) |
| 4 | cg-mao | Mão — mèo (5–7h) |
| 5 | cg-thin | Thìn — rồng (7–9h) |
| 6 | cg-ty-ran | Tỵ — rắn (9–11h) |
| 7 | cg-ngo | Ngọ — ngựa (11–13h) |
| 8 | cg-mui | Mùi — dê (13–15h) |
| 9 | cg-than | Thân — khỉ (15–17h) |
| 10 | cg-dau | Dậu — gà (17–19h) |
| 11 | cg-tuat | Tuất — chó (19–21h) |
| 12 | cg-hoi | Hợi — lợn (21–23h) |

Chọn **một ảnh lưới 4×3** (không từng con): `gemini.md` mục "Lưới nhiều hình" khuyên cho hình nhỏ; một lô cùng phong cách, ép đồng đều
giữa 12 con; sprite hiển thị chỉ cỡ ~100–160 px nên không cần độ phân giải cao. Ô nào hỏng → vẽ lại riêng ô đó.

## Câu lệnh Gemini

```gemini-cau-hinh
ten: hinh-con-giap
loai: hinh
tham-chieu: design/models/anh/dan-tranh-cheo.png, design/icons/nguon/trang-phuc.png
mau: khong
luoi: 4x3   # cột x hàng: MỘT ảnh lưới (tỉ lệ 4:3) → cat_luoi.py
```

```gemini chung
Game icon illustration in EXACTLY the same 3D rendering style, material, lighting and colour mood as the two attached images: soft matte clay toy render, smooth rounded chunky shapes, no outlines, soft studio light, warm natural muted colours (wood, ivory, soft vermilion, indigo, moss green). Each cell shows ONE cute chibi animal, FRONT VIEW, facing the viewer straight on, big round head, tiny body, simple friendly face, centred inside a round medal badge: a flat round disc in a soft warm colour with a thin light cream-gold rim (a clear bright rim so it reads from far away against both a dark night sky and a bright daytime sky). The animal and badge together fill about 80 % of the cell, with generous gaps between cells, nothing touching. Plain flat light grey #DDDDDD background, no floor, no cast shadow, no frame. Gentle Vietnamese village / ancient scholar-academy mood — NOT royal, NOT luxurious, NOT modern, no gold ornaments. All 12 animals must look like one matching set (same badge size, same rim, same lighting). NO text, NO letters, NO numbers, NO Chinese characters, NO logos, NO zodiac symbols.
```

```gemini cg-ty
A cute chibi mouse (rat), soft grey-beige fur, big round pink ears, tiny pink nose, small whiskers; badge colour soft indigo blue.
```

```gemini cg-suu
A cute chibi water buffalo (ox), dark slate-grey hide, short curved pale horns, wide pink-grey muzzle; badge colour soft moss green.
```

```gemini cg-dan
A cute chibi tiger, warm orange fur with simple soft dark stripes, cream muzzle, small rounded ears; badge colour soft vermilion red.
```

```gemini cg-mao
A cute chibi domestic CAT (not a rabbit), cream-and-ginger fur, pointed triangular ears, tiny whiskers, round face; badge colour soft peach pink.
```

```gemini cg-thin
A cute chibi Eastern dragon, soft jade-green body, small cream horns, little whiskers, a short curled tail, friendly smile, no fire; badge colour soft teal.
```

```gemini cg-ty-ran
A cute chibi snake coiled in a neat round spiral with its head raised facing the viewer, soft olive-green with a pale cream belly, tiny forked tongue; badge colour soft sand yellow.
```

```gemini cg-ngo
A cute chibi horse head and chest, chestnut brown coat, light cream mane, white blaze on the face, gentle eyes; badge colour soft sky blue.
```

```gemini cg-mui
A cute chibi goat, soft ivory-white wool, small curved horns, tiny beard, floppy ears; badge colour soft lavender.
```

```gemini cg-than
A cute chibi monkey, warm brown fur, round pale-cream face and belly, big round ears, cheeky small smile; badge colour soft coral orange.
```

```gemini cg-dau
A cute chibi rooster, cream-white and soft russet feathers, small red comb and wattle, small yellow beak, a few tail feathers fanning behind; badge colour soft warm yellow.
```

```gemini cg-tuat
A cute chibi dog, light tan fur with a cream chest, floppy ears, round dark nose, happy face; badge colour soft sage green.
```

```gemini cg-hoi
A cute chibi pig, soft rosy-pink skin, round snout with two nostrils, small floppy ears, chubby cheeks; badge colour soft light brown.
```

## Bước sau (khi có ảnh)
1. Ảnh Claude Desktop làm qua `gemini_tay.py` / theo `references/gemini.md`; `bash .claude/skills/ui-design/scripts/gemini-anh.sh cat hinh-con-giap --luoi 4x3`, soát `luoi-so.png` (đúng 12 con, đúng thứ tự, không chữ / số), người dùng duyệt, rồi `chot hinh-con-giap <mã>=<so>,…`.
2. `chot` ghi `design/icons/nguon/cg-*.png` (PNG alpha, vật 84 % khung 512) + `design/icons/xuat/cg-*.webp` (160, WebP q80; thêm `--256` để có `@256`, nên lấy vì sprite 3D có thể to hơn 160 px khi lại gần) + dòng `design/icons/hinh.json` (nhóm `con-giap`).
3. Chép / đổi tên bản nguồn sang `design/icons/con-giap/<ty|suu|dan|mao|thin|ty-ran|ngo|mui|than|dau|tuat|hoi>.png` (không dấu; Tý = `ty`, Tỵ = `ty-ran`); mã hình trong `hinh.json` giữ `cg-<tên>`.
4. Soát viền sáng của huy hiệu không bị cắt mất khi tách nền (nền xám #DDDDDD gần màu kem): nếu loang vào, chỉnh `--ep` hoặc vẽ lại ô đó.

## Kết quả
- 2026-11-23.1: lượt 3 chốt (`C:/ai3d/gemini/ra/hinh-con-giap/luoi-3.png`); lượt 1 huy hiệu đất sét và lượt 2 xu đá khắc bị loại.
- 2026-11-23.2: người dùng muốn cách vẽ Sơn Hải Kinh (giữ màu đèn) → lưới `luoi-shk-a.png` (chọn A, bản B dễ thương hơn bị loại); thay hình 2026-11-23.1.
