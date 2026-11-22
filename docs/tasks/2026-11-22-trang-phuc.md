# Trang phục — đợt 1: sách mẫu trang phục + mặc / cởi
- Yêu cầu: "Xây cơ chế mua trang phục" (V-20261122-240). Người dùng quyết: (1) tiền **chỉ Văn tiền**; (2) bán ở **tiệm mới
  trong Khởi Nguyên Trấn**; (3) **đợt 1 = sách mẫu trang phục** (lật trang theo bộ, mua lẻ từng món) **+ mặc / cởi**; lưu bộ phối,
  sách gia cụ, bán lại để đợt sau; (4) mặc đồ: **tách model nhân vật thành phần rời** để thay từng phần như 摩尔.
- Tư liệu: `docs/tham_khao/moly/trang-phuc.md` (bố cục catalogue 摩爾時尚, túi đồ lọc 9 vị trí, nháp R-TP-1…5);
  `docs/tham_khao/moly/gia-cu.md` — **đợt sau** (sách gia cụ dùng lại khung "sách mẫu" của kế hoạch này).
- Loại: thêm (dữ liệu + luật + nhân vật + HUD + cảnh) · Cỡ: **lớn** · Trạng thái: **đang làm** (A xong 1–6 — PoC đạt; B xong 7–11; C xong 12–13 (14 không cần — HUD web); D xong 15–16; E làm được)

## Phạm vi
**Sẽ sửa (khi làm)**
- `docs/testing/quy_tac/TP.md` (mới) + `docs/testing/quy_tac.md` — nhóm luật TP; `TUI.md` R-TUI-1 (tab Trang phục có đồ thật).
- `web/src/zones/trangPhuc.ts` (mới) — danh mục món / bộ / vị trí / giá, luật mặc – cởi (thuần, vitest).
- `app/lib/journey/wallet.dart` (`buyOutfit` — gốc luật mua) ↔ `web/src/zones/walletRules.ts` (chép, ví thử R-TIEN-7).
- `app/lib/journey/outfit.dart` (mới) + `progress_store.dart` (`phuc.co`, `phuc.mac`) — lưu đồ đã có / đang mặc.
- `docs/bridge.md` + `web/src/bridge/` + `app/lib/scene/outfit_event.dart` (mới) — `getOutfit`, `outfitAct`.
- `web/src/player/trangPhucRig.ts` (mới) — gắn món lên bộ xương nhân vật chính (lưới có xương / vật cứng gắn xương), ẩn vùng bị che.
- `web/src/player/mixamoCharacter.ts`, `glbCharacter.ts` — thêm hợp đồng mặc đồ (tuỳ chọn, `Character` không bắt buộc — quy tắc cứng 5).
- `web/scripts/model-tach.mjs` (mới) — cắt model Tripo theo vùng trọng số xương → file món; `npm run model:tach`.
- `.claude/skills/tai-nguyen/` — mục "đồ mặc" (ảnh Gemini đổi đồ từ ảnh gốc → Tripo → `model:tach`).
- `web/src/trangPhuc.ts` (mới, file ghép ở gốc `web/src/`) + vài dòng `main.ts`.
- `web/src/zones/tuiDo.ts`, `web/src/ui/bagPanel.ts`, `ui/bagPortrait.ts` — tab Trang phục (chờ thiết kế).
- HUD sách mẫu `web/src/ui/sachMau*.ts` (chờ thiết kế); tiệm trong trấn: `design/scene/scene.json` + `scene/kien_truc/` (chờ concept).
- `.claude/skills/lead/SKILL.md` — thêm dòng "trang phục" vào Bản đồ tính năng (cùng lúc với nhiệm vụ đầu tiên có code).

**Cần kiểm tra**
- `web/src/player/miMat.ts` (mí mắt bám lưới có xương đầu tiên — đầu phải còn ở lưới gốc), `doLamVuon.ts` (đồ cầm tay phải
  `RightHand` — đụng vị trí **Tay**), `bieuCamDang.ts` / `lamVuonDang.ts` / `dang7.ts` (dáng vung tay — áo rộng, tay áo xuyên),
  `ngoiMat.ts` (ngôi 1 ẩn thân mình — phải ẩn cả món), `mixamoRig.ts` `suaNach` (sửa nách trên lưới gốc — món thân cũng cần),
  `bagPortrait.ts` (nhân vật 3D trong túi phải mặc đúng đồ), `cuoiHac.ts` (cưỡi hạc dùng nhân vật chính).
- Hiệu năng: draw call nhân vật chính 1 → tối đa 6 (đo fps trước / sau — quy tắc cứng 4).

