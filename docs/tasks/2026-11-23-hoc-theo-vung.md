# Học theo vùng: trấn = bộ thủ, mỗi vùng một cấp HSK 3.0 (V-261)
- Yêu cầu (người dùng 2026-11-23): "bây giờ tôi định hướng như sau : Khởi nguyên trấn -> học bộ thủ · Thung trúc gió hát -> HSK 1 - 2 ·
  Chợ đêm đèn hoa -> HSK 3 · Cung ngọc đáy biển -> HSK4". Bổ sung cùng ngày: **Rừng Nấm Tiên → HSK 5 · Đỉnh Hạc Bay → HSK 6 · Thành Cát
  Ngủ Quên → HSK 7–9**.
- Đã hỏi, người dùng trả lời: (1) trấn dạy **đủ 214 bộ thủ** — khoá ở Học Đường, Mặc Ông, theo buổi + kiểm tra như lớp HSK hiện có;
  (2) "**Các map sẽ chỉ là nơi có các trò chơi quay quanh từ vựng của cấp độ đó**" — không dựng lớp ở vùng; (3) chuẩn **HSK 3.0 (2021)** —
  soát lại 304 từ HSK 2.0 hiện có, thêm các cấp sau; (4) **không khoá gì** (không khoá vùng, không khoá khoá học theo thứ tự).
- Loại: đổi trục sản phẩm (dữ liệu + sửa hành vi + thêm tính năng + giao diện) · Cỡ: **rất lớn** (7 giai đoạn, làm dần nhiều mốc) ·
  Trạng thái: **đang làm** — người dùng duyệt 2026-11-23 (quyết định cuối file); làm trước E + A (cấp 1–4), B soạn phiếu.

## Bản đồ 7 nơi ↔ nội dung

| Nơi | Mã cảnh | Nội dung | Cảnh hiện có | Trò chơi từ vựng hiện có |
|---|---|---|---|---|
| Khởi Nguyên Trấn | `scene` | **214 bộ thủ** (khoá ở Học Đường) | xong (Học Đường V-229/V-259) | không (Cờ caro không phải từ vựng) |
| Thung Trúc Gió Hát | `rung-truc` | HSK 3.0 cấp 1–2 (**1 272 từ**) | xong | không (hái măng, đàn cầm — không dính từ) |
| Chợ Đêm Đèn Hoa | `giang-nam` | HSK 3 (**973 từ**) | xong (V-108) | không |
| Cung Ngọc Đáy Biển | `bong-lai` | HSK 4 (**1 000 từ**) | xong (V-110) — **chưa vật nào gắn từ** | không |
| Rừng Nấm Tiên | `tu-cam-thanh` | HSK 5 (**1 071 từ**) | xong (`2026-11-18-rung-nam-tien`) | không |
| Đỉnh Hạc Bay | `truong-thanh` | HSK 6 (**1 140 từ**) | xong (`2026-11-18-dinh-hac-bay`) | không |
| Thành Cát Ngủ Quên | `to-lua` | HSK 7–9 (**5 636 từ**) | xong (V-112, không NPC / bàn) | không |

Số từ theo bảng chuẩn GF0025-2021 (cộng dồn 500 · 1 272 · 2 245 · 3 245 · 4 316 · 5 456 · **11 092**); phải đối chiếu lại với tệp nguồn ở A0.
Mọi vùng đã có cảnh → **trò chơi là phần mới hoàn toàn**: V-206 đã gỡ hết trò dính từ (Đấu chữ, Lưu Thương, Măng chữ — code còn trong git).

## Mâu thuẫn với quyết định trước (ghi lại, việc này thay thế)
1. **2026-11-17 (V-80, R-TU-1, R-TU-5, bộ nhớ "Mục tiêu: học từ vựng")**: "học từ vựng, không học bộ thủ / Hán tự"; dữ liệu 50 bộ thủ
   (`zones/radicals.ts`, màn `radical_screen.dart`) đã xoá ở commit `9c115faa`; tiến độ bộ thủ cũ `hanh-trinh.bo-thu` cất không đọc.
   → Nay bộ thủ **quay lại** làm nội dung riêng của trấn (từ vựng vẫn là trục chính ở vùng). Sửa R-TU-1, R-TU-5 + cập nhật bộ nhớ.
2. **2026-11-22 (V-206, R-VUNG-1, R-LOP-1)**: "chỉ 2 nguồn học: lớp chính + từ gắn vật", mọi trò đố từ ở map **bỏ**.
   → Nay vùng có **trò chơi xoay quanh từ của cấp** = nguồn thứ ba (luyện, và có thể gặp từ mới — điểm quyết 1). Sửa R-VUNG-1, R-LOP-1.
