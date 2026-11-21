# Phiếu concept: học từ vựng từ mọi vật xung quanh (V-148) — bản chép từ `docs/y_tuong/2026-11-21-hoc-tu-vat.md` cho gemini_tay
- Trạng thái: đã chọn hướng **A + C + Sổ từ** (người dùng 2026-11-21, ảnh lượt 2) — **đã chốt** 2026-11-21.3 (`design/concept/hoc-tu-vat/`)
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
Mobile game UI concept, landscape 16:9, for a cozy children's game in a gentle ancient-Chinese fairy-tale world where kids learn to SAY and UNDERSTAND spoken Chinese vocabulary words (listening + speaking, NOT studying written characters) while exploring. Use the soft low-poly 3D look of the FIRST attached picture (in-game screenshot: pastel matte clay world, chibi child in a pale-blue hanfu with a black hair bun) and the UI materials of the SECOND picture (cream paper, warm wood, vermilion accents, soft rounded shapes). Scene: the chibi child standing in a sunny courtyard garden with a pond with fish, a blooming flower bush, a tree, a wooden door, a white hen. The learning UI is about SOUND: speaker icons, sound waves, a microphone, pinyin. Allowed text ONLY: pinyin with tone marks (yú, huā, shù, mén, jī) shown big, and at most a tiny Chinese character under it (鱼 花 树 门 鸡); NO English, NO Vietnamese, NO other words, no logos.
```

```gemini huong-a
Version A "listen bubbles": small round speech bubbles float just above the nearby objects (pond, flower bush, tree), each with a little speaker icon with sound waves and the pinyin (yú, huā, shù) big; far objects only show a tiny faded speaker dot. The bubble over the pond is tapped and opens a cream paper WORD CARD in the lower right: a cute fish picture, the pinyin "yú" big with a tiny 鱼 under it, a big round speaker button, and a big vermilion MICROPHONE button "say it" with a voice wave bar and a green check mark showing the child said it correctly; the child has a small speech bubble with sound waves coming from the mouth. No title text on the card.
```

```gemini huong-b
Version B "listening lens": the child holds up a round bronze ancient-style magnifying lens; the WHOLE scene outside a big soft circle around the child is clearly dimmed, blurred and grey, while inside the circle the objects that have words (pond fish, flowers, tree, door, hen) glow with a golden outline and emit small golden sound-wave ripples with a tiny speaker icon above each (no characters, pinyin only on the one nearest: "jī" above the hen); a vermilion lens button glowing on the right toolbar shows the mode is on. Must look clearly different from a normal scene: strong focus effect.
```

```gemini huong-c
Version C "listen and find": a friendly old NPC grandpa with a white beard is SPEAKING (big speech bubble from his mouth with only a speaker icon and sound waves, no text); in the upper left a paper quest scroll lists three slots, each slot = a speaker button + a grey silhouette of the hidden thing (fish, flower, door) + an empty stamp circle; the child has found the fish: taps the pond, a red seal stamp with a check lands on the fish slot and its silhouette turns into a colourful fish picture with pinyin "yú" under it; the other two slots are still grey silhouettes.
```

```gemini so-tu
The WORD COLLECTION book open in the centre of the screen (same cream paper + wood frame as the second picture): a two-page album with a tab per place on the right edge; on the pages a grid of round sticker slots, collected ones show a cute object picture + pinyin under it (yú, huā, shù, mén, jī, shuǐ) + a tiny speaker button + a small green "spoken" star badge on some of them; uncollected ones are grey silhouettes with "?"; a progress ribbon at the top with "6/24"; one sticker is pressed and shows a small play wave.
```

## Lượt 2 (người dùng 2026-11-21)
"Đây không phải là học Hán tự mà là học **từ vựng, cách nói**" (memory: mục tiêu học từ vựng HSK). Lượt 1 lấy chữ Hán to làm trung tâm →
câu lệnh đổi sang **nghe – nói**: thẻ trên vật = bong bóng loa + pinyin, thẻ từ có nút nghe + micro "nói theo" + dấu đạt; săn chữ = NPC
**đọc** từ, cuộn giấy chỉ có loa + bóng vật; sổ từ có nút nghe + sao "đã nói". Chữ Hán chỉ nhỏ dưới pinyin.
- Ảnh lượt 2: `C:/ai3d/gemini/ra/hoc-tu-vat/{huong-a,huong-b,huong-c,so-tu}-2.png`. Người dùng chọn **A (bong bóng loa + pinyin trên vật, thẻ từ có
  nghe + micro nói theo) + C (NPC đọc từ, nghe rồi tìm, đóng dấu) + Sổ từ** (ô: hình + pinyin + loa + sao "đã nói"). B (kính nghe) bỏ.
  Ảnh sổ từ Gemini vẽ trùng vài từ (huā, shù, mén ×2) — chỉ lấy bố cục.
