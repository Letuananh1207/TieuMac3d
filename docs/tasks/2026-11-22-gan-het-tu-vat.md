# Gắn hết từ HSK có vật trên các map (V-20261122-202)

- Yêu cầu: "bây giờ tôi cần bạn gắn hết tất cả các từ hsk có xuất hiện ở các map đều phải gắn"
- Loại: dữ liệu cảnh + mở rộng bảng từ vật · Cỡ: vừa · Trạng thái: xong
- Nền: `docs/tasks/2026-11-21-hoc-tu-vat.md` (V-148). Sổ từ: `zones/sach/hsk1.ts` + `hsk2.ts` (303 hàng đọc được).

## Cách điểm từ đang được khai báo

- **Không có danh sách điểm viết tay.** `web/src/scene/vatTu.ts` → `vatTuSpots(spec)` **suy ra** điểm từ đặc tả từng map:
  nhà theo `kind` (`tra-lau`→茶, `lau-sach`→书, `cua-hang`→商店, `nha-o` / `nha-nho` / `nha-tranh`→家), cổng (`gates`→门), mặt nước
  (`water`→水), luống chè (`teaRows`→茶), nông trại (ao→鱼, chuồng gà→鸡蛋, chuồng bò→牛奶), ao sân nhà (`yardPond`→鱼), vườn
  (`garden`→菜), thuyền neo (`boats[].moored`→船), đồ bày (`props[].kind`: `meo`→猫, `cho`→狗, `gia-sach`→书, `ban-tra`→桌子,
  `lau-thuyen`→船; trường `props[].vat` ghi đè loại), cổng đi bộ sang cảnh `*-trong` (→门), và **`tuVat.extra`** (chỗ gắn thêm
  tay: `{ kind, x, z, h?, r? }`, hiện **không map nào dùng**). Đồ trang trí Nhà của ta (`decorVat`) tính lúc chạy.
- **Bảng loại → từ**: `zones/tuVat.ts` `VAT_TU` (15 loại: `nuoc ca cua nha tra sach cua-hang trung sua rau thuyen meo cho ban chu`)
  trùng `VAT_KINDS` ở `vatTu.ts` (test `tuVat.test.ts`); Dart `app/lib/journey/tu_vat.dart` là nguồn luật, TS chép.
- **Neo vào vật**: khoá `vatKey` (`nha:<id>`, `cong:<id>`, `prop:<i>`, `thuyen:<i>`, `nong:trung|sua`, `khu:rau`, `cua-vao:<id>`,
  `decor:<i>`) — nơi dựng gọi `vatNeo.mark(khoá, vật 3D)` → bong bóng ở đỉnh hộp bao thật; không có khoá thì dùng `(x, z, h)` theo
  đặc tả. Điểm `extra` không có khoá → neo theo toạ độ.
- **Mật độ**: `tuVat.near` 3 m (hiện bong bóng), `far` 12 m (chấm loa), `bubbles` 3 và `dots` 4 cùng lúc (mặc định `DEFAULT_TU_VAT`).
- Số đếm dưới đây **suy từ đọc code + đặc tả**, chưa chạy `scene:check` / game để đếm thật (nhiệm vụ 1 sẽ in danh sách để đối chiếu).

## Kiểm kê theo map

Ký hiệu: **có** = đã được `vatTuSpots` sinh · **MỚI** = đề xuất thêm · **đổi** = thay từ của điểm sẵn có · `(c)` = cần người dùng quyết.

### Khởi Nguyên Trấn — `design/scene/scene.json` (đã có 8 điểm)

| Vật (trong cảnh) | Từ | Trạng thái | Neo |
|---|---|---|---|
| Trà lâu Phạm Minh Các | 茶 chá trà | có | `nha:pham-minh-cac` |
| Thư viện Tàng Thư Các | 书 shū sách | có | `nha:tang-thu-cac` |
| Tạp hoá | 商店 shāngdiàn cửa hàng | có | `nha:tap-hoa` |
| Cổng xuống núi | 门 mén cửa | có | `cong:cong-xuong-nui` |
| 3 ao / hồ (-42,-71 · -42,-80.5 · 31,15) | 水 shuǐ nước | có (3) | `water[0..2]`, neo điểm mặt nước gần |
| Đồi chè (12 luống) | 茶 | có | khu `teaRows` |
| Bàn cờ (-30.5, 7.5) | 桌子 zhuōzi cái bàn | MỚI | `gameTables` `ban-co`, `extra` kind `ban` h≈1.5 |
| Bàn đấu chữ (-37.5, 7.5) | 桌子 | MỚI | `gameTables` `ban-dau-chu`, `extra` kind `ban` |
| Bia rùa ở Vườn Bia (-33,-43) | 字 zì chữ | MỚI | `props` `bia-rua`, `extra` kind `chu` h≈2.2 |
| Bia "Tam nhân hành" (-38,-39.5) | 字 | MỚI | `props` `bia`, `extra` kind `chu` |