3. **R-LOP-2 / R-LOP-5**: HSK n+1 mở khi có chứng chỉ HSK n; "HSK 3–6 Đang biên soạn" → bỏ khoá (câu trả lời 4); cấp có dữ liệu thì mở.
4. **R-TU-1 nguồn HSK 2.0 304 từ, 50 bài** (`bai.ts` 1–25 / 26–50, `KHOA_PHAM_VI`, `course.dart` `courseRanges`) → HSK 3.0: cấp 1–2 thành
   1 272 từ, giáo trình bài, buổi giảng, âm giảng phải dựng lại.

## Ngân sách dữ liệu (app offline — mọi thứ đóng gói)

Đo từ bản hiện có: dòng từ ≈ 130 B (`hsk1.ts` 19,7 KB / 150 từ) · âm từ + câu ≈ 13,6 KB / từ (662 tệp 4,5 MB, CosyVoice) · âm giảng
tiếng Việt ≈ 180 KB / buổi (`design/am/giang/` 9,1 MB / 50 buổi) · CosyVoice CPU ≈ 13–14 s / tệp. App hiện `app/assets/scene` ≈ 40 MB.

| Cấp | Từ | Chữ dữ liệu | Âm từ + câu | Âm chỉ từ | Giờ máy TTS (từ + câu) | Âm giảng nếu dạy ở lớp (6 từ / buổi) |
|---|---|---|---|---|---|---|
| Bộ thủ | 214 bộ | ~30 KB | ~3 MB (tên bộ + chữ ví dụ) | — | ~1,5 giờ | 36 buổi ≈ 6,5 MB |
| 1–2 | 1 272 | ~165 KB | ~17 MB | ~9 MB | ~9,5 giờ | 212 buổi ≈ 38 MB |
| 3 | 973 | ~125 KB | ~13 MB | ~7 MB | ~7 giờ | 162 buổi ≈ 29 MB |
| 4 | 1 000 | ~130 KB | ~14 MB | ~7 MB | ~7,5 giờ | 167 buổi ≈ 30 MB |
| 5 | 1 071 | ~140 KB | ~15 MB | ~7 MB | ~8 giờ | — |
| 6 | 1 140 | ~150 KB | ~16 MB | ~8 MB | ~8,5 giờ | — |
| 7–9 | 5 636 | ~730 KB | ~77 MB | ~38 MB | ~42 giờ | — |
| **Tổng** | 11 092 | **~1,5 MB** | **~150 MB** | ~76 MB | **~83 giờ** | (cấp 1–4: ~100 MB) |

- Chữ: tách **một tệp mỗi cấp**, nạp theo cấp khi cần (`import()` động — vùng / Sổ từ / lớp), không dồn vào gói đầu.
- Font chữ Hán (`fonts:han`, `fonts:app`) đã cắt theo dải, tự lớn theo chữ dùng: ~3 000 chữ HSK + dạng bộ thủ (khối Kangxi U+2F00…,
  bộ biến thể U+2E80…) → ước +1–1,5 MB mỗi bên (web + Flutter). Kiểm Noto Serif SC có đủ glyph bộ thủ biến thể (⺅ ⺡ ⻊…); thiếu → hiện dạng
  chữ thường (亻 氵 ⻊ có mã thường) — ghi ở B1.
- Hình Gemini từng từ (R-TU-1, R-VAT-3): chỉ lô đang có (HSK 2.0); cấp mới **không vẽ hình** (thẻ dùng ảnh chụp vật / không hình — luật có sẵn).
- Âm giảng là chỗ nặng nhất → quyết định 1 + 2. Nén âm: thử MP3 24 kbps mono / Opus (ước giảm ~40–50 %) — đo trước, nghe lại mẫu.

## Giai đoạn

### E — Bỏ khoá cấp (cỡ **nhỏ**, làm ngay, không phụ thuộc)
- [x] E1. Sổ: R-LOP-2 (mọi cấp có dữ liệu đều mở, đăng ký cấp nào cũng được, bỏ "mở khi có chứng chỉ"), R-LOP-5 (chứng chỉ không còn mở cấp
  sau), R-LOP-4 ("thi vượt cấp" → còn cần không: thành "Thi ngay" — làm bài kiểm tra không cần học đủ buổi; đề xuất giữ dưới tên này).
- [x] E2. Code: `zones/lopHoc.ts` (`capMo`, trạng thái `khoa` bỏ) ↔ `app/lib/journey/course.dart`, `zones/lopHocThoai.ts`, `ui/lopHocPanel.ts`
  (ô cấp không còn khoá — chỉ bỏ trạng thái, không giao diện mới), test hai phía. Kiểm `browserStore.ts` ví thử. Vùng: không có khoá (đã bỏ
  `2026-11-13-bo-khoa-vung`) — chỉ soát lại R-HANH-6 không còn chữ "sắp mở" cho 6 vùng.
