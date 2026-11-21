# Phiếu concept: bong bóng từ trên vật — to, dễ nhận ra (V-176)
- Trạng thái: đã chốt (2026-11-21.38) — hình tròn nổi, ruột sách mở
- Đợi bởi: V-20261121-176

Người dùng 2026-11-21: "hiện nay bong bóng từ đang nhỏ và khó nhận ra bạn có ý tưởng cải thiện nào không hãy vẽ minh họa các đề xuất".
Hiện (V-162/167): bong bóng kem nhỏ (chữ Hán 30 px + pinyin 12 px), không loa, nảy nhẹ khi mới hiện; vật xa chỉ chấm tròn 12 px;
bong bóng gần nhất có viền sáng + ô phím "F" (máy tính). Ảnh hiện trạng: `design/screens/PhimTu-bong-ngang.png`.

## Ba hướng đề xuất

- **A. Thẻ có hình** — bong bóng to gấp ~2, bên trái là **hình minh hoạ của từ** (hình Gemini V-157, vd. bát trà cho 茶), bên phải chữ
  Hán to + pinyin; viền màu theo cấp HSK (ngọc HSK 1, son HSK 2); từ **chưa nhặt** có ngôi sao lấp lánh ở góc, đã nhặt thì không.
  Nhìn hình là biết từ thuộc vật nào, trẻ chưa biết chữ cũng nhận ra.
- **B. Dấu sáng trên đầu vật kiểu nhiệm vụ** — trên vật nổi một **đèn lồng / ngọc sáng nhỏ nhấp nhô** có tia sáng xoay (giống dấu "!"
  của game nhập vai), đứng xa vẫn thấy; lại gần ≤ 3 m thì đèn **nở ra thành thẻ** chữ Hán + pinyin. Vật chưa nhặt đèn vàng sáng, đã nhặt
  đèn bạc mờ.
- **C. Vòng sáng dưới chân vật + bảng gỗ** — dưới vật có **vòng sáng nhạt trên mặt đất** (như vòng truyền tống thu nhỏ) để biết vật nào
  học được; trên vật là **bảng gỗ treo** (như biển hiệu cổ) ghi chữ Hán to, pinyin nhỏ. Vật gần nhất vòng sáng rõ hơn + bảng to hơn.

Chung cho cả ba: cỡ tối thiểu trên màn (không teo khi xa camera), chữ Hán ≥ 44 px ở bong bóng gần nhất; giữ phím F / chạm như cũ.

## Câu lệnh Gemini

```gemini-cau-hinh
ten: bong-tu
loai: concept
tham-chieu: design/screens/BongTu-vuon-rau.png, design/screens/PhimTu-bong-ngang.png, design/concept/tui-do-kieu-moly/giay-son.png
mau: khong
```

```gemini chung
Mobile game UI concept, landscape 16:9, for a cozy children's game in a gentle ancient-Chinese fairy-tale world where kids learn Chinese vocabulary by walking near objects. Keep the soft low-poly 3D world and the chibi child in a pale-blue hanfu with a black hair bun from the FIRST and SECOND attached in-game screenshots (a courtyard with a tea table, a pond with fish, vegetable beds), and the UI materials of the THIRD picture (cream paper, warm wood, vermilion accents, rounded shapes). The goal: the word markers above objects must be BIG, friendly and instantly noticeable. Chinese characters allowed ONLY inside the word markers (simplified: 茶 chá on the tea table, 鱼 yú over the pond, 菜 cài over the vegetable bed); NO other text, no logos.
```

```gemini huong-a
Version A "picture tag": above each nearby object a large cream paper tag (about twice the size of a normal speech bubble) with a rounded wooden-tone border colored jade-green, a small tail pointing to the object; inside, on the left a cute clay-style illustration of the word (a small teapot with a cup for 茶, a little fish for 鱼, a leafy vegetable for 菜), on the right the Chinese character very big and the pinyin small under it; one tag (the nearest, 茶) is larger and has a soft golden glow; tags of words not collected yet have a small twinkling star in the corner.
```

```gemini huong-b
Version B "glowing lantern markers": above each learnable object floats a small glowing paper lantern / jade orb that bobs gently with soft rotating light rays, clearly visible even from far away (like a quest marker); the nearest object's lantern has opened into a cream paper card showing the Chinese character big and pinyin small; far objects only show the glowing lantern; one already-learned object has a dim silver lantern instead of gold.
```

```gemini huong-c
Version C "ground ring + wooden sign": under each learnable object a soft glowing pale-gold ring lies on the ground (like a small magic circle); above the object hangs a small antique wooden signboard on two short ropes with the Chinese character carved big and pinyin small; the nearest object has a brighter ring and a bigger signboard.
```

## Lượt 2 — dấu từ nhìn từ XA (người dùng 2026-11-21)

Lượt 1 (A thẻ có hình · B đèn lồng · C vòng sáng + biển gỗ, ảnh `C:/ai3d/gemini/ra/bong-tu/huong-{a,b,c}-1.png`) vẽ bong bóng khi lại gần.
Người dùng: "ý tôi không phải bong bóng từ khi lại gần mà là bong bóng khi nhìn từ xa" — cần đổi **dấu ở vật xa** (hiện chấm tròn 12 px,
khó thấy). Ba hướng mới, cảnh nhìn rộng, nhân vật ở gần, các vật học được ở xa 10–30 m:

- **D. Huy hiệu hình** — vật xa hiện **huy hiệu tròn giấy kem có hình minh hoạ của từ** (hình V-157), cỡ cố định trên màn (~ 56 px),
  nhấp nhô nhẹ; chưa nhặt có sao nhỏ; không chữ Hán (chữ chỉ hiện khi lại gần). Nhìn hình biết ngay "ở đó có cá / trà / rau".
