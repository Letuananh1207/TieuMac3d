# Thêm vật nuôi nông trại (V-20261122-196)
- Yêu cầu: "vật nuôi bây giờ đang quá ít chủng loại hãy lên kế hoạch thêm"
- Loại: thêm tính năng (dữ liệu + cảnh + model) · Cỡ: lớn (chia 3 đợt) · Trạng thái: chờ duyệt (chỉ kế hoạch, chưa sửa code)

## Hiện trạng (đã đọc)
- `web/src/zones/nong.ts` (lõi luật, chép Dart `journey/nong.dart`): `Animal = ga-trang | ga-nau | bo-con | ca-giong`; `FARM_GOODS`
  (giá mua 20 / 25 / 60 / 8), `NONG_PRICES` (trứng 4, sữa 12…), sức chứa `GA_MAX=8`, `BO_MAX=2`, `POND_MAX=18`; no 12 giờ, ra sản phẩm
  sau 24 giờ no (R-NONG-14/15). Kho/cửa hàng `zones/khoNong.ts` (tab Gia cầm / Cá, `PLACE`, `ANIMAL_NAMES`), thùng `zones/thungThucAn.ts`
  (Thóc · Cỏ khô · Thức ăn cá).
- Cảnh: `scene/nongTrai.ts` + `nongVat.ts` + `gaBay.ts`/`gaDang.ts`/`gaModel.ts` (model Tripo `ga.glb`, gà nâu = tô lại màu), `boConDi.ts`/
  `boConChan.ts`, `thungThucAn.ts`; đặc tả `design/scene/nong-trai.json` (`farm.coop` 5×7, `cowPen` 5×6,5, `pond` r=4,6, `feeder`).
- Từ học: `zones/tuVat.ts` chỉ gắn từ có trong sổ HSK dự án; gà 鸡 / bò 牛 KHÔNG có trong sổ nên gắn vào sản phẩm (鸡蛋, 牛奶). 猫 / 狗 đã có.
  Các loài dưới đây phải đối chiếu sổ HSK dự án trước khi gắn (cột "Từ" ghi chữ Hán dự kiến, cấp HSK chưa kiểm — ghi chú ở việc 1 đợt 1).

## 1. Đề xuất 8 loài mới
Quy ước: ăn = món sẵn có / mới · SP = sản phẩm (giá bán) · mua = giá mua · chứa = sức chứa riêng từng loài.
| # | Loài (từ) | Ở đâu | Ăn | Sản phẩm (bán) | Mua | Chứa | Hiện / hoạt hoạ | Công trình | Model |
|---|---|---|---|---|---|---|---|---|---|
| 1 | Vịt 鸭 | **Ao cá** (bơi mặt nước) + bờ ao | Thóc | Trứng vịt 6 | 30 | 6 | bơi lượn quanh ao, ngụp đầu mổ; chia sẻ vòng quanh ao cá, không cần công trình | không (dùng ao) | Tripo 4 góc, vịt trắng + nâu = đổi màu |
| 2 | Thỏ 兔子 | **Sân gà** (thêm vùng cỏ nhỏ) | Cỏ khô | Lông thỏ 8 (dùng nấu khăn / bán) | 35 | 4 | nhảy chấm, ngồi rũ tai | không (đợt 1) → chuồng thỏ nhỏ (đợt 2) | Tripo 4 góc |
| 3 | Ngỗng 鹅 | Ao cá + bờ | Thóc | Trứng ngỗng 10 | 45 | 3 | bơi, đi nghênh ngang, dễ nhận bằng cổ dài | không | Tripo |
| 4 | Dê 羊 (sữa dê) | **Chuồng bò** mở rộng hoặc chuồng mới | Cỏ khô | Sữa dê 10 | 55 | 3 | gặm cỏ, nhảy nhẹ (dùng lại `boConDi`) | tái dùng chuồng bò nếu chỗ (BO_MAX 2 → chung 4) | Tripo |
| 5 | Cừu 羊 (lông cừu) | Chuồng mới "Chuồng cừu" | Cỏ khô | Lông cừu 14 (cắt, mọc lại 24 giờ no) | 70 | 3 | đi chậm, gặm cỏ | **công trình mới** — cần ảnh concept | Tripo + công trình |
| 6 | Heo con 猪 | Chuồng mới "Chuồng heo" | **Món mới "Cám"** hoặc Thóc | không cho SP lặp; "củ" (nhặt nấm / củ) 9 | 65 | 3 | lăn bùn, ủi mũi | **công trình mới** — cần concept | Tripo |
| 7 | Mèo 猫 / Chó 狗 | Bờ nhà (làng quê) — thú cưng | Thức ăn riêng "Cá khô" (nhỏ) | không có SP; thưởng cảm xúc (theo người / dắt đi dạo — cần quyết) | 80 | 1+1 | đi theo, nằm sưởi nắng | không | Tripo, có sẵn từ 猫 / 狗 trong `VAT_TU` |
| 8 | Ngựa 马 | Chuồng ngựa mới (đợt 3, cổ trang) | Cỏ khô | **Dắt dạo / cưỡi** (không SP) | 150 | 1 | gặm cỏ, vẫy đuôi | **công trình mới**, lớn | Tripo, nặng |
Ghi chú: Vịt / Ngỗng / Thỏ dễ nhất vì có sẵn nơi ở. Heo / cừu / ngựa là con có đặc điểm sách dễ học nhưng cần công trình và mở rộng đảo.
Mỗi con có thẻ con (R-NONG-15) như gà: "no 12 giờ", sản phẩm sau 24 giờ no → thêm vào `Animal`, `FARM_GOODS`, `PLACE`, `ANIMAL_NAMES`.

