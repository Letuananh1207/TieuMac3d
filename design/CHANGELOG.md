# Nhật ký thiết kế

Mỗi lần chốt một mục, mới nhất ở trên. Mã `<YYYY-MM-DD>.<số>`. Mỗi mục: loại (token · chuỗi · giao diện ·
luồng/luật · dữ liệu), màn / thành phần, phiếu đáp ứng (nếu có), file đổi.

## 2026-12-12.9 — Đặt tên đệ tử: bước 2 màn Chọn đệ tử, hộp xác nhận gộp, người chơi cũ, đổi tên ở Sổ (V-364)

- Loại: giao diện · chuỗi · luồng/luật (đề xuất) · phiên thiết kế `/ui-design phieu`. Phiếu `docs/phieu_thiet_ke/2026-12-12-dat-ten.md` (kế hoạch `docs/tasks/2026-12-12-dat-ten.md` nhiệm vụ 7).
- Artboard (16): `DatTen-{trong,go,loi,dai,xac-nhan,cu,cu-xac-nhan}-{ngang,doc}`, `DatTen-so-ngang`, `DatTen-so-sua-ngang`. Ảnh `screens/DatTen-*.png`. Đặc tả `docs/screen_specs.md` mục "Đặt tên đệ tử".
- Chốt chính: dựng bám bộ ảnh cắt `icons/chon-de-tu/` (không ảnh mới); ô nhập + dải lỗi = 9 lát của chính `nhan.png`. Bàn phím mở ngang: một hàng ô + Gợi ý + Xong, biển + đệ tử ẩn.
  Hộp xác nhận gộp "Đệ tử nữ · {tên}?" thay hộp xác nhận cũ. Người chơi cũ: biển "Đặt tên đệ tử", không "Quay lại", hộp "Tên con là {tên}?".
- **Quyết định người dùng 2026-12-12: cho đổi tên** (quyết định 3 của kế hoạch) — ở Sổ nhiệm vụ › Thành tích: dòng "Tên đệ tử {tên}" + viên "Đổi tên" → hộp Đổi tên (cùng ô nhập / Gợi ý / lỗi,
  "Tên cũ", "Thôi" · "Lưu tên"); lưu đổi ngay, không hỏi lại. Hộp xác nhận ở bước tên giữ dòng "Tên đổi được trong Sổ.". Offline không giới hạn lần đổi (giới hạn online để kế hoạch online).
- Chuỗi mới 25 khoá (`datTen*`, `doiTen*`). Câu lỗi theo phiếu; thêm "Tên hiện trên đầu đệ tử.", "Tên mới của con là gì?", "Tên cũ: {tên}", "Lưu tên", "Thôi".
- Luật: R-NV-1 (giữ), R-NV-5…8 đề xuất của kế hoạch — phiên code sửa sổ theo quyết định 3 = được (đổi tên ở Sổ). R-HUD-4, R-MAN-1. Không token mới; thành phần `docs/components.md` "Thêm ở 2026-12-12.9".
- Ghi chú cho phiên code: thứ tự báo lỗi ký tự → ngắn → dài → xấu, một câu một lúc; ô trống không báo lỗi. "Gợi ý tên" thay chữ đang có. Bản dọc hộp Đổi tên = cùng hộp giữa màn (không vẽ riêng).
  Ảnh Sổ dựng nền từ ảnh cũ `SoNhiemVu-thanh-tich-ngang.png` (nền phòng hơi khác bản canvas — không ảnh hưởng số đo).

## 2026-12-12.8 — Huy hiệu 4 viện: Rùa, Sóng, Chép, Thác (hình đất sét thay huy hiệu SVG giữ chỗ — Hồi 1, V-363)

- Loại: dữ liệu (hình minh hoạ) · phiên thiết kế `/ui-design phieu`. Phiếu `docs/phieu_thiet_ke/2026-12-12-huy-hieu-vien.md` (đề xuất ở mục 2026-12-12.5).
- Hình (4): `icons/nguon/huy-hieu-{rua,song,chep,thac}.png` (512, nền trong suốt, cắt tròn) + `icons/xuat/*.webp` (160); dòng `icons/hinh.json` nhóm `vien`.
- Hình: đĩa đất sét chính diện, viền ngà, mặt màu viện (đúng mã màu Nghe thanh), hình nổi ngà — rùa trên mặt nước phẳng · sóng cuộn dốc lên · cá chép · thác đổ từ gờ đá.
  Sóng làm lại một lần (bản đầu khó đọc ở 18 px) — gửi kèm 3 huy hiệu kia làm mẫu, người dùng chọn bản A. Chép thân chưa võng rõ như phiếu — người dùng chốt vẫn giữ.
- Cách làm: Gemini (Claude Desktop lái Chrome), lưới 2 × 2 neo đàn tranh + `gieo` + `tuoi`; Pillow cắt tròn theo đĩa (bỏ bóng đổ, dấu sao Gemini ở Thác).
- Ghi chú cho phiên code: thay huy hiệu SVG giữ chỗ ở thẻ "Hai chuông gọi con", hộp xác nhận, bảng điểm viện, nhãn tên (`hinhImg('huy-hieu-<viện>')`).
  Cỡ 96 / 64 / 52 / 40 thêm vòng `gold` ngoài như thiết kế 2026-12-12.5; cỡ 30 / 28 / 18 dùng nguyên hình (đĩa đã có viền ngà — bỏ viền trắng 1,5 nếu thấy dày).
  Trò Nghe thanh có thể dùng cùng hình cho "hình viện tròn 20" trên ô thanh (tuỳ phiên code).
- Không giao diện / chuỗi / token mới. Luật: R-VIEN-1..4, R-HUD-4 (không chữ).

## 2026-12-12.7 — Hình ruộng lúa: bó mạ, liềm, bông lúa, dấu giọt nước, dấu lấp lánh (V-335)

- Loại: dữ liệu (hình minh hoạ) · phiên thiết kế `/ui-design phieu`. Phiếu `docs/phieu_thiet_ke/2026-12-06-hinh-ruong-lua.md`.
- Hình (5): `icons/nguon/{bo-ma,liem,bong-lua,dau-giot-nuoc,dau-lap-lanh}.png` (512) + `icons/xuat/*.webp` (160); dòng `icons/hinh.json` nhóm `nut-noi`, đợt 5.
- Cách làm: Gemini (Claude Desktop lái Chrome), một ảnh lưới 3 × 2 neo đàn tranh + `gieo` + `tuoi`; câu lệnh = khối chung + 5 khối ô của phiếu gộp một lần. Người dùng chốt cả 5 bản đầu.
- Ghi chú cho phiên code: thay SVG giữ chỗ — `SEEDLINGS` → `bo-ma`, `SICKLE` → `liem` (`web/src/ui/vuonIcons.ts`), `DROP` → `dau-giot-nuoc`, `SPARKLE` → `dau-lap-lanh` (`web/src/ui/cropArt.ts`);
  `bong-lua` cho bông lúa bay vào Túi đồ + thẻ món Lúa. Ô Giữ nước giữ `tuoi`. Dấu lấp lánh hơi nhạt ở 18 px — xem trên máy, cần thì xin làm lại.
- Không giao diện / chuỗi / token mới. Luật: R-HUD-4 (không chữ).

## 2026-12-12.6 — Chợ quê gộp: ba sạp một màn (Sạp hạt giống · Sạp con giống · Quầy thu mua), mua / bán, thiếu tiền, đủ trần, kho trống (V-335)

- Loại: giao diện · chuỗi · phiên thiết kế `/ui-design phieu`. Phiếu `docs/phieu_thiet_ke/2026-12-05-cho-que.md` (tuỳ chọn — người dùng chọn vẽ 2026-12-12).
- Artboard (9): `ChoQue-{hat,con-giong,xac-nhan,thieu-tien,ban,ban-tran,ban-trong}-ngang`, `ChoQue-{hat,ban}-doc`. Ảnh `screens/ChoQue-*.png`. Đặc tả `docs/screen_specs.md` mục "Chợ quê gộp".
- Chốt chính: dùng nguyên quầy chợ mái ngói (CSS app `cuaHang.css`, hình hàng app); mới: tiêu đề "Chợ quê", tab lớn = sạp, dòng NPC + bán gì, tai hồ sơ theo sạp (phân bón thành tai
  của Sạp hạt giống), chân Quầy thu mua có dải đã bán / 60. Giá, trần giữ luật cũ (R-LANG-5 một nguồn giá). Không token mới.
- Chuỗi mới 14 khoá (`choQue*`, `sapHatGiong`, `sapConGiong`, `quayThuMua`). Tên NPC "Bà bán hàng" · "Bác nông dân" · "Người thu mua" suy từ mã NPC (`SAP_CHO`) — đổi nếu làng đặt tên riêng.
- Ghi chú cho phiên code: chợ gộp thay hai bảng cũ khi mở từ sạp; `cuaHangPanel` + `cuaHangNongPanel` có thể gộp thành một bảng ba tab sạp. Câu phụ hạt thêm "hoặc ruộng" (lúa gieo ở ruộng).
- Canvas còn trống 36 / 512 chỗ.

## 2026-12-12.5 — Lễ Bốn Chuông + viện: cụm 4 chuông, hai chuông gọi con / chọn viện, huy hiệu 4 viện, bảng điểm viện + Trăm Lời Chào (Hồi 1, V-363)

- Loại: giao diện · chuỗi · phiên thiết kế `/ui-design phieu`. Phiếu `docs/phieu_thiet_ke/2026-12-12-le-bon-chuong.md`.
- Artboard (18): `LeBonChuong-chuong-{0,1,2,4}-ngang`, `-chuong-{1,4}-doc`, `-goi-ngang`, `-goi-chon-ngang`, `-xac-nhan-{ngang,doc}`, `-hoa-ngang`, `-goi-doc`, `-huy-hieu`, `-nhan-ten-ngang`,
  `-diem-dau-ngang`, `-diem-ngang`, `-diem-day-ngang`, `-diem-doc`. Ảnh `screens/LeBonChuong-*.png`. Đặc tả `docs/screen_specs.md` mục "Lễ Bốn Chuông + viện".
- Chốt chính: màu + hình viện dùng lại từ trò Nghe thanh. Cụm chuông là thẻ kính sương dưới bản đồ nhỏ (không dải đỉnh màn). Thẻ "Hai chuông gọi con" hai ô viện (châm ngôn, tính cách, chấm "Chuông ngân"),
  chọn → hộp xác nhận "Vào viện X?" (đổi viện chỉ ở Lễ Khai Giảng). Huy hiệu tròn SVG giữ chỗ — **đề xuất phiếu hình riêng** (Gemini, cùng bộ hình minh hoạ đất sét). Bảng điểm viện: Vảy 4 viện,
  viện mình nổi bật, ba viện kia "bạn NPC"; ô Trăm Lời Chào n / 100 tách phần con góp / các bạn góp.
- Chuỗi mới (31 khoá: `vien*`, `leBonChuong*`, `diemVien*`, `vay*`, `tramLoiChao*`). Câu thoại tự soạn theo kịch bản (chưa có trong phiếu): dòng phụ thẻ gọi, câu xác nhận, câu đủ 100 lời chào — người dùng đã chốt.
- Không token mới. Thành phần: `docs/components.md` "Thêm ở 2026-12-12.5".
- Luật: theo R-VIEN-1..4 (chờ sổ), R-HUD-4, V-201, V-206. Ghi chú cho phiên code: cụm chuông chạm → chỉ đường; 4 / 4 → 0,8 s mở thẻ gọi; giảm chuyển động bỏ nhấp nháy.
- Canvas: gỡ 55 artboard cũ đã lưu `design/source/` (NgoiMat, LuuThuong, VuonMole, DatDiDao — người dùng đồng ý); còn trống 45 / 512 chỗ.

## 2026-12-12.4 — Trò Nghe thanh: bốn ô thanh theo viện, nghe lại, đúng / sai hiện đáp án, kết quả đạt / trượt (Hồi 1, V-363)

- Loại: giao diện · chuỗi · phiên thiết kế `/ui-design phieu`. Phiếu `docs/phieu_thiet_ke/2026-12-12-tro-nghe-thanh.md` (kế hoạch `docs/tasks/2026-12-12-hoi-1-thu-kin.md` nhiệm vụ 12).
- Artboard (11): `NgheThanh-{vao,phat,dung,sai,cuoi,dat,truot,roi-van,giam}-ngang`, `NgheThanh-{vao,dat}-doc`. Ảnh `screens/NgheThanh-*.png`. Đặc tả `docs/screen_specs.md` mục "Trò Nghe thanh".
- Chốt chính: dùng lại nguyên bộ trò Cung Ngọc (nền đáy biển, ô đề mây, ô điểm = lượt n / 8, ×, Nhạc / Tiếng, thẻ kết quả, Rời ván?); mới: nút "Nghe lại" (loa cam trong viên kem), 8 chấm tiến độ,
  bốn ô thanh màu bốn viện (Rùa ngọc lam · Sóng cam · Chép son · Thác tím than — theo bảng viện trong kịch bản) + hình viện + số thanh + âm tiết có dấu + đường cao độ. Sai → hiện ô đúng, đi tiếp.
  Sao 8/8 = 3, 7/8 = 2, 6/8 = 1. Đạt: nút chính "Tiếp" về mạch truyện; trượt: "Chơi lại" nổi bật.
- Chuỗi `ngheThanh*` (15 khoá), dùng lại `tro*`. Không token mới (màu viện ghi ở thành phần — Lễ Bốn Chuông nên dùng lại cùng màu / hình). Thành phần: `docs/components.md` "Thêm ở 2026-12-12.4".
- Luật: theo R-TRO-21 (chờ sổ), R-TRO-9/13/14, R-HUD-4, R-MAN-1, V-206. **Lệch nhẹ với R-TRO-13**: câu báo sai đổi thành "Chưa đúng — đây là {âm} · thanh {n}" (trò này sai là đi tiếp, không
  thử lại) — phiên code ghi vào R-TRO-21 khi chép sổ. Ghi chú cho phiên code: bốn ô không nhận chạm khi âm đang phát; phím 1–4 chọn thanh.
- Canvas còn trống 8 / 512 chỗ.

## 2026-12-12.3 — Khung thoại tiếng Trung: câu NPC + loa, câu đáp, nhắc vàng khi sai, Nói theo, ba kiểu đáp (Hồi 1, V-363)

- Loại: giao diện · chuỗi · phiên thiết kế `/ui-design phieu`. Phiếu `docs/phieu_thiet_ke/2026-12-12-thoai-tieng-trung.md`.
- Artboard (16): `ThoaiTrung-{viet,cau,loa,dung,sai,noi-cho,noi-thu,noi-xong,ba-kieu,ten,dai}-ngang`, `ThoaiTrung-{cau,sai,noi-thu,ba-kieu,dai}-doc`.
  Ảnh `screens/ThoaiTrung-*.png`. Đặc tả `docs/screen_specs.md` mục "Khung thoại tiếng Trung".
- Chốt chính: dùng lại khung thoại NPC; "Bỏ qua" thành nút nhỏ góc trên phải khung; câu tiếng Trung = loa 36 (tự phát 1 lần) + chữ Hán 30 + pinyin + nghĩa;
  câu đáp ô 62 (ngang hàng, dọc cột); sai = viền vàng + NPC nói lại, chọn lại ngay; "我叫 [Tên]" tên chữ Việt jade; Nói theo dùng lại nút micro son, không
  chấm; ba kiểu đáp có hình phân giọng, không ghi nhãn. Lời trên artboard từ `zones/truyen/cau.ts`, `hoi1.ts`.
- Chuỗi `talk*` (10 khoá). Không token mới. Thành phần: `docs/components.md` "Thêm ở 2026-12-12.3".
- Luật: theo R-TRUYEN-2/4, R-NPC-2, R-HUD-4, R-MAN-1, V-206 (không lưu câu sai) — không đổi luật. Ghi chú cho phiên code: xáo thứ tự câu đáp; máy tính
  phím 1–3 chọn đáp.
- Tạm: chân dung NPC là hình vẽ giữ chỗ; câu dài là câu mẫu ghép từ HSK 1. Dọc vẽ 5 trạng thái chính (còn lại suy từ ngang theo đặc tả).
- Canvas: gỡ 35 artboard cũ đã lưu ở `design/source/` (CuoiHac 9, BanDoVung 7, Cuon 19) để có chỗ; còn trống 19 / 512.

## 2026-12-12.2 — Thẻ cảnh chuyển 2D: tranh toàn màn + lời Việt, không tranh, chuỗi thẻ, thẻ chương kết (Hồi 1, V-363)

- Loại: giao diện · chuỗi · phiên thiết kế `/ui-design phieu`. Phiếu `docs/phieu_thiet_ke/2026-12-12-the-canh-chuyen.md` (kế hoạch
  `docs/tasks/2026-12-12-hoi-1-thu-kin.md` nhiệm vụ 14).
- Artboard (9): `TheCanh-{tranh,npc,khong-tranh,dai,chuong}-ngang`, `TheCanh-{tranh,npc,khong-tranh,chuong}-doc`. Ảnh `screens/TheCanh-*.png`.
  Đặc tả `docs/screen_specs.md` mục "Thẻ cảnh chuyển".
- Chốt chính: dải lời = khung thoại dạng trang Mở đầu bỏ chân dung (lời dẫn không bảng tên; lời NPC có bảng tên jade + dòng chỉ dẫn nghiêng); ngang tranh
  phủ kín, dọc tranh 16:9 giữa màn trên nền chính tranh làm mờ; không tranh = nền giấy đất sét + hoạ tiết sóng / đò; chấm trang cho chuỗi 2–3 thẻ; thẻ
  chương kết "Năm 1 · Chương 1 — Chép Ruộng" chỉ có "Tiếp"; mờ chéo 300 ms, giảm chuyển động cắt thẳng. Lời trên artboard lấy từ `zones/truyen/hoi1.ts`.
- Chuỗi `sceneCard*` (l10n). Không token mới. Thành phần: `docs/components.md` "Thêm ở 2026-12-12.2".
- Luật: theo R-TRUYEN-3, R-HUD-4, R-NPC-2, R-MAN-1 — không đổi luật. Ghi chú cho phiên code: "Bỏ qua" đóng cả chuỗi thẻ của cảnh đó; thẻ chương không có "Bỏ qua".
- Tạm: tranh trên artboard là ảnh concept giữ chỗ (`lang-que/a-thung-lung-bac-thang`, `hoc-duong-moi/a-ngoai` làm tối); tranh thật chờ phiếu
  `2026-12-12-tranh-hoi-1`. Dọc chưa vẽ thẻ dài (canvas hết chỗ). **Canvas đã đầy 512 / 512 file** — lần vẽ sau cần gỡ artboard đã lưu ở `design/source/`.

## 2026-12-12.1 — Bỏ 5 vùng ngoài 3 map; Lão Trúc vào Học Đường, Đàn cầm ra bờ ao Hậu Sơn (V-360 đợt 1)

- Loại: cảnh 3D — **bố cục** · phiên code `/lead` V-360 (người dùng đồng ý cả 6 đề xuất 2026-12-12). Kế hoạch `docs/tasks/2026-12-12-bo-vung-nen-song-thac.md`.
- Xoá đặc tả: `design/scene/{rung-truc,giang-nam,tu-cam-thanh,truong-thanh,to-lua}.json` (liên kết / bản lưu cũ trỏ vùng bỏ → học viện).
- `scene.json`: bỏ cổng sang Thung Trúc; thêm NPC `thanh-truc` (Lão Trúc) (5,2; −63,4) gian bên Học Đường, `cam-nu` (36,4; −72,8) và tảng đá
  `dan-cam` (36,8; −70,5) quay 90° ở bờ ao Hậu Sơn (nền y 4) + `miniGames` Đàn cầm. `bong-lai.json`: bỏ cổng + biển chỉ "Chợ Đêm Đèn Hoa".
  `ban-do/ban-do.json`: bỏ 5 nơi khỏi `noi` (nền vẽ cũ giữ tới đợt 2).
- Luật: R-HANH-1/4/5, R-BANDO-*, R-NPC-*, R-GIAO-2 … (sổ đã sửa, chờ đồng bộ). `scene:check`: không lỗi (3 cặp cổng).
- Ảnh: `docs/tasks/anh/V360-lao-truc.png`, `docs/tasks/anh/V360-dan-cam.png`. Phiếu `2026-12-06-concept-hoc-duong-tre.md` → bỏ (V-360).

## 2026-12-06.7 — Ruộng lúa: vòng công cụ thửa ruộng Cấy · Giữ nước · Gặt · Bón phân + nhãn / dấu thửa + chữ nổi gặt (V-335)

- Loại: giao diện · chuỗi · phiên thiết kế `/ui-design phieu`. Phiếu `docs/phieu_thiet_ke/2026-12-05-ruong-lua.md` (kế hoạch
  `docs/tasks/2026-12-05-lang-que.md` đợt 5, nhiệm vụ 27).
- Artboard (16): `Ruong-{trong,het-hat,vua-cay,dang-lon,nhan,chin,gat}-{ngang,doc}`, `Ruong-chin-dau-ngang`, `Ruong-trang-thai`. Ảnh `screens/Ruong-*.png`.
  Đặc tả `docs/screen_specs.md` mục "Ruộng lúa".
- Chốt chính: dùng lại nguyên vòng luống Vườn Mole — ô giữa Gặt (liềm) 58 + 3 ô 48 cách 120° (Cấy · Giữ nước · Bón phân); số "n/2" lượt giữ nước; viên lý do
  cho ô mờ ("Hết hạt Lúa — mua ở chợ", "Chưa tới lượt giữ nước · còn …"); nhãn 2 dòng "Thửa ruộng · Lúa" khi đứng gần; dấu giọt nước / lấp lánh; chữ nổi
  "+n Lúa" + "Gặt · n lượt giữ nước", 3 bông lúa bay vào Túi đồ.
- Chuỗi mới `rice*` (l10n). Không token mới. Thành phần: `docs/components.md` "Thêm ở 2026-12-06.7".
- Luật: theo R-LANG-7/8, R-HUD-4 — không đổi luật. Đặt "nên làm" + các câu lý do là chi tiết giao diện (phiên code đối chiếu R-LANG-7).
- **Cần hình**: bó mạ (Cấy), liềm (Gặt), bông lúa, dấu giọt nước, dấu lấp lánh — Gemini theo phong cách hình minh hoạ đã duyệt; tới lúc có dùng SVG tạm.
  Giữ nước dùng `tuoi.webp`. Nền artboard là ảnh cảnh làng giữ chỗ.
- Canvas: gỡ 25 artboard lỗi thời khỏi canvas cho đủ chỗ (giới hạn 512 file) — `VuonRau-*` (17, đã thay bằng VuonMole) và `OnTap-*` (8, màn ôn đã bỏ V-206);
  bản lưu vẫn ở `design/source/`. Người dùng đồng ý 2026-12-06.

## 2026-12-06.6 — Mở đầu người chơi mới ở Thôn Hạnh Hoa: tỉnh dậy · lời Trưởng làng · việc đầu (V-335)

- Loại: giao diện · chuỗi · phiên thiết kế `/ui-design phieu`. Phiếu `docs/phieu_thiet_ke/2026-12-05-mo-dau-lang.md` (kế hoạch
  `docs/tasks/2026-12-05-lang-que.md` đợt 3, nhiệm vụ 22).
- Artboard (10): `MoDau-tinh-day-ngang`, `-ra-san-ngang`, `-ra-san-doc`, `-loi-1-ngang` (Nam), `-loi-3-ngang` (Nữ), `-loi-1-doc` (Nữ), `-loi-3-doc` (Nam),
  `-viec-dau-ngang`, `-viec-thu-ngang`, `-viec-dau-doc`. Đặc tả `docs/screen_specs.md` mục "Mở đầu người chơi mới ở Thôn Hạnh Hoa".
- Chốt chính: không khung mới — mở mắt + tên nơi chữ trên cảnh; gợi ý "Ra sân thôi" chữ trên cảnh V-201 + mũi tên ngọc chỉ cửa; lời Trưởng làng trong khung
  thoại NPC **dạng trang** (chấm trang, "Tiếp" / "Bỏ qua", trang cuối "Lên đường"), gọi "công tử" / "tiểu thư"; thẻ "Việc đầu tiên" giữa màn 3 s rồi bay
  vào khung nhiệm vụ góc màn, mũi tên chỉ cổng làng.
- Chuỗi mới `intro*` (l10n). Không token mới. Thành phần: `docs/components.md` "Thêm ở 2026-12-06.6".
- Luật: theo R-LANG-3/4, R-NPC-2, R-NPC-11, R-NHIEM-9/11, R-HUD-4. **Đề xuất** (phiên code hỏi người dùng): R-NPC-2 thêm ngoại lệ khung thoại dạng trang
  (không cột lựa chọn) cho lời mở đầu; "Bỏ qua" cũng ghi đã mở đầu (R-LANG-3).
- Tạm: chân dung Trưởng làng vẽ tạm; nền là cảnh chụp giữ chỗ; dáng ngồi dậy là hoạt cảnh cần làm (model). Ảnh: chưa có ảnh.

## 2026-12-06.5 — Nút nổi hành động: một kiểu "giấy kem" cho mọi nút gần vật (V-340)

- Loại: giao diện · token · phiên thiết kế `/ui-design phieu`. Phiếu `docs/phieu_thiet_ke/2026-12-06-nut-noi-hanh-dong.md` (người dùng: "các nút nhấn
  khi truyền tống đang chưa chuyên nghiệp").
- Ảnh mẫu Gemini 3 hướng (Claude Desktop làm trên trình duyệt người dùng 2026-12-06, câu lệnh trong phiếu): `design/concept/nut-noi-hanh-dong/huong-a-giay-do.png`,
  `huong-b-bang-go-son.png`, `huong-c-ngoc-bich-kim.png` → người dùng chọn **A · giấy kem**.
- Artboard: `NutNoi-truyen-tong-ngang`, `-noi-chuyen-ngang`, `-dem-ngang`, `-doc`, `-trang-thai`. Đặc tả `docs/screen_specs.md` mục "Nút nổi hành động".
- Chốt chính: thân giấy kem 46 viền vàng, huy hiệu ngọc 40 có hình nét trắng, chữ mực 700 / 15, **phím E nằm trong thân** (chỉ máy tính), mũi giữa
  chỉ vật, nhãn tên NPC viên ngọc dưới mũi; trạng thái nhấn / vô hiệu; khe ≥ 8 px giữa hai nút; giữ trong vùng an toàn.
- Thay phần nút nổi của `HUD-hanh-dong-*` / `NutNgoi-*` (cụm nút tròn góc giữ nguyên). Token mới `color.float-paper`, `color.float-ink`. Chuỗi: không mới.
- Code cần sửa (phiên `/ui-apply`): `web/src/style.css` khối `#talk,#seat,#feed,#biaLoa,#exit,#guide` + `.tip` `.who` `.hinh`, `web/src/ui/phimNho.ts`
  (phím E vào trong nút), `exitButton.ts`, `seatButton.ts`, `choCaButton.ts`, nút ghép riêng `gardenFloat.ts`, `khoNongButtons.ts`, `mangHud.css`.
- Luật: không đổi (R-HANH-4, R-NGOI-1, R-NPC-2, R-DIEU-9/10, R-MAN-1, R-HUD-4). Ảnh màn: chưa có ảnh.

## 2026-12-06.4 — Màn lớp thầy vùng Thung Trúc (bài 4 bước + Ấn trúc, thử thách, chứng chỉ vùng, Sổ tiến độ HSK) + cột tab Mặc Ông "Nhập môn · Bộ thủ" (V-353, V-333)

- Loại: giao diện · chuỗi · token · phiên thiết kế `/ui-design phieu` (người dùng chọn "Màn lớp Thung Trúc" — hai phiếu vẽ chung một lượt).
- Phiếu: `docs/phieu_thiet_ke/2026-12-06-vong-hoc-thung-truc.md` (V-353, kế hoạch `docs/tasks/2026-12-06-vong-hoc-thung-truc.md` nhiệm vụ
  13–15) · `docs/phieu_thiet_ke/2026-12-05-lop-mac-ong-co-ban.md` (V-333 nhiệm vụ 6).
- Artboard (9, hàng y 125 460 + 126 684 trên canvas): `LopVung-khoa-ngang`, `-khoa-doc`, `-thu-thach-dat-ngang`, `-thu-thach-chua-dat-ngang`,
  `-thu-thach-dat-doc`, `-chung-chi-ngang`, `TuiDo-so-tien-do-doc`, `LopHoc-nhap-mon-ngang`, `-nhap-mon-doc`. Đặc tả: `docs/screen_specs.md` mục
  "Lớp thầy vùng", "Túi đồ · Sách — khối Sổ tiến độ HSK", "Lớp Mặc Ông — cột tab 2 khoá".
- Chốt chính: khung sổ "Giấy + son" dùng lại; **màu trúc** cho khoá thầy vùng, **màu lam** cho Nhập môn; danh sách bài **10 bài / trang** lưới 4
  cột, mỗi ô 4 nấc bước + Ấn trúc; trang phải "BÀI KẾ" 4 hàng bước + nút chính theo bước kế; thử thách đạt = Ấn trúc đóng (rơi + nảy 0,4 s, bay về ô
  bài), thưởng chỉ lần đầu; chưa đạt = "Làm lại" đề mới, **không** danh sách từ sai; giấy chứng nhận ghi vùng + thầy + Ấn trúc; Túi đồ đầu ngăn Sách
  có thẻ Sổ tiến độ từng cấp; cột tab Mặc Ông 2 ô cao có hình.
- Token mới: `color.lop-truc` `#4E8F4A`, `color.lop-lam` `#3D6A9E`, `color.an-truc` `#C8402C`. Chuỗi mới: `vong*`, `courseNhapMon*`,
  `courseSoon`, `courseToBoThu` (dùng lại `courseTabDrafting`). Thành phần: `docs/components.md` "Thêm ở 2026-12-06.4".
- Luật: theo R-VONG-1…4, R-LOP-2/4/5, R-HUD-4/5 — không đổi luật. **Đề xuất** (R-LOP-5, phiên code hỏi người dùng): giấy chứng nhận HSK cũ mở thẳng
  từ Túi đồ, không qua cột tab (bỏ ô tạm "HSK n · Đã đạt").
- Chờ / tạm: tên trò "Trò 1 · Ghép đôi", "Trò 2 · Nghe → chữ" tạm — chờ phiếu `2026-12-06-tro-thung-truc`; chân dung thầy trên artboard là ảnh Mặc
  Ông giữ chỗ (code dùng Lão Trúc khi có); nền rừng trúc = `screens/Canh-rung-truc-dinh.png` giữ chỗ; Túi đồ ngang + chứng chỉ dọc + chưa đạt dọc
  không vẽ riêng (theo bố cục ngang / dọc đã có).
- Ảnh: chưa có ảnh (xem trên canvas). Nguồn `design/source/` 9 file trên.

## 2026-12-06.3 — Bản đồ truyền tống: vẽ Thôn Hạnh Hoa thay đảo "Nhà của ta" (V-350)

- Loại: giao diện (tranh nền) · dữ liệu · phiên VS Code (người dùng: "ở map hãy thêm Thôn Hạnh Hoa"). Phiếu
  `docs/phieu_thiet_ke/2026-12-05-ban-do-lang.md` (phần A; phần B bản đồ nhỏ làng đã có — V-335).
- Tranh `design/scene/ban-do/ban-do-nen.webp`: góc trái dưới vẽ lại bằng script `ban-do/ve-thon-hanh-hoa.py` (PIL, vẽ phóng 4×) —
  xoá đảo nhà + chữ "Nhà của ta" (lấp mây chép từ dải mây bên cạnh), dựng **đảo mây Thôn Hạnh Hoa** cùng lối vẽ phẳng của tranh:
  nhà mái ngói xám lam + 2 nhà mái tranh, cây hạnh hoa hồng – trắng, ruộng bậc thang, ao nhỏ; nhãn **"Thôn Hạnh Hoa"** Be Vietnam
  Pro đậm, mực #23313A, quầng kem (như "Long Cung" 2026-11-24.11), khung [29, 995, 414, 1065]; **đường mòn đứt nét** (dải kem +
  gạch nâu như các đường vùng) từ làng vòng lên Khởi Nguyên Trấn. Không tạo lại tranh Gemini; không chữ Hán (R-HUD-4).
- Nhãn phụ dưới tên: làng không lớp → **"Quê nhà"** (code vẽ như nhãn cấp — R-BANDO-8 sửa: thay "Nhà của ta không có nhãn").
- Code `web/src/zones/journeyMap.ts`: `PLACE_LABELS` / `PLACE_OUTLINES` / `PLACE_LEVELS` của `lang-que` đo lại theo tranh mới.
  Ghim "đang ở đây" hiện ở làng khi đang ở làng hoặc khu nhà (đã có — `isHomeScene` → `lang-que`); làng có **độ lệch ghim riêng**
  (`ban-do.json` nơi `lang-que` → `"ghim": {dx −72, dy −127}`, `scene/banDoCap.ts` `pinCenter`) — ghim lên khoảng trống trên đảo,
  mũi đuôi chạm ngọn cây hạnh, không che nhà / cây, không đè tên Khởi Nguyên Trấn; nơi khác giữ độ lệch chung.
- Ảnh `docs/tasks/anh/V350-sau.png`, `V350-gan.png`.

## 2026-12-06.1 — Đồi Chè: luống chè cao ngang thắt lưng–ngực, tán đặc có lõi vòm, màu chè tươi (V-347)

- Loại: cảnh 3D — **ngoại hình** · phiên VS Code (người dùng: "cây trà ở đồi chè đang thấp và xấu").
- `design/scene/scene.json` `teaStyle`: `height` 0,85 → **1,05 m** (bỏ ép dẹt 0,85 trong code: bụi cũ cao ~0,72 m, nay ~1,0–1,1 m
  — Tiểu Mặc 2,1 m, thắt lưng ~0,7 m); `colors` `#1d3b27 #2e5735 #5e8e2e` → **`#3e6a2e #5d8a3a #8bbf4a`** (xanh chè tươi).
- Code (`web/src/scene/luongChe.ts`, mặc định `spec.ts`): mỗi bụi thêm **lõi tán** vòm bầu dục mượt, mặt hái ép phẳng, xanh
  đậm trong lá (lõi bụi kề chồng nhau → luống liền); lá quay mặt ra ngoài, pháp tuyến hướng tâm bụi (bớt lởm chởm);
  `bush.spacing` 1,1 → 1,35 (4 bụi / luống), đọt non `#d2e65a` dày hơn (0,4).
- Luật: R-VA-1 (luống chặn như rào thấp) không đổi — hộp va chạm theo bề ngang, không theo cao. `scene:check` không lỗi.
- Ngân sách: 40 bụi × (1 189 lá + 144 lõi) ≈ 53k tam giác (trước 59k), 1 draw call.
- Ảnh `docs/tasks/anh/V347-sau.png`, `V347-nhan-vat.png`. Model riêng để đẹp hẳn: phiếu `docs/phieu_thiet_ke/2026-12-06-concept-doan-luong-che.md`.
## 2026-12-06.2 — Mặt cỏ "vẽ tay + rêu": bớt sáng, có sắc độ, vệt cỏ, sẫm mép, rêu chân đèn (V-348)

- Loại: cảnh 3D — **ngoại hình** · phiên VS Code (người dùng: "màu cỏ đang sáng và đơn giản quá"; so 3 hướng A / B / C
  `docs/tasks/anh/V348-so.png`, `V348-so-rong.png` → chọn **B + rêu chân đèn**, bỏ cỏ ba lá + hoa dại cụm).
- Trường mới `look.lawn` (mặc định `style: "cu"` — cảnh không khai báo giữ nguyên): `style` `cu · tu-nhien · ve-tay · ve-tay-reu`,
  `tones` (tối · giữa · nắng) `#2c4818 · #3e6420 · #6a7a2a`, `edge` 0,45, `shade` 0,4, `strokes` 0,6, `dots`, `tufts` 50, `moss` `#22341a`.
- Đặt `look.lawn.style: "ve-tay-reu"`: `scene.json` (Khởi Nguyên Trấn), `giang-nam`, `lang-que`, `truong-thanh`, `tu-cam-thanh`;
  `bong-lai` (Long Cung) cùng kiểu, tông xanh ngọc đáy biển riêng `#2c6c68 · #3c8680 · #62a08c`, rêu `#225652`.
  Giữ `cu`: `to-lua` (sa mạc — màu "cỏ" là cát), `rung-truc`, `nha-ta` (kiểu nhìn cũ).
- Cách dựng (`web/src/scene/thamCo.ts`): shader mặt đất chỉ tô phần cỏ (trọng số theo độ dốc) — loang mảng bằng nhiễu, ngả
  vàng chỗ nắng, vệt cỏ vẽ tay mờ dần theo khoảng cách, đốm hoa li ti; sẫm sát viền đá / chân công trình, dưới tán cây, rêu chân
  đèn đá / tường / nhà đọc từ mặt nạ nướng sẵn (DataTexture 0,5 m, không texture ngoài); khóm cỏ thấp có gió quanh mép bồn + gốc cây.
