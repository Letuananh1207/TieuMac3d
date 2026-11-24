# Scene 3D (web/src)

## Thông số đã chốt

| Thứ | Giá trị | Ở đâu |
|---|---|---|
| pixelRatio tối đa | 1,5 (`MAX_PIXEL_RATIO`) | `scene/renderer.ts` |
| quản lý màu | cảnh cũ: `ColorManagement.enabled = false`, đèn × π — giữ màu prototype r128; cảnh `look.style: "mem"`: bật (`createStage({ colorManaged })`, hex = sRGB) — decisions/0005 | `scene/renderer.ts`, `scene/environment.ts` |
| vật liệu | `MeshLambertMaterial` qua `lambert()`; cảnh mềm: `softMaterial(wrap, side, wind?)` (Lambert + wrap + màu đỉnh + gió) và `ShaderMaterial` nước (`waterShader.ts`); `MeshBasicMaterial` cho thứ không cần sáng (biển, đèn lồng, trời, quầng). Không PBR, không hậu kỳ toàn màn (`W-VATLIEU`) — decisions/0005 | `scene/materials.ts` |
| bóng | không shadow realtime; bóng giả = đĩa đen mờ dưới chân; cảnh mềm: bóng nướng vào màu đỉnh (`scene/bake.ts`, `mergeSoft` / `mergeVertexColors(group, look)`) | `player/blockCharacter.ts` |
| kiểu nhìn cảnh | `look` trong đặc tả (`scene/look.ts`): `cu` / `mem`; mềm = vòm trời (`skyDome.ts`), mây phồng (`sky.ts`), sương núi (`farMountains.ts`), đất mượt (`terrainMem.ts`), cỏ hoa (`coHoa.ts`), tán tròn (`khoiMem.ts`), nước (`waterShader.ts`), quầng đèn (`quangDen.ts`), vignette (`ui/vignette.ts`); `?look=cu` so cũ, `?muc=` ép mức | `scene/world.ts` |
| texture | vẽ bằng canvas 2D (`makeCanvasTex`, `drawSign` / `drawBanner` / `drawBoard`), không file ảnh | `scene/textures.ts` |
| biển, cờ, bảng | **ảnh chung** `signMesh` (`scene/signAtlas.ts`): mọi biển của cảnh một canvas 2048², một vật liệu → 1 draw call; `buildWorld` gọi `resetSignAtlas()`; chữ cần font: `signText(spec)` nạp trước khi dựng | `kien_truc/chi_tiet.ts` `addSign` |
| số / màu của cảnh | đặc tả `SceneSpec` (`DEFAULT_SCENE` = cảnh gốc: tường ±21, sương 28–70); far 200 | `scene/spec.ts`, đọc `design/scene/scene.json` ở `scene/loadSpec.ts` |
| cây | 4 `InstancedMesh` cho cả rừng, ngẫu nhiên có hạt giống (`trees.seed`) | `scene/trees.ts` |
| gộp khối | dựng xong cảnh, `mergeStatic` gộp mọi khối đứng yên cùng vật liệu → 1 draw call; vật chuyển động `markDynamic` | `scene/merge.ts`, gọi ở `scene/world.ts` |
| chuyển động | `World.update(dt)` (khói lò đan, mây, đảo nổi) — `main.ts` / `designPreview.ts` gọi mỗi khung | `scene/props.ts`, `scene/sky.ts` |
| va chạm tròn | `Colliders.addCircle` (ao tròn, đài, lò đan) | `collision/colliders.ts` |
| ngân sách | ≤ 150 draw call, ≤ 150k tam giác (cảnh mẫu đủ kiểu mới: 67–90 draw call, ~66k tam giác) | Canvas 3D bảng "Hiệu năng" |
| kiến trúc | `scene/kien_truc/`: `hinh.ts` (chóp cụt, lăng trụ), `mai.ts` (mái chái, yết sơn, hai mái, đầu đao), `chi_tiet.ts` (biển, đèn, lan can, xà, cửa), `dien.ts`, `nha_thap.ts`, `tuong.ts` (tường vôi + cổng trăng) | `buildings.ts` chọn kiểu |
| cây | `tan` · `truc` (`trees.ts`), `tung` · `lieu` · `mai` (`cay_moi.ts`); mỗi kiểu dãy ngẫu nhiên riêng (`random.ts`) | |
| chip khu | `zones/areaTracker.ts` (`placeLabel`, R-HUD-1) → `ui/hud.ts` `PlaceChip` | đặc tả `site` |
| tốc độ / bán kính | 4,2 m/s · 0,5 | `player/controller.ts` |
| địa hình | `terrain.enabled` (mặc định tắt = sân phẳng). Độ cao: `scene/terrainHeight.ts` (thuần toán: nhiễu + đỉnh → ép phẳng bục / lối lát → đổ vực) → `collision/heightfield.ts` (`heightAt`, `slopeAt`); lưới vẽ `scene/terrain.ts` (màu từng tam giác theo dốc, 1 draw call). Chia tam giác hai file **phải khớp** | `World.heightfield` |
| đặt vật lên đất | cây, đồ trang trí nhận `groundY`; nhà, tường, cổng, ao, giếng **không** — phải nằm trên bục (`scene:check` báo "nằm trên đất dốc") | `world.ts` |
| dốc | `MAX_SLOPE` 35° + `canStep` (R-VA-2) trong `player/controller.ts`; camera không chui xuống đất (`orbit.update(…, groundAt)`) | |
| chiều cao kiến trúc | `buildingStyle.heightScale` qua `hk(style)` (`kien_truc/chi_tiet.ts`): nhân nền, cột, tường thân, cửa, mái, tầng tháp, cổng sơn môn; **giữ cỡ người**: bậc (thêm bậc — `stepCount`), lan can, biển, đèn lồng, cửa sổ tròn, đồ đạc. Sàn nhà vào được `hallFloor(style)`. Nội thất đặt theo kích thước phòng (phòng to → thêm án / kệ); cổng trăng thu bán kính cho vừa tường (`moonRadius`) | `kien_truc/` |
| tiện ích vào được (2026-11-13.13) | `hi-dai` · `tra-lau` · `lau-sach` · `cua-hang`: hàm dựng `kien_truc/<kiểu>.ts` trả `Shell` (`kien_truc/vao_trong.ts`: hộp / tròn va chạm, `pads` nền + dốc, `floor`) → `rooms.ts` `addWalkIn` (bảng `WALK_IN`) → `Room` không vật học; nhóm `fade` gộp **màu theo đỉnh** (`mergeVertexColors`) → ~3 draw call / nhà dù nhiều màu. Đồ phố chợ `kien_truc/do_pho.ts` (bàn trà, sạp ô, cờ, bảng) | `world.ts` |
| nhà vào được | nhà kiểu giảng đường có `zone` mà `interiors` (tham số `buildWorld`, app truyền `{}` — vùng bài học cũ bỏ V-250) cho `interior` (`lop-hoc` · `thu-vien`) → `scene/rooms.ts`: thân rỗng, gian giữa mặt trước để trống làm cửa, nội thất `kien_truc/noi_that.ts`; va chạm theo lan can + tường + đồ đạc (R-VA-3); nền + dốc bậc là `Pad` trong `collision/ground.ts` (`LayeredGround`, `World.surface`); mái + tường trước + hàng cột trước gộp riêng rồi mờ 15 % / 0,3 s khi đứng trên sàn (R-HUD-2); hộp bắt chạm vô hình `markDynamic` (R-VUNG-2). Vùng học = điểm học trong nhà (`interiorSpot`, R-VUNG-1) | `world.ts` `buildWorld(…, interiors)` |
| bậc đá, cỏ, đá rải | `terrain.stairs` ép dải dốc trong `terrainHeight.ts` (`stairEnds`), khối bậc ở `scene/stairs.ts`; cỏ búi + đá rải `scene/grass.ts` (mỗi loại 1 `InstancedMesh`, `setColorAt`, tối đa 3000 / 400) | `world.ts` khi có địa hình |
| ngày đêm | `dayNight` (`scene/ngayDem.ts` thuần: giờ VN → pha) → `scene/apGio.ts` chỉ đổi số / màu (trời, sương, hemi, nắng → trăng, nhân màu vật Basic theo `material.userData.ngayDem` `xa` / `bo`, đèn `userData.lamp` qua `lampMaterial` / `windowMaterial`), sao + trăng `troiDem.ts`; ghép `web/src/ngayDem.ts`. Vật Basic mới cần giữ màu ban đêm (vòng sáng, lửa) → `dayNightTag(mat, 'bo')` | `world.dayNight` |
| núi xa, biển mây | `scene/farMountains.ts`: không chịu sương, tự pha màu; far plane = `viewDistance(spec)` | `renderer.ts` nhận `far` |

