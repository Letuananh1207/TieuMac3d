# Điểm trò chơi riêng từng trò + đổi quà ở NPC chủ trò (V-265)
- Yêu cầu: "bây giờ tôi muốn chơi game sẽ không được tiền mà sẽ được điểm riêng, mỗi game 1 điểm tích lũy riêng, dùng điểm đổi lấy trang phục hoặc đồ trang trí trong nhà, vườn, vật nuôi tùy chứ không phải trò nào cũng đầy đủ cho cả 4"
- Loại: sửa hành vi + thêm (luật thưởng, lưu, cầu nối, giao diện mới) · Cỡ: lớn · Trạng thái: đang làm — đợt 1 (nhiệm vụ 1–9) xong trên nhánh `viec/diem-tro`; 10–11 chờ thiết kế
- Người dùng đã chốt (2026-11-24): (1) mọi trò mỗi trò một quỹ điểm, trò **không còn cho Văn tiền** (Văn tiền đã có giữ nguyên, không quy
  đổi); (2) cách tính: trò có sao → điểm = số sao đạt (1–3), chơi lại vẫn được, sao mới lần đầu thưởng thêm; Ngũ Tử Kỳ thắng 3 / hoà 2 /
  thua 1; Đàn cầm Tri âm 3 / Thanh nhã 2 / Tập đàn 1; trần **30 điểm / trò / ngày** (giờ VN); rời giữa ván không điểm; (3) đổi quà ở NPC
  chủ trò (lựa chọn "Đổi quà" cạnh Chơi / Cách chơi / Tạm biệt), bảng quà là giao diện mới → phiếu; (4) quà riêng theo chủ đề trò, mỗi trò
  1–3 loại trong 4 (trang phục · đồ trong nhà · đồ vườn · vật nuôi).

- Người dùng duyệt (2026-11-24): kế hoạch + bảng quà; Q3/Q4/Q5 theo đề xuất; Q6 để phiếu giao diện quyết; Q7 đợt 1 không giao diện mới.
  **Q1 chốt**: mỗi trò một vật làm đơn vị — Câu cá **Vảy cá** · Đưa cá **Bọt biển** · Xâu ngọc **Hạt ngọc** · Mò ngọc **Ngọc trai** · Ngũ Tử Kỳ
  **Quân cờ** · Đàn cầm **Nốt nhạc** (nghiên cứu `docs/tham_khao/moly/diem-tro-choi.md`); tên một chỗ: `DIEM_TRO` (web `zones/diemTro.ts`) ↔
  `diemTro` (Dart `journey/diem_tro.dart`). **Q2 khác đề xuất**: "ở khu cờ thì tất cả chung đều là kỳ nữ" → phiên code dùng **Kỳ Muội**
  (`quan-su` — thiếu nữ chơi cờ đã có, có model) làm đối thủ mọi bàn cờ + chủ trò; NPC kỳ nữ riêng chỉ khi người dùng muốn (phiếu
  `2026-11-24-concept-ky-nu.md`, phương án B).

## Khái niệm (thuật ngữ dùng trong luật + code)
- **Quỹ điểm** của một trò = số điểm tích luỹ của riêng trò đó (mã trò như cầu nối: `co`, `dan-cam`, `cau-ca`, `dua-ca`, `xau-chuoi`,
  `mo-ngoc`; trò sau này thêm mã vào danh mục `DIEM_TRO`). Đơn vị theo Q1 (Vảy cá, Quân cờ…); chuỗi "+3 Vảy cá", NPC "Cháu đang có
  42 Vảy cá".
- Một quỹ dùng chung mọi cấp HSK của trò đó (Câu cá HSK 4 và sau này HSK 5 cộng cùng quỹ Vảy cá).
- Quà vào **kho có sẵn**: trang phục → đồ sở hữu (`phuc.co`, R-TP); đồ trong nhà / vườn → túi đồ trang trí (`nha.so-luong`, R-NHA-4);
  vật nuôi → kho nông trại (R-NONG-12/13). Không có kho mới.

## Phạm vi
Khoanh bằng `impact.dart wallet walletRules earnGame gamePlay danCam` + Grep `gameToday|earnGame|troAct|đủ thưởng` (35 file mã + 3 sổ luật).

