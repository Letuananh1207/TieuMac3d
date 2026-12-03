# Trò Long Cung = ôn từ giáo trình 《新HSK教程4》 theo bài — nghiên cứu lại cả 4 trò (V-322)
- Ngày: 2026-12-04 · Hệ thống (khung 摩尔庄园): trò chơi nhỏ + sưu tập · Việc: V-322 (chỉ nghiên cứu + đề xuất, chưa sửa code)
- Trạng thái: **đã quyết (2026-12-04)** — đợt 1 V-324 (hệ chung + 4 trò cũ chạy theo bài), đợt 2 V-325 (cơ chế mới)

> **Người dùng quyết 2026-12-04 — ĐÈ lên mọi chỗ khác trong phiếu:**
> - **KHÔNG có bất kỳ cơ chế ôn lại từ nào** ("tôi đã nói là không có việc ôn lại từ rồi" — lịch ôn đã bỏ từ V-206): **bỏ** Leitner / hộp /
>   lịch ôn ngắt quãng, "từ đến hạn", **Ôn hôm nay**, kho **thuộc từ** / % thuộc / "+n từ thuộc", **từ sai quay lại** trong ván, chen từ bài khác.
> - Mỗi màn = **1 bài** giáo trình, **chỉ từ của bài đó**, **không khoá** (chọn bài nào cũng được).
> - **Bỏ 3 mạng / thua**: ván chạy hết số lượt; **sao 1–3 theo % đúng lần đầu** (≥ 90 % ★★★ · ≥ 70 % ★★ · ≥ 50 % ★); điểm trò (R-DIEM) theo sao.
> - **Đổi tên 4 trò**: Câu cá → **Câu chữ ghép từ** (Quy Thừa Tướng) · Đưa cá → **Cua về vỏ** (Cua Tướng) · Xâu chuỗi ngọc → **Dây ngọc thành
>   câu** (Long Nữ) · Mò ngọc trai → **Lặn theo tiếng tù và** (Tôm Binh).
> - Làm luôn, không chờ ảnh minh hoạ.
> - Các mục ôn bên dưới giữ làm tư liệu, đánh dấu **(BỎ)**. Dạng dễ / khó "theo hộp của từ" → thay bằng theo lượt trong ván (nửa sau khó hơn).
- **Thay phiếu** `2026-12-03-tro-long-cung-lam-lai.md` (V-313 + §7 V-320): phiếu cũ giữ làm tư liệu (game mẫu, khung hoạt hình cắt mảnh / nền
  3 lớp / chủ trò vào màn vẫn dùng được), nhưng **phương án A / B từng trò và cách chia màn ở đó không còn là đề xuất**.
- Người dùng (2026-12-04): trò Long Cung dùng để **ôn tập từ vựng giáo trình 《新HSK教程4》 theo bài**
  (`web/src/zones/giaoTrinh/hskK4.ts`: 20 bài, 37–43 từ / bài), **1 bài / màn, không khoá màn**; "**phải nghiên cứu lại tất cả các trò
  chơi để đạt được mục tiêu**". Người dùng đã chê bản hiện tại: "sơ sài, cách chơi nhàm (chỉ chạm chọn đáp án), hình / hoạt hình đơn giản".
- Giữ nguyên: trò là **màn 2D phủ lên cảnh** (memory "Trò chơi là 2D"); 4 chủ trò NPC + chủ đề biển Long Cung; chữ Hán **chỉ** là nội dung
  học, HUD / biển / tên chỉ tiếng Việt (R-HUD-4); màn ngang 844 × 390 (R-TRO-9); đóng băng đồng hồ (R-TRO-15); nhạc + tiếng từng trò (R-TRO-18);
  quỹ điểm riêng từng trò + đổi quà ở chủ trò (R-DIEM).

## 1. Nghiên cứu — khoa học ôn từ

| Nguyên lý | Bằng chứng (tóm tắt) | Rút ra cho trò |
|---|---|---|
| **Gợi nhớ (retrieval) hơn đọc lại** | Karpicke & Roediger 2008 (*Science*, từ vựng ngoại ngữ): khi đã nhớ ra được một lần, **đọc lại thêm không giúp gì**, **gợi nhớ lại nhiều lần** mới giúp; người học không tự biết điều này | Mỗi lượt chơi phải là **một lần lấy từ ra khỏi trí nhớ**, không phải "xem thẻ". Không có màn "xem lại danh sách" trong trò |
| **Lặp lại giãn cách** (spacing) | Cepeda et al. 2006 (meta 317 thí nghiệm): ôn giãn cách hơn ôn dồn; khoảng cách tốt ≈ 10–20 % thời gian muốn nhớ. Nakata 2015: có giãn cách quan trọng hơn kiểu giãn (tăng dần chỉ nhỉnh hơn đều). Settles & Meeder 2016 (Duolingo): mô hình nửa-đời-nhớ dự đoán tốt hơn Leitner nhưng **Leitner là bản đầu của Duolingo** | **(BỎ — không lịch ôn)** ~~Leitner 5 hộp~~ —  (đơn giản, giải thích được cho người học), khoảng 1 · 2 · 4 · 8 · 16 ngày. **Mỗi từ lên tối đa 1 hộp / ngày** (chơi đi chơi lại trong ngày không "nhồi" lên thuộc) |
| **Gợi nhớ lặp trong một phiên** | Nakata 2017 (SSLA, 98 người học, 1 / 3 / 5 / 7 lần): lặp nhiều lần trong phiên có ích nhưng **lợi giảm dần**; giãn giữa các phiên mới quyết định | **(BỎ quay lại)** ~~từ sai quay lại sau 3–5 lượt~~; từ đúng không hỏi lại trong ván |
| **Nhận diện → gợi nhớ chủ động** | Nakata (luận án): 4 kiểu gợi nhớ (nhận diện / gợi nhớ × hiểu / sản sinh); **nhận diện** dễ và tốt cho nối chữ–nghĩa; **gợi nhớ sản sinh** khó hơn, điểm lúc tập thấp hơn nhưng **tốt cho nhớ mặt chữ** | Chu trình một từ: **nhận ra** (chữ → nghĩa) → **nghe ra** (âm → chữ) → **tự dựng lại** (nghĩa → ghép chữ / pinyin) → **dùng** (điền vào câu). Từ ở hộp thấp hỏi kiểu dễ, hộp cao hỏi kiểu khó |
| **Khó vừa đủ** (desirable difficulty) + **xen kẽ** | Bjork & Kroll 2015: giãn cách, xen kẽ làm lúc tập chậm hơn nhưng nhớ bền hơn; với **cùng một mục** (từ vựng) thì **giãn cách** là đòn bẩy chính, xen kẽ có ích khi các mục dễ lẫn. Firth et al. 2021: hai "khó" cộng lại không chắc tốt gấp đôi | Nhiễu **gần** (cùng bài, cùng chữ, gần âm, gần mặt chữ: 将来 / 奖学金, 硕士 / 博士, 入 / 人) ở nửa sau ván; ~~xen 4 dạng ở "Ôn hôm nay"~~ (BỎ); không chồng khó thao tác + khó chữ cùng lúc (lượt chữ khó thì vật chậm lại) |
| **Mã kép** (dual coding) | Paivio: chữ + hình tạo hai vết nhớ. Li et al. 2022: thêm kênh **không chắc** tốt hơn — chữ + âm đều là kênh lời, dồn quá tải | **Âm đọc ngay khi chốt đúng / sai** (R-AM-5) + pinyin + nghĩa hiện 0,8 s; hình minh hoạ chỉ là **phần thưởng sưu tập** (từ HSK 4 phần lớn trừu tượng — 经济, 适应 — không vẽ được), không đặt hình làm gợi ý trong lượt |
| **Phản hồi tức thì** | Duolingo / Skritter: sửa ngay, từ hay sai đẩy lên đầu hàng | Sai → **hiện đáp án đúng + đọc âm** 1 s rồi mới đi tiếp (không chỉ báo "sai") |
| **Độ dài phiên** | ATD (khảo sát 144 người làm đào tạo): hoạt động hiệu quả nhất **2–5 phút**; Duolingo: ~15 phút / ngày, phiên rất khác nhau | **Ván 2–3 phút, 12 lượt**; "Ôn hôm nay" 12 từ. Một ngày lý tưởng = 1 ván / trò ≈ 10 phút |