- E xong (2026-11-23): R-LOP-2/4/5/9 sửa; trạng thái `khoa` + lý do `khoa` bỏ hai phía; "Thi vượt cấp" → "Thi ngay" (cầu nối giữ `vuot`);
  ô thưởng "Mở HSK n+1" bỏ (chờ phiếu `lop-hoc-bo-thu` mục 7). R-HANH-6: 6 vùng đều có cảnh → `journeyMap.ts` cho `mo`, không "sắp mở" — không sửa.
  Phiếu B: `docs/phieu_thiet_ke/2026-11-23-lop-hoc-bo-thu.md`.

### A — Dữ liệu HSK 3.0 (cỡ **lớn**, chia theo cấp; A0–A2 trước, A3/A4 sau, A5–A7 làm dần)
- [x] A0. **Nguồn danh sách**: bảng chuẩn 《国际中文教育中文水平等级标准》 GF0025-2021 (văn bản nhà nước, danh sách từ là dữ kiện). Lấy **một lần**
  bản số hoá mở (ứng viên: kho GitHub `drkameleon/complete-hsk-vocabulary`, `ivankra/hsk30` — **kiểm giấy phép từng kho trước khi chép**,
  ghi `LICENSES.md`), lưu tệp gốc vào repo (vd. `data/hsk30/hsk30.tsv`: chữ, pinyin, cấp, loại từ), app không bao giờ tải mạng. Chỉ lấy
  **chữ + pinyin + cấp**; nghĩa Việt + câu ví dụ **tự soạn** (không chép từ điển; CC-CEDICT CC BY-SA chỉ để đối chiếu pinyin, không chép
  nghĩa). Đối chiếu số từ mỗi cấp với bảng trên; lệch → báo.
- [x] A1. **Soát 304 từ cũ** (script so `hsk1.ts`/`hsk2.ts`/`tuNgoai.ts` với A0): mỗi từ → cấp 3.0 mới; từ cũ rơi lên cấp 3+ giữ dữ liệu, đổi
  cấp; từ cũ không có trong 3.0 → liệt kê (giữ ở "Quanh ta" hoặc bỏ — báo người dùng); pinyin lệch → theo 3.0. `tuNgoai.ts` (28 từ Quanh ta)
  từ nào thành HSK → chuyển cấp, khỏi trùng.
- [x] A2. **Mã từ** (`tu.ts` `id = han` — hiện dùng chữ làm mã, tên tệp âm = mã điểm chữ): HSK 3.0 có chữ đa âm / trùng mặt chữ khác cấp
  (长 cháng/zhǎng, 行 xíng/háng, 得 de/dé…) → mã thêm hậu tố khi trùng (`长`, `长#zhang`), mã cũ giữ nguyên để tiến độ (`tu-vat.state`,
  `tu-vung.da-hoc`) không mất. R-TU-4 kiểm trùng mã.
- [x] A3. **Cấp 1–2 (1 272 từ)**: soạn nghĩa Việt + câu ví dụ (câu chỉ dùng từ ≤ cấp đó, máy kiểm), tách `zones/sach/hsk30-1.ts`, `-2.ts`
  (thay `hsk1.ts`/`hsk2.ts`); `npm run tu:check` mở rộng (từ ngoài cấp trong câu ví dụ → cảnh báo). Người dùng duyệt **mẫu** (vd. 50 từ / cấp),
  không đọc hết.
- [ ] A4. Âm cấp 1–2 (`am-tu.sh` — thêm `--cap n` chạy theo cấp, tiếp tục được khi dừng giữa chừng; giữ tệp đã duyệt của 304 từ cũ), máy chấm
  `am_cham.py`, người dùng nghe mẫu đáng ngờ (`nghe-kiem.tsv`). `npm run am` chép theo cấp.
