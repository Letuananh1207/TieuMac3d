# V-276 — Chuẩn cử chỉ NPC cho mọi nơi (và mọi NPC mới từ giờ)
- Yêu cầu: "tôi hài lòng với cử chỉ của các npc vừa thêm [4 chủ trò Long Cung], tôi muốn áp dụng cho các nơi khác và từ bây giờ" (người dùng 2026-11-24)
- Loại: sửa hành vi (NPC) + chuẩn dev · Cỡ: lớn · Trạng thái: đang làm (đợt 1 xong — chờ người dùng duyệt ảnh; đợt 2, 3 chờ)

Chuẩn gốc (V-266 → V-274, chủ trò Long Cung): **(a)** cử động nhẹ liên tục (thở, lắc lư, gật gù) · **(b)** động tác rảnh
riêng từng vai mỗi 4–9 s (`LichRanh`, vào / ra mượt 0,6 s) · **(c)** quay đầu / thân nhìn người chơi trong tầm nói ·
**(d)** nhún / gật khi mở thoại và sang câu · **(e)** chớp mắt (R-MAT-1) · **(f)** con ngươi động — nhìn theo, rảnh thì
liếc (R-MAT-3) · **(g)** mở to khi tới gần, híp khi thoại (R-MAT-4). Code: `player/npcCuDong.ts`, `npcUon.ts`, `npcSong.ts`,
`conNguoi.ts`, `miMat.ts`, `matTrang.ts`, `conNguoiDo.ts`; NPC có xương: `dongTac.ts` (`DongTac`, `TINH`, `lookYaw`, `nodOnce`),
`npc.ts` `standingMixamoNpc`, `mixamoCharacter.ts`.

## 1. Kiểm kê NPC (19 chỗ đứng, 15 mã; `khat-nhi` tạm gỡ — R-NPC-6)

Loại: **X** = model Tripo có xương chuẩn (`mixamoRig`, xương Armature / `mixamorig`) · **T** = model Tripo không xương
(`NPC_MODEL_TINH`) · **K** = khối. Cột chuẩn: ✓ có · ½ có một phần · ✗ thiếu.

| Mã (tên) | Vùng / chỗ | Loại · cách dựng | a | b | c | d | e | f | g | Ghi chú |
|---|---|---|---|---|---|---|---|---|---|---|
| `tieu-mac` (Tiểu Mặc) | Trấn — Cổng Trấn | X · `standingMixamoNpc`, hoạt bát | ✓ | ✗ | ½ đầu | ½ gật | ✓ | ✗ | ✗ | mắt `mat.json` có mí, chưa dò con ngươi |
| `thu-thu` (thủ thư) | Trấn — Tàng Thư Các | X (`mixamorig`) · điềm tĩnh | ✓ | ✗ | ½ đầu | ½ gật | ✓ | ✗ | ✗ | |
| `tran-su` (La đại thúc) | Trấn — Truyền Tống Đài | X · nghiêm | ✓ | ✗ | ½ đầu | ½ gật | ✓ | ✗ | ✗ | |
| `quan-su` (Kỳ Muội) | Trấn — lối Kỳ Văn Uyển | X · hoạt bát | ✓ | ✗ | ½ đầu | ½ gật | ✓ | ✗ | ✗ | |
| `quan-su` (bàn cờ) | Trấn — `gameTables` `ban-co` | X · `gamePlay.placeNpcs` → `createNpc` | ✓ | ✗ | ✗ | ✗ | ✓ | ✗ | ✗ | `gamePlay` không gọi `watch`, **không ẩn từ 35 m** |
| `chuong-quy` (Phúc đại thúc) | Trấn — Tạp hoá | X · `NPC_GIU_TAY` (bàn tính) | ½ thân | ✗ | ½ đầu | ½ gật | **✗** | ✗ | ✗ | **chưa dò mắt** (không có trong `mat.json`) |
| `tho-may` (Tô đại nương) | Trấn — Tiệm may | X · `NPC_GIU_TAY` (kéo, chống hông) | ½ thân | ✗ | ½ đầu | ½ gật | ✓ | ✗ | ✗ | |
| `tieu-nhi` (tiểu nhị) | Trấn — Phẩm Minh Các | X · `MovingNpc` phục vụ (`tieuNhi.ts`) | ✓ | ✗ | ½ đầu ở quầy | ½ gật | ✓ | ✗ | ✗ | đi mang trà, cầm ấm (R-TRA-1) |
| `su-phu` (Mặc Ông) | Trấn — Học Đường | X · `MovingNpc` phục vụ (`buoiGiang.ts`) | ✓ | ✗ | ½ đầu | ½ gật | **✗** | ✗ | ✗ | **chưa dò mắt**; viết / chỉ bảng (R-LOP-9) |
| `go-mo` (Lão Canh) | Trấn — đi vòng (`townNpcs.ts`) | X · `MovingNpc` `route`, già | ✓ | ✗ | ✗ | ✗ | **✗** | ✗ | ✗ | **chưa dò mắt**; dừng gõ mõ 12 s (R-NPC-8) |
| `cam-nu` (Cầm Nương, bục đàn) | Trấn — Quảng Trường | X · `danTranh.ts` `loadGlbCharacter`, ngồi gảy | ✓ | ✗ | ✗ | ✗ | ✓ | ✗ | ✗ | đang làm việc — không phá dáng tay (R-NPC-9) |
| `cam-nu` (chủ trò Đàn cầm) | Thung Trúc — Bãi giữa | X · `standingMixamoNpc` | ✓ | ✗ | ½ đầu | ½ gật | ✓ | ✗ | ✗ | R-NPC-14 |
| `truc-ong` (Măng bà bà) | Thung Trúc | K · `createBlockNpc` (đệ tử khối) | ½ thở | ✗ | ✗ | ✗ | ✗ | ✗ | ✗ | chưa có model; khối không có mắt |
| `quy-thua-tuong` | Cung Ngọc (`bong-lai.json`) | T · `songDong` | ✓ | ✓ | ✓ thân | ✓ | — | — | — | mắt vẽ híp ^^ (`matDo.ts` `tat`) — đúng như duyệt |
| `cua-tuong` | Cung Ngọc | T | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | chuẩn gốc |
| `long-nu` | Cung Ngọc | T | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | chuẩn gốc |
| `tom-binh` ×3 (1 chủ trò + 2 trang trí) | Cung Ngọc | T (`trangTri` chỉ quạt đuôi) | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | chuẩn gốc |
| Long Cung khối dự phòng | Cung Ngọc (khi thiếu model) | K · `npcLongCung.ts` | ½ thở | ✗ | ✗ | ✗ | ✗ | ✗ | ✗ | chỉ hiện khi nạp model lỗi |

