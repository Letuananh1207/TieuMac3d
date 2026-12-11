# Kịch bản đợt 2: 8 câu chuyện thật, thế giới mới, chỉ giữ 3 map

- Ngày: 2026-12-11 · Việc: V-355 (đợt 2) · Hệ thống (khung 摩尔庄园): **truyện** + thế giới + nhiệm vụ + **xã hội**
- Trạng thái: **nháp, chờ người dùng chọn** (1 kịch bản, hoặc ghép 2). Đợt 1: `2026-12-11-kich-ban.md` (người dùng chưa ưng kịch bản nào).
- Điều kiện của người dùng (2026-12-11): chỉ chắc chắn giữ **Thôn Hạnh Hoa**, **Khởi Nguyên Trấn**, **Long Cung**. Mọi map khác bỏ.
  Kịch bản được tự do vẽ thế giới mới. Hành trình vẫn bắt đầu từ một đứa trẻ ở vùng quê.

> **Hai định hướng mới của người dùng (2026-12-11) — áp cho cả 8 kịch bản:**
>
> 1. **App dạy TIẾNG TRUNG, không phải dạy chữ Hán.** Giống Ninchanese / Duolingo: **nghe, nói, pinyin + thanh điệu, từ vựng, mẫu câu, ngữ pháp,
>    hội thoại tình huống** theo cấp HSK. Chữ Hán chỉ là một phần. Vì vậy kịch bản **không** lấy "chữ là phép / đọc chữ trên vật" làm trọng tâm.
>    Trọng tâm là **dùng tiếng Trung để làm việc trong thế giới**: nói chuyện với người / sinh vật chỉ nói tiếng Trung, nghe hiểu để giải bí ẩn,
>    chọn câu đáp đúng tình huống để thuyết phục / mặc cả / giải cứu. **Mỗi vùng là một bối cảnh giao tiếp** (chợ, quán trọ, bến đò, cung điện…).
> 2. **Game sẽ NHIỀU NGƯỜI CHƠI, có tương tác** (kiểu 摩尔庄园: thế giới chung, gặp nhau, kết bạn, thăm nhà). Truyện cá nhân vẫn chơi một mình được,
>    nhưng mỗi kịch bản có **lớp xã hội gắn với học tiếng Trung** (mục "Tương tác nhiều người"). Cái giá và pháp lý: §6.
>
> Ghi chú: hai định hướng này đổi so với ràng buộc cũ ("không multiplayer / backend" trong `CLAUDE.md`, "học chữ Hán" trong `y-tuong`). Phiếu này
> chỉ là **ý tưởng**; đổi định hướng chính thức cần người dùng chốt và cập nhật `CLAUDE.md` / quyết định trong `decisions/`.

## 0. Đọc nhanh

- **Vì sao đợt 1 chưa cuốn:** 10 kịch bản đều bị ép vào bản đồ cũ (vùng = cấp HSK, chương = học xong vùng). Kết quả là một *lộ trình học có
  lời dẫn*. Giọng đều hiền. Nhân vật chính mờ. Không ai cản đường. Tiếng Trung chỉ là bài phải qua.
- **Đợt 2 đổi cách nghĩ:** truyện trước, bản đồ theo truyện. Mỗi kịch bản có **một mối đe doạ**, **một bí ẩn lớn**, **một người bạn đi cùng**,
  **một mất mát**. Tiếng Trung là **cách duy nhất để làm được việc** ở thế giới bên ngoài làng.
- **Một quy ước thế giới dùng chung:** ở Thôn Hạnh Hoa mọi người nói tiếng Việt. Ra khỏi làng, người buôn phương xa, thần linh, sinh vật
  Long Cung nói **"tiếng phương xa"** — chính là tiếng Trung. Mỗi kịch bản có lý do riêng vì sao phải nói được thứ tiếng ấy.
- **8 kịch bản:** ① Đứa Trẻ Sinh Từ Lời Ru · ② Lời Hẹn Dưới Biển · ③ Hắc Bút · ④ Tiếng Chuông Nửa Đêm · ⑤ Con Nghê Biết Nói ·
  ⑥ Sương Quên · ⑦ Gối Mộng Ngàn Năm · ⑧ Ông Táo Lỡ Chuyến Cá.
- **Đề xuất (§4):** ⑥ *Sương Quên* làm khung chính, ghép người bạn đồng hành của ⑤ *Con Nghê Biết Nói*. Phương án vui, rất Việt: ⑧ *Ông Táo Lỡ Chuyến Cá*.
  Cho nhiều người: ④ *Tiếng Chuông Nửa Đêm* có lớp hợp tác tốt nhất (mỗi người giữ một lời khai).
- **Đóng băng V-349:** kịch bản nào cũng cần vùng mới, tức là việc **sau thử kín**. Mỗi kịch bản có dòng **"Hồi 1 làm được ngay"**: phần chỉ dùng
  3 map giữ lại, chơi một mình. Lớp nhiều người cần backend: giai đoạn mạng (§6).

---

## 1. Nghiên cứu: truyện cuốn vì đâu (chỉ học cấu trúc)

### 1a. Truyện và game có cốt truyện mạnh mở đầu từ quê nhà

| Tác phẩm / mô-típ | Cấu trúc | Bài học cho Học Xá |
|---|---|---|
| The Legend of Zelda (phân tích "Boss Keys" của Mark Brown) [1][2] | Mỗi hầm ngục có **một vật chủ đạo**: *một chìa mở nhiều khoá*, thường cũng là cách thắng trùm của hầm đó | Mỗi vùng trao **một "mẫu câu chủ đạo"** (ví dụ hỏi giá, hỏi đường, xin lỗi). Mẫu câu ấy mở các tình huống của vùng **và** giải xung đột cuối vùng |
| Pokémon [3][4] | Quê nhà là "thế giới bình thường". Đối thủ là **hàng xóm cùng xuất phát**, gặp lại suốt đường | Một bạn nhỏ cùng làng đi trước / đi lệch đường. Ở bản nhiều người: **bạn thật** cùng xuất phát |
| Ni no Kuni [5][6] | Mất mát mở truyện. Bạn kỳ lạ hiện ra từ **món quà của người đã mất**. Thế giới song song có "bản sao" người quen | Mất mát cho truyện sức nặng. Bạn đồng hành nên sinh ra từ **một vật trong nhà mình** |
| Genshin Impact [7] | Người thân thất lạc phút đầu. Mục tiêu cảm xúc (đoàn tụ) **đứng yên**, câu trả lời **dời dần** qua từng vùng | Một câu hỏi "người ấy ở đâu / mình là ai" kéo qua mọi vùng |
| Vùng đất linh hồn (Ghibli) [8][9] | **Tên là quyền lực.** Mất tên thì quên mình. Gọi lại tên thì được tự do. Gốc: niềm tin "lời nói có hồn" | **Gọi tên thành tiếng** (đúng thanh điệu) là hành động mạnh. Hợp luyện phát âm |
| Thương Hiệt tạo chữ (truyền thuyết) [10] | Khi chữ ra đời: trời mưa thóc, quỷ khóc đêm | Chữ có sức nặng — nhưng nay chỉ là **gia vị**; trọng tâm là lời nói |
| Tây Du Ký [11] | Đường dài, **mỗi chặng một nạn** độc lập, bạn đồng hành mỗi người một tật | Mỗi vùng một "nạn" giao tiếp chơi riêng được, góp vào đích chung |
| Dragon Quest V [12] | Truyện ba thế hệ, bắt đầu từ tuổi thơ, có bước nhảy thời gian | Truyện có lúc làm người chơi thấy **mình đã lớn** (nói được câu dài) |
| Sơn Tinh – Thuỷ Tinh [13] | **Ba lễ vật khó.** Người thua oán, năm nào cũng dâng nước | Cấu trúc "ba lễ vật" hợp ba vùng. Kẻ thù có lý do, không ác thuần |
| Lạc Long Quân – Âu Cơ [14] | "Có việc gì thì gọi, ta sẽ về." | Lời hẹn với Long Cung, phải **nói** lời gọi |
| Thánh Gióng [15] | Đứa trẻ ba năm không nói; **lời đầu tiên** cứu nước | Một đứa trẻ "chưa biết nói tiếng phương xa" mà lời đầu tiên cứu làng |
| Ông Táo cưỡi cá chép (23 tháng Chạp) [16][17] | Ông Táo lên trời **tâu** việc nhà; cá phải thả trước trưa | Có **hạn chót** và một **bài tâu nói trước triều** |
| Con nghê (linh vật Việt) [18] | Linh vật giữ đình, giữ cổng; dáng chó, đầu lân, chân ngắn | Bạn đồng hành thuần Việt |

### 1b. App học ngôn ngữ làm cốt truyện thế nào

| App | Làm gì | Bài học |
|---|---|---|
| **Ninchanese** [19] | Học tiếng Trung HSK 1–6. Có **nhân vật dẫn** (Nincha; mèo Yocha dạy ngữ pháp). Bài chia theo **"thế giới" chủ đề** (đồ ăn, du lịch, văn hoá…). Có luyện **nói hội thoại** nhận giọng chấm thanh điệu, nghe, ~150 bài ngữ pháp. Có trò **thi đấu nhiều người** miễn phí (Ninchallenge). Trang chủ chỉ nhắc "cốt truyện vui" qua lời người dùng, không mô tả kỹ | Nhân vật dẫn + "thế giới theo chủ đề" là khung đúng. **Chủ đề giao tiếp = vùng**. Nói có chấm thanh điệu và đấu nhiều người đã có người làm, người học chấp nhận |
| **Duolingo Stories** [20][21] | Truyện ngắn có **diễn viên lồng tiếng** nhiều giọng, xen câu hỏi hiểu. Hãng báo tăng thời gian học | Mỗi cảnh truyện nên là **một đoạn hội thoại nghe được**, nhiều giọng (già, trẻ, sinh vật) |
| **Duolingo Adventures** [22] | Đi lại trên một bàn chơi, **nói chuyện với nhân vật**, làm việc đời thường (gọi cà phê, mua đồ, hỏi đường). Truyện có mạch (giúp bạn tìm sách mất). **Sai thì nhân vật phản ứng như người thật**, không gạch đỏ. Bấm vào vật / biển là cơ hội học | Rất gần thứ ta có: **cảnh 3D + NPC + việc đời thường**. Bài học quý nhất: **phản hồi trong truyện** ("Hả? Cậu muốn mua *ngựa* à?") thay vì "Sai" |
| **Duolingo Video Call (Lily)** [23][24] | Gọi video với nhân vật, nói tự do 1–3 phút; không sửa giữa chừng, nhận xét sau; hãng báo người dùng tiến bộ nói hơn | Nhân vật có **tính cách mạnh** làm người học muốn nói chuyện. Nói trước, sửa sau |

### 8 điều làm truyện học-tiếng cuốn (bổ sung 12 nguyên tắc đợt 1)

1. **Nhân vật chính có một mong muốn và một nỗi sợ.** Mong muốn đẩy đi. Nỗi sợ làm hồi hộp.
2. **Có kẻ cản, kẻ cản có lý do.** Không chỉ "ác". Nó muốn một điều hiểu được.
3. **Bí ẩn lớn, trả lời từng phần.** Mỗi vùng: một câu trả lời, một câu hỏi mới. Cuối HSK 3 có một cú lật.
4. **Bạn đồng hành có giọng riêng** — nghĩa đen: một giọng tiếng Trung đặc trưng (nói nhanh, nói lắp, nói vần) để luyện nghe.
5. **Một mất mát thật** cuối hồi 2. Không chết chóc: chia tay, quên, hoá đá, mất giọng.
6. **Mỗi vùng là một bối cảnh giao tiếp có xung đột riêng**, giải bằng "mẫu câu chủ đạo" của vùng (mẫu Zelda).
7. **Tiếng Trung là việc làm, không phải bài thi.** Người chơi *cần* nói / nghe để cứu ai, mua gì, hỏi đường nào. Sai thì **NPC phản ứng trong truyện**
   (kiểu Adventures), không phạt.
8. **Quê nhà là chỗ quay về để thấy mình lớn** — và ở bản nhiều người, là chỗ **bạn bè ghé thăm**.

### Giữ nguyên trong mọi kịch bản (luật dự án)

