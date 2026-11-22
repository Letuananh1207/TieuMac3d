# Phiếu tư liệu: hiệu ứng rê chuột trên bản đồ thế giới 摩尔 — cho Claude Desktop `/tu-lieu`
- Trạng thái: đã khai thác (2026-11-22 → `ban-do-hover.md`; không đo được con trỏ, âm thanh, khu khoá)
- Đợi bởi: V-20261122-241 (hiệu ứng trỏ chuột trên bản đồ truyền tống của game mình), luật R-BANDO-7
- Ra: hồ sơ `docs/tham_khao/moly/ban-do-hover.md` (kèm mục "Dịch sang game mình"), ảnh `C:/ai3d/gemini/ref/moly-ban-do-hover-<khu>-{truoc,re}.png`

Người dùng 2026-11-22: "bạn hãy nghiên cứu xem moer làm như nào". Các hiệu ứng game mình đã thử mà chưa ưng: vòng tròn cam; A biểu tượng
nổi viền trắng; B vùng sáng; C ruy băng tên; D ngọc bội; E biểu tượng viền vàng dày quầng cam; F vùng sáng + viền nét đứt (ảnh ở
`.claude/worktrees/hover-moi/design/screens/BanDoHover-*.png`). Ảnh người dùng gửi: `docs/tham_khao/moly/ban-do-hover.png` (bản đồ thế giới
bản web, trỏ vào 交通署: khu sáng viền vàng cam, nhãn ruy băng, thẻ thông tin khung gỗ vàng).

## Cách chạy (Claude Desktop)

Dán vào Claude Desktop (dự án này, Computer use bật, game 摩尔 đang mở):

`/tu-lieu theo phiếu docs/tham_khao/moly/phieu-2026-11-22-ban-do-hover.md`

**Chỉ xem** (luật an toàn của skill `tu-lieu`): không nạp / mua bằng tiền thật, không chat, không đổi tài khoản. Chỉ rê chuột; **không bấm
vào khu** (bấm là truyền tống / đi lại, đổi vị trí nhân vật). Mở bản đồ từ thanh đáy (xem `duong-di.md`). Chụp bằng
`.claude/skills/tu-lieu/scripts/chup.ps1 -Ten <tên> -CuaSo "Flash Player"` (hoặc cửa sổ game đang dùng).

## Mục tiêu

**Mô tả thật chi tiết hiệu ứng khi rê chuột** lên từng khu của bản đồ thế giới, đủ để game mình tái tạo giống. Mô tả bằng số đo (px, mã
màu, thời gian) chứ không bằng cảm giác; chỗ không đo được ghi "ước chừng" + cách ước.

## Câu hỏi

| # | Câu hỏi | Cách xác định |
|---|---|---|
| H1 | **Viền sáng** là gì chính xác: độ dày (px), màu (mã hex đo từ ảnh phóng to), một lớp hay nhiều (viền trong / ngoài), có toả mờ (glow) không, bán kính toả | ảnh phóng to sát viền, lấy mẫu màu |
| H2 | Viền có **chớp / thở / chạy** (animation) không? Chu kỳ, biên độ; có vệt sáng chạy quanh viền không | rê giữ yên ~5 giây, chụp 3–4 ảnh cách nhau ~0,5 giây, so |
| H3 | Viền **bám hình toà nhà / vật thể** (theo đường bao) hay bám **cả mảng đảo / vùng** (khối nền)? Viền khép kín hay chỉ một phần; góc bo hay sắc | ảnh khi rê, nhìn đường bao |
| H4 | Khu có **to lên / nhấc lên / nhún** không (đo tỉ lệ: kích thước trước vs khi rê)? Có **đổi màu / sáng hơn cả khu** (độ sáng tăng bao nhiêu, có phủ màu không)? Bóng đổ đổi không | so điểm ảnh hai ảnh trước / rê, cùng khung |
| H5 | **Các khu khác có tối đi / mờ đi** khi rê một khu không (phủ tối toàn bản đồ, mức tối)? | so vùng ngoài khu giữa trước / rê |
| H6 | **Nhãn tên**: vốn có sẵn hay chỉ hiện khi rê? Hình dạng (ruy băng), màu, cỡ chữ, vị trí so với khu (trên / dưới / lệch), có hoạt hình xuất hiện (trượt / bung / mờ dần); khi không rê nhãn trông thế nào (ẩn / nhỏ / mờ) | ảnh trước / rê |
| H7 | **Con trỏ chuột** đổi hình gì (mũi tên → bàn tay / hình riêng của game)? Chụp con trỏ cả khi ngoài khu | ảnh có con trỏ (chụp toàn màn nếu `chup.ps1` không ghi con trỏ) |
| H8 | **Âm thanh** khi rê vào / ra (có tiếng không, loại gì, mô tả). Ghi "không nghe thấy" nếu không có; nếu có, chép lại tính chất (cao độ, dài ngắn) | nghe + ghi |
| H9 | **Thời gian**: hiện ngay hay mờ dần (ước ms, quay nhiều ảnh liên tiếp khi vừa chạm); tắt ngay hay mờ dần khi rời; rê lướt nhanh qua nhiều khu có "đuôi" không | chụp liên tiếp lúc vào / ra |
| H10 | **Thẻ thông tin** (khung gỗ vàng): hiện ở đâu so với con trỏ và so với khu (cạnh nào, có theo con trỏ không, bị đẩy khi sát mép màn không); nội dung gì (tên, mô tả, cấp, điều kiện, giá / thời gian đi); có trễ khi hiện không; bố cục chữ, cỡ, màu khung | ảnh khi rê, ghi bố cục |
| H11 | Khu **khoá / chưa mở / đang ở**: hiệu ứng rê khác không (xám, ổ khoá, nhãn "bạn ở đây")? | rê qua khu đang ở + khu khoá nếu có |

