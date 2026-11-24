---
name: tai-nguyen
description: Tài nguyên 3D (資源) Học Xá 3D — phối hợp với Hunyuan3D chạy trên máy người dùng để tạo model .glb (nhân vật, công trình nổi bật) từ ảnh, làm sạch về ngân sách điện thoại, đặt vào design/models/, ghi giấy phép, chụp so với bản dựng bằng khối để người dùng chọn. Dùng khi người dùng gõ /tai-nguyen, hoặc nói "tạo model", "dùng Hunyuan", "AI vẽ 3D", "thay nhân vật bằng model", "model .glb", "Hunyuan lỗi / không chạy".
argument-hint: "[<mong muốn bằng lời> | kiem | nhan-vat [<ảnh | mô tả>] | cong-trinh <tên> [<ảnh | mô tả>] | lam-sach <file.glb> [loai] [ten] | ds | sua-loi <lỗi dán vào>]"
---

# /tai-nguyen — tạo tài nguyên 3D bằng Hunyuan3D

Tham số: $ARGUMENTS

Quyết định: `.claude/skills/hoc-xa-3d-dev/decisions/0003-tai-san-ai.md` (lai: cảnh dựng bằng code, AI chỉ cho nhân vật +
1–2 công trình nổi bật; ngân sách; giấy phép). Hướng dẫn cài / quy trình tay: `docs/ai3d.md`. Lỗi Hunyuan hay gặp:
`references/hunyuan.md` — đọc khi API không chạy hoặc người dùng dán lỗi.

| Lệnh | Làm gì |
|---|---|
| `/tai-nguyen <mong muốn bằng lời>` | **Một bước**: tự khảo cứu → tự chọn hướng → soạn phiếu ảnh 4 góc → đẩy lên `main` cho `/ui-design` (mục dưới) |
| `/tai-nguyen kiem` | API Hunyuan có chạy không; model nào đang có trong `design/models/` |
| `/tai-nguyen nhan-vat [<ảnh> \| <mô tả>]` | tạo nhân vật chính → `design/models/nhan-vat.glb` (app tự dùng) |
| `/tai-nguyen cong-trinh <tên> [<ảnh> \| <mô tả>]` | tạo công trình → `design/models/<tên>.glb` (chưa đặt vào cảnh — cần code, xem cuối) |
| `/tai-nguyen lam-sach <file.glb> [nhan-vat\|cong-trinh] [tên]` | file người dùng tự tạo (web Hunyuan, công cụ khác) → làm sạch + đưa vào |
| `/tai-nguyen ds` | liệt kê model, tam giác, dung lượng, dòng giấy phép |
| `/tai-nguyen sua-loi <lỗi>` | chẩn đoán lỗi Hunyuan theo `references/hunyuan.md` |

## Vai và giới hạn

- Claude **chạy Hunyuan trực tiếp** bằng Python của gói (`/c/ai3d/Hunyuan3D2_WinPortable/python_standalone/python.exe`
  — người dùng đã cho phép trong `.claude/settings.local.json`, 2026-11-12). Máy chủ API (`scripts/hunyuan.mjs`) chỉ còn
  cho luồng một ảnh (dự phòng).
