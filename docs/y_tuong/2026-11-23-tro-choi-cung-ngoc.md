# Trò chơi từ vựng ở Cung Ngọc Đáy Biển (HSK 4) — khung dùng cho mọi vùng
- Ngày: 2026-11-23 · Hệ thống (khung 摩尔庄园): trò chơi (nhỏ, hằng ngày) + tiền
- Trạng thái: **đã chọn cả 4 trò T1–T4** (người dùng 2026-11-23) · Điểm: 16–19/21 (từng trò ở §Đề xuất)
- **Quyết định: "các game phải là 2D"** — mỗi trò là **màn chơi 2D minh hoạ** phủ lên cảnh (cá bơi ngang trong khung 2D như trò câu cá
  tham khảo). Cảnh 3D chỉ là **chỗ vào trò**: một biển nhỏ / vật đánh dấu + nút nổi "Chơi …" (dùng lại kiểu nút có sẵn). **Không** dựng
  chỗ chơi 3D lớn, không mesh trò trong cảnh. Phần "Chỗ" và toạ độ bên dưới chỉ là **vị trí biển / nút vào trò**.
- Việc: V-262. Bối cảnh: V-261 (học theo vùng: mỗi vùng = một cấp, Cung Ngọc = HSK 4 chuẩn HSK 3.0, map vùng chỉ là nơi có trò chơi
  xoay quanh từ vựng của cấp đó, **không khoá**). Dữ liệu HSK 4 chưa có (V-261 đang lập) → mọi trò dưới đây nhận **danh sách từ bất kỳ**.

## Một câu
Lặn xuống Cung Ngọc, đứng cạnh một chỗ chơi (bến câu, hang cá, vỏ trai, bậc cung) → ván 1–2 phút: câu / dẫn / mò / xếp "ngọc chữ"
là từ HSK 4 → 1–3 sao + ít Văn tiền; từ sai tự vào danh sách ôn. Chơi một mình, ngón cái là đủ.

## Lấy cảm hứng từ — cơ chế trò tham khảo (chỉ học cơ chế, không chép nội dung / hình)
Nguồn: `https://phadaotiengnhat.com/game/` (trang tập hợp ~20 trò luyện tiếng Nhật; mã trò `cauca` = "Câu cá"; đọc từ mã JS công khai của trang).
- Màn hình = mặt nước + vài **làn** ngang; **đề** (chữ cần đọc) cố định; mỗi **con cá** bơi ngang mang một đáp án (cách đọc);
  người chơi **câu con mang đáp án đúng**. Có chế độ hỏi âm Hán Việt thay cách đọc (đổi chiều hỏi).
- **Mồi = mạng** (hết mồi → thua, bảng "Hết mồi câu"); câu sai mất mồi và **một con cá sai bơi đi** (gợi ý, bớt đáp án).
- Thắng khi câu đủ số con; **1–3 sao** theo số con câu được; bảng "Hoàn thành!" có chơi lại / thoát. Cá bơi nhanh dần theo độ khó.
- Cùng trang còn trò lật thẻ, nối dây, đập chuột, hứng quả, nhảy ếch, quán trà… — đều là **vòng ngắn + đề cố định + mạng + sao**.
→ Bài học: vòng 1–2 phút, đề rõ, sai thì mất một thứ nhỏ nhưng có gợi ý, thắng có sao. Ta khác: bối cảnh đáy biển cổ trang, đáp án là cá /
ngọc trong cảnh của ta (không làm bản sao), chữ trang trí chỉ Việt (R-HUD-4), gắn Sổ từ + Văn tiền.

## Nhiều màn (người dùng 2026-11-23, theo ảnh tham khảo màn chọn màn của trò câu cá)
- Mỗi trò có **nhiều màn** (level): chia từ HSK 4 theo màn, ~8–10 từ mới / màn → khoảng 100 màn cho HSK 4; mỗi trang 20 màn, phân trang 1 2 3 < >;
  mỗi màn 1–3 sao theo kết quả. Ảnh tham khảo: lưới 20 nút đánh số nối dây ngoằn ngoèo kiểu rắn, 3 sao trên đầu mỗi nút, nút chưa mở có khoá,
  nhân vật đứng trên nút đang chơi, nền biển 2D.
