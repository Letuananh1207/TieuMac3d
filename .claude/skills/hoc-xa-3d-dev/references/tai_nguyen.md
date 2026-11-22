# Tài nguyên: model .glb, font, file sinh

Quyết định: `decisions/0003-tai-san-ai.md` (model AI) · `decisions/0002-thiet-ke-3d.md` (cảnh bằng code). Tạo model:
skill `/tai-nguyen` (Hunyuan3D trên máy người dùng). Mọi thứ đóng gói vào bản build — app chạy **offline**.

## Model .glb

| Thứ | Ở đâu |
|---|---|
| file model (người dùng / `/tai-nguyen` đặt) | `design/models/<tên>.glb` + `design/models/LICENSES.md` |
| nhân vật chính | `design/models/nhan-vat.glb` → `player/playerCharacter.ts` (`import.meta.glob` `?url`, Vite gói vào `dist/assets`) |
| nạp + chuẩn hoá | `player/glbCharacter.ts`: `GLTFLoader` + `MeshoptDecoder` (`three/examples/jsm`), co về cao `GLB_HEIGHT` 2,1 m, chân y 0, tâm về gốc, mặt trước +z; vật liệu → Lambert (giữ màu / map / màu đỉnh); thiếu pháp tuyến → `computeVertexNormals` |
| động tác | clip tên chứa `idle` / `walk` → `AnimationMixer`, trộn theo tốc độ; không có clip → `player/autoRig.ts` tự gắn 7 xương (hông, đầu, tay, chân) theo tỉ lệ chibi chữ A (`P`), trọng số mềm, rồi đi / đứng lập trình (chân so le, tay vung ngược, thở, nghiêng đầu). Thuộc tính meshopt lượng tử hoá phải đổi sang Float32 trước khi biến đổi (`toFloat`) |
| chọn / dự phòng | `createPlayerCharacter(?nhan-vat)`: `gau` · `khoi` · mặc định .glb; lỗi nạp → đệ tử khối (`console.warn`) |
| tô màu bằng chiếu ảnh | `npm run model:paint -- <model.glb> <atlas.png> [--4goc] [--ra]` (`--4goc`: atlas 2 × 2 trước / trái / sau / phải từ `atlas4.py`, bộ ảnh chuẩn hoá đỉnh 10 % đế 90 %, mỗi tam giác lấy ảnh phía nó quay về) (`scripts/model-paint.mjs`): tách đỉnh, UV chiếu từ trước theo khung bao (tam giác quay trước → nửa trái atlas, quay sau → nửa phải), vật liệu nhám; atlas làm bằng `.claude/skills/tai-nguyen/scripts/atlas.py` |
| nướng texture 4 góc | `.claude/skills/tai-nguyen/scripts/bake.py` (Python của gói Hunyuan: xatlas UV, trộn 4 ảnh theo n·hướng⁴ + che khuất, `--jpg`) — cách tô màu tốt nhất khi có bộ ảnh 4 góc |
| làm sạch | `cd web && npm run model:clean -- <in.glb> [--loai nhan-vat\|cong-trinh] [--ten] [--ra]` (`scripts/model-clean.mjs`, glTF-Transform + meshoptimizer — gói dev ghim): dedup, weld, simplify về ngân sách, prune, nén meshopt; báo vượt |
| đồ mặc (trang phục — decisions/0007) | `cd web && node scripts/model-tach.mjs <Tripo.glb> --vung than,tay --ten <mã>` (món lưới: cắt vùng theo trọng số xương `player/vungXuong.ts`, giữ xương + IBM) · `--cung [--tam-giac 1500] [--bo-duoi <tỉ lệ>]` (vật cứng) · `--soat-vung` (ảnh soát vùng nhân vật) → `design/models/do/<mã>.glb` (≤ 512², không-sáng, meshopt), app đóng gói qua `import.meta.glob` ở `web/src/trangPhuc.ts`. Lúc chạy `player/trangPhucRig.ts`: lưới gốc xếp chỉ số theo vùng (ẩn = `drawRange`), món lưới gắn xương nhân vật chính theo tên, món cứng con của xương theo `GAN_CUNG`. Soát Canvas 3D `?dang=trang-phuc` |
| mắt (mí chớp — R-MAT-1) | `cd web && npm run model:mat [-- <tên>…] [--file <x.glb> --ten <tên> --thu] [--anh <thư mục>]` (`scripts/mat-do.mjs` + thuần `player/{matDo,matLuoi}.ts`): ảnh mặt trước dựng từ chính model (lưới đầu + texture), dò cặp mắt (không lông mày / miệng / tóc), lưới mí theo khung xương `Head` + màu da quanh mắt → **file sinh `design/models/mat.json`** (không sửa tay; mỗi model kèm số đỉnh — thay model mà quên chạy lại thì test `miMat.test.ts` đỏ, app không chớp). Ảnh soát `<tên>-mat-do.png`. Dò lệch → `MAT_CHINH` (`matDo.ts`: dời / co giãn elip, `tat` = không chớp — `su-phu`, `go-mo` mắt vẽ sẵn ^^). `tripo.sh` tự chạy (bước 4) |