Không phải NPC (ngoài phạm vi): con vật nông trại / đàn gà vịt (`ga`, `vit`, `ngong`, `bo-con`, `tho`), hạc cưỡi.
Các cảnh `giang-nam`, `to-lua`, `truong-thanh`, `tu-cam-thanh`, `nha-ta*`, `nong-trai` hiện **không có NPC**.

**Thiếu nhiều nhất** (13 / 13 chỗ ngoài Long Cung): (b) động tác rảnh riêng, (f) con ngươi động, (g) mở to / híp. Kế đó:
(c) chỉ quay đầu (thân giữ hướng R-NPC-1) và 5 chỗ không nhìn gì (`go-mo`, bàn cờ, bục đàn, `truc-ong`); (e) 3 model chưa
dò mắt (`go-mo`, `su-phu`, `chuong-quy`) nên không chớp — trái R-MAT-1.

## 2. Cách áp theo loại — một **bộ chung** cấu hình theo mã

**Bộ chung** = file thuần mới `web/src/player/cuChi.ts` (cùng thư mục `player/`, không thêm lớp): bảng `CU_CHI: Record<mã, CuChiMuc>`
là **nguồn duy nhất** cho cử chỉ NPC; NPC mới chỉ cần thêm một mục.

```ts
interface CuChiMuc {
  tinh?: TinhId;                 // NPC có xương (thay NPC_TINH)
  ranh: readonly KieuRanh[];     // 2–3 động tác rảnh hợp vai (LichRanh chung, nghỉ 4–9 s)
  nhin: 'dau' | 'nua-than' | 'ca-than' | 'khong';  // (c) quay gì khi người chơi trong tầm
  gat: boolean;                  // (d) gật / nhún khi thoại
  mat: { conNguoi: boolean; moTo: number; limDim?: boolean };  // (f) (g) — moTo 0…1 biên độ (Long Cung 1)
  giuTay?: boolean;              // thay NPC_GIU_TAY: động tác rảnh không đụng khớp tay
  lamViec?: 'go-mo' | 'gay-dan' | 'rot-tra' | 'giang' | 'ngoi-xin';  // đang làm việc: chỉ thêm phần không phá dáng
}
```

`NPC_TINH`, `NPC_GIU_TAY`, `KIEU_RANH`, `NPC_XIN` giữ tên xuất cũ nhưng **lấy từ `CU_CHI`** (đỡ sửa nơi gọi). `LichRanh` /
`baoRanh` dùng lại nguyên từ `npcCuDong.ts`.