- **Khung màn chọn màn dùng chung cho cả 4 trò** (và mọi vùng sau); mỗi trò chỉ đổi vật đánh dấu (phao / vỏ sò / ngọc / hang) và nền.
  Bản của ta: vỏ sò / ngọc trai làm nút màn, Tiểu Mặc chibi áo hán phục xanh nhạt; không chép hình của họ.
- **Cần quyết định (chờ người dùng)**: ảnh tham khảo **khoá màn** (qua màn trước mới mở màn sau), trong khi người dùng trước đó chọn "không khoá
  vùng / khoá học" (V-261). Khoá màn trong trò có giữ không, hay mở hết?

## Khung chung (dùng lại cho mọi vùng / cấp)
1. **Nguồn từ**: `traTu(cấp, n, loại)` — nhận cấp của vùng (V-261) trả `{chữ, pinyin, nghĩa Việt, âm?, câu ví dụ?}`; ưu tiên từ **chưa thuộc / hay sai** (Sổ từ), nhiễu lấy cùng cấp. Cấp chưa có dữ liệu → trò mờ "Đang biên soạn", không lỗi.
2. **Sinh câu hỏi**: dùng lại dạng câu R-TU-2 (a chữ→nghĩa, c chữ→pinyin, d nghĩa→chữ, b nghe→nghĩa); mỗi trò chọn dạng hợp nó.
3. **Vòng ván**: `{số câu, mạng, giờ, tốc độ}` là bảng tham số theo độ khó, không code riêng từng trò. Kết quả `{đúng, sai[], sao}` → sai vào ôn, thưởng qua `earnGame` (R-TIEN-3, trần chung 60 / ngày; thêm trò = thêm mã thưởng, mỗi trò chỉ lần đầu mỗi ngày).
4. **Chỗ chơi trong cảnh**: biển "chỗ chơi" (mẫu biển tên trò + nút "Cách chơi" R-GIAO-2) → nút "Chơi" → màn trò phủ lên cảnh (như màn bài / bàn đàn), nhân vật đứng yên (R-VUNG-3).
5. **Vùng khác chỉ thay**: bảng từ (cấp), skin (cá → ngọc trai ↔ cá chép / đom đóm / chim…), toạ độ chỗ chơi. Luật + màn chơi giữ nguyên.
Gợi ý code: luật thuần ở `web/src/games/tuVung/` (test vitest như `gomoku.ts`), file ghép `web/src/tuVungPlay.ts` (như `gamePlay.ts`), `main.ts` thêm vài dòng.

## Đề xuất 4 trò (đặt trong `design/scene/bong-lai.json`, x đông, z nam)
Vùng chưa có `gameTables` (`[]`); hang / vỏ trai hiện "chỉ để nhìn" (R-HANH-10) → dùng chính chúng làm chỗ chơi, không dựng thêm khu.

### T1. Câu Cá Mang Chữ (lấy cơ chế "câu cá")
- **Chỗ**: Sân Cát Trắng, bãi cát (11; 24); cần câu bong bóng + biển "Bến Câu" (chữ Việt).
- **Vòng (60–90 s)**: **màn 2D** (ngang 844×390; có bản dọc nếu HUD dùng dọc), nền minh hoạ đáy biển, 3 làn nước; **đề** trên đỉnh (nghĩa Việt / pinyin / nghe — xoay dạng a/c/d/b); 3–4 cá bơi ngang, mỗi cá mang **một chữ HSK 4**; chạm cá đúng → câu lên. 8 câu / ván.
- **Sai**: mất 1 trong 3 "mồi", một cá sai bơi đi (gợi ý). Hết mồi hoặc hết 8 câu → kết thúc.
- **Điểm / thưởng**: đúng ≥ 7 và còn mồi = 3 sao. 1 / 2 / 3 sao → +1 / +2 / +3 Văn, lần đầu mỗi ngày; từ sai vào ôn.
- **Cần**: ảnh mẫu màn 2D (đề, làn cá, mồi, kết quả) · sprite cá (hình minh hoạ 2D, ô chữ dựng bằng code, không model) · âm từ vựng sẵn (R-AM-5) · luật `R-TRO-*`.
- **Cỡ**: vừa. **Điểm 19/21**.