**Không đụng**: NPC (vẫn một khối Tripo), Tạp hoá / cửa hàng gia viên (đồ trang trí, hạt), lưu bộ phối, bán lại, sách gia cụ
(đợt sau), tiền khác ngoài Văn tiền.

## A. Nghiên cứu kỹ thuật tách nhân vật

### Hiện trạng (đo 2026-11-22)
`design/models/nhan-vat.glb` (Tripo H3.1 multiview → Rig Humanoid preset Mixamo → `tripo.sh` → `model:clean --khong-sang`):
**1 lưới, 1 primitive, 15 970 tam giác / 9 744 đỉnh, 1 vật liệu không-sáng, 1 ảnh màu JPEG, 54 xương Mixamo, không clip**
(mọi dáng bằng code trên 18 khớp — `mixamoRig.ts` / `dongTac.ts`). Mí mắt (`miMat.ts`) bám lưới có xương đầu tiên + `mat.json`.
Máy người dùng **chưa có Blender** (chỉ `C:/ai3d/{tripo,gemini,tts}`, Hunyuan3D WinPortable) → ưu tiên công cụ Node có sẵn
(`@gltf-transform`, `meshoptimizer` — đã ghim) + three.js.

### Ba cách
| | (a) Người trơn + đồ là lưới riêng cùng bộ xương | (b) Cắt model hiện có theo vùng xương, thay texture / lưới từng vùng | (c) Model đủ người cho mỗi biến thể phần, cắt + ghép theo mối nối chuẩn |
|---|---|---|---|
| Làm gì | Một model "người trơn" (áo lót / đồ ngủ gọn sát người) có rig. Mỗi món là lưới riêng ôm lên người trơn, chép trọng số xương từ người trơn (skin transfer: mỗi đỉnh món lấy trọng số đỉnh gần nhất của người trơn) | Chia `nhan-vat.glb` theo xương có trọng số lớn nhất mỗi đỉnh → Đầu (Head/Neck + tóc), Thân (Spine*, tay), Chân (UpLeg/Leg/Foot). Món = cùng lưới vùng đó, **chỉ đổi ảnh màu** (vẽ lại texture theo UV) hoặc lưới thay | Mỗi món Thân / Chân: tạo **cả nhân vật** mặc món đó (ảnh Gemini 4 góc sửa từ ảnh gốc, chỉ đổi áo) → Tripo + Rig Mixamo → script cắt lấy đúng vùng món → lưới có xương. Lúc chạy: gắn lưới món vào **bộ xương nhân vật chính theo tên xương**, ẩn vùng gốc bị che |
| Nguồn đồ | Tripo theo ảnh 4 góc từng món **không người** → không rig được (Tripo rig cần dáng người) → phải ôm + chép trọng số; đồ không có người mặc dễ lệch dáng | Ảnh màu vẽ tay / chiếu ảnh Gemini (`model:paint` đã có) | Đúng luồng Tripo người dùng đang chạy tốt (`tripo.sh`, R-NPC-10) |
| Ưu | Linh hoạt nhất, đồ chồng lớp, chuẩn ngành (Mole, MMO) | Rẻ nhất, không mối nối mới, 1 draw call, an toàn hiệu năng | Đồ **ra đúng dáng** (Tripo dựng người mặc thật, có cả nếp áo, váy dài trùm chân); trọng số do Tripo rig sẵn; tỉ lệ lệch nhẹ **tự khớp**: gắn lưới món vào xương nhân vật chính mà giữ `boneInverses` của món → món kéo theo vị trí xương nhân vật chính (như retarget) |
| Nhược | Cần làm người trơn mới (thêm 1 lượt Tripo + ảnh); ôm đồ vào người tự động dễ xuyên (thân lòi qua áo) → phải ẩn / co vùng người dưới đồ; không Blender → script ôm tự viết, rủi ro cao | **Không đổi được dáng**: mũ, áo dài ↔ áo ngắn, nón lá rộng không làm được — chỉ "đổi màu áo"; không giống 摩尔 | Mỗi món Thân / Chân tốn 1 lượt Tripo + 1 bộ ảnh Gemini; mối nối (cổ, eo / gấu, cổ chân) giữa hai lần Tripo khác nhau phải che bằng chồng mép + ẩn vùng; texture mỗi món riêng (thêm draw call, bộ nhớ) |
| Chi phí | lớn (2–3 tuần việc + nhiều vòng thử) | nhỏ (3–4 ngày) | vừa → lớn (1–2 tuần cho đường ống + PoC; sau đó mỗi món ~1 giờ người dùng chạy Tripo) |