## Việc phải làm (thứ tự)

1. Mở bản đồ thế giới từ thanh đáy. Chụp toàn bản đồ, con trỏ ngoài mọi khu: `moly-ban-do-hover-toan-canh.png`.
2. Chọn **ít nhất 5 khu khác loại**: nhà lớn (vd. 交通署), đảo, núi lửa, cây, khu nhỏ; thêm khu khoá / khu đang ở nếu có. Với **mỗi khu**
   chụp **2 ảnh cùng khung** (không đổi zoom / cuộn giữa hai ảnh, cửa sổ giữ nguyên vị trí):
   - `C:/ai3d/gemini/ref/moly-ban-do-hover-<khu>-truoc.png` — con trỏ đặt ở chỗ trống, chưa rê;
   - `C:/ai3d/gemini/ref/moly-ban-do-hover-<khu>-re.png` — con trỏ đang rê lên khu (đứng yên).
   `<khu>` viết không dấu (vd. `giao-thong`, `dao`, `nui-lua`, `cay`, `khu-nho`).
3. Với **một khu tiêu biểu**: thêm ảnh **phóng to** (zoom màn Windows / công cụ phóng to) sát viền sáng để đo độ dày và màu:
   `moly-ban-do-hover-<khu>-zoom.png`; ghi mã màu đo được ở lớp trong / lớp ngoài / quầng.
4. Với khu đó: chuỗi ảnh liên tiếp lúc vừa chạm và lúc rời (H9), và 3–4 ảnh khi giữ yên (H2).
5. So điểm ảnh từng cặp trước / rê (công cụ so ảnh có sẵn hoặc script nhỏ trong scratchpad): vùng thay đổi nằm ở đâu, bao nhiêu % điểm ảnh
   đổi, vùng ngoài khu đổi không (H5).
6. Ghi từng câu H1–H11 vào hồ sơ. Câu nào không xem / không đo được → "không xem được vì …", đừng bịa.

## Hồ sơ ra: `docs/tham_khao/moly/ban-do-hover.md`

- Bảng từng khu đã thử: loại khu, ảnh trước / rê, mô tả hiệu ứng thấy được.
- Trả lời H1–H11 bằng số đo.
- Mục **"Dịch sang game mình"**: tranh bản đồ của mình là **một ảnh phẳng** (không tách từng khu thành lớp riêng) → đề xuất cách tái tạo
  đúng hiệu ứng, ví dụ: mặt nạ (mask) từng khu vẽ theo đường bao, tạo viền sáng / quầng bằng cách dãn mặt nạ + làm mờ, cắt lớp "khu
  sáng" từ chính ảnh gốc phóng nhẹ, phủ tối phần còn lại; nhãn / thẻ dựng bằng DOM. Nêu lựa chọn rẻ nhất cho Flutter / WebView, thời gian
  hiện / tắt, và điểm nào cần ảnh riêng từ `/ui-design`. Đối chiếu với 6 phương án đã thử (vòng cam, A–F): cái nào gần nhất, cái nào lệch ở đâu.
- Xong: báo người dùng + đổi trạng thái phiếu thành "đã khai thác".

## Liên hệ với dự án

Game mình đã có bản đồ truyền tống (luật `R-BANDO-*`, `docs/testing/quy_tac/`); đề xuất phải khớp R-BANDO-7. Biển / tên khu trong game chỉ
tiếng Việt; chữ Hán của 摩尔 (vd. 交通署) chỉ ghi để tham khảo.