Gắn trên NPC (cột riêng): `su-phu` Mặc Ông → **老师** lǎoshī thầy giáo (MỚI) · `tieu-nhi` tiểu nhị Trà lâu → **服务员** fúwùyuán người phục vụ (MỚI) · `quan-su` thiếu nữ chủ trò → **小姐** xiǎojiě cô (MỚI, `(c)`) · tuỳ chọn `(c)`: `tieu-mac` → 学生 xuésheng học sinh, `go-mo` ông gõ mõ → 先生 xiānsheng.
Không ghép: cây (tùng, mai, liễu, trúc), đèn đá, đá Thái Hồ, núi — không có trong HSK 1–2. Bảng "Nhiệm vụ hằng ngày" / biển gỗ chỉ chữ Việt (luật 8/9) nên không phải 字. 13 đường (`paths`) có thể là 路 lù đường `(c)`.

### Chợ Đêm Đèn Hoa — `giang-nam.json` (đã có 19 điểm)

| Vật | Từ | Trạng thái | Neo |
|---|---|---|---|
| 11 nhà `nha-nho` (tiệm đèn lồng, trà, vải, bánh, quạt, mì, kẹo, trà, giấy, hoa, đồ chơi) | 家 jiā nhà | có (11) | `nha:<id>` |
| Tiệm trà `nha-bac-2` (-16,-23.2) · Quán trà `nha-nam-3` (28.5,6) | 茶 | đổi (thay 家) `(c)` | `nha:<id>` — cần trường `vat` cho `buildings` |
| Quán mì `nha-nam-1` (-28.5,6) | 面条 miàntiáo mì sợi (hoặc 饭店 fàndiàn nhà hàng) | đổi `(c)` | `nha:nha-nam-1` |
| Tiệm vải `nha-bac-3` (-6.5,-22.5) | 衣服 yīfu quần áo | đổi | `nha:nha-bac-3` |
| 4 vùng nước (kênh, bể) | 水 | có (4) | `water[0..3]` |
| 3 thuyền neo | 船 chuán thuyền | có (3) | `thuyen:1..3` |
| Mèo (-5.2, 30) | 猫 māo mèo | có | `prop:12` |
| Quầy hàng chợ (14 quầy) — 3 điểm: hàng bắc (-12,-17.3), chợ nam (-7,14.5), chợ nam (14.5,24.5) | 商店 shāngdiàn | MỚI (3) | `stalls[i]`, `extra` kind `cua-hang` |

Không NPC trên map này. Không ghép: đèn lồng, hoa sen (chậu sen), vò rượu, cầu vòm, hồ lưỡi liềm, bến nước — không có từ HSK 1–2.

### Nhà của ta, sân — `nha-ta.json` (có 5 điểm + đồ trang trí lúc chạy) — **đang có việc khác sửa, làm SAU**

| Vật | Từ | Trạng thái | Neo |
|---|---|---|---|
| Nhà chính | 家 | có | `nha:chinh-phong` |
| Bàn trà sân (-7, 7.4) | 茶 (`vat: tra`) | có | `prop:0` |
| Ao cá sân | 鱼 yú cá | có | khu `yardPond` |
| Vườn 12 ô | 菜 cài rau | có | khu `khu:rau` |
| Cổng "Vào nhà" | 门 | có | `cua-vao:chinh-phong` |
| Ghế đẩu quanh bàn trà (4 `seats` `don`) | 椅子 yǐzi cái ghế | MỚI | 1 điểm trên `seats[0]` (-5.765, 7.4) |
| Ô trồng dưa hấu (crop `dua`, lúc có cây) | 西瓜 xīguā dưa hấu | MỚI `(c)` | khu "sống" theo cây — cần phần `song` theo loại cây |

Đồ trang trí lúc chạy (đã có): Bàn trà→桌子, Án đọc→桌子, Kệ sách→书, Tranh chữ→字, Ao sen→水. Không ghép: tùng, mai, trúc, lư hương, đèn lồng, đá.

### Nhà của ta, gian trong — `nha-ta-trong.json` (có 1 điểm + trang trí) — làm SAU cùng `nha-ta`