**Áp vào một bài 40 từ**
- **(BỎ — thay: ván 12 lượt = 12 từ khác nhau của bài, ưu tiên từ chưa hỏi trong lần mở trò, không lặp từ sai)** ~~**Ván** = 12 lượt ≈ 10 từ khác nhau + 2 lượt ôn lại từ vừa sai. Chọn từ theo thứ tự: (1) từ **sai gần đây** của bài, (2) từ **đến hạn**,
  (3) từ **chưa gặp** ở dạng của trò này, (4) từ hộp thấp nhất. → 4 ván / trò phủ hết bài; 4 trò cùng góp một trạng thái thuộc từ.~~
- **Thứ tự gợi ý** (không khoá): Cua → Tôm → Quy → Long Nữ (nhận → nghe → dựng → dùng). Trò nào cũng chơi được bài nào; trò tự chọn
  **kiểu dễ / khó theo hộp của từ**.
- **(BỎ)** ~~**"Đã thuộc"** = từ ở **hộp ≥ 4**: tức đúng ở ≥ 4 ngày khác nhau liên tiếp không sai, **và** ít nhất một lần đúng ở dạng chủ động (Câu
  chữ / Dây ngọc) hoặc nghe (Lặn theo tiếng). Dạng nhận diện (Cua) chỉ đẩy từ tới **hộp 3** — chơi một trò không đủ "thuộc", đúng tinh
  thần "nhận ra chưa phải nhớ được".~~

## 2. Nghiên cứu — game ôn từ giữ chân người chơi

| Game | Cơ chế cốt lõi | Vì sao giữ chân | Lấy gì |
|---|---|---|---|
| **Duolingo — Match Madness** | 2 cột (tiếng mình / tiếng học), ghép đôi tính giờ, nhiều nấc, số cặp tăng mỗi nấc, ô vừa ghép được thay ô mới | áp lực giờ + "điểm mốc" giữ thưởng khi hết giờ; ghép nhanh = cảm giác giỏi | **Cua về vỏ**: ghép đôi tốc độ, bàn tự nạp, mốc giữa ván |
| **Quizlet — Match / Blast** (Gravity đã gỡ) | Match: đua ghép 6 cặp, **sai cộng 1 s**; Blast: đáp án trên thiên thạch bay, bắn trúng cái đúng | phạt bằng thời gian (không mất mạng) giữ người chơi chơi tiếp; chuyển động làm trắc nghiệm có kỹ năng | phạt **thời gian thay mạng**; đáp án đang **di chuyển** (Lặn theo tiếng) |
| **Skritter** | **viết** chữ chấm từng nét; SRS đẩy chữ hay sai lên đầu; học: nghĩa + âm + thanh rồi mới viết | gợi nhớ sản sinh mặt chữ; hàng "đến hạn" rõ ràng | Câu chữ **ghép từng chữ** (gần nhất với "tự dựng mặt chữ" mà không tập viết — R-TU-1 người dùng không muốn tập viết); hàng đến hạn |
| **HelloChinese** | Game Center: Matching, Word Recognition; 9 trò luyện nghe / đọc / chữ; nghe rồi chọn pinyin | mỗi kỹ năng một trò ngắn | **mỗi trò một kỹ năng**; dạng nghe → pinyin |
| **Drops** | ván ≤ 5 phút, kéo từ vào hình, đọc âm mỗi lần thấy từ, không gõ phím | phiên ngắn, đẹp, âm liên tục | âm mỗi lần chốt; không gõ phím (phiếu cũ) |
| **Kahoot / Quizlet Blast** | đồng hồ + nhạc căng | nhịp | đồng hồ hiển thị bằng **thuỷ triều / khí bọt** (hình, không số) |
| **Wordscapes / Word Cookies** | vuốt nối chữ thành từ | "tự tìm ra" từ = gợi nhớ chủ động | ý **dựng từ từ mảnh** (Câu chữ) |
| **摩尔庄园** trò nhỏ (连连看, 消消乐, 泡泡龙) + câu cá | trò quen tay, ván ngắn, thưởng lần đầu + vé đổi đồ ở NPC (`docs/tham_khao/moly/diem-tro-choi.md`); câu cá đọc vòng sóng rồi kéo | vòng thưởng + sưu tập | 连连看 ≈ ghép đôi (Cua); sổ sưu tập; đổi quà NPC (đã có R-DIEM) |
| Mẫu giải trí hợp biển | **Endless runner / lái làn** (Subway Surfers), **Zuma** (chuỗi trôi về hố), **Flight Control**, **Fruit Ninja**, **whack-a-mole**, **memory match**, bubble shooter, merge | mỗi cái **một động từ** riêng | Lặn theo tiếng = lái làn; Dây ngọc = chuỗi trôi (Zuma rút gọn, chữ **nằm ngang không xoay** để đọc được); Câu chữ = quăng – kéo (câu cá) |

