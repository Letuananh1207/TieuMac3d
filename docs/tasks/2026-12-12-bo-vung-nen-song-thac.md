# Bỏ vùng ngoài 3 map + thay nền mây bằng sông thác (V-360)
- Yêu cầu: "bỏ các vùng đó, thay nền mây bằng sông thác" (người dùng 2026-12-12, chốt cho kịch bản `docs/y_tuong/2026-12-12-kich-ban-hoc-vien.md`)
- Loại: xoá + sửa hành vi + cảnh (đổi dáng lớn) · Cỡ: **lớn** · Trạng thái: **đang làm** (đợt 1)
- **Phụ thuộc:** làm **SAU** khi việc đổi tên Vũ Môn (nhánh `viec/vu-mon`, worktree `.claude/worktrees/vu-mon`) gộp vào `main` — nhánh đó đang sửa
  cùng file: `design/scene/{scene,rung-truc,lang-que}.json`, `design/scene/ban-do/{ban-do.json,ban-do-nen.webp}`, ~20 sổ luật (`AM`, `BANDO`, `HANH`, `HUD`,
  `LOP`, `NHA`, `NHIEM`, `NPC`…). Trước khi bắt đầu: `dart tool/viec.dart ds` — nhánh khác đụng `nha-ta*.json` (`viec/nha-ta-hud`) cũng gộp trước.
- Cờ **ảnh concept trước** (decisions/0006): nền sông thác là đổi dáng lớn cả map trung tâm, Nhà của ta, Thôn Hạnh Hoa → phiếu
  `docs/phieu_thiet_ke/2026-12-12-concept-nen-song-thac.md`; mọi nhiệm vụ dựng hình ghi `chờ thiết kế (concept nen-song-thac)`.
- Chia **hai đợt**: **Đợt 1** (luật, dữ liệu, gỡ 5 vùng, tắt bay mây) không phụ thuộc hình — làm ngay sau `vu-mon`. **Đợt 2** (dựng nền sông thác) chờ concept.

## Phạm vi

### Vùng giữ / bỏ (mã cảnh thật — `design/scene/*.json`, `web/src/zones/journeyMap.ts`, `app/lib/journey/journey.dart`)
| Giữ | Bỏ |
|---|---|
| `scene.json` — Học Viện Vũ Môn (tên cũ Khởi Nguyên Trấn) | `rung-truc` — Thung Trúc Gió Hát (HSK 1–2, Lão Trúc, Hái măng, Đàn cầm) |
| `lang-que` — Thôn Hạnh Hoa | `giang-nam` — Chợ Đêm Đèn Hoa (HSK 3) |
| `bong-lai` — Long Cung (HSK 4, 4 trò từ vựng 2D) | `tu-cam-thanh` — Rừng Nấm Tiên (HSK 5) |
| `nha-ta`, `nha-ta-trong` — Nhà của ta | `truong-thanh` — Đỉnh Hạc Bay (HSK 6) |
| | `to-lua` — Thành Cát Ngủ Quên (HSK 7–9) |

Các nơi chỉ vẽ trên nền bản đồ (`tay-vuc`, `yen-van`, `kinh-ky`, `ba-thuc`, `trung-nguyen`, `ngo-viet`, `dong-hai`, `mac-bac`, `dien-nam`, `linh-nam`,
`van-uyen` trong `design/scene/ban-do/ban-do.json`) không có cảnh — đi theo việc vẽ lại bản đồ (nhiệm vụ 9).

### Đếm ảnh hưởng (impact.dart + Grep, 2026-12-12)
- **Code nhắc mã 5 vùng:** 64 file trong `web/src` (26 file code + 38 test) + `app/lib/journey/journey.dart` + 2 test Dart. Thêm ~30 file **chỉ phục vụ** vùng bỏ
  (không nhắc mã vùng — tìm qua tên khu / impact).
- **Luật:** **61 mã luật** trong **26 sổ** nhắc vùng bỏ hoặc mô-típ mây (`AM BANDO CAM DIEM DIEU GIAO HANH HUD LANG LOP MAN MANG NGAY NHA NHIEM NONG NPC
  THANH TP TRO TU TUI VA VAT VONG VUNG`). Nặng nhất: `HANH` (R-HANH-1/2/4/5/6/7/9/10), `NHIEM` (R-NHIEM-2/3/4/6/9), `NHA` (R-NHA-1/3/5/6/7),
  `VONG` (R-VONG-1/4/5), `LOP-10`, cả sổ `MANG` + `CAM`.