- [ ] A5. Cấp 3 + cấp 4 (như A3–A4). · [ ] A6. Cấp 5 + cấp 6. · [ ] A7. Cấp 7–9 (5 636 từ — mốc riêng, sau khi đo cỡ app thật).
- **Đã làm (2026-11-23, nhánh `viec/hsk30-du-lieu`)**: A0 nguồn ivankra/hsk30 (MIT) → `data/hsk30/hsk30.tsv` + `LICENSES.md`, số từ
  khớp bảng (500 · 772 · 973 · 1 000 …). A1: 292 từ cũ giữ mã + dữ liệu (pinyin cũ giữ khi chỉ khác cách ghi biến điệu / thanh nhẹ:
  不客气 bú kèqi, 学生 xuésheng, 一点儿 yìdiǎnr, 一起 yìqǐ, 谁 shéi); 16 từ giáo trình cũ lên cấp 3–4 (后面 苹果 前面 些 咖啡 开始 每 跑步 妻子
  跳舞 西瓜 希望 游泳 丈夫…) + 5 từ Quanh ta cấp 3–4 (牛 石头 桥 玉米 松树) nạp sẵn ở `sach/napSan.ts`; 6 từ Quanh ta cấp 1–2 (鸡 树 花 灯 山
  酒) sang sổ HSK; **12 từ cũ chờ quyết** (`NGOAI_30`, giữ cấp 2): 宾馆 (3.0 cấp 5), 铅笔 (cấp 6), 打篮球 第一 服务员 面条 虽然…但是 踢足球 玩
  羊肉 一下 因为…所以 (không có trong 3.0 — 3.0 có 篮球 / 第 / 员 / 面 / 虽然 / 但是 / 足球 / 玩儿 / 一下儿 / 因为 / 所以 riêng). A2: hậu tố
  mã (R-TU-4), tệp âm `_<hậu tố>`. A3 + phần dữ liệu A5: `sach/hsk30-{1,2,3,4}.ts` (2 942 từ mới soạn theo 18 lô, máy kiểm từng lô);
  cấp 3–4 `import()` động (`napCap`, nạp nền 3 s sau khi cảnh chạy). Mẫu duyệt 50 từ / cấp: `data/hsk30/mau-duyet.tsv`. Còn: âm
  (A4) — `npm run tu:am-list -- --chua-am [--cap n] --ra <tệp>` (2 942 từ × từ + câu); giáo trình bài / buổi giảng 3.0 chưa dựng
  (lớp vẫn chạy 50 bài cũ); ~30 câu ví dụ cũ có chữ vượt cấp mới (cảnh báo `tu:check -v`, đã có âm — đổi câu phải thu lại).
- File: `web/src/zones/sach/*`, `web/src/zones/tuVung/{tu,bai,kiem,am}.ts`, `web/scripts/check-tu.mjs`, `.claude/skills/tai-nguyen/scripts/am-tu.sh`,
  `app/lib/journey/journey.dart` (`tuVungWordCount = 304` → theo cấp), `app/lib/lesson/am_tu.dart`, `hinh_tu.dart`. Luật R-TU-1, R-TU-4, R-AM-5.

### B — Khoá 214 bộ thủ ở Học Đường (cỡ **lớn**)
- [x] B1. **Dữ liệu** `web/src/zones/boThu/` (mới, thuần): 214 bộ Khang Hi — mã ASCII theo Hán Việt (trùng mã cũ của 50 bộ `radicals.ts` để
  đọc lại được tiến độ `hanh-trinh.bo-thu` — quyết 4), dạng gốc + **biến thể** (氵 扌 亻 忄 讠 钅 饣 纟 门 马…, giản thể như R-TU-1), số nét,
  tên Hán Việt, nghĩa Việt, tên gọi Trung (vd. 三点水 sān diǎn shuǐ — để đọc), **2–3 chữ ví dụ lấy từ từ HSK 1–2** (nối sang từ vựng). Nguồn
  danh sách 214: khối Unicode Kangxi Radicals / Unihan (giấy phép Unicode, cho dùng); Hán Việt + nghĩa tự soạn. Dải "Từ hình đến chữ" (SVG
  của 50 bộ cũ trong git `9c115faa^:web/src/zones/radicals.ts`) — dùng lại cho bộ tượng hình nếu thiết kế cần.
- [x] B2. **Giáo trình**: 214 bộ chia **~36 buổi × 6 bộ** theo **độ thường gặp** (bộ hay gặp trước, gom theo nghĩa: người, nước, cây, tay…),
  không theo số nét; bài kiểm tra 30 câu. Dạng câu (R-TU-2 thêm dạng bộ thủ): bộ → nghĩa · bộ → tên Hán Việt · nghĩa → bộ · "Chữ 河 có bộ
  nào?" · nghe tên bộ → bộ. Vào thi: như R-LOP-4.
- [x] B3. **Luật + lưu**: khoá học `bo-thu` thêm vào `zones/lopHoc.ts` ↔ `course.dart` (khoá không phải "cấp HSK": cần kiểu khoá chung —
  `KhoaId = 'bo-thu' | 'hsk-n'`), lưu `lop-hoc.*` (thêm khoá, giữ dạng cũ), chứng chỉ "Chứng chỉ Bộ thủ" (+50, R-TIEN-2, đồ trang trí như
  `chung-chi-n` — R-NHA-4), cầu nối `getCourse`/`courseAct` thêm mã khoá (`docs/bridge.md` trước).
- [x] B4. **Buổi giảng bộ thủ** (R-LOP-8, bảng đen 3D): kịch bản `zones/lopHocGiang.ts` thêm dạng bộ thủ (viết bộ to + biến thể + nghĩa +
  chữ ví dụ), âm giảng Việt (`npm run am:giang` thêm `--khoa bo-thu`, Azure như hiện có) + âm Trung tên bộ / chữ ví dụ (TTS như A4).