**Bài học**: (1) Match Madness / Quizlet Match cho thấy **ghép đôi tính giờ** là trò ôn từ "nghiện" nhất mà rẻ — hợp **nhận diện**; (2) đáp án
**đang chuyển động** + phạt thời gian thay mạng biến trắc nghiệm thành kỹ năng; (3) mỗi trò **một kỹ năng** (HelloChinese, Skritter) — đúng
yêu cầu "4 trò phủ chu trình học"; (4) không trò nào bắt "xem lại danh sách" — tất cả là **lấy ra**.

## 3. Bốn trò làm lại

| # | Trò (tên mới) | Chủ trò | Dạng nhớ | Cơ chế (động từ) | Ván | Công |
|---|---|---|---|---|---|---|
| 1 | **Cua về vỏ** (thay "Đưa cá về hang") | Cua Tướng | **Nhận diện**: chữ → nghĩa (hộp 0–2) · chữ → pinyin (hộp ≥ 2) | **Ghép đôi tốc độ** kiểu Match Madness: kéo cua ký cư (chữ) vào vỏ ốc (nghĩa); thuỷ triều là đồng hồ | 90 s, ~16 cặp | **M** |
| 2 | **Lặn theo tiếng tù và** (thay "Mò ngọc trai") | Tôm Binh | **Nghe**: âm → chữ (hộp thấp) · âm câu → từ trong câu (hộp cao) | **Lái làn** kiểu endless runner: Tiểu Mặc tự bơi sang phải, kéo ngón lên / xuống 3 làn, bơi vào bong bóng mang chữ vừa nghe, né sứa | 12 lượt ≈ 2,5 phút | **M** |
| 3 | **Câu chữ ghép từ** (thay "Câu cá") | Quy Thừa Tướng | **Gợi nhớ chủ động**: nghĩa → **ghép từng chữ** của từ (hộp ≥ 1) · chữ → **ghép pinyin** từng âm tiết (hộp ≥ 3) | **Quăng – câu theo thứ tự**: cá mang **một chữ** bơi; kéo ngón ngắm quăng lưỡi, câu đúng chữ theo thứ tự (奖 → 学 → 金) | 10 từ ≈ 3 phút | **M–L** |
| 4 | **Dây ngọc thành câu** (thay "Xâu chuỗi ngọc") | Long Nữ | **Dùng trong câu**: điền từ vào câu ví dụ (cloze) · sắp lại trật tự 2 từ (hộp cao) | **Chuỗi trôi kiểu Zuma rút gọn**: câu là dây ngọc **nằm ngang** trôi chậm về xoáy nước; bắn ngọc từ vỏ ốc vào khe trống | 8 câu ≈ 3 phút | **M–L** |

Chung cả 4 (lấy từ phiếu cũ §3, vẫn đúng): hoạt hình **cắt mảnh** (2–4 mảnh / sprite, xoay `sin`), **nền 3 lớp**, **chủ trò đứng trong màn**
(4 tư thế: chờ · khen · tiếc · hô) + thoại 1 câu tiếng Việt, **combo 3 / 5** → "Sóng Vàng" 6 s (điểm × 2), **đọc âm khi chốt từ**. Ngân sách
Canvas 2D: ≤ ~50 `drawImage` / khung, ≤ 60 hạt, không `shadowBlur` / `ctx.filter`, chữ Hán vẽ sẵn ra canvas phụ, atlas webp ≤ 2 MB / trò,
đo fps trước / sau (≥ 30).

**Bỏ "3 mạng / thua"** (đề xuất): ôn thì phải chơi hết ván — trò dừng giữa chừng là bớt lượt gợi nhớ. Áp lực bằng **thời gian / khí / thuỷ
triều**; **sao theo % đúng lần đầu**: ≥ 90 % ★★★ · ≥ 70 % ★★ · ≥ 50 % ★ (dưới 50 % vẫn hết ván, 0 sao, từ sai vào hàng ôn).

### 3.1 Cua về vỏ — Cua Tướng · nhận diện
- **Thao tác + nhịp**: bãi cát chia đôi: **trái 4 cua ký cư** trần (mỗi con giơ một bảng chữ Hán), **phải 4 vỏ ốc** (mỗi vỏ một bảng nghĩa
  ngắn). **Kéo cua vào vỏ đúng nghĩa** (hoặc chạm cua rồi chạm vỏ). Đúng → cua chui vào vỏ, vỏ lắc, đọc âm từ, cặp mới bò vào từ mép màn sau
  0,4 s (bàn **tự nạp**, không chờ hết bàn). Sai → vỏ kẹp càng, cua bật lại, **−3 s thuỷ triều**, cặp đúng nháy xanh 0,6 s.
  Đồng hồ = **thuỷ triều rút** (vạch nước bên phải hạ dần); mốc giữa ván (45 s) Cua Tướng gõ trống → +10 s nếu combo ≥ 5.
- **Dạng**: hộp 0–2 → vỏ ghi **nghĩa**; từ hộp ≥ 2 → vỏ ghi **pinyin** (nhận cách đọc — dạng c). Nửa sau ván bàn có **cặp dễ lẫn** cùng lúc
  (本科 / 研究生 / 硕士 / 博士 cùng bàn).
- **Ví dụ ván bài 1** (giây 0): trái 硕士 · 博士 · 签证 · 适应; phải "thích nghi" · "tiến sĩ" · "thạc sĩ" · "visa". Người chơi kéo 签证 → "visa"
  (đúng, đọc *qiānzhèng*), kéo 硕士 → "tiến sĩ" (sai: vỏ kẹp, −3 s, "thạc sĩ" nháy). Giây 50: 奖学金 xuất hiện, vỏ ghi pinyin *jiǎngxuéjīn* ·
  *jiānglái* · *jiāoliú* · *jiàoshī*. Hết 90 s: 17 cặp, đúng lần đầu 14 → 82 % ★★; 3 từ sai vào hàng ôn.
- **Hình + hoạt hình**: cua ký cư cắt mảnh (càng giơ bảng, chân bò lách cách, mắt cuống ngó), vỏ ốc 6 kiểu (ốc xoắn, sò, ốc tù và…) lắc khi
  nhận cua, cua mặc vỏ chạy ra biển lớp nền; Cua Tướng đứng giữa trên tảng đá giữ trống; Tiểu Mặc ngồi xổm cạnh bãi cổ vũ. Vạch thuỷ triều
  là gợn nước + bọt. **Cảm giác**: "tách" khi cua chui vào vỏ, rung nhẹ 80 ms khi sai, combo → cua nhảy múa, trống dồn.
