# Làm lại 4 trò Long Cung — cách chơi, hình ảnh, vòng tiến bộ (V-313)
- Ngày: 2026-12-03 · Hệ thống (khung 摩尔庄园): trò chơi nhỏ + sưu tập · Việc: V-313 (chỉ nghiên cứu + đề xuất, chưa sửa code)
- Trạng thái: **bị thay** bởi [2026-12-04-tro-long-cung-on-giao-trinh.md](2026-12-04-tro-long-cung-on-giao-trinh.md) (V-322 — mục tiêu ôn giáo trình theo bài); phiếu này giữ làm tư liệu
- Người dùng (2026-12-03): "tôi vẫn chưa hài lòng với các trò chơi ở Long Cung, tôi cảm giác chúng quá sơ sài không đầu tư" — ba mặt:
  **cách chơi nhàm** (chỉ chạm chọn đáp án), **hình ảnh / hoạt hình đơn giản**, muốn **nghiên cứu game mẫu rồi đề xuất**.
  Âm thanh + hiệu ứng mới (V-309) đang gộp — không phải trọng tâm phiếu này.
- Giữ nguyên: trò là **màn 2D phủ lên cảnh** (cảnh 3D chỉ là chỗ vào); chữ Hán chỉ là nội dung học, biển / HUD / tên chỉ tiếng Việt (R-HUD-4);
  khung màn chọn màn + khoá màn (R-TRO-2, R-TRO-3), điểm của trò (R-TRO-7), lưu (R-TRO-8), ngang (R-TRO-9), đóng băng đồng hồ (R-TRO-15).
  Mọi phương án dưới đây **đổi R-TRO-4/6/10/11/16/17** → sửa sổ `docs/testing/quy_tac/TRO.md` trước khi code.

## 1. Hiện trạng — vì sao thấy "sơ sài"
Ảnh hiện trạng (code thật, V-268): `docs/tasks/anh/V268-{cau-ca,dua-ca,xau-chuoi,mo-ngoc}-so.jpg`; thiết kế `design/screens/TroCungNgoc-*-v2-ngang.png`.

| Trò | Hiện có | Thiếu |
|---|---|---|
| Câu cá (Quy Thừa Tướng) | 4 cá chép bơi ngang 3 làn, chạm cá mang chữ đúng nghĩa → dây vụt, cá lên | thực chất là **trắc nghiệm 4 ô** đặt lên cá; không có "câu" (thả, chờ cắn, kéo); cá là ảnh tĩnh chỉ nhấp nhô |
| Đưa cá (Cua Tướng) | 1 cá bơi trái → phải, kéo thả vào 1 trong 3 hang có nhãn nghĩa | **trắc nghiệm 3 ô** chậm; mỗi lúc 1 cá, không áp lực, không chiến thuật |
| Xâu ngọc (Long Nữ) | ngọc xáo thành hàng, chạm lần lượt theo thứ tự câu | sắp xếp tĩnh; ngọc không chuyển động; xong câu không có "khoảnh khắc" |
| Mò ngọc (Tôm Binh) | nghe âm → 3 trai mở, chạm trai đúng trước khi vòng sáng hết 6 s | **trắc nghiệm 3 ô** nghe; 3 trai đứng yên một hàng |

Chung cả 4: (1) **một thao tác duy nhất = chọn 1 trong N**, chơi màn 1 và màn 60 giống hệt, chỉ nhanh hơn; (2) **nền tĩnh** (một ảnh), vật là
**ảnh tĩnh** chỉ nhấp nhô / lắc; không lớp chiều sâu, không sinh vật nền; (3) **chủ trò NPC không có trong màn** (chỉ Tiểu Mặc 4 tư thế);
(4) **không có gì để sưu tập / nâng cấp** ngoài sao + điểm của trò; không màn đặc biệt, không chướng ngại.

## 2. Game mẫu đã xem — rút ra gì
(Chỉ học cơ chế, không chép hình / nội dung.)

| Game | Cơ chế cốt lõi | Cảm giác (juice) | Vòng tiến bộ | Dùng cho |
|---|---|---|---|---|
| **摩尔庄园** câu cá (端游 + 手游) | quăng cần ở điểm câu, nhìn **vòng sóng** (vòng nhỏ = cá hiếm), kéo đúng lúc; mồi 3 cấp, nâng cần | chờ cắn hồi hộp, cá hiếm hiếm thật | cá bán lấy 摩尔豆 / đổi đồ, cá theo giờ – thời tiết, sổ cá | Câu cá: *đọc dấu hiệu trước khi kéo*, cá hiếm, sổ cá |
| **摩尔庄园 手游** trò nhỏ (连连看, 消消乐, 泡泡龙) | trò giải đố quen thuộc, mỗi ván ngắn | — | thưởng lần đầu + vé đổi trang phục ở NPC (`docs/tham_khao/moly/diem-tro-choi.md`) | vòng thưởng đã có (R-DIEM) |
| **Ridiculous Fishing** | **2 pha**: thả lưỡi xuống, *né* cá để xuống sâu → lưỡi quay lên, *vớt* càng nhiều cá càng tốt → cá bay lên trời, chạm để "chốt" | rơi nhanh, cá dồn lên dây, bùng nổ cuối | tiền → **dây dài hơn** (xuống sâu hơn), đồ chơi; **sổ cá** mở vùng mới | Câu cá B |
| **Fishing Clash** | sau khi cá cắn: **giữ / nhịp chạm để kim căng dây ở giữa thanh** — thấp thì cá thoát, cao thì đứt dây; giữ giữa lâu → combo | rung tay, cá vùng vẫy | cần / mồi / vùng nước mới, cá hiếm | Câu cá A (pha kéo) |
| **Zuma / bắn bi** | chuỗi bi lăn theo đường về hố; bắn bi vào chuỗi; **khe trống** kéo chuỗi giật lùi, combo đẩy lùi + làm chậm | chuỗi giật lùi, nổ dây chuyền | màn mới đường dài / nhanh hơn | Xâu ngọc B |
| **Flight Control / Harbor Master** | **vẽ đường** cho nhiều vật cùng lúc tới đúng bến, tránh va nhau | đa nhiệm, căng dần | mỗi màn thêm loại vật | Đưa cá B |
| **Fruit Ninja** | vuốt cắt vật bay, tránh bom | vệt chém, vỡ, chậm hình | combo, chế độ | thao tác **vuốt** (Đưa cá A) |
| **Đập chuột / lật thẻ (memory)** | lỗ mở – khép theo nhịp / nhớ vị trí cặp | phản xạ | nhanh dần | Mò ngọc A / B |
| **Drops** (học từ) | ván ≤ 5 phút; **kéo từ vào hình**, vuốt bỏ từ đã biết, bóng bay ghép đôi, xếp chữ — không gõ phím; **âm đọc mỗi lần thấy từ** | rung nhẹ, vi chuyển động, mỗi chủ đề một màu, minh hoạ là trọng tâm | chuỗi ngày, chủ đề mới | đọc âm khi chốt từ; nhiều dạng thao tác |
| **Lingokids** | thử mẫu sớm, chỉnh cử chỉ / cách phản hồi; "không xây trò quanh điểm số" | âm thanh + **phản hồi nhân vật** tạo gắn bó | nhân vật quen đồng hành | chủ trò NPC phản ứng trong màn |
| **Duolingo / Kahoot / Wordscapes / Word Cookies** (kiến thức chung) | Duolingo: chuỗi + sửa lỗi ngay; Kahoot: đồng hồ + nhạc căng; Wordscapes / Cookies: **vuốt nối chữ** trên bánh xe chữ | tiếng "đinh" từng ô, chữ bay vào ô | màn theo chủ đề, thưởng gợi ý | Xâu ngọc A (vuốt nối ngọc) |
| **"Juice it or lose it"** (Jonasson & Purho) + bài GameAnalytics | — | rung màn 0,1–0,3 s (dè dặt), co giãn (squash & stretch) khi chạm / đáp, hạt khi thưởng; juice phải **phục vụ cơ chế chính** | — | khung chung §3 |

