# 0007 — Trang phục: tách nhân vật theo vùng xương, món gắn chung bộ xương

- Ngày: 2026-11-22 · Trạng thái: **chốt sau PoC** (V-20261122-240 phần A) · Kế hoạch: `docs/tasks/2026-11-22-trang-phuc.md`

## Bối cảnh
Nhân vật chính là một lưới Tripo (15 970 tam giác, 1 vật liệu không-sáng, 54 xương Mixamo, động tác bằng code). Muốn thay
từng phần như 摩尔 (7 vị trí). Không có Blender trên máy — chỉ công cụ Node (`@gltf-transform`, `meshoptimizer`) + three.js.

## Quyết định — cách (c) + vật cứng gắn xương
- **Vùng gốc**: mỗi tam giác của lưới gốc thuộc vùng của xương có tổng trọng số lớn nhất (`player/vungXuong.ts`): Đầu (`Head` —
  gồm cổ da, tóc, búi, trâm), Tay (cánh / cẳng / bàn tay, ngón), Thân (hông, lưng, đòn, `Neck` = cổ áo, + đùi / cẳng trên mức
  Chân = vạt áo dài), Chân (bàn chân + đùi / cẳng dưới mức Chân). Mức Chân **tự dò**: dải độ cao thưa đỉnh nhất giữa cổ chân và
  gối (khe gấu áo – cổ giày; `nhan-vat` 0,083 / 0,98). Lúc nạp nhân vật chính, bộ chỉ số được **xếp lại theo vùng**
  `[tay, thân, đầu, chân]` → ẩn vùng = đổi `drawRange` (một khoảng liền cho mọi tổ hợp cần dùng), **không thêm draw call**.
  Không cần file `nhan-vat-vung.glb` riêng (kế hoạch cũ) — chia lúc chạy bằng cùng hàm với script, model gốc thay là chia lại.
- **Món lưới** (Thân, Chân): Tripo **đủ người** mặc món (ảnh 4 góc sửa từ ảnh gốc, chỉ đổi món) + Rig Mixamo →
  `web/scripts/model-tach.mjs --vung than,tay` giữ tam giác vùng cần, giữ xương + IBM, ảnh màu cắt khung UV → ≤ 512², không-sáng,
  meshopt → `design/models/do/<mã>.glb`. Lúc chạy (`player/trangPhucRig.ts`): `SkinnedMesh` mới dùng chung hình học, bộ xương =
  **xương nhân vật chính theo tên**, `boneInverses` + `bindMatrix` **của món** → món theo đúng tư thế nhân vật chính (lệch tỉ lệ
  nhẹ giữa hai lần Tripo tự khớp). Trọng số nách / eo sửa như lưới gốc (`suaNach`, L-19 / L-21). Ẩn vùng gốc theo `che`.
  Vùng Đầu luôn là lưới gốc → mí mắt (`mat.json`), nhận diện không đổi; **không có mối nối cổ tay** (món Thân gồm cả bàn tay).
- **Món cứng** (Đầu, Mặt, Cổ, Tay, Trang trí): Tripo không rig → `model-tach.mjs --cung` (giảm về ≤ 1 500, `--bo-duoi` bỏ quai) →
  con của một xương; chỗ đặt theo khung bao vùng gốc ở tư thế gốc (`GAN_CUNG`: độ cao + bề ngang theo vùng, dời, xoay) → dùng
  được cho model nhân vật khác cùng xương chuẩn. Vật ở Tay ẩn khi cầm nông cụ (R-TP-6).
- Hợp đồng: `MacDo.wear(slot, DoMac | null)` (`player/character.ts`) — chỉ nhân vật chính xương Mixamo (`opts.player`); đệ tử khối /
  NPC không mặc. Món nhận lớp vẽ của lưới gốc (ngôi 1 — `scene/layers.ts`). Ghép `web/src/trangPhuc.ts` (đọc `getOutfit` / ví thử
  lúc khởi động + `resume`, thẻ nhân vật trong túi mặc cùng bộ).

## Kết quả PoC (2026-11-22 — áo giao lĩnh xanh trúc + nón lá)
| | Gốc | + áo | + nón | + áo + nón |
|---|---|---|---|---|
| Tam giác vẽ (nhân vật + bóng giả) | 15 986 | 16 305 | 17 410 | 17 729 |
| Draw call | 2 | 3 | 3 | 4 |
Ngân sách ≤ 20 000 / ≤ 6: **đạt**. File: áo 9 404 tam giác 155 KB, nón 1 424 tam giác 76 KB. Bench (`npm run bench`, `?phuc=`):
GPU máy tính 59–60 fps trước = sau; SwiftShader CPU ×4 dao động 10–25 fps cả hai lần (nhiễu lớn hơn chênh lệch) — **fps máy
Android thật chưa đo** (chờ thử máy).
Soát Canvas 3D `?dang=trang-phuc` (`design/screens/TrangPhuc-poc-{truoc,trai,sau,phai,di,di-ben,dong-tac}.png`, trái gốc / phải mặc):
- Mối nối cổ (cổ da gốc ↔ cổ áo món): không thấy hở ở cự ly game và cận cảnh; cổ tay: không có mối nối. Gấu áo ↔ giày gốc: liền.
- Tay áo khi đi / chạy / 8 biểu cảm / tưới / thu: như model gốc (cùng kiểu trọng số Tripo + `suaNach`), không xuyên thêm.
- Nón: **lần đầu búi tóc lòi khỏi vỏ nón** (đặt giữa đầu, 1,75 đầu) → dò bằng tia trên lưới, sửa `rong 1,9`, lùi 0,12 cao đầu về gáy:
  búi + trâm nằm trong vỏ nón ở mọi dáng. Nón trùm mặt khi cúi chào (đúng vật lý, chấp nhận).
- **Đạt PoC** → dùng cách này cho bộ đồ đầu tiên (kế hoạch mục E). Blender không cần.

## Bộ đồ đầu tiên (2026-11-22, nhiệm vụ 18 — thiết kế 2026-11-22.36)
- 8 món cùng đường ống, không đổi code gắn — chỉ thêm dòng `GAN_CUNG`. Giày: mối nối gấu áo / quần ↔ cổ giày liền ở cự ly game và cận
  cảnh (`TrangPhuc-giay-co.png`); mức Chân của model món phải ép về gần mức gốc 0,083 khi dò nhầm.
- Lưới Tripo **giảm được** nếu không hàn đỉnh + khoá mép (`--tam-giac`): giày cỏ 6 238 → 2 500, áo vải thô 10 436 → 7 300, không xé màu.
- Draw call: lưới gốc + bóng + mỗi món 1 → mặc đủ 2 lưới + 4 vật cứng = 8 (> 6). Nếu đo máy thật thấy chậm: gộp các vật cứng vào một
  lưới / một tờ ảnh lúc mặc (chưa làm).

## Còn lưu ý
- Mũ / khăn mới: chạy lại kiểm búi (ảnh Canvas 3D góc sau + bên) — đổi `GAN_CUNG`; mũ ôm sát đầu nhỏ hơn búi → cần biến thể đầu
  `tocGon` (chưa làm).
- Món Chân (giày) chưa thử: mối nối là gấu quần / áo ↔ cổ giày (mức Chân tự dò) — soát khi có món đầu tiên.
- Món lưới mới phải là Tripo **đủ người cùng tỉ lệ** (ảnh sửa từ `nhan-vat-*.png`); lệch dáng lớn (vai rộng hơn) → làm lại ảnh.