- **Công M**. **Rủi ro**: 8 bảng chữ trên 390 điểm cao → 2 cột × 4 hàng, bảng ≥ 48 điểm cao, chữ ≥ 22 px; kéo dài ngón che chữ → cho phép
  **chạm – chạm**; nghĩa dài ("thương mại, mậu dịch") → dùng **nghĩa ngắn** 1 cụm.

### 3.2 Lặn theo tiếng tù và — Tôm Binh · nghe
- **Thao tác + nhịp**: màn **cuộn ngang tự động**, Tiểu Mặc đội mũ bọt bơi sang phải; **kéo ngón lên / xuống** đổi 3 làn nước. Tôm Binh bơi
  trước, mỗi lượt **thổi tù và đọc từ** (âm R-AM-5; nút loa nghe lại, mỗi lượt 1 lần). 2,5 s sau, phía trước hiện **cột 3 bong bóng** (mỗi làn
  một bong bóng mang chữ); bơi **xuyên** bong bóng đúng → nổ thành ngọc trai bay vào túi + pinyin + nghĩa hiện 0,8 s. Xuyên sai → bong
  bóng vỡ xám, đáp án đúng nháy, **mất 1 khí**. Giữa các cột: **sứa** (chạm → choáng 1 s, chậm lại), **luồng nước** đẩy làn.
  Thanh **khí bọt** = đồng hồ mềm (khí hết → bơi chậm, không thua; mỗi ngọc +1 khí).
- **Dạng**: hộp thấp → nghe **từ** → chữ (dạng e); nhiễu gần âm cùng bài (*jiàoshī* 教师 / 交流 / 教育). Hộp ≥ 3 → nghe **câu ví dụ** → bơi vào
  từ **có trong câu** (2 trong 3 bong bóng là từ của bài). Tốc độ cuộn tăng trong ván (lượt 1–4 chậm, 9–12 nhanh).
- **Ví dụ ván bài 1**: lượt 1 nghe *shítáng* → bong bóng 食堂 · 适应 · 申请 → bơi làn giữa vào 食堂 ✓. Lượt 5 nghe *shìyìng* → 适应 · 食堂 ·
  硕士 (gần âm) → bơi nhầm 硕士, bong bóng xám, 适应 nháy, câu này quay lại ở lượt 9. Lượt 11 (từ hộp 3) nghe câu *"Wǒ xiǎng shēnqǐng
  jiǎngxuéjīn."* → bong bóng 申请 · 签证 · 贸易 → 申请 ✓.
- **Hình + hoạt hình**: nền cuộn 3 lớp (rạn xa, tảo giữa, bọt gần), Tiểu Mặc bơi (tóc + dải áo bay, chân đạp — cắt mảnh 4), bong bóng rung
  khi âm vang (vòng sóng âm), nổ → ngọc trai xoay bay lên; Tôm Binh bơi trước, thổi tù và có vòng sóng âm, quay lại vẫy giáo khen.
  **Cảm giác**: âm từ là trung tâm — nhạc nền tự hạ 50 % khi đọc; "bụp" khi xuyên bong bóng, tăng tốc có vệt nước.
- **Công M**. **Rủi ro**: đọc chữ khi đang trôi → bong bóng hiện từ xa 2,5 s, chữ không xoay, ≥ 24 px, tốc độ thấp; chỉ dùng từ **có âm**
  (187 từ `THIEU` chưa có âm → bỏ qua tới khi sinh âm); kéo ngón liên tục mỏi → chạm nửa trên / nửa dưới màn cũng đổi làn.

### 3.3 Câu chữ ghép từ — Quy Thừa Tướng · gợi nhớ chủ động
- **Thao tác + nhịp**: Quy Thừa Tướng (ngồi mỏm đá phải) giơ **đơn** ghi **nghĩa tiếng Việt** + số ô trống bằng số chữ của từ ("học bổng ▢▢▢").
  Dưới nước **6–8 cá**, mỗi con mang **một chữ Hán** (các chữ của từ + chữ nhiễu gần mặt / gần âm). **Kéo ngón ngược** từ cần câu để ngắm
  (vệt chấm chỉ đường quăng, như ná) → thả tay: lưỡi bay tới chỗ ngắm, cá trong vòng 30 điểm cắn → **kéo lên**, chữ bay vào ô kế tiếp.
  Phải câu **đúng thứ tự** (奖 trước 学). Sai chữ → cá quẫy rơi lại, ô rung, **−1 mồi** (mồi = đồng hồ mềm: hết mồi Quy Thừa Tướng cho 2
  mồi mới, ván vẫn tiếp, chỉ trừ % sao). Đủ từ → cả từ sáng, **đọc âm**, pinyin hiện dưới, cá chép vàng nhảy qua.
  **Trước khi cá hiện**: 1,2 s "nghĩ" (đơn hiện trước, nước lặng) — buộc **nhớ trước rồi mới tìm** (gợi nhớ, không phải nhận diện).
- **Dạng**: hộp 1–2 → nghĩa → **ghép chữ** (dạng mới `ghep-chu`); từ 1 chữ (当, 另, 证, 座) → nghĩa + **chữ gần mặt** (座 / 坐 / 庄). Hộp ≥ 3 →
  thấy chữ → **ghép pinyin** từng âm tiết có thanh (cá mang *jiǎng* · *jiāng* · *xué* · *jīn* · *jìn*) — dạng mới `ghep-pinyin`.
- **Ví dụ ván bài 1**: đơn "học bổng ▢▢▢" → cá: 奖 · 将 · 学 · 字 · 金 · 全 · 来. Người chơi câu 将 (sai — 将来 cùng bài!) → rơi, −1 mồi; câu 奖 → 学 →
  金 ✓ đọc *jiǎngxuéjīn*. Đơn "thạc sĩ ▢▢" → 硕 · 博 · 士 · 石 → 硕 士 ✓. Đơn "nhập học ▢▢" → 入 · 人 · 学 · 字.
- **Hình + hoạt hình**: giữ cảnh biển ban ngày + thuyền thúng (thiết kế v2), cá cắt mảnh (đuôi vẫy, há miệng cắn), **dây câu cong** (bezier), vệt
  ngắm chấm, phao bắn nước, cá **vọt** lên, chữ bay theo đường cong vào ô trên đơn; Quy Thừa Tướng vuốt râu chờ · gật gù · lắc đầu · chỉ tay.
  **Cảm giác**: "vút" khi quăng, "tõm", rung nhẹ khi cá cắn, tiếng gỗ "cạch" khi chữ vào ô, ô đầy → chuông.