**Ba bài học chính**
1. **Mỗi trò một động từ riêng** (thả-kéo / vẽ đường / bắn-nối / đập-nhớ) — đừng để cả 4 trò rút về "chạm ô đúng". Câu hỏi học vẫn là
   chữ ↔ nghĩa / âm, nhưng **người chơi phải làm một kỹ năng** để "lấy" đáp án → có lý do chơi lại ngoài sao.
2. **Ván có nhịp lên – xuống**: mở chậm → dồn dập → khoảnh khắc chốt (cá bay lên, chuỗi sáng, trai mở hàng loạt) → thẻ kết quả.
3. **Tiến bộ nhìn thấy được**: sổ cá / hộp ngọc theo từ đã thuộc (mỗi từ = một món sưu tập), đồ nâng cấp nhỏ, màn đặc biệt mỗi 5 màn.

## 3. Khung chung lên đời (làm một lần, cả 4 trò dùng — nên làm trước, cỡ **M**)
1. **Hoạt hình cắt mảnh** (cutout): mỗi sprite cá / trai / NPC cắt 2–4 mảnh từ ảnh Gemini (thân, đuôi, vây, nắp trai, càng cua), xoay theo
   `sin` trong code — đuôi vẫy, vây phe phẩy, nắp trai thở, càng cua gõ. Rẻ hơn khung hình, không cần vẽ lại nhiều ảnh.
2. **Nền 3 lớp chiều sâu** (parallax): nền xa (ảnh hiện có) + lớp giữa (đàn cá nhỏ bơi xa, sứa trôi, tảo đung đưa) + lớp gần (bong bóng,
   tia nắng quét, hạt phù du). Mỗi trò ~6–10 vật nền chuyển động.
3. **Chủ trò vào màn**: Quy Thừa Tướng / Cua Tướng / Long Nữ / Tôm Binh đứng góc màn (hình 2D, 4 tư thế như Tiểu Mặc: chờ · khen · tiếc ·
   hô hiệu lệnh), **thoại 1 câu tiếng Việt** đầu ván / khi combo / khi thua ("Khá lắm!", "Cẩn thận sứa!"). Sửa R-TRO-17 ("không NPC khác").
4. **Combo + "Sóng Vàng"**: 3 đúng liên tiếp → combo; 5 → 8 giây Sóng Vàng (nền ánh vàng, điểm ×2, vật đặc biệt xuất hiện).
5. **Màn đặc biệt mỗi 5 màn** ("màn trùm"): luật riêng ngắn (cá chúa, chuỗi dài, bão cát…), xong mở **một món sưu tập lớn**.
6. **Sổ sưu tập theo từ** (thay "bộ sưu tập rỗng"): mỗi từ HSK 4 trả lời đúng ≥ 3 lần qua trò → món tương ứng sáng lên (cá / ngọc / trai);
   chạm món → chữ + pinyin + nghĩa + âm. Đủ một trang (= 1 màn, 10 từ) → thưởng đồ trang trí nhà (R-DIEM đổi quà đã có).
7. **Âm đọc khi chốt từ** (học kiểu Drops): mỗi lần lấy được vật đúng → đọc âm từ (R-AM-5), chữ + pinyin bay lên 0,8 s.
8. Ngân sách máy tầm trung (Canvas 2D, khung 844 × 390): ≤ ~50 `drawImage` / khung, ≤ 60 hạt, **không** `shadowBlur` / `ctx.filter`,
   chữ Hán vẽ sẵn ra canvas phụ (không `fillText` mỗi khung), ảnh atlas webp ≤ 2 MB / trò; đo fps trước / sau (≥ 30, mục tiêu 60).

## 4. Từng trò — 2 phương án

### T1. Câu cá — chủ trò Quy Thừa Tướng (luyện: nghĩa → chữ)

**A. "Câu thật: chờ cắn – kéo căng dây"** (nâng cấp vừa, mẫu Fishing Clash + 摩尔庄园)
- **Thao tác + nhịp**: đề = nghĩa Việt (như nay). Cá mang chữ bơi; **chạm cá để quăng lưỡi tới nó** → cá ngửi mồi (0,5–1,2 s, phao nháy
  chấm nhỏ) → **cắn: phao chìm** → chạm "Giật!" đúng lúc (cửa sổ 0,6 s) → **pha kéo 1,5–2,5 s**: giữ ngón để thu dây, kim căng phải nằm
  trong vùng xanh, cá giãy thì nhả tay. Cá sai vẫn cắn được — kéo lên mới lộ "câu nhầm" → mất 1 mồi (vẫn là phạt của chọn sai).
- **Độ khó tăng**: màn 1–10 vùng xanh rộng, cá hiền; 10+ cá giãy nhiều; 20+ **sứa trôi cắt dây** (dây chạm sứa → phải thu lại); 30+ cá
  nhiễu có chữ gần giống (cùng bộ thủ / cùng chữ đầu). Màn trùm mỗi 5 màn: **Cá Chép Vàng** mang 1 từ hay sai, kéo dài 3 lần giãy.
- **Gắn học**: quyết định chính vẫn là nhận chữ đúng nghĩa (trước khi quăng); lúc kéo lên ô chữ phóng to + pinyin + **âm đọc**; cá hay sai
  thành "cá vàng" quay lại ván sau (R-TRO-4).
- **Hình + hoạt hình**: cá cắt mảnh (đuôi vẫy, mang phập phồng, giật mình mắt to khi bị móc), dây cong vật lý đơn giản (bezier theo lực),
  phao nhấp – chìm – bắn nước, cá **vọt khỏi mặt nước** rơi vào giỏ trên thuyền; trời mây trôi, sóng 2 lớp, chim hải âu bay qua.
  Quy Thừa Tướng ngồi mỏm đá phải (vuốt râu chờ · gật gù khen · lắc đầu · chỉ tay "Kéo!"). Tiểu Mặc thêm tư thế "giật cần".