| Vật | Từ | Trạng thái | Neo |
|---|---|---|---|
| Cổng "Ra sân" | 门 | có | `cua-vao:gian-trong` |
| Chính phòng (cả gian) | 房间 fángjiān phòng | tuỳ chọn `(c)` | `buildings` `gian-trong`, `extra` |

Trang trí lúc chạy như bảng trên (桌子 / 书 / 字).

### Nông trại — `nong-trai.json` (có 3 điểm) — **đang có việc khác sửa, làm SAU**

| Vật | Từ | Trạng thái | Neo |
|---|---|---|---|
| Ao cá | 鱼 | có | khu `farm.pond` |
| Chuồng gà (ổ trứng) | 鸡蛋 jīdàn trứng gà | có | `nong:trung` |
| Chuồng bò (bình sữa) | 牛奶 niúnǎi sữa bò | có | `nong:sua` |
| Ghế câu cá ở ao (4 `pond.seats`) | 椅子 | MỚI | `extra` kind `ghe` tại `pond.seatDist` góc 180° |
| Mặt nước ao | 水 | tuỳ chọn `(c)` | trùng ao đang là 鱼 — nên bỏ trừ khi người dùng muốn hai từ trên một ao |

Không ghép: gà, bò (không có trong HSK 1–2 — đã chốt ở V-148), máng ăn, cỏ khô.

### Thung Trúc Gió Hát — `rung-truc.json` (có 2 điểm)

| Vật | Từ | Trạng thái | Neo |
|---|---|---|---|
| Trúc Lư (nhà tranh) | 家 | có | `nha:truc-lu` |
| Ao (31,-34) | 水 | có | `water[0]` |
| 3 chén trôi trên khúc thuỷ (`channels[0].cups`) | 杯子 bēizi cái cốc | MỚI | `extra` kind `coc` tại trung điểm kênh ≈ (20.5,-33) — chén trôi động nên neo vào kênh |

NPC: `truc-lao` Trúc Lão (thầy Tĩnh toạ) → **老师** · `tu-tai` → **学生** · `tai-nu` → **小姐** (đều MỚI `(c)`); `thi-ong`, `truc-ong` → 先生 (tuỳ chọn `(c)`). Không ghép: đàn cầm, bó trúc, đèn trúc, đình, cầu vòm, đệm ngồi (là đệm, không phải ghế).

### Thành Cát Ngủ Quên — `to-lua.json` (có 1 điểm): 水 (ao -25,31) có. 4 "lầu sấy" (`lau-say`) không ứng từ HSK. Không thêm.
### Đỉnh Hạc Bay — `truong-thanh.json`, Rừng Nấm Tiên — `tu-cam-thanh.json`, Cung Ngọc Đáy Biển — `bong-lai.json`: **0 điểm**, trong đặc tả không có vật nào ứng từ HSK 1–2 (chỉ đường, cầu treo, đàn hạc, nấm, ảo ảnh sóng). Không thêm; nếu muốn có điểm học thì phải đặt vật mới (xem dưới).

## Tổng số

| Map | Đã có | MỚI (vật) | MỚI (NPC) | Đổi từ |
|---|---|---|---|---|
| Khởi Nguyên Trấn | 8 | 4 (桌子×2, 字×2) | 3 (+2 tuỳ chọn) | 0 |
| Chợ Đêm Đèn Hoa | 19 | 3 (商店×3) | 0 | 4 (家→茶×2, 面条, 衣服) |
| Nhà của ta (sân) | 5 | 2 (椅子, 西瓜) | 0 | 0 |
| Nhà của ta (gian trong) | 1 | 0 (房间 tuỳ chọn) | 0 | 0 |
| Nông trại | 3 | 1 (椅子) | 0 | 0 |
| Thung Trúc Gió Hát | 2 | 1 (杯子) | 3 (+2 tuỳ chọn) | 0 |
| Thành Cát / Đỉnh Hạc / Rừng Nấm / Đáy Biển | 1 / 0 / 0 / 0 | 0 | 0 | 0 |
| **Cộng** | **39** (+ trang trí lúc chạy) | **11** | **6** (+4 tuỳ chọn) | **4** |

→ **17 điểm MỚI chắc chắn** (11 vật + 6 NPC), thêm tối đa 4 điểm NPC + 3 điểm tuỳ chọn (房间, 水 ở ao nông trại, 路) nếu người dùng đồng ý.