- Hiệu năng (góc vườn đá trấn, `cam=17,4.5,6&tam=29,-6`): 59 → 62 draw call, 147 875 → 149 263 tam giác (≤ 150k). fps Android chưa đo.
- `scene:check`: không lỗi. Canvas 3D: `?co=cu | a | b | c` để so (c = kiểu chốt).
- Ảnh: `docs/tasks/anh/V348-chot-tran.png`, `-giang-nam`, `-lang-que`, `-long-cung`.

## 2026-12-05.7 — Model Long Vương mới (rồng xanh ngọc, Tripo **không xương**) + cử động khớp code như NPC Long Cung (V-332)

- Loại: model nhân vật + code cử động · phiên VS Code (người dùng: "xong Tripo", rồi "rig không chuẩn") · thay model 2026-12-05.5.
- `design/models/long-vuong.glb` **ghi đè**: Tripo Multiview 4 ảnh bộ 2026-12-05.6, xuất **không rig** → `tripo.sh long-vuong --xoa-mat-sau`,
  dùng bản `-final-goc` (bản xoá mắt sau xoá nhầm 25 chấm trên hoa văn áo). 15 420 tam giác, 339 KB, 0 xương, không dò được mắt
  (không chớp). Ảnh so `docs/tasks/anh/V332-long-vuong-tripo-so.png` khớp thiết kế.
- Vì sao không xương: rig Humanoid của Tripo không chuẩn (người dùng) → đi đường model tĩnh của Long Cung (V-266 / V-274):
  `NPC_MODEL_TINH['long-vuong'] = { cao: 2,1 }` (cỡ vẫn do `scale` 1,45 trong `bong-lai.json`), khớp `NPC_UON['long-vuong']`
  (thân lắc từ gối, đầu rồng + mũ + râu theo cổ trừ hai vai, hai tay áo rộng — đo trên lưới chuẩn hoá), hàm `longVuong` ở
  `npcCuDong.ts`: thở sâu, gật khẽ, quay cả thân nhìn người chơi; rảnh **vuốt râu** (tay áo phải lên trước ngực), **chắp tay**
  (hai tay áo vào giữa), **ngắm xa** (xoay thân, ngẩng); nói thì tay áo phải đưa ra giảng. Bỏ `tinh: 'nghiem'` (chỉ dùng cho
  model có xương). Luật R-HANH-11 / R-NPC-12 / R-NPC-15 không đổi.
- Kiểm: `tsc`, `npm test` đạt (thêm test Long Vương ở `npcCuDong.test.ts`); đo trọng số trên lưới thật — tay áo trọn từ vai tới
  cổ tay (y 0,42–0,98), uốn thử 5 trạng thái không rách lưới. Chưa xem hoạt ảnh trên máy thật.

## 2026-12-05.6 — Long Vương chốt lại: hướng A rồng xanh ngọc áo huyền (bản a2), ảnh 4 góc + so cỡ (V-332, thay 2026-12-05.3)

- Loại: ảnh nhân vật (cho model `/tai-nguyen`) · Phiếu `docs/phieu_thiet_ke/2026-12-05-nhan-vat-long-vuong.md` (mục Đặc điểm viết lại) · người dùng chốt 2026-12-05.
- Vì sao: bản rồng đỏ áo kiểu phim (2026-12-05.3) "không khớp và lạc quẻ với các nhân vật ở map". Thử bản chibi cùng khuôn NPC Long Cung (nháp `chibi-1.png`) — người dùng không chọn; người dùng chỉ lại hướng A (`truoc-a1/a2`), bỏ bệ sóng + vật trên tay, chọn **a2**.
- Ảnh `design/models/anh/long-vuong-{truoc,trai,sau,phai,so-co}.png` (1024², nền trắng — **ghi đè** bộ 2026-12-05.3):
  - đầu rồng xanh ngọc, sừng nai ngà mũi vàng, râu mép bạc dài, râu cằm bạc; mũ miện đen rèm chuỗi ngọc + ngọc đỏ;
  - **bờm bạc hất ngược lên** như ngọn lửa, lộ gáy (người dùng: tóc sau "đang hướng xuống" → sửa);
  - bào huyền thêu rồng vàng, lót tay đỏ son, đai ngọc dây ngọc bích, lưng thêu rồng vàng lớn, gấu xoè chạm đất, đi giày; tay rồng không cầm gì; không bệ.
- 4 góc: Gemini bảng xoay 4 ô (`xoay-a2f-1.png`, sau 5 lượt: lượt đầu góc nghiêng ra **đầu hai mặt** — đã sửa bằng ảnh mẫu tư thế nghiêng) → cắt bằng Pillow, mỗi góc cao 80 % khung; đã soát `trai` mõm chỉ trái ảnh, `phai` mõm chỉ phải ảnh.
- `so-co`: ghép bằng code đúng **1,45 × Tiểu Mặc** (đo từ đế giày tới đỉnh sừng), Tiểu Mặc từ `nhan-vat-truoc.png`. Không đưa vào Tripo.
- Bản cũ 2026-12-05.3 (rồng đỏ) bỏ. **`design/models/long-vuong.glb` (mục 2026-12-05.5) được dựng từ bộ ảnh cũ** → phải chạy lại Tripo với bộ ảnh mới rồi `/tai-nguyen` ghi đè; tới lúc đó app vẫn hiện Long Vương rồng đỏ. Thông số Tripo giữ như phiếu (Multiview Front/Back/Left ← `-trai`/Right ← `-phai`, H3.1, 16000 tam giác, 2K, Rig Mixamo).
- Không chữ / chữ Hán (R-HUD-4).

## 2026-12-05.5 — Model Long Vương (V-332)

- Loại: model nhân vật `.glb` · từ ảnh 4 góc 2026-12-05.3 · người dùng xuất Tripo 2026-12-05.
- `design/models/long-vuong.glb` — Tripo Rig Humanoid (50 khớp, không clip), 15 200 tam giác, texture 1024, 406 KB; ảnh so `design/screens/Model-long-vuong-so-thiet-ke.png` khớp thiết kế (đầu rồng, mũ vàng, cổ mây bạc, bào đỏ thêu, áo choàng lam).
- Không dò được cặp mắt → không chớp (đầu rồng). Bước xoá mắt sau lưng không dùng (chỉ trúng vảy).
- Sau: `/ui-apply` — NPC `long-vuong` trong giảng điện (`bong-lai.json`) dùng model này thay hình tạm; cử chỉ theo R-NPC-15.

## 2026-12-05.4 — Concept làng quê "Thôn Hạnh Hoa": toàn cảnh thung lũng bậc thang + chợ dưới cây đa (V-335, hướng A gọn)

- Loại: concept (map mới) · Phiếu `docs/phieu_thiet_ke/2026-12-05-concept-lang-que.md` · người dùng chọn hướng A rồi chốt 2026-12-05.
- Ảnh (cắt bỏ dấu Gemini góc phải dưới → 2440 × 1362, 16:9):
  - `design/concept/lang-que/a-thung-lung-bac-thang.png` — toàn cảnh nhìn từ Nam lên Bắc: thung lũng giữa hai sườn ruộng bậc thang (nền, không đi được); **một** đường đá thẳng Nam → Bắc; cuối Nam **cổng ngõ** tre (về khu nhà — cảnh riêng) + **6 thửa ruộng** của người chơi (ảnh vẽ đủ giai đoạn: nước mới cấy → lúa non → chín vàng); phía Tây suối + cối xay nước + cầu tre đổ vào **một ao cá lớn** (≈ 18 × 12 m, bờ đá, cầu ván câu cá, vịt); giữa làng cây đa lớn + chợ 3 sạp + quầy cân; Bắc cổng hai cột tre lên đèo ra trấn.
  - `design/concept/lang-que/cho-que.png` — chợ dưới cây đa: sân đá tròn, 3 sạp (hạt giống · thức ăn + dụng cụ · con giống trong lồng), 1 quầy cân thu mua, Trưởng làng ngồi ghế đá gốc đa, giữa sân trống.
- Quyết định của người dùng trong lúc làm (đã ghi phiếu):
  - "bố cục phù hợp chức năng, đừng nhét mọi thứ không cần thiết" → bảng **mỗi khu một việc** trong phiếu (mục "Bố cục theo chức năng"); bỏ sân phơi lúa, giếng làng, miếu riêng, giàn hoa giữa đường, nhà / sạp dư.
  - **Khu nhà + nông trại riêng là cảnh riêng** (vào qua cổng ngõ, chuyển cảnh) — trong làng không có nhà / chuồng / ao của người chơi; bỏ ảnh chi tiết `nha-nguoi-choi`.
  - **Chỉ một ao cá lớn ở làng** — chỗ câu cá duy nhất; ao ở khu nhà riêng bỏ.
- Ảnh **chỉ quyết ý / không khí**; dựng theo bảng bố cục trong phiếu, **không** theo các vật Gemini vẽ sót: giếng + miếu nhỏ dưới gốc đa (bỏ), bãi trâu dê đặt sát sân đá (dời sang bờ ao / bên kia cầu), sân đá tròn tách khỏi sạp (gộp sạp vào sân), thiếu nhà hàng xóm gần cổng ngõ (thêm 1), nét giống chữ trên đèn lồng / bao hạt (để trơn — R-HUD-4).
- Hướng bỏ (nháp `C:/ai3d/gemini/ra/lang-que/`): B làng sông nước, C đồi chè, A bản đầu (đủ mọi hạng mục), A gọn có nhà trong làng.
- **Cần đổi luật / kế hoạch** (`/lead`, kế hoạch `docs/tasks/2026-12-05-lang-que.md` nhánh `viec/lang-que`): câu cá chuyển từ ao nông trại riêng sang ao làng (R-NONG câu cá, R-LANG mới); R-LANG-1 bỏ sân phơi / giếng / đình riêng; R-LANG-4 chợ 3 sạp + quầy thu mua (không phải 4–5 sạp).
- Sau: `/canh` dựng `design/scene/lang-que.json` theo bảng bố cục; khu nhà riêng giữ cảnh riêng.

## 2026-12-05.3 — Nhân vật Long Vương, thầy chính Long Cung: ảnh 4 góc + so cỡ (V-332)

