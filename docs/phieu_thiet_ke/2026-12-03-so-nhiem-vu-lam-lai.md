# Phiếu: Sổ nhiệm vụ (phím L) — thiết kế lại cho dễ hiểu
- Trạng thái: chờ thiết kế   (→ đã áp (<mã>) · bỏ (<lý do>))
- Đã vẽ: 2026-12-03.3
- Đợi bởi: không
- Ghi chú: V-283. Người dùng (2026-12-03): "phần giao diện của bảng nhiệm vụ vẫn đang phức tạp khó hiểu, hãy tạo phiếu để bên design thiết kế lại". Chỉ **sổ nhiệm vụ** (phần A của phiếu cũ `2026-12-02-nhiem-vu.md`, thiết kế 2026-12-02.1). Khung góc màn, dấu "!" / "?", bản đồ, thông báo, danh hiệu dưới tên **giữ nguyên** (chỉ chỉnh nếu cấu trúc sổ mới buộc).

## Dán vào canvas

**Màn**: **Sổ nhiệm vụ** (mở bằng chạm khung nhiệm vụ góc màn / phím **L** máy tính) — thiết kế **lại** cho dễ hiểu. Luật: `docs/testing/quy_tac/NHIEM.md` (R-NHIEM-1…11).

**Mục đích**: người chơi mở sổ để biết (1) mình đang làm việc gì, (2) bước kế tiếp là gì, (3) đi đâu để làm; ngoài ra xem việc đã xong và danh hiệu. Mở khi: chạm khung góc màn / L. Đóng khi: nút × / chạm ra ngoài / Esc / nút quay lại điện thoại. Mở thì cảnh dừng như Túi đồ.

**Vấn đề người dùng nêu**: "phần giao diện của bảng nhiệm vụ vẫn đang phức tạp khó hiểu".

**Mục tiêu thiết kế**: người chơi **mới**, lần đầu mở sổ, nhìn **3 giây** phải biết: đang làm việc gì · bước kế tiếp · đi đâu / bấm gì. Thông tin phụ (chương chưa mở, việc đã xong, danh hiệu) không được cản đường thông tin chính.

**Giả thuyết các chỗ gây rối** (do phiên soạn phiếu soát cấu trúc hiện tại — chưa kiểm với người chơi; thiết kế kiểm lại trên ảnh `design/screens/NhiemVu-so-*.png`, sửa hoặc bỏ nếu không đúng):
1. **Quá nhiều tầng**: cột tab (Đang làm · Đã xong · Danh hiệu) → danh sách → thẻ chi tiết; dọc phải bấm hai lần mới thấy bước và nút "Theo dõi" / "Đi tới".
2. **Hai danh sách chồng nhau trên một trang**: "NHIỆM VỤ CHÍNH" (9 chương) và "VIỆC PHỤ" (gom thêm theo nơi, có thanh thu gọn) — người chơi không biết nên đọc / làm cái nào trước.
3. **Đầu sổ nhiều số trùng nhau**: chip "Mục tiêu", "Đang đeo" + biển, "Chương n", "đã xong x / y chương", "%", vạch ngọc — mà danh sách phía dưới lại có "x / y bước", vạch son, số đếm; ba kiểu tiến độ (chương, bước, đếm) cùng lúc.
4. **Dòng chương đang làm quá dày**: tên chương, nhãn "Theo dõi", "x / y bước", vùng, "Nhận {biển}", vạch, bước hiện tại, số đếm — ~7 thông tin trong một thẻ; chữ phụ nhỏ.
5. **Chương khoá / Sắp có / chờ nội dung xen cùng danh sách chương đang làm**: nhiều dòng mờ ngay dưới việc chính làm nhiễu việc cần làm bây giờ.
6. **"Theo dõi" và "Đi tới" khó hiểu**: hai nút gần nghĩa, chỉ có trong thẻ chi tiết; người chơi không biết "Theo dõi" làm gì (bật mũi tên + dấu bản đồ), "Đi tới" không dịch chuyển mà chỉ mở bản đồ. Việc bước kế tiếp chưa thành **một nút hành động rõ**.
7. **Danh hiệu là tab riêng** (lưới 3 × 3 + xem trước + "Đeo") — ít dùng nhưng chiếm một cột tab ngang hàng với việc chính; ngang / máy hai trang (trái danh sách, phải chi tiết) thêm một lớp nữa.