Từ **mới vào bảng** (chưa có trong `VAT_TU`): 椅子, 杯子, 面条 (hoặc 饭店), 衣服, 西瓜, 老师, 学生, 服务员, 小姐, (先生, 房间, 路). Sổ từ "n/N" (R-VAT-6) đổi mẫu số từ 15 thành 15 + số từ mới.

## Từ HSK 1–2 có vật ngoài đời nhưng CHƯA có vật trên map nào (chỉ gợi ý, không thuộc phạm vi)

- 狗 gǒu chó — loại `cho` đã có trong code nhưng **chưa đặt ở map nào** → gợi ý đặt 1 con chó ở Khởi Nguyên Trấn hoặc sân Nhà của ta (đã có mô hình? cần kiểm).
- 猫 chỉ có 1 con (Chợ Đêm) — có thể đặt thêm ở sân nhà.
- 苹果 / 水果 / 面条 / 米饭 / 咖啡 / 羊肉 (đồ ăn): hiện chỉ có 菜, 鸡蛋, 牛奶 — gợi ý sạp trái cây ở Chợ Đêm (苹果, 西瓜, 水果), nồi mì.
- 学校 / 教室 / 老师 / 学生 / 同学: chưa có toà "trường / lớp học" thật (Thư viện đã là 书) — gợi ý lớp học ở Khởi Nguyên Trấn.
- 医生 / 医院 / 药: chưa có y quán / thầy thuốc — gợi ý y quán nhỏ.
- 铅笔 / 报纸 / 笔: chưa có (có thể đặt trong Tạp hoá).
- 椅子: chỉ có ghế đẩu (Nhà của ta) và ghế câu cá — gợi ý ghế ở Trà lâu / Quán mì.
- 手表 / 手机 / 电视 / 电脑 / 飞机 / 机场 / 出租车 / 公共汽车: hiện đại, không hợp cổ trang — **bỏ**.
- 雪 / 月: thiên nhiên theo ngày đêm, không phải vật; bỏ trừ khi người dùng muốn.

## Nhiệm vụ (chia theo map; `nong-trai` và `nha-ta` sau cùng)

Chung (làm trước, một việc): xem điểm cần quyết bên dưới rồi

- [x] 1. **Lõi bảng từ**: thêm loại vật mới vào `zones/tuVat.ts` `VAT_TU` + `scene/vatTu.ts` `VAT_KINDS` / `LIFT` (椅子 `ghe`, 杯子 `coc`, 面条 `mi`, 衣服 `ao`, 西瓜 `dua`, + loại NPC `thay` 老师, `hs` 学生, `pv` 服务员, `co` 小姐); Dart `app/lib/journey/tu_vat.dart` (`tuVatWords`), test hai phía (`tuVat.test.ts`, `app/test/…tu_vat…`); sổ luật `VAT.md` (R-VAT-1 danh sách loại, R-VAT-6 mẫu số) → `/dong-bo-quy-tac` do phiên chính chép. Từ phải có trong `hsk1/hsk2` (test kiểm).
- [x] 2. **Cơ chế neo**: (a) trường tuỳ chọn `vat` cho `buildings` (đặc tả `spec.ts`, mặc định không có → giữ cảnh cũ) để đổi 家 thành 茶 / 面条 / 衣服 theo từng tiệm; (b) điểm `extra` neo vào vật theo khoá / theo toạ độ; (c) **neo vào NPC** (kind NPC + id NPC → bong bóng đi theo NPC, `go-mo` đi tuần cũng theo) — chỗ chạm `web/src/tuVat.ts` + `player/npc.ts`; (d) bong bóng/ chấm loa đã có thì giữ.
- [x] 3. **Khởi Nguyên Trấn** (`design/scene/scene.json`, `tuVat.extra`): 桌子×2, 字×2; NPC 老师 / 服务员 / 小姐.
- [x] 4. **Chợ Đêm Đèn Hoa** (`giang-nam.json`): `vat` cho 4 tiệm (茶×2, 面条, 衣服); `extra` 商店×3.
- [x] 5. **Thung Trúc Gió Hát** (`rung-truc.json`): 杯子 trên khúc thuỷ; NPC 老师 / 学生 / 小姐.
- [x] 6. **Nông trại** (`nong-trai.json`) — *chờ việc đang sửa file này xong*: 椅子 ở ao.
- [x] 7. **Nhà của ta** (`nha-ta.json`, `nha-ta-trong.json`) — *chờ việc đang sửa file này xong*: 椅子 ở sân; 西瓜 nếu duyệt; 房间 nếu duyệt.
- [x] 8. **Kiểm**: `npm run scene:check` (thêm in danh sách điểm từ theo map để đối chiếu bảng trên), `npm test`, `npx tsc --noEmit`, `npm run build`, `flutter analyze` / `flutter test` cho `tu_vat`; ảnh so Canvas 3D `?dang=…` từng map có bong bóng đúng chỗ, đo fps (luật 4 — thêm bong bóng DOM/sprite không tăng draw call đáng kể).

