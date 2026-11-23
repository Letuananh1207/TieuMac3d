# Phiếu: Trò từ vựng 2D Cung Ngọc — thẻ kết quả ván, phản hồi đúng / sai, hỏi rời ván, "Đang biên soạn"
- Trạng thái: chờ thiết kế
- Đợi bởi: kế hoạch `docs/tasks/2026-11-24-tro-cung-ngoc.md` (K4.3 thẻ kết quả T1; T2–T4 dùng chung) · việc V-262
- Bộ ảnh nền đã chốt: thiết kế **2026-11-24.2** (`design/screens/TroCungNgoc-{cau-ca,dua-ca-ve-hang,mo-ngoc-trai,xau-chuoi-ngoc,chon-man}-ngang.png`)
  — các phần dưới **chưa có** trong 5 ảnh đó.
- Tạm thời trong code (chờ phiếu này): thẻ kết quả dựng bằng **thẻ kết quả bài Đàn cầm** có sẵn (`web/src/ui/danCamHud.ts` `.dc-result`
  — kính sương, nút ngọc "Chơi lại" + nút viền "Chọn màn"), không vẽ mới; đúng / sai chỉ có chuyển động của sprite đã cắt (cá lên phao,
  cá sai bơi đi); × giữa ván thoát ngay không hỏi.

## Dán vào canvas
```text
PHIẾU: Trò từ vựng 2D — Cung Ngọc Đáy Biển (V-262) — phần còn thiếu sau bộ ảnh 2026-11-24.2

Màn: lớp phủ trên màn chơi 2D đáy biển (đã chốt 2026-11-24.2: nền đáy biển, ô đề mây son–kem giữa trên, mạng 3 biểu tượng trên trái,
ô điểm tròn + nút son × trên phải). Chỉ cần NGANG 844×390 (màn trò khoá ngang — R-TRO-9). Phong cách giữ đúng bộ 2026-11-24.2
(hoạt hình mềm, màu phấn, viền mây son–kem); chữ do code (không vẽ chữ Hán vào ảnh).

1. Thẻ KẾT QUẢ VÁN — mở khi hết câu hoặc hết mạng; đóng khi bấm nút.
   Trạng thái phải vẽ: (a) thắng 3 sao · (b) thắng 1 sao (2 sao giống, đổi số sao) · (c) thua (hết mồi / hết ngọc hộ mệnh, 0 sao) ·
   (d) thắng nhưng không có sao mới (chơi lại) · (e) thắng khi hôm nay trò đã đủ thưởng.
   Nội dung: tên trò + "Màn n"; 3 sao lớn (sao mới rơi vào lần lượt); số đúng "8 / 10"; dòng thưởng "+n Văn tiền" (đồng xu ví) hoặc
   "Hôm nay trò chơi đã đủ thưởng"; danh sách TỪ SAI của ván (0–10 dòng: chữ Hán · pinyin · nghĩa — dài thì cuộn); nút:
   thắng → "Màn sau" (chính) · "Chơi lại" · "Chọn màn"; thua → "Chơi lại" (chính) · "Chọn màn".
2. PHẢN HỒI ĐÚNG / SAI trong ván (rất ngắn, ≤ 0,6 s, không che vật chơi): đúng → lấp lánh + "+1" ở ô điểm; sai → mạng mất (biểu tượng
   chuyển xám có hiệu ứng), vật sai rung / mờ. Vẽ 1 khung "đang đúng" + 1 khung "vừa sai" trên mẫu Câu cá.
3. HỎI RỜI VÁN — bấm × giữa ván: "Rời ván? Ván này không được tính." nút "Ở lại" (chính) · "Rời ván". (Có thể dùng hộp xác nhận có sẵn
   của dự án nếu hợp — thiết kế quyết.)
4. "ĐANG BIÊN SOẠN" — trò / cấp chưa có dữ liệu (vd. trò Mò Ngọc Trai khi chưa có âm HSK 4): trạng thái của nút vào trò ở cột phải
   (nút tròn trắng + nhãn viên thuốc, mờ) và một màn chọn màn rỗng có lời "Đang biên soạn — sắp có".
5. (tuỳ) MÀN BẮT ĐẦU VÁN: đếm 3-2-1 hoặc thẻ "Màn n · Câu cá — chạm cá mang chữ đúng nghĩa" trước câu 1.

Luật phải theo (nguyên văn rút gọn — sổ docs/testing/quy_tac/TRO.md):
- R-TRO-4: hết câu còn mạng → sao = số mạng còn lại (không sai = 3, sai 1 = 2, sai 2 = 1); mất cả 3 mạng → thua, 0 sao, không mở màn sau;
  rời giữa ván → không lưu, không thưởng.
- R-TRO-7: mỗi sao mới của một màn +1 Văn tiền, trong trần trò chơi 60 / ngày; đủ trần → "Hôm nay trò chơi đã đủ thưởng" (sao vẫn ghi).
- R-TRO-3: qua màn n (≥ 1 sao) → mở màn n + 1; chơi lại giữ sao cao nhất.
- R-HUD-4: chữ trang trí chỉ tiếng Việt; chữ Hán chỉ ở nội dung học (danh sách từ sai được).
- R-TIEN-5: tiền chạy hiệu ứng xu to khi về cảnh (thẻ chỉ ghi dòng "+n Văn tiền").

Chuỗi mới: "Màn {n}", "{đúng} / {tổng}", "+{n} Văn tiền", "Hôm nay trò chơi đã đủ thưởng" (có sẵn), "Từ sai", "Màn sau", "Chơi lại" (có
sẵn ở Đàn cầm), "Chọn màn", "Hết mồi câu", "Hết ngọc hộ mệnh", "Rời ván?", "Ván này không được tính.", "Ở lại", "Rời ván",
"Đang biên soạn", "Sắp có".

Dùng lại được: nút son × + ô điểm + khung mây đề (bộ 2026-11-24.2); đồng xu ví (R-TIEN-5); thẻ kết quả bài Đàn cầm
(design/docs/components.md "Tấm chọn đàn … thẻ kết quả bài" `DanCam-*`) làm gợi ý bố cục; nút tròn trắng + nhãn viên thuốc (nút Cửa hàng ở nhà).

App đang có: màn chọn màn + màn Câu cá dựng theo ảnh mẫu (web/src/ui/tro/), thẻ kết quả tạm = thẻ kết quả bài Đàn cầm (.dc-result).
Lưu: design/screens/TroCungNgoc-ket-qua-{3-sao,1-sao,thua,khong-sao-moi,du-thuong}-ngang.png, TroCungNgoc-{dung-sai,roi-van,bien-soan}-ngang.png.
```