- **Cầu nối:** `docs/bridge.md` — `openWordLesson.region` mặc định `firstRegion` = "Thung Trúc Gió Hát"; `getNhiemVu.den: ['rung-truc', …]`; `earnGame` `dan-cam`;
  mục cưỡi hạc `?vung=…&den=hac`. Không đổi tên / dạng sự kiện, chỉ đổi giá trị mặc định + ví dụ.

**Sẽ sửa / xoá** (theo nhóm)
- *Cảnh vùng bỏ (thiết kế — `/canh` xoá):* `design/scene/{rung-truc,giang-nam,tu-cam-thanh,truong-thanh,to-lua}.json`; concept liên quan giữ làm tư liệu
  (`design/concept/{thung-truc-gio-hat,cho-dem-den-hoa,rung-nam-tien,dinh-hac-bay,thanh-cat-ngu-quen}/`, không xoá).
- *Code dựng riêng vùng bỏ — thành rác (xác nhận từng file không còn dùng ở 4 cảnh giữ lại trước khi xoá):* `web/src/scene/{vat_truc,vat_giang_nam,vat_sa_mac,
  vat_thanh_cat,thanh_luy,vat_bien_ai,cung_dien,channels,trucMao,thapSao,thapSaoSpec,chuongGio,dinhHac,dinhHacSpec,namMe,rungNamSpec,congThanh,thanhCatSpec,
  choDemSpec,daiDa}.ts`, `web/src/scene/parts/{choDem,rungNam,dinhHac,thanhCat,thapSao}{,.dung}.ts`, bản thử `web/src/{trucLamPreview,trucLamHudPreview}.ts`;
  chỗ gọi trong `scene/world.ts`, `scene/props.ts`, `scene/parts/index.ts`, `scene/kien_truc/{danh_muc,mau_nha,dinh}.ts`, `catalogPreview.ts`, `designPreview.ts`.
- *Trò gắn Thung Trúc:* Hái măng (`haiMang.ts`, `zones/mang.ts`, `scene/{mangLam,muaPhun}.ts`, `ui/mangHud.*`, `app/lib/journey/mang.dart`, `app/lib/scene/mang_event.dart`,
  sổ `MANG`), Đàn cầm (`danCam.ts`, `games/danCam.ts`, `ui/danCamHud.*`, sổ `CAM`, `earnGame dan-cam`, quỹ Nốt nhạc R-DIEM-1), ghép `miniGames.ts`,
  `scene/miniGameCheck.ts`, `ui/{trucLam.css,trucLamFaces,trucLamIcons}.ts`, tab Lâm sản `ui/bagPanel.ts`, thoại `zones/trucLamThoai.ts`, tiếng `ui/lamSound.ts`
  (R-AM-3) — **dời hay cất: câu quyết định 2**.