| Loại | Cách áp |
|---|---|
| **X đứng** (`standingMixamoNpc`) | `DongTac` thêm lớp **động tác rảnh xương** (`RANH_XUONG` — mỗi kiểu là bộ góc cộng thêm cho khớp `spine…head`, `arm/fore/hand`, nhân `baoRanh`), cùng lịch `LichRanh`; `lookYaw` giữ cho đầu, thêm phần ngực theo `nhin`; gật đã có (`nodOnce`) + **nhún nhẹ** (`lift`) khi mở thoại; mắt: `BieuCamMat` + `MatNhin` (đã thuần, dùng lại) khi `mat.json` có `con`. |
| **X đi / phục vụ / ngồi** (`mixamoCharacter`) | Cùng lớp rảnh nhưng **chỉ khi đứng yên và không làm việc** (`mps≈0`, không `work` / `strike` / `pluck`); đầu nhìn (`state.look`) mở cho mọi `MovingNpc` khi đứng (đang có chỉ tiểu nhị ở quầy); mắt như trên. |
| **T không xương** | Giữ `npcCuDong` / `npcSong` — chỉ chuyển `KIEU_RANH` sang `CU_CHI` (không đổi hành vi). |
| **K khối** | `createBlockNpc` thêm: lắc lư thân + gật gù nhẹ (xoay `body` x / z ≤ 0,05 rad), 2 động tác rảnh khối (nghiêng thân, cúi gật), quay **cả khối** về người chơi trong 2,5 m (như Long Cung — khối không có đầu tách, `coNhin` / `quayToi` của `npcSong.ts`), nhún khi mở thoại (`nhipNhun`). Không mắt. |
| **Đang làm việc** | Không thêm động tác rảnh tay / thân; chỉ: đầu nhìn (kẹp nhỏ hơn, ±35°), chớp, con ngươi, mở to. Gõ mõ / rót trà / viết bảng đang chạy → tắt cả đầu nhìn. |

**Con ngươi cho model người Tripo**: mở rộng `npm run model:mat` (`scripts/mat-do.mjs` + `conNguoiDo.ts`) dò mắt người
(con ngươi tối trong lòng trắng nhỏ — kiểu `trang`, hoặc mống màu — `mong`); dò cho 3 model chưa có mắt (`go-mo`, `su-phu`,
`chuong-quy`) và thêm `con` cho model người. Mỗi model xuất ảnh so (`?mat=…` Canvas 3D, V-272) cho người dùng duyệt; model
mắt quá nhỏ / dò hỏng → `conNguoi: false`, chỉ chớp + mở to bằng mí.

### Động tác rảnh đề xuất (2–3 mỗi NPC)

| Mã | Tính | nhìn | Động tác rảnh | Mắt |
|---|---|---|---|---|
| `tieu-mac` | hoạt bát | nửa thân | vươn vai · nhón gót ngó quanh · gãi đầu | con ngươi, mở to 0,6 |
| `thu-thu` | điềm tĩnh | nửa thân | chỉnh tay áo · cúi nhìn như đọc · chắp tay trước bụng | con ngươi, mở to 0,4 |
| `tran-su` | nghiêm | đầu | chắp tay sau lưng ngẩng nhìn trời · vuốt râu · gật gù nhìn Đài | con ngươi, mở to 0,3 |
| `quan-su` (đứng) | hoạt bát | nửa thân | nghiêng đầu cười · tay chống cằm nghĩ nước cờ · xoay vai nhìn sân cờ | con ngươi, mở to 0,6 |
| `quan-su` (bàn cờ) | hoạt bát | đầu | cúi nhìn bàn · gõ ngón lên bàn · nghiêng đầu nghĩ | con ngươi, mở to 0,5 |
| `chuong-quy` | (giữ tay) | đầu | cúi nhìn bàn tính · gật gù đếm · ngó ra cửa tiệm | dò mắt trước |
| `tho-may` | (giữ tay) | đầu | nghiêng đầu ngắm kéo · đổi hông · ngó quanh tiệm | con ngươi, mở to 0,4 |
| `tieu-nhi` | hoạt bát | nửa thân (ở quầy) | nhún gót chờ khách · lau quầy (khi không cầm ấm) · ngó ra cửa | con ngươi, mở to 0,6 |
| `su-phu` | già | đầu | vuốt râu · chắp tay sau lưng · gật gù (chỉ lúc đứng hiên, ngoài buổi giảng) | dò mắt trước |
| `go-mo` | già | đầu (khi dừng / bị chặn / thoại) | đấm lưng · ngáp · ngẩng xem trời (chỉ lúc dừng, không lúc gõ mõ) | dò mắt trước |
| `cam-nu` (bục đàn) | điềm tĩnh · `gay-dan` | đầu ±20° | không rảnh tay; đầu nghiêng theo nhạc · lim dim thưởng nhạc | con ngươi, lim dim |
| `cam-nu` (Thung Trúc) | điềm tĩnh | nửa thân | vén tóc mai · cúi chào nhẹ · ngắm rừng trúc | con ngươi, mở to 0,4 |
| `truc-ong` (khối) | — | cả khối | nghiêng thân · cúi gật | — |
| Long Cung (4 mã) | — | cả thân | giữ nguyên `KIEU_RANH` V-274 | giữ nguyên |