Mỗi nhiệm vụ 3–5 chỉ sửa đặc tả JSON một map nên có thể chạy song song sau 1–2; 6 và 7 phải sau khi việc đang giữ hai file đó gộp xong.

## Điểm cần người dùng quyết

**Đã quyết (người dùng 2026-11-22):**
1. Mật độ: **mỗi từ ≤ 3 điểm / map**, chọn chỗ nổi nhất (code: trần chung trong `vatTuSpots`; đặt tay / `vat` / NPC trước, rồi vật to, cùng cỡ thì rải xa nhau; cùng từ < 4 m tính một).
2. **Có gắn từ cho NPC**; bong bóng từ trên NPC **ẩn khi NPC đang thoại** (khung thoại / bong bóng trò chuyện). Gắn **theo NPC** (đi theo NPC — Mặc Ông sẽ dời vào lớp học ở V-206), không theo toạ độ. Bảng mã NPC → từ trong code (`NPC_VAT`), NPC bị gỡ thì tự mất từ.
3. Chợ Đêm: **đổi từ tiệm theo hàng bán** (家 → 茶 / 面条 / 衣服) **và làm các mục phụ**: 房间 (gian trong), 水 ao nông trại, 路 (đường lát, 3 đường dài nhất / map), 西瓜 (luống dưa chín).
4. 先生 cho ông già (gõ mõ, trận sư, thi ông, Trúc Ông) — làm cùng NPC.
5. Vật mới cho từ chưa có vật (狗, 苹果…): ngoài phạm vi.
- Tự suy thay `extra` tay: bàn chơi `gameTables` → 桌子, bia `bia` / `bia-rua` → 字, quầy `stalls` → 商店, ghế `seats` `don` + ghế câu ao → 椅子, kênh có chén → 杯子 — sinh từ đặc tả (luật 8), không thêm toạ độ tay.


1. **Mật độ**: Chợ Đêm đã 19 điểm, nhiều nhất là 11 nhà đều ra 家 và 4 vùng nước đều ra 水 — người chơi đi một vòng sẽ gặp 家 / 水 lặp lại. Giới hạn mỗi từ tối đa N điểm / map (đề xuất: mỗi từ ≤ 3 điểm / map, ưu tiên điểm gần lối đi chính)? Hay gắn hết đúng như yêu cầu "gắn hết"?
2. **NPC có gắn từ không**? (老师, 学生, 服务员, 小姐, 先生). Nếu có: bong bóng đi theo NPC, và NPC nói chuyện / mở thoại thì có ẩn bong bóng không? Từ người (他/她/人/男/女) có thêm không (đề xuất: không, quá trừu tượng).
3. **Tiệm chuyên biệt ở Chợ Đêm**: thay 家 bằng 茶 / 面条 / 衣服 (đề xuất có) — Quán mì dùng 面条 hay 饭店?
4. **西瓜** (từ cây trồng lúc chạy, phức tạp hơn): có làm không, hay bỏ (vườn đã có 菜)?
5. Mục tuỳ chọn: 房间 (gian trong), 水 ở ao nông trại, 路 (đường), 先生 (ông già).
6. Có đặt **vật mới** cho từ chưa có vật (狗, 苹果 / 水果, lớp học 学校 / 教室, y quán 医生) không? Đó là việc khác (cảnh 3D + ảnh concept theo `decisions/0006`), không nằm trong việc này.

## Kết quả (2026-11-22)

`npm run scene:check` in "Từ trên vật" từng map: Khởi Nguyên Trấn 22 chỗ (trước 8) · Chợ Đêm 20 (trước 19 — 家 11 → 3, thêm 茶 ×2 面条 衣服 商店 ×3 路 ×3) ·
Nhà của ta 8 (trước 5) · gian trong 2 (trước 1) · Nông trại 5 (trước 3) · Thung Trúc 11 (trước 2) · Thành Cát 1 · Đỉnh Hạc 3 (路) · Rừng Nấm / Đáy Biển 0.
Ảnh: `design/screens/GanTu-cho-dem.png`, `GanTu-npc.png`, `GanTu-bia.png`. Luật R-VAT-1, R-VAT-2 sửa trong sổ (chưa chép online).