**Sẽ sửa** (≈ 34 file + 3 file mới + sổ luật)
- Sổ luật: `docs/testing/quy_tac/TIEN.md` (R-TIEN-1/3/5/7), `TRO.md` (R-TRO-1/7/8), `CAM.md` (R-CAM-4), `NPC.md` (R-NPC-12 + chủ trò cờ /
  đàn), `GIAO.md` (R-GIAO-2: cách vào bảng quà của cờ), **nhóm mới `DIEM.md`** + dòng mục lục `docs/testing/quy_tac.md`.
- `docs/bridge.md` — `earnGame`, `troAct`, `getTro` (trả điểm thay Văn tiền), **mới** `getDiem`, `doiQua`.
- Flutter — luật gốc + lưu:
  - **mới** `app/lib/journey/diem_tro.dart` — danh mục trò, bảng điểm, trần 30 / trò / ngày VN, danh mục quà, đổi quà (gốc luật).
  - `app/lib/journey/wallet.dart` — bỏ thưởng trò (`gameReward`, trần 60, `capped` trò), giữ ví / mua / cho tiền / bán.
  - `app/lib/journey/tro.dart` — `troXong` trả điểm (sao + sao mới) thay +1 Văn tiền / sao mới.
  - `app/lib/journey/progress_store.dart` — khoá mới `diem.tro`; `earnGame` / `troAct` ghi điểm; `doiQua` cộng quà vào `phuc.co` /
    `nha.so-luong` / kho nông; bỏ đọc ghi `tien.tro-ngay` (giữ đọc để không lỗi bản cũ), `tien.dan-cam` (giới hạn 1 lần / bài / ngày bỏ — Q4).
  - `app/lib/journey/outfit.dart`, `app/lib/journey/home.dart` (danh mục decor phía Flutter nếu có), `app/lib/journey/nong*.dart` —
    thêm món quà (giá 0 Văn tiền, cờ `chiDoiQua` để Tạp hoá / Tiệm May / cửa hàng nông không bán).
  - `app/lib/scene/scene_event.dart`, `app/lib/scene/tro_event.dart`, **mới** `app/lib/scene/diem_event.dart` (`getDiem`, `doiQua`),
    `app/lib/scene/scene_view.dart`, `app/lib/main.dart` (đăng ký handler), `app/lib/lesson/reward_overlay.dart` (bỏ dòng tiền trò nếu có).
- Web — chép luật + chế độ thử:
  - **mới** `web/src/zones/diemTro.ts` (chép `diem_tro.dart`) + `diemTro.test.ts`.
  - `web/src/zones/walletRules.ts` (bỏ `gameEarn` tiền trò, thêm điểm thử), `web/src/zones/troLuu.ts` (trả điểm), `web/src/zones/wallet.ts`
    (`GameEarning` → điểm), `web/src/bridge/browserStore.ts` (lưu điểm ở ví thử, `?tien=xoa` xoá cả điểm), `web/src/bridge/flutterBridge.ts`,
    `web/src/bridge/troBridge.ts`, **mới** `web/src/bridge/diemBridge.ts`.
  - `web/src/zones/trangPhuc.ts`, `web/src/zones/decor.ts`, `web/src/zones/nong.ts` — món quà (danh mục, `chiDoiQua`).
  - Thoại: `web/src/zones/longCungThoai.ts` (+ "Đổi quà"), `web/src/zones/dialogs.ts` (action mới `doi-qua` + `qua: <mã trò>`; thoại Tiểu Mặc
    ở bàn cờ, thoại Cầm Nương), `web/src/main.ts` (vài dòng: `action === 'doi-qua'`), ghép **mới** `web/src/doiQua.ts`.
  - Chỗ hiện điểm: `web/src/walletRoom.ts` (bỏ hàng xu trò), `web/src/ui/gameHud.ts` (thẻ kết quả cờ), `web/src/ui/danCamHud.ts` +
    `web/src/danCam.ts`, `web/src/ui/tro/troKetQua.ts` + `web/src/tuVungTro.ts`, màn chọn màn `web/src/ui/tro/*` — **chờ thiết kế** phần vẽ.
  - `web/src/gamePlay.ts` — NPC bàn cờ nói chuyện được (chủ trò cờ — Q2), `web/src/miniGames.ts` / `web/src/townNpcs.ts` (chỉ nếu đụng
    `earnGame` — kiểm khi làm).