## 3. Hiệu năng (R-HIEU-2: Android tầm trung ≥ 30 fps)

- NPC cùng lúc: **Khởi Nguyên Trấn** tối đa 11 (9 đặc tả + bàn cờ + bục đàn), trong 35 m thường 4–7; **Cung Ngọc** 6; **Thung Trúc** 2.
- CPU mỗi NPC X / khung: `DongTac` + lớp rảnh ≈ 18 khớp × vài sin ≈ 5–10 µs; áp xương + cập nhật ma trận 55 xương ≈ 30–60 µs (đã có
  sẵn); `MatNhin` / `BieuCamMat` + cập nhật lưới mắt (≈ 200 đỉnh) ≈ 10–20 µs. Thêm ≈ **20–30 µs / NPC → ≤ 0,3 ms ở Trấn** (khung 33 ms).
- Draw call: lưới mắt có con ngươi luôn hiện = **+1 / NPC** (cả hai mắt chung một lưới — `miMat.ts`). Trấn ≤ +11, Cung Ngọc đã tính.
  NPC khối +0.
- **LOD theo khoảng cách** (luật mới): **từ 20 m** → tắt động tác rảnh, con ngươi, biểu cảm mắt, lưới mắt ẩn (về con ngươi vẽ
  sẵn = −1 draw call), cử động liên tục cập nhật **cách khung** (nửa nhịp); **từ 35 m** ẩn hẳn (R-NPC-1, có sẵn). Áp cho cả
  NPC của `gamePlay` (hiện **không ẩn** — sửa luôn) và bục đàn (đã ẩn 35 m).
- Đo fps trước / sau mỗi đợt ở Trấn (`?fps`), ghi vào nhật ký đợt (CLAUDE.md quy tắc 4).

## Phạm vi
**Sẽ sửa**
- `web/src/player/cuChi.ts` (mới) — bảng `CU_CHI` + hàm thuần LOD (`mucCuChi(d)`); `cuChi.test.ts` (mới).
- `web/src/player/dongTac.ts` — lớp động tác rảnh xương (`RANH_XUONG`), nhìn nửa thân, nhún khi thoại.
- `web/src/player/npc.ts` — `standingMixamoNpc` / `createMovingNpc` / `createBlockNpc` đọc `CU_CHI`; mắt động cho X; LOD.
- `web/src/player/mixamoCharacter.ts` — rảnh + mắt động cho nhân vật `Character` khi đứng yên, cờ tắt khi làm việc.
- `web/src/player/npcCuDong.ts` — `KIEU_RANH` lấy từ `CU_CHI` (không đổi hành vi).
- `web/src/player/conNguoiDo.ts`, `web/scripts/mat-do.mjs` — dò con ngươi mắt người Tripo; chạy lại → `design/models/mat.json` (file sinh).
- `web/src/gamePlay.ts` — gọi `watch` + ẩn theo khoảng cách cho NPC bàn.
- `web/src/townNpcs.ts` — Lão Canh: đầu nhìn khi dừng / thoại, rảnh khi dừng (không lúc gõ mõ).
- `web/src/danTranh.ts` — Cầm Nương bục đàn: đầu theo nhạc + lim dim, không phá tay gảy.
- `web/src/tieuNhi.ts`, `web/src/buoiGiang.ts` (chỉ cờ "đang làm việc").
- `web/src/dongTacPreview.ts` — Canvas 3D `?dang=dong-tac&ranh=<tên>` xem từng động tác rảnh (như `epRanh` V-274).
- Sổ `docs/testing/quy_tac/NPC.md`, `MAT.md`, `HIEU.md` (nếu đưa LOD vào HIEU); skill dev + `lead` (nhiệm vụ 9).