- **Tiến bộ**: **Sổ cá** (mỗi từ một con, màu theo số lần đúng: xám → bạc → vàng); **mồi** 3 loại mua bằng Vảy cá (mồi thơm: cá cắn
  nhanh hơn; mồi ánh: chữ trên cá to hơn 1 lúc; mồi vàng: tăng cá vàng).
- **Công**: **M** (pha kéo + cắt mảnh cá + sổ cá). **Rủi ro**: ván dài hơn (~10 câu × 4 s) → giữ ván ≤ 2 phút: bỏ pha kéo ở cá sai (lộ
  ngay khi cắn); giữ ngón lâu trên màn nhỏ che chữ → nút kéo ở góc dưới phải, chữ hiện trên đầu cá.

**B. "Lặn sâu – vớt lên" (làm lại lớn, mẫu Ridiculous Fishing)**
- **Thao tác + nhịp**: mỗi lượt Quy Thừa Tướng ra **đơn 3 nghĩa** (vd. "vợ · thống nhất · y tá" — dạng d, 3 từ của màn). **Pha xuống**
  (8–12 s): lưỡi rơi tự động, **kéo ngang ngón** lái lưỡi **né** mọi cá (chạm cá sớm = lưỡi quay lên sớm) và sứa / đá; càng sâu càng có
  cá chữ khó. **Pha lên**: lưỡi tự kéo lên, lái ngang **vớt đúng các cá mang chữ của đơn**; vớt cá sai = rối dây (mất 1 mồi, cá sai bị
  gạch trên dây). **Pha chốt**: lên mặt nước cá bay tung lên trời, chạm từng con → con đúng đọc âm + chữ + pinyin, nổ vảy sáng.
- **Độ khó tăng**: độ sâu tối đa theo màn (màn 1: 3 tầng nước; màn 60: 8 tầng), đơn 3 → 4 nghĩa, cá nhiễu cùng bộ thủ, dòng chảy đẩy
  ngang ở tầng sâu; màn trùm: **Hải Quỳ Khổng Lồ** chắn giữa, phải luồn qua khe.
- **Gắn học**: một lượt = 3–4 quyết định chữ ↔ nghĩa **trong lúc di chuyển** (nhận chữ nhanh, như đọc lướt); pha chốt = nghe lại âm cả 3 từ.
- **Hình + hoạt hình**: màn **cuộn dọc** 5–8 tầng nước (mỗi tầng một dải màu: lam → chàm → tím than có đom đóm biển); đàn cá bơi theo
  bầy (lực bầy đơn giản), sứa co bóp, **camera theo lưỡi** + nước tối dần; cá bay lên trời trên nền mây, thuyền thúng lắc. Quy Thừa Tướng
  ở đầu màn đọc đơn, cuối lượt vỗ mai cười. Tiểu Mặc: thả dây · lái · vớt · ăn mừng.
- **Tiến bộ**: Vảy cá mua **dây dài hơn** (xuống sâu hơn → gặp cá hiếm), **lưỡi chống sứa** 1 lần, mũ trang trí thuyền; **Sổ cá** chia
  theo tầng nước (từ khó ở tầng sâu); mở "Bãi câu đêm" (từ hay sai) sau màn 20.
- **Công**: **L** (màn cuộn, 3 pha, cửa hàng đồ câu). **Rủi ro**: cuộn dọc trên màn ngang 390 điểm cao → tầm nhìn ít (giải: camera nghiêng
  trước theo hướng lưỡi, cá to, chữ ≥ 20 px); đọc chữ khi đang chuyển động khó với người mới → màn 1–5 cá bơi chậm + đơn 2 nghĩa.

### T2. Đưa cá về hang — chủ trò Cua Tướng (luyện: chữ → nghĩa)

**A. "Hải lưu cá đàn – vuốt vào hang"** (nâng cấp vừa, mẫu Fruit Ninja / Drops)
- **Thao tác + nhịp**: 2–4 cá cùng trôi theo **dòng hải lưu uốn lượn** (đường cong vẽ sẵn, có tia nước sáng); mỗi cá mang chữ; 3 hang có
  nhãn nghĩa (như nay). **Vuốt** cá về phía hang (vẫy nhanh, cá phóng theo hướng vuốt, có hút nhẹ vào miệng hang gần nhất) — không cần giữ –
  kéo chậm. Cá trôi hết dòng = lỡ. Mỗi lúc **2 nhãn hang đổi** sau 4 cá (hang xoay vòng nghĩa của màn).
- **Độ khó**: số cá cùng lúc 1 → 4, tốc độ dòng; 15+ **cá nóc** (không mang chữ, vuốt vào hang → phình, bít hang 3 s); 25+ **cửa hang
  sò khép – mở theo nhịp**; màn trùm: **Đoàn cá hồi hương** 12 cá liên tục, Cua Tướng đánh trống giữ nhịp, combo đầy → Sóng Vàng.
- **Gắn học**: cùng dạng a (chữ → nghĩa), nhưng **đa nhiệm**: đọc nhiều chữ cùng lúc, chọn cá nào trước. Màn đặc biệt khi có dữ liệu
  từ loại: hang = "người / vật · việc làm · tính chất" (danh / động / tính từ) — học phân loại.
- **Hình + hoạt hình**: cá cắt mảnh (thân uốn khi bị vuốt, đuôi quẫy mạnh lúc phóng), vệt nước theo ngón, hang **nuốt cá** (cửa phát sáng
  + bong bóng bật ra), dòng hải lưu là dải hạt sáng chạy; sứa / đom đóm biển lớp giữa. **Cua Tướng** đứng giữa 2 hang: giơ cờ đúng, khua
  càng sai, đánh trống khi combo. Tiểu Mặc cầm đèn bơi theo cá gần nhất.
- **Tiến bộ**: **Hang nhà cá** — mỗi hang chứa dần cá đã đưa (cá đúng ≥ 3 lần → sống trong hang, bơi lượn khi mở sổ); trang trí hang (san
  hô, đèn) bằng Bọt biển.
- **Công**: **M**. **Rủi ro**: vuốt sai hướng → người chơi trách "trò", không trách chữ → hút mạnh vào hang gần hướng vuốt, vuốt vào giữa
  nước không phạt; 4 cá + chữ trên màn nhỏ → bong bóng chữ ≥ 20 px, cá ở 2 tầng tách nhau.

**B. "Hoa tiêu đàn cá" (làm lại lớn, mẫu Flight Control / Harbor Master)**
- **Thao tác + nhịp**: cá chữ **bơi vào từ các mép màn** liên tục; người chơi **vẽ đường** bằng ngón từ cá tới hang có nghĩa đúng — cá
  bơi theo đường vẽ; nhiều cá cùng lúc, **hai cá va nhau** → cả hai hoảng, quay đầu (mất thời gian, không mất mạng); cá vào hang sai → mất
  1 đèn lồng. **Cá mập con / lươn** tuần tra vẽ vòng — đường đi qua chúng thì cá bị đuổi chạy lệch. Ván kiểu **sinh tồn 90 s**: đưa càng
  nhiều càng tốt, sao theo số cá đúng.
