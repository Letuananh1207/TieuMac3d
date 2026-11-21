# Phiếu concept: bong bóng từ trên vật — to, dễ nhận ra (V-176)
- Trạng thái: chờ ảnh (Claude Desktop làm trên Gemini) → người dùng chọn hướng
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