**Cần kiểm tra**: `main.ts` (vòng `showNearNpcs` → `watch` → `update` — chỉ thêm truyền khoảng cách nếu cần), `npcSong.ts`
(Long Cung không đổi), `mixamoCharacter` của **nhân vật chính** (lớp rảnh / mắt động **không** bật cho người chơi), `matPreview.ts`,
`townPreview.ts`, test `npcVisibility.test.ts`, `dongTac.test.ts`, `npcBlock.test.ts`, `mixamoCharacter.test.ts`.

**Không đụng**: đặc tả cảnh `design/scene/*.json` (không dời NPC), model `.glb` (không làm lại model — `truc-ong` vẫn khối),
thoại `zones/*Thoai.ts`, cầu nối Flutter (không đổi), giao diện HUD.

## Đã quyết (người dùng 2026-11-24, duyệt kế hoạch)
- Q1 **khác đề xuất**: NPC người đứng **quay cả thân** như Long Cung (sửa R-NPC-1); đang làm việc / ngồi vẫn chỉ đầu + mắt.
- Q2 mắt mở to nhẹ 0,3–0,6 · Q3 con ngươi động chỉ bật cho model đã duyệt ảnh soát · Q4 NPC làm việc chỉ đầu + mắt · Q5 từ 20 m
  tắt cử động · Q6 `truc-ong` khối tạm. Không dùng híp ^^ (mí thưa góc cạnh).
- Sửa kiểm kê: `go-mo`, `su-phu`, `chuong-quy` không chớp là **đúng thiết kế** — mắt vẽ nhắm cười (`MAT_CHINH` tắt), không phải thiếu dò.

## Giả định / cần quyết định (bản đầu — xem "Đã quyết")
1. **Thân NPC người có quay nhìn không?** R-NPC-1 bắt thân giữ hướng (để sau này nhiều người chơi). Đề xuất **"nửa thân"**: chân / hông
   giữ hướng, ngực + đầu quay tổng tối đa ±90° (ngực ±20°) — gần cảm giác Long Cung mà không phá R-NPC-1. Phương án khác: quay
   cả thân như Long Cung (sửa R-NPC-1). **Đề xuất: nửa thân.**
2. **Biên độ mở to mắt cho người**: Long Cung hoạt hình cường điệu; NPC người tỉ lệ chibi nhẹ hơn → đề xuất 0,3–0,6 (bảng trên).
3. **Con ngươi động cho người**: chỉ bật model nào người dùng duyệt ảnh so (`?mat=`); dò hỏng → chỉ chớp + mở to bằng mí.
4. **NPC đang làm việc** (gõ mõ, gảy đàn, rót trà, giảng): chỉ đầu + mắt, không động tác rảnh — đề xuất như bảng.
5. **LOD 20 m** (tắt rảnh / con ngươi) — đề xuất 20 m; nếu thấy NPC "đờ" khi nhìn từ xa thì nới 25–30 m.
6. `truc-ong` khối: đề xuất cử động khối (đợt 3); làm model thật để riêng qua `/tai-nguyen` (ngoài V-276).

## Nhiệm vụ

Chia đợt: **đợt 1** bộ chung + Khởi Nguyên Trấn NPC đứng (vùng mẫu, người dùng duyệt cảm giác) → **đợt 2** và **đợt 3**
chạy **song song** được.

**Đợt 1 — bộ chung + vùng mẫu Trấn (NPC đứng: `tieu-mac`, `thu-thu`, `tran-su`, `quan-su`, `tho-may`, `chuong-quy`)**
- [x] 1. Sổ luật trước: sửa R-NPC-1 (theo quyết định 1), R-NPC-10 (rảnh theo vai, nhìn nửa thân, nhún khi thoại), R-MAT-1 (mọi
  NPC có mắt mở — thêm `go-mo`, `su-phu`, `chuong-quy`), R-MAT-3 / R-MAT-4 (mở rộng sang NPC người, biên độ theo mục), **thêm
  R-NPC-15 "Chuẩn cử chỉ mọi NPC"** (7 phần a–g, ngoại lệ làm việc / giữ tay / khối, LOD 20 m / 35 m, mỗi NPC một mục `CU_CHI`);
  R-NPC-12 trỏ về R-NPC-15 → `/dong-bo-quy-tac` (phiên chính chép online sau gộp). (sổ · xong khi `rule_trace --pending` liệt kê đủ)
- [x] 2. `player/cuChi.ts` + test: bảng `CU_CHI` mọi mã ở mục 1, `mucCuChi(d)` (LOD), xuất lại `NPC_TINH` / `NPC_GIU_TAY` / `KIEU_RANH`.
  Test **chốt chuẩn**: mọi `npcs[].id` trong mọi `design/scene/*.json` + mọi `gameTables[].npc` + `cam-nu` bục đàn đều có mục `CU_CHI`
  với 2–3 `ranh` (trừ `lamViec`) — NPC mới thiếu mục → test đỏ. (player · `cuChi.test.ts` · xong khi xanh)
