# Từ ngoài HSK gắn trên vật
- Yêu cầu: "ngoài từ vựng hsk thì hãy gắn thêm cho các mô hình không có trong từ vựng ví dụ bí ngô, gà....." · "nhóm ngoài hsk thì hãy gắn hết"
- Loại: sửa hành vi + dữ liệu · Cỡ: lớn · Trạng thái: xong (chờ nghe duyệt âm 27 từ)

## Quyết định của người dùng (2026-11-22)
- Từ ngoài HSK nằm ở **tab riêng "Quanh ta"** trong Sổ từ, có "n/N" riêng; 304 từ HSK giữ nguyên. Nhặt lần đầu bằng chạm vật +2 Văn tiền như từ HSK.
- Gắn **cả 4 nhóm**:
  - Con vật: gà 鸡, bò 牛, vịt 鸭子, ngỗng 鹅, thỏ 兔子, hạc 鹤
  - Cây trồng vườn: bí đỏ 南瓜, ngô 玉米, củ cải 萝卜, lúa 水稻, hoa cúc 菊花
  - Cây, hoa: cây 树, trúc 竹子, tùng 松树, liễu 柳树, hoa mai 梅花, hoa đào 桃花, hoa 花, hoa sen 荷花
  - Cảnh vật, đồ vật: đèn 灯, cầu 桥, núi 山, đá 石头, đình 亭子, rượu 酒, đàn 琴 (ô 伞 bỏ — trên map không có ô), cờ 棋

## Phạm vi
**Sẽ sửa**
- `docs/testing/quy_tac/VAT.md` — R-VAT-1 (từ ngoài HSK theo loại vật), R-VAT-5 (nghe rồi tìm gồm cả từ ngoài HSK), R-VAT-6 (tab "Quanh ta"), R-VAT-8 (nhặt).
- `web/src/zones/tuVung/tuNgoai.ts` (mới) — sổ từ ngoài HSK: chữ, pinyin, nghĩa Việt, câu ví dụ tự soạn; `tu.ts` ghép thêm (cấp `0` = Quanh ta, không vào `TU_VUNG` / `TONG_TU`).
- `web/src/zones/tuVat.ts` + `app/lib/journey/tu_vat.dart` — thêm loại vật → từ (hai bên một luật, test cùng ví dụ).
- `web/src/scene/vatTu.ts` — `VAT_KINDS`, `LIFT`, bảng nguồn: cây (`trees.*`), bồn hoa / chậu sen / đèn đá / đèn trúc / vò rượu / ô / đàn / bàn cờ / đá khắc / đá thái hồ (`props`, `gameTables`), cầu (`bridges`), đình (`buildings:dinh`), núi (đỉnh / núi xa theo đặc tả), hạc đứng (`dinhHacSpec.cranes`).
- `web/src/scene/vatNeo.ts` + ghép `web/src/tuVat.ts` — bong bóng **đi theo con vật** (gà, bò con, vịt, ngỗng, thỏ — vật động `live`) và theo **cây đang trồng** trong luống (như `decorVat`, lúc chạy).
- `web/src/ui/soTuPanel.ts` + `web/src/zones/soTuTrang.ts` — thêm tab "Quanh ta" (cùng component tab có sẵn, nhãn "Quanh ta" thay "HSK n").
- `design/am/tu-vung/` qua `am-tu.sh` — âm từ + câu ví dụ cho 28 từ (script đọc thêm sổ `tuNgoai.ts`); người dùng nghe duyệt.

**Cần kiểm tra**: `vatNuoiThe.ts` (chạm con vật mở thẻ con vật — R-NONG-15: chạm **bong bóng** mở thẻ từ, chạm **thân con vật** vẫn mở thẻ con vật), `ui/theTu.ts` (nhãn cấp "Quanh ta" thay "HSK"), `hinh.ts` (chưa có hình Gemini → ảnh chụp vật, như R-VAT-3), `journey.dart` `tuVungWordCount` = 304 (giữ), `docs/bridge.md` (`getTuVat` / `tuVatAct` nhận mã từ mới — không đổi dạng), `giuNoiNhat` / `MOI_TU` (trần chỗ mỗi từ — cây rất nhiều).

**Không đụng**: giáo trình bài (`bai.ts`), lớp học HSK, cuộn Tĩnh toạ, ví.

## Giả định / cần quyết định
- Từ / pinyin / nghĩa / câu ví dụ do Claude soạn (bảng trong `tuNgoai.ts`), người dùng xem lúc duyệt âm.
- Cây: một loài một từ (tùng → 松树, trúc → 竹子…); bụi, cây lạ không gắn 树 để khỏi lẫn — 树 chỉ cho loại cây không có từ riêng (tán `tan`?). Cờ: bàn cờ → 棋 (cờ hiệu `props:co` không gắn).
- Cung Ngọc Đáy Biển: đặc tả không có vật nào gắn được → vẫn trống (báo người dùng).
- Hiệu năng: bong bóng là DOM đang có, không thêm mesh; vật động hỏi lại neo mỗi khung chỉ khi trong 12 m.

## Nhiệm vụ
- [ ] 1. Sổ luật R-VAT-1/5/6/8 + `/dong-bo-quy-tac` (sau khi gộp).
- [x] 2. Dữ liệu `tuNgoai.ts` + ghép `tu.ts` (cấp 0), test `tu.test.ts`.
- [x] 3. Bảng loại vật → từ (`tuVat.ts` + `tu_vat.dart`), test hai bên.
- [x] 4. Chỗ gắn tĩnh trong `vatTu.ts` (cây, hoa, đèn, cầu, đình, núi, đá, rượu, ô, đàn, cờ, hạc đứng), test `tuVat.test.ts` từng map có từ mới.
- [x] 5. Bong bóng theo con vật động + cây đang trồng (`vatNeo.ts`, `tuVat.ts` ghép), thử Canvas 3D nông trại.
- [x] 6. Tab "Quanh ta" trong Sổ từ + nhãn cấp ở thẻ từ, test `soTuTrang.test.ts`.
- [x] 7. Âm 28 từ (`am-tu.sh`), `npm run am`, người dùng nghe duyệt.
- [x] 8. Build + đếm lại số từ mỗi map.

## Kiểm tra cuối
dart tool/check.dart --changed · cd web && npx tsc --noEmit && npm test && npm run build · cd app && flutter analyze ·
flutter test -r failures-only test/journey · dart tool/rule_trace.dart
