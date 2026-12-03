# Phiếu: Trò từ vựng 2D Cung Ngọc — thẻ kết quả ván, phản hồi đúng / sai, hỏi rời ván, "Đang biên soạn"
- Trạng thái: đã áp (2026-12-02.2)
- Đã vẽ: 2026-12-02.2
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

## Bổ sung V-263 (2026-11-24) — phần tử mới cần vẽ
Code đã dựng tạm (V-263, luật R-TRO-12…15 ở `docs/testing/quy_tac/TRO.md`) trên thẻ `.dc-result` đang mượn và khung tròn ô điểm;
ảnh tạm: `docs/tasks/anh/V263-ket-qua.jpg`. Nhờ thiết kế vẽ hình cuối cho các phần tử dưới (giữ nhịp / con số — chỉ đổi hình):

```text
BỔ SUNG PHIẾU (V-263): thẻ kết quả + HUD trò Cung Ngọc — phần tử mới (ngang 844×390, phong cách bộ 2026-11-24.2)

1. Chữ "Hoàn thành!" — tiêu đề thẻ khi thắng (trên hàng sao). Thua giữ chữ thua có sẵn ("Hết mồi câu" / "Hết ngọc hộ mệnh").
2. SAO BẬT — 3 sao lớn bật lần lượt ở 120 / 250 / 380 ms (mỗi sao 420 ms: phóng 0,2 → 1,25 → 1, xoay −25° → 8° → 0°); sao chưa
   đạt xám. Vẽ: sao đạt + sao chưa đạt (cỡ trên thẻ) — có thể dùng lại sao của màn chọn màn phóng to.
3. PHÁO GIẤY — 26 mảnh giấy chữ nhật (5×7 / 7×11), 5 màu, rơi từ đỉnh màn khi thắng (1,3–1,84 s). Thiết kế chọn 5 màu (đang tạm:
   vàng gold, ngọc lục jade, son lacquer, vàng notice-trail, chàm book-indigo-light) hoặc đổi sang cánh hoa / bong bóng hợp đáy biển.
4. DANH SÁCH TỪ CỦA VÁN — khung cuộn trong thẻ, tiêu đề "Từ trong ván"; mỗi dòng: chữ Hán · pinyin · nghĩa ngắn · loa (từ có âm,
   chạm nghe); từ sai có nhãn "sai" (viên son) + chữ Hán màu son. Thắng: mọi từ (10 dòng, Xâu ngọc 3); thua: các từ tới câu thua.
5. Ô "ĐÁP ÁN CÂU VỪA RỒI" — chỉ khi thua, trên danh sách từ: nhãn "Đáp án câu vừa rồi" + chữ Hán (Xâu ngọc: cả câu) + dòng
   "pinyin · nghĩa". Đang tạm: ô nền son nhạt viền son.
6. NÚT NHẠC / TIẾNG — hai nút tròn ngay dưới nút son × (mọi màn trò, cả màn chọn màn): hình nốt nhạc / loa; trạng thái bật và tắt
   (tắt đang tạm: khung xám + gạch chéo son). Đang tạm dùng khung tròn ô điểm thu nhỏ (đường kính ~36).
7. PHẢN HỒI ĐÚNG / SAI (bổ sung mục 2 phiếu gốc) — viền ô đề xanh (đúng) / đỏ (sai) mờ dần 0,6 s; viên chữ dưới ô đề
   "Chính xác! <pinyin> · <nghĩa>" (xanh) / "Chưa đúng, thử lại nhé!" (son), hiện 1,3 s.

Chuỗi mới: "Hoàn thành!", "Từ trong ván", "sai", "Đáp án câu vừa rồi", "Chính xác! {pinyin} · {nghĩa}", "Chưa đúng, thử lại nhé!",
"Nhạc", "Tiếng".
Lưu thêm: design/screens/TroCungNgoc-ket-qua-thang-phao-ngang.png, TroCungNgoc-ket-qua-thua-dap-an-ngang.png,
TroCungNgoc-nut-nhac-tieng.png (bật / tắt).
```