- **Độ khó**: số cá đồng thời 2 → 6, 4 hang từ màn 20, hang **tạm đóng** (Cua Tướng gác) đổi mỗi 15 s; màn trùm: **dòng xoáy** giữa màn
  hút cá — đường phải vòng qua.
- **Gắn học**: mỗi cá = 1 quyết định chữ → nghĩa nhưng phải **ưu tiên**: cá gần hang / cá sắp va → đọc nhanh, phân loại nhanh (luyện
  nhận chữ tự động). Từ sai ván trước bơi chậm hơn, viền vàng (ôn).
- **Hình + hoạt hình**: đường vẽ là vệt sáng đèn lồng; cá bơi uốn theo đường (thân cắt 3 đoạn), cá mập con / lươn cắt mảnh, va nhau bật
  sao xoay; nền rạn tối có ánh đèn theo vị trí cá (vòng sáng mềm, ảnh sẵn — không đổ bóng thật). Cua Tướng ở cột chỉ huy trên, cầm cờ đổi
  hang mở; Tiểu Mặc bơi dẫn đèn theo đường vừa vẽ.
- **Tiến bộ**: kỷ lục mỗi màn, **Đàn cá hộ vệ** (cá đã thuộc) — bơi theo Tiểu Mặc cả ngoài cảnh 3D Long Cung (ý sau, cần /lead riêng).
- **Công**: **L** (đường vẽ, nhiều tác tử, va chạm, tuần tra). **Rủi ro**: quá tải với trẻ / người mới → màn 1–5 chỉ 1–2 cá, không tuần
  tra; vẽ đường trên màn 390 điểm che chữ → chữ trên bong bóng phía trên cá, đường vẽ mờ 50 %; nhiều tác tử + đường → giữ ≤ 6 cá.

### T3. Xâu chuỗi ngọc — chủ trò Long Nữ (luyện: trật tự câu, ngữ pháp)

**A. "Vòng ngọc xoay – vuốt nối"** (nâng cấp vừa, mẫu Wordscapes / Word Cookies)
- **Thao tác + nhịp**: ngọc chữ xếp trên **mâm ngọc tròn** (bánh xe) giữa án; **vuốt một nét** nối các ngọc theo đúng thứ tự câu (như nối
  chữ Wordscapes) — dây vàng chạy theo ngón; nhả tay → nếu đúng, cả chuỗi bay lên dây trên án, nếu sai, dây đứt bung ngọc về mâm (mất 1
  ngọc hộ mệnh). Cho phép nối **từng đoạn** (đoạn đúng đầu câu được giữ) — đỡ khó với câu 7 ngọc.
- **Độ khó**: 4 → 7 ngọc; 15+ **1–2 ngọc mồi** (từ không thuộc câu, ngọc màu xám ngọc trai); 30+ mâm **xoay chậm**; màn trùm:
  **câu đôi** — hai câu xáo chung một mâm, Long Nữ đọc nghĩa câu thứ hai sau.
- **Gắn học**: thứ tự câu + nhận từ trong ngữ cảnh; khi xong **Long Nữ đọc cả câu** (âm câu ví dụ R-AM-5) + pinyin dưới chuỗi; ngọc của
  từ khoá (từ của màn) sáng màu riêng. Gợi ý (1 lần / câu, tốn Hạt ngọc): ngọc đầu câu nhấp nháy.
- **Hình + hoạt hình**: ngọc lấp lánh (ánh xà cừ chạy vòng — 2 khung), dây vàng mềm (bezier), chuỗi xong **căng lên tỏa sáng, xoay 3D giả**
  (co dãn ngang), rèm ngọc trong điện lay theo nước, cá cảnh bơi ngoài cửa sổ vòm. **Long Nữ** đứng bên phải án (mỉm cười · vỗ tay ·
  che miệng tiếc · đưa tay mời đọc). Tiểu Mặc xâu.
- **Tiến bộ**: **Hộp trang sức** — mỗi câu xong = một chuỗi (vòng cổ / vòng tay / trâm) theo độ dài câu; đủ 10 → treo rèm ngọc trong nhà riêng
  (đồ trang trí qua R-DIEM đổi quà).
- **Công**: **M**. **Rủi ro**: vuốt một nét qua 7 ngọc trên mâm nhỏ → mâm đường kính ≥ 260 điểm khung, ngọc ≥ 56 điểm, nối từng đoạn;
  ngọc mồi quá khó ở HSK 4 → chỉ từ màn 15.

**B. "Chuỗi ngọc trôi về vực" (làm lại lớn, mẫu Zuma)**
- **Thao tác + nhịp**: một **chuỗi ngọc chữ** lăn trên đường xoắn ốc (dải san hô) về **miệng vực xoáy**; chuỗi là 2–3 câu nối nhau, **mỗi
  câu thiếu 1–2 ngọc** (khe trống nét đứt). Bệ **vỏ ốc** giữa màn cầm ngọc kế (2 ngọc chờ, chạm đổi); **chạm chỗ trên đường để bắn**. Bắn
  đúng khe → câu đủ, cả câu **nổ thành ánh sáng**, chuỗi phía sau giật lùi; bắn sai chỗ → ngọc kẹt vào chuỗi thành **ngọc đá xám** (chuỗi
  dài thêm, nhanh hơn). Chuỗi chạm vực → mất 1 ngọc hộ mệnh và chuỗi lùi lại.
- **Độ khó**: số câu trên chuỗi, số khe mỗi câu, tốc độ; 20+ khe là **lượng từ / trợ từ** (了, 过, 把, 被…), 40+ đường có **đường hầm** che
  đoạn chuỗi; màn trùm: **Hải long cuộn** — đường là thân rồng uốn.
- **Gắn học**: điền chỗ trống (cloze) — nhận từ thiếu trong câu, ngữ pháp; xong câu Long Nữ đọc cả câu + nghĩa Việt. Kiểu câu điền mới cần
  luật chọn khe (từ của màn + từ chức năng) → sổ luật mới.
- **Hình + hoạt hình**: ngọc lăn xoay (vạch sáng quay), chuỗi giật lùi có nảy, nổ câu = vòng sáng + hạt ngọc trai bay về hộp, vực xoáy
  xoay chậm, rong biển ven đường; Long Nữ ngồi trên vỏ ốc bắn (thay Tiểu Mặc? — Tiểu Mặc bắn, Long Nữ đứng cạnh chỉ khe).