- Vòng học mỗi vùng vẫn là **thầy giảng → trò 2D → thử thách**. Thầy giảng = nghe + mẫu câu + ngữ pháp; trò 2D = luyện nghe / nói / ghép câu;
  thử thách = **một cảnh hội thoại trong truyện** (mặc cả, hỏi cung, thuyết phục…).
- Không lịch ôn, không "đến hạn", không hỏi lại từ sai (V-206). Từ / mẫu câu cũ trở lại tự nhiên trong hội thoại mới.
- Trò từ vựng là **màn 2D** phủ lên cảnh. Cảnh 3D là chỗ vào trò.
- Biển, tên nơi, HUD chỉ tiếng Việt. Tiếng Trung (chữ, pinyin, âm) chỉ trong nội dung học: thẻ, màn 2D, **bong bóng thoại của NPC nói tiếng phương xa**.
- Không đánh nhau máu me: "trận" là **đấu khẩu / đối đáp**.

### Thang chấm (mỗi cột 0–5)

**Cuốn hút** · **Độc đáo** · **Hợp HSK 1–3** (phần hay nhất ở hồi 1–2, tình huống hợp cấp) · **Nghe / nói / hội thoại** (truyện có *buộc* người
chơi nghe và nói không) · **Làm được** (cỡ việc khi chơi một mình) · **Tận dụng 3 map** · **Nhiều người** (lớp xã hội có gắn học tiếng không). Tổng /35.

Cỡ việc: **nhỏ** = thoại + bước nhiệm vụ · **vừa** = vật / trạng thái mới trong cảnh có sẵn + 1 màn 2D · **lớn** = vùng mới / model / hệ thống mới.

Cơ chế dùng chung cho mọi kịch bản (đặt tên để khỏi lặp):
- **Màn Đối Đáp** (2D): NPC nói (âm + bong bóng chữ / pinyin bật tắt được), người chơi **chọn câu đáp** trong 2–4 câu, hoặc **nói** câu đó (nhận
  giọng, chấm thanh điệu — tuỳ chọn, có nút "Bỏ qua nói"). Sai thì NPC phản ứng trong truyện, cho thử lại.
- **Màn Nghe Manh Mối**: nghe một đoạn hội thoại ngắn (2–3 giọng), chọn chi tiết đúng (số, giờ, nơi, ai).
- **Tình huống chủ đạo của vùng**: một mẫu câu / nhóm ngữ pháp, ví dụ HSK 1 *多少钱？*, HSK 2 *……比……*, HSK 3 *把* / *虽然……但是……*.

---

## KB ①. Đứa Trẻ Sinh Từ Lời Ru (thân thế bí ẩn)

**Chào bán:** *Em không được sinh ra như mọi đứa trẻ. Em được **hát** ra — từ một bài ru tiếng phương xa của người ông đã mất. Giờ không ai còn hát
bài ấy, và em đang mờ dần.*

- **Nhân vật chính:** đứa trẻ mười tuổi sống với bà ở Thôn Hạnh Hoa. Ông mất mùa xuân năm ngoái; ông là người lạ từ phương xa tới ở rể, chỉ hát
  ru bằng tiếng của ông.
  - *Mong:* biết cha mẹ mình là ai. Cả làng tránh câu hỏi đó.
  - *Sợ:* bị quên, bị bỏ lại.
  - *Đặc biệt:* khi trời yên lặng quá lâu, mép áo em **hơi trong suốt**. Em nhớ giai điệu bài ru nhưng không nhớ lời.
- **Bạn đồng hành:** **Sáo Trúc**, cây sáo của ông, biết bay, nói giọng ông cụ non — **chỉ nói tiếng phương xa** (nói chậm, rõ thanh: giọng mẫu
  để luyện nghe). Nó biết bí mật nhưng bị ông dặn "chưa được nói". Mỗi câu em hiểu được, nó tiết lộ thêm một mẩu.
- **Mối đe doạ:** **Mùa Im Lặng**. Mỗi năm có một tháng không ai hát. Năm nay nó tới sớm. Những thứ ông "hát ra" trong làng (con bò vàng, cây cầu
  tre, chiếc đèn lồng) bắt đầu mờ — và em cũng thế. Kẻ gọi im lặng là **Bà Đồ Lặng**, học trò cũ của ông: bà tin "thứ được hát ra không có quyền
  sống", muốn mọi lời ru im đi. Bà không ác: bà từng mất người thân vì một lời hứa nói sai.
- **Bí ẩn lớn:** em là gì? Vì sao ông hát em ra? Lời bài ru là gì, vì sao bị chia làm năm đoạn, mỗi đoạn ở một nơi?
- **Bản đồ thế giới** (mỗi vùng giữ **một đoạn lời ru**, do một người chỉ nói tiếng phương xa):

| Vùng | Vai | Cảnh | Bối cảnh giao tiếp + xung đột | HSK |
|---|---|---|---|---|
| Thôn Hạnh Hoa | quê, nơi những thứ ông hát ra đang mờ | ruộng, nhà bà, cầu tre | Tiếng Việt; bà kể chuyện ông | — |
| Khởi Nguyên Trấn | Mặc Ông là **bạn cũ của ông**, dạy em pinyin + thanh điệu ("nói sai thanh thì lời ru thành lời khác") | Học Đường, trà lâu, thư viện | Chào hỏi, giới thiệu bản thân; trà lâu có ông kể chuyện nhớ đoạn 1 | nhập môn |
| **Quán Trọ Đầu Đèo** (mới) | quán trọ của khách phương xa | bếp lửa, giường tầng, chuồng ngựa | **Hỏi phòng, gọi món, hỏi tên**. Bà chủ quán nhớ đoạn 2 nhưng chỉ kể cho khách quen | HSK 1 |
| **Chợ Sáo Bến Sông** (mới) | chợ nhạc cụ | thuyền nan, sạp sáo, đàn | **Mặc cả, so sánh** (……比……). Kẻ buôn mua hết sáo để chợ im tiếng | HSK 2 |
| **Đồi Gió Ngủ** (mới) | đồi chăn dê, gió hát | sương, đá, đàn dê | **Kể chuyện quá khứ, thời gian** (了, 过). Người chăn dê già quên mất mình từng hát gì | HSK 3 |
| Long Cung | nơi giữ **đoạn cuối** của bài ru | giảng điện, vườn san hô | **Đối đáp trang trọng**: Long Vương hỏi em ba câu "người hay tiếng hát" | HSK 4 |

- **Mở đầu 5 phút:** tỉnh dậy. Nhà im lặng lạ. Bà hát ru em lại một câu bằng tiếng Việt, nhưng em vẫn mờ ở mép tay. Ra sân, Trưởng làng chỉ con bò
  vàng: "Sáng nay nó mờ như sương. Ông cháu dặn: khi đồ ông làm bắt đầu mờ, cho cháu lên trấn tìm Mặc Ông." Việc tay đầu: **cấy thửa ruộng ông để
  lại**. Sáo Trúc bay ra từ bàn thờ, nói câu tiếng phương xa đầu tiên: *你好，我是笛子。* (bong bóng có pinyin + nghĩa).
- **Hồi:**
  - *Hồi 1 (Thôn → Trấn → Quán Trọ):* học chào hỏi để hiểu Sáo Trúc. Biết ông từng "hát ra vật sống". Được bà chủ quán trọ kể đoạn 2 sau khi em
    gọi món, hỏi chuyện đúng lễ. **Xoay chuyển:** đoạn 2 có câu *"…và một đứa trẻ cho người bà cô đơn"* — em nằm trong bài ru.
  - *Hồi 2 (Chợ Sáo → Đồi Gió):* gặp Bà Đồ Lặng. Bà không đánh, bà **tranh luận** với em (Màn Đối Đáp nhiều lượt). **Mất mát:** Sáo Trúc nứt một
    đường để thổi át cơn im lặng che cho em; từ đó nó chỉ nói được nửa câu, em phải tự nói nửa sau.
  - *Hồi 3 (Long Cung → về làng):* Long Vương hỏi: "Ngươi là người hay là tiếng hát?" Câu trả lời: em **tự hát được** — kẻ được hát ra mà tự hát
    được thì là người. **Cao trào:** Mùa Im Lặng phủ làng. Em hát trọn bài ru (màn nói theo nhịp, chấm thanh điệu nhẹ). Bà Đồ Lặng hát theo câu cuối.
    **Kết:** bò, cầu, đèn đậm lại. Bà nghe hiểu lời bài ru lần đầu: ông hát cho bà.
- **Tiếng Trung làm gì:** **lời ru = câu nói thật**. Muốn lấy mỗi đoạn, phải **giao tiếp** được với người giữ đoạn đó trong tình huống của vùng
  (gọi món, mặc cả, kể chuyện). Bài ru tổng hợp là một **bài nói / hát** nhiều câu theo cấp. Luyện nhiều: **thanh điệu** (sai thanh thì lời ru
  thành câu buồn cười — phản hồi trong truyện), nghe giọng mẫu.
- **Vòng ngày:** sáng xem **một vật trong làng hơi mờ** → học 1 buổi → về **nói** với vật đó câu vừa học (Sáo Trúc đáp) → vật đậm lại → ruộng, chợ, Văn tiền → mua nhạc cụ bày nhà.
- **Tương tác nhiều người:**
  - **Hợp xướng**: 3–5 người chơi mỗi người giữ **một câu** của một bài hát vùng; phải nói / hát đúng lượt mình (nghe người trước để vào đúng chỗ).
  - **Đêm hát quảng trường** (sự kiện toàn server): mỗi người hát một câu học trong tuần; đủ số câu thì làng / trấn "sáng" thêm một khu (góp sức chung).
  - Thăm nhà: nghe **bài ru** người bạn đã thu được; chợ trao đổi nhạc cụ.
- **Tận dụng / cần mới:** 3 map có vai rõ · Sáo Trúc (model nhỏ bay theo — *vừa/lớn*) · vật làng đậm / mờ (*vừa*) · nhận giọng (*lớn*, xem §6) · 3 vùng mới (*lớn*).
- **Hồi 1 làm được ngay:** Thôn + Trấn + trà lâu kể đoạn 1, bò vàng mờ / đậm. Một mình.
- **Rủi ro:** "em không phải người thật" có thể làm trẻ nhỏ bất an → kết phải rõ: *em là người*. Hát / nói có chấm điểm dễ làm ngại → luôn có "Bỏ qua nói".

---

## KB ②. Lời Hẹn Dưới Biển (cổ tích Việt + Long Cung)

**Chào bán:** *Ngàn năm trước, Long Quân hứa với làng: "Có nạn, gọi ta sẽ về." Nay nước dâng. Nhưng lời gọi phải nói bằng **tiếng của biển** — và cả
làng không ai còn nói được.*

- **Nhân vật chính:** con nhà chài lên bờ làm ruộng. Bơi giỏi nhất làng, nói năng thì lóng ngóng. Cả làng gọi là "con cá trê".
  - *Mong:* làm gì đó lớn để làng thôi trêu.
  - *Sợ:* nước sâu — từ ngày cha mất tích ngoài khơi.
  - *Đặc biệt:* nghe được **tiếng sóng nói** — nghe rõ âm, chưa hiểu nghĩa (đúng cảm giác người mới học nghe tiếng Trung).
- **Bạn đồng hành:** **Tôm Binh Mười Ba**, tôm lính Long Cung bị sóng đánh dạt vào ruộng. **Chỉ nói tiếng biển (tiếng Trung)**, nói nhanh, nói nhiều,
  nhát gan, mê cơm nắm. Muốn về nhưng sợ bị phạt vì bỏ gác. Học tiếng Việt từ em — hai đứa dạy nhau, hài.
- **Mối đe doạ:** **Hà Bá Oán** (mô-típ thần nước thua cuộc rồi oán). Mỗi năm dâng nước một lần. Năm nay cao nhất trăm năm, vì **Long Cung im lặng**:
  không ai còn gọi.
- **Bí ẩn lớn:** lời gọi là gì? Vì sao Long Cung im? Cha em có liên quan?
- **Bản đồ thế giới:** cấu trúc **"ba lễ vật"** (mô-típ Sơn Tinh). Mỗi lễ vật phải **xin / đổi / thuyết phục** bằng tiếng phương xa:

