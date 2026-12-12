# Trường đặc tả cảnh (`design/scene/scene.json`)

Kiểu + chú thích đầy đủ: `web/src/scene/spec.ts` (trường phần cảnh — `lanternTrees`, `mushroomForest`, `farm`… — khai ở `web/src/scene/parts/`, thêm khu mới theo `hoc-xa-3d-dev` `web_scene.md` "thêm một phần cảnh"); khuôn mặc định: `web/dist-design/scene.default.json`. Mọi trường mới
mặc định giữ cảnh cũ. Vật có va chạm chỉ quay 0 · 90 · 180 · 270; lối đá, mây, đảo, thác, suối: không va chạm.
**Chữ trên cảnh chỉ tiếng Việt** (R-HUD-4, người dùng 2026-11-14): biển, cờ, cổng, đá khắc, bảng, vòng trận, tên nơi / khu
không có chữ Hán — `scene:check` báo lỗi. Chữ Hán chỉ ở nội dung học (thẻ, ôn, Đấu chữ, sách).
Ví dụ: đủ 6 khu phẳng `docs/phieu_thiet_ke/2026-11-11-tong-mon-dot-1-mau.json` · mọi kiểu Trung Hoa
`docs/phieu_thiet_ke/2026-11-11-phong-cach-mau.json` · địa hình `docs/phieu_thiet_ke/2026-11-11-dia-hinh-mau.json`.

## Sân, tường, nhà, cổng