## Mẫu: thêm một vật vào sân

```ts
// web/src/scene/well.ts — vị trí, màu lấy từ đặc tả; hình dạng (kích thước chi tiết) ở code
export function addWell(scene: THREE.Scene, colliders: Colliders, spec: SceneSpec['well']): void {
  const { x, z } = spec;
  const well = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.2, 0.8, 12), lambert(spec.stone));
  well.position.set(x, 0.4, z);
  scene.add(well);
  // …
  colliders.add(x, z, 2.2, 2.2); // hộp va chạm thẳng trục: tâm x, z, rộng, sâu
}
```

Vật mới: thêm trường vào `SceneSpec` + `DEFAULT_SCENE` (`scene/spec.ts`, giá trị = cảnh hiện tại; danh sách mới thì
thêm cách đọc phần tử vào `LISTS` ở `scene/specCheck.ts`), dựng ở
`scene/<vật>.ts`, gọi trong `scene/world.ts`. Thứ thiết kế quyết (vị trí, kích thước, màu) vào đặc tả; chi tiết
hình dạng ở code. Danh sách trong đặc tả → kiểm từng phần tử bằng `parseList` / `parseItem`. Kiểm:
`npm run scene:check`. Geometry/material dùng chung tạo một lần ở cấp module; vật lặp nhiều → `InstancedMesh`.

