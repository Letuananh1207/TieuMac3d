# Nhật ký thiết kế

Mỗi lần chốt một mục, mới nhất ở trên. Mã `<YYYY-MM-DD>.<số>`. Mỗi mục: loại (token · chuỗi · giao diện ·
luồng/luật · dữ liệu), màn / thành phần, phiếu đáp ứng (nếu có), file đổi.

## 2026-11-19.1 — Ao cá: model Tripo bờ đá + bến (V-117)

- Loại: dữ liệu (model 3D) · cảnh · Phiếu: `docs/phieu_thiet_ke/2026-11-19-anh-ao-ca.md` · ảnh đích
  `design/concept/nong-trai-nha/ao-ca-dich.png`.
- `design/models/ao-ca.glb` — Tripo (gói Professional) từ bộ ảnh 4 góc `design/models/anh/ao-ca-*.png`, làm sạch
  `tripo.sh --loai cong-trinh`: 17 190 tam giác, 227 KB, ảnh màu 1024, không-sáng. Có file → thay vòng đá + bến code; mặt
  nước shader, cá, lá súng, sen, cỏ nến, giỏ, phao vẫn là code.
- Đặt (`design/scene/nha-ta.json` `farm.pond`): `model { fit 9,4 · rotY 14 · y −0,586 · sy 0,685 }`, `deckY` 0,25 → **0,43**.
  `sy` (trường mới, mặc định 1) = dẹt chiều cao: model Tripo có mặt bến cao gấp ~1,6 lần đá (so với viền cỏ) nên dẹt để mặt
  bến ≈ đầu gối nhân vật. Viền cỏ + lòng ao của model chìm dưới nền ≈ 0,12 m (không nổi, không trùng mặt nền). Vòng đá
  3,2 … 4,2 m từ tâm ôm mép nước code (∅ 7,1 m) — nước không tràn, không hở. Bến bờ tây, mặt ván ngang `deckY`.
- Tỉ lệ so nhân vật (cao 2,1 m): đá nhô ≈ 0,24 m (0,11 × nhân vật — ảnh đích ≈ 1/3), mặt bến 0,43 m (≈ đầu gối), bến rộng
  ≈ 2,4 m. Đá thấp hơn ảnh đích do chính model (đá thấp hơn mặt bến); muốn đá cao hơn thì phải nâng bến theo.
- Va chạm giữ nguyên (lõi ao + 7 vòng quanh mép, tấm bến 13,6 … 16,6 × ±0,7).
- Hiệu năng (Canvas 3D, cùng góc nhìn ao): 23 → 23 draw call, 21 105 → 35 483 tam giác (+14 378).
- Ảnh: `design/screens/Model-ao-ca-trong-game.png`, `Canh-ao-ca-tripo-dang-cau.png` (góc như ảnh đích),
  `Canh-ao-ca-tripo-ti-le.png` (nhân vật đứng cạnh bờ đá). Bản code cũ: `Canh-ao-ca-dep*.png`.

## 2026-11-18.13 — Túi đồ kiểu 摩尔: mẫu "Giấy + son" (V-116)

- Loại: giao diện · Phiếu: `docs/phieu_thiet_ke/2026-11-18-anh-tui-do-kieu-moly.md`.
- Người dùng: "tôi muốn khi mở bag thì sẽ như phong cách này của 摩尔" → Gemini 3 phong cách × 2, chọn **Giấy + son bản 1**:
  `design/concept/tui-do-kieu-moly/giay-son.png`. Bố cục như cuốn sổ mở: trang trái = thẻ nhân vật (dải tên trên, khung ảnh
  nhân vật — **nhân vật 3D xoay được**, huy hiệu ngọc góc, dòng tiền đồng + số dưới); trang phải = lưới ô 3×4 giấy kem viền
  nâu, số lượng góc dưới phải, lật trang "‹ 1/1 ›"; cột tab hình dọc mép phải (tab đang chọn nền đỏ son); nút đóng tròn đỏ son
  góc trên phải.
- Tab: Hạt giống · Nông sản · Lâm sản · Trang trí · Sách (theo túi đồ hiện có).
- Cần code: thay túi đồ hiện tại (nút Túi đồ / phím B).

## 2026-11-18.12 — Bản đồ thế giới sống động: nền vẽ minh hoạ Gemini (V-115)

- Loại: giao diện (bản đồ) · Phiếu: `docs/phieu_thiet_ke/2026-11-17-concept-the-gioi-moi.md` (sửa 2026-11-18: bỏ tổ hạc, chi tiết
  sống động).
- Người dùng: "bản đồ hiện nay trông không đẹp tôi muốn nó phải sống động như ảnh này" → tạo 3 bản, chọn **bản 1**:
  `design/concept/the-gioi-moi/ban-do.png` (2752×1536). Chữ tên 8 nơi Gemini vẽ sẵn, **đúng chính tả** (Gemini không xoá được
  chữ) → dùng nguyên ảnh, code không vẽ tên đè; đổi tên / thêm nơi → tạo lại ảnh.
- Cần code: ảnh này làm nền bản đồ thế giới / truyền tống, điểm bấm 8 nơi khớp biểu tượng trong ảnh.

## 2026-11-18.11 — Nông trại ở Nhà của ta: chốt 4 công trình (V-114)

- Loại: cảnh 3D (concept) · luồng/luật · Phiếu: `docs/phieu_thiet_ke/2026-11-18-concept-nong-trai-nha.md`, ý tưởng
  `docs/y_tuong/2026-11-18-nha-song-dong.md` (phạm vi thu về nông trại theo lời người dùng).
- Người dùng chọn 2026-11-18: **chuồng gà** (tây bắc cạnh nhà: rắc thóc → hôm sau nhặt trứng), **ao cá + bến câu** (thềm đông:
  quăng cần, đợi phao chìm rồi chạm), **chuồng bò con** (đông nam: cho cỏ khô → hôm sau lấy sữa), **giàn bầu bí** vòm qua đoạn
  nam lối trục (gieo ở chân giàn, hái quả treo). **Đặt sẵn cố định** đúng chỗ như ảnh. Không làm: cây quả, tổ ong, bù nhìn,
  giếng, vựa thóc.
- Ảnh: `design/concept/nong-trai-nha/{tong,chuong-ga,ao-ca,chuong-bo,gian-dua}.png` (ảnh `tong` có cả ý không chọn — chỉ lấy 4).
- Cần code: dựng + thao tác + sản phẩm bán ở thùng thu mua; luật R-NONG-* mới.

## 2026-11-18.10 — Thung Trúc Gió Hát: Tháp Sáo Trúc (V-113)

- Loại: cảnh 3D — **bố cục** + **ngoại hình**, vùng `rung-truc` (giữ mã). Phiên code V-113 dựng theo ảnh concept đã chốt
  (2026-11-18.2, `design/concept/thung-truc-gio-hat/{vao,cong-trinh}.png`, phiếu `docs/phieu_thiet_ke/2026-11-17-concept-thung-truc-gio-hat.md`),
  người dùng bảo "tiến hành xây". **Giữ nguyên** địa hình, Vọng Trúc Đình, Cầu Đá, Khúc Thuỷ Đài, Trúc Lư, 3 trò, NPC, bãi hạc, 3 cổng.
- Bố cục: **Tháp Sáo Trúc** tâm (0; 4) — ngã tư Bãi giữa: bó 6 ống trúc to (∅ 0,84–1,24 m) cao 15 / 12,6 / 10,2 / 9 / 8,3 / 7 m,
  miệng vát, đốt trúc, lỗ sáo, 3 vòng dây thừng quấn hai lượt ôm sát bó, đai lụa san hô + **6 dải lụa** (san hô, vàng, lam,
  lục, tím, hồng) dài 4,8–6,4 m bay ở đỉnh; **đế đá tròn hai bậc** ∅ 8,4 m (mặt 0,25 / 0,5 m, đứng lên được); **5 cọc trúc**
  buộc nơ (cao 1–1,35 m) xếp cung phía nam đế, chừa lối lát; **3 giá chuông gió tre** (−9,5; 12,5), (9,5; 12,5), (9,5; −5,5)
  — 5 ống chuông + dải lụa. Lối lát chính kéo tới đế (nam z 16,5 → 8; bắc −8,5 → 0). Thêm 2 khóm trúc ven lối nam
  (−9,5; 24), (9; 20,5). Không chữ trên tháp / lụa / cọc.
- Ngoại hình: sương sớm gần hơn — `fog` `#c9d6c6` 25–120 → `#cfdbcd` 20–110. Lụa + ống chuông lay theo gió (shader, không CPU).
- Trường mới (code, mặc định tắt = cảnh cũ không đổi): `fluteTower` { `enabled`, `x`, `z`, `height`, `base`, `posts`, `chimes`,
  `colors` } — `web/src/scene/thapSaoSpec.ts`; dựng `thapSao.ts`, `chuongGio.ts`, `swayGeo.ts`.
- Âm: **sáo gió** (tự tổng hợp, R-AM-3) — hai làn gió Rê / La lặp 8 s, ≤ 6 m từ tâm tháp đầy, ≥ 22 m tắt.
- Khác concept: (1) đá đế trơn, không chia phiến / bậc lõm phía nam (đế tròn hai bậc); (2) từ bãi hạc tháp che bậc đá lên đèo
  (concept vẽ bậc lệch phải tháp — cùng trục x 0 nên không lệch được nếu giữ tháp giữa ngã tư); (3) thêm giá chuông gió
  (concept không có — theo yêu cầu việc); (4) tháp có 6 ống (concept 4–5), dây ôm theo bó.
- Luật: R-VA-1 (đế đứng lên được, bó ống / cọc / cột chuông chặn), R-VA-2 (ví dụ đi vòng tháp), R-AM-3 (sáo gió) — sổ + online (Chờ).
- `scene:check`: Không có lỗi. Hiệu năng (Canvas 3D, trước → sau): góc vào 54 → 57 draw call, 70,1k → 79,7k tam giác; trên
  xuống 96 → 90 (dao động theo măng / NPC) / 92,7k → 100,4k. Tháp = 2 draw call (khối tĩnh màu theo đỉnh + lụa / chuông lay).
  fps chưa đo (máy chụp không GPU) — chờ thử máy. Dò mặt trùng: không thêm (10 mặt trùng cũ của cầu / đàn cầm / đèn trúc giữ nguyên).
- Ảnh: `screens/Canh-thung-truc-vao.png`, `Canh-thung-truc-cong-trinh.png` (cùng góc 2 ảnh concept), `Canh-thung-truc-toan-canh.png`.
- Chưa: trò "Trúc hát" ở 5 cọc nơ (chờ chủ đề từ vựng); Canvas 3D đăng lại sau khi gộp; bản đồ lớn chưa vẽ tháp.
- File: `scene/rung-truc.json`, `screens/Canh-thung-truc-*.png`.
## 2026-11-18.9 — Dựng Thành Cát Ngủ Quên (V-112)

- Loại: cảnh 3D — **bố cục** + **ngoại hình**, vùng `to-lua` (giữ mã; tên hiển thị "Thành Cát Ngủ Quên" — V-107). Phiên code V-112 dựng theo
  ảnh concept đã chốt (2026-11-18.2, `design/concept/thanh-cat-ngu-quen/{toan-canh,cong-trinh,vao}.png`, phiếu
  `docs/phieu_thiet_ke/2026-11-17-concept-thanh-cat-ngu-quen.md`).
- Bố cục (x đông, z nam): **Cổng Thành Vùi Cát** tâm (0; 0) — thân đất nện 20 × 11 m, mặt thành cao 8 m, **vòm** rộng 3,6 cao
  3,8 m đi xuyên được (hai cánh cửa gỗ mở áp vách), lằn đất nện, gờ mái, răng cưa ba phía (vài răng sập), **lầu cổng** gỗ
  10 × 5 m vách ván mái ngói xám (ngói vỡ, lầu xệ 1,5°) — tổng cao ≈ 15 m. **Đụn cát** dâng sống tới mép tây mặt thành
  (lên mặt thành được từ phía tây), đụn nhỏ vùi mặt đông; lối vòm là rãnh cát phẳng. **Đầu lạc đà đá** ngủ (mắt nhắm, miệng
  mỉm) cao 8 m tại (15,5; 1,5) nhìn tây nam. **Tường thành đổ** dọc x: tây (−50 … −13; 0,5) và đông (19 … 48; −2,5), từng đoạn
  4–8 m cao ≈ 1,3 m, khe sập ≥ 1,8 m. **Lối đá cổ** từ bãi hạc (0; 51) tới chân cổng (0; 6,5), phiến mất / nghiêng / lún dần.
  **Ốc đảo** (−25; 30,5): cỏ ∅ 18 m, ao tròn r 4,6 (thay hồ lưỡi liềm cũ), 4 cây tán, 2 lều vải, 4 khóm lau. 7 **ụ cát đào**
  lấp lánh có cọc + cờ vải trơn, 5 **cờ phướn** lẻ. Lối đất từ bãi hạc ra cổng "Đỉnh Hạc Bay". Bãi hạc (0; 56), chỗ xuất phát
  (−1,25; 56), cổng (46,6; 19,5) giữ nguyên. Khu (tên Việt): Cổng Thành Vùi Cát · Bãi Hạc · Lối Đá Cổ · Ốc Đảo.
- Ngoại hình: kiểu nhìn **mềm**; **giờ cố định 16:30** (chiều muộn — `dayNight.gioCoDinh`); trời lam `#3f86cc` → tím
  `#8f94c0` → hồng cam chân trời `#e8896a`, sương cát hồng 45–190 m, nắng chiều từ tây nam, cát `#e2b878` / mặt khuất
  `#cf985e`, núi xa cát hồng. Không chữ trong cảnh (R-HUD-4).
- Trường mới (code, mặc định giữ cảnh cũ): `sandCity` { `gate`, `camel`, `walls`, `mounds`, `flags`, `road`, `oasis`,
  `tents`, `seed`, `colors` } — `web/src/scene/thanhCatSpec.ts`; dựng `congThanh.ts`, `vat_thanh_cat.ts`.
- Khác concept: (1) cổng không nghiêng (chỉ lầu xệ nhẹ — va chạm thẳng trục); (2) cát vùi bằng địa hình nên vòm hở trọn
  3,8 m, rãnh cát hai bên vòm dốc hơn ảnh; (3) đụn tây thành sống hẹp chạy nam (lối lên mặt thành); (4) tường đổ thẳng
  dọc x, không chéo theo đồi; (5) chưa có vệt gió cát bay; (6) lều chữ A đơn giản, cây tán tròn (chưa có kiểu hồ dương);
  (7) lối đất ra cổng đông vẫn là cát (concept chuyển dần sang cỏ).
- Luật: R-VA-1 (cổng, vòm, lạc đà, tường, ao, lều), R-VA-3 (mặt Cổng Thành Vùi Cát), R-NGAY-1 (giờ cố định 16:30) — sổ +
  online (Chờ).
- `scene:check`: Không có lỗi. Hiệu năng (Canvas 3D, trước → sau): toàn cảnh 20 → 33 draw call, 14k → 26k tam giác; góc
  công trình 16 → 26 / 26k → 36k; góc vào 21 → 31 / 29k → 39k; trên xuống 31 → 49 / 34k → 49k. ZFIGHT `to-lua`: 0. fps chưa
  đo (máy chụp không GPU) — chờ thử máy.
- Ảnh: `screens/Canh-thanh-cat-toan-canh.png`, `Canh-thanh-cat-cong-trinh.png`, `Canh-thanh-cat-vao.png` (cùng 3 góc concept).
- Chưa: Canvas 3D chưa đăng lại (phiên chính đăng sau khi gộp); bản đồ lớn chưa vẽ cổng thành / tường (lối đất không vẽ —
  R-BANDO-2); trò đào cổ vật + NPC nhà khảo cổ chờ chủ đề từ vựng.
- File: `scene/to-lua.json`, `screens/Canh-thanh-cat-*.png`.
## 2026-11-18.7 — Dựng Cung Ngọc Đáy Biển (V-110)

- Loại: cảnh 3D — **bố cục** + **ngoại hình**, vùng `bong-lai` (giữ mã; tên hiển thị "Cung Ngọc Đáy Biển" — V-107). Phiên code
  V-110 dựng theo ảnh concept đã chốt (2026-11-18.2, `design/concept/cung-ngoc-day-bien/{toan-canh,cong-trinh,vao}.png`, phiếu
  `docs/phieu_thiet_ke/2026-11-17-concept-cung-ngoc-day-bien.md`), người dùng bảo "tiến hành xây".
- Bố cục (x đông, z nam): **Cung Vỏ Sò** — nền san hô tròn hai bậc tâm (4; 4) bán kính 10 m (bậc 0,5 m, mặt 1 m, đi lên được),
  quay −18° (cửa nhìn tây nam); vỏ ốc xà cừ nằm nghiêng thân R 6,5 m, cao ≈ 13 m, chóp xoắn dài 13,5 m chĩa đông ngẩng lên;
  cửa vòm 2,6 × 3,6 m (môi trắng, lòng tối, rèm rong 9 dải), 2 cột san hô 4,4 m, mái san hô 3 sừng (giữa 5,5 m) trên lưng,
  4 cụm đèn ngọc, bậc tím trước cửa. **Lối cát san hô** cam rộng 3 m viền cuội (−8,4; 41,2) → (0,7; 14,4); 8 **bãi cát trắng**
  viền cuội (sân đông lớn, sân tây); 5 **hang đá** (hang cá), 3 **vỏ trai ngọc**, 2 **cột đá san hô cửa lặn** hai bên cổng;
  13 cụm san hô (2 dáng: gạc, ống; hồng · cam · tím), 10 cụm rong (lay gió). Gò đá quanh ranh khép tầm nhìn. Ranh đi được
  x −28 … 32, z −12 … 48. Khu: Cung Vỏ Sò · Bãi Hạc · Sân Cát Trắng · Hang Cá. Giữ: bãi hạc (0; 39) + chỗ xuất phát (−1,25; 39),
  cổng "Chợ Đêm Đèn Hoa" (−9; 42,2). Gỡ: thác, ao (−13; −4), bục cao bắc, 6 hố, đảo nổi, mây, núi xa, đàn chim. Vùng không có
  NPC / bàn / trò — không có gì phải dời.
- Ngoại hình ("dưới nước" không hậu kỳ): kiểu nhìn mềm, **giờ cố định 11:00** (không đêm); trời `#a6e6df` → `#7ccfc9` →
  chân trời = sương `#5fb7b0` (26–120 m); nắng trắng ấm từ tây trên cao; đất cát ngả xanh `#7fbab0`; 6 **vệt nắng** xiên
  (ống loe cộng màu, `beamOpacity` 0,1); 5 cột **bong bóng** (58 bóng); 3 **đàn cá** (20 con) — mỗi thứ 1 draw call, không PointLight.
- Trường mới (code, mặc định giữ cảnh cũ): `seaFloor` { `palace`, `sand`, `caves`, `clams`, `pillars`, `corals`, `kelp`, `beams`,
  `bubbles`, `fish`, `beamOpacity`, `pathPebbles`, `yardPebbles`, `seed`, `colors` } — `web/src/scene/cungNgocSpec.ts`; dựng
  `cungVoSo.ts`, `vat_cung_ngoc.ts`, `dongBien.ts`.
- Khác concept: (1) cảnh rộng hơn ảnh, cung cách bãi hạc ≈ 30 m (ảnh nén gần); (2) nền cung bậc tròn quanh, đi lên mọi phía
  (ảnh: thành nền đứng, chỉ bậc trước cửa); (3) cửa vòm là khối nhô (không khoét vào ốc), không vào trong; (4) dải xà cừ là
  vòng xoắn theo mặt lưới (ảnh: dải mềm); (5) bong bóng là cầu nhạt mờ, không viền sáng; (6) đèn ngọc là chồng viên không cuống;
  (7) đàn cá nhỏ hơn / thưa hơn; (8) ảnh `vao` và `cong-trinh` của concept cũng là góc chếch cao — ảnh Canvas 3D theo đúng góc ảnh.
- Luật: R-HANH-10 mới (đáy biển), R-NGAY-1 (giờ cố định 11:00), R-BANDO-2 (4 tên khu) — sổ + online (Chờ).
- `scene:check`: Không có lỗi. Hiệu năng (Canvas 3D, trước → sau): trên xuống 37 → 36 draw call, 30,8k → 72,8k tam giác; góc vào
  (bãi hạc nhìn bắc) 33 → 23 / 28,7k → 68,4k. fps chưa đo (máy chụp không GPU) — chờ thử máy.
- Ảnh: `screens/Canh-cung-ngoc-toan-canh.png`, `Canh-cung-ngoc-cong-trinh.png`, `Canh-cung-ngoc-vao.png` (cùng 3 góc concept).
- Chưa: Canvas 3D chưa đăng lại (phiên chính đăng sau khi gộp); trò "đưa cá về hang" / "nhặt ngọc trai" chờ chủ đề từ vựng.
- File: `scene/bong-lai.json`, `screens/Canh-cung-ngoc-*.png`.
## 2026-11-18.8 — Dựng Đỉnh Hạc Bay (V-111)

- Loại: cảnh 3D — **bố cục** + **ngoại hình**, vùng `truong-thanh` (giữ mã; tên hiển thị "Đỉnh Hạc Bay" — V-107). Phiên code V-111 dựng
  theo ảnh concept đã chốt (2026-11-18.2, `design/concept/dinh-hac-bay/{toan-canh,cong-trinh,vao}.png`, phiếu
  `docs/phieu_thiet_ke/2026-11-17-concept-dinh-hac-bay.md` — không tổ hạc).
- Bố cục (x đông, z nam): **Cột Đình Hạc** (0; −4) cao 40 m, ∅ 15 m (lõi + vòng khối đá vát mép, xếp lệch mạch); **bậc đá
  xoắn** rộng 1,6 m (dốc 32° mép trong) từ chân phía nam lệch tây (góc 330°) rẽ sang đông lên **gờ đá** cao 10,5 m (rộng 2,6 m,
  chạy vòng đông → bắc → tây), cuối gờ là bậc thứ hai lên **thềm cỏ đỉnh**: **đình bát giác** (nền đá ∅ 6,6 cao 0,45, 8 cột
  son 2,7 m, lan can vôi trắng, xà son, mái ngói xám cong vểnh 8 góc, chóp bầu; cao 7 m; lối vào nam) lệch bắc 1,2 m,
  **tùng cổ** gốc (4,8; 3,2) so với tâm cột nghiêng ra mép đông nam, **6 hạc** trắng đỉnh đỏ đứng (chóp mái, 2 góc mái,
  2 cành tùng, thềm). **3 cầu treo** gỗ (ván, cột, dây võng) ở độ cao 10,5 m: gờ cột chính ↔ gờ cột (24; −9) dọc z = −9,
  ↔ gờ cột (−24; −5) dọc z = −5; gờ cột (−24; −5) ↔ đỉnh cột thấp (−24; −28) dọc x = −24. 20 **cột phụ** cao 10,5–38 m (đỉnh
  cỏ, 1–2 tùng, vài phong đỏ), 12 trong ranh, 8 xa làm nền. Sông uốn tây → đông sau cột chính (rộng 3,2, trũng 1 m), **thác**
  trên mặt nam cột (32; −32). Rừng tùng lá kim (14 cụm) + 7 phong đỏ dưới thung. Bãi hạc (0; 39), chỗ xuất phát (−1,25; 39),
  3 cổng (nam "Thung Trúc Gió Hát" (0; 49), tây "Thành Cát Ngủ Quên" (−43,2; −3), đông "Rừng Nấm Tiên" (43,2; −3)) giữ nguyên;
  lối đá sáng từ bãi hạc tới 3 cổng + tới chân bậc. Ranh đi được x −46 … 46, z −40 … 52. Khu (tên Việt): Bãi Hạc · Cột Đình
  Hạc · Cầu Treo. 2 đàn hạc bay (3 con quanh đỉnh cột 47 m, 3 con quanh thung 30 m).
- Ngoại hình: kiểu nhìn **mềm**; thu trời trong buổi sáng — trời lam `#6fa9dc` → `#8ec3e6` → chân trời `#dceef5`, sương
  `#d3e4ec` 60–210 m, nắng vàng nhẹ, đất lục `#7fa86a`, đồi xanh quanh thung, núi xa lam xám; không biển mây. Không chữ
  trong cảnh (R-HUD-4).
- Trường mới (code, mặc định giữ cảnh cũ): `pillarValley` { `peak`, `pillars`, `ledgeWidth`, `bridges`, `bridgeWidth`, `firs`,
  `maples`, `seed`, `colors` } — `web/src/scene/dinhHacSpec.ts` (kiểm: dốc bậc, khoảng đầu giữa các vòng bậc / gờ, đình +
  tùng trên thềm, lối ra bậc, cột chồng nhau, đầu cầu nằm đúng trên gờ / đỉnh); dựng `vat_dinh_hac.ts`, `dinhHac.ts`. Gờ cột
  phụ chỉ là cung quanh đầu cầu; gờ / bậc là tấm `helix` (gờ = dốc 0).
- Khác concept: (1) bậc xoắn lên **tới tận đỉnh** (concept chỉ tới gờ 1/3) — bậc thứ hai bắt đầu từ cuối gờ, vòng ~1 vòng quanh
  thân, nhìn thấy hai dải bậc; (2) bậc đổi hướng cho đi được: chân bậc lệch tây, lên sang phải như concept nhưng dốc 32° (concept
  dốc đứng hơn, ngắn hơn); (3) gờ cột chính chạy nửa vòng sau thân (concept chỉ một bệ nhỏ); (4) cầu treo thẳng trục, mặt ván
  phẳng (không võng); (5) cột tròn đều hơn, không vách đá nứt, đỉnh cột phụ cùng một kiểu; (6) hạc đứng là khối code (hạc bay
  là hạc khối của `fauna.ts`), không dùng `hac.glb` (model dang cánh, không có dáng đứng); (7) đồng cỏ không nhô cao làm cao
  nguyên — bãi hạc ngang thung.
- Luật: R-VA-1 (cột đá, tùng lá kim, phong chặn; 3 cầu treo), R-VA-3 (bậc xoắn + gờ + thềm + đình Cột Đình Hạc) — sổ + online (Chờ).
- `scene:check`: Không có lỗi. Hiệu năng (Canvas 3D, trước → sau): góc chơi ở bãi hạc 20 → 47 draw call, 33k → 87k tam
  giác; trên xuống 40 → 81 / 40k → 97k; trên thềm đỉnh 35 / 85k. fps chưa đo (máy chụp không GPU) — chờ thử máy.
- Ảnh: `screens/Canh-dinh-hac-toan-canh.png`, `Canh-dinh-hac-cong-trinh.png`, `Canh-dinh-hac-vao.png` (cùng 3 góc concept).
- Chưa: Canvas 3D chưa đăng lại (phiên chính đăng sau khi gộp); bản đồ lớn vùng này chưa vẽ cột / cầu; trò cưỡi hạc qua vòng,
  NPC chờ chủ đề từ vựng.
- File: `scene/truong-thanh.json`, `screens/Canh-dinh-hac-*.png`.

## 2026-11-18.3 — Đổi tên NPC cũ + xưng hô theo tuổi (V-106)

- Loại: chuỗi · luồng/luật (R-NPC-11) · Nguồn: `docs/tham_khao/npc-kieu-moly.md` §3.2b, §3.4b, §7 (người dùng duyệt 2026-11-18).
- Tên hiển thị (mã, model, vị trí giữ): Điển Thư → **Thư cô nương**, Trận sư → **La đại thúc**, Tú Tài → **A Chén**,
  Tài Nữ → **Vần cô nương**, Trúc Ông → **Măng bà bà** (nữ già), Tiểu Khất → **Tiểu Líu Lo** (bé đưa tin; cơ chế cho 5 văn giữ).
- Lời NPC: bé gọi "thiếu hiệp", già / trung niên gọi "cháu", thanh niên gọi "em"; bỏ "đạo hữu", "lão phu", "bần đạo"…
- Đã áp vào code (web + luật). **Chờ phiên thiết kế cập nhật** chuỗi có tên cũ / "đạo hữu" trong `design/source/*.dc.html`
  (BanMang-*, CachChoi-*, LuuThuong-*, TuiDo-lam-san-*, ThuThu-bo-anh, TranSu-*, TuHoc-*, Co-*, Dau-*, NgoiMat-*, Chat-*),
  `design/docs/screen_specs.md`, `design/l10n/vi.arb`, `design/scene/bai_tri/khoi-nguyen-tran.md`; nhãn HUD người kể
  ("Lượt đạo hữu", thẻ điểm "Đạo hữu", "Đạo hữu chưa học từ nào", thân bảng cách chơi) còn giữ trong code chờ quyết.
## 2026-11-18.5 — Dựng Chợ Đêm Đèn Hoa (V-108)

- Loại: cảnh 3D — **bố cục** + **ngoại hình** (vùng `giang-nam`, giữ mã; `site.name` vẫn "Yên Vũ Lâu" — đổi tên là việc
  `viec/ten-map-moi`). Phiên code V-108 dựng theo ảnh concept đã chốt (2026-11-18.2), người dùng bảo "tiến hành xây".
- Bố cục: sông tây → đông z −12 … −4 (kè đá, mặt nước thấp 1 m, bậc xuống nước `ben-nuoc` ×5), **cầu vòm** x 18 (dài 10,
  rộng 4) sang bờ bắc; **Cây Đèn Trăm Tầng** tâm (0; 4,5): trục son 15 m, 7 vòng đèn (bán kính 5 → 1,6 m, ~140 đèn), đỉnh
  đèn sen, đài đá bát giác hai bậc bán kính 6,5 m có lan can, lối lên phía nam (đứng lên được); hai ao kè (±16; 6) 12 × 9 m
  hai bên đài (thay cho lòng sông vòng quanh đài ở ảnh); 11 nhà phố `nha-nho` tường trắng mái ngói đen (5 bờ bắc z −22,5,
  4 bờ nam x ±28,5, 2 phố chợ x ±21), **không biển** (`plaque: false`); 14 sạp mái vải đỏ / vàng / chàm (6 bờ bắc, 8 bờ nam
  và phố chợ); 8 dây đèn lồng; bến gỗ có 2 đèn + thuyền neo trong ao đông; 4 thuyền (1 trôi, 3 neo); 4 đèn đá đầu cầu.
  Lối lát: phố chính x 0 (bãi hạc → bậc đài), phố ven sông z −2, phố bờ bắc z −14,6, lối lên cổng Tử Cấm Thành x 25.
  Khu (bản đồ lớn): Sân Cây Đèn, Bờ bắc, Bến sông, Phố chợ. Gỡ: ao tròn cũ (−26; −22). Giữ nguyên: 3 cổng (Trúc Lâm
  (−30,2; −2) cuối phố ven sông, Tử Cấm Thành (25; −24,4) qua cầu, Bồng Lai Đảo (30,6; −14) cuối phố bờ bắc), bãi hạc + chỗ
  xuất phát (−1,25; 39). Vùng không có NPC / bàn / trò nào trước đó — không có gì phải dời.
- Ngoại hình: kiểu nhìn mềm (`look` như Khởi Nguyên Trấn, nước lam đậm `#5a78aa` / `#2e3c78`, quầng đèn `#ffb060` 1,1);
  **luôn đêm hội** `dayNight.gioCoDinh: 21` (trời đêm `#1c2456` → `#6a5a98`, sao 260, trăng); đèn cây `#e8923e`, sen
  `#f0b46a`, trục `#b8432f`, đá `#a8a194`; sân lát vuông `#b4a898`; `heightScale` 1,5.
- Trường mới (code V-108): `lanternTrees`, `stalls`, `piers`, `choDemStyle`, `buildings[].plaque`, `dayNight.gioCoDinh`
  (mặc định giữ cảnh cũ). Đèn = lòng đèn tự sáng + quầng giả thưa + đĩa sáng ấm dưới cây — không PointLight, không bóng.
- Luật: R-HANH-9 mới (chợ đêm), R-NGAY-1 (giờ cố định), R-BANDO-2 (bản đồ Yên Vũ Lâu) — đã đồng bộ online (ô Chờ).
- `scene:check`: Không có lỗi. Draw call / tam giác: trên xuống 52 / 48,1k → **79 / 92,0k**; góc vào 46 / 41,2k → **73 / 85,1k**.
- Khác ảnh: sông không vòng quanh đài (thay bằng hai ao kè hai bên, giữ phố ven sông đi được tới cổng Trúc Lâm); nhà là
  khối `nha-nho` một tầng (ảnh có hồi nhà cao hơn); mái vải phẳng có diềm (ảnh rủ mềm); không vệt phản chiếu vàng trên nước;
  không có cây xương rồng / chậu trúc lớn ở bãi hạc (thay bằng 2 bồn trúc).
- Ảnh: `design/screens/Canh-cho-dem-{toan-canh,cong-trinh,vao}.png` (cùng 3 góc concept). Canvas 3D: chưa đăng (nhánh việc —
  đăng sau khi gộp main).
- File: `design/scene/giang-nam.json`.
## 2026-11-18.4 — Tên 6 map thế giới bộ 2 vào game (V-107)

- Loại: chuỗi · dữ liệu · luồng/luật. Việc V-20261118-107, kế hoạch `docs/tasks/2026-11-18-ten-map-moi.md`. Nguồn duyệt:
  `docs/y_tuong/2026-11-17-the-gioi-moi.md` (bộ 2, giữ mã), phiếu `docs/phieu_thiet_ke/2026-11-17-concept-the-gioi-moi.md`, mục 2026-11-18.2.
- **Giữ mã cảnh, đổi tên hiển thị**: `rung-truc` Thung Trúc Gió Hát · `giang-nam` Chợ Đêm Đèn Hoa · `tu-cam-thanh` Rừng Nấm Tiên ·
  `bong-lai` Cung Ngọc Đáy Biển · `truong-thanh` Đỉnh Hạc Bay · `to-lua` Thành Cát Ngủ Quên. Giữ Khởi Nguyên Trấn, Nhà của ta.
  Tên công trình / NPC trong vùng (Vọng Trúc Đình, Khúc Thuỷ Đài, Trúc Lão, Trúc Ông…) chưa đổi.
- Dữ liệu: `scene/ban-do/ban-do.json` `noi[].ten`; `site.name` + nhãn cổng (`label`) ở 7 đặc tả cảnh (chỉ trường tên — bố cục không đụng).
  Tên dài nhất 18 ký tự (giới hạn 20): nút "Đi Thung Trúc Gió Hát", màn tải, nhãn bản đồ — chờ thử máy.
- Bản đồ truyền tống `scene/ban-do/ban-do-goc.png` vẽ lại bằng `ve-ban-do.html` (tên do trang vẽ, không lấy chữ từ ảnh Gemini): biểu
  tượng mới — Tháp Sáo Trúc, Cây Đèn Trăm Tầng bên sông, Lò Thuốc Tiên trên nấm khổng lồ (rải nấm nhỏ quanh), Cung Vỏ Sò dưới làn
  nước (đảo cũ thành vùng nước nông, bong bóng), **đình bát giác cột son + tùng cổ trên cột đá, hạc bay — không tổ hạc**, Cổng Thành
  Vùi Cát + đầu lạc đà đá. Màu miền theo phiếu (lam đá, tím nhạt, lam chiều). Bỏ Trường Thành ở mép trên và tên miền Hán Việt in
  trên giấy (Tây Vực, Kinh Kỳ…); mép trên / dưới là sương "chưa khám phá" (không chữ). Vị trí, vùng chạm, đường nối V-59 giữ nguyên.
- Luật: R-HANH-1 (bộ tên mới, không còn tên cũ ở chữ hiển thị) + tên vùng trong 33 quy tắc khác — Xác nhận `chờ`.
- Ảnh: `screens/BanDo-the-gioi-moi-ngang.png` (900 × 600), `screens/BanDo-the-gioi-moi-doc.png` (390 × 844) — Canvas 3D `?bando&chup`.
- File: `scene/ban-do/{ban-do.json,ban-do-goc.png,ve-ban-do.html}`, `scene/{rung-truc,giang-nam,tu-cam-thanh,bong-lai,truong-thanh,to-lua,scene}.json`, 2 ảnh `screens/`.
## 2026-11-18.6 — Dựng Rừng Nấm Tiên (V-109)

- Loại: cảnh 3D — **bố cục** + **ngoại hình**, vùng `tu-cam-thanh` (giữ mã; tên hiển thị "Rừng Nấm Tiên" — V-107). Phiên code V-109 dựng theo ảnh concept đã chốt (2026-11-18.2,
  `design/concept/rung-nam-tien/{toan-canh,cong-trinh,vao}.png`, phiếu `docs/phieu_thiet_ke/2026-11-17-concept-rung-nam-tien.md`).
- Bố cục (x đông, z nam): **Nấm Mẹ** (0; 34) thân ∅ 5,2 m, mũ phẳng hồng ∅ 25 m mặt mũ cao 10 m; **thang gỗ xoắn** 1,25 vòng
  quanh thân (rộng 1,6 m, chân phía nam, lan can dây) lên **giếng thang** giữa mũ; trên mũ **Lò Thuốc Tiên** (đỉnh đồng ba chân
  hai quai ∅ ≈ 5,5 m cao ≈ 6,7 m, gỉ ngọc mép miệng / quai, lửa nhỏ, khói tím cuộn 7 cụm mây bay lên) lệch bắc 8,3 m, 5 hũ sứ
  (tây), bàn đá + 2 đôn (đông). Bãi hạc (0; 70) giữ; lối đất bắc qua **cầu ván** (0; 52) tới chân Nấm Mẹ; suối uốn tây bắc →
  đông nam (rộng 2,6, lòng trũng 0,6) + cầu ván thứ hai (24; 51,5); lối tây ra cổng "Đỉnh Hạc Bay" (−63; 54), lối nam ra cổng
  "Chợ Đêm Đèn Hoa" (0; 81) — cả hai cổng giữ nguyên. 4 **nhà nấm** cửa tròn (kín, cao 5–6,4 m): (−17,2; 38,4), (17,4; 38,6),
  (27,6; 70), (−31; 66,5). 6 **luống thảo dược** tròn quanh chân Nấm Mẹ + bãi hạc, 16 cụm nấm nhỏ ven lối, 58 **nấm khổng lồ**
  (cao 7–18 m, mũ vòm / nón / phẳng hồng · san hô · đào · kem chấm) dày dần ra ranh. Ranh đi được x −66 … 44, z 2 … 86.
  Khu (tên Việt): Lò Thuốc Tiên · Bãi Hạc · Vườn Thảo Dược · Xóm Nấm.
- Ngoại hình: kiểu nhìn **mềm**; trời tím → hồng → hồng tím chân trời, sương tím `#d9c6e4` 45–190 m, nắng chiều hồng từ tây
  nam, đất rêu lục, đồi đá tím quanh ranh, núi xa tím nhạt. Không chữ trong cảnh (R-HUD-4).
- Trường mới (code, mặc định giữ cảnh cũ): `mushroomForest` { `giants`, `houses`, `herbBeds`, `clusters`, `mother`, `seed`,
  `colors` } — `web/src/scene/rungNamSpec.ts`; dựng `vat_rung_nam.ts`, `namMe.ts`; thang xoắn + mũ khoét giếng là tấm đi được
  mới (`collision/ground.ts` `helix`, `hole`).
- Khác concept: (1) mũ Nấm Mẹ có **giếng thang** tròn giữa mũ (concept: thang chui dưới mũ, không thấy lối lên) — cần để đi lên
  được; thân nấm dừng ngang gầm mũ; (2) lò lệch về bắc (giếng chiếm giữa mũ); (3) gầm mũ nấm cùng màu mũ (concept gầm kem
  nhạt hơn); (4) suối không có đá cuội ven bờ; (5) cảnh rộng hơn ảnh (giữ chỗ cổng / bãi hạc cũ).
- Luật: R-VA-1 (nấm, nhà nấm, luống chặn; cầu ván), R-VA-3 (thang xoắn + mặt mũ Nấm Mẹ) — sổ + online (Chờ).
- `scene:check`: Không có lỗi. Hiệu năng (Canvas 3D, trước → sau): góc vào 26 → 55 draw call, 34k → 86k tam giác; trên xuống
  43 → 74 / 38k → 92k; trên mũ cạnh lò 36 / 79k. fps chưa đo (máy chụp không GPU) — chờ thử máy.
- Ảnh: `screens/Canh-rung-nam-toan-canh.png`, `Canh-rung-nam-cong-trinh.png`, `Canh-rung-nam-vao.png` (cùng 3 góc concept).
- Chưa: Canvas 3D chưa đăng lại (phiên chính đăng sau khi gộp); bản đồ lớn chưa vẽ nấm / nhà nấm (lối đất không vẽ — R-BANDO-2);
  NPC (bà Thuốc…), trò nấu thuốc chờ chủ đề từ vựng.
- File: `scene/tu-cam-thanh.json`, `screens/Canh-rung-nam-*.png`.

## 2026-11-18.2 — Thế giới bộ 2: chốt ảnh concept 6 map (V-79)

- Loại: cảnh 3D (concept) · Phiếu: `docs/phieu_thiet_ke/2026-11-17-concept-{cho-dem-den-hoa,rung-nam-tien,cung-ngoc-day-bien,thanh-cat-ngu-quen,thung-truc-gio-hat}.md`
- Người dùng duyệt 2026-11-18 (ảnh Gemini tự động, 1 bản / góc): Chợ Đêm Đèn Hoa (cây đèn hoa sen giữa sông, sạp chợ, cầu
  vòm) · Rừng Nấm Tiên (nồi luyện trên mũ nấm khổng lồ, nhà nấm) · Cung Ngọc Đáy Biển (cung vỏ ốc, lối san hô) · Thành Cát
  Ngủ Quên (cổng thành lầu vùi cát, lạc đà đá, ốc đảo) · Thung Trúc Gió Hát (cột trúc cờ gió — chưa có ảnh toàn cảnh).
- Ảnh: `design/concept/<map>/{toan-canh,cong-trinh,vao}.png`.
- Đỉnh Hạc Bay: người dùng chê tổ hạc lớn → đổi công trình thành đình bát giác cột son + tùng cổ trên đỉnh cột đá, hạc trên
  nóc đình / cành tùng (phiếu đã sửa); tạo lại, người dùng chốt bản 1 cả 3 góc. Bản đồ thế giới
  (`the-gioi-moi`): chữ Gemini sai — chỉ tham khảo bố cục, chưa chốt.
- Cần code: mỗi map một kế hoạch dựng cảnh riêng (`/canh`), chưa làm.

## 2026-11-18.1 — Nhà của ta: bố cục mới "Trục giữa" (ảnh concept chốt)

- Loại: luồng/luật · cảnh 3D (bố cục) · Phiếu: `docs/phieu_thiet_ke/2026-11-18-concept-nha-vuon-bo-cuc.md` (V-82)
- Người dùng chọn phương án **A — Trục giữa** (2026-11-18): nhà chính cuối lối trục (tâm ≈ 0; −11,5) dựa đồi trúc, sân lát
  nhỏ trước nhà; 6 luống mỗi bên lối giữa chỗ xuất hiện và nhà; vườn **không rào** — viền đá cuội thấp; thùng thu mua cạnh
  lối (≈ 2,3; 5); hai cánh cỏ đông / tây trống để trang trí. Giữ Bến mây, chỗ xuất hiện (0; 6,5), vòng về trấn.
- Đích: tới luống gần ≈ 1,6 s, tới cửa nhà ≈ 4,5 s không rẽ (hồ sơ `docs/tham_khao/nha-vuon-bo-cuc.md`, N1–N9).
- Ảnh: `design/concept/nha-vuon-bo-cuc/a-tren.png`, `a-vao.png` (Gemini, chữ trên biển trong ảnh bỏ qua — biển tiếng Việt).
- Cần code: đặc tả `nha-ta.json` + luật R-NHA-1/5/7, R-VUON-1/2/7/8 (chạm luống ở đâu cũng tự đi tới).

## 2026-11-16.23 — Tạm gỡ Tiểu Khất (NPC `khat-nhi`) khỏi cảnh, chờ model mới

- Loại: cảnh 3D — **bố cục** (bỏ NPC). Việc V-20261116-102; luật R-NPC-6 (đã sửa "tạm gỡ" + đồng bộ). Người dùng 2026-11-16:
  "tạm thời hãy bỏ nhân vật này, có lẽ cần gen mô hình thiết kế lại" (model Tripo 2026-11-16.21 dáng ngồi lỗi, cỡ 0,8 quá nhỏ).
- `scene/scene.json` `npcs`: bỏ mục `khat-nhi`. **Để đưa lại** (khi có model mới) chép lại đúng mục cũ:
  `{ "id": "khat-nhi", "x": -10, "z": 14, "rotY": 110, "pose": "ngoi", "scale": 0.8 }` — góc tây nam Quảng Trường
  (cũng là `DRAFT_KHAT_NHI` trong `web/src/scene/npcDraft.ts`); V-102 định nâng `scale` lên 1,0 cho bằng các NPC khác.
- Giữ nguyên: `models/khat-nhi.glb`, `models/mat.json` mục `khat-nhi`, ảnh `models/anh/khat-nhi-*`; code dáng ngồi xin
  (`xinDang.ts`), thoại / tin đồn / bố thí (`zones/alms.ts`, R-TIEN-8), `NPC_IDS`. Không có NPC trong đặc tả → app không dựng,
  kênh chung không có câu Tiểu Khất (người nói lấy từ `npcs`). Canvas 3D: chỉ `?dang=go-mo` còn hiện bản thử (model thế).
- `scene:check`: Không có lỗi.
- File: `scene/scene.json`.

## 2026-11-16.21 — Tiểu Khất (NPC `khat-nhi`): model Tripo + vào cảnh góc tây nam Quảng Trường, ngồi xin cầm bát + gậy

- Loại: tài nguyên 3D + cảnh 3D — **bố cục** (thêm NPC). Việc V-20261116-94; phiếu ảnh `docs/phieu_thiet_ke/2026-11-14-anh-khat-nhi.md`
  (→ "đã dựng model (Tripo, 2026-11-16)"), kế hoạch `docs/tasks/2026-11-14-npc-khat-nhi-go-mo.md` (NV11–13). Phiên VS Code (subagent) làm thay `/canh`.
- Model: `models/khat-nhi.glb` — Tripo H3.1 Multiview 4 ảnh → rig Mixamo → `tripo.sh` → `model:clean --khong-sang` (15 592 tam giác, 296 KB); ảnh so
  `screens/Model-khat-nhi-so-thiet-ke.png` khớp bộ ảnh 2026-11-15.2; giấy phép `models/LICENSES.md`. Tính cách dáng (R-NPC-10) giữ `hoat-bat`.
- **Bát + gậy nằm trong model** (bát tay phải, gậy tay trái — theo bộ ảnh 2026-11-15.2); code không dựng bát / gậy riêng (NV12 cũ "đạo cụ bằng code"
  bỏ — không có hai cái bát). Ngồi xếp bằng bằng dáng ngồi chung thì tay đặt lên gối → bát giơ ngang vai, gậy chĩa ngang ra trước. Thêm **dáng tay ngồi xin**
  riêng cho NPC này (`web/src/player/xinDang.ts`, như gõ mõ / gảy đàn): tay phải gập vừa → bát ngửa trước bụng; tay trái dạng ra, cẳng tay gập lên,
  cổ tay bẻ ngược → gậy dựng chéo ra trước bên trái, đầu gậy chạm đất (không xuyên đất, không xuyên chân — ảnh bên trái).
- `scene/scene.json` `npcs` thêm `{ id: khat-nhi, x: −10, z: 14, rotY: 110, pose: ngoi, scale: 0,8 }`: **góc tây nam Quảng Trường** (người dùng chọn
  2026-11-15 khi bỏ chỗ trước Tạp hoá — mục 2026-11-15.5; góc này để dành từ 2026-11-15.23), mặt nhìn đông chếch bắc ra lối từ cổng nam vào.
  Khoảng cách: Tiểu Mặc (−4,4; 19) 7,5 m · bảng nhiệm vụ (−7,5; 18,8) 5,4 m (ngoài tường) · Kỳ Muội (−21; 7) 13 m · cửa Tạp hoá ≈ 16 m → nút
  "Nói chuyện" (2,5 m) không trùng "Nói chuyện" Tiểu Mặc, "Xem bảng", "Vào tiệm"; đường Lão Canh (đoạn (−2,5; 18) → (−8; 10)) gần nhất 3,9 m (≥ 1,5);
  tùng (−13,5; 11) 4,6 m; cổng nam (lối x −4,5 … 4,5) không bị chắn. Nền lát phẳng — ngồi đúng mặt đất (ảnh).
- Luật: **R-NPC-6** — sổ còn ghi "ven đường Cổng Trấn, chéo trước cửa Tạp hoá … bát gỗ đặt trước mặt, gậy trúc dựng bên cạnh"; cảnh nay theo quyết
  định người dùng 2026-11-15 (góc Quảng Trường) + bộ ảnh 2026-11-15.2 (bát sứ mẻ cầm tay phải, gậy cành cây tay trái). **Chưa sửa nội dung luật** —
  phiên chính hỏi người dùng rồi sửa + `/dong-bo-quy-tac`. Chỉ đổi cột App → `ok`.
- `scene:check`: Không có lỗi (`NPC khat-nhi: (-10; 14) nhìn 110° · ngồi · cỡ 0,8`; đường Lão Canh vẫn hợp lệ). Ngân sách: +1 NPC Tripo ≈ 15,6k tam giác
  (ẩn khi cách > 35 m — R-NPC-1); đo ở lối vào Quảng Trường: 93 draw call · 202 848 tam giác — tam giác **đã vượt 150k từ trước** (các NPC / nhà Tripo),
  việc này thêm ≈ 15,6k; nên xem lại ngân sách tam giác chung (việc riêng).
- Canvas 3D: `?tam=x,z,y` nhận thêm độ cao điểm nhìn (chụp cận NPC ngồi). `?dang=go-mo` không còn bản thử Tiểu Khất (đặc tả đã có).
- Ảnh (Canvas 3D bản build trong worktree, chưa đăng lại): `screens/Canh-khat-nhi-loi-vao.png` (vừa qua cổng nam vào Quảng Trường, cậu ngồi bên trái),
  `screens/Canh-khat-nhi-can.png` (cận trước mặt: bát, gậy, dáng ngồi), `screens/Canh-khat-nhi-ben-trai.png` (bên trái: gậy chạm đất).
- File: `models/khat-nhi.glb`, `models/LICENSES.md`, `scene/scene.json`, 4 ảnh `screens/`; code `web/src/player/{xinDang.ts,npc.ts,mixamoCharacter.ts,character.ts}`,
  `web/src/scene/npcDraft.ts`, `web/src/designPreview.ts`.

## 2026-11-16.22 — Mắt nhân vật: chớp mắt + mắt theo biểu cảm (mí bằng code)

- Loại: tài nguyên 3D (dữ liệu dò từ model) + luồng/luật (R-MAT-1, R-MAT-2). Việc V-20261116-93, kế hoạch `docs/tasks/2026-11-16-chop-mat.md`
  (người dùng chọn A + C; ngồi nghỉ ≥ 15 s ngủ gật có đầu gục theo nhịp thở). Phiên VS Code (subagent) làm.
- `models/mat.json` — **FILE SINH** (`cd web && npm run model:mat`, `web/scripts/mat-do.mjs`; không sửa tay): mỗi model xương Mixamo một mục —
  số đỉnh, lưới bề mặt 9 × 9 quanh mỗi mắt (khung xương `Head`), elip mắt, 16 màu da quanh mắt, màu viền mi. Dò trên ảnh mặt trước
  dựng từ chính model (lưới + texture). Không sửa file `.glb`.
- Chớp: `nhan-vat`, `thu-thu`, `tieu-mac`, `tieu-nhi`, `tran-su`, `quan-su`, `cam-nu` (soát ảnh: elip ôm đúng hai mắt, không lông mày / tóc /
  ria). **Không chớp**: `su-phu`, `go-mo` — mắt vẽ sẵn nhắm cười (^^), không có mắt mở để chớp (`MAT_CHINH.tat`). `khat-nhi` (V-94) chưa có
  mục: `tripo.sh` bước 4 tự dò khi `--dat`.
- Hiệu năng: mở mắt → mí ẩn (+0); đang chớp / híp / nhắm → +1 draw call, +144 tam giác mỗi nhân vật. Canvas 3D mặc định trước / sau:
  116 / 116 draw call, 215 333 / 215 333 tam giác; `?dang=bieu-cam&bc=cuoi` 116 → 117, 215 333 → 215 477. FPS không đổi (máy tính 240,
  SwiftShader 20).
- Ảnh duyệt (Canvas 3D `?dang=mat`): `screens/Chop-mat-1-mo.png`, `-2-giua-chop`, `-3-khep`, `-4-cuoi`, `-5-lim-dim`, `-6-ngu-gat`,
  `-7-nghieng-gat`, `-8-xa`, `-9-21h`, `-10-npc-mo`, `-11-npc-khep`, `-12-gan-khep` — chờ người dùng duyệt.
- File: `models/mat.json`, 12 ảnh `screens/Chop-mat-*.png`; code `web/src/player/{chopMat,miMat,matDo,matLuoi}.ts`, `web/scripts/mat-do.mjs`.

## 2026-11-16.16 — Kỳ Muội (NPC `quan-su`): model Tripo + vào cảnh Kỳ Văn Uyển + đổi tên

- Loại: tài nguyên 3D + cảnh 3D — **bố cục** (thêm NPC) + luồng/luật (tên, xưng hô). Việc V-20261116-92; phiếu ảnh `docs/phieu_thiet_ke/2026-11-13-anh-quan-su.md`
  (→ "đã dựng model (Tripo, 2026-11-16)"), hồ sơ `docs/tham_khao/npc-ky-van-uyen.md` (thiếu nữ ≈ 16 tuổi — mục 2026-11-14.18). Phiên VS Code (subagent) làm.
- Model: `models/quan-su.glb` — Tripo H3.1 Multiview 4 ảnh → rig Mixamo → `tripo.sh` → `model:clean --khong-sang` (15 424 tam giác, 269 KB); ảnh so
  `screens/Model-quan-su-so-thiet-ke.png`; giấy phép `models/LICENSES.md`. Mã NPC giữ `quan-su`.
- Tên hiển thị **"Kỳ Muội"** (người dùng chọn 2026-11-16), xưng "muội", gọi người chơi "đạo hữu", giọng nhẹ nhàng; lựa chọn thoại giữ nguyên.
  Chỉ tiếng Việt (R-HUD-4). Tính cách dáng (R-NPC-10) `nghiem` → **`hoat-bat`** (hồ sơ: thiếu nữ hoạt bát, nhanh nhẹn; "mặt dịu dàng" là nét mặt
  trên model, không phải dáng đi đứng).
- `scene/scene.json` `npcs` thêm `{ id: quan-su, x: −21, z: 7, rotY: 110 }`: ngay trong khe lan can tây Quảng Trường, sát mép nam trục đông – tây
  (lối z 1,5 … 6,5 — Kỳ Muội đứng sát mép nam, vật cản tới z 6,55, không lấn lối), cạnh biển "Khu vui chơi" (−19; 9,2) cách 2 m, giữa biển và
  đèn đá (−23; 7,5); mặt nhìn đông chếch bắc về phía người chơi từ Quảng Trường đi vào. Không chắn bàn / ghế: ghế gần nhất (−29,1; 5) cách 8,3 m,
  biển "Cờ caro" (−30,5; 2,6) cách 10,5 m, bảng nhiệm vụ (−7,5; 18,8) cách 18 m → tầm "Nói chuyện" 2,5 m không trùng "Vào bàn" (1,5 m),
  "Cách chơi" (2,5 m), "Xem bảng". Nền lát phẳng Kỳ Văn Uyển — đứng đúng mặt đất (ảnh).
- Luật: R-NPC-4 (tên Kỳ Muội, thiếu nữ chủ trò, xưng "muội", câu ví dụ, toạ độ) — Xác nhận `chờ`.
- `scene:check`: Không có lỗi (`NPC quan-su: (-21; 7) nhìn 110°`). Ngân sách: thêm 1 NPC Tripo ≈ 15,4k tam giác (ẩn khi cách > 35 m — R-NPC-1).
- Ảnh (Canvas 3D bản build trong worktree, chưa đăng lại): `screens/Canh-quan-su-loi-vao.png` (từ khe lan can nhìn vào), `screens/Canh-quan-su-can-mat.png`.
- File: `models/quan-su.glb`, `models/LICENSES.md`, `scene/scene.json`, 3 ảnh `screens/`; code `web/src/zones/dialogs.ts`, `web/src/player/npc.ts`.
## 2026-11-16.20 — Hạc cưỡi truyền tống bằng model Tripo

- Loại: tài nguyên 3D. Kế hoạch `docs/tasks/2026-11-16-hac-model.md` NV8 (V-20261116-87). Phiếu ảnh `2026-11-16-anh-hac`.
- `design/models/hac.glb` (Tripo, 15 814 tam giác, 182 KB, không xương) — code tự tách cánh, vỗ bằng xương tự dựng, đứng đáp gập đầu cánh;
  `CRANE_MODEL_TUNE` giữ mặc định (mũi +z, vai đo đúng). Chỗ ngồi y 1,34 (khối 1,82 — model chân duỗi sau, lưng thấp hơn).
- Cảnh bay: mesh 8 → 6 (mức Cao), tam giác +~15 500 chỉ trong lúc bay. Thiếu file / lỗi nạp → hạc khối. Đàn hạc bay xa + hạc đồng giữ khối.
- Ảnh: `screens/Hac-model-dat.png` (khối · model; bay, vỗ, đứng đáp, đêm). Người dùng duyệt 2026-11-16.

## 2026-11-16.15 — Nhà của ta: ngôi nhà ngoài sân bằng model Tripo

- Loại: tài nguyên 3D + cảnh 3D (dữ liệu). Kế hoạch `docs/tasks/2026-11-16-nha-model.md` NV9 (V-20261116-88). Phiếu ảnh `2026-11-16-anh-nha-ta`.
- `design/models/nha-ta.glb` (Tripo, 14 913 tam giác, 305 KB); `design/scene/nha-ta.json` nhà `nha-o` thêm `"model": "nha-ta"`.
- Người dùng chọn **(a) ép khung cũ**: model co riêng ba trục khớp khung nhà khối (12,56 × 7,92 × 8,46, lệch dáng 59 % — có cảnh báo, chấp nhận);
  va chạm, nền + dốc, cổng vào nhà, vùng đặt đồ không đổi; biển "Nhà của ta", 2 đèn lồng, tấm sáng cửa sổ ban đêm do code. Thiếu file / lỗi nạp → nhà khối.
- Ảnh so: `screens/Nha-model-ty-le.png` (khối · (a) · (b) — (b) giữ tỉ lệ bị loại: cao 8 m, lấn sân sau).

## 2026-11-16.14 — Bộ ảnh Tripo: Nhà của ta (bên ngoài) + hạc cưỡi truyền tống

- Loại: tài nguyên 3D (ảnh đầu vào).
- Phiếu đáp ứng: `docs/phieu_thiet_ke/2026-11-16-anh-nha-ta.md` (V-20261116-88), `docs/phieu_thiet_ke/2026-11-16-anh-hac.md` (V-20261116-87).
- Ảnh (Google Gemini, người dùng tạo; Claude chuẩn hoá — `models/LICENSES.md`):
  - `models/anh/nha-ta-{truoc,trai,sau,phai,cheo}.png` — giữ dáng khối (3 gian, cửa giữa, 4 cột hiên, 2 bậc), làm đẹp: ngói âm dương gờ nổi + đầu ngói
    tròn, nóc vểnh nhẹ, khung gỗ lộ, cửa hai cánh có khung, song cửa sổ đóng giấy. **Mặt sau tường kín, không cửa sổ** (người dùng chọn — phiếu cho
    phép 2 cửa sổ nhỏ). `-phai` = `-trai` lật ngang (ảnh phải Gemini lệch dáng; nhà đối xứng). Không biển, không đèn lồng (code gắn).
  - `models/anh/hac-{truoc,trai,sau,phai,tren}.png` — hạc đỉnh đỏ chibi bay lướt. `-trai` = `-phai` lật ngang (ảnh trái gốc bị ghép người); tô trắng mảng
    be như đệm yên trên lưng. Lệch nhẹ còn lại: ảnh nghiêng cánh hơi chếch về sau, ảnh sau chân thòng xuống. Chưa có ảnh so cỡ nhân vật ngồi lưng.
- Bảng duyệt: `source/NhaTa-bo-anh.dc.html` (kèm ảnh khối hiện tại), `source/Hac-bo-anh.dc.html`; ảnh `screens/Nha-ta-bo-anh.png`, `screens/Hac-bo-anh.png`.
- Bước sau: `/tai-nguyen cong-trinh nha-ta` và `/tai-nguyen hac` trên Tripo (thiết lập trong từng phiếu; Front = `-truoc`, Left = `-trai`, Back = `-sau`,
  Right = `-phai`; `-cheo` / `-tren` chỉ để đối chiếu).
- Luật: không đổi (R-NHA-1, R-HANH-5, R-HUD-4).
- File: 10 ảnh `models/anh/`, `models/LICENSES.md`, 2 ảnh `screens/`, `source/{NhaTa,Hac}-bo-anh.dc.html`, `source/canvas.json`.

## 2026-11-16.13 — Trúc Lâm: HUD Lưu Thương Lệnh, Hái măng, Đàn cầm + ngăn Lâm sản

- Loại: giao diện · token · chuỗi · luồng/luật (đề xuất nhỏ).
- Phiếu đáp ứng: `docs/phieu_thiet_ke/2026-11-15-truc-lam-mini-game.md` (kế hoạch `docs/tasks/2026-11-15-truc-lam-mini-game.md`, nhiệm vụ 15–17 + HUD 19–21).
- Màn: 48 artboard — Lưu Thương (thoại vào, chưa đủ bộ, chén trôi, lượt mình, đúng, uống phạt, lượt văn nhân nghĩ / xong, kết quả + 4 trạng thái, 3 kiểu
  ghép), Hái măng (nút Hái, măng to, thẻ măng chữ hỏi / đúng / sai), Bán măng (thoại, bảng, vừa bán, túi trống), Túi đồ tab Lâm sản (có / trống),
  Đàn cầm (tấm chọn, chọn bài, đàn tự do, theo bài, kết quả + trạng thái), 3 bảng Cách chơi, bảng nút nổi + chip, ghi chú. Màn chính đủ dọc / ngang /
  máy tính 1280 × 800. Đặc tả: `docs/screen_specs.md` mục mới.
- Token mới: `color.qin-lacquer`, `color.bamboo-slip`, `size.radical-tile` 74, `size.qin-key` 92. Chuỗi mới: `luu*`, `mang*`, `cam*`, `npc*`, `trucOng*`,
  `bagTabForest`, `bagForest*`, `rewardCoins`, `guideTrucLam`, `guideHelp`.
- **Đề xuất** (phiên code hỏi người dùng rồi ghi sổ):
  1. R-MANG-5: bán hết → bảng giữ mở (dòng "Đã bán", nút xám "Đã bán hết"); ví hiện lại 2 s góc trên phải với "+23 · Bán măng" + xu bay.
  2. Cách chơi Hái măng chỉ qua thoại Trúc Ông ("Cách hái măng"), không thêm biển gỗ.
  3. R-CAM-3: Theo bài trên máy tính dùng phím **1–5** (trùng hàng trầm đàn tự do).
  4. R-LUU-5: hạng nhất một mình có ấn son "Thi khôi" trên thẻ kết quả (chỉ hình, không đổi thưởng).
  5. R-LUU-1: lời Thi Ông "…hãy **Tĩnh toạ** học thêm vài bộ thủ…" (đổi theo tên nút mới 2026-11-16.12; sổ đang ghi "Ngồi ôn").
  6. Thẻ măng chữ: giữ bản đồ nhỏ + ví + thanh công cụ, chỉ ẩn joystick + cụm nút (nhân vật đứng yên).
- Luật bị chạm: `R-LUU-1…5`, `R-MANG-1…5`, `R-CAM-1…4`, `R-TIEN-3/5`, `R-TUI-1`, `R-THANH-1`, `R-NPC-2`, `R-HUD-4`.
- File: `source/{LuuThuong,HaiMang,BanMang,DanCam}-*.dc.html`, `source/TuiDo-lam-san-*.dc.html`, `source/CachChoi-doc-{luu-thuong,hai-mang,dan-cam}.dc.html`,
  `source/TrucLam-{nut-trang-thai,ghi-chu}.dc.html` (48), `source/canvas.json` · `tokens/design_tokens.json` · `l10n/vi.arb` · `docs/screen_specs.md`,
  `docs/components.md`.
- Ảnh: chưa có ảnh (nền giữ chỗ Canvas 3D b4 + ảnh bãi hạc; chân dung NPC vẽ giữ chỗ).

## 2026-11-16.12 — Cuộn Tĩnh toạ: bảng chọn lưới ô trên cuộn tay

- Loại: giao diện · token · chuỗi · luồng/luật (đề xuất).
- Phiếu đáp ứng: `docs/phieu_thiet_ke/2026-11-15-cuon-bang-chon.md` (kế hoạch `docs/tasks/2026-11-15-cuon-bang-chon.md`).
- Màn: cuộn tay khi ngồi nhìn từ mắt — giấy 16 : 9 (0,48 × 0,27 m), hàng 4 ô Đọc sách · Bộ đã học · Nhiệm vụ hôm nay · Sắp có;
  8 trạng thái × dọc / ngang + bảng số đo. **Thay** phần cuộn + 3 dòng mục của 2026-11-14.21 (nhịp, nhìn quanh giữ). Đặc tả mục mới.
- **Q3 — tên (người dùng chọn)**: "Ngồi ôn" → **"Tĩnh toạ"** (nút, tiêu đề cuộn), "Đang ôn" → "Đang tĩnh toạ", ấn son "Ôn" → "Tĩnh".
  `vi.arb` đổi `actionSit*`, `reviewScroll*`; `viewLearned` "Xem bộ đã học" → "Bộ đã học"; `hintGoForest` câu mới (Trúc Lão, bãi hạc
  đáp). Sổ quy tắc còn tên cũ ở R-DIEU-7 / R-ON-8 → phiên code đổi theo.
- Token mới: `size.scroll-tile` 98 (ngang 128; màn nhỏ ≥ 70 × 90), `size.scroll-stand-hit` 48. Chuỗi mới: `scroll*`.
- **Đề xuất luật** (phiên code hỏi người dùng rồi ghi sổ):
  1. Chạm ô mờ: không mở; ô lắc ±3 px hai nhịp + rung 10 ms, dòng lý do đậm lên 0,6 s. Ví dụ: chưa mượn sách, chạm "Đọc sách" →
     ô lắc, "Mượn ở Tàng Thư Các" đậm lên, không màn nào mở.
  2. Ô "Sắp có" không chạm, không đọc màn hình.
  3. "Đứng dậy" vùng chạm 48 × 48 (nút hiện nhỏ hơn).
- Luật bị chạm: `R-ON-8`, `R-DIEU-7`, `R-VA-4`, `R-SACH-2/3`, `R-NV-3`, `R-HANH-8`, `R-HUD-4`.
- File: `source/Cuon-*.dc.html` (19), `source/canvas.json` · `tokens/design_tokens.json` · `l10n/vi.arb` · `docs/screen_specs.md`,
  `docs/components.md`.
- Ảnh: chưa có ảnh (nền giữ chỗ: ảnh Canvas 3D cũ, nội thất vẽ tay).

## 2026-11-16.11 — Khởi Nguyên Trấn: Lão Canh vào cảnh (đường vòng B)

- Loại: cảnh 3D — **bố cục** (NPC biết đi). Phiên code V-20261116-84 làm thay việc `/canh` (kế hoạch
  `docs/tasks/2026-11-14-npc-khat-nhi-go-mo.md` NV13, phần Lão Canh). Luật R-NPC-7, R-NPC-8, R-NPC-10. Model
  `models/go-mo.glb` (mục 2026-11-16.10).
- `design/scene/scene.json` `npcs` thêm `go-mo`: chép **nguyên** bản thử đã duyệt `DRAFT_GO_MO` (`web/src/scene/npcDraft.ts`) —
  chỗ dự phòng (2,5; 44) `rotY` 180°, `speed` 1,1, `route` 15 điểm: (2,5; 44) → (−2,5; 44) → (−2,5; 18) → (−8; 10) → (−8; −8)
  → (−2,5; −14) → (−2,5; −19) → **quay đầu ở đỉnh Thiên Bậc** (−1,5; −35) → (1,5; −35) → (1,5; −20) → (2,5; −14) → (8; −8) →
  (8; 8) → (2,5; 14) → (2,5; 18) → về đầu nam (2,5; 44) (quay đầu trước cổng xuống núi). Không chỉnh đường.
- Khoảng cách (tâm NPC → đoạn đường gần nhất): trận sư (−7; −39,2) **6,9 m** (tại chỗ quay đầu (−1,5; −35); ≥ 1,5 m),
  Mặc Ông (6,5; −38,5) 6,1 m, **Tiểu Mặc (−4,4; 19) 1,9 m** (làn tây z 19 — hở 1,0 m giữa hai vòng va chạm 0,45, máy kiểm đạt
  ≥ 0,6 m; như bản thử đã duyệt), thủ thư 29 m, tiểu nhị 41 m. Bục đàn Cầm Nương (x 6,8 … 10,2, z 13 … 15,6) không vướng
  (đoạn (8; 8) → (2,5; 14) qua z 13 ở x ≈ 3,4).
- `scene:check`: Không có lỗi — `đường đi go-mo: 15 điểm, dài 176,3 m, 1,1 m/s → 160 s / vòng — hợp lệ (khép kín, cách vật
  cản ≥ 0,6 m, trên nền, dốc ≤ 35°)` (bản thử NV4 đo 191,8 m trước khi cảnh đổi bậc / cổng). Thêm 1 model ~15 300 tam giác,
  1 draw call (+ đạo cụ mõ).
- Code kèm (nhỏ): Canvas 3D lái Lão Canh **của đặc tả** theo đồng hồ như app ở mọi trang (`&gio=…` dùng được không cần
  `?dang=go-mo`; `?dang=go-mo` vẽ đường của đặc tả, bản thử chỉ còn Tiểu Khất) — `web/src/townPreview.ts`, `designPreview.ts`;
  test `scene/routeCheck.test.ts` không coi NPC biết đi là vật cản đứng (như `check-scene.mjs`) + kiểm đặc tả = vòng B đã duyệt.
  Bản thử `DRAFT_GO_MO` giữ nguyên (test + `--thu-npc` dùng). Tiểu Khất chưa có model → vẫn bản thử.
- Thấy thêm: `&theo` (camera bám) lệch vì lấy vị trí đứng dự phòng (2,5; 44) làm gốc trước khi ông nhảy về chỗ theo giờ —
  ảnh dưới chụp bằng `&cam` + toạ độ tính trước.
- Ảnh: `screens/Canh-go-mo-1005.png` (10:05, ông trên lối Cổng Trấn đi về đầu nam), `screens/Canh-go-mo-0900.png` (08:59:56,
  qua cổng "Lên Đài truyền tống" sắp tới đầu giờ), `screens/Canh-go-mo-bac.png` (lên Thiên Bậc, đứng đúng mặt bậc),
  `screens/Canh-go-mo-can.png` (cận, 09:00:03 dừng trên bậc giơ mõ gõ báo giờ; trận sư trên đỉnh).

## 2026-11-16.10 — Nhân vật chính, Cầm Nương, Lão Canh bản Tripo (xương Mixamo, động tác đợt 2)

- Loại: tài nguyên 3D (`/tai-nguyen`, luồng Tripo). Sau khi gộp động tác đợt 2 (`docs/tasks/2026-11-16-dong-tac-dot-2.md`,
  người dùng duyệt ảnh NV8): mọi dáng của nhân vật chính (đi hoạt bát, chạy, nhảy, ngồi, chào, biểu cảm, làm vườn + đồ cầm tay)
  chạy trên xương Mixamo.
- `design/models/nhan-vat.glb` (thay bản Hunyuan), `cam-nu.glb` (mới — hiện trên bục đàn, ngồi gảy, R-NPC-9), `go-mo.glb` (mới —
  chưa có đường đi trong đặc tả, `/canh` đặt sau theo bản thử `scene/npcDraft.ts`, R-NPC-7). Ảnh so: `screens/Model-<mã>-so-thiet-ke.png`.
## 2026-11-16.9 — Khởi Nguyên Trấn: tiểu nhị sau quầy trà Phẩm Minh Các, trận sư cạnh Truyền Tống Đài

- Loại: cảnh 3D — dữ liệu (đặt NPC). Phiên code V-20261116-84 làm thay việc `/canh` theo yêu cầu người dùng "cho model Tripo
  vào map". Luật R-NPC-2, R-NPC-3, R-NPC-5, R-NPC-10. Model: `models/tieu-nhi.glb`, `models/tran-su.glb` (mục 2026-11-16.8).
- `design/scene/scene.json` `npcs` thêm:
  - `tieu-nhi` ở (42,1; −36), `rotY` 270° (nhìn −x, ra cửa) — sau **quầy trà sẵn có** sát tường sau tầng 1 (quầy x 41,1 … 41,9,
    z −40,3 … −31,7, cao 0,95; mặt trong tường sau x ≈ 42,35), thẳng trục giữa nhà và bàn trà giữa. Vào cửa (mặt tây, x ≈ 31,4)
    là thấy ngay phía cuối gian. Người chơi đứng trước quầy (x ≤ ~40,8) cách 1,3–2,5 m → "Nói chuyện"; đôn bàn trà gần nhất
    (≈ x 37,2) cách chỗ đứng đó > 3 m → không trùng tầm "Ngồi" 1,2 m (R-NGOI-1); cầm án góc (41,4; −43,8) ngoài tầm; thang tầng 2
    ở ngoài hồi phải, không vướng. Đứng sàn tầng 1 (nền 0,3).
  - `tran-su` ở (−7; −39,2), `rotY` 65° — trên bục đài (y 5,5), phía tây, đối xứng Mặc Ông (6,5; −38,5; 295°), mặt nhìn về đầu
    Thiên Bậc (0; −36): lên hết bậc là thấy bên trái. Cách tâm vòng trận 8,8 m (ngoài chân đài ∅ 14,4 và vòng 3,2 m — R-HANH-2),
    cách đèn đá (−4,6; −37,2) 3,1 m (đèn lệch 15° khỏi hướng nhìn — chỗ đứng 1,6 m trước mặt cách đèn ~1,7 m, trống), cách
    chỗ quay đầu của Lão Canh (−1,5; −35) 6,9 m, cách mép bục tây 2 m; Mặc Ông cách 13,5 m → hai nút "Nói chuyện" không chồng tầm.
- Tiểu nhị chibi thấp, quầy cao 0,95 → nhìn từ cửa chỉ thấy đầu + vai trên quầy (đúng "sau quầy"). Nếu muốn thấy rõ hơn: hạ quầy
  (~0,75) là "Cần code" trong `kien_truc/tra_lau.ts`, để sau. Thấy thêm: vài búi cỏ mọc trong sàn tầng 1 trà lâu (có từ trước).
- `scene:check`: Không có lỗi. Draw call / tam giác chưa đo (Canvas 3D headless không hiện bảng khi bỏ `?chup`); thêm 2 model
  ~15 300 tam giác mỗi cái, hai nơi cách xa nhau (≤ 1 model mỗi góc).
- Ảnh: `screens/Canh-tieu-nhi-cua.png` (từ cửa nhìn vào), `screens/Canh-tieu-nhi-noi-chuyen.png` (đứng trước quầy trong tầm),
  `screens/Canh-tieu-nhi-mat.png` (cận mặt), `screens/Canh-tran-su-toi.png` (đầu Thiên Bậc nhìn lên), `screens/Canh-tran-su-mat.png`
  (cận mặt trước).

## 2026-11-16.8 — Model Tripo: Tiểu Mặc, Mặc Ông (thay Hunyuan), tiểu nhị, trận sư

- Loại: tài nguyên 3D (`/tai-nguyen`, luồng Tripo 60 coin / nhân vật). Phiếu: `2026-11-12-anh-su-phu`, `2026-11-13-anh-tieu-nhi`,
  `2026-11-13-anh-tran-su`.
- `design/models/tieu-mac.glb`, `su-phu.glb` (thay bản Hunyuan — màu sạch, xương Mixamo → dáng mềm R-NPC-10, hết dùng `NPC_RIGS`),
  `tieu-nhi.glb`, `tran-su.glb` (mới). Mỗi model ~15 300 tam giác, 250–280 KB. Ảnh so: `screens/Model-<mã>-so-thiet-ke.png`.
- `tieu-nhi`, `tran-su` chưa có chỗ trong đặc tả cảnh → `/canh` đặt (R-NPC-3, R-NPC-5). `cam-nu`, `go-mo` đã dựng (bản chờ
  `C:/ai3d/tripo/ra/`) — đưa vào khi xong động tác đợt 2 (gảy đàn, gõ mõ trên xương Mixamo).

## 2026-11-16.7 — Tàng Thư Các: thủ thư Điển Thư đứng sau án đọc tầng 1

- Loại: cảnh 3D — dữ liệu (đặt NPC). Phiên code V-20261116-82 làm thay việc `/canh` theo kế hoạch đã duyệt
  `docs/tasks/2026-11-13-tang-thu-cac-muon-sach.md` (nhiệm vụ 11). Luật R-SACH-1, R-NPC-2, R-NPC-10.
- `design/scene/scene.json` `npcs` thêm `thu-thu` ở (−33; −23), `rotY` 0° — sau án đọc giữa tầng 1 (án tâm (−33; −22), 1,4 × 0,7),
  thẳng hai gian cửa giữa (x −36 … −30, cửa ở z ≈ −17,9), mặt nhìn ra cửa (+z): vào cửa là thấy. Người chơi đứng trước án
  (z ≈ −21,3 … −20,5) cách 1,7–2,5 m → nút "Nói chuyện"; lối hai bên án rộng ~3 m tới kệ sau / kệ hồi; cầu thang tầng 2 ở ngoài đầu
  hồi đông, không vướng. Đứng đúng sàn tầng 1 (`heightAt` lấy nền đá, không lấy sàn tầng 2).
- **Chưa có quầy sách** — án đọc sẵn có làm quầy. Quầy riêng (nếu muốn) là "Cần code" trong `noi_that.ts` (`thuVien`), để sau.
- `scene:check`: Không có lỗi. Góc cửa: 68 draw call · 105 752 tam giác (trong ngân sách).
- Ảnh: `screens/Canh-thu-thu-cua.png` (từ gian cửa trái nhìn vào), `screens/Canh-thu-thu-noi-chuyen.png` (đứng trong tầm nói
  chuyện), `screens/Canh-thu-thu-mat.png` (cận mặt trước).

## 2026-11-16.6 — Model thủ thư `thu-thu` bằng Tripo (đổi luồng tạo model nhân vật)

- Loại: tài nguyên 3D (`/tai-nguyen`). Đáp ứng phiếu `docs/phieu_thiet_ke/2026-11-13-anh-thu-thu.md`.
- `design/models/thu-thu.glb`: Tripo (Multiview 4 ảnh, H3.1) → Retopo Triangle 14 632 tam giác (giữ texture) → Rig humanoid
  (xương Mixamo, clip `idle` / `walk`) → `tripo.sh` → `model:clean --khong-sang`, 769 KB. Ảnh so: `screens/Model-thu-thu-so-thiet-ke.png`.
- So với Hunyuan cùng bộ ảnh: màu sạch (không lem thái dương / tóc), lưới gọn, xương chuẩn. Người dùng chọn Tripo cho mọi NPC
  còn lại (quyết định 0003, mục "Cập nhật 2026-11-16").
- Chưa đặt vào cảnh (không có `npcs` `thu-thu` trong đặc tả) → `/canh` đặt ở Tàng Kinh Các. Clip Tripo chưa dùng (NPC đứng yên);
  người dùng chưa hài lòng động tác sẵn của Tripo → động tác riêng để sau.

## 2026-11-16.5 — Trúc Lâm: thầy Trúc Lão ở bãi hạc đáp (dạy bộ thủ)

- Loại: cảnh 3D — dữ liệu (đặt NPC) + luồng / luật. Phiên code V-20261114-45 làm thay việc `/canh` theo kế hoạch đã duyệt
  2026-11-16 (`docs/tasks/2026-11-15-cuon-bang-chon.md` — Q1 phương án A). Luật R-HANH-8 (mới), R-HANH-3, R-NPC-1.
- `design/scene/rung-truc.json` `npcs` thêm `truc-lao` ở (−3,6; 33,2), `rotY` 32° — mép bắc bãi hạc đáp (sân đá trống tâm
  (0; 39), bán kính 4,7 — cách tâm 6,8 m, ngoài sân), cạnh lối lát lên bắc (x −1,75 … 1,75), mặt nhìn về giữa sân: người
  xuống hạc ở (−1,25; 39) nhìn bắc là thấy thầy. Chưa có model riêng → thế bằng khối (áo lục trúc sẫm, tóc bạc — R-NPC-1);
  model riêng sau qua `/ui-design` (ảnh 4 góc) → `/tai-nguyen`.
- `scene:check`: vùng bật `lessons.radicals` mà thiếu NPC `truc-lao` → lỗi.

## 2026-11-16.1 — Vườn kiểu 摩尔 (lõi): sâu / cỏ / phân bón, nhân vật diễn động tác, hạt / nước / đất ẩm, cây nảy (HUD chờ thiết kế)

- Loại: cảnh 3D — ngoại hình + luồng / luật (Cần code, đã làm). Phiên code V-20261115-73 (kế hoạch `docs/tasks/2026-11-15-vuon-mole.md`;
  người dùng chọn: thanh nông cụ 6 ô, sâu / cỏ định sẵn lúc gieo, bỏ mặc thu ít hơn, phân mua ở Tạp hoá). **Đã duyệt 2026-11-16.**
- Sâu (½ cây, 20–45 % thời gian lớn) và cỏ dại (½ cây, 55–85 %, 2–3 bụi) định sẵn lúc gieo; thu = 2 + lượt tưới − sâu còn − cỏ còn (2…4);
  phân bón 10 Văn / bao ở Tạp hoá (× 1 · × 5 · × 10, mới cài 3 bao) — bón giảm nửa thời gian còn lại, mỗi cây 1 lần. Cây gieo từ bản cũ coi
  là sạch sâu / cỏ.
- Nhân vật tự đi tới luống, diễn 6 động tác (gieo, tưới cầm bình, bắt sâu, nhổ cỏ, bón, thu) với đồ cầm tay; hạt rơi, tia nước, đất khô / ẩm
  đổi màu, sâu + cỏ (InstancedMesh), cây nảy + lấp lánh khi chín, quả bay khi thu; 7 tiếng vườn tự tổng hợp. `spec.garden.fx` (mặc định
  giữ cảnh cũ). Đang làm vườn +5 draw call. Tạm điều khiển bằng phím 1–6 + E (máy tính); thanh nông cụ, lưới hạt, túi đồ lưới ô chờ phiếu
  `2026-11-15-vuon-mole`. Luật R-VUON-2/3/5/6/9/10…13, R-TIEN-4/5/7, R-TUI-1, R-AM-4. Ảnh: `screens/Canh-lam-vuon-tuoi.png`,
  `screens/Canh-lam-vuon-bat-sau.png`.

## 2026-11-15.45 — Nhà của ta: vùng đặt đồ trang trí tự do (`decorArea`) thay 12 ô

- Loại: cảnh 3D — bố cục + Cần code (đã làm). Phiên code V-20261115-69 (kế hoạch `docs/tasks/2026-11-15-trang-tri-tu-do.md`; HUD áp thiết kế
  2026-11-15.42). **Đã duyệt 2026-11-15.**
- Bỏ `decorSlots` (12 ô); thêm `decorArea` (mặc định null): `nha-ta` đa giác đảo x −22…22, z −16,5…12,5, cấm lối trục x ±1,6, lối nhánh
  z −2,8…0, trước cửa nhà, Bến mây; trần 40 món, dốc ≤ 0,35. `nha-ta-trong` phòng ±6,35 × ±4,35, trần 20 (thảm cửa là vùng cấm tự sinh).
  Kiểm còn đường đi tới Bến mây / cửa / cổng vườn / thùng thu mua. Đồ vẽ bằng InstancedMesh: 40 món +17 draw call. Luật R-NHA-2…7, R-TIEN-4/7,
  R-TUI-1. `design/l10n/vi.arb` còn các chuỗi ô cũ (`decorSlot*`, `bagPlaced`) — thiết kế dọn. Ảnh: `screens/Canh-nha-ta-trang-tri-tu-do.png`.
## 2026-11-15.46 — Trúc Lâm (B4): lõi 3 trò nhỏ — Lưu Thương Lệnh, Hái măng sau mưa, Đàn cầm (HUD chờ thiết kế)

- Loại: cảnh 3D — bố cục + Cần code (đã làm). Phiên code V-20261115-66 B4 (kế hoạch `docs/tasks/2026-11-15-truc-lam-mini-game.md`, người dùng
  chọn: ghép 1 bộ thủ trong 4; măng 2 lứa 5:00 / 15:00 + mưa phùn; bán Trúc Ông không tính trần; đàn tự do + theo bài). **Đã duyệt 2026-11-15.**
- `rung-truc.json`: `miniGames` — `luu-thuong` (mương 0, văn nhân đệm 1/4/6, Cách chơi ở đá khắc), `hai-mang` (4 vùng măng, người mua
  `truc-ong`), `dan-cam` (đá đàn, chỗ ngồi sau đá). 4 NPC tạm bằng khối đổi màu áo: Thi Ông, Tú Tài, Tài Nữ (ngồi), Trúc Ông (−32; 27). Chén lệnh
  viền vàng, măng (2 InstancedMesh), mưa phùn (1 LineSegments; Thấp không hạt). 148 chữ ghép, 3 bài đàn, tiếng tự tổng hợp.
- Khúc Thuỷ có tiệc 24 → 32 draw call; nhìn trên 65 → 76. Luật R-LUU-1…5, R-MANG-1…5, R-CAM-1…4, R-AM-3 (+ sửa R-TIEN, R-TUI-1, R-NGOI-1,
  R-NPC-1, R-GIAO-2). HUD 3 trò: phiếu `2026-11-15-truc-lam-mini-game`. Ảnh: `screens/Canh-truc-lam-b4-luu-thuong.png`,
  `screens/Canh-truc-lam-b4-mang-mua.png`.

## 2026-11-15.43 — Gian trong kiểu nhà 摩尔: không trần, camera chéo thấy cả phòng, ra bằng nút trên thảm cửa

- Loại: cảnh 3D — bố cục + ngoại hình + Cần code (đã làm). Phiên code V-20261115-71 (người dùng: "không nên có trần, góc nhìn rộng hơn, bỏ lối
  đi ra ngoài, thay bằng cái gì đó tham khảo 摩尔"). **Đã duyệt 2026-11-15.**
- Bỏ trần + xà; tường trước / hai hồi cắt còn 0,75 m khi camera ở phía ngoài; đèn lồng treo cần gỗ tường sau. Camera khung (`camera.frame`):
  chéo ~53°, lùi vừa lọt phòng (dọc: lọt bề sâu, ngang / máy tính: trọn phòng), xoay ±35°, theo nhân vật 20 %; ngồi vẫn camera ngồi cũ.
- Cửa dời sang hồi tây, đóng + thảm đỏ mũi tên; đứng trên thảm → nút nổi "Ra sân" (phím E; `portals[].via: "nut"`) → màn tải → đứng trước hiên.
  Vào gian trong đứng (−3,8; 2,6). Nền quanh phòng tối. 27 draw call / 18,3k tam giác. Luật R-NHA-1, R-HANH-4, R-HUD-2, R-DIEU-3, R-MAN-2.
  Ảnh: `screens/Canh-gian-trong-mo.png`.
## 2026-11-15.44 — Trúc Lâm (B3): kiến trúc đợt 1 — Vọng Trúc Đình, Cầu Đá, Khúc Thuỷ Đài, Trúc Lư

- Loại: cảnh 3D — bố cục + Cần code (đã làm). Phiên code V-20261115-66 B3, người dùng chọn đợt 1 dựng bằng code. **Đã duyệt 2026-11-15.**
- Vọng Trúc Đình (−31; −30) trên đỉnh gò +8: đình lục giác Ø 6,5 mái chồng lợp tranh, cột 3,4, chỏm 18,6 m — mốc thấy từ bãi hạc; vào được,
  4 ghế tựa ngồi được. Cầu Đá vòm (27; 4) dài 7 × rộng 4,4, giữa cao 1 m, lan can đá thấp. Khúc Thuỷ Đài: đài đá 8,4 × 9,2 cao 0,4
  (21; −32,5), mương chữ S dài 18 m có 3 chén trôi, 8 đệm cỏ ngồi được, đá khắc tên. Trúc Lư (−35; 24,5): nhà tranh kín 6 × 4,5, sân đất, rào
  trúc 0,85 m. Bãi giữa: một tảng đá đàn cầm (−7,5; −4,5).
- 5 tên khu (tiếng Việt). Trường mới: `buildings[].eaves/pillarH/benches`, kiểu nhà `nha-tranh`, `terraces`, `seats`, `paths[].dirt`,
  `fenceStyle.kind: truc`, vật `dan-cam`. Nhìn từ trên 69 / 78,9k → 83 / 83,9k; bench máy yếu không tụt rõ. Luật R-VA-1, R-NGOI-1, R-BANDO-2.
  Ảnh: `screens/Canh-truc-lam-b3-bai-hac.png`, `-dinh.png`, `-khuc-thuy.png`.

## 2026-11-15.40 — Nhà của ta: bỏ hành lang mái, nhà chính sát trái, vườn rau ra giữa, gian trong riêng

- Loại: cảnh 3D — bố cục + Cần code (đã làm). Phiên code V-20261115-68 (ảnh + yêu cầu người dùng; chọn: một gian phòng rộng trống, vườn ra giữa
  rộng hơn, bước qua cửa → màn tải). **Đã duyệt 2026-11-15.**
- Sân: bỏ 2 hành lang mái + lan can; nhà chính (0; −11) → (−15; −8), nhà kín (`buildings[].closed`), sân trước lát đá; vườn rau → giữa đảo
  (3,5…16,5 × −16…−3, 169 m², 12 luống 3 × 4 giữ mã, cổng tây); 9 ô sân / vườn dời.
- Cảnh mới `nha-ta-trong`: gian phòng 14 × 10 m (kiểu `gian-trong`: sàn gỗ, tường vôi, 6 cửa sổ giấy, 2 đèn lồng, trần xà), 3 ô `trong`.
  Vào cửa nhà → màn tải "Trong nhà" (`site.loadName`) → đứng (0; 1,2); ra → đứng (−15; −2,6). Cửa không vòng sáng (`portals[].marker:
  false`). Sân 46 / 34,1k; gian trong 13 / 17,9k. Luật R-NHA-1/2/5, R-VUON-1, R-HANH-4/6/7, R-BANDO-2, R-THANH-1, R-MAN-2. Ảnh:
  `screens/Canh-nha-ta-tren-v68.png`, `screens/Canh-nha-ta-trong.png`.
## 2026-11-15.41 — Trúc Lâm (B2): địa hình + phạm vi mới — thung suối, bãi giữa, gò 2 bậc, thác, sông mép nam

- Loại: cảnh 3D — bố cục + Cần code (đã làm). Phiên code V-20261115-66 B2 theo lựa chọn người dùng (phương án A + nét B, 100 × 100 m, mốc thiên
  nhiên gò + thác; hồ sơ `docs/tham_khao/lam-lai-vung.md`). **Đã duyệt 2026-11-15** (kèm sửa: gò +8, trúc dày hơn, kè đá).
- Ranh đi được 100 × 100 m (`bounds`); bãi giữa Ø 26 (0; 4) trống; gò tây bắc bậc +4 / đỉnh +8 (nền chừa đình) có 2 bậc đá ≤ 23°; đèo bắc +8
  bậc đá 21°; thác 12 m (31; −39) → ao P2 → suối → sông lớn mép nam; lối tây nén 20 m giữa tường trúc rồi mở ra bãi; quan đạo đông 4 m chừa cầu
  (27; 4); P1–P3 trống chờ kiến trúc; 283 khóm trúc theo cụm (tường mép + trúc thưa), hành lang nhìn bãi hạc → gò + thác. 3 cổng ra mép:
  tây (−47,5; 4), đông (47,5; 4), bắc (0; −47) trên đèo. Kè đá nhiều mặt quanh gò / gờ thác.
- Trường mới: `bounds`, `terrain.stairs[].cut`, `streams[].depth`, `grass/rocks.clump`, `groves[].scale`, `plateaus[].rocky`,
  `colors.rockJitter`. Từ trên 69 / 78,9k; góc chơi 52 / 67k. Luật R-VA-2, R-HANH-4, R-BANDO-2. Chưa có: cầu đá, đình (B3); cỏ mọc trong ao
  (lỗi cũ). Ảnh: `screens/Canh-truc-lam-b2-tren.png`, `screens/Canh-truc-lam-b2-bai-hac.png`.

## 2026-11-15.39 — Làm lại 6 vùng (B0): xoá hết kiến trúc + vật, giữ địa hình, cổng đi bộ, bãi hạc

- Loại: cảnh 3D — bố cục. Phiên code V-20261115-66 theo yêu cầu người dùng ("xoá hết kiến trúc các vùng, làm lại từ địa hình"), xoá ngay
  trong app. Lộ trình `docs/tasks/2026-11-15-lam-lai-vung.md`: B0 xoá → B1 nghiên cứu (`docs/tham_khao/lam-lai-vung.md`) → B2 địa hình +
  phạm vi Trúc Lâm → B3 kiến trúc → B4 mini game → nhân ra 5 vùng.
- 6 đặc tả vùng xoá nhà, cổng, tường, mặt tường đi được, lối, cầu, thuyền, kênh / hào, hành lang, ảo lâu, đoàn buôn, vật, rào, dây đèn, cây,
  bậc đá, nền Tam Đài, tên khu; nền lát thành đất. Giữ địa hình, nước tự nhiên, trời / ánh sáng, đảo nổi + đàn hạc (Bồng Lai), cổng đi bộ,
  bãi hạc. Luật R-VUNG-1/2, R-VA-1, R-HANH-4, R-BANDO-2. Trúc Lâm 31 draw call / 32,7k tam giác.

## 2026-11-15.38 — Thanh công cụ (phần lõi): đi từ mọi nơi, Về nhà một chạm, 8 biểu cảm nhân vật

- Loại: cảnh 3D — động tác + luồng / luật. Phiên code V-20261115-64 (kế hoạch `docs/tasks/2026-11-15-thanh-cong-cu.md`, người dùng duyệt
  1A 2A 3A 4A). **Đã duyệt 2026-11-15.** Giao diện thanh 5 nút, bảng biểu cảm, bong bóng hình, túi đồ, thẻ "đang ở nhà" **chờ thiết kế**
  (phiếu `docs/phieu_thiet_ke/2026-11-15-thanh-cong-cu.md`) — chưa có nút trên điện thoại.
- Bản đồ truyền tống mở được từ mọi nơi (R-HANH-6); Về nhà một chạm cưỡi hạc (R-HANH-7) — đứng trong nhà / giảm chuyển động → màn tải;
  đang ở nhà → không đi. 8 biểu cảm (Vẫy tay, Chắp tay, Cúi chào, Vỗ tay, Cười, Nhảy mừng, Suy nghĩ, Ngồi nghỉ) bằng 7 xương tự gắn, draw call +0
  (R-BIEU-1…3). Máy tính: phím T · H · J · B rồi 1–8. Canvas 3D `?dang=bieu-cam&bc=<mã>`. Ảnh: `screens/NhanVat-bieu-cam.png`.

## 2026-11-15.36 — Cây không mọc trên nền lát: dời khỏi lối, bồn đá cho cây trên sân lát (mọi cảnh)

- Loại: cảnh 3D — bố cục + Cần code (đã làm). Phiên code V-20261115-63; người dùng báo cây giữa lối lên Trà lâu, rồi nhờ soát mọi cảnh.
  **Đã duyệt 2026-11-15.**
- 63 cây có gốc trên nền lát → 0. Trấn: tùng cổ thụ 3,2 (30; −7) → (21,5; −15,5) góc cỏ Sân Cổ Thụ; tùng (−19,5; −37) → (−18,5; −39,5);
  tùng Quảng Trường (−12,5; 12) → (−13,5; 11), (12,5; 13) → (13,5; 11); bỏ tùng (−47,5; −21). Yên Vũ Lâu: 2 liễu dời, trúc bờ bắc 10 → 7.
  Tử Cấm Thành: cụm tùng Ngự Hoa Viên lùi khỏi lối z −76, bớt 2 cây.
- Cây cố ý trên **sân lát** có **bồn đá lục giác** (cao 0,3 m, chắn người đi): 3 tùng Quảng Trường, 2 mai Kỳ Văn Uyển, bụi (17; 17,6), cây sân
  Yên Vũ Lâu, mọi cụm Tử Cấm Thành. Trường mới `planter` (cây / cụm), `trees.planter`. `scene:check` báo **lỗi** khi cây trên lối đi, hoặc trên
  sân lát mà không bồn (R-VA-6).
- Nhìn từ trên: trấn 139 / 149,9k; Yên Vũ Lâu 140 / 82,2k; Tử Cấm Thành 127 / 96,8k. Ảnh: `screens/Canh-cay-khoi-loi.png`,
  `screens/Canh-bon-cay-quang-truong.png`.
## 2026-11-15.37 — Bỏ vòng trận ở 6 vùng: chỗ cũ thành sân đá trống làm bãi hạc đáp

- Loại: cảnh 3D — bố cục + Cần code (đã làm). Phiên code V-20261115-65 theo yêu cầu người dùng ("xoá truyền tống trận ở các map ngoài
  Khởi Nguyên Trấn"). **Đã duyệt 2026-11-15.**
- Trúc Lâm, Yên Vũ Lâu, Bồng Lai Đảo, Nhạn Môn Quan, Tử Cấm Thành, Đôn Hoàng Lộ: `teleport.enabled` false — không còn bệ, vòng, cột sáng; đứng
  vào chỗ cũ không mở bản đồ. Chỉ Truyền Tống Đài (trấn) còn vòng trận. Tạm thời từ vùng đi bằng cổng đi bộ (thanh công cụ V-64 sẽ mở bản đồ
  từ mọi nơi).
- Trường mới `stoneYard` (mặc định tắt): sân đá tròn phẳng bán kính 4,7 m (#9a9488 / viền #6f6a62, vẽ đè lối lát) tại tâm vòng cũ — (0; 39)
  bốn vùng, (0; 70) Tử Cấm Thành, (0; 56) Đôn Hoàng Lộ. Chỗ xuất hiện dời vào giữa sân, lệch trái 1,25 m (vd. (−1,25; 39)); hạc đáp
  (1,25; 39). `scene:check`: sân phẳng, không vật đè.
- Bản đồ lớn bỏ mục "Vòng trận" ở cảnh không có vòng; lời Mặc Ông, gợi ý Tạp hoá ở nhà sửa theo. Draw call mỗi vùng giảm 3–4. Luật R-HANH-2/4/5,
  R-BANDO-2/5. `design/l10n/vi.arb` khoá `gardenBagEmptyHint` còn câu cũ "vòng trận ở cổng nhà" — thiết kế cần sửa. Ảnh:
  `screens/Canh-san-da-truc-lam.png`, `screens/Canh-san-da-tu-cam-thanh.png`.

## 2026-11-15.30 — Cây "tán chùm" nhân ra: cây tán, mai / đào, liễu, trúc, hoa cỏ, rau trong vườn

- Loại: cảnh 3D — ngoại hình. Phiên code V-20261115-60 (tiếp V-58 hướng A). **Đã duyệt 2026-11-15.**
- `trees.crown: "chum"` nay áp cho: cây tán (7 múi, 396 / bậc xa 150 tam giác), mai (cành `softLimb` gãy khúc + 36 hoa nón 5 cạnh, 496 / 124),
  đào (640 / 166, chưa bật ở Bồng Lai), liễu (vòm 5 múi + 16 dải thon, gió trong shader, 468 / 164), trúc (ngọn dải lá, 210 / 70); hoa cỏ
  thành chén 5 cánh nghiêng + cuống + lá (12 tam giác), gốc cỏ theo màu đất; rau trong vườn dựng bằng code thay mẫu Kenney, 4 giai đoạn khác
  rõ, "nảy" 0,25 s khi đổi giai đoạn. Bật ở Khởi Nguyên Trấn và Nhà của ta (`nha-ta.json` thêm `trees.crown`). `?look=cu` ép về `cau`.
- Trấn nhìn từ trên 138 / 149,4k (sát trần 150k — thêm vật ở trấn phải bù, vd. bỏ cuống + lá hoa cỏ ≈ −1,2k); nhà 44 / 34,7k. Bench không tụt.
  Không chạm luật. Ảnh: `screens/Canh-vuon-rau-chum.png`, `screens/Canh-lieu-chum.png`, `screens/Canh-mai-chum.png`.
## 2026-11-15.31 — Bục đàn tranh ở Quảng Trường + nhạc công Cầm Nương (chờ model)

- Loại: cảnh 3D — bố cục + Cần code (đã làm). Phiên code V-20261115-61; người dùng chọn: bục nhỏ cạnh mép Quảng Trường, có tiếng đàn to dần
  khi lại gần, không tương tác, chờ model Hunyuan riêng. **Đã duyệt 2026-11-15.**
- Prop mới `buc-dan` (3,4 × 2,6 m, cao 0,4, viền son, bình phong ba tấm, bồ đoàn, đàn cổ tranh 21 dây + nhạn) ở (8,5; 14,3) `rotY` 180 — mép
  nam Quảng Trường, phía đông cổng nam, dưới tán tùng; giữa quảng trường vẫn trống. Gộp vào khối mềm: 0 draw call thêm, +518 tam giác.
- Nhạc công **Cầm Nương** (`cam-nu`) ngồi gảy, quay mặt vào giữa — chỉ hiện khi có `design/models/cam-nu.glb` (phiếu ảnh
  `docs/phieu_thiet_ke/2026-11-15-anh-cam-nu.md`; model ≤ ~5 000 tam giác để trấn không vượt trần). Tiếng đàn tự tổng hợp (Karplus–Strong,
  điệu ngũ cung 30 s, đài phát theo giờ thật): đầy trong 3 m, tắt từ 15 m; có cùng model. Luật R-NPC-9, R-AM-2.
- Ảnh: `screens/Canh-buc-dan-tranh.png`, `screens/Canh-buc-dan-tranh-can.png` (Canvas 3D `?dang=dan-tranh`, người thế tạm).

## 2026-11-15.27 — Cây "tán chùm" (thử A): tùng tầng mây + bụi mềm, LOD 2 bậc

- Loại: cảnh 3D — ngoại hình. Phiên code V-20261114-58 (khảo cứu `docs/tham_khao/thuc-vat-dep-nhe.md`); người dùng chọn hướng A + D, xem thử
  "đẹp hơn, gộp + làm tiếp". **Đã duyệt 2026-11-15.**
- `trees.crown` (mới, `"cau"` mặc định / `"chum"`), `trees.lodDistance` 35 — bật ở Khởi Nguyên Trấn. Tùng tầng mây 13 múi + thân vặn gộp một hình
  (240 → 696 tam giác, bậc xa 192); bụi 4 múi (60 → 256, bậc xa 72); pháp tuyến pha theo tán, màu đỉnh: lõi tối, mép trên ấm. `softCrown`, `softLimb`
  (`khoiMem.ts`), `cayChum.ts`.
- Nhìn từ trên 140 / 149,9k → 138 / 148,2k. Không chạm luật. Ảnh: `screens/Canh-tan-chum-tung.png`.
## 2026-11-15.28 — Nối vùng: cổng đi bộ tới vùng lân cận (6 cặp mới) + đường bộ trên bản đồ

- Loại: cảnh 3D — bố cục. Phiên code V-20261114-59; người dùng duyệt 7 cặp, xem ảnh "duyệt, gộp". **Đã duyệt 2026-11-15.**
- 12 vòng sáng mới ở mép cảnh đúng hướng bản đồ, cuối lối lát, nhãn = tên nơi đến: Trúc Lâm ↔ Yên Vũ Lâu (đông), Trúc Lâm ↔ Nhạn Môn Quan
  (bắc), Nhạn Môn Quan ↔ Đôn Hoàng Lộ (tây, lối cát), Nhạn Môn Quan ↔ Tử Cấm Thành (đông), Yên Vũ Lâu ↔ Tử Cấm Thành (bắc), Yên Vũ Lâu ↔
  Bồng Lai Đảo (bến Vân Độ). Đi bộ qua vòng → màn tải (không hạc), tới ở cổng đối ứng.
- Tử Cấm Thành thêm cổng **Tây Hoa Môn** trên tường tây (z 54, rộng 4). Bồng Lai: vòng ở đầu bến, chưa đặt trên cầu tàu (cần vòng lấy độ
  cao mặt cầu).
- Bản đồ truyền tống: quan đạo / đường mòn / đường cát giữa các vùng. `scene:check` mạnh hơn: thiếu cổng về = lỗi, nhãn khớp `ban-do.json`.
- Nhìn từ trên: Yên Vũ Lâu 123 → 139 draw call (sát nhất), các vùng khác ≤ 134. Luật R-HANH-4, R-BANDO-2. Ảnh:
  `screens/Canh-cong-tay-hoa-mon.png`, `screens/Canh-vong-ben-van-do.png`, `screens/Canh-vong-rung-truc-bac.png`, `screens/BanDo-trang-thai.png`.

## 2026-11-15.25 — Bồn hoa dọc lối khu công viên phía đông; bỏ tùng cạnh nhật quỹ

- Loại: cảnh 3D — bố cục. Phiên code V-20261114-56; người dùng: "tận dụng chậu cây ở nhiều nơi quanh đường đi ở công viên", "bỏ cây tùng
  ở cạnh đồng hồ". **Đã duyệt 2026-11-15.**
- 9 `bon-hoa` scale 1,1: mai / lan (27,5; 0,5) · (32,5; 0,5); cúc / trúc (25,6; −7) · (34,4; −7); cúc / lan (20,9; 7,9) · (25,1; 7,9);
  trúc (25,1; 18,8); mai / lan (36,4; 7,6) · (40,6; 7,6). Bỏ tùng (12,5; −12,5). Code `bonHoa` bớt mặt khuất, hoa khối 8 mặt (cùng dáng).
- Không chạm luật. Nhìn từ trên 140 draw call / 149 863 tam giác. Ảnh: `screens/Canh-bon-hoa-cong-vien.png`.
## 2026-11-15.26 — Vòng sáng đi bộ trấn ↔ Trúc Lâm

- Loại: cảnh 3D — bố cục. Phiên code V-20261114-57; người dùng (ảnh cuối lối đá phía đông): "thêm vòng sáng như về nhà nhưng mà là
  đến rừng trúc". **Đã duyệt 2026-11-15.**
- `scene.json` `portals` + cổng → `rung-truc`, nhãn "Trúc Lâm", vùng (40; 2,8)…(42,4; 5,2) cuối trục đông – tây trong khe hàng trúc; về đứng
  (38,6; 4) nhìn tây. `rung-truc.json` `portals` → `tong-mon`, nhãn "Khởi Nguyên Trấn", vùng (−8,6; 37,8)…(−6,2; 40,2); tới đứng (−5; 38,6).
- Luật: R-HANH-4, R-BANDO-2, R-MAN-2. Trấn nhìn từ trên 145 draw call / 148 453 tam giác. Ảnh: `screens/Canh-vong-truc-lam.png`.

## 2026-11-15.24 — Bỏ 4 bồn hoa quanh nhật quỹ ở Quảng Trường

- Loại: cảnh 3D — bố cục. Người dùng: "loại bỏ 4 chậu cây quanh đồng hồ". Bỏ `props` bồn hoa 梅 / 蘭 / 菊 / 竹 (V-55 vừa dời ra hai góc bắc).
  Không đổi luật; bớt tam giác.

## 2026-11-15.23 — Dời nhật quỹ ra góc đông bắc Quảng Trường, giữa sân thoáng

- Loại: cảnh 3D — bố cục. Phiên code V-20261114-55; người dùng: "di chuyển đồng hồ sang vị trí góc khác để trung tâm thoáng". **Đã duyệt 2026-11-15.**
- Nhật quỹ (0; 0) scale 2,2 → **(10,5; −10,5) scale 1,8** trước tùng góc đông bắc. Bồn hoa: 梅 → (8,1; −12,9), 蘭 → (12,9; −8,1) kẹp nhật quỹ;
  菊 → (−12,9; −8,1), 竹 → (−8,1; −12,9) kẹp tùng tây bắc. Tâm Quảng Trường trống. Góc tây nam chừa cho Tiểu Khất (V-31).
- Không đổi luật; ngân sách không đổi (140 draw call / 149 857 tam giác). Ảnh: `screens/Canh-quang-truong-thoang.png`.

## 2026-11-15.22 — Bản đồ truyền tống vẽ lại theo đúng thế đất; trấn sang góc trái dưới, icon nhỏ

- Loại: bản đồ (bố cục + ngoại hình). Phiên code V-20261114-54; người dùng: "bản đồ chưa đúng địa hình… di chuyển Khởi Nguyên Trấn sang
  góc trái bên dưới và Nhà của tôi nằm ở góc trái dưới của Khởi Nguyên Trấn… icon đại diện cho các vùng đang quá lớn". **Đã duyệt 2026-11-15.**
- Khởi Nguyên Trấn (1000; 680) → **(440; 800)** đỉnh núi Ba Thục, biển mây chân núi; Nhà của ta (1190; 560) r 80 → **(230; 975)** r 95, đảo nổi;
  Trúc Lâm → **(860; 740)** thung lũng đồng bằng Trung Nguyên; Nhạn Môn Quan (930; 235) yên ngựa sống núi; Tử Cấm Thành (1430; 300);
  Đôn Hoàng Lộ (330; 290) sa mạc + núi cát; Yên Vũ Lâu (1400; 790); Bồng Lai Đảo giữ (1880; 610). Miền: Ba Thục = trấn + nhà, Trung Nguyên = Trúc Lâm.
- Biểu tượng × 0,6 → **0,36**, đế 56 × 16, nhãn cách 46; vùng chạm r 105 → 120; ghim dx −62, huy hiệu (46; −46).
- Canvas cần vẽ lại `BanDo-doc`, `BanDo-ngang`, `BanDo-giay`, `TruyenTongDai`, `NhaTa-ban-do`. Ảnh: `screens/BanDo-v54.png`.

## 2026-11-15.20 — Đổi tên 6 vùng lần 2: bộ Hán Việt cổ trang

- Loại: chuỗi + dữ liệu + bản đồ. Phiên code V-20261114-53; người dùng chưa hài lòng bộ từ láy (2026-11-15.18), thảo luận rồi chốt
  "Trúc Lâm · Yên Vũ Lâu · Bồng Lai Đảo · Nhạn Môn Quan · Tử Cấm Thành · Đôn Hoàng Lộ". **Đã chốt 2026-11-15.**
- rung-truc **Trúc Lâm** · giang-nam **Yên Vũ Lâu** · bong-lai **Bồng Lai Đảo** · truong-thanh **Nhạn Môn Quan** · tu-cam-thanh **Tử Cấm Thành** ·
  to-lua **Đôn Hoàng Lộ**. Mã cảnh / cầu nối / tiến độ, Khởi Nguyên Trấn và khu trong trấn giữ.
- `site.name` 6 đặc tả; biển cổng giang-nam `cong-pho`, bong-lai `cong-tien`; `ban-do.json` `ten`; vẽ lại `ban-do-goc.png`,
  `screens/BanDo-trang-thai.png`; `vi.arb`, `hanh_trinh.md`, `screen_specs.md`, `bridge.md`. Giữ "Bồng Lai Các", "Trường Thành" (quan thành).
- Luật: 22 luật chỉ thay tên. Canvas thay chữ theo bảng `docs/testing/gui_thiet_ke_2026-11-15.md`. Ảnh: `screens/BanDo-ten-vung-v53.png`.

## 2026-11-15.19 — Mặc Trì bỏ tường thay hàng trúc / tùng; Kỳ Văn Uyển lát đá xám như Quảng Trường

- Loại: cảnh 3D — bố cục + ngoại hình. Phiên code V-20261114-49; người dùng: "Bỏ tường, thay hàng trúc / tùng"; "gạch ở khu vui chơi tôi
  muốn có màu giống ở Quảng Trường". **Đã duyệt 2026-11-15** (kể cả giảm cỏ).
- Bỏ tường x 42 (z −26,4…25), z 25 (x 17…42), x 17 (z 17…25); `trees.yard` +31 (trúc 1,5 / tùng 1,8 ở x 42,4 và z 25,2; 6 bụi chè ở x 17),
  bỏ tùng (41;−23,2), cụm tùng xa (84;0). Bỏ nền gạch đỏ Kỳ Văn Uyển `#c48f72` → nền lát chung đá xám, bó vỉa giữ.
- Bù ngân sách: `terrain.grass.density` 5 → **2,8** (cỏ thưa hơn cả trấn). Nhìn từ trên 140 draw call / 149 857 tam giác (còn ~140 tam giác tới trần).
- Luật: R-VA-1, R-GIAO-1. Ảnh: `screens/Canh-mac-tri-hang-cay.png`, `screens/Canh-ky-van-uyen-da-xam.png`.

## 2026-11-15.18 — Đổi tên 6 vùng theo kiểu 摩尔庄园

- Loại: chuỗi + dữ liệu + bản đồ. Phiên code V-20261114-50 (kế hoạch `docs/tasks/2026-11-15-doi-ten-vung.md`); người dùng: "đổi tên cho
  các vùng chứ không để chung chung… tham khảo cách đặt tên địa danh của game 摩尔"; chọn kiểu A "danh từ nơi + từ láy". **Đã chốt 2026-11-15.**
- rung-truc **Rừng Trúc Rì Rào** · giang-nam **Phố Nước Lung Linh** · bong-lai **Đảo Mây Bồng Bềnh** · truong-thanh **Ải Gió Lồng Lộng** ·
  tu-cam-thanh **Cung Vàng Rực Rỡ** · to-lua **Đường Cát Leng Keng**. Mã cảnh / cầu nối / tiến độ giữ; Khởi Nguyên Trấn + khu trong trấn giữ.
- `site.name` 6 đặc tả + biển cổng giang-nam / bong-lai; `ban-do.json` `ten`; vẽ lại `ban-do-goc.png`, `screens/BanDo-trang-thai.png`;
  `vi.arb`, `hanh_trinh.md`, `screen_specs.md`. Một nguồn tên: web `placeName(id)`, Flutter `regionNames`; `scene:check` kiểm khớp.
- Luật: 22 luật đổi tên (R-VUNG-*, R-HANH-*, R-HUD-*, R-ON-*, R-MAN-2…). Canvas cần thay chữ ~50 artboard (`docs/testing/gui_thiet_ke_2026-11-15.md`).
- Ảnh: `screens/BanDo-ten-vung-moi.png`.
## 2026-11-15.21 — Nhà của ta: Vườn rau (cây + luật; HUD chờ thiết kế)

- Loại: cảnh 3D bố cục + luồng / luật. Phiên code V-20261114-52 (kế hoạch `docs/tasks/2026-11-15-vuon-trong-trot.md`); người dùng: "ở nhà
  của tôi hãy tạo ra chỗ vườn có thể trồng trọt được, tham khảo 摩尔"; chốt trồng thuần, 6 ô mở dần tới 12, giờ thật, mua hạt ở Tạp hoá,
  bán ở vườn, trần 60 / ngày, cây Kenney CC0, bãi đông, không thông báo. **Đã duyệt 2026-11-15.**
- `garden` (mới, mặc định tắt): rào tre (15; −5)…(22,4; 5), 12 luống (x 16,2 / 18,6 / 21; z ±1,2 / ±3,6), thùng thu mua (14,2; 1,9),
  bục + lối nhánh + khu "Vườn rau". 8 cây: cải ngọt, củ cải, **ngô** (thay đậu xanh), lúa, bí đỏ, hoa cúc, dưa hấu, trà — Kenney Nature Kit
  CC0 (`design/models/thuc-vat/vuon/`). Tạp hoá thêm tab "Hạt giống"; túi khởi đầu 3 hạt cải ngọt.
- Cầu nối mới `getGarden`, `gardenAct`. Luật R-VUON-1…9 (mới) + R-NHA-2/5, R-TIEN-1/4/5/7, R-BANDO-2.
- Chưa có nút trên màn (Gieo / Tưới / Thu / Bán / mở ô) — chờ `/ui-design` phiếu `2026-11-15-vuon-trong-trot`.
- Ảnh: `screens/Canh-vuon-rau.png`, `screens/Canh-vuon-rau-4-dang.png`.

## 2026-11-15.16 — Nhà của ta bỏ cổng đứng riêng

- Loại: cảnh 3D — **bố cục**. Phiên code V-20261114-51; người dùng: "ở nhà của tôi hãy xoá cổng Khởi Nguyên Trấn".
- `nha-ta.json` `gates`: [cong-nha (0; 11,5), biển "Nhà của ta" / "Khởi Nguyên Trấn"] → `[]`. Lối lát chạy liền xuống Bến mây;
  vòng sáng "Khởi Nguyên Trấn" (0; 21) là lối ra duy nhất, không đổi.
- Luật: R-NHA-1, R-NHA-5, R-HANH-2, R-HANH-4, R-HANH-5, R-BANDO-2 (lời). Ảnh: `screens/Canh-nha-ta-ben.png`.

## 2026-11-15.15 — Nhà của ta thành đảo nhỏ trên biển mây (khung rỗng)

- Loại: cảnh 3D — **bố cục**. Phiên code V-20261114-48 (kế hoạch `docs/tasks/2026-11-15-nha-cua-ta-lam-lai.md`, khảo cứu
  `docs/tham_khao/nha-rieng-game.md`); người dùng: "cấu trúc nhà rất xấu, không muốn ra được khỏi phạm vi nhà, chật…"; chọn đảo,
  hai hành lang + lan can thấp, "rỗng, sau này người dùng có đồ rồi mới trang trí thêm giống game 摩尔". **Đã duyệt 2026-11-15.**
- Đảo tâm (0; −2) mép vực bán kính 27; đồi sau có trúc, 2 cụm tùng mép (±20; −10). Nhà chính (0; −8) → **(0; −11)**. Sân trong
  lát x −9,5…9,5, z −15…−1; 2 hành lang (`galleries`) x ±8; lan can gỗ 0,8 m z −1. Bỏ toàn bộ `wallSegments` + cổng trăng vườn;
  cổng đứng riêng (0; 11,5) "Nhà của ta" / "Khởi Nguyên Trấn". **Bến mây** x −3…3, z 13…23, vòng sáng "Khởi Nguyên Trấn"
  (−1,8; 19,5)…(1,8; 22,5) — lối ra duy nhất. Chỗ xuất phát (0; 6,5), đi bộ tới (0; 10) giữ. 12 ô trang trí giữ mã, dời chỗ.
- Luật: R-NHA-5 (mới — phạm vi nhà), R-NHA-1, R-HANH-4, R-BANDO-2. Draw call 48 (nhìn trên) / 38 / 33, ~34k tam giác.
- Ảnh: `screens/Canh-nha-ta-dao.png`, `screens/Canh-nha-ta-san.png`.

## 2026-11-15.13 — Nhà của ta bỏ vòng trận truyền tống

- Loại: cảnh 3D — **bố cục**. Phiên code V-20261114-47; người dùng: "ở nhà hãy loại bỏ truyền tống trận ở nhà".
- `nha-ta.json`: bỏ `teleport` (vòng tâm (−10; −1,5)); `player.start` (−5; 0,5) → **(0; 6,5)** trong cổng nam nhìn nhà chính,
  hạc đáp (2,5; 6,5); chỗ vòng cũ: mai (−11,5; −2,5) + đá Thái Hồ (−9; −0,5). Rời nhà chỉ qua cổng nam về trấn.
- Code: kiểm bãi đáp hạc ở mọi cảnh (kể cả không vòng trận). Luật: R-HANH-2, R-HANH-5, R-NHA-1, R-BANDO-2.
- Sẽ được thay bằng bố cục mới V-48 (đảo trên biển mây).
## 2026-11-15.14 — Nền gọn: mỗi khu một nền liền, bó vỉa lối, gạch đồng màu, không tường cụt

- Loại: cảnh 3D — ngoại hình + bố cục nhỏ. Phiên code V-20261114-44; người dùng: "gạch lộn xộn màu loang lổ… cỏ cũng vậy";
  "những chỗ tường lại bơ vơ". **Đã duyệt 2026-11-15.**
- Kỳ Văn Uyển toàn gạch đỏ (bỏ 4 lối xám + 2 bục lát trùng); bó vỉa đá thấp `buildingStyle.pathEdge` 0,3 × 0,08 `#c9c3b6`
  (mới; `paths[].edge`, `plateaus[].edge`), mặc định không viền; viên gạch đồng màu `ground.variation` 0,18 → 0,05 (mới).
- Sân Cổ Thụ: sân lát 11 × 11 bó vỉa quanh gốc + lối nối trục; bỏ hàng bụi z 0,2. Góc lối kín; trục bắc – nam tới z 51.
- Tường không đầu cụt: x 42 từ z −26,4; (17;17)→(17;25) gập góc về lan can. Lan can góc đông bắc liền trụ.
- Bỏ biển gỗ "Mặc Trì" trùng bia đá, sửa chữ bia. Đèn đá Cổng Trấn x 8,6 → 6,6; mai (40;5,5) → (40,6;8,6).
- Luật: R-VA-1 (ví dụ). 136 draw call / 149 378 tam giác. Ảnh: `screens/Canh-nen-gon-kvu.png`, `screens/Canh-nen-gon-dong.png`.
## 2026-11-15.17 — Đồi Chè: luống chè liền + bướm + sương sớm

- Loại: cảnh 3D — bố cục + ngoại hình. Phiên code V-20261114-46 (khảo cứu `docs/tham_khao/assets-free-thuc-vat.md`); người dùng:
  "cây chè vì sao lại sơ sài… không có hiệu ứng gì cả… tìm các gói assets free"; chọn luống Tiny Treats + bướm + sương. **Đã duyệt 2026-11-15.**
- Bỏ 18 bụi `bui`; thêm `teaRows` (12 luống: bậc 0,9 / 2,7 / 4,5 m, mỗi bậc 2 hàng, lối hai đầu + lối cắt ngang x 17,5…18,7) và
  `teaStyle` (cao 0,85, màu `#1d3b27` / `#2e5735` / `#5e8e2e`, gió `softMaterial`; 20 bướm 6:30–17:00; sương 5–9 giờ) — trường mới,
  mặc định rỗng. Model `design/models/thuc-vat/luong-che.glb` (Tiny Treats – Pretty Park, **CC0**, 90 tam giác) — `npm run model:thuc-vat`.
- Mức đồ hoạ Thấp: không bướm, không sương. Luật: R-VA-1, R-HIEU-1, R-NGAY-6 (mới). Nhìn từ trên 137 → 139 draw call, 149 929 tam giác.
- Ảnh: `screens/Canh-doi-che-12.png`, `screens/Canh-doi-che-7.png`.

## 2026-11-15.12 — Trấn mở: Quảng Trường lan can đá, bỏ tường ngăn khu, trục đông – tây, Sân Cổ Thụ

- Loại: cảnh 3D — **bố cục**. Phiên code V-20261114-42 làm thay `/canh`; người dùng: "cảm giác bất tiện khi di chuyển trong trấn,
  các vùng hỗn loạn nhiều tường" → đề xuất theo nghiên cứu (Lynch: lối / ranh giới / nút / cột mốc; "weenie"; trung tâm – nan hoa),
  bản thử `?bocuc=mo` → người dùng chọn. **Đã duyệt 2026-11-15.**
- Bỏ tường bao Quảng Trường + 4 cổng trăng; cổng nam / bắc thành **bài phường** đứng riêng; **lan can đá** thấp 0,8 m (trụ búp
  sen, `fenceStyle.kind: "da"` — mới, mặc định `"go"`) có khe tây z −10…10, đông z −12…12. Bỏ tường Sân Đông (bắc, ngăn Mặc Trì)
  và mẩu tây Mặc Trì → hàng bụi / hàng tùng; biển cổng trăng → biển gỗ đứng.
- **Trục đông – tây** z 4 rộng 5 m (Kỳ Văn Uyển ↔ Quảng Trường ↔ Mặc Trì); chất nền khu `terrain.floors` (mới): Kỳ Văn Uyển gạch
  vuông đỏ nhạt `#c48f72`, Cổng Trấn đá cũ. Sân Đông → **Sân Cổ Thụ**: bãi cỏ, tùng cổ thụ (30; −7), đèn đá, đá Thái Hồ.
- Lối `pathLook: "san"` gộp một khối, chất nền một khối → nhìn từ trên 152 → **137 draw call** / 149 922 tam giác.
- Luật: R-VA-1, R-VA-3, R-DIEU-4, R-NV-1, R-GIAO-1, R-GIAO-2, R-NPC-4, R-BANDO-2, R-NGAY-4. Biến thể `?bocuc=` giữ cho lần thử sau.
- Ảnh: `screens/Canh-tran-mo-lan-can.png`, `screens/Canh-san-co-thu.png`.

## 2026-11-15.8 — Thiên Bậc rút ngắn: bục Truyền Tống Đài hạ 11 → 5,5 m, dời gần Quảng Trường

- Loại: cảnh 3D — **bố cục**. Phiên code V-20261114-41 làm thay `/canh`; người dùng: "bậc lên đài truyền tống đang quá dài".
  **Đã duyệt 2026-11-15.**
- Bục Truyền Tống Đài x −14…14, z −70…−52, cao 11 m → **x −9…9, z −53…−35, cao 5,5 m**; Thiên Bậc (0; −20)→(0; −53) dài 33 m →
  **(0; −20)→(0; −36) dài 16 m** (dốc ≈ 20°). Vòng trận (0; −61,5) → **(0; −44,5)**; Mặc Ông (6,5; −38,5); đèn đá (±4,6; −37,2);
  ruộng chè mép tây x 8 → 10; khu Thiên Bậc / Truyền Tống Đài / Đồi Chè theo bục mới. Lão Canh quay đầu z −35.
- Luật: R-VA-2, R-HANH-2, R-BANDO-2, R-BANDO-3, R-NPC-7. `scene:check` không lỗi; 152 draw call / 149 142 tam giác (nhìn từ trên).
- Ảnh: `screens/Canh-thien-bac-ngan.png`.
## 2026-11-15.11 — Cuộn Ngồi ôn cầm giữa màn, giấy dài hơn (người dùng đổi 2026-11-14.21)

- Loại: giao diện (cảnh 3D + chữ trên cuộn). Phiên code V-20261114-43; người dùng: "giao diện khi ngồi xuống đang chỉ nhỏ như
  này tôi muốn dài hơn và đang cầm lệch về bên phải". **Đã duyệt 2026-11-15.**
- Cuộn cầm **giữa màn** cả dọc lẫn ngang (bỏ lệch phải màn ngang); giấy 0,26 × 0,25 → **0,26 × 0,35 m** (trục 0,37); màn ngang
  giấy ~84 % chiều cao, màn dọc ~80 % bề ngang. Bố cục dọc 343×462 (mục 70, "Đứng dậy" 53), ngang 250×337 (mục 53, "Đứng dậy" 49).
  Ô gợi ý trải hết bề ngang, xuống dòng / thu chữ, không bị cắt. Hai tay giữ hai trục đối xứng, không che chữ.
- Luật: R-ON-8. Canvas cần vẽ lại `NgoiMat-*` (`docs/testing/gui_thiet_ke_2026-11-15.md`).
- Ảnh: `screens/NgoiMat-cuon-giua-ngang.png`.
## 2026-11-15.10 — Hoạt cảnh cưỡi hạc khi truyền tống (chế độ thử `?hac`)

- Loại: cảnh 3D + luồng. Phiên code V-20261114-40 (kế hoạch `docs/tasks/2026-11-15-cuoi-hac.md`); người dùng: "tôi muốn có hoạt
  cảnh cưỡi hạc hoặc gì đó bay đến vùng đất". **Kế hoạch duyệt 2026-11-15; gộp ở chế độ thử.**
- Hạc trắng đỉnh đỏ dựng khối (`scene/hac.ts`, 3 draw call) đáp đón ở vòng trận → bay biển mây của nơi đến theo giờ ngày / đêm
  (`scene/bayMay.ts`, ≤ 12 draw call) trong lúc cảnh mới dựng theo bước (`buildWorldStepped`) → hạ cạnh chỗ xuất hiện (trấn: cổng
  trấn). Chạm / nút quay lại để bỏ qua; giảm chuyển động → màn tải. Trường đặc tả mới `crane` (mặc định giữ cảnh cũ).
- **Trong app vẫn màn tải cũ** (`CRANE_IN_APP = false`) tới khi có thiết kế màn mây + lớp chữ — phiếu
  `docs/phieu_thiet_ke/2026-11-15-cuoi-hac.md` (chờ thiết kế).
- Luật: R-HANH-2, R-HANH-5 (mới), R-MAN-2.

## 2026-11-15.7 — Cổng Trấn dài thêm, cổng xuống núi cao 8 m, đèn hai bên lối, vòng sáng "Về nhà", bỏ mái cổng nam

- Loại: cảnh 3D — **bố cục**. Phiên code V-20261114-39 làm thay `/canh`; người dùng: "cách bài trí đèn … ngay đường đi,
  cổng đang quá thấp, … mở rộng dài lên 1 chút"; "bỏ mái chính giữa ở quảng trường"; "về nhà … 1 vòng sáng nhỏ trên đó có
  chữ như các game"; "nơi bắt đầu … luôn là từ cổng Khởi Nguyên Trấn". **Đã duyệt 2026-11-15.**
- Cổng xuống núi (0; 41) cao 6,6 → **(0; 51) cao 8**; lối `paths[0]` tới z 47, khu "Cổng Trấn" tới z 51; nền lát + cỏ +
  chiếu nghỉ (−3; 51)…(3; 56); bậc xuống núi (0; 56→77). Đèn đá 4 trên nền lát → **6 đèn (±8,6; 35,5 / 41,5 / 47,5)** trên cỏ.
- Cổng nam Quảng Trường bỏ mái ngói (`walls.gates[].roof: false` — mới, mặc định có mái), giữ khung gỗ + biển.
- Bỏ biển gỗ "Xuống núi · Về nhà" → **vòng sáng nhỏ + chữ nổi** (`portals[].label` — mới): trấn "Về nhà" (0; 54),
  Nhà của ta "Khởi Nguyên Trấn". `web/src/scene/vongCong.ts`, 4 draw call / cổng.
- Chỗ xuất phát `player.start` (0; 36) → **(0; 48)**; `player.arriveAtStart: true` (mới) — về trấn bằng vòng trận cũng đứng ở đây.
- Luật: R-VA-1, R-NPC-1, R-HUD-4, R-HANH-2, R-HANH-4, R-NHA-1, R-BANDO-2. `scene:check` không lỗi; nhìn từ trên 133 draw call.
- Ảnh: `screens/Canh-cong-tran-vong-ve-nha.png`, `screens/Canh-cong-nam-bo-mai.png`.

## 2026-11-15.3 — Tiểu Mặc đứng ngay bên phải bảng nhiệm vụ

- Loại: cảnh 3D — **bố cục**. Phiên code V-20261114-36 làm thay `/canh`; người dùng: "ý tôi Tiểu Mặc phải bên phải ngay
  vị trí nhiệm vụ hằng ngày hiện tại". **Đã duyệt 2026-11-15.**
- `npcs[tieu-mac]` (−7,5; 24) 45° → **(−4,4; 19) 0°** (nhìn nam, cùng hướng bảng): ngay bên phải `props[bang]`
  (−7,5; 18,8, giữ nguyên), cách mép bảng 1,4 m, sát mép tây lối chính; cách cửa Tạp hoá 11,6 m.
- Hai nút gần nhau: "Xem bảng" / "Nói chuyện" cùng trong tầm → chỉ hiện nút của vật gần hơn (cách đều → "Xem bảng").
  Thoại Tiểu Mặc: "cái bảng ngay bên cạnh Tiểu Mặc đây".
- Luật: R-NPC-1, R-NPC-2, R-NV-1, R-NV-3. `scene:check` không lỗi; draw call không đổi.
- Ảnh: `screens/Canh-tieu-mac-canh-bang.png`.
## 2026-11-15.4 — Bản đồ nhỏ hình vuông, to hơn

- Loại: giao diện (HUD). Phiên code V-20261114-37; người dùng: "bản đồ nên là hình vuông và to hơn". **Đã duyệt 2026-11-15.**
- Bản đồ nhỏ tròn 104 / 96 px → **vuông bo góc 12 px, cạnh 148 px (dọc) / 128 px (ngang)**; giữ giấy cổ, viền vàng, vành kính.
  Mặt bằng xoay trong khung cắt vuông; 30 m theo nửa cạnh; dấu "B" và dấu mép nằm trên cạnh vuông; chạm cả khung mở bản đồ lớn.
- Luật: R-BANDO-1, R-BANDO-3, R-DIEU-1. Canvas cần vẽ lại `BanDoVung-HUD-*`, `BanDoVung-nho-trang-thai`, token
  `size.minimap-*` (`docs/testing/gui_thiet_ke_2026-11-15.md`).
- Ảnh: `screens/BanDoVung-nho-vuong-doc.png`.

## 2026-11-15.6 — Truyền Tống Đài lên đầu Thiên Bậc, Trà lâu sang bãi đông cạnh Đồi Chè

- Loại: cảnh 3D — **bố cục**. Phiên code V-20261114-38 làm thay `/canh`; người dùng: "đài truyền tống nên dời lên vị trí của
  trà lâu hiện tại"; Trà lâu "cạnh Đồi Chè (bãi đông)"; sân đài cũ "dùng sau" → khu **Sân Đông**. **Đã duyệt 2026-11-15.**
- `teleport.center` (30; −9) → **(0; −61,5)** đầu Thiên Bậc; bục Thượng Trấn `[-14,-67]` → `[-14,-70]`; khu "Thượng Trấn" →
  "Truyền Tống Đài". Mặc Ông (6,5; −55,5) nhìn 295°; 2 đèn đá → (±4,6; −54,2).
- Phẩm Minh Các (0; −60) 0° → **(37; −36) 270°** nhìn ra Đồi Chè; bục mới `[30,-46.5]→[44,-24]` y 0; lối lát (27,5; −36) →
  (30,4; −36); cờ Trà (30; −44,5).
- Sân đài cũ giữ tường / cổng, để trống: khu "Sân Đông"; biển cổng: đông Quảng Trường "Sân đông", cổng bắc sân "Sân đông" /
  "Trà lâu · Đồi Chè", cổng bắc Quảng Trường "Lên Đài truyền tống". Thoại Tiểu Mặc, tin đồn nhạc theo chỗ mới.
- Luật: R-VA-1/3/4, R-NHAC-2, R-HANH-2, R-BANDO-2/3. `scene:check` không lỗi; 148 draw call / 149 164 tam giác. Canvas 3D bản 58.
- Ảnh: `screens/Canh-dai-dau-thien-bac.png`, `screens/Canh-tra-lau-doi-che.png`.

## 2026-11-15.5 — Tiểu Mặc + bảng nhiệm vụ ra bên phải tiệm Tạp hoá

- Loại: cảnh 3D — **bố cục**. Phiên code V-20261114-35 làm thay `/canh`; người dùng: "vị trí Tiểu Mặc và bảng nên đặt ở bên
  phải của tiệm Tạp hoá". **Đã duyệt 2026-11-15.**
- `npcs[tieu-mac]` (−2,4; 8) 15° → **(−7,5; 24) 45°**; `props[bang "Nhiệm vụ hằng ngày"]` (2,9; 7) → **(−7,5; 18,8)**, quay 0°.
  Phía bắc Tạp hoá (bên phải khi đứng trên lối nhìn vào mặt tiệm), người chơi từ (0; 36) đi lên thấy ngay. Nút "Nói
  chuyện" / "Xem bảng" / "Vào tiệm" cách nhau ≥ 5,2 m. Thoại Tiểu Mặc nhắc bảng cạnh Tạp hoá. Tiểu Khất (chưa vào cảnh)
  sẽ ngồi ở một góc Quảng Trường (người dùng chọn).
- Luật: R-NPC-1, R-NPC-2, R-NV-1, R-NV-3. `scene:check` không lỗi; draw call không đổi.
- Ảnh: `screens/Canh-tieu-mac-tap-hoa.png`.

## 2026-11-14.34 — Tiểu Mặc + bảng nhiệm vụ đón ở cổng nam Quảng Trường

- Loại: cảnh 3D — **bố cục**. Phiên code V-20261114-33 làm thay `/canh`; người dùng nhờ dời Tiểu Mặc và bảng nhiệm vụ để
  vào từ cổng Quảng Trường là thấy và dùng được ngay. **Đã duyệt 2026-11-14.**
- `npcs[tieu-mac]`: (7,6; 13,6) rotY 180 → (−2,4; 8) rotY 15, nhìn về cổng. `props[bang "Nhiệm vụ hằng ngày"]`:
  (5,5; 15,2) rotY 180 → (2,9; 7) rotY 0, mặt nhìn cổng. Hai vật hai bên lối chính, cách nhau 5,4 m — nút "Nói chuyện"
  và "Xem bảng" không chồng nhau. Câu thoại Tiểu Mặc "cổng trăng kia" → "cổng trấn kia".
- Luật: R-NPC-1, R-NPC-2, R-NV-1, R-NV-3. `scene:check` không lỗi; draw call không đổi.
- Ảnh: `screens/Canh-cong-nam-quang-truong.png`.

## 2026-11-14.33 — Đồi Chè + Vườn Bia + 2 cổng trăng (hai bên Thiên Bậc)

- Loại: cảnh 3D — **bố cục** + vật mới. Ai làm: phiên code V-20261114-30 làm thay vai thiết kế (`/canh`), người dùng nhờ
  dựng khu tiện ích hai bên cầu thang lên trà lâu; chọn Đồi Chè + Vườn Bia, bia khắc đoạn thơ có ý nghĩa, mở thêm cổng.
  **Đã duyệt 2026-11-14.**
- Cổng trăng z −22 tâm x 30 rộng 5 (sân Truyền Tống Đài → bãi đông, biển trong "Đồi Chè" / ngoài "Đài truyền tống");
  cổng trăng z −32 tâm x −33 rộng 5 (cổng hậu Tàng Thư Các → Vườn Bia, biển trong "Vườn Bia" / ngoài "Thư viện").
- Đồi Chè: 3 bậc đất y 0,9 / 2,7 / 4,5 (x 8…26,6, z −36,5…−49), bậc đá phụ (27,5; −36,5)→(27,5; −46,8), 18 bụi chè,
  đèn đá, biển gỗ. Vườn Bia: bục phẳng x −48…−18, z −49…−35; rùa đội bia (−33; −43) + 8 bia — mỗi bia một câu học tập
  (Luận Ngữ, Đạo Đức Kinh, Hàn Dũ, Nhan Chân Khanh, Trường ca hành, Vương Chi Hoán) chữ Hán + pinyin + nghĩa Việt, mặt sau
  phiên âm Hán Việt (nội dung học — R-HUD-4). 5 lối lát, 2 khu mới. Rừng tùng (0; −62) 12 → 7 cây (bù ngân sách).
- Vật mới `bia` / `bia-rua` (`vat_bia.ts`, từ mẫu Catalog). Luật: R-VA-1, R-BANDO-2. `scene:check` không lỗi.
  Nhìn từ trên 131 → 143 draw call, 146 790 → 149 822 tam giác (còn dư < 200 tới trần 150k).
- Ảnh: `screens/Canh-vuon-bia.png`, `screens/Canh-doi-che.png`. Canvas 3D bản 57.
## 2026-11-14.32 — Cổng đầu lối xuống núi hạ còn 6,6 m, biển "Khởi Nguyên Trấn"

- Loại: cảnh 3D — **ngoại hình** (cổng) + chữ biển. Ai làm: phiên code V-20261114-32 làm thay vai thiết kế (`/canh`).
  Người dùng: "cổng xuống núi đang quá cao và tên biển nên là khởi nguyên trấn". **Đã duyệt 2026-11-14 (theo yêu cầu
  trực tiếp).**
- `gates[cong-xuong-nui]`: thêm **`height: 6.6`** (trường mới — cổng cỡ người, không nhân `buildingStyle.heightScale`
  1,6). Nóc mái giữa ~14,6 m (xà thấp 9,9 m) → **6,6 m** (ngang Tạp hoá ~6 m); lòng cổng 5 × **3,5 m** (cao hơn nhân
  vật và camera góc gần ~2,5 m); gian bên 3,5 → **2 m** (bề ngang tổng 15,3 → 12,3 m, mái không bè); mái giữa 1,1 m,
  mái bên thấp hơn xà giữa. Vị trí (0; 41), quay 180°, rộng 5, mái #3b3f44, bốn trụ va chạm giữ nguyên chỗ lối.
- Biển: `title` "Xuống núi" → **"Khởi Nguyên Trấn"** (mặt nhìn về trấn); thêm **`backTitle` "Khởi Nguyên Trấn"** (mặt
  nhìn xuống bậc — người đi từ nhà lên thấy tên trấn; trước đây mặt này không có biển). Biển gỗ cạnh lối giữ "Xuống
  núi · Về nhà". Không chữ Hán (R-HUD-4).
- Cổng khác (không `height`, không `backTitle`) dựng như cũ. Portal sang Nhà của ta không đổi.
- Luật: R-NHA-1, R-HUD-4 sửa ví dụ (cổng "Xuống núi" → biển "Khởi Nguyên Trấn") — Xác nhận `chờ`, chưa đồng bộ online.
  `scene:check` không lỗi.
- Code: `scene/gate.ts` `gateLayout` (bố cục dọc, test `gate.test.ts`), `spec.ts` `GateSpec.height` / `backTitle`,
  `specCheck.ts` (height 6–12 m).
- Ảnh trước / sau (trong phiên, không đăng Canvas 3D): góc ảnh người dùng `?nv=0,30&cam=0,4.2,25&tam=0,40`, góc xa
  `?nv=0,31&cam=0,7,18&tam=0,38`, mặt sau từ bậc `?nv=0,44&cam=0,-1.5,50&tam=0,41`.
- File: `scene/scene.json`.

## 2026-11-14.29 — Quây tường Truyền Tống Đài, dời đài + cổng lên bắc, cổng trăng mới vào sân Mặc Trì

- Loại: cảnh 3D — **bố cục**. Ai làm: phiên code V-20261114-26 làm thay vai thiết kế (`/canh`). Người dùng: "khu truyền
  tống vẫn chưa quây tường … dịch truyền tống vừa cửa của nó sang trái, bên cạnh mở thêm 1 cửa, suy nghĩ xem cửa đó nên
  đến đâu". **Đã duyệt 2026-11-14** (giữ Mặc Trì; biển / chữ trang trí chỉ tiếng Việt).
- `walls.gates` tường đông Quảng Trường (x 17): cổng trăng "Đài truyền tống" tâm z 0 → **−9** (lối z −11,3 … −6,7); cổng
  trăng mới tâm **z 8** rộng 6,4 (lối z 5,7 … 10,3), biển tây (phía Quảng Trường) "Mặc Trì", đông "Quảng trường".
- `wallSegments` thêm: sân Truyền Tống Đài x 17 … 42, z −22 … 3 ((17;−22)→(17;−17), (17;−22)→(42;−22), (42;−22)→(42;25),
  tường ngăn (17;3)→(42;3)); sân Mặc Trì x 17 … 42, z 3 … 25 ((17;17)→(17;25), (17;25)→(42;25)). Mỗi sân chỉ thông ra
  Quảng Trường.
- `teleport.center` (30; 0) → **(30; −9)** (về trấn đứng (21,8; −9)); NPC `su-phu` (21,5; −4,5) → (21,5; −13,5); 2 đèn đá
  (20; −12,6), (20; −5,4).
- Sân mới **Mặc Trì** (ao luyện chữ, điển Vương Hy Chi): ao 10 × 6 tâm (31; 15) + ngỗng; đình `mac-tri-dinh` (38,5; 15)
  4 × 4 quay 270°; đá khắc "Mặc Trì" (25; 15) quay 270°; 2 bồ đoàn (28,5 / 33,5; 19,4) nhìn ao; liễu (25,2; 10,8),
  (37,5; 20); mai (20; 22,5), (40; 5,5); 2 đèn đá (20; 5,4), (20; 10,6); lối lát z 8 (cổng → đình), x 23 và z 21 vòng ao.
  `site.areas`: Truyền Tống Đài [17,−22]→[42,3]; thêm "Mặc Trì" [17,3]→[42,25] (không chữ Hán).
- `terrain.plateaus`: bục lát [17,−10]→[41,10] → [16,−23]→[43,4]; thêm bục cỏ [16,2]→[43,26]. Cây (12,5; 10) → (12,5; 13)
  (khỏi chắn cổng mới). `terrain.size` 300 → 272 (bỏ lưới ngoài mép vực dưới biển mây — bù tam giác, hình không đổi).
- Luật: R-VA-1, R-HANH-2, R-BANDO-2, R-BANDO-3 sửa ví dụ toạ độ — Xác nhận `chờ`. `scene:check` không lỗi. Góc trên cố
  định (0,270,0): 128 draw call / 148 336 tam giác → 132 / 146 278.
- Phương án khác (chưa làm): lối sang Hậu Sơn; Dược Viên; Mặc Trì "có ích" (bồ đoàn ngồi ôn, nước màu mực — **cần code**).
- Canvas 3D: bản 56 (trước khi bỏ chữ Hán — chưa đăng lại). Ảnh: `screens/Canh-truyen-tong-quay.png` (góc ảnh người dùng
  `?nv=10,0&cam=3,3.6,1&tam=30,0`), `screens/Canh-mac-tri.png` (`?nv=23,8&cam=19,7,4&tam=33,16`).
- File: `scene/scene.json`, ảnh trên.
## 2026-11-14.31 — Xoay cách bày Kỳ Văn Uyển 90°: bàn dài chạy bắc – nam

- Loại: cảnh 3D — **bố cục**. Ai làm: phiên code V-20261114-29 làm thay vai thiết kế (`/canh`). Người dùng: "trình bày
  hãy xoay hướng 90 độ khu vui chơi" (ảnh đứng gần cổng trăng x −17, z 4 nhìn vào sân). **Đã duyệt 2026-11-14.**
- Xoay theo chiều kim đồng hồ nhìn từ trên (bắc → đông) quanh tâm cụm bàn (−34; 7,5). `gameTables[].rotY` 0 → **270**:
  bàn cờ (−34; 4) → **(−30,5; 7,5)** (phía đông, gần cổng trăng), bàn Đấu chữ (−34; 11) → **(−37,5; 7,5)**; 3 chỗ mỗi bàn
  ở z 5 / 7,5 / 10, ghế tây (nhìn đông) + ghế đông (nhìn tây); lối giữa hai bàn 4,2 m, thẳng lối lát x −33 từ phía bắc.
- Biển trò: "Cờ caro" (−29,5; 4) → **(−30,5; 2,6)** (đầu bắc bàn cờ), "Đấu chữ" (−29,5; 11) → **(−37,5; 12,4)** (đầu nam
  bàn Đấu chữ) — vẫn `rotY` 90 nhìn về cổng, đặt so le để từ cổng không che nhau.
- `lanternStrings`: 4 dây đông – tây (x −45,2 → −22,8 ở z 0,5 / 5 / 9,5 / 14) → **bắc – nam** z −0,5 → 15,5 ở x −40,75 /
  −36,25 / −31,75 / −27,25 (ngắn hơn: sân hẹp chiều nam – bắc, tường nam z 17).
- `props` đèn đá (−37; −3,5), (−29; −3,5) → **(−23; 0,5), (−23; 7,5)** hai bên lối cổng trăng. `trees.yard` mai
  (−43,5; 13,5), (−24,5; 13,5) → **(−45; 1,5), (−45; 13,5)** làm nền phía tây.
- Code: không trường mới (`rotY` bàn đã có — camera bàn, thẻ bộ thủ, tay đặt quân, vật cản theo góc bàn); `tableSlots`
  gói hướng ghế về [0; 2π).
- Luật: R-GIAO-1, R-GIAO-2, R-NGOI-1, R-BANDO-1, R-BANDO-2 sửa mô tả / ví dụ toạ độ — Xác nhận `chờ`. `scene:check` không
  lỗi. Góc trên (`?view=tren`, sau khi gộp .29 / .30): 131 draw call / 146 118 tam giác (xoay không đổi draw call; trước
  gộp 136 / 150 424 → 136 / 149 744).
- Ảnh: `screens/Canh-ky-van-cong.png` (góc ảnh người dùng `?nv=-19.5,4&cam=-19,3.2,4&tam=-34,7.5`),
  `screens/Canh-ky-van-tren.png` (`?cam=-34,38,8.5&tam=-34,7.5`). Canvas 3D chưa đăng lại.
- File: `scene/scene.json`, ảnh trên.
## 2026-11-14.30 — Biển, tên nơi, chữ trang trí chỉ tiếng Việt (luật mới R-HUD-4)

- Loại: cảnh 3D (chuỗi) + giao diện + luồng/luật. Ai làm: phiên code V-20261114-28 làm thay vai thiết kế (`/canh`,
  `/ui-design`). Người dùng: "bắt đầu từ nay các bảng hay tên trong game không được có tiếng Trung, ví dụ bảng '歸家 ·
  Xuống núi · Về nhà' chỉ nên có tiếng Việt" — áp cho biển, tên nơi / khu, vòng trận, câu đối / ấn son / chữ trang trí.
  **Đã duyệt 2026-11-14 theo luật mới của người dùng.** Chữ Hán chỉ còn ở nội dung học (thẻ bộ thủ, màn ôn, Đấu chữ, sổ
  từ HSK, mặt sau đồng xu khắc bộ vừa học).
- `scene/scene.json`: biển gỗ `歸家|Xuống núi · Về nhà` → "Xuống núi · Về nhà"; cổng đá bỏ `hanTitle` 下山 (biển
  "Xuống núi"); cổng trăng (tay, at 4) "Khu vui chơi · 棋文苑" → **"Khu vui chơi"**; cổng trăng (tay, at −6) "Sân chơi ·
  Thư viện" → **"Thư viện"** (người dùng: khu vui chơi đã có cổng riêng); cờ Tạp hoá `sign` 雜 → "Tạp hoá" (cờ dọc
  "TẠP HOÁ"). `site.han`, `areas[].han` giữ làm dữ liệu, **không hiển thị** ở đâu nữa.
- Cảnh vùng: `nha-ta.json` bỏ `teleport.text` 我家; `giang-nam.json` bỏ `hanTitle` 江南, cờ 筆 / 綢 → "Bút" / "Lụa",
  biển cổng 小園 → "Tiểu Viên"; `bong-lai.json` bỏ `hanTitle` 蓬萊; `rung-truc.json` cờ 竹 → "Trúc", đá khắc 曲水流觴 →
  "Khúc thuỷ lưu thương", 望竹 → "Vọng Trúc"; `to-lua.json` cổng 陽關 → "Dương Quan", đá thơ → "Ra Dương Quan rồi,
  vắng cố nhân", cờ 驛 / 市 → "Trạm" / "Chợ", bảng 市估 → "Giá chợ"; `truong-thanh.json` cổng 長城 → "Trường Thành",
  tường thơ → "Hoàng Hà xa tít giữa mây trắng" / "Chẳng để ngựa Hồ vượt Âm Sơn", cờ 帥 / 長 / 城 → "Soái" / "Trường" /
  "Thành"; `tu-cam-thanh.json` biển cổng 午門 / 坤寧門 / 太和門 / 文華門 / 武英門 → "Ngọ Môn" / "Khôn Ninh Môn" / "Thái Hoà
  Môn" / "Văn Hoa Môn" / "Võ Anh Môn", cờ 紫 / 禁 → "Tử" / "Cấm", bảng 金榜 → "Bảng vàng". `text` của bồn hoa (梅 蘭 菊
  竹) và pháp bảo (葫 扇 …) giữ — chỉ là mã chọn hình, không vẽ chữ.
- Vòng trận: phù hiệu 起源 / 我家 → **hoa văn 8 cánh** (vòng ngoài + vòng trong + 8 cánh nhọn + tâm tròn);
  `teleport.text` mặc định rỗng, có thì tên Việt ≤ 14 ký tự. Nhật quỹ: 12 giờ 子丑寅… → Tý, Sửu, Dần, Mão, Thìn, Tỵ, Ngọ,
  Mùi, Thân, Dậu, Tuất, Hợi. Tranh chữ (đồ trang trí) 書 → "Học".
- Giao diện (HUD web + màn Flutter): màn tải bỏ dòng chữ Hán lớn (chỉ tên Việt); thẻ bản đồ "蓬萊 Bồng Lai — sắp mở" →
  "Bồng Lai — sắp mở"; bảng nhiệm vụ tiêu đề 日課榜 → "Nhiệm vụ hằng ngày" (Lora 28 `jade`), triện 畢 → "Xong · hôm
  nay"; nhãn nút "Nhiệm vụ hằng ngày 日課榜", "Tạp hoá 雜貨" → bỏ chữ Hán; Tạp hoá bỏ ấn son 雜貨, bỏ chữ Hán góc thẻ
  vật và giá chữ Hán ("一百六十文"); Trang trí bỏ chữ Hán góc thẻ và 園 / 院 / 房 ở đầu bảng; danh mục sách 藏書閣 →
  "Tàng Thư Các" (Lora 24); cuộn Ngồi ôn ấn son 溫故 → "Ôn"; đồng xu mặt trước bỏ 文 錢 (trơn); kênh chung bỏ 傳音; bảng
  cách chơi / Khu tự học bỏ 五子棋 / 鬥字 / 自習 / 典書. Cầu nối `openShop` bỏ `han`, `priceHan` (`docs/bridge.md`).
- Giữ (nội dung học): thẻ bộ thủ, màn ôn, Đấu chữ (bộ thủ + nghĩa, thẻ 木 minh hoạ trong bảng cách chơi), sổ từ HSK
  (bìa số cấp 一…六, "简体"), bài học `zones/`, mặt sau xu khắc bộ vừa học, câu thoại dạy chữ.
- Tài liệu: `docs/screen_specs.md`, `docs/components.md` thêm ghi chú R-HUD-4 ở đầu (ghi đè chữ Hán trang trí trong các
  mục cũ — 日課榜, 畢, 藏書閣, 雜貨, 溫故, 文錢, 傳音, 自習, 典書, 五子棋 / 鬥字, 我家, 園; chưa sửa từng dòng); `l10n/vi.arb`
  bỏ `siteHan`, `areaHan*`, sửa mô tả `siteName`, `chatChannel`, `reviewScrollSeal`, `shopName`, `homeName`,
  `studyGuideTitle`; `scene/phong_cach.md` (không dùng `hanTitle`), `scene/hanh_trinh.md` (phù hiệu hoa văn).
- Luật: thêm **R-HUD-4**; sửa ví dụ R-VA-5, R-NPC-3/4/5, R-HANH-2, R-GIAO-1, R-CO-1, R-NHA-1, R-NHA-4, R-TIEN-1/4/6,
  R-BANDO-3 (dấu "B" thay 北), R-MAN-2 — Xác nhận `chờ`, chưa đồng bộ online. `scene:check` bắt chữ Hán ở chỗ hiển thị.
  `scene:check`: 8 cảnh **Không có lỗi**.
- Ảnh: chụp so trước / sau (biển gỗ, cổng Xuống núi, vòng trận, Tạp hoá, cổng trăng, nhật quỹ, màn tải) trong phiên —
  không đăng Canvas 3D.
- File: `scene/scene.json`, `scene/{nha-ta,giang-nam,bong-lai,rung-truc,to-lua,truong-thanh,tu-cam-thanh}.json`,
  `scene/phong_cach.md`, `scene/hanh_trinh.md`, `docs/screen_specs.md`, `docs/components.md`, `l10n/vi.arb`.

## 2026-11-14.28 — Biển cổng trăng mới phía Quảng Trường: "Khu vui chơi"

- Loại: cảnh 3D — chuỗi. Người dùng: "tên biển nên đổi thành khu vui chơi hay gì đó". `walls.gates` (tay, at 4) `signs.dong`
  "Kỳ Văn Uyển · 棋文苑" → **"Khu vui chơi · 棋文苑"**. **Đã duyệt 2026-11-14.** Luật: không đổi. File: `scene/scene.json`.

## 2026-11-14.27 — Cổng trăng thứ hai trên tường tây Quảng Trường, ngang bàn chơi (sửa .24 đặt nhầm tường)

- Loại: cảnh 3D — **bố cục**. Ai làm: phiên code V-20261114-24 (làm lại) làm thay vai thiết kế (`/canh`). Người dùng gửi
  ảnh mới: đứng trong Quảng Trường nhìn về tây — chỗ muốn mở cổng là khúc tường có hai ô cửa sổ bên trái (phía nam) cổng
  trăng cũ. **Sửa 2026-11-14.24 đặt nhầm tường** (cổng ở tường ngoài x −51). **Đã duyệt 2026-11-14** (người dùng chọn chỗ
  trong ảnh, cổng trăng, bỏ cổng nhầm).
- `scene.json`: bỏ `wallSegments[1].gate` (cổng trăng x −51 tâm z −26,5) và lối lát (−51,5; −26,5) → (−59; −26,5) — tường
  ngoài x −51 kín như trước .24. `walls.gates` thêm cổng `tay` tâm z 4 (giữa hai ô cửa sổ, ngang bàn cờ z 4), rộng 6,4,
  cổng trăng như cổng tây cũ (lối 4,6 m, z 1,7 … 6,3); biển đông (phía Quảng Trường) "Kỳ Văn Uyển · 棋文苑", tây (phía sân
  chơi) "Quảng trường". Hai ô cửa sổ khúc đó tự nhường chỗ cho khe cổng (khúc −2,8 … 0,8 giữa hai cổng không còn cửa sổ;
  khúc 7,2 … 17,25 còn một ô ở z ≈ 12,2). Sân Kỳ Văn Uyển đã lát kín → không thêm `paths`.
- Sau tường (x −18 … −22): trống. Gần nhất: cột dây đèn lồng (−22,8; 5) (cách lối 5,8 m vào trong, đi thẳng z 4 lách qua
  được), biển "Cờ caro" (−29,5; 4) — nhìn qua cổng thấy ngay; ghế bàn cờ gần nhất x −31,5 (cách cổng > 14 m, ngoài tầm
  "Vào bàn" 1,5 m); mai (−24,5; 13,5), đèn đá (−29; −3,5) không chạm. Không NPC.
- Luật: R-VA-1 (bỏ ví dụ cổng x −51; thêm ví dụ cổng mới), R-GIAO-1 (lối vào thứ hai) — Xác nhận `chờ`. `scene:check`
  không lỗi. Draw call nhìn trên 137 → 136 (tam giác 150 456 → 150 424); góc ảnh người dùng 58 → 57.
- Canvas 3D: bản 55 ("main + V-24 sửa cổng"). Góc ảnh người dùng `?nv=-6,3&cam=1,3.5,3&tam=-17,3`; từ sân chơi
  `?nv=-24,6&cam=-30,3.5,7&tam=-17,4`.
- Ảnh: `screens/Canh-cong-ky-van.png` (chụp lại, góc ảnh người dùng).
- File: `scene/scene.json`, ảnh trên.

## 2026-11-14.26 — Khởi Nguyên Trấn: màu về như cũ, giữ hiệu ứng mềm

- Loại: cảnh 3D — **ngoại hình**. Ai làm: phiên code V-20261114-25 làm thay vai thiết kế (`/canh`). Người dùng: "đổi màu
  sắc về như cũ", chọn **chỉ màu, giữ hiệu ứng mới**. **Đã duyệt 2026-11-14** (ảnh so 3 cột cũ | Xuân ấm | mới, 5 góc).
- `scene.json` (Khởi Nguyên Trấn):
  - 53 mã màu về giá trị trước 2026-11-14.23: trời (`#5D86B5` · `#A8C0D6` · `#F0D9B0`), sương `#C3CBD4`, đèn (trời `#DFE8FF`,
    đất `#6B5A48`, nắng `#FFE2B8`), nền đá `#727A7E`, tường `#E8E1D2` + đỉnh `#4F5A63`, cả `buildingStyle`, mái 3 nhà, cây,
    mây, đất / cỏ / đá, 3 lớp núi xa, biển mây. `fog` 70–280 → 60–260; `light.hemiIntensity` 1,1 → 0,8, `sunIntensity`
    0,8 → 0,95. Màu vật mới của .25 (cổng 下山, biển gỗ) giữ nguyên.
  - Trường mới: `look.colorPipeline: "cu"` (đường màu cũ — ColorManagement tắt như trước, cùng mã hex ra đúng màu ảnh cũ;
    mặc định `"chuan"`), `look.skyBands {mid 0,03; top 0,25}` (vòm trời: màu đỉnh tới sớm, gần nền gradient cũ khi nhìn
    ngang; mặc định 0,3 / 1), `look.vignetteColor #2E3640` (mặc định `#3C2834` như trước).
  - Màu hiệu ứng hợp tông cũ: `look.aoTint #6B5A70 → #5E626A`, `glowSize 0,35 → 0,15`, `mist.color #F1E6D6 → #F4F1EA`,
    `water.shallow / deep → #6A9AAE / #3D6E86`, `vignette 0,35 → 0,25`. Giữ: bụng mây, hoa, quầng đèn, bọt nước.
  - Giữ mọi hiệu ứng: vật liệu mềm, bóng nướng, cỏ hoa gió, nước nông–sâu + gợn + bọt, cây tán tròn, mây phồng, vòm trời,
    quầng đèn, vignette, gộp khối. Bảng A Xuân ấm thôi dùng cho trấn (`phong_cach.md`).
- Đo so ảnh "trước" (chênh TB 0–255, 600 × 400): Quảng Trường 12 (Xuân ấm 46), Cổng Trấn 19 (43), Thiên Bậc 15 (31), Hậu
  Sơn 15 (27), trên xuống 19 (36); phần còn lại chủ yếu là hiệu ứng (vignette, tán tròn, đất mượt).
- Luật: không chạm. `scene:check`: 8 cảnh "Không có lỗi". Draw call / tam giác không đổi vì màu (cùng cách đo trước khi
  rebase .25: góc chơi 68 / 89k, trên 136 / 149k); sau rebase .25: góc chơi `?nv=0,6` 68 / 90,3k, trên 137 / 150,5k, cả sân
  87 / 127,1k.
- Cần code: `look.colorPipeline`, `look.skyBands`, `look.vignetteColor` — làm trong cùng việc.
- Canvas 3D: https://claude.ai/artifact/TyJxrgsBcj5ryHakv7c1so (bản 54, main + V-25 màu cũ).
- Ảnh: `screens/Canh-mem-{tren,quang-truong,cong-tran,thien-bac,hau-son}.png` (chụp lại; Cổng Trấn góc chuẩn nay nhìn qua
  cột cổng 下山 của .25).

## 2026-11-14.25 — Lối xuống núi: cuối lối Cổng Trấn thay ngõ về nhà

- Loại: cảnh 3D — **bố cục** + **ngoại hình**. Ai làm: phiên code V-20261114-23 làm thay vai thiết kế (`/canh`), người dùng:
  "rời vị trí về nhà sang hướng cuối con đường… không phải 1 ngôi nhà mà là 1 cái gì đó gợi xuống núi". **Đã duyệt
  2026-11-14** (giữ cổng như hiện tại, giữ 2 đôi đèn, biển mây phía nam).
- `scene.json` (Khởi Nguyên Trấn):
  - Bỏ (của .20): `paths` ngõ (−4; 36) → (−19; 36); 4 `wallSegments` khoảnh (−25 … −19) × (32,5 … 39,5) + cổng "Nhà của ta
    我家"; `trees.groves` tùng (−22; 36); `site.areas` Cổng Trấn `from` [−26, 17] → [−15, 17].
  - Thêm: `gates` "cong-xuong-nui" (bài phường 3 gian) tại (0; 41) quay 180°, lòng 5 m, biển 下山, mái #3b3f44; `props`
    đèn đá (±4,6; 39,4) (đôi thứ hai, đôi cũ (±4,5; 27,5) giữ), biển gỗ `bien-go` (3,4; 37,6) quay 180°
    "歸家 · Xuống núi · Về nhà"; `terrain.stairs` (0; 41) → (0; 62) rộng 3,6 (dốc 25°); `terrain.plateaus` thung mây y −10
    (−24 … 24 × 56 … 80) + (−44 … 44 × 80 … 150), blend 7,5 — dưới biển mây (−8), bậc đổ xuống mây.
  - Đổi: `paths` lối chính (0; 17) → (0; 40) thành → (0; 37) (đầu tròn của lối không đè đầu bậc — nếu không bậc đầu dốc 38°,
    kẹt); `terrain.peaks` bỏ 5 đỉnh phía nam (−9,4; 77,9), (18,4; 77,5), (−0,2; 85,3), (13; 91,3), (−18,7; 89) để thấy biển
    mây; `groves` tùng (0; 84) w 110 tách thành (−50; 80) + (50; 76), 20 × 24, mỗi cụm 3.
  - `portals` → `nha-ta`: vùng chạm (−1,8; 43,2) … (1,8; 47) (xuống ~5 bậc), chỗ tới (0; 38,4) quay 180° (giữa đôi đèn mới,
    nhìn về trấn). `nha-ta.json` không đổi.
- Luật bị chạm: R-NHA-1 (lối xuống núi thay ngõ + cổng gỗ), R-HANH-4 (ví dụ), R-BANDO-2 (ví dụ (0; 45)) — đã sửa sổ trong
  cùng việc (chờ đồng bộ).
- `scene:check`: cả 8 cảnh "Không có lỗi". Draw call (headless 900×600, sau V-17): nhìn từ trên 127, góc chơi (0; 30) 52;
  trước khi rebase đo cùng cách: trên 148 → 147, góc chơi 68 → 69.
- Cần code: kiểu vật `bien-go` (biển gỗ chỉ đường hai mặt, `text` "Hán|Việt") — làm trong cùng việc.
- Canvas 3D: https://claude.ai/artifact/TyJxrgsBcj5ryHakv7c1so (bản 53, main + V-23) — `?nv=0,21&cam=0,3.4,16.5&tam=0,34`,
  `?nv=0,43&cam=0,5.5,37&tam=0,60`.
- Ảnh: `screens/Canh-loi-xuong-nui.png`, `screens/Canh-loi-xuong-nui-dau-bac.png`.
- File: `scene/scene.json`, hai ảnh trên.

## 2026-11-14.24 — Cổng trăng riêng trên tường tây khu vui chơi

- Loại: cảnh 3D — **bố cục**. Ai làm: phiên code V-20261114-24 làm thay vai thiết kế (`/canh`), người dùng: "ở chỗ tường
  ở khu vui chơi hãy mở riêng 1 cổng". **Đã duyệt 2026-11-14** (đúng chỗ trong ảnh, giữ chữ biển tạm).
- `scene.json` `wallSegments[1]` (tường tây x −51, z −32 … 17) thêm `gate`: cổng trăng tâm z −26,5, rộng 6,4, lối 4,6 m;
  biển tây "Sân chơi · Thư viện" / đông "Ra sườn núi". `paths` thêm (−51,5; −26,5) → (−59; −26,5) rộng 3,6. Cổng ra dải
  đất ngoài tường tây, nối vòng xuống Cổng Trấn.
- Luật: R-VA-1 (thêm ví dụ cổng mới), R-GIAO-1 (thêm lối vào). `scene:check` không lỗi. Draw call nhìn trên +2.
- Ảnh: `screens/Canh-cong-ky-van.png` (`?nv=-47,-25&cam=-42.5,4.2,-24.5&tam=-51,-26`).
- File: `scene/scene.json`.

## 2026-11-14.23 — Khởi Nguyên Trấn kiểu hoạt hình mềm, màu ấm (bảng màu A Xuân ấm)

- Loại: cảnh 3D — **ngoại hình** (không dời gì). Ai làm: phiên code V-20261114-17 làm thay vai thiết kế (`/canh`), người dùng:
  "giao diện bối cảnh ở các map đang rất xấu, nhiều game cùng thể loại làm rất đẹp mà không lag". **Đã duyệt 2026-11-14**
  (hướng hoạt hình mềm, bảng màu A, đường màu đúng chuẩn + vật liệu mềm, nhà giữ chỗ thay hình 3A, vignette + quầng đèn 4B).
- `scene.json`: trường mới `look` (`style: "mem"` + wrap / bóng / quầng nắng / mây / sương núi / hoa / gió / nước / quầng đèn /
  vignette); trời, sương, đèn, núi xa, biển mây, mây, cây, màu nhà, ngói, đất, cỏ (mật độ 1,5 → 5) theo bảng A — bảng đủ ở
  `scene/phong_cach.md` mục "Xuân ấm". Map khác không có `look` → giữ y nguyên.
- Bài trí: `scene/bai_tri/khoi-nguyen-tran.md` (mục đích từng nhà / vật — gộp V-07; không bỏ, không dời).
- Luật bị chạm: **R-HIEU-1** (mức Thấp: cỏ hoa thưa một nửa, nước không gợn, không sương chân núi, không vignette) — đã sửa sổ,
  chờ đồng bộ online. Va chạm, toạ độ nhà không đổi (R-VA-*).
- `scene:check`: 9 cảnh "Không có lỗi". Draw call / tam giác (Canvas 3D): góc chơi `?nv=0,6` 69 / 64,9k → **52 / 78,9k**;
  trên xuống 155 / 140,1k → **136 / 149,2k** (≤ 150 / ≤ 150k). Bench máy yếu giả lập chậm ~20–30 % — đo Android chờ người dùng.
- Cần code: không (code làm trong cùng việc — `docs/tasks/2026-11-14-canh-dep.md`, decisions/0005). Còn GĐ 2: khối vát + mái
  cong mẫu Catalog, các map khác.
- Canvas 3D: https://claude.ai/artifact/TyJxrgsBcj5ryHakv7c1so (bản 51; `&look=cu` xem đường dựng cũ).
- Ảnh: `screens/Canh-mem-{tren,quang-truong,cong-tran,thien-bac,hau-son}.png`; trước | sau: `docs/tasks/anh/2026-11-14-canh-dep-truoc-sau-*.jpg`.
- File: `scene/scene.json`, `scene/phong_cach.md`, `scene/bai_tri/khoi-nguyen-tran.md`, 5 ảnh trên.

## 2026-11-14.22 — Dời tùng che cầu thang ngoài Tàng Thư Các

- Loại: cảnh 3D — **bố cục**. Ai làm: phiên code V-20261114-22 làm thay vai thiết kế (`/canh`), người dùng: "dịch chuyển
  cây tùng hoặc làm sao đó để không bị che cầu thang lên tầng 2 thư viện". **Đã duyệt 2026-11-14.**
- `scene.json` `trees.yard[1]` (tung, scale 1,6): (−19,5; −21) → **(−19,5; −37)**. Dải giữa thang ngoài (x −22,3…−20,5) và
  tường khu (x −17) chỉ 3,5 m, tán vươn ~4,5 m → dời ra sườn đồi sau tường bắc: vẫn là nền xanh sau thang, không chạm
  chiếu nghỉ / cầu nối, không trên lối đi.
- Soát 8 cảnh: không còn cây nào gần thang ngoài. Luật: không đổi. `scene:check` không lỗi. Draw call không đổi.
- Ảnh: `screens/Canh-tung-cau-thang.png` (chân thang nhìn lên `?nv=-21.4,-12&cam=-21.4,3.2,-8.5&tam=-21.4,-24`).
- File: `scene/scene.json`.

## 2026-11-14.36 — Cổng Quảng Trường nam / bắc rộng + cao: cổng mái ngói lối 9 × 4 m

- Loại: cảnh 3D — **bố cục** + **ngoại hình**. Ai làm: phiên code V-20261114-19 làm thay vai thiết kế (`/canh`), người dùng:
  "khung lối đi của cổng như này đang rất hẹp" → chọn rộng + cao. **Đã duyệt 2026-11-14**; người dùng chọn **giữ cổng trăng**
  ở đông / tây (không đổi).
- `scene.json` `walls.gates` nam + bắc (`lau`): `width` 6,4 → **9,6** (lối 5,8 → **9 m**, x −4,5 … 4,5), `clearHeight`
  (trường mới) **4** (lối cao 3,2 → 4 m). Đỉnh trụ / mái cổng giữ 5,8 m (tường 5,2 + 0,6), biển gỗ giữa xà lối và mái —
  tường không phải nâng. Bậc lên Trà lâu (6,4 m) nằm trọn trong lối cổng bắc.
- Đông + tây: giữ cổng trăng rộng 6,4, lối 4,6 m (cổng trăng không mở được 9 m trên tường 5,2 — đỉnh vòm phải 9 m).
- Luật bị chạm: R-VA-1 (ví dụ cổng nam: lối 9 m, x 5 dừng z 16,1; thêm ví dụ cổng trăng đông / tây) — đã sửa sổ trong
  cùng việc.
- `scene:check`: cả 8 cảnh "Không có lỗi".
- Draw call: không tăng (đo bản thử 4 cổng mái ngói: góc chơi 89 → 88, nhìn trên 156 → 154).
- Cần code: không (trường `clearHeight` làm trong cùng việc).
- Canvas 3D: https://claude.ai/artifact/TyJxrgsBcj5ryHakv7c1so (bản 50 — bản thử 4 cổng mái ngói, trước khi người dùng chọn
  giữ cổng trăng đông / tây) — `?nv=0,-12.5&cam=0,3.2,-7.5&tam=0,-17` (cổng bắc).
- Ảnh: `screens/Canh-cong-rong-bac.png`, `screens/Canh-cong-rong-nam.png`.
- File: `scene/scene.json`, hai ảnh trên.

## 2026-11-14.35 — Ngõ về nhà: lối cạnh Tạp hoá vào Nhà của ta (cổng đi bộ)

- Loại: cảnh 3D — **bố cục**. Ai làm: phiên code V-20261114-16 làm thay vai thiết kế (`/canh`), người dùng nhờ "vào nhà ở chỗ
  lối đi gần tạp hoá". **Đã duyệt 2026-11-14** trên Canvas 3D (giữ nguyên, không dời cây tùng).
- `scene.json` (Khởi Nguyên Trấn):
  - `paths` thêm ngõ lát đá (−4; 36) → (−19; 36) rộng 2,2 — phía nam tiệm Tạp hoá, rẽ từ lối Cổng Trấn.
  - `wallSegments` thêm khoảnh tường vôi (−25 … −19) × (32,5 … 39,5) cao 3,6; mặt đông có cổng `lau` tại z 36, rộng 2,8
    (lối 2,2 m, cao 2,6 m), biển `dong` "Nhà của ta 我家".
  - `trees.groves` thêm tùng ×2 tại (−22; 36), 3 × 4, không va chạm (ló qua tường).
  - `site.areas` "Cổng Trấn": `from` [−15, 17] → [−26, 17] (trong ngõ chip vẫn ghi Cổng Trấn).
  - `portals` (trường mới) → `nha-ta`: vùng chạm (−24,6; 32,9) … (−19,5; 39,1), chỗ tới (−16,5; 36) quay 90°.
- `nha-ta.json` (Nhà của ta):
  - đoạn tường nam `height` 2,8 → 3,6 (lối cổng mái ngói 1,8 → 2,6 m); cổng nam thêm biển `bac` "Khởi Nguyên Trấn".
  - `teleport.center` (0; 7) → (−10; −1,5) — vòng trận không còn nằm giữa lối cổng → nhà chính.
  - `player.start` (0; 2) → (−5; 0,5) (cạnh vòng mới).
  - `portals` → `tong-mon`: vùng chạm (−4; 12,5) … (4; 16) ngoài tường nam, chỗ tới (0; 10) quay 180°.
- Luật bị chạm: R-NHA-1 (sửa), R-HANH-4 (mới), R-MAN-2 (câu đầu) — đã sửa sổ trong cùng việc.
- `scene:check`: cả 8 cảnh "Không có lỗi", cặp cổng ghép đúng.
- Draw call trấn nhìn từ trên (headless 900×600) 155 → **156** (+1), ~+1k tam giác; cây trong khoảnh +0. Trấn đã vượt 150 từ
  trước việc này (CHANGELOG .14 ghi 146 — đo lại 155) → để việc cảnh đẹp (V-17) xử lý. Góc chơi trong ngõ 129; Nhà của ta 34.
- Cần code: không (trường `portals` + `PortalTrigger` làm trong cùng việc).
- Canvas 3D: https://claude.ai/artifact/TyJxrgsBcj5ryHakv7c1so (bản 49) — `?cam=-6,20,50&tam=-17,34&nv=-16.5,36`, `?vung=nha-ta`.
- Ảnh: `screens/Canh-ngo-ve-nha.png`, `screens/Canh-nha-ta-cong-nam.png`.
- File: `scene/scene.json`, `scene/nha-ta.json`, hai ảnh trên.
## 2026-11-16.4 — Vườn rau kiểu Mole: vòng công cụ quanh luống, lưới hạt, dấu luống, chữ nổi, Túi đồ tab hình, Tạp hoá Làm vườn

- Loại: giao diện · chuỗi · luồng (theo luật đã chốt). Màn: HUD vườn (Nhà của ta), Túi đồ, Tạp hoá. Đặc tả `docs/screen_specs.md` mục
  "Vườn rau kiểu Mole".
- Phiếu đáp ứng: `docs/phieu_thiet_ke/2026-11-15-vuon-mole.md` (V-73; phiếu chưa có trên `origin/main` — dòng "Đã vẽ" ghi ở bản trong máy).
  Vẽ trong phiên VS Code theo vai thiết kế; người dùng duyệt "Ổn, chốt".
- **Thay** phần của 2026-11-15.29: nút nổi luống Gieo / Tưới / Thu + tấm đáy chọn hạt thẻ to. **Giữ**: kho + bán, hộp mở ô, tấm báo, nhãn đang
  lớn, lấp lánh. **Sửa** Túi đồ (2026-11-15.35): 4 mục cuộn → 5 tab hình (thiết kế chọn theo gợi ý phiếu, kiểu Mole).
- Thiết kế tự chọn (phiếu để ngỏ): vành kính mờ thay đĩa đặc · tối đa 1 ô "nên làm" viền vàng · tên ô chỉ khi giữ / rê · lưới hạt trên vòng (dọc)
  / bên phải (ngang), vòng sau mờ 50 % · dấu luống xếp ≤ 3 (sâu · cỏ · khô) · vòng tự đẩy lên tránh HUD + mũi chỉ.
- Luật: không đổi luật đã chốt. Chi tiết hiển thị mới (thứ tự ưu tiên "nên làm", thứ tự dấu, quy tắc đặt vòng) — phiên code xem có cần ghi vào
  R-VUON-2 không.
- Chuỗi mới: 40 khoá trong `l10n/vi.arb` (`tool*`, `gardenFloat*`, `gardenWhy*`, `bagTab*`, `shopTabGarden`, `shopFertilizer*`…).
- Còn chờ: 7 hình (`tay-thu`, `bat-sau`, `nho-co`, `phan-bon`, `dau-kho`, `dau-sau`, `dau-co`) — artboard dùng hình giữ chỗ; câu lệnh trong
  `VuonMole-ghi-chu`. Hình Mở ô hiện là cái cuốc (`mo-o`), phiếu ghi xẻng — chấp nhận.
- Cho phiên code (`/ui-apply`): dựng HUD vòng trong `web/src/ui/` thay nút nổi `gardenHud.ts` + tấm `gardenPanel.ts` (luật đã ở
  `zones/vuonVong.ts`, `gardenWork.ts`); dấu luống + chữ nổi; Túi đồ tab hình (`bagPanel.ts`); Tạp hoá tab Làm vườn + Phân bón (`shopPanel.ts`,
  `shop_screen.dart`).
- File: `source/` + `screens/` 17 artboard; `docs/screen_specs.md`, `docs/components.md`, `l10n/vi.arb`.

## 2026-11-16.3 — Hình minh hoạ đợt 2: nút nổi + HUD trò chơi (10) · biểu cảm (7 + 7 bản cắt sát mặt)

- Loại: giao diện · tài nguyên (ảnh). Màn: nút nổi bám vật, HUD trò chơi / vườn, bảng Biểu cảm + bong bóng trên đầu. Đặc tả `docs/screen_specs.md`
  mục "Hình minh hoạ — đợt 2".
- Phiếu đáp ứng: `docs/phieu_thiet_ke/2026-11-15-hinh-minh-hoa.md` (V-72; phiếu còn trong máy). Đợt 2 / 3 — **chốt một phần** (người dùng "chốt"
  khi còn thiếu 4 hình). Vẽ trong phiên VS Code theo vai thiết kế.
- Có: `icons/xuat/{ngoi,ra-san,xem-bang,vao-tiem,vao-hoc,gieo,tuoi,thu,mo-o,ban}.webp` · `{vay-tay,chap-tay,vo-tay,cuoi,nhay-mung,suy-nghi,ngoi-nghi}.webp`
  + bản `-mat` của 7 biểu cảm (tổng 120 KB); gốc 512 `icons/nguon/`; câu lệnh `icons/hinh.json`.
- **Quyết định** (người dùng 2026-11-16): ô biểu cảm + bong bóng dùng bản cắt sát mặt `-mat` (ở 32–34 px bản nửa người làm mặt chỉ ~12 px).
- `gieo`, `ban` hơi chéo — dùng tạm. Tách nền thêm bước khoét lỗ nền kín (trong quai xô `tuoi`).
- **Còn chờ (đợt 2b)**: `noi-chuyen` (chưa tạo) · `cach-choi`, `van-moi` (chéo 3/4 → tạo lại chính diện) · `cui-chao` (không cúi). Bốn chỗ đó giữ biểu
  tượng nét. Bảng so sánh dấu thao tác nhỏ. Bản đồ vùng: đợt 3.
- Cho phiên code (`/ui-apply`): chép hình mới qua `web/scripts/hinh.mjs` như đợt 1; thay biểu tượng nút nổi (`Ngồi`, `Rời bàn`, `Xem bảng`, `Vào tiệm`,
  `Vào học`, vườn `Gieo/Tưới/Thu/Mở ô/Bán`) và ô / bong bóng biểu cảm (dùng `-mat`); cỡ theo đặc tả.
- Ảnh: `screens/HinhMinhHoa-dot2.png`.

## 2026-11-16.2 — Hình minh hoạ đợt 1: thanh công cụ + nút hành động (11 hình + 4 bản cắt nửa trên)

- Loại: giao diện · tài nguyên (ảnh). Màn: HUD — thanh công cụ, cụm nút hành động, cột phải. Đặc tả `docs/screen_specs.md` mục "Hình minh hoạ — đợt 1".
- Phiếu đáp ứng: `docs/phieu_thiet_ke/2026-11-15-hinh-minh-hoa.md` (V-72; phiếu còn trong máy — dòng "Đã vẽ" ghi ở bản trong máy). Đợt 1 / 3.
  Vẽ trong phiên VS Code theo vai thiết kế; người dùng duyệt "Ổn, chốt".
- **Mã .2**: 2026-11-16.1 đã có ở `main` trong máy.
- Phong cách qua 5 bản (người dùng 2026-11-16): bản 1 ngọc bích / vàng / gấm → "quá cung đình"; bản 2 pastel làng quê → "quá hiện đại"; bản 3 dân dã
  cổ trang → ổn nhưng muốn **chính diện**; bản 4 học nét 摩尔 2.5D viền màu kẹo → "quá hiện đại" (+ bánh bao cho Biểu cảm, chùa cho Bản đồ — sai);
  **bản 5 chốt**: neo vào ảnh đàn cổ tranh đã duyệt (đất sét, màu trầm ấm), chính diện, nhân vật Tiểu Mặc, Nhảy co gối (không giơ tay), Đọc sách có
  người đọc. Từ 摩尔 chỉ học cách chọn vật (ảnh chụp màn chính bản điện thoại 2021).
- Hình: `icons/xuat/{ban-do,ve-nha,bieu-cam,tui-do,nhiem-vu,nhay,chao,ngoi-on,tro-chuyen,trang-tri,doc-sach}.webp` + `{nhay,chao,ngoi-on,doc-sach}-nut.webp`
  (160 WebP alpha, tổng 71 KB); gốc 512 `icons/nguon/`; bảng kê + câu lệnh `icons/hinh.json`. Tách nền, cắt, căn giữa bằng Pillow (khe
  kín giữa thanh kệ của `trang-tri` cũng làm trong suốt).
- Lưu ý: `ngoi-on` mặt hơi cau; `doc-sach` bìa có nhãn nhỏ giống nét chữ (không đọc được ở cỡ nút) — có thể tạo lại sau.
- Còn chờ: dấu thao tác nhỏ giữ nét (vẽ so sánh ở đợt 2) · bản đồ vùng (đợt 3) · không thêm token `hinh-*`.
- Cho phiên code (`/ui-apply`): chép `design/icons/xuat/` theo quy cách phiếu (`web/scripts/hinh.mjs` → `web/public/hinh/` → `app/assets/scene/hinh/`),
  thay SVG trong `toolbarIcons.ts`, `index.html` (Nhảy, Chào, Ngồi ôn), `chatPanel.ts`, `decorIcons.ts` (Trang trí), `#readBook`; cỡ theo đặc tả.
- Ảnh: `screens/HinhMinhHoa-dot1.png`, `screens/HinhMinhHoa-HUD-doc.png`.

## 2026-11-15.42 — Trang trí tự do ở Nhà của ta + Tạp hoá bán đồ trang trí theo cái

- Loại: giao diện · chuỗi · luồng/luật (khớp nháp, vài đề xuất). Màn: **Trang trí tự do** (HUD web — điện thoại dọc / ngang + máy tính
  1280 × 800) + **Tạp hoá** (Flutter + bản web) — đặc tả `docs/screen_specs.md` mục "Trang trí tự do".
- Phiếu đáp ứng: `docs/phieu_thiet_ke/2026-11-15-trang-tri-tu-do.md` (phiếu còn trong máy — dòng "Đã vẽ" ghi ở bản trong máy). Vẽ trong
  phiên VS Code theo vai thiết kế; người dùng duyệt "Ổn, chốt".
- **Thay** phần ô đặt sẵn của 2026-11-14.13 (bảng danh mục theo ô, viên nhắc "Chạm một ô…", dấu ô, nút Gỡ) và "Đã có" / "đã mua hết"
  của 2026-11-14.12 (artboard `CuaHang-doc-het` bỏ).
- **Mã .42**: các mục tới 2026-11-15.41 đã có ở `main` / nhánh việc trong máy — nhảy qua để khỏi trùng.
- Artboard (20): `TrangTriTuDo-{doc,ngang,may,moi-doc,du-tran-doc,tui-trong-doc,gian-trong-doc,cam-doc,cam-do-doc,cam-ngang,cam-may,
  cam-do-may,dau,ghi-chu}`, `CuaHang-theo-cai-{doc,ngang,xac-nhan-doc,vua-mua-doc,ngheo-doc}`, `TuiDo-trang-tri` (+ `canvas.json`).
- Quyết định: danh mục = **túi** — dọc khay đáy một hàng cuộn (kéo lên = tấm đầy), ngang cột phải 310, máy cột phải 360; thẻ "× n" /
  "Đặt hết · Mua thêm" / khoá; đang cầm (điện thoại) **một hàng nút dưới món** Xoay · Đặt · Cất · Huỷ, Đặt to nhất, khay thu thành dải
  "Đang cầm"; máy tính dải phím đáy, không nút nổi; lý do đỏ viên `lacquer` trên món; dấu cảnh giữ `jade` / `lacquer`; chế độ trang trí
  ẩn thanh công cụ + bản đồ nhỏ; Tạp hoá luôn "Mua", × 1, ấn son chữ Việt.
- Chuỗi mới: `decorHintIdle`, `decorHintHold`, `decorHintIndoor`, `decorHintBagEmpty`, `decorRotate`, `decorPlace`, `decorStore`,
  `decorCancel`, `decorCount`, `decorCapFull`, `decorCapFullIndoor`, `decorBagEmpty`, `decorBagEmptyHint`, `decorSoldOut`, `decorLocked`,
  `decorPlacedCount`, `decorNotPlaced`, `decorHolding`, `decorMoving`, `decorStored`, `decorCantPlace`, `decorKeys`, `decorReason*` (9),
  `shopDecorConfirm`, `shopDecorConfirmSub`, `shopDecorBoughtSub`, `shopInBagPlaced`, `shopNotOwned`, `shopTabOutdoor`, `shopTabIndoor`,
  `bagDecorCounts`; `shopSubtitle` đổi chữ. Bỏ: `decorSlot*`, `decorPick`, `decorReplace`, `decorRemove`, `decorPlacedHere`, `decorOwned`,
  `decorHint` (cũ), `shopOwned`, `shopAllBought`, `bagPlaced` (giữ trong `vi.arb` tới khi code bỏ — phiên code xoá).
- **Luật — đề xuất cho phiên code** (hỏi người dùng rồi sửa sổ): R-NHA-6 ghi rõ chế độ trang trí ẩn thanh công cụ + bản đồ nhỏ, khi cầm
  khay túi thu thành dải "Đang cầm"; trên máy tính chọn thẻ khác khi đang cầm → món đang cầm về túi rồi cầm món mới. R-THANH-1 đã có "chế
  độ trang trí" trong danh sách ẩn — khớp.
- Ảnh: `screens/TrangTriTuDo-*.png` (14), `screens/CuaHang-theo-cai-*.png` (5), `screens/TuiDo-trang-tri.png` — cảnh là hình giữ chỗ.

## 2026-11-15.35 — Thanh công cụ đáy màn + bảng Biểu cảm + Túi đồ

- Loại: giao diện · chuỗi · luồng/luật (khớp nháp). Màn: **Thanh công cụ** (HUD web) — đặc tả `docs/screen_specs.md` mục cùng tên.
- Phiếu đáp ứng: `docs/phieu_thiet_ke/2026-11-15-thanh-cong-cu.md` (phiếu còn trong máy — dòng "Đã vẽ" ghi ở bản trong máy). Vẽ trong
  phiên VS Code theo vai thiết kế; người dùng duyệt "Ổn, chốt".
- **Mã .35**: các mục tới 2026-11-15.34 đã có ở `main` / nhánh việc trong máy — nhảy qua để khỏi trùng.
- Artboard (15): `ThanhCongCu-{doc,ngang,nha-doc,nha-ngang,ngoi-doc,ngoi-ngang,trang-thai,ghi-chu}`, `BieuCam-{doc,ngang,bong-bong}`,
  `TuiDo-{doc,ngang,trong-doc,sach-trong-doc}` (+ `canvas.json`).
- Quyết định (theo phương án đề xuất của kế hoạch): dọc thanh sát đáy cao 60, nâng joystick / cụm / khung kênh / cột phải ≈ 60; ngang
  thanh giữa đáy 380 không nâng; nhãn luôn hiện; Bản đồ nổi bật (đĩa `jade`); cột phải dọc xếp Trò chuyện → Đọc sách → Trang trí; tấm báo
  "Bạn đang ở Nhà của ta" cạnh bản đồ nhỏ; bảng Biểu cảm 4 × 2 nổi trên thanh; bong bóng hình chỉ cho 5 biểu cảm (Chắp tay, Cúi chào,
  Ngồi nghỉ không bóng); Túi đồ 4 mục cuộn (không tab), chỉ xem; thanh trượt xuống + mờ 0,2 s khi ẩn.
- Chuỗi mới: `toolbarMap`, `toolbarHome`, `toolbarEmote`, `toolbarBag`, `toolbarDaily`, `toolbarDailyAria`, `homeHere`, `emote*` (8),
  `bagTitle`, `bagSeeds`, `bagCrops`, `bagBooks`, `bagDecor`, `bagPlaced`, `bag*Empty` (4), `bagClose`, `bagReadOnly`, `bagBookProgress`.
- Luật: khớp nháp `R-THANH-1/2`, `R-HANH-6/7`, `R-BIEU-1…3`, `R-TUI-1` trong phiếu. Đề xuất thêm vào R-BIEU-3: "Chắp tay, Cúi chào, Ngồi
  nghỉ không có bong bóng"; R-THANH-1: thanh cũng ẩn khi Túi đồ mở ở màn dọc (tấm che); R-HANH-7: tấm báo đặt cạnh bản đồ nhỏ (dọc).
- Ảnh: `screens/ThanhCongCu-*.png` (8), `screens/BieuCam-*.png` (3), `screens/TuiDo-*.png` (4) — cảnh là hình giữ chỗ.

## 2026-11-15.33 — Bộ ảnh đàn cổ tranh (đầu vào model AI, kiểu công trình nhỏ)

- Loại: tài nguyên 3D — ảnh đầu vào (Hunyuan3D). Gắn với phiếu `docs/phieu_thiet_ke/2026-11-15-anh-cam-nu.md` / kế hoạch V-61 (phiếu còn trong
  máy). Người dùng 2026-11-15: **đàn dựng bằng mô hình** thay khối code. Vẽ trong phiên VS Code theo vai thiết kế; người dùng duyệt "Ổn, chốt".
- Ảnh: `models/anh/dan-tranh-{cheo,tren,truoc,dau,duoi}.png` — chếch 3/4 (ảnh chính) · thẳng từ trên (đầu đàn bên TRÁI) · ngang trước ngang
  mặt người ngồi · từ đầu đàn · mặt dưới (2 lỗ thoát âm). Google Gemini (người dùng chạy); câu lệnh: ghi chú `dan-tranh-cau-lenh` trong
  `source/canvas.json`. Chuẩn hoá: ba góc ngang chung hệ số 0,934 (dài thân 85 %), góc đầu đàn khớp cao theo góc trước. Ảnh duyệt:
  `screens/DanTranh-bo-anh.png`.
- Hình: thân gỗ ngô đồng #8A5A3A cong vồng, đầu đàn cao + rộng hơn, mép gỗ sẫm #5A3A28 hai đầu, đường cong chữ S ở đuôi; nhạn ngà #F1EBDD
  xếp chéo; tua lụa đỏ #B5584A ở đầu đàn; hai chân gỗ thấp.
- **Lệch / lưu ý cho `/tai-nguyen` + code**: chỉ **10 nhạn** (thật 21) — giữ 10 trên model, **21 dây do code** trải theo hàng nhạn; tua ở ảnh
  đầu đàn dài tới dưới chân (các ảnh khác ngắn) — lấy tua ngắn; ảnh chếch có vạch dây mờ — bỏ khi nướng màu.
- **Cho phiên code (V-61, `/lead`)**: model `models/dan-tranh.glb` (loại công trình, ≈ 1 500–2 500 tam giác) thay khối đàn dựng bằng code;
  dây: 21 đường thẳng 1 draw call, rung nhẹ khi gảy; dài thật ≈ 1,6 m. Luật: không đổi.
- Bước kế: `/tai-nguyen` (loại công trình) từ bộ ảnh này → `models/dan-tranh.glb`.
- File: `models/anh/dan-tranh-*.png` (5), `models/LICENSES.md`, `screens/DanTranh-bo-anh.png`, `source/DanTranh-bo-anh.dc.html`, `source/canvas.json`.

## 2026-11-15.32 — Bộ ảnh nhiều góc NPC Cầm Nương (nữ nhạc công đàn cổ tranh — thiếu nữ tươi cười)

- Loại: tài nguyên 3D — ảnh đầu vào (Hunyuan3D-2mv). Phiếu đáp ứng: `docs/phieu_thiet_ke/2026-11-15-anh-cam-nu.md` (phiếu còn trong máy,
  chưa lên GitHub — dòng "Đã vẽ" ghi ở bản trong máy). Vẽ trong phiên VS Code theo vai thiết kế; người dùng duyệt "Ổn, chốt".
- **Mã .32**: các mục 2026-11-15.10 → .31 đã có ở `main` / nhánh việc trong máy (chưa đẩy) — nhảy qua để khỏi trùng.
- **Đổi hướng so với phiếu** (thiếu nữ ≈ 18 tuổi, mắt khép như nghe đàn, một búi cao + trâm ngọc, bối tử xanh ngọc dài, váy hồng phấn):
  người dùng thấy "chưa có thiện cảm" → trình 3 hướng (`source/CamNu-huong.dc.html`: A thiếu nữ tươi cười · B chị gảy đàn hiền hậu ·
  C cô bé học đàn) → chọn **A**.
- Nhân vật: ≈ 16 tuổi, mắt to mở sáng, cười tươi hé miệng, má hồng rõ, da #F0CFB8; tóc #2B2421 mái thưa + **hai búi nhỏ** quấn dây lụa
  đỏ #C8463A ngắn sát búi; **bối tử hồng đào #E6B4A6 tới hông**, hai vạt song song nẹp ngà #F1EBDD, áo trong ngà; váy **vàng mơ #EED9A4**
  xếp ly thẳng tới mắt cá; đai **xanh ngọc #6E9C8A** dưới ngực, nút giữa, đuôi ngắn; giày #7A4A3A. Cao ≈ 95 % nhân vật chính. Tay không,
  đứng chữ A — dáng ngồi xếp bằng gảy đàn do xương tự gắn trong code.
- Ảnh: `models/anh/cam-nu-{truoc,trai,sau,phai,mat}.png` + `-truoc-trai.png` (chếch ≈ 20°; Gemini vẽ hai góc 45° giống nhau). **`-trai` =
  lật gương `-phai`** (hai góc nghiêng Gemini giống nhau; nhân vật gần đối xứng). Chuẩn hoá Pillow hệ số 0,859, đỉnh búi 10 %, đế giày 90 %.
  Ảnh duyệt: `screens/CamNu-bo-anh.png`.
- **Lưu ý cho `/tai-nguyen`**: ảnh sau có nút đai sau lưng (ảnh trước cũng có nút giữa) — nướng màu theo từng mặt; ảnh cận mặt thiếu áo
  ngoài (chỉ dây yếm) — chỉ lấy chi tiết mặt.
- **Đàn cổ tranh bằng mô hình** (người dùng 2026-11-15): canvas có khung `DanTranh-bo-anh` + câu lệnh Gemini (ghi chú `dan-tranh-cau-lenh`)
  — **chưa có ảnh, chưa chốt**. Đề xuất cho phiên code (V-61, `/lead`): model chỉ thân + nhạn + chân (≈ 1 500–2 500 tam giác), 21 dây vẽ bằng
  code (1 draw call, rung khi gảy); thay khối đàn dựng bằng code khi có `models/dan-tranh.glb`.
- Luật: không đổi (R-NPC-9, R-AM-2 nháp). Tên "Cầm Nương" giữ (không hiện trong game).
- Bước kế: `bash .claude/skills/tai-nguyen/scripts/nhan-vat.sh cam-nu <ra>` → `models/cam-nu.glb`.
- File: `models/anh/cam-nu-*.png` (6), `models/LICENSES.md`, `screens/CamNu-bo-anh.png`, `source/CamNu-huong.dc.html`,
  `source/CamNu-bo-anh.dc.html`, `source/canvas.json`.

## 2026-11-15.29 — Vườn rau: nút nổi luống, chọn hạt, kho + bán, mở ô, tấm báo; Tạp hoá mục Hạt giống

- Loại: giao diện · token · chuỗi · luồng/luật (đề xuất). Màn: **Vườn rau** (HUD web, Nhà của ta) + **Tạp hoá — Hạt giống** (Flutter + bản
  web) — đặc tả `docs/screen_specs.md` mục "Vườn rau".
- Phiếu đáp ứng: `docs/phieu_thiet_ke/2026-11-15-vuon-trong-trot.md` (phiếu còn trong máy, chưa lên GitHub — dòng "Đã vẽ" ghi ở bản trong
  máy). Vẽ trong phiên VS Code theo vai thiết kế; người dùng duyệt "Ổn, chốt".
- **Mã .29**: các mục 2026-11-15.10 → .28 đã có ở `main` / nhánh việc trong máy (chưa đẩy) — nhảy qua để khỏi trùng.
- Artboard (20): `VuonRau-nut-trang-thai`, `VuonRau-doc`, `VuonRau-ngang`, `VuonRau-hat-{doc,ngang,moi-doc,trong-doc}`,
  `VuonRau-kho-{doc,ngang,trong-doc,du-doc,vua-ban-doc}`, `VuonRau-mo-o-{doc,ngang,thieu-doc}`, `VuonRau-tam-bao`,
  `CuaHang-hat-{doc,ngang,xac-nhan-doc}`, `VuonRau-ghi-chu` (+ `canvas.json`).
- Quyết định: nút nổi kiểu "Hướng dẫn"; luống đang lớn chỉ nhãn + vạch; dấu giọt nước / lấp lánh thấy từ xa; bảng hạt / kho / mở ô dùng
  tấm đáy của bảng danh mục trang trí (ngang cột phải 310); chân bảng kho có chip túi hạt; vượt trần bán phần vừa đủ với nhãn giải thích;
  tấm báo đặt cạnh bản đồ nhỏ; Tạp hoá thêm "Trong túi: n" + gói hạt trên thẻ.
- Token mới: `color.garden-water` #5B9BC4 (giọt nước; `map-water` quá nhạt trên đất nâu).
- Chuỗi mới: xem đặc tả (≈ 50 khoá `garden*`, `shop*Seed*`, `wallet*`, `crop*`). Thẻ "Văn tiền kiếm từ đâu": xác nhận dòng
  "Bán nông sản ở Vườn rau · tối đa 60 / ngày".
- **Luật — đề xuất cho phiên code** (hỏi người dùng rồi sửa sổ):
  - R-VUON-9 ghi "mỗi lần mua 1 hạt": thiết kế thêm **chọn × 1 · × 5 · × 10** trong hộp xác nhận (giá nhân theo; thiếu cho số đã chọn →
    "Còn thiếu n"). Chốt thì sửa câu luật + ví dụ; không chốt thì bỏ hàng chọn số.
  - R-VUON-7: ghi rõ nút "Bán · +n" khi tổng vượt phần trần còn lại (đã đúng ý luật, chỉ thêm chữ).
  - Ấn son 雜貨 của Tạp hoá (2026-11-14.12, vẽ trước R-HUD-4) trái R-HUD-4 — artboard hạt giống dùng ấn chữ Việt "Tạp hoá"; đề xuất đổi
    ấn cũ theo.
- Ảnh: `screens/VuonRau-*.png` (17), `screens/CuaHang-hat-*.png` (3) — cảnh vườn là hình giữ chỗ.

## 2026-11-15.9 — Cưỡi hạc: màn mây khi tải lại + lớp chữ khi bay

- Loại: giao diện · chuỗi. Màn: **Cưỡi hạc** (HUD web, biến thể Màn tải khi `den=hac`) — đặc tả `docs/screen_specs.md` mục cùng tên.
- Phiếu đáp ứng: `docs/phieu_thiet_ke/2026-11-15-cuoi-hac.md` (phiếu còn trong máy / nhánh `viec/cuoi-hac`, chưa lên GitHub — dòng
  "Đã vẽ" ghi ở bản trong máy). Phiếu đang nháp (kế hoạch V-40 chưa duyệt) — người dùng bảo vẽ trước. Vẽ trong phiên VS Code theo vai
  thiết kế; người dùng duyệt "Ổn, chốt".
- **Mã .9**: các mục 2026-11-15.3 → .8 đã có ở `main` trong máy (phiên `/canh` chưa đẩy) — nhảy qua để khỏi trùng.
- Artboard (9): `CuoiHac-may-{doc,ngang,dem-doc}`, `CuoiHac-bay-{doc,ngang,dem-doc,dem-ngang}`, `CuoiHac-cho-doc`, `CuoiHac-nhip` (+ `canvas.json`).
- Quyết định: màn mây có sẵn khối chữ (dòng phụ + tên nơi + vạch tiến độ) ở đúng chỗ lớp chữ khi bay → mây tan mà chữ không nhảy;
  khối chữ ở trên, gợi ý ở đáy, giữa + 1/3 dưới để trống cho hạc; tiến độ là vạch mảnh 120 × 2 không số %; "Chạm để bỏ qua" hiện trễ
  0,6 s; sau khi chạm mà chưa xong → "Sắp tới nơi" + 3 chấm; hạ cánh không chữ. Đêm theo màu `ngayDem.ts`.
- Chuỗi mới: `craneFlyingTo`, `craneTapToSkip`, `craneAlmostThere`. Token: không mới (màu đêm ghi thẳng trong đặc tả, lấy từ `ngayDem.ts`).
- Luật: không đổi; khớp R-HUD-4. Mô tả luật V-40 (đang chờ duyệt) nhắc "tên nơi đến + tiến độ hiện mờ" — khớp.
- Ảnh: `screens/CuoiHac-*.png` (9; cảnh 3D là hình giữ chỗ).

## 2026-11-15.2 — Bộ ảnh nhiều góc NPC Tiểu Khất (đứa trẻ ăn xin — tóc rối bù, bát sứ nứt, chống gậy cành cây)

- Loại: tài nguyên 3D — ảnh đầu vào (Hunyuan3D-2mv). Phiếu đáp ứng: `docs/phieu_thiet_ke/2026-11-14-anh-khat-nhi.md` (phiếu còn trong máy,
  chưa lên GitHub — dòng "Đã vẽ" ghi ở bản trong máy). Vẽ trong phiên VS Code theo vai thiết kế; người dùng duyệt "Ổn, chốt".
- **Đổi hướng so với phiếu / hồ sơ** `docs/tham_khao/khat-nhi-go-mo.md` (hướng A "cậu bé lanh lợi, chỏm tóc dây rơm, cười láu lỉnh, tay
  không"): người dùng thử ông lão ăn mày (`source/AnMay-huong.dc.html`, bỏ) → quay lại đứa trẻ: **tóc rối bù xoã, không dây**, **mặt hơi
  buồn** (không khóc), **cầm dụng cụ ăn xin**: bát **sứ trắng có vết nứt** + mẻ miệng, **chống gậy cành cây** (không phải trúc) cắm đất.
- Nhân vật: ≈ 9 tuổi, da #E9C2A4, má #E39C8C, vệt lấm nhỏ một bên má; áo gai ngắn #9C8664 vạt trái đè phải, mép sờn, dây rơm #D2B06E ở eo;
  quần nâu #5A4A3A tới gối xắn ống; dép rơm thấy ngón; vá: rêu #6F8A6A ngực trái, chàm #5E6E86 to giữa lưng, vàng đất #C29A5E khuỷu + gối.
  Bát #EEEBE3 · vết nứt #6E6A64; gậy cành cây #7A5A3C cao tới hông, hai mấu cành cụt.
- **Ảnh lật trái – phải so với câu lệnh** (khớp ở cả 4 góc → giữ): bát ở **tay PHẢI**, gậy ở **tay TRÁI**, vá vàng ở **khuỷu TRÁI + gối PHẢI**.
- Ảnh: `models/anh/khat-nhi-{truoc,trai,sau,phai,mat}.png` + `-truoc-trai.png` (chếch ≈ 20°, chỉ 1 ảnh — Gemini vẽ hai góc 45° giống nhau)
  + `-dao-cu.png` (đối chiếu, không vào Hunyuan). Câu lệnh: ghi chú `khat-nhi-cau-lenh` trong `source/canvas.json`. Chuẩn hoá Pillow hệ số
  0,839, đỉnh tóc 10 %, đế dép 90 %, trục theo chân. Ảnh duyệt: `screens/KhatNhi-bo-anh.png`.
- **Cho phiên code** (V-31 đã ghép Tiểu Khất — ngồi, cho 5 văn, tin đồn): bát + gậy nằm **trong model** → bỏ bát / gậy dựng bằng code (nếu có);
  model đứng chống gậy, phiếu cũ định bé **ngồi** xếp bằng — gậy cắm đất + bát trên tay khi ngồi bằng xương tự gắn dễ rách / xuyên → đề xuất
  cho Tiểu Khất **đứng** (hoặc ngồi bệt, gậy dựa tường — cần thử với model). Đổi tư thế chạm R-NPC-6 (nháp) — hỏi người dùng rồi sửa sổ.
  Mặt hơi buồn hợp lời thoại xin ăn; câu "cười láu lỉnh" trong hồ sơ cũ không còn đúng. Tên trong game giữ "Tiểu Khất".
- Bước kế: `bash .claude/skills/tai-nguyen/scripts/nhan-vat.sh khat-nhi <ra>` → `models/khat-nhi.glb` (người cao ≈ 0,8 nhân vật chính, chỉnh trong code).
- File: `models/anh/khat-nhi-*.png` (7), `models/LICENSES.md`, `screens/KhatNhi-bo-anh.png`, `source/AnMay-huong.dc.html`,
  `source/KhatNhi-bo-anh.dc.html`, `source/canvas.json`.

## 2026-11-15.1 — Bộ ảnh nhiều góc NPC Lão Canh (người gõ mõ báo giờ — ông lão béo phúc hậu)

- Loại: tài nguyên 3D — ảnh đầu vào (Hunyuan3D-2mv). Phiếu đáp ứng: `docs/phieu_thiet_ke/2026-11-14-anh-go-mo.md` (phiếu còn trong máy,
  chưa lên GitHub — dòng "Đã vẽ" ghi ở bản trong máy). Vẽ trong phiên VS Code theo vai thiết kế; người dùng duyệt "chốt".
- **Đổi hướng so với phiếu / hồ sơ** `docs/tham_khao/khat-nhi-go-mo.md` (hướng A "ông lão hiền, nón tre, áo chàm bạc"): người dùng chưa
  hài lòng → trình 3 hướng (`source/GoMo-huong.dc.html`) → chọn **C "ông lão béo phúc hậu"**, và yêu cầu **cầm sẵn đồ gõ canh**.
- Nhân vật: ≈ 60 tuổi, dáng tròn bụng tròn, má hồng, mắt cười, râu bạc tròn ngắn khối liền #E4E0D8; khăn quấn đầu nâu #6B5A44 (không nón);
  áo nâu đỏ #7A3B2E **tới giữa bắp chân** (thấy rõ hai ống chân — NPC biết đi), giao lĩnh vạt trái đè phải, cổ trong ngà #F1EBDD; đai vàng đất
  #C9A35A nút bên trái; xà cạp ngà #E8E1D2, giày đen #2E2C2A. Cao bằng nhân vật chính.
- **Cầm đồ trong tay model**: mõ tre son nâu #8E3B2A ở **tay PHẢI**, dùi gỗ #C9A26A ở **tay TRÁI** (ngược câu lệnh, nhưng khớp cả 4 góc → giữ).
  Đèn lồng vẫn dựng bằng code (chưa có ảnh đạo cụ `go-mo-dao-cu.png` — không bắt buộc).
- Ảnh: `models/anh/go-mo-{truoc,trai,sau,phai,mat}.png` — Google Gemini (người dùng chạy); nguyên văn câu lệnh: ghi chú `go-mo-cau-lenh`
  trong `source/canvas.json`. Góc phải tạo lại riêng (lần đầu quay nhầm trái). Chuẩn hoá Pillow: nền #DDDDDD, bỏ sao, hệ số thu chung 0,836,
  đỉnh khăn 10 %, đế giày 90 %. Ảnh duyệt: `screens/GoMo-bo-anh.png`.
- **Cho phiên code** (V-31 đã ghép Lão Canh — `townNpcs.ts`, thoại, tiếng mõ): hoạt cảnh gõ mõ nên dùng mõ / dùi **trong tay model** (bỏ
  hoặc ẩn mõ dựng bằng code nếu có); tay gõ = tay trái (dùi), tay cầm mõ = tay phải. Màu, dáng ở hồ sơ khảo cứu hướng A (nón tre, áo chàm)
  không còn đúng — đề xuất ghi lại trong hồ sơ / kế hoạch. Luật: không đổi.
- Bước kế: `bash .claude/skills/tai-nguyen/scripts/nhan-vat.sh go-mo <ra>` → `models/go-mo.glb`.
- File: `models/anh/go-mo-*.png` (5), `models/LICENSES.md`, `screens/GoMo-bo-anh.png`, `source/GoMo-huong.dc.html`,
  `source/GoMo-bo-anh.dc.html`, `source/canvas.json`.

## 2026-11-14.21 — Ngồi: nhìn từ mắt nhân vật, hai tay + cuộn sách có mục chạm được

- Loại: giao diện · token · chuỗi · luồng/luật (đề xuất). Màn: **Ngồi — nhìn từ mắt** (cảnh 3D + HUD) — đặc tả `docs/screen_specs.md` mục cùng
  tên. **Thay phần "Bảng chọn" (cuộn treo Flutter) của mục 2026-11-14.10**.
- Phiếu đáp ứng: `docs/phieu_thiet_ke/2026-11-14-ngoi-goc-mat.md` (phiếu còn trong máy, chưa lên GitHub — dòng "Đã vẽ" ghi ở bản trong máy).
  Vẽ trong phiên VS Code theo vai thiết kế; người dùng duyệt "Ổn, chốt".
- Artboard (15): `NgoiMat-on`, `-cham`, `-tuhoc`, `-tra`, `-co`, `-dau`, `-nhin` × `-doc` / `-ngang`, `NgoiMat-bien-the` (+ `canvas.json`).
- Quyết định: mục in trên giấy như **dòng mực** (thường gạch chân · nổi bật vệt mực jade · mờ nét đứt + lý do · nhấn viền + quầng vàng);
  **tỉ lệ giấy 0,26 × 0,25 m** (đổi từ 0,26 × 0,18) để mục ≥ 44 px ở mép xa trên 360 × 640; giấy ngửa 16°; dọc giấy 88 % bề ngang giữa-dưới,
  ngang lệch phải; không tối cảnh; tay áo trắng ngà viền jade (áo đệ tử), tay trái giữ trục, tay phải trỏ; nhịp mở / đứng dậy / chuyển màn
  Flutter ghi rõ thời lượng; bàn cờ / Đấu chữ giữ HUD 2026-11-13.27.
- Token mới: `color.robe-sleeve` #F4F4EF, `color.skin` #F0CDB5. Chuỗi mới: `lookAroundHint`, `sitScrollItemLabel`.
- Luật: khớp các bản sửa đã duyệt trong `docs/tasks/2026-11-14-ngoi-goc-mat.md` (R-DIEU-7, R-ON-8, R-NGOI-1 / R-VA-4, R-GIAO-1). Đề xuất thêm vào
  R-ON-8: "đóng màn ôn / thẻ / danh sách → cuộn hiện lại ngay, không chạy lại nhịp 1 s"; chạm mục mờ → không mở, không vệt vàng.
- Ảnh: chưa có (chưa có `?dang=ngoi-mat` ở Canvas 3D; nền artboard là ảnh cũ + hình vẽ giữ chỗ).

## 2026-11-14.20 — Bản đồ vùng: bản đồ nhỏ góc trên trái + bản đồ lớn cả cảnh

- Loại: giao diện · token · chuỗi. Màn: **Bản đồ vùng** (HUD web) — đặc tả `docs/screen_specs.md` mục cùng tên.
- Phiếu đáp ứng: `docs/phieu_thiet_ke/2026-11-14-ban-do-vung.md` (phiếu còn trong máy, chưa lên GitHub — phiên code đang soạn; dòng
  "Đã vẽ" ghi ở bản trong máy). Vẽ trong phiên VS Code theo vai thiết kế; người dùng duyệt "Ổn, chốt".
- Artboard: `BanDoVung-HUD-doc`, `BanDoVung-HUD-ngang`, `BanDoVung-nho-trang-thai`, `BanDoVung-lon-tran-doc`, `BanDoVung-lon-tran-ngang`,
  `BanDoVung-lon-nha-doc`, `BanDoVung-lon-tct-doc` (+ `canvas.json`). **Mặt bằng vẽ bằng script từ đặc tả cảnh thật** theo đúng quy tắc
  nét trong đặc tả — code làm lại y như vậy.
- Quyết định: bản đồ nhỏ tròn 104 / 96, viền vàng + vành kính, 北 chạy trên vành, bán kính 25 m, xoay theo camera, dấu mép cho vòng trận /
  cổng, viên "Tầng 2", gợi ý lần đầu; bản đồ lớn là tờ giấy kẹp hai trục gỗ, bắc lên trên, ẩn mọi HUD kể cả ví, khu tô mảng nhạt + viền
  nét đứt, tên khu chữ hoa không chữ Hán (đồng bộ bản đồ truyền tống), 4 cấp chữ + luật bỏ chữ theo ưu tiên, chú giải (dọc: hàng dưới;
  ngang: cột phải).
- Token mới: `color.map-ink`, `color.map-cloud`, `color.map-water`; `size.minimap-portrait` 104, `size.minimap-landscape` 96.
- Chuỗi mới: `miniMap*`, `mapTitle`, `mapFloor2*`, `mapGoTo`, `mapLegend*`.
- Luật: không đổi (R-BANDO-1…5 khớp). **Lệch số liệu**: phiếu ghi vòng trận trấn (30; 0) và Truyền Tống Đài [17,−10]→[41,10]; đặc tả hiện là
  (30; −9) và [17,−22]→[42,3] — thiết kế vẽ theo đặc tả; phiên code kiểm ví dụ trong sổ (nếu có nêu toạ độ).
- Ảnh: chưa có.

## 2026-11-14.19 — Bộ ảnh nhiều góc NPC Trận sư 陣師 (đạo sĩ trận pháp trung niên)

- Loại: tài nguyên 3D — ảnh đầu vào (Hunyuan3D-2mv). Phiếu đáp ứng: `docs/phieu_thiet_ke/2026-11-13-anh-tran-su.md`.
- Trình 3 hướng (`source/TranSu-huong.dc.html`: A trung niên xám tro · B thanh niên lam nhạt + sao Bắc Đẩu · C nữ đạo trưởng trắng viền
  son) → người dùng chọn **A** (đúng mô tả phiếu). Hồ sơ `docs/tham_khao/tran-su.md`.
- Nhân vật: ≈ 45 tuổi, đạo bào xám tro #6E7378 chấm đất viền đen #26262A, giao lĩnh vạt trái đè phải, cổ lót trắng; liên hoa quán gỗ vàng
  #B8945A + trâm; râu dê khối liền; đai vàng đất #C9A35A thắt nút + ngọc bội vuông #8CCB9E; **bát quái** vàng đất giữa lưng. Cao hơn
  nhân vật chính ≈ 8 %.
- Ảnh: `models/anh/tran-su-{truoc,trai,sau,phai,mat}.png` — Google Gemini (người dùng chạy); nguyên văn câu lệnh: ghi chú
  `tran-su-cau-lenh` trong `source/canvas.json`. **`-trai` = lật gương `-phai`** (ảnh Gemini góc trái lỗi — người dùng nhờ xử lý).
  Chuẩn hoá Pillow: nền #DDDDDD, bỏ sao, hệ số thu chung 0,885, đỉnh mão 10 %, đế giày 90 %. Ảnh duyệt: `screens/TranSu-bo-anh.png`.
- **Lưu ý cho `/tai-nguyen`**: do lật gương, ngọc bội hiện ở cả hai ảnh nghiêng (thật chỉ treo hông phải nhân vật — như ảnh trước) →
  lúc nướng màu kiểm hai bên hông. Ảnh cận mặt: viền cổ có vạch hoạ tiết (ảnh trước trơn) — chỉ lấy chi tiết mặt.
- Luật: không đổi (R-NPC-5 — xưng "bần đạo", hợp nhân vật).
- Bước kế: `bash .claude/skills/tai-nguyen/scripts/nhan-vat.sh tran-su <ra>` → `models/tran-su.glb`.
- File: `models/anh/tran-su-*.png` (5), `models/LICENSES.md`, `screens/TranSu-bo-anh.png`, `source/TranSu-huong.dc.html`,
  `source/TranSu-bo-anh.dc.html`, `source/canvas.json`; ngoài design: `docs/tham_khao/tran-su.md` + README.

## 2026-11-14.18 — Bộ ảnh nhiều góc NPC khu trò chơi Kỳ Văn Uyển (thiếu nữ hoạt bát, mặt dịu dàng)

- Loại: tài nguyên 3D — ảnh đầu vào (Hunyuan3D-2mv) · luồng/luật (đề xuất). Phiếu đáp ứng: `docs/phieu_thiet_ke/2026-11-13-anh-quan-su.md`.
- Người dùng đổi nhân vật: thay quản sự trung niên bằng **một người trẻ năng động**; trình 3 hướng (`source/QuanSu-huong.dc.html`:
  A thiếu niên kỳ thủ · B thiếu niên áo bó màu hạnh · C thiếu nữ hoạt bát) → chọn **C**, sau đó yêu cầu **nét mặt dịu dàng**. Hồ sơ:
  `docs/tham_khao/npc-ky-van-uyen.md`.
- Nhân vật: thiếu nữ ≈ 16 tuổi, hai búi tóc buộc dải ngọc #3FA58A, áo ngắn giao lĩnh hồng đào #E7A3A8 viền ngọc lục #2B5446 (vạt trái
  đè phải), đai ngọc lục thắt nút trước, váy tới gối #4F8C7A trên quần bó ngà #F4F0E6, giày nâu #3A2418; mắt hiền, mỉm khép miệng.
  Thấp hơn nhân vật chính ≈ 5 %.
- Ảnh: `models/anh/quan-su-{truoc,trai,sau,phai,mat}.png` — Google Gemini (người dùng chạy); nguyên văn 5 câu lệnh: ghi chú
  `quan-su-cau-lenh` trong `source/canvas.json`. Chuẩn hoá Pillow: nền #DDDDDD, bỏ sao Gemini, hệ số thu chung 1,008, đế giày 90 %,
  đỉnh búi 10 % (nghiêng) – 12,6 % (trước). Ảnh duyệt: `screens/QuanSu-bo-anh.png`.
- **Mã NPC giữ `quan-su`** (khớp `npcs` trong đặc tả cảnh); đổi mã là việc phiên code.
- Luật bị chạm — **đề xuất** (phiên code hỏi người dùng rồi sửa sổ + `web/src/zones/dialogs.ts`): **R-NPC-4** đổi tên "Quản sự Kỳ Văn Uyển
  管事" → thiếu nữ chủ trò (gợi ý "Kỳ Muội 棋妹"), xưng "muội" thay "tại hạ", vẫn gọi "đạo hữu"; giọng nhẹ nhàng; các lựa chọn giữ nguyên.
- Bước kế: `bash .claude/skills/tai-nguyen/scripts/nhan-vat.sh quan-su <ra>` → `models/quan-su.glb` (phiên `/tai-nguyen`).
- File: `models/anh/quan-su-*.png` (5), `models/LICENSES.md`, `screens/QuanSu-bo-anh.png`, `source/QuanSu-huong.dc.html`,
  `source/QuanSu-bo-anh.dc.html`, `source/canvas.json`; ngoài design: `docs/tham_khao/npc-ky-van-uyen.md` + README.

## 2026-11-14.17 — Hướng dẫn Khu tự học 自習 (tầng 2 Tàng Thư Các): nút nổi + bảng

- Loại: giao diện · chuỗi. Màn: **Hướng dẫn Khu tự học** (HUD web) — đặc tả `docs/screen_specs.md` mục cùng tên.
- Phiếu đáp ứng: `docs/phieu_thiet_ke/2026-11-14-huong-dan-tu-hoc.md`. Vẽ trong phiên VS Code theo vai thiết kế; người dùng duyệt
  "Ổn, chốt".
- Artboard: `TuHoc-doc-nut`, `TuHoc-doc`, `TuHoc-doc-chua-hoc`, `TuHoc-ngang-nut`, `TuHoc-ngang` (+ `canvas.json`).
- Quyết định: nhãn nút **"Hướng dẫn"**; tên Hán **自習**; dùng nguyên khung Bảng cách chơi (2026-11-13.35); minh hoạ người ngồi
  bồ đoàn + cuộn treo mini 3 mục; ô mẹo lời thủ thư Điển Thư (chân dung `models/anh/thu-thu-mat.png`); chưa học bộ nào → ô báo
  vàng biểu tượng bản đồ. Giữ nhãn "Ngồi" trên bồ đoàn và tên vùng trên cuộn sách (đã chốt).
- Token: không thêm. Chuỗi mới: `studyGuide*` (17).
- Luật: không đổi. Gợi ý cho phiên code: R-VA-4 câu "chưa có nút Hướng dẫn trên biển" → cập nhật khi áp.
- Ảnh: chưa có.

## 2026-11-14.16 — Nhà của ta: vườn theo cảnh (đặc tả HUD) · chữ vòng trận 我家 (Cần code)

- Loại: cảnh 3D — **ngoại hình** (đề xuất, chưa đổi được bằng đặc tả) + sửa ghi chú đặc tả giao diện. Phiên VS Code (`/canh`),
  người dùng nhờ "Sửa cả hai" sau khi soát cảnh 2026-11-14.15 với giao diện 2026-11-14.13.
- **Vườn**: cảnh `nha-ta.json` đặt Vườn phía **đông** (sau cổng trăng), artboard HUD 2026-11-14.13 vẽ vườn bên trái (hình giữ chỗ).
  Giữ cảnh; `docs/screen_specs.md` mục "Nhà của ta" thêm dòng: vị trí ô, dấu ô, camera lấy theo cảnh, không theo nền artboard.
  Không đổi `nha-ta.json`, không đổi mã ô.
- **Chữ trên vòng trận**: vòng trận về ở nhà đang khắc 起源 (Khởi Nguyên) như ở trấn. Đề xuất: ở Nhà của ta khắc **我家**; trấn giữ 起源;
  cảnh vùng khác giữ như hiện tại.
- **Cần code**: `TeleportSpec` thêm trường `text` (chuỗi Hán 1–3 chữ, mặc định `"起源"` — giữ cảnh cũ); `web/src/scene/truyenTong.ts`
  dùng `tp.text` thay hằng `TELEPORT_TEXT` khi vẽ phù hiệu; `specCheck` nhận trường mới; `designPreview.ts` nạp font cho chữ đó.
  Xong thì `design/scene/nha-ta.json` đặt `"teleport": { …, "text": "我家" }` (`/canh`).
- Luật: không chạm (R-NHA-1 chỉ nói có vòng trận).
- `scene:check`: không chạy lại (không đổi đặc tả). Ảnh: không chụp mới.
- File: `docs/screen_specs.md`, `CHANGELOG.md`.

## 2026-11-14.15 — Cảnh: Nhà của ta 我家 (tiểu viện riêng, 12 ô trang trí)

- Loại: cảnh 3D — **bố cục** (cảnh vùng mới `design/scene/nha-ta.json`, mã cảnh `nha-ta`). Đáp ứng kế hoạch
  `docs/tasks/2026-11-14-nha-nguoi-dung.md` NV4. Phiên VS Code làm thay vai thiết kế (`/canh`); **người dùng duyệt trên
  Canvas 3D 2026-11-14**.
- Bố cục: tiểu viện tường vôi 32 × 26 (x −16 … 16, z −14 … 12), cổng mái ngói giữa tường nam (biển "Nhà của ta"), tường
  thấp 2,2 m x 6,5 có cổng trăng "Vườn" chia **Sân trước** (tây) và **Vườn** (đông). Nhà chính `chinh-phong` kiểu mới
  **`nha-o`** (nhà ở 3 gian 正房, một tầng, gian giữa mở vào được, trong trống) tâm (0; −8) 10,5 × 6. Lối lát từ cổng lên
  thềm + nhánh sang cổng trăng và vào vườn. Tùng (−12,5; −10,5), trúc (−13; 8,5) trong sân; trúc mao ba phía ngoài tường.
  Vòng trận về (0; 7) r 4; người chơi bắt đầu (0; 2). Trời sáng xám xanh, sương 18–75, nền gạch vuông màu rêu.
- Khu (`site.areas`): Chính phòng 正房, Vườn 園, Sân trước 前院.
- Ô trang trí (`decorSlots`, R-NHA-2) — 12 ô: **trong** ×3 (−3,2; −9,8) · (0; −10) · (3,2; −9,8) sát tường sau nhà; **san**
  ×3 (−3,5; −2) · (3,5; −2,6) · (−7; 3,5); **vuon** ×6 (9; −11) · (13; −11) · (11; −7) · (14; −4) · (10,5; 4) · (14; 8).
  Mã ô là khoá lưu nhà (R-NHA-3) — **không đổi mã**.
- Luật: R-NHA-1 (vòng trận về, nơi trên bản đồ — mục 2026-11-14.13), R-NHA-2 (ô, loại ô), R-VA-* (tường viện, nhà
  `nha-o` va chạm tường + cột hiên) — không lệch.
- `scene:check`: Không có lỗi (mọi cảnh). Hiệu năng Canvas 3D (chưa có vật trang trí): trên xuống 55 draw call ·
  21,5k tam giác; cả sân 54 draw call. Đặt đủ 12 ô: thêm ≤ 14 draw call · ≤ 5,6k tam giác (vật 1 draw call, đèn lồng /
  tranh chữ 2) + dấu ô 6 draw call khi trang trí → vẫn < 80.
- Cần code: kiểu nhà `nha-o` (đã có, `web/src/scene/kien_truc/nha_o.ts`); hình 13 vật + dấu ô (NV6 — `scene/decorItems.ts`,
  `scene/decorLayer.ts`); ghép chế độ trang trí + HUD (NV8), nơi trên bản đồ (NV9).
- Canvas 3D: không đăng bản này (theo yêu cầu). Ảnh: `screens/Canh-nha-ta.png` (cả sân), `screens/Canh-nha-ta-tren.png`
  (trên xuống). Ảnh trong nhà (`?nv=0,-8.5`) chụp headless ra trang trắng — chưa có.
- File: `scene/nha-ta.json`, `screens/Canh-nha-ta.png`, `screens/Canh-nha-ta-tren.png`, `CHANGELOG.md`.

## 2026-11-14.14 — Cảnh: tiệm Tạp hoá 雜 bên lối Cổng Trấn (Khởi Nguyên Trấn)

- Loại: cảnh 3D — **bố cục**. Đáp ứng kế hoạch `docs/tasks/2026-11-14-van-tien.md` NV10, quyết định 1 (người dùng đã chọn
  hướng A: tiệm mới kiểu `cua-hang` biển 雜 trong trấn, mở bằng nút nổi "Vào tiệm"). Phiên VS Code làm thay vai thiết kế
  (`/canh`); người dùng duyệt hướng, **chưa duyệt trên Canvas 3D** — xem trên app sau khi gộp.
- `design/scene/scene.json`:
  - `buildings` thêm `{ "id": "tap-hoa", "kind": "cua-hang", "x": -11, "z": 30, "w": 8, "d": 6, "rotY": 90, "title": "Tạp hoá",
    "roofColor": "#3b3f44", "sign": "雜", "goods": "thung" }` — 2 gian, mặt tiền mở nhìn +x ra lối lát đá Cổng Trấn
    (x −4 … 4); chiếm x −14 … −8, z 26 … 34, mặt tiền đúng mép sân lát x −8.
  - `site.areas` "Cổng Trấn": `from` [−8, 17] → [−15, 17] — đứng trong tiệm chip vẫn ghi Cổng Trấn.
- Vì sao chỗ này: khảo cứu `docs/tham_khao/tien-ich-giao-luu.md` (hướng A) đặt **phố chợ dọc lối vào** (cửa hàng 2 tầng
  hai bên lối 8 m, kiểu 廟前街); người chơi bắt đầu ở (0; 36) đi thẳng lên cổng nên thấy tiệm ngay bên trái. Nền đã phẳng
  (bục x −53 … −8, z 18 … 42), không chắn lối 8 m, cách tùng (−11; 22) / (−11; 38) 4 m, đèn đá (−4,5; 27,5) 3,5 m, tường trấn
  z 17 cách 9 m. Phía đông lối để trống cho dãy tiệm sau (mép đông chưa san phẳng). Giọng C5: ngói xám, gỗ sẫm, cờ dọc.
- Nhận biết cho nút "Vào tiệm" (NV11): **mã nhà `tap-hoa`** — `cua-hang` là nhà vào được, `world.rooms` có phòng
  `zoneId === "tap-hoa"` (sàn `floor`). Không thêm trường đặc tả. **Không đổi mã này** (code NV11 sẽ dựa vào).
- Luật: `R-VA-*` (va chạm cửa hàng như hai tiệm Giang Nam), `R-HUD-1/3` (khu Cổng Trấn mở rộng) — không lệch.
- `scene:check`: Không có lỗi (mọi cảnh). Hiệu năng Canvas 3D: trên xuống 146 draw call · 116k tam giác (≤ 150 / 150k, sát
  trần — thêm tiệm ở trấn nên làm atlas biển trước); góc chơi trước cổng 80 draw call · 55k.
- Cần code: không (NV11 làm nút "Vào tiệm").
- Canvas 3D: chưa đăng bản này (theo yêu cầu). Ảnh: `screens/Canh-tap-hoa.png`.
- File: `scene/scene.json`, `screens/Canh-tap-hoa.png`, `CHANGELOG.md`; file sinh `web/src/fonts/han*` (thêm 雜).
## 2026-11-14.13 — Nhà của ta 我家: nơi trên bản đồ, nút Trang trí, chế độ trang trí

- Loại: giao diện · chuỗi · dữ liệu (bản đồ). Màn: **Nhà của ta** (HUD web) + **bản đồ truyền tống** (nơi mới). Đặc tả:
  `docs/screen_specs.md` mục cùng tên.
- Phiếu đáp ứng: `docs/phieu_thiet_ke/2026-11-14-nha-nguoi-dung.md` (mục 1–3; mục 4 thẻ tên khu bỏ theo R-HUD-3).
- Vẽ trong phiên VS Code theo vai thiết kế; người dùng duyệt "Ổn, chốt".
- Artboard: `NhaTa-ban-do`, `NhaTa-doc`, `NhaTa-doc-trang-tri`, `NhaTa-doc-o-trong`, `NhaTa-doc-o-co-vat`, `NhaTa-doc-the-khoa`,
  `NhaTa-ngang`, `NhaTa-ngang-o` (+ `canvas.json`).
- Quyết định:
  - Bản đồ: "Nhà của ta" ở góc trên phải **Trung Nguyên** (1190; 560), gần Khởi Nguyên Trấn; vùng chạm **r 80** riêng (để không chồng
    r 105 của trấn) → `ban-do.json` `noi` có thể mang `r` riêng; code đọc `r` từng nơi (trước dùng chung 105).
  - Nút "Trang trí" nằm cạnh nút Trò chuyện (dọc trên, ngang trái); chế độ trang trí ẩn cụm điều khiển, giữ ví, có viên nhắc + "Xong".
  - Dấu ô = vòng elip trên nền + nút tròn nổi có huy hiệu loại ô; bảng danh mục dọc nửa dưới / ngang cột phải; thẻ vật dùng lại kiểu
    2026-11-14.12 (khoá → chỉ dẫn Tạp hoá, không mua trong nhà).
- Dữ liệu: `scene/ban-do/ban-do.json` (+ nơi `nha-ta`, vùng trung-nguyen), `scene/ban-do/ve-ban-do.html` (biểu tượng + `r` riêng),
  `scene/ban-do/ban-do-goc.png` vẽ lại, `screens/BanDo-trang-thai.png` vẽ lại.
- Token: không thêm. Chuỗi mới: `homeName`, `decor*` (11).
- Luật bị chạm: không đổi — R-NHA-1 (đi từ bản đồ, luôn mở), R-NHA-2 (ô / đặt / thay / gỡ, đứng yên, xoay camera) khớp. Ghi chú cho
  phiên code: ví dụ R-NHA-1 có thể nêu toạ độ chạm (1190; 560) r 80. Thẻ khoá theo đề xuất R-NHA-4 của 2026-11-14.12.
- Cảnh 3D của nhà (`design/scene/nha-ta.json`, vị trí ô) chưa có — việc của `/canh`; nền artboard là hình vẽ giữ chỗ.

## 2026-11-14.12 — Văn tiền 文錢: ví HUD, hiệu ứng nhận tiền, Tạp hoá 雜貨, thẻ vật khoá ở nhà

- Loại: giao diện · token · chuỗi · dữ liệu (bảng giá đề xuất) · luồng/luật (đề xuất). Màn: **Ví Văn tiền + hiệu ứng** (HUD
  web + Flutter), **Tạp hoá** (Flutter, mới), **Danh mục trang trí — thẻ vật** (mở rộng phiếu `2026-11-14-nha-nguoi-dung`).
  Đặc tả: `docs/screen_specs.md` ba mục cùng tên.
- Phiếu đáp ứng: `docs/phieu_thiet_ke/2026-11-14-van-tien-cua-hang.md` (phiếu còn trong máy, chưa lên GitHub — phiên code
  đang soạn; dòng "Đã vẽ" ghi ở bản trong máy). Ý tưởng gốc: `docs/y_tuong/2026-11-14-van-tien.md` (hướng A).
- Vẽ trong phiên VS Code theo vai thiết kế (người dùng dán phiếu, duyệt "Ổn, chốt").
- Artboard: `VanTien-HUD-doc`, `VanTien-HUD-ngang`, `VanTien-vi-trang-thai`, `VanTien-hieu-ung`, `CuaHang-doc`,
  `CuaHang-doc-ngheo`, `CuaHang-doc-xac-nhan`, `CuaHang-doc-vua-mua`, `CuaHang-doc-het`, `CuaHang-ngang`,
  `TrangTri-the-vat` (+ `canvas.json`).
- Quyết định:
  - Ví ở **góc trên phải** (dọc + ngang), viên kính 36. Không trái R-HUD-1 (chỉ cấm chip tên khu + nút góc nhìn).
  - Đồng xu lỗ vuông vàng đồng; xu bay khắc chữ vừa học ở mặt sau; xu trong ví không khắc.
  - Màn Flutter che HUD → hiệu ứng dùng **ví tạm** trượt vào góc trên phải màn Flutter.
  - Tạp hoá là màn Flutter cùng họ Danh mục sách; giá ghi số + số chữ Hán (…文).
  - **Không mua trong nhà**: thẻ khoá ở danh mục trang trí chỉ dẫn ra Tạp hoá.
  - Hình vật trong thẻ là bản vẽ phẳng giữ chỗ — phiên code có thể thay ảnh chụp vật 3D.
- Token mới: `color.coin-rim` #A9802F, `color.coin-ink` #5A3E12 (đồng xu); `color.slate-muted` #5E6A70 (đã dùng từ các mục
  trước, nay đặt tên); `size.wallet` 36.
- Chuỗi mới (`l10n/vi.arb`): `coinName`, `wallet*`, `reward*`, `shop*`, `slotGarden/Yard/Indoor`, `decor*`.
- Dữ liệu — **bảng giá đề xuất** (`web/src/zones/decor.ts` `price`): Trúc cảnh 30 · Đèn lồng 30 · Tranh chữ 40 · Chậu lan 50 ·
  Mai 60 · Lư hương 70 · Tùng 80 · Án đọc 90 · Bàn trà 100 · Kệ sách 120 · Bình phong 150 · Đá Thái Hồ 160 · Ao sen 200.
- Luật bị chạm — **đề xuất** (phiên code hỏi người dùng rồi sửa sổ):
  - Nhóm mới **R-TIEN-*** theo ý tưởng (nguồn + mức thưởng, trần trò 60 / ngày, mua: đủ tiền → trừ → vào sở hữu, không âm,
    không mất khi nghỉ) — thêm: số xu bay = 1 / 5 Văn tiền (tối đa 5) chỉ là hiệu ứng, không ảnh hưởng số dư.
  - **R-NHA-4**: người mới sở hữu sẵn **Trúc cảnh, Đèn lồng, Tranh chữ**; các vật khác mua ở Tạp hoá với giá trên; thẻ chưa
    có hiện khoá + giá, không đặt được.
  - **R-NHA-2**: giữ "một vật đặt được ở nhiều ô" — mua một lần là đủ (bỏ cụm "tới khi có tiền tệ").
  - Người dùng đã duyệt ("Ổn, chốt").
- Ảnh: chưa có.

## 2026-11-14.11 — Bộ ảnh nhiều góc NPC Tiểu nhị 小二 (hướng A trà bác sĩ trẻ 茶博士)

- Loại: tài nguyên 3D — ảnh đầu vào (Hunyuan3D-2mv). Phiếu đáp ứng: `docs/phieu_thiet_ke/2026-11-13-anh-tieu-nhi.md`.
- Mã mục: phiên thiết kế ghi `.7`; khi gộp nhánh (2026-11-14) đổi thành `.11` vì máy VS Code đã dùng .7 cho "Bản đồ truyền tống: chỉ chữ Việt…".
- Người dùng chưa ưng mô tả phiếu cũ (áo lam, khăn trắng vắt vai, kiểu tiểu nhị trên phim) → khảo cứu `docs/tham_khao/tieu-nhi.md`
  (3 hướng, artboard `TieuNhi-huong`) → người dùng chọn **A "trà bác sĩ trẻ"**: khăn vấn nâu sẫm #4A4038 thắt nút + 2 đuôi sau gáy,
  áo ngắn màu trà #B07A4A cổ giao lĩnh vạt trái đè phải, **dây tháp tay áo 襻膊 đỏ son #A8322A** buộc tay áo, chéo chữ X sau lưng,
  đai nâu #3A2418, tạp dề chàm #3F5873, khăn lau ngà gài hông, quần nâu #5A4636 + xà cạp ngà, giày đen. Màu ấm — tách khỏi Mặc
  Ông (chàm), Tiểu Mặc (trắng), thủ thư (thanh lục).
- Ảnh: `models/anh/tieu-nhi-{truoc,trai,sau,phai,mat}.png` — Google Gemini (người dùng chạy). Câu lệnh: ảnh trước đính kèm
  `anh/nhan-vat-truoc.png` ("NEW character in exactly the same 3D vinyl toy style… young Song-dynasty teahouse server… red cloth cord
  … crosses in an X on the back… A-pose… orthographic… plain #DDDDDD"); trái / sau / phải / cận mặt mỗi ảnh một cuộc trò chuyện mới,
  đính kèm ảnh trước. Nguyên văn cả 5 câu: ghi chú `tieu-nhi-cau-lenh` trong `source/canvas.json`.
- Chuẩn hoá (Pillow): tách nền xám nối mép ảnh, nền #DDDDDD, bỏ sao Gemini, 4 góc chung hệ số thu 0,978, đế giày 90 %, đỉnh đầu
  10 % (sau, búi cao nhất) – 11,6 % (trước), trục thân theo chân giữa ảnh; PNG 1024 × 1024. Ảnh duyệt: `screens/TieuNhi-bo-anh.png`.
- **Lưu ý cho `/tai-nguyen`**: khăn lau ở hông **trái** nhân vật (câu lệnh ghi phải) nhưng **khớp cả 4 góc** — giữ. Đuôi khăn vấn
  rủ cạnh má ở ảnh trước: mảnh nhỏ, có thể dính mặt khi dựng.
- Bước kế: `bash .claude/skills/tai-nguyen/scripts/nhan-vat.sh tieu-nhi <ra>` → `models/tieu-nhi.glb` (phiên `/tai-nguyen`).
- File: `models/anh/tieu-nhi-*.png` (5), `models/LICENSES.md`, `screens/TieuNhi-bo-anh.png`, `source/TieuNhi-bo-anh.dc.html`,
  `source/TieuNhi-huong.dc.html`, `source/canvas.json`; ngoài design: `docs/tham_khao/tieu-nhi.md` + README (khảo cứu).

## 2026-11-14.10 — Ngồi ôn: nút, cuộn sách trên tay, bảng chọn (cuộn treo), màn Bộ đã học

- Loại: giao diện · chuỗi · luồng/luật (đề xuất). Màn: **Ngồi ôn** (HUD web + vật 3D + bảng chọn Flutter) và **Bộ đã
  học** (Flutter) — đặc tả `docs/screen_specs.md` hai mục cùng tên.
- Phiếu đáp ứng: `docs/phieu_thiet_ke/2026-11-13-ngoi-on.md`.
- Mã mục: phiên thiết kế ghi `.6`; khi gộp nhánh (2026-11-14) đổi thành `.10` vì máy VS Code đã dùng .1 → .8 (người dùng chọn giữ số bên máy).
- Artboard: `NgoiOn-doc-ton-mon`, `NgoiOn-doc-rung-truc`, `NgoiOn-doc-chua-hoc`, `NgoiOn-doc-du-50`,
  `NgoiOn-ngang-ton-mon`, `NgoiOn-ngang-chua-hoc`, `NgoiOn-nut-trang-thai`, `NgoiOn-cuon-sach`, `BoDaHoc-doc`,
  `BoDaHoc-doc-day`, `BoDaHoc-ngang` (+ `canvas.json`).
- Quyết định:
  - Bảng chọn là **cuộn treo** (giấy `map-paper` giữa hai trục gỗ, đầu trục ngọc viền vàng, ấn son 溫故) — cùng họ với
    cuộn sách trên tay và cuộn bản đồ. Đặt **nửa trên** (dọc) / **bên phải** (ngang) để luôn thấy nhân vật ngồi cầm cuộn;
    cảnh tối 16 %; cần điều khiển, cụm nút, nút Trò chuyện ẩn khi bảng mở.
  - Mục mờ: viền nét đứt + dòng lý do có biểu tượng (không chỉ giảm độ mờ — chữ vẫn đọc được ≥ 4,5:1).
  - Cuộn sách trên tay: cuộn tay mở ngang, trục 0,22 m, giấy 0,26 × 0,18, tâm cao 0,30 trước ngực 0,18, ngửa 30°; nhịp mở
    0,3 → 1 s; bỏ chữ Hán trên đầu lúc nhập định (mục 2026-11-13.19).
  - Bộ đã học: lưới ô (chữ, tên, 7 chấm bậc nhớ theo R-ON-1, hạn ôn), bộ đến hạn viền son.
- Token: không thêm (dùng scroll-wood, map-paper, jade, gold, lacquer, frost*). Màu chữ mờ `#5E6A70` đã dùng ở các mục
  trước — phiên code xem có nên thành token `slate-muted`.
- Chuỗi (`l10n/vi.arb`): đổi `actionSit` "Ngồi ôn", `actionSitting` "Đang ôn", `actionSitLabel` "Ngồi ôn"; **bỏ**
  `actionCultivate`, `actionCultivating`, `actionCultivateLabel`; thêm `actionSit*Label`, `reviewScroll*`, `reviewDue*`,
  `learnNew*`, `learnAt*`, `learnAllDone*`, `viewLearned*`, `hintGoForest`, `standUp`, `learned*`.
- Luật bị chạm — **đề xuất** (phiên code hỏi người dùng rồi sửa sổ):
  - **R-ON-8**: chưa học bộ nào → mục Ôn ghi "Chưa có bộ nào để ôn" (thay "Hôm nay đã ôn xong") và bảng có thêm dòng gợi ý
    "Chưa học bộ nào. Đến Truyền Tống Đài, chọn Rừng trúc rồi Ngồi ôn để học bộ đầu tiên." Ôn khi n = 0 không ghi "(0)".
    Không mục nào dùng được → không mục nào nổi bật.
  - **R-ON-8 / R-VUNG-3**: khi bảng mở, ẩn cần điều khiển, cụm nút hành động, nút Trò chuyện.
  - Người dùng đã duyệt bố cục ("Ổn, chốt").
- Ảnh: chưa có (nền cảnh là hình vẽ giữ chỗ).

## 2026-11-14.9 — Trò chuyện kênh chung (nút, ô nhập, khung kênh, bong bóng trên đầu)

- Loại: giao diện · chuỗi. Màn: **Trò chuyện kênh chung** (HUD web) — đặc tả `docs/screen_specs.md` mục cùng tên.
- Mã mục: phiên thiết kế ghi `.1`; khi gộp nhánh (2026-11-14) đổi thành `.9` vì máy VS Code đã dùng .1 cho "Tường mỏng…".
- Phiếu đáp ứng: `docs/phieu_thiet_ke/2026-11-14-tro-chuyen-kenh-chung.md` (phiếu còn trong máy, chưa lên GitHub — phiên
  code đang soạn; dòng "Đã vẽ" ghi ở bản trong máy).
- Artboard: `Chat-doc` (đi lại: khung thu gọn + bong bóng mình / NPC), `Chat-doc-go` (đang gõ, bàn phím, khung mở rộng,
  52/60), `Chat-ngang` (bong bóng chồng → đẩy lên + vạch nối), `Chat-ngang-go`, `Chat-trang-thai` (5 trạng thái ô nhập,
  khung rỗng / đầy + "Tin mới", bong bóng 1 từ / 57 chữ / Hán + Việt / NPC, vòng đời 6 s, nút thường / nhấn, khi nào
  ẩn). Nền giữ chỗ: ảnh Canvas 3D mới tải lên canvas (`chat-nen-doc.png`, `chat-nen-ngang.png`).
- Quyết định thiết kế (phiếu để ngỏ):
  - Nút "Trò chuyện" tròn 48 bên phải ngay trên cụm hành động (ngón cái với tới; góc trên trống theo `R-HUD-1`).
  - Khung thu gọn trái trên joystick, không bắt chạm (`R-DIEU-1`), mờ hết sau 10 s im lặng.
  - **Gửi xong đóng ô nhập** (thấy ngay bong bóng của mình).
  - Đếm chữ chỉ hiện từ 50; quá 60 không cắt chữ — báo đỏ, Gửi mờ. Gửi dồn < 1,5 s: Gửi mờ + vòng chờ.
  - Bong bóng 3 kiểu: mình viền `jade`, người khác kính, NPC giấy viền vàng. Chồng nhau → bong bóng cũ hơn đẩy lên.
  - Tên kênh "Kênh chung" + 傳音; tên mình "Ta".
- Thành phần mới (`docs/components.md`): nút Trò chuyện, khung thu gọn, khung mở rộng, ô nhập + Gửi, bong bóng. Token: không
  thêm.
- Chuỗi mới (`l10n/vi.arb`): `chatOpen`, `chatChannel`, `chatHint`, `chatSend`, `chatClose`, `chatEmpty`, `chatEmptySub`,
  `chatSelf`, `chatCount`, `chatTooLong`, `chatWait`, `chatNew`.
- Luật: không đổi. Theo `R-CHAT-1/2/3` (đang "chờ"), `R-DIEU-1`, `R-NPC-2`, `R-HUD-1`, `R-MAN-1`. Đề xuất ghi thêm vào
  `R-CHAT-3` (phiên code hỏi người dùng): khung thu gọn tự mờ sau 10 s im lặng; gửi xong ô nhập đóng.
- File: `source/Chat-*.dc.html` (mới), `source/canvas.json`, `docs/screen_specs.md`, `docs/components.md`, `l10n/vi.arb`.
## 2026-11-14.8 — Đổi tên: app "Tiểu Mặc 3D", trung tâm "Khởi Nguyên Trấn"

- Loại: chuỗi · dữ liệu (cảnh, bản đồ) · luồng/luật (chỉ chữ). Phiên VS Code (`/lead`, kế hoạch
  `docs/tasks/2026-11-14-doi-ten-khoi-nguyen-tran.md`); người dùng: "không muốn tên là văn uyên tông nữa mà cả ứng dụng
  tên Tiểu Mặc 3D còn phần trung tâm hãy tìm 1 cái tên khác phù hợp với vai trò của nó" → chọn **Khởi Nguyên Trấn**
  起源鎮 (nơi chung, ai cũng bắt đầu ở đây, trung tâm nối đi mọi vùng); đổi luôn tên khu kiểu môn phái. Chỉ tên hiển thị
  (mã `van-uyen`, `tong-mon`, gói `hoc_xa_3d` giữ).
- Tên app trên máy: "Học Xá 3D" → **"Tiểu Mặc 3D"** (Android, iOS, web, tiêu đề trang).
- `scene.json`: `site.name` Văn Uyên Tông → Khởi Nguyên Trấn, biển cổng 文淵宗 → 起源鎮; khu Sơn Môn 山門 → **Cổng Trấn**
  鎮門, Ngoại Môn 外門 → **Quảng Trường** 廣場, Nội Môn 內門 → **Thượng Trấn** 上鎮.
- Bản đồ: nơi `van-uyen` → "Khởi Nguyên Trấn" (Hán 起源), vẽ lại giấy. Phù hiệu vòng trận 文淵 → 起源.
- Chuỗi (`l10n/vi.arb`): `siteName`, `siteHan`, `areaNgoaiMon`, `areaSonMon`, `placeVanUyen`, `dailyEyebrow`, màn tải
  "Đang mở sơn môn…" → "Đang mở đường…". Lời thoại Tiểu Mặc / Mặc Ông viết lại theo vai trấn chung.
- Luật: 14 quy tắc chỉ đổi chữ (tông môn → trấn, tên khu) — sổ + tài liệu online, đã `--mark-synced`.
- File: `scene/scene.json`, `scene/ban-do/{ban-do.json,ve-ban-do.html,ban-do-goc.png}`, `screens/BanDo-trang-thai.png`,
  `l10n/vi.arb`. Tài liệu cũ (`scene/tong_mon.md`, `hanh_trinh.md`, mục CHANGELOG cũ) giữ tên cũ như lịch sử.

## 2026-11-14.7 — Bản đồ truyền tống: chỉ chữ Việt, bỏ đường toả về trung tâm

- Loại: giao diện (tấm giấy bản đồ). Phiên VS Code làm thay thiết kế; người dùng: "trên bản đồ bỏ tiếng trung và các
  đường nối đến trung tâm".
- Bỏ mọi chữ Hán trên giấy: tên vùng, tên nơi, dấu triện 文淵行旅, chữ 北 trên la bàn (→ "B"), triện 家 trên biểu tượng
  Văn Uyên Tông. Tên nơi chỉ còn tiếng Việt 46/700 `slate` viền giấy, cách tâm biểu tượng 76. Tên vùng: tiếng Việt in hoa
  46/700 giãn 12 px, mờ .42; vùng chưa khám phá giữ một dòng "MẠC BẮC · chưa khám phá".
- Bỏ quan đạo từ Văn Uyên Tông tới các nơi và đường cụt Văn Uyên → Lĩnh Nam. Giữ: đường biển Giang Nam → Bồng Lai, đường
  cụt từ các nơi vào vùng chưa khám phá (Tơ lụa → tây, Rừng trúc → Điền Nam, Trường Thành → Mạc Bắc qua cổng).
- Vị trí tên vùng dời theo chữ Việt dài hơn: Tây Vực (190; 538) · Kinh Kỳ (1560; 140) · Trung Nguyên (990; 925) · Ngô Việt
  (1420; 1050) · Đông Hải (1850; 1010).
- Toạ độ nơi, vùng chạm, ghim, huy hiệu: không đổi so với .6. `ban-do.json` giữ `han` (thẻ HUD "sắp mở" vẫn dùng). Cần
  code: không — `npm run build`.
- File: `scene/ban-do/ve-ban-do.html`, `ban-do-goc.png`, `ban-do.json` · `screens/BanDo-trang-thai.png` · `docs/screen_specs.md`.

## 2026-11-14.6 — Bản đồ truyền tống: thế giới chia vùng, mỗi cảnh là một điểm trong vùng

- Loại: giao diện (tấm giấy bản đồ) · dữ liệu (toạ độ + danh sách vùng). Phiên VS Code làm thay thiết kế; người dùng:
  "các vùng đất vẫn đang lớn… phải phân thành các vùng và các map hiện tại chỉ là 1 phần của vùng đó… trên nền 1 bản đồ
  có ý nghĩa chứ không phải chỉ cách thể hiện 7 vùng".
- **Nền = các miền** (theo địa lý Trung Hoa cổ, phân vùng nhiễu, ranh nét mực nâu đứt): 西域 Tây Vực (tơ lụa) · 燕雲 Yên
  Vân (Trường Thành) · 京畿 Kinh Kỳ (Tử Cấm Thành) · 中原 Trung Nguyên (Văn Uyên Tông, nhà) · 巴蜀 Ba Thục (Rừng trúc —
  "biển trúc" Thục Nam) · 吳越 Ngô Việt (Giang Nam) · 東海 Đông Hải (Bồng Lai). **Chưa khám phá** (giấy gạch chéo, chỗ cho
  nơi mới): 漠北 Mạc Bắc (bắc Trường Thành) · 嶺南 Lĩnh Nam · 滇南 Điền Nam.
- Tên vùng: Hán 96 mờ (.30) giãn 18 px + tên Việt in hoa 32 giãn 6 px (.62); vùng chưa khám phá một dòng "漠北 MẠC BẮC ·
  chưa khám phá" (Hán 40, Việt 26).
- **Nơi = điểm nhỏ**: biểu tượng × 0,6 trên đế elip giấy 184 × 52; tên Hán 56 / Việt 40 cách tâm 72; vùng chạm r 105.
  Toạ độ: Tơ lụa (380; 300) · Trường Thành (960; 225) · Tử Cấm Thành (1450; 290) · Rừng trúc (480; 770) · Văn Uyên
  (1000; 680) · Giang Nam (1450; 760) · Bồng Lai (1880; 610).
- Giữ từ .5: quan đạo toả từ nhà (dừng trước biểu tượng), đường biển + thuyền sang Bồng Lai, đường cụt nét đứt vào vùng
  chưa khám phá (Mạc Bắc qua cổng tường, Lĩnh Nam, Điền Nam, tây), Trường Thành = ranh Mạc Bắc. Sông Hoàng Hà / Trường
  Giang vắt ngang các miền.
- Lớp trạng thái theo cỡ mới: ghim dx −72 dy −40 r 52; huy hiệu dx 62 dy −62 r 28.
- `ban-do.json` thêm `vung` (id, Hán, tên, `noi` thuộc vùng, `chuaKhamPha`) — để tra khi thêm nơi; code chưa đọc.
  Cần code: không — `npm run build` (bộ cắt font lấy thêm chữ Hán tên vùng).
- Ở màn dọc tên nơi ≈ 7 px (Việt 40 trên giấy rộng 352) — nhỏ; hướng sau: bản đồ kéo / phóng được (cần code).
- File: `scene/ban-do/ve-ban-do.html`, `ban-do-goc.png`, `ban-do.json` · `screens/BanDo-trang-thai.png` · `docs/screen_specs.md`.

## 2026-11-14.5 — Bản đồ truyền tống: nối các khu thành một thế giới

- Loại: giao diện (tấm giấy bản đồ) · dữ liệu (toạ độ). Phiên VS Code làm thay thiết kế; người dùng: "cách trình bày của
  các vùng đất đang tách rời chứ chưa có logic nào".
- **Quan đạo toả từ nhà**: Văn Uyên Tông ở giữa, mỗi khu một đường đất (viền nâu 20 px, lòng #F3E9D2 9 px) về nhà — hình
  sao, không thứ tự (khác đường "rắn" cũ). Đường chỉ chạy giữa mép hai khu, không xuyên biểu tượng / chữ; đường lên
  Trường Thành vào sườn đông của khu để tránh nhãn.
- **Đường biển**: Giang Nam → bến bờ đông → nét đứt trắng + thuyền sang đảo Bồng Lai; một tuyến mờ ra khơi phía đông.
- **Đường cụt vào sương** (chỗ cho nơi mới): Tơ lụa → tây, Rừng trúc → tây nam, Văn Uyên → nam, Trường Thành → bắc (qua
  cổng trên tường), Giang Nam → nam; nửa sau nét đứt mờ dần, cuối đường có sương.
- **Trường Thành** chạy dọc dãy núi phía bắc (y ≈ 78), tháp canh cách 200 px, chừa cổng ở x 1000.
- Giãn khu: elip khu rx 190 · ry 180 (tâm dưới biểu tượng 60); bờ biển dời đông 90 px. Toạ độ: Tơ lụa (470; 320) ·
  Trường Thành (1000; 230) · Tử Cấm Thành (1500; 320) · Rừng trúc (500; 790) · Văn Uyên (1000; 700) · Giang Nam
  (1480; 800) · Bồng Lai (1880; 640). Cần code: không — `npm run build`.
- File: `scene/ban-do/ve-ban-do.html`, `ban-do-goc.png`, `ban-do.json` · `screens/BanDo-trang-thai.png` · `docs/screen_specs.md`.

## 2026-11-14.4 — Bản đồ truyền tống: khu nhỏ lại, chừa đất chưa khám phá

- Loại: giao diện (tấm giấy bản đồ) · dữ liệu (toạ độ). Phiên VS Code làm thay thiết kế; người dùng: "các vùng đất trên
  bản đồ hiện quá lớn tôi muốn nhỏ hơn vì sau này còn có những chỗ khác".
- Mỗi khu chỉ chiếm một mảng elip quanh biểu tượng (rx 205 · ry 185, tâm dưới biểu tượng 45 px, mép uốn nhiễu); phần đất
  còn lại là **đất chưa khám phá**: giấy #ECE5D3, vân gạch chéo mờ, núi xám nhạt, sương — chỗ cho nơi mới (rìa tây, rìa
  nam, khe giữa các khu, biển đông). Đảo Bồng Lai nhỏ lại (150 × 130).
- Biểu tượng × 0,8; nhãn Hán 92 → 74, Việt 62 → 50, cách tâm biểu tượng 150 → 120. Vùng chạm r 150 → **130**.
- Toạ độ (cũ → mới): Tơ lụa (330; 300) → (560; 330) · Trường Thành (950; 230) → (1000; 250) · Tử Cấm Thành (1450; 280) →
  (1400; 330) · Rừng trúc (300; 780) → (600; 760) · Văn Uyên (820; 720) → (1000; 680) · Giang Nam (1300; 770) → (1390; 760) ·
  Bồng Lai (1850; 700) → (1830; 640).
- Lớp trạng thái theo cỡ mới: ghim (dx −95, dy −50, r 66); huy hiệu đồng hồ (dx 82, dy −82, r 34). Cần code: không (code
  đọc số từ `ban-do.json`) — `npm run build`.
- Ở màn dọc chữ nhỏ hơn ≈ 20 % (Việt ≈ 9 px trên giấy rộng 352). Nếu khó đọc → hướng sau: bản đồ kéo / phóng được (cần code).
- File: `scene/ban-do/ve-ban-do.html`, `ban-do-goc.png`, `ban-do.json` · `screens/BanDo-trang-thai.png` · `docs/screen_specs.md`.

## 2026-11-14.3 — Nhãn tên trên đầu nhân vật: chữ trơn viền mực

- Loại: giao diện (thành phần HUD). Phiên VS Code làm thay thiết kế; người dùng: "thay đổi phong cách hiện tên sao cho
  chuyên nghiệp" → chọn **chữ trơn viền tối** (trong 3 hướng: chữ trơn · chữ trơn + danh hiệu · thẻ tên cổ trang).
- Cũ → mới: pill cao 24, nền `frost` .88, chấm vàng 4 px, chữ 12/700 `slate` → không nền / khung / chấm; chữ 13/700 ngà
  #F4F1EA, giãn .02em, viền mực .6 px, bóng 0 1 2 px `slate` .85 + quầng 6 px .45.
- Kèm sửa lỗi L-11: nhãn ẩn khi bản đồ truyền tống / màn tải / bài học phủ cảnh.
- Đã áp: `web/src/style.css` `.label`, `web/index.html` (bỏ chấm). Luật: không đổi.
- File: `docs/components.md`, `docs/screen_specs.md`.

## 2026-11-14.2 — Bản đồ truyền tống: lục địa chia khu + ghim đầu nhân vật chính (bỏ vòng tròn, bỏ triện 此)

- Loại: giao diện (tấm giấy bản đồ) · dữ liệu (toạ độ `ban-do.json`). Phiên VS Code (`/canh`), người dùng: "đổi phong
  cách bản đồ hiện nay thành 1 bản đồ với các khu chứ không theo thứ tự như hiện tại" → chọn **lục địa địa lý**; mở khoá
  "tự do" — đã đúng từ trước (R-HANH-1 không khoá theo tiến độ), không đổi luật.
- Giấy 2048 × 1152 vẽ lại bằng `ve-ban-do.html`: mỗi nơi một vùng đất màu riêng (ranh giới uốn tự nhiên, nét mực nâu,
  dải đậm 14 px trong mép), đại lục phía tây + biển đông, Bồng Lai là đảo ngoài khơi; bỏ đường chấm nối + dòng sông
  "rắn"; thêm sông Hoàng Hà / Trường Giang, la bàn 北, trang trí nhỏ theo khu (đồi cát, núi, ruộng, ao). Biểu tượng và cỡ
  nhãn giữ như .9; font lấy từ `web/node_modules/@fontsource` (vẽ lại không cần mạng); `?xuat` để xuất PNG headless.
- Toạ độ (tâm biểu tượng, r 150 giữ nguyên): Văn Uyên (260; 730) → **(820; 720)** · Rừng trúc (760; 730) → **(300; 780)** ·
  Giang Nam (1260; 730) → **(1300; 770)** · Bồng Lai (1760; 730) → **(1850; 700)** · Trường Thành (1760; 270) →
  **(950; 230)** · Tử Cấm Thành (1160; 270) → **(1450; 280)** · Tơ lụa (560; 270) → **(330; 300)**. `trangThai` giữ (mục
  `khoa` thừa — code đã bỏ). Ghi chú .11 (chấm vàng Rừng trúc đè chữ "lụa") hết: chấm ở (300; 630), nhãn Tơ lụa dừng 610.
- **Lớp trạng thái** (người dùng: "không thích biểu tượng khoanh vùng tròn … không dùng chữ đỏ để chỉ vùng đất đang ở mà
  nên dùng icon đầu nhân vật chính"): bỏ mọi vòng tròn r 150 (vùng chạm vẫn r 150, chỉ không vẽ).
  - `mo` (đã có cảnh): **không vẽ gì**.
  - `oDay`: bỏ triện son 此 → **ghim tròn đầu nhân vật chính** — tâm (x − 110; y − 60), r 80, nền #F4F7F6, viền `jade`
    8 + viền ngoài vàng #D4A64A 4, đuôi nhọn chỉ xuống dài 30 rộng 48, bóng elip 26 × 8. Ảnh mới
    `scene/ban-do/ban-do-nhan-vat.png` 256 × 256 nền trong suốt (cắt từ `models/anh/nhan-vat-mat.png`; ảnh phủ 2,16 r).
  - `sapMo`: bỏ vòng nét đứt, **chỉ còn huy hiệu đồng hồ** (x + 100; y − 100) r 40.
  - `vuaCham` (đổi tên từ `khoaVuaCham`): viền huy hiệu đồng hồ đổi son #A8322A, nhấp nháy 2 lần / 0,6 s (thay vòng son).
  - Bỏ `khoa`.
- Luật: R-HANH-2 không nêu hình vòng / triện → không đổi nội dung (chỉ "nơi đó nhấp nháy" = huy hiệu nhấp nháy).
- Ảnh PNG 1,5 → 2,4 MB (màu khu + vân giấy).
- **Cần code** (`/lead`): `web/src/scene/banDo.ts` vẽ lớp trạng thái theo `trangThai` mới — bỏ `ring` ở `mo` / `sapMo` /
  vừa chạm, bỏ triện 此; `oDay` vẽ ghim (nạp `ban-do-nhan-vat.png` như ảnh giấy — `import.meta.glob ?url`, chạy offline);
  nhấp nháy đọc `vuaCham` thay `khoaVuaCham`. Chưa sửa code thì app vẫn vẽ vòng + 此 (mặc định trong code) trên giấy mới.
- File: `scene/ban-do/ve-ban-do.html`, `ban-do-goc.png`, `ban-do.json`, `ban-do-nhan-vat.png` (mới) · `screens/BanDo-trang-thai.png` ·
  `docs/screen_specs.md` (mục Bản đồ truyền tống).

## 2026-11-14.1 — Tường mỏng, cổng phân cấp, biển chữ Việt, Truyền Tống Đài sang đông

- Loại: cảnh 3D — **bố cục** + **ngoại hình** (đã vào `scene.json`). Phiên VS Code (`/canh` + `/lead`), người dùng:
  "phân bổ ngăn cách tường đang không hợp lý" → phương án A; "tráo vị trí truyền tống trận sang 1 khu khác hợp lý hơn";
  "tường đang hơi dày… đổi phong cách cổng… biển treo đầu các cửa vào khu"; "tất cả các biển đều phải là tiếng việt và là
  tên đọc dễ hiểu"; "tường ở phía trước tàng thư các" → bỏ.
- **Tường**: `walls.thickness` (trường mới, mặc định 1) **1 → 0,5**. Khu tây: tường bắc z 18 → **17** (khớp góc Ngoại
  Môn); bỏ lan can son quanh sân chơi (`fences` → rỗng). Tường chia sân z −11 (thêm rồi **bỏ** theo người dùng) — Kỳ Văn
  Uyển và Tàng Thư Các chung sân, `site.areas` chia ở z −11.
- **Cổng phân cấp** (`walls.gates[].kind`, trường mới): nam + bắc **`lau` cổng mái ngói 門樓** — cửa chữ nhật khung gỗ, lối
  5,8 m, cao 3,2 m, trụ dày 0,8, mái nhô 0,8 m hai mặt, biển gỗ; đông + tây **`trang` cổng trăng** (lối 3,9 m) + biển đá
  khắc trên vòm. Cổng đông **mở lại** (dẫn ra Truyền Tống Đài).
- **Biển** (`walls.gates[].signs`, theo hướng mặt cổng nhìn ra, ghi khu người đi qua sẽ vào) — chữ Việt, tên công năng:
  nam Quảng trường / Lối ra núi · bắc Bậc lên Trà lâu / Quảng trường · đông Đài truyền tống / Quảng trường · tây Sân chơi ·
  Thư viện / Quảng trường. Biển nhà 品茗閣 → **Trà lâu**, 藏書閣 → **Thư viện**; cờ 茶 → **Trà** (chữ dọc T / R / À);
  bảng 日課榜 → **Nhiệm vụ hằng ngày**; biển bàn chơi 五子棋 / 鬥字 → **Cờ caro** / **Đấu chữ** (một dòng, `han` rỗng).
- **Truyền Tống Đài**: `teleport.center` (0; 0) → **(30; 0)** ngoài cổng đông, nền lát x 17…41, z −10…10 (`terrain.plateaus`
  thêm 1); về tông môn đứng (21,8; 0). Sư phụ Mặc Ông (−3,5; 9) → **(21,5; −4,5)** nhìn tây. Khu "Truyền Tống Đài" x 17…41,
  z −10…10. Giữa sân: phiên này đặt đỉnh đồng + 4 đèn đá + 4 tùng góc; **giữa sân hiện là nhật quỹ + 4 bồn hoa của phiên
  khác** (chưa có mục nhật ký). *Đính chính*: 梅 蘭 竹 菊 của bồn hoa chỉ là mã chọn cây trong đặc tả (`props[].text`),
  không vẽ ra cảnh — không phải biển, không lệch yêu cầu "biển chữ Việt"; tông môn không còn biển chữ Hán.
- Luật (đã sửa sổ + online, `--mark-synced`): R-VA-1 (tường dày 0,5 → dừng z −16,25; cổng 門樓 lối 5,8, x 3 dừng z 16,1),
  R-DIEU-4 + R-HUD-3 (điểm giữa sân (0; 0) → (0; 6)), R-HANH-2 (về đứng (21,8; 0)), R-GIAO-1, R-GIAO-2, R-NV-1. Test mới
  `web/src/scene/walls.test.ts` (R-VA-1).
- `scene:check`: không có lỗi. Draw call / tam giác: góc chơi 76 (không đổi), nhìn trên 117 · 131,6k (≤ 150 / 150k).
- Code (chưa commit — lẫn việc dở của phiên khác trong cùng file): `scene/walls.ts`, `kien_truc/tuong.ts`, `spec.ts`,
  `specCheck.ts`, `signAtlas.ts`, `textures.ts` (`drawStoneSign`, cờ chữ dọc), `kien_truc/do_pho.ts`, `scripts/check-scene.mjs`,
  `zones/dialogs.ts` (Tiểu Mặc: "Truyền Tống Đài ngoài cổng đông"). Kế hoạch `docs/tasks/2026-11-13-tuong-cong-khu.md`,
  `docs/tasks/2026-11-13-bien-tieng-viet.md`.
- Canvas 3D: bản 36. Ảnh: `screens/Canh-tren.png` (ghi đè), `Canh-cong-nam.png`, `Canh-cong-dong.png`, `Canh-cong-tay.png`,
  `Canh-truyen-tong-dai.png` (ghi đè), `Canh-thu-vien-mat-tien.png`, `Canh-bien-tra-lau.png`, `Canh-bien-nhiem-vu.png`,
  `Canh-bien-co-caro.png`.

## 2026-11-13.35 — Bảng cách chơi Kỳ Văn Uyển (Ngũ Tử Kỳ · Đấu chữ)

- Loại: giao diện · chuỗi. Màn: **Bảng cách chơi** (HUD web, lớp phủ) — đặc tả `docs/screen_specs.md` mục "Bảng cách chơi
  Kỳ Văn Uyển".
- Phiếu đáp ứng: `docs/phieu_thiet_ke/2026-11-13-bang-cach-choi.md`.
- Artboard: `CachChoi-doc-co` (Ngũ Tử Kỳ dọc), `CachChoi-doc-dau` (Đấu chữ dọc), `CachChoi-doc-dau-chua-hoc` (chưa học bộ
  nào), `CachChoi-ngang` (Ngũ Tử Kỳ ngang). Ảnh nền giữ chỗ tải lên canvas: `Canh-bien-ngu-tu-ky.png`,
  `Canh-bien-tro-choi.png`.
- Chọn **HUD web** (không Flutter): nút "Cách chơi" ở web, nội dung là chữ tĩnh, chạy cả khi không có Flutter. Một khung
  chung, nội dung theo trò: tên Hán + Việt, hình minh hoạ, 4 mục đánh số, mẹo NPC, nút "Đóng" đáy; dài → cuộn trong bảng.
  Thay lời giảng nhiều trang tạm thời của NPC (`R-GIAO-2` phần "chưa có bảng").
- Không thêm "Vào bàn" trong bảng (biển ~2,5 m tới ghế gần nhất, ngoài 1,5 m của `R-GIAO-1`).
- Thành phần mới (`docs/components.md`): bảng cách chơi, mục đánh số, ô mẹo NPC. Token: không thêm (cảnh tối sau bảng
  `rgba(36,50,58,.28)`, nền gỗ lưới cờ #E7D6B4 ghi trong đặc tả).
- Chuỗi mới (`l10n/vi.arb`): `guideEyebrow`, `guideGoal`, `guideTurn`, `guideResult`, `guideSeat`, `guideTipBy`,
  `guideClose`, `guideGomoku*`, `guideDuel*`, `guideSeatBody`.
- Luật: không đổi. Nội dung theo `R-CO-1…3`, `R-DAU-1…2`, `R-GIAO-1` hiện tại. **Lưu ý**: mục "Vào bàn · rời bàn" ghi cách
  rời hiện tại (kéo cần / Ngồi ôn); nếu áp nút "Rời bàn" (đề xuất 2026-11-13.27) thì đổi `guideSeatBody`. Áp xong bảng →
  `R-GIAO-2` bỏ đoạn "Chưa có bảng → tạm: NPC giảng luật…" (phiên code hỏi người dùng rồi sửa sổ).
- File: `source/CachChoi-*.dc.html` (mới), `source/canvas.json`, `docs/screen_specs.md`, `docs/components.md`, `l10n/vi.arb`.

## 2026-11-13.34 — Co lòng chảo cỏ quanh tông môn

- Loại: cảnh 3D — **ngoại hình / địa hình** (đã vào `scene.json`). Phiên VS Code (`/canh`), người dùng: "diện tích vùng xanh
  đang quá lớn so với toàn bộ kiến trúc hãy co lại vừa đủ" (sau khi .32 thu gọn bố cục, lòng chảo vẫn rộng như cũ).
- Đổi: chỉ `terrain.peaks` (x, z của các đỉnh; r, h giữ nguyên) — mỗi đỉnh kéo vào theo hướng của nó (tâm (−3; −12)) để
  chân núi (chỗ đất nhô > 1,5 m) cách khu cần giữ ~10 m; không kéo nếu chân núi lấn vào khu tây, sân Ngoại Môn, Sơn Môn,
  Thiên Bậc + Nội Môn, Hậu Sơn, suối. Cỏ thừa ngoài khu: đông bắc → đông nam 44–47 → 12–19 m · nam 20–24 → 12–15 m ·
  tây nam 24–31 → 9–24 m; tây, bắc không đổi. Giữ đồi cỏ phía đông (suối Hậu Sơn, ra cổng đông) ~28 m.
- Không đổi: bục, bậc đá, suối, thác, cụm tùng, mép vực (bán kính 112 — còn vài dải cỏ nhỏ giữa vòng núi và mép, chỉ thấy
  từ trên cao).
- Luật: không chạm (bố cục nhà / vùng / tường giữ nguyên). `scene:check`: không có lỗi. Draw call / tam giác: không đổi.
- Canvas 3D: bản 32. Ảnh: `screens/Canh-tren.png`, `screens/Canh-ca-san.png` (ghi đè ảnh .32).

## 2026-11-13.33 — Bộ ảnh nhiều góc NPC thủ thư Điển Thư 典書

- Loại: tài nguyên 3D — ảnh đầu vào (Hunyuan3D-2mv). Phiếu đáp ứng: `docs/phieu_thiet_ke/2026-11-13-anh-thu-thu.md`.
- Hồ sơ: `docs/tham_khao/thu-thu.md` (hướng A — nữ văn sĩ trẻ thời Tống, bối tử thanh lục #B9D0C2 viền #2B5446, áo trong ngà
  vạt trái đè phải, váy lục xám, búi cao + trâm vàng, ngọc bội + thẻ gỗ 典 bên đai). Cao ngang nhân vật chính.
- Ảnh: `models/anh/thu-thu-{truoc,trai,sau,phai,mat}.png` — Google Gemini (người dùng chạy). Câu lệnh: ảnh trước đính kèm
  `anh/nhan-vat-truoc.png` ("NEW character in exactly the same 3D vinyl toy style… beizi… A-pose… orthographic… plain #DDDDDD");
  ảnh trái / sau / phải / cận mặt mỗi ảnh một cuộc trò chuyện mới, đính kèm ảnh trước, tả đúng phần thấy được ở góc đó.
- Chuẩn hoá (Pillow): tách nền chặt, nền #DDDDDD, xoá sao Gemini, 4 góc chung một hệ số thu, đỉnh búi 10 %, đế giày 90 %, trục
  thân giữa ảnh; PNG 1024 × 1024. Ảnh duyệt: `screens/ThuThu-bo-anh.png`; canvas `source/ThuThu-bo-anh.dc.html`.
- **Lưu ý cho `/tai-nguyen`**: ngọc bội + thẻ 典 ở ảnh trước treo hông **trái** nhân vật (bên phải ảnh), ảnh phải lại thấy ở hông
  **phải** — lệch nhẹ; người dùng chọn giữ nguyên. Lúc nướng màu kiểm vùng hông hai bên (có thể hiện vệt ngọc mờ).
- Bước kế: `bash .claude/skills/tai-nguyen/scripts/nhan-vat.sh thu-thu <ra>` → `models/thu-thu.glb` (phiên `/tai-nguyen`).
- File: `models/anh/thu-thu-*.png` (5), `models/LICENSES.md`, `screens/ThuThu-bo-anh.png`, `source/ThuThu-bo-anh.dc.html`, `source/canvas.json`.

## 2026-11-13.32 — Thu gọn bố cục tông môn + bỏ cổng Sơn Môn

- Loại: cảnh 3D — **bố cục** (đã vào `scene.json`). Phiên VS Code làm thay theo yêu cầu người dùng ("phân bổ diện tích
  các khu không hợp lý, có chỗ quá rộng gây mệt khi đi lại"; "bỏ cổng sơn môn 3d"). Người dùng chọn cả 4 hướng thu gọn.
- Sân Ngoại Môn ±21 → **±17** (34 × 34 m); cổng tây tâm z −4 → −6. Tiểu Mặc (7,6; 17,6) → (7,6; 13,6), bảng 日課榜
  z 19,2 → 15,2.
- Sơn Môn: xuất phát (0; 50) → **(0; 36)**, lối (0; 17 → 40), tùng z 28/52 → 22/38, đèn đá z 41,5 → 27,5.
  **Bỏ cổng `son-mon`** (model `cong-son-mon`) — lối vào giờ chỉ có hai đèn đá + hai cây tùng.
- Đỉnh: bục y 11 dời z −71…−56 → −67…−52, trà lâu (0; −64) → (0; −60), cờ 茶 z −58,5 → −54,5, bậc đá (0; −20 → −53).
- Khu tây 40 × 68 m → **34 × 50 m** (tường x −51…−17, z −32…18). Tàng Thư Các (−39; −34) → (−33; −22), ao / đèn đá
  theo; Kỳ Văn Uyển (bàn, biển, rào, dây đèn, mai) dời (+6; −2): bàn cờ (−34; 4), Đấu chữ (−34; 11).
- Phía đông: bỏ 3 nền lát trống (Tụ Hiền Viên + nền cư xá cũ), lối cụt, 2 mai, tên khu "Tụ Hiền Viên"; giữ cổng đông
  (ra đồi cỏ, suối Hậu Sơn).
- Đường đi (chạy 7 m/s): xuất phát → giữa sân 50 → 36 m; giữa sân → bàn cờ ~45 → ~37 m; → cửa Tàng Thư Các ~64 → ~45 m;
  → trà lâu ~60 → ~56 m.
- Luật chạm (đã sửa ví dụ trong sổ + online, `--mark-synced`): R-VA-1, R-DIEU-4, R-NGOI-1, R-VA-3, R-NPC-1, R-NPC-2,
  R-NV-3, R-GIAO-1, R-GIAO-2; test ví dụ `gamePlay`, `gameGuides`, `seats` dời theo. `scene:check`: không có lỗi.
- Ảnh: `screens/Canh-tren.png`, `Canh-son-mon.png`, `Canh-khu-tay.png`, `Canh-ca-san.png`.

## 2026-11-13.31 — Nghe nhạc ở bàn trà Phẩm Minh Các

- Loại: giao diện · chuỗi · luồng/luật (đề xuất).
- Phiếu đáp ứng: `docs/phieu_thiet_ke/2026-11-13-rap-nhac-on-tap.md` — **chỉ phần 2 (nghe nhạc)**. Phần 1 rạp phim **bỏ** (đã xoá,
  mục .30); phần 3 phòng ôn tập **chuyển** sang phiếu "Ngồi ôn" (kế hoạch `docs/tasks/2026-11-13-ngoi-on.md`, chờ duyệt).
- Màn / thành phần: nút nổi "Nghe nhạc" khi ngồi bàn trà · trình phát (đang phát, danh sách mở, ngang tạm dừng) · bảng trạng
  thái (mới mở, nút lặp 3 chế độ, viên thu nhỏ). Đặc tả: `docs/screen_specs.md` mục mới.
- Đặc tả "Nút nổi Ngồi" (.28): bỏ nhãn "Ngồi xem" + `R-RAP-1` (rạp đã xoá); `l10n/vi.arb` bỏ `seatWatch`.
- Token: không thêm. Chuỗi mới: `music*`.
- **Đề xuất luật** (phiên code hỏi người dùng rồi ghi sổ) — R mới "nghe nhạc ở trà lâu": đang ngồi bàn trà tầng 2 Phẩm Minh
  Các → nút nổi "Nghe nhạc" → trình phát; nhạc đóng gói offline; mới mở tạm dừng ở bài nghe dở; lặp mặc định cả danh sách;
  **đứng dậy → nhạc tắt, trình phát đóng**. Ví dụ: ngồi bàn trà, phát "Cao sơn lưu thuỷ", kéo joystick → đứng dậy, nhạc tắt.
- Luật bị chạm: `R-VA-4`, `R-NGOI-1`, `R-DIEU-7`, `R-MAN-1`.
- File: `source/Nhac-*.dc.html` (5), `source/canvas.json` · `l10n/vi.arb` · `docs/screen_specs.md`, `docs/components.md`.
- Ảnh: chưa có ảnh (nền giữ chỗ vẽ tay).

## 2026-11-13.30 — Xoá rạp phim 影戲臺 và Đệ Tử Cư Xá

- Loại: cảnh 3D — **bố cục** (đã vào `scene.json`). Phiên VS Code làm thay theo yêu cầu người dùng ("xóa chỗ xem phim
  chung và cư xá"), kế hoạch `docs/tasks/2026-11-13-xoa-rap-phim-cu-xa.md`.
- Bỏ: nhà `rap-phim` (32; −19) và lối đá (32; −2,4 → −15); 4 nhà `cu-xa-1..4`, lối đá (37,5; 0 → 46) và khu tên
  "Đệ Tử Cư Xá 弟子居". Giữ: khu Tụ Hiền Viên (trống, 2 cây mai), lối từ cổng đông sân (21; 0 → 37,5; 0).
- Giao diện còn nhắc nhãn "Ngồi xem" (`docs/screen_specs.md` §nút Ngồi, `components.md`) — nhãn này không còn dùng;
  phiên thiết kế bỏ khi sửa lần tới.

## 2026-11-13.29 — Biển tên trò chơi ở Kỳ Văn Uyển (五子棋 · 鬥字)

- Loại: cảnh 3D — **đồ vật** (đã vào `scene.json`). Phiên VS Code làm thay phần cảnh theo kế hoạch đã duyệt
  `docs/tasks/2026-11-13-bien-tro-choi.md` (người dùng: "ở mỗi trò chơi thì cần có biển tên trò chơi và lại gần để xem
  hướng dẫn").
- Đổi: `gameTables[].sign` mới — biển gỗ đứng 1,9 × 1,85 m (hai trụ, xà, giấy ngà viền vàng, hai mặt) ở đầu đông mỗi
  bàn, quay về đông: `ban-co` (−35,5; 6) **五子棋 · Ngũ Tử Kỳ**, `ban-dau-chu` (−35,5; 13) **鬥字 · Đấu chữ**. Chữ vẽ vào
  ảnh biển chung (không thêm draw call).
- Giao diện: nút nổi "Cách chơi" dùng lại kiểu nút "Xem bảng" (2026-11-13.25), nhãn kính sương = tên trò; lời giảng đi
  qua khung thoại có sẵn (R-GIAO-2). Không thành phần mới.
- Ảnh: `screens/Canh-bien-tro-choi.png`, `screens/Canh-bien-ngu-tu-ky.png`. `scene:check`: không lỗi.

## 2026-11-13.28 — Tàng Thư Các: danh mục sách + sổ từ HSK + nút "Đọc sách" · nút nổi "Ngồi"

- Loại: giao diện · token · chuỗi.
- Phiếu đáp ứng: `docs/phieu_thiet_ke/2026-11-13-muon-sach.md`, `docs/phieu_thiet_ke/2026-11-13-nut-ngoi.md`.
- Màn / thành phần: **Danh mục sách** (Flutter; chưa mượn · chọn + xác nhận · đang giữ cuốn khác · ngang) · **Sổ từ** (Flutter;
  trang đầu · từ 4 chữ · từ hai phần · trang cuối · ngang) · **nút "Đọc sách"** (HUD dọc + ngang) · **nút nổi "Ngồi"** (Vào bàn
  cùng lúc Nói chuyện; bảng 3 nhãn + quy tắc không đè). Đặc tả: `docs/screen_specs.md` 4 mục mới.
- Quyết định thiết kế: danh mục là kệ gỗ 2 × 3 bìa sách (số cấp chữ Hán + "简体"); mượn qua thẻ xác nhận; sổ từ là trang giấy
  ngà, cỡ chữ theo độ dài từ, thanh kéo tới trang + nút lật; "Đọc sách" là thẻ có bìa mini đặt trên cụm nút hành động; nút
  "Ngồi" cùng họ "Nói chuyện" (code đã làm trước — canvas vẽ lại cho khớp, đổi biểu tượng thành người ngồi trên bồ đoàn).
- Token mới: `shelf-wood` #8A5A3A. Chuỗi mới (`l10n/vi.arb`): `lib*`, `hskLevel1…6`, `readBook*`, `book*`, `seat*`.
- Luật: theo đúng `R-SACH-1…4`, `R-NGOI-1`, `R-MAN-1` — không đề xuất đổi.
- File: `source/DanhMuc-*.dc.html` (4), `source/SoTu-*.dc.html` (5), `source/DocSach-*.dc.html` (2), `source/NutNgoi-*.dc.html` (2),
  `source/canvas.json` · `tokens/design_tokens.json` · `l10n/vi.arb` · `docs/screen_specs.md`, `docs/components.md`.
- Ảnh: chưa có ảnh (dùng `source/*.dc.html`).

## 2026-11-13.27 — HUD trò chơi Kỳ Văn Uyển: Ngũ Tử Kỳ + Đấu chữ

- Loại: giao diện · chuỗi · luồng/luật (đề xuất).
- Phiếu đáp ứng: `docs/phieu_thiet_ke/2026-11-13-tro-choi-giao-luu.md`.
- Màn / thành phần: **Ngũ Tử Kỳ** (lượt mình · Tiểu Mặc nghĩ · thắng 5 quân sáng · ngang · thẻ kết quả thắng / thua / hoà) ·
  **Đấu chữ** (lượt mình · đúng · sai · Mặc Ông nghĩ · Mặc Ông chọn · cuối ván · chưa học bộ nào · ngang). Đặc tả:
  `docs/screen_specs.md` 2 mục mới; thành phần: `docs/components.md`.
- Quyết định thiết kế: ngồi chơi → ẩn joystick + Nhảy / Chào / Thiền, rời bằng nút "Rời bàn"; kết quả ván là thẻ đáy riêng
  ("Ván mới" / "Rời bàn") thay khung thoại "Vâng"; Đấu chữ chạm là chọn (không "Kiểm tra"); điểm hai bên là hai thẻ góc trên.
- Token: không thêm (dùng `map-paper`, `jade`, `lacquer`, `gold`, frost). Chuỗi mới (`l10n/vi.arb`): `game*`, `gomokuHint`,
  `duel*`. Lời NPC (kết ván, chưa học) giữ trong dữ liệu hội thoại.
- **Đề xuất luật** (phiên code hỏi người dùng rồi ghi sổ):
  - `R-GIAO-1` (+ `R-DIEU-1`, `R-NGOI-1`): đang ngồi chơi **tắt joystick và ẩn cụm nút hành động**; đứng dậy bằng nút
    **"Rời bàn"** (máy tính: phím Esc / đi bằng phím vẫn đứng dậy) — thay "kéo cần điều khiển hoặc bấm Thiền". Lý do: 45 %
    bên trái màn là vùng joystick, trùng nửa trái bàn cờ. Ví dụ: ngồi bàn cờ, chạm giao điểm ở mép trái → đặt quân (không
    thành joystick); bấm "Rời bàn" → đứng dậy, ván bỏ.
  - `R-CO-3` / `R-DAU-2`: hết ván hiện thẻ kết quả (lời NPC trong thẻ) với "Ván mới" (= đóng, ván mới) và "Rời bàn".
- Luật bị chạm: `R-GIAO-1`, `R-CO-1/2/3`, `R-DAU-1/2`, `R-DIEU-1`, `R-NGOI-1`, `R-MAN-1`.
- File: `source/Co-*.dc.html` (5), `source/Dau-*.dc.html` (8), `source/canvas.json` · `l10n/vi.arb` · `docs/screen_specs.md`,
  `docs/components.md`.
- Ảnh: chưa có ảnh (dùng `source/*.dc.html`).

## 2026-11-13.26 — Tàng Thư Các: hồ trước nhà nhỏ lại, tùng lùi — chừa chỗ thang ngoài trời (L-6)

- Loại: cảnh 3D — **bố cục** (đã vào `scene.json`). Phiên VS Code sửa lỗi L-6 (thang lên tầng 2 đổi sang thang thẳng ngoài
  trời ở đầu hồi phải — code `scene/kien_truc/cau_thang.ts`).
- Đổi: `water` hồ phải (−30; −25) 7 × 3 → **(−31,5; −25) 5 × 3**, hồ trái (−48; −25) 7 × 3 → **(−46,5; −25) 5 × 3** (đối
  xứng); `trees.yard` tùng (−24; −31) → **(−22; −31)**. Trà lâu Phẩm Minh Các: không đổi đặc tả (thang nằm trong bục).
- Ảnh: `screens/Canh-loi-L6-tang-thu-cac.png`, `screens/Canh-loi-L6-tra-lau.png`. `scene:check`: không lỗi.

## 2026-11-13.25 — Bảng nhiệm vụ hằng ngày 日課榜 + màn ôn câu đố + nút "Xem bảng"

- Loại: giao diện · token · chuỗi.
- Phiếu đáp ứng: `docs/phieu_thiet_ke/2026-11-13-nhiem-vu-hang-ngay.md` (thay phiếu bảng vinh danh đã bỏ).
- Màn / thành phần: **Bảng nhiệm vụ hằng ngày** (Flutter; đang dở · mới cài · xong cả 2 + chuỗi dài; ngang) · **Màn ôn
  câu đố** (Flutter; chưa chọn · đã chọn · đúng · sai · kết quả một bộ · tổng kết; ngang; bảng 3 mức) · **Nút "Xem
  bảng"** (HUD dọc + ngang). Đặc tả: `docs/screen_specs.md` 3 mục mới; thành phần: `docs/components.md`.
- Quyết định thiết kế: dùng khung màn bài học; "Ôn ngay" là nút chính trong thẻ, "Đóng bảng" là nút phụ; xong cả 2 →
  triện son 畢; chuỗi = số lớn + dải 7 ngày; ôn theo kiểu chọn → "Kiểm tra" → phản hồi → "Câu tiếp"; thoát giữa lượt
  không hỏi lại; số việc còn lại chỉ hiện ở chấm son trên nút "Xem bảng" (không chấm trên bảng 3D / Tiểu Mặc).
- Token mới: `answer-right-bg`, `answer-wrong-bg`, `answer-partial-bg`, `size.option-row` 58.
- Chuỗi mới (`l10n/vi.arb`): `daily*`, `boardOpen*`, `review*`.
- Luật: theo đúng `R-NV-1/2/3`, `R-ON-1…5`, `R-MAN-1` — không đề xuất đổi. (Tiêu đề bảng 3D trong ảnh `Canh-tieu-mac-bang.png`
  còn 文淵榜 — cảnh cần đổi 日課榜 nếu chưa đổi.)
- File: `source/NhiemVu-*.dc.html` (4), `source/OnTap-*.dc.html` (8), `source/XemBang-*.dc.html` (2), `source/canvas.json` ·
  `tokens/design_tokens.json` · `l10n/vi.arb` · `docs/screen_specs.md`, `docs/components.md`.
- Ảnh: chưa có ảnh (dùng `source/*.dc.html`).

## 2026-11-13.24 — Chưởng Môn Điện → trà lâu Phẩm Minh Các 品茗閣 (nơi giao lưu)

- Loại: cảnh 3D — **bố cục** (đã vào `scene.json`). Người dùng: "phần chưởng môn điện đang bị không dùng hãy sửa nó thành
  1 nơi gì đó để mọi người dùng chung giao lưu"; chọn **trà lâu trên đỉnh** (bỏ hướng hí đài, Luận Đạo Đường).
- Đổi: `buildings` `chuong-mon-dien` (kiểu `dien`, mái vàng, 19,2 × 12,8) → **`pham-minh-cac`** kiểu `tra-lau` (vào được,
  3 bàn trà, 2 tầng), tâm (0; −64) 19,2 × 11,2, mái lục `#2b5446`, biển 品茗閣 · `props` + cờ 茶 (11,5; −58,5).
  Khu `site.areas` "Nội Môn" giữ tên.
- Ảnh 4 góc Chưởng Môn Điện (`models/anh/chuong-mon-dien-*`) **để dành** (người dùng chọn) — chưa dựng model.
- Không người chơi thật (dự án không multiplayer): "dùng chung" = chỗ công cộng; NPC / hoạt động trong trà lâu → `/lead` sau.
- Ảnh: `screens/Canh-pham-minh-cac.png`. `scene:check`: không lỗi. Cần code: không.

## 2026-11-13.23 — Lối lát đá cùng gạch với sân

- Loại: cảnh 3D — **màu / chất liệu** (đã vào `scene.json`). Phiên VS Code, người dùng: "bỏ phần gạch màu trắng dẫn lối
  đi đổi thành chung 1 màu gạch với các chỗ khác".
- Đổi: `buildingStyle.pathLook` (trường mới, mặc định `phien` = cảnh cũ) → **`san`**: mọi lối lát dùng gạch vuông của sân
  (`ground`), mạch gạch theo toạ độ cảnh nên lối chạy qua sân liền mạch; màu `path` không còn dùng khi `san`.
- Code: `scene/paths.ts`, `scene/terrain.ts` (UV sân lát theo toạ độ cảnh), `scene/spec.ts`, `specCheck.ts`, `world.ts`.
- Ảnh: `screens/Canh-loi-gach-chung.png`. `scene:check`: không lỗi.

## 2026-11-13.22 — Cổng Sơn Môn model nhỏ lại, đế đá thấp (L-5)

- Loại: cảnh 3D — **dữ liệu** (đã vào `scene.json`). Phiên VS Code sửa lỗi L-5 (người dùng chọn "thu nhỏ cả + nén đế").
- Đổi: `gates[son-mon]` thêm `"modelScale": 0.75` → rộng ≈ 14,9 m, cao ≈ 13 m. Đế đá chân trụ nén về 1,2 m, hẹp × 0,75
  (code `scene/gateFeet.ts`, không sửa file model).
- Ảnh: `screens/Canh-loi-L5.png`. `scene:check`: không lỗi.

## 2026-11-13.21 — Văn Uyên Tông: khu giao lưu Kỳ Văn Uyển 棋文苑 (bàn cờ + bàn đấu chữ)

- Loại: cảnh 3D — **bố cục** (đã vào `scene.json`) + trường đặc tả mới `gameTables`. Phiên VS Code làm thay `/canh` trong
  kế hoạch `/lead` `docs/tasks/2026-11-13-khu-giao-luu-co-dau-chu.md` (người dùng duyệt).
- Người dùng: "khu giao lưu ở bãi phía tây Sơn Môn: cờ chung với NPC + trò chơi chữ Hán"; chọn Ngũ Tử Kỳ, Đấu chữ, chơi
  trên bàn 3D, tên Kỳ Văn Uyển.
- Đổi: `site.areas` + **Kỳ Văn Uyển** x −40…−12, z 28…52 · `terrain.plateaus` + nền lát cùng khung (blend 3) · `paths` +
  (−4; 40) → (−14; 40) rộng 3,6 · `props` + 2 `den-da` (−14; 36,5), (−14; 43,5) · `trees.yard` + 2 mai (−32; 30), (−32; 50) ·
  **`gameTables`** (mới): `ban-co` (co) (−22; 34), `ban-dau-chu` (dau-chu) (−22; 46), quay 0°, NPC tieu-mac / su-phu đứng
  sau bàn (bản riêng, không nói chuyện).
- Luật: R-VUNG-1 (ngoại lệ ôn bộ thủ), R-GIAO-1, R-CO-1..3, R-DAU-1..2 — sổ + online.
- `scene:check`: không lỗi. Draw call: tông môn thường 58–66; ngồi chơi cờ 39. Ảnh: `screens/Ky-van-uyen-toan-canh.png`,
  `screens/Ky-van-uyen-ngu-tu-ky.png`, `screens/Ky-van-uyen-dau-chu.png`.
- Cần thiết kế: HUD trong ván — phiếu `docs/phieu_thiet_ke/2026-11-13-tro-choi-giao-luu.md`.

## 2026-11-13.20 — Cổng Sơn Môn dùng model AI

- Loại: cảnh 3D — **dữ liệu** (đã vào `scene.json`). Phiên VS Code làm thay `/canh` trong `/lead` (người dùng cho phép),
  kế hoạch `docs/tasks/2026-11-13-cong-son-mon-model.md`.
- Đổi: `gates[son-mon]` thêm `"model": "cong-son-mon"` (model design .16). Bề ngang giữ như cổng khối (≈ 19,9 m với
  `width` 9,6 — người dùng chọn "khớp bề ngang"), cao ≈ 18,8 m, đáy xà giữa ≈ 10,1 m; biển 文淵宗 dán lên biển trống;
  vật cản 4 chân trụ đo từ model.
- Hiệu năng (Canvas 3D): 108 draw call, 148 618 tam giác — sát trần 150k.
- Cần code: đã làm (`scene/staticModel.ts`, `gate.ts` `addGateModel`).

## 2026-11-13.19 — Tu luyện: nhập định, nút "Tu luyện", chữ thẻ bộ thủ · dòng gợi ý HUD

- Loại: giao diện · token · chuỗi · luồng/luật (đề xuất).
- Phiếu đáp ứng: `docs/phieu_thiet_ke/2026-11-13-tu-luyen.md`, `docs/phieu_thiet_ke/2026-11-13-chu-goi-y-hud.md`.
- Màn / thành phần: **Tu luyện** (mục mới `screen_specs.md`): nhập định 1 s (vòng sáng dưới đệm + chữ bộ sắp học hiện
  trên đầu), nút ngồi "Tu luyện" + chấm đếm ở vùng có bài học, chốt hướng "người khác thấy" và đốm linh tự (đợt 2),
  gợi ý linh địa cho `/canh`. **Thẻ học bộ thủ**: "Đã lĩnh hội" / "Xuất định"; sửa ô chữ khải của 石 (trước vẽ nhầm 水).
  **HUD**: dòng gợi ý bỏ "chạm mặt đất để đi tới đó"; canvas bỏ chip tên khu + nút "Góc nhìn" ở `HUD-doc/-ngang`,
  `HUD-hanh-dong-*` cho khớp `R-HUD-1` (code đã bỏ).
- Người dùng chọn: nhãn "Tu luyện" + chấm "còn N bộ" ở vùng học (tông môn giữ "Thiền"); thẻ "Đã lĩnh hội" / "Xuất định".
  Người dùng nhờ quyết hộ "Xuất định" làm gì → **đóng thẻ và đứng dậy** (đúng nghĩa "ra khỏi định").
- Token mới: `size.count-badge` 22, `color.aura-light` rgba(255,236,190,.75).
- Chuỗi (`l10n/vi.arb`): đổi `radicalLearn` "Đã lĩnh hội", `radicalBack` "Xuất định"; mới `actionCultivate`,
  `actionCultivating`, `actionCultivateLabel`, `radicalLeft`, `spiritTap`, `hintFirst`. (`camNear`, `camYard` không còn
  dùng — R-HUD-1.)
- **Đề xuất luật** (phiên code hỏi người dùng rồi ghi sổ):
  - `R-DIEU-7` thêm: ở vùng có bài học còn bộ chưa học, nút ngồi ghi "Tu luyện" (chấm đếm số bộ còn lại), đang ngồi ghi
    "Đang tu luyện"; tông môn / học đủ giữ "Thiền" / "Đang thiền". Ví dụ: Rừng trúc đã học 3 bộ → nút "Tu luyện" chấm "47".
  - `R-HANH-3` thêm: thẻ bộ thủ đã học có nút "Xuất định" — bấm thì đóng thẻ và nhân vật đang ngồi đứng dậy; "Đã lĩnh
    hội" (lần đầu) vẫn như cũ — đóng thẻ, vẫn ngồi. Ngồi đủ 1 s mới có vòng sáng + chữ → thẻ; đứng dậy sớm thì tắt.
  - Đốm linh tự (đợt 2): mở bằng nút nổi khi đứng gần, không bằng chạm vào cảnh (giữ `R-VUNG-2`).
- Luật bị chạm: `R-HANH-3`, `R-DIEU-7`, `R-DIEU-2` (chữ gợi ý), `R-HUD-1`, `R-VUNG-1/2/3`, `R-MAN-1`.
- File: `source/TuLuyen-*.dc.html` (6), `source/HUD-doc`, `HUD-ngang`, `HUD-hanh-dong-doc`, `HUD-hanh-dong-ngang`,
  `TheBoThu-doc`, `TheBoThu-doc-on`, `TheBoThu-ngang` `.dc.html`, `source/canvas.json` · `tokens/design_tokens.json` ·
  `l10n/vi.arb` · `docs/screen_specs.md`, `docs/components.md`.
- Ảnh: chưa có ảnh (dùng `source/*.dc.html`).

## 2026-11-13.18 — Tiểu Mặc đứng ở bảng nhiệm vụ hằng ngày

- Loại: cảnh 3D — **bố cục NPC** (đã vào `scene.json`) + lời thoại + luật. Phiên VS Code làm thay `/canh` (người dùng:
  "Tiểu Mặc sẽ đứng ở bảng thông báo" → "bảng … là nhiệm vụ hàng ngày").
- `npcs` `tieu-mac` (4,5; 15) nhìn nam → **(7,6; 17,6) nhìn bắc (180°)**: đầu đông của bảng `bang` (5,5; 19,2) rộng 3,4,
  quay mặt vào sân; ngoài lối cổng nam (x ±3,2); cách Sư phụ 14 m.
- Bảng `bang` (5,5; 19,2) từ nay là **bảng nhiệm vụ hằng ngày** (chữ trên bảng 文淵榜 → **日課榜**; phiếu bảng vinh danh bỏ). Nhiệm vụ hằng ngày
  chưa có code → `/lead` khi làm.
- Lời thoại Tiểu Mặc: trông bảng nhiệm vụ hằng ngày, đón người mới (`chao`, `don-khach`); `khen` bỏ "trễ giờ giảng".
- Luật: R-NPC-1, R-NPC-2 đổi ví dụ theo vị trí mới — sổ + online, `--mark-synced`.
- `scene:check`: không lỗi. Ảnh: `screens/Canh-tieu-mac-bang.png`.

## 2026-11-13.17 — Sư phụ Mặc Ông đứng ở Truyền Tống Đài, hướng dẫn truyền tống

- Loại: cảnh 3D — **bố cục NPC** (đã vào `scene.json`) + lời thoại. Phiên VS Code làm thay `/canh` (người dùng: "sư phụ
  mặc ông sẽ là người đứng chỗ truyền tống và hướng dẫn").
- `npcs` `su-phu` (6; −10) → **(−3,5; 9)**, nhìn nam (0°): bên trái chân bậc nam của đài (tâm (0; 0), chân ∅ 14,4), đón
  người từ cổng nam đi lên; cách Tiểu Mặc (4,5; 15) 10 m (hai nút "Nói chuyện" không chồng).
- Lời thoại (`web/src/zones/dialogs.ts`): Mặc Ông "giữ Truyền Tống Đài", thêm câu `di` (vào vòng trận → bản đồ → chạm nơi
  đã mở; về thì vào vòng trận ở vùng đó, chọn Văn Uyên Tông) và `vung` (Rừng trúc mở sẵn, đủ bộ thủ → Giang Nam). Tiểu Mặc
  câu `tu-chu` chỉ sang Sư phụ ở đài giữa sân (bỏ "phía đông").
- Luật: không đổi (R-NPC-1/2 ví dụ dùng Tiểu Mặc; lời thoại theo R-HANH-1/2).
- `scene:check`: không lỗi. Ảnh: `screens/Canh-su-phu-truyen-tong.png`.

## 2026-11-13.16 — Model AI Cổng Sơn Môn 山門 (công trình 2/3, seed 7)

- Loại: tài nguyên 3D (`/tai-nguyen`). Bộ ảnh 4 góc 2026-11-13.3 → Hunyuan3D-2mv đầy đủ (seed 1234, 7) → luồng công trình
  mới `tai-nguyen/scripts/cong-trinh.sh` (làm mịn nhẹ `--min 1`, 20 000 tam giác; `bake.py --cong-trinh`: bỏ dò cổ / tóc,
  khớp khung cả vật từng góc). Người dùng chọn **seed 7**.
- File: `models/cong-son-mon.glb` (20 000 tam giác, 267 KB, 1 vật liệu không-sáng, texture 1024² JPEG) · ảnh
  `screens/Model-cong-son-mon-so-thiet-ke.png` (trên ảnh thiết kế · dưới model, 4 góc), `screens/Model-cong-son-mon.png`
  (3 góc chếch ¾).
- Còn lại: vệt nhạt nhỏ ở mặt trong cột và vài đốm màu trên đế đá (chỗ không ảnh thẳng nào nhìn rõ); thử ép bảng màu
  (`--tu-bang 12`) làm mất vân ngói → bỏ.
- Cần code: **có** — app chưa nạp công trình `.glb` (trường `buildings[].model`, nạp + scale theo `son-mon` rộng 6, giữ va
  chạm 4 trụ, bản khối dự phòng) → kế hoạch `/lead` (đợt D, `docs/tasks/2026-11-11-nang-cap-do-hoa.md`).

## 2026-11-13.15 — Văn Uyên Tông: rạp phim sang khu mới Tụ Hiền Viên 聚賢園, dọn quảng trường (L-4)

- Loại: cảnh 3D — **bố cục** (đã vào `scene.json`). Phiên VS Code làm thay `/canh` khi sửa lỗi L-4 (người dùng chọn
  từng mục trong phiên).
- Người dùng: "ở quảng trường có 1 số món đồ đặt không hợp lý như lô hương cục gì trắng nổi lên và cây không đúng chỗ";
  chọn: bỏ lư hương, bỏ bớt cây, "di chuyển rạp sang khu khác, khu chỉ dành cho giao lưu vui chơi", tên **Tụ Hiền Viên**.
- Đổi: `site.areas` + **Tụ Hiền Viên 聚賢園** x 21…42, z −34…−4 (ra cổng đông sân) · `terrain.plateaus` + nền lát x 20…42,
  z −34…−4 · `buildings` `rap-phim` (0; −12) → **(32; −19)** · `paths` + lối (32; −2,4) → (32; −15) rộng 3,6 ·
  `props` bỏ `dinh-dong` (0; 12) · `trees.yard` bỏ 3 tùng (14; −14), (±15; 15); 2 mai (±8,5; −9) → (24,5; −24), (39,5; −24)
  hai bên màn chiếu · `well.enabled` true → **false** (giếng (−15; −15) — "xóa khối này") · `buildings` bỏ `duoc-cac` (−49; 3) · `props` bỏ 4
  `luong-thuoc` (x −31; z −10 … 2,5) — "phần dược các và các luống cây là không cần thiết".
- Đợt 3 — "cỏ và cây ở chỗ ngoài … rất lộn xộn xấu; phường thị … không có chức năng gì": **xoá khu Thị Tập** (trà lâu
  樂坊, 6 `cua-hang`, 3 `ban-tra`, cờ 茶, 2 `sap-o`, 2 đèn đá x −8, mai (−36; 55), liễu (−52; 54), lối phố (−4; 40) → (−50; 40),
  khu `Thị Tập` trong `site.areas`); nền x −63…−8, z 22…58 giữ phẳng, `pave` → false (bãi cỏ, **để dành khu giao lưu /
  trò chơi** — chờ `/lead`). Cây: bỏ 6 cụm ngẫu nhiên gần nhà (tùng (±14,5) dọc Sơn Môn, mai (38; 49), trúc (−52,5; 6),
  (57; 30)); thêm 4 tùng đối xứng (±11; 28), (±11; 52) cỡ 1,2; giữ rừng xa. Cỏ búi 6 → **1,5** / 100 m².
  Ảnh `screens/Canh-loi-L4-son-mon.png`.
- Luật: R-RAP-1 viết lại (vị trí rạp + ví dụ) — sổ + online, `--mark-synced`.
- `scene:check`: không lỗi. Ảnh: `screens/Canh-loi-L4-tu-hien-vien.png`, `screens/Canh-loi-L4-san.png`.
- Cần code: không (build đọc thẳng `scene.json`).

## 2026-11-13.13 — Văn Uyên Tông: tiện ích giao lưu thay lớp học (bản mẫu hướng A) + Truyền Tống Đài thu nhỏ

- Loại: cảnh 3D — **bố cục** (đã vào `scene.json`) · bản mẫu kiến trúc (canvas) · luồng/luật (đề xuất). Phiên VS Code làm
  thay `/canh` + `/khao-cuu` + `/ui-design` (người dùng nhờ, duyệt trong phiên).
- Người dùng: "vùng truyền tống quá lớn"; "Văn Uyên Tông là nơi có nhiều tiện ích để người chơi giao lưu, không có lớp
  học"; "kiến trúc các nhà hiện tại quá xấu và hẹp, không phù hợp chức năng — khảo cứu rồi sửa lại". Chọn: đổi công năng
  nhà học, giao lưu bây giờ với NPC (chưa multiplayer), tiện ích = quảng trường + bảng vinh danh, trà lâu / đình, hí đài,
  phố chợ; bố cục **hướng A**; **vẽ bản mẫu trước khi code**.
- **Đã vào `scene.json`** (được commit kèm `dc18b7f`, ghi bù ở đây): Truyền Tống Đài 33 × 30 → **18 × 18 m** (tường
  x 21…39, z −9…9, góc đông nam mở; `teleport.center` (38; 0) → **(30; 0)**, `radius` 13 → 7,5; về tông môn đứng (24,5; 0)).
  Đất trống phía đông thành khu **Thị Tập 市集** x 39…54 (hí đài + 4 sạp bằng `nha-nho`, 2 đèn đá, lối đá) — **tạm**, hướng
  A bỏ khu này. Giảng đường đổi tên "Trà lâu", thư viện "Tàng Thư Các" — **tạm**: vẫn giữ 2 vùng học (`scene:check` đòi đủ
  mã trong `ZONE_CONTENT`). Ảnh: `screens/Canh-dai-thu-nho.png`.
- Khảo cứu: `docs/tham_khao/tien-ich-giao-luu.md` (hí đài nền 1,4–1,6 m mở 3 mặt + sân khán giả; trà lâu 2 tầng mặt tiền
  mở; tàng thư dài thấp 6 gian ngói đen viền lục + ao như Văn Uyên Các 文淵閣; phố chợ mặt tiền 4–6 m, phố 8 m).
- **Bản mẫu** (canvas, hàng "Văn Uyên Tông: tiện ích giao lưu"): `source/TienIch-kien-truc.dc.html` — mặt đứng hí đài
  (`hi-dai`), trà lâu (`tra-lau`), Tàng Thư Các (`lau-sach`), dãy cửa hàng (`cua-hang`) + sạp ô giấy (`sap-o`), bàn trà
  (`ban-tra`), cờ dọc (`co`), bảng vinh danh (`bang`); `source/TienIch-mat-bang.dc.html` — mặt bằng hướng A: hí đài
  (0; −12,5) thay giảng đường, sân giữa 20 × 16 m cho khán giả; Tàng Thư Các (−15,5; 9) 18 × 9 quay đông + ao (−8; 9) cầu
  giữa; trà lâu (13; 13) 12 × 9 quay bắc + bàn ngoài trời; giếng (−15; −15), đỉnh đồng (0; 12), bảng vinh danh (−9; 19,5);
  **phố chợ trên lối Sơn Môn** z 22…40: 8 cửa hàng hai bên phố 8 m, 3 sạp ô, bục lát x −12…12, tùng dời x ±14,5; bỏ Thị Tập.
- Màu mới: ô giấy dầu `#C9803A` (cam đất — điểm ấm, không lạm đỏ). Ngói đen tàng thư dùng `#2F3236`, viền lục `#2B5446`,
  cột lục `#2F6F73` (đều đã có).
- **Cần code** (`/lead`): kiểu nhà `hi-dai` (nền 1,5 m, 2 cột trước, tường hậu đài + 2 cửa rèm, mái yết sơn đầu hồi ra
  trước, bậc hai bên hậu đài), `tra-lau` (2 tầng, tầng 1 mở đi vào được + bàn trà, tầng 2 lùi + lan can, cờ 茶 cột 11 m),
  `lau-sach` (2 tầng 6 gian, mái hiên kép, ngói đen viền lục, cột lục), `cua-hang` (2 tầng, tầng 1 mở + ván cửa + hàng bày,
  trường chữ biển + loại hàng); đồ `sap-o`, `ban-tra`, `co`, `bang`; **gộp mọi biển tên / cờ vào một ảnh chung** (hiện mỗi
  biển 1 draw call; cảnh đang 155 / 150 ở `?view=tren`, thêm 8 cửa hàng sẽ vượt xa).
- **Luật bị chạm** (phiên code hỏi người dùng rồi sửa sổ): `R-VUNG-1/2/3` — bỏ vùng học `lop-hsk3`, `thu-vien` khỏi tông
  môn (bài học chuyển sang các vùng); `R-HANH-2` — ví dụ vòng (38; 0) → (30; 0), đi từ (30; 0) → nên từ (22,5; 0) sang
  (27; 0), về đứng (32,5; 0) → (24,5; 0); `R-VA-1` nếu ví dụ dùng tường Thị Tập / Ngoại Môn đổi; `R-NPC-1` giữ Tiểu Mặc (4,5; 15).
- Chưa có ảnh bản mẫu (artboard dùng `source/*.dc.html`).

## 2026-11-13.14 — Cảnh: Rừng trúc bỏ 50 bia bộ thủ, học bằng tu luyện

- Loại: cảnh 3D + luồng/luật (phiên VS Code làm thay `/canh`, kế hoạch `docs/tasks/2026-11-13-tu-luyen-thay-bia.md`).
- Người dùng: bia "nhìn rất mệt", và sau này nhiều người chung một vùng → chốt "cảnh là của chung, việc học là của
  riêng". `scene/rung-truc.json`: bỏ `stele`, `steles` (50 bia); trường mới `lessons: { radicals: true }` — ngồi thiền
  ≥ 1 giây ở đây mở thẻ bộ thủ chưa học đầu tiên (R-HANH-3 viết lại; R-VUNG-1/2/3, R-DIEU-2 sửa — sổ + online).
- Phần nhìn (nhập định, chữ bay quanh người, nhãn nút thẻ học, đốm linh tự, linh địa): phiếu
  `docs/phieu_thiet_ke/2026-11-13-tu-luyen.md` — chờ thiết kế.
- `scene:check`: Không có lỗi. Ảnh: `screens/Canh-rung-truc-tu-luyen.png` (thay `Canh-rung-truc-bia.png`, giữ làm lịch sử).

## 2026-11-13.13 — Cảnh: Sư phụ Mặc Ông đứng trước giảng đường

- Loại: cảnh 3D — **NPC** (phiên VS Code làm thay `/canh`, kế hoạch `docs/tasks/2026-11-13-npc-su-phu.md`, người dùng
  duyệt vị trí + lời thoại).
- `npcs` thêm `su-phu` ở (3; −3,5), nhìn về nam (+z, ra sân) — cạnh phải bậc thềm giảng đường (`tra-lau`, mặt trước
  z = −5,4), không chắn lối vào; hồ sơ `docs/tham_khao/su-phu.md` ghi "gần (0; −5)", dời sang phải để khỏi chắn bậc.
- Lời thoại "Mặc Ông 墨翁" (xưng "lão phu", gọi "con"): `web/src/zones/dialogs.ts`. Luật R-NPC-1/2 không đổi.
- `scene:check`: Không có lỗi. Ảnh: `screens/Canh-su-phu.png`.

## 2026-11-13.12 — Model NPC Sư phụ Mặc Ông (`su-phu.glb`)

- Loại: tài nguyên 3D (`/tai-nguyen nhan-vat`). Từ bộ ảnh 4 góc `models/anh/su-phu-{truoc,trai,sau,phai}.png` (mục .1).
- Hunyuan3D-2mv đầy đủ, 2 seed (1234, 7) → người dùng chọn **seed 1234** (râu đầy hơn, vạt áo sạch hơn). 16 000 tam
  giác, 221 KB, không-sáng. Tóc / râu bạc nướng đúng màu với cờ mặc định (không cần `--giu-toc-mai`).
- File: `models/su-phu.glb`, dòng `models/LICENSES.md`; ảnh `screens/Model-su-phu-so-thiet-ke.png` (trên thiết kế · dưới
  model), `screens/Model-su-phu.png` (cận 6 góc).
- Chưa đặt vào cảnh: cần thêm mã `su-phu` vào `NPC_IDS` (`web/src/scene/spec.ts`) + vị trí trong `scene.json` `npcs` +
  lời thoại → kế hoạch `/lead`.

## 2026-11-13.11 — Cảnh: Truyền Tống Đài một vòng trận + vùng 1 Rừng trúc + Tiểu Mặc vào sân Ngoại Môn

- Loại: cảnh 3D — **bố cục** + đặc tả cảnh mới. Phiên VS Code làm thay `/canh` (người dùng nhờ, duyệt ảnh trong phiên).
- Truyền Tống Đài (khu 3, sau phép dời 2026-11-13.10: tâm (38; 0)): sân đá ∅ 26, **một vòng trận** bán kính 4 giữa sân
  (phù hiệu 文淵 trong vòng) — người dùng đổi từ "6 cột / 6 vòng" (mục .6) sang một vòng + bản đồ (mục .9). Bỏ đài tỉ thí +
  4 giá binh khí; khu đổi tên "Truyền Tống Đài 傳送台"; lối đá vào đài dừng ở mép sân. Trường mới `teleport`
  `{enabled, center, radius, ringRadius, colors}` (mặc định tắt → cảnh cũ giữ nguyên).
- Hiệu ứng (code): vòng sáng dần + cột sáng mờ dần lên trên + hạt vàng xoáy trong 1,2 s rồi cuộn bản đồ bay lên.
- **Vùng 1 Rừng trúc** — đặc tả mới `scene/rung-truc.json` (mỗi vùng một file): không tường bao, không giếng (trường mới
  `walls.enabled`, `well.enabled`); lối đá uốn 4 đoạn, suối, thác trên sườn núi cuối lối, đồi bao, sương lục nhạt, trúc dày
  hai bên lối (kiểu trúc hiện có — trúc mao cao dày, đình, bia bộ thủ: đợt 2), 3 khu Cửa rừng 林口 · Lối trúc 竹徑 · Chân
  thác 瀑下; vòng trận (0; 39) trên bệ lát đá, xuất hiện ở (0; 34,5).
- NPC Tiểu Mặc dời từ cổng Sơn Môn (3,5; 46,25) vào sân Ngoại Môn, sau cổng trăng nam (4,5; 15), nhìn ra cổng (người dùng
  yêu cầu); lời thoại đổi theo (`web/src/zones/dialogs.ts`).
- Luật: R-HANH-1 (mốc mở), R-HANH-2 (vòng → bản đồ), R-VA-1 (bỏ đài tỉ thí / giá binh khí), R-NPC-1/2 (toạ độ Tiểu Mặc),
  R-MAN-2 (màn tải khi đổi vùng) — sổ + online.
- `npm run scene:check`: cả `scene.json` và `rung-truc.json` "Không có lỗi". Đài ≈ 7 draw call (ít hơn đài + giá cũ cộng
  6 cột).
- Ảnh: `screens/Canh-truyen-tong-dai.png`, `Canh-truyen-tong-nap.png`, `Canh-rung-truc-vong.png`, `Canh-rung-truc-loi.png`,
  `Canh-rung-truc-thac.png`.
- Ghi chú cho thiết kế bản đồ (.9): chấm vàng trạng thái "mở" của Rừng trúc (dy −150) đè dấu nặng chữ "lụa" của nhãn Con
  đường tơ lụa phía trên — nên dời chấm hoặc nhãn.

## 2026-11-13.10 — Cảnh: ghép sát các viện, dùng chung tường

- Loại: cảnh 3D — **bố cục**. Người dùng: "diện tích tông môn đang quá lớn có những chỗ không cần cách tường" → chọn ghép
  sát, dùng chung tường. Phiên VS Code làm thay `/canh`.
- Cụm đông (Truyền Tống Đài + Đệ Tử Cư Xá, mọi thứ x ≥ 24, z −18…48) dời x − 6; cụm tây (Linh Dược Viên + Luyện Đan Phòng,
  x ≤ −24, z −45…23) dời x + 6. Bỏ hai đoạn tường dọc x = ±27 (kẹp dải trống 6 m với tường Ngoại Môn) — Truyền Tống Đài và
  Linh Dược Viên dùng chung tường đông / tây Ngoại Môn có cổng trăng. Khu: Truyền Tống Đài / Cư Xá x 21…54, Linh Dược Viên /
  Luyện Đan Phòng x −56…−21. Lối vào Truyền Tống Đài [21; 0] → [25; 0] (mép sân đài).
- `scene:check`: Không có lỗi · không chồng lấn. Luật: ví dụ R-HUD-1, R-HUD-3 theo toạ độ mới (sổ + online).
- Ảnh: `screens/Canh-ghep-tuong.png` (trên xuống · cổng trăng tường đông).

## 2026-11-13.9 — Bản đồ truyền tống + thẻ học bộ thủ + nút hành động + hội thoại NPC

- Loại: giao diện · token · chuỗi · dữ liệu (toạ độ bản đồ) · luồng/luật (đề xuất).
- Phiếu đáp ứng: `docs/phieu_thiet_ke/2026-11-13-hanh-trinh-hud.md` (bản đồ + bộ thủ), `2026-11-13-nut-hanh-dong.md`,
  `2026-11-13-hoi-thoai-npc.md`.
- Màn / thành phần: **Bản đồ truyền tống** (tấm giấy + lớp trạng thái + màn ghép dọc / ngang + nút đóng + thẻ HUD) ·
  **Thẻ học bộ thủ** (Flutter native) · **Nút hành động** (nhảy, chào, ngồi thiền) · **Hội thoại NPC** (nút "Nói chuyện"
  + khung thoại). Đặc tả: `docs/screen_specs.md` 4 mục mới; thành phần: `docs/components.md`.
- Quyết định thiết kế:
  - Bản đồ: ảnh nền 2048 × 1152 vẽ bằng code (`scene/ban-do/ve-ban-do.html`, sơn thuỷ phẳng hợp vinyl) + toạ độ
    (`scene/ban-do/ban-do.json`); **code vẽ trạng thái** lên giấy; **chữ yêu cầu không vẽ trên giấy** (quá nhỏ ở dọc) →
    thẻ HUD khi chạm. Bố cục "rắn", đúng hướng địa lý (Bồng Lai đông, Tơ lụa tây).
  - Đóng bản đồ: nút "Đóng bản đồ" (viên thuốc kính) — dọc giữa dưới, ngang góc dưới phải. Bản đồ mở: đứng yên,
    joystick + nút hành động ẩn.
  - Thẻ bộ thủ: màn Flutter native, dùng khung màn bài học. Ví dụ "một dạng" là 石 — 竹 có dạng ⺮.
  - Nút hành động: cụm góc dưới phải, Nhảy 68 nổi bật (ngọc lục), Chào / Thiền 52 kính; nhãn nhỏ dưới mỗi nút.
  - Hội thoại: khung đáy màn, chân dung + bảng tên, lời chạy dần (chạm để hiện hết), "Tạm biệt" luôn cuối; lời giữ trong
    dữ liệu hội thoại.
- Token mới: `jade-press` #1F4035, `map-paper` #F2EADA, `scroll-wood` #3A2418; `size.action-main` 68, `action-sub` 52,
  `dialog-option` 46.
- Chuỗi mới (`l10n/vi.arb`): `map*`, `place*`, `radical*`, `action*`, `talk`.
- **Đề xuất luật** (phiên code hỏi người dùng rồi ghi sổ):
  - Bản đồ: bước vào vòng trận → bản đồ mở; trong lúc mở nhân vật đứng yên (joystick, phím, nút hành động không có tác
    dụng); "Đóng bản đồ" / nút quay lại → đóng, đi lại được. Chạm nơi khoá / sắp mở → không truyền tống, hiện thẻ yêu
    cầu ≈ 3 s. Ví dụ: 128 chữ, chạm Bồng Lai → thẻ "Bồng Lai — cần 300 chữ · Bạn đã học 128 chữ."; chạm Rừng trúc → màn tải.
  - Thẻ bộ thủ: lần đầu bấm "Đã học · khắc vào bia" → bộ thủ thành đã học, bia viền vàng; mở lại → huy hiệu "Đã học".
  - Nút hành động: ẩn khi bài học / thẻ bộ thủ / màn tải / bản đồ / hội thoại đang mở; vô hiệu (mờ) đúng như `R-DIEU-6/7`.
- Luật hiện có bị chạm: `R-HANH-1` (mốc), `R-NPC-2` (đúng theo), `R-DIEU-1` (nút nửa phải; khung thoại phủ vùng joystick
  khi thoại — joystick tắt), `R-DIEU-6/7`, `R-VUNG-3` (đứng yên), `R-MAN-1` (safe area).
- File: `source/BanDo-*.dc.html`, `source/TheBoThu-*.dc.html`, `source/HUD-hanh-dong-*.dc.html`,
  `source/NutHanhDong-trang-thai.dc.html`, `source/HoiThoai-*.dc.html`, `source/canvas.json` · `scene/ban-do/ban-do-goc.png`,
  `ban-do.json`, `ve-ban-do.html` · `screens/BanDo-trang-thai.png` · `tokens/design_tokens.json` · `l10n/vi.arb` ·
  `docs/screen_specs.md`, `docs/components.md`.
- Ảnh: chỉ `BanDo-trang-thai.png`; các màn chưa có ảnh (dùng `source/*.dc.html`).

## 2026-11-13.8 — Camera: bố cục như game góc nhìn thứ ba

- Loại: cảnh 3D — **ngoại hình** (camera) + code. Người dùng: "cảm giác vẫn chưa chuyên nghiệp như cách các game làm" →
  chọn "bố cục / góc nhìn".
- `camera.near.pitch` 0,38 → **0,30**; camera ngắm cao hơn đầu nhân vật `dist × 0,17` m (`input/orbitCamera.ts` `LOOK_UP`)
  → góc nhìn thật chỉ chúc ~7,5° (trước ~22°): nhân vật ở 1/3 dưới màn hình, thấy trời, núi, Chưởng Môn Điện phía trước.
- Vào game nhân vật quay lưng về camera (nhìn về cổng) thay vì nhìn vào camera; đang đi góc ngẩng tự về góc chuẩn (R-DIEU-3).
- Ảnh: `screens/Canh-camera-bo-cuc.png` (trái cũ · giữa mới chỗ xuất phát · phải mới sân giảng đường · dưới màn ngang).

## 2026-11-13.7 — Cảnh: camera gần hơn (9 → 6 m)

- Loại: cảnh 3D — **ngoại hình** (camera). Người dùng: "Khoảng cách giữa camera và nhân vật đang quá xa". Phiên VS Code làm thay `/canh`.
- `camera`: góc chơi `near` 9 m / 0,42 rad → **6 m / 0,38 rad** (≈ 3 lần chiều cao nhân vật 2,1 m, như game góc nhìn thứ ba);
  góc cả sân `far` 24 m / 0,75 → 15 m / 0,7; chụm zoom `minDist` 5 → 3, `maxDist` 30 → 20.
- Luật: ví dụ R-DIEU-4 "camera lùi về 9 m" → 6 m (sổ + tài liệu online).
- Ảnh: `screens/Canh-camera-gan.png` (trái 9 m cũ · phải 6 m mới, chỗ xuất phát).

## 2026-11-13.6 — Hành trình nhiều vùng + Truyền Tống Đài (hướng C)

- Loại: luồng/luật (đề xuất luật mới) · cảnh 3D (**bố cục** — khu 3 đổi vai) · dữ liệu (vùng, mốc mở khoá).
- Quyết định người dùng (2026-11-13), sau thảo luận "hình tượng bài trí tông môn": hướng **C — hành trình nhiều vùng**;
  tông môn = nhà / trạm gốc; đi lại bằng **trận truyền tống trong tông môn** (không màn bản đồ); **mở theo số chữ / cấp
  HSK**; vùng đầu **Rừng trúc** (hồ sơ `docs/tham_khao/rung-truc.md`: hướng A Giang Nam + thác; bia + vật "sống");
  **Truyền Tống Đài thay Diễn Võ Trường**.
- Tài liệu: `scene/hanh_trinh.md` (7 chặng, mốc, Truyền Tống Đài); `scene/tong_mon.md` (ghi chú đầu file).
- Artboard: `source/HanhTrinh-so-do.dc.html`, `source/TruyenTongDai.dc.html`, `source/canvas.json`. Chưa có ảnh.
- **Đề xuất luật mới** (phiên code hỏi người dùng rồi ghi sổ):
  - Mở vùng: cột trận của vùng sáng khi số chữ đã học ≥ mốc của vùng (Rừng trúc từ đầu; Giang Nam khi xong bộ thủ;
    Bồng Lai 300; Trường Thành 900; Tử Cấm Thành 1 800; Tơ lụa 3 000). Ví dụ: 299 chữ → Bồng Lai còn tối, tới gần hiện
    "Cần 300 chữ"; 300 chữ → sáng.
  - Truyền tống: đứng vào vòng trận **sáng** → màn tải → cảnh vùng, xuất hiện cạnh vòng trận về nhà; vòng tối không có
    tác dụng. Về nhà: đứng vào vòng trận về nhà → về Truyền Tống Đài, trước cột của vùng vừa rời.
  - Bia bộ thủ: bia của bộ thủ đã học có viền vàng; chưa học thì mờ.
- **Cần code** (`/lead`): nhiều cảnh (mỗi vùng một đặc tả, vd. `scene/rung-truc.json`), chuyển cảnh qua màn tải, lưu tiến
  độ (số chữ, bộ thủ đã học), mở khoá; Truyền Tống Đài (sân tròn, 6 cột + biểu tượng, vòng trận sáng / tối, hạt sáng,
  nhãn "Cần … chữ"); bỏ đài tỉ thí + giá binh khí khu 3; vùng 1 Rừng trúc (trúc mao cao dày đung đưa, đình mái chóp,
  bia bộ thủ có chữ, chạm vật hiện bộ thủ) — chi tiết `docs/tham_khao/rung-truc.md` mục "Đưa vào cảnh".
- Giao diện mới sẽ cần (phiếu `/ui-design` khi phiên code soạn): thẻ học bộ thủ (chạm bia / vật), nhãn "Cần … chữ" ở cột
  khoá, thẻ tên vùng khi tới.
- Luật hiện có bị chạm: `R-HUD-1` (chip tên — thêm tên vùng), `R-VA-1` / `R-VUNG-*` (theo từng cảnh) — phiên code soát.

## 2026-11-13.5 — Cảnh: thu tông môn ×0,625 (giữ cỡ nhà), sân gạch xanh xám, tường vôi, lối đá bám đất (L-3)

- Loại: cảnh 3D — **bố cục** + **ngoại hình**. Người dùng (kèm ảnh): "tỉ lệ và kích thước của vùng đất đang quá lớn tôi
  muốn thu hẹp lại … đường đi bị cắt … cải thiện chất lượng của các viên gạch và tường". Chọn: thu ×0,625 (bỏ lần phóng
  ×1,6 của 2026-11-11.11), nhà / cổng / tường / đồ / cây giữ cỡ, gạch xanh xám cổ + tường vôi. Phiên VS Code làm thay `/canh`.
- Bố cục (`scene.json`): mọi toạ độ ×0,625; khu, bục, lối đá, tường bao (±33,6 → ±21), ao, cụm cây (số cây ×0,39), núi,
  sương, biển mây thu theo; địa hình thu cả chiều cao (giữ độ dốc, R-VA-2); `terrain.cell` 3 → 2. Đi từ chỗ xuất phát
  (0; 50) tới Nội Môn (0; −64): 114 m ≈ 27 giây (cũ 182 m ≈ 43 giây). Dàn lại chỗ chồng do giữ cỡ: đèn đá + mai trước
  giảng đường giữ khoảng cách cũ tới mặt nhà; đỉnh đồng ra giữa sân (0; 7); 4 nhà cư xá xếp 2 × 2 (35 | 52; 25,5 | 36,5);
  tùng hai bên lối Sơn Môn ra x = ±11; lối Diễn Võ dừng ở mép đài; lối phụ hẹp lại (4,8 / 3,6). NPC Tiểu Mặc (3,5; 46,25).
- Ngoại hình: trường mới `ground.pattern: "vuong"` (mặc định `"gach"` = như cũ) — gạch vuông 0,6 m màu `ground.color`
  `#727a7e`, mạch vữa sáng, mép vát, viên đậm nhạt; lối đá = phiến chữ nhật so le mép vát; tường vôi có loang nhẹ + ố chân
  tường, chân đá xếp; lọc nghiêng ×8 (gạch xa không nhoè).
- L-3: lối đá là một tứ giác phẳng nội suy hai đầu → chìm dưới nền ở giữa; nay lưới bám mặt đất từng mét.
- Luật: không đổi nội dung; ví dụ toạ độ R-VUNG-1, R-VUNG-2, R-VA-1, R-VA-3, R-HUD-1, R-HUD-3, R-NPC-1 tính lại theo bản đồ
  mới (sổ + tài liệu online). `npm run scene:check`: Không có lỗi.
- Ảnh: `screens/Canh-thu-nho-gach-tuong.png` (trên xuống, chỗ xuất phát, cổng trăng cận, sân giảng đường, Diễn Võ, cư xá),
  `screens/Canh-loi-L3.png`.

## 2026-11-13.4 — Bộ ảnh nhiều góc Chưởng Môn Điện 掌門殿 (công trình 3/3, đầu vào Hunyuan3D đa góc)

- Loại: tài nguyên 3D — ảnh đầu vào (công trình). Hồ sơ `docs/tham_khao/cong-trinh-noi-bat.md` (hướng: ngói vàng).
- Thiết kế (theo ảnh trước **người dùng chọn**): mái yết sơn **hiên kép** ngói vàng `#C9A13B`, nóc thẳng, si vẫn hai đầu
  nóc, 8 góc vểnh; biển **trơn** (`#24323A`, khung vàng) giữa hai tầng mái — chữ code vẽ; **3 gian 4 cột** son `#A8322A`,
  **cửa gian giữa mở** (lòng ấm nông), hai gian bên cửa ô lưới; xà lục `#2F6F73` / lam `#3F5FA0` chấm vàng; nền đá trắng 2
  bậc `#D9D4C7`, lan can đá, một lối bậc giữa.
- Quá trình: bản 5 gian bị người dùng chê hẹp → câu lệnh 7 gian + cửa giữa mở; người dùng chọn một ảnh 3 gian cửa giữa
  mở (dáng gần vuông) → các góc còn lại viết theo ảnh đó.
- Sau: không bậc, không biển, 3 gian cửa ô lưới đóng, lan can liền. Trái (cuộc trò chuyện mới, không đính kèm ảnh điện):
  tam giác hồi mái trên, bậc nhô bên trái (mặt trước quay sang trái ảnh), 3 gian (câu lệnh xin 2 — chấp nhận; điện gần
  vuông). `-phai` = lật gương `-trai`.
- **Chấp nhận** (người dùng chốt): ở ảnh nghiêng đỉnh tam giác hồi cao hơn nóc ảnh trước ≈ 5 % chiều cao ảnh → model có
  thể nhô ở hai đầu nóc; sửa sau bằng ảnh trái mới ("gable top level with the main ridge").
- Lan can trụ + song thưa (ảnh trước) có thể thành lưới vỡ khi dựng → nếu xấu: xin lan can gờ đặc hoặc code dựng lan can.
- Chuẩn hoá: sao Gemini nằm trên nền đá ở cả 3 ảnh → thay bằng đoạn nền ngay bên trái (nền đá là dải ngang đều); hệ số
  thu chung căn theo **tâm thân nhà**, chừa chỗ cho bậc nhô ở ảnh nghiêng (điện nhỏ hơn trong khung).
- Cỡ trong cảnh: đặc tả hiện 19,2 × 12,8 m; ảnh cho mặt bằng gần vuông (sâu ≈ rộng) → khi đặt model (code / `/canh`) chỉnh
  `buildings[chuong-mon-dien]` cho khớp tỉ lệ model.
- File: `models/anh/chuong-mon-dien-truoc.png`, `-trai.png`, `-sau.png`, `-phai.png` · `screens/ChuongMonDien-bo-anh.png` ·
  `source/ChuongMonDien-bo-anh.dc.html`, `source/canvas.json` · `models/LICENSES.md`.
- Luật: không chạm. Việc tiếp (VS Code): `/tai-nguyen cong-trinh chuong-mon-dien` → `design/models/chuong-mon-dien.glb`
  (xa → nén ≈ 12 000 tam giác); `/lead`: thay điện khối, vẽ chữ lên biển, giữ va chạm nền + bậc.
- Đủ 3 công trình nổi bật (lò đan · cổng · điện).

## 2026-11-13.3 — Bộ ảnh nhiều góc Cổng Sơn Môn 山門 (công trình 2/3, đầu vào Hunyuan3D đa góc)

- Loại: tài nguyên 3D — ảnh đầu vào (công trình). Hồ sơ `docs/tham_khao/cong-trinh-noi-bat.md` (hướng: 3 gian 4 trụ, 3 mái).
- Thiết kế: cổng 牌樓 3 gian 4 trụ son `#A8322A`, 3 mái ngói lục `#2B5446` (mái giữa cao), nóc thẳng `#24323A`, đầu nóc +
  góc vểnh; xà lục `#2F6F73` / lam `#3F5FA0` chấm vàng `#D4A64A`; **biển trơn** (nền `#24323A`, khung vàng) — chữ 文淵宗 code
  vẽ sau (Gemini viết sai chữ Hán); đế đá trắng `#D9D4C7`, **trống đá chỉ nổi ở mặt trước đế**.
- **Mặt sau KHÔNG có biển** (người dùng chọn; cổng thật thường treo biển hai mặt) — chỉ xà; đế mặt sau trơn.
- Bỏ ảnh chéo ¾ (không vào luồng dựng; `/tai-nguyen` tự chụp 6 góc model thật để duyệt).
- **Ảnh nghiêng — bài học**: "xoay 90°" + đính kèm ảnh trước → Gemini vẽ lại mặt trước, chồng thêm trụ (2 lần hỏng).
  Đạt khi: cuộc trò chuyện MỚI, **không đính kèm ảnh cổng** (chỉ ảnh mẫu kiểu render), **không dùng chữ "gate"**, tả thẳng
  hình nhìn thấy: "một vật hẹp đứng — MỘT trụ son giữa, khối đá vuông dưới chân có khối nổi chỉ ở bên TRÁI, hai đầu mái
  ngói chồng (dưới ≈ 40 %, trên ≈ 15–30 %), mỗi đầu mái là hình thang, hai góc vểnh, đầu nóc cong ở giữa; rộng ≈ 30 % ảnh".
  `-phai` = lật gương `-trai` (cổng đối xứng). Dùng lại cách này cho Chưởng Môn Điện.
- Quy ước góc (theo `mv_gen.py`): ảnh `trai` = nhìn từ bên trái vật, mặt trước quay sang TRÁI ảnh (khối nổi đế ở trái) ✓.
- Chuẩn hoá: tách nền chặt, nền #DDDDDD; sao Gemini ở ảnh trước / sau nằm trên trống đá trụ ngoài cùng phải → thay bằng
  cùng vùng của trụ kế bên (dịch −204 px, sai khác ≈ 2 / 255); một hệ số thu chung (cổng rộng ≈ 90 % ảnh), đáy đế ≈ 90 %,
  căn giữa; ảnh nghiêng căn theo tâm trụ.
- File: `models/anh/cong-son-mon-truoc.png`, `-trai.png`, `-sau.png`, `-phai.png` · `screens/CongSonMon-bo-anh.png` ·
  `source/CongSonMon-bo-anh.dc.html`, `source/canvas.json` · `models/LICENSES.md`.
- Luật: không chạm. Việc tiếp (VS Code): `/tai-nguyen cong-trinh cong-son-mon` → `design/models/cong-son-mon.glb`
  (≤ 20 000 tam giác); code: thay cổng khối `gates[son-mon]`, giữ va chạm 4 trụ, **vẽ chữ 文淵宗 lên biển mặt trước**,
  xà thấp nhất ≥ ≈ 9,6 m.

## 2026-11-13.2 — Bộ ảnh nhiều góc lò đan đồng 丹爐 (công trình 1/3, đầu vào Hunyuan3D đa góc)

- Loại: tài nguyên 3D — ảnh đầu vào (vật / công trình). Không có phiếu: theo hồ sơ `docs/tham_khao/cong-trinh-noi-bat.md`
  (người dùng chọn 2026-11-13: lai — 3 công trình nổi bật bằng AI; Luyện Đan Phòng **chỉ làm lò đan**, nhà giữ code).
- Thiết kế: đỉnh đồng bụng tròn phình, hai quai đứng trên miệng, nắp chóp 3 tầng núm vàng, hoa văn mây nổi nông, cửa lò
  tròn **chỉ ở mặt trước** (đĩa cam phẳng `#F08A3C`, không lỗ thủng), chân sẫm, bệ đá bát giác. Màu: đồng gỉ `#5E8C7A`
  (sáng `#86B09B`, tối `#3D5E52`), viền vàng `#D4A64A`, bệ `#9A968C`, chân `#24323A`. Khói / lửa động: code (không vẽ).
- Câu lệnh Gemini (chung): vật mới, cùng kiểu đồ chơi vinyl như `nhan-vat-truoc.png`; khối dày, không chi tiết mảnh,
  không nhìn xuyên; ánh sáng đều, không bóng sâu, không nét viền; chiếu thẳng ngang bụng lò; không khói / lửa / tia; nền
  #DDDDDD trơn, không sàn, không chữ / watermark; 1024², núm nắp 10 %, đáy bệ 90 %. Riêng góc: trước (cửa lò giữa) ·
  bên trái (cửa lò chỉ là mép bên phải ảnh) · sau (không cửa) · bên phải (mép bên trái) · ¾ chếch trên (duyệt).
- Soát: đúng các điểm trên, 4 góc khớp nhau (cửa lò / quai / nắp). **Chấp nhận**: Gemini vẽ **4 chân** thay vì 3 (nhất
  quán cả 4 góc; phương đỉnh 4 chân có thật); ảnh trước cửa lò lệch phải ≈ 4 % (lò hơi xoay); ảnh "¾" ra gần chính diện
  — chỉ duyệt, không đưa vào Hunyuan.
- Chuẩn hoá: như bộ Mặc Ông (tách nền chặt, nền #DDDDDD, xoá sao, hệ số thu chung, đáy bệ 90 %, trục giữa).
- Cỡ trong cảnh (tham khảo, code đặt): cao ≈ 4–5 m, gấp ≈ 2 lần nhân vật (ô so cỡ trên ảnh duyệt).
- **Sửa 2026-11-13 (sau chốt)**: đổi tên `lo-dan-trai.png` ↔ `lo-dan-phai.png`. Quy ước của luồng dựng (`mv_gen.py`):
  ảnh `trai` = nhìn từ bên trái vật, **mặt trước quay sang TRÁI ảnh**; câu lệnh lò đan đã viết ngược (cửa lò ở mép phải
  ảnh `trai`). Ảnh không đổi, chỉ đổi tên; `screens/LoDan-bo-anh.png` vẫn ghi nhãn cũ.
- File: `models/anh/lo-dan-truoc.png`, `-trai.png`, `-sau.png`, `-phai.png`, `-cheo.png` · `screens/LoDan-bo-anh.png` ·
  `source/LoDan-bo-anh.dc.html`, `source/canvas.json` · `models/LICENSES.md`.
- Luật: không chạm. Việc tiếp (VS Code): `/tai-nguyen cong-trinh lo-dan` → `design/models/lo-dan.glb` (≤ 20 000 tam giác,
  vật nên ≈ 8 000); đặt thay `props[lo-dan]` khối, giữ khói + va chạm từ code (`/lead`).

## 2026-11-13.2 — Tiểu Mặc: hết vệt đen ở mép má, bóng mờ cạnh mắt

- Loại: tài nguyên 3D — **ngoại hình**. Người dùng (kèm ảnh, Tiểu Mặc chếch 3/4): "viền thái dương đã hết nhưng ở mép má
  của tiểu mặc vẫn còn vệt đen".
- Nguyên nhân: viền bóng của lọn tóc mai trên má trong ảnh lệch vài điểm ảnh so với lọn tóc trên model → bị coi là "da",
  màu tối trộn vào má; mắt ở ảnh góc bên chiếu lệch thành bóng xám cạnh mắt.
- Sửa (`bake.py`, nướng theo vùng): màu da phần đầu quay về trước chỉ lấy điểm ảnh **xa mép tóc** (nới mặt nạ tóc
  `--vien-toc 0.006`); mắt / mày / miệng (mảng tối nhỏ trên cổ) chỉ lấy từ ảnh trước. Gáy / cổ áo lấy như thường (thử áp
  cho cả gáy: viền xanh cổ áo sau bị lấn trắng — bỏ). Nướng lại cả nhân vật chính (không đổi thấy được).
- Ảnh: `screens/Model-dau-theo-vung-34.png` (trên: Tiểu Mặc trước sửa + tư thế gốc sau sửa của hai nhân vật; dưới: trong
  cảnh sau sửa — Tiểu Mặc hai bên má, nhân vật chính 3/4).

## 2026-11-13.1 — Bộ ảnh nhiều góc Sư phụ Mặc Ông 墨翁 (đầu vào Hunyuan3D đa góc)

- Loại: tài nguyên 3D — ảnh đầu vào. Phiếu: `docs/phieu_thiet_ke/2026-11-12-anh-su-phu.md`.
- **Đổi thiết kế so với phiếu**: phiếu (hướng A "lão phu tử văn nhân Tống" — mũ Đông Pha, hạc sưởng ngà, râu ba chòm)
  được thay bằng **Sư phụ Mặc Ông 墨翁** theo tờ thiết kế của người dùng (`models/anh/su-phu-thiet-ke.webp`): vị đạo sư
  thư pháp giảng bài trong màn Truyện, thầy của Tiểu Mặc. Giữa chừng người dùng còn bỏ mũ Đông Pha; một bộ ảnh lão phu
  tử đã làm rồi bỏ (không vào repo). Hồ sơ `docs/tham_khao/su-phu.md` không còn khớp — chỉ tham khảo.
  Tên file giữ `su-phu-*` (khớp phiếu và `/tai-nguyen nhan-vat su-phu`).
- Thiết kế (màu rút từ tờ): búi tóc bạc #F2EFE7 đội đạo quan nhỏ #2C2D33, trâm gỗ #845D3F cắm ngang; mắt cười, mày bạc rủ,
  má hồng #F1BDAE, da rất nhạt; ria + **một chòm râu dài nhọn** tới đai; đạo bào xanh mực #3D4B5E dài chấm đất, cổ chéo
  màu giấy #E6E3D9 (vạt trái đè phải), gấu viền giấy; đai gỗ nâu #845D3F tua vàng #D4A64A phía trước (theo phần chữ của
  tờ — dáng "Đứng chờ" vẽ đai màu giấy có khoá tròn); giày đen.
- Chọn: tư thế chữ A tay không; **bút lông là vật gắn riêng** (không vào ảnh); mặt mặc định mắt cười (dáng "khen") —
  biểu cảm giảng / nhắc / khen của tờ làm sau bằng ảnh mặt.
- Câu lệnh Gemini (chung): render 3D đồ chơi vinyl, không nét viền; chiếu thẳng ngang ngực; chữ A, tay không; nền
  #DDDDDD trơn, không chữ / watermark; 1024²; đỉnh đạo quan 10 %, đế 90 %; đặc điểm + màu như trên. Riêng góc: trước ·
  profile thấy bên trái · sau (không thấy râu) · profile thấy bên phải · cận đạo quan + mặt + râu.
- Soát: đúng tờ ở mọi điểm trên ✓; tua vàng thấy ở ảnh trước + hai ảnh nghiêng ✓; trâm ở ảnh nghiêng chỉ thấy đầu (đúng);
  4 góc gốc cao 948–952 px ✓.
- Chuẩn hoá: tách nền chặt — nền = điểm xám trung tính (|r−b| ≤ 4) lệch ≤ 8 so với màu góc ảnh, tô loang từ mép, bỏ đốm
  lẻ (tóc / râu / áo sáng gần màu nền nên cách cũ ăn mất mảng); nền → #DDDDDD; một hệ số thu chung cho 4 góc; đế giày →
  90 %, trục thân giữa. Ảnh cận: sao Gemini nằm trên vạt áo → vá bằng nội suy màu áo xung quanh (còn một chấm rất nhỏ).
- So cỡ (ảnh duyệt): Mặc Ông cao hơn nhân vật chính ≈ 20 % theo dáng trên tờ — chỉ tham khảo, chiều cao trong cảnh do
  code đặt.
- File: `models/anh/su-phu-truoc.png`, `-trai.png`, `-sau.png`, `-phai.png`, `-mat.png` · `screens/SuPhu-bo-anh.png` ·
  `source/SuPhu-bo-anh.dc.html`, `source/canvas.json` · `models/LICENSES.md`. (`su-phu-thiet-ke.webp`,
  `su-phu-chan-dung.png` đã vào repo ở commit `2aa4b8a`.)
- Luật: không chạm. Việc tiếp (VS Code): `/tai-nguyen nhan-vat su-phu` →
  `bash .claude/skills/tai-nguyen/scripts/nhan-vat.sh su-phu <thư mục ra>` → `design/models/su-phu.glb`; thay thầy dựng
  bằng khối trong giảng đường là việc code sau (`/lead`).

## 2026-11-13.1 — Nhân vật chính + Tiểu Mặc: nướng màu đầu THEO VÙNG (hết lem mặt / tóc mai)

- Loại: tài nguyên 3D — **ngoại hình**. Người dùng: "quy trình và mô hình hiện tại … hay bị lỗi ở mặt ở tóc mai" → đồng ý
  hướng 1 + 2.
- Nguyên nhân gốc: màu chiếu từ 4 ảnh lên hình Hunyuan; hình lệch ảnh vài mm ở ranh tóc / da nên ảnh này thấy tóc, ảnh kia
  thấy da → vệt lai, vệt sọc; các luật vá trước (.10, .11, cờ `--xien`) chỉ chữa từng ca.
- Sửa (`tai-nguyen/scripts/bake.py`, mặc định; `--cu` = cách cũ): mặt nạ tóc từng ảnh (mảng tối LỚN trên cổ, lấp lỗ vệt
  bóng sáng; mắt / lông mày là mảng nhỏ) → mỗi đỉnh lưới bỏ phiếu tóc / không-tóc (trọng số hướng nhìn + che khuất, trên
  chân tóc trán nghiêng về tóc) → làm mượt trên lưới → tóc chỉ lấy màu ảnh thấy tóc, da / phụ kiện chỉ ảnh thấy không-tóc.
  Kèm: tìm cổ = hẹp nhất DƯỚI hàng rộng nhất của đầu (cũ rơi vào đỉnh đầu ở Tiểu Mặc → má, tóc mai bị coi là thân); trục
  đầu model suy từ ảnh (cổ áo / kiếm làm lệch 4 % → mắt bóng đôi).
- Kết quả: Tiểu Mặc hết vệt sọc trên má và khe da giữa tóc mai – khối tóc, mắt hết bóng đôi; nhân vật chính hết vệt ở thái
  dương khi nhìn 3/4. Còn: viền rất mảnh ở mép thái dương phải Tiểu Mặc. 215 KB · 239 KB, 16 000 tam giác mỗi model.
- Mẫu phiếu ảnh (skill `/tai-nguyen`): thêm "Tóc và mặt cho 3D" — tóc liền khối, tóc mai sát má, không lọn rủ hở; phụ
  kiện tóc khác màu tóc; nên có 2 ảnh chếch 45° (bake chưa đọc — làm khi có bộ đầu tiên).
- Ảnh: `screens/Model-dau-theo-vung.png` (tư thế gốc: hàng 1–2 Tiểu Mặc cũ / mới, 3–4 nhân vật chính cũ / mới),
  `screens/Model-dau-theo-vung-34.png` (trong cảnh, chếch 3/4: trên cũ, dưới mới).

## 2026-11-12.15 — Cảnh: NPC Tiểu Mặc đứng cạnh cổng Sơn Môn

- Loại: cảnh 3D — **bố cục** (vật cản mới). Người dùng chọn vị trí + động tác (phiên VS Code làm thay `/canh`); kế hoạch
  `docs/tasks/2026-11-12-npc-tieu-mac.md`; luật mới **R-NPC-1** (đứng tại chỗ, va chạm tròn 0,45, quay về người chơi < 4 m).
- Trường mới (phiên code thêm, mặc định `[]` giữ cảnh cũ): `npcs: [{ id, x, z, rotY? }]`, `id` ∈ mã có model
  (`tieu-mac`). Đặt: `{ "id": "tieu-mac", "x": 3.5, "z": 74, "rotY": 0 }` — mép lối đá (rộng 8), trước cột cổng 3,6 m,
  nhìn về điểm xuất phát (0; 80); giữa lối còn > 3 m để đi.
- `npm run scene:check`: Không có lỗi · `NPC tieu-mac: (3,5; 74) nhìn 0°`. Draw call +2 (model + bóng).
- Ảnh: `screens/Canh-npc-tieu-mac.png` (trên: từ điểm xuất phát · cạnh nhân vật chính · nhân vật chính không đổi;
  dưới: người chơi sau lưng / bên trái → Tiểu Mặc quay theo; xa 8 m → giữ hướng gốc).

## 2026-11-12.14 — Model NPC Tiểu Mặc 小墨 (luồng chuẩn 4 góc)

- Loại: tài nguyên 3D. Phiếu: `docs/phieu_thiet_ke/2026-11-12-anh-nhan-vat-3d.md` (đợt 2, ảnh mục .13).
- Làm: `nhan-vat.sh tieu-mac` (Hunyuan3D-2mv đầy đủ, seed 1234 · 7) → người dùng chọn **seed 1234** →
  `design/models/tieu-mac.glb` (16 000 tam giác, 243 KB, vật liệu không-sáng). Nướng `--giu-toc-mai` (thiết kế có tóc mai).
- Sửa công cụ khi làm (`bake.py`): nền = vùng gần màu nền **nối ra mép ảnh** (áo trắng chỗ hơi tối gần trùng nền #DDDDDD bị
  coi là nền → viền xanh loang khắp áo); cổ đo ở góc trước dùng chung mọi góc (đuôi ngựa / kiếm làm sai cổ ở góc bên);
  cờ `--xien`. Nhân vật chính nướng lại bằng bản mới: không đổi. Thêm `xem.py` (xem tư thế gốc, không xương).
- Còn: vệt nhạt nhỏ ở thái dương, tóc mai rủ dính liền má (Hunyuan dựng lọn tóc sát mặt) — chấp nhận.
- Chưa đặt vào cảnh: app chưa nạp NPC `.glb` (xương tự gắn hiện đo theo nhân vật chính) → cần `/lead`.
- Ảnh: `screens/Model-tieu-mac-so-thiet-ke.png` (trên ảnh thiết kế · dưới model, tư thế gốc), `screens/Model-tieu-mac-dau.png`.

## 2026-11-12.13 — Bộ ảnh nhiều góc NPC Tiểu Mặc 小墨 (đầu vào Hunyuan3D đa góc)

- Loại: tài nguyên 3D — ảnh đầu vào. Phiếu: `docs/phieu_thiet_ke/2026-11-12-anh-nhan-vat-3d.md` (đợt 2).
- Nguồn thiết kế: tờ "小墨 Tiểu Mặc" của người dùng → `models/anh/tieu-mac-thiet-ke.webp`; chân dung cắt riêng
  `models/anh/tieu-mac-chan-dung.png` (đính kèm cho Gemini). Màu rút từ bảng màu của tờ: áo trắng #F7F3EB, lục bích
  #2F6D5B (viền), mực #241E1B (tóc, đai, ủng), chu hồng #B8332B (dây tóc, tua), yên chi #DF695A (má), bạc #CACDD3 (bao
  kiếm), kim #D2A62E (chuôi).
- Chọn (người dùng không đổi): tóc kiểu A "đuôi ngựa cao, dây đỏ" (kiểu nhận diện của tờ); tư thế chữ A, **không chắp tay
  chào** như tờ (tay chắp làm AI dính tay vào thân); mắt mở cười nhẹ (biểu cảm khác làm sau bằng mặt); mũ theo cấp tu
  đạo là vật gắn riêng, không vào model gốc.
- Câu lệnh Gemini (chung): render 3D đồ chơi vinyl, không nét viền; chiếu thẳng ngang ngực; chữ A, tay không chắp; nền
  #DDDDDD trơn, không chữ / watermark; 1024²; chibi đầu ≈ 2/5; tóc mái + tóc mai, đuôi ngựa cao dây đỏ; áo giao lĩnh
  trắng viền lục bích, vạt trái đè phải, tay áo rộng; đai đen + ngọc bội dây đỏ phía trước; ủng đen; kiếm thẳng đeo
  chéo lưng, bao bạc, chuôi vàng ló trên vai TRÁI, tua đỏ; má hồng, mắt mở, cười nhẹ. Riêng góc: trước · profile thấy
  bên trái (mặt sang trái ảnh) · sau (kiếm chéo lưng, chuôi trên vai trái) · profile thấy bên phải (mũi bao kiếm sau
  hông) · cận đầu + cổ.
- Soát: kiếm nhất quán 4 góc (trước: chuôi vai trái + mũi bao hông phải; sau: chéo, chuôi bên trái người xem; nghiêng:
  bao dọc sau lưng) ✓; vạt trái đè phải ✓; đuôi ngựa + dây đỏ ở 2 ảnh nghiêng ✓; 4 góc gốc cao 922–923 px ✓.
  **Chấp nhận lỗi nhỏ**: ảnh sau thiếu dây đỏ ở chân đuôi ngựa, đuôi ngựa vẽ dồn xuống gáy (người dùng chốt không sửa)
  → khi nướng màu, mặt sau búi có thể không có dây đỏ.
- Chuẩn hoá: nền trơn #DDDDDD (tô loang từ mép, ngưỡng 22, đóng khe mặt nạ 5 px), xoá sao Gemini (tô bằng màu nền góc
  ảnh), **một hệ số thu chung** cho 4 góc (theo góc cao nhất) thay vì căn đỉnh — đuôi ngựa cao khác nhau theo góc; đế
  ủng → 90 %, trục thân (tâm ủng) → giữa. Ảnh cận mặt: chỉ đổi nền + xoá sao, không tô loang từ mép dưới (thân chạm mép).
- File: `models/anh/tieu-mac-truoc.png`, `-trai.png`, `-sau.png`, `-phai.png`, `-mat.png`, `tieu-mac-thiet-ke.webp`,
  `tieu-mac-chan-dung.png` · `screens/TieuMac-bo-anh.png` · `source/TieuMac-bo-anh.dc.html`, `source/canvas.json` ·
  `models/LICENSES.md`.
- Luật: không chạm. Việc tiếp (VS Code, `/tai-nguyen`):
  `bash .claude/skills/tai-nguyen/scripts/nhan-vat.sh tieu-mac <thư mục ra>` → `design/models/tieu-mac.glb`. Kiếm sau
  lưng dễ dính vào lưng / mất ở góc nghiêng — nếu xấu: bỏ kiếm khỏi ảnh, làm kiếm thành vật gắn riêng.

## 2026-11-12.12 — Nhân vật: tạo lại hình bằng Hunyuan3D-2mv bản đầy đủ

- Loại: tài nguyên 3D — **ngoại hình**. Người dùng chọn hướng A ("vì sao model chưa thực sự giống … ảnh chưa đủ hay cần
  gói lớn hơn"): đánh giá — 4 ảnh góc là đủ; nguyên nhân chính là **hình**: bản turbo (10 bước, octree 384) + làm mịn mạnh
  làm tóc mỏng, tai dẹt, đầu lệch ảnh 5–6 % → chiếu màu lệch ở chân tóc / tóc mai (mục .10, .11 chỉ vá triệu chứng).
- Làm: `mv_gen.py --day-du` (model `hunyuan3d-dit-v2-mv`, tải ~5 GB một lần; 50 bước, octree 512, không FlashVDM; ~7 phút
  / seed, ~1 triệu mặt) → `smooth.py --min 2` → `bake.py --jpg` → `model:clean --khong-sang`. Seed 1234 (seed 7: tóc lổn
  nhổn hơn). 16 000 tam giác, 215 KB. Xương tự gắn (`autoRig`) giữ nguyên số đo — đi / đứng vẫn đúng.
- Kết quả: hết vệt tóc mai, tóc ôm kín thái dương cả hai bên, 4 góc thẳng khớp ảnh thiết kế.
- Chốt làm **luồng chuẩn tạo nhân vật** (người dùng: "hướng này ổn … áp dụng cách tạo nhân vật theo luồng như này"):
  một lệnh `tai-nguyen/scripts/nhan-vat.sh <tên> <ra> [--seed] [--nhanh] [--dat]`, mô tả ở skill `/tai-nguyen`.
- Ảnh: `screens/Model-nhan-vat-so-thiet-ke.png` (trên ảnh thiết kế · dưới model), `screens/Model-nhan-vat.png` (6 góc),
  `screens/Model-nhan-vat-thai-duong.png` (cận 3/4: trên bản .11 · dưới bản này).

## 2026-11-12.11 — Nhân vật: bỏ vệt tóc mai đen trước tai

- Loại: tài nguyên 3D — **ngoại hình**. Người dùng: "phần màu đen ở mai đáng ra không có".
- Sửa (`tai-nguyen/scripts/bake.py`): ảnh bên tẩy phần tóc mảnh nối khối tóc, thấp hơn chân tóc trán → màu da quanh đó
  (mắt / lông mày là mảng tối riêng → giữ; `--giu-toc-mai` để tắt, `--xem-toc-mai` ghi ảnh đã tẩy); trên đầu, ảnh trước
  không dùng ở chỗ nhìn quá xiên (mép tóc sát mặt chiếu trượt sang bên đầu); dưới chân tóc, ảnh trước thấy da → chỉ trộn
  các ảnh có màu da.
- Còn: bên phải đầu vẫn một vệt mảnh ở mép tóc khi nhìn 3/4 — giới hạn của cách chiếu ảnh lên hình không khớp ảnh
  (tóc model mỏng hơn ảnh); hướng xử lý tận gốc: tạo lại hình tốt hơn (xem báo cáo cùng ngày).
- Ảnh: `screens/Model-nhan-vat.png`, `screens/Model-nhan-vat-thai-duong.png` (cận 3/4 hai bên).

## 2026-11-12.10 — Nhân vật: hết mảng da nhạt ở thái dương khi nhìn chếch

- Loại: tài nguyên 3D — **ngoại hình**. Người dùng: "có vẫn làm tôi khó chịu" (mảng nhạt thái dương, mục .9 còn lại).
- Nguyên nhân: ảnh trước và ảnh bên chiếu sáng khác nhau (mép mặt ảnh trước tối, má ảnh bên sáng); tóc model mỏng hơn
  ảnh nên ở chân tóc / thái dương ảnh này là tóc, ảnh kia là da → trộn ra màu lai nhạt.
- Sửa (`tai-nguyen/scripts/bake.py`): (1) đầu khớp **từng nửa** quanh trục giữa cổ; (2) trên đầu, các góc bất đồng về
  **loại** (tóc ↔ da) → lấy tóc, da ↔ da (chỉ lệch sáng tối) → trộn mượt (thử "góc nhìn thẳng nhất thắng" khi lệch màu:
  ra đường ranh cứng chéo qua má — bỏ); thân vẫn lấy góc nhìn thẳng nhất khi lệch màu > `--bat-dong` 90;
  (3) điểm trên đầu cao hơn chân tóc trán (đo trên ảnh trước) mà mang màu da → màu tóc (`--khong-chan-toc` để tắt).
  206 KB, 16 000 tam giác.
- Còn: vệt tóc mai mảnh trước tai khi nhìn 3/4 (có trong ảnh thiết kế góc bên).
- Ảnh: `screens/Model-nhan-vat.png` (6 góc), `screens/Model-nhan-vat-thai-duong.png` (cận 3/4: trên bản .9 · dưới bản này).

## 2026-11-12.9 — Nhân vật: màu đúng như bộ ảnh thiết kế (vật liệu không-sáng + khớp khung từng góc, riêng đầu)

- Loại: tài nguyên 3D + code — **ngoại hình**. Người dùng (kèm 3 ảnh): "vẫn có sự lem màu khác màu ở đầu mặt trước và
  phần xung quanh. Mục tiêu … màu sắc phải như các ảnh ở các góc độ tôi gửi trong design của nhân vật".
- Nguyên nhân: (1) texture nướng từ ảnh render đã có ánh sáng, app chiếu sáng thêm lần nữa → màu lệch ảnh; ép bảng màu
  mục .8 làm ranh giới vùng mặt giữ / vùng ép lộ ra. (2) ảnh và model lệch vị trí: khung cả người ở ảnh trước do hai tay
  dang quyết định → đầu lệch ngang; đầu model to hơn ảnh 5–6 %, cổ thấp hơn ~1 % → chân tóc / thái dương lấn da.
- Sửa: bỏ ép bảng màu; `bake.py` khớp khung từng góc (khung model chiếu ↔ khung nhân vật trong ảnh) và **riêng vùng đầu**
  (tìm cổ = chỗ hẹp nhất trong ảnh và model, khớp đầu ↔ đầu, thân ↔ thân, chuyển mượt quanh cổ); `model:clean
  --khong-sang` gắn `KHR_materials_unlit` → `glbCharacter` giữ `MeshBasicMaterial` (không chiếu sáng lại). 198 KB.
  Thử `--mu` 8 / 16 (ưu tiên ảnh nhìn thẳng mạnh hơn): 16 lộ đường nối gãy — giữ 4.
- Quy tắc 4 (vật liệu Lambert): ngoại lệ có chủ đích cho model AI đã nướng texture — ghi ở quyết định 0003.
- Còn: mảng nhạt nhỏ ở thái dương phải khi nhìn chếch 45°.
- Ảnh: `screens/Model-nhan-vat-so-thiet-ke.png` (hàng trên ảnh thiết kế · hàng dưới model, 4 góc),
  `screens/Model-nhan-vat.png` (cận đầu 6 góc).

## 2026-11-12.8 — Nhân vật: màu phẳng sạch theo bảng màu thiết kế (hết cảm giác nhem bẩn)

- Loại: tài nguyên 3D — **ngoại hình** nhân vật. Người dùng (kèm ảnh): "vẫn đem lại cảm giác nhem bẩn mặc dù tốt hơn nhiều".
- Nguyên nhân: texture nướng mang sẵn bóng đổ / vệt sáng của ảnh render → app chiếu sáng thêm lần nữa → vạt áo xám, gáy
  có vệt xám; trộn 4 ảnh làm mép viền nhoè.
- Sửa (`tai-nguyen/scripts/bake.py --bang-mau … --giu-mat`): mọi vùng trừ mặt ép về **bảng màu thiết kế của phiếu**
  (áo #D4DDE8, viền #4D6DB2, áo lót #F3F5F7, đai / ủng #33456D, ngọc #8CCB9E, tóc #26262B, da #F6D3BD, trâm #E2B24C);
  vùng mặt (đầu, quay về trước) giữ ảnh gốc; màu lệch xa mọi màu trong bảng giữ nguyên; lọc mode 3. Đã thử bảng màu tự
  gom k-means (`--tu-bang` 8 · 9 · 11 · 12): đai / ủng nhạt hoặc áo tách hai tông → dùng bảng thiết kế.
- Còn: đai ra lam sáng như viền (đai trong ảnh render được chiếu sáng, gần viền hơn xanh đậm).
- Ảnh: `screens/Model-nhan-vat.png` (trước · sau · nghiêng · cận mặt).

## 2026-11-12.7 — Nhân vật: tay buông xuôi (bỏ dáng chữ A khi chơi)

- Loại: code động tác — **ngoại hình**. Người dùng: "không muốn hình dáng tay dạng ngang như hiện tại vì không tự nhiên".
- Model vẫn dựng ở tư thế chữ A (dễ cho AI dựng + gắn xương); khi chơi `glbCharacter` hạ tay quanh khớp vai
  `ARM_REST` = 0,5 rad (thử 0,35 · 0,5 · 0,65 — 0,35 còn dang, 0,65 tay áo cắm vào thân) → tay buông sát thân, đi vẫn vung
  nhẹ + khép thêm 0,04 rad.
- Ảnh kiểm: Canvas 3D cận vai trước · nghiêng · sau · đang bước (chụp trong phiên).
- Sửa cùng ngày (người dùng: "quá cứng nhắc quá gần thân"): `ARM_REST` 0,5 → **0,4** (tay tách thân một khe), tay đưa ra
  trước `ARM_FORWARD` 0,12 rad; đứng: hai tay đung đưa khẽ theo nhịp thở lệch nhịp (trước / sau 0,04, ra / vào 0,03);
  đi: vung 0,34 rad + mở ra ngoài 0,07 ở cuối mỗi nhịp.

## 2026-11-12.6 — Nhân vật: màu dưới nách liền áo; tay đi theo khi bước

- Loại: tài nguyên 3D + code động tác — **ngoại hình**. Người dùng báo (kèm ảnh): "hiệu ứng tay khi nhân vật di chuyển
  đang rất xấu và ở dưới vùng cánh tay mực vẫn bị khác so với các vùng khác".
- Màu dưới nách: vùng bị tay che ở cả 4 ảnh trước đây lấy đại ảnh gần nhất (không kiểm che khuất) → dính màu tay áo / nền.
  `bake.py`: điểm không ảnh nào thấy rõ để trống rồi loang màu từ vùng áo bên cạnh. 252 KB.
- Tay khi đi (`web/src/player/autoRig.ts`, `glbCharacter.ts`): đo mặt cắt model → vai 53 % H / 17 % W, bàn tay xuống tới
  26 % H, mép thân xoè 17 → 25 % W. Trước: vùng "tay" bỏ sót bàn tay (bàn tay đứng yên, tay áo kéo giãn) + khớp vai đặt
  theo tỉ lệ đoán. Nay: tay = phần ngoài ranh giới chéo vai → mép thân, gồm bàn tay; vung 0,28 rad (trước 0,5), khép vào
  thân 0,05 rad khi đi.
- Ảnh kiểm: Canvas 3D `?nhan-vat=glb&di=0&pha=1.57` / `4.71` (chụp trong phiên, không lưu).

## 2026-11-12.5 — Nhân vật: nướng texture trộn 4 góc (hết lem mặt, màu áo đều)

- Loại: tài nguyên 3D — **ngoại hình** nhân vật. Người dùng báo (kèm ảnh): "vẫn còn các màu mực lem không đồng nhất
  ngoài ra mặt cũng lem".
- Nguyên nhân: `model:paint --4goc` cho mỗi tam giác lấy MỘT ảnh → má / thái dương lấy nhầm tóc, tai của ảnh nghiêng;
  chỗ chuyển góc lộ đường nối; ảnh render có sẵn bóng đổ khác nhau từng góc.
- Sửa (`tai-nguyen/scripts/bake.py`): trải UV riêng (xatlas), mỗi điểm texture trộn 4 ảnh theo max(0, n·hướng)⁴, bỏ ảnh
  mà điểm bị che (bộ đệm độ sâu từng góc), lan màu ra rãnh UV, texture JPEG; nén `model:clean` → **273 KB** (trước
  1,24 MB), 16 000 tam giác, 1 draw call. Thử thêm bản ép bảng màu (`--bang-mau`): mặt lem hơn (da tối bị ép sang màu
  tóc) → không dùng.
- Ảnh: `screens/Model-nhan-vat.png` (cận trước · nghiêng trái · sau · nghiêng phải · đang bước).
- File: `models/nhan-vat.glb`, `models/anh/nhan-vat-atlas.png` (texture đã nướng), `models/LICENSES.md`.

## 2026-11-12.4 — Nhân vật dựng từ bộ ảnh 4 góc (Hunyuan3D-2mv) + tô màu chiếu 4 phía

- Loại: tài nguyên 3D — **ngoại hình** nhân vật. Đáp phiếu `2026-11-12-anh-nhan-vat-3d` (đợt 1) bằng bộ ảnh mục .3.
- Phiên VS Code (`/tai-nguyen`): `mv_gen.py` Hunyuan3D-2mv-turbo (tải lần đầu ~7 phút), 3 seed (1234 · 7 · 42), octree 384
  (~880 nghìn mặt, 15 s / bản) → `smooth.py` 16 000 tam giác → `model:paint --4goc` (atlas 2 × 2 1024², mỗi tam giác
  lấy ảnh phía nó quay về) → chọn seed 1234. 1,24 MB, 1 draw call; gắn xương + đi / đứng như cũ.
- Kết quả: màu sạch cả 4 phía (lưng, hông, gáy có dây buộc búi), ngọc bội xanh đúng chỗ, hình đúng tỉ lệ ảnh. Còn: mặt
  cận cảnh hơi lốm đốm (ảnh trước 512 px trong atlas + bóng đổ sẵn của bản render); gấu áo tách nhẹ khi bước dài.
- Ảnh: `screens/Model-nhan-vat.png` (trước · trái · sau · phải · cận mặt).
- File: `models/nhan-vat.glb`, `models/anh/nhan-vat-atlas.png`, `models/LICENSES.md`.

## 2026-11-12.3 — Bộ ảnh nhiều góc của nhân vật chính (đầu vào Hunyuan3D đa góc)

- Loại: tài nguyên 3D — ảnh đầu vào (không phải giao diện).
- Phiếu đáp ứng: `docs/phieu_thiet_ke/2026-11-12-anh-nhan-vat-3d.md` (đợt 1 — nhân vật chính; đợt 2 Tiểu Mặc chưa làm).
- Cách làm: phiên thiết kế không tạo được ảnh render → dựng tờ khung `NhanVat-bo-anh` (5 ô, vạch đỉnh / đất, bảng kiểm,
  8 màu) + câu lệnh Gemini từng góc; người dùng tạo 5 ảnh bằng Gemini (đính kèm `anh/nhan-vat.webp`, cùng một cuộc trò
  chuyện); phiên thiết kế soát + chuẩn hoá.
- Câu lệnh chung (dán trước mỗi góc): render 3D đồ chơi vinyl, ánh sáng studio mềm, không nét viền / cel; chiếu thẳng ngang
  ngực; tư thế chữ A (tay chéo xuống ≈ 35°, tay áo không chạm thân, hai chân hơi tách); nền #DDDDDD trơn, không bóng đổ,
  không chữ / logo / watermark; 1024², đỉnh búi 10 %, đế 90 %; màu + trang phục theo phiếu (vạt trái đè phải, ngọc bội
  hông trái). Riêng góc: trước · profile 90° thấy bên TRÁI (mặt quay sang trái ảnh) · sau · profile 90° thấy bên PHẢI ·
  cận đầu + cổ.
- Soát: đúng kiểu render, không nét viền; vạt trái đè phải (trước, cận mặt); ngọc bội thấy ở ảnh trái, không có ở ảnh
  sau, ló nhẹ ở mép trước ảnh phải (chấp nhận — ngọc treo mép trước hông); trâm ngang búi → ở hai ảnh nghiêng chỉ thấy
  một chấm vàng (đúng). Chiều cao 4 góc gốc 863–865 px (Gemini giữ cỡ đều).
- Chuẩn hoá: nền trơn #DDDDDD (tô loang từ mép, ngưỡng 22), xoá dấu sao Gemini góc phải dưới, đỉnh búi → 10 %, đế ủng →
  90 %, trục thân (tâm ngang phần ủng) → giữa ảnh; ảnh cận mặt chỉ đổi nền + xoá sao.
- File: `models/anh/nhan-vat-truoc.png`, `-trai.png`, `-sau.png`, `-phai.png`, `-mat.png` · `screens/NhanVat-bo-anh.png`
  (5 góc cạnh nhau, có vạch) · `source/NhanVat-bo-anh.dc.html`, `source/canvas.json` · `models/LICENSES.md` (bảng ảnh
  đầu vào). Ảnh gốc Gemini tên tiếng Việt trong `models/anh/` **không** đưa vào repo.
- Luật: không chạm (ngoại hình nhân vật; cỡ 2,1 m, va chạm, tốc độ không đổi).
- Việc tiếp (phiên VS Code, `/tai-nguyen`): dựng lại `nhan-vat.glb` bằng Hunyuan3D-2 bản đa góc (trước / trái / sau /
  phải) + `model:paint` chiếu 4 phía — hết loang màu hông / lưng. Ảnh `mat` để vẽ mặt sắc nét.

## 2026-11-12.2 — Nhân vật AI mịn hơn (octree 384 + làm mịn Taubin + 16 000 tam giác)

- Loại: tài nguyên 3D — **ngoại hình** nhân vật. Người dùng không chọn bản chibi dựng code ("vẫn muốn dùng theo như ban
  đầu của hunyuan nhưng nâng cấp lên cho mịn"). Bản mẫu chibi giữ trong code (`?nhan-vat=chibi`, Canvas 3D mặc định)
  để so.
- Đổi: tạo lại seed 1234 với octree 384 (505 nghìn mặt thô) → `smooth.py` (PyMeshLab Taubin + quadric) 16 000 tam giác →
  `model:paint` với atlas gom 32 màu. 593 KB, 1 draw call. Ngân sách nhân vật trong quyết định 0003: 10 000 → 16 000.
- Còn: màu áo vài mảng loang, ngọc bội nhạt — giới hạn của chiếu ảnh 1 mặt. Đúng hẳn: tô màu thật của Hunyuan
  (Hunyuan3D-Paint) — cần NVIDIA CUDA Toolkit (MSVC đã có).
- Ảnh: `screens/Model-nhan-vat.png` (trước · nghiêng · sau · đang bước).

## 2026-11-12.1 — Nhân vật chính bằng model AI (Hunyuan3D)

- Loại: tài nguyên 3D (model) — **ngoại hình** nhân vật người chơi. Không chạm luật (cỡ, va chạm, tốc độ giữ nguyên:
  `glbCharacter` co về cao 2,1 m như đệ tử khối, va chạm vẫn bán kính 0,5).
- Người dùng đưa ảnh đệ tử (tạo bằng Google Gemini từ câu lệnh của skill), phiên VS Code chạy `/tai-nguyen`: Hunyuan3D-2
  mini-turbo seed 1234 → `model:clean` 9 500 tam giác → `model:paint` (chiếu ảnh trước / sau) → `models/nhan-vat.glb`
  (439 KB, 1 draw call — đệ tử khối ~25). Tiểu Mặc (tờ thiết kế của người dùng) giữ làm **NPC** — chưa dựng.
- Hạn chế: lưng áo mang hoạ tiết mặt trước (vạt chéo, ngọc bội); cạnh đầu có vệt xám nhỏ; chưa có động tác thật (app
  nhún khi đi). Muốn đẹp hơn: bật tô màu của Hunyuan (cần MSVC) hoặc ảnh nhìn sau.
- Ảnh: `screens/Model-nhan-vat.png` (đệ tử khối · trước · chếch · sau). Canvas 3D: `?nhan-vat=khoi` xem lại bản khối.
- File: `models/nhan-vat.glb`, `models/anh/nhan-vat.webp`, `models/anh/nhan-vat-atlas.png`, `models/LICENSES.md`.

## 2026-11-11.11 — Phóng tông môn ×1,6 + kiến trúc cao ×1,6 (heightScale)

- Loại: cảnh 3D — **bố cục** (toàn cảnh ×1,6) + **ngoại hình** (kiến trúc cao). Người dùng nhờ phiên VS Code (`/canh`)
  đặt hệ số và chốt bố cục ×1,6 đã sửa sẵn trong máy (chưa từng commit).
- Trường đổi (`scene.json`):
  - **Mới** `buildingStyle.heightScale`: (không có = 1) → **1,6** — nền, cột, tường thân, cửa, mái, tầng tháp, cổng sơn
    môn cao ×1,6; bậc (thêm bậc), lan can, biển, đèn lồng giữ cỡ người. Code: `8037d76`.
  - Bố cục ×1,6: toạ độ + kích thước nhà, cổng, ao, lối đá, đồ trang trí, giếng, khu (`site.areas`), tường (`half` 21 →
    33,6, đoạn tường, khe cổng 4 → 6,4), địa hình (bục, đỉnh, bậc đá, mép vực), núi xa, biển mây, đảo nổi, điểm xuất
    phát (0; 50) → (0; 80), sương ×1,6.
  - Khác ×1,6: tường cao 2,6 → **4,5**; camera ×1,36–1,41; cây ×1,4; thêm `scale` cho 5 đồ trang trí; thứ tự Văn Tháp /
    Chưởng Môn Điện trong `buildings` đổi chỗ (không đổi nhà).
- Nội thất (code tự theo phòng): giảng đường 20,8 × 11,2 — bảng 6,4 × 2,56 m, bục 9,6 m, 24 án thư (6 × 4), 5 bậc, nền
  0,96 m; thư viện 11,2 × 9,6 — kệ bên 6,6 m + 2 kệ đứng. Cổng trăng thu cho vừa tường 4,5 m: đỉnh vòm 3,9 m, lối đi 3,9 m.
- Luật: ví dụ toạ độ `R-VUNG-1/2`, `R-VA-1/3`, `R-HUD-1/3` đã được phiên code cập nhật theo bố cục này (`8037d76`, đồng
  bộ online, chờ xác nhận) — không lệch.
- `scene:check`: **Không có lỗi** (hệ số 1,6 · tường ±33,6 cao 4,5 · vùng lop-hsk3 (0; −20,9) r 1,8, thu-vien (−20; 6,4) r 1,6).
- Hiệu năng (Canvas 3D): trên xuống **140 draw call** · góc chơi Sơn Môn 127 — ≤ 150. Tam giác **~181k > 150k** (đã vượt
  trước khi tăng chiều cao — địa hình 480 m ô 3 m + bố cục ×1,6; việc này chỉ thêm ~3–4k). Đề xuất: `/lead` giảm tam
  giác (ô địa hình lớn hơn ở rìa, cỏ / đá thưa hơn).
- Cần code: không.
- Canvas 3D: phiên bản 16 (https://claude.ai/artifact/TyJxrgsBcj5ryHakv7c1so).
- Ảnh (`?chup`): `screens/Canh-giang-duong.png` (chụp lại, cao ×1,6), `Canh-giang-duong-trong.png`, `Canh-thu-vien-trong.png`,
  `Canh-cong-bac.png` (chụp lại, cổng trăng vừa tường), `Canh-son-mon.png`.
- File: `scene/scene.json`, `screens/Canh-*.png`.

## 2026-11-11.10 — Màn bài học (Flutter native) theo chất liệu C

- Loại: giao diện (màn mới) · chuỗi. Người dùng nhờ phiên VS Code làm thay phiên thiết kế; người dùng duyệt trên canvas
  rồi "chốt".
- Màn: **Màn bài học** — mục mới trong `docs/screen_specs.md`. Phiếu đáp ứng: `docs/phieu_thiet_ke/2026-11-10-man-bai-hoc.md`.
- Artboard (`source/`): vẽ lại `BaiHoc-doc`, `BaiHoc-ngang`, `BaiHoc-doc-chu-dai` (bản bảng đen cũ từ trước HUD C bỏ)
  theo chất liệu C: nền sương + núi như màn tải, thẻ lụa, chữ Hán `jade`, pinyin `lacquer`, nút chính `jade`.
  `canvas.json` không đổi (đã có ba mục này).
- Token: không thêm — dùng `jade`, `slate`, `lacquer`, `gold` (chỉ chấm), `frost-strong`, `frost-outline`, `mist*`,
  `radius.card`, `radius.button`, `shadow.card`, `shadow.primary`. Token `board*`, `ink` (bảng bài học HTML) giữ cho bản
  web chạy trong trình duyệt thường (không có Flutter → vẫn bảng HTML).
- Chuỗi mới (`l10n/vi.arb`): `lessonEyebrow` "Bài học chữ Hán", `lessonBack` "Ra sân".
- Luật: `R-VUNG-3` (đứng yên khi học, "Ra sân" → đi lại được, nút học vẫn hiện), `R-MAN-1` (xoay tự do, vùng an toàn)
  — thiết kế theo đúng, không đổi luật.
- Ảnh: `screens/BaiHoc-doc.png`, `BaiHoc-ngang.png`, `BaiHoc-doc-chu-dai.png` (chụp màn Flutter đã áp).
- File: `source/BaiHoc-*.dc.html`, `docs/screen_specs.md`, `l10n/vi.arb`, `screens/BaiHoc-*.png`.

## 2026-11-11.9 — Cổng trăng tường bắc Ngoại Môn

- Loại: cảnh 3D — **bố cục** (tường). Người dùng chốt mở cổng (đề xuất ở mục .6), nhờ phiên VS Code làm thay.
- Trường đã đổi: `walls.gates` +1 `{ side: "bac", at: 0, width: 4 }` → trục nam – bắc liền Sơn Môn → Ngoại Môn →
  Thiên Bậc → Nội Môn.
- Luật chạm: **`R-VA-1`** — đã sửa ví dụ trong sổ (đi lên bắc ở x = 6 thì dừng ở z = −20,0; ở x = 0 thì qua cổng bắc),
  chép lên tài liệu online (ô Xác nhận vẫn Chờ), `--mark-synced R-VA-1`. Kiểm bằng script với code app: x = 6 dừng ở
  −20,00; x = 0 qua cổng, leo hết Thiên Bậc lên bục Nội Môn (cao 11).
- `npm run scene:check`: **Không có lỗi**.
- Ảnh: `screens/Canh-cong-bac.png`.
- File: `scene/scene.json`, `screens/Canh-cong-bac.png`.

## 2026-11-11.8 — Núi xa rộng chân, có đỉnh phụ

- Loại: cảnh 3D — **ngoại hình** (núi xa). Không chạm luật.
- Người dùng nhờ phiên VS Code làm thay phiên thiết kế. Code: trường mới `farMountains.layers[].width` / `spurs`
  (mặc định 1 / 0 = hình cũ) — đáp "Cần code" của mục .5.
- Trường đã đổi (cũ → mới): lớp 1 (r 170) width — → **1,8**, spurs — → **1** · lớp 2 (r 240) width **2**, spurs **2** ·
  lớp 3 (r 330) width **2,2**, spurs **2**.
- `npm run scene:check`: **Không có lỗi**. Draw call không đổi (núi xa vẫn 1 lưới).
- Ảnh: `screens/Canh-nui-xa.png` (nhìn từ mép vực nam ra ngoài).
- File: `scene/scene.json`, `screens/Canh-nui-xa.png`.

## 2026-11-11.7 — Hậu Sơn (thác, suối, ao) + Chưởng Môn Điện trên Nội Môn

- Loại: cảnh 3D — **bố cục** (2 bục Hậu Sơn, 2 ao, nhà mới trên bục Nội Môn, khu mới) + **ngoại hình** (thác, suối) ·
  chuỗi (tên nhà, tên khu).
- Người dùng nhờ phiên VS Code làm thay phiên thiết kế. Code: commit `e3a1deb` (B6b — nhà theo độ cao mặt đất, thác / suối).
- Trường đã đổi (cũ → mới):
  - `terrain.plateaus` +2 (không lát, kè dựng đứng blend 1): **đầu thác** x 36…48 z −84…−77 y 15 · **đầm chân thác**
    x 34…50 z −75…−66 y 4.
  - `terrain.waterfalls` (mới): (42; −76) từ y 15 xuống y 4, rộng 3.
  - `terrain.streams` (mới): suối rộng 1,6 qua (42; −66) → (46; −58) → (44; −48) → (50; −38) → (47; −26), chảy về phía
    Diễn Võ Trường.
  - `water` +2: đầm chân thác (42; −71) 8 × 5 · vũng đầu thác (42; −80,5) 4 × 3.
  - `buildings` +1: **Chưởng Môn Điện** `chuong-mon-dien`, kiểu `dien`, (0; −64) 12 × 8, mái vàng `#c9a13b` — trên bục
    Nội Môn y 11, cuối Thiên Bậc. Không có vùng học (chưa có nội dung).
  - `site.areas` +1: **Hậu Sơn 後山** x 32…56 z −88…−60.
- `R-VA-1` / `R-VUNG-1`: Ngoại Môn, tường, vùng học, điểm xuất phát **không đổi** → ví dụ hai luật vẫn đúng. Nhà mới có
  va chạm (như mọi nhà); ao mới chặn đi như ao cũ (`R-VA-1`).
- `npm run scene:check`: **Không có lỗi** (ao, điện, bục đều trên đất phẳng).
- Draw call (Canvas 3D): trên xuống **141** (≤ 150) · Hậu Sơn 26 · Nội Môn 31; ~126k tam giác.
- **Cần code**: núi xa đỉnh rộng chân hơn (từ mục .5). Đề xuất mở cổng tường bắc (mục .6) vẫn chờ người dùng.
- Ảnh: `screens/Canh-tren.png` (chụp lại), `Canh-hau-son.png`, `Canh-chuong-mon-dien.png` (mới).
- File: `scene/scene.json`, ba ảnh trên.

## 2026-11-11.6 — Thiên Bậc + bục Nội Môn, cỏ búi, đá rải, chữ Hán tên khu

- Loại: cảnh 3D — **bố cục** (bục Nội Môn mới, bậc đá, 2 khu mới) + **ngoại hình** (cỏ, đá) · chuỗi (chữ Hán tên nơi / khu).
- Người dùng nhờ phiên VS Code làm thay phiên thiết kế (quy trình `/ui-design canh`). Code bậc / cỏ / đá: commit `67c5b43`.
- Trường đã đổi (cũ → mới):
  - `terrain.plateaus` +1: **bục Nội Môn** x −14…14, z −71…−56, **y 11**, lát gạch, blend 3 (tạc vào sườn chủ phong).
  - `terrain.stairs` (mới): **Thiên Bậc** (0; −24) → (0; −57), rộng 4 — từ ngay ngoài tường bắc Ngoại Môn lên bục Nội
    Môn, cao ≈ 11 m trên 33 m (dốc ≈ 18°, ~61 bậc 0,18 m).
  - `terrain.grass` (mới): 6 búi / 100 m², `#6f8c50` / `#93ad66`. `terrain.rocks` (mới): 4 tảng / 1000 m², `#8d8a84`.
  - `site.han` "文淵宗"; `site.areas[].han`: Sơn Môn 山門 · Ngoại Môn 外門 · Diễn Võ Trường 演武場 · Đệ Tử Cư Xá 弟子居 · Linh
    Dược Viên 靈藥園 · Luyện Đan Phòng 煉丹房; khu mới **Thiên Bậc 天階** x −6…6 z −56…−23, **Nội Môn 內門** x −14…14
    z −71…−56 (cho chip `R-HUD-1` + thẻ tên khu `R-HUD-3` + màn tải `R-MAN-2` của HUD C).
- Lối tới Thiên Bậc: tường bắc Ngoại Môn **vẫn liền** (giữ ví dụ `R-VA-1`) → đi vòng qua cổng tây, men ngoài tường lên
  chân bậc. Đề xuất (cần người dùng quyết + sửa ví dụ `R-VA-1`): mở cổng trăng giữa tường bắc (`walls.gates` bắc, at 0,
  rộng 4) để trục nam – bắc liền Sơn Môn → Ngoại Môn → Thiên Bậc → Nội Môn.
- `npm run scene:check`: **Không có lỗi** (bậc dốc ≤ 35°, không vật nào trên đất dốc). Vùng học không đổi.
- Draw call (Canvas 3D): trên xuống **135** (sau khi HUD C gộp khối thầy) · Thiên Bậc 34; ~124k tam giác.
- **Cần code**: nhà trên bục cao khác 0 (Chưởng Môn Điện / Tàng Kinh Các trên Nội Môn — nhà hiện luôn đặt ở y 0); suối /
  thác Hậu Sơn (B6b); núi xa đỉnh rộng chân hơn (từ mục .5).
- Canvas 3D (phiên bản 10): https://claude.ai/artifact/TyJxrgsBcj5ryHakv7c1so
- Ảnh: `screens/Canh-tren.png` (chụp lại), `Canh-thien-bac.png` (mới).
- File: `scene/scene.json`, `screens/Canh-tren.png`, `screens/Canh-thien-bac.png`.

## 2026-11-11.5 — Bật địa hình: cao nguyên giữa biển mây, chủ phong, núi xa

- Loại: cảnh 3D — **ngoại hình** (địa hình, núi xa, biển mây, sương) + **bố cục** nhỏ (dời 5 cụm cây rìa cảnh vào
  trong mép vực). Nhà, tường, cổng, ao, giếng, vùng, điểm xuất phát **không đổi** (mọi khu nằm trên bục phẳng y = 0).
- Phiếu đáp ứng: `docs/phieu_thiet_ke/2026-11-11-dia-hinh.md`; hồ sơ `docs/tham_khao/dia-hinh-tong-mon.md` (hướng A).
- Người dùng nhờ phiên VS Code làm thay phiên thiết kế (theo đúng quy trình `/ui-design canh`).
- Trường đã đổi (cũ → mới):
  - `fog` near 45 → **60**, far 140 → **260** (thấy chủ phong + mép vực).
  - `terrain` (mới, bật): tâm (0; −5), 300 m, ô 2,5 m; **6 bục lát gạch y 0** phủ đủ 6 khu (Ngoại Môn ±22, Sơn Môn
    x −7…7 z 21…57, Diễn Võ x 26…61 z −16…16, Cư Xá x 26…61 z 20…46, Linh Dược x −63…−26 z −16…21, Luyện Đan x −63…−26
    z −43…−20), blend 5; **6 đỉnh**: chủ phong (0; −82) r 48 cao 42, hai núi phụ (−38; −92) r 30 cao 24 · (42; −88)
    r 32 cao 28, đồi (88; −30) cao 12 · (−92; 28) cao 10 · (70; 72) cao 7; nhiễu cao 1,2 m; mép vực bán kính 105,
    rộng 15, xuống y −30, lượn 8; màu cỏ `#7d9a5a` `#8aa864` `#6f8c50`, đất `#9c8466`, đá `#8d8a84`, đá cao `#a29d93`
    từ y 24; dốc đất 20°, dốc đá 35°.
  - `farMountains` (mới): chân y −40; 3 lớp — r 170 cao 38 `#4f6b66` 7 đỉnh · r 240 cao 62 `#6d8790` 9 đỉnh · r 330
    cao 88 `#93a7b2` 11 đỉnh.
  - `cloudSea` (mới): r 420, y −8, `#f4f1ea`.
  - `trees.groves`: 4 cụm rìa đông / tây (tùng, mai) x ±80/±82 → **±78**, z 10 → **8**, sâu 120 → **80**; cụm tùng phía
    bắc (0; −62) rộng 150 → **130** (cây bám sườn chủ phong, không đặt trên vách vực).
- `npm run scene:check`: **Không có lỗi** (không vật nào nằm trên đất dốc). Vùng `lop-hsk3` (0; −12,2) r 1,8 ·
  `thu-vien` (−12,5; 4) r 1,6 — trong nhà, không đổi.
- Draw call (Canvas 3D, không tính lớp phủ): trên xuống **149** · góc chơi 139 · nhìn về bắc 117 · từ mép vực 11;
  ~114k tam giác. **Sát ngân sách 150** — xem "Cần code".
- Luật: `R-VA-1` ví dụ đúng (bục Ngoại Môn phủ ±22, tường bao không đổi). `R-VA-2` (dốc 35°, mép vực) có hiệu lực
  từ mục này. `R-VUNG-1` không đổi.
- **Cần code**:
  1. Giảm draw call: gộp khối **thầy** (đệ tử dựng ~25 khối, chưa gộp) và gộp chung mái mờ hai nhà nếu được — đợt
     "vào trong nhà" thêm ~45 draw call.
  2. Núi xa: đỉnh rộng chân hơn, có đỉnh phụ (độ rộng đỉnh đang cố định 0,06–0,26 rad trong `farMountains.ts`) — nhìn
     từ mép vực vẫn hơi nhọn như băng.
  3. Kế hoạch B6: bậc đá lên chủ phong (khu 7 Thiên Bậc), suối / thác Hậu Sơn, cỏ búi + đá rải; bục ở độ cao khác 0
     (lối lát dốc theo).
- Canvas 3D (phiên bản 9): https://claude.ai/artifact/TyJxrgsBcj5ryHakv7c1so
- Ảnh: `screens/Canh-tren.png`, `Canh-ca-san.png` (chụp lại), `Canh-chu-phong.png`, `Canh-mep-vuc.png` (mới).
- File: `scene/scene.json`, `screens/Canh-*.png`.

## 2026-11-11.4 — Vào bên trong kiến trúc: nội thất + nút học nổi, bỏ thẻ mời

- Loại: giao diện · cảnh 3D (**bố cục** — nhà vào được) · luồng/luật (đã đổi ở phiên code) · chuỗi.
- Màn / thành phần: **Trong nhà** (mục mới trong `docs/screen_specs.md`), **nút học nổi trên vật** (thành phần mới);
  HUD C bỏ **thẻ mời** (`HUD-doc`, `HUD-ngang`, `HUD-doc-the-dai` vẽ lại không có thẻ).
- Yêu cầu: người dùng "không muốn lại gần kiến trúc thì hiện bảng vào nghe giảng, mà có thể vào bên trong" — chọn:
  liền mạch (không chuyển cảnh) · chạm bảng / thầy / kệ sách để học · làm trước giảng đường + thư viện.
- Thứ tự: canvas đề xuất → phiên code làm trước (`b3c4cf3`, kế hoạch `docs/tasks/2026-11-11-vao-trong-kien-truc.md`)
  → mục này chốt thiết kế theo đúng code (ảnh chụp từ Canvas 3D bản code đó).
- Artboard (`source/`): mới `NoiThat-mat-bang`, `TrongNha-doc`, `TrongNha-ngang`; sửa `HUD-doc`, `HUD-ngang`,
  `HUD-doc-the-dai` (bỏ thẻ mời + nhãn "tiêu đề thử độ dài"); `canvas.json`.
- Cảnh 3D: **bố cục** — giảng đường, thư viện thành nhà rỗng có cửa giữa (2,4 m · 2 m), nội thất theo mặt bằng. Không
  đổi `scene.json` (nhà vào được suy từ `ZONE_CONTENT[].interior`; `zone.front` / `r` không còn tác dụng với hai nhà
  này). `npm run scene:check`: **Không có lỗi**. Draw call theo phiên code 91–92 (thư viện 81) ≤ 150.
- Luật (đã sửa sổ ở phiên code, chờ xác nhận online): `R-VUNG-1/2/3` (vật học, chạm vật, đứng yên khi học), `R-VA-3`
  (mới, va chạm trong nhà), `R-HUD-1` (chip tên nhà), `R-HUD-2` (mới, mái mờ + camera trong nhà). Thiết kế theo đúng.
- **Sửa mục 2026-11-11.3**: đề xuất luật thẻ tên khu đổi mã `R-HUD-2` → **`R-HUD-3`** (mã `R-HUD-2` đã dùng cho mái mờ);
  thêm "không hiện khi bước vào / ra một nhà"; bỏ điều kiện "đang hiện thẻ mời". Đặc tả HUD bỏ phần thẻ mời. Token thẻ
  mời (`card-title`, `radius.card` cho thẻ mời, `secondary-bg`) vẫn dùng cho thẻ tên khu / để dành — không xoá.
- Chuỗi mới (`l10n/vi.arb`): `lessonActionLearn` "Học chữ", `lessonActionReview` "Ôn chữ", `roomGiangDuong`,
  `roomThuVien`. Chuỗi thẻ mời ("Tùng tùng tùng! Giờ giảng", "Vào nghe giảng", "Để sau", "Thư viện đang mở", "Vào đọc
  sách") đã bỏ khỏi code.
- Phiếu: `2026-11-11-hud-lam-lai.md` (thành phần 6 thẻ mời → nút học).
- **Cần code**: không có thêm. Khi áp HUD C (`/ui-apply`), nút học nổi đổi đúng kiểu ở mục "Trong nhà" nếu đang lệch.
- Ảnh: `screens/NoiThat-giang-duong-doc.png` (585 × 1266), `screens/NoiThat-thu-vien-ngang.png` (844 × 390) — chụp
  Canvas 3D (`?nv=0.8,-11&cam=3.4,5.2,-5.4&tam=-0.4,-13.6` · `?nv=-12.3,5&cam=-9.4,4.6,3.4&tam=-14.8,4.4`).
- File: `source/NoiThat-mat-bang.dc.html`, `source/TrongNha-*.dc.html`, `source/HUD-doc.dc.html`,
  `source/HUD-ngang.dc.html`, `source/HUD-doc-the-dai.dc.html`, `source/canvas.json`, `docs/screen_specs.md`,
  `docs/components.md`, `l10n/vi.arb`, `screens/NoiThat-*.png`.

## 2026-11-11.3 — HUD làm lại: hướng C "ngọc bích · lụa" + thẻ tên khu + màn tải

- Loại: token · chuỗi · giao diện · luồng/luật (đề xuất luật mới).
- Màn / thành phần: toàn bộ HUD (chip tên khu, nút góc nhìn, thẻ mời, nhãn tên, dòng hướng dẫn, joystick, fps) ·
  **thẻ tên khu** (mới) · **màn tải** (mới). Đặc tả: `docs/screen_specs.md` mục "HUD", "Thẻ tên khu", "Màn tải".
- Phiếu đáp ứng: `docs/phieu_thiet_ke/2026-11-11-hud-lam-lai.md` (bước 1: 3 hướng A/B/C → người dùng chọn **C**;
  bước 2: vẽ đủ).
- Artboard (`source/`): `HUD-doc`, `HUD-doc-vao-khu`, `HUD-doc-the-dai`, `HUD-ngang`, `HUD-ngang-vao-khu`,
  `HUD-thanh-phan`, `ManTai-doc`, `ManTai-ngang`. Bản phác `HUD-A-giay-do`, `HUD-B-go-son`, `HUD-C-ngoc-bich` chỉ để
  lưu — **không áp**. `canvas.json` có cả mục `BaiHoc-*` (vẽ trước, chưa chốt — sẽ vẽ lại theo chất liệu C, file
  chưa xuất).
- Token (`tokens/design_tokens.json`):
  - Đổi: `gold` #E0AE4C → **#D4A64A**, `lacquer` #B5352B → **#A8322A** (thống nhất với cảnh), `scene-bg` #141B2C →
    **#E9EEEC**, `fontSize.card-title` 17 → 18, `radius.card` 14 → 16, `shadow.card` → 0 12px 32px rgba(36,50,58,.22).
  - Mới: `slate` #24323A, `jade` #2B5446, `on-jade`, `frost` / `frost-strong` / `frost-weak` / `frost-line` /
    `frost-outline`, `secondary-bg`, `mist` / `mist-far` / `mist-near`; `fontSize.area-han` / `area-name` /
    `loading-han` / `loading-title`; `radius.button` 12; `shadow.hud`, `shadow.primary`; `blur.*`; `layout.hud-inset`.
  - Thôi dùng sau khi áp (ghi chú "HUD cũ"): `ink-2`, `hud-glass`, `gold-line`, `paper-line`, `muted`, `label-text`,
    `online`. `ink`, `board*` giữ cho bảng bài học tới mốc 3.
- Chuỗi mới (`l10n/vi.arb`): `siteHan` 文淵宗, `areaHan*` (外門 山門 演武場 弟子居 靈藥園 煉丹房), `loadingStatus`
  "Đang mở sơn môn… {percent}%"; ghi lại `camNear`, `camYard`, `joyHint` (đã có trong code).
- Chữ Hán: dùng **Noto Serif SC** (không thêm font thư pháp → không cần cắt font).
- Luật bị chạm:
  - `R-HUD-1`, `R-DIEU-1`, `R-VUNG-2`, `R-VUNG-3`, `R-MAN-1`: không đổi — thiết kế theo đúng.
  - **Đề xuất luật mới `R-HUD-2`** (phiên code hỏi người dùng rồi ghi sổ): "Khi nhân vật bước từ ngoài vào một khu,
    hoặc từ khu này sang khu khác, giữa màn hiện thẻ tên khu (chữ Hán + tên Việt) khoảng 2 giây rồi mờ dần; ra khỏi
    mọi khu thì không hiện; đang hiện thẻ mời thì không hiện thẻ tên khu. Thẻ không chặn chạm." Ví dụ: đi từ (0; 30)
    Sơn Môn vào (0; 0) Ngoại Môn → hiện 外門 · Ngoại Môn; đi từ (0; 0) ra (24; 0) ngoài mọi khu → không hiện.
  - **Đề xuất luật mới `R-MAN-2`**: "Mở app thì màn tải che tới khi cảnh 3D hiện khung hình đầu tiên, rồi mờ dần;
    người chơi không điều khiển được trong lúc màn tải còn hiện."
- **Cần code** (phiên code):
  1. Đặc tả cảnh: thêm trường tuỳ chọn `site.areas[].han` (chữ Hán khu) + `site.han` (chữ Hán nơi), mặc định rỗng
     → thẻ tên khu chỉ hiện tên Việt. Phiên thiết kế điền vào `scene.json` sau khi có trường.
  2. Thẻ tên khu: dùng `AreaTracker` có sẵn, phát khi đổi khu.
  3. Màn tải: phần tử che trong lúc dựng cảnh; tiến trình thật hoặc giả tới 90 %.
  4. Ẩn fps khi không ở chế độ gỡ lỗi.
  5. `backdrop-filter` có thể không chạy / nặng trên WebView Android cũ → phát hiện, bỏ blur, giữ nền frost.
- Ảnh: chưa có ảnh (phiên code dùng `source/*.dc.html`).
- File: `source/HUD-*.dc.html`, `source/ManTai-*.dc.html`, `source/canvas.json`, `tokens/design_tokens.json`,
  `docs/screen_specs.md`, `docs/components.md`, `l10n/vi.arb`.

## 2026-11-11.2 — Bật phong cách Trung Hoa + đặt tên khu

- Loại: cảnh 3D — **ngoại hình** (tường vôi, cổng, cây, màu) + **bố cục** nhỏ (thêm Văn Tháp, đồ trang trí, cây lẻ
  có va chạm) · chuỗi (tên nơi + 6 khu).
- Phiếu đáp ứng: `docs/phieu_thiet_ke/2026-11-11-bat-phong-cach-trung-hoa.md`.
- Trường đã đổi (cũ → mới):
  - `walls.style` gach → **voi**, `walls.color` #7a6e62 → #e8e1d2, `walls.windows` 0 → 6 (khe tường bao thành cổng
    trăng, lối đi 0,8 × khe = 3,2 m).
  - `gates[son-mon]` + `hanTitle` "文淵宗", `roofColor` #2b5446.
  - `buildingStyle` + `beamBlue` #3f5fa0, `gold` #d4a64a, `timber` #3a2418.
  - Mái lưu ly lục #3e6b5a → **#2b5446** (giảng đường, Dược các, cổng).
  - Nhà mới `van-thap` (`thap`, 5 tầng) tâm (−14,5; −14,5) 5×5.
  - Cây: mọi `yard` cũ + cụm cây chính → `tung`; thêm `yard` mai (±8,5; −4), (−36; −26), (−54; −26), liễu (−50,5; 15,5),
    (−50; 6,5), (−41; 16,5); hàng sau Cư Xá → `mai`; rìa cảnh thêm cụm mai / liễu (không va chạm).
    `trees.willow` #5f8a3e/#7a9f4c, `trees.plum` #3a2418/#e88aa4/#f2b8c6.
  - `props` +11: `dinh-dong` (0; −0,5); `den-da` (±3,5; −4,8), (±4,5; 40), (−47,5; −22), (−42,5; −22); `da-thai-ho`
    (−16; −6), (−40; 7), (−56; 15), (16; 16).
  - `buildings[giang-duong].notice` "Buổi tối" → "Buổi sáng" (trời đã là ban ngày).
  - **`site`**: tên nơi "Văn Uyên Tông"; khu (thứ tự khai báo): Sơn Môn x −6…6 z 21…56 · Ngoại Môn ±21 · **Diễn Võ
    Trường x 27…60, z −15…15** · Đệ Tử Cư Xá x 27…60 z 21…45 · Linh Dược Viên x −62…−27 z −15…20 · Luyện Đan Phòng
    x −62…−27 z −42…−21.
- `npm run scene:check`: **Không có lỗi**. Draw call: trên xuống 85–86 · cả sân 62 · góc chơi 62 (≤ 150, đo trên máy
  tính); ~80k tam giác.
- Kiểm đi tới được (code app, bán kính 0,5): tới được mọi khu, qua 3 cổng trăng + cổng sơn môn; vùng `lop-hsk3` đứng
  vào được 44 % ô lưới, `thu-vien` 38 % — **bằng đúng cảnh gốc trên code mới** (nền giảng đường rộng hơn), đồ trang
  trí không lấn vùng.
- Luật: `R-VA-1` ví dụ đúng (bắc dừng z −20,0; nam ở x 3 dừng z 20,0; x 0 qua khe). `R-HUD-1` ví dụ đúng (Diễn Võ
  Trường đúng ranh giới; (24; 0) ngoài mọi khu → "Văn Uyên Tông"). `R-VUNG-1` không đổi.
- Chuỗi mới: `l10n/vi.arb` (`siteName`, `area*`).
- **Cần code** (không gấp, chi tiết `scene/phong_cach.md` mục "Còn khác bản mẫu"): liễu mềm hơn (dải mảnh, cong, so
  le); đảo nổi có mặt cỏ, cây, đá; khe giữa đoạn tường khu thành cổng trăng.
- Ảnh: `screens/Canh-tren.png`, `Canh-ca-san.png` (chụp lại), `Canh-giang-duong.png` (mới).
- File: `scene/scene.json`, `scene/phong_cach.md`, `scene/tong_mon.md`, `l10n/vi.arb`, `screens/*.png`.

## 2026-11-11.1 — Tông môn đợt 1: đặt 6 khu phẳng + bảng màu + bản mẫu phong cách Trung Hoa

- Loại: cảnh 3D — **bố cục** (6 khu, điểm xuất phát, khe cổng) + **ngoại hình** (bảng màu, trời, đèn).
- Phiếu đáp ứng: `docs/phieu_thiet_ke/2026-11-11-dat-6-khu-tong-mon.md`.
- Bố cục (chi tiết `scene/tong_mon.md` mục "Đã đặt"):
  - **Điểm xuất phát: (0; 6) → (0; 50)** (trước cổng sơn môn).
  - Khe tường bao: **nam** tâm x 0 rộng **4** · **đông** tâm z 0 rộng 4 · **tây** tâm z **−4** rộng 4 (lệch để lối không
    đâm góc thư viện). **Tường bắc liền** (khe lên Thiên Bậc là đợt 2).
  - Tường khu: Diễn Võ x 27…60 × z −15…15 (khe tây z 0 rộng 5, khe nam x 44 rộng 5); Linh Dược x −62…−27 × z −15…20
    (khe đông z −4 rộng 5, khe bắc x −45 rộng 4).
  - Thêm: `paths` 6, `gates` 1 (`son-mon` (0; 44) rộng 6, "Văn Uyên Tông"), `water` 1, `props` 15, nhà mới 6
    (4 cư xá, `duoc-cac`, `luyen-dan`), `trees.yard` +2, `trees.groves` 11, `floating` 3 đảo + 10 mây.
  - `ground.size` 90 → 200; `fog` 28–70 → 45–140; `trees.ring.count` 26 → 0.
  - Giảng đường, thư viện, giếng, 5 cây cũ giữ nguyên chỗ → vùng `lop-hsk3` (0; −6,4) r 2,6 và `thu-vien` (−8,6; 4)
    r 2,4 không đổi.
- Ngoại hình (bảng màu đầy đủ `scene/phong_cach.md`): trời chạng vạng → chiều trong (`sky` #0f1730/#33476e/#8a7a86 →
  #5d86b5/#a8c0d6/#f0d9b0), sương #2c3a58 → #c3cbd4, nắng #ffd8a8 0,85 (−12;20;8) → #ffe2b8 0,95 (−24;26;10), hemi
  0,75 → 0,8; nền đá trắng #d9d4c7, cột son #a8322a, tường nhà #e8e1d2, xà #2f6f73; mái: giảng đường + Dược các
  lưu ly lục #3e6b5a, còn lại ngói xám #4f5a63; tường bao vân #7a6e62 hue 28, đỉnh ngói #4f5a63; sân hue 10 → 30;
  lá cây xanh tươi hơn; nước #3d6e86.
- `npm run scene:check`: **Không có lỗi**. Draw call (Canvas 3D, không tính lớp phủ): trên xuống 66–69 · cả sân 44 ·
  góc chơi 61 (≤ 150; đo trên máy tính, chưa đo điện thoại).
- Kiểm đi tới được (dựng thế giới bằng code app, dò lưới bán kính 0,5): từ xuất phát tới được cả 2 vùng và 6 khu;
  lối đá không bị chặn. Đối chiếu `R-VA-1`: từ (0; −17) đi lên bắc dừng z = −20,0; ở x = 3 đi xuống nam dừng z = 20,0;
  ở x = 0 qua khe nam → **ví dụ luật giữ nguyên** (khe nam rộng 4). `R-VUNG-1` không đổi.
- Chơi thử đi lại bằng nhân vật: https://claude.ai/artifact/GXXVj7PRJUsuZRxa8MHp7n (ghi trong `scene/README.md`).
- Bản mẫu phong cách Trung Hoa (miễn phí, code dựng lại, không gói ngoài): `source/PhongCach-KienTruc.dc.html`,
  `source/PhongCach-CayNhanVat.dc.html`, mô tả `scene/phong_cach.md`.
- **Cần code** (đủ trong `scene/phong_cach.md`): điện mái hiên kép + nền đá lan can; nhà nhỏ; tháp bát giác; cổng 3
  gian 4 trụ, xà ≥ 6 m (camera đang lọt sau biển khi qua cổng); tường vôi mái ngói + cổng trăng + màu tường riêng;
  cây `tung` · `lieu` · `mai`; props `da-thai-ho` · `den-da` · `dinh-dong`; nhân vật đệ tử chibi thay gấu khối;
  đo lại draw call. Ngoài ra: chip HUD "Học xá · Sân chính" nên đổi theo khu đang đứng.
- Ảnh: `screens/Canh-tren.png`, `screens/Canh-ca-san.png` (bảng màu mới, tắt lớp phủ).
- File: `scene/scene.json`, `scene/tong_mon.md`, `scene/phong_cach.md` (mới), `scene/README.md`,
  `source/canvas.json`, `source/PhongCach-*.dc.html` (mới), `screens/Canh-*.png` (mới).

## 2026-11-10.3 — Đề xuất quy hoạch tông môn (cảnh 3D, cần code trước)

- Loại: cảnh 3D — **bố cục (đề xuất)**. `scene/scene.json` **không đổi** (vẫn như 2026-11-10.2); `scene:check`:
  Không có lỗi.
- Mở rộng cảnh thành tông môn tu tiên 10 khu, sân hiện có làm Ngoại Môn. Chi tiết, toạ độ khu, lối nối:
  `scene/tong_mon.md`. Bản vẽ: `source/TongMon-ban-do.dc.html`. Chưa có ảnh.
- **Cần code** (đủ trong `scene/tong_mon.md`, theo thứ tự): nhiều khu + tường có cổng mở; địa hình cao thấp;
  bậc đá; kiểu nhà mới (điện hai tầng mái, tháp, mái cong); cổng sơn môn; ao / hồ / thác; vật trang trí khu (đài
  tỉ thí, giá binh khí, luống thuốc, lò đan); rừng trúc; đảo nổi + mây; hiệu năng cảnh lớn. Mọi thứ thêm vào
  `SceneSpec` có mặc định giữ cảnh cũ.
- Luật sẽ chạm khi đặt thật: `R-VA-1` (tường có khe, đi theo độ cao — cần đổi ví dụ), `R-VUNG-1` giữ ý. Lần này
  chưa đổi luật.
- Không phiếu (yêu cầu trong chat). Canvas 3D giữ cảnh 2026-11-10.2.
- File: `scene/tong_mon.md` (mới), `source/TongMon-ban-do.dc.html` (mới), `source/canvas.json`.

## 2026-11-10.2 — Khởi tạo cảnh 3D

- Loại: cảnh 3D. Ngoại hình + bố cục: **không đổi so với code (khởi tạo)**. `scene/scene.json` là bản chép
  `web/dist-design/scene.default.json` (= `DEFAULT_SCENE` trong `web/src/scene/spec.ts`), không sửa trường nào.
- Phiếu đáp ứng: `docs/phieu_thiet_ke/2026-11-10-khoi-tao-canh-3d.md`.
- `npm run scene:check`: Không có lỗi. Tường ±21 · xuất phát (0; 6) · nhà giang-duong tâm (0; -11) 13×7 quay 0° ·
  nhà thu-vien tâm (-12,5; 4) 7×6 quay 90° · vùng lop-hsk3 tâm (0; -6,4) r 2,6 · vùng thu-vien tâm (-8,6; 4)
  r 2,4 · 5 cây trong sân · giếng (6; 2).
- Luật: không chạm `R-VA-1`, `R-VUNG-1` (giá trị giữ nguyên).
- Canvas 3D: https://claude.ai/artifact/TyJxrgsBcj5ryHakv7c1so (ghi trong `scene/README.md`).
- Cần code: không.
- File: `scene/scene.json`, `scene/README.md` (mới), `README.md` (thêm dòng `scene/`, câu về cảnh 3D).
- Ảnh cảnh: chưa có.

## 2026-11-10.1 — Khởi tạo canvas

- Loại: token
- Tạo canvas với artboard "Bảng token" rút từ code (`web/src/style.css`, `app/lib/theme/app_colors.dart`) →
  `tokens/design_tokens.json`. Không đổi giá trị nào so với code.
- Màn cũ (cảnh 3D, HUD, bảng bài học HTML) vẫn theo code, chưa vẽ lại.
- File: `source/canvas.json`, `source/Main.dc.html`, `tokens/design_tokens.json`.
# Nhật ký thiết kế

Mỗi lần chốt một mục, mới nhất ở trên. Mã `<YYYY-MM-DD>.<số>`. Mỗi mục: loại (token · chuỗi · giao diện ·
luồng/luật · dữ liệu), màn / thành phần, phiếu đáp ứng (nếu có), file đổi.


Mục cũ hơn 2026-11-14: `design/CHANGELOG-luu-tru-2026-11.md`.

## 2026-11-18.13 — Túi đồ kiểu 摩尔: mẫu "Giấy + son" (V-116)

- Loại: giao diện · Phiếu: `docs/phieu_thiet_ke/2026-11-18-anh-tui-do-kieu-moly.md`.
- Người dùng: "tôi muốn khi mở bag thì sẽ như phong cách này của 摩尔" → Gemini 3 phong cách × 2, chọn **Giấy + son bản 1**:
  `design/concept/tui-do-kieu-moly/giay-son.png`. Bố cục như cuốn sổ mở: trang trái = thẻ nhân vật (dải tên trên, khung ảnh
  nhân vật — **nhân vật 3D xoay được**, huy hiệu ngọc góc, dòng tiền đồng + số dưới); trang phải = lưới ô 3×4 giấy kem viền
  nâu, số lượng góc dưới phải, lật trang "‹ 1/1 ›"; cột tab hình dọc mép phải (tab đang chọn nền đỏ son); nút đóng tròn đỏ son
  góc trên phải.
- Tab: Hạt giống · Nông sản · Lâm sản · Trang trí · Sách (theo túi đồ hiện có).
- Cần code: thay túi đồ hiện tại (nút Túi đồ / phím B).

## 2026-11-18.12 — Bản đồ thế giới sống động: nền vẽ minh hoạ Gemini (V-115)

- Loại: giao diện (bản đồ) · Phiếu: `docs/phieu_thiet_ke/2026-11-17-concept-the-gioi-moi.md` (sửa 2026-11-18: bỏ tổ hạc, chi tiết
  sống động).
- Người dùng: "bản đồ hiện nay trông không đẹp tôi muốn nó phải sống động như ảnh này" → tạo 3 bản, chọn **bản 1**:
  `design/concept/the-gioi-moi/ban-do.png` (2752×1536). Chữ tên 8 nơi Gemini vẽ sẵn, **đúng chính tả** (Gemini không xoá được
  chữ) → dùng nguyên ảnh, code không vẽ tên đè; đổi tên / thêm nơi → tạo lại ảnh.
- Cần code: ảnh này làm nền bản đồ thế giới / truyền tống, điểm bấm 8 nơi khớp biểu tượng trong ảnh.

## 2026-11-18.11 — Nông trại ở Nhà của ta: chốt 4 công trình (V-114)

- Loại: cảnh 3D (concept) · luồng/luật · Phiếu: `docs/phieu_thiet_ke/2026-11-18-concept-nong-trai-nha.md`, ý tưởng
  `docs/y_tuong/2026-11-18-nha-song-dong.md` (phạm vi thu về nông trại theo lời người dùng).
- Người dùng chọn 2026-11-18: **chuồng gà** (tây bắc cạnh nhà: rắc thóc → hôm sau nhặt trứng), **ao cá + bến câu** (thềm đông:
  quăng cần, đợi phao chìm rồi chạm), **chuồng bò con** (đông nam: cho cỏ khô → hôm sau lấy sữa), **giàn bầu bí** vòm qua đoạn
  nam lối trục (gieo ở chân giàn, hái quả treo). **Đặt sẵn cố định** đúng chỗ như ảnh. Không làm: cây quả, tổ ong, bù nhìn,
  giếng, vựa thóc.
- Ảnh: `design/concept/nong-trai-nha/{tong,chuong-ga,ao-ca,chuong-bo,gian-dua}.png` (ảnh `tong` có cả ý không chọn — chỉ lấy 4).
- Cần code: dựng + thao tác + sản phẩm bán ở thùng thu mua; luật R-NONG-* mới.

## 2026-11-18.10 — Thung Trúc Gió Hát: Tháp Sáo Trúc (V-113)

- Loại: cảnh 3D — **bố cục** + **ngoại hình**, vùng `rung-truc` (giữ mã). Phiên code V-113 dựng theo ảnh concept đã chốt
  (2026-11-18.2, `design/concept/thung-truc-gio-hat/{vao,cong-trinh}.png`, phiếu `docs/phieu_thiet_ke/2026-11-17-concept-thung-truc-gio-hat.md`),
  người dùng bảo "tiến hành xây". **Giữ nguyên** địa hình, Vọng Trúc Đình, Cầu Đá, Khúc Thuỷ Đài, Trúc Lư, 3 trò, NPC, bãi hạc, 3 cổng.
- Bố cục: **Tháp Sáo Trúc** tâm (0; 4) — ngã tư Bãi giữa: bó 6 ống trúc to (∅ 0,84–1,24 m) cao 15 / 12,6 / 10,2 / 9 / 8,3 / 7 m,
  miệng vát, đốt trúc, lỗ sáo, 3 vòng dây thừng quấn hai lượt ôm sát bó, đai lụa san hô + **6 dải lụa** (san hô, vàng, lam,
  lục, tím, hồng) dài 4,8–6,4 m bay ở đỉnh; **đế đá tròn hai bậc** ∅ 8,4 m (mặt 0,25 / 0,5 m, đứng lên được); **5 cọc trúc**
  buộc nơ (cao 1–1,35 m) xếp cung phía nam đế, chừa lối lát; **3 giá chuông gió tre** (−9,5; 12,5), (9,5; 12,5), (9,5; −5,5)
  — 5 ống chuông + dải lụa. Lối lát chính kéo tới đế (nam z 16,5 → 8; bắc −8,5 → 0). Thêm 2 khóm trúc ven lối nam
  (−9,5; 24), (9; 20,5). Không chữ trên tháp / lụa / cọc.
- Ngoại hình: sương sớm gần hơn — `fog` `#c9d6c6` 25–120 → `#cfdbcd` 20–110. Lụa + ống chuông lay theo gió (shader, không CPU).
- Trường mới (code, mặc định tắt = cảnh cũ không đổi): `fluteTower` { `enabled`, `x`, `z`, `height`, `base`, `posts`, `chimes`,
  `colors` } — `web/src/scene/thapSaoSpec.ts`; dựng `thapSao.ts`, `chuongGio.ts`, `swayGeo.ts`.
- Âm: **sáo gió** (tự tổng hợp, R-AM-3) — hai làn gió Rê / La lặp 8 s, ≤ 6 m từ tâm tháp đầy, ≥ 22 m tắt.
- Khác concept: (1) đá đế trơn, không chia phiến / bậc lõm phía nam (đế tròn hai bậc); (2) từ bãi hạc tháp che bậc đá lên đèo
  (concept vẽ bậc lệch phải tháp — cùng trục x 0 nên không lệch được nếu giữ tháp giữa ngã tư); (3) thêm giá chuông gió
  (concept không có — theo yêu cầu việc); (4) tháp có 6 ống (concept 4–5), dây ôm theo bó.
- Luật: R-VA-1 (đế đứng lên được, bó ống / cọc / cột chuông chặn), R-VA-2 (ví dụ đi vòng tháp), R-AM-3 (sáo gió) — sổ + online (Chờ).
- `scene:check`: Không có lỗi. Hiệu năng (Canvas 3D, trước → sau): góc vào 54 → 57 draw call, 70,1k → 79,7k tam giác; trên
  xuống 96 → 90 (dao động theo măng / NPC) / 92,7k → 100,4k. Tháp = 2 draw call (khối tĩnh màu theo đỉnh + lụa / chuông lay).
  fps chưa đo (máy chụp không GPU) — chờ thử máy. Dò mặt trùng: không thêm (10 mặt trùng cũ của cầu / đàn cầm / đèn trúc giữ nguyên).
- Ảnh: `screens/Canh-thung-truc-vao.png`, `Canh-thung-truc-cong-trinh.png` (cùng góc 2 ảnh concept), `Canh-thung-truc-toan-canh.png`.
- Chưa: trò "Trúc hát" ở 5 cọc nơ (chờ chủ đề từ vựng); Canvas 3D đăng lại sau khi gộp; bản đồ lớn chưa vẽ tháp.
- File: `scene/rung-truc.json`, `screens/Canh-thung-truc-*.png`.
## 2026-11-18.9 — Dựng Thành Cát Ngủ Quên (V-112)

- Loại: cảnh 3D — **bố cục** + **ngoại hình**, vùng `to-lua` (giữ mã; tên hiển thị "Thành Cát Ngủ Quên" — V-107). Phiên code V-112 dựng theo
  ảnh concept đã chốt (2026-11-18.2, `design/concept/thanh-cat-ngu-quen/{toan-canh,cong-trinh,vao}.png`, phiếu
  `docs/phieu_thiet_ke/2026-11-17-concept-thanh-cat-ngu-quen.md`).
- Bố cục (x đông, z nam): **Cổng Thành Vùi Cát** tâm (0; 0) — thân đất nện 20 × 11 m, mặt thành cao 8 m, **vòm** rộng 3,6 cao
  3,8 m đi xuyên được (hai cánh cửa gỗ mở áp vách), lằn đất nện, gờ mái, răng cưa ba phía (vài răng sập), **lầu cổng** gỗ
  10 × 5 m vách ván mái ngói xám (ngói vỡ, lầu xệ 1,5°) — tổng cao ≈ 15 m. **Đụn cát** dâng sống tới mép tây mặt thành
  (lên mặt thành được từ phía tây), đụn nhỏ vùi mặt đông; lối vòm là rãnh cát phẳng. **Đầu lạc đà đá** ngủ (mắt nhắm, miệng
  mỉm) cao 8 m tại (15,5; 1,5) nhìn tây nam. **Tường thành đổ** dọc x: tây (−50 … −13; 0,5) và đông (19 … 48; −2,5), từng đoạn
  4–8 m cao ≈ 1,3 m, khe sập ≥ 1,8 m. **Lối đá cổ** từ bãi hạc (0; 51) tới chân cổng (0; 6,5), phiến mất / nghiêng / lún dần.
  **Ốc đảo** (−25; 30,5): cỏ ∅ 18 m, ao tròn r 4,6 (thay hồ lưỡi liềm cũ), 4 cây tán, 2 lều vải, 4 khóm lau. 7 **ụ cát đào**
  lấp lánh có cọc + cờ vải trơn, 5 **cờ phướn** lẻ. Lối đất từ bãi hạc ra cổng "Đỉnh Hạc Bay". Bãi hạc (0; 56), chỗ xuất phát
  (−1,25; 56), cổng (46,6; 19,5) giữ nguyên. Khu (tên Việt): Cổng Thành Vùi Cát · Bãi Hạc · Lối Đá Cổ · Ốc Đảo.
- Ngoại hình: kiểu nhìn **mềm**; **giờ cố định 16:30** (chiều muộn — `dayNight.gioCoDinh`); trời lam `#3f86cc` → tím
  `#8f94c0` → hồng cam chân trời `#e8896a`, sương cát hồng 45–190 m, nắng chiều từ tây nam, cát `#e2b878` / mặt khuất
  `#cf985e`, núi xa cát hồng. Không chữ trong cảnh (R-HUD-4).
- Trường mới (code, mặc định giữ cảnh cũ): `sandCity` { `gate`, `camel`, `walls`, `mounds`, `flags`, `road`, `oasis`,
  `tents`, `seed`, `colors` } — `web/src/scene/thanhCatSpec.ts`; dựng `congThanh.ts`, `vat_thanh_cat.ts`.
- Khác concept: (1) cổng không nghiêng (chỉ lầu xệ nhẹ — va chạm thẳng trục); (2) cát vùi bằng địa hình nên vòm hở trọn
  3,8 m, rãnh cát hai bên vòm dốc hơn ảnh; (3) đụn tây thành sống hẹp chạy nam (lối lên mặt thành); (4) tường đổ thẳng
  dọc x, không chéo theo đồi; (5) chưa có vệt gió cát bay; (6) lều chữ A đơn giản, cây tán tròn (chưa có kiểu hồ dương);
  (7) lối đất ra cổng đông vẫn là cát (concept chuyển dần sang cỏ).
- Luật: R-VA-1 (cổng, vòm, lạc đà, tường, ao, lều), R-VA-3 (mặt Cổng Thành Vùi Cát), R-NGAY-1 (giờ cố định 16:30) — sổ +
  online (Chờ).
- `scene:check`: Không có lỗi. Hiệu năng (Canvas 3D, trước → sau): toàn cảnh 20 → 33 draw call, 14k → 26k tam giác; góc
  công trình 16 → 26 / 26k → 36k; góc vào 21 → 31 / 29k → 39k; trên xuống 31 → 49 / 34k → 49k. ZFIGHT `to-lua`: 0. fps chưa
  đo (máy chụp không GPU) — chờ thử máy.
- Ảnh: `screens/Canh-thanh-cat-toan-canh.png`, `Canh-thanh-cat-cong-trinh.png`, `Canh-thanh-cat-vao.png` (cùng 3 góc concept).
- Chưa: Canvas 3D chưa đăng lại (phiên chính đăng sau khi gộp); bản đồ lớn chưa vẽ cổng thành / tường (lối đất không vẽ —
  R-BANDO-2); trò đào cổ vật + NPC nhà khảo cổ chờ chủ đề từ vựng.
- File: `scene/to-lua.json`, `screens/Canh-thanh-cat-*.png`.
## 2026-11-18.7 — Dựng Cung Ngọc Đáy Biển (V-110)

- Loại: cảnh 3D — **bố cục** + **ngoại hình**, vùng `bong-lai` (giữ mã; tên hiển thị "Cung Ngọc Đáy Biển" — V-107). Phiên code
  V-110 dựng theo ảnh concept đã chốt (2026-11-18.2, `design/concept/cung-ngoc-day-bien/{toan-canh,cong-trinh,vao}.png`, phiếu
  `docs/phieu_thiet_ke/2026-11-17-concept-cung-ngoc-day-bien.md`), người dùng bảo "tiến hành xây".
- Bố cục (x đông, z nam): **Cung Vỏ Sò** — nền san hô tròn hai bậc tâm (4; 4) bán kính 10 m (bậc 0,5 m, mặt 1 m, đi lên được),
  quay −18° (cửa nhìn tây nam); vỏ ốc xà cừ nằm nghiêng thân R 6,5 m, cao ≈ 13 m, chóp xoắn dài 13,5 m chĩa đông ngẩng lên;
  cửa vòm 2,6 × 3,6 m (môi trắng, lòng tối, rèm rong 9 dải), 2 cột san hô 4,4 m, mái san hô 3 sừng (giữa 5,5 m) trên lưng,
  4 cụm đèn ngọc, bậc tím trước cửa. **Lối cát san hô** cam rộng 3 m viền cuội (−8,4; 41,2) → (0,7; 14,4); 8 **bãi cát trắng**
  viền cuội (sân đông lớn, sân tây); 5 **hang đá** (hang cá), 3 **vỏ trai ngọc**, 2 **cột đá san hô cửa lặn** hai bên cổng;
  13 cụm san hô (2 dáng: gạc, ống; hồng · cam · tím), 10 cụm rong (lay gió). Gò đá quanh ranh khép tầm nhìn. Ranh đi được
  x −28 … 32, z −12 … 48. Khu: Cung Vỏ Sò · Bãi Hạc · Sân Cát Trắng · Hang Cá. Giữ: bãi hạc (0; 39) + chỗ xuất phát (−1,25; 39),
  cổng "Chợ Đêm Đèn Hoa" (−9; 42,2). Gỡ: thác, ao (−13; −4), bục cao bắc, 6 hố, đảo nổi, mây, núi xa, đàn chim. Vùng không có
  NPC / bàn / trò — không có gì phải dời.
- Ngoại hình ("dưới nước" không hậu kỳ): kiểu nhìn mềm, **giờ cố định 11:00** (không đêm); trời `#a6e6df` → `#7ccfc9` →
  chân trời = sương `#5fb7b0` (26–120 m); nắng trắng ấm từ tây trên cao; đất cát ngả xanh `#7fbab0`; 6 **vệt nắng** xiên
  (ống loe cộng màu, `beamOpacity` 0,1); 5 cột **bong bóng** (58 bóng); 3 **đàn cá** (20 con) — mỗi thứ 1 draw call, không PointLight.
- Trường mới (code, mặc định giữ cảnh cũ): `seaFloor` { `palace`, `sand`, `caves`, `clams`, `pillars`, `corals`, `kelp`, `beams`,
  `bubbles`, `fish`, `beamOpacity`, `pathPebbles`, `yardPebbles`, `seed`, `colors` } — `web/src/scene/cungNgocSpec.ts`; dựng
  `cungVoSo.ts`, `vat_cung_ngoc.ts`, `dongBien.ts`.
- Khác concept: (1) cảnh rộng hơn ảnh, cung cách bãi hạc ≈ 30 m (ảnh nén gần); (2) nền cung bậc tròn quanh, đi lên mọi phía
  (ảnh: thành nền đứng, chỉ bậc trước cửa); (3) cửa vòm là khối nhô (không khoét vào ốc), không vào trong; (4) dải xà cừ là
  vòng xoắn theo mặt lưới (ảnh: dải mềm); (5) bong bóng là cầu nhạt mờ, không viền sáng; (6) đèn ngọc là chồng viên không cuống;
  (7) đàn cá nhỏ hơn / thưa hơn; (8) ảnh `vao` và `cong-trinh` của concept cũng là góc chếch cao — ảnh Canvas 3D theo đúng góc ảnh.
- Luật: R-HANH-10 mới (đáy biển), R-NGAY-1 (giờ cố định 11:00), R-BANDO-2 (4 tên khu) — sổ + online (Chờ).
- `scene:check`: Không có lỗi. Hiệu năng (Canvas 3D, trước → sau): trên xuống 37 → 36 draw call, 30,8k → 72,8k tam giác; góc vào
  (bãi hạc nhìn bắc) 33 → 23 / 28,7k → 68,4k. fps chưa đo (máy chụp không GPU) — chờ thử máy.
- Ảnh: `screens/Canh-cung-ngoc-toan-canh.png`, `Canh-cung-ngoc-cong-trinh.png`, `Canh-cung-ngoc-vao.png` (cùng 3 góc concept).
- Chưa: Canvas 3D chưa đăng lại (phiên chính đăng sau khi gộp); trò "đưa cá về hang" / "nhặt ngọc trai" chờ chủ đề từ vựng.
- File: `scene/bong-lai.json`, `screens/Canh-cung-ngoc-*.png`.
## 2026-11-18.8 — Dựng Đỉnh Hạc Bay (V-111)

- Loại: cảnh 3D — **bố cục** + **ngoại hình**, vùng `truong-thanh` (giữ mã; tên hiển thị "Đỉnh Hạc Bay" — V-107). Phiên code V-111 dựng
  theo ảnh concept đã chốt (2026-11-18.2, `design/concept/dinh-hac-bay/{toan-canh,cong-trinh,vao}.png`, phiếu
  `docs/phieu_thiet_ke/2026-11-17-concept-dinh-hac-bay.md` — không tổ hạc).
- Bố cục (x đông, z nam): **Cột Đình Hạc** (0; −4) cao 40 m, ∅ 15 m (lõi + vòng khối đá vát mép, xếp lệch mạch); **bậc đá
  xoắn** rộng 1,6 m (dốc 32° mép trong) từ chân phía nam lệch tây (góc 330°) rẽ sang đông lên **gờ đá** cao 10,5 m (rộng 2,6 m,
  chạy vòng đông → bắc → tây), cuối gờ là bậc thứ hai lên **thềm cỏ đỉnh**: **đình bát giác** (nền đá ∅ 6,6 cao 0,45, 8 cột
  son 2,7 m, lan can vôi trắng, xà son, mái ngói xám cong vểnh 8 góc, chóp bầu; cao 7 m; lối vào nam) lệch bắc 1,2 m,
  **tùng cổ** gốc (4,8; 3,2) so với tâm cột nghiêng ra mép đông nam, **6 hạc** trắng đỉnh đỏ đứng (chóp mái, 2 góc mái,
  2 cành tùng, thềm). **3 cầu treo** gỗ (ván, cột, dây võng) ở độ cao 10,5 m: gờ cột chính ↔ gờ cột (24; −9) dọc z = −9,
  ↔ gờ cột (−24; −5) dọc z = −5; gờ cột (−24; −5) ↔ đỉnh cột thấp (−24; −28) dọc x = −24. 20 **cột phụ** cao 10,5–38 m (đỉnh
  cỏ, 1–2 tùng, vài phong đỏ), 12 trong ranh, 8 xa làm nền. Sông uốn tây → đông sau cột chính (rộng 3,2, trũng 1 m), **thác**
  trên mặt nam cột (32; −32). Rừng tùng lá kim (14 cụm) + 7 phong đỏ dưới thung. Bãi hạc (0; 39), chỗ xuất phát (−1,25; 39),
  3 cổng (nam "Thung Trúc Gió Hát" (0; 49), tây "Thành Cát Ngủ Quên" (−43,2; −3), đông "Rừng Nấm Tiên" (43,2; −3)) giữ nguyên;
  lối đá sáng từ bãi hạc tới 3 cổng + tới chân bậc. Ranh đi được x −46 … 46, z −40 … 52. Khu (tên Việt): Bãi Hạc · Cột Đình
  Hạc · Cầu Treo. 2 đàn hạc bay (3 con quanh đỉnh cột 47 m, 3 con quanh thung 30 m).
- Ngoại hình: kiểu nhìn **mềm**; thu trời trong buổi sáng — trời lam `#6fa9dc` → `#8ec3e6` → chân trời `#dceef5`, sương
  `#d3e4ec` 60–210 m, nắng vàng nhẹ, đất lục `#7fa86a`, đồi xanh quanh thung, núi xa lam xám; không biển mây. Không chữ
  trong cảnh (R-HUD-4).
- Trường mới (code, mặc định giữ cảnh cũ): `pillarValley` { `peak`, `pillars`, `ledgeWidth`, `bridges`, `bridgeWidth`, `firs`,
  `maples`, `seed`, `colors` } — `web/src/scene/dinhHacSpec.ts` (kiểm: dốc bậc, khoảng đầu giữa các vòng bậc / gờ, đình +
  tùng trên thềm, lối ra bậc, cột chồng nhau, đầu cầu nằm đúng trên gờ / đỉnh); dựng `vat_dinh_hac.ts`, `dinhHac.ts`. Gờ cột
  phụ chỉ là cung quanh đầu cầu; gờ / bậc là tấm `helix` (gờ = dốc 0).
- Khác concept: (1) bậc xoắn lên **tới tận đỉnh** (concept chỉ tới gờ 1/3) — bậc thứ hai bắt đầu từ cuối gờ, vòng ~1 vòng quanh
  thân, nhìn thấy hai dải bậc; (2) bậc đổi hướng cho đi được: chân bậc lệch tây, lên sang phải như concept nhưng dốc 32° (concept
  dốc đứng hơn, ngắn hơn); (3) gờ cột chính chạy nửa vòng sau thân (concept chỉ một bệ nhỏ); (4) cầu treo thẳng trục, mặt ván
  phẳng (không võng); (5) cột tròn đều hơn, không vách đá nứt, đỉnh cột phụ cùng một kiểu; (6) hạc đứng là khối code (hạc bay
  là hạc khối của `fauna.ts`), không dùng `hac.glb` (model dang cánh, không có dáng đứng); (7) đồng cỏ không nhô cao làm cao
  nguyên — bãi hạc ngang thung.
- Luật: R-VA-1 (cột đá, tùng lá kim, phong chặn; 3 cầu treo), R-VA-3 (bậc xoắn + gờ + thềm + đình Cột Đình Hạc) — sổ + online (Chờ).
- `scene:check`: Không có lỗi. Hiệu năng (Canvas 3D, trước → sau): góc chơi ở bãi hạc 20 → 47 draw call, 33k → 87k tam
  giác; trên xuống 40 → 81 / 40k → 97k; trên thềm đỉnh 35 / 85k. fps chưa đo (máy chụp không GPU) — chờ thử máy.
- Ảnh: `screens/Canh-dinh-hac-toan-canh.png`, `Canh-dinh-hac-cong-trinh.png`, `Canh-dinh-hac-vao.png` (cùng 3 góc concept).
- Chưa: Canvas 3D chưa đăng lại (phiên chính đăng sau khi gộp); bản đồ lớn vùng này chưa vẽ cột / cầu; trò cưỡi hạc qua vòng,
  NPC chờ chủ đề từ vựng.
- File: `scene/truong-thanh.json`, `screens/Canh-dinh-hac-*.png`.

## 2026-11-18.3 — Đổi tên NPC cũ + xưng hô theo tuổi (V-106)

- Loại: chuỗi · luồng/luật (R-NPC-11) · Nguồn: `docs/tham_khao/npc-kieu-moly.md` §3.2b, §3.4b, §7 (người dùng duyệt 2026-11-18).
- Tên hiển thị (mã, model, vị trí giữ): Điển Thư → **Thư cô nương**, Trận sư → **La đại thúc**, Tú Tài → **A Chén**,
  Tài Nữ → **Vần cô nương**, Trúc Ông → **Măng bà bà** (nữ già), Tiểu Khất → **Tiểu Líu Lo** (bé đưa tin; cơ chế cho 5 văn giữ).
- Lời NPC: bé gọi "thiếu hiệp", già / trung niên gọi "cháu", thanh niên gọi "em"; bỏ "đạo hữu", "lão phu", "bần đạo"…
- Đã áp vào code (web + luật). **Chờ phiên thiết kế cập nhật** chuỗi có tên cũ / "đạo hữu" trong `design/source/*.dc.html`
  (BanMang-*, CachChoi-*, LuuThuong-*, TuiDo-lam-san-*, ThuThu-bo-anh, TranSu-*, TuHoc-*, Co-*, Dau-*, NgoiMat-*, Chat-*),
  `design/docs/screen_specs.md`, `design/l10n/vi.arb`, `design/scene/bai_tri/khoi-nguyen-tran.md`; nhãn HUD người kể
  ("Lượt đạo hữu", thẻ điểm "Đạo hữu", "Đạo hữu chưa học từ nào", thân bảng cách chơi) còn giữ trong code chờ quyết.
## 2026-11-18.5 — Dựng Chợ Đêm Đèn Hoa (V-108)

- Loại: cảnh 3D — **bố cục** + **ngoại hình** (vùng `giang-nam`, giữ mã; `site.name` vẫn "Yên Vũ Lâu" — đổi tên là việc
  `viec/ten-map-moi`). Phiên code V-108 dựng theo ảnh concept đã chốt (2026-11-18.2), người dùng bảo "tiến hành xây".
- Bố cục: sông tây → đông z −12 … −4 (kè đá, mặt nước thấp 1 m, bậc xuống nước `ben-nuoc` ×5), **cầu vòm** x 18 (dài 10,
  rộng 4) sang bờ bắc; **Cây Đèn Trăm Tầng** tâm (0; 4,5): trục son 15 m, 7 vòng đèn (bán kính 5 → 1,6 m, ~140 đèn), đỉnh
  đèn sen, đài đá bát giác hai bậc bán kính 6,5 m có lan can, lối lên phía nam (đứng lên được); hai ao kè (±16; 6) 12 × 9 m
  hai bên đài (thay cho lòng sông vòng quanh đài ở ảnh); 11 nhà phố `nha-nho` tường trắng mái ngói đen (5 bờ bắc z −22,5,
  4 bờ nam x ±28,5, 2 phố chợ x ±21), **không biển** (`plaque: false`); 14 sạp mái vải đỏ / vàng / chàm (6 bờ bắc, 8 bờ nam
  và phố chợ); 8 dây đèn lồng; bến gỗ có 2 đèn + thuyền neo trong ao đông; 4 thuyền (1 trôi, 3 neo); 4 đèn đá đầu cầu.
  Lối lát: phố chính x 0 (bãi hạc → bậc đài), phố ven sông z −2, phố bờ bắc z −14,6, lối lên cổng Tử Cấm Thành x 25.
  Khu (bản đồ lớn): Sân Cây Đèn, Bờ bắc, Bến sông, Phố chợ. Gỡ: ao tròn cũ (−26; −22). Giữ nguyên: 3 cổng (Trúc Lâm
  (−30,2; −2) cuối phố ven sông, Tử Cấm Thành (25; −24,4) qua cầu, Bồng Lai Đảo (30,6; −14) cuối phố bờ bắc), bãi hạc + chỗ
  xuất phát (−1,25; 39). Vùng không có NPC / bàn / trò nào trước đó — không có gì phải dời.
- Ngoại hình: kiểu nhìn mềm (`look` như Khởi Nguyên Trấn, nước lam đậm `#5a78aa` / `#2e3c78`, quầng đèn `#ffb060` 1,1);
  **luôn đêm hội** `dayNight.gioCoDinh: 21` (trời đêm `#1c2456` → `#6a5a98`, sao 260, trăng); đèn cây `#e8923e`, sen
  `#f0b46a`, trục `#b8432f`, đá `#a8a194`; sân lát vuông `#b4a898`; `heightScale` 1,5.
- Trường mới (code V-108): `lanternTrees`, `stalls`, `piers`, `choDemStyle`, `buildings[].plaque`, `dayNight.gioCoDinh`
  (mặc định giữ cảnh cũ). Đèn = lòng đèn tự sáng + quầng giả thưa + đĩa sáng ấm dưới cây — không PointLight, không bóng.
- Luật: R-HANH-9 mới (chợ đêm), R-NGAY-1 (giờ cố định), R-BANDO-2 (bản đồ Yên Vũ Lâu) — đã đồng bộ online (ô Chờ).
- `scene:check`: Không có lỗi. Draw call / tam giác: trên xuống 52 / 48,1k → **79 / 92,0k**; góc vào 46 / 41,2k → **73 / 85,1k**.
- Khác ảnh: sông không vòng quanh đài (thay bằng hai ao kè hai bên, giữ phố ven sông đi được tới cổng Trúc Lâm); nhà là
  khối `nha-nho` một tầng (ảnh có hồi nhà cao hơn); mái vải phẳng có diềm (ảnh rủ mềm); không vệt phản chiếu vàng trên nước;
  không có cây xương rồng / chậu trúc lớn ở bãi hạc (thay bằng 2 bồn trúc).
- Ảnh: `design/screens/Canh-cho-dem-{toan-canh,cong-trinh,vao}.png` (cùng 3 góc concept). Canvas 3D: chưa đăng (nhánh việc —
  đăng sau khi gộp main).
- File: `design/scene/giang-nam.json`.
## 2026-11-18.4 — Tên 6 map thế giới bộ 2 vào game (V-107)

- Loại: chuỗi · dữ liệu · luồng/luật. Việc V-20261118-107, kế hoạch `docs/tasks/2026-11-18-ten-map-moi.md`. Nguồn duyệt:
  `docs/y_tuong/2026-11-17-the-gioi-moi.md` (bộ 2, giữ mã), phiếu `docs/phieu_thiet_ke/2026-11-17-concept-the-gioi-moi.md`, mục 2026-11-18.2.
- **Giữ mã cảnh, đổi tên hiển thị**: `rung-truc` Thung Trúc Gió Hát · `giang-nam` Chợ Đêm Đèn Hoa · `tu-cam-thanh` Rừng Nấm Tiên ·
  `bong-lai` Cung Ngọc Đáy Biển · `truong-thanh` Đỉnh Hạc Bay · `to-lua` Thành Cát Ngủ Quên. Giữ Khởi Nguyên Trấn, Nhà của ta.
  Tên công trình / NPC trong vùng (Vọng Trúc Đình, Khúc Thuỷ Đài, Trúc Lão, Trúc Ông…) chưa đổi.
- Dữ liệu: `scene/ban-do/ban-do.json` `noi[].ten`; `site.name` + nhãn cổng (`label`) ở 7 đặc tả cảnh (chỉ trường tên — bố cục không đụng).
  Tên dài nhất 18 ký tự (giới hạn 20): nút "Đi Thung Trúc Gió Hát", màn tải, nhãn bản đồ — chờ thử máy.
- Bản đồ truyền tống `scene/ban-do/ban-do-goc.png` vẽ lại bằng `ve-ban-do.html` (tên do trang vẽ, không lấy chữ từ ảnh Gemini): biểu
  tượng mới — Tháp Sáo Trúc, Cây Đèn Trăm Tầng bên sông, Lò Thuốc Tiên trên nấm khổng lồ (rải nấm nhỏ quanh), Cung Vỏ Sò dưới làn
  nước (đảo cũ thành vùng nước nông, bong bóng), **đình bát giác cột son + tùng cổ trên cột đá, hạc bay — không tổ hạc**, Cổng Thành
  Vùi Cát + đầu lạc đà đá. Màu miền theo phiếu (lam đá, tím nhạt, lam chiều). Bỏ Trường Thành ở mép trên và tên miền Hán Việt in
  trên giấy (Tây Vực, Kinh Kỳ…); mép trên / dưới là sương "chưa khám phá" (không chữ). Vị trí, vùng chạm, đường nối V-59 giữ nguyên.
- Luật: R-HANH-1 (bộ tên mới, không còn tên cũ ở chữ hiển thị) + tên vùng trong 33 quy tắc khác — Xác nhận `chờ`.
- Ảnh: `screens/BanDo-the-gioi-moi-ngang.png` (900 × 600), `screens/BanDo-the-gioi-moi-doc.png` (390 × 844) — Canvas 3D `?bando&chup`.
- File: `scene/ban-do/{ban-do.json,ban-do-goc.png,ve-ban-do.html}`, `scene/{rung-truc,giang-nam,tu-cam-thanh,bong-lai,truong-thanh,to-lua,scene}.json`, 2 ảnh `screens/`.
## 2026-11-18.6 — Dựng Rừng Nấm Tiên (V-109)

- Loại: cảnh 3D — **bố cục** + **ngoại hình**, vùng `tu-cam-thanh` (giữ mã; tên hiển thị "Rừng Nấm Tiên" — V-107). Phiên code V-109 dựng theo ảnh concept đã chốt (2026-11-18.2,
  `design/concept/rung-nam-tien/{toan-canh,cong-trinh,vao}.png`, phiếu `docs/phieu_thiet_ke/2026-11-17-concept-rung-nam-tien.md`).
- Bố cục (x đông, z nam): **Nấm Mẹ** (0; 34) thân ∅ 5,2 m, mũ phẳng hồng ∅ 25 m mặt mũ cao 10 m; **thang gỗ xoắn** 1,25 vòng
  quanh thân (rộng 1,6 m, chân phía nam, lan can dây) lên **giếng thang** giữa mũ; trên mũ **Lò Thuốc Tiên** (đỉnh đồng ba chân
  hai quai ∅ ≈ 5,5 m cao ≈ 6,7 m, gỉ ngọc mép miệng / quai, lửa nhỏ, khói tím cuộn 7 cụm mây bay lên) lệch bắc 8,3 m, 5 hũ sứ
  (tây), bàn đá + 2 đôn (đông). Bãi hạc (0; 70) giữ; lối đất bắc qua **cầu ván** (0; 52) tới chân Nấm Mẹ; suối uốn tây bắc →
  đông nam (rộng 2,6, lòng trũng 0,6) + cầu ván thứ hai (24; 51,5); lối tây ra cổng "Đỉnh Hạc Bay" (−63; 54), lối nam ra cổng
  "Chợ Đêm Đèn Hoa" (0; 81) — cả hai cổng giữ nguyên. 4 **nhà nấm** cửa tròn (kín, cao 5–6,4 m): (−17,2; 38,4), (17,4; 38,6),
  (27,6; 70), (−31; 66,5). 6 **luống thảo dược** tròn quanh chân Nấm Mẹ + bãi hạc, 16 cụm nấm nhỏ ven lối, 58 **nấm khổng lồ**
  (cao 7–18 m, mũ vòm / nón / phẳng hồng · san hô · đào · kem chấm) dày dần ra ranh. Ranh đi được x −66 … 44, z 2 … 86.
  Khu (tên Việt): Lò Thuốc Tiên · Bãi Hạc · Vườn Thảo Dược · Xóm Nấm.
- Ngoại hình: kiểu nhìn **mềm**; trời tím → hồng → hồng tím chân trời, sương tím `#d9c6e4` 45–190 m, nắng chiều hồng từ tây
  nam, đất rêu lục, đồi đá tím quanh ranh, núi xa tím nhạt. Không chữ trong cảnh (R-HUD-4).
- Trường mới (code, mặc định giữ cảnh cũ): `mushroomForest` { `giants`, `houses`, `herbBeds`, `clusters`, `mother`, `seed`,
  `colors` } — `web/src/scene/rungNamSpec.ts`; dựng `vat_rung_nam.ts`, `namMe.ts`; thang xoắn + mũ khoét giếng là tấm đi được
  mới (`collision/ground.ts` `helix`, `hole`).
- Khác concept: (1) mũ Nấm Mẹ có **giếng thang** tròn giữa mũ (concept: thang chui dưới mũ, không thấy lối lên) — cần để đi lên
  được; thân nấm dừng ngang gầm mũ; (2) lò lệch về bắc (giếng chiếm giữa mũ); (3) gầm mũ nấm cùng màu mũ (concept gầm kem
  nhạt hơn); (4) suối không có đá cuội ven bờ; (5) cảnh rộng hơn ảnh (giữ chỗ cổng / bãi hạc cũ).
- Luật: R-VA-1 (nấm, nhà nấm, luống chặn; cầu ván), R-VA-3 (thang xoắn + mặt mũ Nấm Mẹ) — sổ + online (Chờ).
- `scene:check`: Không có lỗi. Hiệu năng (Canvas 3D, trước → sau): góc vào 26 → 55 draw call, 34k → 86k tam giác; trên xuống
  43 → 74 / 38k → 92k; trên mũ cạnh lò 36 / 79k. fps chưa đo (máy chụp không GPU) — chờ thử máy.
- Ảnh: `screens/Canh-rung-nam-toan-canh.png`, `Canh-rung-nam-cong-trinh.png`, `Canh-rung-nam-vao.png` (cùng 3 góc concept).
- Chưa: Canvas 3D chưa đăng lại (phiên chính đăng sau khi gộp); bản đồ lớn chưa vẽ nấm / nhà nấm (lối đất không vẽ — R-BANDO-2);
  NPC (bà Thuốc…), trò nấu thuốc chờ chủ đề từ vựng.
- File: `scene/tu-cam-thanh.json`, `screens/Canh-rung-nam-*.png`.

## 2026-11-18.2 — Thế giới bộ 2: chốt ảnh concept 6 map (V-79)

- Loại: cảnh 3D (concept) · Phiếu: `docs/phieu_thiet_ke/2026-11-17-concept-{cho-dem-den-hoa,rung-nam-tien,cung-ngoc-day-bien,thanh-cat-ngu-quen,thung-truc-gio-hat}.md`
- Người dùng duyệt 2026-11-18 (ảnh Gemini tự động, 1 bản / góc): Chợ Đêm Đèn Hoa (cây đèn hoa sen giữa sông, sạp chợ, cầu
  vòm) · Rừng Nấm Tiên (nồi luyện trên mũ nấm khổng lồ, nhà nấm) · Cung Ngọc Đáy Biển (cung vỏ ốc, lối san hô) · Thành Cát
  Ngủ Quên (cổng thành lầu vùi cát, lạc đà đá, ốc đảo) · Thung Trúc Gió Hát (cột trúc cờ gió — chưa có ảnh toàn cảnh).
- Ảnh: `design/concept/<map>/{toan-canh,cong-trinh,vao}.png`.
- Đỉnh Hạc Bay: người dùng chê tổ hạc lớn → đổi công trình thành đình bát giác cột son + tùng cổ trên đỉnh cột đá, hạc trên
  nóc đình / cành tùng (phiếu đã sửa); tạo lại, người dùng chốt bản 1 cả 3 góc. Bản đồ thế giới
  (`the-gioi-moi`): chữ Gemini sai — chỉ tham khảo bố cục, chưa chốt.
- Cần code: mỗi map một kế hoạch dựng cảnh riêng (`/canh`), chưa làm.

## 2026-11-18.1 — Nhà của ta: bố cục mới "Trục giữa" (ảnh concept chốt)

- Loại: luồng/luật · cảnh 3D (bố cục) · Phiếu: `docs/phieu_thiet_ke/2026-11-18-concept-nha-vuon-bo-cuc.md` (V-82)
- Người dùng chọn phương án **A — Trục giữa** (2026-11-18): nhà chính cuối lối trục (tâm ≈ 0; −11,5) dựa đồi trúc, sân lát
  nhỏ trước nhà; 6 luống mỗi bên lối giữa chỗ xuất hiện và nhà; vườn **không rào** — viền đá cuội thấp; thùng thu mua cạnh
  lối (≈ 2,3; 5); hai cánh cỏ đông / tây trống để trang trí. Giữ Bến mây, chỗ xuất hiện (0; 6,5), vòng về trấn.
- Đích: tới luống gần ≈ 1,6 s, tới cửa nhà ≈ 4,5 s không rẽ (hồ sơ `docs/tham_khao/nha-vuon-bo-cuc.md`, N1–N9).
- Ảnh: `design/concept/nha-vuon-bo-cuc/a-tren.png`, `a-vao.png` (Gemini, chữ trên biển trong ảnh bỏ qua — biển tiếng Việt).
- Cần code: đặc tả `nha-ta.json` + luật R-NHA-1/5/7, R-VUON-1/2/7/8 (chạm luống ở đâu cũng tự đi tới).

## 2026-11-16.23 — Tạm gỡ Tiểu Khất (NPC `khat-nhi`) khỏi cảnh, chờ model mới

- Loại: cảnh 3D — **bố cục** (bỏ NPC). Việc V-20261116-102; luật R-NPC-6 (đã sửa "tạm gỡ" + đồng bộ). Người dùng 2026-11-16:
  "tạm thời hãy bỏ nhân vật này, có lẽ cần gen mô hình thiết kế lại" (model Tripo 2026-11-16.21 dáng ngồi lỗi, cỡ 0,8 quá nhỏ).
- `scene/scene.json` `npcs`: bỏ mục `khat-nhi`. **Để đưa lại** (khi có model mới) chép lại đúng mục cũ:
  `{ "id": "khat-nhi", "x": -10, "z": 14, "rotY": 110, "pose": "ngoi", "scale": 0.8 }` — góc tây nam Quảng Trường
  (cũng là `DRAFT_KHAT_NHI` trong `web/src/scene/npcDraft.ts`); V-102 định nâng `scale` lên 1,0 cho bằng các NPC khác.
- Giữ nguyên: `models/khat-nhi.glb`, `models/mat.json` mục `khat-nhi`, ảnh `models/anh/khat-nhi-*`; code dáng ngồi xin
  (`xinDang.ts`), thoại / tin đồn / bố thí (`zones/alms.ts`, R-TIEN-8), `NPC_IDS`. Không có NPC trong đặc tả → app không dựng,
  kênh chung không có câu Tiểu Khất (người nói lấy từ `npcs`). Canvas 3D: chỉ `?dang=go-mo` còn hiện bản thử (model thế).
- `scene:check`: Không có lỗi.
- File: `scene/scene.json`.

## 2026-11-16.21 — Tiểu Khất (NPC `khat-nhi`): model Tripo + vào cảnh góc tây nam Quảng Trường, ngồi xin cầm bát + gậy

- Loại: tài nguyên 3D + cảnh 3D — **bố cục** (thêm NPC). Việc V-20261116-94; phiếu ảnh `docs/phieu_thiet_ke/2026-11-14-anh-khat-nhi.md`
  (→ "đã dựng model (Tripo, 2026-11-16)"), kế hoạch `docs/tasks/2026-11-14-npc-khat-nhi-go-mo.md` (NV11–13). Phiên VS Code (subagent) làm thay `/canh`.
- Model: `models/khat-nhi.glb` — Tripo H3.1 Multiview 4 ảnh → rig Mixamo → `tripo.sh` → `model:clean --khong-sang` (15 592 tam giác, 296 KB); ảnh so
  `screens/Model-khat-nhi-so-thiet-ke.png` khớp bộ ảnh 2026-11-15.2; giấy phép `models/LICENSES.md`. Tính cách dáng (R-NPC-10) giữ `hoat-bat`.
- **Bát + gậy nằm trong model** (bát tay phải, gậy tay trái — theo bộ ảnh 2026-11-15.2); code không dựng bát / gậy riêng (NV12 cũ "đạo cụ bằng code"
  bỏ — không có hai cái bát). Ngồi xếp bằng bằng dáng ngồi chung thì tay đặt lên gối → bát giơ ngang vai, gậy chĩa ngang ra trước. Thêm **dáng tay ngồi xin**
  riêng cho NPC này (`web/src/player/xinDang.ts`, như gõ mõ / gảy đàn): tay phải gập vừa → bát ngửa trước bụng; tay trái dạng ra, cẳng tay gập lên,
  cổ tay bẻ ngược → gậy dựng chéo ra trước bên trái, đầu gậy chạm đất (không xuyên đất, không xuyên chân — ảnh bên trái).
- `scene/scene.json` `npcs` thêm `{ id: khat-nhi, x: −10, z: 14, rotY: 110, pose: ngoi, scale: 0,8 }`: **góc tây nam Quảng Trường** (người dùng chọn
  2026-11-15 khi bỏ chỗ trước Tạp hoá — mục 2026-11-15.5; góc này để dành từ 2026-11-15.23), mặt nhìn đông chếch bắc ra lối từ cổng nam vào.
  Khoảng cách: Tiểu Mặc (−4,4; 19) 7,5 m · bảng nhiệm vụ (−7,5; 18,8) 5,4 m (ngoài tường) · Kỳ Muội (−21; 7) 13 m · cửa Tạp hoá ≈ 16 m → nút
  "Nói chuyện" (2,5 m) không trùng "Nói chuyện" Tiểu Mặc, "Xem bảng", "Vào tiệm"; đường Lão Canh (đoạn (−2,5; 18) → (−8; 10)) gần nhất 3,9 m (≥ 1,5);
  tùng (−13,5; 11) 4,6 m; cổng nam (lối x −4,5 … 4,5) không bị chắn. Nền lát phẳng — ngồi đúng mặt đất (ảnh).
- Luật: **R-NPC-6** — sổ còn ghi "ven đường Cổng Trấn, chéo trước cửa Tạp hoá … bát gỗ đặt trước mặt, gậy trúc dựng bên cạnh"; cảnh nay theo quyết
  định người dùng 2026-11-15 (góc Quảng Trường) + bộ ảnh 2026-11-15.2 (bát sứ mẻ cầm tay phải, gậy cành cây tay trái). **Chưa sửa nội dung luật** —
  phiên chính hỏi người dùng rồi sửa + `/dong-bo-quy-tac`. Chỉ đổi cột App → `ok`.
- `scene:check`: Không có lỗi (`NPC khat-nhi: (-10; 14) nhìn 110° · ngồi · cỡ 0,8`; đường Lão Canh vẫn hợp lệ). Ngân sách: +1 NPC Tripo ≈ 15,6k tam giác
  (ẩn khi cách > 35 m — R-NPC-1); đo ở lối vào Quảng Trường: 93 draw call · 202 848 tam giác — tam giác **đã vượt 150k từ trước** (các NPC / nhà Tripo),
  việc này thêm ≈ 15,6k; nên xem lại ngân sách tam giác chung (việc riêng).
- Canvas 3D: `?tam=x,z,y` nhận thêm độ cao điểm nhìn (chụp cận NPC ngồi). `?dang=go-mo` không còn bản thử Tiểu Khất (đặc tả đã có).
- Ảnh (Canvas 3D bản build trong worktree, chưa đăng lại): `screens/Canh-khat-nhi-loi-vao.png` (vừa qua cổng nam vào Quảng Trường, cậu ngồi bên trái),
  `screens/Canh-khat-nhi-can.png` (cận trước mặt: bát, gậy, dáng ngồi), `screens/Canh-khat-nhi-ben-trai.png` (bên trái: gậy chạm đất).
- File: `models/khat-nhi.glb`, `models/LICENSES.md`, `scene/scene.json`, 4 ảnh `screens/`; code `web/src/player/{xinDang.ts,npc.ts,mixamoCharacter.ts,character.ts}`,
  `web/src/scene/npcDraft.ts`, `web/src/designPreview.ts`.

## 2026-11-16.22 — Mắt nhân vật: chớp mắt + mắt theo biểu cảm (mí bằng code)

- Loại: tài nguyên 3D (dữ liệu dò từ model) + luồng/luật (R-MAT-1, R-MAT-2). Việc V-20261116-93, kế hoạch `docs/tasks/2026-11-16-chop-mat.md`
  (người dùng chọn A + C; ngồi nghỉ ≥ 15 s ngủ gật có đầu gục theo nhịp thở). Phiên VS Code (subagent) làm.
- `models/mat.json` — **FILE SINH** (`cd web && npm run model:mat`, `web/scripts/mat-do.mjs`; không sửa tay): mỗi model xương Mixamo một mục —
  số đỉnh, lưới bề mặt 9 × 9 quanh mỗi mắt (khung xương `Head`), elip mắt, 16 màu da quanh mắt, màu viền mi. Dò trên ảnh mặt trước
  dựng từ chính model (lưới + texture). Không sửa file `.glb`.
- Chớp: `nhan-vat`, `thu-thu`, `tieu-mac`, `tieu-nhi`, `tran-su`, `quan-su`, `cam-nu` (soát ảnh: elip ôm đúng hai mắt, không lông mày / tóc /
  ria). **Không chớp**: `su-phu`, `go-mo` — mắt vẽ sẵn nhắm cười (^^), không có mắt mở để chớp (`MAT_CHINH.tat`). `khat-nhi` (V-94) chưa có
  mục: `tripo.sh` bước 4 tự dò khi `--dat`.
- Hiệu năng: mở mắt → mí ẩn (+0); đang chớp / híp / nhắm → +1 draw call, +144 tam giác mỗi nhân vật. Canvas 3D mặc định trước / sau:
  116 / 116 draw call, 215 333 / 215 333 tam giác; `?dang=bieu-cam&bc=cuoi` 116 → 117, 215 333 → 215 477. FPS không đổi (máy tính 240,
  SwiftShader 20).
- Ảnh duyệt (Canvas 3D `?dang=mat`): `screens/Chop-mat-1-mo.png`, `-2-giua-chop`, `-3-khep`, `-4-cuoi`, `-5-lim-dim`, `-6-ngu-gat`,
  `-7-nghieng-gat`, `-8-xa`, `-9-21h`, `-10-npc-mo`, `-11-npc-khep`, `-12-gan-khep` — chờ người dùng duyệt.
- File: `models/mat.json`, 12 ảnh `screens/Chop-mat-*.png`; code `web/src/player/{chopMat,miMat,matDo,matLuoi}.ts`, `web/scripts/mat-do.mjs`.

## 2026-11-16.16 — Kỳ Muội (NPC `quan-su`): model Tripo + vào cảnh Kỳ Văn Uyển + đổi tên

- Loại: tài nguyên 3D + cảnh 3D — **bố cục** (thêm NPC) + luồng/luật (tên, xưng hô). Việc V-20261116-92; phiếu ảnh `docs/phieu_thiet_ke/2026-11-13-anh-quan-su.md`
  (→ "đã dựng model (Tripo, 2026-11-16)"), hồ sơ `docs/tham_khao/npc-ky-van-uyen.md` (thiếu nữ ≈ 16 tuổi — mục 2026-11-14.18). Phiên VS Code (subagent) làm.
- Model: `models/quan-su.glb` — Tripo H3.1 Multiview 4 ảnh → rig Mixamo → `tripo.sh` → `model:clean --khong-sang` (15 424 tam giác, 269 KB); ảnh so
  `screens/Model-quan-su-so-thiet-ke.png`; giấy phép `models/LICENSES.md`. Mã NPC giữ `quan-su`.
- Tên hiển thị **"Kỳ Muội"** (người dùng chọn 2026-11-16), xưng "muội", gọi người chơi "đạo hữu", giọng nhẹ nhàng; lựa chọn thoại giữ nguyên.
  Chỉ tiếng Việt (R-HUD-4). Tính cách dáng (R-NPC-10) `nghiem` → **`hoat-bat`** (hồ sơ: thiếu nữ hoạt bát, nhanh nhẹn; "mặt dịu dàng" là nét mặt
  trên model, không phải dáng đi đứng).
- `scene/scene.json` `npcs` thêm `{ id: quan-su, x: −21, z: 7, rotY: 110 }`: ngay trong khe lan can tây Quảng Trường, sát mép nam trục đông – tây
  (lối z 1,5 … 6,5 — Kỳ Muội đứng sát mép nam, vật cản tới z 6,55, không lấn lối), cạnh biển "Khu vui chơi" (−19; 9,2) cách 2 m, giữa biển và
  đèn đá (−23; 7,5); mặt nhìn đông chếch bắc về phía người chơi từ Quảng Trường đi vào. Không chắn bàn / ghế: ghế gần nhất (−29,1; 5) cách 8,3 m,
  biển "Cờ caro" (−30,5; 2,6) cách 10,5 m, bảng nhiệm vụ (−7,5; 18,8) cách 18 m → tầm "Nói chuyện" 2,5 m không trùng "Vào bàn" (1,5 m),
  "Cách chơi" (2,5 m), "Xem bảng". Nền lát phẳng Kỳ Văn Uyển — đứng đúng mặt đất (ảnh).
- Luật: R-NPC-4 (tên Kỳ Muội, thiếu nữ chủ trò, xưng "muội", câu ví dụ, toạ độ) — Xác nhận `chờ`.
- `scene:check`: Không có lỗi (`NPC quan-su: (-21; 7) nhìn 110°`). Ngân sách: thêm 1 NPC Tripo ≈ 15,4k tam giác (ẩn khi cách > 35 m — R-NPC-1).
- Ảnh (Canvas 3D bản build trong worktree, chưa đăng lại): `screens/Canh-quan-su-loi-vao.png` (từ khe lan can nhìn vào), `screens/Canh-quan-su-can-mat.png`.
- File: `models/quan-su.glb`, `models/LICENSES.md`, `scene/scene.json`, 3 ảnh `screens/`; code `web/src/zones/dialogs.ts`, `web/src/player/npc.ts`.
## 2026-11-16.20 — Hạc cưỡi truyền tống bằng model Tripo

- Loại: tài nguyên 3D. Kế hoạch `docs/tasks/2026-11-16-hac-model.md` NV8 (V-20261116-87). Phiếu ảnh `2026-11-16-anh-hac`.
- `design/models/hac.glb` (Tripo, 15 814 tam giác, 182 KB, không xương) — code tự tách cánh, vỗ bằng xương tự dựng, đứng đáp gập đầu cánh;
  `CRANE_MODEL_TUNE` giữ mặc định (mũi +z, vai đo đúng). Chỗ ngồi y 1,34 (khối 1,82 — model chân duỗi sau, lưng thấp hơn).
- Cảnh bay: mesh 8 → 6 (mức Cao), tam giác +~15 500 chỉ trong lúc bay. Thiếu file / lỗi nạp → hạc khối. Đàn hạc bay xa + hạc đồng giữ khối.
- Ảnh: `screens/Hac-model-dat.png` (khối · model; bay, vỗ, đứng đáp, đêm). Người dùng duyệt 2026-11-16.

## 2026-11-16.15 — Nhà của ta: ngôi nhà ngoài sân bằng model Tripo

- Loại: tài nguyên 3D + cảnh 3D (dữ liệu). Kế hoạch `docs/tasks/2026-11-16-nha-model.md` NV9 (V-20261116-88). Phiếu ảnh `2026-11-16-anh-nha-ta`.
- `design/models/nha-ta.glb` (Tripo, 14 913 tam giác, 305 KB); `design/scene/nha-ta.json` nhà `nha-o` thêm `"model": "nha-ta"`.
- Người dùng chọn **(a) ép khung cũ**: model co riêng ba trục khớp khung nhà khối (12,56 × 7,92 × 8,46, lệch dáng 59 % — có cảnh báo, chấp nhận);
  va chạm, nền + dốc, cổng vào nhà, vùng đặt đồ không đổi; biển "Nhà của ta", 2 đèn lồng, tấm sáng cửa sổ ban đêm do code. Thiếu file / lỗi nạp → nhà khối.
- Ảnh so: `screens/Nha-model-ty-le.png` (khối · (a) · (b) — (b) giữ tỉ lệ bị loại: cao 8 m, lấn sân sau).

## 2026-11-16.14 — Bộ ảnh Tripo: Nhà của ta (bên ngoài) + hạc cưỡi truyền tống

- Loại: tài nguyên 3D (ảnh đầu vào).
- Phiếu đáp ứng: `docs/phieu_thiet_ke/2026-11-16-anh-nha-ta.md` (V-20261116-88), `docs/phieu_thiet_ke/2026-11-16-anh-hac.md` (V-20261116-87).
- Ảnh (Google Gemini, người dùng tạo; Claude chuẩn hoá — `models/LICENSES.md`):
  - `models/anh/nha-ta-{truoc,trai,sau,phai,cheo}.png` — giữ dáng khối (3 gian, cửa giữa, 4 cột hiên, 2 bậc), làm đẹp: ngói âm dương gờ nổi + đầu ngói
    tròn, nóc vểnh nhẹ, khung gỗ lộ, cửa hai cánh có khung, song cửa sổ đóng giấy. **Mặt sau tường kín, không cửa sổ** (người dùng chọn — phiếu cho
    phép 2 cửa sổ nhỏ). `-phai` = `-trai` lật ngang (ảnh phải Gemini lệch dáng; nhà đối xứng). Không biển, không đèn lồng (code gắn).
  - `models/anh/hac-{truoc,trai,sau,phai,tren}.png` — hạc đỉnh đỏ chibi bay lướt. `-trai` = `-phai` lật ngang (ảnh trái gốc bị ghép người); tô trắng mảng
    be như đệm yên trên lưng. Lệch nhẹ còn lại: ảnh nghiêng cánh hơi chếch về sau, ảnh sau chân thòng xuống. Chưa có ảnh so cỡ nhân vật ngồi lưng.
- Bảng duyệt: `source/NhaTa-bo-anh.dc.html` (kèm ảnh khối hiện tại), `source/Hac-bo-anh.dc.html`; ảnh `screens/Nha-ta-bo-anh.png`, `screens/Hac-bo-anh.png`.
- Bước sau: `/tai-nguyen cong-trinh nha-ta` và `/tai-nguyen hac` trên Tripo (thiết lập trong từng phiếu; Front = `-truoc`, Left = `-trai`, Back = `-sau`,
  Right = `-phai`; `-cheo` / `-tren` chỉ để đối chiếu).
- Luật: không đổi (R-NHA-1, R-HANH-5, R-HUD-4).
- File: 10 ảnh `models/anh/`, `models/LICENSES.md`, 2 ảnh `screens/`, `source/{NhaTa,Hac}-bo-anh.dc.html`, `source/canvas.json`.

## 2026-11-16.13 — Trúc Lâm: HUD Lưu Thương Lệnh, Hái măng, Đàn cầm + ngăn Lâm sản

- Loại: giao diện · token · chuỗi · luồng/luật (đề xuất nhỏ).
- Phiếu đáp ứng: `docs/phieu_thiet_ke/2026-11-15-truc-lam-mini-game.md` (kế hoạch `docs/tasks/2026-11-15-truc-lam-mini-game.md`, nhiệm vụ 15–17 + HUD 19–21).
- Màn: 48 artboard — Lưu Thương (thoại vào, chưa đủ bộ, chén trôi, lượt mình, đúng, uống phạt, lượt văn nhân nghĩ / xong, kết quả + 4 trạng thái, 3 kiểu
  ghép), Hái măng (nút Hái, măng to, thẻ măng chữ hỏi / đúng / sai), Bán măng (thoại, bảng, vừa bán, túi trống), Túi đồ tab Lâm sản (có / trống),
  Đàn cầm (tấm chọn, chọn bài, đàn tự do, theo bài, kết quả + trạng thái), 3 bảng Cách chơi, bảng nút nổi + chip, ghi chú. Màn chính đủ dọc / ngang /
  máy tính 1280 × 800. Đặc tả: `docs/screen_specs.md` mục mới.
- Token mới: `color.qin-lacquer`, `color.bamboo-slip`, `size.radical-tile` 74, `size.qin-key` 92. Chuỗi mới: `luu*`, `mang*`, `cam*`, `npc*`, `trucOng*`,
  `bagTabForest`, `bagForest*`, `rewardCoins`, `guideTrucLam`, `guideHelp`.
- **Đề xuất** (phiên code hỏi người dùng rồi ghi sổ):
  1. R-MANG-5: bán hết → bảng giữ mở (dòng "Đã bán", nút xám "Đã bán hết"); ví hiện lại 2 s góc trên phải với "+23 · Bán măng" + xu bay.
  2. Cách chơi Hái măng chỉ qua thoại Trúc Ông ("Cách hái măng"), không thêm biển gỗ.
  3. R-CAM-3: Theo bài trên máy tính dùng phím **1–5** (trùng hàng trầm đàn tự do).
  4. R-LUU-5: hạng nhất một mình có ấn son "Thi khôi" trên thẻ kết quả (chỉ hình, không đổi thưởng).
  5. R-LUU-1: lời Thi Ông "…hãy **Tĩnh toạ** học thêm vài bộ thủ…" (đổi theo tên nút mới 2026-11-16.12; sổ đang ghi "Ngồi ôn").
  6. Thẻ măng chữ: giữ bản đồ nhỏ + ví + thanh công cụ, chỉ ẩn joystick + cụm nút (nhân vật đứng yên).
- Luật bị chạm: `R-LUU-1…5`, `R-MANG-1…5`, `R-CAM-1…4`, `R-TIEN-3/5`, `R-TUI-1`, `R-THANH-1`, `R-NPC-2`, `R-HUD-4`.
- File: `source/{LuuThuong,HaiMang,BanMang,DanCam}-*.dc.html`, `source/TuiDo-lam-san-*.dc.html`, `source/CachChoi-doc-{luu-thuong,hai-mang,dan-cam}.dc.html`,
  `source/TrucLam-{nut-trang-thai,ghi-chu}.dc.html` (48), `source/canvas.json` · `tokens/design_tokens.json` · `l10n/vi.arb` · `docs/screen_specs.md`,
  `docs/components.md`.
- Ảnh: chưa có ảnh (nền giữ chỗ Canvas 3D b4 + ảnh bãi hạc; chân dung NPC vẽ giữ chỗ).

## 2026-11-16.12 — Cuộn Tĩnh toạ: bảng chọn lưới ô trên cuộn tay

- Loại: giao diện · token · chuỗi · luồng/luật (đề xuất).
- Phiếu đáp ứng: `docs/phieu_thiet_ke/2026-11-15-cuon-bang-chon.md` (kế hoạch `docs/tasks/2026-11-15-cuon-bang-chon.md`).
- Màn: cuộn tay khi ngồi nhìn từ mắt — giấy 16 : 9 (0,48 × 0,27 m), hàng 4 ô Đọc sách · Bộ đã học · Nhiệm vụ hôm nay · Sắp có;
  8 trạng thái × dọc / ngang + bảng số đo. **Thay** phần cuộn + 3 dòng mục của 2026-11-14.21 (nhịp, nhìn quanh giữ). Đặc tả mục mới.
- **Q3 — tên (người dùng chọn)**: "Ngồi ôn" → **"Tĩnh toạ"** (nút, tiêu đề cuộn), "Đang ôn" → "Đang tĩnh toạ", ấn son "Ôn" → "Tĩnh".
  `vi.arb` đổi `actionSit*`, `reviewScroll*`; `viewLearned` "Xem bộ đã học" → "Bộ đã học"; `hintGoForest` câu mới (Trúc Lão, bãi hạc
  đáp). Sổ quy tắc còn tên cũ ở R-DIEU-7 / R-ON-8 → phiên code đổi theo.
- Token mới: `size.scroll-tile` 98 (ngang 128; màn nhỏ ≥ 70 × 90), `size.scroll-stand-hit` 48. Chuỗi mới: `scroll*`.
- **Đề xuất luật** (phiên code hỏi người dùng rồi ghi sổ):
  1. Chạm ô mờ: không mở; ô lắc ±3 px hai nhịp + rung 10 ms, dòng lý do đậm lên 0,6 s. Ví dụ: chưa mượn sách, chạm "Đọc sách" →
     ô lắc, "Mượn ở Tàng Thư Các" đậm lên, không màn nào mở.
  2. Ô "Sắp có" không chạm, không đọc màn hình.
  3. "Đứng dậy" vùng chạm 48 × 48 (nút hiện nhỏ hơn).
- Luật bị chạm: `R-ON-8`, `R-DIEU-7`, `R-VA-4`, `R-SACH-2/3`, `R-NV-3`, `R-HANH-8`, `R-HUD-4`.
- File: `source/Cuon-*.dc.html` (19), `source/canvas.json` · `tokens/design_tokens.json` · `l10n/vi.arb` · `docs/screen_specs.md`,
  `docs/components.md`.
- Ảnh: chưa có ảnh (nền giữ chỗ: ảnh Canvas 3D cũ, nội thất vẽ tay).

## 2026-11-16.11 — Khởi Nguyên Trấn: Lão Canh vào cảnh (đường vòng B)

- Loại: cảnh 3D — **bố cục** (NPC biết đi). Phiên code V-20261116-84 làm thay việc `/canh` (kế hoạch
  `docs/tasks/2026-11-14-npc-khat-nhi-go-mo.md` NV13, phần Lão Canh). Luật R-NPC-7, R-NPC-8, R-NPC-10. Model
  `models/go-mo.glb` (mục 2026-11-16.10).
- `design/scene/scene.json` `npcs` thêm `go-mo`: chép **nguyên** bản thử đã duyệt `DRAFT_GO_MO` (`web/src/scene/npcDraft.ts`) —
  chỗ dự phòng (2,5; 44) `rotY` 180°, `speed` 1,1, `route` 15 điểm: (2,5; 44) → (−2,5; 44) → (−2,5; 18) → (−8; 10) → (−8; −8)
  → (−2,5; −14) → (−2,5; −19) → **quay đầu ở đỉnh Thiên Bậc** (−1,5; −35) → (1,5; −35) → (1,5; −20) → (2,5; −14) → (8; −8) →
  (8; 8) → (2,5; 14) → (2,5; 18) → về đầu nam (2,5; 44) (quay đầu trước cổng xuống núi). Không chỉnh đường.
- Khoảng cách (tâm NPC → đoạn đường gần nhất): trận sư (−7; −39,2) **6,9 m** (tại chỗ quay đầu (−1,5; −35); ≥ 1,5 m),
  Mặc Ông (6,5; −38,5) 6,1 m, **Tiểu Mặc (−4,4; 19) 1,9 m** (làn tây z 19 — hở 1,0 m giữa hai vòng va chạm 0,45, máy kiểm đạt
  ≥ 0,6 m; như bản thử đã duyệt), thủ thư 29 m, tiểu nhị 41 m. Bục đàn Cầm Nương (x 6,8 … 10,2, z 13 … 15,6) không vướng
  (đoạn (8; 8) → (2,5; 14) qua z 13 ở x ≈ 3,4).
- `scene:check`: Không có lỗi — `đường đi go-mo: 15 điểm, dài 176,3 m, 1,1 m/s → 160 s / vòng — hợp lệ (khép kín, cách vật
  cản ≥ 0,6 m, trên nền, dốc ≤ 35°)` (bản thử NV4 đo 191,8 m trước khi cảnh đổi bậc / cổng). Thêm 1 model ~15 300 tam giác,
  1 draw call (+ đạo cụ mõ).
- Code kèm (nhỏ): Canvas 3D lái Lão Canh **của đặc tả** theo đồng hồ như app ở mọi trang (`&gio=…` dùng được không cần
  `?dang=go-mo`; `?dang=go-mo` vẽ đường của đặc tả, bản thử chỉ còn Tiểu Khất) — `web/src/townPreview.ts`, `designPreview.ts`;
  test `scene/routeCheck.test.ts` không coi NPC biết đi là vật cản đứng (như `check-scene.mjs`) + kiểm đặc tả = vòng B đã duyệt.
  Bản thử `DRAFT_GO_MO` giữ nguyên (test + `--thu-npc` dùng). Tiểu Khất chưa có model → vẫn bản thử.
- Thấy thêm: `&theo` (camera bám) lệch vì lấy vị trí đứng dự phòng (2,5; 44) làm gốc trước khi ông nhảy về chỗ theo giờ —
  ảnh dưới chụp bằng `&cam` + toạ độ tính trước.
- Ảnh: `screens/Canh-go-mo-1005.png` (10:05, ông trên lối Cổng Trấn đi về đầu nam), `screens/Canh-go-mo-0900.png` (08:59:56,
  qua cổng "Lên Đài truyền tống" sắp tới đầu giờ), `screens/Canh-go-mo-bac.png` (lên Thiên Bậc, đứng đúng mặt bậc),
  `screens/Canh-go-mo-can.png` (cận, 09:00:03 dừng trên bậc giơ mõ gõ báo giờ; trận sư trên đỉnh).

## 2026-11-16.10 — Nhân vật chính, Cầm Nương, Lão Canh bản Tripo (xương Mixamo, động tác đợt 2)

- Loại: tài nguyên 3D (`/tai-nguyen`, luồng Tripo). Sau khi gộp động tác đợt 2 (`docs/tasks/2026-11-16-dong-tac-dot-2.md`,
  người dùng duyệt ảnh NV8): mọi dáng của nhân vật chính (đi hoạt bát, chạy, nhảy, ngồi, chào, biểu cảm, làm vườn + đồ cầm tay)
  chạy trên xương Mixamo.
- `design/models/nhan-vat.glb` (thay bản Hunyuan), `cam-nu.glb` (mới — hiện trên bục đàn, ngồi gảy, R-NPC-9), `go-mo.glb` (mới —
  chưa có đường đi trong đặc tả, `/canh` đặt sau theo bản thử `scene/npcDraft.ts`, R-NPC-7). Ảnh so: `screens/Model-<mã>-so-thiet-ke.png`.
## 2026-11-16.9 — Khởi Nguyên Trấn: tiểu nhị sau quầy trà Phẩm Minh Các, trận sư cạnh Truyền Tống Đài

- Loại: cảnh 3D — dữ liệu (đặt NPC). Phiên code V-20261116-84 làm thay việc `/canh` theo yêu cầu người dùng "cho model Tripo
  vào map". Luật R-NPC-2, R-NPC-3, R-NPC-5, R-NPC-10. Model: `models/tieu-nhi.glb`, `models/tran-su.glb` (mục 2026-11-16.8).
- `design/scene/scene.json` `npcs` thêm:
  - `tieu-nhi` ở (42,1; −36), `rotY` 270° (nhìn −x, ra cửa) — sau **quầy trà sẵn có** sát tường sau tầng 1 (quầy x 41,1 … 41,9,
    z −40,3 … −31,7, cao 0,95; mặt trong tường sau x ≈ 42,35), thẳng trục giữa nhà và bàn trà giữa. Vào cửa (mặt tây, x ≈ 31,4)
    là thấy ngay phía cuối gian. Người chơi đứng trước quầy (x ≤ ~40,8) cách 1,3–2,5 m → "Nói chuyện"; đôn bàn trà gần nhất
    (≈ x 37,2) cách chỗ đứng đó > 3 m → không trùng tầm "Ngồi" 1,2 m (R-NGOI-1); cầm án góc (41,4; −43,8) ngoài tầm; thang tầng 2
    ở ngoài hồi phải, không vướng. Đứng sàn tầng 1 (nền 0,3).
  - `tran-su` ở (−7; −39,2), `rotY` 65° — trên bục đài (y 5,5), phía tây, đối xứng Mặc Ông (6,5; −38,5; 295°), mặt nhìn về đầu
    Thiên Bậc (0; −36): lên hết bậc là thấy bên trái. Cách tâm vòng trận 8,8 m (ngoài chân đài ∅ 14,4 và vòng 3,2 m — R-HANH-2),
    cách đèn đá (−4,6; −37,2) 3,1 m (đèn lệch 15° khỏi hướng nhìn — chỗ đứng 1,6 m trước mặt cách đèn ~1,7 m, trống), cách
    chỗ quay đầu của Lão Canh (−1,5; −35) 6,9 m, cách mép bục tây 2 m; Mặc Ông cách 13,5 m → hai nút "Nói chuyện" không chồng tầm.
- Tiểu nhị chibi thấp, quầy cao 0,95 → nhìn từ cửa chỉ thấy đầu + vai trên quầy (đúng "sau quầy"). Nếu muốn thấy rõ hơn: hạ quầy
  (~0,75) là "Cần code" trong `kien_truc/tra_lau.ts`, để sau. Thấy thêm: vài búi cỏ mọc trong sàn tầng 1 trà lâu (có từ trước).
- `scene:check`: Không có lỗi. Draw call / tam giác chưa đo (Canvas 3D headless không hiện bảng khi bỏ `?chup`); thêm 2 model
  ~15 300 tam giác mỗi cái, hai nơi cách xa nhau (≤ 1 model mỗi góc).
- Ảnh: `screens/Canh-tieu-nhi-cua.png` (từ cửa nhìn vào), `screens/Canh-tieu-nhi-noi-chuyen.png` (đứng trước quầy trong tầm),
  `screens/Canh-tieu-nhi-mat.png` (cận mặt), `screens/Canh-tran-su-toi.png` (đầu Thiên Bậc nhìn lên), `screens/Canh-tran-su-mat.png`
  (cận mặt trước).

## 2026-11-16.8 — Model Tripo: Tiểu Mặc, Mặc Ông (thay Hunyuan), tiểu nhị, trận sư

- Loại: tài nguyên 3D (`/tai-nguyen`, luồng Tripo 60 coin / nhân vật). Phiếu: `2026-11-12-anh-su-phu`, `2026-11-13-anh-tieu-nhi`,
  `2026-11-13-anh-tran-su`.
- `design/models/tieu-mac.glb`, `su-phu.glb` (thay bản Hunyuan — màu sạch, xương Mixamo → dáng mềm R-NPC-10, hết dùng `NPC_RIGS`),
  `tieu-nhi.glb`, `tran-su.glb` (mới). Mỗi model ~15 300 tam giác, 250–280 KB. Ảnh so: `screens/Model-<mã>-so-thiet-ke.png`.
- `tieu-nhi`, `tran-su` chưa có chỗ trong đặc tả cảnh → `/canh` đặt (R-NPC-3, R-NPC-5). `cam-nu`, `go-mo` đã dựng (bản chờ
  `C:/ai3d/tripo/ra/`) — đưa vào khi xong động tác đợt 2 (gảy đàn, gõ mõ trên xương Mixamo).

## 2026-11-16.7 — Tàng Thư Các: thủ thư Điển Thư đứng sau án đọc tầng 1

- Loại: cảnh 3D — dữ liệu (đặt NPC). Phiên code V-20261116-82 làm thay việc `/canh` theo kế hoạch đã duyệt
  `docs/tasks/2026-11-13-tang-thu-cac-muon-sach.md` (nhiệm vụ 11). Luật R-SACH-1, R-NPC-2, R-NPC-10.
- `design/scene/scene.json` `npcs` thêm `thu-thu` ở (−33; −23), `rotY` 0° — sau án đọc giữa tầng 1 (án tâm (−33; −22), 1,4 × 0,7),
  thẳng hai gian cửa giữa (x −36 … −30, cửa ở z ≈ −17,9), mặt nhìn ra cửa (+z): vào cửa là thấy. Người chơi đứng trước án
  (z ≈ −21,3 … −20,5) cách 1,7–2,5 m → nút "Nói chuyện"; lối hai bên án rộng ~3 m tới kệ sau / kệ hồi; cầu thang tầng 2 ở ngoài đầu
  hồi đông, không vướng. Đứng đúng sàn tầng 1 (`heightAt` lấy nền đá, không lấy sàn tầng 2).
- **Chưa có quầy sách** — án đọc sẵn có làm quầy. Quầy riêng (nếu muốn) là "Cần code" trong `noi_that.ts` (`thuVien`), để sau.
- `scene:check`: Không có lỗi. Góc cửa: 68 draw call · 105 752 tam giác (trong ngân sách).
- Ảnh: `screens/Canh-thu-thu-cua.png` (từ gian cửa trái nhìn vào), `screens/Canh-thu-thu-noi-chuyen.png` (đứng trong tầm nói
  chuyện), `screens/Canh-thu-thu-mat.png` (cận mặt trước).

## 2026-11-16.6 — Model thủ thư `thu-thu` bằng Tripo (đổi luồng tạo model nhân vật)

- Loại: tài nguyên 3D (`/tai-nguyen`). Đáp ứng phiếu `docs/phieu_thiet_ke/2026-11-13-anh-thu-thu.md`.
- `design/models/thu-thu.glb`: Tripo (Multiview 4 ảnh, H3.1) → Retopo Triangle 14 632 tam giác (giữ texture) → Rig humanoid
  (xương Mixamo, clip `idle` / `walk`) → `tripo.sh` → `model:clean --khong-sang`, 769 KB. Ảnh so: `screens/Model-thu-thu-so-thiet-ke.png`.
- So với Hunyuan cùng bộ ảnh: màu sạch (không lem thái dương / tóc), lưới gọn, xương chuẩn. Người dùng chọn Tripo cho mọi NPC
  còn lại (quyết định 0003, mục "Cập nhật 2026-11-16").
- Chưa đặt vào cảnh (không có `npcs` `thu-thu` trong đặc tả) → `/canh` đặt ở Tàng Kinh Các. Clip Tripo chưa dùng (NPC đứng yên);
  người dùng chưa hài lòng động tác sẵn của Tripo → động tác riêng để sau.

## 2026-11-16.5 — Trúc Lâm: thầy Trúc Lão ở bãi hạc đáp (dạy bộ thủ)

- Loại: cảnh 3D — dữ liệu (đặt NPC) + luồng / luật. Phiên code V-20261114-45 làm thay việc `/canh` theo kế hoạch đã duyệt
  2026-11-16 (`docs/tasks/2026-11-15-cuon-bang-chon.md` — Q1 phương án A). Luật R-HANH-8 (mới), R-HANH-3, R-NPC-1.
- `design/scene/rung-truc.json` `npcs` thêm `truc-lao` ở (−3,6; 33,2), `rotY` 32° — mép bắc bãi hạc đáp (sân đá trống tâm
  (0; 39), bán kính 4,7 — cách tâm 6,8 m, ngoài sân), cạnh lối lát lên bắc (x −1,75 … 1,75), mặt nhìn về giữa sân: người
  xuống hạc ở (−1,25; 39) nhìn bắc là thấy thầy. Chưa có model riêng → thế bằng khối (áo lục trúc sẫm, tóc bạc — R-NPC-1);
  model riêng sau qua `/ui-design` (ảnh 4 góc) → `/tai-nguyen`.
- `scene:check`: vùng bật `lessons.radicals` mà thiếu NPC `truc-lao` → lỗi.

## 2026-11-16.1 — Vườn kiểu 摩尔 (lõi): sâu / cỏ / phân bón, nhân vật diễn động tác, hạt / nước / đất ẩm, cây nảy (HUD chờ thiết kế)

- Loại: cảnh 3D — ngoại hình + luồng / luật (Cần code, đã làm). Phiên code V-20261115-73 (kế hoạch `docs/tasks/2026-11-15-vuon-mole.md`;
  người dùng chọn: thanh nông cụ 6 ô, sâu / cỏ định sẵn lúc gieo, bỏ mặc thu ít hơn, phân mua ở Tạp hoá). **Đã duyệt 2026-11-16.**
- Sâu (½ cây, 20–45 % thời gian lớn) và cỏ dại (½ cây, 55–85 %, 2–3 bụi) định sẵn lúc gieo; thu = 2 + lượt tưới − sâu còn − cỏ còn (2…4);
  phân bón 10 Văn / bao ở Tạp hoá (× 1 · × 5 · × 10, mới cài 3 bao) — bón giảm nửa thời gian còn lại, mỗi cây 1 lần. Cây gieo từ bản cũ coi
  là sạch sâu / cỏ.
- Nhân vật tự đi tới luống, diễn 6 động tác (gieo, tưới cầm bình, bắt sâu, nhổ cỏ, bón, thu) với đồ cầm tay; hạt rơi, tia nước, đất khô / ẩm
  đổi màu, sâu + cỏ (InstancedMesh), cây nảy + lấp lánh khi chín, quả bay khi thu; 7 tiếng vườn tự tổng hợp. `spec.garden.fx` (mặc định
  giữ cảnh cũ). Đang làm vườn +5 draw call. Tạm điều khiển bằng phím 1–6 + E (máy tính); thanh nông cụ, lưới hạt, túi đồ lưới ô chờ phiếu
  `2026-11-15-vuon-mole`. Luật R-VUON-2/3/5/6/9/10…13, R-TIEN-4/5/7, R-TUI-1, R-AM-4. Ảnh: `screens/Canh-lam-vuon-tuoi.png`,
  `screens/Canh-lam-vuon-bat-sau.png`.

## 2026-11-15.45 — Nhà của ta: vùng đặt đồ trang trí tự do (`decorArea`) thay 12 ô

- Loại: cảnh 3D — bố cục + Cần code (đã làm). Phiên code V-20261115-69 (kế hoạch `docs/tasks/2026-11-15-trang-tri-tu-do.md`; HUD áp thiết kế
  2026-11-15.42). **Đã duyệt 2026-11-15.**
- Bỏ `decorSlots` (12 ô); thêm `decorArea` (mặc định null): `nha-ta` đa giác đảo x −22…22, z −16,5…12,5, cấm lối trục x ±1,6, lối nhánh
  z −2,8…0, trước cửa nhà, Bến mây; trần 40 món, dốc ≤ 0,35. `nha-ta-trong` phòng ±6,35 × ±4,35, trần 20 (thảm cửa là vùng cấm tự sinh).
  Kiểm còn đường đi tới Bến mây / cửa / cổng vườn / thùng thu mua. Đồ vẽ bằng InstancedMesh: 40 món +17 draw call. Luật R-NHA-2…7, R-TIEN-4/7,
  R-TUI-1. `design/l10n/vi.arb` còn các chuỗi ô cũ (`decorSlot*`, `bagPlaced`) — thiết kế dọn. Ảnh: `screens/Canh-nha-ta-trang-tri-tu-do.png`.
## 2026-11-15.46 — Trúc Lâm (B4): lõi 3 trò nhỏ — Lưu Thương Lệnh, Hái măng sau mưa, Đàn cầm (HUD chờ thiết kế)

- Loại: cảnh 3D — bố cục + Cần code (đã làm). Phiên code V-20261115-66 B4 (kế hoạch `docs/tasks/2026-11-15-truc-lam-mini-game.md`, người dùng
  chọn: ghép 1 bộ thủ trong 4; măng 2 lứa 5:00 / 15:00 + mưa phùn; bán Trúc Ông không tính trần; đàn tự do + theo bài). **Đã duyệt 2026-11-15.**
- `rung-truc.json`: `miniGames` — `luu-thuong` (mương 0, văn nhân đệm 1/4/6, Cách chơi ở đá khắc), `hai-mang` (4 vùng măng, người mua
  `truc-ong`), `dan-cam` (đá đàn, chỗ ngồi sau đá). 4 NPC tạm bằng khối đổi màu áo: Thi Ông, Tú Tài, Tài Nữ (ngồi), Trúc Ông (−32; 27). Chén lệnh
  viền vàng, măng (2 InstancedMesh), mưa phùn (1 LineSegments; Thấp không hạt). 148 chữ ghép, 3 bài đàn, tiếng tự tổng hợp.
- Khúc Thuỷ có tiệc 24 → 32 draw call; nhìn trên 65 → 76. Luật R-LUU-1…5, R-MANG-1…5, R-CAM-1…4, R-AM-3 (+ sửa R-TIEN, R-TUI-1, R-NGOI-1,
  R-NPC-1, R-GIAO-2). HUD 3 trò: phiếu `2026-11-15-truc-lam-mini-game`. Ảnh: `screens/Canh-truc-lam-b4-luu-thuong.png`,
  `screens/Canh-truc-lam-b4-mang-mua.png`.

## 2026-11-15.43 — Gian trong kiểu nhà 摩尔: không trần, camera chéo thấy cả phòng, ra bằng nút trên thảm cửa

- Loại: cảnh 3D — bố cục + ngoại hình + Cần code (đã làm). Phiên code V-20261115-71 (người dùng: "không nên có trần, góc nhìn rộng hơn, bỏ lối
  đi ra ngoài, thay bằng cái gì đó tham khảo 摩尔"). **Đã duyệt 2026-11-15.**
- Bỏ trần + xà; tường trước / hai hồi cắt còn 0,75 m khi camera ở phía ngoài; đèn lồng treo cần gỗ tường sau. Camera khung (`camera.frame`):
  chéo ~53°, lùi vừa lọt phòng (dọc: lọt bề sâu, ngang / máy tính: trọn phòng), xoay ±35°, theo nhân vật 20 %; ngồi vẫn camera ngồi cũ.
- Cửa dời sang hồi tây, đóng + thảm đỏ mũi tên; đứng trên thảm → nút nổi "Ra sân" (phím E; `portals[].via: "nut"`) → màn tải → đứng trước hiên.
  Vào gian trong đứng (−3,8; 2,6). Nền quanh phòng tối. 27 draw call / 18,3k tam giác. Luật R-NHA-1, R-HANH-4, R-HUD-2, R-DIEU-3, R-MAN-2.
  Ảnh: `screens/Canh-gian-trong-mo.png`.
## 2026-11-15.44 — Trúc Lâm (B3): kiến trúc đợt 1 — Vọng Trúc Đình, Cầu Đá, Khúc Thuỷ Đài, Trúc Lư

- Loại: cảnh 3D — bố cục + Cần code (đã làm). Phiên code V-20261115-66 B3, người dùng chọn đợt 1 dựng bằng code. **Đã duyệt 2026-11-15.**
- Vọng Trúc Đình (−31; −30) trên đỉnh gò +8: đình lục giác Ø 6,5 mái chồng lợp tranh, cột 3,4, chỏm 18,6 m — mốc thấy từ bãi hạc; vào được,
  4 ghế tựa ngồi được. Cầu Đá vòm (27; 4) dài 7 × rộng 4,4, giữa cao 1 m, lan can đá thấp. Khúc Thuỷ Đài: đài đá 8,4 × 9,2 cao 0,4
  (21; −32,5), mương chữ S dài 18 m có 3 chén trôi, 8 đệm cỏ ngồi được, đá khắc tên. Trúc Lư (−35; 24,5): nhà tranh kín 6 × 4,5, sân đất, rào
  trúc 0,85 m. Bãi giữa: một tảng đá đàn cầm (−7,5; −4,5).
- 5 tên khu (tiếng Việt). Trường mới: `buildings[].eaves/pillarH/benches`, kiểu nhà `nha-tranh`, `terraces`, `seats`, `paths[].dirt`,
  `fenceStyle.kind: truc`, vật `dan-cam`. Nhìn từ trên 69 / 78,9k → 83 / 83,9k; bench máy yếu không tụt rõ. Luật R-VA-1, R-NGOI-1, R-BANDO-2.
  Ảnh: `screens/Canh-truc-lam-b3-bai-hac.png`, `-dinh.png`, `-khuc-thuy.png`.

## 2026-11-15.40 — Nhà của ta: bỏ hành lang mái, nhà chính sát trái, vườn rau ra giữa, gian trong riêng

- Loại: cảnh 3D — bố cục + Cần code (đã làm). Phiên code V-20261115-68 (ảnh + yêu cầu người dùng; chọn: một gian phòng rộng trống, vườn ra giữa
  rộng hơn, bước qua cửa → màn tải). **Đã duyệt 2026-11-15.**
- Sân: bỏ 2 hành lang mái + lan can; nhà chính (0; −11) → (−15; −8), nhà kín (`buildings[].closed`), sân trước lát đá; vườn rau → giữa đảo
  (3,5…16,5 × −16…−3, 169 m², 12 luống 3 × 4 giữ mã, cổng tây); 9 ô sân / vườn dời.
- Cảnh mới `nha-ta-trong`: gian phòng 14 × 10 m (kiểu `gian-trong`: sàn gỗ, tường vôi, 6 cửa sổ giấy, 2 đèn lồng, trần xà), 3 ô `trong`.
  Vào cửa nhà → màn tải "Trong nhà" (`site.loadName`) → đứng (0; 1,2); ra → đứng (−15; −2,6). Cửa không vòng sáng (`portals[].marker:
  false`). Sân 46 / 34,1k; gian trong 13 / 17,9k. Luật R-NHA-1/2/5, R-VUON-1, R-HANH-4/6/7, R-BANDO-2, R-THANH-1, R-MAN-2. Ảnh:
  `screens/Canh-nha-ta-tren-v68.png`, `screens/Canh-nha-ta-trong.png`.
## 2026-11-15.41 — Trúc Lâm (B2): địa hình + phạm vi mới — thung suối, bãi giữa, gò 2 bậc, thác, sông mép nam

- Loại: cảnh 3D — bố cục + Cần code (đã làm). Phiên code V-20261115-66 B2 theo lựa chọn người dùng (phương án A + nét B, 100 × 100 m, mốc thiên
  nhiên gò + thác; hồ sơ `docs/tham_khao/lam-lai-vung.md`). **Đã duyệt 2026-11-15** (kèm sửa: gò +8, trúc dày hơn, kè đá).
- Ranh đi được 100 × 100 m (`bounds`); bãi giữa Ø 26 (0; 4) trống; gò tây bắc bậc +4 / đỉnh +8 (nền chừa đình) có 2 bậc đá ≤ 23°; đèo bắc +8
  bậc đá 21°; thác 12 m (31; −39) → ao P2 → suối → sông lớn mép nam; lối tây nén 20 m giữa tường trúc rồi mở ra bãi; quan đạo đông 4 m chừa cầu
  (27; 4); P1–P3 trống chờ kiến trúc; 283 khóm trúc theo cụm (tường mép + trúc thưa), hành lang nhìn bãi hạc → gò + thác. 3 cổng ra mép:
  tây (−47,5; 4), đông (47,5; 4), bắc (0; −47) trên đèo. Kè đá nhiều mặt quanh gò / gờ thác.
- Trường mới: `bounds`, `terrain.stairs[].cut`, `streams[].depth`, `grass/rocks.clump`, `groves[].scale`, `plateaus[].rocky`,
  `colors.rockJitter`. Từ trên 69 / 78,9k; góc chơi 52 / 67k. Luật R-VA-2, R-HANH-4, R-BANDO-2. Chưa có: cầu đá, đình (B3); cỏ mọc trong ao
  (lỗi cũ). Ảnh: `screens/Canh-truc-lam-b2-tren.png`, `screens/Canh-truc-lam-b2-bai-hac.png`.

## 2026-11-15.39 — Làm lại 6 vùng (B0): xoá hết kiến trúc + vật, giữ địa hình, cổng đi bộ, bãi hạc

- Loại: cảnh 3D — bố cục. Phiên code V-20261115-66 theo yêu cầu người dùng ("xoá hết kiến trúc các vùng, làm lại từ địa hình"), xoá ngay
  trong app. Lộ trình `docs/tasks/2026-11-15-lam-lai-vung.md`: B0 xoá → B1 nghiên cứu (`docs/tham_khao/lam-lai-vung.md`) → B2 địa hình +
  phạm vi Trúc Lâm → B3 kiến trúc → B4 mini game → nhân ra 5 vùng.
- 6 đặc tả vùng xoá nhà, cổng, tường, mặt tường đi được, lối, cầu, thuyền, kênh / hào, hành lang, ảo lâu, đoàn buôn, vật, rào, dây đèn, cây,
  bậc đá, nền Tam Đài, tên khu; nền lát thành đất. Giữ địa hình, nước tự nhiên, trời / ánh sáng, đảo nổi + đàn hạc (Bồng Lai), cổng đi bộ,
  bãi hạc. Luật R-VUNG-1/2, R-VA-1, R-HANH-4, R-BANDO-2. Trúc Lâm 31 draw call / 32,7k tam giác.

## 2026-11-15.38 — Thanh công cụ (phần lõi): đi từ mọi nơi, Về nhà một chạm, 8 biểu cảm nhân vật

- Loại: cảnh 3D — động tác + luồng / luật. Phiên code V-20261115-64 (kế hoạch `docs/tasks/2026-11-15-thanh-cong-cu.md`, người dùng duyệt
  1A 2A 3A 4A). **Đã duyệt 2026-11-15.** Giao diện thanh 5 nút, bảng biểu cảm, bong bóng hình, túi đồ, thẻ "đang ở nhà" **chờ thiết kế**
  (phiếu `docs/phieu_thiet_ke/2026-11-15-thanh-cong-cu.md`) — chưa có nút trên điện thoại.
- Bản đồ truyền tống mở được từ mọi nơi (R-HANH-6); Về nhà một chạm cưỡi hạc (R-HANH-7) — đứng trong nhà / giảm chuyển động → màn tải;
  đang ở nhà → không đi. 8 biểu cảm (Vẫy tay, Chắp tay, Cúi chào, Vỗ tay, Cười, Nhảy mừng, Suy nghĩ, Ngồi nghỉ) bằng 7 xương tự gắn, draw call +0
  (R-BIEU-1…3). Máy tính: phím T · H · J · B rồi 1–8. Canvas 3D `?dang=bieu-cam&bc=<mã>`. Ảnh: `screens/NhanVat-bieu-cam.png`.

## 2026-11-15.36 — Cây không mọc trên nền lát: dời khỏi lối, bồn đá cho cây trên sân lát (mọi cảnh)

- Loại: cảnh 3D — bố cục + Cần code (đã làm). Phiên code V-20261115-63; người dùng báo cây giữa lối lên Trà lâu, rồi nhờ soát mọi cảnh.
  **Đã duyệt 2026-11-15.**
- 63 cây có gốc trên nền lát → 0. Trấn: tùng cổ thụ 3,2 (30; −7) → (21,5; −15,5) góc cỏ Sân Cổ Thụ; tùng (−19,5; −37) → (−18,5; −39,5);
  tùng Quảng Trường (−12,5; 12) → (−13,5; 11), (12,5; 13) → (13,5; 11); bỏ tùng (−47,5; −21). Yên Vũ Lâu: 2 liễu dời, trúc bờ bắc 10 → 7.
  Tử Cấm Thành: cụm tùng Ngự Hoa Viên lùi khỏi lối z −76, bớt 2 cây.
- Cây cố ý trên **sân lát** có **bồn đá lục giác** (cao 0,3 m, chắn người đi): 3 tùng Quảng Trường, 2 mai Kỳ Văn Uyển, bụi (17; 17,6), cây sân
  Yên Vũ Lâu, mọi cụm Tử Cấm Thành. Trường mới `planter` (cây / cụm), `trees.planter`. `scene:check` báo **lỗi** khi cây trên lối đi, hoặc trên
  sân lát mà không bồn (R-VA-6).
- Nhìn từ trên: trấn 139 / 149,9k; Yên Vũ Lâu 140 / 82,2k; Tử Cấm Thành 127 / 96,8k. Ảnh: `screens/Canh-cay-khoi-loi.png`,
  `screens/Canh-bon-cay-quang-truong.png`.
## 2026-11-15.37 — Bỏ vòng trận ở 6 vùng: chỗ cũ thành sân đá trống làm bãi hạc đáp

- Loại: cảnh 3D — bố cục + Cần code (đã làm). Phiên code V-20261115-65 theo yêu cầu người dùng ("xoá truyền tống trận ở các map ngoài
  Khởi Nguyên Trấn"). **Đã duyệt 2026-11-15.**
- Trúc Lâm, Yên Vũ Lâu, Bồng Lai Đảo, Nhạn Môn Quan, Tử Cấm Thành, Đôn Hoàng Lộ: `teleport.enabled` false — không còn bệ, vòng, cột sáng; đứng
  vào chỗ cũ không mở bản đồ. Chỉ Truyền Tống Đài (trấn) còn vòng trận. Tạm thời từ vùng đi bằng cổng đi bộ (thanh công cụ V-64 sẽ mở bản đồ
  từ mọi nơi).
- Trường mới `stoneYard` (mặc định tắt): sân đá tròn phẳng bán kính 4,7 m (#9a9488 / viền #6f6a62, vẽ đè lối lát) tại tâm vòng cũ — (0; 39)
  bốn vùng, (0; 70) Tử Cấm Thành, (0; 56) Đôn Hoàng Lộ. Chỗ xuất hiện dời vào giữa sân, lệch trái 1,25 m (vd. (−1,25; 39)); hạc đáp
  (1,25; 39). `scene:check`: sân phẳng, không vật đè.
- Bản đồ lớn bỏ mục "Vòng trận" ở cảnh không có vòng; lời Mặc Ông, gợi ý Tạp hoá ở nhà sửa theo. Draw call mỗi vùng giảm 3–4. Luật R-HANH-2/4/5,
  R-BANDO-2/5. `design/l10n/vi.arb` khoá `gardenBagEmptyHint` còn câu cũ "vòng trận ở cổng nhà" — thiết kế cần sửa. Ảnh:
  `screens/Canh-san-da-truc-lam.png`, `screens/Canh-san-da-tu-cam-thanh.png`.

## 2026-11-15.30 — Cây "tán chùm" nhân ra: cây tán, mai / đào, liễu, trúc, hoa cỏ, rau trong vườn

- Loại: cảnh 3D — ngoại hình. Phiên code V-20261115-60 (tiếp V-58 hướng A). **Đã duyệt 2026-11-15.**
- `trees.crown: "chum"` nay áp cho: cây tán (7 múi, 396 / bậc xa 150 tam giác), mai (cành `softLimb` gãy khúc + 36 hoa nón 5 cạnh, 496 / 124),
  đào (640 / 166, chưa bật ở Bồng Lai), liễu (vòm 5 múi + 16 dải thon, gió trong shader, 468 / 164), trúc (ngọn dải lá, 210 / 70); hoa cỏ
  thành chén 5 cánh nghiêng + cuống + lá (12 tam giác), gốc cỏ theo màu đất; rau trong vườn dựng bằng code thay mẫu Kenney, 4 giai đoạn khác
  rõ, "nảy" 0,25 s khi đổi giai đoạn. Bật ở Khởi Nguyên Trấn và Nhà của ta (`nha-ta.json` thêm `trees.crown`). `?look=cu` ép về `cau`.
- Trấn nhìn từ trên 138 / 149,4k (sát trần 150k — thêm vật ở trấn phải bù, vd. bỏ cuống + lá hoa cỏ ≈ −1,2k); nhà 44 / 34,7k. Bench không tụt.
  Không chạm luật. Ảnh: `screens/Canh-vuon-rau-chum.png`, `screens/Canh-lieu-chum.png`, `screens/Canh-mai-chum.png`.
## 2026-11-15.31 — Bục đàn tranh ở Quảng Trường + nhạc công Cầm Nương (chờ model)

- Loại: cảnh 3D — bố cục + Cần code (đã làm). Phiên code V-20261115-61; người dùng chọn: bục nhỏ cạnh mép Quảng Trường, có tiếng đàn to dần
  khi lại gần, không tương tác, chờ model Hunyuan riêng. **Đã duyệt 2026-11-15.**
- Prop mới `buc-dan` (3,4 × 2,6 m, cao 0,4, viền son, bình phong ba tấm, bồ đoàn, đàn cổ tranh 21 dây + nhạn) ở (8,5; 14,3) `rotY` 180 — mép
  nam Quảng Trường, phía đông cổng nam, dưới tán tùng; giữa quảng trường vẫn trống. Gộp vào khối mềm: 0 draw call thêm, +518 tam giác.
- Nhạc công **Cầm Nương** (`cam-nu`) ngồi gảy, quay mặt vào giữa — chỉ hiện khi có `design/models/cam-nu.glb` (phiếu ảnh
  `docs/phieu_thiet_ke/2026-11-15-anh-cam-nu.md`; model ≤ ~5 000 tam giác để trấn không vượt trần). Tiếng đàn tự tổng hợp (Karplus–Strong,
  điệu ngũ cung 30 s, đài phát theo giờ thật): đầy trong 3 m, tắt từ 15 m; có cùng model. Luật R-NPC-9, R-AM-2.
- Ảnh: `screens/Canh-buc-dan-tranh.png`, `screens/Canh-buc-dan-tranh-can.png` (Canvas 3D `?dang=dan-tranh`, người thế tạm).

## 2026-11-15.27 — Cây "tán chùm" (thử A): tùng tầng mây + bụi mềm, LOD 2 bậc

- Loại: cảnh 3D — ngoại hình. Phiên code V-20261114-58 (khảo cứu `docs/tham_khao/thuc-vat-dep-nhe.md`); người dùng chọn hướng A + D, xem thử
  "đẹp hơn, gộp + làm tiếp". **Đã duyệt 2026-11-15.**
- `trees.crown` (mới, `"cau"` mặc định / `"chum"`), `trees.lodDistance` 35 — bật ở Khởi Nguyên Trấn. Tùng tầng mây 13 múi + thân vặn gộp một hình
  (240 → 696 tam giác, bậc xa 192); bụi 4 múi (60 → 256, bậc xa 72); pháp tuyến pha theo tán, màu đỉnh: lõi tối, mép trên ấm. `softCrown`, `softLimb`
  (`khoiMem.ts`), `cayChum.ts`.
- Nhìn từ trên 140 / 149,9k → 138 / 148,2k. Không chạm luật. Ảnh: `screens/Canh-tan-chum-tung.png`.
## 2026-11-15.28 — Nối vùng: cổng đi bộ tới vùng lân cận (6 cặp mới) + đường bộ trên bản đồ

- Loại: cảnh 3D — bố cục. Phiên code V-20261114-59; người dùng duyệt 7 cặp, xem ảnh "duyệt, gộp". **Đã duyệt 2026-11-15.**
- 12 vòng sáng mới ở mép cảnh đúng hướng bản đồ, cuối lối lát, nhãn = tên nơi đến: Trúc Lâm ↔ Yên Vũ Lâu (đông), Trúc Lâm ↔ Nhạn Môn Quan
  (bắc), Nhạn Môn Quan ↔ Đôn Hoàng Lộ (tây, lối cát), Nhạn Môn Quan ↔ Tử Cấm Thành (đông), Yên Vũ Lâu ↔ Tử Cấm Thành (bắc), Yên Vũ Lâu ↔
  Bồng Lai Đảo (bến Vân Độ). Đi bộ qua vòng → màn tải (không hạc), tới ở cổng đối ứng.
- Tử Cấm Thành thêm cổng **Tây Hoa Môn** trên tường tây (z 54, rộng 4). Bồng Lai: vòng ở đầu bến, chưa đặt trên cầu tàu (cần vòng lấy độ
  cao mặt cầu).
- Bản đồ truyền tống: quan đạo / đường mòn / đường cát giữa các vùng. `scene:check` mạnh hơn: thiếu cổng về = lỗi, nhãn khớp `ban-do.json`.
- Nhìn từ trên: Yên Vũ Lâu 123 → 139 draw call (sát nhất), các vùng khác ≤ 134. Luật R-HANH-4, R-BANDO-2. Ảnh:
  `screens/Canh-cong-tay-hoa-mon.png`, `screens/Canh-vong-ben-van-do.png`, `screens/Canh-vong-rung-truc-bac.png`, `screens/BanDo-trang-thai.png`.

## 2026-11-15.25 — Bồn hoa dọc lối khu công viên phía đông; bỏ tùng cạnh nhật quỹ

- Loại: cảnh 3D — bố cục. Phiên code V-20261114-56; người dùng: "tận dụng chậu cây ở nhiều nơi quanh đường đi ở công viên", "bỏ cây tùng
  ở cạnh đồng hồ". **Đã duyệt 2026-11-15.**
- 9 `bon-hoa` scale 1,1: mai / lan (27,5; 0,5) · (32,5; 0,5); cúc / trúc (25,6; −7) · (34,4; −7); cúc / lan (20,9; 7,9) · (25,1; 7,9);
  trúc (25,1; 18,8); mai / lan (36,4; 7,6) · (40,6; 7,6). Bỏ tùng (12,5; −12,5). Code `bonHoa` bớt mặt khuất, hoa khối 8 mặt (cùng dáng).
- Không chạm luật. Nhìn từ trên 140 draw call / 149 863 tam giác. Ảnh: `screens/Canh-bon-hoa-cong-vien.png`.
## 2026-11-15.26 — Vòng sáng đi bộ trấn ↔ Trúc Lâm

- Loại: cảnh 3D — bố cục. Phiên code V-20261114-57; người dùng (ảnh cuối lối đá phía đông): "thêm vòng sáng như về nhà nhưng mà là
  đến rừng trúc". **Đã duyệt 2026-11-15.**
- `scene.json` `portals` + cổng → `rung-truc`, nhãn "Trúc Lâm", vùng (40; 2,8)…(42,4; 5,2) cuối trục đông – tây trong khe hàng trúc; về đứng
  (38,6; 4) nhìn tây. `rung-truc.json` `portals` → `tong-mon`, nhãn "Khởi Nguyên Trấn", vùng (−8,6; 37,8)…(−6,2; 40,2); tới đứng (−5; 38,6).
- Luật: R-HANH-4, R-BANDO-2, R-MAN-2. Trấn nhìn từ trên 145 draw call / 148 453 tam giác. Ảnh: `screens/Canh-vong-truc-lam.png`.

## 2026-11-15.24 — Bỏ 4 bồn hoa quanh nhật quỹ ở Quảng Trường

- Loại: cảnh 3D — bố cục. Người dùng: "loại bỏ 4 chậu cây quanh đồng hồ". Bỏ `props` bồn hoa 梅 / 蘭 / 菊 / 竹 (V-55 vừa dời ra hai góc bắc).
  Không đổi luật; bớt tam giác.

## 2026-11-15.23 — Dời nhật quỹ ra góc đông bắc Quảng Trường, giữa sân thoáng

- Loại: cảnh 3D — bố cục. Phiên code V-20261114-55; người dùng: "di chuyển đồng hồ sang vị trí góc khác để trung tâm thoáng". **Đã duyệt 2026-11-15.**
- Nhật quỹ (0; 0) scale 2,2 → **(10,5; −10,5) scale 1,8** trước tùng góc đông bắc. Bồn hoa: 梅 → (8,1; −12,9), 蘭 → (12,9; −8,1) kẹp nhật quỹ;
  菊 → (−12,9; −8,1), 竹 → (−8,1; −12,9) kẹp tùng tây bắc. Tâm Quảng Trường trống. Góc tây nam chừa cho Tiểu Khất (V-31).
- Không đổi luật; ngân sách không đổi (140 draw call / 149 857 tam giác). Ảnh: `screens/Canh-quang-truong-thoang.png`.

## 2026-11-15.22 — Bản đồ truyền tống vẽ lại theo đúng thế đất; trấn sang góc trái dưới, icon nhỏ

- Loại: bản đồ (bố cục + ngoại hình). Phiên code V-20261114-54; người dùng: "bản đồ chưa đúng địa hình… di chuyển Khởi Nguyên Trấn sang
  góc trái bên dưới và Nhà của tôi nằm ở góc trái dưới của Khởi Nguyên Trấn… icon đại diện cho các vùng đang quá lớn". **Đã duyệt 2026-11-15.**
- Khởi Nguyên Trấn (1000; 680) → **(440; 800)** đỉnh núi Ba Thục, biển mây chân núi; Nhà của ta (1190; 560) r 80 → **(230; 975)** r 95, đảo nổi;
  Trúc Lâm → **(860; 740)** thung lũng đồng bằng Trung Nguyên; Nhạn Môn Quan (930; 235) yên ngựa sống núi; Tử Cấm Thành (1430; 300);
  Đôn Hoàng Lộ (330; 290) sa mạc + núi cát; Yên Vũ Lâu (1400; 790); Bồng Lai Đảo giữ (1880; 610). Miền: Ba Thục = trấn + nhà, Trung Nguyên = Trúc Lâm.
- Biểu tượng × 0,6 → **0,36**, đế 56 × 16, nhãn cách 46; vùng chạm r 105 → 120; ghim dx −62, huy hiệu (46; −46).
- Canvas cần vẽ lại `BanDo-doc`, `BanDo-ngang`, `BanDo-giay`, `TruyenTongDai`, `NhaTa-ban-do`. Ảnh: `screens/BanDo-v54.png`.

## 2026-11-15.20 — Đổi tên 6 vùng lần 2: bộ Hán Việt cổ trang

- Loại: chuỗi + dữ liệu + bản đồ. Phiên code V-20261114-53; người dùng chưa hài lòng bộ từ láy (2026-11-15.18), thảo luận rồi chốt
  "Trúc Lâm · Yên Vũ Lâu · Bồng Lai Đảo · Nhạn Môn Quan · Tử Cấm Thành · Đôn Hoàng Lộ". **Đã chốt 2026-11-15.**
- rung-truc **Trúc Lâm** · giang-nam **Yên Vũ Lâu** · bong-lai **Bồng Lai Đảo** · truong-thanh **Nhạn Môn Quan** · tu-cam-thanh **Tử Cấm Thành** ·
  to-lua **Đôn Hoàng Lộ**. Mã cảnh / cầu nối / tiến độ, Khởi Nguyên Trấn và khu trong trấn giữ.
- `site.name` 6 đặc tả; biển cổng giang-nam `cong-pho`, bong-lai `cong-tien`; `ban-do.json` `ten`; vẽ lại `ban-do-goc.png`,
  `screens/BanDo-trang-thai.png`; `vi.arb`, `hanh_trinh.md`, `screen_specs.md`, `bridge.md`. Giữ "Bồng Lai Các", "Trường Thành" (quan thành).
- Luật: 22 luật chỉ thay tên. Canvas thay chữ theo bảng `docs/testing/gui_thiet_ke_2026-11-15.md`. Ảnh: `screens/BanDo-ten-vung-v53.png`.

## 2026-11-15.19 — Mặc Trì bỏ tường thay hàng trúc / tùng; Kỳ Văn Uyển lát đá xám như Quảng Trường

- Loại: cảnh 3D — bố cục + ngoại hình. Phiên code V-20261114-49; người dùng: "Bỏ tường, thay hàng trúc / tùng"; "gạch ở khu vui chơi tôi
  muốn có màu giống ở Quảng Trường". **Đã duyệt 2026-11-15** (kể cả giảm cỏ).
- Bỏ tường x 42 (z −26,4…25), z 25 (x 17…42), x 17 (z 17…25); `trees.yard` +31 (trúc 1,5 / tùng 1,8 ở x 42,4 và z 25,2; 6 bụi chè ở x 17),
  bỏ tùng (41;−23,2), cụm tùng xa (84;0). Bỏ nền gạch đỏ Kỳ Văn Uyển `#c48f72` → nền lát chung đá xám, bó vỉa giữ.
- Bù ngân sách: `terrain.grass.density` 5 → **2,8** (cỏ thưa hơn cả trấn). Nhìn từ trên 140 draw call / 149 857 tam giác (còn ~140 tam giác tới trần).
- Luật: R-VA-1, R-GIAO-1. Ảnh: `screens/Canh-mac-tri-hang-cay.png`, `screens/Canh-ky-van-uyen-da-xam.png`.

## 2026-11-15.18 — Đổi tên 6 vùng theo kiểu 摩尔庄园

- Loại: chuỗi + dữ liệu + bản đồ. Phiên code V-20261114-50 (kế hoạch `docs/tasks/2026-11-15-doi-ten-vung.md`); người dùng: "đổi tên cho
  các vùng chứ không để chung chung… tham khảo cách đặt tên địa danh của game 摩尔"; chọn kiểu A "danh từ nơi + từ láy". **Đã chốt 2026-11-15.**
- rung-truc **Rừng Trúc Rì Rào** · giang-nam **Phố Nước Lung Linh** · bong-lai **Đảo Mây Bồng Bềnh** · truong-thanh **Ải Gió Lồng Lộng** ·
  tu-cam-thanh **Cung Vàng Rực Rỡ** · to-lua **Đường Cát Leng Keng**. Mã cảnh / cầu nối / tiến độ giữ; Khởi Nguyên Trấn + khu trong trấn giữ.
- `site.name` 6 đặc tả + biển cổng giang-nam / bong-lai; `ban-do.json` `ten`; vẽ lại `ban-do-goc.png`, `screens/BanDo-trang-thai.png`;
  `vi.arb`, `hanh_trinh.md`, `screen_specs.md`. Một nguồn tên: web `placeName(id)`, Flutter `regionNames`; `scene:check` kiểm khớp.
- Luật: 22 luật đổi tên (R-VUNG-*, R-HANH-*, R-HUD-*, R-ON-*, R-MAN-2…). Canvas cần thay chữ ~50 artboard (`docs/testing/gui_thiet_ke_2026-11-15.md`).
- Ảnh: `screens/BanDo-ten-vung-moi.png`.
## 2026-11-15.21 — Nhà của ta: Vườn rau (cây + luật; HUD chờ thiết kế)

- Loại: cảnh 3D bố cục + luồng / luật. Phiên code V-20261114-52 (kế hoạch `docs/tasks/2026-11-15-vuon-trong-trot.md`); người dùng: "ở nhà
  của tôi hãy tạo ra chỗ vườn có thể trồng trọt được, tham khảo 摩尔"; chốt trồng thuần, 6 ô mở dần tới 12, giờ thật, mua hạt ở Tạp hoá,
  bán ở vườn, trần 60 / ngày, cây Kenney CC0, bãi đông, không thông báo. **Đã duyệt 2026-11-15.**
- `garden` (mới, mặc định tắt): rào tre (15; −5)…(22,4; 5), 12 luống (x 16,2 / 18,6 / 21; z ±1,2 / ±3,6), thùng thu mua (14,2; 1,9),
  bục + lối nhánh + khu "Vườn rau". 8 cây: cải ngọt, củ cải, **ngô** (thay đậu xanh), lúa, bí đỏ, hoa cúc, dưa hấu, trà — Kenney Nature Kit
  CC0 (`design/models/thuc-vat/vuon/`). Tạp hoá thêm tab "Hạt giống"; túi khởi đầu 3 hạt cải ngọt.
- Cầu nối mới `getGarden`, `gardenAct`. Luật R-VUON-1…9 (mới) + R-NHA-2/5, R-TIEN-1/4/5/7, R-BANDO-2.
- Chưa có nút trên màn (Gieo / Tưới / Thu / Bán / mở ô) — chờ `/ui-design` phiếu `2026-11-15-vuon-trong-trot`.
- Ảnh: `screens/Canh-vuon-rau.png`, `screens/Canh-vuon-rau-4-dang.png`.

## 2026-11-15.16 — Nhà của ta bỏ cổng đứng riêng

- Loại: cảnh 3D — **bố cục**. Phiên code V-20261114-51; người dùng: "ở nhà của tôi hãy xoá cổng Khởi Nguyên Trấn".
- `nha-ta.json` `gates`: [cong-nha (0; 11,5), biển "Nhà của ta" / "Khởi Nguyên Trấn"] → `[]`. Lối lát chạy liền xuống Bến mây;
  vòng sáng "Khởi Nguyên Trấn" (0; 21) là lối ra duy nhất, không đổi.
- Luật: R-NHA-1, R-NHA-5, R-HANH-2, R-HANH-4, R-HANH-5, R-BANDO-2 (lời). Ảnh: `screens/Canh-nha-ta-ben.png`.

## 2026-11-15.15 — Nhà của ta thành đảo nhỏ trên biển mây (khung rỗng)

- Loại: cảnh 3D — **bố cục**. Phiên code V-20261114-48 (kế hoạch `docs/tasks/2026-11-15-nha-cua-ta-lam-lai.md`, khảo cứu
  `docs/tham_khao/nha-rieng-game.md`); người dùng: "cấu trúc nhà rất xấu, không muốn ra được khỏi phạm vi nhà, chật…"; chọn đảo,
  hai hành lang + lan can thấp, "rỗng, sau này người dùng có đồ rồi mới trang trí thêm giống game 摩尔". **Đã duyệt 2026-11-15.**
- Đảo tâm (0; −2) mép vực bán kính 27; đồi sau có trúc, 2 cụm tùng mép (±20; −10). Nhà chính (0; −8) → **(0; −11)**. Sân trong
  lát x −9,5…9,5, z −15…−1; 2 hành lang (`galleries`) x ±8; lan can gỗ 0,8 m z −1. Bỏ toàn bộ `wallSegments` + cổng trăng vườn;
  cổng đứng riêng (0; 11,5) "Nhà của ta" / "Khởi Nguyên Trấn". **Bến mây** x −3…3, z 13…23, vòng sáng "Khởi Nguyên Trấn"
  (−1,8; 19,5)…(1,8; 22,5) — lối ra duy nhất. Chỗ xuất phát (0; 6,5), đi bộ tới (0; 10) giữ. 12 ô trang trí giữ mã, dời chỗ.
- Luật: R-NHA-5 (mới — phạm vi nhà), R-NHA-1, R-HANH-4, R-BANDO-2. Draw call 48 (nhìn trên) / 38 / 33, ~34k tam giác.
- Ảnh: `screens/Canh-nha-ta-dao.png`, `screens/Canh-nha-ta-san.png`.

## 2026-11-15.13 — Nhà của ta bỏ vòng trận truyền tống

- Loại: cảnh 3D — **bố cục**. Phiên code V-20261114-47; người dùng: "ở nhà hãy loại bỏ truyền tống trận ở nhà".
- `nha-ta.json`: bỏ `teleport` (vòng tâm (−10; −1,5)); `player.start` (−5; 0,5) → **(0; 6,5)** trong cổng nam nhìn nhà chính,
  hạc đáp (2,5; 6,5); chỗ vòng cũ: mai (−11,5; −2,5) + đá Thái Hồ (−9; −0,5). Rời nhà chỉ qua cổng nam về trấn.
- Code: kiểm bãi đáp hạc ở mọi cảnh (kể cả không vòng trận). Luật: R-HANH-2, R-HANH-5, R-NHA-1, R-BANDO-2.
- Sẽ được thay bằng bố cục mới V-48 (đảo trên biển mây).
## 2026-11-15.14 — Nền gọn: mỗi khu một nền liền, bó vỉa lối, gạch đồng màu, không tường cụt

- Loại: cảnh 3D — ngoại hình + bố cục nhỏ. Phiên code V-20261114-44; người dùng: "gạch lộn xộn màu loang lổ… cỏ cũng vậy";
  "những chỗ tường lại bơ vơ". **Đã duyệt 2026-11-15.**
- Kỳ Văn Uyển toàn gạch đỏ (bỏ 4 lối xám + 2 bục lát trùng); bó vỉa đá thấp `buildingStyle.pathEdge` 0,3 × 0,08 `#c9c3b6`
  (mới; `paths[].edge`, `plateaus[].edge`), mặc định không viền; viên gạch đồng màu `ground.variation` 0,18 → 0,05 (mới).
- Sân Cổ Thụ: sân lát 11 × 11 bó vỉa quanh gốc + lối nối trục; bỏ hàng bụi z 0,2. Góc lối kín; trục bắc – nam tới z 51.
- Tường không đầu cụt: x 42 từ z −26,4; (17;17)→(17;25) gập góc về lan can. Lan can góc đông bắc liền trụ.
- Bỏ biển gỗ "Mặc Trì" trùng bia đá, sửa chữ bia. Đèn đá Cổng Trấn x 8,6 → 6,6; mai (40;5,5) → (40,6;8,6).
- Luật: R-VA-1 (ví dụ). 136 draw call / 149 378 tam giác. Ảnh: `screens/Canh-nen-gon-kvu.png`, `screens/Canh-nen-gon-dong.png`.
## 2026-11-15.17 — Đồi Chè: luống chè liền + bướm + sương sớm

- Loại: cảnh 3D — bố cục + ngoại hình. Phiên code V-20261114-46 (khảo cứu `docs/tham_khao/assets-free-thuc-vat.md`); người dùng:
  "cây chè vì sao lại sơ sài… không có hiệu ứng gì cả… tìm các gói assets free"; chọn luống Tiny Treats + bướm + sương. **Đã duyệt 2026-11-15.**
- Bỏ 18 bụi `bui`; thêm `teaRows` (12 luống: bậc 0,9 / 2,7 / 4,5 m, mỗi bậc 2 hàng, lối hai đầu + lối cắt ngang x 17,5…18,7) và
  `teaStyle` (cao 0,85, màu `#1d3b27` / `#2e5735` / `#5e8e2e`, gió `softMaterial`; 20 bướm 6:30–17:00; sương 5–9 giờ) — trường mới,
  mặc định rỗng. Model `design/models/thuc-vat/luong-che.glb` (Tiny Treats – Pretty Park, **CC0**, 90 tam giác) — `npm run model:thuc-vat`.
- Mức đồ hoạ Thấp: không bướm, không sương. Luật: R-VA-1, R-HIEU-1, R-NGAY-6 (mới). Nhìn từ trên 137 → 139 draw call, 149 929 tam giác.
- Ảnh: `screens/Canh-doi-che-12.png`, `screens/Canh-doi-che-7.png`.

## 2026-11-15.12 — Trấn mở: Quảng Trường lan can đá, bỏ tường ngăn khu, trục đông – tây, Sân Cổ Thụ

- Loại: cảnh 3D — **bố cục**. Phiên code V-20261114-42 làm thay `/canh`; người dùng: "cảm giác bất tiện khi di chuyển trong trấn,
  các vùng hỗn loạn nhiều tường" → đề xuất theo nghiên cứu (Lynch: lối / ranh giới / nút / cột mốc; "weenie"; trung tâm – nan hoa),
  bản thử `?bocuc=mo` → người dùng chọn. **Đã duyệt 2026-11-15.**
- Bỏ tường bao Quảng Trường + 4 cổng trăng; cổng nam / bắc thành **bài phường** đứng riêng; **lan can đá** thấp 0,8 m (trụ búp
  sen, `fenceStyle.kind: "da"` — mới, mặc định `"go"`) có khe tây z −10…10, đông z −12…12. Bỏ tường Sân Đông (bắc, ngăn Mặc Trì)
  và mẩu tây Mặc Trì → hàng bụi / hàng tùng; biển cổng trăng → biển gỗ đứng.
- **Trục đông – tây** z 4 rộng 5 m (Kỳ Văn Uyển ↔ Quảng Trường ↔ Mặc Trì); chất nền khu `terrain.floors` (mới): Kỳ Văn Uyển gạch
  vuông đỏ nhạt `#c48f72`, Cổng Trấn đá cũ. Sân Đông → **Sân Cổ Thụ**: bãi cỏ, tùng cổ thụ (30; −7), đèn đá, đá Thái Hồ.
- Lối `pathLook: "san"` gộp một khối, chất nền một khối → nhìn từ trên 152 → **137 draw call** / 149 922 tam giác.
- Luật: R-VA-1, R-VA-3, R-DIEU-4, R-NV-1, R-GIAO-1, R-GIAO-2, R-NPC-4, R-BANDO-2, R-NGAY-4. Biến thể `?bocuc=` giữ cho lần thử sau.
- Ảnh: `screens/Canh-tran-mo-lan-can.png`, `screens/Canh-san-co-thu.png`.

## 2026-11-15.8 — Thiên Bậc rút ngắn: bục Truyền Tống Đài hạ 11 → 5,5 m, dời gần Quảng Trường

- Loại: cảnh 3D — **bố cục**. Phiên code V-20261114-41 làm thay `/canh`; người dùng: "bậc lên đài truyền tống đang quá dài".
  **Đã duyệt 2026-11-15.**
- Bục Truyền Tống Đài x −14…14, z −70…−52, cao 11 m → **x −9…9, z −53…−35, cao 5,5 m**; Thiên Bậc (0; −20)→(0; −53) dài 33 m →
  **(0; −20)→(0; −36) dài 16 m** (dốc ≈ 20°). Vòng trận (0; −61,5) → **(0; −44,5)**; Mặc Ông (6,5; −38,5); đèn đá (±4,6; −37,2);
  ruộng chè mép tây x 8 → 10; khu Thiên Bậc / Truyền Tống Đài / Đồi Chè theo bục mới. Lão Canh quay đầu z −35.
- Luật: R-VA-2, R-HANH-2, R-BANDO-2, R-BANDO-3, R-NPC-7. `scene:check` không lỗi; 152 draw call / 149 142 tam giác (nhìn từ trên).
- Ảnh: `screens/Canh-thien-bac-ngan.png`.
## 2026-11-15.11 — Cuộn Ngồi ôn cầm giữa màn, giấy dài hơn (người dùng đổi 2026-11-14.21)

- Loại: giao diện (cảnh 3D + chữ trên cuộn). Phiên code V-20261114-43; người dùng: "giao diện khi ngồi xuống đang chỉ nhỏ như
  này tôi muốn dài hơn và đang cầm lệch về bên phải". **Đã duyệt 2026-11-15.**
- Cuộn cầm **giữa màn** cả dọc lẫn ngang (bỏ lệch phải màn ngang); giấy 0,26 × 0,25 → **0,26 × 0,35 m** (trục 0,37); màn ngang
  giấy ~84 % chiều cao, màn dọc ~80 % bề ngang. Bố cục dọc 343×462 (mục 70, "Đứng dậy" 53), ngang 250×337 (mục 53, "Đứng dậy" 49).
  Ô gợi ý trải hết bề ngang, xuống dòng / thu chữ, không bị cắt. Hai tay giữ hai trục đối xứng, không che chữ.
- Luật: R-ON-8. Canvas cần vẽ lại `NgoiMat-*` (`docs/testing/gui_thiet_ke_2026-11-15.md`).
- Ảnh: `screens/NgoiMat-cuon-giua-ngang.png`.
## 2026-11-15.10 — Hoạt cảnh cưỡi hạc khi truyền tống (chế độ thử `?hac`)

- Loại: cảnh 3D + luồng. Phiên code V-20261114-40 (kế hoạch `docs/tasks/2026-11-15-cuoi-hac.md`); người dùng: "tôi muốn có hoạt
  cảnh cưỡi hạc hoặc gì đó bay đến vùng đất". **Kế hoạch duyệt 2026-11-15; gộp ở chế độ thử.**
- Hạc trắng đỉnh đỏ dựng khối (`scene/hac.ts`, 3 draw call) đáp đón ở vòng trận → bay biển mây của nơi đến theo giờ ngày / đêm
  (`scene/bayMay.ts`, ≤ 12 draw call) trong lúc cảnh mới dựng theo bước (`buildWorldStepped`) → hạ cạnh chỗ xuất hiện (trấn: cổng
  trấn). Chạm / nút quay lại để bỏ qua; giảm chuyển động → màn tải. Trường đặc tả mới `crane` (mặc định giữ cảnh cũ).
- **Trong app vẫn màn tải cũ** (`CRANE_IN_APP = false`) tới khi có thiết kế màn mây + lớp chữ — phiếu
  `docs/phieu_thiet_ke/2026-11-15-cuoi-hac.md` (chờ thiết kế).
- Luật: R-HANH-2, R-HANH-5 (mới), R-MAN-2.

## 2026-11-15.7 — Cổng Trấn dài thêm, cổng xuống núi cao 8 m, đèn hai bên lối, vòng sáng "Về nhà", bỏ mái cổng nam

- Loại: cảnh 3D — **bố cục**. Phiên code V-20261114-39 làm thay `/canh`; người dùng: "cách bài trí đèn … ngay đường đi,
  cổng đang quá thấp, … mở rộng dài lên 1 chút"; "bỏ mái chính giữa ở quảng trường"; "về nhà … 1 vòng sáng nhỏ trên đó có
  chữ như các game"; "nơi bắt đầu … luôn là từ cổng Khởi Nguyên Trấn". **Đã duyệt 2026-11-15.**
- Cổng xuống núi (0; 41) cao 6,6 → **(0; 51) cao 8**; lối `paths[0]` tới z 47, khu "Cổng Trấn" tới z 51; nền lát + cỏ +
  chiếu nghỉ (−3; 51)…(3; 56); bậc xuống núi (0; 56→77). Đèn đá 4 trên nền lát → **6 đèn (±8,6; 35,5 / 41,5 / 47,5)** trên cỏ.
- Cổng nam Quảng Trường bỏ mái ngói (`walls.gates[].roof: false` — mới, mặc định có mái), giữ khung gỗ + biển.
- Bỏ biển gỗ "Xuống núi · Về nhà" → **vòng sáng nhỏ + chữ nổi** (`portals[].label` — mới): trấn "Về nhà" (0; 54),
  Nhà của ta "Khởi Nguyên Trấn". `web/src/scene/vongCong.ts`, 4 draw call / cổng.
- Chỗ xuất phát `player.start` (0; 36) → **(0; 48)**; `player.arriveAtStart: true` (mới) — về trấn bằng vòng trận cũng đứng ở đây.
- Luật: R-VA-1, R-NPC-1, R-HUD-4, R-HANH-2, R-HANH-4, R-NHA-1, R-BANDO-2. `scene:check` không lỗi; nhìn từ trên 133 draw call.
- Ảnh: `screens/Canh-cong-tran-vong-ve-nha.png`, `screens/Canh-cong-nam-bo-mai.png`.

## 2026-11-15.3 — Tiểu Mặc đứng ngay bên phải bảng nhiệm vụ

- Loại: cảnh 3D — **bố cục**. Phiên code V-20261114-36 làm thay `/canh`; người dùng: "ý tôi Tiểu Mặc phải bên phải ngay
  vị trí nhiệm vụ hằng ngày hiện tại". **Đã duyệt 2026-11-15.**
- `npcs[tieu-mac]` (−7,5; 24) 45° → **(−4,4; 19) 0°** (nhìn nam, cùng hướng bảng): ngay bên phải `props[bang]`
  (−7,5; 18,8, giữ nguyên), cách mép bảng 1,4 m, sát mép tây lối chính; cách cửa Tạp hoá 11,6 m.
- Hai nút gần nhau: "Xem bảng" / "Nói chuyện" cùng trong tầm → chỉ hiện nút của vật gần hơn (cách đều → "Xem bảng").
  Thoại Tiểu Mặc: "cái bảng ngay bên cạnh Tiểu Mặc đây".
- Luật: R-NPC-1, R-NPC-2, R-NV-1, R-NV-3. `scene:check` không lỗi; draw call không đổi.
- Ảnh: `screens/Canh-tieu-mac-canh-bang.png`.
## 2026-11-15.4 — Bản đồ nhỏ hình vuông, to hơn

- Loại: giao diện (HUD). Phiên code V-20261114-37; người dùng: "bản đồ nên là hình vuông và to hơn". **Đã duyệt 2026-11-15.**
- Bản đồ nhỏ tròn 104 / 96 px → **vuông bo góc 12 px, cạnh 148 px (dọc) / 128 px (ngang)**; giữ giấy cổ, viền vàng, vành kính.
  Mặt bằng xoay trong khung cắt vuông; 30 m theo nửa cạnh; dấu "B" và dấu mép nằm trên cạnh vuông; chạm cả khung mở bản đồ lớn.
- Luật: R-BANDO-1, R-BANDO-3, R-DIEU-1. Canvas cần vẽ lại `BanDoVung-HUD-*`, `BanDoVung-nho-trang-thai`, token
  `size.minimap-*` (`docs/testing/gui_thiet_ke_2026-11-15.md`).
- Ảnh: `screens/BanDoVung-nho-vuong-doc.png`.

## 2026-11-15.6 — Truyền Tống Đài lên đầu Thiên Bậc, Trà lâu sang bãi đông cạnh Đồi Chè

- Loại: cảnh 3D — **bố cục**. Phiên code V-20261114-38 làm thay `/canh`; người dùng: "đài truyền tống nên dời lên vị trí của
  trà lâu hiện tại"; Trà lâu "cạnh Đồi Chè (bãi đông)"; sân đài cũ "dùng sau" → khu **Sân Đông**. **Đã duyệt 2026-11-15.**
- `teleport.center` (30; −9) → **(0; −61,5)** đầu Thiên Bậc; bục Thượng Trấn `[-14,-67]` → `[-14,-70]`; khu "Thượng Trấn" →
  "Truyền Tống Đài". Mặc Ông (6,5; −55,5) nhìn 295°; 2 đèn đá → (±4,6; −54,2).
- Phẩm Minh Các (0; −60) 0° → **(37; −36) 270°** nhìn ra Đồi Chè; bục mới `[30,-46.5]→[44,-24]` y 0; lối lát (27,5; −36) →
  (30,4; −36); cờ Trà (30; −44,5).
- Sân đài cũ giữ tường / cổng, để trống: khu "Sân Đông"; biển cổng: đông Quảng Trường "Sân đông", cổng bắc sân "Sân đông" /
  "Trà lâu · Đồi Chè", cổng bắc Quảng Trường "Lên Đài truyền tống". Thoại Tiểu Mặc, tin đồn nhạc theo chỗ mới.
- Luật: R-VA-1/3/4, R-NHAC-2, R-HANH-2, R-BANDO-2/3. `scene:check` không lỗi; 148 draw call / 149 164 tam giác. Canvas 3D bản 58.
- Ảnh: `screens/Canh-dai-dau-thien-bac.png`, `screens/Canh-tra-lau-doi-che.png`.

## 2026-11-15.5 — Tiểu Mặc + bảng nhiệm vụ ra bên phải tiệm Tạp hoá

- Loại: cảnh 3D — **bố cục**. Phiên code V-20261114-35 làm thay `/canh`; người dùng: "vị trí Tiểu Mặc và bảng nên đặt ở bên
  phải của tiệm Tạp hoá". **Đã duyệt 2026-11-15.**
- `npcs[tieu-mac]` (−2,4; 8) 15° → **(−7,5; 24) 45°**; `props[bang "Nhiệm vụ hằng ngày"]` (2,9; 7) → **(−7,5; 18,8)**, quay 0°.
  Phía bắc Tạp hoá (bên phải khi đứng trên lối nhìn vào mặt tiệm), người chơi từ (0; 36) đi lên thấy ngay. Nút "Nói
  chuyện" / "Xem bảng" / "Vào tiệm" cách nhau ≥ 5,2 m. Thoại Tiểu Mặc nhắc bảng cạnh Tạp hoá. Tiểu Khất (chưa vào cảnh)
  sẽ ngồi ở một góc Quảng Trường (người dùng chọn).
- Luật: R-NPC-1, R-NPC-2, R-NV-1, R-NV-3. `scene:check` không lỗi; draw call không đổi.
- Ảnh: `screens/Canh-tieu-mac-tap-hoa.png`.

## 2026-11-14.34 — Tiểu Mặc + bảng nhiệm vụ đón ở cổng nam Quảng Trường

- Loại: cảnh 3D — **bố cục**. Phiên code V-20261114-33 làm thay `/canh`; người dùng nhờ dời Tiểu Mặc và bảng nhiệm vụ để
  vào từ cổng Quảng Trường là thấy và dùng được ngay. **Đã duyệt 2026-11-14.**
- `npcs[tieu-mac]`: (7,6; 13,6) rotY 180 → (−2,4; 8) rotY 15, nhìn về cổng. `props[bang "Nhiệm vụ hằng ngày"]`:
  (5,5; 15,2) rotY 180 → (2,9; 7) rotY 0, mặt nhìn cổng. Hai vật hai bên lối chính, cách nhau 5,4 m — nút "Nói chuyện"
  và "Xem bảng" không chồng nhau. Câu thoại Tiểu Mặc "cổng trăng kia" → "cổng trấn kia".
- Luật: R-NPC-1, R-NPC-2, R-NV-1, R-NV-3. `scene:check` không lỗi; draw call không đổi.
- Ảnh: `screens/Canh-cong-nam-quang-truong.png`.

## 2026-11-14.33 — Đồi Chè + Vườn Bia + 2 cổng trăng (hai bên Thiên Bậc)

- Loại: cảnh 3D — **bố cục** + vật mới. Ai làm: phiên code V-20261114-30 làm thay vai thiết kế (`/canh`), người dùng nhờ
  dựng khu tiện ích hai bên cầu thang lên trà lâu; chọn Đồi Chè + Vườn Bia, bia khắc đoạn thơ có ý nghĩa, mở thêm cổng.
  **Đã duyệt 2026-11-14.**
- Cổng trăng z −22 tâm x 30 rộng 5 (sân Truyền Tống Đài → bãi đông, biển trong "Đồi Chè" / ngoài "Đài truyền tống");
  cổng trăng z −32 tâm x −33 rộng 5 (cổng hậu Tàng Thư Các → Vườn Bia, biển trong "Vườn Bia" / ngoài "Thư viện").
- Đồi Chè: 3 bậc đất y 0,9 / 2,7 / 4,5 (x 8…26,6, z −36,5…−49), bậc đá phụ (27,5; −36,5)→(27,5; −46,8), 18 bụi chè,
  đèn đá, biển gỗ. Vườn Bia: bục phẳng x −48…−18, z −49…−35; rùa đội bia (−33; −43) + 8 bia — mỗi bia một câu học tập
  (Luận Ngữ, Đạo Đức Kinh, Hàn Dũ, Nhan Chân Khanh, Trường ca hành, Vương Chi Hoán) chữ Hán + pinyin + nghĩa Việt, mặt sau
  phiên âm Hán Việt (nội dung học — R-HUD-4). 5 lối lát, 2 khu mới. Rừng tùng (0; −62) 12 → 7 cây (bù ngân sách).
- Vật mới `bia` / `bia-rua` (`vat_bia.ts`, từ mẫu Catalog). Luật: R-VA-1, R-BANDO-2. `scene:check` không lỗi.
  Nhìn từ trên 131 → 143 draw call, 146 790 → 149 822 tam giác (còn dư < 200 tới trần 150k).
- Ảnh: `screens/Canh-vuon-bia.png`, `screens/Canh-doi-che.png`. Canvas 3D bản 57.
## 2026-11-14.32 — Cổng đầu lối xuống núi hạ còn 6,6 m, biển "Khởi Nguyên Trấn"

- Loại: cảnh 3D — **ngoại hình** (cổng) + chữ biển. Ai làm: phiên code V-20261114-32 làm thay vai thiết kế (`/canh`).
  Người dùng: "cổng xuống núi đang quá cao và tên biển nên là khởi nguyên trấn". **Đã duyệt 2026-11-14 (theo yêu cầu
  trực tiếp).**
- `gates[cong-xuong-nui]`: thêm **`height: 6.6`** (trường mới — cổng cỡ người, không nhân `buildingStyle.heightScale`
  1,6). Nóc mái giữa ~14,6 m (xà thấp 9,9 m) → **6,6 m** (ngang Tạp hoá ~6 m); lòng cổng 5 × **3,5 m** (cao hơn nhân
  vật và camera góc gần ~2,5 m); gian bên 3,5 → **2 m** (bề ngang tổng 15,3 → 12,3 m, mái không bè); mái giữa 1,1 m,
  mái bên thấp hơn xà giữa. Vị trí (0; 41), quay 180°, rộng 5, mái #3b3f44, bốn trụ va chạm giữ nguyên chỗ lối.
- Biển: `title` "Xuống núi" → **"Khởi Nguyên Trấn"** (mặt nhìn về trấn); thêm **`backTitle` "Khởi Nguyên Trấn"** (mặt
  nhìn xuống bậc — người đi từ nhà lên thấy tên trấn; trước đây mặt này không có biển). Biển gỗ cạnh lối giữ "Xuống
  núi · Về nhà". Không chữ Hán (R-HUD-4).
- Cổng khác (không `height`, không `backTitle`) dựng như cũ. Portal sang Nhà của ta không đổi.
- Luật: R-NHA-1, R-HUD-4 sửa ví dụ (cổng "Xuống núi" → biển "Khởi Nguyên Trấn") — Xác nhận `chờ`, chưa đồng bộ online.
  `scene:check` không lỗi.
- Code: `scene/gate.ts` `gateLayout` (bố cục dọc, test `gate.test.ts`), `spec.ts` `GateSpec.height` / `backTitle`,
  `specCheck.ts` (height 6–12 m).
- Ảnh trước / sau (trong phiên, không đăng Canvas 3D): góc ảnh người dùng `?nv=0,30&cam=0,4.2,25&tam=0,40`, góc xa
  `?nv=0,31&cam=0,7,18&tam=0,38`, mặt sau từ bậc `?nv=0,44&cam=0,-1.5,50&tam=0,41`.
- File: `scene/scene.json`.

## 2026-11-14.29 — Quây tường Truyền Tống Đài, dời đài + cổng lên bắc, cổng trăng mới vào sân Mặc Trì

- Loại: cảnh 3D — **bố cục**. Ai làm: phiên code V-20261114-26 làm thay vai thiết kế (`/canh`). Người dùng: "khu truyền
  tống vẫn chưa quây tường … dịch truyền tống vừa cửa của nó sang trái, bên cạnh mở thêm 1 cửa, suy nghĩ xem cửa đó nên
  đến đâu". **Đã duyệt 2026-11-14** (giữ Mặc Trì; biển / chữ trang trí chỉ tiếng Việt).
- `walls.gates` tường đông Quảng Trường (x 17): cổng trăng "Đài truyền tống" tâm z 0 → **−9** (lối z −11,3 … −6,7); cổng
  trăng mới tâm **z 8** rộng 6,4 (lối z 5,7 … 10,3), biển tây (phía Quảng Trường) "Mặc Trì", đông "Quảng trường".
- `wallSegments` thêm: sân Truyền Tống Đài x 17 … 42, z −22 … 3 ((17;−22)→(17;−17), (17;−22)→(42;−22), (42;−22)→(42;25),
  tường ngăn (17;3)→(42;3)); sân Mặc Trì x 17 … 42, z 3 … 25 ((17;17)→(17;25), (17;25)→(42;25)). Mỗi sân chỉ thông ra
  Quảng Trường.
- `teleport.center` (30; 0) → **(30; −9)** (về trấn đứng (21,8; −9)); NPC `su-phu` (21,5; −4,5) → (21,5; −13,5); 2 đèn đá
  (20; −12,6), (20; −5,4).
- Sân mới **Mặc Trì** (ao luyện chữ, điển Vương Hy Chi): ao 10 × 6 tâm (31; 15) + ngỗng; đình `mac-tri-dinh` (38,5; 15)
  4 × 4 quay 270°; đá khắc "Mặc Trì" (25; 15) quay 270°; 2 bồ đoàn (28,5 / 33,5; 19,4) nhìn ao; liễu (25,2; 10,8),
  (37,5; 20); mai (20; 22,5), (40; 5,5); 2 đèn đá (20; 5,4), (20; 10,6); lối lát z 8 (cổng → đình), x 23 và z 21 vòng ao.
  `site.areas`: Truyền Tống Đài [17,−22]→[42,3]; thêm "Mặc Trì" [17,3]→[42,25] (không chữ Hán).
- `terrain.plateaus`: bục lát [17,−10]→[41,10] → [16,−23]→[43,4]; thêm bục cỏ [16,2]→[43,26]. Cây (12,5; 10) → (12,5; 13)
  (khỏi chắn cổng mới). `terrain.size` 300 → 272 (bỏ lưới ngoài mép vực dưới biển mây — bù tam giác, hình không đổi).
- Luật: R-VA-1, R-HANH-2, R-BANDO-2, R-BANDO-3 sửa ví dụ toạ độ — Xác nhận `chờ`. `scene:check` không lỗi. Góc trên cố
  định (0,270,0): 128 draw call / 148 336 tam giác → 132 / 146 278.
- Phương án khác (chưa làm): lối sang Hậu Sơn; Dược Viên; Mặc Trì "có ích" (bồ đoàn ngồi ôn, nước màu mực — **cần code**).
- Canvas 3D: bản 56 (trước khi bỏ chữ Hán — chưa đăng lại). Ảnh: `screens/Canh-truyen-tong-quay.png` (góc ảnh người dùng
  `?nv=10,0&cam=3,3.6,1&tam=30,0`), `screens/Canh-mac-tri.png` (`?nv=23,8&cam=19,7,4&tam=33,16`).
- File: `scene/scene.json`, ảnh trên.
## 2026-11-14.31 — Xoay cách bày Kỳ Văn Uyển 90°: bàn dài chạy bắc – nam

- Loại: cảnh 3D — **bố cục**. Ai làm: phiên code V-20261114-29 làm thay vai thiết kế (`/canh`). Người dùng: "trình bày
  hãy xoay hướng 90 độ khu vui chơi" (ảnh đứng gần cổng trăng x −17, z 4 nhìn vào sân). **Đã duyệt 2026-11-14.**
- Xoay theo chiều kim đồng hồ nhìn từ trên (bắc → đông) quanh tâm cụm bàn (−34; 7,5). `gameTables[].rotY` 0 → **270**:
  bàn cờ (−34; 4) → **(−30,5; 7,5)** (phía đông, gần cổng trăng), bàn Đấu chữ (−34; 11) → **(−37,5; 7,5)**; 3 chỗ mỗi bàn
  ở z 5 / 7,5 / 10, ghế tây (nhìn đông) + ghế đông (nhìn tây); lối giữa hai bàn 4,2 m, thẳng lối lát x −33 từ phía bắc.
- Biển trò: "Cờ caro" (−29,5; 4) → **(−30,5; 2,6)** (đầu bắc bàn cờ), "Đấu chữ" (−29,5; 11) → **(−37,5; 12,4)** (đầu nam
  bàn Đấu chữ) — vẫn `rotY` 90 nhìn về cổng, đặt so le để từ cổng không che nhau.
- `lanternStrings`: 4 dây đông – tây (x −45,2 → −22,8 ở z 0,5 / 5 / 9,5 / 14) → **bắc – nam** z −0,5 → 15,5 ở x −40,75 /
  −36,25 / −31,75 / −27,25 (ngắn hơn: sân hẹp chiều nam – bắc, tường nam z 17).
- `props` đèn đá (−37; −3,5), (−29; −3,5) → **(−23; 0,5), (−23; 7,5)** hai bên lối cổng trăng. `trees.yard` mai
  (−43,5; 13,5), (−24,5; 13,5) → **(−45; 1,5), (−45; 13,5)** làm nền phía tây.
- Code: không trường mới (`rotY` bàn đã có — camera bàn, thẻ bộ thủ, tay đặt quân, vật cản theo góc bàn); `tableSlots`
  gói hướng ghế về [0; 2π).
- Luật: R-GIAO-1, R-GIAO-2, R-NGOI-1, R-BANDO-1, R-BANDO-2 sửa mô tả / ví dụ toạ độ — Xác nhận `chờ`. `scene:check` không
  lỗi. Góc trên (`?view=tren`, sau khi gộp .29 / .30): 131 draw call / 146 118 tam giác (xoay không đổi draw call; trước
  gộp 136 / 150 424 → 136 / 149 744).
- Ảnh: `screens/Canh-ky-van-cong.png` (góc ảnh người dùng `?nv=-19.5,4&cam=-19,3.2,4&tam=-34,7.5`),
  `screens/Canh-ky-van-tren.png` (`?cam=-34,38,8.5&tam=-34,7.5`). Canvas 3D chưa đăng lại.
- File: `scene/scene.json`, ảnh trên.
## 2026-11-14.30 — Biển, tên nơi, chữ trang trí chỉ tiếng Việt (luật mới R-HUD-4)

- Loại: cảnh 3D (chuỗi) + giao diện + luồng/luật. Ai làm: phiên code V-20261114-28 làm thay vai thiết kế (`/canh`,
  `/ui-design`). Người dùng: "bắt đầu từ nay các bảng hay tên trong game không được có tiếng Trung, ví dụ bảng '歸家 ·
  Xuống núi · Về nhà' chỉ nên có tiếng Việt" — áp cho biển, tên nơi / khu, vòng trận, câu đối / ấn son / chữ trang trí.
  **Đã duyệt 2026-11-14 theo luật mới của người dùng.** Chữ Hán chỉ còn ở nội dung học (thẻ bộ thủ, màn ôn, Đấu chữ, sổ
  từ HSK, mặt sau đồng xu khắc bộ vừa học).
- `scene/scene.json`: biển gỗ `歸家|Xuống núi · Về nhà` → "Xuống núi · Về nhà"; cổng đá bỏ `hanTitle` 下山 (biển
  "Xuống núi"); cổng trăng (tay, at 4) "Khu vui chơi · 棋文苑" → **"Khu vui chơi"**; cổng trăng (tay, at −6) "Sân chơi ·
  Thư viện" → **"Thư viện"** (người dùng: khu vui chơi đã có cổng riêng); cờ Tạp hoá `sign` 雜 → "Tạp hoá" (cờ dọc
  "TẠP HOÁ"). `site.han`, `areas[].han` giữ làm dữ liệu, **không hiển thị** ở đâu nữa.
- Cảnh vùng: `nha-ta.json` bỏ `teleport.text` 我家; `giang-nam.json` bỏ `hanTitle` 江南, cờ 筆 / 綢 → "Bút" / "Lụa",
  biển cổng 小園 → "Tiểu Viên"; `bong-lai.json` bỏ `hanTitle` 蓬萊; `rung-truc.json` cờ 竹 → "Trúc", đá khắc 曲水流觴 →
  "Khúc thuỷ lưu thương", 望竹 → "Vọng Trúc"; `to-lua.json` cổng 陽關 → "Dương Quan", đá thơ → "Ra Dương Quan rồi,
  vắng cố nhân", cờ 驛 / 市 → "Trạm" / "Chợ", bảng 市估 → "Giá chợ"; `truong-thanh.json` cổng 長城 → "Trường Thành",
  tường thơ → "Hoàng Hà xa tít giữa mây trắng" / "Chẳng để ngựa Hồ vượt Âm Sơn", cờ 帥 / 長 / 城 → "Soái" / "Trường" /
  "Thành"; `tu-cam-thanh.json` biển cổng 午門 / 坤寧門 / 太和門 / 文華門 / 武英門 → "Ngọ Môn" / "Khôn Ninh Môn" / "Thái Hoà
  Môn" / "Văn Hoa Môn" / "Võ Anh Môn", cờ 紫 / 禁 → "Tử" / "Cấm", bảng 金榜 → "Bảng vàng". `text` của bồn hoa (梅 蘭 菊
  竹) và pháp bảo (葫 扇 …) giữ — chỉ là mã chọn hình, không vẽ chữ.
- Vòng trận: phù hiệu 起源 / 我家 → **hoa văn 8 cánh** (vòng ngoài + vòng trong + 8 cánh nhọn + tâm tròn);
  `teleport.text` mặc định rỗng, có thì tên Việt ≤ 14 ký tự. Nhật quỹ: 12 giờ 子丑寅… → Tý, Sửu, Dần, Mão, Thìn, Tỵ, Ngọ,
  Mùi, Thân, Dậu, Tuất, Hợi. Tranh chữ (đồ trang trí) 書 → "Học".
- Giao diện (HUD web + màn Flutter): màn tải bỏ dòng chữ Hán lớn (chỉ tên Việt); thẻ bản đồ "蓬萊 Bồng Lai — sắp mở" →
  "Bồng Lai — sắp mở"; bảng nhiệm vụ tiêu đề 日課榜 → "Nhiệm vụ hằng ngày" (Lora 28 `jade`), triện 畢 → "Xong · hôm
  nay"; nhãn nút "Nhiệm vụ hằng ngày 日課榜", "Tạp hoá 雜貨" → bỏ chữ Hán; Tạp hoá bỏ ấn son 雜貨, bỏ chữ Hán góc thẻ
  vật và giá chữ Hán ("一百六十文"); Trang trí bỏ chữ Hán góc thẻ và 園 / 院 / 房 ở đầu bảng; danh mục sách 藏書閣 →
  "Tàng Thư Các" (Lora 24); cuộn Ngồi ôn ấn son 溫故 → "Ôn"; đồng xu mặt trước bỏ 文 錢 (trơn); kênh chung bỏ 傳音; bảng
  cách chơi / Khu tự học bỏ 五子棋 / 鬥字 / 自習 / 典書. Cầu nối `openShop` bỏ `han`, `priceHan` (`docs/bridge.md`).
- Giữ (nội dung học): thẻ bộ thủ, màn ôn, Đấu chữ (bộ thủ + nghĩa, thẻ 木 minh hoạ trong bảng cách chơi), sổ từ HSK
  (bìa số cấp 一…六, "简体"), bài học `zones/`, mặt sau xu khắc bộ vừa học, câu thoại dạy chữ.
- Tài liệu: `docs/screen_specs.md`, `docs/components.md` thêm ghi chú R-HUD-4 ở đầu (ghi đè chữ Hán trang trí trong các
  mục cũ — 日課榜, 畢, 藏書閣, 雜貨, 溫故, 文錢, 傳音, 自習, 典書, 五子棋 / 鬥字, 我家, 園; chưa sửa từng dòng); `l10n/vi.arb`
  bỏ `siteHan`, `areaHan*`, sửa mô tả `siteName`, `chatChannel`, `reviewScrollSeal`, `shopName`, `homeName`,
  `studyGuideTitle`; `scene/phong_cach.md` (không dùng `hanTitle`), `scene/hanh_trinh.md` (phù hiệu hoa văn).
- Luật: thêm **R-HUD-4**; sửa ví dụ R-VA-5, R-NPC-3/4/5, R-HANH-2, R-GIAO-1, R-CO-1, R-NHA-1, R-NHA-4, R-TIEN-1/4/6,
  R-BANDO-3 (dấu "B" thay 北), R-MAN-2 — Xác nhận `chờ`, chưa đồng bộ online. `scene:check` bắt chữ Hán ở chỗ hiển thị.
  `scene:check`: 8 cảnh **Không có lỗi**.
- Ảnh: chụp so trước / sau (biển gỗ, cổng Xuống núi, vòng trận, Tạp hoá, cổng trăng, nhật quỹ, màn tải) trong phiên —
  không đăng Canvas 3D.
- File: `scene/scene.json`, `scene/{nha-ta,giang-nam,bong-lai,rung-truc,to-lua,truong-thanh,tu-cam-thanh}.json`,
  `scene/phong_cach.md`, `scene/hanh_trinh.md`, `docs/screen_specs.md`, `docs/components.md`, `l10n/vi.arb`.

## 2026-11-14.28 — Biển cổng trăng mới phía Quảng Trường: "Khu vui chơi"

- Loại: cảnh 3D — chuỗi. Người dùng: "tên biển nên đổi thành khu vui chơi hay gì đó". `walls.gates` (tay, at 4) `signs.dong`
  "Kỳ Văn Uyển · 棋文苑" → **"Khu vui chơi · 棋文苑"**. **Đã duyệt 2026-11-14.** Luật: không đổi. File: `scene/scene.json`.

## 2026-11-14.27 — Cổng trăng thứ hai trên tường tây Quảng Trường, ngang bàn chơi (sửa .24 đặt nhầm tường)

- Loại: cảnh 3D — **bố cục**. Ai làm: phiên code V-20261114-24 (làm lại) làm thay vai thiết kế (`/canh`). Người dùng gửi
  ảnh mới: đứng trong Quảng Trường nhìn về tây — chỗ muốn mở cổng là khúc tường có hai ô cửa sổ bên trái (phía nam) cổng
  trăng cũ. **Sửa 2026-11-14.24 đặt nhầm tường** (cổng ở tường ngoài x −51). **Đã duyệt 2026-11-14** (người dùng chọn chỗ
  trong ảnh, cổng trăng, bỏ cổng nhầm).
- `scene.json`: bỏ `wallSegments[1].gate` (cổng trăng x −51 tâm z −26,5) và lối lát (−51,5; −26,5) → (−59; −26,5) — tường
  ngoài x −51 kín như trước .24. `walls.gates` thêm cổng `tay` tâm z 4 (giữa hai ô cửa sổ, ngang bàn cờ z 4), rộng 6,4,
  cổng trăng như cổng tây cũ (lối 4,6 m, z 1,7 … 6,3); biển đông (phía Quảng Trường) "Kỳ Văn Uyển · 棋文苑", tây (phía sân
  chơi) "Quảng trường". Hai ô cửa sổ khúc đó tự nhường chỗ cho khe cổng (khúc −2,8 … 0,8 giữa hai cổng không còn cửa sổ;
  khúc 7,2 … 17,25 còn một ô ở z ≈ 12,2). Sân Kỳ Văn Uyển đã lát kín → không thêm `paths`.
- Sau tường (x −18 … −22): trống. Gần nhất: cột dây đèn lồng (−22,8; 5) (cách lối 5,8 m vào trong, đi thẳng z 4 lách qua
  được), biển "Cờ caro" (−29,5; 4) — nhìn qua cổng thấy ngay; ghế bàn cờ gần nhất x −31,5 (cách cổng > 14 m, ngoài tầm
  "Vào bàn" 1,5 m); mai (−24,5; 13,5), đèn đá (−29; −3,5) không chạm. Không NPC.
- Luật: R-VA-1 (bỏ ví dụ cổng x −51; thêm ví dụ cổng mới), R-GIAO-1 (lối vào thứ hai) — Xác nhận `chờ`. `scene:check`
  không lỗi. Draw call nhìn trên 137 → 136 (tam giác 150 456 → 150 424); góc ảnh người dùng 58 → 57.
- Canvas 3D: bản 55 ("main + V-24 sửa cổng"). Góc ảnh người dùng `?nv=-6,3&cam=1,3.5,3&tam=-17,3`; từ sân chơi
  `?nv=-24,6&cam=-30,3.5,7&tam=-17,4`.
- Ảnh: `screens/Canh-cong-ky-van.png` (chụp lại, góc ảnh người dùng).
- File: `scene/scene.json`, ảnh trên.

## 2026-11-14.26 — Khởi Nguyên Trấn: màu về như cũ, giữ hiệu ứng mềm

- Loại: cảnh 3D — **ngoại hình**. Ai làm: phiên code V-20261114-25 làm thay vai thiết kế (`/canh`). Người dùng: "đổi màu
  sắc về như cũ", chọn **chỉ màu, giữ hiệu ứng mới**. **Đã duyệt 2026-11-14** (ảnh so 3 cột cũ | Xuân ấm | mới, 5 góc).
- `scene.json` (Khởi Nguyên Trấn):
  - 53 mã màu về giá trị trước 2026-11-14.23: trời (`#5D86B5` · `#A8C0D6` · `#F0D9B0`), sương `#C3CBD4`, đèn (trời `#DFE8FF`,
    đất `#6B5A48`, nắng `#FFE2B8`), nền đá `#727A7E`, tường `#E8E1D2` + đỉnh `#4F5A63`, cả `buildingStyle`, mái 3 nhà, cây,
    mây, đất / cỏ / đá, 3 lớp núi xa, biển mây. `fog` 70–280 → 60–260; `light.hemiIntensity` 1,1 → 0,8, `sunIntensity`
    0,8 → 0,95. Màu vật mới của .25 (cổng 下山, biển gỗ) giữ nguyên.
  - Trường mới: `look.colorPipeline: "cu"` (đường màu cũ — ColorManagement tắt như trước, cùng mã hex ra đúng màu ảnh cũ;
    mặc định `"chuan"`), `look.skyBands {mid 0,03; top 0,25}` (vòm trời: màu đỉnh tới sớm, gần nền gradient cũ khi nhìn
    ngang; mặc định 0,3 / 1), `look.vignetteColor #2E3640` (mặc định `#3C2834` như trước).
  - Màu hiệu ứng hợp tông cũ: `look.aoTint #6B5A70 → #5E626A`, `glowSize 0,35 → 0,15`, `mist.color #F1E6D6 → #F4F1EA`,
    `water.shallow / deep → #6A9AAE / #3D6E86`, `vignette 0,35 → 0,25`. Giữ: bụng mây, hoa, quầng đèn, bọt nước.
  - Giữ mọi hiệu ứng: vật liệu mềm, bóng nướng, cỏ hoa gió, nước nông–sâu + gợn + bọt, cây tán tròn, mây phồng, vòm trời,
    quầng đèn, vignette, gộp khối. Bảng A Xuân ấm thôi dùng cho trấn (`phong_cach.md`).
- Đo so ảnh "trước" (chênh TB 0–255, 600 × 400): Quảng Trường 12 (Xuân ấm 46), Cổng Trấn 19 (43), Thiên Bậc 15 (31), Hậu
  Sơn 15 (27), trên xuống 19 (36); phần còn lại chủ yếu là hiệu ứng (vignette, tán tròn, đất mượt).
- Luật: không chạm. `scene:check`: 8 cảnh "Không có lỗi". Draw call / tam giác không đổi vì màu (cùng cách đo trước khi
  rebase .25: góc chơi 68 / 89k, trên 136 / 149k); sau rebase .25: góc chơi `?nv=0,6` 68 / 90,3k, trên 137 / 150,5k, cả sân
  87 / 127,1k.
- Cần code: `look.colorPipeline`, `look.skyBands`, `look.vignetteColor` — làm trong cùng việc.
- Canvas 3D: https://claude.ai/artifact/TyJxrgsBcj5ryHakv7c1so (bản 54, main + V-25 màu cũ).
- Ảnh: `screens/Canh-mem-{tren,quang-truong,cong-tran,thien-bac,hau-son}.png` (chụp lại; Cổng Trấn góc chuẩn nay nhìn qua
  cột cổng 下山 của .25).

## 2026-11-14.25 — Lối xuống núi: cuối lối Cổng Trấn thay ngõ về nhà

- Loại: cảnh 3D — **bố cục** + **ngoại hình**. Ai làm: phiên code V-20261114-23 làm thay vai thiết kế (`/canh`), người dùng:
  "rời vị trí về nhà sang hướng cuối con đường… không phải 1 ngôi nhà mà là 1 cái gì đó gợi xuống núi". **Đã duyệt
  2026-11-14** (giữ cổng như hiện tại, giữ 2 đôi đèn, biển mây phía nam).
- `scene.json` (Khởi Nguyên Trấn):
  - Bỏ (của .20): `paths` ngõ (−4; 36) → (−19; 36); 4 `wallSegments` khoảnh (−25 … −19) × (32,5 … 39,5) + cổng "Nhà của ta
    我家"; `trees.groves` tùng (−22; 36); `site.areas` Cổng Trấn `from` [−26, 17] → [−15, 17].
  - Thêm: `gates` "cong-xuong-nui" (bài phường 3 gian) tại (0; 41) quay 180°, lòng 5 m, biển 下山, mái #3b3f44; `props`
    đèn đá (±4,6; 39,4) (đôi thứ hai, đôi cũ (±4,5; 27,5) giữ), biển gỗ `bien-go` (3,4; 37,6) quay 180°
    "歸家 · Xuống núi · Về nhà"; `terrain.stairs` (0; 41) → (0; 62) rộng 3,6 (dốc 25°); `terrain.plateaus` thung mây y −10
    (−24 … 24 × 56 … 80) + (−44 … 44 × 80 … 150), blend 7,5 — dưới biển mây (−8), bậc đổ xuống mây.
  - Đổi: `paths` lối chính (0; 17) → (0; 40) thành → (0; 37) (đầu tròn của lối không đè đầu bậc — nếu không bậc đầu dốc 38°,
    kẹt); `terrain.peaks` bỏ 5 đỉnh phía nam (−9,4; 77,9), (18,4; 77,5), (−0,2; 85,3), (13; 91,3), (−18,7; 89) để thấy biển
    mây; `groves` tùng (0; 84) w 110 tách thành (−50; 80) + (50; 76), 20 × 24, mỗi cụm 3.
  - `portals` → `nha-ta`: vùng chạm (−1,8; 43,2) … (1,8; 47) (xuống ~5 bậc), chỗ tới (0; 38,4) quay 180° (giữa đôi đèn mới,
    nhìn về trấn). `nha-ta.json` không đổi.
- Luật bị chạm: R-NHA-1 (lối xuống núi thay ngõ + cổng gỗ), R-HANH-4 (ví dụ), R-BANDO-2 (ví dụ (0; 45)) — đã sửa sổ trong
  cùng việc (chờ đồng bộ).
- `scene:check`: cả 8 cảnh "Không có lỗi". Draw call (headless 900×600, sau V-17): nhìn từ trên 127, góc chơi (0; 30) 52;
  trước khi rebase đo cùng cách: trên 148 → 147, góc chơi 68 → 69.
- Cần code: kiểu vật `bien-go` (biển gỗ chỉ đường hai mặt, `text` "Hán|Việt") — làm trong cùng việc.
- Canvas 3D: https://claude.ai/artifact/TyJxrgsBcj5ryHakv7c1so (bản 53, main + V-23) — `?nv=0,21&cam=0,3.4,16.5&tam=0,34`,
  `?nv=0,43&cam=0,5.5,37&tam=0,60`.
- Ảnh: `screens/Canh-loi-xuong-nui.png`, `screens/Canh-loi-xuong-nui-dau-bac.png`.
- File: `scene/scene.json`, hai ảnh trên.

## 2026-11-14.24 — Cổng trăng riêng trên tường tây khu vui chơi

- Loại: cảnh 3D — **bố cục**. Ai làm: phiên code V-20261114-24 làm thay vai thiết kế (`/canh`), người dùng: "ở chỗ tường
  ở khu vui chơi hãy mở riêng 1 cổng". **Đã duyệt 2026-11-14** (đúng chỗ trong ảnh, giữ chữ biển tạm).
- `scene.json` `wallSegments[1]` (tường tây x −51, z −32 … 17) thêm `gate`: cổng trăng tâm z −26,5, rộng 6,4, lối 4,6 m;
  biển tây "Sân chơi · Thư viện" / đông "Ra sườn núi". `paths` thêm (−51,5; −26,5) → (−59; −26,5) rộng 3,6. Cổng ra dải
  đất ngoài tường tây, nối vòng xuống Cổng Trấn.
- Luật: R-VA-1 (thêm ví dụ cổng mới), R-GIAO-1 (thêm lối vào). `scene:check` không lỗi. Draw call nhìn trên +2.
- Ảnh: `screens/Canh-cong-ky-van.png` (`?nv=-47,-25&cam=-42.5,4.2,-24.5&tam=-51,-26`).
- File: `scene/scene.json`.

## 2026-11-14.23 — Khởi Nguyên Trấn kiểu hoạt hình mềm, màu ấm (bảng màu A Xuân ấm)

- Loại: cảnh 3D — **ngoại hình** (không dời gì). Ai làm: phiên code V-20261114-17 làm thay vai thiết kế (`/canh`), người dùng:
  "giao diện bối cảnh ở các map đang rất xấu, nhiều game cùng thể loại làm rất đẹp mà không lag". **Đã duyệt 2026-11-14**
  (hướng hoạt hình mềm, bảng màu A, đường màu đúng chuẩn + vật liệu mềm, nhà giữ chỗ thay hình 3A, vignette + quầng đèn 4B).
- `scene.json`: trường mới `look` (`style: "mem"` + wrap / bóng / quầng nắng / mây / sương núi / hoa / gió / nước / quầng đèn /
  vignette); trời, sương, đèn, núi xa, biển mây, mây, cây, màu nhà, ngói, đất, cỏ (mật độ 1,5 → 5) theo bảng A — bảng đủ ở
  `scene/phong_cach.md` mục "Xuân ấm". Map khác không có `look` → giữ y nguyên.
- Bài trí: `scene/bai_tri/khoi-nguyen-tran.md` (mục đích từng nhà / vật — gộp V-07; không bỏ, không dời).
- Luật bị chạm: **R-HIEU-1** (mức Thấp: cỏ hoa thưa một nửa, nước không gợn, không sương chân núi, không vignette) — đã sửa sổ,
  chờ đồng bộ online. Va chạm, toạ độ nhà không đổi (R-VA-*).
- `scene:check`: 9 cảnh "Không có lỗi". Draw call / tam giác (Canvas 3D): góc chơi `?nv=0,6` 69 / 64,9k → **52 / 78,9k**;
  trên xuống 155 / 140,1k → **136 / 149,2k** (≤ 150 / ≤ 150k). Bench máy yếu giả lập chậm ~20–30 % — đo Android chờ người dùng.
- Cần code: không (code làm trong cùng việc — `docs/tasks/2026-11-14-canh-dep.md`, decisions/0005). Còn GĐ 2: khối vát + mái
  cong mẫu Catalog, các map khác.
- Canvas 3D: https://claude.ai/artifact/TyJxrgsBcj5ryHakv7c1so (bản 51; `&look=cu` xem đường dựng cũ).
- Ảnh: `screens/Canh-mem-{tren,quang-truong,cong-tran,thien-bac,hau-son}.png`; trước | sau: `docs/tasks/anh/2026-11-14-canh-dep-truoc-sau-*.jpg`.
- File: `scene/scene.json`, `scene/phong_cach.md`, `scene/bai_tri/khoi-nguyen-tran.md`, 5 ảnh trên.

## 2026-11-14.22 — Dời tùng che cầu thang ngoài Tàng Thư Các

- Loại: cảnh 3D — **bố cục**. Ai làm: phiên code V-20261114-22 làm thay vai thiết kế (`/canh`), người dùng: "dịch chuyển
  cây tùng hoặc làm sao đó để không bị che cầu thang lên tầng 2 thư viện". **Đã duyệt 2026-11-14.**
- `scene.json` `trees.yard[1]` (tung, scale 1,6): (−19,5; −21) → **(−19,5; −37)**. Dải giữa thang ngoài (x −22,3…−20,5) và
  tường khu (x −17) chỉ 3,5 m, tán vươn ~4,5 m → dời ra sườn đồi sau tường bắc: vẫn là nền xanh sau thang, không chạm
  chiếu nghỉ / cầu nối, không trên lối đi.
- Soát 8 cảnh: không còn cây nào gần thang ngoài. Luật: không đổi. `scene:check` không lỗi. Draw call không đổi.
- Ảnh: `screens/Canh-tung-cau-thang.png` (chân thang nhìn lên `?nv=-21.4,-12&cam=-21.4,3.2,-8.5&tam=-21.4,-24`).
- File: `scene/scene.json`.

## 2026-11-14.36 — Cổng Quảng Trường nam / bắc rộng + cao: cổng mái ngói lối 9 × 4 m

- Loại: cảnh 3D — **bố cục** + **ngoại hình**. Ai làm: phiên code V-20261114-19 làm thay vai thiết kế (`/canh`), người dùng:
  "khung lối đi của cổng như này đang rất hẹp" → chọn rộng + cao. **Đã duyệt 2026-11-14**; người dùng chọn **giữ cổng trăng**
  ở đông / tây (không đổi).
- `scene.json` `walls.gates` nam + bắc (`lau`): `width` 6,4 → **9,6** (lối 5,8 → **9 m**, x −4,5 … 4,5), `clearHeight`
  (trường mới) **4** (lối cao 3,2 → 4 m). Đỉnh trụ / mái cổng giữ 5,8 m (tường 5,2 + 0,6), biển gỗ giữa xà lối và mái —
  tường không phải nâng. Bậc lên Trà lâu (6,4 m) nằm trọn trong lối cổng bắc.
- Đông + tây: giữ cổng trăng rộng 6,4, lối 4,6 m (cổng trăng không mở được 9 m trên tường 5,2 — đỉnh vòm phải 9 m).
- Luật bị chạm: R-VA-1 (ví dụ cổng nam: lối 9 m, x 5 dừng z 16,1; thêm ví dụ cổng trăng đông / tây) — đã sửa sổ trong
  cùng việc.
- `scene:check`: cả 8 cảnh "Không có lỗi".
- Draw call: không tăng (đo bản thử 4 cổng mái ngói: góc chơi 89 → 88, nhìn trên 156 → 154).
- Cần code: không (trường `clearHeight` làm trong cùng việc).
- Canvas 3D: https://claude.ai/artifact/TyJxrgsBcj5ryHakv7c1so (bản 50 — bản thử 4 cổng mái ngói, trước khi người dùng chọn
  giữ cổng trăng đông / tây) — `?nv=0,-12.5&cam=0,3.2,-7.5&tam=0,-17` (cổng bắc).
- Ảnh: `screens/Canh-cong-rong-bac.png`, `screens/Canh-cong-rong-nam.png`.
- File: `scene/scene.json`, hai ảnh trên.

## 2026-11-14.35 — Ngõ về nhà: lối cạnh Tạp hoá vào Nhà của ta (cổng đi bộ)

- Loại: cảnh 3D — **bố cục**. Ai làm: phiên code V-20261114-16 làm thay vai thiết kế (`/canh`), người dùng nhờ "vào nhà ở chỗ
  lối đi gần tạp hoá". **Đã duyệt 2026-11-14** trên Canvas 3D (giữ nguyên, không dời cây tùng).
- `scene.json` (Khởi Nguyên Trấn):
  - `paths` thêm ngõ lát đá (−4; 36) → (−19; 36) rộng 2,2 — phía nam tiệm Tạp hoá, rẽ từ lối Cổng Trấn.
  - `wallSegments` thêm khoảnh tường vôi (−25 … −19) × (32,5 … 39,5) cao 3,6; mặt đông có cổng `lau` tại z 36, rộng 2,8
    (lối 2,2 m, cao 2,6 m), biển `dong` "Nhà của ta 我家".
  - `trees.groves` thêm tùng ×2 tại (−22; 36), 3 × 4, không va chạm (ló qua tường).
  - `site.areas` "Cổng Trấn": `from` [−15, 17] → [−26, 17] (trong ngõ chip vẫn ghi Cổng Trấn).
  - `portals` (trường mới) → `nha-ta`: vùng chạm (−24,6; 32,9) … (−19,5; 39,1), chỗ tới (−16,5; 36) quay 90°.
- `nha-ta.json` (Nhà của ta):
  - đoạn tường nam `height` 2,8 → 3,6 (lối cổng mái ngói 1,8 → 2,6 m); cổng nam thêm biển `bac` "Khởi Nguyên Trấn".
  - `teleport.center` (0; 7) → (−10; −1,5) — vòng trận không còn nằm giữa lối cổng → nhà chính.
  - `player.start` (0; 2) → (−5; 0,5) (cạnh vòng mới).
  - `portals` → `tong-mon`: vùng chạm (−4; 12,5) … (4; 16) ngoài tường nam, chỗ tới (0; 10) quay 180°.
- Luật bị chạm: R-NHA-1 (sửa), R-HANH-4 (mới), R-MAN-2 (câu đầu) — đã sửa sổ trong cùng việc.
- `scene:check`: cả 8 cảnh "Không có lỗi", cặp cổng ghép đúng.
- Draw call trấn nhìn từ trên (headless 900×600) 155 → **156** (+1), ~+1k tam giác; cây trong khoảnh +0. Trấn đã vượt 150 từ
  trước việc này (CHANGELOG .14 ghi 146 — đo lại 155) → để việc cảnh đẹp (V-17) xử lý. Góc chơi trong ngõ 129; Nhà của ta 34.
- Cần code: không (trường `portals` + `PortalTrigger` làm trong cùng việc).
- Canvas 3D: https://claude.ai/artifact/TyJxrgsBcj5ryHakv7c1so (bản 49) — `?cam=-6,20,50&tam=-17,34&nv=-16.5,36`, `?vung=nha-ta`.
- Ảnh: `screens/Canh-ngo-ve-nha.png`, `screens/Canh-nha-ta-cong-nam.png`.
- File: `scene/scene.json`, `scene/nha-ta.json`, hai ảnh trên.
## 2026-11-16.4 — Vườn rau kiểu Mole: vòng công cụ quanh luống, lưới hạt, dấu luống, chữ nổi, Túi đồ tab hình, Tạp hoá Làm vườn

- Loại: giao diện · chuỗi · luồng (theo luật đã chốt). Màn: HUD vườn (Nhà của ta), Túi đồ, Tạp hoá. Đặc tả `docs/screen_specs.md` mục
  "Vườn rau kiểu Mole".
- Phiếu đáp ứng: `docs/phieu_thiet_ke/2026-11-15-vuon-mole.md` (V-73; phiếu chưa có trên `origin/main` — dòng "Đã vẽ" ghi ở bản trong máy).
  Vẽ trong phiên VS Code theo vai thiết kế; người dùng duyệt "Ổn, chốt".
- **Thay** phần của 2026-11-15.29: nút nổi luống Gieo / Tưới / Thu + tấm đáy chọn hạt thẻ to. **Giữ**: kho + bán, hộp mở ô, tấm báo, nhãn đang
  lớn, lấp lánh. **Sửa** Túi đồ (2026-11-15.35): 4 mục cuộn → 5 tab hình (thiết kế chọn theo gợi ý phiếu, kiểu Mole).
- Thiết kế tự chọn (phiếu để ngỏ): vành kính mờ thay đĩa đặc · tối đa 1 ô "nên làm" viền vàng · tên ô chỉ khi giữ / rê · lưới hạt trên vòng (dọc)
  / bên phải (ngang), vòng sau mờ 50 % · dấu luống xếp ≤ 3 (sâu · cỏ · khô) · vòng tự đẩy lên tránh HUD + mũi chỉ.
- Luật: không đổi luật đã chốt. Chi tiết hiển thị mới (thứ tự ưu tiên "nên làm", thứ tự dấu, quy tắc đặt vòng) — phiên code xem có cần ghi vào
  R-VUON-2 không.
- Chuỗi mới: 40 khoá trong `l10n/vi.arb` (`tool*`, `gardenFloat*`, `gardenWhy*`, `bagTab*`, `shopTabGarden`, `shopFertilizer*`…).
- Còn chờ: 7 hình (`tay-thu`, `bat-sau`, `nho-co`, `phan-bon`, `dau-kho`, `dau-sau`, `dau-co`) — artboard dùng hình giữ chỗ; câu lệnh trong
  `VuonMole-ghi-chu`. Hình Mở ô hiện là cái cuốc (`mo-o`), phiếu ghi xẻng — chấp nhận.
- Cho phiên code (`/ui-apply`): dựng HUD vòng trong `web/src/ui/` thay nút nổi `gardenHud.ts` + tấm `gardenPanel.ts` (luật đã ở
  `zones/vuonVong.ts`, `gardenWork.ts`); dấu luống + chữ nổi; Túi đồ tab hình (`bagPanel.ts`); Tạp hoá tab Làm vườn + Phân bón (`shopPanel.ts`,
  `shop_screen.dart`).
- File: `source/` + `screens/` 17 artboard; `docs/screen_specs.md`, `docs/components.md`, `l10n/vi.arb`.

## 2026-11-16.3 — Hình minh hoạ đợt 2: nút nổi + HUD trò chơi (10) · biểu cảm (7 + 7 bản cắt sát mặt)

- Loại: giao diện · tài nguyên (ảnh). Màn: nút nổi bám vật, HUD trò chơi / vườn, bảng Biểu cảm + bong bóng trên đầu. Đặc tả `docs/screen_specs.md`
  mục "Hình minh hoạ — đợt 2".
- Phiếu đáp ứng: `docs/phieu_thiet_ke/2026-11-15-hinh-minh-hoa.md` (V-72; phiếu còn trong máy). Đợt 2 / 3 — **chốt một phần** (người dùng "chốt"
  khi còn thiếu 4 hình). Vẽ trong phiên VS Code theo vai thiết kế.
- Có: `icons/xuat/{ngoi,ra-san,xem-bang,vao-tiem,vao-hoc,gieo,tuoi,thu,mo-o,ban}.webp` · `{vay-tay,chap-tay,vo-tay,cuoi,nhay-mung,suy-nghi,ngoi-nghi}.webp`
  + bản `-mat` của 7 biểu cảm (tổng 120 KB); gốc 512 `icons/nguon/`; câu lệnh `icons/hinh.json`.
- **Quyết định** (người dùng 2026-11-16): ô biểu cảm + bong bóng dùng bản cắt sát mặt `-mat` (ở 32–34 px bản nửa người làm mặt chỉ ~12 px).
- `gieo`, `ban` hơi chéo — dùng tạm. Tách nền thêm bước khoét lỗ nền kín (trong quai xô `tuoi`).
- **Còn chờ (đợt 2b)**: `noi-chuyen` (chưa tạo) · `cach-choi`, `van-moi` (chéo 3/4 → tạo lại chính diện) · `cui-chao` (không cúi). Bốn chỗ đó giữ biểu
  tượng nét. Bảng so sánh dấu thao tác nhỏ. Bản đồ vùng: đợt 3.
- Cho phiên code (`/ui-apply`): chép hình mới qua `web/scripts/hinh.mjs` như đợt 1; thay biểu tượng nút nổi (`Ngồi`, `Rời bàn`, `Xem bảng`, `Vào tiệm`,
  `Vào học`, vườn `Gieo/Tưới/Thu/Mở ô/Bán`) và ô / bong bóng biểu cảm (dùng `-mat`); cỡ theo đặc tả.
- Ảnh: `screens/HinhMinhHoa-dot2.png`.

## 2026-11-16.2 — Hình minh hoạ đợt 1: thanh công cụ + nút hành động (11 hình + 4 bản cắt nửa trên)

- Loại: giao diện · tài nguyên (ảnh). Màn: HUD — thanh công cụ, cụm nút hành động, cột phải. Đặc tả `docs/screen_specs.md` mục "Hình minh hoạ — đợt 1".
- Phiếu đáp ứng: `docs/phieu_thiet_ke/2026-11-15-hinh-minh-hoa.md` (V-72; phiếu còn trong máy — dòng "Đã vẽ" ghi ở bản trong máy). Đợt 1 / 3.
  Vẽ trong phiên VS Code theo vai thiết kế; người dùng duyệt "Ổn, chốt".
- **Mã .2**: 2026-11-16.1 đã có ở `main` trong máy.
- Phong cách qua 5 bản (người dùng 2026-11-16): bản 1 ngọc bích / vàng / gấm → "quá cung đình"; bản 2 pastel làng quê → "quá hiện đại"; bản 3 dân dã
  cổ trang → ổn nhưng muốn **chính diện**; bản 4 học nét 摩尔 2.5D viền màu kẹo → "quá hiện đại" (+ bánh bao cho Biểu cảm, chùa cho Bản đồ — sai);
  **bản 5 chốt**: neo vào ảnh đàn cổ tranh đã duyệt (đất sét, màu trầm ấm), chính diện, nhân vật Tiểu Mặc, Nhảy co gối (không giơ tay), Đọc sách có
  người đọc. Từ 摩尔 chỉ học cách chọn vật (ảnh chụp màn chính bản điện thoại 2021).
- Hình: `icons/xuat/{ban-do,ve-nha,bieu-cam,tui-do,nhiem-vu,nhay,chao,ngoi-on,tro-chuyen,trang-tri,doc-sach}.webp` + `{nhay,chao,ngoi-on,doc-sach}-nut.webp`
  (160 WebP alpha, tổng 71 KB); gốc 512 `icons/nguon/`; bảng kê + câu lệnh `icons/hinh.json`. Tách nền, cắt, căn giữa bằng Pillow (khe
  kín giữa thanh kệ của `trang-tri` cũng làm trong suốt).
- Lưu ý: `ngoi-on` mặt hơi cau; `doc-sach` bìa có nhãn nhỏ giống nét chữ (không đọc được ở cỡ nút) — có thể tạo lại sau.
- Còn chờ: dấu thao tác nhỏ giữ nét (vẽ so sánh ở đợt 2) · bản đồ vùng (đợt 3) · không thêm token `hinh-*`.
- Cho phiên code (`/ui-apply`): chép `design/icons/xuat/` theo quy cách phiếu (`web/scripts/hinh.mjs` → `web/public/hinh/` → `app/assets/scene/hinh/`),
  thay SVG trong `toolbarIcons.ts`, `index.html` (Nhảy, Chào, Ngồi ôn), `chatPanel.ts`, `decorIcons.ts` (Trang trí), `#readBook`; cỡ theo đặc tả.
- Ảnh: `screens/HinhMinhHoa-dot1.png`, `screens/HinhMinhHoa-HUD-doc.png`.

## 2026-11-15.42 — Trang trí tự do ở Nhà của ta + Tạp hoá bán đồ trang trí theo cái

- Loại: giao diện · chuỗi · luồng/luật (khớp nháp, vài đề xuất). Màn: **Trang trí tự do** (HUD web — điện thoại dọc / ngang + máy tính
  1280 × 800) + **Tạp hoá** (Flutter + bản web) — đặc tả `docs/screen_specs.md` mục "Trang trí tự do".
- Phiếu đáp ứng: `docs/phieu_thiet_ke/2026-11-15-trang-tri-tu-do.md` (phiếu còn trong máy — dòng "Đã vẽ" ghi ở bản trong máy). Vẽ trong
  phiên VS Code theo vai thiết kế; người dùng duyệt "Ổn, chốt".
- **Thay** phần ô đặt sẵn của 2026-11-14.13 (bảng danh mục theo ô, viên nhắc "Chạm một ô…", dấu ô, nút Gỡ) và "Đã có" / "đã mua hết"
  của 2026-11-14.12 (artboard `CuaHang-doc-het` bỏ).
- **Mã .42**: các mục tới 2026-11-15.41 đã có ở `main` / nhánh việc trong máy — nhảy qua để khỏi trùng.
- Artboard (20): `TrangTriTuDo-{doc,ngang,may,moi-doc,du-tran-doc,tui-trong-doc,gian-trong-doc,cam-doc,cam-do-doc,cam-ngang,cam-may,
  cam-do-may,dau,ghi-chu}`, `CuaHang-theo-cai-{doc,ngang,xac-nhan-doc,vua-mua-doc,ngheo-doc}`, `TuiDo-trang-tri` (+ `canvas.json`).
- Quyết định: danh mục = **túi** — dọc khay đáy một hàng cuộn (kéo lên = tấm đầy), ngang cột phải 310, máy cột phải 360; thẻ "× n" /
  "Đặt hết · Mua thêm" / khoá; đang cầm (điện thoại) **một hàng nút dưới món** Xoay · Đặt · Cất · Huỷ, Đặt to nhất, khay thu thành dải
  "Đang cầm"; máy tính dải phím đáy, không nút nổi; lý do đỏ viên `lacquer` trên món; dấu cảnh giữ `jade` / `lacquer`; chế độ trang trí
  ẩn thanh công cụ + bản đồ nhỏ; Tạp hoá luôn "Mua", × 1, ấn son chữ Việt.
- Chuỗi mới: `decorHintIdle`, `decorHintHold`, `decorHintIndoor`, `decorHintBagEmpty`, `decorRotate`, `decorPlace`, `decorStore`,
  `decorCancel`, `decorCount`, `decorCapFull`, `decorCapFullIndoor`, `decorBagEmpty`, `decorBagEmptyHint`, `decorSoldOut`, `decorLocked`,
  `decorPlacedCount`, `decorNotPlaced`, `decorHolding`, `decorMoving`, `decorStored`, `decorCantPlace`, `decorKeys`, `decorReason*` (9),
  `shopDecorConfirm`, `shopDecorConfirmSub`, `shopDecorBoughtSub`, `shopInBagPlaced`, `shopNotOwned`, `shopTabOutdoor`, `shopTabIndoor`,
  `bagDecorCounts`; `shopSubtitle` đổi chữ. Bỏ: `decorSlot*`, `decorPick`, `decorReplace`, `decorRemove`, `decorPlacedHere`, `decorOwned`,
  `decorHint` (cũ), `shopOwned`, `shopAllBought`, `bagPlaced` (giữ trong `vi.arb` tới khi code bỏ — phiên code xoá).
- **Luật — đề xuất cho phiên code** (hỏi người dùng rồi sửa sổ): R-NHA-6 ghi rõ chế độ trang trí ẩn thanh công cụ + bản đồ nhỏ, khi cầm
  khay túi thu thành dải "Đang cầm"; trên máy tính chọn thẻ khác khi đang cầm → món đang cầm về túi rồi cầm món mới. R-THANH-1 đã có "chế
  độ trang trí" trong danh sách ẩn — khớp.
- Ảnh: `screens/TrangTriTuDo-*.png` (14), `screens/CuaHang-theo-cai-*.png` (5), `screens/TuiDo-trang-tri.png` — cảnh là hình giữ chỗ.

## 2026-11-15.35 — Thanh công cụ đáy màn + bảng Biểu cảm + Túi đồ

- Loại: giao diện · chuỗi · luồng/luật (khớp nháp). Màn: **Thanh công cụ** (HUD web) — đặc tả `docs/screen_specs.md` mục cùng tên.
- Phiếu đáp ứng: `docs/phieu_thiet_ke/2026-11-15-thanh-cong-cu.md` (phiếu còn trong máy — dòng "Đã vẽ" ghi ở bản trong máy). Vẽ trong
  phiên VS Code theo vai thiết kế; người dùng duyệt "Ổn, chốt".
- **Mã .35**: các mục tới 2026-11-15.34 đã có ở `main` / nhánh việc trong máy — nhảy qua để khỏi trùng.
- Artboard (15): `ThanhCongCu-{doc,ngang,nha-doc,nha-ngang,ngoi-doc,ngoi-ngang,trang-thai,ghi-chu}`, `BieuCam-{doc,ngang,bong-bong}`,
  `TuiDo-{doc,ngang,trong-doc,sach-trong-doc}` (+ `canvas.json`).
- Quyết định (theo phương án đề xuất của kế hoạch): dọc thanh sát đáy cao 60, nâng joystick / cụm / khung kênh / cột phải ≈ 60; ngang
  thanh giữa đáy 380 không nâng; nhãn luôn hiện; Bản đồ nổi bật (đĩa `jade`); cột phải dọc xếp Trò chuyện → Đọc sách → Trang trí; tấm báo
  "Bạn đang ở Nhà của ta" cạnh bản đồ nhỏ; bảng Biểu cảm 4 × 2 nổi trên thanh; bong bóng hình chỉ cho 5 biểu cảm (Chắp tay, Cúi chào,
  Ngồi nghỉ không bóng); Túi đồ 4 mục cuộn (không tab), chỉ xem; thanh trượt xuống + mờ 0,2 s khi ẩn.
- Chuỗi mới: `toolbarMap`, `toolbarHome`, `toolbarEmote`, `toolbarBag`, `toolbarDaily`, `toolbarDailyAria`, `homeHere`, `emote*` (8),
  `bagTitle`, `bagSeeds`, `bagCrops`, `bagBooks`, `bagDecor`, `bagPlaced`, `bag*Empty` (4), `bagClose`, `bagReadOnly`, `bagBookProgress`.
- Luật: khớp nháp `R-THANH-1/2`, `R-HANH-6/7`, `R-BIEU-1…3`, `R-TUI-1` trong phiếu. Đề xuất thêm vào R-BIEU-3: "Chắp tay, Cúi chào, Ngồi
  nghỉ không có bong bóng"; R-THANH-1: thanh cũng ẩn khi Túi đồ mở ở màn dọc (tấm che); R-HANH-7: tấm báo đặt cạnh bản đồ nhỏ (dọc).
- Ảnh: `screens/ThanhCongCu-*.png` (8), `screens/BieuCam-*.png` (3), `screens/TuiDo-*.png` (4) — cảnh là hình giữ chỗ.

## 2026-11-15.33 — Bộ ảnh đàn cổ tranh (đầu vào model AI, kiểu công trình nhỏ)

- Loại: tài nguyên 3D — ảnh đầu vào (Hunyuan3D). Gắn với phiếu `docs/phieu_thiet_ke/2026-11-15-anh-cam-nu.md` / kế hoạch V-61 (phiếu còn trong
  máy). Người dùng 2026-11-15: **đàn dựng bằng mô hình** thay khối code. Vẽ trong phiên VS Code theo vai thiết kế; người dùng duyệt "Ổn, chốt".
- Ảnh: `models/anh/dan-tranh-{cheo,tren,truoc,dau,duoi}.png` — chếch 3/4 (ảnh chính) · thẳng từ trên (đầu đàn bên TRÁI) · ngang trước ngang
  mặt người ngồi · từ đầu đàn · mặt dưới (2 lỗ thoát âm). Google Gemini (người dùng chạy); câu lệnh: ghi chú `dan-tranh-cau-lenh` trong
  `source/canvas.json`. Chuẩn hoá: ba góc ngang chung hệ số 0,934 (dài thân 85 %), góc đầu đàn khớp cao theo góc trước. Ảnh duyệt:
  `screens/DanTranh-bo-anh.png`.
- Hình: thân gỗ ngô đồng #8A5A3A cong vồng, đầu đàn cao + rộng hơn, mép gỗ sẫm #5A3A28 hai đầu, đường cong chữ S ở đuôi; nhạn ngà #F1EBDD
  xếp chéo; tua lụa đỏ #B5584A ở đầu đàn; hai chân gỗ thấp.
- **Lệch / lưu ý cho `/tai-nguyen` + code**: chỉ **10 nhạn** (thật 21) — giữ 10 trên model, **21 dây do code** trải theo hàng nhạn; tua ở ảnh
  đầu đàn dài tới dưới chân (các ảnh khác ngắn) — lấy tua ngắn; ảnh chếch có vạch dây mờ — bỏ khi nướng màu.
- **Cho phiên code (V-61, `/lead`)**: model `models/dan-tranh.glb` (loại công trình, ≈ 1 500–2 500 tam giác) thay khối đàn dựng bằng code;
  dây: 21 đường thẳng 1 draw call, rung nhẹ khi gảy; dài thật ≈ 1,6 m. Luật: không đổi.
- Bước kế: `/tai-nguyen` (loại công trình) từ bộ ảnh này → `models/dan-tranh.glb`.
- File: `models/anh/dan-tranh-*.png` (5), `models/LICENSES.md`, `screens/DanTranh-bo-anh.png`, `source/DanTranh-bo-anh.dc.html`, `source/canvas.json`.

## 2026-11-15.32 — Bộ ảnh nhiều góc NPC Cầm Nương (nữ nhạc công đàn cổ tranh — thiếu nữ tươi cười)

- Loại: tài nguyên 3D — ảnh đầu vào (Hunyuan3D-2mv). Phiếu đáp ứng: `docs/phieu_thiet_ke/2026-11-15-anh-cam-nu.md` (phiếu còn trong máy,
  chưa lên GitHub — dòng "Đã vẽ" ghi ở bản trong máy). Vẽ trong phiên VS Code theo vai thiết kế; người dùng duyệt "Ổn, chốt".
- **Mã .32**: các mục 2026-11-15.10 → .31 đã có ở `main` / nhánh việc trong máy (chưa đẩy) — nhảy qua để khỏi trùng.
- **Đổi hướng so với phiếu** (thiếu nữ ≈ 18 tuổi, mắt khép như nghe đàn, một búi cao + trâm ngọc, bối tử xanh ngọc dài, váy hồng phấn):
  người dùng thấy "chưa có thiện cảm" → trình 3 hướng (`source/CamNu-huong.dc.html`: A thiếu nữ tươi cười · B chị gảy đàn hiền hậu ·
  C cô bé học đàn) → chọn **A**.
- Nhân vật: ≈ 16 tuổi, mắt to mở sáng, cười tươi hé miệng, má hồng rõ, da #F0CFB8; tóc #2B2421 mái thưa + **hai búi nhỏ** quấn dây lụa
  đỏ #C8463A ngắn sát búi; **bối tử hồng đào #E6B4A6 tới hông**, hai vạt song song nẹp ngà #F1EBDD, áo trong ngà; váy **vàng mơ #EED9A4**
  xếp ly thẳng tới mắt cá; đai **xanh ngọc #6E9C8A** dưới ngực, nút giữa, đuôi ngắn; giày #7A4A3A. Cao ≈ 95 % nhân vật chính. Tay không,
  đứng chữ A — dáng ngồi xếp bằng gảy đàn do xương tự gắn trong code.
- Ảnh: `models/anh/cam-nu-{truoc,trai,sau,phai,mat}.png` + `-truoc-trai.png` (chếch ≈ 20°; Gemini vẽ hai góc 45° giống nhau). **`-trai` =
  lật gương `-phai`** (hai góc nghiêng Gemini giống nhau; nhân vật gần đối xứng). Chuẩn hoá Pillow hệ số 0,859, đỉnh búi 10 %, đế giày 90 %.
  Ảnh duyệt: `screens/CamNu-bo-anh.png`.
- **Lưu ý cho `/tai-nguyen`**: ảnh sau có nút đai sau lưng (ảnh trước cũng có nút giữa) — nướng màu theo từng mặt; ảnh cận mặt thiếu áo
  ngoài (chỉ dây yếm) — chỉ lấy chi tiết mặt.
- **Đàn cổ tranh bằng mô hình** (người dùng 2026-11-15): canvas có khung `DanTranh-bo-anh` + câu lệnh Gemini (ghi chú `dan-tranh-cau-lenh`)
  — **chưa có ảnh, chưa chốt**. Đề xuất cho phiên code (V-61, `/lead`): model chỉ thân + nhạn + chân (≈ 1 500–2 500 tam giác), 21 dây vẽ bằng
  code (1 draw call, rung khi gảy); thay khối đàn dựng bằng code khi có `models/dan-tranh.glb`.
- Luật: không đổi (R-NPC-9, R-AM-2 nháp). Tên "Cầm Nương" giữ (không hiện trong game).
- Bước kế: `bash .claude/skills/tai-nguyen/scripts/nhan-vat.sh cam-nu <ra>` → `models/cam-nu.glb`.
- File: `models/anh/cam-nu-*.png` (6), `models/LICENSES.md`, `screens/CamNu-bo-anh.png`, `source/CamNu-huong.dc.html`,
  `source/CamNu-bo-anh.dc.html`, `source/canvas.json`.

## 2026-11-15.29 — Vườn rau: nút nổi luống, chọn hạt, kho + bán, mở ô, tấm báo; Tạp hoá mục Hạt giống

- Loại: giao diện · token · chuỗi · luồng/luật (đề xuất). Màn: **Vườn rau** (HUD web, Nhà của ta) + **Tạp hoá — Hạt giống** (Flutter + bản
  web) — đặc tả `docs/screen_specs.md` mục "Vườn rau".
- Phiếu đáp ứng: `docs/phieu_thiet_ke/2026-11-15-vuon-trong-trot.md` (phiếu còn trong máy, chưa lên GitHub — dòng "Đã vẽ" ghi ở bản trong
  máy). Vẽ trong phiên VS Code theo vai thiết kế; người dùng duyệt "Ổn, chốt".
- **Mã .29**: các mục 2026-11-15.10 → .28 đã có ở `main` / nhánh việc trong máy (chưa đẩy) — nhảy qua để khỏi trùng.
- Artboard (20): `VuonRau-nut-trang-thai`, `VuonRau-doc`, `VuonRau-ngang`, `VuonRau-hat-{doc,ngang,moi-doc,trong-doc}`,
  `VuonRau-kho-{doc,ngang,trong-doc,du-doc,vua-ban-doc}`, `VuonRau-mo-o-{doc,ngang,thieu-doc}`, `VuonRau-tam-bao`,
  `CuaHang-hat-{doc,ngang,xac-nhan-doc}`, `VuonRau-ghi-chu` (+ `canvas.json`).
- Quyết định: nút nổi kiểu "Hướng dẫn"; luống đang lớn chỉ nhãn + vạch; dấu giọt nước / lấp lánh thấy từ xa; bảng hạt / kho / mở ô dùng
  tấm đáy của bảng danh mục trang trí (ngang cột phải 310); chân bảng kho có chip túi hạt; vượt trần bán phần vừa đủ với nhãn giải thích;
  tấm báo đặt cạnh bản đồ nhỏ; Tạp hoá thêm "Trong túi: n" + gói hạt trên thẻ.
- Token mới: `color.garden-water` #5B9BC4 (giọt nước; `map-water` quá nhạt trên đất nâu).
- Chuỗi mới: xem đặc tả (≈ 50 khoá `garden*`, `shop*Seed*`, `wallet*`, `crop*`). Thẻ "Văn tiền kiếm từ đâu": xác nhận dòng
  "Bán nông sản ở Vườn rau · tối đa 60 / ngày".
- **Luật — đề xuất cho phiên code** (hỏi người dùng rồi sửa sổ):
  - R-VUON-9 ghi "mỗi lần mua 1 hạt": thiết kế thêm **chọn × 1 · × 5 · × 10** trong hộp xác nhận (giá nhân theo; thiếu cho số đã chọn →
    "Còn thiếu n"). Chốt thì sửa câu luật + ví dụ; không chốt thì bỏ hàng chọn số.
  - R-VUON-7: ghi rõ nút "Bán · +n" khi tổng vượt phần trần còn lại (đã đúng ý luật, chỉ thêm chữ).
  - Ấn son 雜貨 của Tạp hoá (2026-11-14.12, vẽ trước R-HUD-4) trái R-HUD-4 — artboard hạt giống dùng ấn chữ Việt "Tạp hoá"; đề xuất đổi
    ấn cũ theo.
- Ảnh: `screens/VuonRau-*.png` (17), `screens/CuaHang-hat-*.png` (3) — cảnh vườn là hình giữ chỗ.

## 2026-11-15.9 — Cưỡi hạc: màn mây khi tải lại + lớp chữ khi bay

- Loại: giao diện · chuỗi. Màn: **Cưỡi hạc** (HUD web, biến thể Màn tải khi `den=hac`) — đặc tả `docs/screen_specs.md` mục cùng tên.
- Phiếu đáp ứng: `docs/phieu_thiet_ke/2026-11-15-cuoi-hac.md` (phiếu còn trong máy / nhánh `viec/cuoi-hac`, chưa lên GitHub — dòng
  "Đã vẽ" ghi ở bản trong máy). Phiếu đang nháp (kế hoạch V-40 chưa duyệt) — người dùng bảo vẽ trước. Vẽ trong phiên VS Code theo vai
  thiết kế; người dùng duyệt "Ổn, chốt".
- **Mã .9**: các mục 2026-11-15.3 → .8 đã có ở `main` trong máy (phiên `/canh` chưa đẩy) — nhảy qua để khỏi trùng.
- Artboard (9): `CuoiHac-may-{doc,ngang,dem-doc}`, `CuoiHac-bay-{doc,ngang,dem-doc,dem-ngang}`, `CuoiHac-cho-doc`, `CuoiHac-nhip` (+ `canvas.json`).
- Quyết định: màn mây có sẵn khối chữ (dòng phụ + tên nơi + vạch tiến độ) ở đúng chỗ lớp chữ khi bay → mây tan mà chữ không nhảy;
  khối chữ ở trên, gợi ý ở đáy, giữa + 1/3 dưới để trống cho hạc; tiến độ là vạch mảnh 120 × 2 không số %; "Chạm để bỏ qua" hiện trễ
  0,6 s; sau khi chạm mà chưa xong → "Sắp tới nơi" + 3 chấm; hạ cánh không chữ. Đêm theo màu `ngayDem.ts`.
- Chuỗi mới: `craneFlyingTo`, `craneTapToSkip`, `craneAlmostThere`. Token: không mới (màu đêm ghi thẳng trong đặc tả, lấy từ `ngayDem.ts`).
- Luật: không đổi; khớp R-HUD-4. Mô tả luật V-40 (đang chờ duyệt) nhắc "tên nơi đến + tiến độ hiện mờ" — khớp.
- Ảnh: `screens/CuoiHac-*.png` (9; cảnh 3D là hình giữ chỗ).

## 2026-11-15.2 — Bộ ảnh nhiều góc NPC Tiểu Khất (đứa trẻ ăn xin — tóc rối bù, bát sứ nứt, chống gậy cành cây)

- Loại: tài nguyên 3D — ảnh đầu vào (Hunyuan3D-2mv). Phiếu đáp ứng: `docs/phieu_thiet_ke/2026-11-14-anh-khat-nhi.md` (phiếu còn trong máy,
  chưa lên GitHub — dòng "Đã vẽ" ghi ở bản trong máy). Vẽ trong phiên VS Code theo vai thiết kế; người dùng duyệt "Ổn, chốt".
- **Đổi hướng so với phiếu / hồ sơ** `docs/tham_khao/khat-nhi-go-mo.md` (hướng A "cậu bé lanh lợi, chỏm tóc dây rơm, cười láu lỉnh, tay
  không"): người dùng thử ông lão ăn mày (`source/AnMay-huong.dc.html`, bỏ) → quay lại đứa trẻ: **tóc rối bù xoã, không dây**, **mặt hơi
  buồn** (không khóc), **cầm dụng cụ ăn xin**: bát **sứ trắng có vết nứt** + mẻ miệng, **chống gậy cành cây** (không phải trúc) cắm đất.
- Nhân vật: ≈ 9 tuổi, da #E9C2A4, má #E39C8C, vệt lấm nhỏ một bên má; áo gai ngắn #9C8664 vạt trái đè phải, mép sờn, dây rơm #D2B06E ở eo;
  quần nâu #5A4A3A tới gối xắn ống; dép rơm thấy ngón; vá: rêu #6F8A6A ngực trái, chàm #5E6E86 to giữa lưng, vàng đất #C29A5E khuỷu + gối.
  Bát #EEEBE3 · vết nứt #6E6A64; gậy cành cây #7A5A3C cao tới hông, hai mấu cành cụt.
- **Ảnh lật trái – phải so với câu lệnh** (khớp ở cả 4 góc → giữ): bát ở **tay PHẢI**, gậy ở **tay TRÁI**, vá vàng ở **khuỷu TRÁI + gối PHẢI**.
- Ảnh: `models/anh/khat-nhi-{truoc,trai,sau,phai,mat}.png` + `-truoc-trai.png` (chếch ≈ 20°, chỉ 1 ảnh — Gemini vẽ hai góc 45° giống nhau)
  + `-dao-cu.png` (đối chiếu, không vào Hunyuan). Câu lệnh: ghi chú `khat-nhi-cau-lenh` trong `source/canvas.json`. Chuẩn hoá Pillow hệ số
  0,839, đỉnh tóc 10 %, đế dép 90 %, trục theo chân. Ảnh duyệt: `screens/KhatNhi-bo-anh.png`.
- **Cho phiên code** (V-31 đã ghép Tiểu Khất — ngồi, cho 5 văn, tin đồn): bát + gậy nằm **trong model** → bỏ bát / gậy dựng bằng code (nếu có);
  model đứng chống gậy, phiếu cũ định bé **ngồi** xếp bằng — gậy cắm đất + bát trên tay khi ngồi bằng xương tự gắn dễ rách / xuyên → đề xuất
  cho Tiểu Khất **đứng** (hoặc ngồi bệt, gậy dựa tường — cần thử với model). Đổi tư thế chạm R-NPC-6 (nháp) — hỏi người dùng rồi sửa sổ.
  Mặt hơi buồn hợp lời thoại xin ăn; câu "cười láu lỉnh" trong hồ sơ cũ không còn đúng. Tên trong game giữ "Tiểu Khất".
- Bước kế: `bash .claude/skills/tai-nguyen/scripts/nhan-vat.sh khat-nhi <ra>` → `models/khat-nhi.glb` (người cao ≈ 0,8 nhân vật chính, chỉnh trong code).
- File: `models/anh/khat-nhi-*.png` (7), `models/LICENSES.md`, `screens/KhatNhi-bo-anh.png`, `source/AnMay-huong.dc.html`,
  `source/KhatNhi-bo-anh.dc.html`, `source/canvas.json`.

## 2026-11-15.1 — Bộ ảnh nhiều góc NPC Lão Canh (người gõ mõ báo giờ — ông lão béo phúc hậu)

- Loại: tài nguyên 3D — ảnh đầu vào (Hunyuan3D-2mv). Phiếu đáp ứng: `docs/phieu_thiet_ke/2026-11-14-anh-go-mo.md` (phiếu còn trong máy,
  chưa lên GitHub — dòng "Đã vẽ" ghi ở bản trong máy). Vẽ trong phiên VS Code theo vai thiết kế; người dùng duyệt "chốt".
- **Đổi hướng so với phiếu / hồ sơ** `docs/tham_khao/khat-nhi-go-mo.md` (hướng A "ông lão hiền, nón tre, áo chàm bạc"): người dùng chưa
  hài lòng → trình 3 hướng (`source/GoMo-huong.dc.html`) → chọn **C "ông lão béo phúc hậu"**, và yêu cầu **cầm sẵn đồ gõ canh**.
- Nhân vật: ≈ 60 tuổi, dáng tròn bụng tròn, má hồng, mắt cười, râu bạc tròn ngắn khối liền #E4E0D8; khăn quấn đầu nâu #6B5A44 (không nón);
  áo nâu đỏ #7A3B2E **tới giữa bắp chân** (thấy rõ hai ống chân — NPC biết đi), giao lĩnh vạt trái đè phải, cổ trong ngà #F1EBDD; đai vàng đất
  #C9A35A nút bên trái; xà cạp ngà #E8E1D2, giày đen #2E2C2A. Cao bằng nhân vật chính.
- **Cầm đồ trong tay model**: mõ tre son nâu #8E3B2A ở **tay PHẢI**, dùi gỗ #C9A26A ở **tay TRÁI** (ngược câu lệnh, nhưng khớp cả 4 góc → giữ).
  Đèn lồng vẫn dựng bằng code (chưa có ảnh đạo cụ `go-mo-dao-cu.png` — không bắt buộc).
- Ảnh: `models/anh/go-mo-{truoc,trai,sau,phai,mat}.png` — Google Gemini (người dùng chạy); nguyên văn câu lệnh: ghi chú `go-mo-cau-lenh`
  trong `source/canvas.json`. Góc phải tạo lại riêng (lần đầu quay nhầm trái). Chuẩn hoá Pillow: nền #DDDDDD, bỏ sao, hệ số thu chung 0,836,
  đỉnh khăn 10 %, đế giày 90 %. Ảnh duyệt: `screens/GoMo-bo-anh.png`.
- **Cho phiên code** (V-31 đã ghép Lão Canh — `townNpcs.ts`, thoại, tiếng mõ): hoạt cảnh gõ mõ nên dùng mõ / dùi **trong tay model** (bỏ
  hoặc ẩn mõ dựng bằng code nếu có); tay gõ = tay trái (dùi), tay cầm mõ = tay phải. Màu, dáng ở hồ sơ khảo cứu hướng A (nón tre, áo chàm)
  không còn đúng — đề xuất ghi lại trong hồ sơ / kế hoạch. Luật: không đổi.
- Bước kế: `bash .claude/skills/tai-nguyen/scripts/nhan-vat.sh go-mo <ra>` → `models/go-mo.glb`.
- File: `models/anh/go-mo-*.png` (5), `models/LICENSES.md`, `screens/GoMo-bo-anh.png`, `source/GoMo-huong.dc.html`,
  `source/GoMo-bo-anh.dc.html`, `source/canvas.json`.

## 2026-11-14.21 — Ngồi: nhìn từ mắt nhân vật, hai tay + cuộn sách có mục chạm được

- Loại: giao diện · token · chuỗi · luồng/luật (đề xuất). Màn: **Ngồi — nhìn từ mắt** (cảnh 3D + HUD) — đặc tả `docs/screen_specs.md` mục cùng
  tên. **Thay phần "Bảng chọn" (cuộn treo Flutter) của mục 2026-11-14.10**.
- Phiếu đáp ứng: `docs/phieu_thiet_ke/2026-11-14-ngoi-goc-mat.md` (phiếu còn trong máy, chưa lên GitHub — dòng "Đã vẽ" ghi ở bản trong máy).
  Vẽ trong phiên VS Code theo vai thiết kế; người dùng duyệt "Ổn, chốt".
- Artboard (15): `NgoiMat-on`, `-cham`, `-tuhoc`, `-tra`, `-co`, `-dau`, `-nhin` × `-doc` / `-ngang`, `NgoiMat-bien-the` (+ `canvas.json`).
- Quyết định: mục in trên giấy như **dòng mực** (thường gạch chân · nổi bật vệt mực jade · mờ nét đứt + lý do · nhấn viền + quầng vàng);
  **tỉ lệ giấy 0,26 × 0,25 m** (đổi từ 0,26 × 0,18) để mục ≥ 44 px ở mép xa trên 360 × 640; giấy ngửa 16°; dọc giấy 88 % bề ngang giữa-dưới,
  ngang lệch phải; không tối cảnh; tay áo trắng ngà viền jade (áo đệ tử), tay trái giữ trục, tay phải trỏ; nhịp mở / đứng dậy / chuyển màn
  Flutter ghi rõ thời lượng; bàn cờ / Đấu chữ giữ HUD 2026-11-13.27.
- Token mới: `color.robe-sleeve` #F4F4EF, `color.skin` #F0CDB5. Chuỗi mới: `lookAroundHint`, `sitScrollItemLabel`.
- Luật: khớp các bản sửa đã duyệt trong `docs/tasks/2026-11-14-ngoi-goc-mat.md` (R-DIEU-7, R-ON-8, R-NGOI-1 / R-VA-4, R-GIAO-1). Đề xuất thêm vào
  R-ON-8: "đóng màn ôn / thẻ / danh sách → cuộn hiện lại ngay, không chạy lại nhịp 1 s"; chạm mục mờ → không mở, không vệt vàng.
- Ảnh: chưa có (chưa có `?dang=ngoi-mat` ở Canvas 3D; nền artboard là ảnh cũ + hình vẽ giữ chỗ).

## 2026-11-14.20 — Bản đồ vùng: bản đồ nhỏ góc trên trái + bản đồ lớn cả cảnh

- Loại: giao diện · token · chuỗi. Màn: **Bản đồ vùng** (HUD web) — đặc tả `docs/screen_specs.md` mục cùng tên.
- Phiếu đáp ứng: `docs/phieu_thiet_ke/2026-11-14-ban-do-vung.md` (phiếu còn trong máy, chưa lên GitHub — phiên code đang soạn; dòng
  "Đã vẽ" ghi ở bản trong máy). Vẽ trong phiên VS Code theo vai thiết kế; người dùng duyệt "Ổn, chốt".
- Artboard: `BanDoVung-HUD-doc`, `BanDoVung-HUD-ngang`, `BanDoVung-nho-trang-thai`, `BanDoVung-lon-tran-doc`, `BanDoVung-lon-tran-ngang`,
  `BanDoVung-lon-nha-doc`, `BanDoVung-lon-tct-doc` (+ `canvas.json`). **Mặt bằng vẽ bằng script từ đặc tả cảnh thật** theo đúng quy tắc
  nét trong đặc tả — code làm lại y như vậy.
- Quyết định: bản đồ nhỏ tròn 104 / 96, viền vàng + vành kính, 北 chạy trên vành, bán kính 25 m, xoay theo camera, dấu mép cho vòng trận /
  cổng, viên "Tầng 2", gợi ý lần đầu; bản đồ lớn là tờ giấy kẹp hai trục gỗ, bắc lên trên, ẩn mọi HUD kể cả ví, khu tô mảng nhạt + viền
  nét đứt, tên khu chữ hoa không chữ Hán (đồng bộ bản đồ truyền tống), 4 cấp chữ + luật bỏ chữ theo ưu tiên, chú giải (dọc: hàng dưới;
  ngang: cột phải).
- Token mới: `color.map-ink`, `color.map-cloud`, `color.map-water`; `size.minimap-portrait` 104, `size.minimap-landscape` 96.
- Chuỗi mới: `miniMap*`, `mapTitle`, `mapFloor2*`, `mapGoTo`, `mapLegend*`.
- Luật: không đổi (R-BANDO-1…5 khớp). **Lệch số liệu**: phiếu ghi vòng trận trấn (30; 0) và Truyền Tống Đài [17,−10]→[41,10]; đặc tả hiện là
  (30; −9) và [17,−22]→[42,3] — thiết kế vẽ theo đặc tả; phiên code kiểm ví dụ trong sổ (nếu có nêu toạ độ).
- Ảnh: chưa có.

## 2026-11-14.19 — Bộ ảnh nhiều góc NPC Trận sư 陣師 (đạo sĩ trận pháp trung niên)

- Loại: tài nguyên 3D — ảnh đầu vào (Hunyuan3D-2mv). Phiếu đáp ứng: `docs/phieu_thiet_ke/2026-11-13-anh-tran-su.md`.
- Trình 3 hướng (`source/TranSu-huong.dc.html`: A trung niên xám tro · B thanh niên lam nhạt + sao Bắc Đẩu · C nữ đạo trưởng trắng viền
  son) → người dùng chọn **A** (đúng mô tả phiếu). Hồ sơ `docs/tham_khao/tran-su.md`.
- Nhân vật: ≈ 45 tuổi, đạo bào xám tro #6E7378 chấm đất viền đen #26262A, giao lĩnh vạt trái đè phải, cổ lót trắng; liên hoa quán gỗ vàng
  #B8945A + trâm; râu dê khối liền; đai vàng đất #C9A35A thắt nút + ngọc bội vuông #8CCB9E; **bát quái** vàng đất giữa lưng. Cao hơn
  nhân vật chính ≈ 8 %.
- Ảnh: `models/anh/tran-su-{truoc,trai,sau,phai,mat}.png` — Google Gemini (người dùng chạy); nguyên văn câu lệnh: ghi chú
  `tran-su-cau-lenh` trong `source/canvas.json`. **`-trai` = lật gương `-phai`** (ảnh Gemini góc trái lỗi — người dùng nhờ xử lý).
  Chuẩn hoá Pillow: nền #DDDDDD, bỏ sao, hệ số thu chung 0,885, đỉnh mão 10 %, đế giày 90 %. Ảnh duyệt: `screens/TranSu-bo-anh.png`.
- **Lưu ý cho `/tai-nguyen`**: do lật gương, ngọc bội hiện ở cả hai ảnh nghiêng (thật chỉ treo hông phải nhân vật — như ảnh trước) →
  lúc nướng màu kiểm hai bên hông. Ảnh cận mặt: viền cổ có vạch hoạ tiết (ảnh trước trơn) — chỉ lấy chi tiết mặt.
- Luật: không đổi (R-NPC-5 — xưng "bần đạo", hợp nhân vật).
- Bước kế: `bash .claude/skills/tai-nguyen/scripts/nhan-vat.sh tran-su <ra>` → `models/tran-su.glb`.
- File: `models/anh/tran-su-*.png` (5), `models/LICENSES.md`, `screens/TranSu-bo-anh.png`, `source/TranSu-huong.dc.html`,
  `source/TranSu-bo-anh.dc.html`, `source/canvas.json`; ngoài design: `docs/tham_khao/tran-su.md` + README.

## 2026-11-14.18 — Bộ ảnh nhiều góc NPC khu trò chơi Kỳ Văn Uyển (thiếu nữ hoạt bát, mặt dịu dàng)

- Loại: tài nguyên 3D — ảnh đầu vào (Hunyuan3D-2mv) · luồng/luật (đề xuất). Phiếu đáp ứng: `docs/phieu_thiet_ke/2026-11-13-anh-quan-su.md`.
- Người dùng đổi nhân vật: thay quản sự trung niên bằng **một người trẻ năng động**; trình 3 hướng (`source/QuanSu-huong.dc.html`:
  A thiếu niên kỳ thủ · B thiếu niên áo bó màu hạnh · C thiếu nữ hoạt bát) → chọn **C**, sau đó yêu cầu **nét mặt dịu dàng**. Hồ sơ:
  `docs/tham_khao/npc-ky-van-uyen.md`.
- Nhân vật: thiếu nữ ≈ 16 tuổi, hai búi tóc buộc dải ngọc #3FA58A, áo ngắn giao lĩnh hồng đào #E7A3A8 viền ngọc lục #2B5446 (vạt trái
  đè phải), đai ngọc lục thắt nút trước, váy tới gối #4F8C7A trên quần bó ngà #F4F0E6, giày nâu #3A2418; mắt hiền, mỉm khép miệng.
  Thấp hơn nhân vật chính ≈ 5 %.
- Ảnh: `models/anh/quan-su-{truoc,trai,sau,phai,mat}.png` — Google Gemini (người dùng chạy); nguyên văn 5 câu lệnh: ghi chú
  `quan-su-cau-lenh` trong `source/canvas.json`. Chuẩn hoá Pillow: nền #DDDDDD, bỏ sao Gemini, hệ số thu chung 1,008, đế giày 90 %,
  đỉnh búi 10 % (nghiêng) – 12,6 % (trước). Ảnh duyệt: `screens/QuanSu-bo-anh.png`.
- **Mã NPC giữ `quan-su`** (khớp `npcs` trong đặc tả cảnh); đổi mã là việc phiên code.
- Luật bị chạm — **đề xuất** (phiên code hỏi người dùng rồi sửa sổ + `web/src/zones/dialogs.ts`): **R-NPC-4** đổi tên "Quản sự Kỳ Văn Uyển
  管事" → thiếu nữ chủ trò (gợi ý "Kỳ Muội 棋妹"), xưng "muội" thay "tại hạ", vẫn gọi "đạo hữu"; giọng nhẹ nhàng; các lựa chọn giữ nguyên.
- Bước kế: `bash .claude/skills/tai-nguyen/scripts/nhan-vat.sh quan-su <ra>` → `models/quan-su.glb` (phiên `/tai-nguyen`).
- File: `models/anh/quan-su-*.png` (5), `models/LICENSES.md`, `screens/QuanSu-bo-anh.png`, `source/QuanSu-huong.dc.html`,
  `source/QuanSu-bo-anh.dc.html`, `source/canvas.json`; ngoài design: `docs/tham_khao/npc-ky-van-uyen.md` + README.

## 2026-11-14.17 — Hướng dẫn Khu tự học 自習 (tầng 2 Tàng Thư Các): nút nổi + bảng

- Loại: giao diện · chuỗi. Màn: **Hướng dẫn Khu tự học** (HUD web) — đặc tả `docs/screen_specs.md` mục cùng tên.
- Phiếu đáp ứng: `docs/phieu_thiet_ke/2026-11-14-huong-dan-tu-hoc.md`. Vẽ trong phiên VS Code theo vai thiết kế; người dùng duyệt
  "Ổn, chốt".
- Artboard: `TuHoc-doc-nut`, `TuHoc-doc`, `TuHoc-doc-chua-hoc`, `TuHoc-ngang-nut`, `TuHoc-ngang` (+ `canvas.json`).
- Quyết định: nhãn nút **"Hướng dẫn"**; tên Hán **自習**; dùng nguyên khung Bảng cách chơi (2026-11-13.35); minh hoạ người ngồi
  bồ đoàn + cuộn treo mini 3 mục; ô mẹo lời thủ thư Điển Thư (chân dung `models/anh/thu-thu-mat.png`); chưa học bộ nào → ô báo
  vàng biểu tượng bản đồ. Giữ nhãn "Ngồi" trên bồ đoàn và tên vùng trên cuộn sách (đã chốt).
- Token: không thêm. Chuỗi mới: `studyGuide*` (17).
- Luật: không đổi. Gợi ý cho phiên code: R-VA-4 câu "chưa có nút Hướng dẫn trên biển" → cập nhật khi áp.
- Ảnh: chưa có.

## 2026-11-14.16 — Nhà của ta: vườn theo cảnh (đặc tả HUD) · chữ vòng trận 我家 (Cần code)

- Loại: cảnh 3D — **ngoại hình** (đề xuất, chưa đổi được bằng đặc tả) + sửa ghi chú đặc tả giao diện. Phiên VS Code (`/canh`),
  người dùng nhờ "Sửa cả hai" sau khi soát cảnh 2026-11-14.15 với giao diện 2026-11-14.13.
- **Vườn**: cảnh `nha-ta.json` đặt Vườn phía **đông** (sau cổng trăng), artboard HUD 2026-11-14.13 vẽ vườn bên trái (hình giữ chỗ).
  Giữ cảnh; `docs/screen_specs.md` mục "Nhà của ta" thêm dòng: vị trí ô, dấu ô, camera lấy theo cảnh, không theo nền artboard.
  Không đổi `nha-ta.json`, không đổi mã ô.
- **Chữ trên vòng trận**: vòng trận về ở nhà đang khắc 起源 (Khởi Nguyên) như ở trấn. Đề xuất: ở Nhà của ta khắc **我家**; trấn giữ 起源;
  cảnh vùng khác giữ như hiện tại.
- **Cần code**: `TeleportSpec` thêm trường `text` (chuỗi Hán 1–3 chữ, mặc định `"起源"` — giữ cảnh cũ); `web/src/scene/truyenTong.ts`
  dùng `tp.text` thay hằng `TELEPORT_TEXT` khi vẽ phù hiệu; `specCheck` nhận trường mới; `designPreview.ts` nạp font cho chữ đó.
  Xong thì `design/scene/nha-ta.json` đặt `"teleport": { …, "text": "我家" }` (`/canh`).
- Luật: không chạm (R-NHA-1 chỉ nói có vòng trận).
- `scene:check`: không chạy lại (không đổi đặc tả). Ảnh: không chụp mới.
- File: `docs/screen_specs.md`, `CHANGELOG.md`.

## 2026-11-14.15 — Cảnh: Nhà của ta 我家 (tiểu viện riêng, 12 ô trang trí)

- Loại: cảnh 3D — **bố cục** (cảnh vùng mới `design/scene/nha-ta.json`, mã cảnh `nha-ta`). Đáp ứng kế hoạch
  `docs/tasks/2026-11-14-nha-nguoi-dung.md` NV4. Phiên VS Code làm thay vai thiết kế (`/canh`); **người dùng duyệt trên
  Canvas 3D 2026-11-14**.
- Bố cục: tiểu viện tường vôi 32 × 26 (x −16 … 16, z −14 … 12), cổng mái ngói giữa tường nam (biển "Nhà của ta"), tường
  thấp 2,2 m x 6,5 có cổng trăng "Vườn" chia **Sân trước** (tây) và **Vườn** (đông). Nhà chính `chinh-phong` kiểu mới
  **`nha-o`** (nhà ở 3 gian 正房, một tầng, gian giữa mở vào được, trong trống) tâm (0; −8) 10,5 × 6. Lối lát từ cổng lên
  thềm + nhánh sang cổng trăng và vào vườn. Tùng (−12,5; −10,5), trúc (−13; 8,5) trong sân; trúc mao ba phía ngoài tường.
  Vòng trận về (0; 7) r 4; người chơi bắt đầu (0; 2). Trời sáng xám xanh, sương 18–75, nền gạch vuông màu rêu.
- Khu (`site.areas`): Chính phòng 正房, Vườn 園, Sân trước 前院.
- Ô trang trí (`decorSlots`, R-NHA-2) — 12 ô: **trong** ×3 (−3,2; −9,8) · (0; −10) · (3,2; −9,8) sát tường sau nhà; **san**
  ×3 (−3,5; −2) · (3,5; −2,6) · (−7; 3,5); **vuon** ×6 (9; −11) · (13; −11) · (11; −7) · (14; −4) · (10,5; 4) · (14; 8).
  Mã ô là khoá lưu nhà (R-NHA-3) — **không đổi mã**.
- Luật: R-NHA-1 (vòng trận về, nơi trên bản đồ — mục 2026-11-14.13), R-NHA-2 (ô, loại ô), R-VA-* (tường viện, nhà
  `nha-o` va chạm tường + cột hiên) — không lệch.
- `scene:check`: Không có lỗi (mọi cảnh). Hiệu năng Canvas 3D (chưa có vật trang trí): trên xuống 55 draw call ·
  21,5k tam giác; cả sân 54 draw call. Đặt đủ 12 ô: thêm ≤ 14 draw call · ≤ 5,6k tam giác (vật 1 draw call, đèn lồng /
  tranh chữ 2) + dấu ô 6 draw call khi trang trí → vẫn < 80.
- Cần code: kiểu nhà `nha-o` (đã có, `web/src/scene/kien_truc/nha_o.ts`); hình 13 vật + dấu ô (NV6 — `scene/decorItems.ts`,
  `scene/decorLayer.ts`); ghép chế độ trang trí + HUD (NV8), nơi trên bản đồ (NV9).
- Canvas 3D: không đăng bản này (theo yêu cầu). Ảnh: `screens/Canh-nha-ta.png` (cả sân), `screens/Canh-nha-ta-tren.png`
  (trên xuống). Ảnh trong nhà (`?nv=0,-8.5`) chụp headless ra trang trắng — chưa có.
- File: `scene/nha-ta.json`, `screens/Canh-nha-ta.png`, `screens/Canh-nha-ta-tren.png`, `CHANGELOG.md`.

## 2026-11-14.14 — Cảnh: tiệm Tạp hoá 雜 bên lối Cổng Trấn (Khởi Nguyên Trấn)

- Loại: cảnh 3D — **bố cục**. Đáp ứng kế hoạch `docs/tasks/2026-11-14-van-tien.md` NV10, quyết định 1 (người dùng đã chọn
  hướng A: tiệm mới kiểu `cua-hang` biển 雜 trong trấn, mở bằng nút nổi "Vào tiệm"). Phiên VS Code làm thay vai thiết kế
  (`/canh`); người dùng duyệt hướng, **chưa duyệt trên Canvas 3D** — xem trên app sau khi gộp.
- `design/scene/scene.json`:
  - `buildings` thêm `{ "id": "tap-hoa", "kind": "cua-hang", "x": -11, "z": 30, "w": 8, "d": 6, "rotY": 90, "title": "Tạp hoá",
    "roofColor": "#3b3f44", "sign": "雜", "goods": "thung" }` — 2 gian, mặt tiền mở nhìn +x ra lối lát đá Cổng Trấn
    (x −4 … 4); chiếm x −14 … −8, z 26 … 34, mặt tiền đúng mép sân lát x −8.
  - `site.areas` "Cổng Trấn": `from` [−8, 17] → [−15, 17] — đứng trong tiệm chip vẫn ghi Cổng Trấn.
- Vì sao chỗ này: khảo cứu `docs/tham_khao/tien-ich-giao-luu.md` (hướng A) đặt **phố chợ dọc lối vào** (cửa hàng 2 tầng
  hai bên lối 8 m, kiểu 廟前街); người chơi bắt đầu ở (0; 36) đi thẳng lên cổng nên thấy tiệm ngay bên trái. Nền đã phẳng
  (bục x −53 … −8, z 18 … 42), không chắn lối 8 m, cách tùng (−11; 22) / (−11; 38) 4 m, đèn đá (−4,5; 27,5) 3,5 m, tường trấn
  z 17 cách 9 m. Phía đông lối để trống cho dãy tiệm sau (mép đông chưa san phẳng). Giọng C5: ngói xám, gỗ sẫm, cờ dọc.
- Nhận biết cho nút "Vào tiệm" (NV11): **mã nhà `tap-hoa`** — `cua-hang` là nhà vào được, `world.rooms` có phòng
  `zoneId === "tap-hoa"` (sàn `floor`). Không thêm trường đặc tả. **Không đổi mã này** (code NV11 sẽ dựa vào).
- Luật: `R-VA-*` (va chạm cửa hàng như hai tiệm Giang Nam), `R-HUD-1/3` (khu Cổng Trấn mở rộng) — không lệch.
- `scene:check`: Không có lỗi (mọi cảnh). Hiệu năng Canvas 3D: trên xuống 146 draw call · 116k tam giác (≤ 150 / 150k, sát
  trần — thêm tiệm ở trấn nên làm atlas biển trước); góc chơi trước cổng 80 draw call · 55k.
- Cần code: không (NV11 làm nút "Vào tiệm").
- Canvas 3D: chưa đăng bản này (theo yêu cầu). Ảnh: `screens/Canh-tap-hoa.png`.
- File: `scene/scene.json`, `screens/Canh-tap-hoa.png`, `CHANGELOG.md`; file sinh `web/src/fonts/han*` (thêm 雜).
## 2026-11-14.13 — Nhà của ta 我家: nơi trên bản đồ, nút Trang trí, chế độ trang trí

- Loại: giao diện · chuỗi · dữ liệu (bản đồ). Màn: **Nhà của ta** (HUD web) + **bản đồ truyền tống** (nơi mới). Đặc tả:
  `docs/screen_specs.md` mục cùng tên.
- Phiếu đáp ứng: `docs/phieu_thiet_ke/2026-11-14-nha-nguoi-dung.md` (mục 1–3; mục 4 thẻ tên khu bỏ theo R-HUD-3).
- Vẽ trong phiên VS Code theo vai thiết kế; người dùng duyệt "Ổn, chốt".
- Artboard: `NhaTa-ban-do`, `NhaTa-doc`, `NhaTa-doc-trang-tri`, `NhaTa-doc-o-trong`, `NhaTa-doc-o-co-vat`, `NhaTa-doc-the-khoa`,
  `NhaTa-ngang`, `NhaTa-ngang-o` (+ `canvas.json`).
- Quyết định:
  - Bản đồ: "Nhà của ta" ở góc trên phải **Trung Nguyên** (1190; 560), gần Khởi Nguyên Trấn; vùng chạm **r 80** riêng (để không chồng
    r 105 của trấn) → `ban-do.json` `noi` có thể mang `r` riêng; code đọc `r` từng nơi (trước dùng chung 105).
  - Nút "Trang trí" nằm cạnh nút Trò chuyện (dọc trên, ngang trái); chế độ trang trí ẩn cụm điều khiển, giữ ví, có viên nhắc + "Xong".
  - Dấu ô = vòng elip trên nền + nút tròn nổi có huy hiệu loại ô; bảng danh mục dọc nửa dưới / ngang cột phải; thẻ vật dùng lại kiểu
    2026-11-14.12 (khoá → chỉ dẫn Tạp hoá, không mua trong nhà).
- Dữ liệu: `scene/ban-do/ban-do.json` (+ nơi `nha-ta`, vùng trung-nguyen), `scene/ban-do/ve-ban-do.html` (biểu tượng + `r` riêng),
  `scene/ban-do/ban-do-goc.png` vẽ lại, `screens/BanDo-trang-thai.png` vẽ lại.
- Token: không thêm. Chuỗi mới: `homeName`, `decor*` (11).
- Luật bị chạm: không đổi — R-NHA-1 (đi từ bản đồ, luôn mở), R-NHA-2 (ô / đặt / thay / gỡ, đứng yên, xoay camera) khớp. Ghi chú cho
  phiên code: ví dụ R-NHA-1 có thể nêu toạ độ chạm (1190; 560) r 80. Thẻ khoá theo đề xuất R-NHA-4 của 2026-11-14.12.
- Cảnh 3D của nhà (`design/scene/nha-ta.json`, vị trí ô) chưa có — việc của `/canh`; nền artboard là hình vẽ giữ chỗ.

## 2026-11-14.12 — Văn tiền 文錢: ví HUD, hiệu ứng nhận tiền, Tạp hoá 雜貨, thẻ vật khoá ở nhà

- Loại: giao diện · token · chuỗi · dữ liệu (bảng giá đề xuất) · luồng/luật (đề xuất). Màn: **Ví Văn tiền + hiệu ứng** (HUD
  web + Flutter), **Tạp hoá** (Flutter, mới), **Danh mục trang trí — thẻ vật** (mở rộng phiếu `2026-11-14-nha-nguoi-dung`).
  Đặc tả: `docs/screen_specs.md` ba mục cùng tên.
- Phiếu đáp ứng: `docs/phieu_thiet_ke/2026-11-14-van-tien-cua-hang.md` (phiếu còn trong máy, chưa lên GitHub — phiên code
  đang soạn; dòng "Đã vẽ" ghi ở bản trong máy). Ý tưởng gốc: `docs/y_tuong/2026-11-14-van-tien.md` (hướng A).
- Vẽ trong phiên VS Code theo vai thiết kế (người dùng dán phiếu, duyệt "Ổn, chốt").
- Artboard: `VanTien-HUD-doc`, `VanTien-HUD-ngang`, `VanTien-vi-trang-thai`, `VanTien-hieu-ung`, `CuaHang-doc`,
  `CuaHang-doc-ngheo`, `CuaHang-doc-xac-nhan`, `CuaHang-doc-vua-mua`, `CuaHang-doc-het`, `CuaHang-ngang`,
  `TrangTri-the-vat` (+ `canvas.json`).
- Quyết định:
  - Ví ở **góc trên phải** (dọc + ngang), viên kính 36. Không trái R-HUD-1 (chỉ cấm chip tên khu + nút góc nhìn).
  - Đồng xu lỗ vuông vàng đồng; xu bay khắc chữ vừa học ở mặt sau; xu trong ví không khắc.
  - Màn Flutter che HUD → hiệu ứng dùng **ví tạm** trượt vào góc trên phải màn Flutter.
  - Tạp hoá là màn Flutter cùng họ Danh mục sách; giá ghi số + số chữ Hán (…文).
  - **Không mua trong nhà**: thẻ khoá ở danh mục trang trí chỉ dẫn ra Tạp hoá.
  - Hình vật trong thẻ là bản vẽ phẳng giữ chỗ — phiên code có thể thay ảnh chụp vật 3D.
- Token mới: `color.coin-rim` #A9802F, `color.coin-ink` #5A3E12 (đồng xu); `color.slate-muted` #5E6A70 (đã dùng từ các mục
  trước, nay đặt tên); `size.wallet` 36.
- Chuỗi mới (`l10n/vi.arb`): `coinName`, `wallet*`, `reward*`, `shop*`, `slotGarden/Yard/Indoor`, `decor*`.
- Dữ liệu — **bảng giá đề xuất** (`web/src/zones/decor.ts` `price`): Trúc cảnh 30 · Đèn lồng 30 · Tranh chữ 40 · Chậu lan 50 ·
  Mai 60 · Lư hương 70 · Tùng 80 · Án đọc 90 · Bàn trà 100 · Kệ sách 120 · Bình phong 150 · Đá Thái Hồ 160 · Ao sen 200.
- Luật bị chạm — **đề xuất** (phiên code hỏi người dùng rồi sửa sổ):
  - Nhóm mới **R-TIEN-*** theo ý tưởng (nguồn + mức thưởng, trần trò 60 / ngày, mua: đủ tiền → trừ → vào sở hữu, không âm,
    không mất khi nghỉ) — thêm: số xu bay = 1 / 5 Văn tiền (tối đa 5) chỉ là hiệu ứng, không ảnh hưởng số dư.
  - **R-NHA-4**: người mới sở hữu sẵn **Trúc cảnh, Đèn lồng, Tranh chữ**; các vật khác mua ở Tạp hoá với giá trên; thẻ chưa
    có hiện khoá + giá, không đặt được.
  - **R-NHA-2**: giữ "một vật đặt được ở nhiều ô" — mua một lần là đủ (bỏ cụm "tới khi có tiền tệ").
  - Người dùng đã duyệt ("Ổn, chốt").
- Ảnh: chưa có.

## 2026-11-14.11 — Bộ ảnh nhiều góc NPC Tiểu nhị 小二 (hướng A trà bác sĩ trẻ 茶博士)

- Loại: tài nguyên 3D — ảnh đầu vào (Hunyuan3D-2mv). Phiếu đáp ứng: `docs/phieu_thiet_ke/2026-11-13-anh-tieu-nhi.md`.
- Mã mục: phiên thiết kế ghi `.7`; khi gộp nhánh (2026-11-14) đổi thành `.11` vì máy VS Code đã dùng .7 cho "Bản đồ truyền tống: chỉ chữ Việt…".
- Người dùng chưa ưng mô tả phiếu cũ (áo lam, khăn trắng vắt vai, kiểu tiểu nhị trên phim) → khảo cứu `docs/tham_khao/tieu-nhi.md`
  (3 hướng, artboard `TieuNhi-huong`) → người dùng chọn **A "trà bác sĩ trẻ"**: khăn vấn nâu sẫm #4A4038 thắt nút + 2 đuôi sau gáy,
  áo ngắn màu trà #B07A4A cổ giao lĩnh vạt trái đè phải, **dây tháp tay áo 襻膊 đỏ son #A8322A** buộc tay áo, chéo chữ X sau lưng,
  đai nâu #3A2418, tạp dề chàm #3F5873, khăn lau ngà gài hông, quần nâu #5A4636 + xà cạp ngà, giày đen. Màu ấm — tách khỏi Mặc
  Ông (chàm), Tiểu Mặc (trắng), thủ thư (thanh lục).
- Ảnh: `models/anh/tieu-nhi-{truoc,trai,sau,phai,mat}.png` — Google Gemini (người dùng chạy). Câu lệnh: ảnh trước đính kèm
  `anh/nhan-vat-truoc.png` ("NEW character in exactly the same 3D vinyl toy style… young Song-dynasty teahouse server… red cloth cord
  … crosses in an X on the back… A-pose… orthographic… plain #DDDDDD"); trái / sau / phải / cận mặt mỗi ảnh một cuộc trò chuyện mới,
  đính kèm ảnh trước. Nguyên văn cả 5 câu: ghi chú `tieu-nhi-cau-lenh` trong `source/canvas.json`.
- Chuẩn hoá (Pillow): tách nền xám nối mép ảnh, nền #DDDDDD, bỏ sao Gemini, 4 góc chung hệ số thu 0,978, đế giày 90 %, đỉnh đầu
  10 % (sau, búi cao nhất) – 11,6 % (trước), trục thân theo chân giữa ảnh; PNG 1024 × 1024. Ảnh duyệt: `screens/TieuNhi-bo-anh.png`.
- **Lưu ý cho `/tai-nguyen`**: khăn lau ở hông **trái** nhân vật (câu lệnh ghi phải) nhưng **khớp cả 4 góc** — giữ. Đuôi khăn vấn
  rủ cạnh má ở ảnh trước: mảnh nhỏ, có thể dính mặt khi dựng.
- Bước kế: `bash .claude/skills/tai-nguyen/scripts/nhan-vat.sh tieu-nhi <ra>` → `models/tieu-nhi.glb` (phiên `/tai-nguyen`).
- File: `models/anh/tieu-nhi-*.png` (5), `models/LICENSES.md`, `screens/TieuNhi-bo-anh.png`, `source/TieuNhi-bo-anh.dc.html`,
  `source/TieuNhi-huong.dc.html`, `source/canvas.json`; ngoài design: `docs/tham_khao/tieu-nhi.md` + README (khảo cứu).

## 2026-11-14.10 — Ngồi ôn: nút, cuộn sách trên tay, bảng chọn (cuộn treo), màn Bộ đã học

- Loại: giao diện · chuỗi · luồng/luật (đề xuất). Màn: **Ngồi ôn** (HUD web + vật 3D + bảng chọn Flutter) và **Bộ đã
  học** (Flutter) — đặc tả `docs/screen_specs.md` hai mục cùng tên.
- Phiếu đáp ứng: `docs/phieu_thiet_ke/2026-11-13-ngoi-on.md`.
- Mã mục: phiên thiết kế ghi `.6`; khi gộp nhánh (2026-11-14) đổi thành `.10` vì máy VS Code đã dùng .1 → .8 (người dùng chọn giữ số bên máy).
- Artboard: `NgoiOn-doc-ton-mon`, `NgoiOn-doc-rung-truc`, `NgoiOn-doc-chua-hoc`, `NgoiOn-doc-du-50`,
  `NgoiOn-ngang-ton-mon`, `NgoiOn-ngang-chua-hoc`, `NgoiOn-nut-trang-thai`, `NgoiOn-cuon-sach`, `BoDaHoc-doc`,
  `BoDaHoc-doc-day`, `BoDaHoc-ngang` (+ `canvas.json`).
- Quyết định:
  - Bảng chọn là **cuộn treo** (giấy `map-paper` giữa hai trục gỗ, đầu trục ngọc viền vàng, ấn son 溫故) — cùng họ với
    cuộn sách trên tay và cuộn bản đồ. Đặt **nửa trên** (dọc) / **bên phải** (ngang) để luôn thấy nhân vật ngồi cầm cuộn;
    cảnh tối 16 %; cần điều khiển, cụm nút, nút Trò chuyện ẩn khi bảng mở.
  - Mục mờ: viền nét đứt + dòng lý do có biểu tượng (không chỉ giảm độ mờ — chữ vẫn đọc được ≥ 4,5:1).
  - Cuộn sách trên tay: cuộn tay mở ngang, trục 0,22 m, giấy 0,26 × 0,18, tâm cao 0,30 trước ngực 0,18, ngửa 30°; nhịp mở
    0,3 → 1 s; bỏ chữ Hán trên đầu lúc nhập định (mục 2026-11-13.19).
  - Bộ đã học: lưới ô (chữ, tên, 7 chấm bậc nhớ theo R-ON-1, hạn ôn), bộ đến hạn viền son.
- Token: không thêm (dùng scroll-wood, map-paper, jade, gold, lacquer, frost*). Màu chữ mờ `#5E6A70` đã dùng ở các mục
  trước — phiên code xem có nên thành token `slate-muted`.
- Chuỗi (`l10n/vi.arb`): đổi `actionSit` "Ngồi ôn", `actionSitting` "Đang ôn", `actionSitLabel` "Ngồi ôn"; **bỏ**
  `actionCultivate`, `actionCultivating`, `actionCultivateLabel`; thêm `actionSit*Label`, `reviewScroll*`, `reviewDue*`,
  `learnNew*`, `learnAt*`, `learnAllDone*`, `viewLearned*`, `hintGoForest`, `standUp`, `learned*`.
- Luật bị chạm — **đề xuất** (phiên code hỏi người dùng rồi sửa sổ):
  - **R-ON-8**: chưa học bộ nào → mục Ôn ghi "Chưa có bộ nào để ôn" (thay "Hôm nay đã ôn xong") và bảng có thêm dòng gợi ý
    "Chưa học bộ nào. Đến Truyền Tống Đài, chọn Rừng trúc rồi Ngồi ôn để học bộ đầu tiên." Ôn khi n = 0 không ghi "(0)".
    Không mục nào dùng được → không mục nào nổi bật.
  - **R-ON-8 / R-VUNG-3**: khi bảng mở, ẩn cần điều khiển, cụm nút hành động, nút Trò chuyện.
  - Người dùng đã duyệt bố cục ("Ổn, chốt").
- Ảnh: chưa có (nền cảnh là hình vẽ giữ chỗ).

## 2026-11-14.9 — Trò chuyện kênh chung (nút, ô nhập, khung kênh, bong bóng trên đầu)

- Loại: giao diện · chuỗi. Màn: **Trò chuyện kênh chung** (HUD web) — đặc tả `docs/screen_specs.md` mục cùng tên.
- Mã mục: phiên thiết kế ghi `.1`; khi gộp nhánh (2026-11-14) đổi thành `.9` vì máy VS Code đã dùng .1 cho "Tường mỏng…".
- Phiếu đáp ứng: `docs/phieu_thiet_ke/2026-11-14-tro-chuyen-kenh-chung.md` (phiếu còn trong máy, chưa lên GitHub — phiên
  code đang soạn; dòng "Đã vẽ" ghi ở bản trong máy).
- Artboard: `Chat-doc` (đi lại: khung thu gọn + bong bóng mình / NPC), `Chat-doc-go` (đang gõ, bàn phím, khung mở rộng,
  52/60), `Chat-ngang` (bong bóng chồng → đẩy lên + vạch nối), `Chat-ngang-go`, `Chat-trang-thai` (5 trạng thái ô nhập,
  khung rỗng / đầy + "Tin mới", bong bóng 1 từ / 57 chữ / Hán + Việt / NPC, vòng đời 6 s, nút thường / nhấn, khi nào
  ẩn). Nền giữ chỗ: ảnh Canvas 3D mới tải lên canvas (`chat-nen-doc.png`, `chat-nen-ngang.png`).
- Quyết định thiết kế (phiếu để ngỏ):
  - Nút "Trò chuyện" tròn 48 bên phải ngay trên cụm hành động (ngón cái với tới; góc trên trống theo `R-HUD-1`).
  - Khung thu gọn trái trên joystick, không bắt chạm (`R-DIEU-1`), mờ hết sau 10 s im lặng.
  - **Gửi xong đóng ô nhập** (thấy ngay bong bóng của mình).
  - Đếm chữ chỉ hiện từ 50; quá 60 không cắt chữ — báo đỏ, Gửi mờ. Gửi dồn < 1,5 s: Gửi mờ + vòng chờ.
  - Bong bóng 3 kiểu: mình viền `jade`, người khác kính, NPC giấy viền vàng. Chồng nhau → bong bóng cũ hơn đẩy lên.
  - Tên kênh "Kênh chung" + 傳音; tên mình "Ta".
- Thành phần mới (`docs/components.md`): nút Trò chuyện, khung thu gọn, khung mở rộng, ô nhập + Gửi, bong bóng. Token: không
  thêm.
- Chuỗi mới (`l10n/vi.arb`): `chatOpen`, `chatChannel`, `chatHint`, `chatSend`, `chatClose`, `chatEmpty`, `chatEmptySub`,
  `chatSelf`, `chatCount`, `chatTooLong`, `chatWait`, `chatNew`.
- Luật: không đổi. Theo `R-CHAT-1/2/3` (đang "chờ"), `R-DIEU-1`, `R-NPC-2`, `R-HUD-1`, `R-MAN-1`. Đề xuất ghi thêm vào
  `R-CHAT-3` (phiên code hỏi người dùng): khung thu gọn tự mờ sau 10 s im lặng; gửi xong ô nhập đóng.
- File: `source/Chat-*.dc.html` (mới), `source/canvas.json`, `docs/screen_specs.md`, `docs/components.md`, `l10n/vi.arb`.
## 2026-11-14.8 — Đổi tên: app "Tiểu Mặc 3D", trung tâm "Khởi Nguyên Trấn"

- Loại: chuỗi · dữ liệu (cảnh, bản đồ) · luồng/luật (chỉ chữ). Phiên VS Code (`/lead`, kế hoạch
  `docs/tasks/2026-11-14-doi-ten-khoi-nguyen-tran.md`); người dùng: "không muốn tên là văn uyên tông nữa mà cả ứng dụng
  tên Tiểu Mặc 3D còn phần trung tâm hãy tìm 1 cái tên khác phù hợp với vai trò của nó" → chọn **Khởi Nguyên Trấn**
  起源鎮 (nơi chung, ai cũng bắt đầu ở đây, trung tâm nối đi mọi vùng); đổi luôn tên khu kiểu môn phái. Chỉ tên hiển thị
  (mã `van-uyen`, `tong-mon`, gói `hoc_xa_3d` giữ).
- Tên app trên máy: "Học Xá 3D" → **"Tiểu Mặc 3D"** (Android, iOS, web, tiêu đề trang).
- `scene.json`: `site.name` Văn Uyên Tông → Khởi Nguyên Trấn, biển cổng 文淵宗 → 起源鎮; khu Sơn Môn 山門 → **Cổng Trấn**
  鎮門, Ngoại Môn 外門 → **Quảng Trường** 廣場, Nội Môn 內門 → **Thượng Trấn** 上鎮.
- Bản đồ: nơi `van-uyen` → "Khởi Nguyên Trấn" (Hán 起源), vẽ lại giấy. Phù hiệu vòng trận 文淵 → 起源.
- Chuỗi (`l10n/vi.arb`): `siteName`, `siteHan`, `areaNgoaiMon`, `areaSonMon`, `placeVanUyen`, `dailyEyebrow`, màn tải
  "Đang mở sơn môn…" → "Đang mở đường…". Lời thoại Tiểu Mặc / Mặc Ông viết lại theo vai trấn chung.
- Luật: 14 quy tắc chỉ đổi chữ (tông môn → trấn, tên khu) — sổ + tài liệu online, đã `--mark-synced`.
- File: `scene/scene.json`, `scene/ban-do/{ban-do.json,ve-ban-do.html,ban-do-goc.png}`, `screens/BanDo-trang-thai.png`,
  `l10n/vi.arb`. Tài liệu cũ (`scene/tong_mon.md`, `hanh_trinh.md`, mục CHANGELOG cũ) giữ tên cũ như lịch sử.

## 2026-11-14.7 — Bản đồ truyền tống: chỉ chữ Việt, bỏ đường toả về trung tâm

- Loại: giao diện (tấm giấy bản đồ). Phiên VS Code làm thay thiết kế; người dùng: "trên bản đồ bỏ tiếng trung và các
  đường nối đến trung tâm".
- Bỏ mọi chữ Hán trên giấy: tên vùng, tên nơi, dấu triện 文淵行旅, chữ 北 trên la bàn (→ "B"), triện 家 trên biểu tượng
  Văn Uyên Tông. Tên nơi chỉ còn tiếng Việt 46/700 `slate` viền giấy, cách tâm biểu tượng 76. Tên vùng: tiếng Việt in hoa
  46/700 giãn 12 px, mờ .42; vùng chưa khám phá giữ một dòng "MẠC BẮC · chưa khám phá".
- Bỏ quan đạo từ Văn Uyên Tông tới các nơi và đường cụt Văn Uyên → Lĩnh Nam. Giữ: đường biển Giang Nam → Bồng Lai, đường
  cụt từ các nơi vào vùng chưa khám phá (Tơ lụa → tây, Rừng trúc → Điền Nam, Trường Thành → Mạc Bắc qua cổng).
- Vị trí tên vùng dời theo chữ Việt dài hơn: Tây Vực (190; 538) · Kinh Kỳ (1560; 140) · Trung Nguyên (990; 925) · Ngô Việt
  (1420; 1050) · Đông Hải (1850; 1010).
- Toạ độ nơi, vùng chạm, ghim, huy hiệu: không đổi so với .6. `ban-do.json` giữ `han` (thẻ HUD "sắp mở" vẫn dùng). Cần
  code: không — `npm run build`.
- File: `scene/ban-do/ve-ban-do.html`, `ban-do-goc.png`, `ban-do.json` · `screens/BanDo-trang-thai.png` · `docs/screen_specs.md`.

## 2026-11-14.6 — Bản đồ truyền tống: thế giới chia vùng, mỗi cảnh là một điểm trong vùng

- Loại: giao diện (tấm giấy bản đồ) · dữ liệu (toạ độ + danh sách vùng). Phiên VS Code làm thay thiết kế; người dùng:
  "các vùng đất vẫn đang lớn… phải phân thành các vùng và các map hiện tại chỉ là 1 phần của vùng đó… trên nền 1 bản đồ
  có ý nghĩa chứ không phải chỉ cách thể hiện 7 vùng".
- **Nền = các miền** (theo địa lý Trung Hoa cổ, phân vùng nhiễu, ranh nét mực nâu đứt): 西域 Tây Vực (tơ lụa) · 燕雲 Yên
  Vân (Trường Thành) · 京畿 Kinh Kỳ (Tử Cấm Thành) · 中原 Trung Nguyên (Văn Uyên Tông, nhà) · 巴蜀 Ba Thục (Rừng trúc —
  "biển trúc" Thục Nam) · 吳越 Ngô Việt (Giang Nam) · 東海 Đông Hải (Bồng Lai). **Chưa khám phá** (giấy gạch chéo, chỗ cho
  nơi mới): 漠北 Mạc Bắc (bắc Trường Thành) · 嶺南 Lĩnh Nam · 滇南 Điền Nam.
- Tên vùng: Hán 96 mờ (.30) giãn 18 px + tên Việt in hoa 32 giãn 6 px (.62); vùng chưa khám phá một dòng "漠北 MẠC BẮC ·
  chưa khám phá" (Hán 40, Việt 26).
- **Nơi = điểm nhỏ**: biểu tượng × 0,6 trên đế elip giấy 184 × 52; tên Hán 56 / Việt 40 cách tâm 72; vùng chạm r 105.
  Toạ độ: Tơ lụa (380; 300) · Trường Thành (960; 225) · Tử Cấm Thành (1450; 290) · Rừng trúc (480; 770) · Văn Uyên
  (1000; 680) · Giang Nam (1450; 760) · Bồng Lai (1880; 610).
- Giữ từ .5: quan đạo toả từ nhà (dừng trước biểu tượng), đường biển + thuyền sang Bồng Lai, đường cụt nét đứt vào vùng
  chưa khám phá (Mạc Bắc qua cổng tường, Lĩnh Nam, Điền Nam, tây), Trường Thành = ranh Mạc Bắc. Sông Hoàng Hà / Trường
  Giang vắt ngang các miền.
- Lớp trạng thái theo cỡ mới: ghim dx −72 dy −40 r 52; huy hiệu dx 62 dy −62 r 28.
- `ban-do.json` thêm `vung` (id, Hán, tên, `noi` thuộc vùng, `chuaKhamPha`) — để tra khi thêm nơi; code chưa đọc.
  Cần code: không — `npm run build` (bộ cắt font lấy thêm chữ Hán tên vùng).
- Ở màn dọc tên nơi ≈ 7 px (Việt 40 trên giấy rộng 352) — nhỏ; hướng sau: bản đồ kéo / phóng được (cần code).
- File: `scene/ban-do/ve-ban-do.html`, `ban-do-goc.png`, `ban-do.json` · `screens/BanDo-trang-thai.png` · `docs/screen_specs.md`.

## 2026-11-14.5 — Bản đồ truyền tống: nối các khu thành một thế giới

- Loại: giao diện (tấm giấy bản đồ) · dữ liệu (toạ độ). Phiên VS Code làm thay thiết kế; người dùng: "cách trình bày của
  các vùng đất đang tách rời chứ chưa có logic nào".
- **Quan đạo toả từ nhà**: Văn Uyên Tông ở giữa, mỗi khu một đường đất (viền nâu 20 px, lòng #F3E9D2 9 px) về nhà — hình
  sao, không thứ tự (khác đường "rắn" cũ). Đường chỉ chạy giữa mép hai khu, không xuyên biểu tượng / chữ; đường lên
  Trường Thành vào sườn đông của khu để tránh nhãn.
- **Đường biển**: Giang Nam → bến bờ đông → nét đứt trắng + thuyền sang đảo Bồng Lai; một tuyến mờ ra khơi phía đông.
- **Đường cụt vào sương** (chỗ cho nơi mới): Tơ lụa → tây, Rừng trúc → tây nam, Văn Uyên → nam, Trường Thành → bắc (qua
  cổng trên tường), Giang Nam → nam; nửa sau nét đứt mờ dần, cuối đường có sương.
- **Trường Thành** chạy dọc dãy núi phía bắc (y ≈ 78), tháp canh cách 200 px, chừa cổng ở x 1000.
- Giãn khu: elip khu rx 190 · ry 180 (tâm dưới biểu tượng 60); bờ biển dời đông 90 px. Toạ độ: Tơ lụa (470; 320) ·
  Trường Thành (1000; 230) · Tử Cấm Thành (1500; 320) · Rừng trúc (500; 790) · Văn Uyên (1000; 700) · Giang Nam
  (1480; 800) · Bồng Lai (1880; 640). Cần code: không — `npm run build`.
- File: `scene/ban-do/ve-ban-do.html`, `ban-do-goc.png`, `ban-do.json` · `screens/BanDo-trang-thai.png` · `docs/screen_specs.md`.

## 2026-11-14.4 — Bản đồ truyền tống: khu nhỏ lại, chừa đất chưa khám phá

- Loại: giao diện (tấm giấy bản đồ) · dữ liệu (toạ độ). Phiên VS Code làm thay thiết kế; người dùng: "các vùng đất trên
  bản đồ hiện quá lớn tôi muốn nhỏ hơn vì sau này còn có những chỗ khác".
- Mỗi khu chỉ chiếm một mảng elip quanh biểu tượng (rx 205 · ry 185, tâm dưới biểu tượng 45 px, mép uốn nhiễu); phần đất
  còn lại là **đất chưa khám phá**: giấy #ECE5D3, vân gạch chéo mờ, núi xám nhạt, sương — chỗ cho nơi mới (rìa tây, rìa
  nam, khe giữa các khu, biển đông). Đảo Bồng Lai nhỏ lại (150 × 130).
- Biểu tượng × 0,8; nhãn Hán 92 → 74, Việt 62 → 50, cách tâm biểu tượng 150 → 120. Vùng chạm r 150 → **130**.
- Toạ độ (cũ → mới): Tơ lụa (330; 300) → (560; 330) · Trường Thành (950; 230) → (1000; 250) · Tử Cấm Thành (1450; 280) →
  (1400; 330) · Rừng trúc (300; 780) → (600; 760) · Văn Uyên (820; 720) → (1000; 680) · Giang Nam (1300; 770) → (1390; 760) ·
  Bồng Lai (1850; 700) → (1830; 640).
- Lớp trạng thái theo cỡ mới: ghim (dx −95, dy −50, r 66); huy hiệu đồng hồ (dx 82, dy −82, r 34). Cần code: không (code
  đọc số từ `ban-do.json`) — `npm run build`.
- Ở màn dọc chữ nhỏ hơn ≈ 20 % (Việt ≈ 9 px trên giấy rộng 352). Nếu khó đọc → hướng sau: bản đồ kéo / phóng được (cần code).
- File: `scene/ban-do/ve-ban-do.html`, `ban-do-goc.png`, `ban-do.json` · `screens/BanDo-trang-thai.png` · `docs/screen_specs.md`.

## 2026-11-14.3 — Nhãn tên trên đầu nhân vật: chữ trơn viền mực

- Loại: giao diện (thành phần HUD). Phiên VS Code làm thay thiết kế; người dùng: "thay đổi phong cách hiện tên sao cho
  chuyên nghiệp" → chọn **chữ trơn viền tối** (trong 3 hướng: chữ trơn · chữ trơn + danh hiệu · thẻ tên cổ trang).
- Cũ → mới: pill cao 24, nền `frost` .88, chấm vàng 4 px, chữ 12/700 `slate` → không nền / khung / chấm; chữ 13/700 ngà
  #F4F1EA, giãn .02em, viền mực .6 px, bóng 0 1 2 px `slate` .85 + quầng 6 px .45.
- Kèm sửa lỗi L-11: nhãn ẩn khi bản đồ truyền tống / màn tải / bài học phủ cảnh.
- Đã áp: `web/src/style.css` `.label`, `web/index.html` (bỏ chấm). Luật: không đổi.
- File: `docs/components.md`, `docs/screen_specs.md`.

## 2026-11-14.2 — Bản đồ truyền tống: lục địa chia khu + ghim đầu nhân vật chính (bỏ vòng tròn, bỏ triện 此)

- Loại: giao diện (tấm giấy bản đồ) · dữ liệu (toạ độ `ban-do.json`). Phiên VS Code (`/canh`), người dùng: "đổi phong
  cách bản đồ hiện nay thành 1 bản đồ với các khu chứ không theo thứ tự như hiện tại" → chọn **lục địa địa lý**; mở khoá
  "tự do" — đã đúng từ trước (R-HANH-1 không khoá theo tiến độ), không đổi luật.
- Giấy 2048 × 1152 vẽ lại bằng `ve-ban-do.html`: mỗi nơi một vùng đất màu riêng (ranh giới uốn tự nhiên, nét mực nâu,
  dải đậm 14 px trong mép), đại lục phía tây + biển đông, Bồng Lai là đảo ngoài khơi; bỏ đường chấm nối + dòng sông
  "rắn"; thêm sông Hoàng Hà / Trường Giang, la bàn 北, trang trí nhỏ theo khu (đồi cát, núi, ruộng, ao). Biểu tượng và cỡ
  nhãn giữ như .9; font lấy từ `web/node_modules/@fontsource` (vẽ lại không cần mạng); `?xuat` để xuất PNG headless.
- Toạ độ (tâm biểu tượng, r 150 giữ nguyên): Văn Uyên (260; 730) → **(820; 720)** · Rừng trúc (760; 730) → **(300; 780)** ·
  Giang Nam (1260; 730) → **(1300; 770)** · Bồng Lai (1760; 730) → **(1850; 700)** · Trường Thành (1760; 270) →
  **(950; 230)** · Tử Cấm Thành (1160; 270) → **(1450; 280)** · Tơ lụa (560; 270) → **(330; 300)**. `trangThai` giữ (mục
  `khoa` thừa — code đã bỏ). Ghi chú .11 (chấm vàng Rừng trúc đè chữ "lụa") hết: chấm ở (300; 630), nhãn Tơ lụa dừng 610.
- **Lớp trạng thái** (người dùng: "không thích biểu tượng khoanh vùng tròn … không dùng chữ đỏ để chỉ vùng đất đang ở mà
  nên dùng icon đầu nhân vật chính"): bỏ mọi vòng tròn r 150 (vùng chạm vẫn r 150, chỉ không vẽ).
  - `mo` (đã có cảnh): **không vẽ gì**.
  - `oDay`: bỏ triện son 此 → **ghim tròn đầu nhân vật chính** — tâm (x − 110; y − 60), r 80, nền #F4F7F6, viền `jade`
    8 + viền ngoài vàng #D4A64A 4, đuôi nhọn chỉ xuống dài 30 rộng 48, bóng elip 26 × 8. Ảnh mới
    `scene/ban-do/ban-do-nhan-vat.png` 256 × 256 nền trong suốt (cắt từ `models/anh/nhan-vat-mat.png`; ảnh phủ 2,16 r).
  - `sapMo`: bỏ vòng nét đứt, **chỉ còn huy hiệu đồng hồ** (x + 100; y − 100) r 40.
  - `vuaCham` (đổi tên từ `khoaVuaCham`): viền huy hiệu đồng hồ đổi son #A8322A, nhấp nháy 2 lần / 0,6 s (thay vòng son).
  - Bỏ `khoa`.
- Luật: R-HANH-2 không nêu hình vòng / triện → không đổi nội dung (chỉ "nơi đó nhấp nháy" = huy hiệu nhấp nháy).
- Ảnh PNG 1,5 → 2,4 MB (màu khu + vân giấy).
- **Cần code** (`/lead`): `web/src/scene/banDo.ts` vẽ lớp trạng thái theo `trangThai` mới — bỏ `ring` ở `mo` / `sapMo` /
  vừa chạm, bỏ triện 此; `oDay` vẽ ghim (nạp `ban-do-nhan-vat.png` như ảnh giấy — `import.meta.glob ?url`, chạy offline);
  nhấp nháy đọc `vuaCham` thay `khoaVuaCham`. Chưa sửa code thì app vẫn vẽ vòng + 此 (mặc định trong code) trên giấy mới.
- File: `scene/ban-do/ve-ban-do.html`, `ban-do-goc.png`, `ban-do.json`, `ban-do-nhan-vat.png` (mới) · `screens/BanDo-trang-thai.png` ·
  `docs/screen_specs.md` (mục Bản đồ truyền tống).

## 2026-11-14.1 — Tường mỏng, cổng phân cấp, biển chữ Việt, Truyền Tống Đài sang đông

- Loại: cảnh 3D — **bố cục** + **ngoại hình** (đã vào `scene.json`). Phiên VS Code (`/canh` + `/lead`), người dùng:
  "phân bổ ngăn cách tường đang không hợp lý" → phương án A; "tráo vị trí truyền tống trận sang 1 khu khác hợp lý hơn";
  "tường đang hơi dày… đổi phong cách cổng… biển treo đầu các cửa vào khu"; "tất cả các biển đều phải là tiếng việt và là
  tên đọc dễ hiểu"; "tường ở phía trước tàng thư các" → bỏ.
- **Tường**: `walls.thickness` (trường mới, mặc định 1) **1 → 0,5**. Khu tây: tường bắc z 18 → **17** (khớp góc Ngoại
  Môn); bỏ lan can son quanh sân chơi (`fences` → rỗng). Tường chia sân z −11 (thêm rồi **bỏ** theo người dùng) — Kỳ Văn
  Uyển và Tàng Thư Các chung sân, `site.areas` chia ở z −11.
- **Cổng phân cấp** (`walls.gates[].kind`, trường mới): nam + bắc **`lau` cổng mái ngói 門樓** — cửa chữ nhật khung gỗ, lối
  5,8 m, cao 3,2 m, trụ dày 0,8, mái nhô 0,8 m hai mặt, biển gỗ; đông + tây **`trang` cổng trăng** (lối 3,9 m) + biển đá
  khắc trên vòm. Cổng đông **mở lại** (dẫn ra Truyền Tống Đài).
- **Biển** (`walls.gates[].signs`, theo hướng mặt cổng nhìn ra, ghi khu người đi qua sẽ vào) — chữ Việt, tên công năng:
  nam Quảng trường / Lối ra núi · bắc Bậc lên Trà lâu / Quảng trường · đông Đài truyền tống / Quảng trường · tây Sân chơi ·
  Thư viện / Quảng trường. Biển nhà 品茗閣 → **Trà lâu**, 藏書閣 → **Thư viện**; cờ 茶 → **Trà** (chữ dọc T / R / À);
  bảng 日課榜 → **Nhiệm vụ hằng ngày**; biển bàn chơi 五子棋 / 鬥字 → **Cờ caro** / **Đấu chữ** (một dòng, `han` rỗng).
- **Truyền Tống Đài**: `teleport.center` (0; 0) → **(30; 0)** ngoài cổng đông, nền lát x 17…41, z −10…10 (`terrain.plateaus`
  thêm 1); về tông môn đứng (21,8; 0). Sư phụ Mặc Ông (−3,5; 9) → **(21,5; −4,5)** nhìn tây. Khu "Truyền Tống Đài" x 17…41,
  z −10…10. Giữa sân: phiên này đặt đỉnh đồng + 4 đèn đá + 4 tùng góc; **giữa sân hiện là nhật quỹ + 4 bồn hoa của phiên
  khác** (chưa có mục nhật ký). *Đính chính*: 梅 蘭 竹 菊 của bồn hoa chỉ là mã chọn cây trong đặc tả (`props[].text`),
  không vẽ ra cảnh — không phải biển, không lệch yêu cầu "biển chữ Việt"; tông môn không còn biển chữ Hán.
- Luật (đã sửa sổ + online, `--mark-synced`): R-VA-1 (tường dày 0,5 → dừng z −16,25; cổng 門樓 lối 5,8, x 3 dừng z 16,1),
  R-DIEU-4 + R-HUD-3 (điểm giữa sân (0; 0) → (0; 6)), R-HANH-2 (về đứng (21,8; 0)), R-GIAO-1, R-GIAO-2, R-NV-1. Test mới
  `web/src/scene/walls.test.ts` (R-VA-1).
- `scene:check`: không có lỗi. Draw call / tam giác: góc chơi 76 (không đổi), nhìn trên 117 · 131,6k (≤ 150 / 150k).
- Code (chưa commit — lẫn việc dở của phiên khác trong cùng file): `scene/walls.ts`, `kien_truc/tuong.ts`, `spec.ts`,
  `specCheck.ts`, `signAtlas.ts`, `textures.ts` (`drawStoneSign`, cờ chữ dọc), `kien_truc/do_pho.ts`, `scripts/check-scene.mjs`,
  `zones/dialogs.ts` (Tiểu Mặc: "Truyền Tống Đài ngoài cổng đông"). Kế hoạch `docs/tasks/2026-11-13-tuong-cong-khu.md`,
  `docs/tasks/2026-11-13-bien-tieng-viet.md`.
- Canvas 3D: bản 36. Ảnh: `screens/Canh-tren.png` (ghi đè), `Canh-cong-nam.png`, `Canh-cong-dong.png`, `Canh-cong-tay.png`,
  `Canh-truyen-tong-dai.png` (ghi đè), `Canh-thu-vien-mat-tien.png`, `Canh-bien-tra-lau.png`, `Canh-bien-nhiem-vu.png`,
  `Canh-bien-co-caro.png`.