| Trường | Ví dụ | Ghi chú |
|---|---|---|
| `walls.gates` | `{ "side": "nam", "at": 0, "width": 9.6, "kind": "lau", "clearHeight": 4 }` | khe trên tường bao; `side`: bac · nam · dong · tay; `at` = tâm khe dọc cạnh; `kind` trang (cổng trăng, mặc định) · lau (門樓, lối = `width` − 0,6) · thanh; `clearHeight` (chỉ `lau`, 2–8 m, thiếu = 3,2 ≤ tường − 1): lối cao tới xà khung cửa — cao hơn tường − 1,6 thì trụ + mái cổng tự nâng; `roof: false` (chỉ `lau`) = bỏ mái ngói lớn, giữ khung gỗ + biển (cổng nam Quảng Trường, V-39). Cũng dùng được ở `wallSegments[].gate` |
| `walls.style` | `"voi"` (+ `"windows": 6`) | tường vôi + chân đá + mái ngói; khe thành **cổng trăng** — vòm thu bán kính theo chiều cao tường (đỉnh vòm dưới mái tường 0,6 m), lối đi hẹp theo; `walls.color` = màu vôi. Mặc định `"gach"` |
| `wallSegments` | `{ "from": [27, -15], "to": [60, -15] }` | đoạn tường thêm, thẳng trục; `height` tuỳ chọn |
| `paths` | `{ "from": [0, 21], "to": [0, 55], "width": 5 }` | lối lát đá, góc tự do; `color` tuỳ chọn; nối hai bục khác độ cao thành dốc |
| `buildings[].kind` | `"dien"` · `"thap"` (+ `"floors": 5`) · `"nha-nho"` | thiếu = `giang-duong`; `"roof": "cong"` = mái cong đầu đao (tháp mặc định cong) |
| `buildings[].kind` tiện ích (2026-11-13.13, **vào được**) | `"hi-dai"` · `"tra-lau"` · `"lau-sach"` · `"cua-hang"` | hí đài: nền 1,5 m, dốc bậc 3 m sau lưng hai bên (chừa ≥ 2 m tới tường), `w` ~11 × `d` ~9; trà lâu: 2 tầng, tầng 1 mở (3 bàn trà), `w` 12 × `d` 9; Tàng Thư Các: 2 tầng 6 gian, lan can + bậc như giảng đường, `w` 18 × `d` 9; cửa hàng: 2 tầng mặt tiền mở, `w` 4–8 × `d` 6. Mái / tầng trên mờ khi ở trong (R-HUD-2). Bản mẫu `source/TienIch-kien-truc.dc.html` |
| `buildings[]` trường phụ | `"trim": "#2b5446"` · `"pillarColor": "#2f6f73"` · `"sign": "Bút"` · `"goods": "but"` | `trim` bờ nóc + viền mép mái, `pillarColor` màu cột (Tàng Thư Các: lục); cửa hàng: `sign` chữ Việt ngắn trên cờ dọc (viết hoa xếp dọc), `goods` but · vai · bua · thuoc · thung |
| `buildings[].zone` | `{ "id": "lop-hsk3", "front": 3, "r": 1.8 }` | neo vùng theo nhà (`zoneAnchors`); nội thất lớp học / thư viện theo `interiors` của code — app hiện truyền `{}` (vùng bài học trong nhà bỏ — V-250) nên `zone` chỉ còn là vị trí neo |
| `buildingStyle` | `stone` · `water` · `path` · `bronze` · `herb` · `smoke` · `beamBlue` · `gold` · `timber` · `cloth` (ô giấy dầu) | màu chung (xà lam, vàng kim, gỗ sẫm) |
| `buildingStyle.heightScale` | `1.6` | hệ số chiều cao kiến trúc (nền, cột, tường, cửa, mái, tầng tháp, cổng); thứ cỡ người (bậc — thêm bậc, lan can, biển, đèn, đồ đạc) giữ. Mặc định 1 |
| `gates` | `{ "id": "son-mon", "x": 0, "z": 45, "width": 6, "title": "Thanh Vân Tông", "roofColor": "#3e6b5a" }` | cổng sơn môn 3 gian 4 trụ (gian giữa = `width`, gian bên 3,5 m); va chạm chỉ trụ. `height` (6–12 m, tuỳ chọn): cổng cỡ người — nóc mái giữa đúng `height`, không nhân `heightScale`, gian bên 2 m (6,6 → lòng ~3,5 m); `backTitle`: biển mặt sau |
| `water` | `{ "x": -45, "z": 10, "r": 4 }` · `{ "x": 52, "z": -8, "w": 6, "d": 4 }` | ao tròn / chữ nhật, không đi xuống được |
| `props` | `{ "kind": "lo-dan", "x": -41, "z": -27, "scale": 1 }` | luong-thuoc · lo-dan (khói) · da-thai-ho · den-da · dinh-dong (khói hương) · ban-tra (bàn trà + 4 đôn) · sap-o (sạp ô giấy) · co (cột cờ 9 m, `text` một chữ Hán, phấp phới) · bang (bảng vinh danh, `text` = tiêu đề) |
| `site` | `{ "name": "Văn Uyên Tông", "areas": [{ "name": "Diễn Võ Trường", "from": [27, -15], "to": [60, 15] }] }` | chip HUD (R-HUD-1) + thẻ tên khu (R-HUD-3) + màn tải — chỉ `name` tiếng Việt hiển thị; `han` (nếu còn) là dữ liệu, không hiện (R-HUD-4) |
| `player.start` | `[0, 80]` | điểm xuất phát (bố cục) |
| `player.arriveAtStart` | `true` | về cảnh bằng vòng trận (`?tu=`) cũng đứng ở `player.start` thay vì cạnh vòng (Học Viện Vũ Môn: luôn bắt đầu ở cổng học viện, V-39); thiếu = false |
| `portals[].label` | `"Về nhà"` | cổng đi bộ (R-HANH-4) có nhãn → vòng sáng nhỏ (∅ ≤ 2,4 m, tâm vùng chạm, màu theo `teleport.colors`) + chữ nổi quay về camera; ≤ 20 ký tự, chỉ tiếng Việt; thiếu = không vẽ |
| `teleport` | `{ "enabled": true, "center": [44, 0], "radius": 13, "ringRadius": 4 }` | vòng trận truyền tống (R-HANH-2): tông môn = sân đá ∅ `2 × radius` + vòng giữa sân; vùng: `"radius": 0` = vòng trên bệ đá. `player.start` phải ngoài vòng (≥ 0,8 × ringRadius + 1 m). `colors`; `text` rỗng = khắc hoa văn, có thì tên Việt ≤ 14 ký tự (không chữ Hán — R-HUD-4). Canvas 3D `?nap=0..1` xem hiệu ứng nạp |
| `steles` | `{ "x": -2.9, "z": 31.4, "rotY": 77, "radical": "thuy" }` | bia bộ thủ (R-HANH-3, Rừng trúc): mặt khắc nhìn +z khi `rotY` 0 (độ, tuỳ ý); `radical` = mã trong `web/src/zones/radicals.ts` (50 bộ, không trùng). Màu `stele` (đá, chữ, viền vàng). Canvas 3D `?hoc=n` = n bộ đầu đã học |
| `trees.groves[].kind: "truc-mao"` | — | trúc mao 12–18 m, 4 thân / khóm, đung đưa; màu `trees.mao` (thân, thân già, lá). ≈ 60 tam giác / thân — giữ ≤ 1 500 thân thấy được |
| `trees.yard[].kind: "hoa-dao"` | — | hoa đào sân nhà (V-187): thân cổ thụ cong, tán hoa hồng nhiều cụm, nụ đậm, cánh rơi + cánh đọng + ánh hồng dưới gốc; màu / số cánh `trees.blossom` (`petals` ≤ 60 / cây, `ground` ≤ 80, `fadeDist`, `drift`). ≈ 3 500 tam giác / cây gần — chỉ 1–2 cây / cảnh. Thử trên Canvas 3D khi đặc tả chưa đổi: `?vung=nha-ta&cay=hoa-dao&cay-so=2` |
| `buildings[].kind: "dinh"` | `{ "kind": "dinh", "sides": 6, "w": 5, "d": 5, "roofColor": "#56635b" }` | đình mái chóp không tường (đi vào được, chỉ chân cột chặn); `sides` 4 / 6 |
| `decorArea` | `{ "where": "ngoai", "bounds": [[x, z], …], "keepOut": [{ "from": [x, z], "to": [x, z], "label": "Lối đi" }], "maxItems": 40, "maxSlope": 0.35 }` · mặc định `null` | vùng đặt đồ trang trí tự do (R-NHA-2, R-NHA-7 — V-69, cảnh `nha-ta` / `nha-ta-trong`): `where` ngoai (sân / vườn) · trong (gian trong); `bounds` đa giác cho phép (chân món nằm trọn trong); `keepOut` hộp cấm vẽ tay + nhãn lý do (≤ 16 ký tự, chỉ tiếng Việt); vùng cấm tự sinh từ cổng (+1 m), chỗ tới / `player.start` / bãi hạc (1,5 m), luống (+0,3 m), thùng (+1 m), khe cổng vườn; trần `maxItems` ≤ 40; `maxSlope` chênh cao trong chân món. Canvas 3D `?dang=trang-tri&so=20&vungcam` để duyệt |
| `walls.enabled` · `well.enabled` | `false` | cảnh vùng: không tường bao (đoạn `wallSegments` vẫn dựng), không giếng |
| `bridges` (2026-11-14) | `{ "kind": "vom", "x": 0, "z": -8, "length": 9, "width": 5, "rise": 1.5, "water": true }` | cầu đi được (R-VA-1): `vom` cầu vòm lưng gù (lỗ vòm, dốc ≤ 35°) · `da` cầu đá phẳng lan can cẩm thạch (cao `rise` 0,3) · `treo` cầu treo ván + dây võng. Chạy dọc z khi `rotY` 0 (bội 90). Hai đầu trên đất phẳng cùng độ cao; nước: hai ao chừa khe đúng bề rộng cầu, `water: true` vẽ nước trong khe. Vực cho cầu treo: `terrain.peaks` có `h` âm (hố) giữa hai bục |
| `flocks` | `{ "x": 0, "z": -10, "y": 22, "radius": 26, "count": 7, "speed": 4 }` | đàn hạc bay vòng, không va chạm; 3 draw call / đàn |
| `boats` | `{ "path": [[-24, -8.4], [24, -8.4]], "speed": 1.1 }` | thuyền ô bồng trôi qua lại dọc đường (đi được dưới lỗ cầu vòm), không va chạm; `canopy` màu mui |
| `props` vùng | `hac-dong` · `rua-dong` · `lac-da` (cúi gặm) · `hang` (vách + cửa hang + bích hoạ, rộng 8,8 m) | có va chạm |
| `wallSegments[].follow` | `true` | tường gạch bám địa hình (khúc 2 m, răng cưa) — Trường Thành; không cần bục phẳng |
| cổng tường `kind: "thanh"` | `{ "side": "nam", "at": 0, "width": 6, "kind": "thanh", "signs": { "nam": "Ngọ Môn" } }` | cổng thành: cửa vòm, cánh son đinh vàng, lầu cổng hai mái (tường vôi `voi`) |
| `channels` (Rừng trúc) | `{ "points": [[13.5, -11], [10, -9], [8, -6.5]], "width": 0.6, "cups": 9, "speed": 0.4 }` | mương khúc thuỷ uốn mềm, thành đá, chén sơn trôi; không va chạm |
| props Rừng trúc | `cong-truc` · `gia-the` · `bo-truc` · `den-truc` · `da-khac` (`text`) · `ngong` · `bo-doan` | cổng trúc, giá phơi thẻ, bó trúc, đèn trúc, đá khắc chữ, ngỗng bơi, chỗ ngồi văn nhân |
| `water[].sunk` · `open` · `shape` | `{ "x": 0, "z": -8, "w": 20, "d": 8, "sunk": 1, "open": ["bac"] }` · `{ "r": 12, "shape": "trang", "rotY": 180 }` | kênh có kè (đáy kênh = bục `y` −1, `blend` 0,05, lùi vào 1 m; ô lưới 1 m) · cạnh không kè chỗ kênh nối · hồ lưỡi liềm |
| `galleries` (Giang Nam) | `{ "from": [-28, -2.5], "to": [-4, -2.5], "waterSide": -1 }` | hiên lang bồng: cột, mái một dốc, ghế tựa, đèn lồng; có va chạm |
| `boats[].moored` · `cargo` · `bridges[].arch: "vuong"` · `sunk` | — | thuyền neo, thuyền chở hàng (1 draw call / thuyền) · cầu đá lỗ vuông · nước dưới cầu thấp hơn |
| props Giang Nam | `ben-nuoc` · `gian-den` · `vo-ruou` · `chau-sen` · `sao-ao` · `meo` · `cho` | bậc xuống nước (kè 1 m), giàn đèn đố, vò rượu, chậu sen, sào phơi, mèo, chó |
| Chợ đêm (V-108) | `lanternTrees` `{ "x": 0, "z": 4.5, "height": 15, "tiers": 7, "bottomRadius": 5, "topRadius": 1.6, "baseRadius": 6.5 }` · `stalls` `{ "x": -7, "z": 14.5, "rotY": 90, "color": 0 }` · `piers` `{ "x": 22, "z": 4.6, "rotY": 270, "length": 4, "width": 1.8, "sunk": 1 }` · `choDemStyle` (màu) · `buildings[].plaque: false` (nhà nhỏ không biển) | Cây Đèn Trăm Tầng (đài bát giác đi lên được, đèn tự sáng, ~140 đèn ≈ 15k tam giác, gộp còn vài draw call) · sạp mái vải (0 đỏ · 1 vàng · 2 chàm; hộp va chạm 2,6 × 1,8) · bến gỗ trên nước có 2 đèn (`web/src/scene/vat_cho_dem.ts`) |
| Bồng Lai | cây `dao` (`trees.peach`) · cầu `tau` (một đầu hẫng) · `mirages` · props `phap-bao` (`text` 葫扇板笛荷籃劍鼓 — chỉ là mã chọn hình, không vẽ chữ) · `lau-thuyen` · `cu-ngao` · `hac` · `huou` · `props[].y` (độ cao tuyệt đối) | vực giữa đảo: `peaks` `h` âm |
| Trường Thành | `ramparts` (mặt tường đi được + mã đạo, R-VA-1) · cây `bui` (`trees.autumn`) · `walls.brickSat` · props `dich-lau` · `quan-thanh` · `phong-hoa` · `leu` · `soai-truong` · `lua-trai` · `ngua` · `tho-bich` | `{ "from": [-30, -10], "to": [-7, -10], "height": 6, "outSide": -1, "ramps": [{ "at": -12, "dir": -1 }] }` |
| Tử Cấm Thành | `terrain.plateaus[].rail` (lan can đá theo mép bục, chừa bậc) · props `ngu-lo` · `ngo-mon` · `su-tu-dong` · `khao-an` · `gia-sach` | Tam Đài: 3 bục lồng `blend` 1, bục cao liệt kê trước |
| Rừng Nấm Tiên (`tu-cam-thanh`, V-109) | `mushroomForest`: `giants` (nấm khổng lồ, `shape` vom · non · det, `spots`) · `houses` (nhà nấm kín, `h` 4–8) · `herbBeds` (luống tròn) · `clusters` (nấm nhỏ, không chặn) · `mother` (Nấm Mẹ: mũ đi lên được bằng thang xoắn `turns` vòng, chân `stairAt` độ, lò lệch `cauldron`) · `colors` | `{ "x": -12, "z": 70.5, "h": 7.5, "cap": 4.8, "shape": "vom", "color": "#dc8f98" }` — nấm cách tâm Nấm Mẹ ≥ `cap` + 1 (`scene:check`) |
| Tháp Sáo Trúc (`rung-truc`, V-113) | `fluteTower`: `enabled`, tâm `x` `z`, `height` (ống cao nhất 8–16 m), `base` (bán kính đế 3–6, hai bậc đứng lên được), `posts` (5 cọc nơ cung nam), `chimes` (giá chuông gió `{x, z, rotY}`), `colors` (trúc ×2, đốt, lòng ống, dây, đá ×2, lụa ×6, nơ ×5) | `{ "enabled": true, "x": 0, "z": 4, "height": 15, "base": 4.2, "chimes": [{ "x": 9.5, "z": -5.5, "rotY": 90 }] }` — chuông cách tâm ≥ `base` + 2,5 |
| Con đường tơ lụa | `terrain.dunes` (cồn sống sắc) · `caravans` (đoàn lạc đà) · `walls.style: "dat"` (đất nện) · props `vach-hang` · `lau-vach` · `nha-dat` · `leu-vai` · `lau-say` · `cong-quan` · `phong-hoa-dat` | `{ "x": 52, "z": -10, "len": 56, "h": 16, "rotY": 90, "width": 44 }` |

