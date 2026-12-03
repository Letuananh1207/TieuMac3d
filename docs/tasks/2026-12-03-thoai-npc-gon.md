# V-315 — thoại NPC gọn: mặc định ngắn, thoại đặc biệt chỉ khi có nhiệm vụ

Người dùng 2026-12-03: "chưa hài lòng với thiết kế và nội dung thoại với NPC… quá nhiều và rối; chỉ khi có nhiệm vụ thì mới có thoại
đặc biệt, còn không thì nên có một cái gì mặc định". Bổ sung (bản máy tính): trong hộp thoại mới E / Space qua trang / bấm nút chính,
1 / 2 / 3 chọn, Esc = Tạm biệt, ô phím nhỏ (`phimNho`) chỉ ở `ban-may`. Mở thoại bằng E là việc V-316, không thuộc việc này.

Trạng thái: **ĐÃ DUYỆT + ĐÃ ÁP** (người dùng 2026-12-03): kiểu **2 — bong bóng** làm mặc định mọi NPC (dọc + ngang); Q1 chủ trò "Chơi …" · "Đổi quà" · "Hỏi chuyện" (→ "Cách chơi") · "Tạm biệt"; Q3 giữ 70 ký tự/s; Q4 giữ "Hỏi chuyện". Sổ luật đã sửa (§4 — chờ chép online), `?thoai` + kiểu 1 / 3 + khung cũ `#dialog` bỏ. Ảnh chốt `docs/tasks/anh/V315-chot.jpg`. Mục 3, 5 dưới đây là bản đề xuất lúc chọn.

## 1. Hiện trạng (ảnh `docs/tasks/anh/V315-truoc-*.jpg`, máy mới — chưa chọn mục tiêu)

| NPC | Câu (trang) trong cây thoại | Nút ở câu mở đầu | Lời mở đầu |
|---|---|---|---|
| Mặc Ông (lớp) | 1 + 3 trang mục tiêu + câu việc (+ việc phụ) | **4–6**: Đăng ký khoá · Vào lớp — Buổi n · Kiểm tra · Thi ngay · nhiệm vụ · Tạm biệt | 4 câu văn, ~170 ký tự |
| Tiểu nhị | 4 (+ việc phụ) | **4**: Quán có trà gì? · Lên lầu ngồi thế nào? · Có việc gì cần giúp không? · Tạm biệt | 3 dòng; câu "tra" ~200 ký tự |
| Tô đại nương | 2 (+ việc phụ) | **4**: Cho cháu xem sách mẫu · Tiệm có những gì ạ? · Có việc gì… · Tạm biệt | 3 dòng |
| La đại thúc | 2 (+ việc phụ) | **4**: Cháu đi được những đâu? · Trận đồ là gì? · Có việc gì… · Tạm biệt | 4 dòng |
| Kỳ Muội | 3 (+ việc phụ) | **4**: Ngũ Tử Kỳ chơi thế nào? · Đổi quà · Có việc gì… · Tạm biệt | 4 dòng |
| Quy Thừa Tướng (Long Cung) | 1 (+ việc phụ) | **4–5**: Chơi Câu cá · (Cách chơi) · Đổi quà · Có việc gì… · Tạm biệt | 5 dòng, ~190 ký tự |
| Tiểu Mặc | 5 (+ nhắc mục tiêu / việc phụ) | 2–3 | 3 dòng |

Chỗ rối:
1. **Nhiều nút**: hầu hết NPC 4 nút, Mặc Ông tới 6 (luật cho chủ trò 4, Mặc Ông không bị `checkDialog` kiểm — `teacherDialog` dựng riêng).
2. **Lời mở đầu dài** 3–5 dòng, hiện hết một lần; vài câu sau ~200 ký tự (Tiểu nhị "trà", Kỳ Muội "cờ", Lão Canh "canh giờ").
3. **Nhiệm vụ chen vào cả khi không có việc**: "Có việc gì cần giúp không?" hiện ở Tô đại nương dù không có dấu "!" (việc cấp cao hơn
   mục tiêu — R-NHIEM-9 cố ý không "!" nhưng thoại vẫn chèn); "Việc "{tên}"…" (xem tiến độ) chen vào mọi lần nói chuyện khi việc đang làm.