## 2. Chia đợt
### Đợt 1 — Vịt, Thỏ (+ Ngỗng nếu cùng khuôn) — không công trình mới, không cần ảnh concept
- Lớp dữ liệu: `zones/nong.ts` + `journey/nong.dart`: loại `vit-trang|vit-nau|tho`, giá mua / bán, `VIT_MAX 6`, `THO_MAX 4`; `khoNong.ts` thêm 2 tab hoặc gộp "Gia cầm / Thú"; `tuVat.ts` gắn từ (鸭蛋 / 兔子 — sau khi đối chiếu sổ HSK); lưu `progress_store.dart`, `nong_event.dart`, `docs/bridge.md`.
- Lớp cảnh: `scene/vitBoi.ts` (bơi + ngụp — dùng lại `gaBay`), `scene/thoNhay.ts`; `design/scene/nong-trai.json` thêm `farm.duck` / `farm.rabbit` (mặc định `null`, giữ nguyên cảnh cũ); tô màu trắng / nâu bằng code như gà.
- HUD: thẻ con, kho, cửa hàng dùng lại khung hiện có (không dựng giao diện mới).
- Model: phiếu `docs/phieu_thiet_ke/2026-11-23-anh-vit.md`, `…-anh-tho.md` (bộ 4 góc, mẫu `2026-11-20-anh-ga.md`) → Tripo → `model:clean` → `design/models/`.
- Luật: sửa R-NONG-1/2/13/14/15, thêm R-NONG-17 (vịt: ở ao, ăn Thóc, trứng vịt) · R-NONG-18 (thỏ: sân gà, ăn Cỏ khô, lông) · R-NONG-19 (sức chứa theo loài).
- Hiệu năng: mỗi model ≤ 1,5–2 nghìn tam giác, chia sẻ geometry, **+0 draw call mỗi con** nếu instanced (6 vịt + 4 thỏ ≈ +2–4 draw call, +16–20 nghìn tam giác). Đo fps trước / sau (≥ 30 Android tầm trung).
### Đợt 2 — Ngỗng, Dê, Cừu, Chuồng cừu (công trình mới)
- **Ảnh concept trước**: `docs/phieu_thiet_ke/<ngày>-concept-chuong-cuu.md` → người dùng chốt `design/concept/chuong-cuu/` → mới sửa đặc tả; có thể cần mở rộng nền đảo nông trại (đặt chuồng ở phía tây / bắc, còn trống khoảng 6×6 theo `nong-trai.json` — kiểm bằng `scene:check`).
- Lớp: dữ liệu như đợt 1 + sản phẩm lông cừu (cắt, mọc lại) + thức ăn dùng chung; cảnh `scene/chuongCuu.ts` + `cuuDi.ts` (dùng lại `boConDi`); đặc tả `farm.sheepPen`.
- Hiệu năng: chuồng ~ +6–10 draw call, +4–8 nghìn tam giác; 3 cừu + 3 dê + 3 ngỗng ≈ +9 draw call (chia sẻ vật liệu).
### Đợt 3 — Heo, Mèo / Chó, Ngựa (chuồng heo + chuồng ngựa; tuỳ quyết định tương tác)
- Concept `chuong-heo`, `chuong-ngua` trước; thức ăn mới "Cám" nếu chọn; tương tác (vuốt, dắt dạo) = cơ chế mới: phiếu `/ui-apply phieu` nếu cần HUD mới, **không dựng tạm**.
- Hiệu năng: mỗi chuồng như chuồng cừu; ngựa ≤ 3 nghìn tam giác; tổng thêm ≈ +20 draw call → cần đo, có thể giới hạn số con hiện cùng lúc.