| Vùng | Vai | Cảnh | Bối cảnh giao tiếp + xung đột | HSK |
|---|---|---|---|---|
| Thôn Hạnh Hoa | đê làng, nước dâng từng nấc | ruộng ngập dần, đê tre | Làng muốn bỏ đi lên núi | — |
| Khởi Nguyên Trấn | Mặc Ông dạy "tiếng biển" nhập môn; tạp hoá bán bản đồ | Học Đường, tạp hoá, Truyền Tống Đài | Chào hỏi, số đếm; Tôm Binh lạc trong trấn, em hỏi đường giúp nó | nhập môn |
| **Đồng Lúa Chín Bông** (mới) | lễ vật 1 | ruộng bậc thang, cối nước | **Mua bán, hỏi giá, số lượng**: người làng bậc thang chỉ đổi lúa lấy thứ họ cần | HSK 1 |
| **Núi Chè Chín Búp** (mới) | lễ vật 2 | đồi chè, chùa nhỏ, sương | **Mời trà, khách sáo, thời tiết, giờ giấc**: hai nhà hái chè giận nhau, em làm hoà | HSK 2 |
| **Ghềnh Ngọc Chín Vân** (mới) | lễ vật 3 | ghềnh đá, thác | **Đố đáp**: đá biết nói ra câu đố bằng lời; ai đáp sai bị giữ làm đá tới khi đúng | HSK 3 |
| Long Cung | đích: nói lời gọi | giảng điện, cổng san hô | **Lễ nghi, thủ tục**: Quy Thừa Tướng hỏi giấy tờ, Cua Tướng tra hỏi, Long Nữ giúp lén | HSK 4 |

- **Mở đầu 5 phút:** tỉnh dậy, nước đã liếm tới bậc cửa. Trưởng làng gõ mõ: "Đê không giữ được qua rằm." Ra ruộng, thấy Tôm Binh kẹt trong nơm,
  kêu *救命！救命！* Việc tay đầu: **cấy lại thửa lúa bị sóng làm đổ** — tôm đứng trên vai chỉ chỗ, nói tiếng biển, em đoán qua cử chỉ (lần đầu
  "nghe mà chưa hiểu"). Trưởng làng nhắc tích Long Quân: "Lên trấn. Mặc Ông biết tiếng biển."
- **Hồi:**
  - *Hồi 1 (Trấn → Đồng Lúa):* học chào, số, hỏi giá. Lần đầu **hiểu** Tôm Binh nói gì: "Ta tên Mười Ba." Lấy lễ vật 1 nhờ mặc cả đúng. **Xoay chuyển:**
    Tôm Binh thú thật nó **trốn đi tìm cha em** — cha em là người cuối cùng biết lời gọi.
  - *Hồi 2 (Núi Chè → Ghềnh Ngọc):* Hà Bá Oán hiện ra, **mặc cả**: "Đưa ta lễ vật, ta lui nước một năm." Em phải đáp. **Mất mát:** ở Ghềnh Ngọc, Tôm Binh
    đáp câu đố thay em, sai, hoá đá; em phải đi tiếp một mình mới cứu được.
  - *Hồi 3 (Long Cung):* Long Vương đã **quên tiếng người** sau trăm năm không ai gọi. Cha em ở đó, dạy Long Nữ tiếng người để giữ lời hẹn, nhưng không
    lên bờ được. **Cao trào:** em **nói** lời gọi trong giảng điện (bài nói ghép từ các mẫu câu của cả hành trình). Long Vương tỉnh, nước rút.
    **Kết:** Hà Bá được mời làm khách hội làng mỗi năm — hết oán.
- **Tiếng Trung làm gì:** sinh vật nước, đá, người phương xa **chỉ hiểu tiếng biển**. Ba lễ vật = ba tình huống giao tiếp (mua bán → làm hoà → đố đáp).
  Lời gọi cuối = **bài nói** của người chơi. Tôm Binh là "giọng nói nhanh" để luyện nghe.
- **Vòng ngày:** sáng xem **vạch nước ở đê** (chỉ lùi, không dâng lại khi nghỉ) → học 1 buổi → ra đê **nói** một câu mới với biển → nước lùi một nấc,
  Tôm Binh kể chuyện Long Cung (đoạn nghe) → ruộng, chợ → gói cơm nắm cho tôm.
- **Tương tác nhiều người:**
  - **Đắp đê chung** (sự kiện toàn server mùa lũ): mỗi người góp "lời gọi" (câu nói đúng) = một bao đất; cả server đẩy nước khỏi Thôn Hạnh Hoa.
  - **Đổi lễ vật** ở chợ: mỗi người mạnh một vùng, đổi đồ cho nhau bằng **hội thoại mặc cả** chọn sẵn (多少钱？太贵了！).
  - **Đố đáp Ghềnh Ngọc theo cặp**: một người nghe câu đố, người kia có tranh đáp án — phải nói cho nhau.
- **Tận dụng / cần mới:** Long Cung + 5 NPC sẵn có là cao trào — **tận dụng tốt nhất** · nước dâng ở làng (*vừa*) · Tôm Binh model sẵn (*nhỏ*) · cha (model mới) · 3 vùng mới (*lớn*).
- **Hồi 1 làm được ngay:** Thôn (nước dâng) + Trấn + ghé cổng Long Cung, bị Quy Thừa Tướng chặn vì "nói chưa đủ lễ" — móc cho sau.
- **Rủi ro:** cha mất tích trên biển chạm nỗi lo thật → cha **còn sống**, lý do vắng mặt tử tế. Hà Bá đáng thương, không đáng sợ.

---

## KB ③. Hắc Bút (tiên hiệp, phản diện + đối thủ cùng làng)

**Chào bán:** *Một cây bút đen đi khắp thiên hạ **xoá tên** của mọi thứ. Mất tên cầu thì cầu sập, mất tên sông thì sông cạn. Chỉ ai **gọi lại tên
đúng từng thanh điệu** mới giữ được — và bạn thân nhất của em vừa nhặt được cây bút ấy.*

- **Nhân vật chính:** đứa trẻ chăn trâu, nhanh nhẹn, ghét ngồi yên. Muốn làm "hiệp khách" như trong truyện người kể rong.
  - *Mong:* được nhận làm đệ tử một cao nhân.
  - *Sợ:* thua **Tí Mực** — bạn cùng làng, nói tiếng phương xa giỏi nhất làng.
  - *Đặc biệt:* giọng to, vang: tên em gọi ra thì vật **rung lên** (nhưng sai thanh thì gọi ra… vật khác — *妈* thành *马*, mẹ thành ngựa, rất hài).
- **Bạn đồng hành:** **Chó Mực**, chó đen nhà em, sau đêm sét đánh **nói được một từ mỗi ngày** (đúng từ em học hôm đó, nói ngọng thanh — để em sửa).
- **Phản diện:** **Hắc Bút** — cây bút cổ của **Môn Mặc Ẩn** đã diệt vong. Bút muốn xoá hết tên để "không ai bị coi thường vì nói kém". Nó chọn
  **Tí Mực** vì Tí từng bị khách trấn chê "nói giọng quê". Mỗi lần gặp lại, Tí do dự hơn.
- **Bí ẩn lớn:** Môn Mặc Ẩn vì sao diệt vong? Mặc Ông có dính líu? (Có: Mặc Ông là đệ tử cuối của môn, người đã giấu Hắc Bút.)
- **Bản đồ thế giới:**

| Vùng | Vai | Cảnh | Bối cảnh giao tiếp + xung đột | HSK |
|---|---|---|---|---|
| Thôn Hạnh Hoa | quê; cầu đầu làng mất tên đầu tiên | ruộng, đình | Cầu sập, làng bị cô lập | — |
| Khởi Nguyên Trấn | **sư môn**: Mặc Ông nhận em làm đệ tử, dạy **pinyin + bốn thanh** = "tâm pháp" | Học Đường = võ đường lời, trà lâu | Tí Mực lẻn vào thư viện | nhập môn |
| **Bến Đò Gió** (mới) | bến sông lớn | đò, cờ vải, quán nước | **Đi đò, hỏi đường, phương hướng**: sông mất tên, đò mắc cạn | HSK 1 |
| **Thạch Lâm Hiệp Khách** (mới) | rừng đá dựng như kiếm | cột đá, bậc đá | **Bái sư, xin học, nói lý do** (因为……所以……): các hiệp khách già mỗi người giữ một "chiêu" | HSK 2 |
| **Mây Thư Các** (mới) | lầu trôi trên mây của Môn Mặc Ẩn | cầu treo, lầu đỏ | **Tranh luận, khuyên can** (应该, 不要): Tí Mực canh cửa | HSK 3 |
| Long Cung | nơi rèn **Bạch Bút** (ngọc rồng) | giảng điện | Cua Tướng thách **đấu khẩu** ba hiệp | HSK 4 |

- **Mở đầu 5 phút:** tỉnh dậy vì tiếng ầm: cầu đầu làng sập. Chó Mực sủa ra một tiếng nghe như "*qiáo*!". Trưởng làng: "Đêm qua thằng Tí bỏ làng đi,
  để lại vệt mực đen tới tận cầu." Việc tay đầu: **cấy thửa ruộng nhà Tí** (bà Tí già yếu nhờ) — dưới bùn có mẩu giấy Tí viết: "Tớ sẽ cho cả trấn biết
  làng mình không quê mùa." Đi lên trấn bằng lối vòng.
- **Hồi:**
  - *Hồi 1 (Trấn → Bến Đò Gió):* bái sư. Ở bến gặp Tí cầm Hắc Bút xoá tên sông. Em **gọi lại tên sông** đúng thanh → nước chảy. **Xoay chuyển:** Tí nói
    Mặc Ông là kẻ **phản bội** sư môn.
  - *Hồi 2 (Thạch Lâm → Mây Thư Các):* thuyết phục từng hiệp khách dạy mình. Biết sự thật: Môn Mặc Ẩn muốn dùng lời để cai trị; Mặc Ông giấu bút để
    ngăn. **Mất mát:** Chó Mực đỡ một nét xoá thay em và **mất tiếng**.
  - *Hồi 3 (Long Cung → Mây Thư Các → về làng):* rèn Bạch Bút. **Cao trào:** đấu khẩu với Hắc Bút (Màn Đối Đáp nhiều đợt). Không đánh Tí: em **đọc to
    lá thư Tí viết dưới bùn** bằng tiếng phương xa cho cả Mây Thư Các nghe — Tí buông bút. **Kết:** hai đứa cùng về dựng lại cầu; Chó Mực nói lại đúng
    một từ: tên em.
- **Tiếng Trung làm gì:** **gọi tên thành tiếng giữ vật lại** — trọng tâm là **phát âm và thanh điệu** (mỗi vùng có "cặp dễ lẫn" của cấp đó). "Chiêu"
  học từ hiệp khách là **mẫu câu** (hỏi đường, xin, khuyên) dùng ở cảnh 3D: nói với NPC để mở đường (kiểu vật phẩm Zelda). Đấu khẩu = Màn Đối Đáp tốc độ nhẹ.
- **Vòng ngày:** sáng Chó Mực **nói ngọng từ hôm qua**, em sửa cho nó (tự nhắc, không phải ôn) → học 1 buổi → luyện chiêu ở võ đường (trò 2D) → về
  làng dựng thêm một khúc cầu → bà Tí nhờ em đọc giúp lá thư ngắn của Tí.
- **Tương tác nhiều người:**
  - **Đồng môn**: người chơi vào chung một "môn" (bang hội = lớp học), cùng tập với thầy; môn có bảng **đấu khẩu** tuần (nhẹ, theo cấp, không xếp hạng toàn server cho trẻ).
  - **Đấu khẩu đôi** (PvP mềm): hai người lần lượt đối đáp một tình huống, máy chấm đúng / tự nhiên; thua không mất gì.
  - **Dựng cầu chung**: cả server góp "tên gọi đúng" để dựng lại cầu, bến, lầu bị xoá.
- **Tận dụng / cần mới:** Trấn thành sư môn (*nhỏ*) · Chó Mực (model + đi theo — *lớn*) · Tí Mực (*vừa*) · "chiêu" mẫu câu trong cảnh 3D (*lớn*) · 3 vùng mới (*lớn*).
- **Hồi 1 làm được ngay:** cầu sập, bái sư, Tí xuất hiện ở trấn (thoại). Chiêu để sau.
- **Rủi ro:** dễ trượt sang "đánh nhau" → trận là đối đáp. "Giọng quê" là chủ đề nhạy cảm → truyện kết bằng **tôn trọng mọi giọng**, không chê phương ngữ.

