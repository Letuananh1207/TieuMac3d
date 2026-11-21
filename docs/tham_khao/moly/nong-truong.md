# 摩尔 — Quy luật nông trường 牧场: vật nuôi + ao cá (khai thác 2026-11-21)
- Phiếu: `phieu-2026-11-21-nong-truong.md` (V-20261121-145).
- Ảnh: `C:/ai3d/gemini/ref/moly-nong-truong-1-the-cuu.png` · `-2-the-nien-thu.png` · `-3-bang-ao.png` · `-4-luot-ca.png` (ngoài repo;
  ảnh 4 dính khung cửa sổ Claude bên phải). Dùng thêm ảnh người dùng chụp trước: `moly-ao-ca.png`, `moly-nong-trai.png` (kho), `moly-shop.png`.
- Ảnh thêm (lượt 2, người dùng chỉ máng ăn): `-5-may-an.png` · `-6-chon-so-luong.png` · `-7-sau-khi-do.png`.
- Chỉ xem, trừ: người dùng cho phép đổ **1 Ngô** vào máng (lượt 2). **Một thao tác thật lỡ tay**: bấm quả trứng 火雞蛋 trong ổ rơm = ấp 1 lần (已孵化 5 → 6, 剩餘 1 → 0). Không tốn tiền.