**Nhiều cảnh** (mục 2026-11-13.6): `scene.json` = tông môn; mỗi vùng một file `design/scene/<mã vùng>.json` (vd.
`rung-truc.json`), ghép lên khuôn mặc định như `scene.json` — danh sách (`buildings`, `trees.yard`…) ghi rõ `[]` nếu
không muốn thứ của khuôn. Canvas 3D: `?vung=<mã>` xem cảnh vùng.

## Cây, trời

| Trường | Ví dụ | Ghi chú |
|---|---|---|
| `trees.groves` | `{ "kind": "truc", "x": 63, "z": 30, "w": 4, "d": 20, "count": 10, "collide": false }` | cụm cây rải trong chữ nhật; `kind`: tan · truc · tung · lieu · mai |
| `trees.yard[].planter` · `trees.groves[].planter` | `true` | bồn cây 樹池 quanh gốc (18 tam giác / bồn, 1 draw call cả cảnh; chặn người bằng cỡ bồn). **R-VA-6**: cây không chạm lối lát / bậc / cầu / nền nhà / cổng / đài truyền tống; trên sân lát (bục `pave`, `floors`) phải có bồn — `scene:check` báo lỗi |
| `trees.planter` | `{ "stone": "#c9c3b6", "soil": "#6b5440", "size": 1.8, "height": 0.3 }` | màu đá / đất bồn; bán kính bồn = `size` × nửa cạnh thân |
| `trees.leaves` · `willow` · `plum` | màu | tùng, liễu, mai |
| `trees.crown` · `lodDistance` | `"chum"`, `35` | dáng tán (cảnh mềm): `cau` (mặc định, cũ) · `chum` = tán chùm nổi — tùng tầng mây ~650 tam giác, bụi `bui` ~260, thân + tán 1 hình; LOD 2 bậc: cây cách nhân vật > `lodDistance` m hoặc nhìn từ trên → bậc xa (~190 / ~70 tam giác). Thử V-58 |
| `floating` | `"islands": [{ "x": -90, "y": 35, "z": -90, "scale": 2 }]`, `"clouds": { "count": 10 }` | đảo nổi, mây trôi |
| `sky` · `fog` · `light` · `ground` · `well` | xem `spec.ts` | trời 3 màu, sương `near` / `far` (cảnh rộng: tăng `far`), đèn, màu gạch sân, giếng. `light.lampGlow` 0…1 (mặc định 0): độ phát sáng đèn lồng / ô đèn đá / đèn giấy + quầng `look.lanternGlow` — 0 = ban ngày, đèn chỉ là vật (V-20261114-27; bật `dayNight` thì đèn đổi theo giờ, số này bỏ qua) |
| `dayNight` | `{ "enabled": true }` (mọi cảnh) | ngày đêm theo giờ VN (R-NGAY-1…5): `moc` (giờ bình minh / hoàng hôn / đèn bật tắt), `dem` (trời 3 màu, `fog`, `light.hemiScale` / `moonScale` (≥ 0,4 hemi — đêm vẫn rõ), `tint.near / far / water` nhân màu vật không chịu sáng, `lampGlow`, `windowGlow`, `windowColor`, `vignette`, `stars`, `moon`), `hoang` (màu cam bình minh / hoàng hôn), `trongNha` (đêm trong nhà vàng ấm). Thiếu = bảng đêm chung xanh tím (`scene/ngayDem.ts`). Xem: Canvas 3D `?gio=21`, thanh trượt Giờ. `gioCoDinh` 0…24 = cảnh luôn ở giờ đó (chợ đêm 21; −1 mặc định = theo đồng hồ) |
| `camera` | `fov`, `minDist`, `maxDist`, `near` / `far` (góc gần / xa) | `pitch` trong góc: radian |