- [x] B5. **Giao diện**: chọn khoá (ô "Bộ thủ" cạnh các cấp HSK), lộ trình 36 buổi, bố cục bảng đen cho bộ thủ, chứng chỉ Bộ thủ →
  **chờ thiết kế** (phiếu 1 dưới). Logic + dữ liệu làm trước được; màn tạm không dựng.
- B xong (2026-11-24, nhánh `viec/khoa-bo-thu`, thiết kế 2026-11-24.1): `web/src/zones/boThu/` (214 bộ theo khối Unicode Kangxi Radicals — Hán Việt, nghĩa,
  tên gọi, chữ ví dụ tự soạn; mã trùng 50 bộ cũ) · 36 buổi `bo-01…bo-36` (chép ở Dart `app/lib/journey/bo_thu.dart`) · 5 dạng câu bộ thủ · khoá mã 0
  (HSK 7–9 mã 7) hai phía, `hanh-trinh.bo-thu` đọc lại (buổi đủ bộ cũ = đã học) · chứng chỉ `chung-chi-0` · buổi giảng + bảng đen bộ · màn lớp cột 8 ô.
  **Chưa có âm**: âm giảng Việt 1 560 câu (`npm run am:giang -- --cap 0 --liet-ke`) + âm Trung tên gọi 214 bộ + chữ ví dụ → buổi Bộ thủ đọc thầm.
  Luật đổi (chờ chép online): R-LOP-2/3/4/5/6/8, R-TU-2/5, R-AM-6, R-NHA-4, R-TIEN-2, R-TUI-1. Chờ thử máy.

### C — Lớp ở trấn: bộ thủ, còn HSK đi đâu (cỡ **vừa–lớn**, **cần quyết định 1**)
Câu trả lời 2 chỉ nói vùng không có lớp. Ba phương án:
- **C-a (đề xuất)**: Học Đường dạy **Bộ thủ + HSK 1–2** (khoá học đủ: buổi giảng, kiểm tra, chứng chỉ — dựng lại theo 3.0: ~212 buổi) ;
  từ **HSK 3 trở lên học qua trò chơi ở vùng** (trò đưa từ mới ra trước — thẻ từ, nghe, nhặt vào Sổ từ — rồi luyện) + có **bài kiểm tra cấp
  + chứng chỉ** làm ở Học Đường (không buổi giảng). Lý do: âm giảng 11 092 từ ≈ 330 MB + ~1 850 buổi — không đóng gói nổi; HSK 1–2 cần thầy
  dẫn nhập, cấp cao hợp học qua ngữ cảnh.
- C-b: Học Đường **chỉ** bộ thủ; mọi cấp HSK (cả 1–2) học qua trò chơi vùng + từ gắn vật; kiểm tra + chứng chỉ ở Học Đường. Nhẹ nhất, nhưng
  bỏ khoá HSK 1–2 + buổi giảng vừa làm (V-231/V-243).
- C-c: Học Đường dạy bộ thủ + **mọi cấp HSK** (buổi giảng đủ) — đúng mô hình cũ, nặng nhất (âm giảng ~330 MB).
- [ ] C1. Theo phương án chọn: sửa `KHOA_PHAM_VI`/`courseRanges` + giáo trình `bai.ts` theo 3.0; **chuyển tiến độ HSK 2.0 → 3.0** (giả định —
  R-LOP-6): từ đã học / đã nhặt giữ theo mã từ; buổi cũ `bai-NN` đổi ra danh sách từ đã học → buổi mới có đủ từ đã học coi như đã học (không
  thưởng lại); chứng chỉ HSK 1 / 2 cũ giữ, ghi kèm "(chuẩn cũ)". Âm giảng sinh lại cho buổi mới.
- [ ] C2. Thoại Mặc Ông (`zones/lopHocThoai.ts`): chọn khoá (Bộ thủ / HSK…) thay "Đăng ký khoá học" một khoá.

### D — Trò chơi từ vựng ở mỗi vùng + từ gắn vật theo cấp (cỡ **rất lớn**, **cần quyết định 3**, mỗi vùng một việc)
- [ ] D0. `/y-tuong trò chơi từ vựng theo vùng` (chỉ trong mảng này, mỗi ý một ảnh Gemini — bộ nhớ "Giữ đúng phạm vi ý tưởng"): mỗi vùng
  1 trò mẫu hợp cảnh, dùng chung lõi câu hỏi `tuVung/cauHoi.ts` (R-TU-2) với bể từ = cấp của vùng. Ý gợi để chấm (chưa chốt):
  Thung Trúc — chuông trúc gió hát (nghe âm → chọn nghĩa), hoặc hồi sinh Đấu chữ / Lưu Thương / măng chữ (git, V-206); Chợ Đêm — **đố đèn lồng**
  (灯谜 — tục chợ đêm Nguyên Tiêu) / sạp mua bán theo từ; Cung Ngọc — mở vỏ sò ghép cặp chữ – nghĩa; Rừng Nấm — hái nấm đúng từ (đồng /
  trái nghĩa); Đỉnh Hạc — thả hạc giấy điền từ vào câu; Thành Cát — khai quật thẻ tre (thành ngữ, câu dài cấp 7–9).