Va chạm chỉ là hộp thẳng trục → vật xoay chỉ được bội 90° (`rotY` tính bằng độ; 90 / 270 thì đổi rộng ↔ sâu, như
`addBuilding`). Vùng sự kiện neo theo nhà (`zone.front`), `zoneAnchors` → `zones/placeZones`.

Canvas 3D: `web/design.html` + `src/designPreview.ts` (file gốc như `main.ts`, được import mọi lớp và CSS),
`npm run build:design` → `web/dist-design/` (không vào app).

## Mẫu: nhân vật

Hình tách khỏi di chuyển qua hợp đồng `Character` (`player/character.ts`):

```ts
export interface Character {
  readonly root: THREE.Object3D;   // đặt vị trí
  readonly facing: THREE.Object3D; // xoay theo hướng đi
  animate(dt: number, speed: number): void; // speed 0..1
}
```

`PlayerController` chỉ biết `Character`. Có sẵn: `discipleCharacter.ts` (đệ tử khối), `blockCharacter.ts` (gấu),
`glbCharacter.ts` (model .glb — `references/tai_nguyen.md`); chọn ở `playerCharacter.ts`. NPC (`npc.ts`, R-NPC-1)
dùng chung `loadGlbModel`; đặt theo `spec.npcs` qua `placeNpcs`. **Cử chỉ NPC theo một chuẩn chung** (R-NPC-15): bảng `CU_CHI`
(`player/cuChi.ts`) — **NPC mới = thêm một mục** (tính cách, 2–3 động tác rảnh hợp vai, `nhin`, `gat`, mắt; `giuTay` / `lamViec`),
test `cuChi.test.ts` đỏ khi NPC trong đặc tả thiếu mục. Có xương chuẩn → `npcDung.ts` (quay cả thân nhìn người chơi < 2,5 m, động tác
rảnh `ranhXuong.ts` + `LichRanh`, nhún / gật khi thoại, mắt; xa từ 20 m tắt rảnh / mắt động); không xương → `npcSong.ts` +
`npcCuDong.ts` / `npcUon.ts`; khối → `createBlockNpc`; NPC đi / phục vụ (`MovingNpc`) → `npcDi.ts` `apCuChiDi` (rảnh + quay thân quanh hông chỉ khi đứng yên rảnh việc; tay không lên đầu / cằm / sau lưng, không đưa cao ra trước — tay áo thụng). Thử động tác: Canvas 3D `?nhin-npc=<mã>&ranh=<kiểu>@<0..1>` (NPC đi: `&dung=go-mo`). Model cũ không
xương người (`NPC_RIGS` + `autoRig`) chỉ thở. Nhân vật mới = một hàm trả
về `Character`; không sửa controller.

Mắt (R-MAT-1/2): nhân vật xương chuẩn có **mí bằng code** gắn xương `Head` (`player/miMat.ts`, số dò sẵn
`design/models/mat.json` — `npm run model:mat`), lịch chớp + mắt theo biểu cảm thuần `player/chopMat.ts`; dựng ngay lúc nạp
(`loadGlbCharacter`, `createNpc`) để `ngoiMat.ts` gán lớp / `apGio.ts` nhuộm đêm. Mở hẳn → ẩn (+0 draw call); khép → +1 draw
call, +144 tam giác mỗi nhân vật. Canvas 3D `?dang=mat`.

## Điều khiển (input/)