- **E. Cột sáng** — trên vật xa có **cột sáng mờ màu vàng ngọc bốc lên trời** + đốm đèn nhỏ ở đỉnh (như dấu điểm nhiệm vụ), thấy từ
  bên kia sân, kể cả khi vật bị cây / tường che một phần.
- **F. Đồng xu chữ** — vật xa hiện **đồng xu tròn kem viền son có chữ Hán** (cỡ cố định ~ 52 px, chữ ~ 30 px) + vòng sóng toả nhẹ;
  vật ngoài màn hình có **mũi tên nhỏ ở mép màn** chỉ hướng.

```gemini huong-d
Version D "picture badges seen from far away": a WIDE view of the courtyard, the child stands in the near foreground, and the learnable objects (tea table, fish pond, vegetable bed, also a well and a bamboo grove) are FAR away (10 to 30 meters). Above each far object floats a round cream paper badge with a thin warm-wood rim, containing ONLY a cute clay-style picture of the word (teapot and cup, little orange fish, leafy vegetable, wooden bucket, bamboo shoot) and NO characters; every badge has the same clearly readable size on screen even when the object is far; uncollected ones have a tiny twinkling star; badges bob gently. Chinese characters appear nowhere in this version.
```

```gemini huong-e
Version E "light pillars seen from far away": a WIDE view of the courtyard, the child stands in the near foreground, and the learnable objects (tea table, fish pond, vegetable bed, a well, a bamboo grove) are FAR away (10 to 30 meters). From each far learnable object rises a soft translucent pale-gold light pillar into the sky with a small glowing jade orb at its top, like a quest location marker, clearly visible across the whole courtyard even when the object is partly hidden behind a tree or wall; one already-learned object has a faint silver pillar. Small Chinese characters may appear only inside the orbs (茶, 鱼, 菜).
```

```gemini huong-f
Version F "character coins with edge arrows": a WIDE view of the courtyard, the child stands in the near foreground, and the learnable objects (tea table, fish pond, vegetable bed, a well) are FAR away (10 to 30 meters). Above each far object floats a round cream coin-shaped marker with a vermilion rim showing one big Chinese character (茶, 鱼, 菜, 井), all coins the same clearly readable size on screen, each with a soft expanding ripple ring; at the right edge of the screen a small vermilion arrow marker with a tiny coin points toward an off-screen learnable object.
```

## Lượt 3 — một ký hiệu chung (người dùng 2026-11-21)

Lượt 2 (D huy hiệu hình · E cột sáng · F đồng xu chữ, ảnh `huong-{d,e,f}-1.png`): người dùng "Không tôi chỉ cần 1 ký hiệu hay gì đó để
người dùng biết đó là nơi có chú thích từ có thể học là được" — vật xa chỉ cần **một ký hiệu giống nhau** cho mọi vật (không hình từ,
không chữ), dễ thấy hơn chấm 12 px. Một ảnh 2 × 2, mỗi ô một ký hiệu ứng viên trong cùng cảnh nhìn xa.

```gemini ky-hieu
ONE single image split into a 2 x 2 grid of four equal panels separated by thin cream gaps, NO text, NO numbers, NO Chinese characters anywhere. Every panel shows the same WIDE low-poly courtyard view (tea table, fish pond, vegetable bed, a well), the chibi child in a pale-blue hanfu in the near foreground, and the learnable objects FAR away; above every far learnable object floats the SAME small marker symbol (all markers in a panel identical, clearly visible, about the size of a fingertip on a phone screen, gently bobbing). Panel top-left: a round cream paper bubble with a warm-wood rim and a tiny ink brush icon inside. Panel top-right: a small floating jade-green gem pendant with a vermilion tassel and a soft glow. Panel bottom-left: a cream speech bubble with three dark dots. Panel bottom-right: a soft golden four-point sparkle star with a faint halo.
```
- Kết quả lượt 3 (`C:/ai3d/gemini/ra/bong-tu/ky-hieu-1.png`: bút lông · ngọc bội · bong bóng "…" · sao lấp lánh): người dùng "không hài lòng" — chờ người dùng nói rõ muốn ký hiệu kiểu gì.

## Lượt 4 — hình tròn nổi có ký hiệu "từ mới" (người dùng 2026-11-21)

Người dùng: "tôi nghĩ là 1 hình tròn nổi bên trong có ký hiệu gì đó để người dùng biết là từ mới". Cùng một khung tròn (đĩa kem dày
kiểu đất sét, viền son, bóng nhẹ, cỡ cố định trên màn, nhấp nhô) — 4 kiểu ruột: chấm than · sách mở · sao lấp lánh · dấu cộng.

```gemini tron-moi
ONE single image split into a 2 x 2 grid of four equal panels separated by thin cream gaps, NO text, NO letters, NO numbers, NO Chinese characters anywhere. Every panel shows the same WIDE low-poly courtyard view (tea table, fish pond, vegetable bed, a well), the chibi child in a pale-blue hanfu in the near foreground, the learnable objects FAR away; above every far learnable object floats the SAME round marker: a thick clay-style cream disc with a vermilion rim and soft drop shadow, clearly visible (about fingertip size on a phone screen), gently bobbing, with a symbol inside meaning "new word here". In the corner of each panel show the same marker enlarged as a close-up. Panel top-left: inside the disc a bold vermilion exclamation mark. Panel top-right: inside the disc a small open book. Panel bottom-left: inside the disc a golden four-point sparkle star. Panel bottom-right: inside the disc a bold jade-green plus sign.
```
- Kết quả lượt 4 (`tron-moi-1.png`): người dùng chọn **sách mở** → chốt 2026-11-21.38, ảnh `design/concept/bong-tu/`.