**Các trạng thái phải vẽ** — mỗi trạng thái **dọc 390×844 + ngang 844×390** (+ máy tính nếu khác):
1. **Rỗng / chưa chọn mục tiêu**: chỉ nói "Lên Học Đường gặp Mặc Ông" (Chương 0) — một việc, một nút / chỉ dẫn.
2. **Đang làm, nhiều việc**: mục tiêu HSK 4, Chương 5 đang ở bước 3 (có số đếm "12 / 25 buổi"), 2 chương sau chưa mở, 2 việc phụ đang nhận (một việc "đủ điều kiện trả"), có bước "Sắp có".
3. **Dài**: ≥ 10 việc phụ (cuộn) — vẫn đọc được việc chính ngay đầu.
4. **Việc đang theo dõi** (bước hiện tại + nơi + nút hành động; "Đang theo dõi" / bỏ theo dõi).
5. **Chi tiết một việc / chương**: danh sách bước 4 trạng thái (xong ✓ · đang làm nổi bật kèm số đếm · chưa tới · Sắp có mờ), NPC giao, nơi, phần thưởng (danh hiệu), nút "Theo dõi" / "Đi tới" (hoặc cách thay thế).
6. **Chương chờ nội dung** (bước kiểm tra "Sắp có" — chương chưa trả được nhưng chương sau không bị chặn) và **chương chưa mở** ("Xong Chương n để mở").
7. **Xong chương**: việc "?" đủ điều kiện trả ("Về báo Mặc Ông") và **đạt mục tiêu** (mọi chương xong: lời chúc + gợi ý nâng mục tiêu + "Để sau").
8. **Đã xong** (3 chương + 4 việc phụ) và **Danh hiệu** (có / chưa có / đang đeo, chọn đeo) — dù đặt ở đâu trong cấu trúc mới cũng phải vẽ.

**Luật phải theo (chép nguyên văn từ `docs/testing/quy_tac/NHIEM.md`):**