- Test: `app/test/rules/tien_test.dart`, `tro_test.dart`, `mang_test.dart` (nếu dùng trần chung), **mới** `app/test/rules/diem_test.dart`,
  `app/test/scene/scene_event_test.dart`, `app/test/scene/shop_event_test.dart`, `app/test/lesson/reward_overlay_test.dart`;
  web `zones/walletRules.test.ts`, `zones/wallet.test.ts`, `zones/troLuu.test.ts`, `bridge/flutterBridge.test.ts`, `zones/thongBao.test.ts`.

**Cần kiểm tra**
- `web/src/ui/wallet.ts` (xu bay R-TIEN-5 — không còn khoản từ trò; điểm có hiệu ứng riêng? — theo phiếu), `web/src/ui/bagPanel.ts`
  (túi đồ hiện quà mới: trang phục / trang trí / nông), `web/src/ui/sachMau*.ts` (Tiệm May không bán quà), `web/src/zones/shopView.ts`,
  `web/src/ui/cuaHangNongPanel.ts` (không bán quà vật nuôi mới), `app/lib/lesson/shop_screen.dart`, `web/src/thanhCongCu.ts`,
  `web/src/trucLamPreview.ts` / `trucLamHudPreview.ts` (mẫu HUD thẻ kết quả đàn), `web/src/townPreview.ts`.
- `app/lib/journey/mang.dart` — bán măng **vẫn ra Văn tiền** (không phải trò chơi, giữ R-MANG-5); kiểm nó không dùng trần trò 60.
- Bản lưu cũ: `tien.tro-ngay`, `tien.dan-cam` còn trên máy → đọc bỏ qua, không lỗi.

**Không đụng**
- Văn tiền từ học bài (+10, R-TIEN-2), bán nông sản (R-VUON-7, R-NONG-7), bán măng (R-MANG-5), cho Tiểu Líu Lo (R-TIEN-8), Tạp hoá / Tiệm May /
  cửa hàng gia viên / nông trại (giá Văn tiền giữ nguyên).
- Số dư Văn tiền hiện có — **không quy đổi** sang điểm.
- `web/src/player/npc.ts`, `design/scene/bong-lai.json` — đang sửa ở nhánh song song `viec/model-long-cung`; việc này **không sửa** hai file
  đó (thoại Long Cung ở `zones/longCungThoai.ts` riêng). Chỗ có thể đụng: nếu chủ trò Đàn cầm cần NPC mới thì phải thêm mã ở `NPC_IDS`
  (`scene/spec.ts`) và có thể `npc.ts` (bảng mã → dáng, như `'cam-nu': 'diem-tinh'` — Cầm Nương đã có sẵn nên **không cần**); gộp sau
  `viec/model-long-cung` nếu lỡ phải sửa.
- `design/**` — phiên code chỉ đọc. Đặt Cầm Nương vào `design/scene/rung-truc.json` là việc `/canh` (nhiệm vụ 9).

## Bảng điểm (đề xuất — vào R-DIEM-2/3)
| Trò (mã) | Hết một ván / bài | Thêm | Trần |
|---|---|---|---|
| Câu cá `cau-ca`, Đưa cá `dua-ca`, Xâu chuỗi ngọc `xau-chuoi`, Mò ngọc trai `mo-ngoc` | điểm = **số sao đạt** (1–3); thua (0 sao) → **0** | **+1 mỗi sao mới** (lần đầu màn đó đạt sao thứ k, như R-TRO-7 cũ) — tối đa 6 / ván | 30 / trò / ngày VN |
| Ngũ Tử Kỳ `co` | thắng **3** · hoà **2** · thua **1** | — | 30 |
| Đàn cầm theo bài `dan-cam` | Tri âm **3** · Thanh nhã **2** · Tập đàn **1** | — (bỏ giới hạn 1 lần / bài / ngày — Q4) | 30 |

- Vượt trần → cắt cho vừa 30; đủ 30 → 0 điểm, nhãn **"Hôm nay {tên trò} đã đủ điểm"**; sao / tiến độ vẫn ghi (R-TRO-8). Ngày mới 0 giờ
  **giờ VN (GMT+7)** — dùng chung `zones/gioVN.ts` / hàm ngày VN phía Dart (như R-TIEN-8).
- Đàn tự do, rời giữa ván / bài → 0 điểm, không gửi.