- [ ] D1. Lõi chung thuần `web/src/games/` (bể từ theo cấp, ván, chấm, thưởng `earnGame` — R-TIEN-3 ↔ `wallet.dart`), test vitest; mỗi trò một
  nhóm luật mới + bảng cách chơi `zones/gameGuides.ts` (R-GIAO-2); ghép file riêng ở gốc `web/src/` (như `gamePlay.ts`), `main.ts` vài dòng.
- [ ] D2. Thung Trúc (HSK 1–2) trước — trò mẫu đầu tiên, đo fps (rule 4). · [ ] D3. Chợ Đêm (HSK 3). · [ ] D4. Cung Ngọc (HSK 4).
  · [ ] D5. Rừng Nấm (HSK 5). · [ ] D6. Đỉnh Hạc (HSK 6). · [ ] D7. Thành Cát (HSK 7–9). Mỗi vùng phụ thuộc dữ liệu cấp đó (A3/A5/A6/A7).
- [ ] D8. **Từ gắn vật theo cấp** (R-VAT-1): vật ở vùng mang từ **thuộc cấp của vùng** khi có từ hợp (Chợ Đêm đèn lồng → 灯笼, Cung Ngọc vỏ sò /
  san hô / ngọc trai theo từ HSK 4 có trong danh sách…); vật thường ngày (nước, cửa, nhà) giữ từ cơ bản; "Quanh ta" giữ. Cung Ngọc hiện **không
  có vật gắn được** → bảng nguồn `scene/vatTu.ts` thêm loại vật của cảnh. Bảng loại vật → từ hai phía `zones/tuVat.ts` ↔ `journey/tu_vat.dart`.
- Chỗ đặt trò: dùng vật / khoảng trống có sẵn của cảnh → miễn concept; trò cần **công trình mới** (sân, đài, quầy lớn) → phiếu ảnh concept
  (decisions/0006) trước khi dựng.

### F — Sổ từ + tiến độ theo cấp (cỡ **vừa**, **chờ thiết kế**)
- [ ] F1. Sổ từ (R-VAT-6): tab theo **Bộ thủ · HSK 1 … 6 · 7–9 · Quanh ta** — cấp 7–9 có 5 636 từ: album hai trang lật không nổi → cần lọc theo
  vùng / bài / đã nhặt, tìm nhanh (pinyin / nghĩa). **Chờ thiết kế** (phiếu 2). Dải "n/N" theo cấp; R-VAT-8 thêm nguồn nhặt `tro` (trò chơi
  vùng), `bo` nếu bộ thủ cũng vào sổ.
- [ ] F2. Bản đồ truyền tống / bản đồ vùng ghi cấp mỗi nơi (vd. "HSK 3" dưới tên vùng — chữ Latin, R-HUD-4 ok) + chỉ số tiến độ cấp → **chờ
  thiết kế** (phiếu 3; R-HANH-1, R-BANDO-*).
- [ ] F3. `getProgress` / `journey.dart` đếm theo cấp; Túi đồ ô Sổ từ (R-TUI-1).

## Phạm vi
**Sẽ sửa**
- Dữ liệu: `web/src/zones/sach/` (thay theo 3.0, mỗi cấp một tệp), `web/src/zones/tuVung/{tu,bai,kiem,cauHoi,am}.ts`, mới `web/src/zones/boThu/`,
  `data/hsk30/` (tệp nguồn gốc + `LICENSES.md`), `web/scripts/check-tu.mjs`.
- Lớp: `web/src/zones/{lopHoc,lopHocThi,lopHocThoai,lopHocBuoi,lopHocView,lopHocGiang}.ts`, `web/src/{lopHoc,buoiGiang}.ts`, `ui/{lopHocPanel,lopHocTrang,lopHocHoc,bangDen}.ts`,
  `app/lib/journey/{course,progress_store,wallet,journey}.dart`, `app/lib/scene/course_event.dart`, `web/src/bridge/courseBridge.ts`, `docs/bridge.md`.