- [x] 3. `dongTac.ts`: lớp `RANH_XUONG` (bộ góc từng kiểu, kẹp giới hạn khớp, bỏ khớp tay khi `giuTay`), nhìn nửa thân, nhún một
  nhịp khi `nodOnce` lần đầu. (player · `dongTac.test.ts`: lịch 4–9 s, kẹp, giữ tay không đổi góc tay · xong khi xanh)
- [x] 4. Mắt người: mở rộng `conNguoiDo.ts` + `mat-do.mjs` dò con ngươi mắt người; chạy `npm run model:mat` cho mọi model X (thêm
  `go-mo`, `su-phu`, `chuong-quy`); chụp `?mat=` từng model → ảnh so cho người dùng duyệt. (player + scripts · `conNguoi.test.ts`
  thêm ca mắt người · xong khi `mat.json` có mí cho 3 model thiếu, `con` cho model đã duyệt)
- [x] 5. `npc.ts` `standingMixamoNpc`: đọc `CU_CHI` (rảnh, nhìn, gật + nhún), `BieuCamMat` + `MatNhin` khi có `con`, LOD theo
  khoảng cách; Canvas 3D `?dang=dong-tac&ranh=` xem từng động tác. Đo fps Trấn trước / sau. (player · `npcVisibility.test.ts`
  thêm LOD · xong khi 6 NPC đứng ở Trấn đủ a–g, fps không tụt quá 2)
- [x] 6. Build + kiểm cuối đợt 1, ảnh / clip mẫu cho người dùng duyệt cảm giác trước khi làm đợt 2–3.

**Đợt 2 — NPC đi / làm việc ở Trấn** (file: `mixamoCharacter.ts`, `townNpcs.ts`, `danTranh.ts`, `gamePlay.ts`, `tieuNhi.ts`, `buoiGiang.ts`, + mục `CU_CHI`)
- [x] 7. `mixamoCharacter.ts`: rảnh + mắt động khi đứng yên và không làm việc (cờ `lamViec`; nhân vật chính tắt); `townNpcs.ts`
  Lão Canh nhìn khi dừng / thoại; `danTranh.ts` Cầm Nương đầu theo nhạc + lim dim; `gamePlay.ts` `watch` + LOD cho `quan-su` bàn cờ;
  tiểu nhị / Mặc Ông theo bảng. (player + ghép · `mixamoCharacter.test.ts`, `npcRoute.test.ts` không đỏ · xong khi 5 chỗ còn lại ở
  Trấn đủ chuẩn trừ phần làm việc)

**Ghi chú đợt 2 (đã làm)**
- NPC đi / phục vụ: `player/npcDi.ts` (mới — `CuChiDi` thuần + `apCuChiDi(npc)` thay `update` / `watch` của `MovingNpc`, gọi một lần sau
  `placeNpcs` ở `main.ts` / Canvas 3D; không sửa `npc.ts` — đợt 3 đang sửa). Rảnh + **quay cả thân** chỉ khi đứng yên rảnh việc;
  thân quay quanh hông (`CharacterState.than`) để nơi ghép (`townNpcs` / `tieuNhi` / `buoiGiangThay`) vẫn giữ `facing` — các file
  ghép đó **không cần sửa**. Bận = `strike` / `work` / `hold` / ngồi / `motion.watch === false`. Đứng lâu cũ (vươn vai R-DIEU-8) tắt cho NPC này.
- `mixamoCharacter.ts` nhận `state.ranh` + `state.than` (chỉ NPC). `danTranh.ts`: mục riêng `cam-nu@buc-dan` (không đụng mục
  `cam-nu` của Thung Trúc), đầu `theo-nhac` + nhìn ±20° (`danNhin`), LOD 20 m. `gamePlay.update(dt, player)`: `watch` + ẩn 35 m; ngồi
  bàn của NPC = đang thoại (gật mỗi nước). Bàn cờ Trấn hiện `npcStand: false` → chưa có NPC đứng bàn (code sẵn cho bàn có NPC).
- Động tác mới (`RANH_XUONG`): `nhun-got`, `lau-quay`, `ngam-xa`, `theo-nhac`, `ngang-troi`, `uon-lung` — thay đề xuất cũ chạm đầu /
  cằm / sau lưng (vuốt râu, chắp tay sau lưng, đấm lưng, ngáp). Lão Canh không dùng tay (cầm mõ + dùi). Test: tay ≤ 0,3 / 0,55 rad.
