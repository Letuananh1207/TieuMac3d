# Phiếu hình minh hoạ: hình từng từ gắn vật (học từ vựng từ vật — V-148)
- Trạng thái: chờ làm (người dùng làm qua Claude Desktop: "làm ảnh Gemini phiếu 2026-11-21-hinh-tu-vat")
- Đợi bởi: V-20261121-148 (thẻ từ, ô Sổ từ, bóng dòng cuộn "nghe rồi tìm")

Thiết kế 2026-11-21.3 (`design/concept/hoc-tu-vat/{huong-a,huong-c,so-tu}.png`): thẻ từ có **hình vật** bên trái pinyin, ô Sổ từ có hình
trên pinyin, cuộn nhiệm vụ có **bóng xám** của vật (chưa tìm) → hình màu (đã tìm). Hiện code chưa có hình → ô / thẻ dùng pinyin to,
bóng là "?" (không vẽ tạm bằng CSS). Mỗi từ một hình, **không chữ** (pinyin / chữ Hán do code viết). Bóng xám = code tô xám chính hình
này (không cần vẽ riêng). Phong cách: như hình minh hoạ HUD đã duyệt (`design/icons/nguon/` — đất sét mềm, chính diện, màu dịu, không
viền), neo vào ảnh đàn tranh đã duyệt. Xong → `design/icons/nguon/tu-<mã>.png` → `npm run hinh` (xuất `design/icons/xuat/`), code đọc
theo mã `tu-<mã>` (mã = khoá `VAT_TU` ở `web/src/zones/tuVat.ts`).

15 từ (chỉ HSK 1–2 — R-VAT-1): 水 nước · 鱼 cá · 门 cửa · 家 nhà · 茶 trà · 书 sách · 商店 cửa hàng · 鸡蛋 trứng gà · 牛奶 sữa bò ·
菜 rau · 船 thuyền · 猫 mèo · 狗 chó · 桌子 cái bàn · 字 chữ (tranh chữ).

## Câu lệnh Gemini

```gemini-cau-hinh
ten: hinh-tu-vat
loai: hinh
tham-chieu: design/models/anh/dan-tranh-cheo.png, design/icons/nguon/tui-do.png, design/icons/nguon/nhiem-vu.png
mau: khong
```

```gemini chung
Cute game icon for a cozy children's mobile game set in a gentle ancient-Chinese fairy-tale village. ONE object only, seen from the front (slightly from above), whole object inside the frame, centred, filling about 80% of the square. Render exactly like the attached pictures: smooth soft matte clay / vinyl-toy 3D look (FIRST picture is the approved style anchor; SECOND and THIRD are approved icons of the same game — match their softness, light and colours), rounded chunky shapes, warm pastel colours with gentle gradients, very soft light from the top-left, no outline, no realistic texture. Plain flat light-grey background #DDDDDD, no shadow on the ground, no other objects, NO text, NO letters, NO Chinese characters, square 1:1.
```

```gemini tu-nuoc
WATER: a small round clear blue water splash rising from a little round puddle, two tiny droplets above, a single green reed leaf at the side.
```

```gemini tu-ca
FISH: a chubby round orange koi fish mascot seen from the side (head to the left), one big shiny eye, little rounded fins, soft fan tail.
```

```gemini tu-cua
DOOR: a small ancient Chinese double wooden door, warm brown wood with two round brass ring knockers, under a tiny grey tiled roof eave, set in a cream wall piece.
```

```gemini tu-nha
HOUSE: a tiny cosy ancient Chinese cottage: cream walls, warm wooden door and lattice window, a soft grey tiled roof with gently curved eaves.
```

```gemini tu-tra
TEA: a round celadon-green teapot with a small matching teacup beside it, a little curl of steam from the cup.
```

```gemini tu-sach
BOOK: an ancient Chinese thread-bound book lying slightly open, soft indigo-blue cover, cream pages, simple stitch binding on the spine (no writing on it).
```

```gemini tu-cua-hang
SHOP: a tiny village market stall: a small wooden counter with a red-and-cream striped cloth awning, two little baskets of round fruit on the counter.
```

```gemini tu-trung
EGGS: three round warm-cream chicken eggs nestled in a small woven straw nest.
```

```gemini tu-sua
MILK: a small round ceramic milk jug (cream white with a soft blue band) and a little cup of white milk beside it.
```

```gemini tu-rau
VEGETABLES: a small bundle of fresh leafy green bok choy and one round radish with green leaves, tied with a straw string.
```

```gemini tu-thuyen
BOAT: a little wooden river boat with a round woven bamboo canopy in the middle, floating on a tiny flat blue water patch.
```

```gemini tu-meo
CAT: a chubby cute orange-and-cream cat sitting and facing the viewer, big round eyes, tiny smile, curled tail.
```

```gemini tu-cho
DOG: a chubby cute cream-and-light-brown puppy sitting and facing the viewer, floppy ears, big round eyes, tiny tongue out.
```

```gemini tu-ban
TABLE: a small low ancient Chinese wooden table, warm reddish-brown wood with gently curved legs, completely empty on top.
```

```gemini tu-chu
CALLIGRAPHY: a small hanging scroll painting on a wooden rod, cream paper with ONE abstract soft black ink brush swirl (NOT a real character, NOT any letter), a tiny red seal square in the corner, plus a brush resting beside it.
```