4. **Nút chức năng mang dấu × như "Tạm biệt"**: khung cũ coi mọi lựa chọn `next: null` là nút đóng → "Đăng ký khoá học", "Cho cháu xem
   sách mẫu", "Chơi Câu cá", "Đổi quà", "Cháu đi được những đâu?" đều có × và nền trong như Tạm biệt — trông như nút thoát.
5. **Nút lặp / vòng**: "Hỏi chuyện khác" quay về câu đầu ở mọi câu sau; cùng một câu hỏi lặp ở nhiều câu ("Lên lầu ngồi thế nào?",
   "Cháu đi được những đâu?", "Bây giờ là giờ gì?") → cây thoại thành mê cung nhỏ, người chơi không biết đã hỏi hết chưa.
6. **Lời không đổi**: mỗi lần mở cùng một câu chào dài → NPC "đọc thuộc lòng"; không có câu ngắn chào hỏi đời thường.
7. **Thoại Mặc Ông (sư phụ) trong `DIALOGS` không dùng tới** — lớp học (`lopHocThoai.ts`) thay cả cây; lời "đi thế nào / học thế nào" bị mất.
8. Chủ trò có việc → nút việc **thay chỗ "Cách chơi"**, "Cách chơi" lùi vào câu việc (R-NHIEM-6) — cùng một NPC lúc có lúc không có "Cách chơi".

## 2. Quy tắc mới đề xuất

**(a) Mặc định** (NPC không có việc với người chơi):
- Mở thoại = **1 câu chào ngắn** theo tính cách, xoay vòng 3–5 câu (≤ 1 dòng, ≤ 60 ký tự), xưng hô theo R-NPC-11.
- Tối đa **3 nút**: **chức năng chính** (Mua đồ / Xem sách mẫu / Chơi … / Vào lớp / Hỏi giờ / Cháu đi được những đâu? …) nếu NPC có ·
  **"Hỏi chuyện"** nếu NPC có điều đáng nói hoặc có chức năng phụ · **"Tạm biệt"** (luôn cuối).
- "Hỏi chuyện" → **1 trang**: 1–2 câu giới thiệu / mẹo + tối đa 2 chức năng phụ ("Cách chơi", "Đổi quà", "Thi ngay", "Đổi mục tiêu học",
  việc phụ cấp cao hơn mục tiêu) + "Tạm biệt". Không còn "Hỏi chuyện khác", không câu nối câu.
- Chỉ nút "Tạm biệt" có kiểu nút đóng; nút chức năng kiểu nút thường.