- **Tiến bộ**: như A (hộp trang sức) + **ngọc phép**: ngọc chậm (chuỗi chậm 5 s), ngọc soi (khe đúng nháy) mua bằng Hạt ngọc.
- **Công**: **L** (đường cong, vật lý chuỗi, ngắm bắn, luật cloze mới). **Rủi ro**: chữ Hán trên ngọc **đang lăn + xoay** khó đọc trên màn
  nhỏ → chữ không xoay theo ngọc, ngọc ≥ 44 điểm, tốc độ thấp; ngắm bắn bằng chạm dễ trượt → bắn tự hút vào khe gần nhất trong 30 điểm;
  khác hẳn luật hiện tại (R-TRO-11 viết lại).

### T4. Mò ngọc trai — chủ trò Tôm Binh (luyện: nghe → chữ)

**A. "Bãi trai nhịp sóng"** (nâng cấp vừa, mẫu đập chuột)
- **Thao tác + nhịp**: bãi cát có **6 trai** (2 hàng, có chiều xa gần), loa đọc từ; trai **mở – khép theo nhịp sóng** (mỗi trai mở 1,2–2 s
  rồi khép, lần lượt), mỗi lần mở hiện một chữ; **chạm đúng trai đang mở mang chữ vừa nghe** trước khi nó khép. Chữ đúng xuất hiện ≥ 2 lần
  mỗi câu (nhỡ lần đầu còn lần sau); hết 3 vòng sóng chưa chạm = sai. Ván 8 câu, nhịp nhanh dần trong ván.
- **Độ khó**: 3 → 6 trai, thời gian mở ngắn dần; 10+ **cua ẩn trong trai** (chạm trai có cua → kẹp, mất 1 s); 20+ nhiễu **cùng âm khác
  thanh** (mā / má) khi dữ liệu đủ; màn trùm: **Trai Khổng Lồ** — nghe **câu ngắn**, chọn lần lượt 3 từ nghe được trong câu.
- **Gắn học**: nghe → nhận chữ, **phản xạ nhanh** (đúng mục tiêu luyện nghe); sau khi đúng hiện pinyin + nghĩa, đọc lại âm; từ sai → câu
  sau đọc chậm.
- **Hình + hoạt hình**: nắp trai cắt mảnh (mở có nảy, khép "phập" bắn cát), ngọc lăn ra lòng bàn tay, sóng ánh nắng trên cát (lớp vân sáng
  trôi), cá nhỏ lượn, sao biển bò chậm, cát bụi khi Tiểu Mặc nhảy tới trai. **Tôm Binh** đứng cạnh thổi **tù và** báo mỗi câu, vẫy giáo
  khen, ôm đầu khi sai.
- **Tiến bộ**: **Chuỗi ngọc trai** theo màn (ngọc thường / hồng / đen theo số đúng liên tiếp), đủ 3 chuỗi → đổi mũ lặn kiểu mới cho Tiểu Mặc
  (đồ mặc, nếu có hệ trang phục).
- **Công**: **S–M** (giữ luật nghe, đổi bố cục + nhịp mở khép). **Rủi ro**: 6 trai × chữ ≥ 20 px trên khung 390 cao → 2 hàng so le, trai
  hàng xa nhỏ 85 %; âm đọc phải tức thì (đã có âm tải sẵn).

**B. "Lặn tìm theo tiếng – lật trai đôi"** (làm lại lớn, mẫu memory match + khám phá)
- **Thao tác + nhịp**: bãi cát **cuộn ngang 3 màn** (đáy biển rộng), Tiểu Mặc lặn — chạm chỗ để bơi tới. Mỗi ván: **thanh khí bọt** (thay 3
  mạng) giảm dần; **lật trai đôi**: một nửa số trai khi mở **phát âm** (tai + sóng âm), nửa còn lại **hiện chữ** — ghép cặp âm ↔ chữ (lật 2
  trai: đúng cặp → ngọc bay vào túi; sai → khép lại, tốn khí). Cuối bãi: **rương Tôm Binh** mở khi đủ cặp.
- **Độ khó**: 4 → 8 cặp, bãi dài hơn, trai bị **cát vùi** (lau cát mới thấy), lươn đi tuần (chạm → mất khí); màn trùm: **Đêm biển**
  — tối, chỉ thấy quanh đèn mũ lặn.
- **Gắn học**: nghe ↔ chữ + nhớ vị trí (lặp âm nhiều lần trong một ván = nghe đi nghe lại tự nhiên); cặp sai hiện cả hai từ để so.
- **Hình + hoạt hình**: nền cuộn 3 lớp, Tiểu Mặc bơi (tóc / dải áo bay), bong bóng từ mũ lặn, trai cắt mảnh, lươn uốn, cát vùi tan; Tôm
  Binh bơi theo, chỉ đường (mũi tên giáo).
- **Tiến bộ**: bản đồ **các bãi trai** (mỗi 10 màn một bãi mới: bãi cát, rạn hồng, bãi đêm), sổ ngọc theo từ.
- **Công**: **M–L**. **Rủi ro**: memory match chậm, ít "nhanh tay" → ván dễ quá 2 phút (giữ ≤ 6 cặp trên màn thường); nghe nhiều âm liên
  tiếp lẫn nhau → khi lật trai âm thứ 2 thì ngắt âm trước.

## 5. Câu lệnh Gemini — ảnh minh hoạ màn chơi mỗi phương án
Làm: Claude Desktop lái Gemini trên Chrome ("làm ảnh Gemini phiếu 2026-12-03-tro-long-cung-lam-lai"), **một tab, lần lượt** (memory). Ảnh là
**minh hoạ đề xuất** để người dùng chọn — chưa phải thiết kế chốt (chốt thì soạn phiếu ảnh màn + tờ tư thế riêng như `2026-11-24-tro-cung-ngoc-rieng`).
Lưu: `design/concept/tro-long-cung-lam-lai/<trò>-<a|b>.png` (1688 × 781).

```gemini-cau-hinh
ten: tro-long-cung-lam-lai
loai: concept
tham-chieu: design/models/anh/tieu-mac-truoc.png, design/models/anh/dan-tranh-cheo.png, design/concept/chu-tro-cung-ngoc/tong-quan.png
mau: khong
```

```gemini chung
Flat 2D mobile game illustration in exactly the same soft cartoon hand-drawn style, line weight and pastel palette as the attached Cung Ngoc
game screens and the dan-tranh-cheo style reference: soft rounded shapes, thin warm outlines, gentle gradients, kawaii-fantasy ancient-Chinese
(Song dynasty folk, not imperial, not modern) underwater mood. The hero is "Tieu Mac", a chibi boy exactly like the attached Tieu Mac image:
big round head, black hair in a high topknot tied with a red ribbon, rosy cheeks, white cross-collar hanfu with jade-green trim, black sash,
short sword on his back — the SAME character in every image. The game hosts are the Dragon Palace characters from the attached overview
(tong-quan): QUY THUA TUONG (old green sea-turtle minister, black official hat, white beard, blue robe), CUA TUONG (stout red crab general in
gold helmet and red cape), LONG NU (dragon maiden in jade-green hanfu with small golden horns), TOM BINH (small shrimp soldier with blue helmet
and spear) — redrawn flat 2D, faithful to the overview. This is a GAMEPLAY MOCKUP showing motion: use speed lines, motion trails, sparkles,
splash and bubble bursts to show what moves. ABSOLUTELY NO text, letters, Chinese characters, numbers or watermark anywhere — every label,
plate, bubble and gem label is an EMPTY cream oval (the game code writes the words later). HUD in the same positions as the attached screens:
top-left three life icons, top-centre an empty question plate, top-right an empty round score badge and a red round close button.
Wide landscape 2.16:1 (1688 x 781).
```