- R-NHIEM-2: **Tuyến chính theo chương**: tuyến = **Chương 0 Nhập môn** (gặp Mặc Ông · chọn mục tiêu) + **Chương 1 Bộ thủ** + chương của **mọi cấp ≤ mục tiêu** (Chương 2 HSK 1 · 3 HSK 2 — Thung Trúc Gió Hát · 4 HSK 3 — Chợ Đêm Đèn Hoa · 5 HSK 4 — Long Cung · 6 HSK 5 — Rừng Nấm Tiên · 7 HSK 6 — Đỉnh Hạc Bay · 8 HSK 7–9 — Thành Cát Ngủ Quên); chưa chọn mục tiêu → Chương 0, 1. Chương làm **lần lượt**: trả chương trước mới mở chương sau — **trừ chương chờ nội dung** (R-NHIEM-4) không chặn. Đây chỉ là thứ tự của tuyến — **không khoá** vùng / khoá học / trò (R-HANH-1, R-LOP-2). Không có nhiệm vụ hằng ngày.
- R-NHIEM-4: **Sắp có**: bước trỏ tới nội dung chưa có (khoá "Đang biên soạn", trò từ vựng chưa có ở cấp đó, chủ trò / trò của vùng chưa dựng) là **Sắp có** — không tính khi xét trả chương; **riêng bước "Qua bài kiểm tra"** Sắp có thì chương **chưa trả được** (chương chờ nội dung) nhưng **không chặn** chương sau. Nội dung ra đời → bước tự thành bước thường.
- R-NHIEM-5: **Trả chương → danh hiệu**: chương đủ điều kiện → thoại Mặc Ông có "Thưa thầy, con đã xong chương {tên}" → Mặc Ông khen, trao **danh hiệu** của chương, nói việc đầu của chương sau (hết tuyến → "Cháu đã tới mục tiêu HSK n! Muốn đi xa hơn thì nói lão đổi mục tiêu."). Chương 0 trả ngay khi chọn mục tiêu lần đầu. Thưởng **chỉ danh hiệu** (người dùng 2026-12-02 — Văn tiền / đồ làm sau).
- R-NHIEM-6: **Việc phụ của NPC**: mỗi NPC có 1–3 việc nhỏ gắn từ vựng cấp của vùng (trấn: bộ thủ / từ trên vật HSK 1–2; Thung Trúc HSK 1–2; Long Cung HSK 4), mở **lần lượt** (trả việc 1 mới có việc 2). … Không giới hạn số việc đang nhận; việc phụ chưa có thưởng (chỉ lời cảm ơn).
- R-NHIEM-8: **Danh hiệu** (thang khoa cử, chữ Việt): Nhập môn → **Đệ tử nhập môn** · Bộ thủ → **Đồng sinh** · HSK 1 → **Tú tài** · HSK 2 → **Cử nhân** · HSK 3 → **Cống sĩ** · HSK 4 → **Tiến sĩ** · HSK 5 → **Thám hoa** · HSK 6 → **Bảng nhãn** · HSK 7–9 → **Trạng nguyên**. Mặc định đeo danh hiệu **cao nhất** đã có; đổi trong sổ nhiệm vụ tab **Danh hiệu** (lưới 3 × 3: có = biển gỗ, chưa có = biển xám + ổ khoá, đang đeo = viền son + "Đang đeo"; chạm biển đã có → xem trước nhãn tên + nút "Đeo {tên}"). Hiện **dưới nhãn tên** nhân vật (thiết kế 2026-12-02.1 (F)): tên giữ nguyên, dòng dưới 11/700 — … chưa có → không dòng; ẩn cùng nhãn tên. **Trả chương có danh hiệu mới** → thông báo kiểu sự kiện của bộ V-201 … rồi **bay vào khung nhiệm vụ góc màn** (… khung thu gọn → bay vào hình tròn; khung ẩn → mờ tại chỗ). Thưởng chỉ danh hiệu (không "+50 Văn tiền" của ảnh thiết kế — R-NHIEM-5).
  *(Phần "tab **Danh hiệu**" / "lưới 3 × 3" là hình thức cũ — thiết kế được đổi chỗ đặt, miễn người chơi vẫn xem được danh hiệu đã có / chưa có và chọn đeo; nếu đổi thì code sửa luật khi áp.)*
- R-NHIEM-9 (phần Theo dõi): … **Theo dõi**: một việc một lúc (nút "Theo dõi" / "Đang theo dõi" trong sổ, chạm lại = bỏ), **mặc định** theo dõi chương chính đang làm; lựa chọn nhớ trên máy (tiện ích người xem — `localStorage`, không qua Flutter). Khi theo dõi: **mũi tên chữ V ngọc** quanh chân chỉ về đích, **≤ 5 m tắt**; **không** dấu đích ở mép màn khi đích ngoài màn (người dùng bỏ 2026-12-03 — rối, chữ bị cắt); đích ở **cảnh khác** → mũi tên chỉ về cổng / Truyền Tống Đài gần nhất (bản đồ lớn nhãn "Ở {vùng}"). Bước không gắn nơi (nhặt từ…) → không đích. Mọi dấu + mũi tên **ẩn cùng bản đồ nhỏ** (R-BANDO-1).
- R-NHIEM-11: **Khung nhiệm vụ góc màn + sổ nhiệm vụ** (người dùng 2026-12-02 — thay nút thứ 6 trên thanh công cụ; thiết kế 2026-12-02.1 (A)(B)): … Chạm khung → mở **sổ nhiệm vụ** (khung sổ Lớp học, cột tab **Đang làm** · **Đã xong** · **Danh hiệu**; Đang làm: đầu sổ mục tiêu + danh hiệu đang đeo + tiến độ chương, NHIỆM VỤ CHÍNH (chương đang làm / chưa mở "Xong Chương n để mở" / Sắp có), VIỆC PHỤ gom theo nơi; chạm dòng → thẻ chi tiết 4 trạng thái bước + "Theo dõi" / "Đi tới" (= mở bản đồ lớn chỉ đích, không tự dịch chuyển); hết tuyến → trang **Đạt mục tiêu**); ngang = hai trang (trái danh sách, phải chi tiết); mở sổ thì nhân vật đứng như Túi đồ. Máy tính: phím **L** mở / đóng sổ (J đã là Sổ từ — R-THANH-1, N là bản đồ lớn — R-BANDO-5), Esc đóng. Không đè ví, cột nút phải, joystick.
  *(Cấu trúc trong ngoặc — cột tab, danh sách, thẻ chi tiết, hai trang ngang — chính là thứ được phép thiết kế lại; phần còn lại của R-NHIEM-11 và các luật dưới đây giữ.)*