- Loại: ảnh nhân vật (cho model `/tai-nguyen`) · Phiếu `docs/phieu_thiet_ke/2026-12-05-nhan-vat-long-vuong.md` · hồ sơ `docs/tham_khao/long-vuong.md` (khảo cứu Long Vương Tây Du Ký) · người dùng chốt 2026-12-05.
- Ảnh `design/models/anh/long-vuong-{truoc,trai,sau,phai,so-co}.png` (1024², nền trắng — NPC Long Cung cũ nền #DDD):
  - đầu rồng Trung Hoa vảy cam đỏ, hàm dưới xanh ngọc, sừng nai ngà, bờm + râu cam san hô, hai râu mép dài; mũ vàng nhỏ có ngọc trai;
  - cổ mây (云肩) bạc ánh lam viền vàng, **thấp gọn, đối xứng** + tấm vàng vuông trước ngực; bào đỏ cam thêu rồng vàng, gấu sóng – núi đá, đai vàng to; áo choàng xanh lam đậm; giày vàng mũi mây;
  - hai tay rồng vảy móng đen, không cầm đồ; dáng mẫu đứng thẳng, tay buông tách thân, áo choàng rủ.
- Hướng: theo **tinh thần** Long Vương phim Tây Du Ký 1986 (người dùng đưa ảnh) — thiết kế riêng, không gửi ảnh phim cho Gemini, không chép mặt diễn viên. Các hướng bỏ (đầu rồng hiền lam ngọc, 3 biến thể màu, "Thanh Long Đế Vương" bào huyền thanh, mặt người kiểu phim, 4 đề án Kinh kịch / tượng Minh / thuỷ lục / long bào Minh): nháp `C:/ai3d/gemini/ra/long-vuong/`, ghi trong phiếu.
- Sửa theo người dùng trên chính diện: cầu vai bớt dựng / dài; tay người → tay rồng; bỏ xoáy nước + ngọc ở tay; thử mặt sáng rồi giữ lại màu vảy đậm.
- 4 góc: Gemini một bảng xoay 4 ô (trước · trái · sau · phải) → cắt bằng Pillow; đã soát `trai` mặt chỉ trái ảnh, `phai` mặt chỉ phải ảnh. Râu mép ở hai góc nghiêng ngắn hơn chính diện.
- `so-co`: ghép bằng code đúng **1,45 × Tiểu Mặc** (Gemini vẽ ~1,75 → bỏ), Tiểu Mặc từ `nhan-vat-truoc.png`. Không đưa vào Tripo.
- Luật màu "vàng chỉ ở viền" (`long-cung-cong-trinh.md`) **không áp** cho áo Long Vương — người dùng chọn bản nhiều vàng.
- Không chữ / chữ Hán (R-HUD-4).
- Sau: người dùng chạy Tripo (Multiview, Rig Humanoid) theo phiếu → `/tai-nguyen` làm sạch → `design/models/long-vuong.glb`; đặt NPC trong giảng điện (`bong-lai.json`, V-332) — phiếu riêng.

## 2026-12-05.2 — Concept giảng điện Long Vương ở Long Cung: Thuỷ Tinh Giảng Điện (V-332, hướng A)

- Loại: concept (công trình mới) · Phiếu `docs/phieu_thiet_ke/2026-12-05-concept-long-cung-giang-dien.md` · người dùng chọn hướng A 2026-12-05.
- Ảnh `design/concept/long-cung-giang-dien/a-thuy-tinh-giang-dien.png` (16:9, 2752 × 1536), nhìn cao 3/4:
  - nền xà cừ tròn nâng 3 bậc; điện mở 8 cột san hô đỏ, vách pha lê mỏng trong suốt hai bên + sau; mái cong lam ngọc viền kim, chóp minh châu; đèn lồng ngọc dưới hiên;
  - sau điện: đài giảng thấp, Long Vương (nhỏ, áo lam ngọc, cầm bảng) đứng trước **bình phong pha lê 3 tấm làm bảng giảng** — mặt trống, chỉ vân sóng;
  - trước đài: sàn xà cừ, ~10 đệm tròn san hô hai hàng cong, 6 Tiểu Mặc ngồi / đứng nghe (thước cỡ);
  - quanh: cát, san hô, rong, đá, cá nhỏ, bọt; tia sáng từ mặt biển.
- Lệch phiếu (phiên dựng theo phiếu): mái một tầng (phiếu: hai tầng nhẹ); không thấy bậc lối vào rộng phía trước rõ; Long Vương trong ảnh là hình giữ chỗ — dáng / màu theo phiếu nhân vật riêng (đang chọn lại màu, uy mãnh hơn). Dấu sao Gemini góc phải dưới.
- B (giảng đường vỏ trai) và C (thư đường san hô 3 tầng — ảnh có vạch đo + chữ số "3.2 m / 6 m / 10 m") không chọn; nháp ở `C:/ai3d/gemini/ra/long-cung-giang-dien/`.
- Không chữ / chữ Hán (R-HUD-4).
- Cách làm: Gemini web (gói Pro) — Claude Desktop lái Chrome, một tab, mỗi hướng một chat; đính kèm `long-cung-cong-trinh/toan-canh.png`, `thuy-ta.png`, `models/anh/nhan-vat-truoc.png`; câu lệnh khối `chung` + `a-thuy-tinh-giang-dien` của phiếu.
- Sau: vị trí chưa chọn (phiếu đề xuất 1: đông Quảng Trường quanh (19; 31), mặt quay tây) → `/canh` + `/lead` V-332: công trình giảng điện trong `design/scene/bong-lai.json` (dùng lại `dinh` vuông lớn + vách khối trong suốt + đài / bình phong / đệm prop mới), `scene:check`, đo draw call / fps.

## 2026-12-05.1 — Hình trò Dây ngọc thành câu (V-325)

- Loại: concept / sprite trò 2D · Phiếu `docs/phieu_thiet_ke/2026-12-04-tro-day-ngoc.md` · người dùng chốt 2026-12-05 ("Chốt Dây ngọc").
- `design/concept/tro-day-ngoc/`:
  - `hat-ngoc.png` — hàng 1: hạt ngắn (vuông bo góc) · 1,4× · 1,9× · 2,4×, viền xà cừ hồng–bạc hà–tím nhạt, viền vàng, **lòng kem trống** (code viết chữ). Hàng 2: hạt khớp sáng vàng (tròn, có lòng kem) · khe trống vòng vàng nét đứt · đá xám nứt + mảnh vụn · bụi sao vàng + ngọc. Hàng 2 vẽ tròn thay vì vuông bo — code co giãn theo hạt ngắn.
  - `day-xoay.png` — dây lụa vàng nút mây hai đầu · xoáy nước lam ngọc · xoáy quay nhanh (bọt, tia nước). Hai xoáy nằm trong khung vuông viền mảnh — cắt bên trong khung.
  - `vo-so.png` — vỏ sò quạt hồng viền vàng mở ngửa: nghỉ · nạp sáng vàng · vừa bắn (bọt + vệt lên); lòng vỏ trống.
  - `long-nu.png` — Long Nữ từ eo lên, chính diện: giơ vỏ sò (đặt trên đầu) · vỗ tay khen · che miệng tiếc · chỉ lên phải. Theo hình Long Nữ đã có (`models/anh/long-nu-truoc.png`: áo xanh ngọc, sừng vàng, mũ miện) thay vì áo hồng trắng phiếu tả — để thống nhất nhân vật.
- Không chữ / chữ Hán / số (R-HUD-4). Dấu sao Gemini góc phải dưới — xoá khi cắt.
- Cách làm: Gemini web (gói Pro) — Claude Desktop lái Chrome, một tab, mỗi ảnh một chat; đính kèm `screens/TroCungNgoc-xau-chuoi-ngoc-v2-ngang.png` (phong cách), thêm `models/anh/long-nu-truoc.png` + `chu-tro-cung-ngoc/xau-ngoc.png` cho Long Nữ; câu lệnh khối `chung` + khối ảnh của phiếu (thêm "nền trắng trơn, không chép cảnh"). Hạt ngọc làm lại một lần (bản đầu hạt ngắn là ngọc tròn trơn, không lòng kem) — gửi kèm bản đầu, xin mọi hạt cùng kiểu viên thuốc có lòng kem.
- Sau: `/ui-apply` — cắt vào `web/src/ui/tro/dn-*.webp` bằng `tool/cat_tro_cung_ngoc_v2.py` (thêm khối `dn`), thay `veHat`, `veKhe`, `veDay`, `veXoay`, `veVo`, `veLongNu` trong `web/src/tuVungTroDay.ts` (vị trí giữ nguyên).

## 2026-12-04.1 — Hình 3 trò Long Cung V-325: Câu chữ ghép từ · Cua về vỏ · Lặn theo tiếng tù và

- Loại: concept / sprite trò 2D · Phiếu `docs/phieu_thiet_ke/2026-12-04-tro-cau-chu.md`, `2026-12-04-tro-cua-ve-vo.md`, `2026-12-04-tro-lan-tu-va.md` · người dùng chốt 2026-12-04 ("Chốt cả 3 phiếu").
- `design/concept/tro-cau-chu/`:
  - `quy-thua-tuong.png` — 4 ô: chờ (vuốt râu), khen (nhắm mắt, giơ tay áo, lấp lánh), tiếc (lắc đầu, giọt mồ hôi), chỉ tay sang trái; ngồi mỏm đá xám, quay trái.
  - `o-ghep.png` — 3 ô vuông giấy kem khung gỗ chạm: trống · viền vàng (ô kế tiếp) · ánh xanh + lấp lánh (xong).
  - `ca-can.png` — cá chép cam có ô tròn kem giữa thân: cắn câu · bị kéo lên · tuột rơi · vòng nước (câu trượt).
- `design/concept/tro-cua-ve-vo/`:
  - `nen.png` (3040 × 1408) — bãi cát nông nắng chiều, rong / san hô hai mép, đá xám phẳng giữa đáy (chỗ Cua Tướng), mép phải nước xanh sâu hơn; xa có vài hàng cọc gỗ.
  - `cua.png` — 8 ô (4 × 2) cua con **lưng trần, không vỏ** cầm biển kem trống: đứng, gõ biển, nhìn trái, nhìn phải · đi (2 khung), giận (mồ hôi), nhảy vui. Mắt hơi chính diện thay vì nghiêng hẳn phải.
  - `vo.png` — 3 vỏ (ốc xoắn đào, sò quạt kem, ốc dài hồng), miệng quay trái; hàng 2: cùng vỏ có cua chui vào + lấp lánh.
  - `cua-tuong.png` — Cua Tướng mũ vàng chùm đỏ, áo choàng: chờ · khen (giơ hai càng) · tiếc · đánh trống trận.
- `design/concept/tro-lan-tu-va/`:
  - `nen-xa.png`, `nen-giua.png`, `nen-gan.png` (4:1, 4128 × 1024) — 3 lớp cuộn: nước xanh + tia nắng + đồi san hô và mái Long Cung mờ · cụm rong / san hô trên nền trắng (vài cụm hơi nhoè) · dải cát + bọt + sao biển trên nền trắng. Phiên code kiểm nối mép khi cắt.
  - `bong-bong.png` — bong bóng có đĩa kem giữa: thường · ánh vàng · vỡ ra ngọc trai · xám nứt (sai).
  - `sua.png` — sứa hồng: trôi · co bóp · giật điện. **Dưới ảnh còn dải cát mờ** (và bóng người mờ góc trái) — chỉ cắt nửa trên.
  - `tom-binh.png` — Tôm Binh mũ lam, giáo, quay trái: bơi · thổi tù và (vòng sóng, không chữ) · khen · tiếc.
  - `tieu-mac-lan.png` — Tiểu Mặc đội mũ lặn kính, bơi ngang sang phải: bơi · lướt nhanh · vui · chóng mặt (sao + sứa nhỏ).
- Không chữ / chữ Hán / số (R-HUD-4). Dấu sao Gemini góc phải dưới vài ảnh — xoá khi cắt.
- Cách làm: Gemini web (gói Pro) — Claude Desktop lái Chrome, một tab, mỗi ảnh một chat mới; đính kèm ảnh màn hiện tại + tờ tư thế + `chu-tro-cung-ngoc/tong-quan.png` (+ `models/anh/tieu-mac-truoc.png` cho trò lặn); câu lệnh khối `chung` + khối ảnh của từng phiếu. Làm lại 4 ảnh lỗi: cua (2 lần — "hermit crab" luôn ra có vỏ → đổi thành "cua con lưng trần", chỉ đính kèm 2 ảnh phong cách), nền bãi cát (có vạch dọc → "một bức liền, không đường ghép"), sứa (dải đáy biển → "nền trắng trơn"), Tiểu Mặc (nền ô xanh, nhìn thẳng → "nghiêng, thân nằm ngang").
- Sau: `/ui-apply` — cắt vào `web/src/ui/tro/cg-*`, `cv-*`, `lt-*.webp` bằng `tool/cat_tro_cung_ngoc_v2.py` (thêm khối `cg`, `cv`, `lt`), thay hình vẽ code tạm trong `tuVungTroCau.ts`, `tuVungTroCua.ts`, `tuVungTroLan.ts` (vị trí giữ nguyên).

## 2026-12-03.4 — Concept Mặc Trì: thuỷ tạ chìa ra ao (V-317, hướng A)

- Loại: concept (công trình đổi dáng) · Phiếu `docs/phieu_thiet_ke/2026-12-03-concept-mac-tri-dinh.md` · người dùng chốt hướng A 2026-12-03 ("Chốt luôn hướng A"); B / C không làm (Gemini lỗi liên tục lúc tạo, người dùng không chờ).
- Ảnh `design/concept/mac-tri-dinh/a-thuy-ta.png` (3:2, 2528 × 1696), nhìn từ tây bắc qua ao:
  - ao nới to (~13 × 9,5 m) viền đá nhạt; bờ đông là thuỷ tạ 3 gian mở, sàn đá + ván chìa ~3 m ra mặt nước trên cọc đá tròn;
  - 8 cột son tròn, mái yết sơn xám mép cong; vách sau gỗ tối có một cửa sổ tròn nhìn ra trúc; hai đầu để ngỏ;
  - ghế mỹ nhân kháo cong chạy ba mặt nước, giữa mặt trước một khe + 2 bậc đá xuống nước — chỗ **cho cá ăn** (Tiểu Mặc quỳ rắc thức ăn, đàn cá chép xoáy);
  - gian giữa: án đá dài thấp + đệm cói, nghiên, ống bút, giấy trắng — chỗ **viết chữ**; đệm cói đôi bờ nam, đá khắc trơn bờ tây, liễu, mai, hàng trúc + tùng phía sau, đôi thiên nga, sen.
- Lệch phiếu (phiên dựng sửa theo phiếu, không theo ảnh): ảnh vẽ thành sa bàn trên nền be (dựng thì đặt vào sân lát đá hiện có); **mái còn hơi to** — phiếu muốn mái nhẹ, thấp hơn thân; dấu sao Gemini góc phải dưới.
- Không chữ / chữ Hán / số (R-HUD-4). Kiểu khối đất sét low-poly như `qua-diem-tro/san-vuon.png`.
- Cách làm: Gemini web (gói Pro) — Claude Desktop lái Chrome, một chat; đính kèm `qua-diem-tro/san-vuon.png` (thay `gia-vien-moi/san-nha.png` vì ảnh đó có HUD + chữ Hán), `docs/tasks/anh/V297-sau-xa.jpg`, `models/anh/nhan-vat-truoc.png`; câu lệnh khối `chung` + `a-thuy-ta` của phiếu.
- Sau: `/lead` V-317 — `/canh` nới `water[2]`, dời liễu / đá khắc / bồn hoa; công trình `ta` (dùng lại sàn + cọc Thuỷ Tạ Long Cung, ghế cong) → sổ R-NGOI-1, R-VAT-1, nhóm R-VIET (viết nước), cá ao trấn → `/dong-bo-quy-tac` → test → ảnh so concept + đo draw call / fps. Màn Viết nước 2D: phiếu `/ui-apply phieu`.

## 2026-12-03.3 — Sổ nhiệm vụ làm lại: một màn, một việc nổi, một dòng chỉ đường (V-283)

- Loại: giao diện · chuỗi · luồng/luật (đề xuất) · Phiếu `docs/phieu_thiet_ke/2026-12-03-so-nhiem-vu-lam-lai.md`. Thay **phần (A) Sổ nhiệm vụ** của 2026-12-02.1; khung góc màn, dấu, bản đồ,
  thông báo, danh hiệu dưới tên giữ nguyên.
- Phiên thiết kế (Claude Desktop), 4 vòng với người dùng 2026-12-03: (1) bỏ tab + trang chi tiết → một màn; (2) "xem xét người dùng cần thấy gì" → bảng nhu cầu 9 câu (`SoNhiemVu-nhu-cau`),
  thêm câu cách làm, việc phụ theo "Bạn đang ở đây"; (3) bỏ dải "Đường học" ("không cần"); (4) thẻ Việc bây giờ "vẫn rối" → 6 dòng mỗi dòng một ý, bỏ ô biểu tượng, ô nơi riêng, dải chấm
  bước, nút bản đồ. Duyệt "Ổn, chốt".
- 15 artboard `design/source/SoNhiemVu-*.dc.html` + ảnh `design/screens/SoNhiemVu-*.png`. Đặc tả: `screen_specs.md` mục "Sổ nhiệm vụ — làm lại".
- **Đề xuất luật** (phiên code hỏi người dùng rồi sửa sổ NHIEM): R-NHIEM-11 — sổ không cột tab: một màn (mục tiêu + đang đeo + Thành tích · Việc bây giờ · Việc phụ theo "Bạn đang ở đây" /
  "Nơi khác" · Chương khác), các bước mở trong thẻ, ngang hai trang khác vai; R-NHIEM-9 — "Theo dõi" + "Đi tới" gộp thành dòng chỉ đường ("Mũi tên đang chỉ tới {nơi}" · "Tắt" /
  "Chỉ đường tới {nơi}"), bỏ nút mở bản đồ trong sổ; R-NHIEM-8 — danh hiệu xem / đeo ở trang **Thành tích** (cùng Đã xong) thay tab Danh hiệu; R-NHIEM-3 — mỗi loại bước có **câu cách làm**
  mẫu (có tên nơi). Khung góc màn: đề xuất nhãn dòng chính "Việc bây giờ" cho cùng cách gọi.
- Chuỗi mới `quest*` (24 khoá) trong `design/l10n/vi.arb`.
- Sau: `/ui-apply` → V-283 (`web/src/ui/nhiemVuSo.ts`, `nhiemVuSoTrang.ts`, `nhiemVuSo.css`; dữ liệu `zones/nhiemVu/xem.ts` thêm câu cách làm + vùng hiện tại).

## 2026-12-03.2 — Concept đồ trang trí quà điểm trò ở Nhà của ta (V-265, phiếu concept quà phần B)

- Loại: concept (dáng 3D đồ trang trí) · Phiếu `docs/phieu_thiet_ke/2026-11-24-concept-qua-diem-tro.md` phần (B) · người dùng duyệt 2026-12-03 ("Ổn, chốt cả hai").
- Ảnh `design/concept/qua-diem-tro/` (16:9, 2688 × 1512):
  - `san-vuon.png` — sân Nhà của ta (giữ nhà, tường, lối đá, luống rau, ao, trúc của `gia-vien-moi/san-nha.png`) bày 7 món vườn: đèn cá chép trên cột tre (~1,6 m) · cờ lệnh cam
    trên ụ cát · non bộ san hô · đèn vỏ sò · vỏ trai khổng lồ có ngọc · bàn cờ đá + 2 đôn đá (gần cây tùng) · chuông gió trúc treo dưới mái hiên.
  - `trong-nha.png` — gian trong nhìn từ cửa, sàn gỗ, song cửa, đèn lồng: trống cua đỏ trên kệ thấp · bể cá tròn men lam ngọc trên đôn gỗ · đèn ngọc xà cừ trên bàn nhỏ · rương xà cừ ·
    bàn cờ gỗ thấp + 2 hộp quân cờ + đệm cói · tranh hai lão đánh cờ treo vách · cổ cầm trên án + lư đất. Tiểu Mặc đứng làm thước.
- Kiểu: khối đất sét low-poly mềm như sân nhà (hình minh hoạ 2026-12-03.1 là tranh vẽ — đây là dáng khi dựng 3D). Không chữ / số / chữ Hán.
- Cách làm: Gemini web (gói Pro) — Claude Desktop lái Chrome, mỗi ảnh một chat; đính kèm `san-nha.png` (bỏ HUD), `chu-tro-cung-ngoc/tong-quan.png` (màu biển; ảnh trong nhà thay bằng
  ảnh sân vừa tạo), 2 lưới hình quà. Còn dấu sao Gemini nhỏ góc phải dưới.
- Sau: `/lead` V-265 nhiệm vụ 11 — danh mục đồ trang trí mới (`zones/decor.ts`) + dựng khối / model theo ảnh; (C) trang phục → `/tai-nguyen`.

## 2026-12-03.1 — Hình minh hoạ 22 món quà đổi điểm trò (V-265, phiếu concept quà phần A)

- Loại: dữ liệu (hình minh hoạ) · Phiếu `docs/phieu_thiet_ke/2026-11-24-concept-qua-diem-tro.md` phần (A) · bảng quà người dùng duyệt 2026-11-24 (kế hoạch `docs/tasks/2026-11-24-diem-tro-choi.md` nhiệm vụ 11).
- Claude Desktop lái Gemini web (gói Pro) trên Chrome người dùng, một tab, 2 chat: lưới **Long Cung 5 × 3** (14 món; đính kèm `dan-tranh-cheo.png`, `chu-tro-cung-ngoc/tong-quan.png`,
  `icons/nguon/trang-phuc.png`) và lưới **cờ + đàn 4 × 2** (8 món; đính kèm thêm lưới Long Cung để cùng một bộ). Ảnh gốc `C:/ai3d/gemini/ra/hinh-qua-{long-cung,co-dan}/luoi-1.png` (ngoài repo).
- **Người dùng chọn giữ kiểu tranh vẽ mềm có viền** (giống bộ ảnh trò Cung Ngọc / bảng Đổi quà 2D) thay vì khối đất sét của ảnh neo đàn tranh — chỉ cho nhóm `qua-diem-tro`.
- Cắt lưới đều + tách nền loang từ mép (ngưỡng 26), vuông đệm 8 %; ô `qua-co-cam` xoá dấu sao Gemini góc dưới phải. Ra `design/icons/nguon/qua-*.png` (512) +
  `design/icons/xuat/qua-*.webp` (160, ≤ 16 KB, tổng 153 KB) + 22 dòng `design/icons/hinh.json` (nhóm `qua-diem-tro`, đợt 4). Kiểm `kiemHinh`: 0 lỗi.
- Mã: qua-{can-cau-tre, ao-toi, den-ca-chep, co-lenh, trong-cua, be-ca-tron, non-bo-san-ho, vong-ngoc-trai, tram-ngoc-rong, den-ngoc, ruong-xa-cu, tui-luoi, den-vo-so, vo-trai-lon,
  hop-quan-co, tranh-danh-co, ban-co-go, ban-co-da, chuong-gio, sao-truc, ao-cam-su, co-cam}. Thay ô "hình chờ concept" của bảng Đổi quà (2026-12-02.2).
- Còn của phiếu: (B) concept dáng đồ trang trí ở Nhà của ta (`san-vuon`, `trong-nha`) — làm sau; (C) trang phục → `/tai-nguyen`.
- Sau: `/ui-apply` → V-265 nhiệm vụ 10–11 (hình món vào bảng quà + túi đồ; `npm run hinh` chép vào app).

## 2026-12-02.3 — Câu nghe b / e trên bảng buổi giảng + nút loa 3 trạng thái (phiếu Học từ vựng, phần còn lại)

- Loại: giao diện · chuỗi · luồng/luật (đề xuất) · Phiếu `docs/phieu_thiet_ke/2026-11-17-hoc-tu-vung.md` (V-80 nhiệm vụ 16 + nút loa của 15/19).
- Người dùng chọn 2026-12-02 "vẽ phần còn lại": phần phiếu đã bị thay không vẽ — màn bài từ (→ trang từ Sổ từ 2026-11-22.19 → buổi giảng 2026-11-22.25),
  "Từ đã học" + ô cuộn + Trúc Lão (bỏ, V-206), màn ôn OnTap (R-ON-1…5 đã bỏ); loa + "Nói theo" Sổ từ đã có. Duyệt "Ổn, chốt".
- 8 artboard `design/source/{CauNghe-*,NutLoa-trang-thai}.dc.html` + ảnh `design/screens/` (khung, ảnh nền, HUD = bộ BuoiGiang). Đặc tả: `screen_specs.md` mục "Câu nghe …".
- Đề câu nghe = loa phấn + "Nghe — nghĩa là gì?" / "Nghe — chữ nào?"; thầy đọc âm Trung 2 lần; câu hỏi xen hiện chữ Hán sau khi trả lời; kiểm tra không lộ chữ, không báo đúng / sai.
- Nút loa chung: chờ · đang phát (vòng son chạy) · không có âm (mờ, gạch, không chạm), cỡ 50 / 36; loa phấn; nút HUD "Đang đọc đề" vòng ngọc.
- **Đề xuất luật** (phiên code hỏi người dùng rồi sửa sổ): R-LOP-4 bỏ thay thế `CAU_NGHE` khi từ có âm (câu nghe đã có giao diện); R-TU-2 dạng e "Nghe — chữ nào?"
  dùng trong bài kiểm tra + câu hỏi xen buổi giảng.
- Sau: `/ui-apply` → V-80 nhiệm vụ 16 (câu nghe ở buổi giảng / kiểm tra), loa 3 trạng thái ở Sổ từ.

## 2026-12-02.2 — Điểm trò + bảng Đổi quà (V-265) · thẻ kết quả / đúng sai / rời ván / biên soạn trò Cung Ngọc (V-262, V-263)

- Loại: giao diện · chuỗi · dữ liệu (hình đơn vị) · Phiếu `docs/phieu_thiet_ke/2026-11-24-doi-qua-diem-tro.md` + `docs/phieu_thiet_ke/2026-11-24-tro-cung-ngoc-ket-qua.md` (vẽ chung — thẻ kết quả một lần).
  Kế hoạch `docs/tasks/2026-11-24-diem-tro-choi.md` (nhiệm vụ 10), `docs/tasks/2026-11-24-tro-cung-ngoc.md` (K4.3).
- Phiên thiết kế (Claude Desktop) vẽ, người dùng duyệt 2026-12-02 ("Ổn, chốt"). Đặc tả: `design/docs/screen_specs.md` mục "Điểm trò + bảng Đổi quà …" và "Trò Cung Ngọc — thẻ kết quả …".
- 23 artboard `design/source/{DoiQua-*,TroCungNgoc-ket-qua-*,TroCungNgoc-{dung,sai,roi-van,bien-soan,chon-man-diem}-ngang,TroCungNgoc-nut-trang-thai}.dc.html` + ảnh cùng tên `design/screens/`
  (chụp bản xem trên máy). Chi tiết cắt từ bộ ảnh trò 2026-11-24.2 (ô đề mây, ô điểm, ×, vỏ sò, móc câu, biển gỗ, phân trang) — đăng làm tài sản canvas.
- **Hình đơn vị điểm** (mới): 6 SVG `design/icons/diem/diem-{vay-ca,bot-bien,hat-ngoc,ngoc-trai,quan-co,not-nhac}.svg` — vật của trò, không đĩa tròn (khác xu Văn tiền), nét 1,4 + điểm sáng.
- Quyết định thay phiếu: dòng điểm **gộp** + dòng phụ "gồm n sao mới"; nhận điểm **chỉ dòng trên thẻ** (không bay); **không** nút Đổi quà ở màn chọn màn; Đổi quà xong = sự kiện V-201 trên bảng, **không bay**;
  bỏ màn đếm bắt đầu ván; bảng quà không tab; khung + băng tên đổi theo vùng (Long Cung mây · Thung Trúc trúc · Kỳ Văn Uyển biển gỗ).
- Thẻ kết quả Cung Ngọc thay thẻ `.dc-result` mượn tạm: kem viền mây + ô đề mây, sao, dòng điểm, "Từ trong ván", ô đáp án khi thua; nút son / kem theo bộ trò; pháo giấy 5 màu đáy biển + bong bóng.
- Hình món quà: ô giữ chỗ — chờ phiếu concept `2026-11-24-concept-qua-diem-tro.md`.
- Chuỗi mới `gift*`, `points*`, `unit*`, `tro*` trong `design/l10n/vi.arb`. Không đổi luật; R-DIEM-2 (cờ thua +1) và R-DIEM-3 (trần 30) đã thể hiện đúng.
- Sau: `/ui-apply` (VS Code) → V-265 nhiệm vụ 10 + V-262 K4.3 / V-263.

## 2026-12-02.1 — Nhiệm vụ: sổ nhiệm vụ, khung góc màn, dấu "!" / "?" NPC, bản đồ + mũi tên, thông báo, danh hiệu dưới tên (V-281)

- Loại: giao diện · chuỗi · luồng/luật (đề xuất) · Phiếu `docs/phieu_thiet_ke/2026-12-02-nhiem-vu.md` · Kế hoạch `docs/tasks/2026-12-02-tuyen-nhiem-vu-hsk.md` (đợt 3).
- Phiên thiết kế (Claude Desktop) vẽ, người dùng duyệt 2026-12-02 ("Ổn, chốt"). Đặc tả: `design/docs/screen_specs.md` mục "Nhiệm vụ — …".
- 19 artboard `design/source/NhiemVu-{so-trong-doc,so-doc,so-dai-doc,chi-tiet-doc,so-xong-doc,danh-hieu-doc,dat-muc-tieu-doc,so-ngang,khung-trang-thai,HUD-doc,HUD-ngang,HUD-may,dau-npc,ban-do,bao-danh-hieu-doc,bao-danh-hieu-ngang,bao-danh-hieu-may,bao-tin-doc,ghi-chu}.dc.html`
  + ảnh cùng tên `design/screens/NhiemVu-*.png` (chụp bản xem trên máy; ảnh nền / NPC / bản đồ lớn chỉ giữ chỗ). Khác bảng nhiệm vụ hằng ngày `NhiemVu-doc*` cũ (2026-11-13.25).
- (A) Sổ = khung sổ Lớp học + cột tab Đang làm · Đã xong · Danh hiệu; thẻ chi tiết 4 trạng thái bước + Theo dõi / Đi tới; lưới danh hiệu 3 × 3; trang Đạt mục tiêu.
- (B) Khung nhiệm vụ góc màn **dưới bản đồ nhỏ** (dọc 16;211 rộng 200 · ngang 56;146 rộng 206, chỉ dòng chính · máy 24;196 rộng 236), 8 trạng thái + thu gọn.
- (C) "!" vàng / "?" son, "?" ưu tiên, việc đang làm không dấu; chủ trò → huy hiệu trên bong bóng trò. (D) đích theo dõi màu ngọc, mũi tên chữ V dưới chân chỉ khi Theo dõi, ≤ 5 m tắt, cảnh khác → chỉ Truyền Tống Đài "Ở {vùng}".
- (E) Danh hiệu mới = thông báo sự kiện V-201 với biển danh hiệu, bay vào khung góc (đích bay mới ngoài Túi đồ); nhận việc / xong bước / trả được = dòng thông tin + dấu 30. (F) dòng danh hiệu dưới tên, 3 bậc kiểu.
- Thành phần mới (`components.md`): biển danh hiệu, dấu "!" / "?", khung góc, dòng chương / việc phụ, danh sách bước, đích ngọc + mũi tên, dòng danh hiệu. Chuỗi mới `quest*` trong `design/l10n/vi.arb`.
- Luật cần phiên code xem (đề xuất, chưa sửa sổ): R-NHIEM-11 — khung góc **vẫn hiện** khi đã đạt mục tiêu ("Đã đạt mục tiêu HSK n"), ngang chỉ dòng chính; R-NHIEM-9 — "?" ngoài màn ≤ 25 m hiện ở mép khi không theo dõi;
  đích bay thông báo danh hiệu = khung nhiệm vụ (bổ sung bộ V-201); phím máy tính **N** mở sổ (kiểm trùng `phimNut.ts`).
- Sau: `/ui-apply` (VS Code) → V-281 đợt 3.

## 2026-11-24.12 — Concept công trình Long Cung: 4 nha môn chủ trò + cổng + quảng trường (V-275)

- Loại: concept (bối cảnh / kiến trúc) · Phiếu `docs/phieu_thiet_ke/2026-11-24-concept-long-cung-cong-trinh.md` · Kế hoạch `docs/tasks/2026-11-24-long-cung-cong-trinh.md`.
- Ảnh `design/concept/long-cung-cong-trinh/`:
  - `toan-canh.png` (16:9) — bố cục A: Cung Vỏ Sò bắc, quảng trường giữa (bệ Định Hải trống, 4 cột rồng, lầu trống tây / lầu chuông đông),
    phố 4 nhà ốc + đèn ngọc, cổng bài phường ba gian nam (biển trống); bốn nha môn bốn góc: Thuỷ Trại TB, Thuỷ Tạ TN, Ngọc Các ĐB, Chòi Tuần ĐN.
    Thuỷ Trại / Ngọc Các trong ảnh còn hơi sát cung — khi dựng theo khoảng cách ≈ 18 m của phiếu.
  - `cong-quang-truong.png` (16:9) — nhìn từ nam ngang tầm người: cổng ba gian mái lam ngọc, phố nhà ốc, quảng trường tròn. Ảnh duy nhất đúng
    chất low-poly khối; 5 ảnh còn lại nét gần tranh vẽ — **lấy hình dáng / bố cục / màu, dựng theo khối như ảnh này**.
  - `thuy-ta.png` — đình vuông 4 cột mái lam ngọc trên sàn gỗ cạnh hố xanh sâu, Quy Thừa Tướng ngồi đệm câu (sàn nên nhô ra trên hố như phiếu).
  - `thuy-trai.png` — cổng trại hai cột + mái lam ngọc kiểu Trung Hoa, 3 cờ đỏ / lam / lục, rào cọc san hô, 2 lều mái vỏ sò (lam ngọc / tím),
    giá binh khí đầu tròn, 3 hang cá đỏ / lam / lục, chậu bi, trống; Cua Tướng giữa cổng, 2 Tôm Binh hai bên.
  - `ngoc-cac.png` — lầu lục giác hai tầng mái tím xà cừ, chóp ngọc, nền tròn hồng viền vỏ sò, Long Nữ + quầy ngọc, giá chuỗi, rương; cung sau lưng.
  - `choi-tuan.png` — chòi canh 4 cọc san hô, sàn gỗ + lan can + thang, mái xanh biển sâu chóp sao biển, loa ốc lớn, 3 trai mở, gậy đầu tròn.
- Không chữ / chữ Hán / số trên biển, cờ (R-HUD-4). Sửa so với bản đầu: cổng Thuỷ Trại từng ra kiểu torii Nhật → cổng Trung Hoa; giáo nhọn
  (giá binh khí, gậy Tôm Binh) → đầu tròn; lều mái vòm → mái vỏ sò.
- Cách làm: Gemini web (Claude Desktop lái Chrome), mỗi ảnh một chat, gửi kèm `cung-ngoc-day-bien/toan-canh.png` + ảnh concept chủ trò tương ứng
  (toàn cảnh kèm `docs/tasks/anh/V269-sau-tren.jpg`); ảnh lấy qua clipboard (1024 rộng), còn dấu sao Gemini nhỏ góc phải dưới.
- Sau: `/canh` + `/lead tiếp` V-275 (đặc tả `bong-lai.json`, kiểu công trình mới, R-HANH-10 / R-TRO-1 / R-NPC-12).

## 2026-11-24.10 — Nền sạch v2 cho 4 màn trò Cung Ngọc (xoá vật khỏi ảnh 2026-11-24.9, V-268)

- Loại: concept (nền màn chơi 2D) · Phiếu `docs/phieu_thiet_ke/2026-11-24-anh-nen-sach-v2-tro-cung-ngoc.md`.
- Ảnh `design/screens/TroCungNgoc-{cau-ca,dua-ca-ve-hang,xau-chuoi-ngoc,mo-ngoc-trai}-v2-nen.png` (1688 × 781): đã xoá HUD (khung đề, mạng, ô điểm,
  nút đóng / loa), Tiểu Mặc, thuyền thúng + cần câu, cá, ngọc, trai + ô chữ. **Giữ** cảnh tĩnh: 3 hang đá + bảng trống (đưa cá), án xà cừ + sợi
  dây trống hai nút mây (xâu ngọc), hàng rào cọc / vỏ sò rời (mò ngọc), đảo xa + mặt nước (câu cá).
- Cách làm: Gemini web sửa ảnh (gửi ảnh v2, xin xoá đúng danh sách phiếu). Ảnh trả về lệch tỉ lệ (3078 × 1376) nhưng là bản kéo giãn của gốc →
  kéo về 1688 × 781 khớp ảnh gốc (sai khác trung vị 1–4 mức xám ngoài chỗ xoá). **Sao Gemini** góc phải dưới gỡ bằng trừ lớp trắng bán trong
  (alpha đo trên nền phẳng câu cá, hộp 56–168 px từ góc) — không vá loang, rong / đá sau sao giữ nguyên.
- Dùng: code đặt nền này + HUD + sprite Tiểu Mặc (tờ tư thế `design/concept/tro-cung-ngoc/<trò>/tu-the.png`) + vật chơi (cắt từ ảnh v2).

## 2026-11-24.11 — đổi tên vùng Cung Ngọc Đáy Biển → Long Cung (V-271)

- Loại: chuỗi · dữ liệu. Người dùng 2026-11-24: "đổi tên cung ngọc thành Long Cung". Mã cảnh `bong-lai` giữ nguyên; công trình
  "Cung Vỏ Sò", trò "Xâu chuỗi ngọc", "Mò ngọc trai" giữ tên.
- `design/scene/ban-do/ban-do.json` (`ten`), `bong-lai.json` (`site.name`), `giang-nam.json` (nhãn cổng sang đáy biển),
  `ban-do/ve-ban-do.html` (nền dự phòng — chỉ đổi chuỗi, `ban-do-goc.png` không vẽ lại vì đang không dùng).
- Tranh `ban-do/ban-do-nen.webp`: nhãn in sẵn "Cung Ngọc Đáy Biển" xoá tại chỗ (lấp nền nước, nối lại viền vùng + sào thuyền),
  viết "Long Cung" cùng kiểu chữ (Be Vietnam Pro đậm, chữ xanh than #23313A, quầng kem) — đặt giữa dưới cung vỏ sò,
  khung nhãn [1727, 650, 1993, 712] (`PLACE_LABELS`). Không tạo lại tranh Gemini.

## 2026-11-24.9 — 4 màn trò Cung Ngọc riêng từng trò + tờ tư thế Tiểu Mặc (V-268)

- Loại: concept (ảnh mẫu màn chơi 2D) · Phiếu `docs/phieu_thiet_ke/2026-11-24-tro-cung-ngoc-rieng.md`. Thay bộ 2026-11-24.2 (4 trò chung nền đáy biển).
- Màn `design/screens/TroCungNgoc-{cau-ca,dua-ca-ve-hang,xau-chuoi-ngoc,mo-ngoc-trai}-v2-ngang.png` (1688 × 781): **câu cá** — biển sâu, mặt nước
  ≈ 22 % từ trên, trời dải mỏng, Tiểu Mặc ngồi thuyền thúng mép trái, dây câu dài, 5 cá nhiều tầng, không thấy đáy; khung đề ván thuyền, mạng lưỡi
  câu · **đưa cá về hang** — rạn san hô tối chàm, sứa phát sáng, 3 hang đá có bảng trống, Tiểu Mặc bơi cầm đèn lồng dẫn cá; khung đề biểu ngữ đèn
  lồng đỏ–vàng, mạng đèn lồng · **xâu chuỗi ngọc** — đại điện Long Cung nhìn rộng (cột rồng, rèm ngọc), án xà cừ, 5 ngọc có nhãn trống, Tiểu Mặc
  đầu án trái; khung đề xà cừ viền vàng, mạng vỏ trai ngọc · **mò ngọc trai** — bãi cát sáng rộng, nắng xuyên, 3 trai mở có ô chữ trên vỏ, Tiểu
  Mặc đội mũ bọt lặn; khung đề vỏ sò hồng, mạng vỏ sò, nút loa cam.
- Tờ tư thế `design/concept/tro-cung-ngoc/<trò>/tu-the.png` (1024 vuông, nền #E8E8E8, lưới 2 × 2): chờ · đúng · sai · hành động (kéo cần / dẫn
  cá bằng đèn / xâu ngọc / cúi mò).
- **Khác phiếu (người dùng duyệt):** (1) **màn chơi không có NPC** — bỏ Cua Tướng, Long Nữ, Tôm Binh khỏi màn (chỉ Tiểu Mặc); (2) **tầm nhìn rộng**
  — camera lùi xa, nhân vật ≈ 15–22 % cao màn, vật chơi nhỏ, nhiều khoảng trống; (3) câu cá **nước sâu**, không còn đáy cát gần thuyền.
- Lưu ý dựng: ảnh lấy qua clipboard Gemini (1024 rộng) rồi phóng lên 1688 → hơi mềm nét; ô điểm màn đưa cá vẽ thành đèn lồng + viên thuốc, ô chữ
  trên trai / ngọc / cá là chỗ đặt — code tự đặt ô chữ, ô điểm theo HUD chung. Vài tư thế kiếm đeo hông thay vì sau lưng (cắt sprite không ảnh hưởng).
  Sao Gemini góc phải dưới giữ nguyên. Nền sạch v2 (xoá vật) chưa làm — phiếu `…-nen-sach-v2` sau.
- Bước kế: `/ui-apply` / `/lead` V-268 dựng 4 màn theo ảnh v2; màn chọn màn giữ nền cũ (không làm ảnh đề xuất).

## 2026-11-24.8 — Model Tripo cho bốn NPC Long Cung (Quy Thừa Tướng, Cua Tướng, Tôm Binh, Long Nữ) (V-264b)

- Loại: model (nhân vật) · luồng/luật. Từ ảnh 4 góc 2026-11-24.7. File `design/models/{quy-thua-tuong,cua-tuong,tom-binh,long-nu}.glb`
  (Tripo H3.1, không Rig → `model:clean --khong-sang`, hạ còn 9,5k tam giác / tôm 7,6k để cả cảnh ≤ 150k), ảnh so thiết kế
  `design/screens/Model-<mã>-so-thiet-ke.png`; giấy phép `models/LICENSES.md`.
- Trong cảnh (`web/src/player/npc.ts` `NPC_MODEL_TINH`): **đứng tĩnh, chỉ thở / nhún** — không tự gắn xương (tay áo rộng, dải lụa, đuôi, càng,
  râu sẽ méo); Long Nữ giữ dáng tay mở đón khách của model. Cao tới đỉnh chùm lông / râu / sừng: rùa 2,3 (đứng trên đệm tròn Bến Câu, model đứng
  nên bỏ dáng ngồi), cua 2,5, tôm 2,6 × `scale` đặc tả (Tuần Biển 0,85 → 2,2; lính 0,6 → 1,56), Long Nữ 2,4 — nhân vật chính 2,1.
- Đồ cầm tay của bản khối **bỏ** với model: cần câu đã gác ở cụm Bến Câu, ốc loa + giáo ở cụm Bãi Trai; cờ lệnh, vợt, minh châu — model không có
  tay cầm, đồ khối lơ lửng cạnh càng / tay không khớp dáng. `the` của Tôm Binh chỉ còn cho bản khối.
- Bản khối (`npcLongCung.ts`) giữ làm dự phòng: thiếu file **hoặc nạp model lỗi** → thế khối (R-NPC-1, R-NPC-12).
- Draw call Cung Ngọc (góc chơi): 46 → 46; tam giác 96k → 131k (bản 16k tam giác: 172k — vượt ngân sách nên hạ). Ảnh `docs/tasks/anh/V264b-*.jpg`.

## 2026-11-24.7 — Ảnh 4 góc cho Tripo: bốn NPC Long Cung (Quy Thừa Tướng, Cua Tướng, Tôm Binh, Long Nữ) (V-264)

- Loại: ảnh mẫu model (nhân vật) · Phiếu `docs/phieu_thiet_ke/2026-11-24-4-goc-chu-tro-long-cung.md`, từ concept 2026-11-24.5.
- Ảnh `design/models/anh/`: `quy-thua-tuong-{truoc,sau,so-co}`, `cua-tuong-{truoc,sau,so-co}`, `long-nu-{truoc,sau,so-co}`,
  `tom-binh-{truoc,trai,sau,phai,so-co}` (.png 1024 vuông, nền #DDDDDD, mỗi NPC chung một hệ số thu, chân ở 90 %; `-so-co` chỉ để duyệt).
- Quyết định người dùng khi duyệt (khác phiếu):
  - **Quy Thừa Tướng đứng** (chữ A, tay trống) — không ngồi xếp bằng; bỏ đệm tròn.
  - **Cua Tướng** vẽ lại kiểu đất sét 3D mềm, **không nét viền đen**; áo choàng đỏ dài phủ lưng ở góc sau.
  - **Tỉ lệ cao** so nhân vật chính: Cua Tướng đỉnh mũ ≈ 1,3 (chùm lông ≈ 1,45), Tôm Binh đỉnh mũ ≈ 1,05 (râu ≈ 1,3), Quy Thừa Tướng ≈ 1,1,
    Long Nữ ≈ 1,05 trong ảnh (phiếu 1,2 — chỉnh khi nạp model nếu cần). Cua và Tôm phải cao bằng hoặc hơn nhân vật chính.
  - **Bỏ góc trái / phải** cho Quy Thừa Tướng, Cua Tướng, Long Nữ: Gemini thử 3 lượt chỉ ra góc ¾, không ra nghiêng 90° → Tripo chạy hai góc
    trước + sau. Tôm Binh đủ 4 góc (trái = mặt chỉ trái, phải = mặt chỉ phải).
  - Long Nữ góc sau: đuôi rồng ló bên trái ảnh (bên trái của nàng), khớp góc trước.
  - Quy Thừa Tướng góc sau vẽ lại (người dùng báo mai sai): mai lớn phủ kín lưng từ gáy tới gần đầu gối, rộng hơn thân — khớp góc trước.
  - **Bổ sung góc trái / phải** cho Quy Thừa Tướng, Cua Tướng, Long Nữ (người dùng: "nghiên cứu thêm để đảm bảo an toàn"): Gemini vẽ **bảng xoay
    4 hình** (trước · nghiêng trái · sau · nghiêng phải, gửi kèm ảnh trước + sau đã duyệt) → ra nghiêng thật 90°; hình nghiêng cắt từ bảng (~250 px)
    phóng lên 1024, nền về #DDDDDD → `-trai` / `-phai` (hơi mềm nét — người dùng chọn dùng ngay). Bài học: góc nghiêng cho dáng tròn → dùng
    bảng xoay, không xin từng góc. Giờ cả 4 NPC đủ 4 góc cho Tripo.
- Cách làm: Gemini web (Claude Desktop lái trên Chrome của người dùng); mỗi góc một chat, góc sau / bên / so cỡ gửi kèm ảnh góc trước đã duyệt.
  Chrome chặn tải nhiều tệp → ảnh lấy qua nút "Sao chép hình ảnh" + clipboard (1024). Chuẩn hoá: Pillow (nền → #DDDDDD, cắt sao Gemini, thu chung).
- Bước kế: người dùng chạy Tripo theo mục "Sau khi chốt" của phiếu (rùa / cua / Long Nữ: Front + Back) → phiên VS Code `tripo.sh` / `model:clean`.

## 2026-11-24.6 — Chủ trò Long Cung đặt vào Cung Ngọc + Bãi Trai mở trò Mò ngọc trai (cảnh 3D — bố cục, V-264 + V-262 K6)

- Loại: cảnh 3D (bố cục) · luồng/luật. Áp concept 2026-11-24.5. Đặc tả `design/scene/bong-lai.json`: `troTuVung[].npc` (có NPC → không
  dựng biển gỗ), 4 NPC khối (thế con vật — chờ model Tripo, phiếu `docs/phieu_thiet_ke/2026-11-24-4-goc-chu-tro-long-cung.md`):
  **Quy Thừa Tướng** (11; 21,8) Bến Câu → Câu cá · **Cua Tướng** (−9,5; 8) + 2 Tôm Binh (−10,8; 8,3), (−8,2; 8,3) Hang Cá → Đưa cá ·
  **Long Nữ** (−3; 13) Án Ngọc → Xâu ngọc · **Tôm Binh Tuần Biển** (16; 15) **Bãi Trai** (mới) → **Mò ngọc** (trò T3). Cụm vật dựng
  khối, bong bóng biểu tượng trên đầu NPC, vòng cát sáng màu riêng. Cụm san hô (−4,5; 10) → (−5,2; 10) r 1,5.
- Lệch concept: Cua Tướng lùi từ (−9,5; 3,2) (trong vật cản hang); Long Nữ dời để cách Hang Cá ≥ 8 m; Bãi Trai (7; 6) nằm trên nền Cung
  Vỏ Sò → dời (16; 15). Draw call toàn cảnh 25 → 46. Luật R-TRO-1, R-TRO-16, R-NPC-12. Ảnh `docs/tasks/anh/V264-*.jpg`, `V262-mo-ngoc-so.jpg`.

## 2026-11-24.5 — Concept chủ trò Cung Ngọc: 4 NPC Long Cung (Tây Du Ký) + cụm vật đặc trưng từng trò (V-264)

- Loại: concept · Phiếu `docs/phieu_thiet_ke/2026-11-24-concept-chu-tro-cung-ngoc.md`. Ảnh `design/concept/chu-tro-cung-ngoc/{tong-quan,cau-ca,dua-ca,xau-ngoc,mo-ngoc}.png`
  (Gemini web, Claude Desktop lái trên Chrome; tham chiếu `concept/cung-ngoc-day-bien/toan-canh.png` + `models/anh/nhan-vat-truoc.png` chỉ làm thước cỡ).
- **Phong cách NPC đã chốt (người dùng duyệt qua 5 lượt):** hoạt hình 3D cường điệu kiểu game tiên hiệp / Tây Du Ký Trung Quốc — khoảng **4–5 đầu**
  (không chibi đầu to, không tỉ lệ người thật), nét mặt nhiều biểu cảm, **mỗi NPC một cá tính**, đầu và thân là **con vật biển thật** (không mặt người,
  trừ Long Nữ), mặc áo quan / giáp / cung phục cổ trang. Loại bỏ: bản 1 chibi trẻ con giống người; bản 2 bán nhân quá thật ("quá thật, tham khảo game
  Trung"); Long Nữ tinh nghịch nháy mắt ("không đẹp, không uy"); Long Nữ thanh mảnh kiểu tranh ("nét không hợp các nhân vật còn lại").
- NPC theo ảnh: **Quy Thừa Tướng** (`cau-ca`) — rùa béo tròn vui tính hơi ranh, mũ ô sa hai cánh, áo quan lam viền vàng, lông mày + râu trắng dài, ngồi
  đệm tròn đầu bến câu cá. **Cua Tướng** (`dua-ca`) — cua đỏ ưỡn ngực oai vệ, mũ trụ vàng chùm lông đỏ, áo choàng đỏ, giơ cờ lệnh cam; hai **Tôm Binh**
  nhỏ (một chào, một cầm vợt). **Long Nữ** (`xau-ngoc`) — dáng gọn cùng nét ba NPC kia, mũ ngọc vàng, sừng rồng ngọc vàng, cung phục xanh ngọc thêu vàng,
  đuôi rồng ngọc, nâng minh châu, ánh mắt điềm tĩnh có uy. **Tôm Binh Tuần Biển** (`mo-ngoc`) — tôm háo hức, mũ lam sao biển, áp ốc vào tai, giơ ngọc, giáo
  đầu tròn cắm cát.
- Cụm vật + dấu hiệu như phiếu: bến gỗ / giỏ cá / lưới / đèn cá chép; ba hang đỏ-lam-lục có cờ + máng bi + trống trận; quầy ngọc / giá chuỗi / rương /
  đèn ngọc / thảm tím; ba vỏ trai / ốc loa / vòng sóng âm. Bong bóng biểu tượng + vòng cát sáng đủ 4 chỗ. Không chữ (R-HUD-4).
- **Lệch phiếu cần phiên code để ý:** tính cách trong ảnh khác lời phiếu ở hai NPC — Cua Tướng "hống hách mà đáng yêu" (phiếu: "nghiêm mà hiền"), Long Nữ
  "uy nghi, điềm tĩnh" (phiếu: "hiền dịu", ≈ 17 tuổi) — lời thoại / R-NPC soạn theo ảnh. Ảnh tổng quan: bong bóng cá chép lệch khỏi đầu Quy Thừa Tướng
  (dựng: bong bóng ngay trên đầu NPC). Sao Gemini góc phải dưới giữ nguyên (ảnh concept, không vá).
- Bước kế: `/canh` + `/lead` theo mục "Sau khi chốt" của phiếu (cụm vật bằng khối, NPC khối trước, model sau).

## 2026-11-24.4 — Biển "Hang Cá" và "Án Ngọc" ở Cung Ngọc Đáy Biển: chỗ vào Đưa cá về hang, Xâu chuỗi ngọc (V-262 đợt 2)

- Loại: cảnh 3D (bố cục nhỏ — miễn concept) · thêm 2 mục `troTuVung` trong `design/scene/bong-lai.json`: biển gỗ **"Hang Cá"** ở (−9,5; 6,5)
  trước hang cá (−9,5; 1,5) → nút tròn "Đưa cá"; biển gỗ **"Án Ngọc"** ở (−2,5; 12,5) cạnh bậc tím trước Cung Vỏ Sò (bậc (1; 11) vẫn trống)
  → nút tròn "Xâu ngọc". Cùng kiểu biển + nút "Cách chơi" + nút tròn cột phải như "Bến Câu" (2026-11-24.3); chữ Việt (R-HUD-4).
  Mò ngọc trai chưa đặt chỗ vào (chờ âm HSK 4). Luật R-TRO-1/10/11; kế hoạch `docs/tasks/2026-11-24-tro-cung-ngoc.md`.
- Phiếu ảnh P3 (`docs/phieu_thiet_ke/2026-11-24-anh-nen-tro-cung-ngoc.md`): nền `dua-ca-ve-hang` **giữ** 3 hang + biển hình + bảng nhãn,
  nền `xau-chuoi-ngoc` **giữ** án xà cừ + dây + 2 nút mây (cảnh tĩnh của màn).

## 2026-11-24.3 — Biển "Bến Câu" ở Cung Ngọc Đáy Biển: chỗ vào trò Câu Cá Mang Chữ (V-262 K8)

- Loại: cảnh 3D (bố cục nhỏ — miễn concept) · trường đặc tả mới `troTuVung` trong `design/scene/bong-lai.json`: biển gỗ "Bến Câu" ở (11; 21)
  trên Sân Cát Trắng, đứng gần → nút "Cách chơi" + nút tròn "Câu cá" (dùng lại nút có sẵn). Ba trò kia chưa đặt chỗ vào. Kế hoạch
  `docs/tasks/2026-11-24-tro-cung-ngoc.md`.

## 2026-11-24.2 — Ảnh mẫu màn chơi 2D: 4 trò từ vựng ở Cung Ngọc Đáy Biển + màn chọn màn (V-262)

- Loại: concept (ảnh mẫu giao diện) · Phiếu `docs/phieu_thiet_ke/2026-11-23-concept-tro-cung-ngoc.md` (phiếu ý tưởng `docs/y_tuong/2026-11-23-tro-choi-cung-ngoc.md`).
  Mỗi trò là **màn 2D phủ lên cảnh**; cảnh 3D chỉ là chỗ vào trò. Bộ 4 ảnh "chỗ chơi 3D" làm trước đó đã bỏ theo phiếu.
- Ảnh (ngang 844 × 390, lưu 1688 × 781): `design/screens/TroCungNgoc-{cau-ca,dua-ca-ve-hang,mo-ngoc-trai,xau-chuoi-ngoc,chon-man}-ngang.png`.
  Google Gemini (web, Claude Desktop lái trên Chrome của người dùng), mỗi màn 1 bản, tham chiếu `concept/cung-ngoc-day-bien/toan-canh.png` +
  `icons/nguon/cg-dan.png`. Người dùng chốt cả 5; **T1 Câu cá dùng bản ngang** (bản dọc `cau-ca-doc` bỏ).
- Chung mọi màn: nền đáy biển minh hoạ 2D (mặt nước gợn trên cùng, tia nắng xiên, cát, san hô, rong); **ô đề** viền mây son–kem giữa-trên (trống —
  chữ do code); **mạng** 3 biểu tượng trên-trái (lưỡi câu T1, vỏ sò ngọc T2–T4; mạng mất = xám); **ô điểm** tròn kem viền mây + **nút đóng son ×**
  trên-phải. Không chữ (R-HUD-4).
- T1 `cau-ca`: cần câu + phao bong bóng góc phải trên, 3 cá chép béo bơi ngang mang ô chữ trống trên thân, cá sai không ô chữ hoảng hốt bơi đi.
  T2 `dua-ca-ve-hang`: 3 hang đá ở đáy, biển gỗ trên cửa vẽ **hình** (bong bóng / sò / sao biển) + ô chữ trống dưới cửa; cá mang ô chữ ở giữa, đường
  chấm + bàn tay gợi ý kéo. T3 `mo-ngoc-trai`: nút loa son giữa-trên, 3 trai mở hình cung, vòng sáng thu nhỏ quanh trai giữa, chuỗi 5 hạt (2 đã có)
  dưới đáy — **ngọc trong ảnh chưa có ô chữ: code thêm ô chữ trống trên ngọc** như phiếu. T4 `xau-chuoi-ngoc`: dây ngang 5 chỗ (2 đã xâu), án xà cừ
  với 5 ngọc mang ô chữ trống để kéo; ô đề chính là ô nghĩa Việt. `chon-man`: 20 nút vỏ sò số 1–20 nối dây thừng kiểu rắn (4 hàng × 5), 3 sao trên
  mỗi nút, nút chưa mở xám + khoá, Tiểu Mặc chibi đứng cạnh nút đang chơi, phân trang ‹ 1 2 3 › đáy giữa — **bỏ ô đề trống ở đỉnh khi dựng**
  (chỗ đó để tên trò / trang nếu cần).
- Sao Gemini ở góc phải dưới mỗi ảnh giữ nguyên (ảnh mẫu, không vá — dựng bằng sprite / code, không cắt góc đó).
- Bước kế: `/lead` / `/ui-apply` dựng màn chơi theo kế hoạch V-262 (tách sprite từ ảnh khi dựng — memory "giao diện bám mẫu").

## 2026-11-24.1 — Khoá Bộ thủ + cột chọn khoá Bộ thủ · HSK 1…6 · HSK 7–9 (màn lớp học + bảng đen, V-261 B5)

- Loại: giao diện · chuỗi · luồng/luật (đề xuất). Phiếu `docs/phieu_thiet_ke/2026-11-23-lop-hoc-bo-thu.md` (kế hoạch `docs/tasks/2026-11-23-hoc-theo-vung.md`
  phần B5). 16 artboard `LopBoThu-*` trên canvas (10 dọc, 6 ngang), dựng trên `LopHoc-*` / `BuoiGiang-*` — chỉ vẽ phần khác.
- Cột chọn khoá **8 ô**: Bộ thủ (ngọc riêng) · HSK 1…6 · **HSK 7–9 gộp một ô** (chuẩn HSK 3.0); ô thấp 66 / 69 để vừa không cuộn. Không còn nhãn "Khoá".
- Khoá Bộ thủ: chọn khoá / đăng ký, lộ trình **36 buổi lưới 6 × 6** (ô ghi bộ tiêu biểu), thẻ "Buổi kế" chip bộ thủ, bảng đen giảng (gốc + biến thể +
  Hán Việt + tên gọi Trung + số nét + 3 chữ ví dụ tô vàng phần bộ), câu hỏi xen / sai / hết buổi, kiểm tra "河 có bộ nào?", kết quả đạt, chứng chỉ
  "Bộ thủ · Nhập môn". Băng tiêu đề trang Bộ thủ màu ngọc.
- Hàng ô thưởng (HSK + Bộ thủ): ô thứ ba mới **"Treo ở Nhà của ta"** thay "Mở HSK n+1". Nút "Thi vượt cấp" đổi tên "Thi ngay" (như R-LOP-2 đã sửa).
- **Đề xuất đổi luật** (phiên code hỏi người dùng rồi sửa sổ): R-LOP-2 — cột tab 8 ô "Bộ thủ · HSK 1…6 · HSK 7–9" (khoá Bộ thủ, HSK 7–9 một khoá) thay
  "cột tab HSK 1…6"; R-LOP-3 — lộ trình Bộ thủ lưới 36 ô (6 × 6), chip bộ thủ trong thẻ "Buổi kế"; R-LOP-5 — khoá Bộ thủ cấp "Chứng chỉ Bộ thủ", hàng ô
  thưởng có ô "Treo ở Nhà của ta" (đồ treo gian trong — đã có ở (c)); R-TU-2 — 5 dạng câu bộ thủ (kế hoạch B2).
- Đặc tả `design/docs/screen_specs.md` mục "Khoá Bộ thủ + cột chọn khoá"; thành phần `design/docs/components.md`; chuỗi (42) `courseBoThu*`,
  `boardBoThu*`, `lectureBoThu*`… trong `design/l10n/vi.arb`; ảnh `design/screens/LopBoThu-*.png` (16); nguồn `design/source/LopBoThu-*.dc.html`.
- Bước kế: phiên code `/ui-apply` (kế hoạch B5).

## 2026-11-23.3 — hoàn nguyên Học Đường (V-259)

- Loại: cảnh 3D (bố cục) · luồng/luật · Người dùng 2026-11-23: "hãy cho học đường quay trở lại ở chỗ tổ sư đường như cũ" → hoàn nguyên hẳn.
- `scene.json` về đúng bản trước V-255: nhà `hoc-duong` lại ở (0; −68,5) trên núi sau Truyền Tống Đài (model `giang-duong`, đi thẳng vào lớp,
  Mặc Ông `su-phu` (−2,4; −63,7)), khu "Học Đường" ở chỗ cũ. Bỏ Tổ Sư Đường (`porch`, cửa đóng, vòng sáng, cảnh riêng `to-su-duong.json` — xoá).
- Bãi cỏ cạnh Thiên Bậc (−11; −27,5) trống lại: bỏ nhà sân trong, bục, chậu sen / mai; lan can z −17 liền lại; lối + biển "Vườn Bia" như cũ.
- Thay 2026-11-22.38 (Học Đường mới) và 2026-11-23.1 (Tổ Sư Đường). Ảnh `docs/tasks/anh/V259-{hoc-duong,bai-co}.png`. Luật: R-VUNG-1, R-LOP-1,
  R-VA-1/2/3, R-HANH-2/4/6/7, R-BANDO-2 về nội dung trước V-255.
## 2026-11-23.4 — Đệm ngồi (bồ đoàn) quanh bục đàn tranh Quảng Trường (V-260)

- Loại: cảnh 3D (đặc tả, **bố cục**) · Người dùng 2026-11-23: "cầm thư nên đệm xung quanh" (bục đàn đứng trơ trọi trên nền gạch đá).
- `scene.json` thêm `seats` (kiểu `dem`, ngồi được bằng nút "Ngồi" R-NGOI-1): 7 đệm vòng cung trước + hai bên bục (8,5; 14,3), cách mép bục khoảng 1,9–2,0 m, quay mặt vào nhạc công: (8,5; 11) 0° · (6,3; 11,4) 35° · (10,7; 11,4) 325° · (4,9; 13,4) 75° · (12,1; 13,4) 285° · (5; 15,6) 110° · (12; 15,6) 250°. Không đè lối chính (trục x=0 rộng 8) / NPC / vật khác.
- `scene:check`: không có lỗi. Không cần code. Ảnh: `docs/tasks/anh/V260-dem-buc-dan.png`.
- Luật: R-NGOI-1 thêm ví dụ chỗ ngồi Quảng Trường (chưa đồng bộ online).

## 2026-11-23.2 — 12 con giáp vẽ lại theo nét Sơn Hải Kinh, giữ màu đèn hổ phách (V-20261123-256, thay hình của 2026-11-23.1)

- Loại: giao diện (hình minh hoạ / sprite) · Phiếu `docs/phieu_thiet_ke/2026-11-23-hinh-con-giap.md`. Người dùng chưa ưng hình 2026-11-23.1, muốn "mang màu sắc
  cổ như Sơn Hải Kinh" rồi nói rõ: "không phải là màu mà là **cách vẽ**" → giữ màu đèn hổ phách (lõi vàng trắng, nét cam vàng, quầng sáng trên nền đen),
  đổi **nét vẽ** theo tranh khắc gỗ Sơn Hải Kinh: nét bút lông / khắc gỗ to nhỏ, xoáy mây trên thân, bờm / đuôi như lửa, khớp xoắn ốc, dáng sải bước
  nghiêng như tranh cuộn / gương đồng cổ. Hai bản: **A sát cổ (chọn)** · B cùng nét nhưng đầu to chân ngắn. Thứ tự Việt Nam: Tý chuột … Mão **mèo** … Hợi lợn.
- Ghi đè cùng tệp của 2026-11-23.1: `design/icons/nguon/cg-*.png` (512, alpha = độ sáng), `design/icons/xuat/cg-*.webp` + `@256`,
  `design/icons/con-giap/<ma>.png`, `design/icons/hinh.json` nhóm `con-giap` (mô tả cập nhật). Lọc mẩu nét lạc ô (đuôi rồng sang ô rắn), xoá sao Gemini.
- Sprite: dùng hoà trộn cộng (additive). Không đổi luật.

## 2026-11-23.1 — Hình 12 con giáp trên đỉnh nhật quỹ — biểu tượng nét sáng hổ phách (V-20261123-256)

- Loại: giao diện (hình minh hoạ / sprite) · Phiếu `docs/phieu_thiet_ke/2026-11-23-hinh-con-giap.md`. Ảnh Gemini (Claude Desktop trên trình duyệt),
  một lưới 4 × 3, 12 con giáp **Việt Nam** đúng thứ tự Tý → Hợi (Sửu = trâu, Mão = **mèo**, Hợi = lợn).
- Ba lượt: (1) huy hiệu đất sét màu theo phiếu — người dùng: "muốn kiểu cổ và màu giống như đèn led màu của cách hiển thị giờ hiện tại" (số giờ khắc
  sáng trên bệ, `concept/gio-nhat-quy/b-khac-be.png`); (2) huy hiệu đá khắc phát sáng — người dùng: "không muốn nền hình xu đá mà chỉ là biểu tượng";
  (3) **chốt**: chỉ nét vẽ con vật dễ thương bằng ánh sáng hổ phách (lõi vàng trắng, nét cam vàng, quầng sáng), không nền, không chữ.
- Tách nền đen theo độ sáng → PNG alpha (alpha = độ sáng, màu bỏ nhân trước) — hợp **hoà trộn cộng** (additive) cho sprite phát sáng trên trời
  ngày / đêm. Tệp: `design/icons/nguon/cg-*.png` (512, vật 84 %) + `design/icons/xuat/cg-*.webp` (160) và `cg-*@256.webp`; bản đặt tên theo giờ
  `design/icons/con-giap/<ty|suu|dan|mao|thin|ty-ran|ngo|mui|than|dau|tuat|hoi>.png`; `design/icons/hinh.json` nhóm `con-giap` (12 dòng).
- Khác phiếu: bỏ "huy hiệu tròn viền kem" (người dùng). Không đổi luật.
- Bước kế: phiên code — sprite con giáp lơ lửng trên đỉnh nhật quỹ theo giờ (V-256).

## 2026-11-22.38 — Học Đường dời ra bãi cỏ cạnh Thiên Bậc, cổng quay về Quảng Trường (cảnh 3D — bố cục, V-255 làm lại)

- Loại: cảnh 3D — **bố cục**. Phiên VS Code làm thay vai thiết kế (`/canh`); người dùng sửa 2026-11-23 ("nó phải ngược với hướng hiện tại và nằm ở
  vùng đất trống cạnh cầu thang") — chỗ 2 trong phiếu `docs/phieu_thiet_ke/2026-11-22-concept-hoc-duong-moi.md`, người dùng đã xác nhận chỗ.
- `buildings.hoc-duong`: (−11; −4,3) `rotY` 180 → **(−11; −27,5) `rotY` 0** (cửa gian giảng + cổng sân trong nhìn +z về Quảng Trường); `court.d` 4,4 → **3,5**
  (sân nông cho vừa bãi; gian giảng giữ 8,5 × 8,6 — **vẫn 3 hàng án**) → cả khu x −16,25 … −5,75, z −32,8 … −18,7; dải trước cổng 1,7 m tới lan can.
- `terrain.plateaus`: thêm bục **y 0** (−17; −33,2)…(−5,5; −18) blend 2 (đất vốn ≈ phẳng 0…0,3 — bục giữ phẳng) + sân lát (−16,25; −22,2)…(−5,75; −18)
  (sân trong + dải trước cổng). Không cần bậc: bãi cùng mặt Quảng Trường. Lưng gian giảng tựa chân dốc bục Truyền Tống Đài (z −35, có lan can).
- `fences`: lan can bắc (−16,6; −17)→(−6,1; −17) tách hai đoạn, **khe x −12,6 … −9,4** trước cổng.
- `paths`: bỏ lối đá chéo (−5; −21,5)→(−20; −35,6) (cắt ngang khu, không còn chỗ vòng — tường Tàng Thư Các x −17 / vai Thiên Bậc). `props`: bỏ biển gỗ
  "Vườn Bia" (−14,5; −27,5); biển "Thư viện" ở khe lan can tây (−19; −9,4) → **"Thư viện · Vườn Bia"** (Vườn Bia vào qua cổng trăng sau Tàng Thư Các).
- Chậu sen (−13,9; −10,7) → (−13,85; −20,9), mai bồn (−8,1; −10,7) → (−8,15; −20,9) — hai bên bậc trong sân. `npcs.su-phu` (−8,6; −9,1) `rotY` 180 →
  **(−13,4; −22,7) `rotY` 0** (hiên gian giảng). Không chắn Thiên Bậc / Trận sư (−8,2; −35,7 trên đài).
- **Trả góc Quảng Trường như trước V-255**: tùng bồn (−15; −15,6) → **(−12,5; −12,5)**; `npcs.go-mo.route` làn tây x −3,5 → **x −8** (`scene/npcDraft.ts` cùng
  số; `check-scene --thu-npc` hợp lệ, 176,3 m / 160 s). `site.areas` "Học Đường" → (−16,5; −33)…(−5,75; −18) (vẫn trước "Thiên Bậc").
- Luật chạm: R-LOP-1, R-VA-1 (khe lan can bắc), R-VA-3, R-VUNG-1, R-BANDO-2 (đã sửa sổ — chờ đồng bộ online). `scene:check`: không có lỗi.
- Draw call / tam giác (Canvas 3D, swiftshader) trước → sau: góc chơi Quảng Trường nhìn về Học Đường 83 → 83 · 191k → 191k; trên cao gần khu 77 → 76 ·
  162k → 162k; cả cảnh trên xuống 167 → 166 (vượt 150 từ trước); trong lớp 80 → 65 · 175k → 139k (lớp không còn nhìn ra Quảng Trường). Không thêm mesh.
- Cần code: không (chỉ đặc tả + chữ chỉ đường `zones/dialogs.ts`).
- Ảnh (ghi đè): `design/screens/HocDuongMoi-ngoai.png` (đứng trong Quảng Trường thấy mặt tiền qua lan can), `HocDuongMoi-tren.png`, `HocDuongMoi-trong.png`.
## 2026-11-23.1 — Tổ Sư Đường vào qua vòng sáng: cửa đóng + hiên nới + cảnh riêng gian thờ (cảnh 3D — bố cục, V-257)

- Loại: cảnh 3D — **bố cục** · luồng/luật. Phiên VS Code làm thay `/canh` theo kế hoạch đã duyệt `docs/tasks/2026-11-23-to-su-duong-vong-sang.md`
  (người dùng 2026-11-23: "không vào bên trong như hiện tại mà vào qua 1 vòng sáng"; Q1 vòng **trên hiên sát cửa**, nới nền hiên; Q2 vòng ra
  sát cửa, không chữ, nút "Ra ngoài"). Không cần ảnh concept mới (nội thất có sẵn `concept/hoc-duong-moi/to-su-trong.png`).
- `scene.json` nhà `to-su-duong`: thêm `closed: true` (cửa gian giữa đóng, không nội thất, mái không mờ; model `giang-duong` giữ) và **trường mới
  `porch: 2`** (nền trước nới 2 m: mép nền z −63 → −61, bậc thềm dời theo, chân bậc z −58,75; hiên ≈ 1,4 → 3,3 m). Cổng mới cuối `portals`:
  `to-su-duong` vòng cỡ chung tâm (0; −62,2) trên hiên ngay đầu bậc, nhãn "Tổ Sư Đường" (chữ nổi), `via: "nut"` → nút "Vào Tổ Sư Đường";
  về đứng (0; −61,1) nhìn nam.
- File mới `design/scene/to-su-duong.json`: cảnh gian thờ (mã `to-su-duong`, `site.name` "Khởi Nguyên Trấn", `loadName` "Tổ Sư Đường", một khu
  "Tổ Sư Đường"), một nhà `kind: "to-su-duong"` ở (0; 0) 17 × 9 không model (vỏ khối, không mái / mặt trước — khung phòng), nền tối ấm
  `interior.backdrop` như `nha-ta-trong`, camera khung khoá; `player.start` (0; 1,9) nhìn bàn thờ; cổng ra vòng nhỏ `ring` 0,75 tâm (0; 3)
  sát cửa, `marker: false`, nhãn "Ra ngoài".
- Luật: R-HANH-4 (cặp cổng mới, câu Tổ Sư Đường), R-HANH-6/7 (ví dụ trong Tổ Sư Đường), R-VA-3 (Tổ Sư Đường không vào được ở trấn), R-BANDO-2
  (dấu cổng trấn + bản đồ cảnh trong), R-LOP-1. Sân trước Tổ Sư Đường hẹp lại: trước chân bậc còn ≈ 1,75 m tới lan can sân (đi qua được).
- `scene:check`: không lỗi (11 cặp cổng). Hiệu năng (Canvas 3D): trấn đứng trước hiên 42 draw call · 95,8k tam giác (nội thất thờ không còn dựng ở
  trấn); cảnh trong 36 draw call · 18,4k tam giác.
- Ảnh: `design/screens/ToSuDuong-vong-hien.png` (vòng trên hiên), `design/screens/ToSuDuong-trong.png` (gian thờ, vòng "Ra ngoài").
- Code (cùng việc V-257): `porch` / cửa đóng ở `kien_truc/dien.ts` + `hoc_duong.ts` `hallShell`, `to_su_duong.ts`, `world.ts` (model cho nhà kín,
  vòng sáng đặt trên nền nhà), `placeNames.ts` (`INNER_SCENES`, `parentPlace`), `portals.ts`, `main.ts`.

## 2026-11-22.37 — Màn Chọn đệ tử Nam / Nữ (lần đầu vào game) — dựng theo ảnh mẫu A (V-251)

- Loại: giao diện · chuỗi · Phiếu `docs/phieu_thiet_ke/2026-11-22-chon-gioi-tinh.md`. Màn mới (toàn màn, trước khi vào cảnh), 7 artboard
  `ChonDeTu-{doc,chon-doc,xac-nhan-doc,vao-doc,ngang,chon-ngang,xac-nhan-ngang}` trên canvas.
- Bản đầu (giấy + CSS phẳng) người dùng loại: "tẻ nhạt, cảm giác do AI tạo, không chuyên nghiệp như game" → 3 ảnh mẫu Gemini (tham chiếu phong cách
  UI `concept/kho-cua-hang-nong-trai/kho.png`, ảnh 4 góc nam / nữ, nền Học Đường mới): **A bệ đá trước cổng học xá** (chọn) · B tranh cuộn treo ·
  C vòng ngọc trên bệ mây → `design/concept/chon-de-tu/mau-a.png`, `mau-b.jpg`, `mau-c.jpg`. Từ mẫu A, Gemini tách nền sạch dọc / ngang + bảng 9 món
  đồ hoạ trên nền hồng → cắt nền trong suốt → `design/icons/chon-de-tu/` (nền, biển tiêu đề, thẻ thường / chọn, bệ đá / bệ ngọc, nhãn, nút ngọc /
  mờ, huy hiệu tích) + nhân vật thật cắt nền từ `models/anh/nhan-vat{,-nu}-truoc.png`. Chữ do code (tiếng Việt, R-HUD-4).
- Hình nhân vật là **ảnh tĩnh** (trả lời câu hỏi phiếu: không nạp 2 model 3D lúc mở app lần đầu).
- Đặc tả `design/docs/screen_specs.md` mục "Chọn đệ tử Nam / Nữ"; chuỗi `chonDeTu*` (13) trong `design/l10n/vi.arb`; ảnh `design/screens/ChonDeTu-*.png`;
  nguồn `design/source/ChonDeTu-*.dc.html`. Luật R-NV-1/2/3 (không đổi), R-HUD-4, R-MAN-1. Không có nút đóng / bỏ qua (mẫu A vẽ nút X — bỏ theo R-NV-1).
- Bước kế: phiên code `/ui-apply` (kế hoạch `docs/tasks/2026-11-22-gioi-tinh.md` phần C, nhiệm vụ 8–9) — chép `design/icons/chon-de-tu/` vào web.

## 2026-11-22.36 — Model Tripo hai NPC cửa hàng: chưởng quỹ Tạp hoá + Tô đại nương Tiệm May (V-252)

- Loại: dữ liệu (model 3D) + dáng NPC · Ảnh 4 góc mục 2026-11-22.34, concept 2026-11-22.33. Người dùng chạy Tripo (H3.1, Multiview, Triangle 16000,
  2K, Rig Mixamo); phiên code `tripo.sh` → `model:clean --khong-sang`.
- `design/models/chuong-quy.glb` (Phúc đại thúc, từ `C:/ai3d/tripo/chuong-quy-lowpoly.glb`): 15 403 tam giác, texture 1024, 291 KB.
  `design/models/tho-may.glb` (Tô đại nương — **ánh xạ tên**: file Tripo / ảnh `to-dai-nuong` → mã NPC `tho-may`, code nạp theo mã): 14 942 tam giác, 297 KB.
- Không xoá mắt sau lưng: Tripo không chiếu mắt ra lưng hai model này; bước `--xoa-mat-sau` lại để đốm sáng trên tóc sau gáy Tô đại nương → dùng bản gốc.
- Mắt (R-MAT-1): Tô đại nương chớp (`mat.json`); chưởng quỹ mắt vẽ sẵn nhắm cười (^^) → `MAT_CHINH` tắt chớp như sư phụ / Lão Canh.
- Dáng (R-NPC-1 ngoại lệ mới): NPC cầm đồ (`NPC_GIU_TAY` trong `web/src/player/npc.ts`) giữ nguyên tay như model — hạ tay kiểu chữ A làm bàn tính méo
  (đồ bám xương bàn tay). Thân vẫn thở / nhìn / gật (R-NPC-10).
- Khối dự phòng `tho-may` (thiếu model) đổi màu theo dáng mới: áo hồng san hô `#e27d72`, viền ngà `#efe3cc` (cũ: tím mận / kem).
- Ảnh: `design/screens/Model-chuong-quy-so-thiet-ke.png`, `Model-tho-may-so-thiet-ke.png` (4 góc model cạnh ảnh thiết kế),
  `Model-chuong-quy-trong-canh.png`, `Model-tho-may-trong-canh.png` (Canvas 3D, sau quầy). Còn thiếu: ảnh cận mặt khung thoại (R-NPC-2) cho hai NPC.
## 2026-11-22.37 — Model nhân vật chính nữ `nhan-vat-nu.glb` (Tripo) + soát nón lá trên búi nữ (V-251)

- Loại: model (dữ liệu) · Kế hoạch `docs/tasks/2026-11-22-gioi-tinh.md` nhiệm vụ 11–12. Ảnh vào: mục 2026-11-22.31.
- Tripo (người dùng chạy, Rig Mixamo) → `tripo.sh nhan-vat-nu --dat` → `design/models/nhan-vat-nu.glb`: **15 104 tam giác · 53 xương · 275 KB**
  (nam 15 970 · 263 KB), một vật liệu không-sáng, ảnh màu 1024. Không có mắt chiếu ra lưng (không cần `--xoa-mat-sau`). Mắt chớp: mục `nhan-vat-nu`
  trong `design/models/mat.json` (elip ôm đúng hai mắt).
- Vùng xương (`model:tach --soat-vung`): Tay 3 091 · Thân 5 782 · Đầu 3 708 · Chân 2 523; mức Chân 0,091. Khung Đầu nữ (cổ 0,585 → đỉnh búi 0,98, ngang
  0,314) gần trùng nam (0,582 → 0,98, 0,313) → **`GAN_CUNG` dùng chung**, không cần bản nữ: nón lá trùm hết búi + trâm ở 4 góc, đi / chạy theo đầu.
- Ảnh: `design/screens/Model-nhan-vat-nu-so-thiet-ke.png` (hàng trên ảnh thiết kế, dưới model tư thế gốc), `TrangPhuc-nu-non-la-4goc.png` (Canvas 3D
  `?dang=trang-phuc&gioi=nu&mac=non-la`), `TrangPhuc-nu-non-la-trong-game.png` (`?gioi=nu`).
- Nhân vật nữ mặc người nhập môn (R-TP-6 / Q3): món lưới (áo giao lĩnh…) chưa có bản nữ → ẩn; đồ lưới bản nữ = nhiệm vụ 13 (chưa làm).
## 2026-11-22.36 — Model 8 món trang phục (bộ Thư sinh · Nông gia · Du xuân) mặc lên nhân vật (V-240 nhiệm vụ 18)

- Loại: dữ liệu (model) · Ảnh nguồn `design/models/anh/<món>-*.png` (mục 2026-11-22.30), Tripo của người dùng `C:/ai3d/tripo/<món>-lowpoly.glb`.
- Món lưới (`model-tach.mjs`): `do/ao-vai-tho.glb` (Thân + Tay + quần nâu, `--chan-y 0.085`, 7 300 tg, 143 KB) · `do/giay-vai-den.glb` (2 487 tg, 88 KB) ·
  `do/giay-co.glb` (`--chan-y 0.08`, 2 500 tg, 96 KB). Món cứng (`--cung`): `do/khan-vuong.glb` (1 424 tg, 48 KB) · `do/tui-sach.glb` (1 425, 83 KB) ·
  `do/tram-hoa-dao.glb` (896, 69 KB) · `do/khan-lua.glb` (1 424, 50 KB) · `do/quat-tron.glb` (1 424, 68 KB). Ảnh màu ≤ 512², không-sáng, meshopt.
- Chỗ gắn vật cứng: `GAN_CUNG` (`web/src/player/trangPhucRig.ts`) — khăn vuông / trâm → `Head`, khăn lụa → `Spine2`, quạt → `RightHand`, túi → `Hips` (hông trái lệch sau).
- Soát Canvas 3D `?dang=trang-phuc`: `design/screens/TrangPhuc-{bo-truoc,bo-sau,bo-di,bo-chao,giay-co,tui-sach,du-xuan,khan-vuong}.png` (trái gốc, rồi Thư sinh · Nông gia · Du xuân).
- Giấy phép: `design/models/LICENSES.md` (8 dòng `do/…`).
## 2026-11-22.36 — Học Đường mới ở góc Quảng Trường + Tổ Sư Đường (cảnh 3D — bố cục, V-255)

- Loại: cảnh 3D — **bố cục**. Phiên VS Code làm thay vai thiết kế (`/canh`, kế hoạch `docs/tasks/2026-11-22-hoc-duong-moi.md` người dùng đã duyệt;
  concept 2026-11-22.35 `design/concept/hoc-duong-moi/` — ảnh chỉ quyết dáng, cổng quay về lan can bắc Quảng Trường).
- `buildings`: nhà cũ (0; −68,5) `hoc-duong` → **`to-su-duong`** kind `to-su-duong`, title "Tổ Sư Đường" (giữ cỡ, model `giang-duong`); thêm **`hoc-duong`**
  (−11; −4,3) gian giảng 8,5 × 8,6 (3 gian — cửa gian giữa đúng tâm), `rotY` 180 (cửa nhìn −z ra sân), trường mới **`court`** `{ d 4,4 · wallH 2,2 ·
  corridor 1,4 · gate 2,4 }` (sân trong: tường vôi mái ngói, cổng mái cong + hoành phi "Học Đường", hai hành lang) → cả khu x −16,25 … −5,75,
  z −14,1 … +1; sân trước cổng 2,9 m tới lan can z −17.
- `npcs.su-phu` (−2,4; −63,7) → **(−8,6; −9,1)** hiên gian giảng, `rotY` 0 → 180. `npcs.go-mo.route` làn tây (−8; 10) → (−8; −8) → **x −3,5**
  (`scene/npcDraft.ts` cùng số; `check-scene --thu-npc` hợp lệ).
- `trees.yard`: tùng bồn (−12,5; −12,5) → **(−15; −15,6)** sân trước; thêm **mai** bồn (−8,1; −10,7) trong sân. `props`: thêm **chậu sen** (−13,9; −10,7).
- `site.areas`: khu cũ "Học Đường" (−26,5; −75)…(26,5; −55) → **"Tổ Sư Đường"**; thêm **"Học Đường"** (−16,5; −14,1)…(−5,5; 1) trước "Quảng Trường"
  (14 khu).
- Luật chạm: R-LOP-1, R-VA-3, R-VA-2, R-VUNG-1, R-HANH-2, R-BANDO-2 (đã sửa sổ — chờ đồng bộ online). `scene:check`: không có lỗi.
- Draw call / tam giác (Canvas 3D, GPU máy tính) trước → sau: góc chơi Quảng Trường 83 → 92 · 147k → 166k; trên cao góc tây nam 85 → 95 · 149k → 183k
  (phần lớn tam giác thêm là Mặc Ông model đứng trong Quảng Trường); trong lớp 76 → 80; trong Tổ Sư Đường 29 → 30 · 110k → 97k.
- Cần code: đã làm cùng việc (kind `to-su-duong`, `BuildingSpec.court`, `kien_truc/san_trong.ts`, `kien_truc/to_su_duong.ts`).
- Ảnh: `design/screens/HocDuongMoi-ngoai.png`, `HocDuongMoi-tren.png`, `HocDuongMoi-trong.png`, `ToSuDuong-trong.png`.

## 2026-11-22.35 — Concept Học Đường mới (góc Quảng Trường) + Tổ Sư Đường bên trong (V-255)

- Loại: concept kiến trúc · Phiếu `docs/phieu_thiet_ke/2026-11-22-concept-hoc-duong-moi.md`. Ảnh Gemini (Claude Desktop trên trình duyệt; tham chiếu phong cách
  `design/concept/gia-vien-moi/san-nha.png`, hoành phi `design/concept/bien-ten/a-hoanh-phi.png`, bối cảnh `design/screens/HocDuongMoi-cho-dat.png` — nhãn tên
  người chơi trong ảnh đã che trước khi gửi).
- Chỗ: **1** (góc tây nam Quảng Trường, ≈ 11 × 9 m, cửa quay về lan can, nhìn sang Truyền Tống Đài + Tổ Sư Đường) — đã chốt trong phiếu.
- **Chọn A — thư viện sân trong**: tường vôi thấp mái ngói xám bao góc quảng trường, cổng nhỏ mái cong + hai cột đỏ + hoành phi trống, sân lát đá có giếng /
  chậu sen + cây mai nở, gian giảng 3 gian cuối sân (mái chồng diêm xám, cột đỏ, cửa bức bàn mở), hai hành lang hai bên treo cuộn trống. Trong lớp: ba hàng bàn
  thấp đệm đỏ, bục giảng + Mặc Ông cạnh bảng đen khung gỗ, kệ cuộn / sách hai vách, cửa sau nhìn ra sân mai. **Lưu ý dựng cảnh**: ảnh Gemini đặt cổng quay
  ra phía camera, chưa đúng "cửa quay về lan can" của chỗ 1 — khi dựng (`/canh`) giữ hướng cửa theo phiếu, ảnh chỉ quyết dáng.
- **Tổ Sư Đường bên trong** (nhà cũ `hoc-duong`, ngoài giữ nguyên): bàn thờ sơn đỏ dài, lư đồng khói nhang, đôi nến đỏ, đĩa đào / bánh, hàng bài vị gỗ trống;
  tượng tổ sư ngồi trên bục (ông đồ áo rộng mũ nho, màu trầm, không thếp vàng); hoành phi + câu đối trống; rèm lụa vàng buộc gọn; đôi đèn đá; vách đá rêu sau
  lưng; bồ đoàn trước bàn thờ.
- Tệp `design/concept/hoc-duong-moi/a-ngoai.png`, `a-trong.png`, `to-su-trong.png` (chốt) + `b-ngoai.png`, `c-ngoai.png` (phương án không chọn, tham khảo).
  Chữ trên biển do code viết tiếng Việt (R-HUD-4) — mọi biển trong ảnh để trống.
- Bước kế (phiên code / `/canh`): `buildings` thêm Học Đường mới ở chỗ 1 (dời tùng bồn (−12,5; −12,5), tuyến Lão Canh), `title` nhà cũ → "Tổ Sư Đường",
  dời `su-phu` + phòng học sang nhà mới; model `.glb` (nếu làm) qua `/tai-nguyen` với ảnh 4 góc riêng.

## 2026-11-22.34 — Ảnh 4 góc hai NPC cửa hàng cho Tripo: chưởng quỹ Tạp hoá + Tô đại nương (V-252)

- Loại: ảnh 4 góc model (dữ liệu) · Phiếu `docs/phieu_thiet_ke/2026-11-22-anh-4-goc-npc-cua-hang.md` (từ concept 2026-11-22.33). Ảnh Gemini (Claude Desktop
  trên trình duyệt, mỗi góc một chat; khung / cỡ theo `thu-thu-*.png`).
- Tệp `design/models/anh/chuong-quy-{truoc,trai,sau,phai}.png`, `to-dai-nuong-{truoc,trai,sau,phai}.png` + `-so-co.png` mỗi NPC (đứng cạnh đệ tử, chỉ để
  duyệt tỉ lệ). `gemini-anh.sh chot`, vuông 1024, nền #DDDDDD. `-trai` = bên trái của chính nhân vật (mặt chỉ sang TRÁI ảnh), `-phai` ảnh riêng.
- Tô đại nương: dải nơ lụa ở ảnh sau buông xuống gáy dài hơn bản concept — người dùng chấp nhận.
- Bước kế (người dùng): Tripo — Left ← `-trai`, Right ← `-phai`, H3.1 Best, Triangle 16000, 2K, PBR tắt, Rig Humanoid Mixamo → `C:/ai3d/tripo/<npc>-lowpoly.glb`
  → báo phiên VS Code (`tripo.sh`, `model:clean --ten <npc>`). Đồ cầm tay (bàn tính, kéo) dễ dính tay khi rig.

## 2026-11-22.33 — Concept hai NPC cửa hàng: Tô đại nương (Tiệm May, vẽ lại) + chưởng quỹ Tạp hoá (V-252)

- Loại: concept nhân vật · Phiếu `docs/phieu_thiet_ke/2026-11-22-concept-npc-cua-hang.md`. Ảnh Gemini (Claude Desktop trên trình duyệt; tham chiếu
  `design/models/anh/nhan-vat-truoc.png` + `thu-thu-truoc.png` cho tỉ lệ người lớn ≈ 1,1 lần đệ tử).
- **Chưởng quỹ Tạp hoá** (Phúc đại thúc, mục .32) — chọn **A**: mũ vải vuông chàm, áo dài giao lĩnh nâu đậm viền be, đai nâu sáng, ria mép ngắn, hai tay
  bưng bàn tính gỗ ngang trước bụng (bàn tính chỉ hạt, không chữ). Tệp `design/concept/npc-cua-hang/chuong-quy/chot.png` (bản to), `luoi-3.png` (A · B · C).
- **Tô đại nương** — lưới đầu (bà trung niên 45–50) người dùng không chọn: muốn **trẻ hơn, đẹp hơn, sành điệu hơn** → lưới mới ~30–35 tuổi, chọn **B**:
  áo khoác dài (bối tử) hồng san hô viền ngà ngoài áo trong trắng, váy dài xám bồ câu, búi cao buộc nơ lụa san hô ngắn + trâm ngọc trai, trang điểm nhẹ;
  tay phải cầm kéo bạc tách thân, tay trái chống hông. Thay dáng áo tím mận cũ trong `design/concept/tiem-may/trong-tiem.png` (ảnh nội thất giữ nguyên,
  chỉ là ý cảnh). Tệp `design/concept/npc-cua-hang/to-dai-nuong/chot.png`, `luoi-3.png`.
- Bước kế: phiếu ảnh 4 góc `truoc` `trai` `sau` `phai` + `so-co` cho từng NPC → `design/models/anh/<npc>-*.png` → Tripo (chưa lập). Lưu ý model: kéo /
  bàn tính cầm tay → Tripo dễ dính tay; nơ lụa đuôi ngắn.

## 2026-11-22.31 — Nhân vật chính nữ (nữ đệ tử nhập môn): concept + ảnh 4 góc cho Tripo (V-251)

- Loại: concept + ảnh 4 góc model (dữ liệu) · Phiếu `docs/phieu_thiet_ke/2026-11-22-concept-nhan-vat-nu.md` (kế hoạch `docs/tasks/2026-11-22-gioi-tinh.md` phần D).
  Ảnh Gemini (Claude Desktop làm trên trình duyệt; tham chiếu `design/models/anh/nhan-vat-truoc.png` và các góc nam tương ứng).
- **Dáng chốt** (người dùng chọn ô 3 lưới `kieu-4`): **cùng cỡ nam** (cao ≈ 2,1 m, `GLB_HEIGHT` giữ nguyên), **tóc búi gọn** — một búi tròn cao như nam,
  trâm vàng nhỏ có hoa đào hồng, hai lọn tóc mai ngắn tới cằm; đồng phục nhập môn như nam (áo giao lĩnh xanh nhạt viền chàm, vạt chấm gót, thắt lưng chàm,
  ngọc bội xanh lục, giày chàm đế trắng); mặt cùng nét nam, má hồng. Không chọn tóc dài xoã → hết rủi ro tóc dính lưng khi Tripo / rig (ghi chú phiếu).
- Tệp: `design/concept/nhan-vat-nu/chot.png` (bản to), `kieu-4.png` (lưới 2 × 2 để tham khảo) · `design/models/anh/nhan-vat-nu-{truoc,trai,sau,phai}.png`
  (`gemini-anh.sh chot`, vuông 1024, nền #DDDDDD) + `nhan-vat-nu-so-co.png` (đứng cạnh nam, chỉ để duyệt tỉ lệ — không vào Tripo). `-trai` = bên trái của
  chính nhân vật (mặt chỉ sang TRÁI ảnh), `-phai` ảnh riêng (không lật). Góc phải không thấy ngọc bội (thân che) — người dùng chấp nhận.
- Đồ cứng gắn đầu (`GAN_CUNG`: nón lá, trâm hoa đào, khăn vuông) cần đo lại cho búi nữ khi có model (phiên code, nhiệm vụ 12).
- Bước kế (người dùng): Tripo — Multiview Front `nhan-vat-nu-truoc` · Back `-sau` · Left ← `-trai` · Right ← `-phai`, H3.1 Best Quality, Triangle 16000,
  Texture 2K, PBR tắt, Rig Humanoid Mixamo → xuất `C:/ai3d/tripo/nhan-vat-nu-lowpoly.glb` → báo phiên VS Code (`tripo.sh`, `model:clean --ten nhan-vat-nu`).
## 2026-11-22.32 — Tạp hoá: chưởng quỹ Phúc đại thúc sau quầy (V-253)

- Loại: cảnh 3D — **bố cục** (đặt NPC, miễn ảnh concept) · Phiên code làm thay theo `/canh`, người dùng duyệt kế hoạch
  `docs/tasks/2026-11-22-chuong-quy-tap-hoa.md` (2026-11-22).
- `scene.json` `npcs[]` thêm `{ id: "chuong-quy", x: −12,8, z: 30, rotY: 90 }` — sau quầy Tạp hoá (`tap-hoa` (−11; 30) quay 90°;
  toạ độ nhà (0; −1,8), giữa quầy và kệ), nhìn đông ra cửa. Đứng trước quầy (−11,3; 30) cách 1,5 m → "Nói chuyện"; ở cửa
  (−8; 30) cách 4,8 m → không.
- Luật: R-TIEN-6 (mở Tạp hoá qua chưởng quỹ, bỏ nút "Vào tiệm"), R-NPC-1 (thế khối áo nâu vàng), R-NPC-11 (ngoại lệ chủ tiệm).
  Model chưa có — phiếu concept `2026-11-22-concept-npc-cua-hang.md` (V-252). Hình `vao-tiem` trong `design/icons/` không còn dùng.
- `scene:check`: không lỗi. +2 draw call (khối gộp + đĩa bóng), ẩn từ 35 m.

## 2026-11-22.30 — Trang phục: bộ ảnh 4 góc 8 món còn lại cho Tripo (V-240, nhiệm vụ 17)

- Loại: ảnh 4 góc model (dữ liệu) · Phiếu `docs/phieu_thiet_ke/2026-11-22-anh-4-goc-trang-phuc.md`. Ảnh Gemini (Claude Desktop làm trên trình duyệt,
  mỗi món một chat, 3 tab song song).
- **Món lưới** (Tiểu Mặc đủ người, mỗi góc là bản sửa của `nhan-vat-{truoc,trai,sau,phai}.png` — giữ dáng / tóc / mặt, chỉ đổi món):
  `giay-vai-den` (giày vải đen đế trắng) · `ao-vai-tho` (áo ngắn vải thô khaki + quần ống rộng nâu, dây thừng buộc eo — người dùng chốt kèm quần) ·
  `giay-co` (giày cỏ quai dây; ảnh bên trái vẽ bù vì lượt đầu ra hai ảnh bên phải).
- **Món cứng** (riêng món, không người; gửi kèm hình minh hoạ đã chốt `design/icons/nguon/tp-*.png` để giữ đúng dáng / màu): `khan-vuong` (hai ảnh bên
  vẽ lại cho ngang 90°; ảnh sau = ảnh hai đuôi khăn chính giữa) · `tui-sach` (túi vải chàm buộc dây, theo hình minh hoạ — phiếu tả túi nâu nút gỗ,
  đổi cho khớp hình đã chốt 2026-11-22.29) · `tram-hoa-dao` · `khan-lua` (ảnh sau + hai bên vẽ lại: sau chỉ thấy nút, hai đầu khăn buông về phía trước) ·
  `quat-tron`.
- Tệp `design/models/anh/<mã>-{truoc,trai,sau,phai}.png` (8 × 4 = 32 ảnh, `gemini-anh.sh chot`, vuông 1024). `-trai` = bên trái của chính vật /
  nhân vật (mặt trước chỉ sang TRÁI ảnh), `-phai` ảnh riêng (không lật).
- Bước kế (người dùng): Tripo theo phiếu — lưới: Rig Humanoid Mixamo, Triangle 16000; cứng: không rig, ≤ 8000 mặt; Left ← `-trai`, Right ← `-phai`;
  xuất `C:/ai3d/tripo/<mã>-lowpoly.glb` → báo phiên VS Code để `model-tach.mjs`.

## 2026-11-22.29 — Hình minh hoạ 10 món trang phục đợt đầu (V-240)

- Loại: giao diện (hình minh hoạ) · Phiếu `docs/phieu_thiet_ke/2026-11-22-hinh-trang-phuc.md` (cho phiếu `2026-11-22-sach-mau-trang-phuc.md`). Người dùng chọn
  **ảnh Gemini từng món** (không chụp model 3D). Một lưới 5 × 2 (Claude Desktop trên trình duyệt; tham chiếu `design/models/anh/dan-tranh-cheo.png`,
  `design/icons/nguon/trang-phuc.png`, `ao-giao-linh-truoc.png`, `non-la-truoc.png`) → `cat_luoi.py`; **Khăn vuông** và **Túi sách** vẽ lại từng ảnh (bản lưới
  trông như mũ len / túi da hiện đại). Nền xám kẹt trong vòng quai (túi, nón, khăn lụa) đã xoá tay.
- Mã (nhóm mới `trang-phuc` trong `design/icons/hinh.json`, `nguon/*.png` 512 + `xuat/*.webp` 160): `tp-khan-vuong`, `tp-ao-giao-linh`, `tp-giay-vai`, `tp-tui-sach`
  (bộ Thư sinh) · `tp-non-la`, `tp-ao-ngan`, `tp-giay-co` (bộ Nông gia) · `tp-tram-hoa-dao`, `tp-khan-lua`, `tp-quat-tron` (bộ Du xuân). Đất sét mờ, chính diện, đồ
  học trò / dân làng thời Tống, không chữ.
- Dùng ở: ô món trang sách mẫu + ô Túi đồ tab Trang phục theo thiết kế 2026-11-22.28 (`SachMau-*`, `TuiTrangPhuc-*` — các artboard đó còn hình tạm
  `sach-mau/trang-phuc.webp` / `mon-non-la.png`; phiên code `/ui-apply` dùng hình `tp-*` này thay vào). Canvas: bản .28 đã đưa lên (dưới tiêu đề "Sách mẫu
  trang phục … đã chốt 2026-11-22.28"); bản vẽ lại thứ hai trong phiên này người dùng không chọn, đã gỡ.

## 2026-11-22.28 — Sách mẫu trang phục + Túi đồ tab Trang phục (V-240 phần C)

- Loại: giao diện · chuỗi · token · luồng/luật. Phiên VS Code thiết kế thay (skill `ui-design`, người dùng nhờ); người dùng **duyệt** 2026-11-22.
  Phiếu `docs/phieu_thiet_ke/2026-11-22-sach-mau-trang-phuc.md`, kế hoạch `docs/tasks/2026-11-22-trang-phuc.md` phần C (nhiệm vụ 12–13).
- Màn: **Sách mẫu trang phục** — 12 artboard `SachMau-{bia,trang,trang-cuoi,xac-nhan,vua-mua}-{doc,ngang}`, `SachMau-{trang,xac-nhan}-may`: bìa vải chàm
  (nhãn "Sách mẫu trang phục", ấn son "Kỳ Xuân", 2 người mẫu, viên ngọc lật); trang hàng = người mẫu mặc cả bộ giữa, thẻ món (ô hình · tên · giá ·
  nút **Mua** jade / **Đã có** / **Thiếu n Văn** mờ); lật ‹ n/N › + mép gấp + vuốt + ← / →; **hộp xác nhận** khung gỗ (Đang có / Giá / Còn lại ·
  Thôi / Mua · n); vừa mua → thông báo sự kiện trên bảng "Đã mua {món}" + "Mặc ở Túi đồ" (không bay). Không "Mặc thử", không "Mua cả bộ".
  **Túi đồ tab Trang phục** — 6 artboard `TuiTrangPhuc-{doc,ngang,may,loc-doc,ca-bo-doc,ca-bo-ngang}`: lọc vị trí, ô món + huy hiệu đang mặc (✓ ngọc),
  dòng chi tiết **Mặc** / **Cởi**, lọc Cả bộ (ô người mẫu thu nhỏ + "có/tổng", **Mặc cả bộ**). Khung bảng chung R-HUD-5 + khung sổ túi đồ.
- Người dùng quyết: (1) lọc = **nút thả xuống "Vị trí: Tất cả ▾"** (9 mục, số món, mục 0 mờ); (2) người mẫu = **ảnh chụp model 3D nhân vật mặc
  bộ thật** (phiên code chụp khi có model đồ), hình món = **hình đất sét Gemini** (phiếu lưới `docs/phieu_thiet_ke/2026-11-22-hinh-trang-phuc.md`);
  (3) **ngang điện thoại: 1 bộ / lần lật** (thẻ món nằm ngang, chữ to — khung co 0,579), máy tính 2 bộ / trải, dọc 2 bộ / trang; (4) token mới
  `book-indigo` #2A4361 + `book-indigo-light` #3F5F82 (bìa vải chàm); (5) máy: phím **1–7** trên nút Mua, **Enter** Mặc / Cởi / Mua (hộp), Esc, ← / →;
  (6) sách **không** hiện "đang mặc" (chỉ "Đã có").
- Luật cần đổi (phiên code sửa sổ `TP.md`): **R-TP-1** — "mỗi trang 2 bộ" thêm ngoại lệ ngang điện thoại 1 bộ / lần lật; hộp xác nhận đã đúng
  (Đang có · Giá · Còn lại, "Mua · n"). R-TP-3: lọc bằng nút thả xuống; món nhập môn đang mặc không có nút Cởi.
- Ảnh món / người mẫu trong artboard là **giữ chỗ** (`design/source/sach-mau/` — ảnh PoC tách nền + SVG phẳng), không đưa vào app.
- File: `design/source/SachMau-*.dc.html` (12), `TuiTrangPhuc-*.dc.html` (6), `design/source/sach-mau/`, `design/screens/SachMau-*.png`,
  `TuiTrangPhuc-*.png`, `design/docs/screen_specs.md` (mục "Sách mẫu trang phục + Túi đồ tab Trang phục"), `design/docs/components.md`,
  `design/tokens/design_tokens.json` (`book-indigo*`), `design/l10n/vi.arb` (57 khoá `outfit*`, `bagOutfitFilter`, `bagOutfitSlotEmpty`). Chưa đưa lên canvas.

## 2026-11-22.27 — Tiệm may Khởi Nguyên Trấn: chỗ 1 Phố Cổng Trấn, dáng A mặt tiền gỗ cổ + nội thất — ảnh concept chốt (V-240)

- Loại: concept · Phiếu `docs/phieu_thiet_ke/2026-11-22-concept-tiem-may.md`. Ảnh Gemini (Claude Desktop làm trên trình duyệt, một chat; tham chiếu
  `design/concept/gia-vien-moi/san-nha.png`, `bien-ten/a-hoanh-phi.png`, `lop-hoc/a-giang-duong-tua-vach.png`).
- **Chỗ đặt (người dùng chọn 1):** Phố Cổng Trấn, bờ đông đối diện Tạp hoá — tâm (11; 30), nền ≈ 8 × 10 m (x 7…15, z 25…35), quay 270° (cửa nhìn
  tây ra đường chính), y = 0 → thành dãy phố mua sắm hai bên. Cần thêm bục y 0 bờ đông; cây tùng (11; 22), (11; 38) giữ được nếu nhà ≤ 10 m.
- **Dáng (người dùng chọn A — mặt tiền gỗ cổ):** tiệm một tầng ≈ 8–10 m ngang, nóc ≈ 5 m, đối xứng: cột đỏ, hai bên cửa là song cửa giấy chạm,
  cửa giữa mở có **rèm vải chàm** ba mảnh, **biển hoành phi trống** trên cửa (code viết chữ Việt — R-HUD-4), mái ngói xám hiên cong, nền đá thấp +
  bậc; trước cửa **hai sào áo** treo hanfu nhiều màu và **một ma-nơ-canh** áo vàng đất bên trái, đèn đá. Bỏ B chái phòng thử, C kệ vải cuộn, D hiên cao mái xanh.
- **Nội thất** (`trong-tiem.png`): quầy gỗ dài giữa phòng, **sách mẫu mở** trên quầy (chỗ chọn đồ — sách mẫu trang phục, phiếu
  `2026-11-22-sach-mau-trang-phuc.md`) + bàn tính + thước dây + ấm trà; **gương đứng** khung gỗ chạm bên phải; **rèm phòng thử** đỏ son góc trái sau; kệ
  vải gấp bên trái; ma-nơ-canh; sào áo treo; NPC **bà thợ may** (búi tóc trâm gỗ, áo tím mận, tạp dề kem, thước dây quàng cổ) sau quầy.
- File: `design/concept/tiem-may/a-mat-tien-go.png` (dáng chọn, bản to), `luoi-4kieu.png` (4 dáng), `trong-tiem.png`.

## 2026-11-22.26 — PoC trang phục: Tiểu Mặc mặc áo giao lĩnh xanh trúc + nón lá tre — bộ ảnh 4 góc cho Tripo (V-240)

- Loại: ảnh 4 góc model (dữ liệu) · Phiếu `docs/phieu_thiet_ke/2026-11-22-anh-poc-ao-giao-linh.md`, `2026-11-22-anh-poc-non-la.md` (kế hoạch
  `docs/tasks/2026-11-22-trang-phuc.md` nhiệm vụ 4). Ảnh Gemini (Claude Desktop làm trên trình duyệt, mỗi phiếu một chat, chạy song song).
- **Áo giao lĩnh** `design/models/anh/ao-giao-linh-{truoc,trai,sau,phai}.png`: mỗi góc là bản sửa của ảnh gốc cùng góc `nhan-vat-*.png` (gửi kèm đủ 4
  ảnh gốc) — giữ nguyên dáng chữ A, đầu, tóc búi + trâm + ruy băng, giày; chỉ đổi áo: giao lĩnh vạt trái đè phải, xanh trúc #8FB59A viền #4F7F63,
  thắt lưng vải nâu trà #7A5C45 (nút thắt sau lưng), bỏ ngọc bội. `-trai` mặt chỉ sang TRÁI ảnh, `-phai` sang PHẢI (ảnh riêng, không lật).
  Tripo: Front / Back / Left ← `-trai` / Right ← `-phai`, **Rig Humanoid Mixamo** (như nhân vật chính) → `model:tach --vung than --ten ao-giao-linh`.
- **Nón lá** `design/models/anh/non-la-{truoc,trai,sau,phai,so-co}.png`: côn thấp vành rộng (≈ 1,05 × 0,32 m), nan tre vàng rơm, vành tre nâu, quai vải
  nâu; `so-co` đội trên đầu Tiểu Mặc (vừa búi tóc, vành rộng hơn đầu) — chỉ để duyệt. Ảnh trước quai võng thành vòng to phía trước (người dùng vẫn chốt).
  Tripo kiểu công trình, không Rig → `model:clean --loai cong-trinh --tam-giac 1500`, gắn xương `Head`.
## 2026-11-22.26 — Hai cây tùng bên Học Đường lên sườn núi, thông lối hai bên nền (V-20261122-247)

- Loại: cảnh 3D — **bố cục** (việc nhỏ: dời vật, miễn ảnh concept). Phiên code (subagent `/loi` L-34/L-35); người dùng 2026-11-22: "dịch
  chuyển 2 cây mọc bên học đường sang mọc lên từ vách núi để không vướng lối vào ngách" (ảnh `design/screens/Loi-hoc-duong-cay-chan-ngach.png`).
- `scene.json` `trees.yard[46..47]` (tùng, scale 1,4): (−10,4; −63,5) bồn → (−13,2; −73) không bồn · (10,4; −63,5) bồn → (13,6; −73,5) không bồn —
  gốc trên sườn đất ngoài lan can sân (cao ~21–23 m, sân 18 m), tán trên đầu lối; lối giữa lan can nền và lan can sân (x ±9,5 … ±12) thông.
- Kèm code (L-35): lan can bục liền góc / chỗ nối, chỉ hở ở lối bậc cắt qua mép và `railGaps`.
- `scene:check`: không lỗi. Ảnh: `design/screens/Canh-hoc-duong-{loi-ben,san-tren,chieu-nghi}.png`.

## 2026-11-22.25 — Buổi giảng: Mặc Ông viết bảng + giảng bằng tiếng nói, nhân vật ngồi án (V-20261122-243)

- Loại: giao diện · luồng/luật · chuỗi · cảnh 3D (cỡ bảng). Phiên VS Code thiết kế thay (skill `ui-design`, người dùng nhờ); người dùng duyệt
  2026-11-22: "Tôi không muốn có bất cứ hình thoại nào mà tất cả phải được viết ở trên bảng và âm thanh giảng bài, nói chung giống như buổi học
  ngoài thực tế". Kế hoạch `docs/tasks/2026-11-22-buoi-giang.md`.
- Màn: **Buổi giảng** — 12 artboard `BuoiGiang-{giang-doc,giang-ngang,giang-may,tam-dung-doc,cau-hoi-doc,cau-hoi-ngang,cau-hoi-may,sai-doc,
  het-buoi-doc,het-buoi-ngang,kiem-tra-doc,kiem-tra-ngang}`: không bong bóng / thẻ nổi; mọi chữ (Hán, pinyin, nghĩa, ví dụ, câu hỏi, đáp án,
  hỏi học tiếp, bài kiểm tra) viết trên **bảng đen 3D**, chọn đáp án **chạm thẳng ô phấn trên bảng** (máy: 1–4); thầy giảng liền mạch bằng
  tiếng nói; HUD tối thiểu: chữ tiến độ trên cảnh + nút tròn trắng Tạm dừng ↔ Tiếp tục / Nghe lại (Nghe đề) + nút đóng (Space · R · ← → · Esc).
- Người dùng duyệt cả 5 điểm: (1) bảng đen **≈ 4,6 × 3,1 m** (tỉ lệ 1,48) thay 4 × 1,6 m · (2) câu hỏi xen **sau từ 2, 4, 6**, sai → thầy giảng
  lại đáp án rồi đi tiếp · (3) **bỏ "Nói theo"** khỏi buổi giảng · (4) lời giảng tiếng Việt **sinh tự động theo câu mẫu** · (5) âm giảng (Azure
  `vi-VN-NamMinhNeural`) **HSK 1 trước**.
- Thay: thân `LopHoc-buoi-dau-*`, `LopHoc-buoi-xong-*`, `LopHoc-kiem-tra-*`, `LopHoc-ket-qua-*` (mục 2026-11-22.19) — bài kiểm tra cuối cấp cũng
  làm ngồi án, đề trên bảng. Giữ: chọn cấp, lộ trình, chứng chỉ, Túi đồ, treo nhà (mở khi nói chuyện với Mặc Ông ở sân).
- Luật cần đổi (phiên code sửa sổ — kế hoạch nhiệm vụ 1): R-LOP-1 (Mặc Ông đứng sân, vào lớp lên bục), R-LOP-2 ("Vào lớp — Buổi n"), R-LOP-3
  (buổi = buổi giảng), R-LOP-4 (bài kiểm tra trên bảng), mới R-LOP-8 (buổi giảng) / R-LOP-9 (dẫn vào lớp, ra sân), R-AM-6 (âm giảng tiếng Việt
  tạo sẵn), R-HANH-3, camera nghe giảng (DIEU).
- File: `design/source/BuoiGiang-*.dc.html` (12; nền giữ chỗ = concept `concept/lop-hoc/trong-lop.png`, chưa đưa lên canvas),
  `design/screens/BuoiGiang-*.png` (12), `design/docs/screen_specs.md` (mục "Buổi giảng"), `design/l10n/vi.arb` (`lecture*` HUD + `board*` chữ phấn, 45 khoá).
## 2026-11-22.25 — Hốc Truyền Tống Đài thành vách đá tự nhiên + cửa vòm đá (V-20261122-246)

- Loại: cảnh 3D — **ngoại hình**. Phiên code (subagent `/canh`); người dùng duyệt hốc V-244 nhưng muốn "hốc đẹp hơn": đá tự nhiên gồ ghề,
  miệng hốc là cửa vòm đá chạm mây (không chữ), thạch nhũ, rêu / dây leo, ánh ấm trong hốc. Sửa dáng một công trình đã duyệt, không đổi bố cục
  → làm thẳng, ảnh để duyệt.
- `scene.json`: `alcoves[0].rocky` mới — tông đá `#6e6f66 #7b776b #65675f #857f72`, rêu `#7d9658 #64804a`, đá cổng `#9a9384`, chạm `#b3ab9a`,
  lòng đèn `#f5b062`, ánh ấm `#a08466` (pha 30 % vào đá lòng hốc), độ gồ 0,4 m, seed 7.
- Code (trường mới, thiếu = khối phẳng V-244): `spec.ts` `AlcoveRockySpec` / `DEFAULT_ALCOVE_ROCKY`, `specCheck` · `scene/hocNuiDa.ts`: mặt đá lưới
  ô 1,3 m (mép giữ sát khối — liền mặt núi, đỉnh trong nổi 20–100 % độ gồ, ≤ 0,45 m < bán kính người) trên vách trong / sau / trần / mặt trước mái /
  mặt trước + ngoài + đỉnh hai vách, loang 4 tông theo mảng 2,5 m, rêu ở mặt ngửa + mép trên miệng hốc; đá tảng bo hai cạnh đứng + mép đỉnh miệng
  hốc; 17 thạch nhũ + 7 đá rủ ở trần; cửa vòm ở mép mái (2 trụ nửa nổi 0,45 m trên vách, góc vòm cung R 1,8, xà 1,7 m chạm 4 cụm mây + ô trơn
  giữa, chỉ viền, gờ mái); dây leo ở gờ, mặt trước vách, mặt trước mái; 4 đèn đá treo vách (cao 3,4 m trên sàn) lòng tự sáng. Hộp lõi + vật cản +
  tấm mái (y 18) giữ nguyên.
- Luật: không chạm (vật cản 433 → 433, lối đi / lan can / hai thang như cũ). Test `thangDoiXung`, `hocDuong`, `thienBac`, `stoneYard`,
  `areaMapScenes`, test cảnh: đạt.
- `scene:check`: Không có lỗi. Draw call (trên xuống) 140 → **141** (+1: lòng đèn tự sáng; đá / rêu gộp chung khối mềm), tam giác 247 041 → 251 179.
- Ảnh: `design/screens/HocDep-xa.png` (cùng góc `DaiVaoNui-sau.png`), `HocDep-can.png` (cận cửa hốc).

## 2026-11-22.24 — Lan can đá quanh bề Truyền Tống Đài (V-20261122-245)

- Loại: cảnh 3D — **bố cục** · luồng/luật. Phiên code (subagent `/canh`, cùng nhánh V-244); người dùng 2026-11-22 (ảnh từ Thiên Bậc nhìn
  lên sân trước đài): "quanh bề đài truyền tống nên thêm hàng rào". Thêm vật lặp có sẵn → miễn concept.
- `scene.json`: bục sân trước núi (x −10…10, z −53…−35, y 5,5) `rail: true` — lan can đá trắng như sân lớp / chiếu nghỉ, chạy mép tây, nam,
  đông; tự chừa bậc đá (đầu Thiên Bậc x −4…4, chân hai thang z −53…−49) · `railGaps` mới: miệng hốc đài (x −8…8 quanh z −53) và bậc chè trên
  cùng (x 10, z −49,2…−46,4 — bước xuống chè như cũ). Vật cản mỗi đoạn chặn rơi khỏi mép.
- Code: `railGaps` (`spec.ts` `RailGapSpec`, mặc định rỗng — lan can bục chỉ chừa bậc như cũ), `cung_dien.ts` `inRailGap`.
- Luật: R-VA-2 (ví dụ: đi ra mép tây / nam / đông dừng ở lan can, z −48 qua khe xuống chè), R-LOP-1 (lan can + khe). Test: `thangDoiXung.test.ts`
  (đi ra 5 mép dừng ở 5,5 m; khe chè qua được; hai thang + vào hốc không bị chặn).
- `scene:check`: Không có lỗi. Draw call không đổi (lan can gộp chung vật liệu đá trắng).
- Ảnh: `design/screens/RaoBeDai.png`.

## 2026-11-22.23 — Truyền Tống Đài lùi vào hốc núi dưới sân Học Đường (V-20261122-244)

- Loại: cảnh 3D — **bố cục** · luồng/luật. Phiên code (subagent `/canh`); người dùng 2026-11-22: "chuyển truyền tống trận xuống lùi vào trong
  núi để tránh vướng như hiện tại". Dời công trình có sẵn (miễn concept) nhưng đổi dáng chân núi → ảnh để người dùng duyệt.
- `scene.json`: `teleport.center` (0; −44,5) → **(0; −57,5)**, `dais.stairs` ["nam","bac"] → **["nam"]**, `teleport.arrive` **"nam"** (về trấn bằng
  vòng đứng trước bậc nam (0; −49,3), nhìn bắc — trước là phía tây, nay là vách) · bục sàn hốc mới **x −8…8, z −65…−53, y 5,5** (lát, khai
  trước bục sân Học Đường để thắng chỗ chồng) · `alcoves[0]` mới: lòng hốc x −7,2…7,2, z −64,2…−53,5, sàn 5,5, đáy mái 12,5, mặt mái 18
  (= sân Học Đường, tấm tầng trên), mép mái z −57, vách hai bên dày 2,8 (tới x ±10), vách sau dày 3,2, đá `#676a62` · bỏ lối đá chữ U (V-237) →
  lối thẳng x ±3,2 từ đầu Thiên Bậc tới chân bậc đài (z −35…−50,4) + hai dải ngang tới chân hai thang (±3,2…±10; −53…−50) · 2 đèn đá cửa hốc
  (±7,6; −52,9) · khu "Truyền Tống Đài" z −53…−35 → **−58…−35** · La đại thúc (`tran-su`) giữ góc bục (−8,2; −35,7).
- Code (trường mới, mặc định giữ cảnh cũ): `alcoves` (`spec.ts` `AlcoveSpec`, mặc định rỗng) — `scene/hocNui.ts`: vách + mái + mép mái lởm
  chởm (hộp một màu → gộp 1 draw call), vật cản vách chỉ chặn người ở sàn (`maxY` = đáy mái − 0,5), mặt mái = tấm `upper` y 18; lan can bục
  chạy qua mép mái chỉ chặn người trên sân (`minY`); mặt nạ cỏ có hốc · `teleport.arrive` (mặc định `tay` như cũ) — `arrivalSpot`;
  `specCheck` kiểm hốc (đáy mái ≥ sàn + 2,5, mặt mái > đáy mái, mép mái trong hốc) + `arrive`. Kèm `railGaps` (dùng ở V-245).
- Đài lớp học (y 18) giữ nguyên: nhà đặt theo độ cao tâm (−68,5 → 18), sân trên mái đi được (đi bộ có va chạm qua (8; −59) → (6; −63)).
- Luật (sổ, mã giữ): R-HANH-2 (vòng (0; −57,5) trong hốc, ví dụ đi bậc nam), R-BANDO-2 (vòng trận (0; −57,5)), R-BANDO-3 (ví dụ toạ độ),
  R-LOP-1 (đài trong hốc dưới sân lớp, sân trước núi trống), R-VA-2 (vách hốc, mặt mái). Test: `thangDoiXung.test.ts` (đi bộ Quảng Trường →
  vào hốc lên vòng; Quảng Trường → hai thang thẳng không vòng; sân trước núi trống; sàn hốc 5,5 / mái 18), `thienBac`, `hocDuong`,
  `stoneYard`, `areaMapScenes`.
- `scene:check`: Không có lỗi (10 cảnh). Draw call (trên xuống) 151 → 151 (249 849 → 251 497 tam giác; 151 có từ trước), góc Quảng Trường
  nhìn núi 61 → 60, đứng Quảng Trường 73 → 73.
- Ảnh: `design/screens/DaiVaoNui-truoc.png`, `DaiVaoNui-sau.png` (từ sân nhìn núi), `DaiVaoNui-tren.png` (trên cao), `DaiVaoNui-can.png` (cận hốc).

## 2026-11-22.22 — Sân Nhà của ta: vườn rau về phía tây, chỗ cũ phía đông đặt xích đu (V-236)

- Loại: cảnh 3D — **bố cục** · luồng/luật. Người dùng 2026-11-22: "dịch chuyển luống trồng trọt sang đối diện và thay vào đó là thêm xích đu". Phiên code (subagent) làm thay thiết kế; việc nhỏ (dời + đặt vật) — miễn ảnh concept.
- `nha-ta.json`: 8 luống đối xứng x → −x, **giữ z** (cột x −3,4 / −6; hàng z 5,55 / 2,95 / 0,35 / −2,25), `garden.border` + khu "Vườn rau" → x −7,15 … −2,25, z −3,4 … 6,7; mã ô giữ nguyên. Cách bộ bàn trà + đôn tây bắc (tâm (−8,6; −6,5)) ≥ 1,8 m, cây mai tây (−9,4; −9,2) xa — không phải dời z. Điểm từ 菜 / 西瓜, mặt nạ cỏ, vòng công cụ đi theo đặc tả vườn (không số viết thẳng).
- Vật mới `props[].kind: "xich-du"` (5; 1) `rotY` 270 (người ngồi nhìn tây về lối trục): hai khung chữ A cách 2,1 m, xà 2,6 m, mái rơm nhỏ, hai dây thừng, ván 0,5 m (`web/src/scene/xichDu.ts`). Khung + mái cùng màu gỗ bàn trà / rơm cổng tre → gộp khối sẵn có; dây + ván động. Va chạm: hai hộp khung (giữa trống). Ngồi được (nút "Ngồi", R-NGOI-1): ván + dây đung đưa ±6° chu kỳ 2 s, nhân vật ngồi theo ván; đứng dậy → tắt dần. Không gắn từ (không có trong HSK 1–2). Lối đất tới vòng "Nông trại" (z −5) và cây mai đông (9,8; 6,6) không bị chạm.
- Luật: R-VUON-1, R-VUON-2 (vùng vườn x −9,3 … −0,1, z −5,55 … 8,85), R-NHA-5, R-NHA-7, R-VA (mặt nạ cỏ) sửa toạ độ; **thêm R-NHA-8** (xích đu).
- `scene:check`: Không có lỗi. Draw call (trên xuống): 55 → 57, tam giác 50.504 → 50.672, vật cản 129 → 131.
- Ảnh: `design/screens/XichDu-truoc.png`, `XichDu-sau.png` (trên cao), `XichDu-can.png` (cận xích đu).

## 2026-11-22.22 — Hai thang đối xứng lên Học Đường + lối đá vòng quanh Truyền Tống Đài (V-20261122-237)

- Loại: cảnh 3D — **bố cục** · luồng/luật. Phiên code (subagent `/canh`); người dùng 2026-11-22: "tạo thêm 1 cầu thang đối xứng lên lớp học…
  truyền tống trận đang hơi vướng lối đi lên lớp học" — chốt **đài ở giữa, 2 thang ôm hai bên**. Việc nhỏ (thêm vật lặp có sẵn) → miễn ảnh concept.
- `scene.json`: bậc tây đối xứng qua x = 0 — (−10; −51,5) → (−22; −51,5) rộng 3 rồi (−22; −59) → (−12; −59) rộng 4,4 · chiếu nghỉ tây
  **x −26,5…−22, z −61…−50, y 11,75** (lát, lan can) + 2 đèn đá (−25,6; −51,2), (−25,6; −59,8) · bục Truyền Tống Đài x −9…9 → **−10…10**
  (lưới địa hình ô 2 m: mép phẳng cũ thực tế chỉ tới x 8) và chân bậc đông (8,5; −51,5) → **(10; −51,5)** (dốc ≈ 25° → ≈ 28°) · đài
  `teleport.dais.stairs` **["nam", "bac"]** (bỏ lối bậc đông / tây của đài, lan can liền — giữ bệ, vòng, 4 trụ) · lối đá chữ U màu `#9a9183`
  (`terrain.floors`, y 5,5): trước (±3,6…±10; −38,7…−36,2), hai bên (±6,5…±10; −53…−38,7) — lối hai bên rộng 3,5 m (từ lan can đài 2,65 m
  tới vật cản gần nhất ≥ 1,25 m mỗi phía tâm) · đèn đá đầu Thiên Bậc (±4,6; −37,2) → (±3,95; −35,45) · La đại thúc (`tran-su`)
  (−7; −39,2) 65° → (−8,2; −35,7) 110° (góc bục, ngoài lối) · khu "Truyền Tống Đài" x ±10, "Học Đường" từ x −26,5.
- Code (trường mới, mặc định giữ cảnh cũ): `DaisSpec.stairs` (`spec.ts` — mặc định 4 hướng), `teleportLayout.ts` `daisStairDirs` + lan can
  cung liền qua hướng không bậc, `truyenTongDai.ts`, `specCheck.ts` (mảng chữ chọn trong tập `WORD_LISTS`).
- Luật: R-LOP-1 (hai thang đối xứng, lối ≥ 2,5 m), R-BANDO-2 (ví dụ toạ độ bậc ±). Test: `thangDoiXung.test.ts` (đi bộ có va chạm
  `buildWorld` + `PlayerController` từ Quảng Trường (0; −12) vòng đài lên cả hai thang tới sân y 18; lối ≥ 2,5 m), `scene/teleportLayout.test.ts`,
  `areaMapScenes.test.ts` (bản đồ vẽ 4 đoạn bậc). Cây / đá: không cây nào đè thang tây (`scene:check` sạch). Từ 路 vẫn ×3.
- `scene:check`: không lỗi (10 cảnh). Draw call: trên xuống 151 → 151 (248 263 → 249 849 tam giác; 151 có từ trước — vượt ngân sách 1),
  trên đài 54 → 51.
- Ảnh: `design/screens/ThangDoiXung-{truoc,sau,tren}.png`.
## 2026-11-22.21 — Thông báo kiểu "vật phẩm bay": sự kiện, lỗi, thông tin, gợi ý phím đáy (V-201)

- Loại: giao diện · token · chuỗi · luồng/luật · Phiếu `docs/phieu_thiet_ke/2026-11-22-concept-thong-bao.md` (concept 2026-11-22.2). Phiên VS Code
  thiết kế thay (người dùng nhờ), người dùng duyệt 2026-11-22.
- Một hệ thông báo **không khung, không dải / viên thuốc** thay mọi toast / hint: (a) **sự kiện** — hình món to giữa màn + vầng sáng + sao,
  "{Tên} x{n}", giữ 1,2 s rồi bay 0,52 s theo vệt chấm vào **nút Túi đồ — luôn Túi đồ, kể cả món Nông trại**; gộp cùng món, khác món xếp hàng;
  (b) **lỗi** chữ đỏ ấm viền nâu son, rung ngang, hình món xám + ✕ son; (c) **thông tin** chữ trắng viền; (d) **gợi ý thao tác** = hàng ô phím
  (component chung `phimNho`, biến thể hàng) + nhãn ở đáy (máy tính, thường trực); cảm ứng chip biểu tượng chạm, **chỉ 3 lần đầu mỗi chế độ**.
  **Văn tiền = một món** (xu to giữa màn "+n Văn tiền" + lý do → Túi đồ), bỏ xu bay đỉnh màn; khoản trừ = dòng thông tin. **Bỏ hẳn** viên
  "Chạm để mở bản đồ". Giảm chuyển động: không bay / rung, chỉ mờ.
- Đặc tả: `design/docs/screen_specs.md` mục "Thông báo" (số đo dọc / ngang / máy, nhịp ms, đích, hàng đợi, nội dung gợi ý theo chế độ, **bảng
  thay thế** 16 chỗ đang dùng). `components.md`, 8 token `notice-*`, 29 chuỗi `notice*` / `hint*` (`l10n/vi.arb`).
- Artboard (canvas + `design/source/`): `ThongBao-{su-kien-doc,su-kien-ngang,su-kien-may,bay-doc,gop-doc,loi-doc,loi-ngang,loi-may,tin-doc,tin-ngang,
  goi-y-doc,goi-y-ngang,goi-y-vuon-may,goi-y-trang-tri-may,tien-doc,tien-tru-doc,nhip}`; ảnh `design/screens/ThongBao-*.png` (17).
- Đổi luật (phiên code hỏi người dùng rồi sửa sổ): **R-TIEN-5** (viết lại theo Văn tiền = món), R-VUON-6 (tấm báo "vào kho" → sự kiện bay Túi
  đồ), R-NONG-3 (tấm báo từ chối → lỗi), R-NHA-6 (gợi ý trên dải kho), R-DIEU-9 (ô phím chung thêm biến thể hàng), luật bản đồ nhỏ (bỏ viên gợi ý).
- Phiên code đối chiếu phím thật khi đang ngồi câu (`E` Giật cần · `Esc` Đóng là giả định). Tiếp: `/ui-apply`.
## 2026-11-22.21 — Về Khởi Nguyên Trấn từ Nhà của ta: đứng ngay trong chân cổng đá (V-235)

- Loại: cảnh 3D (đặc tả) · Người dùng 2026-11-22: "lúc từ gia viên về lại khởi nguyên trấn thì bắt đầu ở dưới chân cổng".
- `scene.json` portal `nha-ta` `arrive.at` (0; 71,4) → (0; 49,2), rotY 180 giữ nguyên (nhìn bắc vào trấn, camera sau lưng): phía trong cổng `cong-xuong-nui` (z 51, rộng 5), cách trụ ~1,2 m, ngoài mọi vòng sáng, không kẹt va chạm. Vòng "Về nhà" vẫn ở bến ván (0; 73).
- Luật R-HANH-4, R-NHA-1 sửa chỗ về trấn; test `vongCong.test.ts` theo. Ảnh: `design/screens/VeTran-chan-cong.png`.
## 2026-11-22.21 — Học Đường trên núi: đài, bậc đá, giảng đường khối tạm, nội thất, Mặc Ông vào lớp (V-206 phần B, V-20261122-229)

- Loại: cảnh 3D — **bố cục** (theo concept 2026-11-22.16) · luồng/luật. Phiên code (subagent `/lead tiếp` phần B); người dùng đồng ý bậc phía đông + đài nới rộng. Mã .21: .17–.20 đã có.
- `scene.json`: bục đài **x −12…12, z −75…−57, y 18** (lát, `rail`, blend 1 — nới so với concept 18 × 10 để đủ sân trước 3 m + khớp lưới
  địa hình 2 m; vách núi sau lưng cao > 25 m) · chiếu nghỉ **x 22…26,5, z −61…−50, y 11,75** (lát, lan can, 2 đèn đá (25,6; −51,2), (25,6; −59,8)) ·
  bậc đá gấp khúc phía đông: (8,5; −51,5) → (22; −51,5) rộng 3 (≈ 25°) rồi (22; −59) → (12; −59) rộng 4,4 (≈ 31°) — trục giữa không đủ chỗ
  (đài cũ mép −53, chênh 12,5 m) · nhà `hoc-duong` (kiểu mới) tâm **(0; −68,5) 17 × 9**, biển **"Học Đường"**, mái `#3a3e46`, `model:
  "giang-duong"` (chưa có file → khối tạm) · hai tùng cổ bồn cây (±10,4; −63,5) cỡ 1,4 · rừng tùng `groves[0]` (0; −62) 130 × 26 × 7 cây →
  tây (−40; −62) 50 × 26 × 3 + đông (47; −62) 36 × 26 × 3 (cuối danh sách, giữ chỉ số cụm khác) · khu **"Học Đường"** (−12; −75) → (26,5; −55)
  · Mặc Ông (`su-phu`) (6,5; −38,5) 295° → **(−3,8; −71,65) 0°** trên bục cạnh bảng.
- Code: `kien_truc/hoc_duong.ts` (giảng đường `giangDuong` + nội thất `lop-hoc` bảng trống + vách đá thác nhỏ góc sau trái + kệ tường trái),
  `scene/hocDuongModel.ts` (thả `design/models/giang-duong.glb` là thay hình ngoài — V-232), bản đồ vẽ bậc đá như lối.
- `scene:check`: không lỗi; "Từ trên vật" 老师 ×1, 桌子 ×1 (≤ 3). Draw call: trên xuống 145 → 152, nhìn đài 64 → 69, trong lớp 38.
- Ảnh Canvas 3D: `design/screens/LopHoc-{xa,ngoai,trong}.png`. So concept: đúng bố cục (điện một tầng cột son, cửa bức bàn, lan can trắng,
  hai tùng, bậc trắng); khác — khối tạm mái xám nhạt, chưa có ngói / đấu củng, bậc lên từ phía đông (không thẳng trục).
- Model giảng đường (2026-11-22.20) đã dùng: `hocDuongModel.ts` co đều bề ngang 19 m (nền nhà), mặt tiền +z đúng hướng; hoành phi "Học Đường"
  của code đặt lên biển trống của model (`MODEL_SIGN` y 0,465 × cao, z 0,37 × sâu, cỡ 1,15). Model có cửa giữa đóng — đi xuyên vào được
  (va chạm của code), vào trong model ẩn. Ảnh `LopHoc-{xa,ngoai}.png` chụp lại với model; `LopHoc-trong.png` không đổi.

## 2026-11-22.20 — Model giảng đường lớp học HSK (Tripo, V-232)

- Loại: tài nguyên 3D · Phiếu `docs/phieu_thiet_ke/2026-11-22-anh-giang-duong.md` (ảnh 2026-11-22.18) · người dùng duyệt ảnh so 2026-11-22.
- `design/models/giang-duong.glb`: Tripo Multiview 4 ảnh, không Rig → `tripo.sh giang-duong --loai cong-trinh` (texture 1024, `model:clean --loai cong-trinh --khong-sang`) — 15 952 tam giác, 353 KB.
- Khớp ảnh: 7 gian cột son, mái ngói xám đầu hồi, cửa giữa + 4 cửa sổ chấn song mặt tiền, 2 cửa sổ mặt sau, bậc thềm trước, hoành phi trống (không chữ Hán). Ảnh so `design/screens/Model-giang-duong-so-thiet-ke.png` (trên thiết kế · dưới model).
- Chưa đặt vào cảnh: thay khối tạm giảng đường ở việc V-229 (cảnh lớp học, nhánh `viec/lop-hoc-canh`).

## 2026-11-22.19 — Lớp học HSK: chọn cấp / đăng ký, lộ trình, buổi học, bài kiểm tra, chứng chỉ (V-231)

- Loại: giao diện · chuỗi · luồng/luật. Phiếu `docs/phieu_thiet_ke/2026-11-22-lop-hoc-hsk.md` (kế hoạch `docs/tasks/2026-11-22-lop-hoc-hsk.md` phần C,
  C1–C5). Vẽ trong phiên VS Code theo vai thiết kế; người dùng **duyệt** 2026-11-22. Mã .19: .17 / .18 đã có.
- 25 artboard `LopHoc-*`: chọn cấp (mở / khoá → thi vượt cấp / đang biên soạn) + xác nhận thi vượt cấp · lộ trình 25 buổi (dọc, ngang, máy tính, học
  xong → mở kiểm tra) · đầu + cuối buổi · bài kiểm tra (câu, nộp, dừng; ngang, máy tính ô phím 1–4 / ‹ / Enter / Esc) · kết quả đạt / chưa đạt ·
  chứng chỉ (dọc, ngang) · chứng chỉ trong Túi đồ tab Sách · chứng chỉ treo vách gian trong Nhà của ta.
- Khung: **sổ Giấy + son của Sổ từ / túi đồ** (khung bảng chung R-HUD-5), cột tab bên phải thành **HSK 1…6** (nhãn phụ Chưa học / Đang học / Đã đạt /
  Khoá / Đang soạn) — tab là chỗ chọn cấp. Mặc Ông = ảnh tròn cắt từ concept nội thất + bóng lời. Nền giữ chỗ = ảnh concept nội thất.
- Người dùng chốt: buổi học dùng **trang từ Sổ từ** (thay khung tạm "Thẻ học bộ thủ" của màn bài từ Flutter) · bài kiểm tra **chỉ chấm khi nộp** · ô
  kiểm tra khoá tới khi xong 25 buổi, thi sớm bằng "Thi vượt cấp" · chứng chỉ xem lại ở **tab cấp trong lớp + Túi đồ (tab Sách) + treo vách ở Nhà
  của ta** · tên lớp **"Học Đường"** ("HỌC ĐƯỜNG KHỞI NGUYÊN TRẤN" trên giấy), tên người học = tên nhân vật (biến). Ấn son chữ Việt "Xong", "Đạt",
  "MẶC / ÔNG" (R-HUD-4).
- Luật (phiên code ghi vào sổ LOP / sửa trước khi code): R-LOP-4 chấm khi nộp, không báo đúng / sai giữa bài, dừng giữa bài không tính lượt; R-LOP-5
  chứng chỉ ba chỗ xem lại (thêm vào R-TUI-1 tab Sách: chứng chỉ thay "sách mượn"; trang trí gian trong: đồ "Chứng chỉ HSK n" tự có khi đạt, treo vách);
  R-HANH-3 màn bài từ đổi khung sang trang từ Sổ từ.
- Chuỗi: thêm 93 khoá `course*`; sửa `bagBooksEmpty`; **xoá 146 khoá** của luồng đã bỏ ở phần D (`daily*`, `review*`, `duel*`, `lib*`, `book*`,
  `readBook*`, `studyGuide*`, `luu*`, `guideDuel*`, `scrollDaily*`, `scrollBook*`, `hintGoForest`, `mapLegendDuel/Study/Board`, `bagBookProgress`).
- File: `source/LopHoc-*.dc.html` + `source/canvas.json`, `screens/LopHoc-*.png` (25), `docs/screen_specs.md`, `docs/components.md`, `l10n/vi.arb`.

## 2026-11-22.18 — Giảng đường lớp học HSK cho Tripo: bộ ảnh 4 góc (V-232)

- Loại: ảnh 4 góc model (dữ liệu) · Phiếu `docs/phieu_thiet_ke/2026-11-22-anh-giang-duong.md` (concept 2026-11-22.16 `design/concept/lop-hoc/a-giang-duong-tua-vach.png`).
  Ảnh Gemini (Claude Desktop làm trên trình duyệt, một chat; tham chiếu concept giảng đường + `design/concept/bien-ten/a-hoanh-phi.png` + `nhan-vat-truoc.png`).
- `design/models/anh/giang-duong-{truoc,trai,sau,phai,so-co}.png` — chỉ công trình (không vách núi / cây / lan can / sân): điện một tầng ≈ 17 m
  ngang, **8 cột đỏ** dọc hiên trước, cửa gỗ đôi gian giữa, **biển hoành phi trống** (code viết chữ Việt — R-HUD-4), song cửa giấy kem, mái ngói xám
  hiên cong, nền đá thấp + bậc giữa; lưng tường vữa khung gỗ, không cửa. `-trai` = bên trái của chính công trình (hiên trước chỉ sang TRÁI ảnh);
  `-phai` = lật gương `-trai`. Ảnh trước vẽ lại một lượt (bản đầu chỉ 3 gian, hẹp hơn ảnh sau / so cỡ) — người dùng chọn bản 7 gian.
- Bước kế (người dùng): Tripo theo phiếu (H3.1, 2K, Triangle, ~18 000 mặt, không Rig) — Front `giang-duong-truoc` · Back `giang-duong-sau` · **Left ←
  `giang-duong-trai` · Right ← `giang-duong-phai`** → `tripo.sh giang-duong --loai cong-trinh` → `design/models/giang-duong.glb` (code lớp học V-229).
## 2026-11-22.16 — Lớp học HSK trên núi (Khởi Nguyên Trấn): ảnh concept chốt — chỗ 1, giảng đường tựa vách + nội thất lớp (V-206)

- Loại: concept · Phiếu `docs/phieu_thiet_ke/2026-11-22-concept-lop-hoc.md` (kế hoạch `docs/tasks/2026-11-22-lop-hoc-hsk.md` phần B). Ảnh Gemini
  (Claude Desktop lái Gemini trên Chrome của người dùng; tham chiếu `design/concept/gia-vien-moi/san-nha.png`, `design/concept/bien-ten/a-hoanh-phi.png`,
  `design/screens/LopHoc-cho-dat-nui-1.png`). Lượt 1 (bãi bằng A / B / C) người dùng không chọn; lượt 2 nền khoét sườn núi.
- **Chỗ đặt: 1** — đài bắc sau Truyền Tống Đài, trên trục chính bắc–nam: tâm **(0; −64)**, nền ≈ **18 × 10 m** (x −9…9, z −69…−59) ở **y ≈ 18 m**,
  sau lưng là vách núi (35–42 m); bậc đá nối tiếp Thiên Bậc từ mép bắc đài (y 5,5; z −53) lên ≈ 12 m, gấp khúc, chiếu nghỉ có đèn đá. Phải bớt
  một phần cây rừng tùng (`groves`) sau đài.
- **Dáng nhà: ô 1 "giảng đường tựa vách"** trong lưới 4 kiểu (`lop-hoc/luoi-4kieu.png`; bỏ: học viện hai tầng, lầu trên cột, sân trong khoét đá) →
  bản to `lop-hoc/a-giang-duong-tua-vach.png` (đất sét 3D): một điện rộng một tầng ≈ 16–18 m, mái ngói xám hiết sơn cong vểnh, cột đỏ, cửa bức
  bàn, lưng sát vách đá, hai cây tùng cổ hai góc sân, lan can đá trước sân nhìn xuống trấn, biển hoành phi đỏ **để trống** (chữ do code viết, tiếng
  Việt — R-HUD-4).
- **Nội thất** `lop-hoc/trong-lop.png`: ba hàng án thấp + đệm đỏ, bục giảng + án thầy, Mặc Ông (áo ngà viền chàm) cạnh bảng đen trống trên giá gỗ,
  kệ cuộn sách tường bên, **vách sau là đá núi** có thác nhỏ + rêu, cửa song giấy nhìn ra thung lũng. Bảng / cuộn không chữ.
- Ghi chú: lưới 4 kiểu ra nét vẽ tay (lệch chất), bản to và nội thất đúng chất đất sét. Ảnh còn dấu sao Gemini góc phải dưới (ảnh tham khảo).
- Việc sau (phiên `/canh` + `/lead`): bục `terrain.plateaus` ở chỗ 1, bậc đá, công trình theo ảnh, nội thất, NPC Mặc Ông; luồng đăng ký học theo cấp
  (kế hoạch phần B).

## 2026-11-22.15 — Cây trồng đặt cỡ theo chiều cao thật so với nhân vật (V-20261122-226)

- Loại: cảnh 3D (ngoại hình) · luồng/luật. Người dùng: "cây trà và cây lúa đang nhỏ, tỉ lệ kích thước của các cây trồng chưa đúng thực tế".
- `cayTrongModel.ts`: bỏ `width` (bề ngang một khóm / cạnh luống), thay bằng `real` = chiều cao thật lúc chín (m ngoài đời) × **1,75** (nhân vật chibi 2,1 m ↔ trẻ ~1,2 m), `maxH` kẹp ngô 2,2 m; bề ngang chỉ còn là trần không tràn ô (`MAX_WIDTH` 4 khóm 0,56 · 2 khóm 0,62 · 1 khóm 0,95 cạnh luống). Giai đoạn đang lớn vẫn 0,6 × chín. Lúa, chè, ngô, bí, dưa đổi sang 1 khóm / ô (cây cao × bề ngang model ≈ 1 không chứa nổi 4 khóm). Đỉnh cây `topOf` (neo vòng công cụ / bong bóng V-218) = cao model × hệ số nên tự đúng.
- Cao cây chín trong game (m, ô 1,6 m), trước → sau: cải 0,95 → 0,70 · củ cải 1,06 → 0,70 · lúa 0,91 → 1,58 · chè 0,97 → 1,58 · ngô 1,61 → 2,2 · cúc 0,90 → 0,88 · bí 1,07 → 0,96 · dưa 0,98 → 0,96 (dây + quả, quả ≈ 0,35 m thật). Cải / củ cải giữ gần mức đã chấp nhận ở V-220 (không to hơn).
- Ảnh Canvas 3D 8 ô chín, nhân vật đứng cạnh (`?vung=nha-ta&dang=vuon-rau&chin=12&chup&nv=2,3.6&cam=-3.5,2.6,9&tam=4.7,0.9,1.6`): `design/screens/CoCayTrong-{truoc,sau}.png`.

## 2026-11-22.14 — Dắt vật nuôi đi dạo: nút trên thẻ con, chỉ báo đang dắt, về chuồng (V-196)

- Loại: giao diện · chuỗi · luồng. Màn: HUD map Nông trại. Phiếu `docs/phieu_thiet_ke/2026-11-22-dat-di-dao.md` (kế hoạch
  `docs/tasks/2026-11-22-them-vat-nuoi.md`). Vẽ trong phiên VS Code theo vai thiết kế; người dùng duyệt "Ổn, chốt". Mã .14: .12 / .13 đã có ở nhánh khác.
- 12 artboard `DatDiDao-*`: thẻ ngắn + dài có nút Dắt đi dạo · đang dắt (con theo sau, dấu trên đầu, chỉ báo) · thẻ con đang dắt = Thả về · bóng chỉ
  báo · đổi con (Dắt con này) · về chuồng lúc chạng vạng · ngang × 2 · máy tính × 2 trên ảnh chụp game thật (phím T).
- Người dùng sửa: **không có dây dắt** — con tự theo sau; biểu tượng đổi sang dấu chân.
- Thiết kế tự chọn: thẻ con giữ nguyên, chỉ thêm hàng nút · chỉ báo là nút tròn cùng cột phải (không dải đỉnh màn) · báo về chuồng bằng chữ nổi
  trên con (chờ V-201 cho tấm báo chung) · phím T · thẻ máy tính ở lại 0,6 s.
- Luật: thêm hành vi dắt (chưa có trong sổ) — phiên code ghi luật mới vào nhóm NONG (dắt một con, tự về lúc 17:30 / rời map, phím T) trước khi code.
- Chuỗi mới: `petWalk`, `petWalkRelease`, `petWalkSwap`, `petWalking`, `petWalkHome` (`l10n/vi.arb`).
- File: `source/` + `screens/` 12 artboard; `docs/screen_specs.md`, `docs/components.md`, `l10n/vi.arb`.
## 2026-11-22.13 — Vườn rau sang phía đông sân, bàn trà về dưới cây mai hồng góc sau trái (V-20261122-221)

- Loại: dữ liệu (đặc tả cảnh) · luồng/luật. Người dùng: "đổi vị trí luống trồng xuống hướng đối diện, còn bàn trà chuyển về dưới gốc cây còn lại".
- `nha-ta.json`: 8 luống đối xứng x → −x (cột x 3,4 / 6), **dời z +2,35** để vùng viền z −3,4 … 6,7 không đè lối tới cổng Nông trại (keepOut z −6,1 … −3,9; cổng đông (11,5; −5)); `garden.border` và khu "Vườn rau" → x 2,25 … 7,15. Mã ô giữ nguyên. Chỗ vườn cũ (phía tây) thành cỏ.
- Bàn trà `props` (7,1; 6,6) → (−8,6; −6,5); 4 đôn quanh bàn ±1,235 m; cách thân cây mai hồng (−9,4; −9,2) ≈ 2,8 m, dưới tán, cách nhà / tường > 2 m. Chỗ cũ dưới cây đông là cỏ.
- Luật sửa: R-VUON-1, R-NHA-5, R-NHA-7, R-NGOI-1 (ví dụ toạ độ).

## 2026-11-22.11 — Hình minh hoạ vật nuôi: vịt, ngỗng, thỏ + trứng vịt, trứng ngỗng, lông thỏ (V-20261122-214)

- Loại: giao diện (hình minh hoạ) · Phiếu `docs/phieu_thiet_ke/2026-11-22-hinh-vit-ngong-tho.md`. Ảnh Gemini một lưới 3 × 2 (Claude Desktop làm trên
  trình duyệt; tham chiếu ảnh mẫu cửa hàng `design/concept/kho-cua-hang-nong-trai/cua-hang.png` + `design/models/anh/{tho,vit,ngong}-truoc.png`), cắt
  bằng `cat_luoi.py`, `chot` → `design/icons/nguon/<mã>.png` (512, nền trong) + `xuat/<mã>.webp` (160).
- Mã: `vit`, `ngong`, `tho`, `trung-vit`, `trung-ngong`, `long-tho` — nhóm mới `vat-nuoi` trong `design/icons/hinh.json`. Nét nâu mềm, tô ấm, mắt to,
  nghiêng 3/4 — cùng kiểu gà trắng / gà nâu / bê con của ảnh mẫu; có đĩa bóng mờ dưới chân như ảnh mẫu. Ngỗng không có u mỏ (người dùng vẫn chốt).
- Áp (phiên code, `/ui-apply`): thay hình vẽ tạm bằng code của vịt / ngỗng / thỏ (`thuArt`, `web/src/ui/vatNuoiArt.ts`) và hình sản phẩm tạm trứng
  vịt / trứng ngỗng / lông thỏ trong Cửa hàng nông trại (tab Vật nuôi, kho) — cùng cỡ / cách đặt với `web/src/ui/khoNong/ga-trang…` (phiếu bước 2–3;
  dùng `hinh.g.ts` hay chép sang `khoNong/` là việc của phiên code).
## 2026-11-22.11 — Sân Nhà của ta: dời bộ bàn trà + 4 đôn sang dưới gốc cây đào bên phải (V-20261122-217)

- Loại: cảnh 3D — **bố cục** (dời, không thêm vật mới nên miễn ảnh concept). Người dùng: "di chuyển bàn trà ở gia viên sang dưới gốc cây đào".
- `nha-ta.json`: `props` bàn trà (−7; 7,4) → (7,1; 6,6); 4 `seats` đôn giữ nguyên bố trí quanh bàn (±1,235 m): (8,335; 6,6) · (5,865; 6,6) · (7,1; 5,365) · (7,1; 7,835).
  Cây đào (9,8; 6,6) giữ nguyên: bàn cách thân 2,7 m (đôn gần nhất ≈ 1,5 m, không xuyên thân), nằm trong tán; cách rào nam ≥ 2 m, tường đông 4,4 m,
  vòng "Nông trại" (11,5; −5) xa; không đè luống (x ≤ −2,25). Chỗ cũ (−7; 7,4) thành cỏ trống (mặt nạ cỏ / điểm từ 茶 · 桌子 · 椅子 / va chạm / chỗ ngồi suy từ đặc tả, đi theo bàn).
- Luật R-NHA-5 / R-NHA-7 / R-NGOI-1: sửa ví dụ toạ độ (mã giữ nguyên); test `nhaPhamVi.test.ts` đổi ví dụ cho khớp.
- `scene:check`: Không có lỗi; từ trên vật nhà ta vẫn 7 chỗ. Ảnh: `design/screens/BanTraDao-truoc.png`, `BanTraDao-sau.png`.
- Cần code: không.
## 2026-11-22.12 — Vườn rau còn 8 ô (bỏ cột trái), cải và củ cải nhỏ lại 0,75 lần (V-20261122-219, V-20261122-220)

- Loại: dữ liệu (đặc tả cảnh) · luồng/luật. Người dùng: "bỏ 1 cột ruộng ngoài lề trái", "rau cải và củ cải hơi lớn".
- `nha-ta.json` `garden.plots`: bỏ cột sát tường tây x −8,6 (o-3 · o-6 · o-9 · o-12) → còn 2 cột × 4 hàng = 8 ô; `garden.border` thu về x −7,15 … −2,25. Mã ô còn lại giữ nguyên; bản lưu có cây ở ô đã bỏ thì bỏ qua (không hoàn hạt). R-VUON-1 12 → 8 ô.
- `cayTrongModel.ts`: `cai`, `cu-cai` width 0,56 → 0,42 (cả giai đoạn đang lớn theo vì tính tương đối).

## 2026-11-22.10 — Nhật quỹ: giờ dạng số khắc trên mặt bệ đá, bỏ nhãn viên đen nổi — ảnh concept chốt (V-212)

- Loại: concept · luồng/luật (cách hiện giờ) · Phiếu `docs/phieu_thiet_ke/2026-11-22-concept-gio-nhat-quy.md`. Ảnh Gemini 2 × 2, hai vòng
  (Claude Desktop làm trên trình duyệt; tham chiếu `design/screens/NhatQuy-gio.png`, `NhatQuy-hien-trang.png`, `design/concept/bien-ten/a-hoanh-phi.png`).
- Vòng 1 (giờ bằng chữ "Giờ Sửu": biển son / bia đá / không chữ / đèn lồng đêm) — người dùng không chọn: **"tôi muốn phần hiển thị là giờ dạng số để
  dễ hiểu"**. Vòng 2 cùng bốn chỗ gắn, giờ là số "02:01".
- Người dùng chọn **B — khắc trên bệ**: mặt trước bệ đá dưới đĩa có một ô khắc viền hoa văn góc; **số giờ:phút to** ("02:01") khắc, tô vàng ấm,
  hơi sáng; dòng nhỏ **"Giờ Sửu"** bên dưới (canh giờ hiện tại, tiếng Việt — R-HUD-4). Đĩa 12 canh giữ như cũ (ô canh đang tới sáng vàng,
  kim đồng). **Bỏ nhãn viên đen chữ kem nổi** phía trên (V-204). Bỏ A biển son trên đĩa, C huy hiệu đồng giữa đĩa, D thẻ gỗ treo.
- Khi dựng (phiên code): chữ số + "Giờ <canh>" vẽ vào mặt trước bệ (cập nhật theo phút), phông số rõ, đủ to đọc được từ chỗ đứng xem; giờ lấy như
  hiện tại. Cần đổi mô tả luật hiện giờ của nhật quỹ (nhãn nổi → khắc trên bệ, hiện cả giờ:phút) — phiên code hỏi người dùng rồi sửa sổ.
- File: `design/concept/gio-nhat-quy/b-khac-be.png` (ô chọn), `luoi-so-4kieu.png` (vòng 2), `luoi-chu-4kieu.png` (vòng 1).

## 2026-11-22.9 — Chân bậc cổng nam Khởi Nguyên Trấn: cầu tàu gỗ giữa biển mây cho vòng "Về nhà" — ảnh concept chốt (V-20261122-213)

- Loại: concept · Phiếu `docs/phieu_thiet_ke/2026-11-22-concept-chan-bac-tran.md` (đợi bởi V-20261122-208, yêu cầu (2) "di chuyển vòng sáng về
  nhà về cuối cầu thang"). Ảnh Gemini 2 × 2 (Claude Desktop làm trên trình duyệt; tham chiếu `design/screens/VongCong2-ve-nha.png`,
  `VongCong2-cong.png`, `Canh-cong-tran-vong-ve-nha.png`).
- Người dùng chọn **B — cầu tàu gỗ**: bậc đá đi xuống nối vào một bến ván gỗ nhô ra biển mây (kiểu bến thuyền mây), cột gỗ + lan can dây
  thừng hai bên, cuối bến **hai cột treo đèn lồng giấy**; vòng sáng "Về nhà" ∅ 2 m (cỡ chung 2026-11-22.7) nằm trọn trên mặt ván, ngay
  dưới chân bậc. Bỏ A đài đá tròn lan can, C đài sen đá, D sân vuông hai trụ.
- Khi dựng (phiên code, V-208): nền ván phẳng ở cao độ chân bậc, nổi trên biển mây (y −8) — cột chống chìm vào mây; đèn lồng không chữ;
  biển / chữ nổi "Về nhà" do code viết (R-HUD-4). Gần giống bến nông trại (`VongCong2-ben.png`) — dùng lại cách dựng bến nếu có.
- File: `design/concept/chan-bac-tran/b-cau-tau.png` (ô chọn), `luoi-4kieu.png` (cả 4 kiểu).

## 2026-11-22.8 — Gia viên (sân Nhà của ta): bỏ ao cá koi (V-216)

- Loại: cảnh 3D (bố cục) · luồng/luật. Người dùng 2026-11-22: "loại bỏ ao cá ở gia viên". Phiên VS Code (V-216), việc bớt vật —
  không cần concept.
- `design/scene/nha-ta.json`: bỏ khối `yardPond` (ao koi tâm (6,7; 2,2) bán kính 3,5, bờ đá model `ao-ca.glb`, 6 cá koi, lá súng,
  sen, cỏ nến — V-177) và khu "Ao cá" (2,6; −1,9) … (10,8; 6,3). Chỗ cũ là nền cỏ như quanh đó (cỏ trang trí mọc lại, không vật
  mới). Mất theo: va chạm ao, mặt nạ cỏ "ao sân", điểm từ 鱼 trên ao (sân còn 门 家 茶 菜), nước trên bản đồ (6 khu). Ao cá Nông
  trại không đổi. Code: bỏ phần cảnh `yardPond` (`web/src/scene/parts/aoSan*`), chỉ ao này dùng.
- `scene:check` không lỗi. Luật R-BANDO-2, R-NHA-1, R-NHA-5, R-NHA-7, R-VA-7, R-VAT-1, R-VUON-1 (sổ, chưa chép online). Ảnh:
  `design/screens/BoAo-giavien-truoc.png`, `BoAo-giavien-sau.png`.

## 2026-11-22.7 — Vòng sáng cổng: một cỡ chung; "Nông trại" dưới khung cổng tre (V-208)

- Loại: cảnh 3D (bố cục) · luồng/luật. Người dùng 2026-11-22: (1) vòng "Nông trại" "lại quá gần ngoài cái tôi cần là nằm dưới ngay
  khung cửa"; (3) "kích thước vòng sáng … đang quá lớn … thống nhất chung kích cỡ của các vòng sáng". Yêu cầu (2) "di chuyển phần vòng
  sáng về nhà về cuối cầu thang" (ảnh: vòng "Về nhà" cổng nam Khởi Nguyên Trấn, chiếu nghỉ đầu lối xuống núi) **chưa làm** — chân bậc
  (z 77, y −10) chìm dưới biển mây (y −8), không có nền phẳng; chờ quyết định (xem báo cáo V-208).
- Cỡ chung: mọi vòng cổng sang cảnh có chữ ở mọi cảnh bán kính **1 m** (∅ 2 m; trước 1,2 m — nửa cạnh ô `area`, mọi vòng đều chạm
  trần 1,2). Lý do: một người đứng thoải mái + nửa bước, lọt giữa hai trụ cổng tre (lòng 2,08 m); 1,1 m gần như không khác 1,2 m mà
  người dùng chê lớn; vòng nhỏ cửa nhà (`ring` 0,75, không chữ) giữ riêng. Vùng hiện nút = chính vòng tròn (trước: cả ô `area`).
  Đặc tả: `PORTAL_RING` / trường `portalRing` (mặc định 1, cảnh nào đặt khác → `scene:check` báo); vòng có chữ mà có `ring` riêng,
  hoặc `area` hẹp hơn ∅ 2 m → báo.
- Nhà của ta: vòng "Nông trại" tâm (11,5; −5) giữa hai trụ cổng tre (trước (8,8; −5)), `area` (10,5; −6) … (12,5; −4); chữ nổi nâng
  `labelY` 4,6 m lên trên mái cổng (ở 2,5 m bị biển "Nông trại" che lấp ló). Cổng: `blockShift: 1.15` (trường mới, mặc định 0 = như
  V-200) — hộp chặn dời ra ngay sau vòng phía lối đất + hai thành mỏng hai bên lòng cổng: bước vào vòng dưới khung được, không ra
  ngoài. Từ Nông trại về đứng (9,2; −5) trước vòng nhìn tây (trước (6,4; −5)). Nông trại: vòng "Về nhà" giữ (−21; −1,5), chỉ nhỏ lại.
- `scene:check` không lỗi. Luật R-HANH-4, R-NHA-1, R-NHA-5, R-NONG-1, R-BANDO-2 (sổ, chưa chép online). Ảnh:
  `design/screens/VongCong2-cong.png`, `VongCong2-ben.png` (bến nông trại), `VongCong2-ve-nha.png` (bậc trấn chìm vào biển mây).

## 2026-11-22.6 — Thỏ, ngỗng, vịt cho Tripo: bộ ảnh 4 góc (V-197)

- Loại: ảnh 4 góc model (dữ liệu) · Phiếu `docs/phieu_thiet_ke/2026-11-22-anh-{tho,ngong,vit}.md`. Ảnh Gemini (Claude Desktop làm trên trình
  duyệt, mỗi con một chat, tham chiếu `design/concept/nong-trai-nha/ga-dich.png` + `design/models/anh/nhan-vat-truoc.png`) — cùng kiểu gà
  vinyl tròn mịn (2026-11-20.2).
- 3 con, mỗi con `design/models/anh/<mã>-{truoc,trai,sau,phai,so-co}.png` (bên phải = lật gương bên trái; `so-co` chỉ để duyệt tỉ lệ): Thỏ trắng `tho` (0,35 m) · Ngỗng trắng `ngong` (0,6 m) · Vịt trắng `vit` (0,45 m).
  Người dùng duyệt từng con. Ngỗng: ảnh trước thiếu u mỏ (ảnh bên có), ảnh so cỡ vẽ to hơn — vào game co về 0,6 m. Thỏ xám nâu = code tô lại
  màu thân như gà nâu.
- Sửa (cùng ngày): ảnh ngỗng / vịt sau `chot` có mảng xám phẳng trên thân (tách nền #DDDDDD loang vào bóng xám của thân trắng) →
  chuẩn hoá lại không thay điểm ảnh nền: dán nguyên ảnh Gemini (đã xoá sao góc), cùng hệ số / đáy như `chot`. Thỏ, 8 cây không bị.
- Bước kế (người dùng): Tripo H3.1, texture 2K, Triangle, ~10 000 mặt, **không Rig** (chân / thân cử động trong shader như gà), PBR tắt,
  Remove Lighting tắt — Front `<mã>-truoc` · Back `<mã>-sau` · Left ← `<mã>-phai` · Right ← `<mã>-trai`; xuất `C:\ai3d\tripo\<mã>.glb`
  → báo phiên VS Code "<con> xong Tripo".

## 2026-11-22.5 — Nông trại: bớt cây, chỉ giữ điểm nhấn (V-20261122-210)

- Loại: cảnh 3D — ngoại hình (bớt vật; miễn ảnh concept) · Người dùng: "ở nông trại đang quá nhiều cây không cần hãy loại bỏ bớt".
- `design/scene/nong-trai.json` `trees.groves`: **11 cây → 3** (2 tùng + 9 trúc mao → 1 tùng + 2 trúc mao). Giữ tùng (0, −11) cạnh thùng thức ăn
  (bóng mát phía bắc, `R-NONG-14` vẫn đúng) và một khóm trúc 2 cây men rìa đông sau hàng rào làm nền. Bỏ: tùng (−10, −6.6) chắn lối ra Bến mây,
  khóm trúc (−6.8, −9.4) và (8.6, 7.8) giữa bãi cỏ / sát chuồng bò. Không đụng rào, luống, bến, vòng sáng.
- Kiểm: `scene:check` không có lỗi; test các file nhắc `nong-trai` đạt.
- Ảnh: `design/screens/BotCay-nong-truoc.png`, `BotCay-nong-sau.png`.
- File: `design/scene/nong-trai.json`.
## 2026-11-22.5 — Rau củ vườn bằng model Tripo, đủ 8 loại (V-20261122-209)

- Loại: model 3D (tài nguyên) · cảnh 3D ngoại hình · Đáp ứng V-179 (`docs/phieu_thiet_ke/2026-11-21-anh-cay-README.md`) — người dùng chê cây vẽ khối.
- 8 model Tripo người dùng tạo (Cải ngọt, Củ cải, Ngô, Lúa, Bí đỏ, Hoa cúc, Dưa hấu, Trà/chè) → `design/models/cay-<mã>.glb`: texture 512, không-sáng,
  ~2 850 tam giác (Lúa 3 202), 69–117 KB mỗi file (`model:clean` thêm cờ `--tam-giac`). Dòng giấy phép `design/models/LICENSES.md`.
- Cách vẽ: **đang lớn + chín** = model (đang lớn = 0,6 cỡ chín), **vừa gieo + mầm** giữ hình code. Mỗi loại một `InstancedMesh` (`scene/cayTrongModel.ts`):
  4 khóm / luống (cải, củ cải, lúa, cúc), 2 (ngô, trà), 1 (bí, dưa); khóm nằm trong luống 1,6 m. Nảy / nảy mạnh / quả bay khi thu giữ nguyên.
  Không đổi đặc tả cảnh. Mất gió lay lá ở cây model (vật liệu không-sáng của model).
- Đo Canvas 3D `?vung=nha-ta&dang=vuon-rau&chin=12` (12 luống chín + bảng mẫu 8 × 4): 47 → 59 draw call, 80 k → 291 k tam giác (riêng 12 luống ≈ 104 k);
  SwiftShader (giả máy yếu) 20 → 20 fps, GPU máy tính ~120 fps cả hai. Chưa đo điện thoại thật.
- Ảnh: `design/screens/RauModel-truoc.png`, `RauModel-sau.png`.
## 2026-11-22.5 — Vòng sáng cổng: một cỡ chung; "Nông trại" dưới khung cổng tre; "Về nhà" cuối bến (V-208)
## 2026-11-22.6 — Vòng sáng cổng: một cỡ chung; "Nông trại" dưới khung cổng tre (V-208)

- Loại: cảnh 3D (bố cục) · luồng/luật. Người dùng 2026-11-22: (1) vòng "Nông trại" "lại quá gần ngoài cái tôi cần là nằm dưới ngay
  khung cửa"; (3) "kích thước vòng sáng … đang quá lớn … thống nhất chung kích cỡ của các vòng sáng". Yêu cầu (2) "di chuyển phần vòng
  sáng về nhà về cuối cầu thang" (ảnh: vòng "Về nhà" cổng nam Khởi Nguyên Trấn, chiếu nghỉ đầu lối xuống núi) **chưa làm** — chân bậc
  (z 77, y −10) chìm dưới biển mây (y −8), không có nền phẳng; chờ quyết định (xem báo cáo V-208).
- Cỡ chung: mọi vòng cổng sang cảnh có chữ ở mọi cảnh bán kính **1 m** (∅ 2 m; trước 1,2 m — nửa cạnh ô `area`, mọi vòng đều chạm
  trần 1,2). Lý do: một người đứng thoải mái + nửa bước, lọt giữa hai trụ cổng tre (lòng 2,08 m); 1,1 m gần như không khác 1,2 m mà
  người dùng chê lớn; vòng nhỏ cửa nhà (`ring` 0,75, không chữ) giữ riêng. Vùng hiện nút = chính vòng tròn (trước: cả ô `area`).
  Đặc tả: `PORTAL_RING` / trường `portalRing` (mặc định 1, cảnh nào đặt khác → `scene:check` báo); vòng có chữ mà có `ring` riêng,
  hoặc `area` hẹp hơn ∅ 2 m → báo.
- Nhà của ta: vòng "Nông trại" tâm (11,5; −5) giữa hai trụ cổng tre (trước (8,8; −5)), `area` (10,5; −6) … (12,5; −4); chữ nổi nâng
  `labelY` 4,6 m lên trên mái cổng (ở 2,5 m bị biển "Nông trại" che lấp ló). Cổng: `blockShift: 1.15` (trường mới, mặc định 0 = như
  V-200) — hộp chặn dời ra ngay sau vòng phía lối đất + hai thành mỏng hai bên lòng cổng: bước vào vòng dưới khung được, không ra
  ngoài. Từ Nông trại về đứng (9,2; −5) trước vòng nhìn tây (trước (6,4; −5)). Nông trại: vòng "Về nhà" giữ (−21; −1,5), chỉ nhỏ lại.
- `scene:check` không lỗi. Luật R-HANH-4, R-NHA-1, R-NHA-5, R-NONG-1, R-BANDO-2 (sổ, chưa chép online). Ảnh:
  `design/screens/VongCong2-cong.png`, `VongCong2-ben.png` (bến nông trại), `VongCong2-ve-nha.png` (bậc trấn chìm vào biển mây).

## 2026-11-22.4 — Hình tab Trang phục của Túi đồ (V-164)

- Loại: hình minh hoạ (dữ liệu) · Phiếu `docs/phieu_thiet_ke/2026-11-21-hinh-tab-trang-phuc.md`. Ảnh Gemini (Claude Desktop làm trên trình duyệt,
  tham chiếu đàn tranh + `tui-do.png` + `thu.png`), 3 lượt: áo gấp (người dùng: vẽ lại — trông như áo choàng tắm) → áo treo giá tre → **bỏ giá**.
- Chốt **bản 8**: áo hanfu học trò xanh ngọc nhạt, hai tay áo xoè chéo xuống, cổ giao lĩnh lót kem, đai son thắt nơ to — không giá / móc.
  `design/icons/nguon/trang-phuc.png` → `xuat/trang-phuc.webp` (160); dòng `design/icons/hinh.json` (`trang-phuc`, nhóm `nut-noi`, đợt 3).
- Áp: phiên code `cd web && npm run hinh` → tab Trang phục tự hiện (`web/src/ui/bagPanel.ts` `OUTFIT`), không cần sửa code.

## 2026-11-22.3 — Biển tên công trình: hoành phi sơn son chạm mây — ảnh concept chốt (V-188)

- Loại: concept · Phiếu `docs/phieu_thiet_ke/2026-11-22-concept-bien-ten.md`. Ảnh Gemini 2 × 2 (Claude Desktop làm trên trình duyệt; tham chiếu
  `design/concept/gia-vien-moi/san-nha.png`, `design/concept/cong-nong-trai/cong-tre-mai-rom.png`).
- Người dùng chọn **A — hoành phi (横匾) sơn son**: tấm gỗ đỏ sơn mài dày, bo góc, **viền chạm mây vàng nổi**, hai **tai mây** ở hai đầu, ô giữa
  **kem trơn** để code viết tên tiếng Việt (R-HUD-4), treo bằng hai dây vàng thắt nút. Bỏ B bảng gỗ treo dây, C biển có mái ngói, D cuộn giấy.
- **Cỡ (người dùng: "quá lớn" — biển quá to so với nhà):** khi dựng, biển **nhỏ lại** — rộng ≈ bề ngang cửa chính (không tràn sang hai bên cửa),
  cao ≈ 0,4 × rộng; ô ảnh nhỏ góc trái (biển trên cửa) chỉ minh hoạ chỗ treo, không theo cỡ đó.
- File: `design/concept/bien-ten/a-hoanh-phi.png` (ô chọn), `4-kieu.png` (cả 4 kiểu). Thay biển phẳng nâu đen viền vàng hiện tại (`web/src/scene/signAtlas.ts`).

## 2026-11-22.2 — Thông báo & gợi ý thao tác: kiểu "vật phẩm bay" — ảnh concept chốt (V-201)

- Loại: concept · giao diện · Phiếu `docs/phieu_thiet_ke/2026-11-22-concept-thong-bao.md`. Ảnh Gemini 2 × 2 (Claude Desktop làm trên trình duyệt;
  tham chiếu `design/screens/GoiY-dai-dinh-hien-trang.png`, `BaoQuat-TrangTri-ngang.png`, `design/concept/tui-do-kieu-moly/giay-son.png`).
- Người dùng chọn **D — vật phẩm bay kiểu nhập vai** (bỏ A thẻ cuộn giấy, B dải lụa treo, C khung gỗ chạm): (a) báo sự kiện thoáng qua **không
  khung** — hình món to bay lên giữa màn có vầng sáng vàng + lấp lánh, tên + số lượng ngay dưới ("Cá chép x1", chữ trắng viền tối), rồi thu
  nhỏ bay theo vệt chấm vào nút Túi đồ; (b) gợi ý thao tác thường trực = **hàng ô phím tròn nhỏ ở đáy màn** + nhãn ngắn ("E Câu cá · Space
  Nhảy"), thay mọi dải / viên thuốc trắng (kiểm kê chỗ dùng trong phiếu).
- File: `design/concept/thong-bao/d-vat-pham-bay.png` (ô chọn), `4-kieu.png` (cả 4 kiểu đã so). Chữ trong ảnh là minh hoạ; ấn son kiểu chữ Hán
  ở các ô khác không dùng (R-HUD-4).
- Cần thiết kế tiếp (`/ui-design`): số đo, thời gian (hiện / bay / tắt), xếp hàng nhiều món, kiểu báo lỗi ("Không đặt được", "thiếu hạt") cho
  cùng hệ, màn dọc; rồi `/ui-apply` thay `gardenHud.toast`, `decorHud.toast`/`setHint`, `gardenRing` hint, `.sp-toast`, `.ch-toast`, `.mm-hint`…

## 2026-11-22.1 — Rau củ chín cho Tripo: bộ ảnh 4 góc 8 loại cây (V-179)

- Loại: ảnh 4 góc model (dữ liệu) · Phiếu `docs/phieu_thiet_ke/2026-11-21-anh-cay-*.md` (README `2026-11-21-anh-cay-README.md`). Ảnh Gemini
  (Claude Desktop làm trên trình duyệt, mỗi cây một chat, tham chiếu `design/concept/gia-vien-moi/san-nha.png` + `design/models/anh/nhan-vat-truoc.png`).
- 8 cây, mỗi cây `design/models/anh/cay-<mã>-{truoc,trai,sau,phai,so-co}.png` (bên phải = lật gương bên trái; `so-co` chỉ để duyệt tỉ lệ):
  Cải ngọt `cay-cai` · Củ cải `cay-cu-cai` · Bí đỏ `cay-bi` · Dưa hấu `cay-dua` · Ngô `cay-ngo` · Lúa `cay-lua` · Hoa cúc `cay-cuc` · Trà `cay-tra`. Người dùng duyệt từng cây; dưa hấu vẽ lại ảnh sau cho khớp ảnh trước.
- Lưu ý: ảnh `so-co` vẽ cây to hơn cỡ thật ở cải, củ cải, bí, dưa, cúc — khi đặt vào game co theo cỡ mét trong phiếu (0,35 / 0,35 / 0,5 / 0,4 /
  1,6 / 0,9 / 0,5 / 0,8 m). Ngô, lúa lá mảnh — Tripo có thể làm lá dày.
- Bước kế (người dùng): Tripo H3.1, 2K, Triangle, ~8 000 mặt, không Rig — Front `cay-<mã>-truoc` · Back `cay-<mã>-sau` · Left ← `cay-<mã>-phai` ·
  Right ← `cay-<mã>-trai`; xuất `C:\ai3d\tripo\cay-<mã>-lowpoly.glb` → báo phiên VS Code "cây <mã> xong Tripo".
## 2026-11-22.2 — Vòng sáng Nông trại vào trong sân, trước cổng tre; lòng cổng chặn (V-200)

- Loại: cảnh 3D · luồng/luật. Người dùng chốt lại (2026-11-22, kèm ảnh cổng tre): "tôi muốn vòng sáng vào nông trại phải trước cửa và
  không cho phép người dùng đi qua cổng ra ngoài" — **ngược với concept 2026-11-21.39** (vòng nằm hẳn ngoài cổng trên lối đất).
- Chốt: vòng sáng "Nông trại" **trong sân, ngay trước cổng tre**, giữa lối đất, tâm (8,8; −5) (trước: (14,4; −5) ngoài tường), mép vòng
  cách mặt trong tường ≈ 1,25 m; **lòng cổng tre chặn** bằng hộp va chạm thấp (không che camera) — cánh tre vẫn mở, vẫn nhìn thấy lối đất
  ngoài kia nhưng không bước ra được. Từ Nông trại về → đứng (6,4; −5) cạnh vòng, nhìn tây về sân (trước: (9,2; −5)).
- Đặc tả: `design/scene/nha-ta.json` (`portals` nong-trai; cổng tường đông `gate.blocked: true` — trường mới, mặc định lối thông).
  Luật R-NHA-1, R-NHA-5, R-NONG-1, R-BANDO-2. Ảnh: `design/screens/VongCong-truoc.png`, `VongCong-sau.png`.

## 2026-11-21.40 — Góc nhìn khi ngồi: toàn cảnh nghiêng (bỏ góc mắt thấy hai tay) — ảnh concept chốt (V-181)

- Loại: concept · luồng · Phiếu `docs/phieu_thiet_ke/2026-11-21-concept-goc-ngoi.md`. Ảnh Gemini (Claude Desktop làm trên trình duyệt người
  dùng; tham chiếu `design/concept/gia-vien-moi/san-nha.png`, `design/models/anh/nhan-vat-truoc.png`, `design/concept/tui-do-kieu-moly/giay-son.png`).
- Người dùng chọn **C — toàn cảnh** (bỏ A sau vai, B chính diện): ngồi (Tĩnh toạ, bồ đoàn, án thư / bàn trà / đôn, ghế bàn chơi…) → camera
  **lùi xa, chếch 3/4 cạnh bên, hơi cao**, thấy **trọn nhân vật ngồi nhỏ giữa không gian** (bàn, ao, hoa quanh), không góc mắt, **không tay
  nổi**; bảng chọn (Đọc sách · Sổ từ · Nhiệm vụ) là **cuộn giấy treo dọc bên trái màn** (trục gỗ son, 3 ô hình đất sét), HUD khác giữ.
- File: `design/concept/goc-ngoi/toan-canh.png`. Bản bỏ: `C:/ai3d/gemini/ra/goc-ngoi/huong-{a,b}-1.png`.
- Đổi luật (phiên code hỏi người dùng rồi sửa sổ): R-DIEU-7 (góc nhìn lúc ngồi từ mắt nhân vật, hai bàn tay cầm cuộn), R-ON-8 (cuộn bảng chọn
  trong tay), R-NGOI-1 / R-VA-4 / R-GIAO-1 nếu nêu góc mắt. Cần phiếu `/ui-design` cho cuộn bảng chọn treo trái (dọc + ngang) trước khi dựng HUD.

## 2026-11-21.39 — Cửa ra Nông trại ở tường đông sân nhà: cổng tre mái rơm — ảnh concept chốt (V-180)

- Loại: concept · Phiếu `docs/phieu_thiet_ke/2026-11-21-concept-cong-nong-trai.md`. Ảnh Gemini (Claude Desktop làm trên trình duyệt người
  dùng, tham chiếu `design/concept/gia-vien-moi/san-nha.png`, `design/screens/GiaVien-moi-vao.png`).
- Người dùng chọn sau 3 lượt (A cổng mái ngói · B cổng trăng lớn · C cổng tre mộc → "cổng tre nhưng cần nhiều phương án" → 4 kiểu cổng
  tre → chọn mái rơm). Chốt: thay cổng trăng nhỏ ở tường đông bằng **cổng tre cao ~3,5 m, rộng ~2,5 m** (cao hơn hẳn nhân vật 2,1 m):
  hai cột tre to buộc dây thừng, **mái rơm nhỏ hai mái** trên cùng, xà ngang có thanh chống chéo, **biển gỗ trống treo hai dây** dưới xà
  (chữ tiếng Việt "Nông trại" do code viết), **hai cánh tre đan** mở; tường vôi hai bên giữ nguyên, cổng cắt qua tường. **Vòng sáng
  Nông trại nằm hẳn ngoài cổng** trên lối đất dẫn ra ruộng (không bị tường cắt).
- File: `design/concept/cong-nong-trai/cong-tre-mai-rom.png` (bản chốt), `cong-tre-4-kieu.png` (4 kiểu cổng tre đã so). Bản bỏ:
  `C:/ai3d/gemini/ra/cong-nong-trai/huong-{a,b,c}-1.png`.
- Cần code / đặc tả (phiên `/canh` hoặc `/lead`): kiểu cổng tre mái rơm (dựng khối low-poly hoặc model), dời vòng sáng cổng sang ngoài tường
  đông trong `design/scene/nha-ta*.json`, biển "Nông trại" trên tấm gỗ treo.

## 2026-11-21.38 — Dấu từ ở vật xa: hình tròn nổi có sách mở — ảnh concept chốt (V-176)

- Loại: concept · Phiếu `docs/phieu_thiet_ke/2026-11-21-concept-bong-tu.md`. Ảnh Gemini (Claude Desktop làm trên trình duyệt người dùng,
  tham chiếu `design/screens/BongTu-vuon-rau.png`, `PhimTu-bong-ngang.png`, `design/concept/tui-do-kieu-moly/giay-son.png`).
- Người dùng chọn sau 4 lượt: vấn đề là **vật ở xa** (chấm tròn 12 px khó thấy), chỉ cần **một ký hiệu chung** báo "có từ mới để học",
  không cần cho biết là từ gì. Chốt: **hình tròn nổi** — đĩa kem dày kiểu đất sét, viền son, bóng đổ nhẹ, đuôi nhọn chỉ xuống vật, ruột
  là **cuốn sách mở**; mọi vật học được dùng cùng một dấu, cỡ cố định trên màn (~ đầu ngón tay), nhấp nhô nhẹ.
- File: `design/concept/bong-tu/tron-sach-mo.png` (cảnh), `tron-sach-mo-phong-to.png` (dấu phóng to), `tron-moi-4-kieu.png` (4 kiểu đã so:
  chấm than · sách mở · sao · dấu cộng). Lượt bỏ: thẻ có hình / đèn lồng / vòng sáng + biển gỗ (khi lại gần), huy hiệu hình / cột sáng /
  đồng xu chữ (xa), bút lông / ngọc bội / bong bóng "…" / sao.
- Cần code (phiên `/lead`): thay chấm xa 12 px (V-162/167) bằng dấu tròn sách mở; chưa định: từ đã nhặt thì ẩn dấu hay đổi dấu mờ;
  khoảng cách đổi dấu xa → bong bóng gần giữ như cũ. Hình dấu cần vẽ thành icon (`/ui-design` phiếu hình) trước khi áp.

## 2026-11-21.37 — Gia viên (sân Nhà của ta) diện mạo mới: ảnh concept chốt (V-177)

- Loại: concept (cảnh 3D) · Ảnh Gemini (Claude Desktop, từ phiếu `docs/phieu_thiet_ke/2026-11-21-concept-bong-tu.md` bản A) →
  `design/concept/gia-vien-moi/san-nha.png`. Người dùng 2026-11-21: "tôi muốn chuyển hướng xây gia viên như ảnh này" — chọn lấy
  **diện mạo sân nhà** + **đồ trong sân** (KHÔNG lấy kiểu bong bóng từ / thanh công cụ trong ảnh).
- Diện mạo: sân vuông có **tường bao trắng lợp ngói xám** sau nhà và hai bên, **hoa đào hồng** góc sân, **trúc** dày phía sau tường, nhà
  ngói xám cửa gỗ chạm + hai đèn lồng, bậc đá trước nhà, **lối đá lát xám** thẳng từ người tới cửa, cỏ xanh mềm.
- Đồ trong sân: **luống rau** bên trái lối (đất nâu viền cuội, rau thật: cải, cà rốt, bắp cải), **bộ bàn trà gỗ + 4 ghế đẩu + ấm chén**
  góc trái trước, **ao cá koi bờ đá xám to** bên phải lối (lá súng, sen, bồn bồn, cá chép đỏ).
- Cần code: `/canh` dựng lại sân theo ảnh (giữ cơ chế: 12 ô vườn, vòng sáng Nông trại / Bến mây / cửa vào nhà, vùng đặt trang trí).

## 2026-11-21.36 — Hình từ vựng HSK lô 31/31 (V-157)

- Loại: hình minh hoạ (dữ liệu) · Phiếu `docs/phieu_thiet_ke/2026-11-21-hinh-tu-hsk-31.md`. Ảnh Gemini — **một ảnh lưới** (Claude Desktop làm trên trình duyệt
  người dùng, 4 ảnh tham chiếu như lô 01) → `cat_luoi.py` cắt → `chot`.
- 4 hình `design/icons/nguon/tu-*.png` → `xuat/tu-*.webp`: 准备 tu-51c6-5907 · 走 tu-8d70 · 最 tu-6700 · 左边 tu-5de6-8fb9. Dòng mới `design/icons/hinh.json` (nhóm `tu-vung`, đợt `hsk-31`).
- Lô cuối 4 từ — lưới 2 × 2 (đầu câu lệnh đổi 10 → 4 ô, khổ vuông).
- Chưa áp vào thẻ từ / Sổ từ — phiên code `/ui-apply`.

## 2026-11-21.35 — Hình từ vựng HSK lô 30/31 (V-157)

- Loại: hình minh hoạ (dữ liệu) · Phiếu `docs/phieu_thiet_ke/2026-11-21-hinh-tu-hsk-30.md`. Ảnh Gemini — **một ảnh lưới** (Claude Desktop làm trên trình duyệt
  người dùng, 4 ảnh tham chiếu như lô 01) → `cat_luoi.py` cắt → `chot`.
- 10 hình `design/icons/nguon/tu-*.png` → `xuat/tu-*.webp`: 远 tu-8fdc · 运动 tu-8fd0-52a8 · 再 tu-518d · 早上 tu-65e9-4e0a · 丈夫 tu-4e08-592b · 找 tu-627e · 着 tu-7740 · 真 tu-771f · 正在 tu-6b63-5728 · 知道 tu-77e5-9053. Dòng mới `design/icons/hinh.json` (nhóm `tu-vung`, đợt `hsk-30`).
- 早上 vẽ thành cả cảnh có nền (mái nhà, trời), 远 là khoảnh đồi có nền đất — người dùng vẫn chốt.
- Chưa áp vào thẻ từ / Sổ từ — phiên code `/ui-apply`.

## 2026-11-21.34 — Hình từ vựng HSK lô 29/31 (V-157)

- Loại: hình minh hoạ (dữ liệu) · Phiếu `docs/phieu_thiet_ke/2026-11-21-hinh-tu-hsk-29.md`. Ảnh Gemini — **một ảnh lưới** (Claude Desktop làm trên trình duyệt
  người dùng, 4 ảnh tham chiếu như lô 01) → `cat_luoi.py` cắt → `chot`.
- 10 hình `design/icons/nguon/tu-*.png` → `xuat/tu-*.webp`: 也 tu-4e5f · 一下 tu-4e00-4e0b · 已经 tu-5df2-7ecf · 一起 tu-4e00-8d77 · 意思 tu-610f-601d · 因为…所以 tu-56e0-4e3a-6240-4ee5 · 阴 tu-9634 · 游泳 tu-6e38-6cf3 · 右边 tu-53f3-8fb9 · 鱼 tu-9c7c. Dòng mới `design/icons/hinh.json` (nhóm `tu-vung`, đợt `hsk-29`).
- Chưa áp vào thẻ từ / Sổ từ — phiên code `/ui-apply`.

## 2026-11-21.33 — Hình từ vựng HSK lô 28/31 (V-157)

- Loại: hình minh hoạ (dữ liệu) · Phiếu `docs/phieu_thiet_ke/2026-11-21-hinh-tu-hsk-28.md`. Ảnh Gemini — **một ảnh lưới** (Claude Desktop làm trên trình duyệt
  người dùng, 4 ảnh tham chiếu như lô 01) → `cat_luoi.py` cắt → `chot`.
- 10 hình `design/icons/nguon/tu-*.png` → `xuat/tu-*.webp`: 笑 tu-7b11 · 新 tu-65b0 · 姓 tu-59d3 · 休息 tu-4f11-606f · 雪 tu-96ea · 颜色 tu-989c-8272 · 眼睛 tu-773c-775b · 羊肉 tu-7f8a-8089 · 药 tu-836f · 要 tu-8981. Dòng mới `design/icons/hinh.json` (nhóm `tu-vung`, đợt `hsk-28`).
- Chưa áp vào thẻ từ / Sổ từ — phiên code `/ui-apply`.

## 2026-11-21.32 — Hình từ vựng HSK lô 27/31 (V-157)

- Loại: hình minh hoạ (dữ liệu) · Phiếu `docs/phieu_thiet_ke/2026-11-21-hinh-tu-hsk-27.md`. Ảnh Gemini — **một ảnh lưới** (Claude Desktop làm trên trình duyệt
  người dùng, 4 ảnh tham chiếu như lô 01) → `cat_luoi.py` cắt → `chot`.
- 10 hình `design/icons/nguon/tu-*.png` → `xuat/tu-*.webp`: 玩 tu-73a9 · 晚上 tu-665a-4e0a · 往 tu-5f80 · 为什么 tu-4e3a-4ec0-4e48 · 问 tu-95ee · 问题 tu-95ee-9898 · 西瓜 tu-897f-74dc · 希望 tu-5e0c-671b · 洗 tu-6d17 · 小时 tu-5c0f-65f6. Dòng mới `design/icons/hinh.json` (nhóm `tu-vung`, đợt `hsk-27`).
- 晚上 / 为什么 / 问 / 问题 / 洗: tách nền ngưỡng chặt để giữ sao, bong bóng dấu hỏi, bọt xà phòng.
- Chưa áp vào thẻ từ / Sổ từ — phiên code `/ui-apply`.

## 2026-11-21.31 — Hình từ vựng HSK lô 26/31 (V-157)

- Loại: hình minh hoạ (dữ liệu) · Phiếu `docs/phieu_thiet_ke/2026-11-21-hinh-tu-hsk-26.md`. Ảnh Gemini — **một ảnh lưới** (Claude Desktop làm trên trình duyệt
  người dùng, 4 ảnh tham chiếu như lô 01) → `cat_luoi.py` cắt → `chot`.
- 10 hình `design/icons/nguon/tu-*.png` → `xuat/tu-*.webp`: 手机 tu-624b-673a · 说话 tu-8bf4-8bdd · 送 tu-9001 · 虽然…但是 tu-867d-7136-4f46-662f · 它 tu-5b83 · 踢足球 tu-8e22-8db3-7403 · 题 tu-9898 · 跳舞 tu-8df3-821e · 外 tu-5916 · 完 tu-5b8c. Dòng mới `design/icons/hinh.json` (nhóm `tu-vung`, đợt `hsk-26`).
- 虽然但是 / 完 / 跳舞 / 说话: tách nền ngưỡng chặt để giữ giọt mưa, dấu tích, nốt nhạc, bong bóng. 踢足球: xoá nền kẹt trong khung gôn.
- Chưa áp vào thẻ từ / Sổ từ — phiên code `/ui-apply`.

## 2026-11-21.30 — Hình từ vựng HSK lô 25/31 (V-157)

- Loại: hình minh hoạ (dữ liệu) · Phiếu `docs/phieu_thiet_ke/2026-11-21-hinh-tu-hsk-25.md`. Ảnh Gemini — **một ảnh lưới** (Claude Desktop làm trên trình duyệt
  người dùng, 4 ảnh tham chiếu như lô 01) → `cat_luoi.py` cắt → `chot`.
- 10 hình `design/icons/nguon/tu-*.png` → `xuat/tu-*.webp`: 去年 tu-53bb-5e74 · 让 tu-8ba9 · 日 tu-65e5 · 上班 tu-4e0a-73ed · 身体 tu-8eab-4f53 · 生病 tu-751f-75c5 · 生日 tu-751f-65e5 · 时间 tu-65f6-95f4 · 事情 tu-4e8b-60c5 · 手表 tu-624b-8868. Dòng mới `design/icons/hinh.json` (nhóm `tu-vung`, đợt `hsk-25`).
- 日 / 身体 (và 晴 lô 24): tách nền ngưỡng chặt để giữ tia nắng / vạch toả sáng; 让: xoá nền kẹt trong cổng.
- Chưa áp vào thẻ từ / Sổ từ — phiên code `/ui-apply`.

## 2026-11-21.29 — Hình từ vựng HSK lô 24/31 (V-157)

- Loại: hình minh hoạ (dữ liệu) · Phiếu `docs/phieu_thiet_ke/2026-11-21-hinh-tu-hsk-24.md`. Ảnh Gemini — **một ảnh lưới** (Claude Desktop làm trên trình duyệt
  người dùng, 4 ảnh tham chiếu như lô 01) → `cat_luoi.py` cắt → `chot`.
- 10 hình `design/icons/nguon/tu-*.png` → `xuat/tu-*.webp`: 女 tu-5973 · 旁边 tu-65c1-8fb9 · 跑步 tu-8dd1-6b65 · 便宜 tu-4fbf-5b9c · 票 tu-7968 · 妻子 tu-59bb-5b50 · 起床 tu-8d77-5e8a · 千 tu-5343 · 铅笔 tu-94c5-7b14 · 晴 tu-6674. Dòng mới `design/icons/hinh.json` (nhóm `tu-vung`, đợt `hsk-24`).
- 千: xoá nền kẹt trong quai giỏ. 票: con dấu tròn trên vé giống hoạ tiết chữ 'thọ' — người dùng chấp nhận.
- Chưa áp vào thẻ từ / Sổ từ — phiên code `/ui-apply`.

## 2026-11-21.28 — Hình từ vựng HSK lô 23/31 (V-157)

- Loại: hình minh hoạ (dữ liệu) · Phiếu `docs/phieu_thiet_ke/2026-11-21-hinh-tu-hsk-23.md`. Ảnh Gemini — **một ảnh lưới** (Claude Desktop làm trên trình duyệt
  người dùng, 4 ảnh tham chiếu như lô 01) → `cat_luoi.py` cắt → `chot`.
- 10 hình `design/icons/nguon/tu-*.png` → `xuat/tu-*.webp`: 卖 tu-5356 · 慢 tu-6162 · 忙 tu-5fd9 · 每 tu-6bcf · 妹妹 tu-59b9-59b9 · 门 tu-95e8 · 面条 tu-9762-6761 · 男 tu-7537 · 您 tu-60a8 · 牛奶 tu-725b-5976. Dòng mới `design/icons/hinh.json` (nhóm `tu-vung`, đợt `hsk-23`).
- 门: xoá nền kẹt dưới vòm cổng. 每 mất giọt nước tưới (nhạt).
- Chưa áp vào thẻ từ / Sổ từ — phiên code `/ui-apply`.

## 2026-11-21.27 — Hình từ vựng HSK lô 22/31 (V-157)

- Loại: hình minh hoạ (dữ liệu) · Phiếu `docs/phieu_thiet_ke/2026-11-21-hinh-tu-hsk-22.md`. Ảnh Gemini — **một ảnh lưới** (Claude Desktop làm trên trình duyệt
  người dùng, 4 ảnh tham chiếu như lô 01) → `cat_luoi.py` cắt → `chot`.
- 10 hình `design/icons/nguon/tu-*.png` → `xuat/tu-*.webp`: 可以 tu-53ef-4ee5 · 课 tu-8bfe · 快 tu-5feb · 快乐 tu-5feb-4e50 · 累 tu-7d2f · 离 tu-79bb · 两 tu-4e24 · 零 tu-96f6 · 路 tu-8def · 旅游 tu-65c5-6e38. Dòng mới `design/icons/hinh.json` (nhóm `tu-vung`, đợt `hsk-22`).
- 离 / 两: cắt tay theo cột đều (cat_luoi gộp nhầm cây vào ô táo); 离 mất nét chấm. 零 vẽ nửa người. 旅游: xoá dấu sao Gemini ở góc.
- Chưa áp vào thẻ từ / Sổ từ — phiên code `/ui-apply`.

## 2026-11-21.26 — Hình từ vựng HSK lô 21/31 (V-157)

- Loại: hình minh hoạ (dữ liệu) · Phiếu `docs/phieu_thiet_ke/2026-11-21-hinh-tu-hsk-21.md`. Ảnh Gemini — **một ảnh lưới** (Claude Desktop làm trên trình duyệt
  người dùng, 4 ảnh tham chiếu như lô 01) → `cat_luoi.py` cắt → `chot`.
- 10 hình `design/icons/nguon/tu-*.png` → `xuat/tu-*.webp`: 姐姐 tu-59d0-59d0 · 介绍 tu-4ecb-7ecd · 进 tu-8fdb · 近 tu-8fd1 · 就 tu-5c31 · 觉得 tu-89c9-5f97 · 咖啡 tu-5496-5561 · 开始 tu-5f00-59cb · 考试 tu-8003-8bd5 · 可能 tu-53ef-80fd. Dòng mới `design/icons/hinh.json` (nhóm `tu-vung`, đợt `hsk-21`).
- Chưa áp vào thẻ từ / Sổ từ — phiên code `/ui-apply`.

## 2026-11-21.25 — Hình từ vựng HSK lô 20/31 (V-157)

- Loại: hình minh hoạ (dữ liệu) · Phiếu `docs/phieu_thiet_ke/2026-11-21-hinh-tu-hsk-20.md`. Ảnh Gemini — **một ảnh lưới** (Claude Desktop làm trên trình duyệt
  người dùng, 4 ảnh tham chiếu như lô 01) → `cat_luoi.py` cắt → `chot`.
- 10 hình `design/icons/nguon/tu-*.png` → `xuat/tu-*.webp`: 孩子 tu-5b69-5b50 · 好吃 tu-597d-5403 · 黑 tu-9ed1 · 红 tu-7ea2 · 欢迎 tu-6b22-8fce · 回答 tu-56de-7b54 · 机场 tu-673a-573a · 鸡蛋 tu-9e21-86cb · 件 tu-4ef6 · 教室 tu-6559-5ba4. Dòng mới `design/icons/hinh.json` (nhóm `tu-vung`, đợt `hsk-20`).
- 欢迎: xoá nền kẹt trong khung cổng.
- Chưa áp vào thẻ từ / Sổ từ — phiên code `/ui-apply`.

## 2026-11-21.24 — Hình từ vựng HSK lô 19/31 (V-157)

- Loại: hình minh hoạ (dữ liệu) · Phiếu `docs/phieu_thiet_ke/2026-11-21-hinh-tu-hsk-19.md`. Ảnh Gemini — **một ảnh lưới** (Claude Desktop làm trên trình duyệt
  người dùng, 4 ảnh tham chiếu như lô 01) → `cat_luoi.py` cắt → `chot`.
- 10 hình `design/icons/nguon/tu-*.png` → `xuat/tu-*.webp`: 高 tu-9ad8 · 告诉 tu-544a-8bc9 · 哥哥 tu-54e5-54e5 · 给 tu-7ed9 · 公共汽车 tu-516c-5171-6c7d-8f66 · 公斤 tu-516c-65a4 · 公司 tu-516c-53f8 · 贵 tu-8d35 · 过 tu-8fc7 · 还 tu-8fd8. Dòng mới `design/icons/hinh.json` (nhóm `tu-vung`, đợt `hsk-19`).
- 公斤: xoá nền kẹt giữa dây cân. 过 mất dấu tích nhỏ khi tách nền (còn cầu + dấu chân).
- Chưa áp vào thẻ từ / Sổ từ — phiên code `/ui-apply`.

## 2026-11-21.23 — Hình từ vựng HSK lô 18/31 (V-157)

- Loại: hình minh hoạ (dữ liệu) · Phiếu `docs/phieu_thiet_ke/2026-11-21-hinh-tu-hsk-18.md`. Ảnh Gemini — **một ảnh lưới** (Claude Desktop làm trên trình duyệt
  người dùng, 4 ảnh tham chiếu như lô 01) → `cat_luoi.py` cắt → `chot`.
- 10 hình `design/icons/nguon/tu-*.png` → `xuat/tu-*.webp`: 到 tu-5230 · 得 tu-5f97 · 等 tu-7b49 · 弟弟 tu-5f1f-5f1f · 第一 tu-7b2c-4e00 · 懂 tu-61c2 · 对 tu-5bf9 · 房间 tu-623f-95f4 · 非常 tu-975e-5e38 · 服务员 tu-670d-52a1-5458. Dòng mới `design/icons/hinh.json` (nhóm `tu-vung`, đợt `hsk-18`).
- Chưa áp vào thẻ từ / Sổ từ — phiên code `/ui-apply`.

## 2026-11-21.22 — Hình từ vựng HSK lô 17/31 (V-157)

- Loại: hình minh hoạ (dữ liệu) · Phiếu `docs/phieu_thiet_ke/2026-11-21-hinh-tu-hsk-17.md`. Ảnh Gemini — **một ảnh lưới** (Claude Desktop làm trên trình duyệt
  người dùng, 4 ảnh tham chiếu như lô 01) → `cat_luoi.py` cắt → `chot`.
- 10 hình `design/icons/nguon/tu-*.png` → `xuat/tu-*.webp`: 长 tu-957f · 唱歌 tu-5531-6b4c · 出 tu-51fa · 穿 tu-7a7f · 船 tu-8239 · 次 tu-6b21 · 从 tu-4ece · 错 tu-9519 · 打篮球 tu-6253-7bee-7403 · 大家 tu-5927-5bb6. Dòng mới `design/icons/hinh.json` (nhóm `tu-vung`, đợt `hsk-17`).
- 出 / 大家: xoá nền kẹt trong khung cửa / giữa vòng tay. 次 mất vạch nảy bóng, 从 mất dấu chân (xám sát nền) — người dùng chấp nhận.
- Chưa áp vào thẻ từ / Sổ từ — phiên code `/ui-apply`.

## 2026-11-21.21 — Hình từ vựng HSK lô 16/31 (V-157)

- Loại: hình minh hoạ (dữ liệu) · Phiếu `docs/phieu_thiet_ke/2026-11-21-hinh-tu-hsk-16.md`. Ảnh Gemini — **một ảnh lưới** (Claude Desktop làm trên trình duyệt
  người dùng, 4 ảnh tham chiếu như lô 01) → `cat_luoi.py` cắt → `chot`.
- 10 hình `design/icons/nguon/tu-*.png` → `xuat/tu-*.webp`: 坐 tu-5750 · 做 tu-505a · 吧 tu-5427 · 白 tu-767d · 百 tu-767e · 帮助 tu-5e2e-52a9 · 报纸 tu-62a5-7eb8 · 比 tu-6bd4 · 别 tu-522b · 宾馆 tu-5bbe-9986. Dòng mới `design/icons/hinh.json` (nhóm `tu-vung`, đợt `hsk-16`).
- Chưa áp vào thẻ từ / Sổ từ — phiên code `/ui-apply`.

## 2026-11-21.20 — Hình từ vựng HSK: vẽ bù 4 hình (lô 05, 06) (V-157)

- Loại: hình minh hoạ (dữ liệu). Một ảnh lưới 2×2 Gemini (Claude Desktop) cho 4 hình còn nợ: 后面 tu-540e-9762 (lô 05 — bản cũ nghĩa yếu),
  块 tu-5757 (bản cũ có chữ Hán khắc trên xu), 了 tu-4e86 / 吗 tu-5417 (bản cũ đĩa / bong bóng trắng bị tách nền ăn mất → vẽ lại đĩa xanh nhạt,
  bong bóng cam). 了 tách nền ngưỡng chặt để giữ dấu tích. Nay lô 01–15 đủ 150/150 hình.

## 2026-11-21.19 — Hình từ vựng HSK lô 15/31 (V-157)

- Loại: hình minh hoạ (dữ liệu) · Phiếu `docs/phieu_thiet_ke/2026-11-21-hinh-tu-hsk-15.md`. Ảnh Gemini — **một ảnh lưới** (Claude Desktop làm trên trình duyệt
  người dùng, 4 ảnh tham chiếu như lô 01) → `cat_luoi.py` cắt → `chot`.
- 10 hình `design/icons/nguon/tu-*.png` → `xuat/tu-*.webp`: 怎么 tu-600e-4e48 · 怎么样 tu-600e-4e48-6837 · 这 tu-8fd9 · 这儿 tu-8fd9-513f · 中国 tu-4e2d-56fd · 中午 tu-4e2d-5348 · 住 tu-4f4f · 桌子 tu-684c-5b50 · 字 tu-5b57 · 昨天 tu-6628-5929. Dòng mới `design/icons/hinh.json` (nhóm `tu-vung`, đợt `hsk-15`).
- Gemini vẽ đường kẻ trắng giữa các ô → cat_luoi không nhận hàng; cắt tay theo đường kẻ. 中国 / 昨天 giữ nền cảnh (đồi, hoàng hôn).
- Chưa áp vào thẻ từ / Sổ từ — phiên code `/ui-apply`.

## 2026-11-21.18 — Hình từ vựng HSK lô 14/31 (V-157)

- Loại: hình minh hoạ (dữ liệu) · Phiếu `docs/phieu_thiet_ke/2026-11-21-hinh-tu-hsk-14.md`. Ảnh Gemini — **một ảnh lưới** (Claude Desktop làm trên trình duyệt
  người dùng, 4 ảnh tham chiếu như lô 01) → `cat_luoi.py` cắt → `chot`.
- 10 hình `design/icons/nguon/tu-*.png` → `xuat/tu-*.webp`: 一 tu-4e00 · 一点儿 tu-4e00-70b9-513f · 衣服 tu-8863-670d · 医生 tu-533b-751f · 医院 tu-533b-9662 · 椅子 tu-6905-5b50 · 有 tu-6709 · 月 tu-6708 · 在 tu-5728 · 再见 tu-518d-89c1. Dòng mới `design/icons/hinh.json` (nhóm `tu-vung`, đợt `hsk-14`).
- 椅子: xoá nền kẹt giữa các nan tựa; 再见: xoá dấu sao Gemini ở góc dưới phải (còn viền mờ rất nhỏ).
- Chưa áp vào thẻ từ / Sổ từ — phiên code `/ui-apply`.

## 2026-11-21.17 — Hình từ vựng HSK lô 13/31 (V-157)

- Loại: hình minh hoạ (dữ liệu) · Phiếu `docs/phieu_thiet_ke/2026-11-21-hinh-tu-hsk-13.md`. Ảnh Gemini — **một ảnh lưới** (Claude Desktop làm trên trình duyệt
  người dùng, 4 ảnh tham chiếu như lô 01) → `cat_luoi.py` cắt → `chot`.
- 10 hình `design/icons/nguon/tu-*.png` → `xuat/tu-*.webp`: 想 tu-60f3 · 小 tu-5c0f · 小姐 tu-5c0f-59d0 · 些 tu-4e9b · 写 tu-5199 · 谢谢 tu-8c22-8c22 · 星期 tu-661f-671f · 学生 tu-5b66-751f · 学习 tu-5b66-4e60 · 学校 tu-5b66-6821. Dòng mới `design/icons/hinh.json` (nhóm `tu-vung`, đợt `hsk-13`).
- Chưa áp vào thẻ từ / Sổ từ — phiên code `/ui-apply`.

## 2026-11-21.16 — Hình từ vựng HSK lô 12/31 (V-157)

- Loại: hình minh hoạ (dữ liệu) · Phiếu `docs/phieu_thiet_ke/2026-11-21-hinh-tu-hsk-12.md`. Ảnh Gemini — **một ảnh lưới** (Claude Desktop làm trên trình duyệt
  người dùng, 4 ảnh tham chiếu như lô 01) → `cat_luoi.py` cắt → `chot`.
- 10 hình `design/icons/nguon/tu-*.png` → `xuat/tu-*.webp`: 喂 tu-5582 · 我 tu-6211 · 我们 tu-6211-4eec · 五 tu-4e94 · 喜欢 tu-559c-6b22 · 下 tu-4e0b · 下午 tu-4e0b-5348 · 下雨 tu-4e0b-96e8 · 先生 tu-5148-751f · 现在 tu-73b0-5728. Dòng mới `design/icons/hinh.json` (nhóm `tu-vung`, đợt `hsk-12`).
- 下雨: giọt mưa nhạt bị mất khi tách nền (còn mây + ô + vũng nước); 现在: tách nền chặt + xoá nền kẹt trong vòng sáng.
- Chưa áp vào thẻ từ / Sổ từ — phiên code `/ui-apply`.

## 2026-11-21.15 — Hình từ vựng HSK lô 11/31 (V-157)

- Loại: hình minh hoạ (dữ liệu) · Phiếu `docs/phieu_thiet_ke/2026-11-21-hinh-tu-hsk-11.md`. Ảnh Gemini — **một ảnh lưới** (Claude Desktop làm trên trình duyệt
  người dùng, 4 ảnh tham chiếu như lô 01) → `cat_luoi.py` cắt → `chot`.
- 10 hình `design/icons/nguon/tu-*.png` → `xuat/tu-*.webp`: 睡觉 tu-7761-89c9 · 说 tu-8bf4 · 四 tu-56db · 岁 tu-5c81 · 他 tu-4ed6 · 她 tu-5979 · 太 tu-592a · 天气 tu-5929-6c14 · 听 tu-542c · 同学 tu-540c-5b66. Dòng mới `design/icons/hinh.json` (nhóm `tu-vung`, đợt `hsk-11`).
- 天气 / 听 / 睡觉 / 他: tách nền lại ngưỡng chặt (±6 quanh màu viền) vì cách chot ăn mất mây, giọt mưa, nốt nhạc, ghim xanh.
- Chưa áp vào thẻ từ / Sổ từ — phiên code `/ui-apply`.

## 2026-11-21.14 — Hình từ vựng HSK lô 10/31 (V-157)

- Loại: hình minh hoạ (dữ liệu) · Phiếu `docs/phieu_thiet_ke/2026-11-21-hinh-tu-hsk-10.md`. Ảnh Gemini — **một ảnh lưới** (Claude Desktop làm trên trình duyệt
  người dùng, 4 ảnh tham chiếu như lô 01) → `cat_luoi.py` cắt → `chot`.
- 10 hình `design/icons/nguon/tu-*.png` → `xuat/tu-*.webp`: 上午 tu-4e0a-5348 · 少 tu-5c11 · 谁 tu-8c01 · 什么 tu-4ec0-4e48 · 十 tu-5341 · 时候 tu-65f6-5019 · 是 tu-662f · 书 tu-4e66 · 水 tu-6c34 · 水果 tu-6c34-679c. Dòng mới `design/icons/hinh.json` (nhóm `tu-vung`, đợt `hsk-10`).
- 上午 / 谁 giữ nền cảnh (người dùng chấp nhận). 少 / 水果 (và 女儿 lô 08): xoá tay mảng nền xám kẹt trong quai giỏ / giữa hai vạt áo sau chot (lỗ nền kín không nối mép).
- Chưa áp vào thẻ từ / Sổ từ — phiên code `/ui-apply`.

## 2026-11-21.13 — Hình từ vựng HSK lô 09/31 (V-157)

- Loại: hình minh hoạ (dữ liệu) · Phiếu `docs/phieu_thiet_ke/2026-11-21-hinh-tu-hsk-09.md`. Ảnh Gemini — **một ảnh lưới** (Claude Desktop làm trên trình duyệt
  người dùng, 4 ảnh tham chiếu như lô 01) → `cat_luoi.py` cắt → `chot`.
- 10 hình `design/icons/nguon/tu-*.png` → `xuat/tu-*.webp`: 前面 tu-524d-9762 · 钱 tu-94b1 · 请 tu-8bf7 · 去 tu-53bb · 热 tu-70ed · 人 tu-4eba · 认识 tu-8ba4-8bc6 · 三 tu-4e09 · 商店 tu-5546-5e97 · 上 tu-4e0a. Dòng mới `design/icons/hinh.json` (nhóm `tu-vung`, đợt `hsk-09`).
- Chưa áp vào thẻ từ / Sổ từ — phiên code `/ui-apply`.

## 2026-11-21.12 — Hình từ vựng HSK lô 08/31 (V-157)

- Loại: hình minh hoạ (dữ liệu) · Phiếu `docs/phieu_thiet_ke/2026-11-21-hinh-tu-hsk-08.md`. Ảnh Gemini — **một ảnh lưới** (Claude Desktop làm trên trình duyệt
  người dùng, 4 ảnh tham chiếu như lô 01) → `cat_luoi.py` cắt → `chot`.
- 10 hình `design/icons/nguon/tu-*.png` → `xuat/tu-*.webp`: 那儿 tu-90a3-513f · 呢 tu-5462 · 能 tu-80fd · 你 tu-4f60 · 年 tu-5e74 · 女儿 tu-5973-513f · 朋友 tu-670b-53cb · 漂亮 tu-6f02-4eae · 苹果 tu-82f9-679c · 七 tu-4e03. Dòng mới `design/icons/hinh.json` (nhóm `tu-vung`, đợt `hsk-08`).
- Chưa áp vào thẻ từ / Sổ từ — phiên code `/ui-apply`.

## 2026-11-21.11 — Hình từ vựng HSK lô 07/31 (V-157)

- Loại: hình minh hoạ (dữ liệu) · Phiếu `docs/phieu_thiet_ke/2026-11-21-hinh-tu-hsk-07.md`. Ảnh Gemini — **một ảnh lưới** (Claude Desktop làm trên trình duyệt
  người dùng, 4 ảnh tham chiếu như lô 01) → `cat_luoi.py` cắt → `chot`.
- 10 hình `design/icons/nguon/tu-*.png` → `xuat/tu-*.webp`: 买 tu-4e70 · 猫 tu-732b · 没关系 tu-6ca1-5173-7cfb · 没有 tu-6ca1-6709 · 米饭 tu-7c73-996d · 名字 tu-540d-5b57 · 明天 tu-660e-5929 · 哪 tu-54ea · 哪儿 tu-54ea-513f · 那 tu-90a3. Dòng mới `design/icons/hinh.json` (nhóm `tu-vung`, đợt `hsk-07`).
- Gemini vẽ mỗi ô một tấm nền xám trên nền trắng → cắt lại sát trong tấm nền mới tách được nền; 那 vá dấu sao Gemini ở góc (nền cỏ chạm góc). 明天 giữ cảnh bình minh có nền (cần cảnh).
- Chưa áp vào thẻ từ / Sổ từ — phiên code `/ui-apply`.

## 2026-11-21.10 — Hình từ vựng HSK lô 06/31 (V-157)

- Loại: hình minh hoạ (dữ liệu) · Phiếu `docs/phieu_thiet_ke/2026-11-21-hinh-tu-hsk-06.md`. Ảnh Gemini — **một ảnh lưới** (Claude Desktop làm trên trình duyệt
  người dùng, 4 ảnh tham chiếu như lô 01) → `cat_luoi.py` cắt → `chot`.
- 9 hình `design/icons/nguon/tu-*.png` → `xuat/tu-*.webp`: 看见 tu-770b-89c1 · 来 tu-6765 · 老师 tu-8001-5e08 · 了 tu-4e86 · 冷 tu-51b7 · 里 tu-91cc · 六 tu-516d · 妈妈 tu-5988-5988 · 吗 tu-5417. Dòng mới `design/icons/hinh.json` (nhóm `tu-vung`, đợt `hsk-06`).
- 9/10 hình; **块 (tu-5757) chưa có** — xu có chữ Hán khắc (sai luật) → vẽ lại sau. 冷 / 妈妈 / 吗 vẽ cận, nửa người (người dùng chấp nhận).
- Chưa áp vào thẻ từ / Sổ từ — phiên code `/ui-apply`.

## 2026-11-21.9 — Hình từ vựng HSK lô 05/31 (V-157)

- Loại: hình minh hoạ (dữ liệu) · Phiếu `docs/phieu_thiet_ke/2026-11-21-hinh-tu-hsk-05.md`. Ảnh Gemini — **một ảnh lưới** (Claude Desktop làm trên trình duyệt
  người dùng, 4 ảnh tham chiếu như lô 01) → `cat_luoi.py` cắt → `chot`.
- 9 hình `design/icons/nguon/tu-*.png` → `xuat/tu-*.webp`: 回 tu-56de · 会 tu-4f1a · 几 tu-51e0 · 家 tu-5bb6 · 叫 tu-53eb · 今天 tu-4eca-5929 · 九 tu-4e5d · 开 tu-5f00 · 看 tu-770b. Dòng mới `design/icons/hinh.json` (nhóm `tu-vung`, đợt `hsk-05`).
- 9/10 hình; **后面 (tu-540e-9762) chưa có** — bản lưới nghĩa yếu (cây/nhà ở cạnh, không rõ ở sau), vẽ lại riêng bị Gemini lỗi → để vẽ lại sau.
- Chưa áp vào thẻ từ / Sổ từ — phiên code `/ui-apply`.

## 2026-11-21.8 — Hình từ vựng HSK lô 04/31 (V-157)

- Loại: hình minh hoạ (dữ liệu) · Phiếu `docs/phieu_thiet_ke/2026-11-21-hinh-tu-hsk-04.md`. Ảnh Gemini — **một ảnh lưới** (Claude Desktop làm trên trình duyệt
  người dùng, 4 ảnh tham chiếu như lô 01) → `cat_luoi.py` cắt → `chot`.
- 10 hình `design/icons/nguon/tu-*.png` → `xuat/tu-*.webp`: 高兴 tu-9ad8-5174 · 个 tu-4e2a · 工作 tu-5de5-4f5c · 狗 tu-72d7 · 汉语 tu-6c49-8bed · 好 tu-597d · 号 tu-53f7 · 喝 tu-559d · 和 tu-548c · 很 tu-5f88. Dòng mới `design/icons/hinh.json` (nhóm `tu-vung`, đợt `hsk-04`).
- Chưa áp vào thẻ từ / Sổ từ — phiên code `/ui-apply`.

## 2026-11-21.7 — Hình từ vựng HSK lô 03/31 (V-157)

- Loại: hình minh hoạ (dữ liệu) · Phiếu `docs/phieu_thiet_ke/2026-11-21-hinh-tu-hsk-03.md`. Ảnh Gemini — **một ảnh lưới** (Claude Desktop làm trên trình duyệt
  người dùng, 4 ảnh tham chiếu như lô 01) → `cat_luoi.py` cắt → `chot`.
- 10 hình `design/icons/nguon/tu-*.png` → `xuat/tu-*.webp`: 都 tu-90fd · 读 tu-8bfb · 对不起 tu-5bf9-4e0d-8d77 · 多 tu-591a · 多少 tu-591a-5c11 · 儿子 tu-513f-5b50 · 二 tu-4e8c · 饭店 tu-996d-5e97 · 飞机 tu-98de-673a · 分钟 tu-5206-949f. Dòng mới `design/icons/hinh.json` (nhóm `tu-vung`, đợt `hsk-03`).
- Chưa áp vào thẻ từ / Sổ từ — phiên code `/ui-apply`.

## 2026-11-21.6 — Hình từ vựng HSK lô 02/31 (V-157)

- Loại: hình minh hoạ (dữ liệu) · Phiếu `docs/phieu_thiet_ke/2026-11-21-hinh-tu-hsk-02.md`. Ảnh Gemini — **một ảnh lưới** (Claude Desktop làm trên trình duyệt
  người dùng, 4 ảnh tham chiếu như lô 01) → `cat_luoi.py` cắt → `chot`.
- 10 hình `design/icons/nguon/tu-*.png` → `xuat/tu-*.webp`: 吃 tu-5403 · 出租车 tu-51fa-79df-8f66 · 打电话 tu-6253-7535-8bdd · 大 tu-5927 · 的 tu-7684 · 点 tu-70b9 · 电脑 tu-7535-8111 · 电视 tu-7535-89c6 · 电影 tu-7535-5f71 · 东西 tu-4e1c-897f. Dòng mới `design/icons/hinh.json` (nhóm `tu-vung`, đợt `hsk-02`).
- Chưa áp vào thẻ từ / Sổ từ — phiên code `/ui-apply`.

## 2026-11-21.5 — Hình từ vựng HSK lô 01/31 (V-157)

- Loại: hình minh hoạ (dữ liệu) · Phiếu `docs/phieu_thiet_ke/2026-11-21-hinh-tu-hsk-01.md`. Ảnh Gemini — Claude Desktop làm trên trình duyệt người dùng
  (một chat, 4 ảnh tham chiếu: đàn tranh, `thu`, `trang-tri`, `nhan-vat-truoc` cho Tiểu Mặc).
- 10 hình `design/icons/nguon/tu-*.png` (512 PNG alpha) → `xuat/tu-*.webp` (160): 爱 tu-7231 · 八 tu-516b · 爸爸 tu-7238-7238 · 杯子 tu-676f-5b50 ·
  北京 tu-5317-4eac · 本 tu-672c · 不 tu-4e0d · 不客气 tu-4e0d-5ba2-6c14 · 菜 tu-83dc · 茶 tu-8336. Dòng mới `design/icons/hinh.json` (nhóm `tu-vung`, đợt `hsk-01`).
- 北京 bản 1 có cổng torii (Nhật) → vẽ lại: Thiên Đàn + cổng thành, không đế (bản 3). Các hình khác bản 1, không dính chữ / số.
- Mã hình = `tenTepAm` (`web/src/zones/tuVung/am.ts`). Chưa áp vào thẻ từ / Sổ từ — phiên code `/ui-apply`.

## 2026-11-21.4 — Nông trại: dãy chăn nuôi (gà + bò cạnh nhau) quay cửa về chỗ xuất hiện, ao riêng; chữ nổi vòng cổng cỡ cố định (V-150)

- Loại: cảnh 3D — **bố cục** (`design/scene/nong-trai.json`, khối `farm` + lối đất + vùng bản đồ) + **ngoại hình** chữ nổi vòng cổng (code `vongCong.ts`).
  Phiên code VS Code làm thay (người dùng 2026-11-21: "xoay lại hướng của chuồng bò và chuồng gà sao cho lối vào nhìn thấy được lúc mới vào…
  hiện nay rất rối"; lượt 2 sau ảnh: "tôi muốn chuồng gà và chuồng bò nằm cạnh nhau" + chữ nổi vòng phình to che màn). Việc nhỏ — miễn ảnh concept.
- Chỗ xuất hiện (−9,4; −1,5) nhìn đông giữ nguyên. **Dãy chăn nuôi** cuối lối (x = 5), lối nhỏ 1,8 m giữa hai rào:
  - chuồng gà (−5; −7,5) 7 × 5 → **(5; −6,5)**, model `rotY` 0 → **270** (cửa rào + chòi / cầu thang quay **tây**), ô bản đồ 5 × 7; `nest`, `hut` xoay theo.
  - chuồng bò (6,5; −5) `rotY` 90 → **(5; 2,05) `rotY` 0** (máng cỏ + lối vào quay **tây**), model `rotY` 0 → **270**; `cow`, `trough`, `milk`, `jug`,
    `roam.area`, `roam.eat` xoay theo.
  - ao (−1; 6) r 5,35 → **(−4; 6,5) r 4,6** (model `fit` 14,37 → 12,36, `rotY` 14 → −63; lá súng / sen / cỏ nến xoay +77° co theo, một lá dời khỏi phao);
    4 đệm 163–223° → **230 · 250 · 290 · 310°** (bờ bắc sát lối), `seatDist` 5,45, `seatCast` 2,55; biển "Ao cá" 218° / 9,2 m → **283,5° / 6,84 m**.
  - thùng thức ăn (−7; −3,6) → **(−0,7; −4) `rotY` 270** (mặt quay tây), trước sân gà cạnh ngã ba.
  - lối đất: chữ L cũ → lối chính (−10,6 → 0,9; z −1,5) + lối dọc trước dãy (x 0,9, z −7,3 → 2,2) + nhánh ngắn x −4 xuống ao.
  - Cây / tre giữ ở mép đảo. Đảo, trời, mây giữ.
- Chữ nổi vòng cổng (mọi vòng có nhãn): sprite `sizeAttenuation: false`, cao **28 px CSS** cố định (dải nền ≈ 20 px như nhãn tên) — không phình khi camera sát.
- Luật: R-NONG-1, R-NONG-14, R-HANH-4 sửa. `scene:check`: không lỗi.
- Ảnh: `design/screens/NongTrai-bo-cuc-{truoc,sau}-{vao,vao-xa,tren}.png` (`vao` = camera mặc định từ chỗ xuất hiện, `vao-xa` = lùi xa cùng hướng).

## 2026-11-21.3 — Học từ vựng từ vật xung quanh: ảnh concept chốt (V-148)

- Loại: concept (giao diện + luồng) · Phiếu `docs/phieu_thiet_ke/2026-11-21-concept-hoc-tu-vat.md` (ý tưởng `docs/y_tuong/2026-11-21-hoc-tu-vat.md`).
  Ảnh Gemini — Claude Desktop làm trên trình duyệt người dùng, tham chiếu `design/screens/Canh-nha-ta-cong-nam.png` + `design/concept/tui-do-kieu-moly/giay-son.png`.
- Hướng người dùng chọn: **A + C + Sổ từ** (B "kính" bỏ). Trọng tâm **nghe – nói từ vựng**, không phải học chữ Hán (người dùng: "không phải học Hán
  tự mà là học từ vựng cách nói" — lượt 1 lấy chữ Hán to làm trung tâm, bỏ).
- `design/concept/hoc-tu-vat/huong-a.png`: vật gần có **bong bóng loa + pinyin to** (chữ Hán nhỏ dưới); chạm → **thẻ từ**: hình vật, pinyin, nút nghe
  tròn, thanh **micro nói theo** có sóng giọng + dấu đạt; vật xa chỉ chấm loa mờ.
- `design/concept/hoc-tu-vat/huong-c.png`: **nghe rồi tìm** — NPC ông cụ đọc từ (bong bóng chỉ loa); cuộn giấy nhiệm vụ 3 dòng = nút loa + bóng xám vật +
  ô dấu; chạm đúng vật → dấu son ✓, bóng thành hình màu + pinyin.
- `design/concept/hoc-tu-vat/so-tu.png`: **Sổ từ** dạng album hai trang, dải tiến độ "6/24", tab theo nơi mép phải, ô = hình + pinyin + chữ Hán nhỏ + loa +
  sao xanh "đã nói được"; ô chưa nhặt = bóng xám "?". Ảnh vẽ **trùng vài từ** (huā, shù, mén ×2) — chỉ lấy bố cục.
- Chữ trên giao diện thật vẫn tiếng Việt (R-HUD-4); pinyin / chữ Hán chỉ trong bong bóng, thẻ, sổ (nội dung học). Chưa sửa luật; cần `/lead` soạn luật + kế hoạch.

## 2026-11-21.2 — Hình nút Cửa hàng nông trại + Kho nông trại (V-140)

- Loại: giao diện (hình minh hoạ) · Phiếu `docs/phieu_thiet_ke/2026-11-21-hinh-nut-nong-trai.md`. Ảnh Gemini — **Claude Desktop tự làm
  trên trình duyệt** của người dùng (một chat, 4 ảnh tham chiếu: đàn tranh, `thu`, `trang-tri`, nút 摩尔牧场 chỉ lấy ý).
- Thay hình cắt từ ảnh mẫu 2D (`design/concept/kho-cua-hang-nong-trai/kho.png`) cho 2 nút mép phải map Nông trại (R-NONG-11, R-NONG-12)
  bằng hình cùng bộ đất sét mờ: `design/icons/nguon/cua-hang-nong.png` → `xuat/cua-hang-nong.webp`,
  `nguon/kho-nong.png` → `xuat/kho-nong.webp` (512 PNG alpha / 160 WebP), dòng mới trong `design/icons/hinh.json` (nhóm `nut-noi`).
- **Cửa hàng** (bản 2 lượt 2): sạp chợ gỗ mái vải sọc kem–son, gà con trong ổ rơm, bát cá vàng, đồng xu lỗ vuông, thẻ giá trống.
- **Kho** (bản 2 lượt 2): thùng nan gỗ chở vật nuôi, quai thừng, cửa hé, gà con bước ra, bê con trong thùng, hũ đất có cá —
  kho là chỗ **con giống chờ thả** (R-NONG-13), không phải kho đồ.
- Lượt 1 bị loại (người dùng): thùng gà con "chưa gợi cửa hàng"; giỏ tre "không phải kho thả vật nuôi" + trùng hình `thu`.
- Câu lệnh: phiếu (khối `gemini chung` + `cua-hang-nong` / `kho-nong` lượt 2). Không đổi luật; dải nhãn chữ dưới nút giữ như cũ (chữ code).

## 2026-11-21.1 — Kho nông trại + Cửa hàng nông trại: ảnh mẫu chốt (V-131)

- Loại: giao diện · luồng/luật · Phiếu `docs/phieu_thiet_ke/2026-11-21-anh-kho-cua-hang-nong-trai.md` (lần 2 — bám bố cục ảnh 摩尔牧场
  người dùng gửi). Ảnh Gemini người dùng làm tay 2026-11-21.
- `design/concept/kho-cua-hang-nong-trai/kho.png` (bản 1 — khung gỗ): mép phải map Nông trại 2 nút xếp dọc — **Cửa hàng nông trại**
  (thùng gỗ có gà con) + **Kho nông trại** (giỏ tre rỗng), dải nhãn kem (chữ code). Thanh kho đáy ≈ 85 % bề ngang: 3 tab trên mép
  trái **Tất cả · Gia cầm · Cá** (gia cầm = gà trắng, gà nâu; bò con chỉ ở Tất cả; cá = cá giống), hàng ô vuông viền gỗ, số góc dưới
  phải, mũi tên hai đầu, nút X son. Kho **chỉ vật nuôi** (ảnh có trứng / giun — bỏ). Nút nhà-búa của ảnh — bỏ.
- `design/concept/kho-cua-hang-nong-trai/cua-hang.png`: sạp chợ mái ngói (cùng khung cửa hàng gia viên), phiến tiêu đề + hình thùng,
  ô xu trên trái, nút đóng son; thẻ treo: gà trắng 20 · gà nâu 25 · bò con 60 · cá giống 8 · thức ăn cá 3, nút mua son.
- Dựng: khung / ô / tab / nút / mũi tên **cắt từ chính ảnh** (như bảng ao V-136); chữ do code.

## 2026-11-20.2 — Gà: model Tripo (V-133)

- Loại: dữ liệu (model 3D) · cảnh · Ảnh đích `design/concept/nong-trai-nha/ga-dich.png` (gà trắng + gà nâu nhạt), ảnh nguồn
  `design/models/anh/ga-*.png` (mục 2026-11-20.1). Việc V-20261120-133.
- `design/models/ga.glb` — Tripo (gói Professional) từ bộ ảnh 4 góc, làm sạch + xoá 2 mắt chiếu lỗi sau lưng: 17 104 tam giác,
  texture 1024, 188 KB, không-sáng, mặt nhìn −z.
- Trường mới `farm.coop.chickenModel` (mặc định `null` = gà khối như cũ; thiếu file / nạp lỗi → giữ gà khối). Nhà của ta:
  `{ height 0,5, brown "#e9b47e", bob 0,03, sway 0,12, peck 0,55, legSwing 0,5 }` — gà cao 0,5 m (≈ gối nhân vật 2,1 m).
- Code (`web/src/scene/gaModel.ts`, `gaDang.ts`, `gaBay.ts` — `Flock` tách khỏi `nongVat.ts`): nạp một lần, cả bầy một InstancedMesh (1 draw call,
  dùng chung hình + texture); 4 con = 2 trắng + 2 nâu (con thứ 2, 4 — như gà khối `colors.hen`). Gà nâu: shader nhân màu
  `brown` vào vùng **trắng** của texture (sáng + ít sắc) — mào, mỏ, chân, mắt giữ màu. Quay mặt theo hướng đi; đi nhấp nhô
  + lắc thân theo bước; 2 chân bước (tách chân theo độ cao < 0,085 × cao, xoay quanh hông trong vertex shader); đứng cúi mổ
  (nghiêng cả thân quanh mũi chân); có thóc → chạy tới mổ quanh đống thóc (như cũ).
- Luật: R-NONG-1 thêm mô tả gà model. Test `web/src/gaModel.test.ts`.
- Ảnh: `design/screens/Canh-ga-tripo.png` (sân gà ban ngày, có thóc, 2 trắng + 2 nâu + nhân vật ngoài rào).

## 2026-11-20.1 — Đảo nông trại riêng (V-128) · bảng ao cá (V-130) · gà (V-133): ảnh chốt

- Loại: cảnh 3D (concept) · giao diện · model · Phiếu: `docs/phieu_thiet_ke/2026-11-20-concept-dao-nong-trai.md`,
  `2026-11-20-anh-bang-ao-ca.md`, `2026-11-20-anh-ga.md`. Ảnh Gemini làm **tay** (tự động bị Google chặn).
- **Đảo nông trại** (`design/concept/dao-nong-trai/{tren,vao}.png`): đảo nhà thu nhỏ (nhà, sân lát, lối trục, 12 luống, giàn bầu,
  bến phía nam); cầu gỗ dây thừng từ cạnh phải (đông) sân nhà sang đảo nông trại: ao cá + 4 đệm câu, chuồng gà, chuồng bò + bò con.
- **Bảng ao cá** bản 1 (`design/concept/bang-ao-ca/ban-1.png`): khung đá cuội dày, biển đá tiêu đề có cá vàng, dải nhắc, thanh đói
  ngọc 1440/1440, lưới 6×3 ô nước có cá các loài, lật trang "‹ 1/1 ›", nút đóng son.
- **Gà** (`design/models/anh/ga-{truoc,trai,sau,phai,so-co}.png`, phải = lật gương trái): gà trắng tròn mịn → Tripo.

## 2026-11-19.4 — Chuồng bò + bò con: model Tripo (V-118)

- Loại: dữ liệu (model 3D) · cảnh · Ảnh đích `design/concept/nong-trai-nha/chuong-bo-dich.png`, ảnh tỉ lệ
  `design/models/anh/chuong-bo-so-co.png`. Việc V-20261119-118.
- `design/models/chuong-bo.glb` — Tripo (gói Professional) từ bộ ảnh 4 góc `design/models/anh/chuong-bo-*.png`, làm sạch
  `tripo.sh --loai cong-trinh`: 16 659 tam giác, 289 KB, không-sáng. Không có bò trong model. Soát nhân đôi (chụp 4 phía):
  1 máng, 1 bình sữa + ghế đẩu, 1 cụm đống rơm, rào chữ U như ảnh nguồn — đạt.
- Có file + `farm.cowPen.model` → thay lán + rào + máng + rơm + bình code; bò con (khối / `bo-con.glb`), cỏ trong máng, xô
  sữa, nút nổi vẫn là code. Trường mới `cowPen.model` (mặc định `null` = chuồng code như cũ); `placeCoopModel` đổi tên
  `placeFarmModel` dùng chung cho chuồng gà + chuồng bò.
- Đặt (`design/scene/nha-ta.json` `farm.cowPen.model`): `fit 4,7 × fitZ 5,45` (ô chuồng 4 × 5 m trên bản đồ tại (12,5; −10,5)),
  `rotY 0` — máng + rào chữ U của model sẵn ở phía nam, đúng hướng `cowPen.rotY 90`; cao dưới `cut` 0,6 m × `sy` 1,45, trên
  × `syTop` 1,6; `y` −0,3 (viền cỏ + nền của model chìm dưới nền, nền rơm dưới lán còn lộ). Bò `cow` [−0,15; 0,15] (dưới lán,
  giữa 4 cột, quay mặt ra máng), cỏ trong máng `trough` [−0,28; 0,36; 1,78], xô sữa `milk` [1,85; 0,6], ghế + bình `jug`
  [1,89; −0,17] (chặn 0,5 m).
- Tỉ lệ so nhân vật (cao 2,1 m): xà đầu cột 2,37 m (1,13 ×), rào 0,97–1,0 m (≈ 0,47 × — ngang ngực chibi), máng 0,48 m
  (≈ gối), nóc 4,2 m. Test `web/src/chuongBoModel.test.ts`.
- Va chạm giữ nguyên (cả ô chuồng chặn + ghế đẩu).
- `design/models/bo-con.glb` — Tripo (tĩnh, không xương) từ `design/models/anh/bo-con-*.png`, làm sạch: 17 638 tam giác,
  199 KB. Code V-114 tự nạp thay bò khối; cao `COW_HEIGHT` 1,2 m (trước 1,1), lưng ≈ ngực nhân vật. File Tripo nhìn **−z**
  (ảnh soát: mặt hiện ở phía bắc) → `addCow` quay model 180° để mặt ra máng (nam) như bò khối; soát mặt: chỉ một mặt phía
  trước, sau lưng là đuôi — đạt. Chân chạm nền (đáy model y 0), đứng giữa 4 cột lán cách cột ≥ 0,2 m. Bò khối không có
  lắc / quay đầu riêng — giữ nhịp thở co giãn y như cũ. Test `web/src/chuongBoModel.test.ts`.
- Ảnh: `design/screens/Canh-chuong-bo-tripo.png` (góc như ảnh đích, nhân vật cạnh máng), `Canh-chuong-bo-tripo-ti-le.png`
  (nhân vật đứng ngang hàng rào trước).

## 2026-11-19.3 — Chuồng gà: model Tripo (V-118)

- Loại: dữ liệu (model 3D) · cảnh · Concept `design/concept/nong-trai-nha/chuong-ga.png`, ảnh tỉ lệ
  `design/models/anh/chuong-ga-so-co.png`.
- `design/models/chuong-ga.glb` — Tripo (gói Professional) từ bộ ảnh 4 góc `design/models/anh/chuong-ga-*.png`, làm sạch
  `tripo.sh --loai cong-trinh`: 17 331 tam giác, 277 KB, không-sáng. Có file + `farm.coop.model` → thay chòi + rào + máng +
  bát code; gà, trứng, rắc thóc, nút nổi vẫn là code. Trường mới `coop.model` (mặc định `null` = chuồng code như cũ).
- Đặt (`design/scene/nha-ta.json` `farm.coop.model`): `fit 7 × fitZ 5` (sân 7 × 5 m tại (−13; −10), rotY 0 — lối vào hở ở
  rào nam), chiều cao kéo / dẹt từng khúc: dưới `cut` 0,9 m × `sy` 1,25, trên × `syTop` 0,85 (model gốc chòi cao gấp ~4 lần
  rào — co đều thì không thể vừa rào ngang hông vừa chòi thấp), `y` −0,18 (nền sân + viền cỏ của model chìm dưới nền, không
  z-fight). Ổ rơm `nest` [1,37; 1,2; −1,58] (trứng + nút nổi), ô chòi + cầu thang `hut` [−1,1; −2,5; 1,7; 0,05] (gà tránh).
- Tỉ lệ so nhân vật (cao 2,1 m): chòi cao 2,73 m (1,3 ×), rào 0,83–0,95 m (0,40–0,45 × — ngang hông). Chòi của model ở
  giữa phía bắc sân (không còn góc tây bắc như bản code).
- Va chạm giữ nguyên (cả sân 7 × 5 m chặn — lối vào chỉ là hình).
- Ảnh: `design/screens/Canh-chuong-ga-tripo.png` (góc như concept), `Canh-chuong-ga-tripo-ti-le.png` (nhân vật cạnh rào).

## 2026-11-19.2 — Cửa hàng gia viên kiểu 家園商店 摩尔 web: mẫu "Quầy chợ mái ngói" (V-121)

- Loại: giao diện · luồng/luật · Phiếu: `docs/phieu_thiet_ke/2026-11-19-anh-cua-hang-gia-vien.md`.
- Người dùng 2026-11-19: bỏ thùng thu mua ở vườn; tạo chỗ mua liên quan vườn như 摩尔 web. Chốt: bán nông sản ở tab **Bán**
  trong cửa hàng; mở bằng **nút giỏ rau quả mép phải, chỉ hiện ở nhà**; mẫu Gemini **bản 2** —
  `design/concept/cua-hang-gia-vien/ban-2.png`: khung quầy chợ gỗ có mái ngói đỏ, dải tên giấy trên mái, nút đóng tròn son;
  hàng 3 tab chính (Hạt giống · Đạo cụ · Bán) + 3 tab phụ (Mau lớn · Thường · Lâu lớn); lưới 4×2 thẻ giấy treo dây: tên,
  hình hạt, dòng giá (đồng) · thời gian (đồng hồ) · thu hoạch (giỏ); lật trang "‹ 1/2 ›". Chữ tiếng Việt do code viết.
- Cần code: thay thùng thu mua + chỗ mua hạt cũ ở vườn.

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
## 2026-11-16.23 — Cầm Nương (`cam-nu`): sửa mắt lé trên texture (L-24)
## 2026-11-16.24 — Cầm Nương (`cam-nu`): sửa mắt lé trên texture (L-24)

- Loại: tài nguyên 3D — **ngoại hình** (sửa lỗi L-24, việc V-20261116-103). Người dùng chọn sửa texture, 0 coin, không tạo lại Tripo.
  Bản sửa làm ở phiên VS Code (nhánh `viec/mat-cam-nu`, WIP), soát + hoàn tất ở phiên cloud 2026-11-16.
- `models/cam-nu.glb`: chỉ đổi **texture màu** (JPEG 1024², 137 → 174 KB; glb 284 → 321 KB). Lưới / UV / xương / vật liệu không-sáng / nén meshopt
  giữ nguyên (9 741 đỉnh, extension như cũ). Hai tròng đen (kèm đốm sáng) dời về phía giữa ổ mắt (≈ 5–6 texel), chỗ trống vá bằng lòng trắng, mép mềm;
  lông mày, viền mi không đụng. Đo bằng `npm run model:mat-sua -- cam-nu` (ảnh mặt 640 px): lòng trắng hai bên tròng
  trước 29 % | 0 % và 0 % | 31 % (lệch tâm ±15–16 % bề ngang ổ) → sau 22 % | 2 % và 5 % | 24 % (±9–10 %) — trên Canvas 3D nhìn thẳng tự nhiên,
  không vết vá (chính diện + chéo ¾).
- Script: script sửa của phiên VS Code **không được lưu** vào nhánh. Phiên cloud viết `web/scripts/model-mat-sua.mjs` (`npm run model:mat-sua`):
  mặc định **chỉ đo** (lòng trắng trái / phải, lệch tâm tròng); `--sua` dời tròng + vá — **thử nghiệm, chưa đạt** (soát Canvas 3D: viền tròng cũ
  để lại vệt chấm, cạnh tròng phía mũi bị bằng) nên **không** dùng cho glb này; ghi hướng cải tiến đầu file.
- Mí chớp (R-MAT-1): `models/mat.json` mục cam-nu chạy lại `npm run model:mat -- cam-nu` (elip lệch ≤ 1 px/320, cùng 9 741 đỉnh).
- Ảnh: `screens/Loi-L24-cam-nu-mat.png` — trước | sau: chính diện, chéo ¾, gảy đàn trên bục, so với Thủ thư.
- File: `models/cam-nu.glb`, `models/mat.json`, `models/LICENSES.md`, `screens/Loi-L24-cam-nu-mat.png`; code `web/scripts/model-mat-sua.mjs`, `web/package.json`.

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


Mục cũ hơn 2026-11-17: `design/CHANGELOG-luu-tru-2026-11.md`.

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


## 2026-11-22.12 — Bỏ biển hoành phi "Nhà của ta" (cửa chính) và "Nông trại" (cổng tre) (V-222)

- Loại: cảnh 3D (đặc tả) · Người dùng 2026-11-22: "xóa biển nhà của ta và nông trại".
- `nha-ta.json`: ngôi nhà chính thêm `"plaque": false`, cổng tre tường đông bỏ `signs.tay`. Biển ở nơi khác giữ; nhãn nổi trên vòng sáng "Nông trại" và tên nơi không đổi.
- Code: `nha_o.ts` tôn trọng `plaque` như `nha_thap.ts`. Luật R-NHA-1 sửa phần cổng tre.


## 2026-11-22.17 — Về sân nhà từ Nông trại: xuất hiện như về từ Khởi Nguyên Trấn (V-233)

- Loại: cảnh 3D (đặc tả) · Người dùng 2026-11-22: ra từ nông trại không đứng quay hướng ở lối vào nông trại mà xuất phát hướng như khi mới về gia viên.
- `nha-ta.json`: portal `nong-trai` `arrive` (9,2; −5) rotY 270 → (0; 10) rotY 180 — giống portal `tong-mon` (lối trục, nhìn nam, camera sau lưng). Ngoài vòng, không kẹt va chạm.
- Kiểm `portals.ts` (R-HANH-4): chỉ báo "nhìn về phía vòng" khi chỗ đứng cách tâm vòng ≤ 8 m (chỗ mới cách ≈ 19 m).