## Mở từ đâu
- **Vật nuôi**: **bấm vào con vật** đang đi trong nông trường → thẻ thông tin hiện cạnh / trên con vật (lướt chuột thôi thì không hiện).
- **Ao cá**: **bấm mặt nước ao** → bảng 摩爾魚塘. **Biển gỗ 魚塘 cạnh ao không mở bảng** — nó là nút **khoá ao** (hộp "khoá ao thì người
  khác không đến câu được" · Xác nhận / Huỷ).
- **Trứng trong ổ rơm**: lướt chuột → thẻ trứng; **bấm = ấp một lần**.

## Bố cục
**Thẻ vật nuôi** (khung gỗ cam bo góc, ≈ 1/4 bề ngang màn, hai phần):
- Trái: ô vuông chân dung con vật + **dấu 餓 (đói)** đóng chéo góc dưới phải khi con vật đói.
- Phải: tên con (公綿羊 cừu đực, 年獸 niên thú) · dải loại **普通動物** (động vật thường) · 4 dòng:
  - **距離收獲** (còn bao lâu tới thu hoạch): thanh xanh + chữ trên thanh "55小時30分" → đầy thì đổi chữ **可收獲** (thu được).
  - **心情狀態** (tâm trạng): thanh hồng `n/100` (100/100 · 5/100).
  - **預產數** (sản lượng dự kiến): số, hoặc **無產出** (không ra gì).
  - **食物** (thức ăn): tên món riêng theo loài (螢火草 cỏ đom đóm cho cừu · 寵物脆脆酥 bánh giòn cho niên thú).
- Hai nút tròn nhỏ nổi cạnh con vật khi đang chọn: **帶我逛逛** ("dẫn tôi đi dạo") và **快快長脆脆酥** (món lớn nhanh). Chưa bấm.

**Bảng ao 摩爾魚塘** (khung đá cuội, biển đá tiêu đề có cá vàng, dải nhắc "ngồi bên ao câu cá, phao động thì bấm", X xanh): lưới
**6 × 3**, **mỗi ô một con** (cá xanh lam, cá tím, cá đỏ đội mũ, tôm, cá hề, cá nóc, cá vàng mắt to), trang dưới "‹ / ›".
**Không có thanh chung cả ao và không có nút cho ăn** trong bảng.
- **Lướt chuột lên một con** → thanh **餓 n/max** hiện ở góc trên trái của **ô đó** (huy hiệu tròn chữ 餓 + thanh xanh có số).
  **Mức tối đa theo loài**: cá xanh lam **1440**, cá tím **960**, cá đỏ đội mũ **960**, tôm **600**, cá hề / cá nóc / cá vàng **600**
  (nghĩa là số phút: 1440 = 24 giờ, 960 = 16 giờ, 600 = 10 giờ). Lúc xem mọi con đều đầy (n = max).
- Ảnh trước của người dùng (`moly-ao-ca.png`) chụp lúc chuột đang ở ô đầu → thanh `1440/1440` trông như thanh chung — **thật ra là của
  con cá ô đầu**.

**Kho nông trường 牧場倉庫** (ảnh người dùng): thanh đáy 1 hàng 10 ô, tab 所有 · 幼仔 (con non) · 天使蛋 (trứng thiên thần); ô = con non /
trứng / cá / tôm có số lượng (vịt con, cá 11, cừu, trứng 12, gà con, tôm 36…).

**Thẻ trứng** (火雞蛋 trứng gà tây): ô tròn hình trứng + 2 dòng **已孵化次數** (đã ấp n lần) · **剩餘孵化次數** (còn được ấp k lần — hôm nay).

## Cơ chế (đọc được + suy ra)
- **Mỗi con vật / mỗi con cá có chỉ số riêng**, chỉ thấy khi chọn (bấm vật nuôi / lướt cá) — không có thanh chung.
- Vật nuôi có **hai đại lượng tách nhau**: (1) **thời gian tới thu hoạch** chạy theo giờ thật, đầy → "可收獲"; (2) **tâm trạng 0–100** —
  niên thú đã "可收獲" nhưng tâm trạng 5/100 thì **預產數 = 無產出** → tâm trạng thấp / đói thì **không ra sản phẩm** dù đủ giờ.
  Cừu tâm trạng 100 nhưng còn 55 giờ → chưa có sản phẩm. Dấu 餓 hiện trên cả hai → đói là trạng thái riêng, hiện bằng con dấu.
- **Thức ăn theo loài** (ghi trên thẻ) → cho ăn **từng con**, bằng món đúng loài (chưa thấy cách đưa món: có thể kéo từ túi / dùng nút cạnh
  con vật — chưa thử vì là thao tác thật).
- **Cá**: thanh 餓 từng con, tối đa = số phút theo loài (cá quý hơn → lâu hơn: 1440 > 960 > 600). Bảng ao không có nút cho ăn → cho ăn
  không làm trong bảng (chưa thấy). Câu cá: ngồi bên ao, phao động thì bấm (dải nhắc).
- **Trứng**: ấp bằng **bấm nhiều lần** (đếm số lần; mỗi ngày có hạn lượt "còn được ấp"), đủ lần thì nở (đoán).
- Ao có thể **khoá** để khách không câu được.

## Các trạng thái
- Vật nuôi: đói (dấu 餓) · chưa tới giờ (thanh + giờ phút) · đủ giờ (可收獲) · tâm trạng thấp → 無產出.
- Cá: thanh 餓 đầy (n = max) — chưa thấy trạng thái vơi.
- Trứng: còn lượt ấp / hết lượt (0).

## Câu hỏi của phiếu — trả lời
| # | Trả lời | Ảnh |
|---|---|---|
| A1 | Lướt một con → thanh **餓 n/max riêng con đó** ở góc ô; không có tên / thời gian / sản lượng | `-4-luot-ca` |
| A2 | Thanh không phải của ao — là **của từng con**, max theo loài (phút). Hết thì sao: chưa thấy (mọi con đều đầy) | `-3`, `-4` |
| A3 | Bảng ao **không có** nút cho ăn — cho ăn ở **máng chung** (牧場飼料), đổ theo loại món, chọn số lượng | `-5`, `-6`, `-7` |
| A4 | Giai đoạn lớn: chưa thấy trên cá; giới hạn **18 ô / trang**, có lật trang | `-3` |
| B5 | Bấm con vật → thẻ: tên, loại, thời gian tới thu hoạch, tâm trạng /100, sản lượng dự kiến, thức ăn, dấu đói | `-1`, `-2` |
| B6 | Đổ vào **máng chung**; mỗi con tự ăn món của loài nó; máng không có món đó → con đói, 無產出 | `-2`, `-7` |
| B7 | Đủ giờ → chữ 可收獲 trên thanh; cách lấy chưa thử | `-2` |
| B8 | Con non nằm trong 牧場倉庫 (tab 幼仔); trứng ấp bằng bấm | `moly-nong-trai` |
| C9 | **Không cùng kiểu**: vật nuôi = thẻ lớn khi bấm; cá = thanh nhỏ khi lướt; trứng = thẻ nhỏ khi lướt | — |
| C10 | Bảng ao + cửa hàng gần cùng cỡ (≈ 70 % bề ngang); kho là thanh đáy | `-3`, `moly-shop` |

## Máng ăn chung 牧場飼料 (lượt 2 — người dùng: "mọi nơi cho ăn cùng một chỗ")
- **Mở**: bấm **máng gỗ** góc trên trái nông trường (máng đầy cám, vài củ cà rốt). Bảng **牧場飼料** (thức ăn nông trường): khung gỗ
  hình kệ, tiêu đề có củ cà rốt, dải nhắc "bấm chuột để thêm thức ăn cho vật nuôi", X tròn; **kệ 6 × 3**, mỗi ô **một loại thức ăn** + số
  góc dưới phải; số 0 → hình xám. Lật trang dưới. Có 14 loại: khoai, ?, than đá, **lá dâu 桑葉**, nấm, bao, **bình sữa**, **ngô 玉米**,
  **tôm moi 磷蝦**, đùi gà, **hoa 魔煙花**, **táo**, tỏi, tre.
- **Lướt một ô** → thẻ nhỏ: tên + **來源 (nguồn)** — mỗi món lấy một cách: mua hạt ở cửa hàng nông trại rồi **trồng** (ngô), mua thẳng ở
  cửa hàng nông trường (tôm moi), **đổi đồ** với NPC (lá dâu: đổi cà chua với ếch ở rừng), **đi nhặt** ở map khác (hoa: hốc cây).
- **Bấm một ô** → hộp **"chọn số lượng thức ăn"**: hình món + ‹ 1 › + **Xác nhận / Huỷ**. Xác nhận → **lấy từ túi đổ vào máng**: số trên ô
  **tăng** (ngô 9 → 10). → **Số trên ô = lượng đang có trong máng** (dự trữ chung), không phải số trong túi.
- **Ai ăn**: cả nông trường dùng **một máng**; **mỗi con chỉ ăn món của loài nó** (thẻ con ghi 食物). Sau khi đổ, đàn niên thú kéo tới máng
  nhưng thẻ vẫn **餓**, tâm trạng 5/100 — món của nó (寵物脆脆酥) không có trong máng (không có ô nào), ngô không giúp. → Con vật **đói
  khi món của loài nó trong máng = 0**; có món → tự ăn dần từ máng (suy ra).
- Cá: tôm moi (磷蝦, còn 2) có trong máng và mọi con cá đều no (thanh 餓 đầy) → cá cũng ăn từ máng chung (suy ra, chưa thử hết tôm).

### Đề xuất cho game mình (bổ sung, thay mục 3 cũ)
- **Một máng ăn chung** ở nông trại (vật trong cảnh, như máng gỗ 摩尔), chạm → bảng kệ: mỗi ô một loại (Thóc · Cỏ khô · Thức ăn cá…),
  số = **lượng trong máng**; chạm ô → chọn số lượng (‹ n ›, tối đa số trong túi) → Xác nhận → túi −n, máng +n.
- Mỗi con có **thời gian no** riêng; hết no thì **tự ăn 1 phần đúng loài từ máng** (máng −1, con no lại N giờ); máng hết món đó → con
  **Đói** (dấu "Đói" trên thẻ / bong bóng), **ngừng lớn / ngừng ra sản phẩm**, không chết.
- Thẻ / bong bóng từng con ghi "Ăn: Thóc" để trẻ biết cần đổ gì; ô thức ăn trong bảng ghi nguồn ("Mua ở Cửa hàng nông trại", "Nhổ cỏ được").
- Bỏ nút "Cho cá ăn" trong bảng ao và cho ăn từng con — cho ăn **chỉ ở máng**.

## Dịch sang game mình
- **Học**:
  1. **Chỉ số theo từng con**, không có thanh chung — ao cá: lướt / chạm một con cá → thanh riêng; vật nuôi: chạm con → thẻ.
  2. **Tách "đủ giờ" và "điều kiện để có sản phẩm"** (đói / tâm trạng) — dễ hiểu cho trẻ: thời gian lo phần lớn, chăm sóc quyết định
     có ra sản phẩm không.
  3. **Max theo loài** (cá quý lớn lâu hơn) — dùng cho giá trị cao hơn.
  4. **Con dấu "Đói"** trên ảnh con vật — báo trạng thái không cần đọc số.
- **Không học**: tâm trạng 0–100 phức tạp + nút "lớn nhanh" (món tốn tiền / thúc giục); khoá ao (mình không có khách); chữ Hán trên giao
  diện; ấp trứng bằng bấm lặp (dễ thành bấm vô nghĩa).

## Đề xuất cho game mình (để phiên VS Code soạn luật R-NONG)
1. **Bỏ thanh đói chung của ao** và nút "Cho cá ăn" đầu bảng. Mỗi con cá có **tiến độ lớn riêng** (`đã ở / thời gian lớn theo loài`:
   diếc 10 giờ · chép 16 giờ · vàng 24 giờ — gợi ý theo tỉ lệ 摩尔) và trạng thái **No / Đói** riêng.
2. **Chạm (điện thoại không có lướt) một ô cá** → bong bóng nhỏ trên ô: tên cá (+ từ HSK nếu đã học), thanh "Lớn" `x giờ y phút nữa` /
   **"Đã lớn"**, dòng "No" hoặc dấu **Đói**. Chạm ô khác → đổi; chạm ngoài → ẩn. Cá đã lớn có ★ như hiện nay.
3. ~~Cho ăn từng con trong bong bóng~~ → **thay bằng máng ăn chung** (mục "Máng ăn chung" trên). Đói **không làm chết**, chỉ **dừng lớn**.
4. **Vật nuôi trên cạn (gà, bò con)**: chạm con → thẻ nhỏ cùng kiểu bong bóng: tên, "Ra trứng / sữa sau …" (thanh), "No / Đói", món
   ăn (Thóc / Cỏ khô). Đủ giờ + không đói → hiện biểu tượng sản phẩm trên đầu con, chạm để nhặt.
5. **Một kiểu thẻ chung** cho cây (vườn), cá, vật nuôi: thanh tiến độ + 1 dòng trạng thái + 1 nút hành động — 摩尔 mỗi thứ một kiểu,
   mình nên thống nhất.
- Cần phiếu thiết kế bong bóng thông tin (`/ui-apply phieu`) trước khi code; luật mới thay R-NONG-9 / R-NONG-10 (thanh đói chung).

## Tra cứu internet (2026-11-21 — bù chỗ Claude Desktop chưa thấy)
Nguồn chính: "摩尔庄园牧场全攻略" (奥数网, 2009-09-07 — **bản web**, đúng game người dùng chơi):
https://www.aoshu.com/e/20090907/4b8bcf61b22ec.shtml. Phụ (bản điện thoại 2021, số liệu lệch nhau giữa các trang — chỉ lấy ý):
https://www.liubai668.cn/lbnw01/12161.html, https://www.taptap.cn/app/170078/strategy/entity/38375636.
- **Cá (鲤鱼 cá chép)**: cá giống 50 đậu mua ở tạp chí nông trường → vào **牧场仓库** (tab 幼仔) → bấm để thả ra ao. Ao tối đa **18 con**;
  bấm ao → bảng mỗi ô một con; **đặt chuột lên con cá → xem tình trạng con đó**.
- **Cá ăn gì / cho ăn**: cá ăn **鱼饵 (mồi cá)**, 10 đậu / viên; đổ vào **thùng chứa thức ăn chung 饲料储蓄盆** cạnh cây đa lớn của nông
  trường — bảng có **cà rốt** (cho heo, vịt) và **mồi cá**; **một con cá ăn ≈ 5 viên / ngày** → đổ 5 × số cá. (Bản web sau đổi tên 牧場飼料,
  thêm nhiều món — khớp ảnh Claude Desktop.)
- **Lớn → câu**: cá lớn rồi mới câu được (ngồi cọc gỗ bên ao, phao rung mạnh thì bấm). Cá lớn **để lâu thì đẻ cá con** — cá con chỉ để
  bán, không nuôi lại được. Cá câu được vào **草舍 (lều nông sản)**.
- **Heo, vịt**: đi lại trong nông trường; **đặt chuột lên con → xem tình trạng**; đói → đổ cà rốt vào thùng chung (cà rốt phải tự trồng),
  mỗi con ăn **5 củ**; **khát** → máng nước cạnh hồ cạn thì hiện cái xô, bấm xô tự đổ nước (một lần là đủ). Lớn rồi → bấm con vật → hiện
  bàn tay → bấm để **bắt** (thu). Vịt đẻ trứng, heo đẻ heo con — chỉ để bán.
- **Đói lâu** (bản điện thoại, nhiều trang): ngừng lớn; nặng thì chết. Cho ăn quá nhiều **không** làm lớn nhanh hơn.
- **Giai đoạn lớn của cá**: không nguồn nào ghi số giờ cụ thể của bản web → giữ gợi ý theo max thanh đói ở ảnh (600 / 960 / 1440 phút).

### Kết luận cho game mình (gộp hai lượt)
Một **thùng thức ăn chung** ở nông trại; mỗi con ăn **đúng món loài nó** từ thùng theo thời gian; thùng hết món → con **Đói** → **ngừng lớn /
ngừng ra sản phẩm** (game trẻ em: **không chết**); xem tình trạng **từng con** khi lướt / chạm. Không làm: khát / máng nước, cá đẻ con.
