# Dáng đi tuần + cách gõ mõ của người tuần canh (V-302)

Tham khảo cho Lão Canh (`go-mo`, R-NPC-7 / R-NPC-8). Người dùng 2026-12-03: "dáng đi và cử chỉ gõ chưa tự nhiên, đi quá
nhanh". Trạng thái: **đã áp** (V-302 — `web/src/player/goMoDi.ts`, tính cách `tuan-canh` trong `dongTac.ts`).

## 1. Dáng đi người già (số đo dáng đi ngoài đời)

| Thông số | Người lớn khoẻ | Người già 70–85, đi thong thả | Nguồn / ghi chú |
|---|---|---|---|
| Tốc độ | 1,2–1,4 m/s | 0,9–1,3 (khoẻ) · **0,6–0,9** (yếu / đi dạo chậm) | Hollman 2011 (Gait & Posture, ≥ 70 tuổi); tổng quan 70–79 tuổi ≈ 0,9–1,3 m/s |
| Nhịp bước | 105–120 bước/phút | **85–105** bước/phút khi đi chậm | nhịp ít giảm theo tuổi; tốc độ giảm chủ yếu do **sải ngắn** |
| Sải (một bước) / chiều dài chân | ≈ 0,8 | **≈ 0,55–0,65** | bước ngắn, hai chân chạm đất lâu hơn (đỡ kép 25–30 % chu kỳ) |
| Đùi vung (hông, trước – sau) | ±20–25° | **±15–18°** | ít duỗi hông ra sau |
| Gối | duỗi gần thẳng lúc chạm đất | **chùng 10–15° cả lúc trụ**, co 45–50° lúc đưa chân | chân nhấc thấp, bàn chân gần như phẳng (ít đá gót) |
| Thân | thẳng, nhún 4–5 cm | **còng 10–15°**, đầu đưa ra trước, nhún **2–3 cm** | thân "trôi" đều, ít nảy |
| Hông lắc ngang | 4–6° | 3–5°, dồn sang chân trụ | thăng bằng rộng chân hơn |
| Vung tay | ±15–20° | **±5–10°**, khuỷu gập sẵn | người cầm đồ gần như không vung tay cầm |

## 2. Người tuần canh (打更人 / 更夫) đi và gõ thế nào

Mô tả theo phong tục và cách phim cổ trang thường dựng (chỉ mô tả bằng lời, không chép hình):

- **Đi**: chậm, đều, như đếm bước — đi suốt đêm nên không vội; hơi còng, đầu hơi ngẩng như dỏng tai / rao; mắt nhìn đường
  phía trước. Thường đi **hai người** (một gõ mõ, một gõ chiêng) — trấn ta chỉ một ông nên ông cầm mõ.
- **Đồ cầm**: **mõ tre / mõ gỗ (梆子)** — ống tre / gỗ khoét khe, tay **cầm ngang trước bụng – ngực**, khe ngửa lên; tay kia
  cầm **dùi gỗ** ngắn. Chiêng (锣) thì xách dây, gõ bằng dùi bọc vải — không dùng ở đây.
- **Cách gõ**: tay cầm mõ **giữ yên** (đưa mõ lên đón chút ít), tay dùi **gõ bằng cổ tay + cẳng tay**, không vung cả cánh
  tay; dùi nhấc 15–25 cm, gõ dứt khoát, nảy lên một chút rồi dừng ngay trên mõ.
- **Nhịp gõ theo canh** (lối dân gian hay kể): canh một "một chậm một nhanh" (cốc — cốc), canh ba "một chậm hai nhanh"…;
  khi đi tuần giữa các lần rao thường gõ **cặp "cốc — cốc"** rồi nghỉ vài bước. Lúc gõ người hơi **khựng bước** (bước ngắn
  lại, chậm nửa nhịp) rồi đi tiếp.
- **Rao**: dừng lại, ngẩng mặt, gõ đủ số tiếng của canh rồi rao (R-NPC-8 — dừng 12 s đầu giờ).

## 3. Dịch sang Lão Canh (chibi: chân hông → cổ chân 0,32 m)

Chân chibi chỉ bằng ≈ 0,38 chân người thật: lấy đúng tỉ lệ sải người già (0,6 × chân) thì bước 0,19 m, ở 0,7 m/s phải đạp
3,7 bước/s — lại "lật đật". Nên giữ **nhịp gần người thật** và cho sải dài hơn tỉ lệ (váy áo dài che bớt đùi):

| Thông số | V-292 (trước) | V-302 (sau) |
|---|---|---|
| Tốc độ đi tuần (`scene.json` `speed`) | 1,1 m/s | **0,68 m/s** |
| Nhịp bước | 2,9 bước/s (174/phút) | **≈ 1,8 bước/s (≈ 108/phút)** |
| Một bước (hình học: 2 · chân · sin(đùi)) ≈ quãng đi mỗi bước | 0,38 m | **≈ 0,38 m** (sai ≤ 10 % — không trượt chân) |
| Lưng còng / đầu ngẩng bù | 0,18 rad, đổ người 0,07 | **0,3 rad** còng, cổ + đầu ngẩng bù (mắt nhìn trước) |
| Gối chùng lúc trụ | 0 | **0,18 rad** (hạ thân tương ứng) |
| Nhún | 0,03 m | **0,012 m** |
| Hông lắc / xoay | 0,05 / 0,08 rad | **0,06 / 0,05** rad |
| Tay mõ | vung ngược pha chân | **giữ mõ trước bụng** suốt lúc đi, đưa lên đón khi gõ |
| Tay dùi | đung đưa, cú gõ cả cánh tay mỗi 4 bước | **cặp "cốc — cốc" mỗi 6 bước** (≈ 3,3 s): cổ tay 0,6 rad + cẳng tay 0,3 rad (vai yên), bổ xuống trong ≈ 0,07 s, tiếng thứ hai sau ≈ 0,33 s; đầu dùi chạm mõ cạnh tay mõ (dò bằng số đo đỉnh lưới: cách mõ ≈ 1,5 cm lúc chạm, ≥ 10 cm lúc nhấc, dùi / tay / mõ không lọt vào thân) |
| Khựng khi gõ | không | **chậm còn ≈ 60 %** quanh cặp tiếng (≈ 1 s), nhanh hơn ≈ 13 % giữa hai cặp — trung bình đúng tốc độ, vẫn đúng chỗ theo giờ |
| Gõ đầu giờ (R-NPC-8) | cánh tay giơ cao | **cùng động tác tay** của lúc đi (cổ tay + cẳng tay), đầu ngẩng |

Nguồn: Hollman J. H. và cs., "Normative spatiotemporal gait parameters in older adults", *Gait & Posture* 2011
(pubmed 21531139); tổng quan tốc độ đi người 70–79 tuổi (PMC3104090); Bronx aging study (PMC2955162); phong tục 打更 /
更夫 (bài báo phổ thông về "三更半夜", toutiao 7492568273012295699).