- Claude **không tự vẽ ảnh** đầu vào. Thiếu ảnh / ảnh không đạt → **soạn phiếu cho `/ui-design`** (phiên thiết kế trong
  app Claude tạo ảnh được), mẫu `docs/phieu_thiet_ke/2026-11-12-anh-nhan-vat-3d.md`: bộ 4 góc trước / trái / sau / phải
  (+ cận mặt), tư thế chữ A, render kiểu đồ chơi 3D (không vẽ phẳng), không viền, nền trơn sáng, không watermark, chuẩn
  hoá: vuông 1024, đỉnh búi 10 %, đế 90 %, trục thân giữa ảnh, 4 góc cùng tỉ lệ. In khối "Dán vào canvas" cho người dùng chép sang.
  Phiếu kèm mục `## Câu lệnh Gemini` (khối ```` ```gemini <góc> ````, `loai: nhan-vat | cong-trinh`) → ảnh tạo **tự động** bằng
  `bash .claude/skills/ui-design/scripts/gemini-anh.sh tao <phiếu>` (vài bản mỗi góc, người dùng chọn, `chot` tự chuẩn hoá như
  trên vào `design/models/anh/`) — luồng: `/ui-design` mục "Phiếu ảnh — Claude tự chạy Gemini", `ui-design/references/gemini.md`.
  Ảnh / model **không có chữ Hán** trên biển, áo, đồ vật (chữ trên cảnh chỉ tiếng Việt — R-HUD-4, người dùng 2026-11-14).
  **Tóc và mặt cho 3D** (2026-11-13 — chỗ hay lỗi nhất; luôn chép vào phiếu ảnh):
  - tóc là khối liền ôm đầu; tóc mai ngắn hoặc ép sát má, **không lọn rủ hở khỏi mặt / cổ** (Hunyuan không dựng được lọn
    tóc tách rời → dính vào má thành vệt sọc); đuôi ngựa / búi được, miễn liền khối;
  - ranh tóc – da rõ, tóc tối đều (bóng sáng trên tóc vừa phải), da sáng đều — bước nướng tách tóc / da theo độ tối;
  - phụ kiện trên tóc (dây buộc, trâm) màu tách khỏi tóc (không đen / xám đậm), không che mặt;
  - (nên có, khi nhân vật mới) thêm 2 ảnh chếch 45° `<tên>-truoc-trai.png`, `<tên>-truoc-phai.png` cùng chuẩn hoá — phủ
    vùng thái dương. Hunyuan chỉ dựng hình từ 4 góc; `bake.py` CHƯA đọc ảnh 45° — làm khi có bộ ảnh đầu tiên (`/lead`).
- Ghi: `design/models/*.glb`, `design/models/LICENSES.md`, `design/CHANGELOG.md`, ảnh `design/screens/Model-<tên>*.png`.
  **Không** sửa code `web/` `app/`; cần code (vd. NPC chưa có chỗ đặt) → kế hoạch `/lead`.
- Ảnh có bản quyền (phim, game, truyện) không làm đầu vào cho tài nguyên đưa vào app — nhắc người dùng.

## Một bước: mong muốn → khảo cứu → phiếu `/ui-design` (mặc định, chốt 2026-11-12)

Người dùng chỉ nêu mong muốn (vd. `/tai-nguyen lão sư phụ giữ Tàng Kinh Các`, `/tai-nguyen lò luyện đan ở Đan Phòng`).
Tham số không khớp lệnh nào trong bảng → luồng này. **Không hỏi giữa chừng**; chỉ hỏi khi mong muốn mơ hồ đến mức
không đoán được nó là gì.

1. **Khoanh**: nhân vật (chính / NPC) hay công trình / đồ vật; đặt `<tên>` không dấu (vd. `su-phu`, `lo-dan`); thuộc
   khu nào trong `design/scene/tong_mon.md`; có đáng làm bằng AI không (quyết định 0003: nhân vật + 1–2 công trình nổi
   bật — vật nhỏ / lặp nhiều nên dựng bằng code → nói ngắn và đề xuất `/canh` thay vì làm).
2. **Khảo cứu tự động**: đọc skill `khao-cuu` (mục "Đọc trước", "Nghiên cứu một chủ đề", "Bản quyền") và làm theo —
   hồ sơ đã có trong `docs/tham_khao/` thì dùng lại, thiếu thì WebSearch rồi ghi hồ sơ `docs/tham_khao/<tên>.md` + dòng
   `README.md`. Có nhiều hướng đúng → **tự chọn** hướng hợp nhất với `design/scene/phong_cach.md`, bảng màu đã chốt, vai
   trong tông môn và nhân vật / model đã có; ghi hướng đã chọn + các hướng bỏ (một dòng lý do) vào mục "Hướng" của hồ sơ,
   trạng thái `đã chọn hướng (Claude, một bước)`.
3. **Phiếu**: `docs/phieu_thiet_ke/<YYYY-MM-DD>-anh-<tên>.md`, trạng thái `chờ thiết kế`, theo mẫu
   `docs/phieu_thiet_ke/2026-11-12-anh-nhan-vat-3d.md` (giữ nguyên toàn bộ "Yêu cầu kỹ thuật"; công trình / đồ vật bỏ
   ảnh `mat` và tư thế chữ A, thay bằng: đặt trên mặt đất, nhìn ngang tầm mắt, 4 góc trước / trái / sau / phải cùng tâm
   xoay). Phần ngoại hình viết từ hồ sơ: hình dáng, màu hex, chất liệu, chi tiết nhận diện, sai thường gặp cần tránh,
   tỉ lệ (chibi cho nhân vật). Giao nộp: `design/models/anh/<tên>-{truoc,trai,sau,phai}.png` (+ `-mat`). Thêm mục
   `## Câu lệnh Gemini` (tiếng Anh, mỗi góc một khối — `ui-design/references/gemini.md`), kiểm `gemini-anh.sh doc <phiếu>`.
4. **Đẩy sang `/ui-design`**: `git add` chỉ hồ sơ + phiếu của mình → commit `phieu: anh <tên> (tai-nguyen một bước)` →
   `git push origin main` (người dùng đã cho phép đẩy phiếu theo luồng này). Phiên `/ui-design` tự thấy phiếu
   `chờ thiết kế` trên `main`.
5. **Báo** (ngắn): nó là gì + hướng đã chọn trong 3–5 dòng, đường dẫn hồ sơ + phiếu, rồi in khối "Dán vào canvas" trong
   khối code (dự phòng khi phiên thiết kế không đọc repo). Bước của người dùng: mở `/ui-design` → làm theo phiếu → "chốt".
   Ảnh về `main` → người dùng gõ `/tai-nguyen nhan-vat <tên>` (hoặc `cong-trinh <tên>`) để dựng model (luồng chuẩn dưới).

## Luồng chuẩn MỚI: nhân vật / NPC bằng Tripo (chốt 2026-11-16, thay Hunyuan cho nhân vật)

Vì sao: Hunyuan trên laptop chậm + lag, màu chiếu hay lem, xương tự gắn sơ sài; Tripo (gói Professional của người dùng)
cho màu sạch, xương Mixamo chuẩn. Quyết định 0003 mục "Cập nhật 2026-11-16". `/tai-nguyen nhan-vat <tên>` đi luồng này.

1. **Người dùng** làm trên tripo3d.ai (hướng dẫn từng bước khi cần, đừng tự đoán giá) — **60 coin / nhân vật** (chốt 2026-11-16,
   lần đầu: `nhan-vat`; trước đó HD → Retopo → Rig = 95):
   - Model → Multiview: Front `<tên>-truoc`, Back `<tên>-sau`, **Left ← `<tên>-trai`, Right ← `<tên>-phai`** (nạp thẳng, không chéo).
     Quy ước ảnh (chốt 2026-11-22): `-trai` = bên TRÁI CỦA CHÍNH VẬT (camera đứng bên trái vật, mặt trước vật chỉ sang TRÁI ảnh),
     `-phai` = bên phải của vật (mặt trước chỉ sang PHẢI ảnh) — khớp "Left / Right" của Tripo. Bộ ảnh cũ (cây, gà, bò… trước
     2026-11-22) theo quy ước cũ (`-trai` = nhìn từ tây, mũi chỉ sang phải → nạp chéo Left ← `-phai`): nhìn hướng mũi trong ảnh để
     chọn. Nạp sai → Tripo nhân đôi đồ / mắt (chuồng bò 2026-11-19, thỏ 2026-11-22). Vẫn nhân đôi → chỉ Front + Back, hoặc
     một ảnh Front. HD Model, AI Model **H3.1 – Best Quality**.
   - **Geometry & Texture** (đặt trước khi Generate — thay bước Retopo): Ultra Mesh Quality **bật** · Texture **bật**, **2K** ·
     Remove Lighting **tắt** (giữ sáng tối mềm như ảnh thiết kế; app dùng vật liệu không-sáng) · PBR **tắt** · Topology
     **Triangle** · Polycount **16000**. 8K Texture, Generate in Parts **tắt**. Nút Generate phải hiện **40**.
   - Chưa ưng → **Free Retry** trước khi Generate mới.
   - **Rig** (20): Humanoid, Skeleton Preset **Mixamo** (code nhận xương `mixamorig` — đừng đổi), **không** Animate / mua động tác
     (app dùng động tác code `dongTac.ts`).
   - **Export**: GLB, Texture 2k, **Export Skeleton bật** → `C:\ai3d\tripo\<tên>-lowpoly.glb`.
   - Không cần tạo lại để rig — nút chạy trên model đã có.
2. **Claude**: `bash .claude/skills/tai-nguyen/scripts/tripo.sh <tên>` → `C:/ai3d/tripo/ra/<tên>-{final.glb,so.png}`; Read
   `-so.png`, soát dáng / màu / phụ kiện; trình người dùng; đồng ý → `--dat` (chép vào `design/models/<tên>.glb`).
   **Con vật / nhân vật: chạy bước xoá mắt sau lưng** (`tripo.sh <tên> … --xoa-mat-sau [--truoc -z]` — Tripo hay chiếu mặt
   trước ra lưng thành 2 chấm mắt: bò con, gà), **Read ảnh texture trước/sau soát**: `<tên>-final-tex-truoc.png` /
   `-tex-sau.png` (khoanh đỏ = chấm đã xoá) và `-4goc.png` (hàng dưới: mắt lưng mất, mắt thật còn). Hướng mặt: con vật Tripo
   nhìn **−z** (mặc định); nhân vật nhìn khác thì `--truoc +z` (hoặc `tu` — chỉ gợi ý). Công cụ thấy lưng nhiều chấm hơn mặt
   (nghi `--truoc` sai) → không ghi, báo; chạy lẻ: `cd web && npm run model:xoa-mat-sau -- <file.glb> [--truoc …] [--thu]`.
3. Ghi như luồng cũ: `LICENSES.md` (Tripo gói Professional), `design/CHANGELOG.md`, ảnh `design/screens/Model-<tên>-so-thiet-ke.png`,
   trạng thái phiếu ảnh, `cd web && npm run build`, commit chỉ đường dẫn của mình.
4. **Mắt** (nhân vật xương Mixamo — R-MAT-1): `tripo.sh` bước 4 dò mắt cho mí chớp (`npm run model:mat`) — Read ảnh soát
   `<tên>-mat-do.png` (elip đỏ phải ôm đúng hai mắt, không lông mày / tóc). `--dat` ghi `design/models/mat.json` (file sinh, commit
   cùng model). Dò lệch → `MAT_CHINH` trong `web/src/player/matDo.ts`; mắt vẽ sẵn nhắm (^^) → `tat`. Thiếu mục → nhân vật không chớp.
5. **Cử chỉ** (NPC — R-NPC-15, chuẩn từ 2026-11-24): NPC mới phải có một mục `CU_CHI` (`web/src/player/cuChi.ts`: tính cách, 2–3
   động tác rảnh hợp vai, cách nhìn, mắt) — việc code, ghi vào kế hoạch `/lead` khi giao model; ảnh soát mắt cho người dùng duyệt
   con ngươi động (chỉ mắt có lòng trắng / mống).
- **Không** giảm lưới Tripo bằng meshopt sau khi xuất (cắt đường UV → xé màu). File lỡ ra 2 000 000 mặt → nhờ người dùng
  Retopo (20) trên chính model đó (Triangle ~16 000, giữ texture), không tạo lại.
- Thứ tự làm model theo lúc cần dùng (người dùng chốt 2026-11-16: không trả coin cho model nằm chờ): NPC cần dáng riêng
  (`go-mo` gõ mõ, `cam-nu` gảy đàn) chỉ làm khi code dáng trên xương Mixamo đã xong.
- Động tác sẵn của Tripo người dùng chưa ưng (2026-11-16) — clip riêng (Mixamo cùng tên xương, hoặc động tác bằng code) cần kế hoạch `/lead`.
- Đừng chạy Hunyuan khi phiên khác đang chạy (`tasklist | grep python` / dòng lệnh `mv_gen.py`) — hai phiên chung GPU → lỗi CUDA.

### Công trình tĩnh bằng Tripo (nhà — V-88, 2026-11-16)

Như trên nhưng **không Rig**, Polycount **18000** (ngân sách công trình 20k — `model:clean` không giảm thêm, giữ UV), Export
Skeleton **tắt**; ảnh 4 góc theo phiếu (vd. `2026-11-16-anh-nha-ta`, khung `xem.py --vua`). Claude: `bash .claude/skills/tai-nguyen/scripts/tripo.sh
<tên> --loai cong-trinh` → Read `-so.png` → `--dat`. Nhà kín: `/canh` thêm `"model": "<tên>"` vào `buildings[]`, chỉnh
`NHA_MODEL_TUNE` (`web/src/scene/nhaModel.ts` — `yaw` nếu mặt tiền không nhìn +z), soát Canvas 3D `?vung=nha-ta` ngày + `&gio=21`
(bảng báo co / lệch dáng; > 15 % → ảnh / model sai tỉ lệ). Artifact Canvas 3D không nhúng .glb lớn → ở đó thấy khối.

### Đồ mặc — trang phục (PoC 2026-11-22, quyết định `hoc-xa-3d-dev/decisions/0007-trang-phuc-tach-nhan-vat.md`)

Nhân vật chính mặc đồ theo cách (c): **món lưới** (Thân, Chân) cắt từ một model Tripo **đủ người** mặc món đó, gắn vào bộ xương
nhân vật chính theo tên xương; **món cứng** (Đầu, Mặt, Cổ, Tay, Trang trí) là vật Tripo không rig gắn vào một xương. Code:
`web/src/player/{vungXuong,trangPhucRig}.ts`; danh mục `zones/trangPhuc.ts` ↔ `app/lib/journey/outfit.dart`; chỗ gắn vật cứng
`GAN_CUNG` (`trangPhucRig.ts`); duyệt Canvas 3D `?dang=trang-phuc` (`&mac=a+b,…&goc=truoc|trai|sau|phai|cheo&nhin=<i>&mot&dong=di|chay|ngoi&bc=…&viec=…&t=…`).

1. **Ảnh** (phiếu `/ui-design`): lưới — 4 góc **sửa từ `nhan-vat-*.png`, chỉ đổi món** (giữ đầu, tóc, dáng chữ A, tỉ lệ — đính kèm
   ảnh gốc khi làm Gemini); cứng — món riêng 4 góc trên nền trơn, không người.
2. **Tripo** (người dùng): lưới = luồng nhân vật (Multiview, Polycount 16000, **Rig Mixamo**) → `C:/ai3d/tripo/<mã>-lowpoly.glb`;
   cứng = luồng công trình (không Rig).
3. **Cắt** (Claude, `cd web`):
   - lưới: `node scripts/model-tach.mjs C:/ai3d/tripo/<mã>-lowpoly.glb --vung than,tay --ten <mã>` (Thân; giày: `--vung chan`).
     Mức Chân tự dò ở khe gấu áo – cổ giày (`--chan-y` để ép); `--chong 1` nới một vòng tam giác nếu mối nối hở. Soát ảnh `-soat`:
     giày lấy cả gấu áo (dò nhầm) → `--chan-y 0.08`; áo kèm quần dài phải xuống sát cổ giày gốc (0,083) → `--chan-y 0.085`.
     Lưới nặng (giày > 3 000, thân > 8 000 tam giác) → `--tam-giac <n>` (giảm không hàn, khoá mép — không xé màu).
   - cứng: `node scripts/model-tach.mjs <file> --cung --ten <mã> [--tam-giac 1500] [--bo-duoi <tỉ lệ>]` (`--bo-duoi` bỏ quai /
     dây thõng dưới vành — nón lá 0,27). Thêm dòng `GAN_CUNG` (xương, vùng làm thước, độ cao, bề ngang × vùng).
   - Read ảnh soát `<mã>-soat.png` (4 góc tư thế gốc). Soát vùng nhân vật: `--soat-vung` (cam Tay · lá Thân · lam Đầu · hồng Chân).
   - Ra `design/models/do/<mã>.glb` (≤ 512² ảnh màu, không-sáng, meshopt) — app tự đóng gói theo `model` của món trong danh mục.
4. **Soát** Canvas 3D 4 góc + đi / chạy / ngồi / 8 biểu cảm / làm vườn: mối nối cổ / gấu áo, **búi tóc / trâm lòi khỏi mũ**
   (mũ phải trùm búi — tăng `rong` / `cao` của `GAN_CUNG`), tay áo xuyên thân. Ngân sách nhân vật ≤ 20 000 tam giác, ≤ 6 draw call
   (lưới gốc 1 + mỗi món 1 + bóng giả 1). Ảnh `design/screens/TrangPhuc-<mã>-*.png`; dòng `LICENSES.md`.

## Luồng cũ (dự phòng): nhân vật bằng Hunyuan từ bộ ảnh 4 góc (chốt 2026-11-12.12)

Vì sao luồng này: 4 ảnh cho Hunyuan đủ dáng mọi phía; bản **đầy đủ** Hunyuan3D-2mv (không turbo) cho tóc / tai / đầu
khớp ảnh nên màu chiếu từ chính bộ ảnh lên không lem; vật liệu không-sáng giữ đúng màu ảnh thiết kế ở mọi góc.

1. **Ảnh**: `design/models/anh/<tên>-{truoc,trai,sau,phai}.png` (góc "trái" = bên trái của chính vật, mặt quay sang
   TRÁI ảnh; "phải" = mặt quay sang PHẢI ảnh). Thiếu / lệch chuẩn → phiếu `/ui-design`, dừng chờ. Đúng phong cách `design/scene/phong_cach.md`
   (đệ tử: **vạt trái đè vạt phải**); chủ đề chưa có hồ sơ → gợi ý `/khao-cuu`.
2. **Thử nhanh** (tuỳ, ~2 phút): `bash .claude/skills/tai-nguyen/scripts/nhan-vat.sh <tên> <scratchpad>/<tên>-nhanh --nhanh --seed 1234`
   — bản turbo, để xem bộ ảnh có dựng ra dáng đúng không trước khi chạy thật.
3. **Chạy thật** (nền, `run_in_background`; ~10 phút / seed):
   `bash .claude/skills/tai-nguyen/scripts/nhan-vat.sh <tên> <scratchpad>/<tên> --seed 1234,7`
   Lệnh làm hết: `mv_gen.py --day-du` (50 bước, octree 512) → `smooth.py --min 2` (16 000 tam giác) → `bake.py --jpg`
   (UV xatlas, trộn 4 góc theo hướng mặt + che khuất, khớp khung từng góc + riêng đầu, chân tóc / tóc mai) →
   `model:clean --khong-sang` (nén meshopt, `KHR_materials_unlit`, ~0,2 MB) → chụp Canvas 3D. Mỗi seed ra
   `<tên>-s<seed>-final.glb`, `-so.png` (trên ảnh thiết kế · dưới model, 4 góc thẳng), `-6goc.png` (cận 6 góc).
   Seed lỗi FlashVDM / không ra hình → thêm seed khác (42, 99).
4. **Xem + chọn**: Read các `-so.png` / `-6goc.png`, soát: dáng khớp ảnh, chân tóc / thái dương / tóc mai, mặt, viền áo,
   tay. Trình người dùng (đính đường dẫn ảnh), **hỏi chọn seed** — không tự quyết thẩm mỹ. Lỗi màu còn lại → sửa
   `bake.py` nướng đầu **theo vùng** (mặc định từ 2026-11-13): mặt nạ tóc từng ảnh (mảng tối lớn trên cổ) → mỗi đỉnh bỏ
   phiếu tóc / không-tóc qua các ảnh thấy nó → làm mượt trên lưới → tóc chỉ lấy màu ảnh thấy tóc, da chỉ ảnh thấy da.
   Xem mặt nạ: `--xem-vung`; chỉnh: `--toc-toi 85` (ngưỡng tối), `--toc-manh 0.004` (mảng nhỏ hơn = mắt, không phải tóc),
   `--muot 6`, `--vien-toc 0.006` (da mặt bỏ điểm ảnh sát mép tóc; mắt / mày chỉ từ ảnh trước); `--cu` = luật vá cũ. Cờ khác: `--bat-dong`, `--khong-chan-toc`, `--giu-toc-mai`, `--xem-toc-mai`, `--xien <ngưỡng|khong>`, `--nen`,
   `--mu`; truyền qua `nhan-vat.sh --nuong "<cờ>"`), không vẽ tay. Nhân vật **có tóc mai** trong thiết kế (Tiểu Mặc) →
   `--nuong "--giu-toc-mai"`. Xem model ở tư thế gốc, không xương (NPC, hoặc tách lỗi màu khỏi lỗi xương):
   `python.exe -s scripts/xem.py <màu.glb — bản TRƯỚC model:clean> design/models/anh <tên> <ra.png>`.
5. **Đưa vào**: chép bản chọn vào `design/models/<tên>.glb` (hoặc chạy lại với `--seed <n> --dat`); nhân vật chính:
   kiểm đi / đứng (`?di&pha=0.25` trên Canvas 3D — xương tự gắn `autoRig` đo theo dáng chibi chữ A; dáng khác hẳn → báo
   `/lead` chỉnh số đo `P`); chép ảnh so sánh sang `design/screens/Model-<tên>.png`, `-so-thiet-ke.png`; một dòng
   `design/models/LICENSES.md`; mục `design/CHANGELOG.md`; `cd web && npm run build`.
6. Commit chỉ các đường dẫn của mình: `asset: <tên> (Hunyuan3D-2mv đầy đủ, seed <n>)`.

NPC (vd. Tiểu Mặc): cùng luồng, `<tên>` riêng (`tieu-mac`); app chưa nạp NPC `.glb` → kế hoạch `/lead` để đặt vào cảnh.

**Công trình / đồ vật** (cổng, điện, lò đan — 2026-11-13, lần đầu: `cong-son-mon`):
`bash .claude/skills/tai-nguyen/scripts/cong-trinh.sh <tên> <scratchpad>/<tên> --seed 1234,7` (nền, ~5 phút / seed).
Khác nhân vật: làm mịn nhẹ (`--min 1`, cạnh mái / cột giữ sắc), 20 000 tam giác, `bake.py --cong-trinh` (bỏ dò cổ / tóc,
khớp khung cả vật), `model:clean --loai cong-trinh`, ảnh so bằng `xem.py` (không Canvas 3D — xương tự gắn uốn công
trình). `--bo-dung` = chỉ làm lại từ bước mịn. Soát thêm góc chếch ¾ (mặt trong cột, đế — chỗ ảnh thẳng không thấy).
**Không** dùng `--tu-bang` cho công trình (mất vân ngói, đế loang đen). Hỏi người dùng chọn seed như nhân vật.

## Âm phát âm từ vựng (không phải 3D — R-AM-5, V-149)

`bash .claude/skills/tai-nguyen/scripts/am-tu.sh` (cài một lần: `--cai`): danh sách `tu:am-list` → Kokoro-82M-v1.1-zh
(Apache-2.0, CPU, Python `C:/ai3d/tts/venv`) → MP3 `design/am/tu-vung/{tu,cau}/`; máy đọc chữ bằng misaki rồi **đối chiếu
pinyin sổ** (khác → đọc theo sổ, ghi `bao-cao.tsv`). `--nghe`: máy nhận dạng giọng soát sơ → `nghe-kiem.tsv`. Sửa một từ:
sửa pinyin sổ → `--chi <tên tệp> --ghi-de`. Người dùng nghe duyệt theo `design/am/mau-nghe.md`.
`--nguon cosyvoice` (V-20261122-207): CosyVoice 2 (Python `C:/ai3d/tts/cosyvoice/venv`, `am_cosy.py`) sinh vào thư mục tạm
`C:/ai3d/tts/cosy-tam` → `am_cham.py` chấm từng tệp (máy nghe khớp chữ + âm từ không vút giọng cuối) → chỉ bản đạt chép đè,
trượt giữ Kokoro; `bao-cao.tsv` có cột nguồn + điểm. Chậm (CPU, vài giờ cả bộ) — chạy nền. Kokoro `--ghi-de` sẽ đè bản CosyVoice.

## Dự phòng: chỉ có một ảnh

1. **API**: `node .claude/skills/tai-nguyen/scripts/hunyuan.mjs kiem`. Không chạy → hướng dẫn người dùng: PowerShell trong
   `C:\ai3d\Hunyuan3D2_WinPortable` → `.\RUN.bat` → *Program Parameters* → **"API 2.0 | For Blender Addon"** → *HTTP Service
   Listen Address* `127.0.0.1` → *Save and Start* → chờ `Uvicorn running on …:8081`.
2. **Tạo**: `node .claude/skills/tai-nguyen/scripts/hunyuan.mjs tao <ảnh> --ra <scratchpad>/<tên>-s<seed>.glb --seed <n>` (2–3 seed).
3. **Mịn**: `smooth.py <thô.glb> <mịn.glb> --tam-giac 16000`; **tô màu** chiếu một phía: `atlas.py <ảnh> <atlas.png>` (`--phang 32`)
   rồi `cd web && npm run model:paint -- <mịn> <atlas.png> --ra <màu>` (lưng mang hoạ tiết mặt trước). Đồ vật không cần mịn:
   `npm run model:clean -- <file> --loai <loai> --ten <tên> --ra <ra.glb>`.
4. Kết quả kém xa luồng chuẩn → khuyên người dùng xin bộ ảnh 4 góc qua `/ui-design`.

`LICENSES.md` — bảng `| File | Công cụ + phiên bản | Ảnh đầu vào | Ngày | Giấy phép |`, vd.
`| nhan-vat.glb | Hunyuan3D-2mv đầy đủ (WinPortable cu129, seed 1234, nhan-vat.sh) → smooth → bake → model:clean --khong-sang | anh/nhan-vat-{truoc,trai,sau,phai}.png | 2026-11-12 | Tencent Hunyuan Community License (không dùng ở EU / UK / Hàn) |`

## Ảnh từ Canvas 3D (dự phòng)

`cd web && npm run build:design`, `npx vite preview --outDir dist-design --port 4174 --strictPort` (nền), Chrome
headless: `--headless=new --use-angle=swiftshader --enable-unsafe-swiftshader --hide-scrollbars
--virtual-time-budget=9000 --window-size=768,768 --screenshot=<file>` URL
`http://localhost:4174/design.html?chup&nhan-vat=khoi&nv=<x>,<z>&cam=<x>,1.3,<z+3.6>&tam=<x>,<z>` (nhân vật đứng ở
`player.start` của `design/scene/scene.json`; công trình: `cam` chếch trước nhà, `tam` = tâm nhà). Tắt preview sau khi
chụp — chỉ dừng tiến trình giữ cổng 4174 (`Get-NetTCPConnection -LocalPort 4174`), **không** tắt mọi `node.exe`.

## So sánh trên Canvas 3D

Cùng cách chụp, bỏ `chup` để thấy bảng "Hiệu năng" (draw call, tam giác) hoặc giữ `chup` cho ảnh đẹp; cửa sổ 900×600,
`cam` cách 4–5 m. Model không màu → trắng (bình thường khi chưa bật texture). Xong thì trả `design/models/` về đúng
bản được chọn (không để bản thử).

## Đưa công trình vào cảnh

Cổng đã có code (2026-11-13): `gates[].model: "<tên>"` trong `scene.json` (`/canh`) → `web/src/scene/gate.ts` `addGateModel`
(model cổng khác cần biển trống cùng chỗ — `MODEL_SIGN`). Nhà / đồ vật (`buildings[].model`, lò đan) **chưa** — cần
kế hoạch `/lead` (dùng lại `scene/staticModel.ts`), không tự sửa.