**(b) Có nhiệm vụ** — NPC có "!" (việc mới) / "?" (trả được), hoặc bước đang làm nằm ở NPC này (câu đố của việc phụ):
- Câu mở đầu nói về việc (lời trung tính hợp mọi xưng hô: "Đến đúng lúc lắm — đang có việc muốn nhờ đây!" · "Xong việc rồi à? Kể
  nghe nào!" · "Việc lần trước tới đâu rồi?").
- Nút: **nút nhiệm vụ đầu, nổi bật** (nền ngọc lục + chấm "!" vàng) · chức năng chính · "Tạm biệt". "Hỏi chuyện" thu gọn (ẩn).
- Không có việc → **không chèn gì về nhiệm vụ** lên câu mở đầu ("Việc "{tên}"…" xem tiến độ bỏ — khung nhiệm vụ góc màn + sổ đã chỉ).

**(c)** Câu đố / hội thoại dài chỉ trong mạch nhiệm vụ (câu đố R-NHIEM-7, chọn mục tiêu R-NHIEM-1, trả chương R-NHIEM-5).

**(d) Hiển thị**: lời chia **trang ≤ 80 ký tự** theo câu; **gõ chữ nhanh** (70 ký tự/giây); **chạm lời** (hoặc E / Space) = hiện hết
trang / sang trang sau (chấm nảy ở góc lời khi còn trang); nút hiện khi tới trang cuối. Phím bản máy tính: E / Space = qua trang rồi bấm nút
chính (nút nổi bật, không có thì nút đầu), 1 / 2 / 3 = chọn nút theo thứ tự (bấm số khi đang gõ → hiện hết rồi chọn), Esc = Tạm biệt;
ô phím nhỏ cạnh nút chỉ ở `ban-may`.

Áp vào NPC (bản thử): La đại thúc "Cháu đi được những đâu?" · Hỏi chuyện · Tạm biệt; Tô đại nương "Cho cháu xem sách mẫu" · Hỏi chuyện ·
Tạm biệt; Phúc đại thúc "Cho xem hàng" · …; Lão Canh "Bây giờ là giờ gì?" · …; Mặc Ông: chức năng chính = lựa chọn lớp đầu tiên đang có
(Đăng ký khoá / Vào lớp — Buổi n / Kiểm tra), lựa chọn lớp còn lại + "Đổi mục tiêu học" vào Hỏi chuyện; chủ trò Long Cung "Chơi …" ·
Hỏi chuyện (→ Đổi quà · Cách chơi) · Tạm biệt; Kỳ Muội / Cầm Nương "Đổi quà" · Hỏi chuyện (→ Cách chơi / cách vào bàn) · Tạm biệt.

Dữ liệu: `web/src/zones/thoaiGon.ts` (`LOI_GON` — câu chào + lời Hỏi chuyện mỗi NPC; `gonThoai()` biến thoại đầy đủ đã ghép nhiệm
vụ thành thoại gọn — thuần, test `thoaiGon.test.ts`); `viecTaiNpc()` ở `zones/nhiemVu/thoai.ts`.

## 3. Ba phương án giao diện (`?thoai=1|2|3`, mặc định khung cũ) — ảnh `V315-so.jpg` (dọc), `V315-so-ngang.jpg` (ngang)

| | (1) Khung gọn | (2) Bong bóng trên đầu NPC | (3) Thanh thấp đáy màn |
|---|---|---|---|
| Bố cục | khung giấy kính đáy màn như cũ, mặt nhỏ 44 + tên một hàng, 1 câu, hàng nút ngang (tự xuống hàng) | bong bóng trắng có đuôi bám trên đầu NPC (tên nhỏ + lời), hàng nút viên thuốc giữa đáy màn — kiểu 摩尔庄园 | thanh tối rộng ngang, mặt 52 + tên vàng trái, lời giữa, nút dọc phải |
| Ưu | quen, đọc chắc, chữ dài vẫn vừa | cảnh lộ nhiều nhất, thấy rõ ai đang nói, "sống" nhất | kiểu game nhập vai, nút một cột dễ bấm ngón cái phải (ngang) |
| Nhược | vẫn che 1/4 màn dọc | lời dài phải chia trang nhiều; NPC sau lưng camera → bong bóng về giữa trên | màn dọc hẹp: cột lời chỉ ~150 px, chữ xuống hàng nhiều |

Ghi chú: ảnh chụp ở trình duyệt máy tính nên có ô phím 1 / 2 / 3 (điện thoại không hiện). Thử tay: `npm run dev` → `?thoai=2` → đến gần NPC
→ Nói chuyện; console `__hocXaThoai.mo('tran-su')` (đứng trước NPC + mở thoại), `__hocXaThoai.mo('tran-su', 'khong')` (ép không có việc).

## 4. Luật phải sửa (khi duyệt — chưa sửa sổ)

| Mã | Câu mới đề xuất (phần đổi) |
|---|---|
| R-NPC-2 | "…khung thoại (giao diện theo phương án chọn): mở = **1 câu chào ngắn** (≤ 1 dòng, xoay vòng 3–5 câu theo tính cách); lời dài **chia trang ≤ 80 ký tự**, **gõ chữ nhanh** (70 ký tự/s) — chạm lời / E / Space hiện hết hoặc sang trang; nút hiện ở trang cuối, **tối đa 3 nút ở mọi câu** (không ngoại lệ chủ trò): chức năng chính · "Hỏi chuyện" (1 trang: 1–2 câu + ≤ 2 chức năng phụ) · "Tạm biệt" cuối; chỉ "Tạm biệt" mang kiểu nút đóng. Phím: 1 / 2 / 3 chọn, Esc = Tạm biệt, ô phím chỉ ở bản máy tính." — bỏ "hiện hết ngay (không chạy dần)", bỏ "chủ trò 4". |
| R-NPC-3 / 4 / 5 / 7 / 8 (lời từng NPC) | lời cụ thể chuyển thành: chức năng chính giữ ("Cháu đi được những đâu?", "Bây giờ là giờ gì?" …); câu hỏi đáp phụ ("Trận đồ là gì?", "Quán có trà gì?", "Lão gõ mõ thế nào?"…) gộp vào "Hỏi chuyện" 1–2 câu. |
| R-NPC-12 / 13 / 14, R-DIEM-5 | lựa chọn chủ trò: **"Chơi …" · "Hỏi chuyện" (→ "Đổi quà" · "Cách chơi") · "Tạm biệt"**; Kỳ Muội / Cầm Nương (không có "Chơi"): **"Đổi quà" · "Hỏi chuyện" (→ cách chơi) · "Tạm biệt"** — xem Q1. |
| R-LOP-2 | thoại Mặc Ông: **một** lựa chọn lớp ở câu mở đầu (ưu tiên đầu tiên đang có: Đăng ký khoá → Vào lớp — Buổi n → Làm bài kiểm tra), "Thi ngay" + lựa chọn lớp khác vào "Hỏi chuyện"; câu chào ngắn thay lời giới thiệu lớp dài (lời giới thiệu vào Hỏi chuyện). |
| R-NHIEM-1 | "Thưa thầy, con muốn đặt mục tiêu học" là **nút nhiệm vụ nổi bật** khi chưa chọn (Mặc Ông có "!"); "Việc của con bây giờ là gì ạ?" **bỏ** (khung góc màn R-NHIEM-11 đã nói) → "**Đổi mục tiêu học**" trong "Hỏi chuyện". |
| R-NHIEM-5 | "Thưa thầy, con đã xong chương {tên}" là nút nhiệm vụ nổi bật (Mặc Ông có "?"). |
| R-NHIEM-6 | lựa chọn việc phụ **chỉ ở câu mở đầu khi NPC có "!" / "?" hoặc câu đố đang chờ ở NPC** (nút đầu, nổi bật); việc cấp cao hơn mục tiêu (không "!") → trong "Hỏi chuyện"; "Việc "{tên}"…" (xem tiến độ) bỏ khỏi thoại trừ khi bước kế là câu đố ở NPC; bỏ "thay chỗ Cách chơi". |
| R-NHIEM-7 | giữ (3 lựa chọn); lời đố theo chia trang (d). |
| R-HUD-4 | giữ — lời gọn chỉ tiếng Việt (test `thoaiGon.test.ts`). |

## 5. Cần quyết định (Q)

- **Q1 — "Đổi quà" của chủ trò**: bản thử đặt "Đổi quà" trong "Hỏi chuyện" (đúng "≤ 3 nút"); hoặc giữ "Chơi …" · "Đổi quà" · "Tạm biệt"
  ngoài cùng và chuyển "Cách chơi" vào màn chọn màn của trò (cần thêm nút "?" ở màn đó).
- **Q2 — phương án giao diện**: 1 · 2 · 3 (đề xuất **2** cho cảnh, **1** dự phòng khi NPC khuất).
- **Q3 — tốc độ gõ**: 70 ký tự/s (≈ 1 s một dòng) hay hiện ngay như cũ.
- **Q4 — chữ nút "Hỏi chuyện"** khi trang chủ yếu là chức năng phụ (Mặc Ông, chủ trò): giữ "Hỏi chuyện" hay đổi "Thêm…".

## 6. Bước sau khi duyệt

1. Sửa sổ luật (bảng §4) → `/dong-bo-quy-tac` → test luật (`thoaiGon.test.ts`, `dialogs.test.ts`, `nhiemVu/thoai.test.ts`).
2. Bật phương án chọn làm mặc định (bỏ `?thoai`, bỏ khung cũ `ui/dialogBox.ts` `DialogBox` + CSS `#dialog`), viết lời gọn cho mọi NPC còn
   thiếu (Tiểu Líu Lo, nhạc công…), gộp dữ liệu cây thoại cũ (bỏ câu nối "Hỏi chuyện khác").
3. Phiếu thiết kế cho canvas nếu người dùng muốn vẽ lại phương án đã chọn (`/ui-apply phieu`).