## Bảng quà (đề xuất — vào R-DIEM-6; tên tiếng Việt, giá theo điểm của **trò đó**)
Mức giá: trần 30 / ngày → món nhỏ ~2 ngày, món lớn ~1–2 tuần chơi đều. Trang phục đổi **một lần** (như Tiệm May "Đã có"); đồ trang trí và
vật nuôi đổi **nhiều lần, mỗi lần 1 cái** (như Tạp hoá R-TIEN-4 / cửa hàng nông R-NONG-11) — Q3.

| Trò · chủ trò | Loại (1–3) | Món · giá (đơn vị của trò: Vảy cá / Bọt biển / Hạt ngọc / Ngọc trai / Quân cờ / Nốt nhạc) | Cần thiết kế? |
|---|---|---|---|
| **Câu cá** · Quy Thừa Tướng | vật nuôi · trang phục · đồ vườn | Cá chép giống · 15 (có sẵn `ca-chep-giong`) · Cá vàng giống · 25 (có sẵn `ca-vang-giong`) · Cần câu tre (tay) · 60 · Áo tơi ngư phủ (thân) · 120 · Đèn cá chép (vườn) · 90 | 2 món có sẵn; 3 món mới |
| **Đưa cá về hang** · Cua Tướng | đồ vườn · đồ trong nhà | Cờ lệnh cam (vườn, cắm) · 40 · Trống cua đỏ (nhà) · 70 · Bể cá tròn (nhà) · 140 · Hòn non bộ san hô (vườn, chặn đường) · 200 | 4 món mới |
| **Xâu chuỗi ngọc** · Long Nữ | trang phục · đồ trong nhà | Vòng ngọc trai (cổ) · 70 · Trâm ngọc rồng (đầu) · 110 · Đèn ngọc xà cừ (nhà) · 120 · Rương xà cừ (nhà) · 180 | 4 món mới |
| **Mò ngọc trai** · Tôm Binh Tuần Biển | đồ vườn · trang phục | Túi lưới mò ngọc (trang trí / lưng) · 50 · Đèn vỏ sò (vườn) · 80 · Vỏ trai khổng lồ có ngọc (vườn, chặn đường) · 200 | 3 món mới (đợt sau có thể thêm vật nuôi "Rùa con" ở ao — cần luật NONG mới) |
| **Ngũ Tử Kỳ (Cờ caro)** · Kỳ Muội | đồ trong nhà · đồ vườn | Hộp quân cờ trúc (nhà) · 40 · Tranh hai lão đánh cờ (nhà, treo) · 80 · Bàn cờ gỗ có đệm (nhà) · 130 · Bàn cờ đá dưới tùng (vườn, chặn đường) · 220 | 4 món mới |
| **Đàn cầm** · Cầm Nương | trang phục · đồ trong nhà · đồ vườn | Chuông gió trúc (vườn) · 50 · Sáo trúc (tay) · 60 · Áo cầm sư (thân) · 150 · Cổ cầm trên án (nhà) · 180 | 4 món mới |

Tổng: 23 món, 2 có sẵn (cá giống — làm được ngay), 21 món mới cần ảnh concept + hình minh hoạ + model (phiếu
`docs/phieu_thiet_ke/2026-11-24-concept-qua-diem-tro.md`). Trang phục mới cần cả bản Nữ nếu món theo giới (`BAN_NU`) — ở bảng trên chỉ
áo tơi / áo cầm sư là áo thân (2 bản), còn lại món phụ dùng chung.

## Chủ trò (người phát quà)
- Câu cá / Đưa cá / Xâu ngọc / Mò ngọc: 4 chủ trò Long Cung có sẵn (R-NPC-12, R-TRO-1) — thêm **"Đổi quà"** vào `longCungThoai.ts`.
- *(Đã đổi theo Q2: dùng **Kỳ Muội** `quan-su` — đoạn dưới là đề xuất cũ.)* **Ngũ Tử Kỳ → Tiểu Mặc ngồi bàn cờ** (đề xuất A — đã là đối thủ ở `gameTables[ban-co].npc`, có model `tieu-mac.glb`): hiện NPC bàn cờ do
  `gamePlay.ts` tạo, **không nói chuyện được**. Làm: đứng cạnh bàn (không ngồi) ≤ tầm nói chuyện → "Nói chuyện" → thoại riêng "Tiểu Mặc ·
  bàn cờ" (không lẫn thoại đón khách ở cổng trấn): "Chơi Cờ caro" (đi tới ghế + ngồi như bấm "Ngồi") · "Cách chơi" (bảng cách chơi — như nút
  trên biển R-GIAO-2) · **"Đổi quà"** · "Tạm biệt". Phương án B: NPC mới "Kỳ lão" đứng cạnh biển — cần ảnh 4 góc + model, chậm hơn (Q2).