- R-NHIEM-3 (nội dung bước): mỗi bước một điều kiện — gặp NPC · chọn mục tiêu · đến cảnh · đăng ký khoá · học ≥ n buổi · qua kiểm tra · nhặt ≥ n từ cấp vào Sổ từ · nhặt đủ các từ đã định · trò từ vựng qua màn n · tổng sao ≥ n · quỹ điểm trò ≥ n · bán măng · câu đố trong thoại · về báo NPC. Bước hiện tại = bước đầu chưa xong (bỏ Sắp có).
- R-HUD-4: chữ trang trí / tên / nhãn chỉ tiếng Việt; chữ Hán chỉ ở nội dung học (bước "Nhặt 水 门 茶" được hiện chữ Hán — là nội dung học).
- R-HUD-5 (khung bảng chung), R-THANH-1 (thanh công cụ giữ 5 nút — không thêm nút Nhiệm vụ), R-BANDO-1 (khung góc màn ẩn cùng bản đồ nhỏ). Phím mở sổ là **L**.

**Chuỗi có sẵn** (đang dùng trong app): "Nhiệm vụ" · "Đang làm" · "Đã xong" · "Danh hiệu" · "Đang đeo" · "Mục tiêu: HSK {n}" · "Chưa chọn mục tiêu" · "Lên Học Đường gặp Mặc Ông để chọn" · "Nhiệm vụ chính" / "Việc phụ" · "Chương {n} · {tên}" · "{x} / {y} bước" · "Theo dõi" / "Đang theo dõi" · "Đi tới" · "Xong Chương {n} để mở" · "Sắp có" · "Giao việc" · "Phần thưởng" · "Các bước" · "Về báo {NPC}" · "Đạt mục tiêu HSK {n}" · "Nâng mục tiêu: HSK {n}" · "Để sau" · "Đeo {tên}" · "Chưa nhận việc phụ — NPC có dấu ! đang có việc cho con." · "Chương đang chờ nội dung — làm việc phụ trong lúc chờ". Danh hiệu: Đệ tử nhập môn · Đồng sinh · Tú tài · Cử nhân · Cống sĩ · Tiến sĩ · Thám hoa · Bảng nhãn · Trạng nguyên. Chuỗi mới: thiết kế đặt (tiếng Việt, câu ngắn, ưu tiên động từ: "Làm tiếp", "Đi tới Học Đường"…).

**Dùng lại** (`design/docs/components.md`, memory "giao diện đồng bộ" — cùng loại thì dùng lại, không chế kiểu mới):
- Khung sổ Lớp học / Túi đồ (`.bg-book` + `.st-dai` + `.bg-close`, khung bảng chung R-HUD-5); cột tab có nhãn phụ trạng thái (nếu còn dùng tab).
- Ô bước: ô buổi học (đã học ✓ ngọc · buổi kế viền son · chưa mở mờ + khoá). Ảnh NPC: ảnh tròn viền gỗ + tên son (bóng lời Mặc Ông). Biển danh hiệu (2026-12-02.1). Nút son đặc / trắng viền son; chấm son đếm. Thông báo bộ V-201.
- Token: `son`, `jade`, `wood`, `paper`, `slot`, `gold`, `notice-*`.
- Ảnh thiết kế đang áp (để thấy cái cũ rối ở đâu): `design/screens/NhiemVu-so-trong-doc.png`, `NhiemVu-so-doc.png`, `NhiemVu-so-dai-doc.png`, `NhiemVu-chi-tiet-doc.png`, `NhiemVu-so-xong-doc.png`, `NhiemVu-danh-hieu-doc.png`, `NhiemVu-dat-muc-tieu-doc.png`, `NhiemVu-so-ngang.png`.