---

## KB ④. Tiếng Chuông Nửa Đêm (bí ẩn trinh thám)

**Chào bán:** *Đêm rằm, chuông đình Hạnh Hoa tự kêu ba tiếng. Sáng ra Trưởng làng biến mất. Nhân chứng duy nhất là ba người buôn phương xa — họ chỉ nói
tiếng phương xa, và mỗi người kể một khác.*

- **Nhân vật chính:** đứa trẻ tò mò, hay để ý chuyện nhỏ. Được Trưởng làng thương như cháu.
  - *Mong:* tìm Trưởng làng; chứng minh mình không chỉ là "đứa lắm chuyện".
  - *Sợ:* người lớn không tin mình.
  - *Đặc biệt:* **trí nhớ tai** — nghe một lần là nhớ giọng ai nói (dù chưa hiểu nghĩa).
- **Bạn đồng hành:** **Lý Bổ Khoái**, bộ khoái tập sự ở trấn, to xác, nhát ma, **nói tiếng phương xa giỏi nhưng nghe kém** (hay nghe nhầm thanh — em
  phải nghe lại giúp). Em là "tai", anh là "miệng".
- **Mối đe doạ:** **Hội Mặt Nạ Giấy** — nhóm trộm đồ cổ. Thủ lĩnh là **Ông Chủ Trà Lâu** ở trấn (ai cũng quý). Hắn tìm chiếc **chuông đồng cổ**: tiếng
  chuông thật khi gõ đúng nhịp sẽ "nói" đường tới kho tàng của tiền nhân.
- **Bí ẩn lớn:** Trưởng làng ở đâu? Vì sao chuông tự kêu? (Chính ông gõ chuông báo động rồi mang chuông thật đi trốn, để lại manh mối bằng **lời
  nhắn thu tiếng** cho người chịu học nghe.)
- **Bản đồ thế giới:** mỗi vùng là **một vụ án = một bối cảnh giao tiếp**:

| Vùng | Vai | Cảnh | Vụ án (kỹ năng) | HSK |
|---|---|---|---|---|
| Thôn Hạnh Hoa | hiện trường đầu | đình, chuông, nhà Trưởng làng | Vụ Chuông Rằm (tiếng Việt, làm quen điều tra) | — |
| Khởi Nguyên Trấn | **phòng điều tra**; Mặc Ông dạy "nghe tiếng phương xa" | trà lâu, tạp hoá, tiệm may | Vụ Chiếc Áo Ướt: **hỏi tên, hỏi nghề, hỏi ở đâu** | nhập môn |
| **Phố Lồng Đèn** (mới) | phố hội đêm | đèn lồng, sạp, phố hẹp | Vụ Đèn Đếm Sai: **số, giá, giờ** — nghe lời khai, bắt chỗ lệch | HSK 1 |
| **Trạm Ngựa Thảo Nguyên** (mới) | trạm ngựa | chuồng, cối gió | Vụ Ngựa Đi Ngược: **phương hướng, so sánh, thời gian** | HSK 2 |
| **Thuyền Hát Sông Đêm** (mới) | thuyền hát neo giữa sông | thuyền hoa, sân khấu nổi | Vụ Vở Tuồng Thiếu Một Câu: **kể lại sự việc** (先……然后……, 把) | HSK 3 |
| Long Cung | **kho tàng tiền nhân** dưới biển | giảng điện | Vụ cuối: **đối chất** trước Long Vương | HSK 4 |

- **Mở đầu 5 phút:** tỉnh dậy giữa đêm vì ba tiếng chuông. Sáng ra, **Trưởng làng chào em như thường** (giữ bước chào đã làm), dặn "tối nay ông có việc".
  Sáng hôm sau (bước kế) ông biến mất; Phó lý dẫn. Việc tay đầu: **soi hiện trường** — bấm vào 3 dấu vết (dấu chân, vệt nến, chiếc ống tre có **lời nhắn
  thu tiếng**: một câu tiếng phương xa ngắn). Việc tuỳ chọn: cấy thửa ruộng của Trưởng làng "cho ông về có lúa ăn". "Lên trấn báo quan."
- **Hồi:**
  - *Hồi 1 (Trấn → Phố Lồng Đèn):* Mặc Ông giúp nghe lời nhắn: *我在山上。* Gặp Lý Bổ Khoái. Hỏi cung ba người buôn (Màn Nghe Manh Mối). **Xoay chuyển:**
    chuông ở đình là **chuông giả** — Trưởng làng tự mang chuông thật đi.
  - *Hồi 2 (Trạm Ngựa → Thuyền Hát):* mỗi vụ cho một lời nhắn mới của Trưởng làng. Ông Chủ Trà Lâu giúp em rất nhiều (đáng ngờ dần). **Mất mát:** Lý Bổ
    Khoái bị bắt oan vì **nghe nhầm** một lời khai, bị đuổi khỏi nha môn. Em phải tự đi hỏi lại nhân chứng để minh oan cho anh.
  - *Hồi 3 (Long Cung):* lật mặt Ông Chủ Trà Lâu bằng **mâu thuẫn trong lời hắn nói** (hai lời khai khác thanh, khác số). Tìm Trưởng làng đang giữ cửa kho
    cùng Quy Thừa Tướng. **Cao trào:** màn đối chất — chọn câu hỏi đúng lúc, bắt hắn tự nói ra. **Kết:** kho tàng chỉ có **những cuộn sáo, trống, sách
    vỡ lòng**; em mang về làng mở "lớp tiếng phương xa" cho bọn trẻ.
- **Tiếng Trung làm gì:** **nghe hiểu là công cụ điều tra.** Nhân chứng chỉ nói tiếng phương xa; người chơi **chọn câu hỏi** (hỏi gì, hỏi ai) và **nghe
  lời đáp** để tìm chỗ lệch (số, giờ, hướng, màu). Đây là "trinh thám nghe hiểu" — rất hợp HSK 1–3.
- **Vòng ngày:** sáng có **một vụ nhỏ ở chợ quê** (3 phút: ai lấy trứng gà? hỏi người buôn rong) → học 1 buổi → tiếp vụ lớn → về làng báo tin → Văn tiền thưởng.
- **Tương tác nhiều người:** (mạnh nhất trong 8 kịch bản)
  - **Vụ án nhóm** (kiểu "information gap"): 2–4 người, **mỗi người nghe một nhân chứng khác**; phải **nói lại cho nhau** (câu chọn sẵn hoặc nói) để ghép
    sự thật. Không ai giải được một mình.
  - **Bí ẩn toàn server tuần**: một vụ lớn, manh mối rải khắp trấn; cả server góp lời khai; ai cũng có vai.
  - **Văn phòng thám tử** ở nhà mình: bạn bè ghé thăm, xem "tủ vụ án đã phá".
- **Tận dụng / cần mới:** Trấn rất hợp (trà lâu, tạp hoá, tiệm may → nghi phạm sẵn) · Màn Nghe Manh Mối (*vừa*) · Lý Bổ Khoái, Ông Chủ Trà Lâu (*vừa*) ·
  âm lời khai nhiều giọng (*vừa*: TTS / thu âm) · vùng mới (*lớn*).
- **Hồi 1 làm được ngay:** Vụ Chuông Rằm + Vụ Áo Ướt chỉ dùng Thôn + Trấn. Rẻ.
- **Rủi ro:** người lớn bị nghi là trộm làm mất không khí ấm → Ông Chủ Trà Lâu có lý do (cứu tiệm sắp phá sản), kết hối lỗi. Trưởng làng chỉ vắng **sau** lần chào đầu (giữ R-LANG-3).

---

## KB ⑤. Con Nghê Biết Nói (tình bạn, đồng hành)

**Chào bán:** *Con nghê đá giữ cổng làng ba trăm năm vừa tỉnh dậy. Nó chỉ nói tiếng phương xa — thứ tiếng của người thợ đã tạc nó. Em là người duy
nhất chịu học để nói chuyện với nó, trước khi nó hoá đá lại.*

- **Nhân vật chính:** đứa trẻ ít bạn, hay ngồi ở cổng làng nói chuyện một mình với con nghê đá.
  - *Mong:* có một người bạn thật.
  - *Sợ:* bị bỏ lại.
  - *Đặc biệt:* kiên nhẫn kỳ lạ; nghe được tiếng thì thầm của đồ cổ.
- **Bạn đồng hành:** **Nghê** (em đặt tên phút đầu; mặc định "Bé Nghê"). Linh vật đá thuần Việt: dáng chó, đầu lân, chân ngắn. **Chỉ nói tiếng phương xa**,
  nói chậm như đá, hay hỏi "这是什么？". Ba trăm năm canh cổng nên biết mọi chuyện làng — nếu em hỏi được đúng câu.
- **Mối đe doạ:** **Đá Hoá** — Nghê chỉ sống tới **hết mùa gặt**. Muốn sống tiếp phải tìm "trái tim đá". Mối đe doạ thứ hai: **Lão Buôn Linh Vật**, lái buôn
  mua nghê, sư tử đá về bày vườn nhà giàu; muốn Nghê (biết nói thì càng đắt).