- **Đàn cầm → Cầm Nương** (`cam-nu`, model `design/models/cam-nu.glb` có sẵn — nhạc công bục đàn Quảng Trường, R-NPC-9): đặt **thêm một
  NPC Cầm Nương** ở Thung Trúc Gió Hát cạnh tảng đá đàn (−7,5; −4,5) — đứng cách đá ~2 m, không chặn chỗ ngồi đàn; thoại: "Đổi quà" ·
  "Cách chơi" (bảng cách chơi đàn) · "Tạm biệt" (không có "Chơi" — vào đàn bằng nút "Ngồi đàn" như cũ, R-CAM-1). Xưng hô thanh niên: xưng
  "tỷ", gọi "em" (R-NPC-11). Việc dời / đặt NPC trong `design/scene/rung-truc.json` → `/canh` (việc nhỏ đặt NPC — miễn ảnh concept).
  Phương án khác: Măng bà bà (`truc-ong`) kiêm — không hợp chủ đề nhạc.

## Giả định / cần quyết định (đề xuất đã ghi; người dùng chọn)
- **Q1 Tên điểm**: "Điểm {tên trò}" (đề xuất) hay mỗi trò một tên riêng ("Vảy cá", "Ngọc trai", "Quân cờ", "Nốt nhạc")? Tên riêng vui hơn
  nhưng 6 tên mới, mỗi tên cần biểu tượng.
- **Q2 Chủ trò cờ**: Tiểu Mặc ngồi bàn (A, đề xuất — không cần model mới) hay NPC mới "Kỳ lão" (B)?
- **Q3 Đổi nhiều lần**: trang phục 1 lần; đồ trang trí + vật nuôi đổi nhiều lần (đề xuất) — hay mọi món 1 lần (bảng quà "sưu tập", hết thì xong)?
- **Q4 Đàn cầm**: bỏ giới hạn "mỗi bài 1 lần / ngày" (đề xuất — trần 30 / ngày đủ chặn) hay giữ?
- **Q5 Thua ở trò có sao**: 0 điểm (đề xuất, đúng "điểm = số sao") hay +1 an ủi như cờ thua?
- **Q6 Hiệu ứng nhận điểm** khi về cảnh: không bay (chỉ dòng trên thẻ kết quả — đề xuất, đỡ trùng xu Văn tiền) hay một "vật phẩm bay" kiểu
  R-TIEN-5 với biểu tượng điểm trò? — để phiếu giao diện quyết.
- **Q7 Thứ tự làm**: đợt 1 = luật + lưu + cầu nối + test + "Đổi quà" bằng **2 món có sẵn của Câu cá** (cá giống) qua bảng **tạm**? — Không
  dựng tạm giao diện (luật thiết kế trước): đợt 1 chỉ làm phần **không giao diện** (điểm ghi đúng, tiền trò dừng, Console `__hocXaDiem` xem /
  đổi thử); dòng "+n điểm" trên thẻ kết quả dùng **chuỗi** trong thẻ có sẵn (đổi chữ "+n Văn tiền" → "+n điểm {trò}" — không phải thành phần
  mới); bảng đổi quà chờ phiếu. Đề xuất vậy.
- Giả định: Văn tiền đã kiếm từ trò trước đây giữ nguyên; `gameCoinsToday` trong `getProgress` trả 0 / bỏ (bản JS cũ đọc thiếu trường = 0).
- Giả định: R-TIEN-7 ví thử có thêm điểm thử, mới mở = 0 điểm mọi trò; `?diem=<số>` đặt mọi quỹ thử bằng số đó (để thử đổi quà) — như `?tien=`.