**Gợi ý (không bắt buộc — thiết kế quyết)**:
- **Một màn trung tâm, một việc chính nổi**: trên cùng một thẻ lớn "Việc bây giờ" = bước hiện tại + nơi + **một nút hành động** (gộp "Theo dõi" + "Đi tới" thành một nút rõ nghĩa, hoặc mặc định theo dõi việc này và chỉ để nút "Chỉ đường"); phía dưới danh sách gọn.
- Danh sách **gọn một tầng**: mỗi dòng = tên + một chỉ số tiến độ duy nhất; chạm mở chi tiết ngay trong cùng màn (ngăn kéo / mở rộng dòng) thay vì thêm trang.
- **Giảm số tiến độ** xuống một kiểu thấy được (vd. chỉ "bước x / y" hoặc chỉ vạch), bỏ % và chip trùng; chương chưa mở / Sắp có **thu gọn** về một dòng "Còn n chương nữa".
- **Gộp tab**: Đã xong + Danh hiệu thành một chỗ "Thành tích" (hoặc nút nhỏ ở góc), để màn chính chỉ còn "việc đang làm". Việc phụ là mục thứ hai, thu gọn mặc định nếu có việc chính.
- Chữ **to hơn, ít chữ**: không nhãn nhỏ chồng nhau; chạm được ≥ 44 px.
- Ngang 844×390: ưu tiên bố cục hai cột rõ vai (trái việc bây giờ, phải danh sách) thay vì hai trang cùng loại.
- Vẫn đồng bộ với khung góc màn (cùng cách gọi "việc bây giờ", cùng chấm son số việc trả được).

**App đang có** (mô tả ngắn, đường dẫn):
- `web/src/ui/nhiemVuSo.ts` (210 dòng) — khung sổ + 3 tab (Đang làm · Đã xong · Danh hiệu), dọc một trang (danh sách → chạm → thẻ chi tiết), ngang / máy hai trang (trái danh sách, phải chi tiết việc theo dõi hoặc việc đầu), trang Đạt mục tiêu khi hết tuyến, phím L / Esc / Q / E; `web/src/ui/nhiemVuSo.css` (162 dòng).
- `web/src/ui/nhiemVuSoTrang.ts` (381 dòng) — dựng từng trang: `dauSo` (chip mục tiêu + đang đeo + "Chương n · đã xong x / y chương" + % + vạch ngọc), `trangDang` (tiêu đề NHIỆM VỤ CHÍNH → dòng chương đang làm / chưa mở / Sắp có; Mặc Ông nhắc khi chưa chọn mục tiêu; VIỆC PHỤ gom theo nơi, thanh thu gọn), `trangChiTiet` (đầu "x / y bước", tên, nơi, "Giao việc" + ảnh NPC, "Phần thưởng" biển, "CÁC BƯỚC" 4 trạng thái, nút "Theo dõi" / "Đi tới"), `trangXong`, `trangDanhHieu` (lưới 3 × 3 + xem trước + "Đeo"), `trangDat`.
- Dữ liệu (không đổi): `web/src/zones/nhiemVu/xem.ts` (`TuyenXem`, `ViecTd`, `BuocTd`, `buocHienTai`, `demBuoc`, theo dõi, đích); ghép `web/src/nhiemVuHud.ts`, `web/src/nhiemVu.ts`. Khung góc màn `web/src/ui/nhiemVuKhung.ts` + `nhiemVu.css`; bản đồ / dấu / mũi tên `nhiemVuMapIcons.ts`, `nhiemVuCanh.ts`, `nhiemVuNet.ts` — giữ nguyên.
- Đặc tả đã chốt: `design/docs/screen_specs.md` mục "Nhiệm vụ — …" (dòng 1603), `design/CHANGELOG.md` mục 2026-12-02.1.
- Kế hoạch bối cảnh: `docs/tasks/2026-12-02-tuyen-nhiem-vu-hsk.md` (V-281).
