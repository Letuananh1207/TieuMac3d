# Phiếu concept: học từ vựng từ mọi vật xung quanh (V-148) — bản chép từ `docs/y_tuong/2026-11-21-hoc-tu-vat.md` cho gemini_tay
- Trạng thái: thảo luận — chờ người dùng xem ảnh minh hoạ + chọn hướng
- Người dùng 2026-11-21: "vì đây là ứng dụng định hướng vừa chơi vừa học nên tôi định tạo 1 tính năng gì đó kiểu ở bất cứ nơi đâu vật thể
  ở gần nào thì đều có thể học được từ vựng từ nó … đây chỉ là ý tưởng nên cần thảo luận hơn và minh họa"

## Đã có trong game
- Học từ HSK 1–2 (304 từ — R-TU-1): màn bài từ (nghe, nghĩa, pinyin, nói theo — R-TU-2/3), lịch ôn (ON), Đấu chữ, sổ từ Tàng Thư Các.
- "Vật học" chỉ ở vài chỗ cố định trong nhà (nút "Học chữ …" — VUNG, `ui/learnButton.ts`); chạm vật trong phòng (`pickObject`).
- Rất nhiều vật đã có trong cảnh và **trùng từ HSK 1–2**: 树 cây · 花 hoa · 水 nước · 鱼 cá · 鸡 gà · 牛 bò · 门 cửa · 桌子 bàn · 椅子
  ghế · 书 sách · 茶 trà · 山 núi · 船 thuyền · 灯 đèn · 家 nhà · 猫/狗 (nếu có) … → không cần dựng vật mới, chỉ **gắn từ vào vật**.

## Ba hướng (có thể ghép)

**A. Thẻ chữ trên vật (đi tới gần là thấy)** — đứng ≤ 3 m một vật có từ → trên vật nổi một **thẻ gỗ nhỏ** (chữ Hán + pinyin, chưa học thì
chỉ hiện "?"). Chạm thẻ → **thẻ từ** (nghe phát âm, nghĩa tiếng Việt, nói theo) → từ vào **Sổ từ** (bộ sưu tập kiểu sticker, mỗi map một
trang, ô đã nhặt có hình vật). Lần đầu nhặt +Văn tiền nhỏ. *Dễ hiểu nhất, học "tình cờ" khi đi chơi.*

**B. Kính soi chữ (bật khi muốn học)** — nút **Kính** trên thanh công cụ: bật → cảnh hơi mờ, **mọi vật có từ quanh mình sáng viền + nhãn
chữ Hán**; chạm vật → thẻ từ. Tắt → cảnh sạch như cũ. *Không làm rối cảnh lúc chơi; trẻ chủ động "đi săn chữ".*

**C. Săn chữ (trò chơi tìm vật)** — NPC / nhiệm vụ ngày đưa phiếu: "Tìm 3 vật: 鱼 · 花 · 门" (chỉ chữ + nghe, không nghĩa) → trẻ đi tìm,
chạm đúng vật → đóng dấu; đủ → thưởng. Dùng lại A hoặc B để chạm vật. *Biến ôn tập thành đi tìm — nhớ lâu (gắn từ với hình + chỗ).*

Gợi ý ghép: **A làm nền** (luôn có, nhẹ) + **C làm nhiệm vụ ngày**; B để sau nếu thấy thẻ A làm rối cảnh.

## Cần quyết
1. Hướng: A / B / C / ghép.
2. Thẻ chữ hiện chữ Hán ngay (học tình cờ) hay "?" tới khi chạm lần đầu (tò mò, không rối)?
3. Từ đã học nối vào **lịch ôn** (ON) không, hay Sổ từ chỉ là bộ sưu tập?
4. Luật R-HUD-4 (chữ Hán chỉ ở nội dung học): thẻ chữ trên vật **là nội dung học** → hợp luật; biển / tên nơi vẫn tiếng Việt.

## Câu lệnh Gemini (minh hoạ — Claude Desktop làm)

```gemini-cau-hinh
ten: hoc-tu-vat
loai: concept
tham-chieu: design/screens/Canh-nha-ta-cong-nam.png, design/concept/tui-do-kieu-moly/giay-son.png
mau: khong
```

```gemini chung
Mobile game UI concept, landscape 16:9, for a cozy children's game in a gentle ancient-Chinese fairy-tale world where kids learn Chinese vocabulary while exploring. Use the soft low-poly 3D look of the FIRST attached picture (in-game screenshot: pastel matte clay world, chibi child in a pale-blue hanfu with a black hair bun) and the UI materials of the SECOND picture (cream paper, warm wood, vermilion accents, soft rounded shapes). Scene: the chibi child standing in a sunny courtyard garden with a pond with fish, a blooming flower bush, a tree, a wooden door, a white hen. Chinese characters are allowed ONLY inside the learning tags described below (simplified Chinese, correct: 鱼 yú, 花 huā, 树 shù, 门 mén, 鸡 jī, 水 shuǐ); NO other text, no Latin letters except the pinyin on the tags, no logos.
```

```gemini huong-a
Version A "word tags": small cute wooden hanging tags float just above the nearby objects (pond: 鱼 yú, flower bush: 花 huā, tree: 树 shù), each with the Chinese character big and pinyin small; tags on far objects are tiny and faded; one tag (鱼) is tapped and opens a cream paper WORD CARD in the lower right: a big 鱼, pinyin yú, a speaker button, a cute fish picture, a round "+1" stamp; at the bottom-left a small notebook icon with a sparkle (the word collection).
```

```gemini huong-b
Version B "magic lens": the child holds up a round bronze magnifying lens (an ancient-style looking glass); the whole scene is slightly dimmed and desaturated EXCEPT the objects that have words, which glow softly with a golden outline and show a floating character label (鱼, 花, 树, 门, 鸡); a vermilion lens button glowing on the right toolbar shows the mode is on.
```

```gemini huong-c
Version C "word hunt": an old friendly NPC grandpa has given a paper quest scroll shown in the upper left: three empty stamp circles with the characters 鱼, 花, 门 (no meaning written) and a small speaker icon next to each; the child stands by the pond tapping it, a red seal stamp "✓" lands on the 鱼 circle with little sparkles; the other two circles are still empty.
```

```gemini so-tu
The WORD COLLECTION book open in the centre of the screen (same cream paper + wood frame as the second picture): a two-page album with a tab per place on the right edge; on the pages a grid of round sticker slots, collected ones show a cute object picture + its character (鱼, 花, 树, 门, 鸡, 水), uncollected ones are grey silhouettes with "?"; a progress ribbon at the top with "6/24".
```