## Mã luật
- **Nhóm mới `DIEM`** (`docs/testing/quy_tac/DIEM.md` — điểm trò chơi + đổi quà):
  - R-DIEM-1 Quỹ điểm riêng từng trò (danh mục trò, chung mọi cấp, không âm, không chuyển giữa trò, không đổi ra / từ Văn tiền).
  - R-DIEM-2 Cách tính điểm (bảng trên: sao + sao mới; cờ 3/2/1; đàn 3/2/1; rời giữa ván 0).
  - R-DIEM-3 Trần 30 / trò / ngày giờ VN (cắt, nhãn đủ điểm, sao vẫn ghi).
  - R-DIEM-4 Lưu (Flutter `diem.tro`, ghi ngay khi hết ván) + chế độ thử web (ví thử, `?tien=xoa`, `?diem=`).
  - R-DIEM-5 Đổi quà ở chủ trò (lựa chọn "Đổi quà", danh sách chủ trò, mở bảng quà của trò đó).
  - R-DIEM-6 Bảng quà từng trò (món · loại · giá; 1 lần / nhiều lần; đủ / thiếu / đã đổi; quà vào kho nào; quà không bán ở cửa hàng).
  - R-DIEM-7 Chỗ hiện điểm (thẻ kết quả "+n điểm {trò}", màn chọn màn, bảng quà) — theo thiết kế phiếu.
- **Sửa**: R-TIEN-1 (bỏ cờ / đàn khỏi nguồn tiền), R-TIEN-3 (**bỏ** — thay bằng trỏ sang R-DIEM-2/3), R-TIEN-5 (bỏ lý do "Thắng Cờ caro",
  "Tri âm"…, bỏ nhãn đủ thưởng trò), R-TIEN-7 (ví thử: "thắng cờ → +3 điểm Cờ caro", không +3 Văn tiền), R-TRO-7 (→ điểm), R-TRO-8 (lưu điểm
  cùng tiến độ / trỏ R-DIEM-4), R-TRO-1 + R-NPC-12 (+ "Đổi quà"), R-CAM-4 (→ điểm, Q4), R-GIAO-2 (Tiểu Mặc bàn cờ nói chuyện được), R-NPC-9
  hoặc mục mới R-NPC-13 (Cầm Nương thứ hai ở Thung Trúc, chủ trò Đàn cầm).
- Không đổi: R-TIEN-2/4/6/8, R-MANG-5, R-VUON-7, R-NONG-7/11.

## Nhiệm vụ
Thứ tự lớp: sổ luật → cầu nối → Flutter gốc luật → web chép → thoại / ghép → HUD (chờ thiết kế) → build.

- [x] 1. **Sổ luật**: viết `DIEM.md` (R-DIEM-1…7) + mục lục; sửa R-TIEN-1/3/5/7, R-TRO-1/7/8, R-CAM-4, R-GIAO-2, R-NPC-12 (+13) theo câu trả lời
  Q1–Q5 → `/dong-bo-quy-tac` (phiên chính chép một lượt). (`docs/testing/quy_tac/` · xong khi `dart tool/rule_trace.dart --pending` liệt đủ.)
- [x] 2. **Cầu nối**: `docs/bridge.md` — `earnGame` / `troAct` trả `{diem, tong, homNay, du}` (bỏ `amount`/`balance`/`gameToday`/`capped` của tiền
  trò; giữ `balance` chỉ để HUD ví không đổi), `getTro` bỏ `gameToday`; **mới** `getDiem {}` → `{diem: {'cau-ca': {tong, homNay}, …}, doi:
  {'cau-ca': ['ao-to-ngu-phu']}}`, `doiQua {game, qua}` → `{ok: true, tong, …}` · `{ok: false, reason: 'thieu' | 'da-doi' | 'bad'}`.
  (xong khi hai phía cùng tên — sửa trước nhiệm vụ 3, 4.)
- [x] 3. **Flutter gốc luật**: `app/lib/journey/diem_tro.dart` (danh mục trò + bảng điểm + trần + danh mục quà + `doiQua` thuần); `wallet.dart` bỏ
  thưởng trò; `tro.dart` trả điểm; `progress_store.dart` khoá `diem.tro`, `earnGame`/`troAct`/`doiQua`, quà vào `phuc.co` / `nha.so-luong` / kho
  nông. Test **trước**: `app/test/rules/diem_test.dart` (ví dụ sổ R-DIEM-2/3/6, ngày VN qua 0 giờ, đủ trần, thiếu điểm, đã đổi), sửa
  `tien_test.dart`, `tro_test.dart`. (lớp `app/lib/journey` · xong khi `flutter test test/rules` xanh.)