Ngân sách: nhân vật ≤ 10k tam giác ≤ 1,5 MB, công trình ≤ 20k ≤ 3 MB, ≤ 1024² texture; cả cảnh ≤ 150 draw call ≤ 150k
tam giác. Model AI một khối = 1 draw call (đệ tử khối ~25). Công trình `.glb`: `scene/staticModel.ts` (`staticModelUrl`, `loadStaticModel`, `footprints` = hộp va chạm chân đế đo từ
lưới); cổng: `gates[].model` → `gate.ts` `addGateModel` (co theo `gateSpan`, biển chữ dán lên biển trống), nạp sau
`mergeStatic`, lỗi → bản khối. Nhà kín `nha-o` (`buildings[].model`, V-88): `scene/nhaModel.ts` — va chạm / nền / biển / đèn
lồng dựng ngay từ bản khối (`nhaOBody` + `nhaODecor`, `rooms.ts` `buildWalkIn` / `addShellColliders`), model co riêng ba trục
khớp `houseFrame` (thân + mái khối ∪ bậc đá; `NHA_MODEL_TUNE.yaw`, cảnh báo lệch dáng > 15 %), tấm sáng hai ô cửa sổ ban đêm
(`windowGlowMaterial`, R-NGAY-3); nạp xong mới thêm (`World.ready`, màn tải chờ ≤ 2 s — `waitHouses`); thiếu file → khối,
lỗi → khối muộn. Thử: Canvas 3D `?vung=nha-ta&mau-nha=khoi-gop|<mã>`, `&khoi`. Tripo công trình: `tripo.sh <tên> --loai cong-trinh`.
Hạc truyền tống `design/models/hac.glb` (Tripo, tư thế bay lướt, KHÔNG rig): `scene/hacModel.ts` nạp một lần (`preloadCrane`
ở `main.ts`), chuẩn hoá (sải dọc x — `spanYaw`; mũi +z — chỉnh `CRANE_MODEL_TUNE.yaw`; sải 5,6 m; đáy y 0), `scene/hacCanh.ts`
đo vai / đầu cánh / đỉnh lưng + trọng số mềm → 5 xương (gốc, vai + đầu cánh hai bên), `Crane.useModel` vỗ bằng xương
(1 draw call, vật liệu bản sao riêng mỗi hạc — ngày đêm). Thiếu file / lỗi → hạc khối. Thử: Canvas 3D `?dang=hac`
(`&mau=khoi-gop|hac|<mã>`, `&khoi`, `&gap=1`, `&vo=len|xuong`, `&goc=truoc|sau-tren|ben`).