### Đề xuất: **(c) + phần cứng gắn xương** ("cắt từ model đủ người, gắn chung bộ xương")
Vì sao: dùng lại đúng luồng ảnh Gemini → Tripo → `tripo.sh` đã chạy cho ~10 nhân vật; không cần Blender; đồ ra đúng dáng cổ trang
(áo giao lĩnh, váy trùm chân) mà (b) không làm được; ít rủi ro xuyên hơn (a) vì người không nằm dưới đồ — vùng gốc bị **thay**, không bị phủ.
Chỉ **2 vị trí là lưới có xương** (Thân, Chân); 5 vị trí còn lại là **vật cứng gắn vào xương** như đồ làm vườn (`doLamVuon.ts`) —
tạo bằng Tripo công trình (không rig) / khối code, rất rẻ và không có mối nối:

| Vị trí (`slot`) | Cách | Gắn vào | Ví dụ |
|---|---|---|---|
| `dau` Đầu | vật cứng | xương `Head` | nón lá, khăn vuông, trâm |
| `mat` Mặt | vật cứng (đợt 1 để trống) | `Head` | khăn che mặt, hoa điền |
| `co` Cổ | vật cứng | `Neck` / `Spine2` | khăn lụa quàng, vòng cổ |
| `tay` Tay | vật cứng | `RightHand` (ẩn khi cầm nông cụ — R-VUON-13) | quạt tròn, sáo trúc |
| `than` Thân | **lưới có xương** thay vùng thân + tay (+ vạt áo dài) | cả bộ xương | áo giao lĩnh, áo ngắn vải thô |
| `chan` Chân | **lưới có xương** thay vùng cẳng + bàn chân | `*Leg`, `*Foot` | giày vải, giày cỏ |
| `trang-tri` Trang trí | vật cứng | `Hips` (hông) / `Spine1` (lưng) | túi thơm, hồ lô, túi sách |

Đầu / mặt / tóc của lưới gốc **giữ nguyên** (mí mắt, `mat.json`, nhận diện Tiểu Mặc không đổi). Mũ đè búi tóc → món `dau` có cờ
`tocGon` (dùng biến thể đầu búi thấp — xem rủi ro).

**Công cụ**: (1) `web/scripts/model-tach.mjs` (Node, gltf-transform): đọc glb Tripo có rig, gán mỗi tam giác vào vùng theo xương có
trọng số lớn nhất (bảng vùng ↔ xương Mixamo), lấy vùng cần, giữ skin + `inverseBindMatrices`, cắt ảnh màu theo UV vùng (≤ 512²),
nén meshopt, ghi `design/models/do/<mã>.glb` + ảnh soát; cũng tách **`nhan-vat.glb` → `nhan-vat-vung.glb`** (một lưới, nhóm tam giác
theo vùng để ẩn / hiện bằng `geometry.groups` — không thêm draw call). (2) three.js lúc chạy: `SkinnedMesh.bind(skeletonNhânVật,
bindMatrix)` với `skeleton = new Skeleton(xươngChínhTheoTên, boneInversesCủaMón)`; vật cứng = `Object3D` con của xương.
(3) Blender: **không bắt buộc**; chỉ cài khi PoC cho thấy cần sửa trọng số / mối nối bằng tay (câu hỏi Q5).

**Ngân sách điện thoại (nhân vật chính)**: tổng ≤ 20 000 tam giác (Đầu+tóc gốc ~6 k, Thân ~6–7 k, Chân ~2 k, mỗi vật cứng ≤ 1 500);
draw call 1 → ≤ 6 (lưới gốc 1 · thân 1 · chân 1 · vật cứng ≤ 3, các vật cứng có thể gộp một tờ ảnh sau); ảnh màu mỗi món ≤ 512²;
NPC không đổi. Đo fps Android tầm trung trước / sau PoC (mục tiêu ≥ 30, quy tắc cứng 4).

**Rủi ro + cách đỡ**
- **Mối nối** cổ / cổ tay / cổ chân hở hoặc lệch màu (hai lần Tripo khác nhau) → cắt ở chỗ đồ chồng mép (cổ áo, ống tay, gấu
  quần), giữ thêm 1 vòng tam giác chồng; ẩn vùng gốc bị che theo `che: ['than','tay']`; ảnh Gemini đổi đồ **đính kèm ảnh gốc** giữ
  dáng / tỉ lệ (memory "Ảnh Gemini cho Tripo").
- **Tỉ lệ lệch** giữa các lần Tripo → giữ `boneInverses` của món để món tự theo xương nhân vật chính; lệch lớn (vai rộng hơn) → script
  co theo khoảng cách xương; vẫn lệch → làm lại ảnh.