- [x] 4. **Flutter cầu nối**: `diem_event.dart` (mới), `tro_event.dart`, `scene_event.dart`, `scene_view.dart`, `main.dart`; `reward_overlay.dart`
  bỏ dòng tiền trò. Test `app/test/scene/scene_event_test.dart`. (xong khi `flutter analyze` sạch.)
- [x] 5. **Web chép luật + ví thử**: `zones/diemTro.ts` (+ test cùng ví dụ sổ), `walletRules.ts` bỏ tiền trò, `troLuu.ts`, `wallet.ts`,
  `bridge/browserStore.ts` (điểm thử, `?tien=xoa`, `?diem=`), `bridge/flutterBridge.ts`, `bridge/troBridge.ts`, `bridge/diemBridge.ts` (mới);
  Console `__hocXaDiem` (xem quỹ, `doi('cau-ca','ca-vang-giong')`). (lớp `zones/`, `bridge/` · xong khi `npm test` xanh.)
- [x] 6. **Danh mục quà có sẵn**: đánh dấu `ca-chep-giong`, `ca-vang-giong` đổi được ở quỹ Câu cá (món vẫn bán ở cửa hàng nông bằng Văn tiền).
  Món mới (21) **chưa** thêm vào danh mục — chờ concept (nhiệm vụ 10). (`zones/nong.ts` ↔ `nong.dart` · xong khi đổi thử ra cá giống vào kho.)
- [x] 7. **Thoại + ghép "Đổi quà"**: `dialogs.ts` action `doi-qua` + `qua`; `longCungThoai.ts` thêm "Đổi quà" 4 NPC; thoại Tiểu Mặc bàn cờ +
  Cầm Nương Thung Trúc; `gamePlay.ts` cho NPC bàn cờ vào bộ nói chuyện (Q2-A); ghép `web/src/doiQua.ts` + vài dòng `main.ts`. Bảng quà **chưa
  có** → bấm "Đổi quà" tạm thời: NPC nói một câu "Quà của {trò} sắp có — {Goi} đang có n điểm {trò}." (thoại, không phải giao diện mới) cho tới
  khi phiếu xong. Test `web/src/doiQua.test.ts` (chọn đúng trò theo NPC). (lớp ghép · xong khi đứng cạnh 6 chủ trò đều có "Đổi quà".)
- [x] 8. **Chuỗi trên thẻ kết quả có sẵn**: "+n Văn tiền" → "+n điểm {trò}", "Hôm nay trò chơi đã đủ thưởng" → "Hôm nay {trò} đã đủ điểm"
  (`ui/gameHud.ts`, `ui/danCamHud.ts`, `ui/tro/troKetQua.ts`, `walletRoom.ts` bỏ hàng xu trò khi "Rời bàn"). Biểu tượng xu trên dòng đó → bỏ
  (không vẽ biểu tượng mới — chờ phiếu). (lớp `ui/` · xong khi thẻ cờ / đàn / 4 trò Cung Ngọc ghi điểm, ví không đổi.)
- [x] 9. **Đặt Cầm Nương ở Thung Trúc** (`/canh`, `design/scene/rung-truc.json` `npcs` + mã thoại) — việc nhỏ đặt NPC, miễn concept; phiên
  `/canh` làm, không phải phiên code. (xong khi `scene:check` sạch, NPC đứng cạnh đá đàn không chặn chỗ ngồi.)
- [x] 10. **Đã áp 2026-12-02.2 (V-284)** — `ui/doiQuaPanel.ts`, `ui/diemHinh.ts`, `zones/doiQuaView.ts`, `doiQua.ts`; trước là chờ thiết kế (`2026-11-24-doi-qua-diem-tro`): bảng đổi quà (dọc + ngang), điểm ở màn chọn màn, dòng điểm + biểu tượng trên thẻ
  kết quả, hiệu ứng nhận điểm (Q6). Áp bằng `/ui-apply` khi chốt.
- [~] 11. **Hình minh hoạ 22 món đã có (2026-12-03.1 — nhóm `qua-diem-tro`, bảng tự lấy `qua-<mã món>`); 15 đồ trang trí đã vào danh mục + dựng khối + mở bán (V-286, 2026-12-03.2 — `scene/decorQuaVuon.ts`, `decorQuaNha.ts`); còn 7 trang phục (V-287)** (`2026-11-24-concept-qua-diem-tro` B/C): ảnh concept + hình minh hoạ 21 món quà mới → chốt → thêm danh mục
  (`trangPhuc.ts`/`outfit.dart`, `decor.ts`, …) + hình 3D: đồ trang trí dựng khối / model (`scene/decorItems.ts`), trang phục cắt món
  (`/tai-nguyen`, `model-tach.mjs` → `design/models/do/`). Ước ~1 draw call / món trang trí đặt (InstancedMesh sẵn có), không đáng kể.