- **Công M–L** (ngắm quăng, bể chữ nhiễu gần mặt — cần bảng chữ gần mặt / gần âm sinh từ sổ: cùng bộ thủ, cùng thành phần, cùng âm khác thanh).
  **Rủi ro**: ngắm trên màn nhỏ → vòng hút 30 điểm + cá chậm; 3–4 chữ / từ × 10 từ có thể > 3 phút → ván 8 từ nếu đo quá giờ; bể nhiễu gần
  mặt sinh tự động có thể ra chữ lạ → chỉ lấy chữ trong sổ HSK 1–6.

### 3.4 Dây ngọc thành câu — Long Nữ · dùng trong câu
- **Thao tác + nhịp**: trong điện Long Cung, một **dây ngọc nằm ngang** trôi chậm từ trái sang phải trên án về phía **xoáy nước** mép phải.
  Dây là **câu ví dụ** của từ, mỗi từ một viên ngọc, chữ **không xoay** (đọc như dòng chữ); **1 viên khuyết** (vòng nét đứt). Dưới án, Long Nữ
  cầm **vỏ ốc phóng** giữ **3 ngọc** (đáp án + 2 nhiễu cùng bài); chạm ngọc để chọn, **vuốt lên** để bắn — ngọc tự hút vào khe nếu lệch
  ≤ 30 điểm. Đúng → câu sáng, **Long Nữ đọc cả câu** (âm câu ví dụ R-AM-5) + nghĩa Việt của câu 1,5 s, ngọc thành **chuỗi** bay vào hộp trang sức,
  câu sau trôi vào. Sai → ngọc bật ra thành **ngọc đá xám**, dây trôi nhanh hơn 1 nấc. Dây chạm xoáy → câu bị cuốn (tính sai, đáp án hiện), câu
  sau vào.
- **Dạng**: hộp ≥ 1 → **điền từ** (cloze, dạng mới `dien-cau`; nhiễu cùng bài, ưu tiên cùng số chữ / dễ lẫn nghĩa: 通知 / 通过, 研究 / 研究生).
  Hộp ≥ 4 → **2 viên đổi chỗ**: chạm 2 viên để đổi lại trật tự (dạng `sap-cau`). Câu dài dần trong ván (≤ 8 viên).
- **Ví dụ ván bài 1** (câu minh hoạ — ván thật lấy câu ví dụ trong sổ): 我 · 想 · ◯ · 奖学金 ← ngọc 申请 · 签证 · 通知 → bắn 申请 ✓, Long Nữ đọc
  "Wǒ xiǎng shēnqǐng jiǎngxuéjīn — Tôi muốn xin học bổng". Câu 2: 他 · 已经 · ◯ · 了 · 这里的 · 生活 ← 适应 · 食堂 · 成为 → bắn 成为 ✗ (ngọc đá),
  dây nhanh hơn; 适应 nháy, câu quay lại cuối ván.
- **Hình + hoạt hình**: điện ngọc (cột ngọc, rèm ngọc lay), dây vàng trôi có nảy nhẹ, ngọc ánh xà cừ chạy vòng (2 khung), xoáy nước xoay chậm,
  ngọc bay có vệt, câu xong **căng lên toả sáng** rồi cuộn thành vòng cổ bay vào hộp; Long Nữ ngồi trên vỏ ốc lớn (mỉm cười · vỗ tay · che
  miệng · chỉ khe). Tiểu Mặc đứng cạnh nâng hộp trang sức. **Cảm giác**: "keng" khi ngọc khớp, chuỗi rung lan theo dây, xoáy "ực".
- **Công M–L** (dây trôi + bắn hút + luật cloze; tách câu thành từ **đã có** ở R-TRO-11). **Rủi ro**: chỉ từ **có câu ví dụ** (612 / 799 — 187
  từ `THIEU` chưa có câu); câu dài > 8 từ không vừa màn ngang → bỏ câu đó; đọc câu khi đang trôi → trôi rất chậm (14 s / màn ngang), dừng khi
  ngón đang chọn.

## 4. Hệ chung (làm trước, cả 4 trò dùng)

1. **(BỎ — không kho thuộc từ / Leitner)** ~~**Trạng thái thuộc từ chung** (một kho cho cả 4 trò, lưu trên máy — Flutter khoá mới `tro.thuoc`, trình duyệt ví thử): mỗi từ giáo trình
   (mã sổ hoặc khoá `THIEU`) có `hop` 0–5, `hanOn` (ngày đến hạn, giờ VN GMT+7 như R-DIEM-3), `ngayLen` (ngày lên hộp gần nhất), `mat` (đã đúng
   ở: nhận · nghe · dựng · câu), `saiGan` (sai lần gần nhất). Luật Leitner: **đúng lần đầu trong lượt** và hôm nay chưa lên → `hop + 1`
   (trần 3 nếu chỉ có mặt "nhận"); **sai → hop = 1**; `hanOn = hôm nay + [0, 1, 2, 4, 8, 16][hop]` ngày. Từ 799 mục **trùng chữ giữa các bài**
   (就是, 光…) dùng chung một trạng thái. Đây là **lịch ôn chỉ trong trò Long Cung** (lịch ôn chung đã bỏ V-206 — xem câu 1).~~
2. **Màn chọn bài** (thay màn chọn màn 60 vỏ sò, mỗi trò dùng chung bố cục): 2 trang (4A bài 1–10, 4B bài 11–20), mỗi bài một **vỏ sò**: số
   bài + tên bài tiếng Việt + ~~vòng % thuộc + chấm đỏ "n từ đến hạn"~~ **(BỎ)** + sao cao nhất của trò này. **Không khoá**.
   Mở trò → nhảy tới **bài chơi gần nhất**. ~~Dòng đầu: "Đã thuộc 3 / 20 bài · 112 / 799 từ".~~ **(BỎ)**
3. **(BỎ)** ~~**Ôn hôm nay**: vỏ sò vàng đầu trang chọn bài ("Ôn hôm nay · 18") — ván 12 từ **trộn mọi bài**, chỉ từ **đến hạn** (hạn sớm nhất trước,
   rồi hộp thấp), dạng theo trò đang chơi. Không có từ đến hạn → vỏ sò mờ "Hôm nay đã ôn xong". Có thể thêm chấm đỏ trên chủ trò trong cảnh
   3D khi có từ đến hạn (ý sau).~~
4. **Sổ ngọc theo bài** (sưu tập): mỗi bài một trang rạn san hô 40 ô; ~~ô từ sáng theo hộp~~ **(BỎ — sổ ngọc nếu làm thì chỉ là sưu tập, không đo thuộc)**; chạm ô → chữ + pinyin +
   nghĩa + **âm** + câu ví dụ. ~~Bài thuộc 100 % → **Ngọc bài n** (huy hiệu trên vỏ sò) + một món quà trang trí qua bảng quà R-DIEM-6.~~