- **Cổ áo** cao / áo giao lĩnh chéo ngực chạm cằm khi cúi (biểu cảm cúi chào) → thử dáng `?dang=bieu-cam`.
- **Tóc xuyên mũ**: búi tóc đỉnh đầu cao ~2,1 m → nón / khăn phải ôm búi; không ôm được → biến thể đầu `tocGon` (cắt búi, 1 lượt
  Tripo cho cả bộ mũ) hoặc chỉ làm mũ đội sau búi (khăn buộc, trâm).
- **Tay áo rộng xuyên thân** khi vung tay / làm vườn (đã có L-23 khe tay – áo, `suaNach`) → áp `suaNach` cho lưới thân.
- **Vạt áo dài** gắn vào xương chân → giãn khi bước dài / ngồi (như hiện nay) — chấp nhận như model gốc.
- Ngôi 1 (`ngoiMat.ts`), túi đồ (`bagPortrait.ts`), cưỡi hạc dùng cùng nhân vật → món phải theo (gắn trong nhân vật, không gắn ngoài).

### Thử nghiệm nhỏ trước (PoC — 1 áo + 1 mũ)
- **Áo**: "Áo giao lĩnh xanh trúc" (`than`) — ảnh Gemini 4 góc từ `design/models/anh/nhan-vat-*.png` chỉ đổi áo → Tripo → `model:tach`.
- **Mũ**: "Nón lá tre" (`dau`, vật cứng) — thử đúng rủi ro tóc xuyên mũ.
- Canvas 3D `?dang=trang-phuc` (đi / chạy / nhảy / ngồi / biểu cảm / làm vườn, bật tắt từng món), ảnh so 4 góc, fps trước / sau.
- **Đạt khi**: không hở mối nối nhìn từ camera thường (cự ly game), không xuyên ở 8 biểu cảm + làm vườn, mí mắt vẫn chớp, ≤ 6 draw
  call, fps không giảm quá 10 %. Không đạt → báo người dùng, cân lại (b) (chỉ đổi màu áo) cho đợt 1.

## B. Dữ liệu + luật + lưu + cầu nối
- **Vị trí**: `dau` Đầu · `mat` Mặt · `co` Cổ · `tay` Tay · `than` Thân · `chan` Chân · `trang-tri` Trang trí (7 — như 摩尔 bỏ "Nền").
- **Món** (`OutfitItem`): `id`, `ten`, `slot`, `bo` (mã bộ), `gia` (Văn tiền), `model` (`design/models/do/<id>.glb`), `kieu`
  `'luoi' | 'cung'`, `che?` (vùng gốc ẩn), `tocGon?`. **Bộ** (`OutfitSet`): `id`, `ten`, `mon[]` (2–4 món), thứ tự trang sách.
- **Bộ gốc** "Bộ nhập môn" (áo + giày nhân vật đang mặc): không bán, luôn có; cởi Thân / Chân → về món gốc (không có "người trơn").
- **Giá** (thu nhập thường ~100–150 Văn / ngày: trò chơi trần 60 + học 10 / bài + vườn / măng): `than` 150–200, `chan` / `dau` 60–100,
  `co` / `tay` / `trang-tri` 40–80 → một bộ ≈ 250–400 (≈ 2–3 ngày — R-TP-2).
- **Luật mới nhóm TP** (`docs/testing/quy_tac/TP.md`, sửa sổ trước → `/dong-bo-quy-tac` → test → code):
  - **R-TP-1** Sách mẫu trang phục lật trang: bìa → các trang hàng, **mỗi trang 2 bộ**, mỗi bộ 2–4 món (người mẫu mặc cả bộ giữa
    trang, các món tách hai bên); mỗi món tên + giá + nút **"Mua"** (mua lẻ, không có nút mua cả bộ ở đợt 1); món đã có → nút mờ
    **"Đã có"**; thiếu tiền → nút mờ "Thiếu n Văn"; lật bằng mép trang / vuốt; chữ chỉ tiếng Việt (R-HUD-4).
  - **R-TP-2** Trang phục chỉ mua bằng **Văn tiền** (`buyOutfit`): đủ tiền → trừ đúng giá, món vào túi (mỗi món **một cái**, không mua
    trùng — `owned`); thiếu → từ chối `short` kèm số thiếu; món gốc / mã lạ → `invalid`. Không tiền thật.
  - **R-TP-3** Túi đồ tab **Trang phục**: lọc theo vị trí (**Tất cả · Cả bộ · Đầu · Mặt · Cổ · Tay · Thân · Chân · Trang trí**); ô đang
    mặc có dấu; chạm ô → chi tiết + **"Mặc"** / **"Cởi"**; mặc món mới cùng vị trí thay món cũ (mỗi vị trí một món); "Cả bộ" = mỗi bộ
    một ô, chạm → mặc mọi món đã có của bộ; nhân vật trong cảnh + thẻ nhân vật đổi ngay.
  - **R-TP-6** (mới) Đồ đang mặc **lưu lại**: mở lại app / sang cảnh khác / cưỡi hạc / ngôi 1 vẫn đúng bộ đang mặc; Thân / Chân cởi →
    về bộ gốc; vật cứng ở Tay ẩn khi đang cầm nông cụ, hiện lại sau.
  - R-TP-4 (lưu bộ phối), R-TP-5 (bán lại) — **đợt sau**, ghi trong sổ ở cột "chờ".