```gemini cau-ca-a
tham-chieu: design/screens/TroCungNgoc-cau-ca-v2-ngang.png
Same daytime sea layout as the attached fishing screen (sky top 30%, turquoise water below, Tieu Mac in a round woven bamboo basket-boat at
the left holding a bamboo rod). Show the REELING moment: the line is bent tight in a curve down to a fat carp that has bitten the hook and is
thrashing with a big splash and a startled face, an EMPTY cream oval label on its body; around the hooked fish a small arc-shaped tension meter
(empty gauge: a curved bar with a green middle zone and a little needle, no numbers). Tieu Mac leans back pulling the rod hard, tongue out.
Three other carp with EMPTY labels swim at different depths with flicking tails; a drifting pink jellyfish in mid-water near the line; seagulls
in the sky; a fish-basket on the boat. On a mossy rock at the right edge of the water QUY THUA TUONG sits with his own small rod, pointing at
the hooked fish and cheering. Bottom-right corner: a big round empty "pull" button (wooden, no icon text).
```

```gemini cau-ca-b
tham-chieu: design/screens/TroCungNgoc-cau-ca-v2-ngang.png
A VERTICAL-DEPTH fishing mockup in the same style: the screen shows a slice of deep water with depth bands — light turquoise at the top,
then teal, then deep indigo with glowing plankton at the bottom — and a small strip of sky and Tieu Mac's basket-boat at the very top-left
edge. A single bright hook with a glowing lure is in the middle of the screen moving UP (motion lines below it), the line running up to the
boat. Around the hook, schools of small cartoon fish swim in groups at different depths, about eight fish each with an EMPTY cream oval label;
two fish are already caught dangling on the line above the hook with happy sparkles; a big translucent jellyfish and a rocky coral outcrop
are obstacles at the side. At the top-right, beside the HUD, QUY THUA TUONG peeks over a small wooden "order board" holding THREE empty cream
plates (the order of three words). A faint dotted path shows the hook weaving left and right. Ancient-fantasy charm, no text.
```

```gemini dua-ca-a
tham-chieu: design/screens/TroCungNgoc-dua-ca-ve-hang-v2-ngang.png
Same dark coral reef at dusk as the attached screen (deep indigo water, three round rock caves along the bottom, each with an EMPTY cream
plate above its glowing entrance). A curving glowing SEA CURRENT (a ribbon of light particles) flows across the middle of the screen from left
to right; FOUR small round cartoon fish ride the current, each with an EMPTY cream speech-bubble label above its head. One fish is being
FLUNG toward the middle cave with a bright swipe trail and motion lines, the cave mouth glowing and bubbles bursting as it swallows another
fish. A puffed-up spiky pufferfish (no label) blocks the left cave. CUA TUONG stands between the middle and right caves raising a small orange
banner flag, beating a small war drum beside him. Tieu Mac swims at the upper left holding his glowing red-gold paper lantern, following the
fish. Glowing jellyfish and plankton in the background layers.
```

```gemini dua-ca-b
tham-chieu: design/screens/TroCungNgoc-dua-ca-ve-hang-v2-ngang.png
A "fish pilot" mockup on the same dark coral reef: FOUR rock caves (two at the bottom, one at the left wall, one at the right wall), each with
an EMPTY cream plate; one cave entrance is closed by a big shell door. FIVE small cartoon fish enter from different screen edges, each with an
EMPTY cream bubble label; three of them follow hand-drawn glowing lantern-light PATHS (soft dotted golden lines drawn by a finger, a small
fingertip glow at the end of one path) curving toward different caves. Two fish are about to bump into each other with little dizzy stars. A
young cartoon shark (cute, not scary) patrols in a loop in the middle with a faint dashed patrol circle. CUA TUONG stands on a rock command
post at the top-centre-left holding a flag, directing traffic; Tieu Mac swims along one path with his lantern. Busy but readable, dark blue
and warm gold palette.
```

```gemini xau-ngoc-a
tham-chieu: design/screens/TroCungNgoc-xau-chuoi-ngoc-v2-ngang.png, design/models/anh/long-nu-truoc.png
Same Dragon Palace hall as the attached screen (jade pillars, pearl curtains, mother-of-pearl table). On the table a round jade TRAY like a
wheel with SIX glossy pearls arranged in a circle, each pearl with an EMPTY cream label under it; a glowing golden thread is being drawn by a
fingertip glow from pearl to pearl in one continuous stroke, already linking three pearls. Above the table a finished pearl necklace floats,
shining with radiant sparkle rays (just completed). Tieu Mac stands at the left end of the table threading; LONG NU stands at the right end
clapping her hands with a gentle smile. Pearl curtains sway, small fish swim past the arched windows, light bubbles drift. A small lacquered
jewellery box sits open at the corner of the table with a few necklaces inside.
```

```gemini xau-ngoc-b
tham-chieu: design/screens/TroCungNgoc-xau-chuoi-ngoc-v2-ngang.png, design/models/anh/long-nu-truoc.png
A marble-chain shooter mockup inside the Dragon Palace hall floor: a long CHAIN of big pearls rolls along a spiral track made of pink coral and
jade tiles toward a swirling whirlpool vortex at the centre-right; each pearl has an EMPTY cream label; there are two GAPS in the chain shown
as dashed empty rings. In the lower-middle a large spiral conch-shell launcher holds one pearl ready (with an EMPTY label) and one waiting
pearl behind it; a glowing pearl is flying from the launcher into one gap with a motion trail. Further along the chain a finished segment bursts
into a ring of light and tiny pearls. Tieu Mac aims the conch launcher; LONG NU stands beside him pointing at the gap. Seaweed and bubbles
around the track, palace pillars in the background.
```

```gemini mo-ngoc-a
tham-chieu: design/screens/TroCungNgoc-mo-ngoc-trai-v2-ngang.png, design/models/anh/tom-binh-truoc.png
Same bright shallow sandy seabed as the attached screen (light turquoise water, golden sunbeams, cream sand with ripples). SIX giant clams on
the sand in two staggered rows (back row a little smaller): some clams are OPEN with a glowing pearl and an EMPTY cream plate on the rim, some
are CLOSING with a puff of sand, one is snapping shut on a little crab peeking out. Tieu Mac in his round glass bubble diving helmet leaps
toward an open clam with sand dust behind his feet. TOM BINH stands at the right blowing a big conch-shell horn (sound waves shown as curved
lines, no letters), spear in the other hand. A speaker-like orange conch at top-right under the close button shows sound waves. Shimmering
caustic light patterns on the sand, a starfish crawling, tiny fish.
```