5. **Điểm trò** (R-DIEM-2, giữ trần 30 / trò / ngày): sao đạt (1–3) + 1 mỗi sao mới ~~+ 1 mỗi 5 từ mới lên "thuộc"; dòng "+n từ thuộc"~~ **(BỎ)**. Thẻ kết quả giữ danh sách từ của ván
   (từ sai đánh dấu, chạm nghe âm).
6. **Dữ liệu**: 187 từ `THIEU` cần **câu ví dụ + âm** (soạn vào sổ cấp 5+ / sổ giáo trình, `am-tu.sh`, `tu:check` kiểm). Khi chưa có: Cua
   (nhận) + Câu chữ (dựng) dùng được ngay (chỉ cần chữ + pinyin + nghĩa); Lặn (nghe) và Dây ngọc (câu) bỏ qua từ đó.

## 5. Thứ tự làm
1. **Sửa sổ luật** (§6) → `/dong-bo-quy-tac`.
2. **Hệ chung lõi** (chọn từ cho ván + màn chọn bài; ~~kho thuộc từ, Ôn hôm nay~~ **BỎ**) — **M**; cho **4 trò cũ** chạy trên dữ liệu bài trước (thắng
   nhanh: người dùng ôn được giáo trình ngay trong lúc làm trò mới).
3. Song song: **bổ sung 187 từ** (nghĩa + câu + âm) — **M**, việc dữ liệu riêng.
4. **Cua về vỏ** (nền móng nhận diện, rẻ, cảm giác khác hẳn ngay) → **Lặn theo tiếng** → **Câu chữ ghép từ** → **Dây ngọc thành câu**.
   Mỗi trò: phiếu ảnh màn + tờ tư thế (ảnh concept §8 chốt trước) → `/ui-design` → `/lead`.
5. **Sổ ngọc theo bài** + khung chung (cắt mảnh, nền 3 lớp, chủ trò vào màn, Sóng Vàng) gắn dần theo từng trò.

## 6. Luật cần sửa (sửa sổ trước → `/dong-bo-quy-tac` → test → code)
- **R-TRO-1** giữ chỗ vào; tiêu đề nhóm TRO "Long Cung = HSK 4" → "Long Cung = ôn giáo trình 新HSK教程 4 theo bài".
- **R-TRO-2** chia màn theo thứ tự sổ, 10 từ / màn → **màn = bài giáo trình** (20 bài), ván 12 lượt chọn từ theo §1.
- **R-TRO-3** khoá màn → **bỏ** (không khoá bài).
- **R-TRO-4** ván + sao + 3 mạng → 12 lượt, ~~từ sai quay lại sau 3–5 lượt~~ (**BỎ**), **bỏ mạng / thua**, sao theo % đúng lần đầu (câu 2).
- **R-TRO-5** dạng câu từng trò → bảng §3 (nhận / nghe / dựng / câu; ~~theo hộp của từ~~ **BỎ**).
- **R-TRO-6, R-TRO-10, R-TRO-11, R-TRO-16** → viết lại thành 4 trò mới (Câu chữ ghép từ, Cua về vỏ, Dây ngọc thành câu, Lặn theo tiếng).
- **R-TRO-8** lưu sao theo cấp / màn → sao theo **bài** ~~+ kho thuộc từ `tro.thuoc`~~ (**BỎ**).
- **R-TRO-13 / R-TRO-14** hiệu ứng / kết thúc ván → sai hiện đáp án + âm; ~~thẻ kết quả thêm "+n từ thuộc"~~ (**BỎ**); bỏ nhánh "thua".
- **R-TRO-17** "không NPC khác" → chủ trò đứng trong màn, 4 tư thế.
- **R-TRO-18** giữ; thêm "đọc âm mỗi lần chốt đúng / sai" + nhạc hạ khi đọc.
- **Luật mới**: ~~R-TRO-19 kho thuộc từ + Leitner~~ (**BỎ**); R-TRO-19 = màn chọn bài + ván theo bài (~~Ôn hôm nay~~ **BỎ**); sổ ngọc theo bài (để sau).
- **R-TU-1** nguồn: thêm danh mục giáo trình + 187 từ ngoài sổ. **R-TU-2** thêm dạng `ghep-chu`, `ghep-pinyin`, `dien-cau`, `sap-cau` + bể
  nhiễu **gần mặt / gần âm / cùng bài**. **R-TU-4** `tu:check` kiểm từ giáo trình đủ nghĩa (+ câu, âm khi đã soạn).
- **R-DIEM-1 / R-DIEM-6** tên trò đổi (đơn vị điểm giữ: Vảy cá, Bọt biển…; đổi tên đơn vị nếu đổi trò Cua — câu 3). ~~**R-DIEM-2** + "1 mỗi 5 từ
  mới thuộc". **R-DIEM-7** dòng "+n từ thuộc".~~ (**BỎ**)
- ~~**R-ON** (đã bỏ hết): ghi chú lịch ôn quay lại **chỉ trong trò Long Cung** nếu người dùng đồng ý câu 1.~~ (**BỎ** — giữ R-ON bỏ hết)
- Memory "Mục tiêu học theo vùng" (Long Cung = HSK 4) → Long Cung = giáo trình 4 (đổi sau khi chốt).

## 7. Bảng tóm tắt

| Trò | Chủ trò | Dạng nhớ | Cơ chế | Công |
|---|---|---|---|---|
| Cua về vỏ | Cua Tướng | nhận diện: chữ → nghĩa / pinyin | ghép đôi tốc độ (Match Madness), thuỷ triều là đồng hồ | M |
| Lặn theo tiếng tù và | Tôm Binh | nghe: âm từ / câu → chữ | lái 3 làn bơi xuyên bong bóng (runner), khí bọt | M |
| Câu chữ ghép từ | Quy Thừa Tướng | gợi nhớ chủ động: nghĩa → ghép chữ; chữ → ghép pinyin | ngắm – quăng – câu chữ theo thứ tự, mồi | M–L |
| Dây ngọc thành câu | Long Nữ | dùng trong câu: điền từ, sắp trật tự | dây câu nằm ngang trôi về xoáy, bắn ngọc vào khe (Zuma rút gọn) | M–L |
| Hệ chung | — | lịch ôn Leitner 5 hộp, thuộc = hộp ≥ 4 + có mặt chủ động | chọn bài (không khoá, % thuộc), Ôn hôm nay, sổ ngọc theo bài | M |