`attachPointerInput` phân luồng Pointer Events: ngón ở 45% trái (`JOYSTICK_ZONE`) → `Joystick`; còn lại →
xoay `OrbitCamera`, hai ngón → `pinch`, chạm ngắn (< 8 px, < 300 ms) → `onTap` → `GroundPicker.pick`.
Hằng số có tên ở đầu file; đổi hằng là đổi quy tắc `R-DIEU-…` → sửa `docs/testing/quy_tac/DIEU.md` trước.

## Vùng và HUD

- Chỉ hai nguồn học (R-VUNG-1): lớp học Học Đường (`lopHoc.ts`, `zones/lopHoc*.ts`) và từ trên vật (`tuVat.ts`). Vùng bài học
  trong nhà, nút học nổi, bảng bài HTML, `openLesson` đã bỏ (V-250) — không dựng lại luồng học ở map.
- DOM HUD viết sẵn trong `web/index.html`, lấy bằng `el<T>(id)` (`ui/dom.ts`, thiếu id thì ném lỗi ngay).
- Dựng nội dung bằng `textContent` / `createElement` / `replaceChildren`, không `innerHTML`.
- Ẩn/hiện bằng thuộc tính `hidden`; CSS có `[hidden]{display:none !important}` (prototype từng bị
  `display:grid` đè lên `hidden`).
- Chữ giao diện tiếng Việt viết thẳng trong HTML/TS (chưa có i18n). Font: Be Vietnam Pro (UI), Lora (tiêu đề,
  biển) qua `@fontsource`; chữ Hán = "Han Serif" (`--han`): Noto Serif SC 700 **cắt đúng các chữ app dùng** bằng
  `scripts/subset-han.mjs` (quét chữ Hán trong `src/**/*.ts`, `*.html`, `design/scene/scene.json`) → `src/fonts/`
  (file sinh, dev / build tự chạy). Chữ Hán mới viết trong code / đặc tả tự có; chữ gõ lúc chạy thì không.
- HUD hướng C: token ở `:root` của `style.css` (theo `design/tokens/design_tokens.json`); kính sương = lớp `.frost`
  (nền đủ đặc, blur chỉ là thêm — WebView không có `backdrop-filter` vẫn đọc được). Thẻ tên khu `ui/areaBanner.ts`
  + `zones/AreaEntryTracker` (R-HUD-3, chỉ theo khu của đặc tả, không theo nhà); màn tải `ui/loadingScreen.ts`
  (R-MAN-2, `main.ts` báo tiến độ theo bước dựng, `done()` sau khung đầu); bảng gỡ lỗi (fps · draw call · tam giác)
  khi `?debug` hoặc Flutter gửi `debug` (bản debug của app). Vòng lặp dừng khi app xuống nền (`lifecycle`) / tab ẩn.
- Mọi phần tử bám mép dùng `env(safe-area-inset-*)` (viewport có `viewport-fit=cover`).

## Mẫu: thêm một phần cảnh (map / khu mới) — sổ đăng ký

Không sửa `spec.ts`, `specCheck.ts`, `world.ts` (tránh xung đột gộp giữa các việc song song):
1. Dữ liệu + dựng như cũ ở file riêng (`<tên>Spec.ts` thuần: kiểu, `DEFAULT_…`, `check…`; `vat_<tên>.ts`: `add…`).
2. `scene/parts/<tên>.ts`: `definePart({ key, defaults: { <trường gốc>: DEFAULT_… }, lists?: (t) => ({ '<trường>.<mảng>': t.item(…) }), check?: (s): string[] => … })`
   — thuần (không three); `check` ghi rõ `: string[]` (tránh vòng kiểu). Thêm 1 dòng vào CUỐI `SCENE_PARTS` ở `parts/index.ts` → `SceneSpec` tự có trường.
3. `scene/parts/<tên>.dung.ts`: `PartBuilder { stage: 'do-vat' | 'vuon' | 'cay' | 'den', padsFirst?, grassFree?, build(ctx) → { pads, glow, update, api } }`
   (`scene/partBuild.ts`); 1 dòng ở `PART_BUILDS` (`parts/dung.ts`) — thiếu thì tsc báo. API cho lớp khác (như `World.farm`): thêm trường `PartApis` + `PART_APIS`.
4. Khối cũ chưa chuyển (nhà, cổng, nước, cây, vườn, chè, vòng trận…) vẫn nằm thẳng trong ba file trên.

## Thêm gói npm

`npm install --save-exact <gói>@<phiên bản>`; addon của three import từ `three/examples/jsm/...` (cùng phiên bản).
Ghi lý do chọn vào `decisions/` nếu là thư viện lớn.
