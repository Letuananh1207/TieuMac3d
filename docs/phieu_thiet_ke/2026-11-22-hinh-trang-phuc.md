# Phiếu hình minh hoạ: 10 món trang phục đợt đầu (V-20261122-240)
- Trạng thái: đã vẽ (2026-11-22.29) — chờ áp (`/ui-apply`, cùng phiếu sách mẫu)
- Đợi bởi: phiếu `2026-11-22-sach-mau-trang-phuc.md` (hình món ở trang sách mẫu + ô Túi đồ tab Trang phục), kế hoạch `docs/tasks/2026-11-22-trang-phuc.md`

Người dùng 2026-11-22: hình từng món làm bằng **ảnh Gemini từng món** (không chụp model 3D). Cùng bộ hình minh hoạ đất sét đã duyệt
(neo `design/models/anh/dan-tranh-cheo.png`, hình tab `design/icons/nguon/trang-phuc.png`): chính diện, mờ, tròn, màu ấm trầm — đồ học trò /
dân làng thời Tống, không cung đình, không hiện đại, không chữ (R-HUD-4). Màu áo giao lĩnh / nón lá khớp ảnh 4 góc đã chốt (2026-11-22.26).

| Ô | Mã hình | Món · vị trí · bộ |
|---|---|---|
| 1 | tp-khan-vuong | Khăn vuông thư sinh · Đầu · Thư sinh |
| 2 | tp-ao-giao-linh | Áo giao lĩnh xanh trúc · Thân · Thư sinh |
| 3 | tp-giay-vai | Giày vải đen · Chân · Thư sinh |
| 4 | tp-tui-sach | Túi sách đeo hông · Trang trí · Thư sinh |
| 5 | tp-non-la | Nón lá tre · Đầu · Nông gia |
| 6 | tp-ao-ngan | Áo ngắn vải thô · Thân · Nông gia |
| 7 | tp-giay-co | Giày cỏ · Chân · Nông gia |
| 8 | tp-tram-hoa-dao | Trâm hoa đào · Đầu · Du xuân |
| 9 | tp-khan-lua | Khăn lụa quàng cổ · Cổ · Du xuân |
| 10 | tp-quat-tron | Quạt tròn · Tay · Du xuân |

## Câu lệnh Gemini

```gemini-cau-hinh
ten: hinh-trang-phuc
loai: hinh
tham-chieu: design/models/anh/dan-tranh-cheo.png, design/icons/nguon/trang-phuc.png, design/models/anh/ao-giao-linh-truoc.png, design/models/anh/non-la-truoc.png
mau: khong
luoi: 5x2   # cột x hàng: MỘT ảnh lưới → cat_luoi.py
```

```gemini chung
Game icon illustration in EXACTLY the same 3D rendering style, material, lighting and colour mood as the first two attached images: soft matte clay toy render, smooth rounded chunky shapes, no outlines, soft studio light, warm natural muted colours (wood, ivory, soft vermilion, indigo, moss green). Clothing items from an ordinary ancient Song-dynasty Chinese village or scholar academy — NOT royal, NOT luxurious, NOT modern, no embroidery, no gold. The third and fourth attached pictures show the exact colours of the robe and the straw hat: keep them. Each item shown ALONE (no person, no mannequin, no hanger, no rack), FRONT VIEW, straight on, seen from very slightly above, filling about 80 % of its cell. Plain flat light grey #DDDDDD background, no floor, no cast shadow, no frame, no badge. NO text, NO letters, NO numbers, NO Chinese characters, NO logos.
```

```gemini tp-khan-vuong
A soft square scholar's head cloth (futou-like square cap of dark charcoal-black cloth #2E3A40), rounded top, two short soft cloth tails hanging at the back.
```

```gemini tp-ao-giao-linh
The bamboo-green cross-collar hanfu robe from the third picture laid flat and spread out like a T (sleeves open): soft green #8FB59A, darker green trim #4F7F63 on the collar, lapel, hem and cuffs, plain tea-brown cloth sash #7A5C45 across the waist.
```

```gemini tp-giay-vai
A pair of simple black cloth shoes with thick white soles, rounded toes, side by side.
```

```gemini tp-tui-sach
A small brown cloth satchel bag with a flap and a long strap, one rolled bamboo scroll peeking out of the top.
```

```gemini tp-non-la
The conical straw-and-bamboo hat from the fourth picture: low gentle cone, wide round brim, straw-yellow weave, brown bamboo rim, short brown cloth chin strap.
```

```gemini tp-ao-ngan
A short farmer's jacket of rough undyed hemp cloth (light khaki #C9B48E, darker seams #8C7550), cross collar, short wide sleeves, a plain cord belt, laid flat like a T.
```

```gemini tp-giay-co
A pair of woven straw sandals (straw-gold #C9A85A with brown cords), side by side.
```

```gemini tp-tram-hoa-dao
A wooden hairpin with a small cluster of pink peach blossoms (#F2A7B8) and two tiny green leaves at its top end, lying diagonally.
```

```gemini tp-khan-lua
A soft light pink silk scarf (#E8A0A8) loosely folded in a gentle loop with both ends hanging down.
```

```gemini tp-quat-tron
A round silk hand fan: cream silk face with a simple painted pink blossom branch, thin warm-wood rim and a short wooden handle with a small vermilion tassel.
```

## Bước sau (khi có ảnh)
1. `gemini-anh.sh cat hinh-trang-phuc` (= `cat_luoi.py`), soát `luoi-so.png`, người dùng duyệt, `chot` → `design/icons/nguon|xuat/tp-*.{png,webp}` + dòng `design/icons/hinh.json` (nhóm `trang-phuc`).
2. Thay hình tạm trên canvas (`SachMau-*`, `TuiDo-trang-phuc-*`) bằng hình chốt.

## Kết quả (2026-11-22)
- Lưới `C:/ai3d/gemini/ra/hinh-trang-phuc/luoi-1.png`; khăn vuông, túi sách vẽ lại `tp-khan-vuong-2.png`, `tp-tui-sach-2.png`. Người dùng "Chốt cả 10" → 2026-11-22.29.