## 8. Câu lệnh Gemini — ảnh minh hoạ màn chơi mỗi trò
Làm: Claude Desktop lái Gemini trên Chrome ("làm ảnh Gemini phiếu 2026-12-04-tro-long-cung-on-giao-trinh"), **một tab, lần lượt**. Ảnh là
**minh hoạ đề xuất** để người dùng duyệt cách chơi — chưa phải thiết kế chốt. Lưu: `design/concept/tro-long-cung-on/<trò>.png` (1688 × 781).
Phong cách bám bộ ảnh trò Cung Ngọc v2 (`design/screens/TroCungNgoc-*-v2-ngang.png`, tờ tư thế `design/concept/tro-cung-ngoc/*/tu-the.png`).
**Không chữ** ở bất kỳ đâu — mọi bảng / bong bóng / ngọc là **ô kem trống** (code viết chữ Hán học + chữ Việt sau).

```gemini-cau-hinh
ten: tro-long-cung-on
loai: concept
tham-chieu: design/models/anh/tieu-mac-truoc.png, design/models/anh/dan-tranh-cheo.png, design/concept/chu-tro-cung-ngoc/tong-quan.png
mau: khong
```

```gemini chung
Flat 2D mobile game illustration in exactly the same soft cartoon hand-drawn style, line weight and pastel palette as the attached Cung Ngoc
game screens and the dan-tranh-cheo style reference: soft rounded shapes, thin warm outlines, gentle gradients, kawaii-fantasy ancient-Chinese
(Song dynasty folk, not imperial, not modern) underwater Dragon Palace mood. The hero is "Tieu Mac", a chibi boy exactly like the attached
Tieu Mac image: big round head, black hair in a high topknot tied with a red ribbon, rosy cheeks, white cross-collar hanfu with jade-green
trim, black sash — the SAME character in every image. The game hosts are the Dragon Palace characters from the attached overview (tong-quan):
QUY THUA TUONG (old green sea-turtle minister, black official hat, white beard, blue robe), CUA TUONG (stout red crab general in gold helmet
and red cape), LONG NU (dragon maiden in jade-green hanfu with small golden horns), TOM BINH (small shrimp soldier with blue helmet and spear)
— redrawn flat 2D, faithful to the overview. This is a GAMEPLAY MOCKUP showing motion: speed lines, motion trails, sparkles, splash and
bubble bursts show what moves. ABSOLUTELY NO text, letters, Chinese characters, pinyin, numbers or watermark anywhere — every label, plate,
sign, bubble and gem label is an EMPTY cream oval or rounded plate (the game code writes the words later). HUD in the same positions as the
attached screens: top-left an empty rounded timer/meter bar, top-centre an empty question plate, top-right an empty round score badge and a
red round close button. Wide landscape 2.16:1 (1688 x 781).
```

```gemini cua-ve-vo
tham-chieu: design/screens/TroCungNgoc-dua-ca-ve-hang-v2-ngang.png, design/concept/tro-cung-ngoc/dua-ca-ve-hang/tu-the.png
A bright shallow sandy beach-seabed at golden afternoon, split in two halves. LEFT HALF: four cute little hermit crabs WITHOUT shells in a 2x2
grid, each holding up a small EMPTY cream sign with both claws, eye-stalks wiggling. RIGHT HALF: four different empty seashells in a 2x2 grid
(spiral conch, scallop, turban shell, horn shell), each with an EMPTY cream plate on its rim. One hermit crab is mid-air being dragged by a
glowing fingertip toward a shell with a sparkling motion trail; another crab has just popped into its shell, the shell wobbling with little
star sparkles. At the far right edge a vertical tide-water gauge made of foamy wave water (no numbers) is half drained. CUA TUONG stands on a
flat rock at the top-centre beating a small red war drum, cape flying; Tieu Mac squats beside the sand at the bottom-left cheering with both
fists. In the background, crabs wearing their new shells scuttle off into the sea; light caustic patterns on the sand.
```

```gemini lan-theo-tieng
tham-chieu: design/screens/TroCungNgoc-mo-ngoc-trai-v2-ngang.png, design/concept/tro-cung-ngoc/mo-ngoc-trai/tu-the.png
A side-scrolling underwater swim mockup, three horizontal swim lanes faintly marked by soft light streaks. Tieu Mac in his round glass bubble
diving helmet swims to the RIGHT in the middle lane, hair and sash streaming back, little bubbles trailing, speed lines behind him. Just ahead
of him, a vertical column of THREE big glossy bubbles (one per lane), each with an EMPTY cream plate inside; the middle bubble glows gold as he
is about to burst through it. Behind him a burst bubble turns into a shining pearl flying up toward a pouch. Further ahead TOM BINH swims
backwards facing Tieu Mac, blowing a big conch-shell horn with curved sound-wave rings (no letters), spear in the other hand. A pink jellyfish
drifts in the top lane as an obstacle; a gentle current arrow-shaped ribbon of light in the bottom lane. Three parallax layers: far blue
coral reef, middle swaying kelp, near floating bubbles and plankton. Top-left HUD bar is a row of air bubbles (some popped).
```

```gemini cau-chu-ghep-tu
tham-chieu: design/screens/TroCungNgoc-cau-ca-v2-ngang.png, design/concept/tro-cung-ngoc/cau-ca/tu-the.png
Same daytime sea layout as the attached fishing screen (sky top 30%, turquoise water below). Tieu Mac sits in a round woven bamboo
basket-boat at the left, pulling his bamboo rod back like a slingshot: a dotted aiming arc shows where the hook will land in the water.
Underwater, SEVEN round cartoon fish swim at different depths, each carrying ONE small EMPTY cream tile on its side (one tile per fish). One
fish has just been hooked and is leaping out of the water with a big splash, its tile flying in a curved sparkle trail up toward a wooden
order plaque. On a mossy rock at the right edge QUY THUA TUONG sits holding up the wooden order plaque with an EMPTY cream area on top and,
under it, a row of THREE empty square slots — the first slot already filled with a glowing empty tile. A bobbing float, seagulls, a fish basket
on the boat, small waves in two layers.
```

```gemini day-ngoc-thanh-cau
tham-chieu: design/screens/TroCungNgoc-xau-chuoi-ngoc-v2-ngang.png, design/concept/tro-cung-ngoc/xau-chuoi-ngoc/tu-the.png
Inside the Dragon Palace hall (jade pillars, swaying pearl curtains, arched windows with fish outside). Across the middle of the screen a
golden thread runs HORIZONTALLY like one line of text, strung with SIX big glossy pearls in a row, each pearl with an EMPTY cream label; one
position in the row is an empty dashed ring (the missing pearl). The thread drifts slowly to the right toward a swirling turquoise whirlpool at
the right edge (motion arrows, swirl lines). At the bottom-centre LONG NU sits on a large spiral conch-shell launcher holding three pearls on a
small tray (each with an EMPTY cream label); one pearl is flying up from the conch into the gap with a glowing trail and sparkles. Above the
thread, an earlier finished pearl necklace curls into a ring of light and flies toward an open lacquered jewellery box that Tieu Mac holds up at
the left. A grey stone pearl (a wrong pick) bounces off the thread with a little puff.
```