- **Bí ẩn lớn:** ai tạc Nghê? Vì sao giấu trái tim? (Người tạc là cụ tổ nhà em, người phương xa lấy vợ làng; trái tim gửi xuống Long Cung để Nghê "chỉ tỉnh
  dậy khi làng có một đứa trẻ cần bạn".)
- **Bản đồ thế giới:** các vùng là nơi **họ hàng của Nghê** ở — mỗi linh vật một tính, một chuyện cần nói ra:

| Vùng | Vai | Cảnh | Bối cảnh giao tiếp + xung đột | HSK |
|---|---|---|---|---|
| Thôn Hạnh Hoa | cổng làng, nhà em | cổng, ruộng | Làng nghĩ Nghê bị trộm, đổ cho em | — |
| Khởi Nguyên Trấn | Mặc Ông nói được tiếng đá cổ; Nghê "đi học" cùng em | Học Đường, vườn bia, tạp hoá | **Chào hỏi, giới thiệu, đồ vật quanh mình**; Nghê làm vỡ đồ ở tạp hoá — học xin lỗi | nhập môn |
| **Đình Ba Nghê** (mới) | đình cổ, ba anh chị của Nghê | sân đình, giếng | **Gia đình, tuổi, thích / không thích**: ba nghê giận nhau trăm năm vì một câu hiểu lầm | HSK 1 |
| **Chùa Rùa Đội Bia** (mới) | chùa trên đồi | bậc đá, cây đa | **Mong muốn, kế hoạch** (想, 要, 打算): Cụ Rùa muốn được xuống nước sau năm trăm năm | HSK 2 |
| **Cầu Kỳ Lân** (mới) | cầu đá có kỳ lân giữ | sông, phố cầu | **Thuyết phục, mua bán lớn**: Lão Buôn đang tháo kỳ lân mang đi | HSK 3 |
| Long Cung | nơi giữ trái tim đá | giảng điện, vườn san hô | Long Vương hỏi: "Ngươi xin nó cho Nghê, hay cho ngươi?" | HSK 4 |

- **Mở đầu 5 phút:** tỉnh dậy sau đêm giông. Trưởng làng hớt hải: "Con nghê ở cổng **biến mất**!" Ra sân, thấy Nghê nấp sau đống rơm nhà mình, run run,
  nói nhỏ: *你……是谁？* Màn **đặt tên** cho bạn. Việc tay đầu: **cấy lúa cùng Nghê** (Nghê dẫm bùn, làm đổ hai cây — hài, nó nói *对不起*). Trưởng làng:
  "Cả làng đang đổ cho cháu. Lên trấn hỏi Mặc Ông, ông biết tiếng đá."
- **Hồi:**
  - *Hồi 1 (Trấn → Đình Ba Nghê):* câu đầu tiên em nói được với Nghê: *你好，我叫……*. Nghê vui tới mức nhảy làm nứt bậc thềm Học Đường. Làm hoà ba nghê bằng
    cách hỏi từng nghê nghe chuyện cũ rồi nói lại cho nhau. **Xoay chuyển:** đuôi Nghê bắt đầu **hoá đá lại**.
  - *Hồi 2 (Chùa Rùa → Cầu Kỳ Lân):* đưa Cụ Rùa về nước. Lão Buôn bắt được Nghê. Em cứu Nghê bằng cách **mặc cả** với lão (giả làm khách mua). **Mất mát:**
    để cứu kỳ lân, Nghê nhường **giọng nói của mình** — từ đó **em phải nói thay Nghê** ở mọi cuộc gặp.
  - *Hồi 3 (Long Cung):* trả lời Long Vương: "Cho Nghê. Kể cả khi nó về cổng làng và không đi chơi với cháu nữa." **Cao trào:** trái tim đá đặt vào; Nghê sống,
    nhưng phải **về cổng làng canh giữ**. **Kết:** mỗi sáng em đi qua, Nghê chào bằng một câu mới; và em đã có bạn ở trấn: những người em đã nói chuyện dọc đường.
- **Tiếng Trung làm gì:** **hội thoại với người bạn.** Nghê là "Lily" của Học Xá: một nhân vật tính cách rõ, nói chuyện hằng ngày bằng tiếng Trung đúng cấp.
  Từ hồi 2, khi Nghê mất giọng, **người chơi phải nói** thay (đảo vai: từ nghe sang nói). Thử thách = Màn Đối Đáp với các linh vật.
- **Vòng ngày:** mở app, Nghê chào và **hỏi một câu** (mỗi ngày khác, dùng mẫu câu đã học) → em đáp → hôm nay Nghê muốn biết một điều (tên một vật, giờ mấy, em
  thích gì) → học 1 buổi → về kể cho Nghê → ruộng, chợ, mua "vòng cổ" cho Nghê.
- **Tương tác nhiều người:**
  - **Nghê gặp nghê**: thăm nhà bạn, hai con nghê "nói chuyện" — hai người chơi **đóng vai cặp** qua câu chọn sẵn (hỏi tên, tuổi, thích gì).
  - **Lễ hội linh vật** (sự kiện toàn server): mỗi người đưa linh vật của mình ra đình, thi "kể chuyện ba câu".
  - **Kết bạn bằng một câu**: lời mời kết bạn là một câu tiếng Trung chọn sẵn; bạn đáp lại bằng câu khác — mỗi lần gặp là một lượt luyện.
- **Tận dụng / cần mới:** cổng làng sẵn có · Nghê (model; đi theo là *lớn*, đứng yên ở cổng là *vừa*) · bong bóng thoại (*nhỏ*) · Màn Đối Đáp (*vừa*) · linh vật các vùng (*vừa*) · vùng mới (*lớn*).
- **Hồi 1 làm được ngay:** Nghê **đứng yên ở cổng làng**, mỗi ngày hỏi một câu. Chỉ cần 1 model + thoại + âm.
- **Rủi ro:** gắn bó rồi chia tay có thể buồn → kết "về chỗ cũ, vẫn gặp mỗi ngày". Bạn đi theo tốn công (đợt 1 §B6).

---

## KB ⑥. Sương Quên (thế giới bị nguyền lời nói)

**Chào bán:** *Một làn sương trắng bò từ biển vào. Sương phủ tới đâu, người ta quên **tiếng mẹ đẻ** tới đó — chỉ còn nhớ tiếng phương xa của biển. Sáng
nay mẹ em nhìn em và hỏi, bằng thứ tiếng em không hiểu: "你是谁家的孩子？"*

- **Nhân vật chính:** đứa trẻ bình thường, hơi lười, ghét học tiếng vì "học để làm gì".
  - *Mong:* **nói chuyện lại được với mẹ**. Câu mục tiêu một dòng.
  - *Sợ:* chính mình cũng quên mẹ.
  - *Đặc biệt:* **không bị sương ảnh hưởng** khi cầm cây đèn lồng giấy mẹ dán — bên trong có tờ giấy mẹ ghi tên em.
- **Bạn đồng hành:** **Đom Đóm Nhỏ** sống trong đèn lồng: đốm sáng nhút nhát, **biết cả hai thứ tiếng**, thì thầm gợi ý (pinyin, nghĩa) — chính là "trợ giúp"
  trong màn hội thoại, sáng hơn khi em nói đúng. (Rẻ: ánh sáng, không cần model đi theo.) Từ hồi 2 thêm **Long Nữ** (sẵn có).
- **Mối đe doạ:** **Sương Quên** từ biển. Nguồn sương là **Mẹ Sương** — linh hồn cô đơn ngoài khơi, xưa là người giữ hải đăng. Không ai còn nói chuyện với
  bà nên bà tan thành sương, vô tình mang sự quên lên bờ. Bà không ác: bà muốn **có người hỏi chuyện mình**.
- **Bí ẩn lớn:** sương từ đâu? Vì sao Long Cung — giữa biển — lại không bị? (Long Cung bị **trước tiên**: Long Vương quên mình là ai; Long Cung chìm vào im
  lặng, sương mới tràn lên bờ.)
- **Bản đồ thế giới:** người ở mỗi vùng bị sương **chỉ còn nói tiếng phương xa**, và mỗi vùng mắc kẹt ở **một loại việc giao tiếp** → hợp chủ đề HSK:

| Vùng | Vai | Cảnh | Bối cảnh giao tiếp (vùng không làm được gì) | HSK |
|---|---|---|---|---|
| Thôn Hạnh Hoa | nhà; mẹ và hàng xóm chỉ còn nói tiếng phương xa | ruộng nhạt màu, nhà mờ | **Gia đình, chào hỏi** — em phải nói với mẹ: *妈妈，我是你的孩子* | nhập môn / HSK 1 |
| Khởi Nguyên Trấn | **thành trì cuối cùng**: Mặc Ông dựng "đèn lời" ở cổng trấn; nơi học | Học Đường sáng đèn, trà lâu | trấn chưa quên — học pinyin, thanh điệu, câu nền | nhập môn |
| **Chợ Phiên Ven Sông** (mới) | chợ quên cách **mua bán** | sạp, thuyền buôn | **Số, giá, mặc cả, đồ ăn** — chợ loạn, em giúp từng sạp | HSK 1 |
| **Thung Gió Bốn Mùa** (mới) | thung lũng quên **hẹn hò, giờ giấc** | ruộng bậc thang, cây đổi màu | **Giờ, ngày, thời tiết, rủ đi, hẹn gặp** — ai cũng lỡ hẹn | HSK 2 |
| **Phố Đèn Biển** (mới) | cảng quên cách **bày tỏ** | hải đăng tắt, cầu tàu | **Cảm ơn, xin lỗi, nhớ, kể chuyện** (虽然……但是……) — người ta giận nhau vì không nói ra được | HSK 3 |
| Long Cung | **nguồn sương**: cả thuỷ cung quên mình | giảng điện mờ, san hô xám | **Hỏi chuyện, nhắc lại thân phận** — nói với từng NPC về chính họ | HSK 4 |

- **Mở đầu 5 phút:** tỉnh dậy. Sương trắng sát đất. Mẹ ở bếp lễ phép hỏi: *你是谁家的孩子？* (bong bóng có pinyin; Đom Đóm dịch thầm: "Cháu là con nhà ai?").
  Cầm đèn lồng, đốm sáng bay ra. Ra sân, **Trưởng làng** còn nói tiếng Việt (ông ở nhà trong cùng, sương chưa tới) nhưng **lẫn nửa câu** sang tiếng phương
  xa: "Sương vào từ đêm. Chỉ trấn còn sáng. Mặc Ông giữ được đèn lời." Việc tay đầu: **cấy thửa ruộng** — ruộng là chỗ sương mỏng nhất, cấy xong thửa ấy
  **có màu lại** (lần đầu thấy: việc tay mình giữ được thế giới).
- **Hồi:**
  - *Hồi 1 (Trấn → Chợ Phiên):* Mặc Ông: "Sương sợ những lời được **nói ra với nhau**." Học chào, gia đình. Về làng **nói được câu đầu tiên với mẹ** — mẹ
    mỉm cười (chưa nhớ, nhưng thấy quen). Ở Chợ Phiên, giúp người buôn mua bán lại. **Xoay chuyển:** Đom Đóm thì thầm: "Sương không lạnh. Sương **buồn**."
  - *Hồi 2 (Thung Gió → Phố Đèn Biển):* thắp lại hải đăng. Nghe nhật ký thu tiếng của người gác hải đăng, chỉ thiếu **tên bà**. **Mất mát:** để thắp hải đăng,
    em đốt tờ giấy trong đèn lồng (tờ mẹ ghi tên em). Từ đây **Đom Đóm tắt** — em mất trợ giúp, phải tự nghe, tự nói (độ khó tăng tự nhiên). Long Nữ nổi
    lên nhờ ánh hải đăng: "Chỗ ta, vua cha đã quên mình là ai."
  - *Hồi 3 (Long Cung → về làng):* trò chuyện với từng người: Cua Tướng, Tôm Binh, Quy Thừa Tướng — hỏi họ là ai, làm gì, nhắc họ nhớ. Cuối cùng Long Vương
    nhớ lại, và nhớ ra **tên người gác hải đăng**. **Cao trào:** đứng trên đá ngoài khơi, em **hỏi chuyện Mẹ Sương** (Màn Đối Đáp dài nhất truyện, bằng
    mọi mẫu câu đã học). Sương tan thành mưa ấm. **Kết:** về nhà. Mẹ đang dán một cây đèn lồng mới, quay lại gọi đúng tên em — bằng tiếng Việt. Và em
    thì giờ nói được cả hai thứ tiếng.
- **Tiếng Trung làm gì:** **cầu nối duy nhất với người mình thương.** Mỗi hội thoại thành công làm một người / một sạp / một con phố **có màu lại**. Chủ đề hội
  thoại mỗi vùng **chính là** việc giao tiếp vùng đó đánh mất (mua bán → hẹn hò → bày tỏ → hỏi chuyện) — học ngoài đời, trong truyện cứu.
- **Vòng ngày:** mở app, xem **sương ở làng** (chỉ lùi, không tràn lại khi nghỉ) → hôm nay **một người làng** cần nói một chuyện (mỗi ngày một người, câu
  đúng cấp) → học 1 buổi → về **nói chuyện** với người đó → làng có thêm một mảng màu → ruộng, chợ → mua giấy, nan tre dán đèn lồng (mỗi đèn giữ một câu
  em đã nói được — bấm nghe lại).
- **Tương tác nhiều người:**
  - **Thắp đèn chung** (sự kiện toàn server, mỗi tuần một vùng): mỗi cuộc hội thoại thành công của bất kỳ ai = một ngọn đèn; đủ đèn thì sương ở vùng đó lùi
    cho **cả server** (góp sức hồi sinh vùng). Thanh tiến độ chung ở trấn.
  - **Đóng vai cặp**: một người vào vai người bị sương (chỉ được nói tiếng Trung, câu chọn sẵn), người kia giúp nhớ — đổi vai sau mỗi lượt.
  - **Lớp đêm ở Học Đường**: lớp chung với Mặc Ông (giờ cố định), mọi người cùng nghe, cùng đáp lần lượt.
  - **Thả đèn** lễ hằng năm: thăm nhà nhau xem đèn lồng (mỗi đèn là một câu người kia nói được).
- **Tận dụng / cần mới:** Thôn (sương + màu nhạt bằng **sương / tông màu theo vùng** sẵn có trong `SceneSpec` — *vừa*) · Trấn là "thành trì đèn" (*nhỏ*) · Long
  Cung + **toàn bộ 5 NPC** có vai · Đom Đóm (*nhỏ*) · Màn Đối Đáp (*vừa*) · mẹ (model NPC — *vừa*) · 3 vùng mới (*lớn*).
- **Hồi 1 làm được ngay:** sương ở Thôn + mẹ chỉ nói tiếng phương xa + trấn là thành trì + nói chuyện với người thân (chào hỏi, gia đình). Chỉ Thôn + Trấn.
- **Rủi ro:** "mẹ không nhận ra con" mạnh, có thể làm trẻ nhỏ sợ → mẹ vẫn **tử tế**, ngay hồi 1 đã có khoảnh khắc mẹ *hơi nhớ* ("Sao mẹ lại nấu hai bát canh?").
  Quy ước "người Việt quên tiếng Việt" cần nói khéo: sương **lấy mất lời**, tiếng phương xa chỉ là thứ còn lại — không mang ý "tiếng nào hơn tiếng nào". Sương: đo fps.

---

## KB ⑦. Gối Mộng Ngàn Năm (du hành thời gian / giấc mơ)

**Chào bán:** *Em gối đầu lên chiếc gối sứ cũ của bà, ngủ một giấc — và tỉnh dậy trong **Mộng Giới**, nơi ai cũng nói tiếng phương xa. Một cậu bé tên Mặc
ngồi một mình bên đường, nói với em câu đầu tiên: "你也迷路了吗？"*

- **Nhân vật chính:** đứa trẻ thích ngủ, mơ nhiều, hay kể giấc mơ cho bà.
  - *Mong:* chứng minh giấc mơ của mình là thật.
  - *Sợ:* tỉnh dậy và người mình quen trong mơ biến mất.
  - *Đặc biệt:* mang được **một vật nhỏ** qua lại giữa mơ và thật.
- **Bạn đồng hành:** **Bé Mặc** — cậu bé tám tuổi trong mơ, lém lỉnh, mê kể chuyện, **chỉ nói tiếng phương xa**. Em kể cho Bé Mặc những gì học ban ngày, Bé Mặc
  kể lại chuyện Mộng Giới. Cuối truyện: Bé Mặc chính là **giấc mơ thời nhỏ của Mặc Ông** (ông vẫn còn giữ nó).
  - (Câu để người dùng quyết: Bé Mặc là "giấc mơ của Mặc Ông" — hay tổ tiên của ông?)
- **Mối đe doạ:** **Thần Ngủ Quên** — bóng mộng muốn giữ mọi người ở lại trong mơ mãi, vì trong mơ "không ai phải lớn". Bóng ấy có dáng em lúc nhỏ hơn.
  Đe doạ thứ hai: Bé Mặc mờ dần nếu không ai **trò chuyện** với cậu — và Mặc Ông ngoài đời mệt dần.
- **Bí ẩn lớn:** gối là của ai? Vì sao bà có nó? (Gối là của Mặc Ông, ông tặng bà hồi bà còn nhỏ — bà từng mơ cùng Bé Mặc; vòng khép.)
- **Bản đồ thế giới:** ban ngày là 3 map thật; ban đêm là **Mộng Giới** — mỗi "giấc" là **một cảnh đời thường được phóng đại** (bối cảnh giao tiếp):

| Nơi | Ngày (thật) | Đêm (Mộng Giới) | Bối cảnh giao tiếp + xung đột | HSK |
|---|---|---|---|---|
| Thôn Hạnh Hoa | quê, nhà bà | **Làng Lộn Ngược**: nhà trên mây, ruộng trên trần | **Chào hỏi, gia đình**: người mơ quên đường về nhà | — / HSK 1 |
| Khởi Nguyên Trấn | Mặc Ông già dạy | **Trường Không Thầy**: Học Đường trống, Bé Mặc tự học | **Lớp học, đồ dùng, đếm** | nhập môn |
| **Quán Mì Không Đóng Cửa** (mới) | — | quán mì trôi trên sông sao | **Gọi món, khẩu vị, tính tiền**: chủ quán là con mèo khổng lồ khó tính | HSK 1 |
| **Ga Tàu Mây** (mới) | — | sân ga, tàu bằng mây | **Mua vé, hỏi giờ, phương hướng**: tàu đi sai giờ, khách mơ lạc | HSK 2 |
| **Rừng Mộng** (mới) | — | rừng gương | **Kể chuyện, cảm xúc, khuyên nhủ**: nơi Thần Ngủ Quên ở | HSK 3 |
| Long Cung | Long Vương hiện tại | **Long Cung thời trẻ**: Long Vương còn là rồng con | **Thương lượng**: rồng con giữ cửa giữa các giấc | HSK 4 |

- **Mở đầu 5 phút:** tỉnh dậy, kể bà nghe giấc mơ đêm qua (3 dòng). Trưởng làng ghé, nhờ **cấy thửa ruộng đầu**. Trưa, nằm nghỉ trên gối sứ của bà dưới gốc
  cây → màn hình nhoè → Mộng Giới: Làng Lộn Ngược. Bé Mặc ngồi bên đường: *你也迷路了吗？* Màn Đối Đáp đầu tiên rất dễ (gật / lắc + 你好). Tỉnh dậy, trong
  tay còn chiếc lá mây. Trưởng làng: "Lên trấn hỏi Mặc Ông."
- **Hồi:**
  - *Hồi 1 (Trấn thật ↔ Trường Không Thầy):* Mặc Ông nghe em kể thì lặng đi lâu. Ban ngày học, ban đêm **kể lại cho Bé Mặc**. Bé Mặc dựng được "lớp học" trong
    mơ → ngoài đời trên tường Học Đường hiện ra một bức tranh mới. **Xoay chuyển:** thật đổi theo mơ.
  - *Hồi 2 (Quán Mì → Ga Tàu Mây):* đưa Bé Mặc đi tìm "nhà". Thần Ngủ Quên mời em ở lại. **Mất mát:** mỗi lần ở lại mơ quá lâu, **bà quên một chuyện em kể**;
    Mặc Ông ngoài đời già hơn, mệt hơn.
  - *Hồi 3 (Long Cung trẻ → Rừng Mộng):* rồng con dạy: gối là cửa, ai cầm thì quyết. **Cao trào:** trong Rừng Mộng, Thần Ngủ Quên là nỗi sợ lớn lên của em.
    Em **nói chuyện** với nó (Màn Đối Đáp: khuyên, an ủi — HSK 3): "长大也没关系。" **Kết:** em trả gối lại cho Mặc Ông. Mặc Ông mỉm cười: "Ta đợi con ngàn
    năm rồi đấy." Bé Mặc vẫy tay lần cuối.
- **Tiếng Trung làm gì:** **ngôn ngữ của giấc mơ.** Mỗi giấc là một tình huống đời thường (quán ăn, ga tàu) được phóng đại cho vui; người chơi phải nghe, hỏi,
  đáp để đi qua. Kể lại cho Bé Mặc = **nói lại** điều đã học (học sâu bằng tự diễn đạt, không phải ôn lặp).
- **Vòng ngày:** ban ngày ruộng, chợ, học → tối về nằm gối → một giấc ngắn (3–5 phút, một tình huống hội thoại) → sáng mai thấy hiện tại đổi một thứ nhỏ.
- **Tương tác nhiều người:**
  - **Mơ chung**: hai người ngủ cùng giờ thì gặp nhau trong Mộng Giới; mỗi người thấy một nửa cảnh (người thấy biển tàu, người thấy đồng hồ) → phải nói
    cho nhau để đi đúng tàu (information gap).
  - **Quán Mì nhiều bàn**: người chơi lần lượt làm chủ quán / khách — đóng vai gọi món bằng câu chọn sẵn.
  - **Đêm Mộng toàn server** (sự kiện): một giấc mơ lớn, ai vào cũng góp một mảnh chuyện.
- **Tận dụng / cần mới:** 3 map dùng ban ngày; Mộng Giới là **biến thể** của map cũ (lộn ngược, màu khác — *vừa/lớn*) · Bé Mặc, rồng con (*vừa*) · Màn Đối Đáp (*vừa*) · cảnh mơ mới (*lớn*).
- **Hồi 1 làm được ngay:** Làng Lộn Ngược (biến thể Thôn) + Bé Mặc + tranh tường Học Đường. Vừa phải.
- **Rủi ro:** mơ / thực dễ rối → chỉ có **hai thế giới** (ngày / đêm). Biến thể cảnh nhân đôi công thiết kế. Phải chốt Bé Mặc là ai.

---

## KB ⑧. Ông Táo Lỡ Chuyến Cá (hài hước phiêu lưu)

**Chào bán:** *Hai mươi ba tháng Chạp, ông Táo nhà em **lỡ chuyến cá chép** lên trời. Không tâu được Ngọc Hoàng thì năm sau cả làng mất Tết. Rắc rối nữa:
trên Thiên Đình quan lại chỉ nghe **tiếng phương xa**, mà ông Táo… chỉ nói được tiếng Việt.*

- **Nhân vật chính:** đứa trẻ láu lỉnh, hay nói dối vặt, hay ăn vụng bánh.
  - *Mong:* được đón **cái Tết to nhất** từ trước tới giờ.
  - *Sợ:* ông Táo tâu Ngọc Hoàng chuyện em ăn vụng.
  - *Đặc biệt:* là người duy nhất nhìn thấy ông Táo (đêm 23 em lén dậy ăn vụng ở bếp).
- **Bạn đồng hành:** **Ông Táo Nhỏ** — thần bếp cao bằng cái ấm, mũ cánh chuồn lệch, ham ăn, sĩ diện, nói vần, sợ nước. Xưa nay thông ngôn là con cá chép.
  Hai thầy trò: em học tiếng phương xa rồi **dạy lại ông**, ông dạy em "lễ" (đổi lại không tâu chuyện ăn vụng). Ông phát âm sai be bét — em sửa (luyện thanh điệu kiểu ngược).
- **Mối đe doạ:** **Hạn chót Giao Thừa** (thời gian truyện, không phải đồng hồ thật). Kẻ phá: **Chuột Cống Tham Quan**, chuột béo ở kho thóc trấn, nói tiếng
  phương xa rất trơn tru, muốn chiếm chỗ ông Táo đi tâu để "tâu điêu" cho chuột cả năm no. Nó đi trước một bước, giấu cá, nói dối khắp nơi.
- **Bí ẩn lớn:** cá chép thông ngôn đi đâu? (Nó đã **vượt vũ môn** đúng đêm 23 — hoá rồng, giờ làm lính Long Cung, xấu hổ không dám gặp ông Táo.)
- **Bản đồ thế giới:** đường lên trời đi qua **đất → nước → trời**:

| Vùng | Vai | Cảnh | Bối cảnh giao tiếp (hài) | HSK |
|---|---|---|---|---|
| Thôn Hạnh Hoa | bếp nhà em, làng sắm Tết | bếp, sân, chợ quê giáp Tết | Tiếng Việt; cả làng mất lửa bếp | — |
| Khởi Nguyên Trấn | Mặc Ông dạy **cả em lẫn ông Táo** | Học Đường, trà lâu, tạp hoá | **Chào hỏi, xưng hô lễ phép**: ông Táo đòi ngồi bàn đầu | nhập môn |
| **Chợ Tết Bến Đò** (mới) | chợ hoa, bánh của người buôn phương xa | hoa đào, mai, nồi bánh chưng | **Mua sắm Tết, chúc Tết** (新年快乐): Chuột Cống nói dối giá khắp chợ | HSK 1 |
| **Ao Sen Chín Tầng** (mới) | nơi cá chép tập vượt vũ môn | thác nhỏ, ao bậc, sen | **Nhờ vả, thuyết phục, so sánh**: không con cá nào chịu chở ông Táo vì ông nặng | HSK 2 |
| Long Cung | cá chép thông ngôn nay là rồng con | giảng điện | **Thủ tục, giấy tờ, xin phép**: Quy Thừa Tướng bắt khai 9 loại tờ khai (nói) | HSK 3–4 |
| **Cổng Trời Mây** (mới, nhỏ) | cửa Thiên Đình | mây, bậc ngọc | **Tâu trình** (kể việc cả năm) trước Ngọc Hoàng | HSK 3 |

- **Mở đầu 5 phút:** đêm 23 tháng Chạp. Em lén dậy ăn bánh, thấy một ông bé tí ngồi khóc bên cái chậu không: "Cá đi mất rồi!" Sáng ra, bếp làng không ai
  nhóm được lửa. Trưởng làng: "Năm nay bếp lạnh, chưa thấy bao giờ." Em thì biết vì sao. Việc tay đầu: **cấy thửa ruộng** "để ông Táo có lúa mới tâu" (ông
  Táo đứng trên bờ chỉ đạo, ngã xuống ruộng). Ông Táo: "Trên trời quan nói tiếng phương xa. Ta… không biết. Đừng nói ai." → lên trấn, hai thầy trò ngồi chung bàn.
- **Hồi:**
  - *Hồi 1 (Trấn → Chợ Tết):* ông Táo học dở tệ; em phải dạy lại. Ở Chợ Tết, bắt Chuột Cống nói dối giá (nghe giá thật / giá nó nói). **Xoay chuyển:** biết cá
    chép thông ngôn đã **hoá rồng**, không về nữa.
  - *Hồi 2 (Ao Sen → Long Cung):* thuyết phục cá mới chở ông — không con nào chịu. Xuống Long Cung tìm cá cũ, qua 9 tờ khai của Quy Thừa Tướng (màn hội thoại thủ
    tục rất hài). **Mất mát:** gặp cá-rồng; nó xin lỗi nhưng **không thể** về làm thông ngôn nữa. Ông Táo buồn thật lần đầu, không nói vần.
  - *Hồi 3 (Cổng Trời Mây):* cá-rồng hối hận, quay lại **chở ông Táo lần cuối**. Chuột Cống chặn cổng, tâu điêu trước. **Cao trào:** ông Táo đứng trước triều,
    nói lắp; em đứng cạnh **nhắc từng câu** — rồi ông tự nói được câu cuối, có cả chuyện em ăn vụng (ông thành thật!). **Kết:** Ngọc Hoàng cười, cho Tết.
    Đêm giao thừa, lửa bếp cả làng bùng lên.
- **Tiếng Trung làm gì:** **thông ngôn cho thần.** Em nghe người phương xa / quan trời nói, đáp thay hoặc nhắc ông Táo. Bài tâu là **bài nói** người chơi soạn
  bằng câu chọn sẵn theo cấp (kể việc trong năm). Bắt Chuột Cống = **nghe tìm chỗ nói dối**.
- **Vòng ngày:** mỗi ngày ông Táo cần **một câu cho bài tâu** về một việc trong ngày (em cấy lúa, em bán gà…) → học 1 buổi → **nói** câu đó cho ông nghe (ông nhại
  lại, sai be bét, em sửa) → ông vui, cho một món bếp → chợ, ruộng.
- **Tương tác nhiều người:**
  - **Chợ Tết toàn server** (sự kiện đúng mùa Tết thật): mỗi người mở sạp, khách mua bằng hội thoại chọn sẵn; **chúc Tết** nhau bằng câu tiếng Trung khi gặp.
  - **Hội đồng tâu** (nhóm 3–4): mỗi người kể một việc tốt của làng trong tuần (một câu); ghép thành bài tâu chung của server.
  - **Thăm bếp nhà bạn**: ông Táo nhà ai cũng có tính riêng; xem bài tâu của bạn.
- **Tận dụng / cần mới:** bếp, chợ quê, trấn có sẵn · Long Cung có màn thủ tục hài với Quy Thừa Tướng · ông Táo (model nhỏ, **ngồi trên vai** thay vì đi theo — *vừa*) · Chuột Cống (*vừa*) · 3 vùng mới (*lớn*, Cổng Trời nhỏ).
- **Hồi 1 làm được ngay:** bếp lạnh, ông Táo ở bếp nhà, học với Mặc Ông, chợ quê ngày giáp Tết. Rẻ, vui.
- **Rủi ro:** dùng tín ngưỡng thật (ông Táo, Ngọc Hoàng) theo giọng hài → giữ **kính trọng**, ông Táo đáng yêu chứ không lố. "Thiên Đình nói tiếng phương xa"
  có thể bị hiểu là gợi ý thứ bậc giữa hai tiếng → giải thích trong truyện: quan trời nói **mọi thứ tiếng** nhưng thích nghe người dưới **cố gắng**. Truyện gắn mùa Tết.

---

## 3. Bảng so sánh

| # | Kịch bản | Giọng | Đe doạ / mất mát | Nghe / nói / hội thoại (phục vụ thế nào) | Tương tác nhiều người | Cuốn | Độc đáo | HSK1–3 | Nghe-nói | Làm được | 3 map | Nhiều người | **/35** |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| ① | Đứa Trẻ Sinh Từ Lời Ru | bí ẩn, cảm động | Mùa Im Lặng / Sáo nứt | Thanh điệu + nghe giọng mẫu; bài ru = bài nói / hát | hợp xướng mỗi người một câu, đêm hát | 5 | 5 | 3 | 4 | 3 | 4 | 3 | **27** |
| ② | Lời Hẹn Dưới Biển | cổ tích Việt | Hà Bá Oán / Tôm Binh hoá đá | Mua bán → làm hoà → đố đáp; lời gọi = bài nói; Tôm Binh luyện nghe nhanh | đắp đê chung, đổi lễ vật mặc cả, đố đáp cặp | 4 | 4 | 4 | 4 | 3 | **5** | 4 | **28** |
| ③ | Hắc Bút | tiên hiệp | Hắc Bút + Tí Mực / Chó Mực mất tiếng | **Phát âm, thanh điệu** (gọi tên); đấu khẩu | đồng môn, đấu khẩu đôi, dựng cầu chung | 4 | 3 | 3 | 4 | 2 | 4 | 4 | **24** |
| ④ | Tiếng Chuông Nửa Đêm | trinh thám | Hội Mặt Nạ Giấy / bạn bị đuổi oan | **Nghe hiểu** lời khai, chọn câu hỏi, đối chất | **vụ án nhóm mỗi người một nhân chứng** (mạnh nhất) | 4 | 4 | **5** | **5** | 4 | 4 | **5** | **31** |
| ⑤ | Con Nghê Biết Nói | tình bạn | Đá Hoá / Nghê mất giọng | **Hội thoại hằng ngày** với bạn; hồi 2 đảo vai sang nói | nghê gặp nghê đóng vai cặp, kết bạn bằng câu | 4 | **5** | 4 | **5** | 3 | 4 | 4 | **29** |
| ⑥ | Sương Quên | nguyền, cảm động | Mẹ Sương / Đom Đóm tắt | Hội thoại tình huống theo vùng (gia đình → mua bán → hẹn → bày tỏ); nói với mẹ | **thắp đèn chung hồi sinh vùng**, đóng vai cặp, lớp đêm | **5** | 4 | **5** | **5** | 4 | **5** | **5** | **33** |
| ⑦ | Gối Mộng Ngàn Năm | mộng | Thần Ngủ Quên / bà quên | Tình huống đời thường phóng đại; kể lại cho Bé Mặc | mơ chung nửa cảnh, quán mì đóng vai | 4 | 4 | 4 | 4 | 2 | 4 | 4 | **26** |
| ⑧ | Ông Táo Lỡ Chuyến Cá | hài, Tết | Chuột Cống + Giao Thừa / cá không về | **Thông ngôn**, bài tâu = bài nói; nghe bắt nói dối | chợ Tết server, chúc Tết, hội đồng tâu | 4 | **5** | 4 | 4 | 4 | 4 | 4 | **29** |

Ghi chú chấm:
- **Nghe-nói:** ④ (nghe lời khai) và ⑤ ⑥ (hội thoại với người mình thương) *buộc* người chơi nghe và nói mới đi tiếp. ① ③ thiên phát âm. ⑦ ⑧ có hội thoại nhưng ít "cần" hơn.
- **Hợp HSK 1–3:** ⑥ ④ cao nhất: tình huống HSK 1–3 (gia đình, mua bán, giờ, hẹn, bày tỏ, hỏi chuyện) **chính là** nội dung truyện.
- **Nhiều người:** ④ ⑥ có hoạt động **cần nhau mới làm được** (information gap, góp sức chung) — đúng tinh thần 摩尔 + học ngôn ngữ.

## 4. Đề xuất

1. **⑥ Sương Quên làm khung chính (33/35).** Mạnh ở mọi chỗ đợt 1 yếu: *đe doạ thật* (sương lan, mẹ chỉ còn nói tiếng lạ), *mong muốn một câu* ("nói chuyện lại
   được với mẹ"), *tiếng Trung là cầu nối* (nói được thì người mình thương có màu lại), *bí ẩn có cú lật* (Long Cung bị trước tiên), *phản diện đáng thương*.
   Mỗi vùng là **một bối cảnh giao tiếp** đúng chủ đề HSK. Lớp nhiều người tự nhiên: **cả server cùng thắp đèn đẩy sương**.
2. **Ghép bạn đồng hành của ⑤ Con Nghê Biết Nói** thay Đom Đóm (sau đóng băng): Nghê là linh vật đá **không bị sương**, chỉ nói tiếng phương xa — người bạn
   trò chuyện hằng ngày (vai "Lily"). Ghép: *"Em và con nghê đá đi đẩy lùi Sương Quên; mỗi câu em nói được là một người được nhớ lại."*
3. **Phương án vui: ⑧ Ông Táo Lỡ Chuyến Cá (29).** Rất Việt, hài, có hạn chót, móc **Tết** sẵn. Có thể làm **sự kiện Tết** cho khung ⑥.
4. **Lớp nhiều người nên mượn từ ④ Tiếng Chuông Nửa Đêm (31):** "vụ án nhóm mỗi người một nhân chứng" là hoạt động hợp tác học ngôn ngữ tốt nhất (§6) —
   dùng làm **hoạt động tuần** cho bất kỳ khung nào.

**Câu cần người dùng quyết:**
1. Chọn khung: ⑥, ⑥ + Nghê (⑤), ⑧, hay kịch bản / ghép khác?
2. Giọng: cảm động (⑥ ①) hay vui (⑧)? Độ tuổi người chơi nhỏ nhất (quyết mức "buồn" và chính sách an toàn §6)?
3. Quy ước thế giới "tiếng phương xa" (người làng nói tiếng Việt, ngoài làng nói tiếng Trung) — đồng ý không?
4. Long Cung giữ **HSK 4** (giáo trình đã làm) ở cuối truyện, hay xuất hiện **sớm** (ghé truyện từ hồi 2, học HSK 4 sau)?
5. Thêm **mẹ / bà** ở nhà (model NPC mới) — mọi kịch bản đợt 2 đều cần.
6. Nhiều người: chấp nhận đổi định hướng `CLAUDE.md` (bỏ "không backend / multiplayer") và lộ trình pháp lý G1 (§6)? Nhận giọng / chấm thanh điệu làm trên máy hay dịch vụ ngoài?

**Bước kế (sau khi chọn):** chốt định hướng (decision mới: tiếng Trung + nhiều người) → đào sâu `docs/y_tuong/2026-12-xx-kich-ban-<tên>.md` (thoại từng hồi,
bước NHIEM, mẫu câu từng vùng) → phiếu ảnh concept cho vùng mới → sửa sổ `NHIEM.md` / `LANG.md` → `/lead` hồi 1 (chơi một mình, Thôn + Trấn). Lớp nhiều
người: phiếu riêng `/y-tuong` về kiến trúc mạng + an toàn trẻ em trước khi `/lead`.

## 5. Câu lệnh Gemini ("khoảnh khắc chủ đạo")

Phần chung (dán sau mỗi câu): *Style: soft low-poly 3D with a clay-like matte finish, warm gentle lighting, cozy storybook diorama, ancient
Chinese-inspired rural / town architecture (grey tile roofs, wooden beams, rice paddies, apricot trees). Small chibi child protagonist (about
10 years old, round face, plain cotton village clothes). Speech moments shown as small blank rounded speech bubbles with no text. No readable text
anywhere; no Chinese characters on signs, banners, buildings or objects. 16:9, three-quarter view.*

1. **Đứa Trẻ Sinh Từ Lời Ru:** *A quiet village courtyard in a hush of grey; a child stands under the eaves, the edges of their sleeves softly
   translucent; beside them a small yellow ox is half-faded; a tiny flying bamboo flute companion with a cute face plays a note, and where the sound
   ripples, colour returns to the flowers; far away a woman in pale robes stands silent with a closed umbrella.*
2. **Lời Hẹn Dưới Biển:** *A flooded village dike at dawn, water lapping at the rice terraces; a barefoot child stands on the dike calling out
   toward the sea with cupped hands, a blank speech bubble glowing; a small chubby shrimp soldier with a tiny spear sits on their shoulder; far out
   at sea a faint glowing coral palace gate rises and the silhouette of a sleeping dragon curls in the waves.*
3. **Hắc Bút:** *On a stone bridge over a still river, two village children face each other: one calls out with a bright ring of sound waves that
   rebuild the bridge stones, the other holds a smoking black brush whose ink trails erase the stones into blank white; a small black dog barks
   bravely between them; misty stone pillar forest behind; dramatic but gentle, no violence.*
4. **Tiếng Chuông Nửa Đêm:** *Full-moon night in a village communal house courtyard; a large bronze bell swings slightly with no one near; a child
   with a paper lantern listens carefully to three travelling merchants in foreign travel clothes, each with a blank speech bubble; a tall clumsy young
   constable in red-black uniform hides behind the child taking notes; blue night with warm lantern glow.*
5. **Con Nghê Biết Nói:** *Morning after a storm at a village gate; a small mossy stone guardian creature (dog-like body, qilin-like head, short legs,
   no horns) peeks shyly from behind a haystack with a tiny blank speech bubble; a child kneels and waves hello; rice paddy behind, empty stone pedestal
   at the gate, villagers pointing in confusion in the background.*
6. **Sương Quên:** *A thick white fog rolling in from the sea over a rice-farming village; everything inside the fog is pale and colourless; a child holds
   a glowing paper lantern and speaks to their mother at the kitchen door — a blank speech bubble between them — and in the lantern's warm circle the
   mother's face and the rice regain colour; a tiny firefly spark floats above; a dark lighthouse far away on the coast.*
7. **Gối Mộng Ngàn Năm:** *Split scene: on the left, a child asleep on an old porcelain pillow under an apricot tree; on the right, a whimsical dream
   world — an upside-down village with houses on clouds, a noodle stall floating on a river of stars, a small boy waving with a blank speech bubble;
   the halves blend through a soft swirl of petals and stars.*
8. **Ông Táo Lỡ Chuyến Cá:** *A cosy village kitchen at night before the lunar new year; a tiny round kitchen-god figure in a tilted official hat sits on
   the edge of an empty water basin crying comically; a child in pajamas holding a half-eaten sticky rice cake whispers to him, blank speech bubble;
   outside the window a red carp leaps toward the moon; warm red-gold firelight, peach blossoms in a vase.*

Cách làm ảnh: Claude Desktop lái Gemini (một tab, lần lượt). Ảnh lưu `docs/tasks/anh/V355-d2-kb<n>.jpg` để người dùng xem rồi chọn.

## 6. Tương tác nhiều người cho việc học tiếng Trung — mô hình nào đáng làm

Thuật ngữ: **information gap** = mỗi người giữ một phần thông tin, phải nói cho nhau mới xong việc (kỹ thuật lớp học ngoại ngữ kinh điển).
**Câu chọn sẵn** (canned chat) = chỉ gửi được câu có sẵn trong danh sách, không gõ tự do (cách các thế giới ảo trẻ em giữ an toàn).

| Hạng | Mô hình | Giá trị học | Độ khó làm | Ghi chú |
|---|---|---|---|---|
| 1 | **Hợp tác information gap** (vụ án nhóm ④, mơ chung ⑦, đố đáp cặp ②) | **Rất cao**: buộc nghe + nói có mục đích | Vừa: phòng 2–4 người, câu chọn sẵn, đồng bộ trạng thái nhỏ | Làm được cả **không đồng thời**: người A để lại lời khai thu sẵn, người B nghe sau |
| 2 | **Đóng vai cặp** (mua bán, hỏi đường, chúc Tết — ⑤ ⑥ ⑧) | Cao: luyện hội thoại tình huống | Thấp–vừa: hai người, kịch bản phân nhánh, câu chọn sẵn | Có thể ghép với **NPC thay người** khi không có bạn online |
| 3 | **Góp sức toàn server** (thắp đèn ⑥, đắp đê ②, dựng cầu ③) | Vừa: động lực học mỗi ngày, cảm giác "cùng nhau" | **Thấp**: chỉ cần bộ đếm chung trên máy chủ | Rẻ nhất mà vẫn "nhiều người"; làm **đầu tiên** |
| 4 | **Lớp chung với thầy** (lớp đêm Học Đường) | Cao: nghe nhiều giọng, đáp lần lượt | Vừa–cao: phòng đồng thời, giờ cố định | Thầy là NPC; người chơi đáp bằng câu chọn sẵn / nói |
| 5 | **Thăm nhà + quà / thư bằng câu tiếng Trung** | Vừa: viết / chọn câu có người nhận thật | Vừa: lưu nhà trên máy chủ, hộp thư | Đúng chất 摩尔 |
| 6 | **Chợ trao đổi bằng hội thoại mặc cả** | Vừa | Vừa–cao: kinh tế, chống gian lận | Đã có Văn tiền; cần chống buôn lậu đồ |
| 7 | **Bang hội / học đường (đồng môn)** | Vừa: giữ chân lâu dài | Cao: quản lý nhóm, kiểm duyệt tên | Sau khi có 1–6 |
| 8 | **Đấu khẩu / bảng thi đấu nhẹ** (Ninchanese cũng có đấu nhiều người [19]) | Vừa: ôn bằng thi | Vừa | Trẻ nhỏ: chỉ xếp hạng **trong nhóm bạn**, không bảng toàn server |

**Khuyên thứ tự:** 3 (góp sức chung) → 2 (đóng vai cặp, có NPC thay) → 1 (information gap) → 5 (thăm nhà) → 4 → 6 → 7 → 8.

**An toàn người chơi nhỏ tuổi (bắt buộc trước khi mở nhiều người):**
- Chat **chỉ câu chọn sẵn** cho trẻ; gõ tự do (nếu có) chỉ cho tài khoản đủ tuổi, qua **bộ lọc** + danh sách cấm.
- Không trao số điện thoại / mạng xã hội; tên nhân vật qua kiểm duyệt; ẩn vị trí thật.
- Nút **báo cáo / chặn** mọi nơi gặp người khác; người kiểm duyệt xem báo cáo; nhật ký lưu đủ để xử lý.
- Ghi âm giọng nói (nếu có luyện nói) **không gửi cho người chơi khác** trừ khi phụ huynh đồng ý; giọng trẻ em là dữ liệu cá nhân nhạy cảm.
- Giới hạn thời gian chơi cho người dưới 18 theo quy định (xem dưới).

**Cái giá:**
- **Backend**: máy chủ trò chơi, tài khoản / đăng nhập, lưu tiến độ trên mạng (hiện ở `progress_store` trên máy), đồng bộ thời gian thực cho phòng nhiều người.
- **Kiểm duyệt**: người + công cụ; chi phí vận hành hằng tháng.
- **Nhận giọng / chấm thanh điệu**: cần thư viện chạy trên máy (offline — giữ nguyên tắc "không nạp từ mạng") hoặc dịch vụ ngoài (phí, dữ liệu giọng trẻ em).
- **Pháp lý Việt Nam:** theo **Nghị định 147/2024/NĐ-CP** (hiệu lực 25/12/2024), trò chơi có **nhiều người chơi tương tác đồng thời qua máy chủ của doanh
  nghiệp là loại G1** [25][26]: doanh nghiệp cần **giấy phép cung cấp dịch vụ G1** và **quyết định phát hành** cho từng game (Bộ VHTTDL), phải **phân loại độ tuổi**;
  có quy định giới hạn thời gian cho người dưới 18 tuổi [27] và đang có dự thảo sửa đổi siết thêm (chưa xác minh đã ban hành). Cần **hỏi luật sư** trước giai
  đoạn mạng; phiếu chiến lược `2026-12-06-chien-luoc-thi-truong.md` đang dự tính G4 — nhiều người sẽ đổi hẳn lộ trình đó.
- **Đóng băng V-349:** tất cả lớp nhiều người là việc **sau thử kín**. Trước đó, mọi "tương tác" chạy với **NPC thay người** (kênh chung NPC đã có ở `web/src/chat/`).

## Nguồn

1. Boris the Brave — "Lock and Key Dungeons" (dẫn sơ đồ Boss Keys): https://www.boristhebrave.com/2021/02/27/lock-and-key-dungeons
2. Mark Brown, Boss Keys — Link's Awakening (bản chép lời): https://amara.org/subtitles/sA8tGCZJvrxP/en-gb/1/download/The%20Legend%20of%20Zelda%20Links%20Awakenings%20dungeon%20design%20%20Boss%20Keys.en-gb.txt
3. Bulbapedia — Home town: https://bulbapedia.bulbagarden.net/wiki/Home_town
4. Press Start (Glasgow) — truyện Pokémon theo hành trình anh hùng: https://press-start.gla.ac.uk/press-start/article/download/362/181/2124
5. Journal of Animation Studies — Ni no Kuni, trưởng thành qua mất mát: https://journal.animationstudies.org/article/id/116/
6. Ni no Kuni: Wrath of the White Witch (Wikipedia): https://wikipedia.com/wiki/Ni_no_Kuni:_Wrath_of_the_White_Witch
7. Traveler (Genshin Impact) — Wikipedia: https://en.wikipedia.org/wiki/Traveler_(Genshin_Impact)
8. Nippon.com — tên và kotodama trong phim Ghibli: https://www.nippon.com/en/japan-topics/g01121/
9. SparkNotes — chủ đề của Spirited Away: https://www.sparknotes.com/film/spiritedaway/themes
10. Cangjie (Thương Hiệt) — Wikipedia: https://en.wikipedia.org/wiki/Cangjie
11. Journey to the West — New World Encyclopedia: https://www.newworldencyclopedia.org/entry/Journey_to_the_West
12. GDC 2012 — Dragon Quest V narrative review (Samuel Dassler): https://media.gdcvault.com/gdc2012/GNR/SamuelDassler_DQV_narrativereview.pdf
13. Sơn Tinh – Thủy Tinh (Wikipedia): https://en.wikipedia.org/wiki/S%C6%A1n_Tinh_%E2%80%93_Th%E1%BB%A7y_Tinh
14. Lạc Long Quân (Wikipedia): https://en.wikipedia.org/wiki/L%E1%BA%A1c_Long_Qu%C3%A2n
15. Thánh Gióng (Wikipedia): https://en.wikipedia.org/wiki/Th%C3%A1nh_Gi%C3%B3ng
16. VnExpress — Cá chép theo ông Táo về trời: https://vnexpress.net/ca-chep-theo-ong-tao-ve-troi-3146511.html
17. RFA — Tục đưa Ông Táo về Trời: https://www.rfa.org/vietnamese/in_depth/say-farewell-to-kitchen-god-ml-02052013121839.html
18. SGGP — Nghê, linh vật trong tín ngưỡng dân gian Việt: https://www.sggp.org.vn/nghe-linh-vat-trong-tin-nguong-dan-gian-viet-post239095.html
19. Ninchanese — trang chủ (Nincha, Yocha, thế giới chủ đề, nói chấm thanh, Ninchallenge): https://ninchanese.com/
20. Duolingo — cách luyện nghe (Stories có diễn viên lồng tiếng): https://blog.duolingo.com/covering-all-the-bases-duolingos-approach-to-listening-skills/
21. Duolingo — Stories lên Android: https://blog.duolingo.com/duolingo-stories-the-journey-to-android/
22. Duolingo — Adventures: https://blog.duolingo.com/adventures
23. Duolingo — Video Call: https://blog.duolingo.com/video-call
24. Duolingo — báo cáo nghiên cứu Video Call (hãng tự công bố): https://blog.duolingo.com/video-call-research-report
25. LuatVietnam — Làm thế nào để được cung cấp trò chơi điện tử G1 (NĐ 147/2024): https://luatvietnam.vn/linh-vuc-khac/lam-the-nao-de-duoc-cung-cap-tro-choi-dien-tu-g1-883-99958-article.html
26. Thư viện pháp luật — Thủ tục cấp quyết định phát hành G1: https://thuvienphapluat.vn/hoi-dap-phap-luat/thu-tuc-cap-quyet-dinh-phat-hanh-tro-choi-dien-tu-g1-tren-mang-138048046.html
27. LSVN — Người dưới 18 tuổi không chơi một game quá 60 phút / ngày: https://lsvn.vn/nguoi-duoi-18-tuoi-khong-duoc-choi-mot-game-qua-60-phut-ngay-a149774.html

Nguồn 4–9 và 20–24 phần lớn là bài phê bình / wiki / blog của chính hãng (diễn giải hoặc tự công bố). Nguồn 25–27 là bài của công ty luật / báo, không phải văn
bản gốc — đối chiếu Công báo trước khi dựa vào. Chỉ học **cấu trúc**; không chép tên, nhân vật, cốt truyện tác phẩm nào. Mô-típ dân gian (Sơn Tinh, Lạc Long
Quân, Thánh Gióng, ông Táo, nghê, Thương Hiệt) là chất liệu; tên nhân vật đều tự đặt.