- **Lưu (Dart)**: `app/lib/journey/outfit.dart` (gốc luật mặc / cởi + danh mục giá — một nguồn) ↔ `web/src/zones/trangPhuc.ts` (chép,
  ví thử R-TIEN-7); `progress_store.dart`: `phuc.co` (danh sách mã đã có), `phuc.mac` (vị trí → mã). Mua trong `wallet.dart`
  `buyOutfit` ↔ `walletRules.ts` `buyOutfitTrial`.
- **Cầu nối** (`docs/bridge.md` trước, hai phía cùng lúc): `getOutfit` `{}` → `{outfit: {co: [...], mac: {than: 'ao-giao-linh', …}}, balance}`;
  `outfitAct` `{act: 'buy', item}` · `{act: 'wear', item}` · `{act: 'off', slot}` · `{act: 'set', bo}` → `{ok, outfit, balance, amount}` /
  `{ok: false, reason: 'short' | 'owned' | 'not-owned' | 'invalid' | 'bad', short?}`. Trang hỏi lúc khởi động + sau `resume`.

## C. Giao diện — **chờ thiết kế** (phiếu `docs/phieu_thiet_ke/2026-11-22-sach-mau-trang-phuc.md`)
Sách mẫu trang phục (bìa + trang hàng 2 bộ, lật trang, nút Mua / Đã có / Thiếu tiền) + Túi đồ tab Trang phục (lọc vị trí, ô đang
mặc, Mặc / Cởi, thẻ nhân vật mặc đúng đồ). Hình tab `trang-phuc` vẫn chờ phiếu `2026-11-21-hinh-tab-trang-phuc` (Claude Desktop).
Không dựng tạm; luật + dữ liệu + nhân vật (A, B) làm trước được, thử bằng Canvas 3D + Console `__hocXaPhuc`.

## D. Tiệm trong Khởi Nguyên Trấn — **chờ concept** (phiếu `docs/phieu_thiet_ke/2026-11-22-concept-tiem-may.md`, việc khác soạn)
Công trình mới → ảnh concept Gemini chốt ở `design/concept/tiem-may/` trước (decisions/0006). Sau đó: chỗ đặt trong
`design/scene/scene.json` (`/canh`), dựng bằng `kien_truc/` (hoặc model Tripo công trình), NPC chủ tiệm + quyển sách mẫu trên quầy →
chạm / nút "Xem sách mẫu" mở sách (R-TP-1); biển tên tiếng Việt (R-HUD-4).

## E. Bộ đồ đầu tiên + đường làm tài nguyên
10 món / 3 bộ, dân dã cổ trang thời Tống, chibi tỉ lệ Tiểu Mặc, chất đất sét mờ trầm ấm (memory phong cách — không gấm vàng cung
đình, không hiện đại):

| Bộ | Món (vị trí · cách) | Giá gợi ý |
|---|---|---|
| **Thư sinh** (trúc xanh) | Khăn vuông thư sinh (`dau` · cứng) · Áo giao lĩnh xanh trúc (`than` · lưới) · Giày vải đen (`chan` · lưới) · Túi sách đeo hông (`trang-tri` · cứng) | 80 · 180 · 70 · 50 = 380 |
| **Nông gia** (vải thô nâu) | Nón lá tre (`dau` · cứng) · Áo ngắn vải thô buộc ống (`than` · lưới) · Giày cỏ (`chan` · lưới) | 70 · 150 · 60 = 280 |
| **Du xuân** (hồng đào nhạt) | Trâm hoa đào (`dau` · cứng) · Khăn lụa quàng cổ (`co` · cứng) · Quạt tròn (`tay` · cứng) | 60 · 60 · 70 = 190 |