```gemini chon-bai
tham-chieu: design/screens/TroCungNgoc-chon-man-ngang.png
A lesson-select screen on the sandy Dragon Palace seabed: TEN big scallop shells in two rows of five, each shell with an EMPTY cream plate
on it and a small circular progress ring around a tiny pearl (rings filled to different amounts, no numbers); two shells show a small red dot
badge (empty). In front of the rows, at the top-left, one larger GOLDEN shell glowing softly (the daily review) with an EMPTY cream plate. One
shell in the second row wears a shining jade pearl badge (fully learned). Left and right edges: round arrow buttons to switch page (empty).
The four hosts peek from behind coral at the edges: Cua Tuong, Tom Binh, Quy Thua Tuong, Long Nu, small and friendly. Top bar: an EMPTY long
cream title plate and an empty progress bar. No text.
```

## Cần người dùng quyết định — **đã quyết 2026-12-04** (xem khối đầu phiếu): 1 **không**; 2 **có**; 3 **đổi tên**; 4 **làm trò trước**, Lặn / Dây ngọc tạm bỏ qua từ thiếu; 5 **chỉ từ bài đó**
1. **Lịch ôn ngắt quãng** (Leitner, "từ đến hạn", Ôn hôm nay) — lịch ôn chung đã bỏ V-206 (người dùng 2026-11-22). Đưa lại **chỉ trong trò Long
   Cung** để ôn giáo trình? (Đề xuất: có — đây là phần khoa học nhất của việc ôn; không thông báo, không ép.)
2. **Bỏ 3 mạng / thua**: ván luôn chơi hết, áp lực bằng thời gian / khí / mồi, sao theo % đúng lần đầu? (Đề xuất: có.)
3. **Đổi hẳn cách chơi + tên cả 4 trò** như bảng §7 (đặc biệt "Đưa cá về hang" → "Cua về vỏ", "Mò ngọc trai" → "Lặn theo tiếng tù và")? Hay giữ
   tên / vỏ cũ (cá, hang, trai) và chỉ thay cơ chế?
4. **187 từ ngoài sổ**: soạn câu + âm trước (M) rồi mới làm trò, hay làm trò trước với 612 từ có sẵn (Lặn / Dây ngọc tạm bỏ qua 187 từ)?
5. Màn bài **chỉ từ bài đó** (đề xuất — ôn trộn nằm ở "Ôn hôm nay"), hay chen 2 từ đến hạn của bài trước vào mỗi ván?

## Nguồn
- Retrieval: [Karpicke & Roediger 2008, *Science* — PubMed](https://pubmed.ncbi.nlm.nih.gov/18276894/), [WashU — tóm tắt](https://source.washu.edu/2008/02/practicing-information-retrieval-is-key-to-memory-retention/), [Purdue — tóm tắt](https://www.purdue.edu/uns/x/2008a/080214KarpickeTest.html)
- Spacing: [Cepeda et al. 2006, *Psychological Bulletin* — PubMed](https://pubmed.ncbi.nlm.nih.gov/16719566/); [Nakata 2015 — expanding vs equal spacing, SSLA](https://www.cambridge.org/core/journals/studies-in-second-language-acquisition/article/effects-of-expanding-and-equal-spacing-on-second-language-vocabulary-learning/D1D796306985C52F9BE7A1200AC50DB9); [Settles & Meeder 2016 — half-life regression (ACL)](https://preview.aclanthology.org/landing_page/P16-1174), [Duolingo blog](https://blog.duolingo.com/how-we-learn-how-you-learn)
- Lặp trong phiên: [Nakata 2017 — within-session repeated retrieval, SSLA](https://www.cambridge.org/core/journals/studies-in-second-language-acquisition/article/does-repeated-practice-make-perfect-the-effects-of-withinsession-repeated-retrieval-on-second-language-vocabulary-learning/F14BA8A576CD2563D14CEA46E35D842E); nhận diện / gợi nhớ: [Nakata — luận án (core.ac.uk)](https://core.ac.uk/download/215386255.pdf)
- Desirable difficulty / interleaving: [Bjork & Kroll 2015 — Desirable difficulties in vocabulary learning (PMC)](https://pmc.ncbi.nlm.nih.gov/articles/PMC4888598), [APS Observer](https://www.psychologicalscience.org/observer/desirable-difficulties), [Firth et al. 2021 — systematic review of interleaving](https://strathprints.strath.ac.uk/75711/7/Firth_etal_RE_2021_A_systematic_review_of_interleaving.pdf)
- Dual coding: [Dual-coding theory (Wikipedia)](https://Www.wikipedia.org/wiki/Dual_coding_theory), [Li et al. 2022 — Frontiers in Psychology](https://www.frontiersin.org/articles/10.3389/fpsyg.2022.834706/pdf)
- Độ dài phiên: [ATD — Just how micro is microlearning](https://www.td.org/content/atd-blog/just-how-micro-is-microlearning), [Duolingo — time spent learning well](https://blog.duolingo.com/time-spent-learning-well)
- Game: [Duoplanet — Match Madness](https://newsletter.duoplanet.com/posts/when-duolingo-makes-you-sweat-2), [Lingoly — Match Madness](https://lingoly.io/duoling-match-madness/); [Quizlet help — study modes (Gravity đã gỡ)](https://help.quizlet.com/hc/en-au/articles/360030841732-Studying-on-Quizlet), [Quizlet — Blast](https://help.quizlet.com/hc/en-us/articles/27393733229965-Playing-a-game-of-Blast); [Hacking Chinese — Skritter](https://www.hackingchinese.com/skritter-chinese-review-boosting-your-character-learning/), [Skritter review](https://www.alllanguageresources.com/skritter-review/); [HelloChinese review (FluentU)](https://www.fluentu.com/blog/chinese/hellochinese-review/), [HelloChinese review (All Language Resources)](https://www.alllanguageresources.com/hellochinese-review/)
- Drops, Lingokids, Zuma, Ridiculous Fishing, Fishing Clash, juice: nguồn ở phiếu cũ `2026-12-03-tro-long-cung-lam-lai.md`; 摩尔庄园 trò nhỏ: `docs/tham_khao/moly/diem-tro-choi.md`.
- Endless runner (Subway Surfers), Flight Control, Fruit Ninja, Wordscapes / Word Cookies, Kahoot, whack-a-mole, memory match: kiến thức chung (chưa đối chiếu nguồn web).