### T2. Đưa Cá Về Hang (hang cá)
- **Chỗ**: Hang Cá (−22…−6; 2…26): ba hang (−9,5; 1,5), (−18; 7), (−23,5; 21).
- **Vòng (90–120 s)**: màn 2D, đáy biển minh hoạ, 3 hang (sprite) ở đáy, mỗi hang một **nhãn nghĩa Việt** (hoặc loại từ / chủ đề nếu dữ liệu có); cá mang chữ bơi ra từng con; **kéo** cá vào hang đúng. 12 cá, mỗi cá 6 s.
- **Sai**: cá quay về, −1 trong 3 "ngọc hộ mệnh". Thưởng như T1.
- **Cần**: màn kéo-thả (phiếu) · không âm mới. **Cỡ**: vừa. **Điểm 17/21**.

### T3. Mò Ngọc Trai Nghe Âm (vỏ trai)
- **Chỗ**: ba vỏ trai có ngọc (−21; 28), (−6; 9), (22; 31).
- **Vòng (45–60 s)**: màn 2D; loa đọc một từ (âm sẵn) → 3 trai (sprite) mở hiện 3 chữ → chạm trai đúng trước khi khép (6 s, vòng sáng thu nhỏ) → ngọc vào chuỗi. 5 câu / ván.
- **Học**: nghe → nhận chữ. **Thưởng**: ≥ 4 ngọc +2, 5 ngọc +3 (lần đầu mỗi vỏ mỗi ngày); chuỗi ngọc đủ có thể thành đồ trang trí (ý, chờ).
- **Cần**: màn đơn giản · đủ âm từ HSK 4 (`am-tu.sh`; chưa có → chỉ chơi dạng a). **Cỡ**: nhỏ. **Điểm 17/21**.

### T4. Xâu Chuỗi Ngọc Thành Câu (bậc Cung Vỏ Sò)
- **Chỗ**: bậc tím trước cửa Cung Vỏ Sò (≈ 1; 11), một án xà cừ nhỏ (`/canh` sau).
- **Vòng (90–120 s)**: màn 2D, sợi dây ngang có chỗ trống; câu ví dụ HSK 4 xáo thành 4–7 ngọc chữ (sprite); kéo xếp đúng thứ tự; nghĩa Việt hiện phía trên. 3 câu / ván.
- **Học**: trật tự câu, ngữ pháp. **Thưởng** +1…+3. **Cần**: câu ví dụ + pinyin trong dữ liệu (V-261 xác nhận) · dùng chung màn kéo-thả T2. **Cỡ**: vừa. **Điểm 16/21**, làm sau.

(Trò thứ 5 "Đàn cá theo lệnh" — nghe lệnh tiếng Trung rồi dẫn cá — chỉ ghi nhận, cần câu lệnh biên soạn riêng.)

## Chữ Hán đi vào đâu
Đọc chữ ↔ nghĩa Việt ↔ pinyin ↔ âm (T1, T2), nghe (T3), xếp câu (T4). Từ lấy từ cấp HSK 4 của vùng. Lặp cách quãng: từ sai vào Sổ từ / ôn;
ván sau ưu tiên từ sai và từ lâu chưa gặp. Chữ trang trí (biển, tên trò, nút) chỉ Việt.