- Ảnh `docs/tasks/anh/V276-d2-{go-mo,tieu-nhi,su-phu,cam-nu}-khung.jpg` (Canvas 3D `?nhin-npc=…&ranh=…`, Lão Canh `&dung=go-mo` đứng lại,
  camera bám NPC đi). Vòng chỉnh 1: `uon-lung` tăng biên độ. Tiểu nhị: lau quầy khuất sau mặt quầy (không lộ tay áo).
- Hiệu năng: +0 draw call / tam giác; CPU `CuChiDi` + rảnh ≈ 0,4 µs / NPC / khung (vitest máy dev); 3 NPC đi + 1 nhạc công.

**Đợt 3 — Thung Trúc + khối + Long Cung về bộ chung** (file: `npc.ts` `createBlockNpc`, `npcLongCung.ts`, `npcCuDong.ts`, + mục `CU_CHI`)
- [x] 8. `cam-nu` Thung Trúc (đã có nhờ đợt 1 — chỉ cấu hình + soát); `createBlockNpc`: lắc lư, 2 động tác rảnh, quay cả khối,
  nhún khi thoại (`truc-ong`, Long Cung khối dự phòng); `KIEU_RANH` của Long Cung chuyển sang `CU_CHI` — **không đổi hành vi**
  (`npcCuDong.test.ts`, `npcSong.test.ts` giữ xanh). (player · `npcBlock.test.ts` thêm · xong khi Thung Trúc đủ chuẩn)