## Địa hình (`terrain.enabled: true`)

| Trường | Ví dụ | Ghi chú |
|---|---|---|
| `terrain` | `"center": [0, -5]`, `"size": 300`, `"cell": 2.5` | thay mặt sân phẳng; `size / cell` ≤ 400 |
| `terrain.plateaus` | `{ "from": [-22, -22], "to": [22, 22], "y": 0, "pave": true, "blend": 5 }` | bục ép phẳng; `pave` = lát gạch; `blend` ≤ 1 = kè dựng đứng. Nhà, tường, cổng, ao, giếng **phải nằm trên bục** (đặt theo độ cao mặt đất tại tâm — bục cao bao nhiêu cũng được) |
| `terrain.peaks` | `{ "x": 0, "z": -82, "r": 48, "h": 42 }` | đỉnh núi / đồi. Cây, đồ trang trí tự đặt lên mặt đất |
| `terrain.edge` · `noise` · `colors` | `{ "radius": 105, "width": 15, "y": -30, "wobble": 8 }` | mép cao nguyên đổ xuống vực; nhiễu; màu cỏ (3) · đất · đá · đá cao theo dốc `slopeDirt` / `slopeRock` |
| `terrain.stairs` | `{ "from": [0, -24], "to": [0, -57], "width": 4 }` | bậc đá thẳng; hai đầu theo bục / đất; dốc TB ≤ 35° (`scene:check` báo) |
| `terrain.grass` · `rocks` | `{ "density": 6, "colors": ["#6f8c50", "#93ad66"] }` · `{ "density": 4, "color": "#8d8a84" }` | cỏ búi / 100 m² (dốc < 25°, không trên bục lát / lối / bậc) · đá / 1000 m²; 0 = tắt |
| `terrain.waterfalls` | `{ "x": 42, "z": -76, "top": 15, "bottom": 4, "width": 3, "rotY": 0 }` | thác đứng (mặt nhìn +z), bọt chân; đặt ở kè giữa hai bục |
| `terrain.streams` | `{ "points": [[42, -66], [46, -58], [44, -48]], "width": 1.6 }` | suối bám đất; muốn chặn đi thì đặt `water` |
| `terrain.stairs[].cut` (V-66) | `{ "from": [-18, -30], "to": [-26, -30], "width": 3, "cut": true }` | bậc cắt qua bục: trên dải bậc thì bậc thắng bục (vai 1,6 m hai bên) — bậc chạy từ bục thấp lên bục cao **lồng trong nó** (gò nhiều tầng có kè). Thiếu = bục thắng bậc như cũ |
| `terrain.streams[].depth` (V-66) | `{ "points": [[-62, 59], [62, 59]], "width": 12, "depth": 1.6 }` | lòng suối / sông trũng `depth` m, bờ thoải thêm 1,5 m; bục / lối lát vẫn ép phẳng đè lên (lối cắt qua = chỗ chừa cầu). Sông lớn mép vùng: suối rộng + `depth` |
| `terrain.grass.clump` · `rocks.clump` (V-66) | `0.4` | 0…1: cỏ / đá gom thành khóm theo nhiễu (0 = rải đều như cũ). Cảnh mềm: cỏ hoa không đổi |
| `terrain.plateaus[].rocky` · `terrain.colors.rockJitter` (V-66) | `true` · `0.18` | kè đá khối: hai hàng đá nhiều mặt lệch dọc mép bục chỗ chênh > 1 m (1 draw call cả cảnh, chừa bậc / lối / màn thác) · mặt đá đậm nhạt ± từng tam giác. Thiếu = như cũ |
| `trees.groves[].scale` (V-66) | `1.8` | hệ số cỡ mọi cây trong cụm (cả va chạm) — tường trúc cao. Thiếu = 1 |
| `bounds` (V-66) | `{ "enabled": true, "from": [-50, -50], "to": [50, 50] }` | ranh đi được: hộp vô hình dày 2 m ngay ngoài mỗi cạnh — đặt ở chân dải mép thật (tường trúc, đồi, sông). Chỗ xuất phát + cổng đi bộ phải nằm trong (`scene:check`). Thiếu = không ranh |
| `farMountains` | `{ "base": -40, "layers": [{ "radius": 170, "height": 45, "color": "#5f7a80", "peaks": 9, "width": 2, "spurs": 2 }] }` | núi xa nhiều lớp, không sương, lớp xa nhạt dần; `width` bề ngang đỉnh (1 nhọn, 2 rộng tròn), `spurs` đỉnh phụ mỗi bên 0…3 |
| `cloudSea` | `{ "radius": 420, "y": -8, "color": "#f4f1ea" }` | biển mây dưới mép; `radius` 0 = tắt |

Nhân vật không leo dốc > 35° (R-VA-2). Nhân vật: `design/models/nhan-vat.glb` nếu có (`/tai-nguyen`), không thì đệ tử
khối.