(Bộ Du xuân không có Thân — mặc chung với áo gốc / áo bộ khác; có thể thêm "Áo bối tử hồng đào" đợt sau.)
Đường làm: **lưới** (`than`, `chan`): ảnh Gemini 4 góc sửa từ `nhan-vat-*.png` chỉ đổi món (phiếu ảnh `docs/phieu_thiet_ke/<ngày>-anh-do-<mã>.md`,
Claude Desktop làm Gemini) → người dùng chạy Tripo (Multiview + Rig Mixamo) → `tripo.sh` → `npm run model:tach -- <file> --vung than --ten <mã>`
→ ảnh soát → `design/models/do/`. **Cứng**: ảnh Gemini 1–4 góc món riêng → Tripo công trình (không rig) / khối code nhỏ →
`model:clean --loai cong-trinh --tam-giac 1500` → điểm gắn + xoay ghi trong danh mục. Ghi giấy phép `design/models/LICENSES.md`.

## Nhiệm vụ
**A — tách nhân vật (lớn, 6 nhiệm vụ)**
- [x] 1. `model-tach.mjs`: chia `nhan-vat.glb` theo vùng xương (bảng vùng ↔ xương Mixamo), xuất `nhan-vat-vung.glb` (nhóm tam giác) + ảnh
  soát tô màu vùng (web/scripts · node · test: số tam giác vùng cộng đủ 15 970 · xong khi ảnh soát vùng chia hợp lý ở cổ / eo / cổ chân).
- [x] 2. `player/trangPhucRig.ts`: gắn lưới món theo tên xương (giữ `boneInverses` món), gắn vật cứng vào xương, ẩn / hiện nhóm vùng gốc
  (player · vitest với bộ xương giả · xong khi gắn / tháo không rò bộ nhớ, `dispose` sạch).