- Từ gắn vật / sổ: `web/src/zones/{tuVat,tuVatView,soTuTrang}.ts`, `web/src/scene/vatTu.ts`, `web/src/tuVat.ts`, `ui/{soTuPanel,theTu}.ts`, `app/lib/journey/tu_vat.dart`.
- Trò chơi: `web/src/games/` (mới), file ghép mới ở `web/src/`, `zones/gameGuides.ts`, `zones/walletRules.ts` ↔ `wallet.dart`, đặc tả vùng (`design/scene/<mã>.json`
  — qua `/canh`, `gameTables` / `miniGames`).
- Âm: `.claude/skills/tai-nguyen/scripts/am-tu.sh` (+ `--cap`), `web/scripts/am*.mjs`, `design/am/{tu-vung,giang}/` (sinh), `design/am/mau-nghe.md`.
- Sổ luật (dưới), `CLAUDE.md` (bảng nguồn sự thật thêm `data/hsk30/`), Bản đồ tính năng của `/lead` (thêm dòng bộ thủ + trò vùng), bộ nhớ "Mục tiêu: học từ vựng".

**Cần kiểm tra** — `main.ts` (ghép lớp / trò), `bagPanel.ts` + `zones/tuiDo.ts` (Sổ từ, chứng chỉ), `homeDecor.ts` / `zones/decor.ts` (đồ `chung-chi-*`),
`ui/{hinh,amTu,noiTheo}.ts` + `app/lib/lesson/{am_tu,hinh_tu}.dart` (từ thiếu hình / âm), `scene/cuonSach.ts` (cuộn hiện từ), `browserStore.ts` (R-TIEN-7 ví thử),
`web/scripts/{subset-han,fonts-app}.mjs` (font lớn theo chữ mới), `buoiGiangPreview.ts` (Canvas 3D), `tool/check.dart` `LAYERS` nếu thêm thư mục `web/src/zones/boThu`
(nằm trong `zones/` — không cần lớp mới).

**Không đụng** — cảnh 7 nơi (trừ chỗ đặt trò qua `/canh`), Nông trại, vườn, trang trí, chat, cưỡi hạc, trang phục, giới tính, Cờ caro, đàn cầm, hái măng.

## Luật phải sửa / thêm
- **R-TU-1** nguồn HSK 3.0 cấp 1–9 (mỗi vùng một cấp), bộ thủ là nội dung học riêng của trấn · **R-TU-2** thêm dạng câu bộ thủ, bể nhiễu theo cấp ·
  **R-TU-4** kiểm theo cấp, mã đa âm, câu ví dụ trong phạm vi cấp · **R-TU-5** tiến độ bộ thủ cũ: đọc lại (quyết 4) thay vì cất.
- **R-VUNG-1** ba nguồn: lớp ở trấn (bộ thủ [+ HSK 1–2]) · từ gắn vật · trò chơi vùng theo cấp.
- **R-LOP-1** nguồn học của lớp · **R-LOP-2** nhiều khoá (Bộ thủ, HSK…), bỏ khoá cấp · **R-LOP-3** buổi theo giáo trình 3.0 / bộ thủ ·
  **R-LOP-4** số từ mỗi cấp, "Thi ngay" · **R-LOP-5** chứng chỉ không mở cấp, thêm Chứng chỉ Bộ thủ · **R-LOP-6** chuyển tiến độ 2.0 → 3.0 ·
  **R-LOP-8** buổi giảng bộ thủ.
- **R-HANH-1** mỗi vùng gắn một cấp (bảng trên) · **R-HANH-6** bản đồ ghi cấp · **R-BANDO-*** nếu bản đồ vùng ghi cấp.
- **R-VAT-1** từ theo cấp vùng · **R-VAT-6** Sổ từ theo cấp · **R-VAT-8** nguồn nhặt `tro` (+ `bo`).
- **R-AM-5** âm theo cấp, bỏ / giữ âm câu theo cấp (quyết 2) · **R-AM-6** âm giảng bộ thủ.
- **R-TIEN-2** thưởng buổi bộ thủ + chứng chỉ · **R-TIEN-3** thưởng trò vùng · **R-NHA-4**, **R-TUI-1** chứng chỉ Bộ thủ.
- **Thêm**: một nhóm luật mỗi trò vùng (mã đặt khi chốt trò ở D0).
- Thứ tự: sửa sổ → `/dong-bo-quy-tac` (phiên chính chép một lượt sau khi gộp) → test → code.

## Thiết kế cần soạn (chỉ liệt kê, chưa soạn)
- Phiếu giao diện: (1) `lop-hoc-bo-thu` — ô khoá Bộ thủ trong màn chọn khoá, lộ trình 36 buổi, bố cục bảng đen bộ thủ, Chứng chỉ Bộ thủ;
  (2) `so-tu-theo-cap` — Sổ từ nhiều cấp + lọc / tìm cho cấp 7–9; (3) `ban-do-cap-vung` — nhãn cấp + tiến độ trên bản đồ; (4) HUD mỗi trò vùng
  (một phiếu / trò, soạn sau D0). Kiểm `docs/phieu_thiet_ke/` có phiếu trùng thì dùng lại.