- [ ] 12. **Build + kiểm cuối**.

## Đã làm đợt 1 (2026-11-24, nhánh `viec/diem-tro`)
- Sổ: nhóm mới `DIEM.md` (R-DIEM-1…7) + mục lục; sửa R-TIEN-1/3/5/7, R-TRO-1/7/8, R-CAM-4, R-GIAO-1, R-CO-3, R-NPC-2 (4 lựa chọn cho chủ trò),
  R-NPC-4, thêm R-NPC-13 (Kỳ Muội đối thủ mọi bàn cờ), R-NPC-14 (Cầm Nương Thung Trúc). **Chưa chép online** (phiên chính chép).
- Cầu nối `docs/bridge.md`: `earnGame` / `troAct` trả điểm; `getTro` bỏ `gameToday`; `getProgress` bỏ `gameCoinsToday`; mới `getDiem`, `doiQua`.
- Flutter: `journey/diem_tro.dart` (gốc), `wallet.dart` bỏ thưởng trò (RewardKind chỉ còn learn / certificate), `tro.dart` chỉ đếm sao mới,
  `progress_store.dart` khoá `diem.tro` + `earnGame` / `troAct` / `doiQua` / `diemReply`, `scene/diem_event.dart`, `scene_view.dart`, `main.dart`.
- Web: `zones/diemTro.ts` (chép), `walletRules.ts` (ví thử: `earnTrialDiem`, `troTrialAct`, `doiQuaTrial`, `setTrialDiem`; bỏ `cam`,
  `gameToday`), `?diem=<số>`, `bridge/diemBridge.ts`, ghép `doiQua.ts` (+ Console `__hocXaDiem`), thoại "Đổi quà" (Long Cung, Kỳ Muội, Cầm Nương —
  `zones/chuTroThoai.ts`), thẻ kết quả cờ / đàn / Cung Ngọc ghi "+n {đơn vị}" (chỉ chữ), Đàn cầm bỏ nhãn "thưởng 1 lần / ngày".
- Cảnh (việc nhỏ đặt NPC, miễn concept): `design/scene/scene.json` `gameTables[ban-co].npc` → `quan-su`; `design/scene/rung-truc.json` + Cầm Nương
  (−6,2; −2,6). `web/src/player/npc.ts`, `design/scene/bong-lai.json` **không sửa**.

## Kiểm tra cuối
dart tool/check.dart --changed · cd web && npx tsc --noEmit && npm test && npm run build · cd app && flutter analyze ·
flutter test -r failures-only test/rules test/scene test/lesson · dart tool/rule_trace.dart
Thử máy: chơi Câu cá màn mới ★★ → thẻ "+4 điểm Câu cá" (2 sao + 2 sao mới), ví Văn tiền không đổi; chơi đến 30 → "Hôm nay Câu cá đã đủ
điểm"; qua 0 giờ VN → lại được; cờ thua → "+1 điểm Cờ caro"; đứng cạnh Quy Thừa Tướng → "Đổi quà"; `npm run dev` `?diem=200` → đổi
Cá vàng giống → vào Kho nông trại.

## Làm được ngay / chờ
- **Làm được ngay** (sau khi duyệt Q1–Q5): nhiệm vụ 1–8 (luật, lưu, cầu nối, test, chuỗi, "Đổi quà" ở thoại), 9 qua `/canh`.
- **Chờ thiết kế**: 10 (bảng đổi quà — phiếu `docs/phieu_thiet_ke/2026-11-24-doi-qua-diem-tro.md`), 11 (21 món quà — phiếu
  `docs/phieu_thiet_ke/2026-11-24-concept-qua-diem-tro.md`).
- Đụng việc khác: phiếu `2026-11-24-tro-cung-ngoc-ket-qua.md` (chờ thiết kế) đang ghi "+n Văn tiền" / "đủ thưởng" → phiên thiết kế đọc
  phiếu mới này thay dòng đó (đã ghi trong phiếu giao diện).