Mẫu nạp model mới (giữ hợp đồng `Character` / bản khối dự phòng):

```ts
const MODELS = import.meta.glob('../../../design/models/<tên>.glb', { query: '?url', import: 'default', eager: true });
const url = Object.values(MODELS)[0] as string | undefined; // không có file → undefined → dùng bản khối
```

## Font

| Dùng ở | Cách | File sinh (không sửa tay) |
|---|---|---|
| web (scene, HUD) | `@fontsource` Be Vietnam Pro 500/700, Lora 700 (import trong `style.css`); chữ Hán "Han Serif" = Noto Serif SC 700 cắt đúng chữ dùng (`scripts/subset-han.mjs`, quét `src/**/*.ts`, `*.html`, `design/scene/scene.json`) | `web/src/fonts/**` |
| Flutter (màn bài học) | `scripts/fonts-app.mjs`: @fontsource woff2 → `.ttf` theo từng bảng chữ (latin / latin-ext / vietnamese), chữ Hán của `src/zones/` + `app/lib/`, nguyên âm pinyin dấu mũ ngược (ǎ ǐ ǒ ǔ ǚ — Be Vietnam Pro / Lora thiếu) từ Noto Serif SC; mỗi phần một họ, dùng qua `fontFamilyFallback` | `app/assets/fonts/**`, `app/lib/theme/app_fonts.g.dart`, khối `fonts:` trong `app/pubspec.yaml` |

Chữ Hán mới trong bài học / code / đặc tả → `npm run build` tự cắt lại cả hai. Chữ gõ lúc chạy (người dùng nhập) thì
không có — khi cần, đổi cách (font đầy đủ, nặng).

## Âm phát âm từ vựng (R-AM-5)

Nguồn duyệt `design/am/tu-vung/{tu,cau}/<mã điểm>.mp3` (sinh bằng `.claude/skills/tai-nguyen/scripts/am-tu.sh` — Kokoro
TTS offline, `design/am/LICENSES.md`). `scripts/am.mjs` (`npm run am`, dev / build tự chạy) chép `web/public/am/` (không
commit; Vite → `dist/am/` → `app/assets/scene/am/`) + sinh `zones/tuVung/am.g.ts` (tên tệp có âm → `Tu.am` / `amCau`).
Web phát: `ui/amTu.ts` (`phatTu`); Flutter: `lib/lesson/am_tu.dart` (`audioplayers` ghim, `AssetSource('scene/am/…')`).

## Hình minh hoạ (HUD web + Flutter)

Thiết kế xuất `design/icons/xuat/<mã>.webp` (160 alpha; cỡ khác `<mã>@<cỡ>.webp`) + bảng `design/icons/hinh.json`.
`scripts/hinh.mjs` (thuần ở `hinh-kiem.mjs`, vitest): kiểm cỡ / ≤ 16 KB (160) / ≤ 32 KB (256) / tổng ≤ 1,5 MB → chép
`web/public/hinh/` (không commit; Vite → `dist/hinh/` → `app/assets/scene/hinh/`) → sinh `ui/hinh.g.ts` (`HinhId`, `hinhUrl`)
và `app/lib/theme/app_hinh.g.dart` (`AppHinh`). Web: `hinhImg(id, size)` (`ui/hinh.ts`), CSS `.hinh` + `--hinh-off-filter`;
nạp sẵn `HINH_HUD` dưới màn tải. Flutter: widget `Hinh(AppHinh.x, size:, off:)` (`theme/hinh.dart`).

## Lệnh `npm run build` làm gì (theo thứ tự)

`tsc --noEmit` → `check-scene.mjs` (kiểm `scene.json`) → `subset-han.mjs` → `hinh.mjs` → `vite build` → `copy-to-app.mjs`
(`dist/` → `app/assets/scene/`) → `fonts-app.mjs`. `build:design` → `dist-design/` (Canvas 3D, không vào app).