## Điểm cần người dùng quyết
1. **Đợt 1 chọn loài nào?** Đề xuất: **Vịt + Thỏ** (có chỗ sẵn, không công trình mới, vịt thêm sinh động cho ao).
2. **Có thêm chuồng mới (cừu / heo / ngựa) và mở rộng đảo nông trại không?** Đề xuất: có, nhưng để đợt 2–3, sau khi làm ảnh concept; đợt 1 chưa đụng đảo.
3. **Thức ăn mới?** Đề xuất: đợt 1–2 dùng Thóc / Cỏ khô sẵn có (thùng thức ăn không đổi); chỉ thêm "Cám" (heo) và "Cá khô" (mèo) ở đợt 3.
4. **Có cho vật nuôi tương tác (vuốt ve, dắt đi dạo như 摩尔) không?** Đề xuất: có, nhưng làm sau — chỉ vuốt ve (chạm thẻ con → hiện tim, tăng "vui") ở đợt 3; dắt dạo cần phiếu giao diện riêng.

## Nhiệm vụ (chỉ đợt 1 — làm sau khi duyệt)
- [ ] 1. Sổ luật `NONG.md` + `/dong-bo-quy-tac`; đối chiếu từ HSK 鸭 / 兔 với sổ (`tuVat.ts`)
- [ ] 2. Phiếu ảnh vịt + thỏ (4 góc) → Tripo → `design/models/`
- [ ] 3. Lõi TS + Dart `nong` + test hai phía; lưu, bridge
- [ ] 4. Cảnh vịt bơi + thỏ nhảy, `nong-trai.json`; kho / cửa hàng / thẻ con
- [ ] 5. Đo fps trước / sau, ảnh `design/screens/`

## Kiểm tra cuối
dart tool/check.dart --changed · cd web && npx tsc --noEmit && npm run build · cd app && flutter analyze ·
flutter test -r failures-only test/journey · dart tool/rule_trace.dart

## Người dùng duyệt (2026-11-22)
1. **Đợt 1: vịt + thỏ + ngỗng.**
2. **Chuồng chung, ngày ra đêm về** (thay "mỗi loài một chuồng mới"): mọi **gia cầm** (gà, vịt, ngỗng) ở **chung một chuồng** (chuồng gà hiện có — nới nếu chật); các loài cần chuồng khác (thỏ, dê, cừu, heo, ngựa…) ở **chung một chuồng lớn** (chuồng bò hiện có nới rộng / thay bằng chuồng chung). **Ban ngày** vật nuôi **ra ngoài** đi lại trên bãi cỏ nông trại (vịt / ngỗng xuống ao bơi), **ban đêm** (giờ VN, chu kỳ ngày đêm sẵn có) **về chuồng**. Chuồng mới / nới → ảnh concept trước.
3. **Tương tác làm sớm**: vuốt ve (chạm con vật → tim bay, con vật vui) đưa vào đợt 1; dắt đi dạo cần phiếu giao diện — soạn phiếu ở đợt 1.
- Trạng thái: đang làm (đợt 1).

## Đợt 1 — đã làm (V-196 + V-195, nhánh `viec/vat-nuoi-1`)
- [x] Sổ luật: sửa R-NONG-2/4/7/10/11/12/13/15, thêm R-NONG-17 (vịt · ngỗng · thỏ), R-NONG-18 (chuồng chung, ngày ra đêm về), R-NONG-19 (vuốt ve) — **chưa chép online** (phiên chính chép).
- [x] Từ HSK: 鸭 / 鹅 / 兔 không có trong `zones/sach/hsk1.ts`, `hsk2.ts` → không gắn từ.
- [x] Lõi TS + Dart (`nongLoai.ts` / `nong_loai.dart`, `thu` trong `NongState`, cá giống từng loài, `ca-giong` cũ → `ca-diec-giong`), test hai phía, `docs/bridge.md`.
- [x] Cửa hàng 3 tab Vật nuôi · Cá · Thức ăn; kho; nhặt chuồng chung; thẻ con 5 loài. Hình vịt / ngỗng / thỏ + trứng vịt / ngỗng / lông thỏ: **tạm vẽ bằng code** (chờ ảnh).
- [x] Cảnh: `farm.roam` trong `design/scene/nong-trai.json` (4 bãi cỏ, cửa 2 chuồng, giờ 6:00–17:30), `scene/raChuong.ts`, khối tạm `scene/thuHinh.ts` + `thuDan.ts`, bò / gà ra bãi; vuốt ve `vuotVe.ts` + tim `scene/timBay.ts`. Không nới sân gà (đủ chỗ đêm).
- [x] Ảnh `design/screens/VatNuoi1-*.png`; phiếu `docs/phieu_thiet_ke/2026-11-22-dat-di-dao.md`.
- [x] Dắt đi dạo (thiết kế 2026-11-22.14 → V-20261122-225, R-NONG-20): `web/src/datDiDao.ts`, `ui/datDiDaoHud.ts`, `zones/datDiDao.ts`, `player/theoSau.ts`.
- [ ] Model Tripo vịt / ngỗng / thỏ (phiếu ảnh — việc khác). Đo fps máy Android thật (máy tính: 59–60 fps, 30 → 35 draw call khi có đủ 3 loài).