```gemini mo-ngoc-b
tham-chieu: design/screens/TroCungNgoc-mo-ngoc-trai-v2-ngang.png, design/models/anh/tom-binh-truoc.png
A side-scrolling dive mockup on a wide sandy seabed that continues beyond the screen edges (gentle slopes, pink coral clusters, an old sunken
wooden boat far right). Tieu Mac in his round glass bubble diving helmet swims horizontally with hair and sash floating, bubbles rising; along
the top-left a long empty AIR BAR made of bubbles (some popped). On the sand EIGHT clams in a loose scatter: two are open side by side — one
shows a glowing ear-and-sound-wave symbol (no letters), the other shows an EMPTY cream plate — linked by a sparkling line as a matched pair;
other clams are closed, two half buried in sand. A cartoon moray eel peeks from a rock. TOM BINH swims ahead pointing the way with his spear
toward a small closed treasure chest at the far right. Bright, airy, cream and light-blue palette.
```

## 6. Tóm tắt — 4 trò × 2 phương án

| Trò | A — nâng cấp vừa | B — làm lại lớn | Đề xuất |
|---|---|---|---|
| Câu cá (Quy Thừa Tướng) | Chạm cá để quăng, chờ phao chìm, **giật + kéo căng dây** trong vùng xanh; cá vàng, sứa cắt dây, Sổ cá + mồi · **M** | **Lặn sâu – vớt lên**: né cá khi xuống, vớt đúng 3 chữ của đơn khi lên, chạm cá bay để nghe âm; dây dài hơn mở tầng sâu · **L** | **B** — trò chủ lực, cơ chế khác hẳn trắc nghiệm, có đồ nâng cấp rõ; lấy pha "chờ cắn" của A làm màn 1–5 nếu B quá khó |
| Đưa cá (Cua Tướng) | Cá đàn trôi theo hải lưu, **vuốt** vào hang, cá nóc bít hang, cửa sò nhịp; hang nhà cá · **M** | **Hoa tiêu**: vẽ đường cho 2–6 cá cùng lúc tới hang đúng nghĩa, tránh va, tránh cá mập tuần · **L** | **A** — đổi cảm giác ngay (nhanh, nhiều cá) với rủi ro thấp; B để sau khi khung đã ổn |
| Xâu ngọc (Long Nữ) | Mâm ngọc tròn, **vuốt một nét nối** đúng thứ tự câu, ngọc mồi, chuỗi xong Long Nữ đọc câu; hộp trang sức · **M** | **Zuma**: chuỗi câu lăn về vực, bắn ngọc vào khe trống (điền từ), sai thành ngọc đá · **L** | **A** — vuốt nối hợp màn nhỏ, chữ đứng yên dễ đọc; B (cloze) để làm trò thứ 5 |
| Mò ngọc (Tôm Binh) | 6 trai **mở – khép theo nhịp**, nghe rồi chạm đúng trai đang mở, cua ẩn, màn trùm nghe câu · **S–M** | **Lặn cuộn ngang + lật trai đôi** âm ↔ chữ, thanh khí bọt, bãi trai mới · **M–L** | **A** — đúng chất luyện nghe phản xạ, rẻ; lấy "lật trai đôi" của B làm màn trùm |

**Thứ tự đề xuất**: khung chung §3 (cắt mảnh, nền 3 lớp, chủ trò vào màn, combo / Sóng Vàng, sổ sưu tập) → Mò ngọc A (nhanh có kết quả) →
Đưa cá A → Câu cá B → Xâu ngọc A. Mỗi trò: chọn → sửa sổ `TRO.md` → `/dong-bo-quy-tac` → phiếu ảnh màn + tờ tư thế (Tiểu Mặc + chủ trò)
→ `/ui-design` → `/lead`.

## 7. Bổ sung 2026-12-04 (V-320) — trò Long Cung = ôn tập theo bài giáo trình

Người dùng (2026-12-04, gửi 2 PDF 《新HSK教程 4》 上 / 下): "thực chất các trò chơi ở bên trong map Long Cung sẽ được phục vụ cho việc
ôn tập từ việc học từ giáo trình này". Mục này **thêm** vào đề xuất trên (cách chơi A / B của từng trò giữ nguyên) — đổi **nguồn từ +
cách chia màn**: trò không còn đi lần lượt cả sổ HSK 4, mà ôn đúng bài người học vừa học trên lớp.

**Dữ liệu đã trích** (`web/src/zones/giaoTrinh/hskK4.ts`, nguồn `data/giao-trinh/NGUON.md` — chỉ danh mục từ theo bài, không chép bài khoá):
20 bài (4A: 1–10, 4B: 11–20), **799 mục từ** (793 chữ khác nhau; mỗi bài 37–43 từ) + 38 tên riêng (để riêng, không ôn).

| | 4A | 4B | Cộng |
|---|---|---|---|
| Mục từ | 392 | 407 | 799 |
| Có trong sổ HSK 3.0 của dự án (cấp 1 / 2 / 3 / 4 / Quanh ta) | 311 | 301 | **612** (15 / 169 / 250 / 177 / 1) |
| Chưa có trong sổ → `THIEU` | 81 | 106 | **187** — HSK 3.0 cấp 5: 91 · cấp 6: 39 · cấp 7–9: 34 · ngoài danh sách: 23 |

- **Về cấp HSK**: phiếu giao việc nghĩ sách là *HSK Standard Course 4* (HSK 2.0); đọc bìa + lời nói đầu thì đây là **《新HSK教程》
  (New HSK Course, FLTRP 2025)** — theo đề cương **HSK 3.0 cấp 4 "có mở rộng"**, cùng chuẩn với sổ của dự án (GF0025-2021). Dù vậy chỉ
  **177 / 799** từ là HSK 3.0 cấp 4; 435 từ là cấp 1–3 (sách dạy lại / dùng lại), 187 từ vượt cấp 4 hoặc ngoài danh sách (sách tự đánh "*"
  80 từ vượt đề cương). Tức "Long Cung = HSK 4" (memory + R-TRO-2) **không trùng** với "Long Cung = giáo trình 4".
- 187 từ `THIEU` mới có pinyin + nghĩa ngắn tự viết, **chưa có câu ví dụ và âm** → muốn dùng ở mọi dạng câu phải soạn bổ sung vào sổ
  (sổ cấp 5+ hay một sổ "Giáo trình" riêng) + sinh âm (`am-tu.sh`).

**Đề xuất cách chơi**
1. **Màn = bài** (20 bài = đúng 20 màn của một trang R-TRO-2 — giữ vỏ sò, sao, khoá màn như cũ). Bài ~40 từ nên mỗi màn có **4 chặng
   × ~10 từ** (theo thứ tự sách); một ván = một chặng. (Phương án gọn hơn: màn = nhóm 2 bài → 10 màn, mỗi màn 8 chặng — kém khớp
   "bài vừa học" nên không đề xuất.)