- Ảnh concept (decisions/0006): chỉ khi trò ở D0 cần **công trình / khu mới** trong vùng (vd. tường đèn đố chữ lớn ở Chợ Đêm, sân vỏ sò ở Cung Ngọc);
  trò dùng vật sẵn có → miễn. Ảnh Gemini ý tưởng trò ở D0 (`/y-tuong`).

## Thứ tự làm đề xuất
Quyết 1–4 → **E** (nhỏ, ngay) ∥ **A0–A2** (nguồn + soát 304 + mã từ) → **A3–A4** (HSK 1–2 3.0) ∥ **B1–B4** (bộ thủ, logic + dữ liệu; B5 chờ phiếu 1) →
**C1–C2** → **D0** (ý tưởng trò) → **D2 Thung Trúc** + **D8** → **F** (chờ phiếu 2, 3) → **A5 + D3/D4** (cấp 3, 4) → **A6 + D5/D6** → **A7 + D7** (đo cỡ app thật trước).
Song song tối đa: E ∥ A ∥ B (A và B cùng đụng `lopHoc*`/`course.dart` ở B3/C1 → không chạy cùng lúc hai việc đó).

## Điểm cần quyết định
1. **HSK học ở đâu khi lớp ở trấn dạy bộ thủ?** Đề xuất **C-a**: Học Đường dạy Bộ thủ + HSK 1–2 (buổi giảng); HSK 3 trở lên học qua trò chơi vùng
   (trò giới thiệu từ mới rồi luyện), kiểm tra + chứng chỉ cấp làm ở Học Đường. (Khác: C-b chỉ bộ thủ; C-c lớp dạy mọi cấp — ~330 MB âm giảng.)
2. **Ngân sách âm** (đủ 11 092 từ ≈ 150 MB âm từ + câu, ~83 giờ máy): đề xuất cấp **1–4 đủ âm từ + câu**, cấp **5–6 và 7–9 chỉ âm từ**, nén 24 kbps mono
   → tổng âm ≈ 50–60 MB; cấp 7–9 làm sau cùng. (Khác: đủ âm mọi cấp ~150 MB; hoặc chỉ âm từ mọi cấp ~76 MB.)
3. **Trò chơi mỗi vùng**: đề xuất chạy `/y-tuong` (1 trò mẫu / vùng, ảnh Gemini mỗi ý) rồi người dùng chọn; làm **Thung Trúc trước**, xét hồi sinh
   Đấu chữ / Lưu Thương / măng chữ (code còn trong git) làm trò HSK 1–2 cho nhanh.
4. **Bộ thủ: dạng + thứ tự + tiến độ cũ**: đề xuất bộ Khang Hi dạng gốc kèm **biến thể giản thể** (氵 讠 钅…), học theo **độ thường gặp** (36 buổi × 6 bộ),
   ví dụ lấy từ HSK 1–2; **đọc lại** tiến độ 50 bộ cũ (`hanh-trinh.bo-thu`) để người học cũ có sẵn bộ đã học (không thưởng lại).

## Kiểm tra cuối
dart tool/check.dart --changed · cd web && npx tsc --noEmit && npm test && npm run build (gồm `tu:check`, `scene:check`) · cd app && flutter analyze ·
flutter test -r failures-only test/journey test/lesson · dart tool/rule_trace.dart · đo cỡ `app/assets/scene` + fps (trò vùng) trước / sau.

## Người dùng quyết (2026-11-23)
1. HSK học ở đâu → **C-c: Học Đường dạy đủ mọi cấp** (bộ thủ + HSK 1–9 có buổi giảng); trò chơi vùng là nơi luyện từ của cấp. Âm giảng lớn
   (~330 MB nếu đủ) → làm âm giảng dần theo cấp, đo lại ngân sách mỗi đợt.
2. Âm từ → **cấp 1–4 đủ âm từ + câu, cấp 5+ chỉ âm từ**, nén 24 kbps mono.
3. Trò mỗi vùng → đang ý tưởng ở V-262, **thử trước ở Cung Ngọc Đáy Biển (HSK 4)** theo người dùng (không phải Thung Trúc).
4. Bộ thủ → **Khang Hi + biến thể giản thể, theo độ thường gặp**, đọc lại tiến độ 50 bộ cũ.
5. Bắt đầu: **E (bỏ khoá cấp) + A (dữ liệu HSK 3.0 cấp 1–2 rồi 3–4) làm ngay; B soạn phiếu `lop-hoc-bo-thu`**.