**Ghi chú đợt 3 (đã làm)**
- `cam-nu` (Thung Trúc): mục `CU_CHI` đủ chuẩn — điềm tĩnh, quay cả thân, mở to 0,4; động tác rảnh mới trong `ranhXuong.ts`: **lắc theo
  nhạc** · **cúi chào** (tay chắp thấp, cánh tay ≤ 0,3 rad, cẳng tay ≤ 0,55 — không lộ lòng ống tay áo) · **ngắm rừng trúc** (thay "vén
  tóc mai" của bảng đề xuất: tay chibi không chạm đầu). Mục `cam-nu` dùng chung với nhạc công bục đàn — bục đàn dựng bằng `Character`
  (`danTranh.ts`, đợt 2) nên không nhận các động tác này; đợt 2 tự chặn phần làm việc ở đó.
- Khối (`truc-ong`, Long Cung dự phòng): `player/khoiCuDong.ts` (thuần — `RANH_KHOI` nghiêng thân / cúi gật, `gocKhoi` lắc lư ≤ 0,05 rad +
  rảnh + gật, kẹp 0,14) + `createBlockNpc` (`watch`: quay cả khối trong 2,5 m bằng `coNhin` / `quayToi` của `npcSong.ts`, nhún khi mở
  thoại — khối người nửa biên độ, khối con vật đủ; `epRanh` cho Canvas 3D; xa 20 m tắt rảnh; trang trí chỉ thở / lắc nửa). Khung xoay
  `YXZ` để cúi / nghiêng theo hướng mặt. +0 draw call.
- Long Cung: `KIEU_RANH` (+ `KIEU_RANH_IM` = `RANH_TRANG_TRI`, lim dim Tôm Binh = `mat.limDim`) dời về `CU_CHI`; `npcSong.ts` đọc `cuChiCua`.
  Không đổi hành vi: so dãy khung 60 s (lịch rảnh + góc khớp) 4 chủ trò + lính trang trí với mã cũ → khớp từng số (vân tay trong
  `npcCuDong.test.ts`); ảnh trước / sau Cua Tướng `docs/tasks/anh/V276-d3-cua-tuong-so.jpg`.
- `CHUA_CU_CHI` còn `tieu-nhi`, `su-phu`, `go-mo`, `khat-nhi` (đợt 2). Ảnh: `V276-d3-cam-nu-khung.jpg`, `V276-d3-truc-ong-khung.jpg`.
- Luật: R-NPC-15 thêm phần đợt 3 (chờ đồng bộ online — phiên chính chép).

Đợt 2 và 3 **song song được** (khác file); chỉ cùng thêm mục vào `cuChi.ts` (bảng — xung đột rebase dễ gộp) và đợt 3 sửa
`npc.ts` mà đợt 2 không sửa. Không chạy song song với đợt 1 (đợt 1 dựng `cuChi.ts`, `dongTac.ts`, `npc.ts`).

**Ghi chú đợt 1 (đã làm)**
- Luật: R-NPC-1, R-NPC-10, R-MAT-3, R-MAT-4 sửa; **R-NPC-15** mới (chờ đồng bộ online — phiên chính chép). R-NPC-12 không đụng
  (nhánh `viec/long-cung-dot1` đang sửa).
- Code: `player/cuChi.ts` (bảng `CU_CHI`, `CHUA_CU_CHI` = mã đợt 2/3), `player/ranhXuong.ts` (18 động tác rảnh xương — file riêng thay vì
  thêm vào `dongTac.ts`, giữ file < 400 dòng), `player/npcDung.ts` (`standingMixamoNpc` chuyển ra từ `npc.ts`: quay cả thân, rảnh, nhún,
  mắt động khi có `con`, LOD 20 m), `npc.ts` (`NPC_TINH` / `NPC_GIU_TAY` lấy từ `CU_CHI`), Canvas 3D `?nhin-npc=<mã>[&lech=]` +
  `?ranh=<kiểu>@<k>`.
- Động tác đổi sau soát ảnh: gãi đầu → **vẫy chào** (tay chibi không tới đầu), chắp tay sau lưng → **khoanh tay trước bụng**, chống cằm
  → **đưa tay mời** (cùng lý do).
- Mắt (nhiệm vụ 4): soát 6 model (`docs/tasks/anh/V276-mat-soat.jpg`) — không model nào có lòng trắng cho con ngươi đi → `conNguoi: false`
  cả 6, không chạy ghi `model:mat`. Muốn con ngươi động cho thủ thư / Tô đại nương (con ngươi đen trên nền da) cần kiểu dò mới `da`
  (vá màu da, con ngươi đi trong elip mắt) — việc riêng, chờ người dùng chọn.
- NPC `quan-su` ở bàn cờ (`gamePlay`) dùng cùng `standingMixamoNpc` → cũng có động tác rảnh; chưa quay / nhìn (gamePlay chưa gọi
  `watch` — đợt 2).
- Hiệu năng: +0 draw call, +0 tam giác (không thêm lưới); CPU `DongTac` + rảnh ≈ 1,3 µs / NPC / khung (trước 0,3 µs — đo vitest trên
  máy dev, 200k khung), 6 NPC ≈ 8 µs / khung. Chưa đo fps trên Android.

- Người dùng duyệt đợt 1 (2026-11-24), kèm sửa: thủ thư đưa tay ra trước lộ lòng ống tay áo (đốm tối — mặt trong ống tay áo
  thụng, không phải lỗi vật liệu) → `chinh-ao` / `cui-doc` / `chap-tay` giảm biên độ tay (cánh tay ≤ 0,3 rad, cẳng tay ≤ 0,55) — ảnh
  chụp lại. Soát 5 NPC còn lại: không lộ (La đại thúc khoanh tay: viền tay áo đen là màu áo).

**Việc riêng chưa làm (người dùng: để sau)**
- [ ] Con ngươi đảo cho mắt hạt đậu / con ngươi trên nền da (Tiểu Mặc, La đại thúc, Kỳ Muội, thủ thư, Tô đại nương): cần kiểu dò
  mắt mới (`conNguoiDo.ts` — vá màu da, con ngươi đi trong elip mắt) + ảnh soát cho người dùng duyệt.

**Chuẩn cho NPC mới (từ giờ)**
- [x] 9. Ghi chuẩn vào tài liệu dev: `.claude/skills/hoc-xa-3d-dev/references/web_scene.md` mục NPC (sửa đoạn "giữ hướng đặc tả,
  không quay theo người chơi" cho khớp R-NPC-15; thêm: "NPC mới = thêm một mục `CU_CHI` (tính, 2–3 động tác rảnh hợp vai, nhìn,
  mắt) + chạy `npm run model:mat` + ảnh so `?mat=`; test `cuChi.test.ts` đỏ nếu thiếu"); Bản đồ tính năng của skill `lead`
  (dòng NPC thêm `cuChi`, `CU_CHI`, `RANH_XUONG`, `?dang=dong-tac&ranh=`); skill `tai-nguyen` bước cuối khi giao model NPC: nhắc
  thêm mục `CU_CHI`. (tài liệu · xong khi ba chỗ đã ghi)

## Kiểm tra cuối
dart tool/check.dart --changed · cd web && npx tsc --noEmit && npm test && npm run build (PowerShell — vite / vitest lỗi trong
Git Bash) · cd app && flutter analyze · dart tool/rule_trace.dart · đo fps Trấn / Cung Ngọc trước – sau · ảnh so mắt (`?mat=`)
và clip động tác rảnh cho người dùng duyệt.