2. **Chọn bài vừa học**: mở trò → mở thẳng **bài đang học** (bài mở cao nhất, hoặc người dùng chọn trong màn chọn bài). Đề xuất **không
   khoá** theo thứ tự (người học theo lớp có thể nhảy bài) — chỉ đánh dấu bài đã ôn; nếu muốn giữ tính "leo màn" thì khoá như R-TRO-3.
3. **Từ trong ván**: ~**70 % từ bài đó** + ~**30 % ôn bài trước** (lặp lại ngắt quãng): từ **sai gần đây** của mọi bài đã ôn được hỏi lại
   trước, rồi từ lâu chưa gặp (bài trước 1 / 3 / 7 bài), tránh hỏi lại từ vừa đúng liền 3 lần. Từ sai nhiều → quay lại dày hơn.
4. **4 trò chia nhau dạng câu** (vẫn chung bộ dựng câu R-TU-2):
   - **Đưa cá** — chữ → nghĩa (dạng a).
   - **Mò ngọc** — nghe → chữ (dạng e; cần âm của từ `THIEU`).
   - **Câu cá** — **pinyin** (dạng c: thấy chữ chọn cách đọc) xen nghĩa → chữ (dạng d) — hiện Câu cá chỉ dạng d.
   - **Xâu ngọc** — **điền từ vào câu** (dạng mới: câu ví dụ của từ, khoét chỗ từ, chọn ngọc đúng — chính là phương án B "Zuma" của T3
     hoặc biến thể vuốt-nối của A); cần câu ví dụ → chỉ từ có trong sổ cho tới khi soạn bổ sung 187 từ.
5. **Tiến độ "đã ôn bài n"**: bài n tính **đã ôn** khi mọi từ của bài đã được trả lời đúng ít nhất một lần (cộng dồn qua 4 trò) — hiện
   trên vỏ sò bài (dấu tích / ngọc) và ở dòng đầu màn chọn bài ("Đã ôn 7 / 20 bài"). Sao 1–3 mỗi chặng giữ như R-TRO-4.

**Luật cần sửa** (sửa sổ trước → `/dong-bo-quy-tac` → test → code):
- **R-TRO-2** (chia màn theo thứ tự sổ, 10 từ / màn) → chia theo bài giáo trình, chặng ~10 từ; tiêu đề sổ TRO "Long Cung = HSK 4" →
  "Long Cung = ôn giáo trình 新HSK教程 4".
- **R-TRO-3** (khoá màn) — giữ hay bỏ khoá theo bài (quyết định 2 dưới).
- **R-TRO-4 / R-TRO-16** (từ sai ván trước hỏi trước) → thêm ôn bài trước + lặp lại ngắt quãng (điểm 3).
- **R-TRO-5, R-TRO-6, R-TRO-10, R-TRO-11, R-TRO-16** (dạng câu từng trò) → chia dạng như điểm 4; **R-TU-2** thêm dạng **điền từ vào câu**.
- **R-TRO-11** (tách ngọc theo sổ cấp 1–4) → tách theo sổ + từ giáo trình.
- **R-TRO-8** (lưu sao theo cấp) → lưu theo bài + từ sai theo bài + mốc "đã ôn bài n".
- **R-TU-1** (sổ nạp theo cấp) → thêm nguồn từ giáo trình / sổ cấp 5+ cho 187 từ `THIEU`.
- Memory "Mục tiêu học theo vùng" (Long Cung = HSK 4) → Long Cung = giáo trình 4 (cấp HSK 3.0 thực tế 1–9, lõi cấp 4).

**Cần người dùng quyết định thêm**: (5) màn = 1 bài (đề xuất) hay 2 bài; (6) bỏ khoá màn theo bài hay giữ; (7) 187 từ ngoài sổ — soạn bổ
sung đủ (nghĩa + câu + âm, cỡ **M**) trước khi làm trò, hay trò dùng trước 612 từ có sẵn rồi bổ sung sau; (8) Long Cung chỉ ôn giáo trình,
hay giữ thêm chế độ "cả sổ HSK 4" như hiện nay.

## Cần người dùng quyết định
1. Mỗi trò chọn A hay B (hoặc trộn như cột đề xuất).
2. Có làm **khung chung §3** trước không (đề xuất: có — nó sửa phần "hình ảnh đơn giản" cho cả 4 trò cùng lúc).
3. Chủ trò vào màn → bỏ câu "không NPC khác" của R-TRO-17?
4. Ván dài hơn (Câu cá B, Mò ngọc B) có giữ trần ~2 phút không.

## Nguồn
- 摩尔庄园 câu cá: [game.xiaomi.com — 钓鱼时被忽略的暗示](https://game.xiaomi.com/viewpoint/1359077112_1637724755960_13), [game.xiaomi.com — 卖鱼](https://game.xiaomi.com/viewpoint/1359077112_1636594411442_13); trò nhỏ 手游: `docs/tham_khao/moly/diem-tro-choi.md`
- Ridiculous Fishing: [Kotaku](https://kotaku.com/ridiculous-fishing-is-as-fun-as-shooting-fish-in-a-barr-5990652), [Digital Trends](https://www.digitaltrends.com/mobile/ridiculous-fishing-ios-game-review/), [Destructoid](https://www.destructoid.com/reviews/review-ridiculous-fishing/), [Pocket Gamer](https://www.pocketgamer.com/ridiculous-fishing/review/)
- Fishing Clash: [Ten Square Games help](https://tensquaregames.helpshift.com/hc/en/3-fishing-clash/faq/42-casting-the-line-and-catching-fish), [BlueStacks](https://www.bluestacks.com/blog/app-reviews/play-fishing-clash-bluestacks.html)
- Zuma: [StrategyWiki](https://strategywiki.org/wiki/Zuma_Deluxe/Gameplay), [TrueAchievements](https://www.trueachievements.com/game/Zuma/walkthrough/2)
- Drops: [Common Sense Media](https://www.commonsensemedia.org/app-reviews/drops-fun-language-learning), [DesignRush](https://www.designrush.com/best-designs/apps/drops), [All Language Resources](https://www.alllanguageresources.com/language-drops-app/)
- Lingokids: [Lingokids — prototypes](https://lingokids.com/blog/posts/lingokids-prototypes), [Playlearning](https://help.lingokids.com/hc/en-us/articles/23532720590610-What-is-Playlearning)
- Juice: [GameAnalytics — squeezing more juice](https://www.gameanalytics.com/blog/squeezing-more-juice-out-of-your-game-design), [itch.io — juicy simple effects](https://itch.io/blog/1059831/making-a-game-feel-juicy-with-simple-effects), [Game Developer — Slime Road](https://www.gamedeveloper.com/design/3-game-juice-techniques-from-slime-road)
- Flight Control / Harbor Master, Fruit Ninja, Wordscapes / Word Cookies, Kahoot, Duolingo: kiến thức chung (chưa đối chiếu nguồn web trong phiếu này).