## Vòng chơi
- Mỗi lần mở app: tới Cung Ngọc (lặn từ Chợ Đêm Đèn Hoa) → 1 trò = 1–2 phút, thoát lúc nào cũng được, không phạt.
- Mỗi ngày: mỗi trò thưởng lần đầu (+1…+3) trong trần 60 Văn tiền chung (R-TIEN-3); đủ 4 trò ≈ +12 / ngày, không áp lực.
- Chơi một mình, không mạng, không xếp hạng (bảng điểm bạn bè: chờ giai đoạn mạng).

## Chấm điểm (T1)
| Mục | Điểm | Lý do |
|---|---|---|
| Học chữ (×2) | 3 | đọc / nghe / ghép chữ thật, ưu tiên từ sai |
| Lý do quay lại | 2 | sao + thưởng ngày; chưa có nhịp tuần |
| Hợp thế giới | 3 | đáy biển, cá, ngọc trai |
| Giai đoạn | 3 | chơi một mình |
| Chi phí | 2 | luật + màn mới; dùng lại câu hỏi R-TU-2, thưởng R-TIEN-3, âm R-AM-5 |
| An toàn | 3 | không điểm cấm |

3×2 + 2 + 3 + 3 + 2 + 3 = **19/21**.

## Nên làm trước: T1 "Câu Cá Mang Chữ"
(1) Cơ chế đã kiểm chứng ở trò tham khảo, trẻ dễ hiểu. (2) **Dựng khung chung** (nguồn từ → sinh câu → ván → thưởng → ôn) mà T2–T4 và mọi vùng dùng lại. (3) Chỉ cần màn 2D phủ trên cảnh, không đụng cảnh 3D. (4) Chạy được ngay với chữ + pinyin + nghĩa, âm tuỳ chọn. Sau đó T3 (nhỏ, có nghe), T2, T4.

## Cần gì
- Luật (sổ): nhóm mới `TRO` (khung ván; từ vùng → cấp, ưu tiên từ sai; thưởng từng trò trong trần R-TIEN-3; sai vào ôn); sửa R-HANH-10 ("hang, trai chỉ để nhìn") khi làm T2 / T3.
- Giao diện mới (`/ui-apply phieu`): màn 2D T1, màn kéo-thả T2 / T4, màn T3; nút nổi "Chơi …" (dùng lại nút có sẵn). Chưa có trên canvas → không dựng tạm.
- **Ảnh minh hoạ 2D** (thay model 3D): nền đáy biển + sprite cá / hang / trai / ngọc, làm bằng Gemini theo **phiếu ảnh mẫu màn chơi 2D**
  `docs/phieu_thiet_ke/2026-11-23-concept-tro-cung-ngoc.md` (ngang 844×390, T1 thêm dọc) → `design/screens/TroCungNgoc-<mẫu>-ngang.png`.
- Cảnh 3D (`/canh`, việc nhỏ, miễn ảnh concept): chỉ một biển nhỏ / vật đánh dấu mỗi chỗ vào trò. Không model, không khu mới.
- Dữ liệu: từ HSK 4 (V-261), âm HSK 4 (`am-tu.sh`), câu ví dụ.
- Chờ giai đoạn mạng: bảng điểm / thi đấu bạn bè (không làm).

## Bước kế
Thứ tự làm: **T1 trước** (dựng khung chung tuVung + màn 2D), rồi T3, T2, T4 (T2 / T4 dùng chung màn kéo-thả).
`/ui-design` ảnh mẫu màn 2D (phiếu trên, 4 trò) → `/ui-apply phieu` màn T1 → `/lead trò Câu Cá Mang Chữ + khung tuVung` (sau khi V-261 chốt dữ liệu HSK 4).

- **Người dùng chốt 2026-11-23: khoá màn như ảnh tham khảo** — qua màn trước mới mở màn sau; màn đã qua chơi lại được để lấy thêm sao. (Vùng và khoá học vẫn không khoá — V-261.)