- *Vòng học Lão Trúc (V-353, đang tắt `LOP_VUNG_MO = false`):* `web/src/vongHoc.ts`, `web/src/lopHoc.ts` (màn lớp vùng), `zones/lopVungView.ts` ("gặp Lão Trúc ở
  Thung Trúc", trường "THUNG TRÚC GIÓ HÁT"), NPC `thanh-truc` (đang chỉ ở `rung-truc.json`) — **giữ, dời về học viện: câu quyết định 1**. Phiếu
  `docs/phieu_thiet_ke/2026-12-06-concept-hoc-duong-tre.md` hết dùng → ghi "huỷ".
- *Hành trình / bản đồ:* `zones/journeyMap.ts` (đa giác, nhãn HSK 5 vùng), `zones/{mapHover,hoverBand}.ts`, `banDoHover.ts`, `scene/{banDo,banDoCap,truyenTong,
  truyenTongDai}.ts`, `zones/tranSu.ts` (Trận sư kể nơi đến), `app/lib/journey/journey.dart` (`regionNames` 6 → 1 vùng + `firstRegion`), `app/test/journey/region_names_test.dart`.
- *Nhiệm vụ:* `zones/nhiemVu/chuong.ts` (HSK 1 bước "Đến Thung Trúc, chào Măng bà bà"; HSK 3 "Đến Chợ Đêm"; `chuongCho` HSK 5/6/7–9 trỏ `tu-cam-thanh` / `truong-thanh`
  / `to-lua`), `viecPhu.ts` (việc phụ `TRUC`), `xem.ts`, `tenNpc.ts`, `luu.ts` (bản lưu cũ có `den: ['rung-truc']`), `app/test/rules/nhiem_vu_test.dart`.
- *Âm:* `zones/tiengCanh.ts` (nền tiếng 5 vùng; `gio-truc` chỉ Thung Trúc dùng → xoá `nhac/canh/gio-truc.mp3` + dòng `nhac/LICENSES.md`; `gio-nui` kiểm còn ai dùng).
  Nhạc trò (`nhac/tro/*`) thuộc Long Cung — giữ. Ngâm bia (R-AM-8) — giữ.
- *Thoại / ngày đêm / khác:* `zones/dialogs.ts`, `scene/ngayDem.ts` (bảng theo vùng), `xungHo` (test), `main.ts` (dòng `__hocXaTravel('rung-truc')`, ghép trò Thung Trúc).
- *Mây / bay mây (đợt 1 chỉ tắt; đợt 2 thay):* `zones/cuoiHac.ts` (`CRANE_IN_APP = true`), `cuoiHac.ts`, `scene/{hac,hacModel,hacCanh,hacDuong,bayMay}.ts`,
  `ui/{craneHud,craneView}.ts`, `index.html #crane`, `hacPreview.ts`; nền `cloudSea` / `clouds` / `cloudBelly` / `islands` / `farMountains` trong
  `scene.json` (biển mây r 420), `nha-ta.json` (r 220), `nha-ta-trong.json`; `lang-que` + `bong-lai` biển mây đã tắt (r 0) nhưng còn mây trời.
  Code nền: `scene/{sky,skyDome,farMountains,terrainHeight,materials,merge,renderer}.ts`, `scene/benGo.ts` ("bến ván ra biển mây" → bến đò),
  `scene/decorArea.ts` + `homeDecor.ts` (đảo nhà), `ui/areaMapPaint.ts` + `zones/areaMap.ts` (vẽ biển mây trên bản đồ nhỏ).
- *Test:* ~38 test TS nhắc vùng bỏ (`trucLam*`, `choDem`, `rungNam`, `dinhHac`, `thanhCat`, `thapSao`, `scene/{channels,fauna,placeNames,portals,zfightRegions,
  tenVungCu,vongCong,…}.test.ts`, `zones/{journeyMap,banDoNen,cuoiHac,tranSu,tiengCanh,vongHocThoai}.test.ts`, `zones/nhiemVu/*.test.ts`…) — xoá test của
  code xoá, sửa test của code giữ.

**Cần kiểm tra** (dùng phần sẽ sửa)
- `scene/loadSpec.ts` (nạp `design/scene/*.json` bằng glob — vùng mất thì tự mất), `scene/specCheck.ts` + `web/scripts/check-scene.mjs` (kiểm cặp cổng / vùng).
- Liên kết cũ / bản lưu: `?vung=rung-truc`, bản lưu nhiệm vụ, `openWordLesson.region` → phải về học viện, không màn trắng.
- `zones/thanhCongCu.ts` (nút Bản đồ / Về nhà đi bằng hạc — R-THANH-1/2, R-HANH-6/7), `ui/miniMap.ts`.
- `player/cuChi.ts` (mã NPC vùng bỏ trong bảng cử chỉ), `scene/spec.ts` `NPC_IDS` (mã `truc-ong`, `cam-nu`, `thanh-truc` — `cam-nu` còn dùng ở bục đàn tranh trà lâu?).
- Model `design/models/hac.glb`, model NPC vùng bỏ — không xoá trong việc code (thuộc `design/`), ghi danh sách cho phiên thiết kế.

**Không đụng**
- Dữ liệu từ vựng: `data/hsk30/`, `web/src/zones/sach/hsk*.ts`, `zones/giaoTrinh/hsk12.ts`, `zones/tuVung/*`, âm `design/am/**`. Tiến độ học, chứng chỉ, dấu ấn (R-LOP-6, R-VONG-6) **giữ nguyên trên máy**.
- Trò từ vựng 2D (`games/tuVungTro/*`, `tuVungTro*.ts`) — **chỉ đặt ở Long Cung** (`troTuVung` có ở `bong-lai.json` duy nhất); không có trò từ vựng HSK nào ở vùng bỏ.
- Khuôn viên học viện (nhà, sân, Học Đường, trà lâu, vườn bia, đồi chè) — chỉ thay **nền xa**. Thác Vũ Môn chín bậc, Cửa Vũ Môn, ký túc… là việc giai đoạn 1 kịch bản, không thuộc kế hoạch này.
- Đổi tên hiển thị "Học Viện Vũ Môn" — việc `vu-mon`.

## Giả định
- Không xoá dữ liệu người chơi: nhiệm vụ đã xong ở vùng bỏ vẫn tính xong; Nốt nhạc / măng trong túi còn nguyên (bán được ở chợ quê nếu Hái măng cất).
- Mở app / liên kết trỏ vùng bỏ → vào học viện ở chỗ xuất phát (không báo lỗi).
- Đặt NPC (Lão Trúc vào học viện) là "việc nhỏ" — miễn concept (decisions/0006), sửa `design/scene/scene.json` qua `/canh`.
- Nền sông thác **không** thêm shader mới ngoài nước có sẵn (`waterShader`) — sông dùng lại nước stylized; ước tính +2…4 draw call so với biển mây (một mặt đất xa + một dải sông + núi xa đổi màu), đo fps trước / sau.

## Cần quyết định — Đã chốt 2026-12-12 (người dùng đồng ý cả 6 đề xuất)
1. **Lão Trúc (thầy HSK 1–2) dạy ở đâu trong học viện?** Đề xuất: **gian bên Học Đường**, cạnh Mặc Ông — dùng lại giảng đường + màn lớp vùng đã dựng, bật `LOP_VUNG_MO` ngay; huỷ concept học đường tre. Khác: lớp ngoài trời ở Đồi Chè (cần concept nhỏ, chậm hơn).
   **Đã chốt:** gian bên Học Đường, bật `LOP_VUNG_MO`; phiếu concept học đường tre → `bỏ (V-360)`.
2. **Hai trò của Thung Trúc (Hái măng, Đàn cầm) xử lý sao?** Đề xuất: **Đàn cầm dời về học viện** (tảng đá ngồi đàn ở bờ ao Hậu Sơn, giữ quỹ Nốt nhạc); **Hái măng tạm cất** (gỡ khỏi app, sổ `MANG` ghi "tạm cất", code còn trong lịch sử git). Khác: cất cả hai.
   **Đã chốt:** Đàn cầm dời về bờ ao Hậu Sơn; Hái măng tạm cất. *Khôi phục Hái măng:* lấy lại các file đã xoá từ commit trước V-360 đợt 1
   (`git show <commit>~1:<file>` — `web/src/haiMang.ts`, `zones/mang.ts`, `scene/{mangLam,muaPhun}.ts`, `ui/mangHud.*`, `app/lib/journey/mang.dart`,
   `app/lib/scene/mang_event.dart`, test đi kèm, sổ `MANG` cũ), ghép lại một dòng ở `main.ts` / `miniGames.ts`, đặt bãi măng vào một cảnh còn giữ.
3. **Đổi map hiện bay hạc qua biển mây — giờ làm gì?** Đề xuất: **tắt ngay** (chuyển cảnh màn tải thường, `CRANE_IN_APP = false`); khi concept chốt thì làm **hoạt cảnh đò xuôi / ngược sông**, bỏ hẳn hạc + model.
   **Đã chốt:** tắt ngay (`CRANE_IN_APP = false`), đổi map đi thẳng; hoạt cảnh đò để đợt 2.
4. **Bản đồ truyền tống (nền vẽ nhiều vùng) — tạm thời ra sao?** Đề xuất: đợt 1 **ẩn 5 vùng bỏ** trên nền cũ (chỉ 3 map + Nhà của ta bấm được); vẽ lại nền bản đồ theo sông thác ở đợt 2 (phiếu `/ui-design` riêng).
   **Đã chốt:** ẩn 5 vùng trên nền cũ; vẽ lại ở đợt 2.
5. **Chương nhiệm vụ HSK 3, 5, 6, 7–9 đang trỏ vùng bỏ — giữ hay xoá?** Đề xuất: **giữ chương, bước "đến vùng" thành "Sắp có"** (như R-NHIEM-4); HSK 1 đổi bước "Đến Thung Trúc" thành "Gặp Lão Trúc ở học viện".
   **Đã chốt:** như đề xuất.
6. **Đợt 1 có làm ngay trong đóng băng V-349 không?** Đề xuất: **có** — gỡ vùng giảm việc kiểm thử kín và cỡ bản build; đợt 2 chờ concept.
   **Đã chốt:** có — làm đợt 1 ngay.

## Nhiệm vụ

### Đợt 1 — không phụ thuộc hình (sau khi `vu-mon` gộp)
- [x] 1. **Sổ luật trước** — sửa 61 luật / 26 sổ: bỏ nhắc 5 vùng; R-HANH-* (bản đồ chỉ 3 map + nhà, đổi map không bay hạc), R-LOP-10 + R-VONG-1/4/5
  (Lão Trúc ở học viện), R-NHIEM-* (bước "Sắp có"), sổ `MANG` / `CAM` theo câu 2, R-DIEM-1 (Nốt nhạc), R-AM-3/10, R-NGAY-1, R-TRO-18/20, R-BANDO-*;
  luật mô-típ mây (R-NHA-5, R-NONG-1, R-LANG-1, R-HANH-5, R-THANH-1/2…) ghi "nền đảo mây giữ tạm tới đợt 2". Rồi `/dong-bo-quy-tac` (phiên chính chép một lượt).
  · lớp: tài liệu · xong khi `dart tool/rule_trace.dart --pending` liệt kê đủ và không mã luật nào còn nhắc vùng bỏ.
- [x] 2. **Gỡ cảnh vùng bỏ (thiết kế)** — `/canh`: xoá 5 file `design/scene/*.json` vùng bỏ; đặt NPC `thanh-truc` (Lão Trúc) vào `scene.json` theo câu 1;
  nếu câu 2 = dời Đàn cầm: thêm tảng đá đàn + chỗ ngồi ở `scene.json`; ghi `design/CHANGELOG.md`. · `npm run scene:check` đạt.
- [x] 3. **Dữ liệu hành trình** — `zones/journeyMap.ts` (bỏ đa giác / nhãn 5 vùng), `app/lib/journey/journey.dart` (`regionNames`, `firstRegion` = tên học viện),
  `docs/bridge.md` (giá trị mặc định `region`, ví dụ `den`), `zones/tranSu.ts`, `zones/dialogs.ts`, `zones/tiengCanh.ts`, `scene/ngayDem.ts`.
  · lớp: zones + Flutter · test: `journeyMap.test.ts`, `region_names_test.dart`, `tiengCanh.test.ts`, `tranSu.test.ts` · xong khi không còn mã vùng bỏ ngoài test bản lưu cũ.
- [x] 4. **Nhiệm vụ** — `zones/nhiemVu/{chuong,viecPhu,xem,tenNpc,luu}.ts` theo câu 5; bản lưu cũ có `den`/`gap` vùng bỏ đọc được, không lỗi.
  · test: `zones/nhiemVu/*.test.ts`, `app/test/rules/nhiem_vu_test.dart` (thêm ca "bản lưu cũ có rung-truc").
- [x] 5. **Vòng học Lão Trúc về học viện** — `vongHoc.ts` (`LOP_VUNG_MO` theo câu 1), `lopHoc.ts`, `zones/lopVungView.ts` (bỏ "Thung Trúc"), thoại Lão Trúc.
  · test: `lopVungView.test.ts`, `vongHocThoai.test.ts` · xong khi gặp Lão Trúc ở học viện → "Vào lớp" mở màn lớp HSK 1.
- [x] 6. **Trò Thung Trúc** theo câu 2 — dời Đàn cầm (sửa ghép `danCam.ts` đọc tảng đá ở `scene.json`) / gỡ Hái măng (`haiMang.ts`, `zones/mang.ts`, `mang.dart`,
  `mang_event.dart`, HUD, tab Lâm sản giữ để bán măng còn trong túi). · test: `games/danCam.test.ts`, `trucLam.test.ts` (xoá / sửa).
- [x] 7. **Gỡ code chỉ của vùng bỏ** — các file ở "Sẽ sửa / xoá" nhóm 2, chỗ gọi trong `world.ts` / `props.ts` / `parts/index.ts` / `kien_truc/*` /
  `designPreview.ts` / `catalogPreview.ts`, test tương ứng; boot: `?vung=<vùng bỏ>` → học viện. · lớp: scene + ghép · xong khi `npx tsc --noEmit` sạch,
  `npm test` đạt, Grep 5 mã vùng chỉ còn trong test bản lưu cũ.
- [x] 8. **Tắt bay hạc** theo câu 3 — `zones/cuoiHac.ts` (`CRANE_IN_APP`), `docs/bridge.md` mục cưỡi hạc; nút Về nhà / bản đồ đổi map bằng màn tải thường.
  · test: `zones/cuoiHac.test.ts` · xong khi đổi map trong app không còn cảnh biển mây.
- [x] 9. **Bản đồ truyền tống tạm** theo câu 4 — ẩn 5 vùng trên bản đồ (`journeyMap.ts`, `scene/banDo*.ts`, `banDoHover.ts`); nền vẽ lại: `chờ thiết kế (phiếu ui-design bản đồ sông thác — soạn sau khi concept chốt)`.
- [x] 10. Build + kiểm cuối đợt 1; Lão Trúc / Đàn cầm mới đặt → Canvas 3D chụp so.

### Đợt 2 — nền sông thác: **chờ thiết kế (concept nen-song-thac)**
- [ ] 11. `/canh`: đặc tả nền mới cho `scene.json` (bỏ `cloudSea` / `islands` / `cloudBelly`, thêm mặt đất xa + sông + núi xa đất liền + thác sau học viện),
  `nha-ta.json` / `nha-ta-trong.json` (nhà bên sông, "Bến mây" → bến đò), `lang-que.json` (sông chảy qua, bến đò làng), `bong-lai.json` (cửa sông ra biển — chỉ nền xa).
  Trường đặc tả mới (vd. `river`, `farGround`) thêm vào `scene/spec.ts` kèm mặc định giữ cảnh cũ (luật cứng 8). · chờ thiết kế (concept nen-song-thac).
- [ ] 12. Code nền: `scene/{sky,skyDome,farMountains,terrainHeight,benGo,decorArea}.ts`, dùng lại `waterShader` cho sông; bỏ `bayMay.ts` khi không còn ai gọi;
  đo fps trước / sau (Android tầm trung ≥ 30). · chờ thiết kế (concept nen-song-thac).
- [ ] 13. Hoạt cảnh đò thay hạc (nếu câu 3 = đò): xoá `scene/{hac,hacModel,hacCanh,hacDuong}.ts`, `cuoiHac.ts`, `ui/crane*`, `#crane`; luật R-HANH-5 viết lại.
  · chờ thiết kế (concept nen-song-thac, ảnh `ben-do`).
- [ ] 14. Bản đồ nhỏ (`ui/areaMapPaint.ts`, `zones/areaMap.ts`) vẽ sông / đất thay biển mây; nền bản đồ truyền tống vẽ lại (phiếu `/ui-design`).
- [ ] 15. Luật mô-típ mây viết lại theo hình đã chốt (R-NHA-5, R-NONG-1, R-LANG-1, R-VA-1/2, R-VAT-2, R-DIEU-7, R-MAN-2, R-TP-6) → `/dong-bo-quy-tac`.

## Kiểm tra cuối
dart tool/check.dart --changed · cd web && npx tsc --noEmit && npm test && npm run scene:check && npm run build · cd app && flutter analyze ·
flutter test -r failures-only test/journey test/rules · dart tool/rule_trace.dart · Grep `rung-truc|giang-nam|tu-cam-thanh|truong-thanh|to-lua` chỉ còn ở test bản lưu cũ ·
thử máy: mở app bản lưu cũ đang ở Thung Trúc → vào học viện; đổi map Long Cung ↔ học viện ↔ làng ↔ nhà.