- [x] 3. Hợp đồng mặc đồ trên `mixamoCharacter` (`wear(slot, item | null)`), `bagPortrait` + `ngoiMat` dùng cùng (player / ui · test).
- [x] 4. PoC tài nguyên: phiếu ảnh Gemini áo giao lĩnh + nón lá → người dùng chạy Tripo → `model:tach` (tai-nguyen · **chờ người dùng**).
- [x] 5. Canvas 3D `?dang=trang-phuc` + đo fps / draw call trước – sau; ảnh so 4 góc (web/src/*Preview.ts · xong khi đạt tiêu chí PoC).
- [x] 6. Ghi `.claude/skills/tai-nguyen/` mục "đồ mặc" + `decisions/0007-trang-phuc-tach-nhan-vat.md` (kết quả PoC).

  Kết quả A (2026-11-22, **PoC đạt** — decisions/0007): vùng chia lúc chạy bằng `player/vungXuong.ts` (cùng hàm với script; bộ chỉ số
  gốc xếp `[tay, thân, đầu, chân]`, ẩn = `drawRange`, không file `nhan-vat-vung.glb`); `model-tach.mjs` (`--vung`, `--cung`, `--soat-vung`)
  → `design/models/do/{ao-giao-linh (9 404 tg, 155 KB), non-la (1 424 tg, 76 KB)}.glb`; `trangPhucRig.ts` + `MacDo.wear` (chỉ nhân vật
  chính), ngôi 1 nhận lớp vẽ, túi (`bagPortrait`) mặc cùng bộ qua `phuc.macCho`; nhân vật mặc áo + nón 17 729 tam giác · 4 draw call
  (gốc 15 986 · 2); bench GPU máy tính 60 fps trước = sau, SwiftShader nhiễu; ảnh `design/screens/TrangPhuc-poc-*.png`. Nón lần đầu
  lòi búi → `GAN_CUNG` rộng 1,9 đầu, lùi về gáy. **Chờ**: đo fps Android thật; món Chân (giày) chưa thử mối nối.

**B — dữ liệu, luật, lưu, cầu nối (vừa, 5 nhiệm vụ — làm song song với A sau khi duyệt)**
- [x] 7. Sổ `TP.md` (R-TP-1/2/3/6, R-TP-4/5 "chờ"), sửa R-TUI-1, mục lục → `/dong-bo-quy-tac` (phiên chính chép).
- [x] 8. `outfit.dart` + `wallet.dart` `buyOutfit` + `progress_store` + test Dart (journey · `flutter test test/journey`).
- [x] 9. `zones/trangPhuc.ts` + `walletRules.ts` chép + vitest (zones · cùng ví dụ như Dart).
- [x] 10. `docs/bridge.md` `getOutfit` / `outfitAct` → `outfit_event.dart` + `web/src/bridge/` (bridge · test hai phía).
- [x] 11. Ghép `web/src/trangPhuc.ts` + `main.ts` (đọc đồ đang mặc lúc khởi động / `resume`, áp lên nhân vật; Console `__hocXaPhuc`);
  dòng Bản đồ tính năng trong `lead/SKILL.md`. — **Chờ nhiệm vụ 3** (hợp đồng mặc đồ, phần A); dòng Bản đồ tính năng **đã thêm**.
  Kết quả B (2026-11-22): danh mục 10 món / 3 bộ + Bộ nhập môn (`ao-nhap-mon`, `giay-nhap-mon`) ở `outfit.dart` ↔ `trangPhuc.ts`;
  `getOutfit` `co` = đồ đã mua (không gồm đồ nhập môn), `mac` luôn có Thân / Chân; mua không tự mặc, `amount` âm; test
  `app/test/rules/trang_phuc_test.dart` ↔ `web/src/zones/trangPhuc.test.ts`, `bridge/outfitBridge.test.ts`. Luật R-TP-* + R-TUI-1 đổi
  **chưa chép online** (phiên chính `/dong-bo-quy-tac`).

**C — giao diện (vừa, 3 nhiệm vụ) — thiết kế 2026-11-22.28 + .29 đã áp**
- [x] 12. Sách mẫu HUD `ui/sachMau*.ts` + css, lật trang, Mua — xong 2026-11-22 (thiết kế .28 + .29): `ui/sachMau.ts`, `sachMauTrang.ts`, `zones/sachMau.ts` (+ test), ghép `sachMauGhep.ts`; người mẫu = ảnh giữ chỗ (chờ model đồ).
- [x] 13. Túi đồ tab Trang phục: `tuiDo.ts` lọc vị trí + `bagPanel.ts` Mặc / Cởi — xong 2026-11-22: `ui/bagOutfit.ts`; mặc / cởi gọi `sachMauGhep.thaoTac` → `onOutfitChange` (phần A áp lên nhân vật + thẻ nhân vật).
- [ ] 14. Flutter (nếu thiết kế có màn native) — mặc định HUD web dùng cầu nối B (chờ thiết kế).

**D — tiệm (vừa, 2 nhiệm vụ) — chờ concept (`2026-11-22-concept-tiem-may`)**
- [x] 15. Đặt tiệm trong `scene.json` + dựng (`/canh`, kiến trúc / model) + NPC chủ tiệm — xong 2026-11-22 (thiết kế .27): `kien_truc/tiem_may.ts`, `tiem_may_noi.ts`, NPC `tho-may` Tô đại nương (thế khối), R-TP-7, `web/src/tiemMay.test.ts`.
- [x] 16. Lối mở sách mẫu ở quầy + biển tên tiếng Việt + `scene:check` — xong 2026-11-22: lựa chọn thoại Tô đại nương "Cho cháu xem sách mẫu" mở sách (R-TP-7); chạm quyển sách trên quầy chưa làm (tuỳ chọn).

**E — bộ đồ đầu tiên (lớn về tài nguyên, 2 nhiệm vụ — sau PoC đạt)**
- [x] 17. Phiếu ảnh Gemini 10 món (lưới: 4 góc đổi đồ từ ảnh gốc; cứng: món riêng) — Claude Desktop làm ảnh, người dùng duyệt. — **phiếu soạn xong — chờ Claude Desktop làm ảnh** (`docs/phieu_thiet_ke/2026-11-22-anh-4-goc-trang-phuc.md`: 8 món, trừ áo giao lĩnh + nón lá đã có model).
- [x] 18. Tripo + `model:tach` / `model:clean` từng món → `design/models/do/`, danh mục `trangPhuc.ts` + `outfit.dart`, LICENSES.
  Kết quả (2026-11-22, thiết kế 2026-11-22.36): 8 file `design/models/do/` (bảng số ở mục CHANGELOG), `GAN_CUNG` thêm 5 vật cứng, danh mục
  không cần đổi (món có file thì mặc được — `doMacOf`; `outfit.dart` không giữ đường dẫn model); `model-tach.mjs --tam-giac` cho món lưới
  (giảm không hàn, khoá mép — không xé màu); test `web/src/trangPhucDo.test.ts`. Nhân vật (tam giác vẽ / draw call, gồm bóng giả):
  Thư sinh 19 027 / 6 · Nông gia 15 511 / 5 · Du xuân 19 730 / 5 (ước theo số tam giác vùng gốc + file món). **Còn**: mặc đủ 4 vật cứng + 2 lưới (Đầu + Cổ + Tay + Trang trí) = 8 draw
  call > 6; quạt / túi chạm tay khi vung; trâm + khăn vuông trên model nữ chưa soát (nữ có trâm sẵn); fps Android thật chưa đo.

**Sau bộ đầu tiên (người dùng 2026-11-23)**
- [x] 19. Trâm hoa đào + Khăn vuông **tạm ẩn với nữ** (model nữ có trâm sẵn trên búi → hai trâm; khăn vuông chưa soát trên búi nữ): sổ
  R-TP-1 / R-TP-6 trước (Xác nhận "chờ", phiên chính chép online), `AN_NU` ở `zones/trangPhuc.ts` → `fitsGender` (sách mẫu, túi đồ, mặc
  lên người cùng ẩn — như món lưới chưa có bản nữ); Dart không có luật giới (chỉ TS). Test `zones/trangPhuc.test.ts`.
- [x] 20. **Gộp vật cứng một draw call**: `player/gopCung.ts` — mọi vật cứng đang mặc + đang hiện thành một `SkinnedMesh` `do-cung`
  (xương cứng: mỗi đỉnh trọn một xương = xương gắn của món, đỉnh tính sẵn trong khung xương, `boneInverses` đơn vị); một vật liệu với
  tờ ảnh canvas ghép ảnh màu các món (viền đệm 8 px, dùng chung nhân vật chính + thẻ túi đồ, đếm tham chiếu, trả khi tháo); dựng lại
  mỗi lần mặc / cởi / ẩn tạm (Tay khi cầm nông cụ). Chạm để cởi (V-254): `slotAt` tra món theo khoảng tam giác trong lưới gộp.
  Đo Canvas 3D `?dang=trang-phuc` (draw call nhân vật gồm bóng giả, trước → sau): **Thư sinh 6 → 5 · Du xuân 5 → 3 · đủ 4 vật cứng +
  2 lưới 8 → 5** (≤ 6 đạt); cả cảnh 144 → 138; tam giác không đổi (19 027 · 19 730 · 21 875). Ảnh headless trước / sau (góc chéo
  Thư sinh, Du xuân, sau lưng bộ đủ): món giống hệt điểm ảnh, chỉ khác nền động (cỏ, NPC). Test `player/trangPhucRig.test.ts`.
  **Còn**: mỗi lần cầm / cất nông cụ dựng lại tờ ảnh (vài ms); fps Android thật chưa đo.

Phụ thuộc: 1 → 2 → 3 → 5; 4 cần 1 (biết vùng cắt) và người dùng chạy Tripo; 17–18 cần PoC đạt (5); 12–13 cần thiết kế + B; 15–16 cần
concept; 11 cần 3 + 10. B (7–10) độc lập với A, làm song song được (tối đa 2 worktree: `trang-phuc-nhan-vat`, `trang-phuc-luat`).

## Giả định / cần quyết định
- Q1. Duyệt cách (c) + vật cứng gắn xương, và chạy PoC (1 áo + 1 nón: 2 lượt Tripo + 2 bộ ảnh Gemini) trước khi làm cả bộ?
- Q2. Bộ gốc "Bộ nhập môn" không bán, luôn có; cởi Thân / Chân → về đồ gốc (không có người trơn) — đồng ý?
- Q3. Bấm "Mua" có hỏi xác nhận không (Tạp hoá hiện mua thẳng)? Sách mẫu có nút "Mặc thử" trên người không (摩尔 không có)?
- Q4. Khi tiệm chưa dựng xong: chờ tiệm, hay tạm mở sách mẫu từ Tạp hoá / thanh công cụ để thử sớm?
- Q5. Cài Blender trên máy (dự phòng sửa trọng số / mối nối bằng tay) hay chỉ dùng script Node?
- Q6. Danh sách 10 món / 3 bộ ở mục E + giá gợi ý — sửa / thêm gì?

## Kiểm tra cuối
dart tool/check.dart --changed · cd web && npx tsc --noEmit && npm test && npm run build · cd app && flutter analyze ·
flutter test -r failures-only test/journey test/scene · dart tool/rule_trace.dart · fps Android trước / sau (PoC)

## Người dùng duyệt (2026-11-22)
- Cách (c) tách nhân vật: **duyệt**, làm thử (PoC) 1 áo giao lĩnh + 1 nón lá trước.
- Bộ đang mặc = "Bộ nhập môn" luôn có, không bán; cởi áo / quần → về đồ gốc, không "người trơn": **đồng ý**.
- Mua: **có hộp xác nhận, không có "Mặc thử"** (xem người mẫu trên trang như 摩尔).
- Sách mẫu chỉ mở ở tiệm — **chờ tiệm** (concept `2026-11-22-concept-tiem-may`); **không cài Blender**, chỉ script Node.
