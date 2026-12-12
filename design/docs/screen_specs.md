# Đặc tả màn

Mỗi màn đã vẽ trên canvas một mục `## <Màn>` — `/ui-apply` chỉ đọc đúng mục của màn đang áp. Màn chưa có ở đây
thì vẫn theo code (`/ui-apply kiem` bỏ qua).

> **Luật R-HUD-4 (người dùng 2026-11-14, mục CHANGELOG 2026-11-14.29) — ghi đè các mục cũ dưới đây:** biển, tên nơi /
> khu, vòng trận, ấn son, chữ trang trí chỉ tiếng Việt. Đã bỏ: tiêu đề 日課榜 (→ "Nhiệm vụ hằng ngày" Lora 28), triện 畢
> (→ "Xong" + "hôm nay"), tiêu đề 藏書閣 (→ "Tàng Thư Các" Lora 24), ấn son 雜貨 (bỏ), ấn son 溫故 (→ "Ôn"), chữ 文 錢
> mặt trước xu (trơn), chữ Hán góc thẻ vật + giá chữ Hán ở Tạp hoá / Trang trí, 傳音 cạnh "Kênh chung", 自習 / 典書 ở
> Khu tự học, tên Hán 五子棋 / 鬥字 đầu bảng cách chơi, chữ Hán trên màn tải và thẻ "sắp mở", 園 / 院 / 房 ở ô trang
> trí. Chữ Hán chỉ còn ở **nội dung học** (thẻ bộ thủ, màn ôn, Đấu chữ, sổ từ HSK, mặt sau xu khắc bộ vừa học).

Mẫu một mục:

```markdown
## <Màn> · artboard `<Tên>.dc.html` · từ mục <mã CHANGELOG>

- Mục đích: …
- Mở khi / đóng khi: … (luật `R-…`)
- Bố cục dọc 390×844: … · ngang 844×390: …
- Trạng thái đã vẽ: bình thường · …
- Số đo: lề, khoảng cách, cỡ chữ (theo token)
- Chuỗi: khoá → chữ
- Ảnh: `screens/<Màn>-doc.png`, `screens/<Màn>-ngang.png`
```

## HUD (lớp nổi trên cảnh 3D) · artboard `HUD-doc.dc.html`, `HUD-ngang.dc.html` · từ mục 2026-11-11.3

- Mục đích: chữ và nút nổi trên cảnh khi chơi. **Một chất liệu cho cả bộ — hướng C "ngọc bích · lụa"**: kính mờ
  trắng sương (`frost*`) + blur, viền trong 1 px `frost-line`, viền ngoài 1 px `frost-outline`; chữ `slate`, nhấn
  `jade`; hoạ tiết duy nhất là chấm vàng `gold` (5–6 px). Thay toàn bộ HUD cũ (chip kính tối, thẻ gỗ, nhãn vàng).
- Artboard: `HUD-doc` (Ngoại Môn, lần đầu có hướng dẫn) · `HUD-doc-vao-khu` (thẻ tên khu, joystick đang
  giữ) · `HUD-doc-the-dai` (tên khu dài nhất, "cả sân") · `HUD-ngang` (tai thỏ trái) ·
  `HUD-ngang-vao-khu` (tai thỏ phải) · `HUD-thanh-phan` (mọi thành phần trên nền trời sáng `#A9C8E8` và tường vôi
  `#EEE9DF`). `HUD-A/B/C-*` chỉ là bản phác 3 hướng — không áp.
- Bố cục dọc 390×844 (safe trên 47, dưới 34):
  - Chip tên khu: trái 16, trên safe + 12; cao 36, pill, padding 0 14 0 12, chấm vàng 6 px + chữ 13/700 `slate`,
    phần " · <khu>" màu `jade`; không xuống dòng (tên dài nhất "Văn Uyên Tông · Linh Dược Viên" vẫn một dòng).
  - Nút góc nhìn: phải 16, trên safe + 8; cao 44, pill, padding 0 16, chữ 13/700.
  - ~~Thẻ mời~~ — **đã bỏ** (2026-11-11.4): học bằng nút nổi trên vật trong nhà, xem mục "Trong nhà".
  - Nhãn tên trên đầu nhân vật (từ 2026-11-14.3): **chữ trơn** kiểu game nhập vai — không nền, không khung, không chấm;
    chữ 13/700 ngà #F4F1EA, giãn .02em, viền mực `slate` .6 px + bóng 0 1 2 `slate` .85 và quầng 6 px .45. Ẩn khi
    chữ nhập định hiện, khi bản đồ truyền tống / màn tải / bài học phủ cảnh (L-11).
  - Dòng hướng dẫn lần đầu: trái/phải 24, dưới 186 (trên vùng joystick); padding 10 14, radius 12, `frost` .84,
    chữ 13 line-height 1.5 giữa.
  - Joystick gợi ý (chưa chạm): tròn 110, trái 36, dưới safe + 28; nền `frost-weak`, núm 40 `jade` 85 %, chữ
    "kéo để đi" 12/700. Đang giữ: vòng 120 hiện **ở chỗ ngón chạm** (tâm vòng = điểm chạm), nền .38, chấm tâm 6 px,
    núm 48 `jade` đặc + viền trắng, lệch theo hướng kéo (tối đa tới mép vòng).
  - fps: chỉ chế độ gỡ lỗi; góc dưới phải (phải 16, dưới safe + 12), mono 11, nền `frost` .8, radius 6.
- Bố cục ngang 844×390 (safe trái = phải 47, dưới 21; tai thỏ có thể ở bên nào cũng được → lề hai bên bằng nhau):
  - Chip: trái safe + 12, trên 12. Nút góc nhìn: phải safe + 12, trên 8.
  - Dòng hướng dẫn: giữa dưới, rộng 420, dưới safe + 12, padding 8 14.
  - Joystick gợi ý: tròn 100 (núm 36), trái safe + 28, dưới safe + 12.
- Trạng thái đã vẽ: trong khu · ngoài mọi khu (chip chỉ "Văn Uyên Tông") · tên khu dài nhất · trong nhà (mục "Trong
  nhà") · góc nhìn gần / cả sân · joystick gợi ý / đang giữ · lần đầu (có dòng hướng dẫn) · gỡ lỗi (fps).
- Tương phản: `slate` trên `frost` ≥ 9 : 1 cả trên trời sáng lẫn tường vôi (frost .82 đủ đặc, **không phụ thuộc blur**
  — WebView không hỗ trợ `backdrop-filter` thì bỏ blur, giữ nền). Trắng trên `jade` 8,4 : 1. Nút chạm ≥ 44.
- Chuỗi: có sẵn trong code (`index.html`, `zones.ts`); thêm vào `l10n/vi.arb`: `camNear`, `camYard`, `joyHint`.
- Luật: `R-DIEU-1` (joystick 45 % trái, hiện ở chỗ chạm), `R-HUD-1` (chip), `R-MAN-1` (safe area).
- Ảnh: chưa có ảnh — dùng `source/HUD-*.dc.html`.

## Thẻ tên khu (mới) · artboard `HUD-doc-vao-khu.dc.html`, `HUD-ngang-vao-khu.dc.html` · từ mục 2026-11-11.3

- Mục đích: "nghi thức" chuyển cảnh — bước vào khu mới thì hiện tên khu lớn bằng chữ Hán + tiếng Việt.
- Mở khi: nhân vật bước qua ranh giới **vào** một khu khác khu trước đó (cùng lúc chip đổi chữ, `R-HUD-1`). Mờ vào
  0,25 s, giữ ~2 s, mờ ra 0,4 s. Ra khỏi mọi khu: không hiện. Đang hiện mà vào khu khác: thay chữ, đếm lại 2 s.
  Không chặn chạm (pointer-events: none). Không hiện khi bước vào / ra một nhà (chip đổi, thẻ không hiện).
  → **đề xuất luật mới `R-HUD-3`** (CHANGELOG 2026-11-11.4; mã `R-HUD-2` đã dùng cho mái mờ).
- Bố cục dọc: giữa ngang, trên 168 (giữa chip và nhân vật); rộng 240, padding 16 20 14, `radius.card`, `frost-strong`
  .80, blur 14, `shadow.card` (.2). Chữ Hán Noto Serif SC 700 52 (`area-han`), giãn .14em, `jade`; dưới là vạch
  160 px: hai đường 1 px rgba(36,50,58,.3) + chấm vàng 5 px giữa; tên Việt Lora 700 20 `slate`.
- Bố cục ngang: giữa ngang, trên 22; rộng 210; chữ Hán 40, vạch 140, tên 18.
- Chuỗi: `areaHan*` + `area*` trong `l10n/vi.arb` (cần trường trong đặc tả cảnh — "Cần code").
- Ảnh: chưa có ảnh.

## Màn tải (mới) · artboard `ManTai-doc.dc.html`, `ManTai-ngang.dc.html` · từ mục 2026-11-11.3

- Mục đích: che lúc mở app, trước khi cảnh 3D hiện (dựng cảnh vài giây).
- Mở khi: app khởi động. Đóng khi: cảnh vẽ khung hình đầu tiên → mờ ra 0,4 s. Không có nút. → **đề xuất `R-MAN-2`**.
- Bố cục dọc: nền `mist`; đáy là 3 lớp núi phẳng (`mist-far`, `mist-near`, mây `#F4F7F6`) cao 300 — SVG, không ảnh.
  Khối giữa, trên 270: 文淵宗 Noto Serif SC 700 56 giãn .16em `jade` · vạch 180 (hai đường + chấm vàng) · "Văn Uyên
  Tông" Lora 700 24 `slate` · cách 48 · thanh tiến trình rộng 200 cao 2 (nền rgba(36,50,58,.15), phần đã tải
  `jade`, đầu là chấm vàng 8 px có quầng .25) · dòng 13/500 "Đang mở sơn môn… 62%".
- Bố cục ngang: núi cao 170; khối giữa trên 70; chữ Hán 48, tên 22, cách thanh 22.
- Tiến trình: theo tiến độ dựng cảnh thật nếu có; không có thì chạy giả tới 90 % rồi chờ khung hình đầu.
- Chuỗi: `siteHan`, `siteName`, `loadingStatus`.
- Ảnh: chưa có ảnh.

## Màn bài học (Flutter native) · artboard `BaiHoc-doc.dc.html`, `BaiHoc-ngang.dc.html`, `BaiHoc-doc-chu-dai.dc.html` · từ mục 2026-11-11.10

- Mục đích: học một chữ Hán; màn Flutter che toàn bộ cảnh 3D (cảnh ngừng vẽ).
- Mở khi: trang gửi `openLesson` (bấm nút học nổi / chạm vật học — `R-VUNG-2`, `R-VUNG-3`; cầu nối `docs/bridge.md`).
  Đóng khi: "Ra sân" hoặc nút quay lại của máy → trang nhận `resume`, nhân vật đi lại được, nút học vẫn hiện nếu còn
  trong vùng (`R-VUNG-3`). Mở / đóng: mờ dần ~0,2 s.
- Chất liệu C: nền `mist` + hai lớp núi phẳng ở đáy (`mist-far`, `mist-near`; dọc viewBox 390 × 300 theo bề ngang,
  ngang cao 160) — như màn tải.
- Bố cục dọc 390×844: lề trên 12 + vùng an toàn, hai bên 16, dưới 16 + vùng an toàn; cột: dòng nhỏ "BÀI HỌC CHỮ HÁN"
  (11/700 giãn .12em `slate`, giữa) · 16 · **thẻ lụa** giãn hết chỗ còn lại · 16 · nút "Ra sân" cao 52 rộng hết.
- Bố cục ngang 844×390: lề hai bên 12 + vùng an toàn, trên 12, dưới 12 + vùng an toàn; hàng: thẻ lụa giãn · 16 · cột
  150 (dòng nhỏ ở trên, cách đỉnh 10; nút "Ra sân" ở đáy).
- Thẻ lụa: nền `frost-strong`, viền 1 `frost-outline`, bo `radius.card` 16, bóng `shadow.card`; đệm 24 × 22 (ngang
  16 × 24); nội dung căn giữa theo chiều cao, cuộn trong thẻ nếu màn thấp.
  - Dọc: chữ Hán 140/700 Noto Serif SC `jade` (cao dòng 1) · 8 · pinyin Lora 700 22 `lacquer` · 8 · nghĩa 18/700
    `slate` (giữa) · 22 · vạch (hai đường rgba(36,50,58,.2) + chấm vàng 5 px) · 22 · bảng dòng phụ.
  - Ngang: cột 170 (chữ Hán 140 + pinyin, cách 6) · 24 · vạch dọc có chấm vàng · 24 · cột phải: nghĩa 18/700 (trái)
    · 14 · bảng dòng phụ (cỡ 14, cách dòng 8).
  - Bảng dòng phụ: hai cột (nhãn tự co, cách 16): nhãn 15/700 `jade` · giá trị 15/500 `slate`, cao dòng 1,45, cách
    dòng 12. Chữ Hán trong giá trị dùng Noto Serif SC. Dài thì xuống dòng trong cột giá trị.
- Nút "Ra sân": nền `jade`, chữ `on-jade` 15/700, mũi tên trái 18, bo `radius.button` 12, cao 52, bóng `shadow.primary`.
- Vàng (`gold`) chỉ dùng cho chấm trang trí — chữ vàng trên nền sáng không đủ tương phản.
- Font (Flutter): đóng gói trong app (`app/assets/fonts/`, sinh bằng `web/scripts/fonts-app.mjs`); nguyên âm pinyin
  dấu mũ ngược (ǎ ǐ ǒ ǔ ǚ) Be Vietnam Pro / Lora không có → lấy từ Noto Serif SC.
- Trạng thái đã vẽ: chữ 快 dọc + ngang; chữ 書 dọc (dòng "Giản thể", từ dài).
- Chuỗi: `lessonEyebrow`, `lessonBack`; nhãn dòng phụ ("Bộ", "Nét", "Từ", "HSK", "Giản thể") đến từ nội dung bài
  (`web/src/zones/zones.ts`).
- Ảnh: `screens/BaiHoc-doc.png`, `screens/BaiHoc-ngang.png`, `screens/BaiHoc-doc-chu-dai.png` (chụp màn Flutter đã áp,
  font thật; bóng thẻ trong ảnh không mờ do trình vẽ của test).

## Trong nhà (nội thất + nút học) · artboard `TrongNha-doc.dc.html`, `TrongNha-ngang.dc.html`, `NoiThat-mat-bang.dc.html` · từ mục 2026-11-11.4

- Mục đích: thay thẻ mời ngoài sân — người chơi đi vào giảng đường / thư viện, học bằng vật trong nhà. **Đã có trong
  code** (`b3c4cf3`); mục này ghi lại thiết kế làm chuẩn để kiểm lệch.
- Mặt bằng (`NoiThat-mat-bang`): giảng đường 13 × 7 m, cửa giữa 2,4 m — bảng đen 4 m tường sau (chữ Hán bài học),
  bục 6 × 1 m cao 0,2, thầy áo xà lam cạnh trái bảng, 4 án thư 1,6 × 0,6 + bồ đoàn, lối giữa. Thư viện 7 × 6 m, cửa
  2 m — kệ sách tường sau + hai tường bên, án đọc 1,4 × 0,7 có sách mở giữa phòng.
- Khi ở trong: mái + tường trước + cột trước mờ 15 % (0,3 s), camera ≤ 6 m (`R-HUD-2`); chip "Văn Uyên Tông · <tên nhà>"
  (`R-HUD-1`).
- **Nút học nổi trên vật** (thành phần mới): neo phía trên vật học (giảng đường: trên mép trên bảng; thư viện: trên án
  đọc), giữa ngang theo vật. Pill, cao 48 dọc · 44 ngang, padding 0 20 0 16 (ngang 0 18 0 14), nền `jade`, viền 1 px
  `frost-line`, chữ trắng 15/700 + chữ Hán Noto Serif SC 20, chấm vàng 6 px bên trái, `shadow.primary` + 0 6px 16px
  rgba(36,50,58,.3); mũi nhọn tam giác 16 × 9 `jade` chỉ xuống vật. Hiện khi đứng trong vùng học (`R-VUNG-1`); chạm
  vật học cũng mở bài (`R-VUNG-2`); đang mở bài thì nhân vật đứng yên (`R-VUNG-3`).
- Bố cục dọc: chip, nút góc nhìn, joystick gợi ý như HUD; nút học ở trên bảng (≈ 1/3 trên màn), nhãn tên trên đầu
  nhân vật. Ngang: nút học trên án đọc giữa màn; joystick dưới trái.
- Trạng thái đã vẽ: giảng đường đứng gần bảng (dọc) · thư viện đứng gần án đọc (ngang). Chưa vẽ: đứng trong nhà
  nhưng ngoài vùng học (= không có nút học).
- Chuỗi: `lessonActionLearn` "Học chữ", `lessonActionReview` "Ôn chữ" (chữ trên nút: "<action> <chữ Hán>"; nguồn
  thật `ZONE_CONTENT[].action`), `roomGiangDuong`, `roomThuVien`.
- Luật: `R-VUNG-1`, `R-VUNG-2`, `R-VUNG-3`, `R-VA-3`, `R-HUD-1`, `R-HUD-2`.
- Ảnh: `screens/NoiThat-giang-duong-doc.png`, `screens/NoiThat-thu-vien-ngang.png` (chụp Canvas 3D, chưa có HUD).

## Bản đồ truyền tống (cuộn tranh 3D + HUD) · artboard `BanDo-giay.dc.html`, `BanDo-doc.dc.html`, `BanDo-ngang.dc.html` · từ mục 2026-11-13.9

- Mục đích: chọn vùng để truyền tống. Mở khi: nhân vật bước vào vòng trận (giữa Truyền Tống Đài, hoặc vòng trận ở mỗi
  vùng) → hiệu ứng ~1,2 s → cuộn bản đồ bay lên, mở ra trước mặt nhân vật, quay về camera. Đóng khi: bấm "Đóng bản đồ"
  (hoặc nút quay lại của máy) → cuộn lại, bay xuống; hoặc chạm nơi đã mở → màn tải → vùng.
- **Tấm giấy**: `design/scene/ban-do/ban-do-goc.png` 2048 × 1152 (vẽ bằng `ve-ban-do.html`); toạ độ 7 nơi + mọi số đo lớp
  trạng thái: `design/scene/ban-do/ban-do.json`. **Lục địa chia khu** (từ 2026-11-14.2, thay đường "rắn" theo thứ tự):
  mỗi nơi một vùng đất tô màu riêng, ranh giới nét mực nâu, đúng hướng địa lý, không đường nối — Tơ lụa tây bắc,
  Trường Thành bắc, Tử Cấm Thành đông bắc, Rừng trúc tây nam, Văn Uyên Tông giữa (triện 家), Giang Nam đông nam, Bồng
  Lai đảo ngoài biển đông. Sông Hoàng Hà / Trường Giang chảy ra biển, la bàn 北 góc trên phải. Chữ trên giấy: Hán 92
  Noto Serif SC `slate`, Việt 62 Be Vietnam Pro 700 `jade`, viền giấy 16 (đè lên màu khu). **Từ 2026-11-14.4**: mỗi khu một
  mảng nhỏ (elip ≈ 410 × 370) giữa **đất chưa khám phá** (giấy nhạt gạch chéo, núi xám, sương) — chỗ cho nơi mới; biểu
  tượng × 0,8, nhãn Hán 74 / Việt 50, vùng chạm r 130. **Từ 2026-11-14.5**: quan đạo toả từ Văn Uyên Tông tới mép từng
  khu (hình sao, không thứ tự), đường biển sang Bồng Lai, đường cụt nét đứt đi vào sương (nơi mới sau này), Trường
  Thành dọc rìa bắc. **Từ 2026-11-14.6**: nền là **các miền** (Tây Vực, Yên Vân, Kinh Kỳ, Trung Nguyên,
  Ba Thục, Ngô Việt, Đông Hải; Mạc Bắc, Lĩnh Nam, Điền Nam chưa khám phá) — mỗi nơi chỉ là một điểm nhỏ trong miền
  (biểu tượng × 0,6 trên đế giấy, tên Hán 56 / Việt 40, vùng chạm r 105); danh sách vùng ở `ban-do.json` `vung`. **Từ 2026-11-14.7**: trên giấy **chỉ chữ Việt** (không chữ Hán, không
  triện); không còn đường toả về Văn Uyên Tông — chỉ đường biển và đường cụt vào vùng chưa khám phá. **Từ V-54
  (2026-11-15, chờ mục CHANGELOG)**: vẽ đúng **thế đất** từng cảnh — Khởi Nguyên Trấn (440; 800) trên đỉnh bằng của dãy
  núi **Ba Thục góc trái dưới**, biển mây phủ chân núi; Nhà của ta (230; 975) đảo nhỏ nổi trên biển mây, góc trái dưới
  của trấn; Trúc Lâm (860; 740) thung lũng đồng bằng **Trung Nguyên** (đồi thấp, suối từ núi xuống Trường Giang); Nhạn
  Môn Quan (930; 235) ở yên ngựa sống núi Yên Vân; Tử Cấm Thành (1430; 300) đồng bằng Kinh Kỳ; Đôn Hoàng Lộ (330; 290) sa
  mạc + núi cát; Yên Vũ Lâu (1400; 790) sông hồ Ngô Việt; Bồng Lai Đảo (1880; 610) đảo giữa biển, mây quanh. Điền Nam +
  Lĩnh Nam chưa khám phá ở dải nam. Biểu tượng **× 0,36** (60 % cũ), đế giấy 56 × 16; nhãn Việt 46 cách tâm 46; vùng chạm
  **r 120** (Nhà của ta **r 95**) — lớn hơn biểu tượng, phủ nhãn tên. Ghim dx −62, huy hiệu dx 46 dy −46.
- **Lớp trạng thái** (code vẽ chồng lên giấy, theo `ban-do.json`; từ 2026-11-14.2 **không vòng tròn**): đã mở (không vẽ
  gì) · đang ở đây (ghim tròn đầu nhân vật chính `ban-do-nhan-vat.png`, viền ngọc lục + vàng, đuôi chỉ xuống, trên trái
  biểu tượng) · sắp mở (huy hiệu đồng hồ) · vừa chạm nơi sắp mở (viền huy hiệu đổi son, nhấp nháy 2 lần / 0,6 s). Không
  còn trạng thái khoá (R-HANH-1). Ảnh mẫu: `screens/BanDo-trang-thai.png`. **Chữ yêu cầu không vẽ trên giấy** (dọc
  giấy chỉ ≈ 17 % → chữ quá nhỏ) — hiện ở thẻ HUD.
- **Cuộn** (vật 3D, code dựng): hai trục `scroll-wood` dày ≈ 1/25 bề rộng, đầu trục `jade` viền `gold`; giấy giữa.
- Bố cục dọc: cuộn rộng ≈ 97 % màn (giấy 352 × 198), tâm trên ≈ 40 % chiều cao; trên cuộn dòng gợi ý "Chạm một nơi để
  truyền tống" (viên thuốc `frost-strong`, 13/700); dưới cuộn thẻ HUD khi chạm nơi khoá / sắp mở; nút "Đóng bản đồ"
  giữa, dưới cùng (dưới 24 + safe area), cao 48. Cảnh tối 28 %.
- Bố cục ngang: cuộn cao ≈ 76 % màn (giấy 484 × 272), giữa trên; thẻ HUD góc dưới trái (trái safe + 12); nút đóng góc
  dưới phải (phải safe + 12), cao 44.
- **Thẻ HUD nơi chưa đi được**: kính sương .92, viền ngoài son 35 %, bo 14, đệm 12 × 16; huy hiệu khoá 28 + dòng 15/700
  "<Hán> <tên> — cần N chữ" (hoặc "… — cần học xong bộ thủ Trúc Lâm", "… — sắp mở") + dòng 13 "Bạn đã học M chữ.". Tự ẩn
  sau 3 s hoặc khi chạm chỗ khác.
- **Nút "Đóng bản đồ"**: viên thuốc kính sương .92, viền ngoài `slate` 22 %, dấu × 18 + chữ 15/700.
- Trong lúc bản đồ mở: nhân vật đứng yên, joystick + cụm nút hành động ẩn (như `R-VUNG-3`).
- Vùng chạm mỗi nơi: tròn r 150 px giấy → dọc ≈ 51 px, ngang ≈ 72 px.
- Chuỗi: `mapHint`, `mapClose`, `mapNeedChars`, `mapNeedRadicals`, `mapSoon`, `mapLearnedCount`, `mapHere`, `place*`.
- Luật: `R-HANH-1` (mốc mở); đề xuất mới — xem CHANGELOG 2026-11-13.9.
- Ảnh: `screens/BanDo-trang-thai.png` (giấy + trạng thái); màn ghép: chưa có ảnh (nền giữ chỗ là đài cũ 6 cột).

## Thẻ học bộ thủ (Flutter native) · artboard `TheBoThu-doc.dc.html`, `TheBoThu-doc-on.dc.html`, `TheBoThu-ngang.dc.html` · từ mục 2026-11-13.9

- Mục đích: học một bộ thủ ở Trúc Lâm. Mở khi: chạm bia bộ thủ hoặc vật "sống" (suối → 氵/水, đá → 石, trúc → ⺮/竹…),
  hoặc nút học nổi cạnh bia. Đóng khi: nút chính / nút quay lại của máy. Nhân vật đứng yên khi thẻ mở (như `R-VUNG-3`).
- Khung: dùng lại **màn bài học** (nền `mist` + núi, eyebrow, thẻ lụa, nút chính đáy) — cùng số đo lề / thẻ / nút.
- Nội dung thẻ (dọc, từ trên): bộ thủ 120/700 Noto Serif SC `jade` + (nếu hai dạng) cột "dạng đủ" 12/700 + chữ 56 ·
  pinyin Lora 22 `lacquer` · tên "thuỷ — nước" 18/700 · vạch chấm vàng · "Từ hình đến chữ" 15/700 `jade` + 3 ô 78 × 78
  nền `map-paper` (hình vẽ nét 3,2 → chữ triện → chữ khải `jade`) nối bằng mũi tên · bảng dòng phụ ("Nét", "Chữ có bộ
  này": 2–3 chữ, chữ Hán 20 + pinyin + nghĩa).
- Ngang: cột trái 168 (bộ thủ 104 + dạng đủ 40, pinyin 20, tên 16) · vạch dọc · cột phải (dải hình 62 × 62, bảng 14) ·
  cột nút 150 bên phải (eyebrow trên, nút đáy).
- Trạng thái: **lần đầu** — nút "Đã lĩnh hội" (dấu ✓; từ 2026-11-13.19); **đã học** — huy hiệu "Đã học" góc trên
  phải thẻ (viền `jade`, chấm vàng), nút "Xuất định" (mũi tên trái); **hai dạng** (氵/水); **một dạng** (石 — lưu ý 竹
  có dạng ⺮ khi đứng trên).
- Hình "từ hình đến chữ": SVG nét (dữ liệu bộ thủ), không ảnh bitmap.
- Chuỗi: `radicalEyebrow`, `radicalFullForm`, `radicalEvolution`, `radicalStrokes`, `radicalExamples`, `radicalLearn`,
  `radicalBack`, `radicalLearned`; nội dung bộ thủ (tên, pinyin, ví dụ) ở dữ liệu.
- Ảnh: chưa có ảnh (dùng `source/TheBoThu-*.dc.html`).

## Nút hành động (HUD) · artboard `HUD-hanh-dong-doc.dc.html`, `HUD-hanh-dong-ngang.dc.html`, `NutHanhDong-trang-thai.dc.html` · từ mục 2026-11-13.9

- Cụm góc dưới phải (nửa phải màn — `R-DIEU-1`; chạm nút không tính là kéo xoay camera): **Nhảy** tròn 68 nền `jade`
  viền trắng 2, biểu tượng mũi tên lên trên gợn mây 30 trắng, sát góc (dọc: phải 16, dưới 16 + safe; ngang: phải safe +
  12, dưới safe + 9); **Chào** tròn 52 kính sương, trái Nhảy (cách tâm ≈ 86 px), biểu tượng tay chắp 拱手; **Ngồi thiền**
  tròn 52 kính sương, trên Nhảy (≈ 96 px), biểu tượng người ngồi trên đệm. Nhãn 11/700 dưới mỗi nút (viên thuốc kính .82).
- Trạng thái: bình thường · đang nhấn (thu 94 %; Nhảy `jade-press`, nút kính nền tối hơn) · **Thiền đang bật** (nền
  `jade`, viền `gold` 2 + quầng vàng 4, nhãn "Đang thiền" `jade`) · Chào đang diễn 1,6 s (như bật) · vô hiệu (kính .6,
  biểu tượng 45 %, không bóng) — Nhảy khi đang ngồi / không đứng trên đất; Chào, Thiền khi đang bay (`R-DIEU-6/7`).
- Ẩn khi: mở bài học / thẻ bộ thủ, màn tải, bản đồ mở, đang hội thoại.
- Không đè: nút học nổi + nút "Nói chuyện" bám vật trong cảnh (phía trên); joystick nửa trái; góc trên trống (R-HUD-1).
- Chuỗi: `actionJump`, `actionBow`, `actionSit`, `actionSitting`, `actionSitLabel` (nhãn trợ năng).
- Ảnh: chưa có ảnh.

## Hội thoại NPC (HUD) · artboard `HoiThoai-doc.dc.html`, `HoiThoai-doc-dai.dc.html`, `HoiThoai-ngang.dc.html` · từ mục 2026-11-13.9

- **Nút "Nói chuyện"** (`R-NPC-2`): kiểu nút học nổi — viên thuốc `jade` cao 46, biểu tượng bóng thoại 20 + chữ 15/700,
  mũi nhọn chỉ xuống NPC, dưới là bảng tên kính sương 24 "Tiểu Mặc 小墨"; bám trên đầu NPC. Đang nhấn: `jade-press`.
- **Khung thoại**: tấm kính sương .94 đáy màn (dọc: trái / phải 12, dưới 12 + safe; ngang: trái / phải safe + 12, dưới
  safe + 12), bo 16, đệm 26 × 18 × 16, bóng ngược lên. Chân dung tròn 64 (ảnh mặt NPC, viền trắng 3) chồng mép trên trái
  (trái 4, trên −36); bảng tên `jade` cao 32 "Tiểu Mặc 小墨" 14/700 cạnh chân dung (trái 76, trên −16).
- Lời: 16/500 `slate`, cao dòng 1,55, **chạy dần ≈ 40 chữ / giây**; chạm vào khung khi đang chạy → hiện hết; hết lời có
  chấm `jade` 8 cuối câu. Lựa chọn hiện khi lời đã hiện hết.
- Lựa chọn: xếp dọc, cách 8, cao ≥ 46, bo 12, chữ 15/700 trái; thường: nền trắng .7 viền `slate` 18 % + chấm vàng 6;
  "Tạm biệt" luôn cuối: nền trong suốt, viền `slate` 30 %, dấu × 16.
- Ngang: lời bên trái (giãn), cột lựa chọn 270 bên phải. Khung được phủ vùng joystick vì khi thoại joystick không có
  tác dụng (`R-NPC-2`).
- Đang thoại: ẩn joystick, cụm nút hành động, nút "Nói chuyện"; cảnh tối 18 % (chip tên khu, nút góc nhìn đã bỏ — R-HUD-1).
- Đã vẽ: câu chào (3 lựa chọn) · câu dài nhất "tu-chu" (2 lựa chọn) · ngang.
- Chuỗi: `talk`; lời thoại giữ trong dữ liệu hội thoại (`web/src/zones/dialogs.ts`).
- Ảnh: chưa có ảnh.

## Tu luyện (hiệu ứng cảnh + nút ngồi) · artboard `TuLuyen-nhap-dinh-doc.dc.html`, `TuLuyen-nhap-dinh-ngang.dc.html`, `TuLuyen-trinh-tu.dc.html`, `TuLuyen-nut-trang-thai.dc.html`, `TuLuyen-nguoi-khac-thay.dc.html`, `TuLuyen-dom-linh-tu-doc.dc.html` · từ mục 2026-11-13.19

- Mục đích: học bộ thủ bằng ngồi thiền ở vùng có bài học (`R-HANH-3`). Cảnh là của chung, việc học của riêng: nhập
  định + thẻ chỉ máy mình thấy; người khác chỉ thấy kết quả trên nhân vật.
- **Nút ngồi** (cụm nút hành động, cùng chỗ / cỡ 52): tông môn và vùng đã học đủ → "Thiền" như cũ. Vùng có bài học còn
  bộ chưa học → nhãn **"Tu luyện"** + chấm son đếm `count-badge` 22 ở góc trên phải nút (số bộ còn lại; ≥ 100 → "99+");
  trợ năng "Tu luyện, còn N bộ thủ chưa học". Đang ngồi → như "Đang thiền" (`R-DIEU-7`: nền `jade`, viền `gold` + quầng)
  nhãn **"Đang tu luyện"**, ẩn chấm đếm. Đang bay: mờ.
- **Nhập định** (1 s từ lúc ngồi tới lúc thẻ mở; vật 3D / lớp cảnh, không phải HUD):
  - 0 → 0,3 s: **vòng sáng** nở dưới đệm ngồi — elip phẳng trên mặt đất ≈ 1,6 m × 0,45 m (rộng ≈ 1,3 × vai nhân vật),
    lõi `aura-light` mờ dần ra ngoài, viền `gold` .85 nét mảnh + vòng trong trắng .8. Sau đó "thở" nhẹ (co giãn 4 %, 2 s).
  - 0,3 → 1 s: **chữ của bộ sắp học** hiện dần trên đầu (≈ 0,5 m trên đỉnh đầu, cao ≈ 0,5 m), màu `jade`, quầng trắng →
    vàng; mờ 0 → 0,7.
  - 1 s: chữ lớn lên 1,15 lần, sáng hẳn rồi tan (0,15 s) → thẻ học bộ thủ mở. Không có thanh tiến trình.
  - Đứng dậy trước 1 s: vòng sáng + chữ tắt dần 0,2 s, không mở thẻ.
  - Vùng không có bài (tông môn) hoặc đã học đủ: không có vòng sáng / chữ.
- HUD khi đang tu: joystick vẫn hiện (kéo = đứng dậy, chữ "kéo để đứng dậy"), Nhảy mờ, Chào thường.
- **Thẻ học bộ thủ**: nút "Đã lĩnh hội" (lần đầu) — đóng thẻ, **vẫn ngồi** (`R-HANH-3`); "Xuất định" (bộ đã học) —
  đóng thẻ và **đứng dậy** nếu đang ngồi (đề xuất luật, xem CHANGELOG 2026-11-13.19).
- **Người khác thấy** (chốt hướng, code làm sau — `TuLuyen-nguoi-khac-thay`): đang tu → 2–3 chữ đã học bay vòng ngang
  ngực (bán kính ≈ 1,1 m, 1 vòng / 8 s, mờ 75 %, viền trắng mảnh), chữ của người khác mờ 60 %; học xong một bộ → chữ mới
  từ trên đầu thu vào ngực 0,6 s, hào quang sau lưng sáng một nhịp; hào quang theo số bộ đã học (mờ 8 % / 16 % / 28 %
  ở 10 / 25 / 50 bộ, `gold`, không tia); xa > 12 m chỉ còn vòng sáng; mỗi người tối đa 3 chữ.
- **Đốm linh tự** (đợt 2, chốt hướng — `TuLuyen-dom-linh-tu-doc`): đốm sáng ≈ 0,25 m (`aura-light`) ở vật hợp nghĩa,
  chữ bộ thủ mờ 55 % phía trên; đứng trong ≈ 2 m → nút nổi "Lĩnh hội 木" (kiểu nút "Nói chuyện"). Không mở bằng chạm vào
  cảnh (`R-VUNG-2`). Chỉ người đó thấy.
- **Linh địa** gợi ý cho `/canh` (3–5 chỗ ở Trúc Lâm): đình trúc, bờ suối (氵), chân thác, gốc trúc già (竹 / 木), mỏm đá
  ngắm núi (山 / 石).
- Chuỗi: `actionCultivate`, `actionCultivating`, `actionCultivateLabel`, `radicalLeft`, `radicalLearn`, `radicalBack`,
  `spiritTap`.
- Ảnh: nền giữ chỗ `screens/Canh-rung-truc-tu-luyen.png` (nhân vật trong ảnh đang đứng); màn ghép chưa có ảnh.

## Bảng nhiệm vụ hằng ngày 日課榜 (Flutter native) · artboard `NhiemVu-doc.dc.html`, `NhiemVu-doc-moi.dc.html`, `NhiemVu-doc-xong.dc.html`, `NhiemVu-ngang.dc.html` · từ mục 2026-11-13.25

- Mục đích: xem 2 việc hôm nay + chuỗi ngày (`R-NV-1/2`). Mở khi: nút "Xem bảng" gần bảng (dưới 2,5 m) hoặc chọn "Hôm nay
  có việc gì?" với Tiểu Mặc (`openDaily`, `R-NV-3`). Đóng: "Đóng bảng" / nút quay lại của máy. Nhân vật đứng yên khi mở.
- Khung: **màn bài học** (nền `mist` + núi, eyebrow 11/700 hoa "Văn Uyên Tông · cổng nam", thẻ lụa `frost` .86 bo 16,
  nút đáy 52). Nút đáy là nút **phụ** (viền `slate` 30 %, nền trắng .55, dấu ×) — hành động chính là "Ôn ngay" trong thẻ.
- Thẻ (dọc, từ trên): tiêu đề 日課榜 40 Noto Serif SC `jade` giãn chữ .08em + dòng "Nhiệm vụ hằng ngày · <thứ> <ngày/tháng>"
  13/700 · vạch chấm vàng · **việc 1 "Lĩnh hội"** · **việc 2 "Ôn tập"** · vạch chấm vàng · **chuỗi**.
- Một việc: vòng trạng thái 36 (chưa xong: viền `slate` 30 % 2 px; xong: nền `jade` + ✓ trắng + quầng vàng 3) · tên
  16/700 · phải: tiến độ (Lĩnh hội: 3 chấm 14 — đã học tô `jade`, chưa viền `jade` 40 % — + "n/3" 14/700; Ôn tập: "còn n")
  · dòng phụ 13 (xong → chữ `jade`). Ôn tập có bộ đến hạn: hàng ô chữ 34 × 34 nền `map-paper` (chữ Hán 20 `jade`, tối đa
  một hàng, thừa → "+n") + nút **"Ôn ngay"** chính cao 46 rộng hết cột (mở màn ôn tại chỗ — `R-ON-5`).
- Chuỗi: "Tu liền" 13/700 + số Lora 40 `jade` + "ngày"; phải "Kỷ lục **n** ngày" 13. Dải 7 ngày (T2 … CN) vòng 26: đã
  tính = `jade` + ✓; hôm nay chưa xong = viền đứt `jade` 2; hôm nay đã xong = như đã tính + quầng vàng; bỏ ngày = nền
  `slate` 8 %; chưa tới = viền mảnh. Dòng phụ 12 theo trạng thái (`dailyKeep` / `dailyDone` / `dailyStart`). Chuỗi
  hôm nay = kỷ lục và vừa tăng → viên "Kỷ lục mới" (viền `gold`, nền vàng 14 %, chấm vàng, chữ `slate`).
- **Xong cả 2**: triện son 62 × 62 xoay −8° góc trên phải thẻ (viền `lacquer` 3, chữ 畢 30 + "xong" 9/700), trợ năng
  "Hôm nay đã xong".
- Trạng thái đã vẽ: đang dở (2/3, còn 4 bộ, chuỗi 5 / kỷ lục 7) · mới cài (0/3, không bộ đến hạn → Ôn tập xong, chuỗi 0)
  · xong cả 2 + chuỗi dài (23, kỷ lục mới). Học đủ 50 bộ: Lĩnh hội xong, dòng phụ `dailyLearnAll`.
- Ngang: một thẻ hai cột — trái 2 việc (nút "Ôn ngay" cao 42), vạch dọc, phải 250 (tiêu đề + chuỗi); cột nút 120 phải,
  nút "Đóng" cao 48 ở đáy.
- Chuỗi: `daily*`, `boardOpen`, `boardOpenLabel`. Luật: `R-NV-1/2/3`, `R-ON-5`, `R-MAN-1`.
- Ảnh: chưa có ảnh.

## Màn ôn câu đố (Flutter native) · artboard `OnTap-doc-chua-chon.dc.html`, `OnTap-doc.dc.html`, `OnTap-doc-dung.dc.html`, `OnTap-doc-sai.dc.html`, `OnTap-doc-ket-qua-bo.dc.html`, `OnTap-doc-tong-ket.dc.html`, `OnTap-ngang.dc.html`, `OnTap-muc-ket-qua.dc.html` · từ mục 2026-11-13.25

- Mục đích: ôn các bộ đến hạn (`R-ON-1…5`, dữ liệu `openReview`). Mở khi: ngồi thiền ở Trúc Lâm còn bộ đến hạn, hoặc
  "Ôn ngay" trên bảng nhiệm vụ. Nhân vật đứng yên khi mở.
- Khung: màn bài học (như trên) nhưng **không eyebrow** — thay bằng thanh trên: nút tròn × 44 (kính sương, "Thoát lượt
  ôn") + cột: dòng "ÔN TẬP" 12/700 hoa · "Bộ i / n" phải, dưới là thanh tiến độ chia n đoạn cao 6 cách 4 (đã xong
  `jade`, đang làm `jade` 45 %, chưa `slate` 14 %).
- Thẻ câu hỏi: "Câu 1 / 2 · Pinyin" (hoặc "Câu 2 / 2 · Nghĩa") 12/700 `jade` · bộ thủ 110 Noto Serif SC `jade` · câu hỏi
  17/700 ("Bộ này đọc là gì?" / "Bộ này nghĩa là gì?") · 3 phương án dồn đáy thẻ, cách 10.
- Phương án: cao ≥ `option-row` 58, bo 14, đệm ngang 16, nền trắng .75, viền `slate` 18 % 1 px; dấu tròn 20 bên trái;
  chữ: pinyin Lora 22, nghĩa 16/700 ("thuỷ — nước"). **Đang chọn**: viền `jade` 2, nền `jade` 8 %, dấu tròn có chấm
  `jade`. Đổi được tới khi bấm "Kiểm tra".
- Nút đáy **"Kiểm tra"** (chính 52): chưa chọn → vô hiệu (nền `jade` 35 %, không bóng).
- Sau khi kiểm tra: đáp án đúng viền `jade` 2 + nền `answer-right-bg` + dấu ✓ tròn `jade`; chọn sai viền `lacquer` 2 + nền
  `answer-wrong-bg` + dấu × tròn `lacquer`; các phương án khác mờ 60 %. Nút "Kiểm tra" thay bằng **khung phản hồi**
  (bo 14, đệm 14 × 16, viền + nền theo đúng / sai): dòng 16/700 có dấu ("Đúng rồi!" / "Chưa đúng — thuỷ · nước") + nút
  chính "Câu tiếp →".
- **Kết quả một bộ** (sau câu 2): thẻ giữa — "Kết quả bộ này" 12/700 `jade`, bộ thủ 110, pinyin Lora 22 `lacquer`, tên 18/700,
  vạch chấm vàng, **viên mức** cao 40 (Nhớ rõ · 2/2 — `jade` / nền `answer-right-bg`; Nhớ một phần · 1/2 — viền `gold`,
  nền `answer-partial-bg`, chữ `slate`; Chưa nhớ · 0/2 — `lacquer` / nền `answer-wrong-bg`), câu hạn kế 15
  ("Lên bậc — ôn lại sau 7 ngày", "Lùi một bậc — ôn lại sau 3 ngày", "Về bậc đầu — mai ôn lại"; số ngày từ dữ liệu),
  bảng nhỏ Pinyin / Nghĩa đúng-sai. Nút "Bộ tiếp →" (bộ cuối: thẳng tổng kết).
- **Tổng kết**: vòng ✓ 48 `jade` + quầng vàng, "Ôn xong n bộ" 22/700, "Việc Ôn tập hôm nay đã xong." · 3 ô đếm (Lora 28)
  theo 3 mức · các ô chữ của lượt (nền `map-paper`, viền màu mức + "n/2") · dòng gợi ý việc còn lại · nút "✓ Xong".
- Thoát giữa lượt (×): đóng ngay, **không hỏi lại** — bộ đã chấm giữ kết quả, bộ chưa chấm vẫn đến hạn (`R-ON-5`).
- Ngang: thẻ hai cột — trái 220 (bước, bộ thủ 96, câu hỏi), phải 3 phương án cao 50; cột phải 150: thanh tiến độ trên,
  nút "Kiểm tra" / "Câu tiếp" đáy.
- Chuỗi: `review*`. Luật: `R-ON-1…5`, `R-NV-1`, `R-MAN-1`.
- Ảnh: chưa có ảnh.

## Nút "Xem bảng" (HUD) · artboard `XemBang-doc.dc.html`, `XemBang-ngang.dc.html` · từ mục 2026-11-13.25

- Kiểu nút "Nói chuyện" (viên thuốc `jade` 46, biểu tượng bảng 20, mũi nhọn xuống) bám trên bảng 日課榜, dưới là nhãn
  kính sương "Nhiệm vụ hằng ngày 日課榜". Hiện khi đứng dưới 2,5 m (`R-NV-3`). Còn việc hôm nay → chấm son `count-badge`
  số việc còn (1 / 2); xong cả 2 → không chấm. Trợ năng `boardOpenLabel`.
- Ảnh nền giữ chỗ `screens/Canh-tieu-mac-bang.png` (bảng trong ảnh còn ghi 文淵榜).

## Trò chơi Kỳ Văn Uyển — Ngũ Tử Kỳ 五子棋 (HUD) · artboard `Co-doc-luot.dc.html`, `Co-doc-nghi.dc.html`, `Co-doc-thang.dc.html`, `Co-ngang.dc.html`, `Co-ket-qua.dc.html` · từ mục 2026-11-13.27

- Mở khi: ngồi vào ghế bàn cờ ("Vào bàn", `R-NGOI-1`, `R-GIAO-1`); camera nhìn xuống bàn 13 × 13. Ẩn khi rời bàn.
- **Khi ngồi chơi ẩn joystick + cụm Nhảy / Chào / Thiền** — cả màn là bàn, chạm là chạm bàn. Rời: nút **"Rời bàn"**
  (đề xuất đổi luật, xem CHANGELOG 2026-11-13.27).
- Dọc: dải trên (trên 8 + safe): trái nút "Rời bàn" viên thuốc kính sương cao 44 (biểu tượng cửa ra 18 + chữ 14/700); phải
  viên tỉ số phiên cao 44 ("● Đạo hữu **2** : **1** Tiểu Mặc ○" — số Lora 20 `jade`, quân đen / trắng 14). Đáy (dưới 12 +
  safe, giữa): **viên lượt** cao 48 — lượt mình: chấm `jade` 10 + quầng + "Lượt đạo hữu" 14/700 + "· ● chạm giao điểm để
  đặt" 14/500; NPC nghĩ: chân dung 32 + "Tiểu Mặc đang nghĩ" + 3 chấm nhấp nháy (1,2 s).
- Trên bàn 3D (code cảnh): quân vừa đi có chấm son `lacquer` ≈ 1/3 đường kính; hết ván → 5 quân thắng viền `gold` sáng.
- **Thẻ kết quả ván** (thay khung thoại "Vâng"): tấm kính sương .95 đáy màn (trái / phải 16), bo 16, đệm 34 × 18 × 16; chân dung
  56 chồng mép trên trái (−30), bảng tên `jade` 28; dòng "Thắng" (`jade`) / "Thua" (`lacquer`) / "Hoà" (`slate`) 24/700 +
  "Tỉ số a : b" 14/700; lời NPC 16/500 trong ngoặc kép (R-CO-3); hàng nút: **"Ván mới"** chính 48 (giãn) + **"Rời bàn"** phụ.
  "Ván mới" = đóng (R-CO-3: bàn dọn, ván mới, người đi trước).
- Ngang: bàn giữa; "Rời bàn" góc trên trái, tỉ số góc trên phải, viên lượt góc dưới phải (bỏ vế "chạm giao điểm…").
- Chuỗi: `game*`, `gomokuHint`. Luật: `R-GIAO-1`, `R-CO-1/2/3`, `R-MAN-1`.
- Ảnh: nền giữ chỗ `screens/Ky-van-uyen-ngu-tu-ky.png` (cắt bỏ HUD cũ; NPC trong ảnh còn đứng ở bàn); màn ghép chưa có ảnh.

## Trò chơi Kỳ Văn Uyển — Đấu chữ 鬥字 (HUD) · artboard `Dau-doc-luot.dc.html`, `Dau-doc-dung.dc.html`, `Dau-doc-sai.dc.html`, `Dau-doc-mo-nghi.dc.html`, `Dau-doc-mo-chon.dc.html`, `Dau-doc-ket-thuc.dc.html`, `Dau-doc-chua-hoc.dc.html`, `Dau-ngang.dc.html` · từ mục 2026-11-13.27

- Mở khi: ngồi vào ghế bàn Đấu chữ. Ẩn joystick + cụm nút hành động như Ngũ Tử Kỳ; "Rời bàn" góc trên trái.
- Dọc, trên xuống: hàng 1 (trên 8 + safe) "Rời bàn" + viên tiến độ cao 44 ("Câu n / 10" 13/700 + 10 chấm 10: đúng `jade`, sai
  `lacquer`, câu hiện tại `jade` 45 % viền trắng, chưa `slate` 18 %); hàng 2 (trên 64 + safe) **hai thẻ điểm** 52: trái Mặc
  Ông (chân dung 36 · tên 13/700 · số Lora 24 `jade`), phải Đạo hữu (đối xứng); đang tới lượt ai → viền `jade` 2; vừa được
  điểm → quầng vàng 4. Giữa: thẻ bộ thủ trên bàn 3D lật ngửa (giấy `map-paper`, viền `jade`, chữ lớn — code cảnh).
- Đáy (trái / phải 16, dưới 12 + safe): **ô câu hỏi** kính sương bo 14 ("Bộ 木 nghĩa là gì?" 18/700, chữ Hán 22 `jade`; dòng
  phụ 12: "Lượt đạo hữu · chạm một nghĩa" / sau khi chấm: "mộc · mù — cây" / NPC nghĩ: chân dung + "Mặc Ông đang nghĩ…")
  + **4 ô nghĩa** lưới 2 × 2 cách 10: cao ≥ 64, bo 14, nền `map-paper`, viền `slate` 20 %, chữ 16/700, bóng nhẹ.
- **Chạm là chọn** (không có "Kiểm tra" — nhịp đấu nhanh, khác màn ôn). Sau khi chọn ~1 s (R-DAU-2): ô đúng viền `jade` 2
  nền #E3EBE4 + dấu ✓; ô chọn sai viền `lacquer` 2 nền #F3E1DC + dấu ×; ô khác mờ 55 %; viên báo giữa màn (trên ô câu hỏi)
  "Đúng rồi! +1 điểm" / "Chưa đúng — mộc · cây" (cao 44, viền + chữ theo đúng / sai).
- Lượt Mặc Ông: 4 ô mờ, không chạm được; thẻ điểm Mặc Ông viền `jade`; khi chọn xong ô đó gắn huy hiệu "Mặc Ông" (chân dung
  20 trên nền `slate`) rồi chấm như trên ("Mặc Ông đúng · +1" / "Mặc Ông sai — …").
- Cuối ván: thẻ kết quả như Ngũ Tử Kỳ (chân dung Mặc Ông, "Thắng 4 : 3", lời kết từ dữ liệu hội thoại, "Ván mới" / "Rời bàn").
- Chưa học bộ nào (`R-DAU-1`): không thẻ, không thẻ điểm; khung thoại NPC sẵn có (cảnh tối 18 %) với câu của luật + lựa chọn
  "Vâng, con đi đây (rời bàn)".
- Ngang: bàn giữa; cột trái 200 ("Rời bàn", 2 thẻ điểm xếp dọc, tiến độ ở đáy); cột phải 236 (ô câu hỏi + 4 nghĩa xếp dọc cao ≥ 48).
- Chuỗi: `game*`, `duel*`. Luật: `R-GIAO-1`, `R-DAU-1/2`, `R-VUNG-1`, `R-MAN-1`.
- Ảnh: nền giữ chỗ `screens/Ky-van-uyen-dau-chu.png` (cắt bỏ khung thoại); màn ghép chưa có ảnh.

## Danh mục sách Tàng Thư Các (Flutter native) · artboard `DanhMuc-doc.dc.html`, `DanhMuc-doc-xac-nhan.dc.html`, `DanhMuc-doc-dang-giu.dc.html`, `DanhMuc-ngang.dc.html` · từ mục 2026-11-13.28

- Mở khi: thoại thủ thư → "Mượn sách" (`openLibrary`, `R-SACH-1`). Đóng: "Đóng" / nút quay lại của máy. Nhân vật đứng yên.
- Khung màn bài học; eyebrow "Tàng Thư Các · quầy mượn sách". Thẻ: 藏書閣 30 Noto Serif SC `jade` giãn .1em · "Sổ từ HSK"
  15/700 · dòng phụ 13 · **kệ gỗ** 2 tầng × 3 cuốn (tầng: thanh `shelf-wood` cao 10, bóng #6B4429 4 px + bóng mờ).
- Bìa cuốn 96 × 128 (bo 4 / 8 / 8 / 4, gáy tối 6 px bên trái, khung chỉ vàng mảnh trong bìa): số cấp chữ Hán 一 … 六 (≈ 35 % rộng)
  + "HSK n" 13/700 + "简体" 9/700 góc dưới phải; dưới bìa: tên cấp 13/700 + số từ 12. Màu bìa cuốn đã soạn: HSK 1 `jade`,
  HSK 2 `slate` (cuốn soạn sau: lấy tiếp từ token, mỗi cuốn một màu).
- Trạng thái cuốn: **mượn được** · **đang chọn** (viền `gold` 3 cách 3) · **Đang biên soạn** (bìa nền trắng .5 viền đứt `slate` 35 %,
  chữ mờ; dòng dưới "Đang biên soạn" `lacquer`; chạm → thẻ báo "HSK 3 đang biên soạn — chưa mượn được") · **đang mượn** (viên
  `gold` "Đang mượn" chồng mép trên bìa) · **chỉ xem** (mờ 55 % khi đang giữ cuốn khác).
- Chọn cuốn → **thẻ xác nhận** đáy (thay nút "Đóng"): bìa mini 44 × 58 + "Mượn «HSK 2 · Sơ cấp»?" 16/700 + "152 từ · chữ giản
  thể 简体 · không hạn trả" 13 · nút phụ "Chọn cuốn khác" + nút chính "Mượn" (biểu tượng sách). Mượn → đóng màn, thủ thư nói
  câu giao sách (khung thoại có sẵn).
- Đang giữ cuốn khác: lời nhắc trên kệ (nền vàng 14 %, viền `gold`, biểu tượng i) "Đang giữ «HSK 1». Trả cuốn đang giữ trước
  đã — nói với thủ thư "Trả sách"." (`R-SACH-4`).
- Ngang: thẻ trái (tiêu đề một dòng + một tầng kệ 6 cuốn 72 × 96); cột phải 190: "Đóng" trên, thẻ xác nhận dưới.
- Chuỗi: `lib*`, `hskLevel1…6`. Luật: `R-SACH-1/4`, `R-MAN-1`. Ảnh: chưa có ảnh.

## Sổ từ — màn đọc (Flutter native) · artboard `SoTu-doc.dc.html`, `SoTu-doc-dai.dc.html`, `SoTu-doc-hai-phan.dc.html`, `SoTu-doc-cuoi.dc.html`, `SoTu-ngang.dc.html` · từ mục 2026-11-13.28

- Mở khi: nút "Đọc sách" (`openBook`, `R-SACH-3`), đúng trang đã đóng lần trước. Đóng: × / nút quay lại. Nhân vật đứng yên.
- Thanh trên: nút tròn × 44 kính sương ("Đóng sổ") · tên cuốn 14/700 + "Sổ từ · 简体" 12 · viên "Trang n / N" 13/700.
- **Trang giấy**: nền `map-paper`, bo 6 / 14 / 14 / 6 (gáy bên trái có bóng trong), dải son đánh dấu 14 × 34 ở mép trên phải.
  Từ: Noto Serif SC `jade` — 1–2 chữ 104, 3–4 chữ 64, từ hai phần (虽然…但是) 52, xuống dòng không cắt chữ; pinyin Lora 26
  `lacquer`; nghĩa 20/700; vạch chấm vàng; "VÍ DỤ" 12/700 `jade`; câu Hán 24 (giản thể, `lang="zh-Hans"`), pinyin Lora 16,
  nghĩa 15.
- Dưới trang: **thanh kéo** tới trang (rãnh 4, phần đã đọc `jade`, núm 24 trắng viền `jade`) · hàng nút: "Trang trước" (phụ) +
  "Trang sau" (chính), cao 52. Trang 1: "Trang trước" tắt (mờ 40 %); trang cuối: "Trang sau" tắt (nền `jade` 35 %). Vuốt
  ngang trên trang cũng lật.
- Ngang: trang hai cột (từ + pinyin + nghĩa trái 230 · vạch · ví dụ phải); cột phải 180: × + tên + trang, thanh kéo, "Trang
  sau", "Trang trước".
- Chuỗi: `book*`. Luật: `R-SACH-3`, `R-MAN-1`. Ảnh: chưa có ảnh.

## Nút "Đọc sách" (HUD) · artboard `DocSach-doc.dc.html`, `DocSach-ngang.dc.html` · từ mục 2026-11-13.28

- Hiện khi đang mượn sách và không mở bài học / bản đồ / khung thoại, không ngồi thiền (`R-SACH-2`); có ở mọi khu, mọi vùng.
- Thẻ kính sương cao 52 bo 14, ngay **trên cụm nút hành động** (dọc: phải 16, dưới 232; ngang: phải safe + 12, dưới 210):
  bìa mini 28 × 36 màu cuốn (chữ 一) + "Đọc sách" 14/700 + "HSK 1" 11/700 `jade`. Trợ năng "Đọc sách — đang mượn HSK 1".
- Chuỗi: `readBook`, `readBookLabel`.

## Nút nổi "Ngồi" (HUD) · artboard `NutNgoi-doc.dc.html`, `NutNgoi-trang-thai.dc.html`, `DocSach-doc.dc.html` · từ mục 2026-11-13.28

- Họ nút "Nói chuyện": viên thuốc `jade` 46, biểu tượng người ngồi trên bồ đoàn 20 (đầu tròn, thân, tay đặt gối, đệm elip;
  nét 2) + chữ 15/700, mũi nhọn chỉ xuống chỗ ngồi; bám trên chỗ ngồi gần nhất trong tầm (`R-NGOI-1`).
- Nhãn: bàn chơi **"Vào bàn"**, án thư / bàn trà **"Ngồi"**.
- Vòng sáng dưới chỗ ngồi (vật 3D): elip phẳng ≈ ∅1,2 m, lõi `aura-light` mờ ra ngoài, viền `gold` .75, thở nhẹ.
- Cùng lúc với "Nói chuyện": mỗi nút bám vật của nó; hai khung chồng nhau → nút Ngồi dịch xuống / sang tới khi cách ≥ 8 px
  (không đè); "Nói chuyện" giữ chỗ trên đầu NPC.
- Chuỗi: `seatSit`, `seatTable`. Luật: `R-NGOI-1`, `R-DIEU-7`, `R-GIAO-1`, `R-VA-4`, `R-MAN-1`. (Nhãn "Ngồi xem" trong
  `NutNgoi-trang-thai` đã bỏ cùng rạp phim — mục 2026-11-13.30.)
- Ảnh nền giữ chỗ: `screens/Canh-thu-vien-trong.png`, `screens/Ky-van-uyen-toan-canh.png` (bản cũ). Màn ghép chưa có ảnh.

## Nghe nhạc ở bàn trà Phẩm Minh Các (HUD) · artboard `Nhac-doc-ngoi.dc.html`, `Nhac-doc-dang-phat.dc.html`, `Nhac-doc-danh-sach.dc.html`, `Nhac-ngang.dc.html`, `Nhac-trang-thai.dc.html` · từ mục 2026-11-13.31

- Mở khi: đang **ngồi bàn trà** tầng 2 trà lâu (`R-VA-4`) → nút nổi **"Nghe nhạc"** (họ "Nói chuyện": viên thuốc `jade` 46,
  biểu tượng nốt nhạc 20, mũi nhọn xuống bàn, nhãn kính sương "Bàn trà · Phẩm Minh Các 品茗閣") → bấm → trình phát mở.
- **Trình phát**: thẻ kính sương .9 bo 18 đáy màn (dọc: trái / phải 12, dưới 12 + safe; ngang: cột phải 330, phải safe + 12),
  đệm 14:
  - hàng đầu: đĩa nhạc 56 (lõi `map-paper`, vành `jade`, chỉ vàng, chữ Hán đầu tên bài) · tên Hán 18 Noto Serif SC `jade` +
    "Đang phát" / "Tạm dừng" 12/700 `jade` · tên Việt 15/700 (một dòng, cắt …) · "loại nhạc · bài i / n" 12 · nút ⌄ 44 (thu nhỏ);
  - thanh thời gian (rãnh 4, đã phát `jade`, núm 20) + "m:ss" hai đầu 11/700;
  - hàng nút: Lặp 44 · Bài trước 44 · **Phát / Dừng** tròn 60 `jade` · Bài sau 44 · Danh sách 44. Nút bật (lặp, danh sách
    đang mở): nền `jade` 12 % + viền `jade` 1,5.
- Nút lặp bấm xoay vòng: lặp cả danh sách (mặc định) → lặp một bài (biểu tượng có số 1) → không lặp (hết bài cuối dừng).
- **Danh sách**: thẻ kính sương mở phía trên trình phát, cảnh tối 18 %: tiêu đề "Nhạc của trà lâu" 15/700 + "n bài · không
  cần mạng" 12; mỗi dòng ≥ 52: số thứ tự (bài đang phát: nốt nhạc `jade` + nền `jade` 10 % + viền) · tên Hán 15 + tên Việt
  14/700 · loại 12 · thời lượng 12/700. Chạm dòng → phát bài đó.
- Mới mở: bài nghe dở lần trước (hoặc bài 1), tạm dừng — WebView cần một lần chạm mới phát tiếng.
- **Thu nhỏ** (⌄): viên kính sương 44 góc trên trái (dưới safe area): đĩa 36 + tên bài + nút dừng 32; chạm → mở lại.
- **Đứng dậy** (joystick / nút ngồi) → nhạc tắt, trình phát đóng (người dùng chọn — đề xuất luật).
- Dữ liệu: 6 cổ khúc giữ chỗ (高山流水, 梅花三弄, 平沙落雁, 雨打芭蕉, 春江花月夜, 竹林清風) — file nhạc chưa có; đóng gói
  offline, cần bản thu có giấy phép.
- Chuỗi: `music*`. Luật: `R-VA-4`, `R-NGOI-1`, `R-DIEU-7`, `R-MAN-1`; luật mới đề xuất (CHANGELOG 2026-11-13.31).
- Ảnh: nền giữ chỗ vẽ tay (chưa có ảnh chụp tầng 2 trà lâu); màn ghép chưa có ảnh.

## Bảng cách chơi Kỳ Văn Uyển (HUD) · artboard `CachChoi-doc-co.dc.html`, `CachChoi-doc-dau.dc.html`, `CachChoi-doc-dau-chua-hoc.dc.html`, `CachChoi-ngang.dc.html` · từ mục 2026-11-13.35

- Mục đích: đọc lướt luật một trò trong một lần — thay lời giảng nhiều trang của NPC (`R-GIAO-2`). Mở khi: bấm nút nổi
  "Cách chơi" trên biển (đứng dưới 2,5 m). Đóng: nút "Đóng" / nút quay lại của máy → về cảnh, đứng chỗ cũ. Nhân vật đứng
  yên khi mở.
- **Lớp phủ HUD web** (như khung thoại), không phải màn Flutter: nút đã ở web (`guideButton.ts`), nội dung là chữ tĩnh,
  chạy cả khi không có Flutter (trang chơi thử, Canvas 3D). Cảnh phía sau tối `rgba(36,50,58,.28)`.
- Một khung cho cả hai trò (dữ liệu theo trò). **Dọc**: tấm kính sương `frost` .92 (blur 14), trái / phải 16, trên 12 + safe,
  dưới 16 + safe, bo 16, viền `frost-line` + outline `frost-outline`, bóng `card`. Từ trên:
  - Đầu bảng (đệm 18 18 12, giữa): eyebrow 11/700 hoa "Kỳ Văn Uyển · Cách chơi" · tên Hán 36 Noto Serif SC `jade` giãn .08em +
    tên Việt Lora 20 cùng hàng (baseline) · dòng giới thiệu 14. Vạch trang trí (1 px + chấm vàng 5).
  - **Vùng cuộn** (đệm 14 18 40, cách 16): hình minh hoạ → 4 mục → ô mẹo. Đáy vùng cuộn mờ dần 40 px; thanh cuộn 3 px
    `slate` 25 %. Đầu bảng + nút đứng yên.
  - Nút **"Đóng"** đáy (đệm 10 18 16): phụ, cao 48, rộng hết, bo 12, nền trắng .55, viền `slate` 30 %, dấu × 18.
- **Hình minh hoạ** (giấy `map-paper`, bo 12, đệm 12, viền `slate` 16 %):
  - Ngũ Tử Kỳ: lưới 7 × 7 trên nền gỗ #E7D6B4 (128 dọc / 104 ngang), 5 quân đen liền chéo viền `gold` 3 + vạch vàng nối,
    4 quân trắng xen; chú thích 13 bên phải.
  - Đấu chữ: thẻ 木 76 × 76 (như thẻ trên bàn: viền `jade` 3, chỉ vàng trong) + 4 nghĩa lưới 2 × 2 (13/700, bo 8); nghĩa đúng
    nền #E3EBE4 viền `jade` 2 chữ `jade` + dấu ✓ tròn 18; 3 nghĩa kia mờ 60 %. Chú thích 13 dưới.
- **4 mục** (cách 16): vòng `jade` 26 số trắng 13/700 · tiêu đề 15/700 · đoạn 14 dòng 1,5; chữ đậm cho ý chính. Thứ tự:
  Mục tiêu · Mỗi lượt · Thắng · thua · hoà · Vào bàn · rời bàn. Nội dung: `guide*` trong `l10n/vi.arb` (đúng `R-CO-1…3`,
  `R-DAU-1…2`, `R-GIAO-1`).
- **Ô mẹo**: chân dung 40 viền trắng 2 (cờ: Tiểu Mặc, Đấu chữ: Mặc Ông) + bong bóng bo 4 14 14 14, nền vàng 16 %, viền vàng
  60 %, "Mẹo của <tên>" 12/700 + lời 14 trong ngoặc kép.
- **Đấu chữ chưa học bộ nào** (`R-DAU-1`): thêm ô báo đầu vùng cuộn (nền vàng 16 %, viền `gold`, biểu tượng ngọn lửa 22,
  tiêu đề 15/700 `guideDuelNoneTitle` + đoạn 14 `guideDuelNoneBody`); phần còn lại như thường (đọc luật trước được).
- **Ngang**: kính sương trái / phải 12 + safe (47), trên 12, dưới 12 + safe (21). Đầu bảng một hàng (đệm 12 16 10): eyebrow +
  tên Hán 28 + Việt Lora 18 + giới thiệu 13 cùng hàng; phải nút "Đóng" cao 44. Thân 2 cột (248 | còn lại, cách 16): trái
  hình minh hoạ (lưới 104) + ô mẹo (chân dung 36, chữ 13); phải 4 mục cuộn (vòng 24, tiêu đề 14, đoạn 14 dòng 1,45).
- Không có nút "Vào bàn" trong bảng: biển cách ghế gần nhất ~2,5 m, chỉ vào bàn được trong 1,5 m của ghế (`R-GIAO-1`).
- Chuỗi: `guide*`. Luật: `R-GIAO-1/2`, `R-CO-1/2/3`, `R-DAU-1/2`, `R-MAN-1`.
- Ảnh: nền giữ chỗ `screens/Canh-bien-ngu-tu-ky.png`, `Canh-bien-tro-choi.png`; màn ghép chưa có ảnh.

## Trò chuyện kênh chung (HUD) · artboard `Chat-doc.dc.html`, `Chat-doc-go.dc.html`, `Chat-ngang.dc.html`, `Chat-ngang-go.dc.html`, `Chat-trang-thai.dc.html` · từ mục 2026-11-14.9

- Mục đích: gõ một câu ngắn lên kênh chung của tông môn → bong bóng trên đầu người nói + một dòng trong khung kênh
  (`R-CHAT-1/2/3`). Chưa có máy chủ: chỉ mình + NPC nói câu có sẵn, nhưng thiết kế như có nhiều người (Vân Nhi, Lâm Phong
  trong artboard là người chơi giả).
- **Nút "Trò chuyện"**: tròn 48 kính sương (như nút Chào / Ngồi ôn), biểu tượng bóng thoại có 2 dòng 24, nhãn 11/700
  "Trò chuyện" dưới. Đặt **bên phải, ngay trên cụm hành động** — dọc: phải 20, dưới 238 (≈ 188 + safe); ngang: phải safe
  + 16, dưới 214. Góc trên vẫn trống (`R-HUD-1`). Đang nhấn: thu 94 %, nền tối hơn.
- **Khung kênh thu gọn** (khi đi lại): trái 16 (ngang: safe + 12), ngay trên joystick (dọc: dưới 184; ngang: dưới 145),
  rộng ≤ 250 (ngang 300). 3 tin cuối, mỗi tin một viên kính `frost` .78 bo 8 đệm 3 9, chữ 13 dòng 1,35, tên đậm; mờ
  .55 / .8 / 1 (cũ → mới). Tin NPC: nền `map-paper` .88, tên `jade` + chữ Hán. Tên mình "Ta" `jade`. **Không bắt chạm**
  (`pointer-events: none`) → không chặn joystick (`R-DIEU-1`). Im lặng 10 giây → mờ hết; tin mới → hiện lại.
- **Bấm nút → ô nhập + khung mở rộng**; bàn phím máy bật lên. Joystick, cụm hành động, khung thu gọn ẩn.
  - Ô nhập: thanh kính .96 sát mép trên bàn phím (cao 64, đệm 10 12; ngang: đệm 10 + safe), ô trắng cao 44 bo 12 viền
    `jade` 2 (đang gõ), chữ 15; gợi ý `chatHint` `slate` 55 %. Nút **"Gửi"** `jade` 44 bo 12, biểu tượng giấy bay 18 +
    chữ 15/700; ô rỗng → mờ (`jade` 35 %).
  - Đếm chữ: **chỉ hiện từ 50 chữ** ("54/60" 12/700 trong ô, phải 10). **Quá 60** (thường do dán): không cắt chữ; viền
    `lacquer` 2, số `lacquer`, dòng dưới `chatTooLong` 12/700 `lacquer`, Gửi mờ.
  - Gửi lại dưới 1,5 giây: Gửi mờ + vòng chờ 18 quay hết 1,5 s, dòng dưới `chatWait` 12/700.
  - **Gửi xong → đóng ô nhập** (bàn phím hạ, về cảnh, thấy ngay bong bóng của mình). Đóng khác: × của khung, chạm cảnh
    phía trên khung, nút quay lại của máy. Máy tính: **Enter** mở / gửi, **Esc** đóng; đang gõ phím không điều khiển nhân vật.
  - Khung mở rộng (dọc): trái / phải 12, đáy cách ô nhập 8, cao 260, kính .93 bo 16. Đầu 44: chấm vàng 6 + "Kênh chung"
    15/700 + 傳音 14 `jade` + nút × 44. Danh sách bám đáy (tin mới nhất dưới cùng), mỗi tin đệm 5 8 bo 10: tên 13/700 +
    giờ 11 (`slate` 70 %), nội dung 14 dòng 1,4. Dòng của mình nền `answer-right-bg`, tên "Ta" `jade`; dòng NPC nền
    `map-paper` .85, tên `jade` + chữ Hán. Mép trên mờ dần 24; thanh cuộn 3 px. Đang cuộn xem tin cũ mà có tin mới →
    viên "Tin mới · n ↓" `jade` cao 32 giữa đáy; chạm → cuộn xuống cuối. Rỗng: `chatEmpty` 14/700 + `chatEmptySub` 13 giữa khung.
  - Ngang (bàn phím ≈ 200): khung gọn trái safe + 12, trên 12, rộng 470, cao 104 (tin một dòng: tên đậm + nội dung 13);
    cột phải 44 có × và 傳音 dọc; ô nhập ngay dưới.
- **Bong bóng trên đầu** (`R-CHAT-2`): neo trên nhãn tên (đuôi cách nhãn 4), đi theo đầu như nút học nổi. Bo 12, đệm 7 11,
  chữ 14/500 dòng 1,4 (ngang 13, đệm 6 10), rộng tối đa 168 (ngang 200) → 60 chữ ≤ 3 dòng; đuôi vuông 12 xoay 45°; bóng
  `0 4px 12px rgba(36,50,58,.18)`. Ba kiểu: **mình** kính .95 viền `jade` 1,5 · **người khác** kính .94 viền
  `frost-outline` · **NPC** `map-paper` viền vàng 75 %. Chữ Hán trong câu: Noto Serif SC 700 `jade`.
  - Vòng đời: hiện phóng 90 → 100 % trong 0,15 s · giữ tới 5 s · mờ dần 1 s cuối. Tin mới cùng người → thay ngay.
  - Hai bong bóng chồng nhau: bong bóng **cũ hơn** đẩy lên tới khi hở 6 px, nối xuống nhãn tên bằng vạch `jade` 1,5 (70 %)
    + chấm 6 thay cho đuôi.
  - Không vẽ: cách camera > 25 m, sau camera, đang mở bài học / thoại NPC / bàn chơi (tin vẫn vào khung).
- Ẩn nút + khung thu gọn khi: bài học / thẻ bộ thủ / bảng phủ, thoại NPC (`R-NPC-2`), ngồi bàn chơi, bản đồ, màn tải.
- Chuỗi: `chat*` trong `l10n/vi.arb`. Luật: `R-CHAT-1/2/3`, `R-DIEU-1`, `R-NPC-2`, `R-HUD-1`, `R-MAN-1`.
- Ảnh: nền giữ chỗ chụp từ Canvas 3D (`?chup&nv=5.6,14.6&cam=6.8,4.6,5.2&tam=6.6,14.6`, dọc 390×844 / ngang 844×390); bàn
  phím trong artboard chỉ là khối giữ chỗ — cao thật khác nhau Android / iOS, thử máy. Màn ghép chưa có ảnh.

## Ngồi ôn — nút, cuộn sách trên tay, bảng chọn (HUD + Flutter native) · artboard `NgoiOn-doc-ton-mon.dc.html`, `NgoiOn-doc-rung-truc.dc.html`, `NgoiOn-doc-chua-hoc.dc.html`, `NgoiOn-doc-du-50.dc.html`, `NgoiOn-ngang-ton-mon.dc.html`, `NgoiOn-ngang-chua-hoc.dc.html`, `NgoiOn-nut-trang-thai.dc.html`, `NgoiOn-cuon-sach.dc.html` · từ mục 2026-11-14.10

- Mục đích: ngồi xuống ở bất kỳ đâu để ôn / học bộ thủ. Thay nút Thiền / Tu luyện và chữ Hán hiện trên đầu lúc nhập
  định (mục 2026-11-13.19 — phần đó bỏ). Luật: `R-DIEU-7`, `R-ON-8`, `R-ON-5`, `R-HANH-3`, `R-VUNG-1`, `R-NGOI-1`.
- **Nút "Ngồi ôn"** (cụm hành động, đúng chỗ + cỡ nút Thiền cũ: tròn 52 kính sương, nhãn 11/700 dưới):
  - Biểu tượng 24 (nét 2): người ngồi xếp bằng trên bồ đoàn, cuộn sách mở trước ngực — đầu tròn r 2,2; hai trục đứng
    x = 6 / 18; giấy 9 × 4,6 với một dòng chữ; chân + đệm như biểu tượng cũ. SVG đúng trong `NgoiOn-nut-trang-thai`.
  - Trạng thái: thường "Ngồi ôn" · chấm son số bộ đến hạn (vd. "4") · không bộ đến hạn mà ở vùng có bài học → số bộ
    chưa học (vd. "47") · từ 100 → "99+" (chấm giãn ngang, min 22) · đang ngồi "Đang ôn" (nền `jade`, viền `gold` 2 +
    quầng 4, chữ nhãn `jade`, ẩn chấm) · đang bay mờ (như Chào). Chấm son giữ nguyên thành phần 2026-11-13.19.
  - Trợ năng: "Ngồi ôn" · "Ngồi ôn, còn {n} bộ đến hạn" · "Ngồi ôn, còn {n} bộ chưa học" · "Đang ôn, bấm để đứng dậy".
    Máy tính: phím C.
- **Cuộn sách trên tay** (vật 3D, code dựng — tờ `NgoiOn-cuon-sach`):
  - Dáng: cuộn tay (手卷) mở ngang — 2 trục đứng + giấy giữa; không bám ngón tay, đặt theo hướng mặt nhân vật.
  - Cỡ (nhân vật đứng ≈ 1 m, ngồi ≈ 0,62 m): trục dài 0,22 m, Ø 0,03 (trụ 8 cạnh), đầu trục cầu Ø 0,04; giấy mở hết
    0,26 × 0,18 m (mặt phẳng; cong 6 đoạn nếu rẻ). Gần đúng — chỉnh theo model nhân vật.
  - Chỗ: tâm cao 0,30 m, trước tâm thân 0,18 m theo hướng mặt; mặt giấy ngửa 30° về phía mặt.
  - Màu: trục `scroll-wood`, đầu trục `jade` viền `gold` (như cuộn bản đồ); giấy `map-paper`; mặt sau (camera
    thường thấy) màu giấy × 0,95 + ấn son `lacquer` 0,03 m ở góc. Lambert, không sáng.
  - Nhịp: 0 s ngồi, nút "Đang ôn", cần điều khiển "kéo để đứng dậy" · 0 → 0,3 s vòng sáng nở dưới đệm (giữ như cũ) ·
    0,3 s hai trục hiện chập nhau (phóng 0 → 1 trong 0,15 s) · 0,45 → 1 s hai trục trượt ra, giấy giãn ngang (chậm dần)
    · 1 s bảng chọn hiện (mờ → rõ + trượt xuống 12 px, 0,2 s).
  - Đứng dậy trước 1 s → vòng sáng + cuộn tắt dần 0,2 s, không có bảng. Bấm "Đứng dậy" trên bảng → bảng mờ 0,15 s →
    hai trục chập về giữa 0,25 s → tắt → đứng. Mở thẻ học / màn ôn / Bộ đã học → cuộn giữ mở; đóng → bảng hiện lại
    ngay (không chạy lại nhịp 1 s).
- **Bảng chọn** (Flutter, đè lên cảnh; cảnh tối 16 % `rgba(36,50,58,.16)`; cần điều khiển + cụm nút + nút Trò chuyện
  ẩn khi bảng mở — nhân vật đứng yên): **cuộn treo (掛軸)**.
  - Trục trên + dưới: cao 14 (ngang 12), rộng hơn giấy 10 mỗi bên, bo 7, gỗ `scroll-wood` (dải sáng #5A3A28 → tối
    #2A190F), bóng 0 2 4; đầu trục tròn 18 (ngang 16) `jade` viền `gold` 2, nhô ra 14 (12).
  - Giấy `map-paper`, viền trong 5 `jade` 12 % + 1 gỗ 18 % (viền bồi lụa); đệm 16 / 16 / 18 (ngang 10 / 12 / 12); bóng
    cả cuộn 0 10 24 `slate` 32 %.
  - Đầu: dòng nơi đang ngồi 12/700 `#5E6A70` (vd. "Quảng trường · Văn Uyên Tông", "Lối Trúc Lâm") + "Ngồi ôn" Lora 22
    (ngang 18); bên phải ấn son 溫故 (chữ dọc Noto Serif SC 15, nền `lacquer`, chữ trắng, bo 4, title "Ôn cũ biết mới").
    Dưới: vạch chấm vàng (như thẻ bộ thủ).
  - 3 mục (nút, cao tối thiểu 68 dọc / 52 ngang, bo 12, cách 10 / 6): vòng biểu tượng 36 (30) + tiêu đề 16/700 (14) +
    dòng phụ 13 (12) + mũi tên ›.
    - **Nổi bật**: nền `jade`, chữ trắng, dòng phụ trắng 88 %, bóng như nút chính. Còn bộ đến hạn → Ôn; không thì Học bộ
      mới (nếu dùng được); không mục nào dùng được → không nổi bật.
    - **Thường**: nền trắng 72 %, viền gỗ 22 %, biểu tượng `jade` trên nền `jade` 10 %.
    - **Mờ** (`aria-disabled`): nền trắng 30 %, viền **nét đứt** gỗ 30 %, chữ `#5E6A70` (≥ 4,5:1 trên giấy), dòng lý do
      có biểu tượng 14: ✓ `jade` ("Hôm nay đã ôn xong", "Đã học đủ") · ghim ("Học ở Trúc Lâm") · gạch ("Chưa học bộ nào",
      "Chưa có bộ nào để ôn"). Không có mũi tên.
    - Dòng phụ khi dùng được: Ôn → các bộ đến hạn "竹 trúc · 木 mộc · mỗi bộ 2 câu" (cắt "…" nếu dài) · Học bộ mới →
      "Bộ kế tiếp: 山 sơn — núi" · Xem → "5 / 50 bộ · <4 bộ học gần nhất>". Ôn khi n = 0 không ghi "(0)".
  - Chưa học bộ nào: thêm khung gợi ý (nền `jade` 8 %, viền `jade` 28 %, bo 12, biểu tượng bản đồ) "Chưa học bộ nào. Đến
    Truyền Tống Đài, chọn **Trúc Lâm** rồi Ngồi ôn để học bộ đầu tiên." Học đủ 50 → dòng `jade` 13/700 giữa hai chấm
    vàng "Đã học đủ 50 bộ thủ Trúc Lâm".
  - Cuối: "Đứng dậy" — nút phụ viền `slate` 45 % 1,5, cao 48 (ngang 40), biểu tượng mũi tên lên + vạch. Máy tính: Esc =
    Đứng dậy; ↑ ↓ + Enter chọn mục.
- Bố cục dọc 390×844: cuộn ở **nửa trên** — trái 16, rộng 358, trục trên ở y 57 (dưới safe 47 + 10); cao theo nội dung
  (≈ 440–500). Nhân vật ngồi ở nửa dưới màn, không bị che.
- Bố cục ngang 844×390: cuộn **bên phải** — trái 499, rộng 284 (phải = safe 47 + 13), trên 10; nhân vật giữa-trái.
- Trạng thái đã vẽ: a. tông môn, 2 bộ đến hạn, đã học 5 (Ôn nổi bật, Học mờ "Học ở Trúc Lâm") · b. Trúc Lâm, không bộ
  đến hạn, đã học 3 (Học nổi bật, Ôn mờ "Hôm nay đã ôn xong") · c. tông môn, chưa học bộ nào (cả 3 mờ + gợi ý) · d. Rừng
  trúc, đủ 50, không bộ đến hạn (Ôn + Học mờ, Xem thường). Ngang: a, c.
- Chuỗi: `actionSit`, `actionSitting`, `actionSitLabel`, `actionSitDueLabel`, `actionSitNewLabel`, `actionSitOnLabel`,
  `reviewScroll`, `reviewScrollSeal`, `reviewDue`, `reviewDueNone`, `reviewDueDone`, `reviewDueNothing`, `reviewDueSub`,
  `learnNew`, `learnNewNext`, `learnAtForest`, `learnAllDone`, `learnAllDoneBanner`, `viewLearned`,
  `viewLearnedSub`, `viewLearnedNone`, `hintGoForest`, `standUp`.
- Ảnh: chưa có ảnh (nền cảnh trong artboard là hình vẽ giữ chỗ — cuộn sách chưa có trong code).

## Bộ đã học (Flutter native) · artboard `BoDaHoc-doc.dc.html`, `BoDaHoc-doc-day.dc.html`, `BoDaHoc-ngang.dc.html` · từ mục 2026-11-14.10

- Mục đích: xem lại các bộ thủ đã học, mở lại thẻ. Mở khi: chọn "Xem bộ đã học" trên cuộn sách Ngồi ôn. Đóng: nút ‹
  "Về cuộn sách" (hoặc nút quay lại của máy) → về bảng chọn, vẫn ngồi (R-ON-8).
- Nền + vùng an toàn như màn ôn câu đố (`#E9EEEC` + hai lớp núi).
- Đầu: nút tròn 44 kính "Về cuộn sách" · "Bộ đã học" Lora 22 (ngang 19) + dòng 12 `#5E6A70` "Chạm một bộ để mở lại
  thẻ" (ngang: dòng này đứng cuối hàng đầu) · viên đếm "{n} / 50 bộ" (cao 28, nền `jade` 10 %, chữ `jade` 13/700).
- Dòng chú thích 12: mẫu chấm "bậc nhớ (1 → 7)" · "{n} bộ đến hạn" (`lacquer` 700, chỉ khi có) · "Xếp theo thứ tự học".
- Lưới: dọc 3 cột cách 9, ô cao 132; ngang 6 cột cách 8, ô cao 106. Cuộn dọc; có mờ đáy 56 + thanh cuộn 4.
- **Ô một bộ** (nút, bo 14, kính .9, viền `slate` 16 %; bộ đến hạn viền `lacquer` 45 %): chữ Noto Serif SC 40 (ngang 30)
  `jade` · tên Hán Việt 14/700 (13) · 7 chấm 6 (cách 3) — chấm thứ k tô `jade` khi bậc ≥ k (bậc 1…7 = 1 · 3 · 7 · 14 ·
  30 · 60 · 120 ngày, R-ON-1), còn lại `slate` 18 % · đáy: viên "Đến hạn" (cao 20, nền `lacquer` 10 %, chữ `lacquer`
  11/700) hoặc "Ôn sau {n} ngày" 11 `#5E6A70`. Trợ năng: "<chữ> <tên> — <nghĩa>, bậc k, đến hạn ôn / ôn sau n ngày".
- Chạm một ô → thẻ học bộ thủ (đã có, 2026-11-13.9) với huy hiệu "Đã học" + nút "Xuất định": đóng thẻ, về cuộn sách
  (đúng R-HANH-3 — không quay lại lưới).
- Trạng thái đã vẽ: 3 bộ (dọc) · 50 bộ cuộn (dọc + ngang). Chưa học bộ nào → không mở được (mục mờ trên cuộn sách).
- Chuỗi: `learnedTitle`, `learnedHint`, `learnedCount`, `learnedLegend`, `learnedDueCount`, `learnedOrder`,
  `learnedDue`, `learnedNextIn`, `learnedBack`, `learnedItemLabel`.
- Ảnh: chưa có ảnh.

## Ví Văn tiền + hiệu ứng nhận tiền (HUD + Flutter) · artboard `VanTien-HUD-doc.dc.html`, `VanTien-HUD-ngang.dc.html`, `VanTien-vi-trang-thai.dc.html`, `VanTien-hieu-ung.dc.html` · từ mục 2026-11-14.12

- Mục đích: cho thấy số Văn tiền 文錢 đang có và mỗi lần được thưởng. Luật: nhóm `R-TIEN-*` (đang soạn — ý tưởng
  `docs/y_tuong/2026-11-14-van-tien.md`), `R-HUD-1`, `R-MAN-1`.
- **Ví**: viên kính sương .86 (viền trắng + ngoài `slate` 16 %, bóng `shadow.hud`), cao 36 (`size.wallet`), đệm 0 12 0 5;
  đồng xu 26 + số 15/700 `slate`, số đều (tabular), ngăn nghìn bằng dấu cách ("1 280", "99 999"). Trợ năng "Văn tiền: {n}".
  - Chỗ: **góc trên phải** — dọc: phải 16, trên safe + 10 (57); ngang: phải safe + 12 (59), trên 12. Lý do: quy ước game,
    ngoài tầm ngón cái, nửa dưới đã kín. R-HUD-1 chỉ cấm chip tên khu + nút đổi góc nhìn.
  - Ẩn khi: mở bài / thẻ học / màn ôn / bản đồ / thoại NPC / bàn cờ / bất kỳ màn Flutter (như các nút HUD khác).
  - Trạng thái: thường · số lớn (viên giãn ngang, không thu chữ) · **vừa cộng**: viền `jade` 2 + quầng 5 `jade` 18 %, số
    đếm lên 0,6 s, viên "+n" `jade` (cao 22, chữ trắng 12/700) dưới ví 1,5 s rồi mờ · **vừa mua**: viền + viên "−n" `lacquer`,
    đếm xuống 0,4 s (hiện khi về cảnh sau khi mua) · 0 (vẫn hiện, không âm).
  - Chạm ví → thẻ "Văn tiền kiếm từ đâu" (rộng 250, kính .96, bo 14): 6 dòng nguồn + mức, dòng "Trò chơi tối đa 60 Văn tiền
    mỗi ngày. Hôm nay: {x} / 60.", "Tiêu ở Tạp hoá phố chợ." Đóng khi chạm chỗ khác hoặc sau 4 s.
- **Đồng xu**: tròn, vành `coin-rim`, mặt `gold`, vòng trong #B88F3A, lỗ vuông 24 % (viền #8A6A2A, lòng ngà #F4F0E6).
  Xu ≥ 30 px khắc chữ `coin-ink` Noto Serif SC: mặt trước 文 (trên) 錢 (dưới); mặt sau một chữ — chữ / bộ thủ của việc vừa
  làm (học, ôn). Nhiệm vụ / chuỗi / trò → mặt trước. Xu trong ví (26) và nhỏ hơn: không khắc.
- **Hiệu ứng nhận tiền**:
  - Số xu bay = 1 xu / 5 Văn tiền, tối đa 5, cách nhau 0,06 s; bay cong từ nguồn tới ví 0,6 s, xoay; mỗi xu chạm ví → ví nảy
    1,08×. Sau đó viên "+n" + **nhãn lý do** dưới ví (cách 8): viên kính .94 cao 28, viền ngoài `jade` 35 %, xu 20 + chữ
    13/700, giữ 1,2 s rồi mờ 0,3 s. Nhiều khoản cùng lúc → nhãn xếp hàng nối nhau.
  - Nguồn trên HUD: điểm màn của vật nguồn (bảng nhiệm vụ, bàn trò). Trên màn Flutter (thẻ học, màn ôn, bảng nhiệm vụ):
    màn che HUD → một **ví tạm** trượt vào góc trên phải màn Flutter (0,2 s), xu bật ra từ nút vừa bấm; xong mờ cùng nhãn.
  - Hiệu ứng không chặn bấm; thẻ học vẫn đóng như R-HANH-3. Giảm chuyển động → không bay, chỉ đếm số + nhãn.
  - Nhãn: "+10 · Học bộ 竹" · "+5 · Ôn đúng 木" (1/2: "+2 · Ôn 木") · "+20 · Xong nhiệm vụ ngày" · "+50 · Chuỗi 7 ngày" ·
    "+8 · Thắng Đấu chữ" / "+5 · Hoà …" / "+3 · Thua …" · "+10 · Đọc xong chương". Trò chạm trần ngày: nhãn mờ (viền nét đứt,
    chữ `slate-muted`, không xu) "Hôm nay trò chơi đã đủ thưởng".
- Chuỗi: `coinName`, `walletLabel`, `walletSourcesTitle`, `walletSource*`, `walletGameCap`, `walletSpendHint`,
  `reward*`, `rewardGameCapped`.
- Ảnh: chưa có ảnh.

## Tạp hoá 雜貨 — cửa hàng đồ trang trí (Flutter native) · artboard `CuaHang-doc.dc.html`, `CuaHang-doc-ngheo.dc.html`, `CuaHang-doc-xac-nhan.dc.html`, `CuaHang-doc-vua-mua.dc.html`, `CuaHang-doc-het.dc.html`, `CuaHang-ngang.dc.html` · từ mục 2026-11-14.12

- Mục đích: mua đồ trang trí Nhà của ta bằng Văn tiền. Mở khi: nói chuyện chủ tiệm / nút nổi ở tiệm tạp hoá phố chợ Khởi
  Nguyên Trấn (`cua-hang`). Đóng: nút "Đóng" / quay lại → về cảnh; màn mở thì nhân vật đứng yên. Luật: `R-TIEN-*` (mua),
  `R-NHA-4` (sở hữu — sẽ sửa), `R-NHA-2`.
- Nền + safe area như Danh mục sách (`#E9EEEC` + hai lớp núi).
- Đầu: ấn son 雜貨 (chữ dọc 15, nền `lacquer`, bo 4) + "Tạp hoá" Lora 22 (ngang 19) + dòng 12 `slate-muted` "Đồ trang trí
  Nhà của ta · mua một lần, đặt được nhiều ô"; bên phải **ví** (như HUD, có trạng thái vừa trừ).
- Tab lọc (viên cao 34, ngang 30; đang chọn nền `slate` chữ trắng; còn lại trắng 60 % viền `slate` 20 %): Tất cả · Vườn ·
  Sân · Trong nhà. "Tất cả" chia nhóm, tiêu đề nhóm 12/700 chữ hoa `slate-muted`.
- Lưới: dọc 3 cột, ngang 5 cột, cách 8; cuộn dọc, mờ đáy 40.
- **Thẻ vật** (bo 14, đệm 8 / 6; chưa có: nền trắng, đã có: trắng 55 %; viền `slate` 14 %): ô hình cao 64 (ngang 50) nền
  `map-paper` bo 10 — hình vật (bản vẽ phẳng giữ chỗ; code có thể thay ảnh chụp vật 3D) + chữ Hán 16 `jade` góc trên phải ·
  tên 13/700 (cắt "…") · giá: xu 14 + số 12/700 + số chữ Hán 10 `slate-muted` ("160 · 一百六十文") · nút cao 34 bo 10:
  - **Mua**: nền `jade`, chữ trắng 13/700.
  - **Đã có**: nền `jade` 10 %, dấu ✓ + "Đã có" `jade`; không bấm được.
  - **Còn thiếu {n}**: viền nét đứt `slate` 35 %, chữ 12/700 `slate-muted`, `aria-disabled`.
  - Đang chọn (hộp xác nhận mở): viền ngoài `gold` 3, cách 2.
- **Xác nhận** (tấm đáy như Danh mục sách, cảnh tối 28 %): hình 76 + "Mua {vật} {chữ} với {n} Văn tiền?" 16/700 + "Đặt ở ô
  {loại} · mua một lần, đặt được nhiều ô" · bảng Đang có / Giá (−n `lacquer`) / Còn lại · nút "Thôi" (phụ) + "Mua · n"
  (`jade`, xu 20).
- **Vừa mua**: tấm báo nền `slate` chữ trắng (hình 48 + "Đã mua {vật}" + "Về nhà để đặt — chạm ô {loại} khi trang trí."),
  3 s; ví trừ ("−160"); thẻ đổi "Đã có". Không tự đưa về nhà.
- **Nghèo**: dải gợi ý (nền `gold` 14 %, viền `gold`) "Học bộ mới +10 · ôn đúng hạn +5 · xong nhiệm vụ ngày +20".
- **Đã mua hết**: dải `jade` 8 % "Đã có đủ 13 món. Văn tiền để dành cho đồ mới sắp về (đồ mặc, thức ăn linh thú)."
- Ngang 844×390: đầu + ví một hàng; tab + nút "Đóng" (cao 30) một hàng; lưới 5 cột.
- **Bảng giá đề xuất** (30–200): Trúc cảnh 竹 30 · Đèn lồng 燈 30 · Tranh chữ 書 40 · Chậu lan 蘭 50 · Mai 梅 60 · Lư hương
  爐 70 · Tùng 松 80 · Án đọc 案 90 · Bàn trà 茶 100 · Kệ sách 架 120 · Bình phong 屏 150 · Đá Thái Hồ 石 160 · Ao sen 蓮 200.
  Số chữ Hán: 三十, 四十, 五十, 六十, 七十, 八十, 九十, 一百, 一百二十, 一百五十, 一百六十, 二百 + 文.
- Chuỗi: `shopName`, `shopSubtitle`, `shopTabAll`, `slotGarden`, `slotYard`, `slotIndoor`, `shopBuy`, `shopOwned`,
  `shopShort`, `shopConfirm`, `shopConfirmSub`, `shopHave`, `shopPrice`, `shopAfter`, `shopCancel`, `shopBuyFor`,
  `shopBought`, `shopBoughtSub`, `shopPoorHint`, `shopAllBought`, `shopClose`.
- Ảnh: chưa có ảnh.

## Danh mục trang trí — thẻ vật có / đang đặt / khoá (mở rộng HUD trang trí) · artboard `TrangTri-the-vat.dc.html` · từ mục 2026-11-14.12

- Bổ sung cho bảng danh mục của phiếu `2026-11-14-nha-nguoi-dung` (chưa vẽ bố cục bảng) khi có tiền tệ.
- Thẻ (rộng theo lưới, bo 14, đệm 8): ô hình 72 nền `map-paper` + chữ Hán 16 góc trên phải · tên 13/700 · dòng trạng thái 12.
  - **Đang đặt ở ô này**: viền `jade` 2, dấu chọn tròn 20 `jade` góc trên trái, dòng "Đang đặt ở ô này" `jade` 700.
  - **Đã có**: thẻ trắng, dòng "Đã có" `slate-muted`. Chạm → đặt / thay (R-NHA-2).
  - **Chưa có**: nền trắng 45 %, viền nét đứt `slate` 35 %, hình xám mờ 45 % + khoá tròn 30 (`slate` 75 %), chữ Hán
    `slate-muted`, dòng "xu + giá · Mua ở Tạp hoá". Chạm → thẻ nhỏ "Mua {vật} ở Tạp hoá phố chợ — {n} Văn tiền (đang có {m})".
    **Không mua trong nhà.**
- Xếp: đã có trước, chưa có sau (rẻ → đắt).
- Vật khởi đầu (đề xuất, chờ luật): Trúc cảnh 竹 · Đèn lồng 燈 · Tranh chữ 書.
- Chuỗi: `decorPlacedHere`, `decorOwned`, `decorBuyAtShop`, `decorBuyAtShopDetail`.
- Ảnh: chưa có ảnh.

## Nhà của ta 我家 — nơi trên bản đồ, nút Trang trí, chế độ trang trí (HUD) · artboard `NhaTa-ban-do.dc.html`, `NhaTa-doc.dc.html`, `NhaTa-doc-trang-tri.dc.html`, `NhaTa-doc-o-trong.dc.html`, `NhaTa-doc-o-co-vat.dc.html`, `NhaTa-doc-the-khoa.dc.html`, `NhaTa-ngang.dc.html`, `NhaTa-ngang-o.dc.html` · từ mục 2026-11-14.13

- Mục đích: tiểu viện riêng của người chơi; đặt / thay / gỡ đồ trang trí vào các ô đặt sẵn. Luật: `R-NHA-1`…`R-NHA-4`,
  `R-HUD-3` (không thẻ tên khu — mục 4 của phiếu bỏ), `R-MAN-1`; thẻ vật theo mục 2026-11-14.12 (Văn tiền).
- **Bản đồ truyền tống**: nơi mới `nha-ta` 我家 "Nhà của ta" trong vùng **Trung Nguyên**, toạ độ ảnh **(1190; 560)**, vùng chạm
  **r 80** (riêng — nhỏ hơn 105 để không chồng vùng chạm Khởi Nguyên Trấn). Biểu tượng tiểu viện (tường viện thấp, nhà mái xám
  cửa son, khóm trúc trái, đèn lồng đỏ phải) trên đĩa giấy, nhãn Việt như các nơi khác. Luôn mở. Đã vẽ lại
  `scene/ban-do/ban-do-goc.png` (`ve-ban-do.html` thêm `PLACES` + `ICONS['nha-ta']`, `r` riêng từng nơi) và thêm mục `noi` +
  vùng `trung-nguyen` trong `ban-do.json`. Ảnh mẫu trạng thái `screens/BanDo-trang-thai.png` vẽ lại.
- Màn tải: thành phần có sẵn, "Nhà của ta" + 我家.
- **Nút "Trang trí"** (chỉ ở Nhà của ta; ẩn khi bản đồ / thoại / ngồi / màn Flutter): tròn 52 kính sương, biểu tượng mái nhà +
  bút 24 (nét 2), nhãn 11/700 dưới. Dọc: phải 20, dưới 310 (trên nút Trò chuyện). Ngang: phải 127, dưới 214 (trái nút Trò chuyện).
- **Chế độ trang trí** (bấm nút): ẩn cần điều khiển, cụm nút hành động, nút Trò chuyện, khung kênh; **giữ ví** (góc trên phải).
  Nhân vật đứng yên; kéo màn vẫn xoay camera (R-NHA-2).
  - Viên nhắc trên trái (dọc: trái 16, trên 57; ngang: trái 59, trên 12): kính .92 cao 36, vòng `jade` 24 biểu tượng bút + chữ
    13/700 "Chạm một ô để đặt vật" (đang chọn ô: tên loại ô, vd. "Ô vườn").
  - Nút **"Xong"**: viên `jade` cao 40, viền trắng 2, ✓ + chữ 14/700; dọc: phải 16, trên 103 (dưới ví); ngang: dưới ví (khi bảng
    mở: sát trái bảng, trên 12).
  - **Dấu ô trong cảnh** (code vẽ, neo theo ô như nút nổi): vòng elip trên nền (rx 34 ry 11 ở dọc): trống = nền trắng 35 % viền trắng
    nét đứt 2,5 · có vật = nền `aura-light` 35 % viền `gold` · đang chọn = nền `jade` 22 % viền `jade` 3 + quầng `jade` 45 %.
    Nút tròn 40 nổi trên ô (trống: cách nền 40; có vật: trên đỉnh vật): kính .9, "+" khi trống / biểu tượng loại ô khi có vật;
    đang chọn: nền `jade` chữ trắng, viền trắng 2 + quầng `jade` 35 %. Huy hiệu loại ô 18 góc dưới phải: lá (Vườn), đèn (Sân),
    mái nhà (Trong nhà).
  - **Chạm ô → bảng danh mục**: dọc = tấm đáy cao 392 (bo trên 20, kính .96, tay nắm 40×4); ngang = cột phải rộng 310 (từ mép
    safe phải, bo trái 20). Đầu: vòng loại ô 34 + "Ô vườn 園" 16/700 + dòng 12 `slate-muted` ("Chọn vật để đặt vào ô" / "Chạm vật
    khác để thay"); nút **"Gỡ"** (viền `lacquer` 60 % 1,5, chữ `lacquer` 13/700, cao 36) chỉ khi ô có vật. Lưới 3 cột cách 8
    thẻ vật hợp loại ô (kiểu thẻ 2026-11-14.12: đang đặt viền `jade` 2 + dấu chọn · đã có · khoá nét đứt + giá "· Tạp hoá"),
    đã có trước, khoá sau. Chân bảng: xu 14 + "Vật có khoá: mua ở Tạp hoá phố chợ · mua một lần, đặt được nhiều ô".
  - Chạm thẻ đã có → vật hiện ngay ở ô, bảng vẫn mở để đổi tiếp. Chạm thẻ khoá → tấm báo `slate` "Mua {vật} ở Tạp hoá phố chợ —
    {n} Văn tiền (đang có {m})", 3 s. Chạm ô khác → bảng đổi theo ô đó. Chạm cảnh trống / kéo tay nắm xuống → đóng bảng (vẫn ở chế
    độ trang trí). "Xong" → thoát hẳn.
- Trạng thái đã vẽ: dọc — đi lại (nút Trang trí) · chế độ trang trí chưa chọn ô · ô vườn trống · ô có vật (Gỡ) · chạm thẻ khoá;
  ngang — đi lại · ô có vật (bảng cột phải).
- Chuỗi: `homeName`, `decorButton`, `decorHint`, `decorDone`, `decorRemove`, `decorSlotGarden`, `decorSlotYard`,
  `decorSlotIndoor`, `decorPick`, `decorReplace`, `decorFooter` (+ `decorPlacedHere`, `decorOwned`, `decorBuyAtShop*` của 2026-11-14.12).
- **Theo cảnh thật** (`design/scene/nha-ta.json`, mục 2026-11-14.15): **Vườn ở phía đông** (bên phải khi đứng ở cổng nhìn vào nhà, sau
  cổng trăng), Sân trước phía tây + trước nhà, ô Trong nhà sát tường sau nhà chính; vòng trận về ở (0; 7) ngay sau cổng. Nền các artboard
  (vườn vẽ bên trái) chỉ là hình giữ chỗ — **vị trí ô, dấu ô, camera lấy theo cảnh**, không theo artboard. Bảng danh mục / nút / viên
  nhắc giữ nguyên số đo ở trên.
- Ảnh: `screens/BanDo-trang-thai.png` (bản đồ có Nhà của ta); cảnh nhà: `screens/Canh-nha-ta.png`, `screens/Canh-nha-ta-tren.png`;
  màn HUD trang trí: chưa có ảnh.

## Hướng dẫn Khu tự học 自習 — nút nổi + bảng (HUD) · artboard `TuHoc-doc-nut.dc.html`, `TuHoc-doc.dc.html`, `TuHoc-doc-chua-hoc.dc.html`, `TuHoc-ngang-nut.dc.html`, `TuHoc-ngang.dc.html` · từ mục 2026-11-14.17

- Mục đích: người mới hiểu khu tự học tầng 2 Tàng Thư Các (ngồi bồ đoàn → cuộn sách ôn). Luật: `R-VA-4`, `R-ON-8`,
  `R-NGOI-1`, `R-VUNG-1`, `R-ON-4/5`, `R-HANH-3`, `R-MAN-1`.
- **Nút nổi "Hướng dẫn"**: hiện khi đứng cách biển gỗ "Khu tự học" dưới 2,5 m (không ngồi, không thoại / bản đồ / màn phủ), neo
  trên biển như nút "Cách chơi" (R-GIAO-2). Kiểu nút nổi có sẵn (như "Nghe nhạc"): viên `jade` cao 46, viền trắng, bóng nút chính,
  biểu tượng sách mở 20 + chữ 15/700 trắng; đuôi tam giác 14 × 8 chỉ xuống; chip tên dưới (cao 24, kính .86) "Khu tự học 自習".
  Bấm → bảng; mở bảng thì nút ẩn.
- **Bảng**: **đúng khung "Bảng cách chơi Kỳ Văn Uyển"** (mục 2026-11-13.35 — số đo dọc / ngang, kính, vùng cuộn, mờ đáy, thanh cuộn,
  nút "Đóng"), khác nội dung:
  - Đầu: eyebrow "Tàng Thư Các · Hướng dẫn" · tên Hán **自習** 36 `jade` + "Khu tự học" Lora 20 · giới thiệu "Ngồi bồ đoàn, mở cuộn
    sách ôn bộ thủ đã học."
  - **Minh hoạ** (giấy `map-paper`): người ngồi xếp bằng trên bồ đoàn son, cuộn sách mở trên tay, vòng sáng nhập định (dọc 92 × 104,
    ngang 84 × 96) + cuộn treo nhỏ (rộng 104 / 120, trục `scroll-wood` 5) có 3 mục nhỏ 11/700: "Ôn bộ đến hạn (2)" nền `jade` ·
    "Học bộ mới" nét đứt mờ · "Xem bộ đã học" trắng. Chú thích 13: "Ngồi 1 giây → cuộn sách mở. Ở đây ôn và xem bộ đã học; học bộ mới
    ở Trúc Lâm." Dọc: hình + chú thích một hàng; ngang: chú thích dưới.
  - **4 mục**: 1 Ngồi vào bồ đoàn · 2 Cuộn sách ôn · 3 Học bộ mới ở Trúc Lâm · 4 Đứng dậy (chuỗi `studyGuide*`).
  - **Ô mẹo**: chân dung thủ thư Điển Thư (`models/anh/thu-thu-mat.png`, cắt tròn 40 / 36, lấy nửa trên) + "Lời thủ thư Điển Thư 典書".
  - **Chưa học bộ nào**: ô báo đầu vùng cuộn như Đấu chữ chưa học (nền vàng 16 %, viền `gold`), biểu tượng **bản đồ** 22, tiêu đề
    "Đạo hữu chưa học bộ thủ nào" + đoạn hướng ra Trúc Lâm.
- Ngang: như Bảng cách chơi ngang — đầu một hàng + "Đóng" cao 44 (rộng 120); thân 2 cột 248 | còn lại: trái minh hoạ + ô mẹo,
  phải 4 mục cuộn.
- Giữ đã chốt: nút nổi trên bồ đoàn nhãn "Ngồi"; dòng nơi trên cuộn sách là tên vùng.
- Chuỗi: `studyGuideButton`, `studyGuideEyebrow`, `studyGuideTitle`, `studyGuideIntro`, `studyGuideFigure`, `studyGuideStep1…4`
  (+ `…Title`), `studyGuideTipName`, `studyGuideTip`, `studyGuideNoneTitle`, `studyGuideNoneBody`.
- Ảnh: chưa có ảnh (nền là hình vẽ giữ chỗ tầng 2 Tàng Thư Các).

## Bản đồ vùng — bản đồ nhỏ + bản đồ lớn (HUD) · artboard `BanDoVung-HUD-doc.dc.html`, `BanDoVung-HUD-ngang.dc.html`, `BanDoVung-nho-trang-thai.dc.html`, `BanDoVung-lon-tran-doc.dc.html`, `BanDoVung-lon-tran-ngang.dc.html`, `BanDoVung-lon-nha-doc.dc.html`, `BanDoVung-lon-tct-doc.dc.html` · từ mục 2026-11-14.20

- Mục đích: ở mọi cảnh biết mình ở đâu + chỗ quan trọng ở hướng nào. **Code tự vẽ từ đặc tả cảnh** (Canvas 2D); mặt bằng trên
  artboard được vẽ đúng cách đó từ `design/scene/scene.json`, `nha-ta.json`, `tu-cam-thanh.json`. Luật: `R-BANDO-1…5`, `R-HUD-1/3`,
  `R-DIEU-1`, `R-MAN-1`, `R-NPC-2`.
- **Nét vẽ (một bộ cho cả hai bản đồ)** — mực `map-ink` theo độ mờ:
  - Đất (mặt bằng `terrain.plateaus` có y ≥ −1; không có địa hình → khung các khu nới 3 m) = `map-paper`, mép đất mực .18 dày 1 px;
    ngoài đất = `map-cloud`.
  - Khu (`site.areas`, **chỉ bản đồ lớn**): tô xen kẽ vàng 6 % (`rgba(212,166,74,.06)`) / ngọc 5 % (`rgba(43,84,70,.05)`) + viền mực .28,
    1 px, nét đứt 4 · 3.
  - Nước: `map-water` bo góc 30 % cạnh ngắn, viền #6F9590 1,2 px. Lối lát: vạch mực .13 đúng bề rộng (m), đầu vuông.
  - Chân nhà: đa giác theo x, z, w, d, rotY; tô mực .2, viền mực .7 1,4 px. **Nhà đang ở trong**: tô `jade` 55 %, viền `jade` 2.
  - Tường (vuông `walls.half` + `wallSegments`) chừa khe cổng: mực .8, dày 2 px (nhỏ) / 2,6 px (lớn), đầu tròn.
  - Độ dày nét tính theo px màn (không phóng theo tỉ lệ).
- **Biểu tượng** (đĩa giấy #F7F1E4 viền mực .55, ô 24): vòng trận (vòng `jade` + 6 chấm `gold`) · cổng sang cảnh (cổng mái) · bàn cờ
  Ngũ Tử Kỳ (lưới gỗ + 2 quân) · bàn Đấu chữ (ô giấy viền `jade` chữ 字) · Tạp hoá (mái hiên son) · khu tự học / chỗ ngồi ôn (người
  ngồi bồ đoàn) · bảng nhiệm vụ 日課榜 (bảng có chân). Cỡ: bản đồ nhỏ 15, dấu mép 13, bản đồ lớn 22. SVG trong `BanDoVung-nho-trang-thai`.
- **Mình**: mũi tên `jade` viền trắng 2 (cao 20) trong quầng `jade` 18 % r 11, xoay theo hướng mặt; bản đồ lớn thêm vòng `gold` r 16.
- **Bản đồ nhỏ**: tròn `size.minimap-*` (104 dọc / 96 ngang); chỗ: dọc trái 20, trên 61 (safe + 14); ngang trái 63 (safe + 16), trên 16.
  Viền trong `gold` 2 + vành kính sương 4 (.86) + ngoài `slate` 16 % + bóng HUD. Tâm = mình, bán kính **25 m**, **xoay theo camera**
  (hướng camera lên trên). Dấu **北**: tròn 20 `jade` chữ trắng viền trắng 1,5, đặt trên vành theo hướng bắc. Không chữ khu.
  - Vòng trận / cổng ngoài tầm (> 23 m) → biểu tượng 13 cách mép 9 + mũi tam giác `jade` chỉ ra ngoài.
  - Tầng 2 → viên "Tầng 2" (cao 20, `jade`, chữ trắng 11/700, viền trắng) đè mép dưới vòng.
  - Đang nhấn: thu 0,94 + quầng `jade` 35 % dày 8. Vùng chạm cả vòng.
  - Lần đầu (2 lần mở app đầu): viên "Chạm để mở bản đồ" (kính .92, cao 30, mũi ‹ `jade`) bên phải vòng, 4 s.
  - Ẩn khi: màn tải, bản đồ truyền tống, bản đồ lớn, màn phủ, thoại NPC, bàn chơi, gõ chat, trang trí, **đang ngồi**; hiện lại mờ vào 0,2 s.
- **Bản đồ lớn** (chạm bản đồ nhỏ / phím M): cảnh tối 32 %, **ẩn mọi HUD (cả ví)**, nhân vật đứng yên.
  - Tờ giấy `map-paper` kẹp **hai trục** `scroll-wood` cao 12 (đầu trục `jade` viền `gold` 16), viền bồi `jade` 12 % + gỗ 18 %.
  - Dọc: trái / phải 16, trên 57; đầu giấy "BẢN ĐỒ" 11/700 `slate-muted` + tên cảnh Lora 20 + chữ Hán 16 `jade`; khung mặt bằng (viền mực
    .25) rộng 340; **chú giải** một hàng gói dòng dưới (biểu tượng 16 + chữ 11 `slate-muted`). Nút **"Đóng bản đồ"** (viên kính .92 cao
    48, × 18 + 15/700) giữa đáy, trên safe 18.
  - Ngang: tờ giấy trái (từ safe + 12, rộng 600, mặt bằng không đầu); cột phải (tới safe phải + 12): thẻ tên cảnh (kính .92 bo 12), thẻ chú
    giải dọc, nút "Đóng" cao 44.
  - **Bắc lên trên**, cả cảnh vừa khung (đệm 6 m), la bàn tròn r 17 góc trên phải (kim son chỉ bắc, chữ 北 12).
  - **Chữ** (viền giấy 3–3,5 px để đọc trên nét): khu CHỮ HOA 12/700 `slate` giãn .5 (khung thấp < 400: 10) — **không chữ Hán khu trên
    giấy** (đồng bộ bản đồ truyền tống; chữ Hán ở tiêu đề) · nơi đến cổng 11/700 `jade` "→ {nơi}" · nhà 11/500 `slate` · chỗ 10/500
    `slate-muted` (vd. "Khu tự học · tầng 2", "Đấu chữ", 日課榜 bằng Noto Serif SC).
  - **Luật đặt chữ**: xét theo ưu tiên khu (1) > nơi đến cổng (2) > nhà (3) > chỗ (4); tên khu thử 3 chỗ trong khu (sát mép trên + 15,
    giữa, sát mép dưới − 6) — chỗ đầu không đè biểu tượng / chữ đã đặt; các cấp sau đè → bỏ chữ (biểu tượng vẫn vẽ).
  - Chạm lên bản đồ không đi tới. Đóng: "Đóng bản đồ" / nút quay lại / M / Esc.
- Trạng thái đã vẽ: bản đồ nhỏ trên HUD dọc + ngang (Quảng Trường, có gợi ý lần đầu); 6 trạng thái bản đồ nhỏ; bản đồ lớn Khởi Nguyên Trấn
  dọc + ngang, Nhà của ta dọc, Tử Cấm Thành dọc (nhiều chữ nhất).
- Chuỗi: `miniMapLabel`, `miniMapHint`, `mapTitle`, `mapFloor2`, `mapFloor2Suffix`, `mapGoTo`, `mapLegend*` (+ `mapClose` có sẵn).
- Ảnh: chưa có ảnh (nền HUD là ảnh Canvas 3D cũ giữ chỗ).

## Ngồi — nhìn từ mắt nhân vật: hai tay + cuộn sách có mục (cảnh 3D + HUD) · artboard `NgoiMat-{on,cham,tuhoc,tra,co,dau,nhin}-{doc,ngang}.dc.html`, `NgoiMat-bien-the.dc.html` · từ mục 2026-11-14.21

- **Phần "Cuộn tay", "Nội dung giấy", chạm mục bằng tay phải: thay bởi mục "Cuộn Tĩnh toạ" (2026-11-16.12)**; nhịp, nhìn
  quanh, các kiểu ngồi khác giữ.
- **Thay** bảng chọn cuộn treo Flutter của mục 2026-11-14.10 (phần "Bảng chọn"; nút Ngồi ôn, màn Bộ đã học, nhịp nhập định giữ). Áp mọi
  kiểu ngồi. Luật: `R-DIEU-7`, `R-ON-8`, `R-NGOI-1`, `R-VA-4`, `R-GIAO-1`, `R-DAU-2`, `R-CO-3`, `R-HANH-3`, `R-ON-5`, `R-VUNG-1`,
  `R-MAN-1`, `R-BANDO-1` (bản sửa trong `docs/tasks/2026-11-14-ngoi-goc-mat.md`).
- **Cuộn tay 手卷 (vật 3D, code dựng; chữ vẽ lên giấy bằng canvas)**: hai trục đứng `scroll-wood` (rộng 14 px màn, dài hơn giấy 16 mỗi đầu),
  đầu trục `jade` viền `gold` 20; giấy `map-paper` viền bồi `jade` 12 % + gỗ 18 %. **Tỉ lệ giấy đổi 0,26 × 0,18 → 0,26 × 0,25 m.**
  Giấy ngửa **16°** về mắt (mép xa nhỏ hơn mép gần ~9 %). Không tối cảnh.
  - Dọc 390 × 844: giấy 343 × 330 px (88 % bề ngang), trái 23, mép trên ~420, mép dưới ~750. Ngang 844 × 390: 300 × 286 px, trái 470,
    trên 46 (lệch phải, cảnh bên trái).
- **Nội dung giấy** (đệm 12 16 10 / 10 14 8): dòng nơi đang ngồi 11/700 `slate-muted` · "Ngồi ôn" Lora 18 (16) · ấn son 溫故 chữ dọc 13 bên
  phải · vạch chấm vàng · **3 dòng mục** · (chưa học bộ nào: dòng gợi ý 12 `jade` vạch trái 3, nền `jade` 8 %) · "Đứng dậy" cuối giấy, phải.
  - **Dòng mục = "dòng mực"**, cả bề ngang giấy, cao **56** (dọc) / **54** (ngang), bo 4, đệm 6 10: biểu tượng 20 (18) · tiêu đề 16/700
    (15) · dòng phụ 12 (11,5) · "›" khi dùng được.
    - Thường: chữ `slate`, gạch chân mực nâu 22 % 1,5.
    - Nổi bật: vệt mực `jade` loang (92 % → 55 % sang phải), chữ trắng, dòng phụ trắng 88 %.
    - Mờ: chữ `#5E6A70`, gạch chân nét đứt 30 %, dòng phụ = lý do ("Học ở Trúc Lâm", "Hôm nay đã ôn xong", "Chưa có bộ nào để ôn",
      "Đã học đủ", "Chưa học bộ nào"); chạm không mở.
    - Nhấn: viền `gold` 3 + quầng vàng 18 (vệt ánh vàng dưới ngón trỏ) 0,15 s rồi mở màn.
  - "Đứng dậy": biểu tượng 16 + 14/700, gạch chân mực 45 %, cao 44.
  - **Vùng chạm**: mục 56 / 54 → trên màn nhỏ nhất 360 × 640 (× 0,92) ở mép xa (− 9 %) ≈ 47 / 45 px (≥ 44 ✓); chữ mục ≈ 14 px ở mép xa.
- **Hai tay** (vật 3D low-poly, code dựng): ống tay áo loe `robe-sleeve` viền cổ tay `jade`, bàn tay `skin`. Ngồi ôn: hai tay giữ hai trục.
  Chạm mục: tay phải thả trục, ngón trỏ chạm đúng dòng (0,15 s) rồi về; tay trái luôn giữ trục.
- **Nhịp**: ngồi → camera vào mắt 0,4 s · 0,3 s hai trục chập giữa trong hai tay · 0,3 → 1 s trục kéo ra, giấy giãn ngang (chậm dần) · 1 s
  chữ mờ → rõ 0,2 s, chạm được từ đó. **Đứng dậy**: vệt vàng 0,15 s → chữ mờ 0,15 s → trục chập 0,25 s → camera lùi về góc cũ 0,4 s.
- **Chuyển màn**: chạm "Xem bộ đã học" / "Ôn" / "Học bộ mới" → màn Flutter trượt lên đè 0,25 s, cuộn giữ mở phía sau; đóng màn → trượt
  xuống, cuộn hiện lại ngay (không chạy lại nhịp 1 s), mục vừa dùng cập nhật + viền `jade` nhấp 1 lần 0,6 s.
- **Khu tự học tầng 2**: như Ngồi ôn, cảnh nội thất, hàng bồ đoàn phía trước, "Học bộ mới" mờ.
- **Án thư / bàn trà / đôn / sập / ghế lan can**: không mục. Hai tay đặt trên bàn / án / lan can; bàn trà, đôn, sập: chén trà sứ trắng viền
  lam trong tay phải; án thư: sách mở trên án. Chỉ để nhìn.
- **Bàn cờ Ngũ Tử Kỳ**: cúi nhìn ~70°, bàn 13 × 13 vừa bề ngang (dọc) / chiều cao (ngang); hai tay áo ở mép dưới, tay phải cầm quân (viền
  `gold` khi đặt). HUD giữ 2026-11-13.27 ("Rời bàn", tỉ số, viên lượt) — tay không đè.
- **Đấu chữ**: hai tay cầm hai mép thẻ bộ thủ trên bàn (thẻ ngửa 18°); câu hỏi + 4 nghĩa giữ 2026-11-13.27.
- **Nhìn quanh**: kéo ±60° ngang (ngẩng ≤ 20°, cúi ≤ 70°), cuộn trôi theo; thả 1 s → nhìn lại tài liệu ~0,6 s. Gợi ý lần đầu "Kéo để nhìn
  quanh" (viên kính .9 cao 36 giữa trên, mũi tên hai chiều `jade`), 3 s, 2 lần đầu. Không nút quay về nhìn từ ngoài.
- Trợ năng: mỗi mục trên cuộn có nút ẩn đọc được (`sitScrollItemLabel`).
- Chuỗi: có sẵn `review*`, `learn*`, `viewLearned*`, `hintGoForest`, `standUp`; mới `lookAroundHint`, `sitScrollItemLabel`.
- Ảnh: chưa có (nền là ảnh Canvas 3D cũ + hình vẽ giữ chỗ; chưa có `?dang=ngoi-mat`).

## Cưỡi hạc — màn mây + lớp chữ khi bay (HUD) · artboard `CuoiHac-may-doc.dc.html`, `CuoiHac-may-ngang.dc.html`, `CuoiHac-may-dem-doc.dc.html`, `CuoiHac-bay-doc.dc.html`, `CuoiHac-bay-ngang.dc.html`, `CuoiHac-bay-dem-doc.dc.html`, `CuoiHac-bay-dem-ngang.dc.html`, `CuoiHac-cho-doc.dc.html`, `CuoiHac-nhip.dc.html` · từ mục 2026-11-15.9

- Mục đích: hoạt cảnh đi vòng trận bằng hạc (V-40, kế hoạch `docs/tasks/2026-11-15-cuoi-hac.md`). Biến thể của "Màn tải" khi `den=hac`.
- **Màn mây** (che lúc trang tải lại, ≈ 0,3–1 s): HTML + CSS trong `index.html`, hiện trước khi JS chạy. Kín màn: ngày `#F4F7F6`;
  đêm dải `#2E3866 → #3C4676 → #4A5486`. 5 đám mây phồng (hình bầu dục, `radial-gradient` trắng / đêm `#5A6496`, mờ 2 px) trôi trái
  24 px/s. Có khối chữ trên (như dưới) với tiến độ hiện tại — vị trí trùng lớp chữ khi bay để chuyển không giật. Không gợi ý chạm.
- **Lớp chữ khi bay** (đè cảnh 3D bay biển mây, cảnh chiếm cả màn):
  - Khối chữ căn giữa ngang; đỉnh: dọc = vùng an toàn trên + 58 (≈ 105 trên 390×844), ngang 22. Dòng phụ `craneFlyingTo` 11/700 giãn
    .12em in hoa `slate-muted` · 6 (ngang 4) · tên nơi đến Lora 700 24 (ngang 22) `slate`, lề hai bên 24, xuống dòng nếu dài · 8 (ngang 6)
    · vạch tiến độ 120 × 2 bo tròn: nền `rgba(36,50,58,.15)`, phần đã dựng `jade`, đầu chấm vàng `gold` 6 px quầng 3 px `rgba(212,166,74,.25)`.
    **Không ghi số %.**
  - Gợi ý dưới: `craneTapToSkip` 13/500 `slate-muted`, căn giữa, đáy = vùng an toàn dưới + 26 (ngang + 14); trước chữ là biểu tượng
    vòng tròn 14 (vòng 1,2 px + chấm 2). Không phải nút — chạm bất cứ đâu trên màn.
  - Chữ có quầng: ngày `0 0 14px rgba(244,247,246,.95), 0 0 2px rgba(244,247,246,.9)`; đêm `0 0 14px rgba(20,26,62,.85)`.
  - Đêm: chữ `#F4F7F6`, dòng phụ / gợi ý `rgba(244,247,246,.74)`, phần đã dựng `#F4F7F6`, nền vạch `rgba(244,247,246,.25)`.
  - Vùng hạc: 1/3 dưới màn, hơi lệch phải — không đặt chữ / gợi ý vào đó.
- **Đã chạm, cảnh chưa xong** (`CuoiHac-cho-doc`): gợi ý đổi thành `craneAlmostThere` + 3 chấm 4 px (cách 3) nhấp nháy lần lượt
  (độ mờ 1 → .6 → .3, 1,2 s/vòng); tiến độ vẫn chạy.
- Nhịp (`CuoiHac-nhip`): khung hình đầu cảnh bay vẽ xong → nền mây + mây phồng mờ 0,5 s ease-out, khối chữ đứng yên · gợi ý chạm
  trễ 0,6 s rồi mờ vào 0,3 s · đổi gợi ý sau khi chạm 0,2 s · bay → hạ cánh: mây phủ 0,3 s (khối chữ + gợi ý mờ cùng lúc) rồi tan 0,4 s ·
  lúc hạ cánh không chữ, không gợi ý, chạm vẫn bỏ qua được.
- Ngang đêm của màn mây / chờ: bố cục ngang ngày + màu đêm (không vẽ riêng). Giảm chuyển động bật → không hoạt cảnh (màn tải thường).
- Chuỗi: `craneFlyingTo`, `craneTapToSkip`, `craneAlmostThere`; tên nơi: `siteName` / tên vùng có sẵn. Chỉ tiếng Việt (R-HUD-4).
- Ảnh: `screens/CuoiHac-*.png` (chụp artboard; cảnh 3D trên ảnh là hình giữ chỗ, hạc trong khung nét đứt).

## Vườn rau — nút nổi luống, chọn hạt, kho + bán, mở ô, tấm báo (HUD) + Tạp hoá mục Hạt giống · artboard `VuonRau-nut-trang-thai.dc.html`, `VuonRau-doc.dc.html`, `VuonRau-ngang.dc.html`, `VuonRau-hat-{doc,ngang,moi-doc,trong-doc}.dc.html`, `VuonRau-kho-{doc,ngang,trong-doc,du-doc,vua-ban-doc}.dc.html`, `VuonRau-mo-o-{doc,ngang,thieu-doc}.dc.html`, `VuonRau-tam-bao.dc.html`, `CuaHang-hat-{doc,ngang,xac-nhan-doc}.dc.html`, `VuonRau-ghi-chu.dc.html` · từ mục 2026-11-15.29

- Mục đích: trồng rau ở Nhà của ta (kế hoạch `docs/tasks/2026-11-15-vuon-trong-trot.md`, NV10). Luật `R-VUON-1…9`, `R-TIEN-5`,
  `R-HUD-4`, `R-MAN-1`. Không chữ Hán ở đâu.
- **Nút nổi luống** (R-VUON-2): viên `jade` cao 46, đệm 0 18 0 14, chữ 15/700 trắng, biểu tượng 20 (nét 2), mũi nhọn 14 × 8 — như nút
  "Hướng dẫn" (2026-11-14.17); neo trên mép xa của luống gần nhất (đứng < 1,6 m). Gieo (tay rắc hạt) · Tưới (bình tưới) · Thu (giỏ) ·
  Mở ô (cuốc) + viên giá (nền trắng 18 %, xu 14 + số 13). Đang lớn chưa tưới được → **không nút**: nhãn kính sương bo 12, đệm 5 × 10,
  "{cây} · còn {thời gian}" 12/700 (thời gian 500 `slate-muted`) + vạch 96 × 3 `jade`.
- **Dấu trong cảnh** (code vẽ, thấy từ xa ≤ 25 m, cả khi không đứng gần): giọt nước `garden-water` 14 px viền trắng 1,4, nảy 6 px 1,6 s/vòng
  (luống tưới được); lấp lánh sao 4 cánh vàng `#F7D774` viền `gold` 16 px trên quầng `aura-light`, nhấp nháy 2,4 s/vòng, lệch pha từng
  luống (luống chín). Nhiều luống cùng lúc chỉ dấu, không nút.
- **Bảng chọn hạt** (R-VUON-3): dọc = tấm đáy cao 392 (bo trên 20, kính .96, tay nắm 40 × 4, đệm 10 16 34); ngang = cột phải 310 từ mép
  safe (bo trái 20, đệm 14 14 21). Đầu: vòng `jade` 34 + "Chọn hạt để gieo" 16/700 + "Luống {n} · tưới 2 lượt thì thu được nhiều nhất" 12
  `slate-muted`. Lưới dọc 3 / ngang 2 cột, cách 8; **chỉ loại đang có**. Thẻ: bo 14, đệm 8, viền `slate` 14 %; ô hình 64 (ngang 52)
  `map-paper` bo 10 + viên "còn n" (`jade`, cao 20, chữ 11/700) góc trên trái; tên 13/700; 11 `slate-muted` thời gian + "bán xu n / cái".
  Chạm thẻ → gieo ngay 1 hạt, bảng đóng. Chân: túi 16 + "Chạm một hạt để gieo ngay · hạt mua ở Tạp hoá trấn".
  Túi trống: vòng 56 + túi 28 · "Túi hạt trống — mua hạt ở Tạp hoá trấn" 14/700 · chỉ đường 12 — **không nút mua**.
- **Kho nông sản** (R-VUON-7): tấm đáy cao 420 / cột phải. Đầu: vòng `jade` + "Kho nông sản" + "Hôm nay đã bán {n} / 60 Văn tiền" + vạch
  ≤ 90 × 4 (`jade`; đủ trần `slate-muted`). Dòng: hình 40 · tên 14/700 + "× n" · xu 12 + "n / cái" · nút "Bán" cao 32 bo 10 (nền `jade` 10 %,
  viền `jade` 35 %, chữ `jade`). Chân: chip túi hạt ("Túi hạt:" + viên tên số) · nút lớn 48 `jade` "Bán hết · +n" (xu 20).
  Vượt trần: dòng 12 "Hôm nay còn bán được {n} — phần còn lại giữ trong kho" + nút "Bán · +{n}". Đủ trần: nút "Bán" nét đứt, dải vàng
  (nền `gold` 14 %, viền `gold`) "Hôm nay thu mua đã đủ — mai bán tiếp", hàng vẫn hiện. Kho trống: chữ + gợi ý. Vừa bán: xu bay từ thùng
  tới ví (hiệu ứng nhận tiền 2026-11-14.12), ví "+n" + nhãn "+n · Bán nông sản"; bảng còn mở, về trạng thái kho trống / còn lại.
- **Mở ô** (R-VUON-8): cảnh tối 28 % + tấm đáy cao 330 (ngang cột phải): hình 76 (đất hoang + khoá mở) · "Mở luống {n} / 12" 16/700 ·
  dòng phụ giá tăng dần · Đang có / Giá (−n `lacquer`) / Còn lại · "Thôi" (trắng, viền 25 %) + "Mở · n" (`jade`, xu 20). Thiếu: "Còn thiếu n"
  nét đứt, Còn lại "—".
- Bảng mở (hạt / kho / mở ô) → nhân vật đứng yên; ẩn cần điều khiển, cụm nút, Trang trí, Trò chuyện; giữ ví + bản đồ nhỏ. Ngang: ví dời
  sát trái cột phải (phải 369). Chạm cảnh / kéo tay nắm xuống → đóng.
- **Tấm báo** (R-VUON-6, 8): nền `slate` bo 12, chữ trắng 13 (dòng 2: 12, mờ .8), hình 28–36 bên trái; dọc: trái 132 (cạnh bản đồ nhỏ),
  phải 16, trên 103; ngang: trên 12, giữa bản đồ nhỏ và ví (rộng 300). 3 s, không chặn bấm, nối nhau. "Vườn rau: {n} luống đã chín" ·
  "+{n} {cây} vào kho" · "Đã mở luống {n}".
- Ẩn toàn bộ HUD vườn khi trang trí, bản đồ, thoại NPC, ngồi, màn Flutter, màn tải (dấu giọt / lấp lánh là cảnh, vẫn hiện).
- **Tạp hoá — Hạt giống** (R-VUON-9; màn Flutter + bản web, theo 2026-11-14.12): tab "Hạt giống" cuối hàng (dọc đệm tab 9 để vừa 5 tab).
  Dòng trên lưới 12 `slate-muted` "Mỗi lần mua 1 hạt vào túi hạt · gieo ở Vườn rau · mua được nhiều lần". Thẻ hạt: hình cây chín +
  gói hạt 26 góc dưới phải · "Hạt {cây}" 13/700 · "Trong túi: n" 11/700 (`jade` khi > 0, còn lại `slate-muted`) · xu + giá 12/700 ·
  thời gian · nút "Mua" (không bao giờ "Đã có"; thiếu → "Còn thiếu n"). Hộp xác nhận: hình 76 + "Mua Hạt {cây} · {giá} Văn tiền / hạt" +
  dòng phụ + **chọn số hạt × 1 · × 5 · × 10** (viên cao 36; đang chọn nền `slate`) + Đang có / Giá ({k} hạt) / Còn lại + "Thôi" /
  "Mua · n". Dòng phụ tiêu đề: "Đồ trang trí Nhà của ta · hạt giống cho Vườn rau". Ví trừ "−n · Hạt {cây}" (không xu bay).
- Chuỗi: `garden*`, `wallet{Seed,Sell,Unlock}`, `shop{TabSeeds,SeedName,InBag,SeedSub,SeedConfirm,Qty,SeedBought,SubtitleSeeds}`,
  `walletSourceGarden`, `crop*` (8 tên cây).
- Ảnh: `screens/VuonRau-*.png`, `screens/CuaHang-hat-*.png` (cảnh vườn là hình giữ chỗ — vị trí luống / thùng theo cảnh thật).

## Thanh công cụ đáy màn + Biểu cảm + Túi đồ (HUD) · artboard `ThanhCongCu-{doc,ngang,nha-doc,nha-ngang,ngoi-doc,ngoi-ngang,trang-thai,ghi-chu}.dc.html`, `BieuCam-{doc,ngang,bong-bong}.dc.html`, `TuiDo-{doc,ngang,trong-doc,sach-trong-doc}.dc.html` · từ mục 2026-11-15.35

- Mục đích: một hàng nút luôn hiện ở đáy màn để từ bất cứ đâu mở Bản đồ (truyền tống), Về nhà, Biểu cảm, Túi đồ, Nhiệm vụ
  (kế hoạch `docs/tasks/2026-11-15-thanh-cong-cu.md`, V-64, NV7–10). Luật `R-THANH-1/2`, `R-HANH-6/7`, `R-BIEU-1…3`, `R-TUI-1`,
  `R-HUD-4`, `R-DIEU-1`, `R-MAN-1` (nháp trong phiếu).
- **Thanh**: viên kính .9 (viền trắng + ngoài `slate` 16 %, bóng `0 6px 18px rgba(36,50,58,.2)`), bo 20, đệm 4, 5 ô bằng nhau cách 2.
  - Dọc: trái / phải 12, đáy safe + 8 (42), cao 60 (ô ≈ 73 × 52). Ngang: giữa đáy — trái 232, rộng 380, đáy safe + 8 (29), cao 56.
  - Ô: biểu tượng 24 nét 2 (`slate`) trong vùng 34 + nhãn 11/700. **Bản đồ** nổi bật: đĩa `jade` 34, biểu tượng 20 trắng, bóng trong.
    Biểu tượng: cuộn bản đồ gấp · mái nhà có cửa · mặt cười · túi vải · thẻ có dải (lá cờ nhiệm vụ).
  - Chấm son Nhiệm vụ: `lacquer` 18, viền trắng 1,5, số 11/700 trắng, góc trên phải biểu tượng; 0 → không chấm. Trợ năng
    "Nhiệm vụ, còn {n} việc".
  - Trạng thái ô: nhấn → thu 94 % + nền `slate` 8 % · mờ → biểu tượng + chữ 45 % (không bấm, trừ Về nhà ở nhà → tấm báo) · đang mở
    (Biểu cảm / Túi đồ) → đĩa `jade` biểu tượng trắng, nhãn `jade`, nền ô `jade` 10 %.
  - Vùng thanh không nhận joystick (`R-DIEU-1`).
- **HUD dọc sắp lại** (nâng ≈ 60): joystick gợi ý dưới 114 · cụm hành động dưới 110 · khung kênh thu gọn dưới 244 · Trò chuyện phải 22
  dưới 298 · Đọc sách (viên `jade` 52, biểu tượng sách 22 + chữ 14/700) phải 16 dưới 370 · Trang trí phải 20 dưới 434 (không có Đọc
  sách → 370). **Ngang** không nâng: Trò chuyện phải 63 · Trang trí phải 127 · Đọc sách phải 191 (khi có Trang trí; không → 127),
  cùng hàng dưới 214–220 trên cụm.
- **Ở Nhà của ta**: Về nhà mờ; chạm → tấm báo `slate` bo 12 (biểu tượng nhà 18 + chữ 13/700 trắng) "Bạn đang ở Nhà của ta" 2 s — dọc:
  trái 172 (cạnh bản đồ nhỏ), trên 103; ngang: giữa, đáy 95.
- **Đang ngồi** (Ngồi ôn / bồ đoàn / đôn trà): thanh vẫn hiện, Biểu cảm mờ; cuộn / bảng ngồi giữ chỗ cũ; chạm nút khác → đứng dậy rồi làm.
- **Bảng Biểu cảm** (`R-BIEU-1`): tấm kính .96 bo 18 nổi trên thanh — dọc trái / phải 12, đáy 112; ngang rộng 420 giữa, đáy 95; mũi nhọn
  16 × 8 trỏ ô Biểu cảm. Lưới 4 × 2 cách 8; ô trắng bo 12 cao 72 (ngang 64), viền `slate` 12 %: hình 32 (ngang 28) + tên 11/700.
  Vẫy tay · Chắp tay · Cúi chào · Vỗ tay · Cười · Nhảy mừng · Suy nghĩ · Ngồi nghỉ. Chạm ô → đóng + diễn; chạm ngoài / kéo joystick /
  bấm lại / quay lại → đóng.
- **Hình biểu cảm**: SVG hai màu (nét `slate` 2,4 + nhấn `gold` / `lacquer` / `jade`), không emoji hệ thống.
- **Bong bóng hình** (`R-BIEU-3`): tròn 52 kính .95 viền `jade` 1,5, đuôi vuông 10 xoay 45°, hình 34; neo trên nhãn tên như bong bóng
  chat; hiện phóng 90 → 100 % 0,15 s, giữ 2,5 s, mờ 0,4 s. Chỉ 5 biểu cảm có bóng: Vẫy tay, Vỗ tay, Cười, Nhảy mừng, Suy nghĩ (Chắp tay,
  Cúi chào, Ngồi nghỉ chỉ diễn). Cùng lúc với tin chat: bóng hình **bên trái** bong bóng tin, đáy ngang nhau, cách 6.
- **Túi đồ** (`R-TUI-1`): dọc tấm đáy cao 600 (tay nắm 40 × 4, bo trên 20, kính .97, cảnh tối 12 %, che thanh); ngang cột phải 340 từ mép
  safe (bo trái 20). Đầu: vòng `jade` 34 + "Túi đồ" 16/700 + viên số dư (xu 22 + số 14/700, nền `slate` 6 %) + nút Đóng tròn 36 (×).
  **4 mục cuộn** (không tab): tiêu đề 12/700 hoa giãn .06em `slate-muted` + viên số; Hạt giống / Nông sản = chip trắng bo 12 (hình cây 36
  `map-paper` + tên 13/700 + "× n" 12), lưới dọc 3 / 2 cột (ngang 2); Sách = hàng (bìa 32 × 40 `jade` + tên 14/700 + dòng trang / hạn trả
  12 + nút "Đọc" `jade` cao 34); Đồ trang trí = thẻ nhỏ (ô hình 40 `map-paper` + tên 11/700), đang đặt viền `jade` 2 + nhãn "Đang đặt"
  `jade` 9/700; lưới dọc 5 / ngang 3. Ngăn trống: khung nét đứt `slate` 22 % bo 12 + dòng chỉ chỗ lấy 12. Mép dưới danh sách mờ dần.
  Chân: "Chỉ xem — gieo ở luống, bán ở thùng thu mua, đặt đồ khi trang trí" 11 `slate-muted`. Đóng: nút Đóng, kéo tay nắm, chạm cảnh,
  quay lại.
- **Ẩn thanh**: trượt xuống + mờ 0,2 s (hiện lại trượt lên 0,2 s; giảm chuyển động: không trượt) khi màn tải, cưỡi hạc, bài học / màn
  Flutter, bản đồ truyền tống, bản đồ lớn, thoại NPC, ngồi bàn chơi, chế độ trang trí, bảng vườn, ô nhập trò chuyện, Túi đồ (dọc).
- Chuỗi: `toolbar*`, `homeHere`, `emote*`, `bag*`.
- Ảnh: `screens/ThanhCongCu-*.png`, `screens/BieuCam-*.png`, `screens/TuiDo-*.png` (cảnh là hình giữ chỗ).

## Trang trí tự do — túi đồ trang trí, món đang cầm, nút Xoay / Đặt / Cất / Huỷ, gợi ý phím (HUD) + Tạp hoá theo cái · artboard `TrangTriTuDo-{doc,ngang,may,moi-doc,du-tran-doc,tui-trong-doc,gian-trong-doc,cam-doc,cam-do-doc,cam-ngang,cam-may,cam-do-may,dau,ghi-chu}.dc.html`, `CuaHang-theo-cai-{doc,ngang,xac-nhan-doc,vua-mua-doc,ngheo-doc}.dc.html`, `TuiDo-trang-tri.dc.html` · từ mục 2026-11-15.42

- Mục đích: đặt đồ trang trí tự do ở Nhà của ta (bỏ 12 ô), dời, xoay 8 hướng; đồ trang trí tính theo cái (kế hoạch
  `docs/tasks/2026-11-15-trang-tri-tu-do.md`, V-69, NV14–15). **Thay** phần "chạm ô → bảng danh mục", viên nhắc, dấu ô, nút "Gỡ"
  của mục Nhà của ta (2026-11-14.13) và trạng thái "Đã có" / "đã mua hết" của Tạp hoá (2026-11-14.12). Nút "Trang trí", "Xong", ví
  giữ. Luật nháp `R-NHA-2/3/4/6/7`, `R-TIEN-4`, `R-TUI-1`; `R-HUD-4` (không chữ Hán).
- **Vào chế độ**: ẩn thanh công cụ đáy, bản đồ nhỏ, joystick, cụm nút, Trò chuyện, khung kênh; giữ ví (góc trên phải) + "Xong" (dưới
  ví, cách 10). Camera nhìn chéo ~55°.
- **Viên nhắc** (trên trái — dọc trái 16 trên 57; ngang trái 59 trên 12; máy 24 / 24): kính .86 cao ≥ 36, bo 18, vòng `jade` 24 + biểu
  tượng (bút khi chưa cầm / mũi tên bốn hướng khi cầm) + chữ 13/700, rộng ≤ 230 (ngang / máy 330). Chữ: chưa cầm "Chọn đồ trong túi để
  đặt · chạm đồ trong sân để dời" (máy: "… click đồ trong sân để dời"; gian trong "Gian trong · chọn đồ trong nhà để đặt"; túi trống
  "Chạm đồ trong sân để dời hoặc cất"); đang cầm "Kéo món để dời · Xoay, Đặt, Cất, Huỷ" (máy "Di chuột để dời · Q E xoay · click để đặt").
- **Túi đồ trang trí** (danh mục = túi):
  - Dọc: khay đáy kính .96 bo trên 20, tay nắm 40 × 4, đệm 8 12 42; đầu = vòng `jade` 28 + "Túi đồ trang trí" (gian trong "Đồ trong
    nhà") 15/700 + viên đếm "{n} / 40 món" (gian trong / 20; đủ trần nền `lacquer` 12 %, chữ `lacquer`); một hàng thẻ rộng 92 cuộn
    ngang, mép phải mờ; dòng 11 "Kéo lên để xem hết · có trong túi trước, rẻ → đắt". Kéo tay nắm lên → tấm đầy 60 % màn (lưới 3 cột).
  - Ngang: cột phải 310 từ mép safe (bo trái 20), lưới 3 cột; ví + Xong dời sát trái cột. Máy tính: cột phải 360, lưới 3 cột.
  - **Thẻ** (bo 14, đệm 6): ô hình 48 (dọc / ngang) – 60 (máy) `map-paper` + tên 12/700 + dòng 10,5 `slate-muted`:
    có trong túi → trắng, viên "× n" `jade` cao 20 góc trên trái, "Đang đặt m" / "Chưa đặt" · đặt hết → nền trắng 60 %, hình mờ 45 %,
    "Đặt hết · Mua thêm" + dòng xu + giá · chưa có → nền trắng 45 %, nét đứt `slate` 35 %, khoá tròn 24 góc dưới phải hình, "Mua ở Tạp
    hoá" + xu + giá. Chỉ vật hợp nơi; xếp có trong túi trước rồi giá rẻ → đắt.
  - Đủ trần: dải `lacquer` 8 % viền `lacquer` 35 % "Đã đủ 40 món — cất bớt để đặt thêm", thẻ "× n" mờ (viên `jade` 45 %).
  - Túi trống: khung nét đứt + túi 26 + "Túi trống — mua thêm ở Tạp hoá phố chợ" + "Mọi món đã đặt. Chạm một món trong sân → Cất để lấy
    lại vào túi."
  - Chạm thẻ khoá / đặt hết → tấm báo `slate` "Mua {vật} ở Tạp hoá phố chợ — {n} Văn tiền (đang có {m})" 3 s; thẻ đang chạm viền `gold` 3.
- **Đang cầm — điện thoại**: hàng nút **dưới món** (neo dưới khung chân, cách 24; đi theo khi kéo; mép màn đẩy vào trong safe): Xoay
  (xoay 45°) · **Đặt** (viên `jade` cao 56, chữ 16/700, viền trắng 2 — khi đỏ: kính .7 nét đứt, chữ 45 %) · Cất · Huỷ (tròn kính 48 +
  nhãn 11/700), cách 10. Khay túi thu thành dải cao 44 (trái / phải 16, đáy 42; ngang 59 / 29): hình 32 + "Đang cầm: {vật}" 13/700 +
  "· trong túi còn n" (món nhấc: "Đang dời: {vật} · Huỷ = về chỗ cũ"); số trong túi giảm 1 ngay khi lấy.
- **Đang cầm — máy tính**: không nút nổi. Dải phím giữa vùng cảnh (trừ cột túi), đáy 20, cao 40, kính .92 bo 12: phím chữ nổi (trắng,
  viền `slate` 30 %, đáy dày 2,5, 11/700) — "Q E xoay 45° · R 90° · Click đặt · Esc huỷ · Delete cất · kéo nền trống: xoay camera";
  "Click đặt" mờ 45 % khi đỏ. Cột túi vẫn hiện (chọn món khác = thay món đang cầm về túi).
- **Lý do đỏ**: viên `lacquer` cao 28, biểu tượng cấm 16 + chữ 13/700 trắng, trên món (cách đỉnh 12). 9 lý do: Ngoài chỗ đặt · Lối đi ·
  Cửa nhà · Luống rau · Thùng thu mua · Đè vật khác · Dốc quá · Chắn lối · Đã đủ 40 món (gian trong "Đã đủ 20 món").
- **Dấu trong cảnh** (code vẽ 3D, `TrangTriTuDo-dau`): khung chân theo hướng món — hợp lệ tô `jade` 22 % viền `jade` 3; sai tô `lacquer`
  22 % viền 3 · món ma mờ .85 + phủ cùng màu 18 % · lưới 0,5 m trắng 50 % nét 1, chỉ 4 × 4 m quanh món · mũi tên mặt trước tam giác
  trắng viền cùng màu ở cạnh trước khung · vùng cấm (lối lát, quanh cửa, luống, thùng, bãi hạc) gạch chéo `lacquer` 12 % khi đang cầm.
  Giữ `jade` / `lacquer` code đang dùng.
- **Tấm báo** `slate` 3 s (dọc trái / phải 16 trên 150; ngang trái 59 trên 58 rộng 330; máy trái 24 trên 76 rộng 420): "Đã cất {vật} vào
  túi" · "Không đặt được — {lý do}" + dòng giải thích (khi Đặt / click lúc đỏ) · lần đầu trên máy tính: "Q E xoay · Click đặt · Esc huỷ ·
  Delete cất".
- **Tạp hoá theo cái** (Flutter + bản web, nền như 2026-11-14.12): ấn son **chữ Việt** "Tạp hoá" (dọc 30, `lacquer`); dòng phụ "Đồ trang
  trí Nhà của ta · mỗi cái đặt một chỗ · hạt giống cho Vườn rau". Tab: Tất cả · Ngoài trời · Trong nhà · Hạt giống. Thẻ: hình 64 (ngang 50)
  + tên 13/700 + "Trong túi: n · Đang đặt: m" 11/700 `jade` (chưa có → "Chưa có" `slate-muted`) + xu + giá + nút cao 34 **luôn "Mua"**
  (thiếu → "Còn thiếu n" nét đứt). Bỏ "Đã có", bỏ trạng thái đã mua hết. Hộp xác nhận × 1 (không chọn số): "Mua {vật} với {n} Văn tiền?" +
  "Mỗi lần mua 1 cái vào túi · đặt ở {sân / gian trong} Nhà của ta. Đang có: n trong túi, m đang đặt." + Đang có / Giá / Còn lại + "Thôi"
  / "Mua · n". Vừa mua: tấm `slate` hình 48 + "Đã mua {vật}" + "Trong túi {k} · về nhà để đặt", ví viền `lacquer` + "−n". Nghèo: dải vàng
  thêm "bán nông sản ≤ 60 / ngày".
- **Túi đồ** (2026-11-15.35) ngăn Đồ trang trí: dòng "Trong túi n · Đang đặt m" 10/500 thay nhãn "Đang đặt".
- Chuỗi: `decor*` mới (xem CHANGELOG), `shopSubtitle` (mới), `shopDecor*`, `shopInBagPlaced`, `shopNotOwned`, `shopTabOutdoor`,
  `shopTabIndoor`, `bagDecorCounts`. Bỏ: `decorSlot*`, `decorPick`, `decorReplace`, `decorRemove`, `decorPlacedHere`, `decorOwned`,
  `decorHint` (cũ), `shopOwned`, `shopAllBought`, `bagPlaced`.
- Ảnh: `screens/TrangTriTuDo-*.png`, `screens/CuaHang-theo-cai-*.png`, `screens/TuiDo-trang-tri.png` (cảnh là hình giữ chỗ).

## Hình minh hoạ — đợt 1: thanh công cụ + nút hành động (HUD) · artboard `HinhMinhHoa-dot1.dc.html`, `HinhMinhHoa-HUD-doc.dc.html` · từ mục 2026-11-16.2

- Mục đích: thay biểu tượng nét bằng hình minh hoạ (phiếu `2026-11-15-hinh-minh-hoa`, V-72). Bố cục, cỡ nút, nhãn, chấm son **giữ nguyên**
  `ThanhCongCu-*` (2026-11-15.35) / `HUD-hanh-dong-*`; chỉ thay hình trong nút.
- **Phong cách** (chốt sau 5 bản — người dùng 2026-11-16): cùng chất ảnh đàn cổ tranh `models/anh/dan-tranh-cheo.png` — đất sét mờ, khối tròn
  mềm, không viền, màu tự nhiên trầm ấm; **chính diện**; hình có người = **Tiểu Mặc** (không emoji, không hình người trừu tượng); đồ dân dã cổ trang
  (không cung đình, không hiện đại). Bản đồ = cuộn bản đồ giấy (giống cuộn truyền tống), không dùng công trình.
- **Hình** (`design/icons/xuat/<mã>.webp`, 160 × 160 alpha, vật ≈ 84 % khung): `ban-do` · `ve-nha` · `bieu-cam` · `tui-do` · `nhiem-vu` (thanh) ·
  `nhay` · `chao` · `ngoi-on` · `tro-chuyen` · `trang-tri` · `doc-sach` (nút). Nhảy / Chào / Ngồi ôn / Đọc sách dùng **`<mã>-nut.webp`** (cắt nửa
  trên, mép dưới mờ) trong nút tròn; bản đầy đủ cho chỗ to (bảng, hướng dẫn).
- **Cỡ hiển thị** (theo `HinhMinhHoa-HUD-doc`): thanh — hình 44 nhô lên 8 khỏi ô (thay vùng 34) · Nhảy (tròn 68 `jade`) hình 60 nhô 10 · Chào /
  Ngồi ôn (tròn 52) hình 50 nhô 6 · Trò chuyện (tròn 48) hình 40 · Trang trí (tròn 52) hình 50 nhô 8 · Đọc sách (viên `jade` 52) hình 46 bên trái chữ,
  nhô 12. Bỏ đĩa `jade` của nút Bản đồ (hình tự nổi). Bóng chung CSS `drop-shadow(0 2px 2px rgba(36,50,58,.25))`.
- **Trạng thái bằng CSS** (không vẽ riêng): mờ = `filter: grayscale(.6)` + `opacity .5`; nhấn = thu 94 %; đang mở / bật = nền ô `jade` 10 % + hình nhô
  thêm 2 px; chấm son giữ.
- Dấu thao tác nhỏ (×, tích, mũi tên…) **giữ nét SVG** (đề xuất phiếu — chưa vẽ so sánh, làm ở đợt 2). Bản đồ vùng: quyết ở đợt 3. Không thêm token
  `hinh-*` (màu nằm trong ảnh).
- Nguồn: Google Gemini (người dùng chạy); câu lệnh từng hình: `design/icons/hinh.json`. Gốc 512: `design/icons/nguon/`.
- Ảnh: `screens/HinhMinhHoa-dot1.png`, `screens/HinhMinhHoa-HUD-doc.png`.

## Hình minh hoạ — đợt 2: nút nổi + HUD trò chơi + biểu cảm · artboard `HinhMinhHoa-dot2.dc.html` · từ mục 2026-11-16.3

- Tiếp đợt 1 (2026-11-16.2), cùng phong cách (đất sét như ảnh đàn cổ tranh, chính diện, Tiểu Mặc). Bố cục các nút / bảng **giữ nguyên** thiết kế
  đang có; chỉ thay biểu tượng nét bằng hình.
- **Nút nổi bám vật + HUD trò chơi** (viên kính sương cao 40, hình **28** bên trái nhãn): `ngoi` (Ngồi) · `ra-san` (Ra sân / Rời bàn) · `xem-bang` ·
  `vao-tiem` · `vao-hoc` · `gieo` · `tuoi` · `thu` · `mo-o` · `ban`. **Chưa có** (giữ biểu tượng nét tới đợt 2b): `noi-chuyen`, `cach-choi`, `van-moi`.
- **Biểu cảm** (bảng `BieuCam-*` ô 64 + bong bóng trên đầu `BieuCam-bong-bong`): ô và bong bóng dùng **`<mã>-mat.webp`** — cắt sát đầu + tay, mặt
  lớn gấp ~1,6 lần bản nửa người (người dùng chọn 2026-11-16); hình **32** trong ô, **34** trong bong bóng tròn 44. Bản đầy đủ `<mã>.webp` cho chỗ
  to (hướng dẫn, xem trước lớn). Có: `vay-tay` · `chap-tay` · `vo-tay` · `cuoi` · `nhay-mung` · `suy-nghi` · `ngoi-nghi`. **Chưa có**: `cui-chao`
  (bản Gemini không cúi, giống Chắp tay — giữ biểu tượng cũ tới đợt 2b).
- Cỡ tệp 160 × 160 WebP alpha, vật ≈ 84 % khung (bản `-mat` ≈ 92 %). Bóng CSS chung như đợt 1. Trạng thái (mờ / nhấn / bật) bằng CSS như đợt 1.
- Dấu thao tác nhỏ (×, tích, mũi tên…): vẫn giữ nét SVG; bảng so sánh vẽ ở đợt 2b.
- Câu lệnh từng hình: `design/icons/hinh.json` (`dot: 2`). Ảnh: `screens/HinhMinhHoa-dot2.png` (phần C = thử cỡ thật).

## Vườn rau kiểu Mole — vòng công cụ quanh luống, lưới hạt, dấu luống, chữ nổi, Túi đồ tab hình, Tạp hoá Làm vườn (HUD) · artboard `VuonMole-{trang-thai,doc,trong-doc,luoi-hat-doc,tui-trong-doc,kho-sau-doc,chin-doc,hoang-doc,chu-noi-doc,ngang,luoi-hat-ngang,may,ghi-chu}.dc.html`, `TuiDo-vuon-{doc,ngang}.dc.html`, `CuaHang-{lam-vuon-doc,phan-bon-xac-nhan-doc}.dc.html` · từ mục 2026-11-16.4

- Mục đích: phiếu `2026-11-15-vuon-mole` (V-73, kế hoạch `docs/tasks/2026-11-15-vuon-mole.md` NV11–13). **Thay** nút nổi Gieo / Tưới / Thu
  và tấm đáy chọn hạt thẻ to của mục Vườn rau (2026-11-15.29); **giữ** kho + bán, hộp mở ô, tấm báo, nhãn "đang lớn", lấp lánh chín.
  Luật R-VUON-2/3/5/6/10–13, R-TUI-1, R-VUON-9 / R-TIEN-4, R-HUD-4.
- **Vòng** (neo theo tâm mặt luống trong cảnh, bám theo camera mỗi khung hình): ô giữa **Tay 58**; 5 ô quanh **48**, bán kính tâm–tâm **64**,
  chiều kim đồng hồ từ 12 giờ cách 72°: Hạt giống · Bình tưới · Bắt sâu · Nhổ cỏ · Phân bón. Sau vòng: vành kính sương 42 % dày 26 + viền trắng
  70 % (không đĩa đặc — thấy cây ở giữa). Luống đang mở vòng: viền vàng sáng `#F7D774` 3 quanh mặt luống + quầng aura 25 %.
  - Ô: tròn, nền kem `#FBF7EE`, viền trắng 2, bóng `0 3px 8px` slate 28 %; hình lấp 86 %; không chữ dưới ô.
  - **Sáng** = làm được ngay · **Mờ** = nền sương 92 %, hình xám 42 %, bóng 14 % (chạm → viên lý do, vòng vẫn mở) · **Nhấn** = 92 % 0,08 s ·
    **Nên làm** = viền `gold` 3 cách 1 + quầng 7 px gold 22 %, tối đa 1 ô — ưu tiên Tay (chín) › Bình tưới (khô) › Bắt sâu › Nhổ cỏ › Hạt giống
    (trống) · **Có số** (Hạt giống = tổng hạt, Phân bón = số bao) = viên `slate` 20 viền trắng 2, 11/800, góc dưới phải lệch −5; 0 → nền
    `slate-muted`, ô mờ.
  - Tên ô: giữ 0,4 s (điện thoại) / rê chuột (máy) → viên tên kính .96 cao 24, 12/700 trên ô (máy: nền `slate` chữ trắng).
  - **Luống hoang**: chỉ ô giữa "Mở ô" 58 (hình cuốc `mo-o`) + viên "Mở ô · xu 50" phía trên → hộp xác nhận mở ô (2026-11-15.29).
  - **Đặt vòng**: bán kính ngoài 90 (luống hoang 33); kẹp trong safe area (dọc cách mép 16, ngang 55); không đè bản đồ nhỏ, ví, thanh công cụ,
    joystick, Nhảy / Chào / Ngồi ôn (cách 8) — đẩy tâm vòng lên tới khi hết đè. Tâm lệch luống quá bán kính ngoài + 14 → **mũi chỉ**: nét đứt
    trắng 3 (6/4) từ mép vòng tới luống + đầu tam giác 10 × 12.
  - Nhịp: mở bung từ tâm 0,15 s (ô trượt ra + 60 → 100 %); chọn ô sáng → nảy 100 → 112 → 100 % 0,12 s rồi thu về tâm 0,12 s. Giảm chuyển
    động: hiện / ẩn ngay. Chạm luống khác → vòng chuyển ngay.
  - HUD giữ nguyên khi vòng mở (thanh công cụ, joystick, cụm nút).
  - Máy tính: nhãn phím 17 (nền trắng viền slate 35 %, 10/800) góc trên trái mỗi ô — 1 Tay, 2–6 quanh; viên `slate` 85 % "1–6 chọn · Esc đóng"
    dưới vòng cách 40; viên nhắc trên trái "Click luống · E mở vòng ở luống gần nhất".
- **Lưới hạt** (chạm Hạt giống sáng): tấm kính .97 bo 16, đệm 8 10 12, bóng `0 8px 24px` slate 28 %; đầu = nút về tròn 28 + "Chọn hạt để gieo"
  13/700 (máy: "1–n chọn · Esc về" bên phải); ô vuông **60** (ngang 56) bo 12 nền kem viền trắng 2, cây chín lấp ô, số góc dưới phải; ≤ 3 cột,
  cách 10; chỉ loại đang có. **Dọc**: trên vòng, mũi 18 × 10 trỏ ô Hạt giống; **ngang**: bên phải vòng cách 40, mũi trỏ trái. Vòng sau lưới mờ 50 %
  (giữ ô Hạt giống). Giữ ô → thẻ chi tiết `slate` bo 12 rộng 176: tên 14/700 · "Lớn trong {thời gian}" · "bán xu n / cái". Chạm ô → gieo, lưới +
  vòng đóng.
- **Dấu luống** (cảnh, ≤ 25 m): đĩa trắng 92 % 22 (ngang 18) bóng nhẹ, hình bên trong — khô (giọt `garden-water`) · sâu · cỏ · bón được (chỉ khi
  vòng có Phân bón sáng) · chín (lấp lánh). Nhiều vấn đề: hàng tối đa 3 cách 2, thứ tự **sâu · cỏ · khô**; chín đứng một mình; xa / đông → chỉ dấu
  đầu. Đất khô: phủ kem 62 % + 3 vết nứt; đất ẩm: sẫm 35 %.
- **Chữ nổi**: 15/800 trắng viền `slate` 2 (dấu "+n {cây}" 18), dòng 2 12/700 kem `#FFF3D6`; bay lên 40 px 1 s, mờ 0,3 s cuối, nối nhau cách
  0,25 s; giảm chuyển động → đứng yên 1 s. Thu: 3 quả trong đĩa trắng 28 bay cung lên rồi vào ô Túi đồ (0,6 s, lệch 0,08 s).
  **Viên lý do** (ô mờ): `slate` 92 % cao 28 bo tròn, 13/700 trắng, trên ô vừa chạm (kẹp trong màn), 1,6 s, không bay.
- **Vòng đóng**, đứng < 1,6 m: nhãn kính "{cây} · còn {thời gian}" (có sẵn); hàng dấu vấn đề nằm trên luống.
- **Túi đồ** (sửa mục Thanh công cụ 2026-11-15.35): bỏ 4 mục cuộn → **5 tab hình** dưới đầu tấm: Hạt giống · Đồ làm vườn · Nông sản · Sách · Trang
  trí (ô tab bo 12 nền slate 5 %, hình 34 + nhãn 10/700 `slate-muted`; tab mở: nền trắng viền `jade` 2, nhô 2, nhãn `jade`). Hạt giống / Nông sản =
  lưới ô vuông 72 (ngang 52) 4 cột (ngang 5), số góc dưới phải; chạm → ô viền `jade` + thẻ chi tiết `slate` dưới lưới. Đồ làm vườn = nhóm "Nông
  cụ" (Tay, Bình tưới, Bắt sâu, Nhổ cỏ, Mở ô — ô vuông + tên 11/700, không số) + nhóm "Vật tư" (Phân bón × n) + chân 12. Vẫn chỉ xem.
- **Tạp hoá**: tab "Hạt giống" → "Làm vườn"; thẻ Phân bón đứng đầu (hình bao phân, "Trong túi: n", "chín nhanh gấp đôi", giá 10); dòng phụ
  "Đồ trang trí Nhà của ta · hạt giống, phân bón cho Vườn rau". Xác nhận như hạt: × 1 · × 5 · × 10, bảng Đang có / Giá × n / Còn lại, "Mua · n".
- **Hình**: Hạt giống = `icons/xuat/gieo.webp`, Bình tưới = `tuoi.webp`, Mở ô = `mo-o.webp` (đợt 2). **Chưa có** (artboard dùng hình giữ chỗ vẽ
  khối): `tay-thu`, `bat-sau`, `nho-co`, `phan-bon`, `dau-kho`, `dau-sau`, `dau-co` — câu lệnh trong `VuonMole-ghi-chu`; phiên code dùng tạm SVG
  tương đương tới khi có hình.
- Chuỗi: `tool*`, `garden{PickSeedTitle,SeedGrown,Float*,Why*}`, `bagTabTools`, `bagToolsSection`, `bagSuppliesSection`, `bagToolsHint`,
  `shopTabGarden`, `shopFertilizer*`, `shopSubtitleGarden`, `walletSpendFertilizer`.
- Ảnh: `screens/VuonMole-*.png`, `screens/TuiDo-vuon-*.png`, `screens/CuaHang-lam-vuon-doc.png`, `screens/CuaHang-phan-bon-xac-nhan-doc.png`
  (cảnh là hình giữ chỗ).

## Cuộn Tĩnh toạ — bảng chọn lưới ô trên cuộn tay (cảnh 3D + HUD) · artboard `Cuon-{1-tran,2-truc-lam,3-moi,4a-cham-o1,4b-cham-o3,5-cham-mo,6-dong-man,7-tang-thu-cac,8-nhin-quanh}-{doc,ngang}.dc.html`, `Cuon-so-do.dc.html` · từ mục 2026-11-16.12

- **Thay** phần cuộn tay + 3 dòng mục của mục 2026-11-14.21 (`NgoiMat-*`) và giấy 0,26 × 0,35 của V-43. Nhịp mở / đứng dậy,
  nhìn quanh, kiểu ngồi án thư / bàn trà / cờ / Đấu chữ giữ 2026-11-14.21. Phiếu `docs/phieu_thiet_ke/2026-11-15-cuon-bang-chon.md`.
- **Tên (Q3, người dùng chọn 2026-11-16)**: nút "Tĩnh toạ" / "Đang tĩnh toạ", tiêu đề cuộn "Tĩnh toạ", ấn son "Tĩnh" (chữ Việt, R-HUD-4).
  Nút giữ hình + cỡ 2026-11-14.10 (tròn 52 kính sương, nhãn 11/700); chấm son = **số bộ đến hạn ôn** (0 → không chấm).
- **Cuộn tay (vật 3D)**: giấy `map-paper` **0,48 × 0,27 m (16 : 9)**, viền bồi `jade` 12 % + gỗ 18 %, ngửa 16° về mắt; hai trục
  `scroll-wood` đứng hai mép trái / phải (dài 0,29 m, rộng 14 px màn), đầu trục `jade` viền `gold` 20. Hai tay áo `robe-sleeve` viền cổ
  tay `jade`, bàn tay `skin` cầm hai trục **ngoài mép giấy** — lúc yên không tay nào đè chữ / ô.
  - Dọc 390 × 844: giấy **352 × 198** px, trái 19, trên 330 (giữa màn). Ngang 844 × 390: **464 × 261**, trái 190, trên 56.
- **Nội dung giấy** (đệm 8):
  - Đầu (cao 36 dọc / 42 ngang): dòng nơi đang ngồi 10,5/700 (11,5) `slate-muted` ("Khởi Nguyên Trấn · Quảng Trường", "Trúc Lâm ·
    Bãi giữa", "Tàng Thư Các · Khu tự học") · "Tĩnh toạ" Lora 700 16 (18) `slate` · ấn son "Tĩnh" (`lacquer`, chữ trắng 700 11, bo 3)
    · **"Đứng dậy"** góc trên phải: viên viền mực 45 % 1,5, biểu tượng 14 + 12/700, hiện cao 32 (36), **vùng chạm 48 × 48** tràn ra
    trên mép giấy (token `size.scroll-stand-hit`).
  - Vạch chấm vàng (như 2026-11-14.21).
  - **Một hàng 4 ô** (dọc và ngang như nhau), cách nhau 8, ô kiểu **triện gỗ khảm**: **78 × 98** dọc / **104 × 128** ngang (token
    `size.scroll-tile`), nền giấy đậm 6 %, viền gỗ `scroll-wood` 30 % 1,5 + viền trong mực 12 %, bo 6. Trong ô: hình nét mực 40 (52)
    trên · tên 12,5/700 (14) · dòng phụ 10,5 (11,5) `slate-muted`, căn giữa, tên ≤ 2 dòng, dòng phụ 1 dòng cắt "…".
    1. **Đọc sách** — bìa mini màu cuốn (số cấp "1"), dòng phụ "HSK 1 · Nhập môn" (`scrollBookSub`). Mở sổ ở trang đã nhớ (R-SACH-2/3).
       Chưa mượn → mờ, "Mượn ở Tàng Thư Các".
    2. **Bộ đã học** — bó thẻ tre buộc dây son, dòng phụ "5 / 50 bộ". Chưa học → mờ, "Chưa học bộ nào".
    3. **Nhiệm vụ hôm nay** — bảng gỗ treo, chấm son `count-badge` (số việc còn lại, 0 → không chấm) góc trên phải ô, dòng phụ
       "Còn 1 việc" / "Đã xong hôm nay". Mở bảng nhiệm vụ (R-NV-3, có "Ôn ngay").
    4. **Sắp có** — viền nét đứt mực 30 %, chỉ chữ "Sắp có" `slate-muted`, không chạm, không nút trợ năng.
  - **Chưa học bộ nào**: dòng gợi ý dưới hàng ô, 11 (12) `jade`, vạch trái 3 `jade`, nền `jade` 8 %, **luôn đủ câu** (xuống dòng; chật
    thì nhỏ dần tới 10, không cắt): "Chưa học bộ nào. Sang Trúc Lâm, gặp Trúc Lão ở bãi hạc đáp để học bộ đầu tiên."
- **Trạng thái ô**:
  - Thường: như trên. **Mờ**: viền nét đứt, hình + tên 45 %, dòng phụ = lý do `slate-muted`.
  - **Nhấn**: viền `jade` 2 + quầng `gold` 18, co 97 %; **ngón trỏ tay gần ô** (ô 1–2 tay trái, ô 3–4 tay phải) thả trục chạm ô 0,15 s
    rồi màn mở; tay kia giữ trục.
  - **Chạm ô mờ (đề xuất)**: không mở, không vệt vàng, tay không rời trục — ô lắc ngang ±3 px hai nhịp 0,24 s + rung máy 10 ms (nếu
    có), dòng lý do đậm lên `slate` 0,6 s rồi về.
  - **Vừa cập nhật** (đóng màn về): ô đổi chữ + viền `gold` 2 + dấu ✓ nhỏ, nhấp 1 lần 0,6 s (vd. Nhiệm vụ → "Đã xong hôm nay", chấm son mất).
- **Chuyển màn**: chạm ô → màn Flutter trượt lên đè 0,25 s, cuộn giữ mở phía sau; đóng → cuộn hiện lại ngay (không chạy lại nhịp 1 s).
- **Bồ đoàn khu tự học tầng 2 Tàng Thư Các**: như trên, nền nội thất, dòng nơi "Tàng Thư Các · Khu tự học" (R-VA-4).
- **Nhìn quanh** lệch 60° phải: cuộn + hai tay trôi sang trái (dọc −250 px, ngang −420 px), ra một phần ngoài mép — chữ không co.
- **Màn nhỏ nhất** 360 × 640 / 640 × 360 (× 0,92 / × 0,91, mép xa − 9 %): ô ≈ **71 × 90** dọc / **93 × 116** ngang (≥ 70 × 90 ✓); tên
  ô ≈ 11,5 / 12,7 px, dòng phụ ≈ 9,6 / 10,5 px; "Đứng dậy" vùng chạm ≈ 44 px ✓. Bảng số đo đủ ở `Cuon-so-do`.
- Trợ năng: mỗi ô dùng được / mờ một nút ẩn `scrollTileLabel` ("Đọc sách, HSK 1 · Nhập môn"; mờ thêm ", chưa dùng được"); ô Sắp có
  không đọc. Ấn son đọc "Tĩnh".
- Chuỗi: `actionSit*` (đổi "Ngồi ôn" → "Tĩnh toạ"), `reviewScroll` "Tĩnh toạ", `reviewScrollSeal` "Tĩnh", `viewLearned` "Bộ đã học",
  `viewLearnedSub`, `viewLearnedNone`, `readBook`, `hintGoForest` (câu mới), `standUp`; mới `scroll*`. Thôi dùng trên cuộn:
  `reviewDue*`, `learnNew*`, `learnAtForest`, `learnAllDone*`.
- Luật: `R-ON-8`, `R-DIEU-7`, `R-VA-4`, `R-SACH-2`, `R-SACH-3`, `R-NV-3`, `R-HANH-8`, `R-HUD-4`; đề xuất mới ở CHANGELOG 2026-11-16.12.
- Ảnh: chưa có ảnh. Nền giữ chỗ: ảnh Canvas 3D quảng trường + bãi hạc Trúc Lâm (còn nhân vật đứng — chưa có `?dang=ngoi-mat`),
  nội thất Tàng Thư Các vẽ tay.

## Trúc Lâm — Lưu Thương Lệnh, Hái măng, Đàn cầm (HUD) + ngăn Lâm sản Túi đồ · artboard `LuuThuong-*` (15), `HaiMang-*` (8), `BanMang-*` (6), `TuiDo-lam-san-*` (4), `DanCam-*` (10), `CachChoi-doc-{luu-thuong,hai-mang,dan-cam}.dc.html`, `TrucLam-nut-trang-thai.dc.html`, `TrucLam-ghi-chu.dc.html` · từ mục 2026-11-16.13

- Phiếu `docs/phieu_thiet_ke/2026-11-15-truc-lam-mini-game.md`, kế hoạch `docs/tasks/2026-11-15-truc-lam-mini-game.md`. Luật `R-LUU-1…5`,
  `R-MANG-1…5`, `R-CAM-1…4`, `R-TIEN-3/5`, `R-TUI-1`, `R-THANH-1`, `R-NPC-2`, `R-HUD-4`. Mỗi màn chính: dọc 390 × 844, ngang 844 × 390, máy tính
  1280 × 800 (phím tắt dạng phím chữ nổi, ô trò chuyện góc trái dưới, không joystick).
- **Đang chơi** (ngồi tiệc, ngồi đàn, bảng bán): ẩn thanh công cụ, joystick, cụm nút, bản đồ nhỏ, ví (R-THANH-1). Thẻ măng chữ: ẩn joystick +
  cụm nút, giữ bản đồ nhỏ + ví + thanh. Hái măng (đi lại): HUD thường đủ.

### Lưu Thương Lệnh
- **Vào**: thoại Thi Ông (khung thoại có sẵn) "Dự tiệc Lưu Thương" · "Cách chơi" · "Thôi"; chưa đủ 3 bộ → lời Thi Ông + "Vâng" (`LuuThuong-doc-vao`,
  `-doc-chua-du`). Gợi ý: đang ngồi nghỉ ở đệm Khúc Thuỷ → nút nổi "Dự tiệc" (đĩa chén) trên đầu Thi Ông.
- **Khung chung** — dọc: "Rời tiệc" (viên 44, như Rời bàn) trái + viên "Lượt n / 8" phải, trên 55; hàng **4 thẻ điểm** trên 109 (mỗi thẻ cao 56:
  chân dung 28 + điểm Lora 20 `jade` hàng trên, tên 11/700 hàng dưới; tới lượt viền `jade` 2; vừa ghi điểm quầng `gold` + nhãn "+1"). Ngang:
  Rời tiệc trái 59 trên 12, thẻ điểm cột trái rộng 150 (cao 48: chân dung 30 · tên 11,5/700 · điểm Lora 20), tiến độ phải trên 12. Máy: Rời tiệc +
  phím Esc trái 24, tiến độ giữa trên 24, thẻ điểm cột trái 190.
- **Chấm tiến độ** 8: lượt mình 12, văn nhân 8; đúng `jade` / sai `lacquer` (văn nhân 55 %); chưa tới `slate` 18 %; lượt đang tới trắng viền vàng.
- **Chén đang trôi**: viên lượt (đĩa chén 26 + "Chén lệnh đang trôi" + 3 chấm nhấp nháy) giữa dưới, không che mương; chén lệnh có quầng vàng (vật 3D).
- **Thẻ câu ghép chữ** (giấy hoa tiên `map-paper` chuyển sáng, bo 16, viền gỗ 22 %, lá trúc mờ 14 % góc phải; dọc trái / phải 12 dưới 46;
  ngang cột phải 352 trên 64; máy phải 48 trên 150 rộng 470):
  - đầu "Ghép bộ thủ thành chữ" 14/700 (biểu tượng bút);
  - **khung ghép** vuông 124 (ngang 104, máy 140), nền #FBF6EA, viền gỗ 30 % + chỉ vàng trong, lưới chữ 米 son mờ. Phần còn lại in đúng chỗ:
    trái – phải nén ngang 62 % đặt 56 % bên phải; trên – dưới nén dọc 72 % đặt 64 % dưới; bao: phần trong 40 % giữa. **Ô bộ thủ trống** = khung nét
    đứt `jade` 2, nền `jade` 7 % (bao: khung ∩ mở đáy). Bên phải: "Nghĩa · âm" 11/700 · nghĩa 22/700 · pinyin Lora 15 `jade` · "Chọn bộ thủ còn thiếu" 12;
  - **thời gian**: vạch 4 (`slate` 10 %), phần còn `jade` 50 % ngắn dần + "n giây" 11/700 `slate-muted`; ≤ 5 giây: `jade` đặc, số `slate`. Không đỏ;
  - **4 ô bộ thủ** thẻ trúc (`bamboo-slip`, bo 10, cao `size.radical-tile` 74 / 62 / 84): bộ thủ 40 % chiều cao + âm Hán Việt 12/700; chạm là chọn;
    máy: phím 1–4 góc trên trái ô.
- **Đúng**: khung hiện chữ đầy đủ `jade` 78 %, bên phải "Chữ đầy đủ" · "河 hà" · "hé — sông"; ô đúng nền `answer-right-bg`-đặc #E3EBE4 viền `jade` + ✓,
  ô khác mờ 50 %; viên "Đúng rồi! +1 điểm" (viên báo Đấu chữ) trên thẻ. **Sai / hết giờ**: ô chọn viền `lacquer` + ×, ô đúng ✓, chữ đầy đủ;
  viên **"Uống phạt một chén!"** nền vàng nhạt viền `gold`, chữ `slate`, hình chén son viền vàng (vui, không trách).
- **Lượt văn nhân**: viên "Tú Tài đang nghĩ" (chân dung 26 + 3 chấm); bong bóng "…" trên đầu NPC; thẻ câu thu nhỏ (khung 104, ô 62, cách mép 28),
  mờ 72 %, đầu "Câu của Tú Tài" + "chạm không có gì"; chọn xong: huy hiệu chân dung 22 trên ô NPC chọn + viên "Tú Tài đúng · +1".
- **Kết quả ván** (Thẻ kết quả ván mở rộng): chân dung Thi Ông 56 + tên nhô trên; "Hạng nhất" 24/700 `jade` (+ ấn son **"Thi khôi"** khi hạng nhất một
  mình) + "n điểm"; **bảng xếp hạng 4 dòng** cao 38 (hạng Lora 15 · chân dung 26 · tên 14/700 · điểm Lora 17; dòng mình nền `jade` 10 % viền 1,5;
  bằng điểm cùng hạng); lời Thi Ông 15; thưởng xu 20 + "+8 Văn tiền" hoặc "Hôm nay trò chơi đã đủ thưởng" xám; "Ván mới" (`jade`) · "Rời tiệc".
  Trạng thái: hạng nhất · đồng hạng nhất (+5) · hạng tư (+3) · đủ trần (`LuuThuong-ket-qua-trang-thai`).

### Hái măng · bán măng · Lâm sản
- **Nút "Hái"** (Nút nổi luống): viên `jade` 46, đĩa giấy 34 vẽ búp măng, "Hái" 15/700, mũi nhọn xuống măng gần nhất (< 1,5 m). Măng to: viền `gold` 2 +
  quầng vàng + nhãn "Măng to" (nền `gold`, chữ `slate` 11/800) trên nút. Máy: phím E trong nút + dải "E hái măng gần nhất · WASD đi".
- **Nhãn bay** "+1 Măng" / "+1 Măng to": viên kính 32, búp măng 22 + chữ 14/800 `jade` (măng to viền vàng); bay lên 40 px 0,9 s rồi mờ; không xu.
- **Chip lứa măng** (chỉ ở Trúc Lâm, dưới bản đồ nhỏ: dọc trái 16 trên 169 · ngang trái 59 trên 112 · máy trái 24 trên 156): viên kính 34, chữ 12,5/700:
  "Măng hôm nay · đã hái n / m" · "Lứa chiều nhú sau mưa · 15:00" · "Đang mưa phùn — măng sắp nhú" · "Đã hái hết · Mai măng lại nhú".
- **Thẻ măng chữ**: tấm kính .96 bo 16 (dọc trái / phải 24 dưới 116; ngang giữa rộng 320), cảnh tối 12 %: vỏ măng 104 × 120 (bộ thủ khắc 44 nâu
  #6E4A22, bóng khắc) + "Măng chữ · măng to" 11 · "Bộ này nghĩa là gì?" 19/700 · "Đúng được gấp đôi" 12; 3 phương án cao 58 (ngang 50) — nghĩa
  16/700 + âm 13. Đúng: "Đúng! ×2 — được 2 Măng to" `jade`; sai: "Chưa đúng — 木 mộc · cây. Vẫn được 1 Măng to"; vạch mảnh tự đóng 1,5 s.
- **Bán cho Trúc Ông**: thoại "Bán măng" · "Cách hái măng" · "Thôi". Tấm đáy cao 400 (ngang cột phải 340, máy phải 24 rộng 380): chân dung 40 +
  "Bán măng cho Trúc Ông" 16/700 + dòng phụ + nút Đóng 36; dòng 60 (ô hình 44 `map-paper` · "Măng × 5" 15/700 · xu 14 "3 / cái" · nút "Bán" viền
  `jade` cao 40); chân nút lớn `jade` 52 "Bán hết · +23 ◎". **Đề xuất**: bán hết → bảng giữ mở, dòng mờ "Đã bán", nút xám "Đã bán hết"; ví hiện lại
  góc trên phải 2 s với nhãn `jade` "+23 · Bán măng" + xu bay. Túi trống → lời Trúc Ông + "Vâng". Máy: Enter bán hết, Esc đóng.
- **Túi đồ — tab "Lâm sản"** (thứ 4, sau Nông sản; 6 tab): hình búp măng 34; lưới ô 72 (ngang 52, máy 64) như Nông sản: Măng × n, Măng to × n; chạm
  → thẻ chi tiết `slate` "Măng to × 1 · Hái ở Trúc Lâm · bán cho Trúc Ông 8 Văn / cái". Trống: khung nét đứt "Chưa có lâm sản" + "Hái măng ở rừng
  Trúc Lâm". Chân "Chỉ xem — bán măng ở Trúc Ông (Trúc Lư)". 6 tab chữ 10/700 (ngang / máy 9,5).

### Đàn cầm
- **Ngồi đàn**: nút nổi viên `jade` 46 "Ngồi đàn" (biểu tượng đàn). **Tấm chọn** (kính .95, dưới 46): "Đàn cầm" 18/700 + "Tảng đá đàn · Trúc Lâm"; 3
  dòng 58 (đĩa 36 + tên 15/700 + phụ 12): "Đàn tự do" (nổi bật `jade`) · "Theo bài" · "Đứng dậy"; máy phím 1 / 2 / Esc.
- **Chọn bài**: ‹ + "Theo bài" + "mỗi bài thưởng 1 lần / ngày"; dòng 60: số Lora trong đĩa 30 · tên 15/700 · "Tốt nhất: Thanh nhã" (viên vàng nhạt) hoặc
  "Chưa đàn hôm nay" · "✓ Đã thưởng hôm nay" `jade` · độ dài 12/700.
- **Đàn tự do — bàn dây** (`qin-lacquer`, bo 18, viền #120C09, 7 chấm huy vàng bên trái): 2 hàng "Bổng" / "Trầm" × 5 phím (cao `size.qin-key` 92 /
  64 / 86, bo 10, nền trắng 8 %, dây tơ dọc giữa phím); tên dây "Cung · Thương · Giốc · Chuỷ · Vũ" 12/700 dưới. Gảy: dây lượn sóng sáng + quầng vàng → jade
  0,3 s. Dọc: bàn dây dưới 42 cách mép 8 (≈ 1/3 màn), "Đàn tự do" + "Theo bài" ngay trên bàn, "Đứng dậy" trên phải; ngang: bàn dây đáy trong safe,
  hàng nút trên; máy: bàn 760 giữa đáy, phím 1–5 (trầm) + Q W E R T (bổng) trên phím, Esc đứng dậy.
- **Theo bài**: cảnh tối 30–35 %; 5 làn (nền `slate` 32 %, dây tơ giữa), **vạch gảy** vàng 3 + 5 vòng đích 44; nốt = đĩa giấy 30 viền `jade` 3; trúng →
  loé vàng 52; "Hay" viên `gold` chữ `slate` 14/800 · "Được" viên `jade` chữ trắng, trên vạch 0,5 s; trượt: nốt mờ, không chữ. Trên: tạm dừng 44 · viên
  tên bài + "Hay n · Được n" + thanh tiến độ 3 · "Đứng dậy" (dọc: nút tròn 44). Dọc làn 310 × 600; ngang 300 × 240 giữa; máy 400 × 560, **phím 1–5**.
- **Kết quả bài**: đĩa đàn 56 `jade` + tên bài nhô trên; "Tri âm" 26/700 `jade` + "92 %" Lora; 3 ô đếm Hay (vàng nhạt) · Được (`jade` 10 %) · Trượt (xám);
  thưởng "+5 Văn tiền" hoặc "Bài này hôm nay đã thưởng"; "Đàn lại" `jade` · "Chọn bài khác" · nút đứng dậy 48.

### Cách chơi (3 bảng, khung 2026-11-13.31)
- Đầu "Trúc Lâm · Cách chơi" + tên trò Lora 24 `jade` (**không chữ Hán**), hình minh hoạ giấy, 4 mục đánh số, ô mẹo Thi Ông / Trúc Ông / "Mẹo" (Đàn cầm).
  Nút "Cách chơi" (viên kính) ở đá "Khúc Thuỷ Đài" và đá đàn; Hái măng chỉ qua thoại Trúc Ông "Cách hái măng" (đề xuất — không thêm biển gỗ).
- Chuỗi: `luu*`, `mang*`, `cam*`, `npc{ThiOng,TuTai,TaiNu,TrucOng}`, `trucOng*`, `bagTabForest`, `bagForest*`, `rewardCoins`, `guideTrucLam`, `guideHelp`.
- Ảnh: chưa có ảnh. Nền giữ chỗ: Canvas 3D `Canh-truc-lam-b4-luu-thuong` / `-b4-mang-mua`; Trúc Lư + tảng đá đàn tạm dùng ảnh bãi hạc; chân dung 4 NPC
  vẽ giữ chỗ (chưa có model).

## Dắt vật nuôi đi dạo — nút trên thẻ con, chỉ báo đang dắt, về chuồng (HUD Nông trại) · artboard `DatDiDao-{trang-thai,the-doc,the-doi-doc,dang-dat-doc,dang-dat-the-doc,dang-dat-mo-doc,doi-con-doc,ve-chuong-doc,dang-dat-ngang,dang-dat-mo-ngang,may,may-dang-dat}.dc.html` · từ mục 2026-11-22.14

- Mục đích: phiếu `2026-11-22-dat-di-dao` (V-196). Dắt một con vật nuôi (gà, vịt, ngỗng, thỏ, bò con) đi theo nhân vật trong map Nông trại.
  Luật R-NONG-15 (thẻ con), R-NONG-18 (ngày ra / đêm về), R-NONG-19 (chạm = vuốt ve), R-HUD-4, R-DIEU-9 (ô phím).
- **Thẻ con giữ nguyên** (`.ao-tip`: tên, vạch, dòng thời gian, No / Đói, Ăn). Thêm **một hàng nút** ở đáy thẻ, cách 4: viên cao 32, bo tròn, rộng
  tối thiểu 132, đệm 0 14 0 11, biểu tượng **dấu chân** 16 + chữ 13/700.
  - **Dắt đi dạo** (con chưa dắt) · **Dắt con này** (đang dắt con khác — thay con cũ): nền `jade`, chữ trắng, bóng trong `inset 0 -2px 0` đen 18 %.
  - **Thả về** (thẻ của chính con đang dắt): nền trắng, viền `jade` 1,5, chữ + biểu tượng nhà `jade`.
  - Nút là phần **duy nhất** của thẻ nhận chạm (`pointer-events` riêng); chạm con vật vẫn là vuốt ve (R-NONG-19). Con đói vẫn dắt được.
  - Không có nút: cá (thẻ cá trong bảng ao giữ nguyên); ban đêm (con ở chuồng).
- **Máy tính**: thẻ hiện khi lướt con, **ở lại 0,6 s** sau khi chuột rời con và trong lúc chuột ở trên thẻ (để bấm kịp). Phím **T** (mới — thêm
  vào `phimNut.ts`): thẻ đang hiện → làm đúng nút trên thẻ; không thẻ mà đang dắt → Thả về. Ô phím nhỏ chung góc trên trái nút (trái −7, trên −8).
- **Chỉ báo đang dắt**: nút tròn **cùng kiểu cột phải** (trắng, cỡ như Cửa hàng / Kho — dọc 50, ngang 46, máy 54) đứng **trên Cửa hàng**, ảnh con
  + huy hiệu dấu chân (đĩa `jade` 22 viền trắng 2, góc dưới phải) + quầng `jade` 22 % 4 px; nhãn viên thuốc = **tên con**. Cột đẩy lên khi có; không
  đè bản đồ nhỏ, ví. Máy tính: ô phím T. **Không** dùng dải chữ đỉnh màn.
  - Chạm → camera quay về con + **bóng** kính sương bên trái nút (mũi 9 × 16 trỏ nút): "dấu chân · Đang dắt **{Tên}**" 12/600 + tên 14/800, dưới là
    nút **Thả về** cao 34 (kiểu trắng viền `jade`). Chạm ngoài / chạm lại → đóng. Thả về → con đi về bãi / chuồng, chỉ báo thu nhỏ rồi biến 0,2 s.
- **Trong cảnh** (code vẽ): **không có dây** (người dùng 2026-11-22). Con tự đi theo sau nhân vật 1,2–2 m, dừng khi nhân vật dừng; trên đầu con
  một đĩa trắng 24 có dấu chân `jade` 15 để biết con đang theo mình.
- **Tự thôi dắt**: chạng vạng 17:30 (R-NONG-18) hoặc rời map Nông trại → con chào rồi về chuồng; **chữ nổi** trên con "{Tên} về chuồng rồi" (15/800
  trắng viền `slate`, 1,6 s); rời map → chữ nổi trên đầu nhân vật. Chỉ báo mờ dần. Kiểu tấm báo chung sẽ theo phiếu V-201 khi chốt.
- Chỉ dắt một con một lúc.
- Chuỗi: `petWalk`, `petWalkRelease`, `petWalkSwap`, `petWalking`, `petWalkHome`.
- Ảnh: `screens/DatDiDao-*.png` (dọc / ngang: cảnh giữ chỗ dựng bằng hình đã chốt; máy tính: ảnh chụp game thật `VatNuoi1-vuot-ve*.png`).

## Lớp học HSK — chọn cấp / đăng ký, lộ trình, buổi học, bài kiểm tra, chứng chỉ (bảng giữa màn) · artboard `LopHoc-{chon-cap-doc,chon-cap-ngang,chon-cap-khoa-doc,chon-cap-bien-soan-doc,xac-nhan-thi-vuot-doc,lo-trinh-doc,lo-trinh-ngang,lo-trinh-xong-doc,lo-trinh-may,buoi-dau-doc,buoi-dau-ngang,buoi-xong-doc,buoi-xong-ngang,kiem-tra-doc,kiem-tra-ngang,kiem-tra-may,kiem-tra-nop-doc,kiem-tra-dung-doc,ket-qua-dat-doc,ket-qua-dat-ngang,ket-qua-chua-dat-doc,chung-chi-doc,chung-chi-ngang,tui-do-doc,treo-nha-doc}.dc.html` · từ mục 2026-11-22.19

- Mục đích: phiếu `2026-11-22-lop-hoc-hsk` (kế hoạch `docs/tasks/2026-11-22-lop-hoc-hsk.md` phần C, V-231). Khoá học HSK theo cấp với thầy Mặc Ông ở lớp
  trên núi. Luật: R-LOP-* (sổ LOP — phần A), R-HUD-5 (khung bảng chung), R-HUD-4 (chữ trang trí tiếng Việt), R-TU-2 (dạng câu), R-HANH-3 / R-AM-5 / R-TU-3
  (màn bài từ), R-TIEN-2 (+10 buổi mới, +50 đạt), R-DIEU-9 (ô phím).
- Mở khi: chọn lựa chọn của Mặc Ông ("Đăng ký khoá học" → trang cấp đang chọn; "Học buổi tiếp" → thẳng màn bài từ; "Làm bài kiểm tra" / "Thi vượt cấp" →
  hộp xác nhận rồi bài kiểm tra). Đóng: nút đóng son / Esc → về cảnh (giữa bài kiểm tra → hộp "Dừng bài kiểm tra?").
- **Khung** = sổ "Giấy + son" của Sổ từ / túi đồ (`bag.css` + `tuVat.css` `.st-dai` + `soTu.css`), cỡ gốc khung bảng chung **792 × 632** (ngang, máy tính)
  / **464 × 826** (dọc), co `--k` (điện thoại ngang 459 × 366 cách đỉnh 12; dọc 366 × 652 giữa vùng an toàn; máy 1280 × 720 → 1 : 1). Viền gỗ đệm 20 bo 28,
  giấy bo 17; ngang hai trang (gáy giữa), dọc một trang. Dải son đầu (cao 44, chữ 21–24/800 trắng). Nút đóng tròn son 48 góc trên phải (ô phím **Esc**).
- **Cột tab HSK 1…6** mép phải (kiểu tab Sổ từ: ngang 79, dọc 72; chọn = nền son nhô trái): dòng 1 "HSK n" 13/800, dòng 2 nhãn phụ 10,5/700
  `Chưa học` · `Đang học` · `Đã đạt` (dấu son tròn 22 ✓ góc trên phải) · `Khoá` (ổ khoá 12) · `Đang soạn` (cả tab mờ .6). Viền trái tab HSK 1 ngọc, HSK 2 son
  (như Sổ từ). Tab = chọn cấp. Màn buổi học / kiểm tra / kết quả: **không cột tab** (sổ rộng hết khung).
- **Mặc Ông**: ảnh tròn (cắt từ `concept/lop-hoc/trong-lop.png`) viền gỗ 4 + bóng lời giấy `#F3E9D8` viền `#D6BC9C` bo 14, tên "Mặc Ông" 12/800 son đậm, lời 14–15/600.
- **(1) Chọn cấp / đăng ký** (`chon-cap-*`, `xac-nhan-thi-vuot-doc`): bóng lời thầy → chip cấp + "Khoá HSK n · Sơ cấp" 20–22/800 → 4 dòng `.ch-row` cao 34
  (25 buổi · số từ · kiểm tra 30 câu đạt 24 · không giới hạn buổi) → nhãn nét đứt "Đạt kiểm tra cuối cấp được" → 3 ô thưởng ô giấy (chứng chỉ mini · xu +50 ·
  ổ mở "Mở HSK n+1"). Đáy: **cấp mở** = "Đăng ký khoá học" son 54 + "Thi vượt cấp" giấy 48 + dòng phụ; **cấp khoá** = "Thi vượt cấp HSK n" son 54 + "Đăng ký khoá
  học" nét đứt (ổ khoá) + "Đăng ký mở khi có Chứng chỉ HSK n−1."; **Đang biên soạn** = chồng cuộn + "HSK n · Đang biên soạn" 24/800 + lời thầy, không nút.
  Ngang: trang trái lời + thông tin, trang phải thưởng + nút. Hộp xác nhận thi vượt cấp = hộp `.ch-confirm` (giấy viền gỗ 4, phủ tối .32): ảnh thầy 56 + tiêu
  đề + bảng Số câu 30 · Cần đạt 24 câu · Đạt: Chứng chỉ + 50 · Chưa đạt: thi lại từ ngày mai; nút "Để sau" / "Bắt đầu thi".
- **(2) Lộ trình** (`lo-trinh-*`): đầu = ô giấy tiến độ (chip, "n/25 buổi", "· từ đã học / tổng", % ngọc đậm, vạch ngọc 10). Lưới 25 ô buổi (dọc 5 × 5 ô 60 × 66;
  ngang trang trái 1–12, trang phải 13–25, ô 66 × 70): số 30 % cao ô /800 + chủ đề 9,5–10,5/700. **Đã học** = ô giấy + dấu ngọc tròn 20 ✓; **buổi kế** =
  nền `#FFF1EA` viền son 2 + quầng son 22 % + nhãn "Học tiếp"; **chưa mở** = `#E6DCCD` chữ mờ + ổ khoá 11 (học lần lượt; không giới hạn buổi / ngày).
  Ô **Bài kiểm tra cuối cấp** cuối lưới: khoá = nét đứt + "30 câu · mở khi học xong 25 buổi"; mở = viền son + nhãn "Đã mở". Thẻ **Buổi kế** (nền `#FFF7F1`
  viền `#F2B6A4`): "BUỔI KẾ · Buổi n · <chủ đề> · k từ", hàng chip từ (Hán + pinyin — nội dung học), nút son "Học buổi n" (máy tính: ô phím **Enter**).
  Học xong 25 buổi (`lo-trinh-xong-doc`): ô kiểm tra mở + lời thầy + nút "Làm bài kiểm tra". Ngang có nút giấy "Thi vượt cấp" cuối trang phải.
- **(3) Buổi học** (`buoi-*`): **thân = trang từ Sổ từ** (`.st-tp-*`: hình, chữ 64–72, pinyin 30/800 + loa 50, nghĩa, câu ví dụ + loa, "Nói theo" son) — màn bài từ
  Flutter hiện dùng tạm khung "Thẻ học bộ thủ" → **chuyển sang sổ này** (người dùng duyệt 2026-11-22). Đầu buổi: dải "Buổi n / 25", hàng "‹ Lộ trình"
  (viên `rgba(91,59,38,.08)` 34) + chip cấp + chấm trang (chấm đang = son 18 × 8), dòng chủ đề 18/800 + "Từ i / k"; tai lật ‹ › hai mép (kiểu Sổ từ). Cuối buổi
  (sau câu nhanh): lời thầy → ấn son "Xong" 58 nghiêng −10 + "HOÀN THÀNH" + "Buổi n · <chủ đề>" → dòng "Câu nhanh: đúng a/b câu" → "k từ mới vào Sổ từ" + chip
  từ → ô "+10 Văn tiền · buổi mới" (chỉ lần đầu) → dòng + vạch tiến độ → nút son "Học tiếp: Buổi n+1 · <chủ đề>" + nút giấy "Về lộ trình".
- **(4) Bài kiểm tra** (`kiem-tra-*`): đầu = ô giấy "Câu i / 30" 18/800 + "đã làm k câu · cần đạt 24" + vạch 30 đoạn (đã làm ngọc, câu đang son). Thẻ câu giấy
  `#FFFBF2` (đề 15/800 muted + chữ Hán 78–96 hoặc nghĩa 30/800 với dạng d). 4 phương án cao 58 bo 12 (vòng chữ A–D 30; chọn = viền son + nền `#FFF1EA`, **không báo
  đúng / sai giữa bài** — điểm hiện khi nộp). Dòng "Chọn xong bấm Câu sau. Điểm hiện khi nộp bài." + "‹ Câu trước" (giấy) / "Câu sau ›" (son); câu 30 = "Nộp bài"
  → hộp "Nộp bài kiểm tra?" (Đã làm x/30 · Cần đạt) "Xem lại" / "Nộp bài". Đóng giữa bài → hộp "Dừng bài kiểm tra?" "Làm tiếp" / "Dừng lại" (không tính lượt).
  Máy tính: ô phím **1–4** trên phương án, **‹** câu trước, **Enter** câu sau / nộp, **Esc** đóng.
- **(5) Kết quả** (`ket-qua-*`): ô điểm giấy "SỐ CÂU ĐÚNG" + "26 / 30" 64/800 (đạt: ngọc đậm) + "cần 24 câu để đạt" + **ấn son "Đạt"** 74 nghiêng −12; chưa đạt =
  dấu viền xám "CHƯA ĐẠT". Đạt: lời thầy, 3 ô thưởng (chứng chỉ đã cất · +50 vào ví · Mở HSK 2), nút "Xem chứng chỉ" son + "Về lớp". Chưa đạt: dòng đồng hồ "Còn
  thiếu k câu. Thi lại từ **ngày mai (dd/mm)**." + lời thầy + "Từ làm sai (n)" chip Hán + pinyin + nút "Về lộ trình".
- **(6) Chứng chỉ** (`chung-chi-*`): tab cấp **đã đạt** mở trang chứng chỉ. Giấy chứng nhận nền kem loang `#FFFCF2 → #F6EAD0`, viền gỗ 3 + chỉ son + chỉ vàng
  (inset), 4 góc hoa văn son / vàng; chữ: "HỌC ĐƯỜNG KHỞI NGUYÊN TRẤN" 13/700 giãn .22em · "Giấy Chứng Nhận" Lora 34/700 son đậm · vạch vàng + thoi son ·
  "Chứng nhận học trò" · **tên nhân vật người chơi** (biến `{name}`, mẫu vẽ "Đệ tử") Lora nghiêng 36 · "đã hoàn thành khoá học và đạt kiểm tra cuối cấp" · "HSK 1 · Sơ cấp" 30/800 ngọc đậm · "152 từ vựng ·
  25 buổi · điểm kiểm tra 26 / 30" · chân: ngày trái, "Thầy dạy / Mặc Ông" (Lora nghiêng) + **ấn son vuông 58 "MẶC / ÔNG" chữ Việt** (R-HUD-4). Dọc: giấy
  318 × 500 + dòng "Xem lại ở tab HSK n của lớp · Túi đồ (tab Sách) · treo vách ở Nhà của ta." + "Đăng ký HSK 2" son + "Xem lại lộ trình HSK 1";
  ngang: giấy trái, lời thầy + nút phải. Tên lớp trên giấy: **"Học Đường"** (đã chốt phần B) — dòng đầu "HỌC ĐƯỜNG KHỞI NGUYÊN TRẤN".
- **Xem lại chứng chỉ ở ba nơi** (người dùng 2026-11-22): (a) tab cấp đã đạt trong bảng lớp học (trên); (b) **Túi đồ · tab Sách** (`tui-do-doc`): mỗi
  chứng chỉ một ô (chứng chỉ mini 70 + chip cấp góc trên trái), chạm → dòng chi tiết "Chứng chỉ HSK n · 26/30 · ngày" + nút son "Xem" 30 → mở giấy chứng nhận
  (cùng giấy trên, nút đóng). Tab Sách trống → "Chưa có chứng chỉ — đạt kiểm tra ở Học Đường sẽ cất ở đây"; (c) **treo vách ở gian trong Nhà của ta**
  (`treo-nha-doc`, dùng lại chế độ trang trí gian trong + dải "Đồ trong nhà"): đạt kiểm tra → thẻ "Chứng chỉ HSK n × 1" tự có trong dải (không mua);
  chọn → khung gỗ treo dây trên vách (giấy thu nhỏ: tên lớp, "Giấy Chứng Nhận", tên người học, cấp, ấn son), viền chọn nét đứt ngọc + hàng nút Dời / Cất /
  Đặt; cấp chưa đạt = thẻ mờ "Chưa đạt". Chỗ treo = vách (đồ treo tường) — cách đặt lên vách là việc phiên code (chưa có ô vách thì treo vào chỗ đồ dựng
  sát tường như "Tranh chữ").
- Bài kiểm tra **chỉ chấm khi nộp**; ô kiểm tra khoá tới khi xong 25 buổi, thi sớm bằng "Thi vượt cấp" (người dùng duyệt).
- Chuỗi: khoá `course*` trong `l10n/vi.arb` (93 khoá) + `bagBooksEmpty` sửa.
- Ảnh: `screens/LopHoc-*.png` (25 ảnh; nền giữ chỗ = ảnh concept nội thất lớp, cảnh thật là 3D).

## Thông báo — sự kiện (vật phẩm bay) · lỗi · thông tin · gợi ý thao tác (mục chung HUD) · artboard `ThongBao-{su-kien-doc,su-kien-ngang,su-kien-may,bay-doc,gop-doc,loi-doc,loi-ngang,loi-may,tin-doc,tin-ngang,goi-y-doc,goi-y-ngang,goi-y-vuon-may,goi-y-trang-tri-may,tien-doc,tien-tru-doc,nhip}.dc.html` · từ mục 2026-11-22.21 (concept 2026-11-22.2, phiếu `docs/phieu_thiet_ke/2026-11-22-concept-thong-bao.md`, V-201)

- Mục đích: một hệ thông báo chung, **không khung, không dải / viên thuốc**, thay toàn bộ toast / hint hiện có. Bốn loại:
  **sự kiện** (nhận món — hình bay), **lỗi**, **thông tin**, **gợi ý thao tác** (thường trực khi ở chế độ). Người dùng cấm dải viên thuốc
  trắng ở đỉnh màn. Chữ chỉ tiếng Việt (R-HUD-4). Lớp: trên cảnh + HUD, dưới bảng / thẻ / màn Flutter; `pointer-events: none` (không chặn bấm).
- **Chữ trên cảnh** (chung): Be Vietnam Pro, trắng `notice-text`, viền `notice-outline` = text-shadow 8 hướng 2 px (nhãn ≤ 16 px: 1,5 px)
  + `0 3px 8px rgba(0,0,0,.35)`. Không nền.

### (a) Sự kiện — nhận món, bay vào nơi chứa

- Gồm: vầng sáng `notice-glow` (đường kính 2 × cỡ hình) · hình món (ảnh món sẵn có, giữ tỉ lệ, cao = cỡ hình, bóng đổ 0 4 6 slate 28 %) · 6 sao
  `notice-spark` 4 cánh (8–16 px × cỡ/100) quanh hình · chữ "{Tên} x{n}" 800, cách đáy hình 6.

| | dọc 390×844 | ngang 844×390 | máy tính (mẫu 1280×720) |
|---|---|---|---|
| Tâm hình | (195; 300) — trên đầu nhân vật | (422; 124) | (640; 250) = giữa ngang, 35 % cao |
| Cỡ hình | 96 | 80 | 112 |
| Chữ | 22/800 | 19/800 | 26/800 |
| Hình khi chạm đích | 36 | 32 | 40 |
| Đích | nút **Túi đồ** thanh công cụ (mọi món) | như dọc | như dọc |

  Màn cỡ khác: tâm x = giữa vùng an toàn; tâm y = safe-top + 30 % chiều cao còn lại (dọc) / 32 % (ngang, máy).
- **Nhịp** (`ThongBao-nhip`): vào **280 ms** (hình 0,6 → 1,08 → 1, y +24 → 0, mờ 0 → 1, cubic-bezier(.34,1.56,.64,1); vầng sáng nở 400 ms) →
  giữ **1 200 ms** (sao nhấp nháy lệch pha, hình nhún 2 px chu kỳ 1 200) → bay **520 ms** (chữ mờ 160 ms đầu; hình thu tới cỡ "chạm đích",
  theo đường bậc hai điểm uốn lệch lên 60–160 px, cubic-bezier(.55,0,.75,.4); vệt 5–11 chấm `notice-trail` 6 px tắt dần sau hình) →
  chạm: nút đích nảy 1,12× 200 ms + quầng vàng 400 ms. Tổng ≈ 2,0 s.
- **Nhiều món**: cùng món (cùng mã) tới khi món đó **chưa bay** → **gộp** "x{n}" (số nảy 1,18× 120 ms, màu `notice-count` 300 ms; giữ thêm
  600 ms, tổng giữ ≤ 2 400). Khác món → **xếp hàng** (không hiện hàng chờ); món kế bắt đầu vào khi món trước bắt đầu bay. Hàng ≥ 3 → giữ rút
  còn 600 ms. Hàng ≥ 6 → phần còn lại gộp một báo: hình Túi đồ + "{n} món vào túi". Thu hoạch / nhặt nhiều cùng lúc
  là **một** báo ("Cải ngọt x3", "Trứng gà x4").
- **Đích: luôn nút Túi đồ** (người dùng duyệt 2026-11-22) — mọi món, kể cả món Nông trại (cá câu, trứng, sữa, lông, cỏ khô, cá giống mua)
  dù món thật vào Kho nông trại; không bay vào nút Kho. Đích ẩn: thanh thu gọn (R-THANH-3) → tai "‹"; chế độ trang
  trí (thanh ẩn, R-NHA-6) → ô của món trong dải kho (ô sáng + số +1); không có đích → thu nhỏ + mờ tại chỗ. Đang mở Túi đồ → bay vào ô của món trong bảng; bảng khác đang mở → hiện giữa màn trên bảng, **không bay**, mờ tại chỗ. Màn Flutter che → hàng đợi giữ
  lại (tối đa 3 mới nhất), phát khi về cảnh.
- **Văn tiền = một món** (`ThongBao-tien-doc`, người dùng chọn B 2026-11-22): xu to (vẽ theo đồng xu ví: vành `coin-rim`, mặt `gold`, lỗ
  vuông, không chữ) cỡ 84 dọc / 72 ngang / 100 máy ở khe sự kiện, vầng sáng + sao như món; chữ "**+{n}** Văn tiền" 22/800 (số `notice-count`),
  dòng lý do chữ trên cảnh 14/700 ngay dưới ("Bán nông sản", "Học bài Chào hỏi", "Thắng Cờ caro"); bay vào **Túi đồ** (số dư xem ở Túi đồ).
  **Bỏ** luồng cũ R-TIEN-5 (xu nhỏ bay lên giữa đỉnh + nhãn lý do viên kính). Nhiều khoản liên tiếp → gộp cộng dồn "+{tổng}", dòng lý do =
  khoản mới nhất. Trên màn Flutter → hàng đợi như món. **Khoản trừ** ngoài cửa hàng ("−40 Văn tiền · Hạt Ngô", "−5 Văn tiền · Cho Tiểu Líu Lo")
  → dòng **thông tin** có xu 26 bên trái, không bay (`ThongBao-tien-tru-doc`).
- Giảm chuyển động (`prefers-reduced-motion`): không bay, không nảy, sao tĩnh; mờ vào 150 → giữ 1 600 → mờ ra 200; nút đích sáng tĩnh 600 ms.

### (b) Lỗi — "dòng báo"

- Không khung. Chữ chính `notice-error` (#FF7A5C) viền `notice-error-outline` 2 px: dọc 19/800 · ngang 17/800 · máy 21/800. Dòng phụ (lý do /
  cách gỡ) chữ trên cảnh 700 nhỏ hơn 3 px, cách 2. Có món liên quan → hình món 44 (máy 52) mờ xám (grayscale .85, 75 %) + dấu ✕ son
  `lacquer` 18 tròn viền trắng ở góc dưới phải, trên chữ cách 6.
- Chỗ: tâm x giữa; đỉnh chữ dọc y 400 · ngang y 210 · máy y 360 (ngay dưới khe sự kiện, không chồng). Trang trí: trên dải kho, trên hàng gợi ý.
- Nhịp: vào 120 ms + **rung ngang ±6 px × 3 trong 240 ms**, giữ 1 400, mờ 220. Cùng lỗi lặp khi đang hiện → rung lại, giữ tính lại (không xếp
  hàng). Lỗi khác → thay ngay. Giảm chuyển động: không rung (mờ vào 150, giữ 1 500, mờ 200).
- Mẫu: "Thiếu hạt" / "Mua hạt ở Tạp hoá" · "Không đặt được" / "Vướng tường" · "Ao chưa có cá — thả cá giống" / "Mua cá giống ở Cửa hàng nông trại"
  · "Kho đầy" · "Không đủ Văn tiền".

### (c) Thông tin — "dòng báo"

- Cùng chỗ với lỗi (một dòng báo; mới thay cũ). Chữ trên cảnh 700: dọc 16 · ngang 15 · máy 18; hình nhỏ 34 (máy 40) bên trái cách 6 nếu có.
- Nhịp: vào 160 (mờ + trượt lên 8), giữ 1 800, mờ 240; giảm chuyển động: không trượt.
- Mẫu: "Gà trắng về chuồng rồi" (hình con vật) · "Đã cất Hoa mai vào túi" (trang trí: kèm hình mini 36 bay vào ô của món trong dải kho, như
  đích ẩn ở (a)) · "Vườn rau: 6 luống đã chín" · "Đã gieo".

### (d) Gợi ý thao tác — hàng ô phím ở đáy

- Không nền. Mỗi cặp = ô phím + nhãn; cặp cách 18, phím → nhãn 6, hai phím cùng việc ("Q E") cách 3. **Ô phím = component chung
  `ui/phimNho.ts`** ở cỡ hàng (biến thể `.phim-hang`, nằm trong dòng, không tuyệt đối): cao 22, min 22, đệm 0 7, chữ 11,5/700 trắng, nền
  rgba(36,50,58,.58), viền trắng 40 % — cùng chất chip ô phím trên nút. Chữ phím lấy từ `zones/phimNut.ts` (không gõ tay). Nhãn chữ trên cảnh
  14/700 (máy), 13/700 (cảm ứng), viền mỏng.
- **Máy tính** (`body.ban-may`): giữa đáy, cách đáy 22; nếu chạm thanh công cụ (bên trái) → dời phải cho cách mép thanh 24. Cụm Nhảy / Chào /
  Tĩnh toạ đã ẩn (V-228) nên **Space Nhảy** nằm trong hàng khi đứng ở chỗ có việc. Trang trí: ngay trên dải kho, cách 16.
- **Cảm ứng**: không có phím → **một** cặp: chip cùng cỡ chứa **biểu tượng chạm** (ngón tay, nét trắng 14) + nhãn ngắn. Dọc: giữa, đáy cách 196
  (trên joystick / Chào / Nhảy); ngang: giữa, đáy = đỉnh thanh công cụ + 8 (cách đáy 76; thanh thu gọn → 37). Trang trí: trên dải kho cách 16.
- Nhịp: hiện 200 (mờ), đổi nội dung mờ chéo 160, ẩn 160. Máy tính: thường trực khi còn ở chế độ / còn đứng ở chỗ có việc. **Cảm ứng: chỉ 3
  lần đầu vào mỗi chế độ** (đếm riêng từng chế độ, lưu máy), sau đó không hiện (người dùng duyệt 2026-11-22).
- Nội dung theo chế độ (phím theo `zones/phimNut.ts`). **Phiên code đối chiếu phím thật** ở dòng "Đang ngồi câu" (`E` Giật cần · `Esc` Đóng là
  giả định), sửa chữ theo phím thật, không đổi kiểu:

| Chế độ | Máy tính | Cảm ứng |
|---|---|---|
| Đi lại, gần chỗ câu (nút nổi "Câu cá") | `E` Câu cá · `Space` Nhảy | (không — nút nổi đủ) |
| Đang ngồi câu | `E` Giật cần · `Esc` Đóng | Phao chìm → bấm Giật cần |
| Vườn — gần luống, vòng đóng | `E` Mở vòng · `Click` Chọn luống | Chạm luống để chăm |
| Vườn — vòng công cụ mở | `1–6` Chọn · `Esc` Đóng | (không — vòng đã có nhãn) |
| Trang trí — chưa cầm | `Click` Chọn đồ · Kéo nền: xoay camera | Chọn đồ trong túi để đặt |
| Trang trí — đang cầm | `Q` `E` Xoay 45° · `R` 90° · `Click` Đặt · `Delete` Cất · `Esc` Huỷ | Kéo món để dời · Xoay · Đặt · Cất · Huỷ |
| Bảng có trang (Kho nông trại, Túi đồ) | `‹` `›` Lật trang · `Esc` Đóng | (không) |

### Bảng thay thế (kiểm kê trong phiếu → loại mới)

| Chỗ hiện có | File | Loại mới |
|---|---|---|
| Viên "Click luống · E mở vòng ở luống gần nhất" + viên "1–6 chọn · Esc đóng" | `ui/gardenRing.ts` (`hintEl`, `keys`), `gardenRing.css` | **gợi ý** (hàng đáy; máy) / chữ chạm (cảm ứng) |
| `#decorHint` — gợi ý trang trí | `ui/decorHud.ts` `setHint`, `decor.css` | **gợi ý** (trên dải kho) |
| `#decorKeys` hàng phím + toast phím lần đầu | `ui/decorHud.ts`, `homeDecor.ts` | **gợi ý** (gộp vào cùng hàng; bỏ toast lần đầu) |
| `#decorToast` "Đã cất … vào túi" | `ui/decorHud.ts` `toast` | **thông tin** + hình mini bay vào ô dải kho |
| `#decorToast` "Mua … ở Tạp hoá…" | `homeDecor.ts` | **thông tin** |
| `#decorToast` / lý do "Không đặt được — …" | `homeDecor.ts`, `decorHud.ts` (`reason`) | **lỗi** (chính + lý do dòng phụ) |
| `#gardenToast` thu hoạch / "+1 Cỏ khô vào kho" / làm xong việc | `ui/gardenHud.ts`, `homeGarden.ts`, `nongTrai.ts` | **sự kiện** (Túi đồ ở nhà · Kho ở Nông trại); "chín rồi", "Đã gieo" → **thông tin** |
| Toast từ chối nông trại (thiếu hạt, kho đầy, ao chưa có cá, cấm câu) | `zones/nongHud.ts` `refuseToast` | **lỗi** |
| Kết quả câu cá (chữ nổi "+1 Cá …") | `zones/aoCa.ts`, `zones/nongHud.ts` `doneFloat` | **sự kiện** → Kho. Bảng / nhãn trạng thái ao `#gardenLabel` (tên cá, thanh tiến độ) **giữ nguyên** — không phải thông báo |
| `.mm-hint` "Chạm để mở bản đồ" cạnh bản đồ nhỏ | `ui/miniMap.ts`, `areaMap.css` | **bỏ hẳn** (người dùng 2026-11-22) — không thay gì; máy đã có ô phím `B` trên bản đồ nhỏ |
| `.hc-hint` chữ gợi ý đáy (cuộn mực / dẫn cam) | `style.css`, `ui/danCamHud.css` | **gợi ý** |
| `.sp-toast` / `.ch-toast` "đã mua" | `ui/shop.css`, `ui/cuaHang.css` | **sự kiện** (đang trong bảng → không bay, mờ tại chỗ) |
| Hiệu ứng nhận tiền (xu bay lên giữa đỉnh + nhãn lý do) | `ui/wallet.ts` … (R-TIEN-5) | **sự kiện** Văn tiền (xu to → Túi đồ); khoản trừ → **thông tin** |
| `.sp-toast` / `.ch-toast` "không đủ xu" | như trên | **lỗi** |
| `.lt-hint`, `.mh-hint` (Lưu thưởng, Hái măng) | `ui/luuHud.css`, `ui/mangHud.ts` | **gợi ý** |
| Chữ nổi vườn ("+{n} {cây}" trên luống, R-VUON-6) | `ui/gardenFloat.ts` | **giữ** chữ nổi gắn luống 3D; tấm báo "+{n} {cây} vào kho" → **sự kiện** |

- Luật bị chạm (phiên code hỏi rồi sửa sổ): R-VUON-6 ("tấm báo … vào kho" → sự kiện bay), R-NHA-6 (gợi ý trên dải kho), **R-TIEN-5** (viết lại:
  xu to giữa màn như món → Túi đồ, bỏ xu bay đỉnh màn; khoản trừ = dòng thông tin), R-THANH / bản đồ nhỏ (bỏ viên "Chạm để mở bản đồ"), R-NONG-3 (tấm báo từ chối → lỗi), R-DIEU-9 (ô phím chung thêm biến thể hàng).
- Chuỗi: `notice*`, `hint*` trong `l10n/vi.arb` (29 khoá); dùng lại `decorHint*`, `toolRing*` hiện có cho nội dung cũ.
- Ảnh: `screens/ThongBao-*.png` (17; nền = ảnh chụp cảnh thật, HUD vẽ giản lược; hình món tạm: cá chép bảng ao, cải từ ảnh Tripo
  `source/thong-bao/cai.png`; xu to `source/thong-bao/xu-to.svg`).

## Buổi giảng — Mặc Ông viết bảng + giảng bằng tiếng nói, nhân vật ngồi án (cảnh 3D, HUD tối thiểu) · artboard `BuoiGiang-{giang-doc,giang-ngang,giang-may,tam-dung-doc,cau-hoi-doc,cau-hoi-ngang,cau-hoi-may,sai-doc,het-buoi-doc,het-buoi-ngang,kiem-tra-doc,kiem-tra-ngang}.dc.html` · từ mục 2026-11-22.25 (V-20261122-243)

- Mục đích: buổi học như lớp thật — **không bong bóng thoại, không thẻ / bảng nổi**. Mọi chữ (từ Hán, pinyin, nghĩa, câu ví dụ, câu hỏi, đáp án,
  câu hỏi học tiếp, bài kiểm tra) **viết trên bảng đen 3D**; thầy **giảng bằng tiếng nói** (giọng nam tiếng Việt tạo sẵn + âm tiếng Trung từ vựng
  R-AM-5). Thay thân buổi học `LopHoc-buoi-*` **và** bài kiểm tra `LopHoc-kiem-tra-*` / `-ket-qua-*` (bài kiểm tra cũng ngồi án, đề trên bảng).
  Chọn cấp / lộ trình / chứng chỉ (V-231) giữ, mở khi nói chuyện với thầy ở sân. Kế hoạch `docs/tasks/2026-11-22-buoi-giang.md`.
  Luật: R-LOP-* (sửa + R-LOP-8/9 mới), R-NGOI-1, R-AM-5 (+ âm giảng R-AM-6 mới), R-TU-2, R-TIEN-2, R-HUD-4, R-DIEU-9.
- **Cảnh**: camera cố định sau – trên đầu nhân vật ngồi án đầu lối giữa, nhìn bảng; bảng chiếm gần hết bề ngang (dọc: 372 / 390, nửa trên) hoặc
  ≈ 76 % cao (ngang, máy). Mặc Ông đứng **bên trái bảng** trên bục (khớp `noi_that.ts` `teacher`), đầu học trò thấp ở đáy. Không xoay / zoom.
  Thanh công cụ, bản đồ nhỏ, ví, chat, joystick **ẩn**. Nền ảnh = giữ chỗ (concept `trong-lop.png`, thầy cắt dời sang trái bảng, que chỉ vẽ tạm).
- **Bảng đen 3D** — tỉ lệ **≈ 1,48 : 1** (bảng **4,6 × 3,1 m** thay 4 × 1,6 m — người dùng duyệt); mặt chữ = canvas, phấn trắng
  `#F6F3EA`, phấn vàng `#EBD38A` (pinyin, nhãn), phấn xanh `#A8E0B8` (đúng), phấn hồng `#F4A6A0` (sai). Bố cục ở hệ 356 × 240 (đơn vị bảng):
  - **Giảng từ** (`giang-*`): hình minh hoạ ghim giấy 62 góc trên trái · chữ Hán 60 · pinyin Lora 22 vàng + "— <nghĩa>" Lora nghiêng 19 · góc trên
    phải: từ đã giảng mờ 45 % (Hán 15 + pinyin 10) · vạch ngang · "Ví dụ" 11 vàng · câu Hán 22 (từ đang học gạch chân vàng) · pinyin Lora nghiêng 14
    vàng · nghĩa Lora nghiêng 14. **Đang đọc phần nào** → gạch chân / mũi tên phấn vàng ở phần đó (thay phụ đề). Thầy chỉ tay vào bảng.
  - **Câu hỏi xen** (`cau-hoi-*`): "Câu hỏi i / q" 12 vàng · đề (Hán 40 + "nghĩa là gì?" Lora nghiêng 21; dạng nghĩa → chữ: "Chữ nào nghĩa là
    “…”?") · **4 ô đáp án viết phấn** 2 × 2 (164 × 44, viền phấn 1,6, vòng số 1–4 + chữ 15/700 hoặc Hán 22) — **chạm / nhấp thẳng vào ô trên bảng**
    (tia chọn vào mặt bảng), máy tính phím 1–4 (số đã viết trên ô) · dòng mờ "Chạm vào đáp án trên bảng" / "Bấm phím 1 – 4 hoặc nhấp vào đáp án".
    **Đúng** = ô phấn xanh + ✓, thầy khen, đi tiếp. **Sai** (`sai-doc`) = ô chọn phấn hồng + ✗, ô đúng phấn xanh + ✓, thầy viết thêm dòng vàng
    "<Hán> <pinyin> = <nghĩa>" + gạch chân, giảng lại đáp án, rồi đi tiếp (không trừ gì).
  - **Hết buổi** (`het-buoi-*`): "Hết buổi n · <chủ đề>" Lora nghiêng 22 vàng giữa · "k từ mới:" + các từ Hán 22 · cột phải "+10 Văn tiền / buổi mới"
    (chỉ lần đầu; xu cũng bay vào Túi đồ theo hệ thông báo V-201) + "Câu hỏi: đúng a / q" · vạch · "Học tiếp buổi n+1 · <chủ đề>?" + 2 ô phấn
    "1 Học tiếp" · "2 Đứng dậy". Học tiếp → ngồi nguyên, thầy xoá bảng, giảng buổi kế; Đứng dậy → nhân vật đứng, thầy đi ra sân. Buổi 25 xong
    → ô 1 "Làm bài kiểm tra".
  - **Bài kiểm tra** (`kiem-tra-*`): "Kiểm tra HSK n" vàng + "Câu i / 30 · đã làm k" phải · vạch 30 đoạn (đã làm xanh, đang vàng) · đề Lora nghiêng 21
    · 4 ô đáp án (ô chọn = viền vàng 2,5 + nền vàng 12 %, **không báo đúng / sai** — R-LOP-4) · 2 ô phấn nhỏ "‹ Câu trước" · "Câu sau ›" (câu 30:
    "Nộp bài ›"). Nộp → bảng hỏi "Nộp bài? Đã làm x / 30" + ô "1 Xem lại" · "2 Nộp bài" → bảng kết quả (số câu đúng to, "Đạt" phấn xanh khoanh
    tròn / "Chưa đạt" + "Thi lại từ ngày mai (dd/mm)" + từ làm sai) + ô "1 Xem chứng chỉ" / "Về" — giấy chứng nhận V-231 giữ. Thầy chỉ đọc đề
    (nút "Nghe đề"), không giảng, không gợi ý.
- **HUD tối thiểu** (mép màn, không che bảng):
  - **Chữ trên cảnh** (trắng viền `notice-outline`, không khung): "Buổi n · <chủ đề>" 15/800 + dòng 12,5/700 có biểu tượng sóng âm: "Từ i / k ·
    đang giảng" · "Câu hỏi i / q · thầy đang hỏi" · "… · thầy giảng lại" · "Hết buổi · thầy hỏi học tiếp" · "Từ i / k · đã tạm dừng". Dọc: trên
    trái (dưới tai thỏ); ngang / máy: dưới trái.
  - **Nút tròn trắng 52 + nhãn viên thuốc** (dùng lại cụm nút hành động `#actions`): **"Tạm dừng"** (II) ↔ **"Tiếp tục"** (▶, trạng thái `on`: nền
    ngọc viền vàng) · **"Nghe lại"** (vòng lại — thầy nói lại **từ vừa giảng** từ đầu; câu hỏi = đọc lại đề; kiểm tra = "Nghe đề"). Dọc: đáy trái,
    hàng ngang; ngang / máy: cột phải dưới. Máy tính: ô phím **Space** (tạm dừng / tiếp tục), **R** (nghe lại), **1–4** (đáp án), **← / →** (câu
    trước / sau khi kiểm tra), **Esc** (đóng).
  - Tạm dừng (`tam-dung-doc`): âm dừng, thầy đứng yên, bảng giữ nguyên; chữ trên cảnh "Thầy đang chờ — chạm Tiếp tục để nghe tiếp" trên nút.
  - **Nút đóng** tròn son 40 (48 máy, ô phím Esc) góc trên phải → bảng viết "Dừng buổi học?" + ô "1 Nghe tiếp" · "2 Đứng dậy" (dừng giữa buổi =
    chưa học; giữa bài kiểm tra = không tính lượt — R-LOP-4).
- **Nhịp một từ** (liền mạch, không chờ bấm): thầy quay vào bảng **viết** (chữ hiện dần ≈ 1,2 s, kèm hình) → quay ra **chỉ tay** + **đọc từ** (âm
  Trung) → giọng Việt "… đọc là …, nghĩa là …" → viết + đọc câu ví dụ (âm Trung) → giọng Việt giảng nghĩa câu → nghỉ 1 s → từ sau. Sau từ 2, 4, 6
  (≤ 3 câu / buổi): câu hỏi — thầy viết đề + 4 ô, đọc đề, **chờ người học chọn** (không tự qua). Chưa có âm giảng tiếng Việt (chưa tạo / thiếu
  khoá Azure) → chỉ âm Trung, phần Việt im lặng nhưng vẫn viết trên bảng, nghỉ theo độ dài chữ.
- **Vào lớp** (không vẽ): thoại thầy ở sân → "Vào lớp — Buổi n · <chủ đề>" / "Làm bài kiểm tra HSK n" → thầy đi vào bục, nhân vật tự đi tới án,
  chữ trên cảnh "Chạm để bỏ qua" đáy giữa → ngồi → buổi bắt đầu.
- Thay (mục 2026-11-22.25): `LopHoc-buoi-dau-*`, `LopHoc-buoi-xong-*`, `LopHoc-kiem-tra-*`, `LopHoc-ket-qua-*` (thân bảng giữa màn).
- Chuỗi: khoá `lecture*` (HUD) + `board*` (chữ phấn) trong `l10n/vi.arb` (45 khoá). "Nói theo" bỏ khỏi buổi giảng. Ảnh: `screens/BuoiGiang-*.png` (12). Nguồn
  `source/BuoiGiang-*.dc.html` (nền ảnh concept + hình từ `icons/xuat/`; chưa đưa lên canvas).

## Sách mẫu trang phục + Túi đồ tab Trang phục (bảng giữa màn) · artboard `SachMau-{bia-doc,bia-ngang,trang-doc,trang-ngang,trang-may,trang-cuoi-doc,trang-cuoi-ngang,xac-nhan-doc,xac-nhan-ngang,xac-nhan-may,vua-mua-doc,vua-mua-ngang}.dc.html`, `TuiTrangPhuc-{doc,ngang,may,loc-doc,ca-bo-doc,ca-bo-ngang}.dc.html` · từ mục 2026-11-22.28 (phiên VS Code vẽ thay, người dùng duyệt 2026-11-22 — phiếu `docs/phieu_thiet_ke/2026-11-22-sach-mau-trang-phuc.md`, V-240 phần C)

- Mục đích: mua trang phục bằng **Văn tiền** ở tiệm may (sách mẫu trên quầy — concept `concept/tiem-may/trong-tiem.png`), mặc / cởi ở Túi đồ.
  Luật R-TP-1/2/3/6, R-TUI-1, R-HUD-4 (chữ chỉ tiếng Việt), R-HUD-5 (khung bảng chung). Người dùng đã quyết: chỉ Văn tiền, **có hộp xác nhận**,
  **không "Mặc thử"**, không "Mua cả bộ", Bộ nhập môn luôn có, sách chỉ mở ở tiệm.
- **Khung**: cùng khung bảng giữa màn R-HUD-5 — cỡ gốc **792 × 632** (ngang, máy tính) / **464 × 826** (dọc), co đều theo vùng an toàn trừ lề 12
  (844×390 → k 0,579; 390×844 → k 0,789; 1440×900 → k 1). Sổ = khung túi đồ (`bag.css`: viền gỗ `--wood` #A8714A→#7E4F31 bo 24, giấy `--paper`
  #FBF5EA bo 17, gáy giữa, nút đóng tròn son 48 góc trên phải lệch −18). Sách mẫu **không có cột tab** (dùng hết 792 ngang).
- Nền giữ chỗ: ảnh concept trong tiệm; màn mờ `rgba(36,50,58,.22)` như túi đồ.

### Bìa (`SachMau-bia-*`)
- Bìa vải chàm: gradient `book-indigo-light` #3F5F82 → `book-indigo` #2A4361 + sợi vải (sọc 2 px mờ), viền gỗ 10 bo 24; 4 góc nẹp vàng `gold` 56 nét 4.
- Nhãn tên giấy `paper` viền `gold` 3 + vành `coin-rim`: "Sách mẫu trang phục" Lora 700 30/1,15 `scroll-wood`; dòng "TIỆM MAY KHỞI NGUYÊN TRẤN"
  13/700 #8A5A3A giãn chữ .04em.
- **Ấn kỳ** son `lacquer` 74 × 74 bo 12, xoay −6°: "Kỳ / Xuân" 15/800 chữ `paper` (thay ngày phát hành của 摩尔; chỉ tiếng Việt).
- Ô cửa vòm (giấy + cỏ, viền `gold` 5): **2 người mẫu** mặc bộ mới (ngang: bên phải; dọc: dưới nhãn).
- "3 bộ mới · mua lẻ từng món bằng Văn tiền" 14–15/700 `paper` mờ .9. Góc dưới phải: "Mở sách" + **viên ngọc** 44 (ngọc #7CC7A6 viền `gold`) =
  lật sang trang hàng; góc dưới trái số trang "1/n" (n = tổng trang theo kiểu trải, dưới). Lật: chạm viên ngọc / mép phải / vuốt trái / phím →.

### Trang hàng (`SachMau-trang-*`, `-trang-cuoi-*`)
- **Ba kiểu trải** (người dùng 2026-11-22): **máy tính** (khung k ≥ 0,75) — 2 bộ / trải; **dọc** — 2 bộ / trang; **ngang điện thoại** (khung co
  k < 0,75, vd. 844×390 → 0,579) — **1 bộ / lần lật** cho chữ đủ to (`SachMau-{trang,trang-cuoi,xac-nhan,vua-mua}-ngang`). Tổng trang = bìa + số trải
  (3 bộ: máy / dọc "1/3…3/3", ngang điện thoại "1/4…4/4").
- **Ngang điện thoại — 1 bộ**: trang trái = băng son 220 × 50 (chữ 26/800) + "{n} món · mua lẻ từng món" 17/600 + người mẫu to (cao ≈ 420, đĩa cỏ);
  trang phải = **danh sách thẻ món nằm ngang** (rộng 352, cao 122, cách 8, căn giữa dọc): ô hình 110 · tên 21/800 (≤ 2 dòng) · giá xu 24 + 22/800 ·
  nút cao 46, rộng 150 (Thiếu: 170), chữ 20/800 (Thiếu 18). Chân trang như dưới, "‹ n/4 ›" 26/800. Hộp xác nhận phóng 1,35× (rộng 594 cỡ gốc).
- **Máy tính**: hai trang, **mỗi trang 1 bộ** (= 2 bộ mỗi trải, R-TP-1). Đầu trang: **băng son** tên bộ (180 × 40, chữ trắng 20/800, đuôi cắt
  chữ V, bóng `--son-dark`) + dòng "{n} món · mua lẻ từng món" 12/600 #8A6A52. Giữa: **người mẫu mặc cả bộ** (cao ≈ 280, đứng trên đĩa cỏ
  #8DBF62). Hai cột thẻ món rộng 112: cột trái 2 món đầu, cột phải các món còn lại (1 món → giữa cột). Thứ tự món = thứ tự danh mục
  (`trangPhuc.ts` `OUTFIT_SETS`).
- **Dọc**: một trang giấy (không gáy), **2 bộ xếp dọc** (mỗi bộ một dải cao 354, giữa hai dải nét đứt), mỗi dải: băng son nhỏ 140 × 36 + người
  mẫu giữa (cao ≈ 240), thẻ món hai bên (rộng 132, ô hình 70).
- **Thẻ món**: ô hình = ô túi đồ (`--slot` #EFE3D0, viền `--line` 2, bo 12; 96 ngang / 70 dọc) · tên 14/800 (dọc 13), tối đa 2 dòng · giá: xu 18 +
  số 16/800 · nút viên thuốc cao 34:
  - **Mua** — nền `jade` #2B5446, chữ trắng 14/800, bóng dưới `jade-press` (đủ tiền, chưa có).
  - **Đã có** — nền `--paper-2` #F3E9D8, viền `--line`, chữ #8A6A52 + dấu ✓ 13 (không bấm được).
  - **Thiếu n Văn** — nền `--paper-2`, viền nét đứt #D6A08C, chữ `--son-dark` 13/800, mờ .85; ô hình mờ .5 (không bấm được; n = giá − số dư).
  - Không có trạng thái "đang mặc" trên sách (chỉ "Đã có") — mặc / xem đồ đang mặc ở Túi đồ.
- **Chân trang**: số dư — xu 34 + viên `--slot` số 18/800 (góc dưới trái, cách mép 64 để chừa mép gấp) · "‹ 2/3 ›" giữa (22/800, mũi 34, mũi tắt mờ
  .3 ở trang đầu / cuối) · **mép trang gấp** 46 × 46 ở hai góc dưới (giấy gấp + gỗ lộ) = chạm để lật lui / tới.
- **Trang cuối bộ lẻ** (`-trang-cuoi-doc`; máy tính tương tự): trang / dải còn trống chỉ có chữ "Kỳ sau có bộ mới — hỏi bà thợ may nhé" 14/600 #8A6A52. Ngang điện thoại (`-trang-cuoi-ngang`) = bộ cuối như mọi trang.
- Lật: ‹ › · mép gấp · **vuốt ngang** trên trang · phím ← / → (máy). Bìa = trang 1, trang hàng 2…n (3 bộ → "1/3" … "3/3"). Hiệu ứng: trang trượt
  + mép cuộn nhẹ 240 ms (giảm chuyển động: mờ chéo 120 ms).
- Đóng: nút đóng son · chạm ngoài sổ · Esc / nút quay lại → về cảnh (đứng trước quầy).
- **Máy** (`-trang-may`, `-xac-nhan-may`): ô phím chung `phimNho` — Esc (nút đóng), ← / → (lật), **1…7** trên nút Mua theo thứ tự món trên trải
  (trái → phải, trên → dưới; chỉ hiện ở nút đang "Mua"); hộp xác nhận: Enter = Mua, Esc = Thôi.

### Hộp xác nhận mua (`SachMau-xac-nhan-*`)
- Màn che sổ `rgba(36,30,20,.38)`; hộp **khung gỗ 6 + giấy** bo 20/15 (cùng chất sổ), rộng 404 (dọc, cỡ gốc) / 440 (ngang), giữa sổ.
- Hàng đầu: ô hình 76 + "Mua {món}?" 19/800 + "Bộ {bộ} · mặc ở {vị trí} · vào Túi đồ" 13/600 #8A6A52; nét đứt; 3 dòng (nhãn 15/600, số 17/800):
  **Đang có** (xu) · **Giá** −n (`lacquer`) · **Còn lại** (xu) — như hộp Tạp hoá (`CuaHang-theo-cai-xac-nhan-doc`).
- Nút cao 46: **Thôi** (trắng viền `--line`, 1 phần) · **Mua · n** (`jade`, xu 22, 1,5 phần).
- Mua → R-TP-2 (`outfitAct buy`). Bị từ chối (ví đổi khi đang mở: `short` / `owned`) → hộp đóng, dòng báo lỗi chung (ThongBao `.tb-dong`)
  "Thiếu n Văn" / "Đã có {món}", thẻ món cập nhật.

### Vừa mua (`SachMau-vua-mua-*`)
- Hộp đóng, thẻ món thành **Đã có**, số dư giảm, các thẻ khác tính lại (Mua ↔ Thiếu n Văn).
- Thông báo sự kiện chung (ThongBao (a)): bảng đang mở → hiện **giữa màn trên bảng, không bay**, mờ tại chỗ: vầng sáng + hình món (96 dọc / 80 ngang) +
  "Đã mua {món}" 21/800 (ngang 19) + dòng "Mặc ở Túi đồ" 14/700 (ngang 13) — chữ trên cảnh trắng viền `notice-outline`. Không nút "Mặc ngay".

### Túi đồ — tab Trang phục (`TuiTrangPhuc-*`)
- Khung túi đồ hiện có (R-TUI-1, 2026-11-18.13): trang trái **thẻ nhân vật** (dải "Đệ tử", khung nhân vật 3D **mặc đúng đồ đang mặc**, kéo xoay; sao
  ngọc; số dư) — dọc: thu gọn một hàng; trang phải lưới 3 × 4; cột tab hình mép phải — **Trang phục** đầu tiên (hình `icons/xuat/trang-phuc.webp`), đang chọn nền son.
- **Lọc vị trí** = viên thả xuống trên lưới "Vị trí: {lọc} {số} ▾" (cao 34, `--paper-2` viền `--line`, 14/800 + số 12/600) — như "全部 ▾" của 摩尔,
  vừa cả sổ hai trang lẫn màn dọc. Mở (`TuiTrangPhuc-loc-doc`): bảng giấy viền gỗ 2, bo 14, 9 dòng cao 36: **Tất cả · Cả bộ · Đầu · Mặt · Cổ · Tay ·
  Thân · Chân · Trang trí** + số món mỗi dòng; dòng đang chọn nền son chữ trắng; dòng số 0 chữ mờ #B59A82 (vẫn chọn được → lưới trống + dòng
  "Chưa có đồ {vị trí} — mua ở tiệm may Khởi Nguyên Trấn"). Mở túi → lọc "Tất cả".
- **Ô món**: ô túi đồ (96 ngang / 100 dọc), hình món, không số (mỗi món một cái). **Đang mặc** = huy hiệu tròn ngọc 26 (#7CC7A6 viền trắng 2,5 +
  vành #3E8F6E) có ✓ trắng ở góc trên phải ô. Ô đang chọn = viền son (như túi đồ). Thứ tự "Tất cả": đồ nhập môn trước, rồi theo thứ tự mua.
- **Dòng chi tiết** dưới lưới (`--paper-2` bo 10): tên 14/800 + "{vị trí} · {bộ}" (+ " · đang mặc") 12/600 · nút phải: **Mặc** (son, như "Đọc") hoặc
  **Cởi** (trắng viền #E0A08F chữ `--son-dark`) khi món đang mặc. Cởi Thân / Chân → về đồ nhập môn; món nhập môn đang mặc → không có nút Cởi
  (dòng "Đồ nhập môn — mặc món khác để thay").
- **Cả bộ** (`TuiTrangPhuc-ca-bo-*`): mỗi bộ một ô — Bộ nhập môn luôn đầu; hình = người mẫu thu nhỏ mặc bộ; góc dưới phải "có/tổng" (như số lượng);
  bộ chưa có món nào → ô mờ .5. Chạm → "Bộ {bộ} · có c/t món" + "Mặc c món đã có · thiếu {món thiếu}" + nút son **Mặc cả bộ** (bộ chưa có món →
  không nút, dòng "Chưa có món nào — mua ở tiệm may Khởi Nguyên Trấn").
- Mặc / cởi → nhân vật trong thẻ + trong cảnh đổi ngay; huy hiệu ✓ chuyển ô. Máy: Enter = nút dòng chi tiết, ← / → lật trang, Esc đóng.
- Vật phẩm bay khi đang mở túi: bay vào ô món (như ThongBao (a)).

### Hình món + người mẫu (người dùng quyết 2026-11-22)
- Trong artboard là **ảnh giữ chỗ** (`source/sach-mau/`: ảnh 4 góc PoC tách nền + món cứng vẽ phẳng; hình món đổi màu / SVG phẳng) — không dùng trong app.
- **Người mẫu = ảnh chụp model 3D** nhân vật mặc bộ thật (Canvas 3D `?chup`, đứng chính diện, nền trong) — phiên code chụp khi có model đồ (phần A / E);
  ô "Cả bộ" trong túi dùng cùng ảnh thu nhỏ. Chưa có model đồ → sách mẫu chưa mở (chờ tiệm + đồ).
- **Hình món = hình minh hoạ đất sét Gemini** (cùng bộ hình đã duyệt, neo ảnh đàn tranh + hình tab `trang-phuc`), phiếu lưới 5×2
  `docs/phieu_thiet_ke/2026-11-22-hinh-trang-phuc.md` → `icons/xuat/tp-*.webp`.

- Chuỗi: khoá `outfit*` + `bagOutfitFilter` trong `l10n/vi.arb`. Ảnh: `screens/SachMau-*.png` (12), `screens/TuiTrangPhuc-*.png` (6). Nguồn
  `source/SachMau-*.dc.html`, `source/TuiTrangPhuc-*.dc.html` + ảnh `source/sach-mau/` (chưa đưa lên canvas).

## Chọn đệ tử Nam / Nữ (lần đầu vào game, toàn màn) · artboard `ChonDeTu-{doc,chon-doc,xac-nhan-doc,vao-doc,ngang,chon-ngang,xac-nhan-ngang}.dc.html` · từ mục 2026-11-22.37 (phiếu `docs/phieu_thiet_ke/2026-11-22-chon-gioi-tinh.md`, V-251)

- Mục đích: máy chưa có dữ liệu → trước khi vào cảnh chọn đệ tử **Nam / Nữ**, có xác nhận, chọn một lần (R-NV-1/2/3). Không có nút đóng / bỏ qua.
- **Dựng theo ảnh mẫu** `concept/chon-de-tu/mau-a.png` (người dùng chọn A trong 3 mẫu Gemini — B tranh cuộn `mau-b.jpg`, C vòng ngọc mây `mau-c.jpg`;
  bản CSS phẳng trước đó bị loại: "tẻ nhạt, không chuyên nghiệp như game"). Mọi đồ hoạ **cắt từ mẫu** — `icons/chon-de-tu/`: nền `nen-doc.jpg`
  (780 × 1386) / `nen-ngang.jpg` (1688 × 949, `object-fit:cover`), `tieu-de.png` (biển sơn đỏ + băng giấy, tỉ lệ 2,985), `the.png` / `the-chon.png`
  (thẻ giấy viền gỗ thường / vầng sáng vàng — bản chọn to hơn 1,127 × 1,095 lần, đặt giữa thẻ thường, lệch lên 55 % phần dư), `be.png` / `be-chon.png`
  (bệ đá xám / bệ ngọc phát sáng 1,063 × 1,328 lần, canh đáy), `nhan.png` (nhãn tên 2,72), `nut.png` / `nut-mo.png` (nút ngọc / nút đá 3,08),
  `dau.png` (huy hiệu tích xanh). Nhân vật = ảnh 4 góc thật cắt nền `icons/chon-de-tu/nhan-vat-{nam,nu}.png` (tỉ lệ 0,583). Chỉ chữ do code.
- **Dọc 390 × 844**: biển tiêu đề rộng 300 tâm x 195, đỉnh y 52 — "Chọn đệ tử" 24/800 kem #FFF3D6 bóng #7A2416 trong 62 % trên; băng giấy
  "Con muốn là đệ tử nào?" 11,5/700 #5B3B26. Hai thẻ rộng 160 (cao 228) ở x 22 và 208, đỉnh y 226; bệ rộng = thẻ, đỉnh bệ = đáy thẻ − 28 % cao bệ;
  nhân vật cao 0,9 × thẻ, chân ở 32 % cao bệ; nhãn tên rộng 74 % thẻ ngay dưới bệ (+4), chữ "Nam" / "Nữ" 42 % cao nhãn /800. Nút rộng 236 tâm x 195,
  đỉnh y 604, chữ "Vào Học Xá" 20/800 trắng bóng #1E6B3C. Dòng "Chọn một lần — sau này không đổi được." 12,5/700 trắng bóng đen, y 690.
- **Ngang 844 × 390**: biển rộng 264 tâm 422, đỉnh 8 (chữ 21 / 10,5); thẻ rộng 116 ở x 290 và 438, đỉnh 112; nút rộng 176 tâm x 694, đỉnh 280
  (16/800); dòng ghi 10,5 dưới nút (y 338). Trong vùng an toàn hai bên 47, đáy 21.
- **Trạng thái**: chưa chọn — hai thẻ + bệ đá thường, nút `nut-mo` chữ #7A7066 (không bấm) · chạm một bên — bên đó `the-chon` + `be-chon` + `dau`
  (góc trên phải, 27 % rộng thẻ), bên kia mờ (`brightness .9 saturate .75`, chữ nhãn mờ .7), nút sáng · bấm "Vào Học Xá" — màn tối `rgba(30,24,16,.5)`,
  hộp = `the.png` rộng 270 (ngang 228) giữa màn, biển nhỏ "Nhập môn" đè mép trên, ảnh đệ tử đã chọn (40 % cao hộp), "Chọn đệ tử nữ?" / "nam?"
  /800, "Sau này không đổi được." /600 #8A6A52, nút "Quay lại" (`nut-mo`, chữ #5B3B26, bấm được) + "Chọn" (`nut`) · Chọn → màn tải: nền + phủ sáng
  .35, biển "Khởi Nguyên Trấn" / "Đang vào Học Xá…", đệ tử đã chọn trên `be-chon` giữa màn, thanh tiến trình trong `nhan.png` rộng 240 (ngọc
  #7CD39C → #3E9B62).
- Chạm bên kia khi đã chọn = đổi lựa chọn (chưa lưu tới khi bấm "Chọn" trong hộp). Hình động (gợi ý): bên được chọn nhún nhẹ một lần, vầng sáng bệ
  ngọc thở chậm 2 s.
- Chuỗi: khoá `chonDeTu*` trong `l10n/vi.arb`. Ảnh `screens/ChonDeTu-*.png` (7, 2×). Nguồn `source/ChonDeTu-*.dc.html` (ảnh `/_blob/` trên canvas
  = các tệp `icons/chon-de-tu/`). Luật: R-NV-1/2/3, R-HUD-4, R-MAN-1.

## Đặt tên đệ tử (bước 2 màn Chọn đệ tử) + hộp xác nhận gộp + đổi tên ở Sổ · artboard `DatTen-{trong,go,loi,dai,xac-nhan,cu,cu-xac-nhan}-{ngang,doc}`, `DatTen-so-ngang`, `DatTen-so-sua-ngang` · từ mục 2026-12-12.9 (phiếu `docs/phieu_thiet_ke/2026-12-12-dat-ten.md`, V-364)

- Mục đích: người chơi đặt **biệt danh** cho đệ tử (nhãn tên trên đầu, "我叫 [Tên]" Hồi 1; sau này người khác thấy). Máy mới: chọn Nam / Nữ → "Vào Học Xá" → **bước Đặt tên** →
  hộp xác nhận gộp → "Chọn" → màn tải (thay hộp xác nhận cũ). Người chơi cũ (có giới, chưa có tên): vào app thấy thẳng bước Đặt tên, một lần. Không nút bỏ qua / đóng (R-NV-1, R-NV-5…8 đề xuất).
- **Dựng bám bộ ảnh cắt** `icons/chon-de-tu/` như màn Chọn đệ tử (nền, biển, thẻ, bệ ngọc, nhãn, nút) — không ảnh mới. **Ô nhập** = 9 lát của chính `nhan.png` (CSS `border-image`
  slice 46 62 fill, viền ≈ 27 % cao ô dọc / × 1,35 ngang) — chữ tên /800 #5B3B26 (ngang 17, dọc 18), chữ mờ "Nhập biệt danh…" /600 #B39A80, con trỏ ngọc 2 px; **đếm "n/12"** trong ô bên phải
  /700 #A88B70 (68 % cỡ chữ). Đang gõ: vòng ngọc 2 px rgba(43,84,70,.75) quanh ô.
- **Ngang 844 × 390 (chính)**: biển như Chọn đệ tử, băng giấy "Con tên là gì?" · đệ tử đã chọn bên trái: `the-chon` 130,7 × 180,8 tại (180; 103) + `be-chon` + nhân vật + nhãn "Đệ tử nữ / nam"
  · ô nhập 300 × 54 tại (352; 136) · nút **"Gợi ý tên"** (`nut-mo` rộng 124 + xúc xắc 17) cạnh phải ô, (664; 143) · dòng nhắc "Đặt biệt danh, đừng dùng họ tên thật." 10,5/700 trắng bóng đen
  dưới ô (y 198) · "Quay lại" (`nut-mo` 116) + "Xong" (`nut` 176, 16/800) góc dưới phải (y 284 / 276).
- **Dọc 390 × 844**: biển + băng · thẻ `the-chon` 180 rộng giữa (đỉnh 172) + bệ + nhân vật · ô 318 × 58 tại (36; 492) · nhắc 12/700 (y 558) · "Gợi ý tên" `nut-mo` 146 giữa (y 598) · "Quay lại" 136 +
  "Xong" 170 (y 696 / 686).
- **Trạng thái**: (1) **trống** — "0/12", "Xong" = `nut-mo` chữ #9A8C7C, không bấm · (2) **đang gõ** (bàn phím mở): ngang bàn phím ≈ 215 → chỉ giữ một hàng: "Con tên là gì?" 13/800 trắng,
  ô 380 × 52 tại (60; 92) + "Gợi ý tên" + "Xong" sát trên bàn phím, biển + đệ tử ẩn, nền tối .28; dọc bàn phím ≈ 300 → giữ biển + đệ tử nhỏ (70 × 120 trên bệ 95), ô (36; 372),
  "Gợi ý tên" + "Xong" một hàng (y 466 / 458); tên hợp lệ → "Xong" sáng · (3) **lỗi** — ô viền son `lacquer` #A8322A 2,5 + quầng 3 son 18 %, **dải giấy** (`nhan.png` 9 lát, cao 30) chữ son
  11,5/700 + chấm than tròn ngay dưới ô (thay dòng nhắc), "Xong" mờ · (4) **quá dài** — như lỗi, đếm "12/12" son, chữ thứ 13 bị chặn · (5) **xác nhận gộp** — hộp `the.png` (ngang 228, dọc 270) +
  biển "Nhập môn", đệ tử, "**Đệ tử nữ · {tên}?**" /800 (ngang 16,5, dọc 19), "Giới tính không đổi được." + "Tên đổi được trong Sổ." /600 #8A6A52, "Quay lại" (về bước tên, giữ chữ) · "Chọn"
  · (6) **người chơi cũ** — biển "Đặt tên đệ tử", không "Quay lại" ("Xong" giữa phải / dọc giữa), hộp "**Tên con là {tên}?**" + "Tên hiện trên đầu đệ tử." + "Tên đổi được trong Sổ.".
- **Câu lỗi** (một câu một lúc, ưu tiên ký tự → ngắn → dài → xấu): "Tên cần ít nhất 2 chữ." · "Tên tối đa 12 chữ." · "Chỉ dùng chữ cái, không số hay ký hiệu." · "Tên này không dùng được, chọn tên khác nhé.".
  Hiện lỗi khi gõ (ký tự, dài) hoặc khi bấm "Xong" (ngắn, xấu). Ô trống không báo lỗi.
- **Gợi ý tên**: mỗi lần bấm điền một tên an toàn ngẫu nhiên (thay chữ đang có); xúc xắc lắc nhẹ. Đệ tử nhún một lần khi tên vừa hợp lệ (gợi ý).
- **Đổi tên ở Sổ** (quyết định 3 = được): Sổ nhiệm vụ › **Thành tích** — dòng "Tên đệ tử" 13/600 muted + **tên 16/800** + viên trắng "✎ Đổi tên" (cao 36, viền #E2C79F, bút son) cùng hàng lối về
  "Nhiệm vụ" (bên phải); biển xem trước danh hiệu dùng tên người chơi. Chạm → màn tối + **hộp Đổi tên**: `the.png` 270 × 345 giữa, biển "Đổi tên", "Tên mới của con là gì?", ô 220 × 46 (cùng ô
  nhập + đếm + lỗi), nhắc, "Gợi ý tên", "Tên cũ: {tên}", "Thôi" · "**Lưu tên**" (mờ khi chưa hợp lệ hoặc trùng tên cũ). Lưu → đổi ngay nhãn tên, không hỏi lại. Dọc: cùng hộp giữa màn.
- Ảnh: `screens/DatTen-*.png` (×2; ảnh Sổ dựng nền từ `SoNhiemVu-thanh-tich-ngang.png`). Luật: R-NV-1, R-NV-5…8 (đề xuất trong kế hoạch V-364), R-HUD-4, R-MAN-1.

## Khoá Bộ thủ + cột chọn khoá Bộ thủ · HSK 1…6 · HSK 7–9 (màn lớp học + bảng đen) · artboard `LopBoThu-{chon-doc,chon-ngang,chon-hsk-doc,lo-trinh-doc,lo-trinh-ngang,giang-doc,giang-ngang,cau-hoi-doc,sai-doc,het-buoi-doc,het-buoi-ngang,kiem-tra-doc,kiem-tra-ngang,ket-qua-dat-doc,chung-chi-doc,chung-chi-ngang}.dc.html` · từ mục 2026-11-24.1

- Mục đích: phiếu `docs/phieu_thiet_ke/2026-11-23-lop-hoc-bo-thu.md` (kế hoạch `docs/tasks/2026-11-23-hoc-theo-vung.md` phần B5, V-261). Mở rộng mục
  "Lớp học HSK" và "Buổi giảng" — **chỉ phần khác**; khung, hộp xác nhận, HUD buổi giảng, giấy chứng nhận giữ nguyên như hai mục đó.
- **Cột chọn khoá 8 ô** (thay cột 6 ô HSK 1…6): `Bộ thủ` · `HSK 1` … `HSK 6` · `HSK 7–9` (gộp theo chuẩn HSK 3.0 — một khoá). Ô thấp hơn để vừa không
  cuộn: cao **66** (dọc) / **69** (ngang), rộng 82 / 89, khe 5 (cũ 6). Ô **Bộ thủ** đứng đầu, màu ngọc riêng: thường nền `#E4F3EA` sọc trong `#3E9B78`,
  chữ `#1F6B4E`, nhãn phụ `#2F6F52`; chọn nền `#2F8F6A` vòng `#1F6B4E` viền `#A8E0C4` (ô HSK chọn vẫn son `#E0533B`). Nhãn phụ: Chưa học · Đang học ·
  Đã đạt (✓ son góc) · Đang soạn (mờ .6). **Không còn "Khoá"** (R-LOP-2, V-261).
- **Băng tiêu đề** mọi trang của khoá Bộ thủ = ngọc `#2F8F6A` bóng `#1F6B4E` (HSK giữ son). Chip "Bộ thủ" (ngọc, chữ trắng) thay chip "HSK n".
- **Chọn khoá Bộ thủ** (`chon-*`): lời Mặc Ông "Chữ Hán nào cũng ghép từ bộ…", tiêu đề "Khoá Bộ thủ · Nhập môn" 19/800, 4 dòng thông tin (36 buổi · mỗi
  buổi 6 bộ / 214 bộ thủ · dạng gốc + biến thể / Kiểm tra cuối khoá: 30 câu, đạt từ 24 / không giới hạn buổi mỗi ngày), hàng ô thưởng, nút "Đăng ký khoá
  học" + "Thi ngay" (tên cũ "Thi vượt cấp").
- **Hàng ô thưởng 3 ô** (cả HSK lẫn Bộ thủ — `chon-*`, `chon-hsk-doc`, `ket-qua-dat-doc`): chứng chỉ mini · +50 Văn tiền · **"Treo ở Nhà của ta"** /
  "đồ treo gian trong" (hình nhà nhỏ, khung giấy + ấn son) — thay ô "Mở HSK n+1" đã bỏ.
- **Lộ trình 36 buổi** (`lo-trinh-*`): lưới **6 × 6**; mỗi ô = **bộ tiêu biểu** của buổi (Hán 40 % cao ô, Noto Serif SC) + số buổi (20 %); trạng thái
  như ô buổi HSK (đã học ✓ ngọc · buổi kế viền son + "Học tiếp" · chưa mở mờ + khoá). Dọc: ô 49 × 50 khe 5 / 8, trên lưới là thanh tiến độ
  ("Bộ thủ" chip · n/36 buổi · n×6/214 bộ · %), dưới là ô "Bài kiểm tra cuối khoá" (nét đứt, khoá) rồi thẻ "Buổi kế". Ngang: trang trái = tiến độ + thẻ
  "Buổi kế" + ô kiểm tra + dòng ghi chú; trang phải = "Buổi 1 – 36", lưới ô 46 × 54 khe 5 / 9, nút "Thi ngay". Thẻ "Buổi kế": "BUỔI KẾ · Buổi n · <chủ
  đề>" + "6 bộ", **chip bộ thủ** (Hán 19 + biến thể 13 mờ + tên Hán Việt 10,5) thay chip từ, nút son "Học buổi n".
- **Bảng đen giảng bộ** (`giang-*`, khung bảng 356 × 240 như Buổi giảng): dạng gốc 70 (trái trên) · biến thể 40 phấn vàng `#EBD38A` + ghi "khi đứng
  trong chữ" 9,5 · tên Hán Việt 28 Lora vàng · "— nghĩa" 19 nghiêng · tên gọi Trung + pinyin 12,5 · số nét 11; góc phải trên các bộ đã giảng mờ .45
  (Hán 17 + Hán Việt 9); vạch phấn y 114; "Chữ ví dụ — bộ tô phấn vàng" + 3 chữ ví dụ (Hán 40, **phần bộ tô vàng**, pinyin 16 vàng, nghĩa 13 nghiêng);
  dòng giảng cuối 12,5. Tô bộ: lớp chữ vàng chồng cắt `clip-path` (bộ bên trái chữ ~ 34 %; bộ trên / dưới / bao code tự chọn vùng cắt). HUD: "Buổi n ·
  <chủ đề>", "Bộ i / 6 · đang giảng".
- **Câu hỏi xen** (`cau-hoi-doc`, `sai-doc`): "Câu hỏi i / 3", đề dạng bộ → nghĩa ("氵 nghĩa là gì?", bộ 50 + chữ 21) hoặc nghĩa → bộ, 4 ô phấn 164 × 44
  như Buổi giảng. Sai: ô chọn đỏ phấn ×, ô đúng xanh ✓, thầy viết dòng vàng "<bộ> <Hán Việt> = <nghĩa>" + gạch chân.
- **Hết buổi** (`het-buoi-*`): "Hết buổi n · <chủ đề>", "6 bộ mới:" lưới 3 × 2 (Hán 22 + biến thể vàng + Hán Việt), "+10 Văn tiền / buổi mới",
  "Câu hỏi: đúng x / 3", "Học tiếp buổi n+1 · <chủ đề>?", hai ô "Học tiếp" / "Đứng dậy".
- **Kiểm tra Bộ thủ** (`kiem-tra-*`): "Kiểm tra Bộ thủ" + "Câu i / 30 · đã làm n" + vạch 30 đoạn; đề ví dụ "河 có bộ nào?"; ô đáp án dạng bộ = Hán 24
  + Hán Việt 14 nghiêng; chọn = viền vàng (không báo đúng / sai tới khi nộp — R-LOP-4); "Câu trước" / "Câu sau". 5 dạng đề: bộ → nghĩa · bộ → Hán Việt ·
  nghĩa → bộ · chữ → bộ · nghe tên bộ → bộ (kế hoạch B2, R-TU-2).
- **Kết quả đạt** (`ket-qua-dat-doc`) + **Chứng chỉ** (`chung-chi-*`): như HSK; dòng cấp "Bộ thủ · Nhập môn", số liệu "214 bộ thủ · 36 buổi · điểm
  kiểm tra n / 30", lời thầy "Giờ chữ lạ nào con cũng tìm được bộ.", nút "Đăng ký HSK 1" + "Xem lại lộ trình Bộ thủ". Túi đồ tab Sách + đồ treo gian
  trong "Chứng chỉ Bộ thủ" dùng nguyên `LopHoc-tui-do-doc` / `LopHoc-treo-nha-doc` (đổi chữ).
- Dữ liệu mẫu trên artboard (bộ tiêu biểu 36 buổi, chủ đề buổi 1–6) chỉ minh hoạ — thứ tự thật theo dữ liệu B1 (`web/src/zones/boThu/`).
- Chuỗi: khoá `courseBoThu*`, `courseRewardHang*`, `courseTestNow`, `courseLevelTabHigh`, `boardBoThu*`, `lectureBoThu*` trong `l10n/vi.arb`.
  Ảnh `screens/LopBoThu-*.png` (16, 2×). Nguồn `source/LopBoThu-*.dc.html` (bảng đen: nền `../concept/lop-hoc/trong-lop.png`; trang lớp: ảnh Mặc Ông
  `/_blob/` trên canvas như `LopHoc-*`). Luật: R-LOP-2/3/4/5/8, R-HUD-4/5, R-TU-2.

## Nhiệm vụ — sổ nhiệm vụ, khung góc màn, dấu "!" / "?" NPC, bản đồ + mũi tên, thông báo, danh hiệu dưới tên · artboard `NhiemVu-{so-trong-doc,so-doc,so-dai-doc,chi-tiet-doc,so-xong-doc,danh-hieu-doc,dat-muc-tieu-doc,so-ngang,khung-trang-thai,HUD-doc,HUD-ngang,HUD-may,dau-npc,ban-do,bao-danh-hieu-doc,bao-danh-hieu-ngang,bao-danh-hieu-may,bao-tin-doc,ghi-chu}.dc.html` · từ mục 2026-12-02.1 (phiếu `docs/phieu_thiet_ke/2026-12-02-nhiem-vu.md`, V-281)

Khác "Bảng nhiệm vụ hằng ngày" (`NhiemVu-doc*`, 2026-11-13.25). Luật: `docs/testing/quy_tac/NHIEM.md` R-NHIEM-1…11, R-BANDO-1, R-HUD-4, R-THANH-1 (thanh công cụ giữ 5 nút).

### (A) Sổ nhiệm vụ — bảng giữa màn
- **Khung = sổ Lớp học** (`LopHoc-lo-trinh-*`): gỗ đệm 20 bo 28 `linear-gradient(#A8714A,#7E4F31)`, giấy `#FBF5EA` bo 17, dải son tên "Nhiệm vụ" 22/800 đỉnh −14,
  nút đóng son 48 viền trắng 3 góc trên phải (× · chạm ngoài · Esc · quay lại). Cỡ gốc **464 × 826 dọc** (co 0,7888, giữa vùng an toàn) / **792 × 632 ngang** (co 0,58, đỉnh 14, hai trang).
  Mở → cảnh dừng như Túi đồ.
- **Cột tab phải** (dọc 72 / ngang 79, ô 66 cao, bo phải 14, chọn = son + lệch trái 8): **Đang làm** (phụ "{n} việc", chấm son 20 = số việc trả được) · **Đã xong** · **Danh hiệu** (phụ = danh hiệu đang đeo).
- **Đầu sổ** (ô `#F3E9D8` viền `#D6BC9C` bo 12): chip ngọc "Mục tiêu: HSK n" (nền `#DDEFE5` viền `#3E8C6A` chữ jade 12/800) · "Đang đeo" + biển danh hiệu 0,62 ·
  "Chương n" 17/800 + "· đã xong x / y chương" 12 + % ngọc · vạch ngọc 8. Chưa có mục tiêu → chip xám "Chưa chọn mục tiêu" + "Lên **Học Đường** gặp Mặc Ông để chọn".
- **Tiêu đề mục** "NHIỆM VỤ CHÍNH" / "VIỆC PHỤ" 11,5/800 son đậm giãn 0,08em + gạch `#D6BC9C` + số việc bên phải.
- **Dòng chương đang làm**: thẻ `#FFF7F1` viền son 2 + quầng 4 son 12 %, bo 12: tên 14,5/800 · huy hiệu "Theo dõi" (mắt, ngọc) · "x / y bước ›" · vùng · "Nhận {biển}" · vạch son 5 ·
  ô trắng bước hiện tại (chấm son 8 + chữ 12,5/700 + số đếm son 800).
- **Chương khoá**: `#EFE6D8` nét đứt `#CDB898`, ổ khoá trong tròn 30, chữ `#8E7B64`, phải "Xong Chương n để mở". **Chương Sắp có**: mờ 70 %, đồng hồ cát, nhãn "Sắp có" — không khoá chương sau (R-NHIEM-4).
  **Chương xong** (tab Đã xong): tròn ngọc ✓ 30 + biển danh hiệu nhận được 0,55.
- **Việc phụ**: gom theo **nơi** (thanh "⌄ {nơi}" 12/800 thu gọn được); dòng trắng bo 11: ảnh NPC tròn 30 viền gỗ · "NPC · nơi" 10,5/700 · việc 12,5/800 · phải: số đếm son / dấu "?" 22 (trả được — dòng nền son nhạt viền son) / "Sắp có" / ✓ (Đã xong).
- **Trống** (`so-trong-doc`): Chương 0 "Lên Học Đường gặp Mặc Ông" đang theo dõi sẵn + lời Mặc Ông (avatar 40 viền gỗ + bóng thoại `#F3E9D8`) + Việc phụ trống = khung nét đứt "NPC có dấu ! đang có việc cho con".
- **Dài** (`so-dai-doc`): cuộn dọc trong trang giấy, mờ dần đáy 70, thanh cuộn 4.
- **Thẻ chi tiết** (`chi-tiet-doc`; ngang = trang phải): "‹ Nhiệm vụ" + "x / y bước" · tên 19/800 · nơi · ô giao việc (Mặc Ông avatar 36, tên son, ghim nơi) + **Phần thưởng** (biển danh hiệu + "+50 Văn tiền") ·
  **CÁC BƯỚC**: tròn 24 — ✓ ngọc · **đang làm** (số trắng trên son + quầng, dòng nền `#FFF1EA` viền `#F2B6A4`, vạch + "12 / 25 buổi") · chưa tới (vòng giấy viền `#D6BC9C`) · Sắp có (đồng hồ cát, mờ, nhãn) ·
  đáy: nút son **"Theo dõi"** / "Đang theo dõi" (mắt; chạm lại = bỏ) + nút giấy viền son **"Đi tới"** (bản đồ) = mở bản đồ lớn / truyền tống chỉ nơi đó, không tự dịch chuyển.
- **Danh hiệu** (`danh-hieu-doc`): "Danh hiệu 3 / 9 · thang khoa cử"; lưới 3 × 3 (Đệ tử nhập môn · Đồng sinh · Tú tài · Cử nhân · Cống sĩ · Tiến sĩ · Thám hoa · Bảng nhãn · Trạng nguyên), mỗi ô biển + chương mở;
  chưa có = biển xám + ổ khoá; đang đeo = viền son + nhãn "Đang đeo". Chạm biển đã có → xem trước nhãn tên trên cảnh + nút giấy "Đeo {tên}". Mặc định đeo danh hiệu cao nhất.
- **Đạt mục tiêu** (`dat-muc-tieu-doc`): ô kem "MỤC TIÊU / HSK n" Lora 34 ngọc + "6 / 6 chương · 41 bước · 9 việc phụ" + biển danh hiệu 1,2 + ấn tròn son "ĐẠT" 70 xoay −12° · lời Mặc Ông ·
  TIẾP THEO (chương kế, mở khi nâng) · nút son "Nâng mục tiêu: HSK n+1" (= Đi tới Học Đường) + giấy "Để sau".

### (B) Khung nhiệm vụ góc màn (R-NHIEM-11)
- Chỗ: **ngay dưới bản đồ nhỏ**, cùng mép trái — dọc trái 16 đỉnh 211 rộng 200 · ngang trái 56 đỉnh 146 rộng 206 (**ngang chỉ dòng chương chính**, việc phụ ẩn — không chạm joystick 262) · máy trái 24 đỉnh 196 rộng 236.
- Chất liệu: giấy kính `rgba(251,245,234,.94)` viền `#D6BC9C` 1,5 bo 12, bóng `0 4 12 rgba(36,50,58,.22)`, đệm 8 10 9, khoảng 6.
- Đầu: hình sổ 20 + "Nhiệm vụ" 11,5/800 son đậm + chấm son 16 số việc trả được + tai "‹" 20 (thu gọn).
- Dòng chính: tên chương 10,5/700 muted + mắt ngọc · bước hiện tại 12,5/800 (tối đa 2 dòng rồi "…") · số đếm son 12/800 · vạch son 5. Việc phụ (tối đa 2): chấm vàng 6 + 11,5/600 cắt "…" + số đếm.
- Trạng thái (`khung-trang-thai`): 1 đang theo dõi chương · 2 có việc phụ · 3 việc phụ trả được (dòng nền son nhạt + "?" 16 + "Về báo {NPC}") · 3b chương trả được (ô son nhạt viền + "?" 22 "Về báo Mặc Ông", đẩy việc phụ) ·
  4 chương chờ nội dung (mờ + "Sắp có" + "Làm việc phụ trong lúc chờ") · 5 chưa chọn mục tiêu ("!" 22 + "Lên Học Đường gặp Mặc Ông") · 6 không còn việc (✓ "Đã đạt mục tiêu HSK n" + "Nâng mục tiêu ở Học Đường") ·
  7 thu gọn (tròn 44 + hình sổ 30 + chấm son + tai "›" như tai thanh công cụ R-THANH-3; nhớ trạng thái) · 8 dòng dài (line-clamp 2).
- Chạm khung → mở sổ (Đang làm, cuộn tới việc theo dõi). Ẩn cùng lúc bản đồ nhỏ (R-BANDO-1). Máy tính: phím **N** mở / đóng sổ (đề xuất — kiểm trùng `phimNut.ts`).

### (C) Dấu "!" / "?" trên đầu NPC (R-NHIEM-9)
- "!" có việc mới: tròn `linear-gradient(#FFE08A,#E6B33E)` viền trắng 3, chữ "!" 900 `#5B3B10` · "?" trả được: tròn `linear-gradient(#F0745A,#E0533B)`, chữ trắng. Cỡ 36 dọc / 32 ngang / 40 máy, cách đỉnh đầu 6, nhún 4 px chu kỳ 1,6 s.
- "?" ưu tiên hơn "!". Việc đã nhận chưa xong: không dấu. Chủ trò có bong bóng trò (R-TRO-1): dấu thành huy hiệu 30 gắn góc trên phải bong bóng. Nút "Nói chuyện" dưới chân không chạm dấu; bong bóng chat hiện → dấu lên trên bong bóng.
- NPC "?" ngoài màn trong 25 m (chỉ khi không theo dõi việc nào): dấu 26 ở mép màn + mũi nhọn son. "!" ngoài màn không hiện ở mép.

### (D) Bản đồ + mũi tên (`ban-do`)
- Bản đồ nhỏ: "!" / "?" tròn 16 ở chỗ NPC; đích theo dõi (màu **ngọc**) — trong khung: vòng 26 + cờ + quầng; ngoài khung: ghim tròn 20 ở mép + mũi nhọn hướng. Bản đồ lớn: vòng 34 + cờ + nhãn "{nơi} · {bước}"; "!" / "?" 22.
- Mũi tên chỉ khi **Theo dõi**: hai chữ V ngọc (26 + 20 mờ) nằm trên đất quanh chân, cách 34, quay về đích; ≤ 5 m tắt. Đích ngoài màn: tròn ngọc 34 ở mép + chevron xoay + "{nơi} · {m} m".
  Đích ở cảnh khác: chỉ về cổng / Truyền Tống Đài gần nhất, nhãn "Ở {vùng}". Ẩn khi ẩn bản đồ nhỏ.

### (E) Thông báo (bộ V-201, không viên thuốc đỉnh màn)
- **Danh hiệu mới** (`bao-danh-hieu-*`): kiểu sự kiện — vầng sáng + 6 sao + biển danh hiệu cỡ 1,5 / 1,25 / 1,75 × ở khe sự kiện (195;300 · 422;124 · 640;250), "Danh hiệu mới: {tên}" 22 / 19 / 26 (tên vàng `#FFE08A`)
  + dòng "Xong Chương n · HSK … · +50 Văn tiền" → bay theo vệt vàng vào **khung nhiệm vụ góc màn** (thu gọn → vào hình tròn). Đạt mục tiêu: cùng kiểu, chạm khung mở trang Đạt mục tiêu.
- **Nhận việc / xong bước / trả được** (`bao-tin-doc`): dòng thông tin V-201 (16/700 dọc, y 400) + dấu 30 bên trái ("!" · ✓ ngọc · "?") + dòng phụ 13 ("Bước 1: …" · "Tiếp: …" · "Chương 2 đã đủ bước"). Số đếm khung góc nảy 1,18×.

### (F) Danh hiệu dưới nhãn tên (R-NHIEM-8)
- Tên giữ nguyên. Dòng dưới cách 1: 11/700 `#F3D9A0` viền mực mỏng (Đệ tử nhập môn → Cống sĩ); Tiến sĩ / Thám hoa / Bảng nhãn `#FFE08A` + "◆ … ◆"; Trạng nguyên dải son nhỏ chữ `#FFF3C8`. Chưa có → không dòng.
  Bong bóng chat / biểu cảm neo lên đỉnh khối tên + danh hiệu.

## Điểm trò + bảng Đổi quà ở NPC chủ trò · artboard `DoiQua-{doc,moi-choi-doc,da-doi-doc,xac-nhan-doc,vua-doi-doc,thoai-doc,ngang,xac-nhan-ngang,vua-doi-ngang,thoai-ngang,don-vi,ghi-chu}.dc.html` · từ mục 2026-12-02.2 (phiếu `docs/phieu_thiet_ke/2026-11-24-doi-qua-diem-tro.md`, V-265)

Luật: R-DIEM-1…6 (`docs/testing/quy_tac/DIEM.md`), R-NPC-2, R-HUD-4, R-TIEN-5.

### Hình đơn vị điểm (`DoiQua-don-vi`, SVG `design/icons/diem/diem-*.svg`)
- 6 hình: **Vảy cá** (cam, vảy hình giọt có hoa văn vảy) · **Bọt biển** (3 bọt lam nhạt) · **Hạt ngọc** (hạt ngọc lục có lỗ + dây) · **Ngọc trai** (ngọc trắng hồng trên vỏ) ·
  **Quân cờ** (quân đen + trắng chồng) · **Nốt nhạc** (nốt đôi lục trúc). viewBox 24, nét 1,4 cùng tông đậm, 1–2 màu + điểm sáng trắng trên trái, bóng `drop-shadow(0 1 1 rgba(60,36,20,.28))` (≥ 24: 0 2 2).
- **Không đặt trên đĩa tròn**, không lỗ vuông — đĩa vàng lỗ vuông chỉ dành Văn tiền. Cỡ 18–22 trên dòng chữ, 26–32 đầu bảng quà.
- Trò mới: một vật nhận ra ngay của trò, ≤ 3 phần, cùng nét + điểm sáng.

### Dòng điểm trên thẻ kết quả (mọi trò: Cờ caro, Đàn cầm, 4 trò Cung Ngọc — thay "+n Văn tiền")
- (a) hình 22 + "+n {đơn vị}" 16/800 · (b) **gộp** + dòng phụ "gồm n sao mới" 12/700 muted · (c) chạm trần: "+n {đơn vị}" + "· Hôm nay đã đủ 30" ngọc ·
  (d) đủ trần từ trước: "Hôm nay đã đủ 30 {đơn vị}" mờ, không dấu + · (e) thua trò có sao: không dòng · (f) thua cờ "+1 Quân cờ" · (g) Đàn cầm "+3 Nốt nhạc".
- Nhận điểm **chỉ là dòng trên thẻ** — không bay khi về cảnh (xu Văn tiền giữ hiệu ứng bay riêng).
- Màn chọn màn Cung Ngọc (`TroCungNgoc-chon-man-diem-ngang`): viên kem trên trái (x 59 y 14, cùng chất nút phân trang) — hình 26 + số 15/800 + tên đơn vị 11 + "Hôm nay n / 30" 10. **Không** có nút Đổi quà ở đây.
  Cờ caro / Đàn cầm: điểm chỉ ở thẻ kết quả + bảng quà.

### Bảng Đổi quà
- Mở: thoại NPC chủ trò → "Đổi quà" (khung thoại đóng, bảng mở, nhân vật đứng yên). Đóng: × · Esc · quay lại → đứng trước NPC. Nền cảnh tối 42 %.
- **Khung**: gỗ `linear-gradient(#A8714A,#7E4F31)` đệm 10 (ngang 8) bo 22 + giấy `#FBF5EA` bo 15; Thung Trúc khung `linear-gradient(#8DB873,#5F8F4E)`.
  **Băng tên** "Quà {trò}" Lora 700 theo vùng: Long Cung = ô đề mây son–kem cắt từ bộ trò 2026-11-24.2 (rộng 230 dọc / 210 ngang, chữ `#8A3B2A`); Thung Trúc = băng trúc lục viền `#4F7F43`;
  Kỳ Văn Uyển = biển gỗ treo (cắt từ màn Câu cá). Nút đóng = nút son × của bộ trò 46, góc trên phải (−12; −14).
- Chỗ: dọc x 14 y 92, 362 × 700 · ngang x 68 y 34, 708 × 334.
- **Đầu bảng**: chân dung NPC tròn 50 (ngang 40) viền gỗ 3 + tên 13,5/800 + nơi 11 muted; ô giấy `#F3E9D8` viền `#D6BC9C` bo 12 bên phải: hình đơn vị 28 + số 20/800 · "Hôm nay n / 30" 10,5 + vạch ngọc 44 × 5
  (đủ → "Hôm nay đã đủ 30" ngọc). Dọc: "{n} MÓN" son 11,5/800 + các loại + gạch.
- **Thẻ món** — dọc: thẻ nằm (trắng bo 14 viền `#EADBC4` bóng 0 2 0): ô hình 74 · nhãn loại · tên 13,5/800 (2 dòng) · dòng phụ 11 · cột phải 96: giá (hình 18 + số 15/800) + nút 34.
  Ngang: 5 thẻ đứng ≤ 150 (ô hình 54 cao). **Nhãn loại** viên 10/800: Trang phục `#EADCF3`/`#6B4A86` · Trong nhà `#F8E3CF`/`#8A4E22` · Vườn `#DDEFD8`/`#2F6A33` · Vật nuôi `#D8ECF4`/`#2C6A86`.
- Nút: **Đổi** ngọc `jade` (như "Mua") · **Còn thiếu n** + hình đơn vị (nét đứt `#D9A28F`, chữ son) · **Đã có ✓** (nền `#E4F0E9` chữ jade). Dòng phụ: trang phục "Đổi một lần" / "Đã đổi · mặc ở Túi đồ";
  trang trí "Trong túi: n"; vật nuôi "Trong kho: n". Không tab (≤ 5 món). Chân bảng dọc: "{đơn vị} chỉ đổi quà {trò} · không đổi ra Văn tiền".
- Mới chơi (0 điểm): mọi thẻ "Còn thiếu", ô gợi ý nét đứt "Chơi {trò} để có {đơn vị} — mỗi sao 1, sao mới thêm 1, tối đa 30 mỗi ngày."
- **Xác nhận** (= hộp xác nhận sách mẫu): kem `#FBF3E1` viền gỗ 4 `#B07A50` bo 20, dọc rộng 330 / ngang 420: ô hình + "Đổi {món}?" 18/800 + nơi nhận 11,5; gạch đứt; Đang có / Giá (−, son) / Còn lại có hình đơn vị; "Thôi" (trắng viền) · "Đổi · n" (ngọc + hình đơn vị).
- **Vừa đổi**: thông báo sự kiện V-201 giữa bảng (vầng sáng + sao + hình món 96 / 80, "Đã đổi {món}" + nơi nhận có biểu tượng) — **không bay**; tan xong số đầu bảng trừ, dòng phụ thẻ nảy 1,18×.
  Nơi nhận: trang phục "Mặc ở Túi đồ" · trang trí "Trong túi · về nhà để đặt" · vật nuôi "Vào Kho nông trại".
- **Thoại** (khung thoại có sẵn): lựa chọn "Chơi {trò}" · "{Trò} chơi thế nào?" · **"Đổi quà"** (hình đơn vị 20 thay chấm vàng + số đang có muted bên phải) · "Tạm biệt". Dọc cao 46, ngang 40 (cột 270) — vừa 4 dòng.
- Hình món: chờ phiếu concept `2026-11-24-concept-qua-diem-tro.md` (ô giữ chỗ "hình chờ concept").

## Trò Cung Ngọc — thẻ kết quả, đúng / sai, rời ván, đang biên soạn, nút nhạc / tiếng · artboard `TroCungNgoc-{ket-qua-3-sao,ket-qua-1-sao,ket-qua-khong-sao-moi,ket-qua-du-thuong,ket-qua-thua,dung,sai,roi-van,bien-soan,chon-man-diem}-ngang.dc.html`, `TroCungNgoc-nut-trang-thai.dc.html` · từ mục 2026-12-02.2 (phiếu `docs/phieu_thiet_ke/2026-11-24-tro-cung-ngoc-ket-qua.md`, V-262 / V-263)

Chỉ ngang 844 × 390 (R-TRO-9). Chi tiết cắt từ bộ ảnh 2026-11-24.2 (ô đề mây, ô điểm ngọc trai, nút ×, vỏ sò, móc câu, biển gỗ, phân trang). Luật R-TRO-3/4/12…15, R-DIEM-2/3.

- **Thẻ kết quả** 600 × 340 tại x 122 y 30, nền cảnh tối `rgba(20,50,60,.38)`: kem `#FBF3E1` viền 3 `#E7B98F` + chỉ trong `#FFF9EE` / `#F3D2B4`, bo 26.
  Tiêu đề trong **ô đề mây** 290 × 76 chồng mép trên (−24): "Hoàn thành!" Lora 26 `#8A3B2A` / "Hết mồi câu" · "Hết ngọc hộ mệnh" 22. Chip "Câu cá · Màn n" 11,5/800 trên trái.
- Cột trái 210: 3 sao (giữa 64, hai bên 50, vàng `#FFD84A` viền `#C98A1E` bóng cam / xám `#D5DBDE`) bật 120 / 250 / 380 ms; "x / 10 câu đúng" 22/800; **dòng điểm** đơn vị trò (ô trắng viền `#EED6BC`).
- Cột phải: (thua) ô **"Đáp án câu vừa rồi"** nền `#FFF0EA` viền `#F2B6A4`: nhãn 10,5 son + chữ Hán 22 + pinyin · nghĩa + loa; **"Từ trong ván"** khung trắng cuộn: chữ Hán 18 · pinyin Lora nghiêng 13 · nghĩa 12,5 · loa 15;
  từ sai chữ son + viên "sai" son 10/800.
- Nút (đáy, giữa, cách 12): thắng **"Màn sau"** son (nút son: `linear-gradient(#F68A78,#D44A3A)` viền kem 2,5 + viền ngoài `#B0473A` + bóng đáy) · "Chơi lại" · "Chọn màn" kem (`#FFFBF1→#F6E8CF` viền `#C99D74`);
  thua **"Chơi lại"** son · "Chọn màn".
- **Pháo giấy** khi thắng: 26 mảnh 5×7 / 7×11 màu san hô `#F07A6A` · vàng `#FFD84A` · ngọc biển `#4FC3B5` · hồng `#F5A8C0` · kem `#FFF3D6` + 6 bong bóng trong; rơi 1,3–1,84 s.
- **Đúng** (≤ 0,6 s): quầng ngọc `#3FB27F` quanh biển đề mờ dần; cá đúng nổi lên + 3 lấp lánh; "+1" ngọc nảy dưới ô điểm; viên "Chính xác! {pinyin} · {nghĩa}" (nền `#E5F6EC` viền ngọc) dưới biển đề 1,3 s.
  **Sai**: quầng son; móc câu cuối chuyển xám (rung 0,3 s + quầng son, "−1"); cá sai lắc + mờ 60 % rồi bơi đi; viên "Chưa đúng, thử lại nhé!" (nền `#FFE9E4` viền son).
- **Rời ván?** (bấm × giữa ván): thẻ kem 320 giữa màn + ô đề mây "Rời ván?"; "Ván này không được tính." 15 + dòng phụ "Đang câu được x / 10 — sao và điểm sẽ mất."; **"Ở lại"** son · "Rời ván" kem.
- **Đang biên soạn**: màn chọn màn rỗng (ẩn vỏ sò, dây, phân trang) + thẻ kem: vỏ sò xám + "Đang biên soạn — sắp có" 18/800 + lời gợi ý. Nút vào trò ở cột phải: mờ 55 % + xám, huy hiệu đồng hồ cát 20, nhãn "Đang biên soạn".
- **Nhạc / Tiếng**: tròn 34 kem (`#FFF8E8→#F1DDB9`) viền `#C99D74` 2 + bóng 2, dưới nút ×; bật = hình nâu; tắt = hình nhạt + gạch son chéo 26.
- Bỏ màn đếm bắt đầu ván (mục 5 tuỳ chọn).

## Câu nghe (R-TU-2 b / e) trên bảng buổi giảng + nút loa 3 trạng thái · artboard `CauNghe-{hoi-b-doc,hoi-b-dung-doc,hoi-e-sai-doc,kiem-tra-b-doc,hoi-b-ngang,kiem-tra-e-ngang,ghi-chu}.dc.html`, `NutLoa-trang-thai.dc.html` · từ mục 2026-12-02.3 (phiếu `docs/phieu_thiet_ke/2026-11-17-hoc-tu-vung.md`, phần còn lại)

Bổ sung mục "Buổi giảng" (khung, bảng 356 × 240, HUD giữ nguyên). Luật: R-TU-2, R-AM-5, R-LOP-4, R-LOP-8.

- **Đề câu nghe** (không chữ Hán): **loa phấn** 34 (hệ bảng; viewBox 57 × 30, nét phấn 2,2) tại (12; 30) + đề Lora nghiêng 21 "Nghe — nghĩa là gì?" (b) / "Nghe — chữ nào?" (e) tại (86; 34)
  + dòng mờ 11 "thầy đang đọc…" / "chạm loa trên bảng để nghe lại". Đang đọc: hai sóng phấn vàng `#EBD38A` + sóng thứ ba mờ + 3 chấm. Chạm loa trên bảng = đọc lại.
- Thầy đọc **âm Trung 2 lần** (cách 0,8 s), không nói nghĩa. HUD: nút "Nghe lại" đổi thành loa + **vòng ngọc chạy** quanh nút, nhãn **"Đang đọc đề"**; chữ trên cảnh "Câu hỏi i / q · thầy đang đọc đề".
- 4 ô: b = 4 nghĩa (15/700) · e = 4 chữ Hán (22) — cùng ô phấn 164 × 44.
- **Câu hỏi xen** trả lời xong: chữ Hán hiện ở chỗ đề (34; đúng = phấn xanh) + "nghĩa là gì?" / "— chữ nào?" mờ + loa phấn nhỏ 26 bên phải; đúng: dòng xanh "pinyin · nghĩa"; sai: như câu chữ
  (ô chọn hồng ✗, ô đúng xanh ✓, dòng vàng "<Hán> <pinyin> = <nghĩa>" + gạch chân). Thầy đọc lại âm một lần.
- **Bài kiểm tra**: loa phấn 30 tại (12; 42) + đề tại (78; 46); câu mở lần đầu tự đọc 1 lần, lật lại câu đã làm không tự đọc; "Nghe đề" đọc lại không giới hạn; ô chọn viền vàng, không báo đúng / sai, không lộ chữ.
- **Nút loa dùng chung** (`NutLoa-trang-thai`): tròn kem `radial-gradient(#FFFAF0,#F3E7D2)` viền `#D2B38F` (3 ở cỡ 50 / 2,5 ở cỡ 36) + bóng đáy cùng màu, loa nâu `#5B3B26` 46 %.
  **Chờ** · **Đang phát** = viền `#B98B5E` + vòng son `#E0533B` chạy quanh (0,9 s / vòng), chạm = phát lại từ đầu · **Không có âm** = nền `#EFE8DC` viền `#DDD0BC`, không bóng, loa gạch `#BBAE9C`, không chạm, nhãn đọc màn hình "Chưa có âm".
  Cỡ: loa từ 50, loa câu / dòng 36 (vùng chạm ≥ 44). Mỗi lúc một âm — loa khác về "Chờ".
- **"Nói theo"** không có âm: nền `#EFE3D6` viền nét đứt `#D9BFA6`, chữ `#B9A48E` + "Chưa có âm" phải.
- Loa phấn không có âm (chỉ phòng lỗi tải): mờ 35 % + gạch hồng. Từ không có âm → không ra câu nghe.
- Phần phiếu đã bị thay (không vẽ): màn bài từ, "Từ đã học", ô cuộn Tĩnh toạ, Trúc Lão, màn ôn OnTap (R-ON-1…5 đã bỏ).

## Sổ nhiệm vụ — làm lại (một màn, một việc nổi) · artboard `SoNhiemVu-{trong-doc,doc,dai-doc,chi-duong-doc,cac-buoc-doc,chuong-doc,tra-doc,dat-muc-tieu-doc,thanh-tich-doc,trong-ngang,ngang,cac-buoc-ngang,thanh-tich-ngang,nhu-cau,ghi-chu}.dc.html` · từ mục 2026-12-03.3 (phiếu `docs/phieu_thiet_ke/2026-12-03-so-nhiem-vu-lam-lai.md`, V-283)

**Thay phần (A) Sổ nhiệm vụ** của mục "Nhiệm vụ — …" (2026-12-02.1, artboard `NhiemVu-so-*`, `NhiemVu-chi-tiet-doc`, `NhiemVu-danh-hieu-doc`, `NhiemVu-dat-muc-tieu-doc`). Khung góc màn, dấu "!" / "?", bản đồ,
thông báo, danh hiệu dưới tên giữ nguyên. Bảng `SoNhiemVu-nhu-cau` = 9 câu người chơi tự hỏi khi mở sổ → chỗ sổ trả lời (cơ sở thiết kế).

- **Khung**: sổ Lớp học (gỗ đệm 20 bo 28, giấy `#FBF5EA` bo 17, dải son tên "Nhiệm vụ", nút đóng son 48) **không cột tab**. Dọc 464 × 826 co 0,7888; **ngang 1180 × 572 co 0,62** (đỉnh 18),
  hai trang khác vai. Mở bằng chạm khung góc màn / phím L; đóng × · chạm ngoài · Esc · quay lại. Cảnh dừng như Túi đồ.
- **Một màn, đọc từ trên xuống** (dọc): (1) dòng trên: chip ngọc **"Mục tiêu HSK n"** (nền `#DDEFE5` viền `#3E8C6A` 12,5/800) + biển danh hiệu đang đeo 0,58 + nút viên trắng
  **"Thành tích"** (cao 36, viền `#E2C79F`, biểu tượng cúp son; chấm son 18 khi có danh hiệu mới chưa xem) · (2) thẻ **VIỆC BÂY GIỜ** · (3) **VIỆC PHỤ** · (4) dòng **"Chương khác"** (chỉ khi có
  chương chờ nội dung / chưa mở). Không %, không "đã xong x / y chương", không dải đường học (người dùng bỏ).
- **Thẻ VIỆC BÂY GIỜ** (nền trắng, viền son 2, quầng 4 son 8 %, bo 16, đệm 14, khoảng 10) — **6 dòng, mỗi dòng một ý**:
  1. "VIỆC BÂY GIỜ" son 12/800 giãn 0,06em + "· Chương n · HSK m" muted 12/700;
  2. bước hiện tại **21/800** mực;
  3. (khi bước có đếm) vạch son 8 bo tròn + số đếm son 15/800 ("12 / 25 buổi");
  4. **một câu cách làm** 14/600 muted, có tên nơi ("Vào lớp ở Học Đường, mỗi buổi khoảng 5 phút.") — câu mẫu theo loại bước (R-NHIEM-3);
  5. **dòng chỉ đường**: mũi tên đang bật (mặc định cho việc chính) → dòng ngọc nhạt `#E4F0E9` cao 40 bo 12 "➤ Mũi tên đang chỉ tới **{nơi}**" 13,5/700 + viên trắng "Tắt";
     đã tắt / đang chỉ việc khác → nút son cao 46 "➤ Chỉ đường tới {nơi}" 16/800. Bước không có nơi → không dòng này;
  6. gạch đứt + "Xem các bước · x / y" son 13/800 + mũi ⌄ (≥ 44 chạm) → mở **ngay trong thẻ**: danh sách bước 4 trạng thái (tròn 24: ✓ ngọc · đang làm son + quầng + số đếm ·
     chưa tới vòng giấy · Sắp có đồng hồ cát mờ + nhãn) + "Xong chương nhận {biển danh hiệu}".
  Xong chương: nhãn "XONG CHƯƠNG" + dấu "?" 18, bước "Về báo Mặc Ông", dòng "Nhận danh hiệu {biển 0,7}", câu "Nói chuyện với Mặc Ông, chọn "Thưa thầy, con đã xong chương"."
- **Việc phụ**: nhóm **"Bạn đang ở đây"** (viên ngọc nhạt + biểu tượng định vị) **{VÙNG}** trước, rồi **"NƠI KHÁC"**; tiêu đề son 12,5/800 + số việc + gạch. Dòng (min 52, bo 13, viền `#EADBC4`):
  ảnh NPC tròn 34 viền gỗ · việc 14/800 · biểu tượng loại 12 + "NPC · nơi" 11,5 · **một** chỉ số: số đếm son 14/800 / viên son "? Trả việc" (+ dòng "Nói với {NPC}", viền son, xếp đầu nhóm) /
  "Sắp có" · mũi ›. Chạm dòng → mở tại chỗ (viền ngọc 2 + quầng): vạch + đếm, câu cách làm, dòng chỉ đường. **Một việc chỉ đường một lúc** — bật ở việc phụ thì thẻ chính về nút son.
- **Dài** (≥ 10 việc phụ): cuộn trong trang giấy, mờ đáy 80, thanh cuộn 4; thẻ chính luôn ở đầu.
- **Chương khác**: dòng nét đứt `#CDB898` nền `#F7F0E4` "🔒 Chương khác · 1 đang chờ nội dung" + "Xem ⌄"; mở: thẻ con — chờ nội dung = tròn vàng nhạt + đồng hồ cát + lý do
  ("Chỉ còn bài kiểm tra HSK 4 — đang soạn (Sắp có). Chương sau đã mở…"); chưa mở = ổ khoá + "Xong Chương n để mở".
- **Rỗng** (chưa chọn mục tiêu): dòng trên "Chưa có danh hiệu" + Thành tích; thẻ "Lên Học Đường gặp Mặc Ông" + câu "Nói chuyện với Mặc Ông — thầy hỏi con muốn thi tới HSK mấy." + chỉ đường;
  VIỆC PHỤ = ô nét đứt dấu "!" 26 "Gặp NPC có dấu ! trên đầu để nhận việc phụ."
- **Đạt mục tiêu**: ô kem "ĐÃ ĐẠT MỤC TIÊU / HSK n" Lora 36 ngọc + biển danh hiệu 1,15 + "8 chương · 52 bước · n từ đã nhặt" + ấn son "ĐẠT"; lời Mặc Ông; nút son "Nâng mục tiêu: HSK …"
  (= chỉ đường tới Mặc Ông) + giấy "Để sau".
- **Thành tích** (trang riêng, tiêu đề dải son "Thành tích", "‹ Nhiệm vụ" quay lại): **Danh hiệu** lưới 3 × 3 (có = biển gỗ 0,6 · chưa có = biển xám + ổ khoá · đang đeo = viền son + nhãn
  "Đang đeo"); chạm biển đã có → ô xem trước nhãn tên trên cảnh + nút "Đeo {tên}"; **Đã xong**: dòng ✓ ngọc 26 + chương + nơi + biển danh hiệu; "Xem thêm n việc đã xong".
- **Ngang**: trái = dòng trên + thẻ VIỆC BÂY GIỜ (không dải bước); phải = VIỆC PHỤ (+ Chương khác) **hoặc** "CÁC BƯỚC · CHƯƠNG n" (khi mở) + ô giao việc (Mặc Ông) + danh hiệu sẽ nhận.
  Thành tích ngang: trái danh hiệu + xem trước, phải đã xong.
- Chuỗi mới: `questNow*`, `questTrack*`, `questSteps*`, `questAchievements`, `questHere`, `questElsewhere`, `questOtherChapters` (l10n). Luật chạm: R-NHIEM-8, R-NHIEM-9, R-NHIEM-11 (đề xuất ở CHANGELOG).

## Lớp thầy vùng (Thung Trúc · Lão Trúc) — trang khoá HSK n với bài 4 bước + Ấn trúc, thử thách đạt / chưa đạt, giấy chứng nhận bản vùng · artboard `LopVung-{khoa-ngang,khoa-doc,thu-thach-dat-ngang,thu-thach-chua-dat-ngang,thu-thach-dat-doc,chung-chi-ngang}.dc.html` · từ mục 2026-12-06.4 (phiếu `docs/phieu_thiet_ke/2026-12-06-vong-hoc-thung-truc.md`, V-353)

Mở khi chọn "Vào lớp" trong thoại thầy vùng. **Cùng khung sổ "Giấy + son"** của mục "Lớp học HSK" (nền ảnh lớp, sổ hai trang, nút đóng son,
cột tab mép phải) — chỉ ghi phần khác. Màn **ngang trước** (màn ngang là chính), dọc sau. Luật: R-VONG-1…4, R-LOP-4/5, R-HUD-4/5.

- **Màu khoá thầy vùng = trúc** `lop-truc` `#4E8F4A` (bóng `#356A33`): băng tiêu đề "HSK 1 · Lão Trúc", tab đang chọn, nấc bước xong, nút
  chính. Son `#E0533B` chỉ cho Ấn trúc + nút "Thi ngay". Nền thử thách / chứng chỉ: ảnh rừng trúc (`design/screens/Canh-rung-truc-dinh.png`, giữ chỗ).
- **Cột tab** mép phải: `HSK 1` (Đang học · Đã đạt ✓) · `HSK 2` (Khoá — mờ, chưa xong HSK 1 · Chưa học). Ô ngang 89 × 72, dọc 82 × 72.
- **Dòng Sổ tiến độ** (R-VONG-4) đầu trang trái: nhãn "SỔ TIẾN ĐỘ" · "3 / 40 bài" · "· 46 / 500 từ đã gặp" · Ấn trúc nhỏ + số · hai vạch
  mảnh "Bài" / "Từ" · "Thi lên cấp: chưa" (hoặc "đạt 26 / 30") · nút viên son "Thi ngay" (R-LOP-4: thi bất cứ lúc nào).
- **Danh sách bài** — trang **10 bài** ("Bài 1 – 10", mũi ‹ › + chấm trang: HSK 1 = 4 trang, HSK 2 = 7 trang), lưới **4 cột** ô 66 × 70 (ngang) /
  4 cột theo bề dọc. Mỗi ô: số bài to + chủ đề 2 dòng (tên thật `web/src/zones/giaoTrinh/hsk12.ts`) + **4 nấc bước** (chấm 7, theo thứ tự
  Nghe giảng · Trò 1 · Trò 2 · Thử thách: xong = trúc đặc · đang tới = vòng son · khoá = xám nhạt).
  Trạng thái ô: **xong** — Ấn trúc nhỏ góc phải trên, 4 nấc đặc; **đang học** — viền son 2, nhãn "Học tiếp"; **khoá** — mờ .5 + ổ khoá, không chạm
  (bài trước chưa xong; cấp đã có chứng chỉ → mọi bài mở, R-VONG-1).
- Ô cuối trang cuối **"Thi lên cấp HSK n"** (nét đứt): "30 câu · mở khi xong 40 bài" (khoá) → mở: nút "Thi" (30 câu, đạt 24) → trượt: "Thi lại
  từ mai" (R-LOP-4/5). Dòng chú dưới lưới: "4 nấc: Nghe giảng · Trò 1 · Trò 2 · Thử thách".
- **Trang phải "BÀI KẾ"** (chạm ô bài nào → trang phải hiện bài đó): "Bài 4 · Người quanh ta 3" + "13 từ"; **4 hàng bước** (số tròn + tên + dòng
  phụ + nút nhỏ): 1 Nghe giảng "Đã nghe · 13 từ" [Nghe lại] · 2 Trò 1 "Đã chơi 2 ván" [Chơi lại] · 3 Trò 2 **bước kế** (nền kem đậm, viền son)
  "Bước kế — chơi ít nhất 1 ván" · 4 Thử thách **khoá** "Mở khi đã chơi đủ hai trò · 10 câu, đạt 8". Dưới: chip từ của bài (Hán + pinyin, ngang
  hết ~12 chip, dọc 5 chip + cuộn) và **nút chính trúc** theo bước kế: "Nghe giảng" / "Chơi trò 1 · <tên>" / "Chơi trò 2 · <tên>" / "Thử thách".
  Bài xong: 4 hàng đều "Làm lại" (không thưởng lại).
- Tên trò **tạm** "Trò 1 · Ghép đôi", "Trò 2 · Nghe → chữ" — chờ phiếu `2026-12-06-tro-thung-truc` (code đọc tên từ dữ liệu trò).
- Dọc (`khoa-doc`): sổ một trang — dòng Sổ tiến độ → lưới 10 bài → thẻ "BÀI KẾ" dưới; tab ngang trên đầu sổ.
- **Thử thách** (trên bảng kết của bài kiểm tra, khung như `LopHoc-ket-qua-*`): tiêu đề "Thử thách bài n"; "SỐ CÂU ĐÚNG" **9** / 10 + "cần 8 câu để
  đạt". **Đạt** (`thu-thach-dat-*`): **Ấn trúc lớn** đóng giữa trang — hoạt cảnh rơi + nảy 0,4 s rồi bay thu nhỏ về ô bài trong lưới; lời thầy
  ("Vững như gốc trúc! Ấn trúc bài 4 là của con. Sang bài 5 nhé."); hàng thưởng **chỉ lần đầu đạt** 3 ô: Ấn trúc "bài 4 · đóng vào sổ" · "+10 Văn
  tiền · vào ví" · "Mở bài 5 · <chủ đề>"; nút "Bài kế" (trúc) + "Về lớp". Đạt lại bài đã có ấn: chỉ "Đạt", không ấn, không hàng thưởng.
  **Chưa đạt** (`thu-thach-chua-dat-ngang`, ≤ 7): dấu chữ "CHƯA ĐẠT" viền xám nghiêng; "Cần 8 / 10 — làm lại ngay, đề mới."; lời thầy động viên;
  ô "Chưa có Ấn trúc — Đạt 8 / 10 để nhận Ấn trúc bài n và +10 Văn. Làm lại bao nhiêu lần cũng được."; nút "Làm lại" (đề rút lại ngẫu nhiên) + "Về
  lớp". **Không** liệt kê từ sai, không "ôn" (R-VONG-2, V-206).
- **Giấy chứng nhận bản vùng** (`chung-chi-ngang`): như `LopHoc-chung-chi-*`, đổi: dòng đầu "THUNG TRÚC GIÓ HÁT", "HSK 1 · Sơ cấp", "500 từ · 40
  bài · 40 Ấn trúc · điểm thi 26 / 30", ngày, "Thầy dạy Lão Trúc", **Ấn trúc** thay ấn Học Đường, lá trúc góc giấy. Trang trái: lời thầy + "Giấy cất
  vào Túi đồ · Sách, treo vách được ở Nhà của ta."; nút "Học HSK 2" + "Về lớp". Tab HSK 1 "Đã đạt", HSK 2 "Chưa học". Chứng chỉ cũ của Mặc Ông giữ mẫu cũ.
- Chân dung thầy trên artboard là ảnh Mặc Ông **giữ chỗ** — code dùng chân dung Lão Trúc khi có.
- Chuỗi: khoá `vong*` trong `l10n/vi.arb`. Ảnh: **chưa có ảnh** (xem artboard trên canvas). Nguồn `source/LopVung-*.dc.html`.

## Túi đồ · Sách — khối "Sổ tiến độ HSK" · artboard `TuiDo-so-tien-do-doc.dc.html` · từ mục 2026-12-06.4 (phiếu `2026-12-06-vong-hoc-thung-truc.md` mục 4a)

Sửa từ `LopHoc-tui-do-doc` (ngăn Sách): **đầu ngăn** thêm khối "SỔ TIẾN ĐỘ HSK", dưới là "GIẤY CHỨNG NHẬN" (lưới giấy như cũ). Luật R-VONG-4.
- **Thẻ cấp** (một thẻ / cấp đã bắt đầu): "HSK 1" chip trúc + "Lão Trúc · Thung Trúc"; vạch "46 / 500 từ đã gặp" + vạch "3 / 40 bài"; hàng Ấn trúc
  thu nhỏ (tối đa ~10, thừa "+n") + "3 Ấn trúc"; "Thi lên cấp: chưa" / "đạt 22/11 (26 / 30)". Chạm: đang ở đúng vùng → mở màn lớp thầy cấp đó, nơi
  khác → chỉ xem (không làm gì thêm).
- **Cấp chưa học**: thẻ mờ nét đứt "HSK 2 · Chưa học — gặp Lão Trúc ở Thung Trúc".
- Ngang: chưa vẽ — dùng bố cục ngang của Túi đồ hiện có, khối thẻ cấp xếp 2 cột. Ảnh: chưa có ảnh.

## Lớp Mặc Ông — cột tab 2 khoá "Nhập môn · Bộ thủ" + trang Nhập môn "Đang biên soạn" · artboard `LopHoc-nhap-mon-{ngang,doc}.dc.html` · từ mục 2026-12-06.4 (phiếu `docs/phieu_thiet_ke/2026-12-05-lop-mac-ong-co-ban.md`, V-333)

Thay cột 8 ô (mục "Khoá Bộ thủ …") bằng **2 ô cao** — Mặc Ông chỉ dạy Nhập môn + Bộ thủ (R-LOP-2). Khung sổ, trang Bộ thủ giữ nguyên.
- **Ô tab cao** ngang 96 × 118 / dọc 82 × 100, khe 8, có **hình nhỏ** trên nhãn: Nhập môn = chữ "a" có dấu thanh (pinyin) màu **lam**
  `lop-lam` `#3D6A9E` (bóng `#2A4D76`; thường nền `#E6EEF7` chữ `#2A4D76`); Bộ thủ = khung ngọc như cũ (`#2F8F6A`). Nhãn phụ: Chưa học · Đang học ·
  Đã đạt (✓ son góc) · Đang soạn (mờ .6). Ô đang chọn: nền màu khoá, chữ trắng, viền sáng.
- **Trang Nhập môn**: băng "Khoá Nhập môn" (lam); tiêu đề "Nhập môn · Đang biên soạn"; dòng phụ "Thầy Mặc Ông đang soạn khoá này: pinyin, nét bút,
  cấu tạo chữ. Học Bộ thủ trước nhé."; bong bóng Mặc Ông "Pinyin, nét bút, cách chữ ghép nên — lão soạn kỹ rồi mới dạy. Cháu học Bộ thủ trước đã.";
  hình chồng cuộn (như trang "Đang biên soạn" cũ); "Khoá sẽ dạy" 3 dòng mờ có nhãn "Sắp có": Pinyin (thanh mẫu, vận mẫu, 4 thanh, biến điệu) · Nét
  bút (nét cơ bản, bút thuận — nhận biết) · Cấu tạo chữ (chữ ghép từ bộ thủ và phần chỉ âm); nút ngọc "Sang khoá Bộ thủ".
- **Giấy chứng nhận HSK cũ** (đề xuất, không vẽ thêm): "Xem" ở Túi đồ mở thẳng trang giấy chứng nhận (mẫu `LopHoc-chung-chi-*`), **không cột tab**,
  không nút lộ trình / đăng ký — thay ô tạm "HSK n · Đã đạt" cuối cột (R-LOP-5).
- Ảnh: chưa có ảnh. Nguồn `source/LopHoc-nhap-mon-*.dc.html`.

## Nút nổi hành động — một kiểu "giấy kem" cho mọi nút gần vật · artboard `NutNoi-{truyen-tong-ngang,noi-chuyen-ngang,dem-ngang,doc,trang-thai}.dc.html` · từ mục 2026-12-06.5 (phiếu `docs/phieu_thiet_ke/2026-12-06-nut-noi-hanh-dong.md`, V-340)

**Thay** kiểu viên ngọc đậm + huy hiệu E chìa góc (mục "Nút hành động" `HUD-hanh-dong-*`, `NutNgoi-*` — phần nút nổi). Áp cho: truyền tống / cổng
("Đi …", "Về …", "Về nhà", "Vào nhà", "Ra sân"), "Ngồi", "Nói chuyện" (+ nhãn tên NPC), "Cho cá ăn", "Cách chơi" (+ tên trò), "Nghe lại bia" (chỉ hình),
nút vườn / nông trại / hái măng. Không đổi: cụm nút tròn góc (Nhảy / Chào / Tĩnh toạ), nút Ngồi ôn, nút đóng bản đồ. Luật: R-HANH-4, R-NGOI-1, R-NPC-2,
R-DIEU-9/10, R-MAN-1, R-HUD-4. Hướng chọn từ 3 ảnh mẫu Gemini (`design/concept/nut-noi-hanh-dong/huong-{a,b,c}-*.png`) — người dùng chọn **A**.

- **Thân**: viên cao **46**, bo 23, nền `float-paper` `linear-gradient(#FFFBF1,#F4E8D0)`, viền `gold` #D4A64A 1,5, bóng `0 4px 10px rgba(36,30,20,.28),
  0 1px 2px rgba(36,30,20,.30)` + sáng trong `inset 0 1px 0 #fff`. Không kính mờ (đọc rõ trên tuyết sáng lẫn đêm).
- **Huy hiệu hình**: tròn 40, cách mép trái 2, nền `radial-gradient(circle at 35% 30%,#3F7663,#2B5446 70%)` (jade), viền gold 2; hình nét trắng 20
  (nét 1,9): cuộn bản đồ (đi / về nơi khác) · mái nhà (Về nhà) · cánh cửa (Vào nhà) · cửa + mũi tên (Ra sân) · ghế (Ngồi) · bong bóng 3 chấm (Nói
  chuyện) · cá (Cho cá ăn) · dấu hỏi tròn (Cách chơi) · loa (Nghe lại bia).
- **Chữ**: Be Vietnam Pro 700 / 15, `float-ink` #3A2E26, cách huy hiệu 9; lề phải **8** khi có phím E, **18** khi không. Chữ dài nhất "Về Khởi Nguyên
  Trấn" ≈ 232 px. Chỉ tiếng Việt.
- **Phím E** (R-DIEU-9/10, chỉ máy tính — điện thoại bỏ hẳn): ô 20 × 20 **trong** thân nút bên phải, bo 5, nền #FBF4E4, viền #C9A76A (đáy 2,5), chữ
  800 / 11 #6B5232. Bỏ huy hiệu chìa góc cũ.
- **Mũi**: ô vuông 12 xoay 45° cùng nền + viền vàng hai cạnh dưới, lộ ~7 dưới thân, ở giữa; đầu mũi = điểm neo (`translate(-50%,-100%)` như cũ).
- **Nhãn tên** (Nói chuyện / Cách chơi): viên cao 22, bo 11, `rgba(43,84,70,.9)` viền `rgba(212,166,74,.75)`, chữ trắng 700 / 12, cách mũi 5 (tên NPC có
  chữ Hán → Noto Serif SC, nội dung học).
- **Chỉ hình** (Nghe lại bia): tròn 46 cùng nền / viền, huy hiệu 40 giữa, mũi dưới.
- **Trạng thái**: đang nhấn — nền `linear-gradient(#F2E5C9,#EADBBC)`, scale .96, bóng `0 1px 3px` + bóng trong, huy hiệu #305E4E→#1F4035 · vô hiệu (đang
  bận) — nền #F3EFE7→#E8E2D6, viền #D3CBBB, huy hiệu #9AA39D viền #C9C2B4, chữ #9A8F80, không chạm. Ẩn khi `talking` / `map-open` / `at-table` như cũ.
- **Hai nút gần nhau**: khe ≥ 8 px (Ngồi né Nói chuyện — R-NGOI-1). **Mép màn**: thân nút không ra ngoài vùng an toàn + 8 px; mũi vẫn chỉ đúng vật
  (lệch khỏi tâm thân, tối đa tới chỗ bắt đầu bo).
- Dọc cùng số đo. Ảnh: chưa có ảnh (artboard trên canvas; nền là cảnh chụp giữ chỗ). Nguồn `source/NutNoi-*.dc.html`.

## Mở đầu người chơi mới ở Thôn Hạnh Hoa — tỉnh dậy · lời Trưởng làng · việc đầu "Lên Khởi Nguyên Trấn" · artboard `MoDau-{tinh-day-ngang,ra-san-ngang,ra-san-doc,loi-1-ngang,loi-3-ngang,loi-1-doc,loi-3-doc,viec-dau-ngang,viec-thu-ngang,viec-dau-doc}.dc.html` · từ mục 2026-12-06.6 (phiếu `docs/phieu_thiet_ke/2026-12-05-mo-dau-lang.md`, V-335)

Nối ngay sau màn Chọn đệ tử (2026-11-22.37), chỉ máy chưa mở đầu (R-LANG-3/4). **Không khung mới** — ghép từ khung thoại NPC (mục "Hội thoại NPC"),
chữ trên cảnh V-201 (mục "Thông báo"), thẻ "Việc bây giờ" + khung nhiệm vụ góc màn (mục "Sổ nhiệm vụ — làm lại", "Nhiệm vụ" (B)). Ngang trước.
Tổng ≈ 25 s nếu đọc nhanh. Luật: R-LANG-3/4, R-NPC-2, R-NPC-11, R-NHIEM-9/11, R-HUD-4.

- **A · Tỉnh dậy** (`tinh-day-ngang`), trong gian trong nhà mình: 0–1,2 s màn đen mở như chớp mắt 2 nhịp (lớp `radial-gradient(ellipse 62% 30% at 50% 58%,
  trong suốt 55 %, rgba(12,9,6,.55) 78 %, rgba(12,9,6,.97) 100 %)` mở rộng dần tới hết + phủ ấm rgba(255,236,200,.10) tắt dần); nhân vật **ngồi dậy** trên chiếu
  (hoạt cảnh); 1,4 s tên nơi chữ trên cảnh giữa trên (đỉnh 64 ngang / 250 dọc): "Thôn Hạnh Hoa" 26/800 + "Nhà mình · sáng sớm" 14/700, giữ 2 s rồi mờ.
  HUD ẩn tới 2,4 s. Không nút, không chữ khác.
- **A2 · Ra sân** (`ra-san-*`): HUD hiện, đi được ngay. Gợi ý **chữ trên cảnh** (kiểu dòng thông tin V-201, không nền): hình cửa + mũi tên 34 trắng viền mực
  + "Ra sân thôi" 17/800 + dòng "Trưởng làng đang đợi ngoài ngõ" 13/700; giữa, đỉnh y 200 (ngang) / 400 (dọc); **giữ tới khi ra khỏi gian** (không hết giờ).
  Mũi tên ngọc trên sàn (R-NHIEM-9, hai chữ V) chỉ cửa.
- **B · Lời Trưởng làng** (`loi-*`), ra sân → Trưởng làng đứng chờ ở ngõ, tự mở thoại khi tới gần: **khung thoại NPC** (kính sương .94, chân dung tròn 64,
  bảng tên ngọc "Trưởng làng"), lời `LOI_MO_DAU` chạy dần, `{Goi}` = **"Công tử" / "Tiểu thư"** theo giới (R-NPC-11 — ví dụ R-LANG-3). **Thay cột lựa
  chọn**: ngang cột 190 — nút ngọc cao 46 "Tiếp ›" + nút viền "Bỏ qua" cao 40; dưới lời: chấm trang (đang = vạch 16 × 6 ngọc, khác = chấm 6 slate 25 %) +
  "n / 3" 12/700. Dọc: chấm trang trái, "Bỏ qua" + "Tiếp" phải, dưới lời. **Trang cuối**: chỉ một nút ngọc "Lên đường" (hình cuộn bản đồ). "Bỏ qua" = nhảy
  thẳng tới C (vẫn ghi **đã mở đầu**). Đóng trang cuối / Bỏ qua → ghi đã mở đầu ngay (R-LANG-3). Đang thoại: ẩn HUD như thoại thường.
- **C · Việc đầu tiên** (`viec-dau-*`): thẻ giữa màn rộng 300 (ngang tâm y 170 / dọc 380) — nền trắng, viền son 2 + quầng 4 son 8 %, bo 16, đệm 14,
  khoảng 9: "VIỆC ĐẦU TIÊN" son đậm 12/800 giãn 0,06em + "· Mở đầu" · "Lên Khởi Nguyên Trấn" 21/800 · câu cách làm 14/600 "Theo đường đất qua cổng làng phía
  bắc, tìm Mặc Ông ở Học Đường." · dòng ngọc nhạt `#E4F0E9` cao 40 "➤ Mũi tên đang chỉ tới **Cổng làng**". Vầng sáng + 6 sao vàng như thông báo sự kiện;
  vào 280 ms (nảy), giữ 3 s hoặc chạm bất kỳ → **bay vào khung nhiệm vụ góc màn**.
- **C2 · Thu về góc** (`viec-thu-ngang`): khung nhiệm vụ góc (R-NHIEM-11, chỗ cũ dưới bản đồ nhỏ) hiện dòng "Mở đầu · Thôn Hạnh Hoa" + mắt theo dõi ·
  "Lên Khởi Nguyên Trấn" 12,5/800 · "Qua cổng làng phía bắc" 11/600; quầng son 4 px 1,2 s rồi tắt. Mũi tên ngọc chỉ cổng làng tới khi qua cổng; tới trấn →
  việc xong, nối Chương 0 "Lên Học Đường gặp Mặc Ông".
- Chân dung Trưởng làng trên artboard là hình vẽ tạm (code dùng ảnh mặt NPC thật). Nền là cảnh chụp giữ chỗ. Ảnh: chưa có ảnh. Nguồn `source/MoDau-*.dc.html`.
- Chuỗi: `introPlace`, `introPlaceSub`, `introGoOut`, `introGoOutSub`, `introNext`, `introSkip`, `introSetOff`, `introFirstQuest*` (l10n).

## Ruộng lúa — vòng công cụ thửa ruộng (Cấy · Giữ nước · Gặt · Bón phân), nhãn + dấu thửa, chữ nổi gặt (HUD) · artboard `Ruong-{trong,het-hat,vua-cay,dang-lon,nhan,chin,gat}-{ngang,doc}.dc.html`, `Ruong-chin-dau-ngang.dc.html`, `Ruong-trang-thai.dc.html` · từ mục 2026-12-06.7

- Mục đích: phiếu `docs/phieu_thiet_ke/2026-12-05-ruong-lua.md` (kế hoạch `docs/tasks/2026-12-05-lang-que.md` đợt 5, nhiệm vụ 27). Thửa ruộng nhà mình ở
  Thôn Hạnh Hoa. Luật R-LANG-7/8, R-HUD-4. **Dùng lại nguyên** vòng công cụ luống (mục "Vườn rau kiểu Mole"): neo theo tâm mặt thửa, vành kính sương,
  kiểu ô (sáng · mờ · nên làm · có số · nhấn), viên tên ô, đặt / kẹp safe area / đẩy tránh HUD / mũi chỉ nét đứt, nhịp mở đóng, phím máy tính (1 Gặt, 2–4 quanh).
- **Vòng ruộng**: ô giữa **Gặt** (liềm) 58; 3 ô 48 bán kính tâm–tâm 64, chiều kim đồng hồ từ 12 giờ cách **120°**: **Cấy** (bó mạ) · **Giữ nước**
  (thùng + gáo, `icons/xuat/tuoi.webp`) · **Bón phân** (bao phân `FERT_BAG`). Thửa đang mở vòng: viền `#F7D774` 3 bo 5 + quầng 6 px 25 %.
  - **Số trên ô**: Cấy = hạt Lúa trong túi (0 → nền xám, ô mờ) · Giữ nước = "lượt đã làm / 2" (viên co theo chữ, đệm 0 5) · Bón phân = số bao.
  - **Nên làm** (tối đa 1): Gặt (chín) › Giữ nước (tới lượt) › Cấy (trống, có hạt).
  - Sáng khi: Cấy — thửa trống + có hạt · Giữ nước — đã cấy, chưa chín, tới lượt (≤ 2) · Gặt — chín · Bón phân — đang lớn, chưa bón, có bao (như luống).
  - **Viên lý do** (ô mờ, như luống): "Hết hạt Lúa — mua ở chợ" · "Chưa tới lượt giữ nước · còn {t}" · "Đã giữ nước đủ 2 lượt" · "Lúa chưa chín · còn {t}" ·
    "Cấy lúa trước đã" · "Đã bón phân" · "Hết phân bón — mua ở Tạp hoá". Dọc: viên dài kẹp trong màn (lệch trái).
- **Hành động** (R-LANG-8): chọn ô sáng → vòng thu về, nhân vật đi tới bờ thửa gần nhất rồi làm (cấy cúi cắm mạ · giữ nước múc gáo đổ · gặt cầm liềm cắt ·
  bón rắc); xong mới hiện chữ nổi.
- **Vòng đóng**, đứng < 1,6 m: nhãn kính 2 dòng trên thửa (kính .9, bo 12, đệm 6 12): "Thửa ruộng · Lúa" 13/800 + "Còn {t} · giữ nước được (n/2)" hoặc
  "Chín rồi — chạm thửa để gặt" 12/600 `slate-muted`.
- **Dấu thửa** (đĩa trắng 92 % 18 ngang / 22 dọc, mép trên thửa): **giọt nước** = tới lượt giữ nước · **lấp lánh** = chín (đứng một mình). Không dấu sâu / cỏ.
- **Sau gặt**: chữ nổi như luống — "+n Lúa" 18/800 + dòng 2 "Gặt · n lượt giữ nước" 12/700 kem `#FFF3D6`; 3 bông lúa trong đĩa trắng 28 bay cung vào ô
  Túi đồ (ô sáng quầng vàng lúc nhận). n = 4 + số lượt giữ nước (4–6). Thửa về trống (gốc rạ).
- **Hình chưa có** (artboard dùng SVG giữ chỗ): bó mạ, liềm, bông lúa, dấu giọt nước, dấu lấp lánh — cần hình Gemini theo phong cách hình minh hoạ đã duyệt;
  phiên code dùng tạm SVG tương đương. Thời gian trên artboard là ví dụ.
- Nền là ảnh chụp cảnh làng giữ chỗ (V335). Ảnh: `screens/Ruong-*.png`. Nguồn `source/Ruong-*.dc.html`.
- Chuỗi: `rice*` (l10n).

## Thẻ cảnh chuyển — tranh 2D toàn màn + lời Việt (Hồi 1) · artboard `TheCanh-{tranh,npc,khong-tranh,dai,chuong}-ngang.dc.html`, `TheCanh-{tranh,npc,khong-tranh,chuong}-doc.dc.html` · từ mục 2026-12-12.2

- Mục đích: phiếu `docs/phieu_thiet_ke/2026-12-12-the-canh-chuyen.md` (kế hoạch `docs/tasks/2026-12-12-hoi-1-thu-kin.md` nhiệm vụ 14, V-363) — thay hoạt
  cảnh 3D ở các mốc truyện Hồi 1. Luật R-TRUYEN-3, R-HUD-4 (tranh và thẻ không chữ Hán), R-NPC-2, R-MAN-1. Ngang trước.
- **Lớp phủ toàn màn** trên cảnh 3D; HUD ẩn khi thẻ mở. Nền sau tranh `#1F1A14`.
- **Tranh**: ngang — phủ kín 844 × 390, cắt giữa giữ tỉ lệ (`object-fit: cover`), chủ thể nằm nửa trên; dải tối đáy `linear-gradient(trong suốt 50 % →
  rgba(20,16,12,.32))`. Dọc — tranh 16:9 rộng hết màn (390 × 219) đặt giữa (đỉnh ≈ 230), nền dọc là **chính tranh phóng phủ màn + mờ 14 px + sáng 70 %**
  (không cắt chủ thể).
- **Không tranh** (tranh chưa có): nền giấy `radial-gradient(ellipse 80% 70% at 50% 38%, #F6EDDD, #EADAC0 55%, #D8BF9A)` + thớ giấy hai lớp sọc mảnh 4–5 %
  + hoạ tiết đất sét giữa nửa trên (mặt trời tròn `#E7C9A0`, đò buồm, 3 lằn sóng `#B98B5C` mờ dần; ngang rộng 260 tâm y 120, dọc 280 tâm y 280) — không chữ.
  Cùng bố cục dải lời.
- **Dải lời** = khung thoại dạng trang của Mở đầu (`MoDau-loi-*`) **bỏ chân dung**: kính sương .94, viền trắng + nét slate 16 %, bo 16, bóng ngược lên.
  Ngang: trái / phải 59, đáy 33; đệm 16 (24 khi có bảng tên) 16 14 20; lời trái (giãn) + cột phải: chấm trang trên, hàng "Bỏ qua" (viền, cao 40) + "Tiếp ›"
  (jade cao 46). Dọc: trái / phải 12, đáy 46; lời trên, hàng dưới: chấm trang trái · nút phải.
  - **Lời dẫn**: không bảng tên; bỏ ngoặc ( ) của dữ liệu; 16/500 `slate` cao dòng 1,5; chấm jade 8 cuối lời.
  - **Lời NPC**: bảng tên jade cao 32 (trái 18, trên −16) "Tạ Lăng Ba"; phần chỉ dẫn trong ngoặc ở đầu lời → dòng nghiêng 13/600 `#6B7A80` trên lời.
  - **Dài nhất**: tối đa 3 dòng (≈ 200 ký tự ngang, ≈ 150 dọc); dài hơn → tách thành 2 thẻ.
  - **Chấm trang** khi một cảnh có 2–3 tranh / thẻ liền: đang = vạch 16 × 6 jade, khác = chấm 6 slate 25 %, + "n / tổng" 12/700. Một thẻ → không chấm.
- **Thẻ chương kết** (`chuong-*`): nền giấy + hoạ tiết, phủ `radial-gradient(rgba(26,20,14,.55) → .88)`; giữa (ngang đỉnh 150 / dọc 330): "NĂM 1" 13/800
  giãn 0,18em `#FFE08A` giữa hai vạch vàng 46 · "Chương 1" 18/700 · "Chép Ruộng" 36/800 (dọc 32) chữ trên cảnh trắng viền mực · dòng phụ 13/600 kem
  ("Mũ của Trưởng làng · Trăm Lời Chào" — `THE_CHUONG`). Chỉ nút "Tiếp ›" (ngang góc dưới phải 59 / 33; dọc phải, đáy 46), không "Bỏ qua".
- **Nhịp**: vào / chuyển thẻ — tranh mờ chéo 300 ms; lời chạy dần ≈ 40 chữ / s, chạm dải khi đang chạy → hiện hết, chạm "Tiếp" khi chưa hết → hiện hết trước.
  "Bỏ qua" → đóng cả chuỗi (cảnh 3D hiện lại mờ 300 ms). **Giảm chuyển động**: cắt thẳng, chữ hiện ngay. Máy tính: Space / Enter = Tiếp, Esc = Bỏ qua.
- Tranh trên artboard là ảnh concept giữ chỗ (làng; học viện làm tối thành đêm); 8 tranh thật ở phiếu `2026-12-12-tranh-hoi-1` → `design/concept/tranh-hoi-1/`.
- Ảnh `screens/TheCanh-*.png`. Nguồn `source/TheCanh-*.dc.html`. Chuỗi: `sceneCardNext` ("Tiếp"), `sceneCardSkip` ("Bỏ qua"), `sceneCardPage`.

## Khung thoại tiếng Trung — câu NPC, câu đáp, nhắc khi sai, Nói theo, ba kiểu đáp · artboard `ThoaiTrung-{viet,cau,loa,dung,sai,noi-cho,noi-thu,noi-xong,ba-kieu,ten,dai}-ngang.dc.html`, `ThoaiTrung-{cau,sai,noi-thu,ba-kieu,dai}-doc.dc.html` · từ mục 2026-12-12.3

- Mục đích: phiếu `docs/phieu_thiet_ke/2026-12-12-thoai-tieng-trung.md` (V-363 Hồi 1) — NPC nói tiếng Trung, người chơi đáp bằng câu tiếng Trung.
  Luật R-TRUYEN-2, R-TRUYEN-4, R-NPC-2, R-HUD-4, R-MAN-1. Ngang trước.
- **Khung** = khung thoại NPC (`HoiThoai-*`): kính sương `rgba(244,247,246,.94)`, viền trắng + nét slate 16 %, bo 16, bóng ngược lên; chân dung tròn 64
  (viền trắng 3, trái 4, trên −36); bảng tên jade cao 32 (trái 76, trên −16). Ngang: trái / phải 59, đáy 33; dọc: trái / phải 12, đáy 46. Đệm 40 18 14.
  **"Bỏ qua"** = nút viên thuốc nhỏ cao 28 (nền slate 6 %, chữ 12/700 + »») góc trên phải khung (phải 12, trên 8) — có ở mọi trạng thái (R-NPC-2).
- **Lời chỉ tiếng Việt** (`viet`): 16/500 `slate` cao dòng 1,55 + chấm jade 8 cuối lời; "Tiếp ›" jade cao 46 góc dưới phải khi không có lựa chọn.
- **Câu tiếng Trung của NPC**: hàng = loa tròn 36 (kính trắng 86 %, viền slate 16 %, biểu tượng jade) + cột chữ: chữ Hán 30/600 Noto Serif SC `slate`
  (câu nhắc / câu dài 26–28) · pinyin 16 nghiêng Lora `#2F5E4E` · nghĩa 13/600 `#5D6B72`. Loa **tự phát một lần** khi câu hiện, chạm = nghe lại.
  **Đang phát**: loa nền jade, biểu tượng trắng + hai vòng quầng jade 18 % / 8 % (5 / 10 px).
- **Câu đáp** (2–3 câu tiếng Trung): ô kính trắng 72 %, viền slate 18 %, bo 12, cao tối thiểu 62, đệm 7 12 8: chữ Hán 20/600 (không xuống dòng) · pinyin 13
  nghiêng · nghĩa 11,5/600 nhạt. Ngang: một hàng chia đều, khe 10. Dọc: xếp cột, khe 8, rộng hết khung. Thứ tự đáp xáo trộn (đáp đúng không cố định chỗ).
  - **Đúng**: nền `#E4F0E9`, viền jade 2 + dấu ✓ tròn jade 22 góc trên phải; ô khác mờ 45 %; giữ 0,6 s rồi NPC nói tiếp.
  - **Sai**: ô vừa chọn nền kem `#FFF6DF` viền `#D4A64A` 2 (vàng, **không đỏ**), mờ 62 %; lời NPC đổi thành dòng "Thử lại nhé — ta nói lại:" 15/700 +
    câu mẫu (chữ · pinyin · nghĩa, loa tự phát lại); chọn lại ngay trong các ô còn lại — không đếm lỗi, không lưu sai, không hỏi lại sau (V-206).
- **"我叫 [Tên]"**: phần tên = tên người chơi chữ Việt 16/800 jade (trong ô đáp; trong câu NPC cỡ chữ Hán − 6, gạch chân jade 35 %), pinyin chỉ "wǒ jiào …",
  nghĩa có tên ("tôi tên là <Tên>"). Âm chỉ đọc "我叫".
- **Câu dài** (≥ 12 chữ Hán): chữ Hán xuống dòng nguyên chữ, pinyin xuống dòng theo từ; khung cao thêm lên trên, đỉnh khung (kể cả chân dung) cách safe area
  trên ≥ 12. Dọc dùng chữ Hán 26.
- **Nói theo** (dùng lại `NoiTheo` / nút micro son của thẻ từ, `tt-mic`): dòng dẫn 15/700 ("Nói to theo ông ấy:") + câu mẫu, rồi:
  - chờ thu: nút son 48 "Nói theo" (micro trắng) + gợi ý 12,5/600 nhạt "Chạm rồi nói to — 3 giây";
  - đang thu: nút "Đang nghe…" + sóng 8 vạch + quầng son 18 %; bên phải "còn n giây" 12,5/700 son + vạch đếm ngược 90 × 5;
  - đã thu: "Nghe mình" · "Nghe mẫu" (viền slate 30 %, cao 40, ▶ jade) · "Nói lại" (chữ son, mũi tên vòng) + "Tiếp ›" jade phải. Không chấm, không lưu bản thu.
- **Ba kiểu đáp** (R-TRUYEN-4, `dap3`): ba ô câu tiếng Việt 14/700, mỗi ô có hình tròn 30 phân giọng — mặt cười vàng (hài) · tia sét chàm (ngầu) · trái tim
  ngọc (thật thà); **không ghi chữ** "hài / ngầu / thật thà". Ngang một hàng, dọc một cột. Chỉ đổi câu NPC đáp lại.
- Chân dung trên artboard là hình vẽ giữ chỗ (code dùng ảnh mặt NPC thật). Câu dài mẫu ghép từ câu HSK 1 để thử bố cục.
- Máy tính: phím 1 / 2 / 3 chọn đáp (ô phím nhỏ `phimNho`, R-DIEU-9), R = nghe lại, Space / Enter = Tiếp, Esc = Bỏ qua.
- Ảnh `screens/ThoaiTrung-*.png`. Nguồn `source/ThoaiTrung-*.dc.html`. Chuỗi: `talkReplay`, `talkSayAfter`, `talkTryAgain`, `talkHint`, `talkSayHint`,
  `talkRecording`, `talkSecondsLeft`, `talkListenSelf`, `talkListenModel`, `talkSayAgain`; có sẵn "Nói chuyện", "Bỏ qua", "Tiếp".

## Trò Nghe thanh — 4 thanh điệu · artboard `NgheThanh-{vao,phat,dung,sai,cuoi,dat,truot,roi-van,giam}-ngang.dc.html`, `NgheThanh-{vao,dat}-doc.dc.html` · từ mục 2026-12-12.4

- Mục đích: phiếu `docs/phieu_thiet_ke/2026-12-12-tro-nghe-thanh.md` (kế hoạch `docs/tasks/2026-12-12-hoi-1-thu-kin.md` nhiệm vụ 12, V-363). Mở khi Mặc Ông dạy bốn thanh,
  chuông Rùa (Lễ Bốn Chuông), tuần 2. Luật R-TRO-21 (chờ sổ), R-TRO-9/13/14, R-HUD-4, R-MAN-1, V-206.
- **Khung** = bộ trò Cung Ngọc (mục "Trò Cung Ngọc"): ngang 844 × 390, nền đáy biển `nen.webp`; dọc 390 × 844 = khung ngang co 0,462 giữa màn, phần thừa là nền kéo dài (R-TRO-9).
  Góc phải: ô điểm `o-diem` 50 × 46 tại (707; 10) ghi **lượt** "n / 8" 12/800 `#8A5A3B`; nút × `nut-dong` 42 tại (764; 12); Nhạc / Tiếng tròn 34 kem tại (764; 60 / 98).
- **Chấm tiến độ** (62; 24): 8 chấm 16 khe 5 — đúng = ngọc `#2E9E64` viền trắng 2; sai = xám `#C9BBA8`; lượt hiện tại = kem `#FFF6E2` viền son 2,5 + quầng son 25 %; chưa = trắng 55 %.
- **Ô đề** mây `khung-de` 290 × 72 giữa (x 277, y 8): "Nghe — thanh mấy?" Lora 21/700 `#6B4A3A`. Không chữ Hán, không lộ âm tiết.
- **Nút "Nghe lại"** giữa, đỉnh 86: viên kem (`#FFFBF1→#F6E8CF`, viền `#C99D74` 2, bóng đáy 3) đệm 4 16 4 4: loa cam `mn-loa` 52 + "Nghe lại" 15/800 `#8A5A3B`. Âm tiết **tự phát
  khi lượt mở**; chạm = phát lại, không giới hạn. **Đang phát**: hai vòng sóng vàng `rgba(255,214,120,.9 / .5)` 76 / 96 quanh loa, nhãn "Đang phát…"; bốn ô mờ 60 % và chưa nhận chạm tới khi
  âm phát xong (≈ 1 s).
- **Bốn ô thanh** một hàng tại (68; 196), mỗi ô 168 × 156 khe 12, bo 20, nền `#FFFBF2→#FBF3E1`, viền 2 màu viện 33 %, bóng đáy 4; dải đầu 30 màu nhạt của viện. Trong ô (giữa): hình viện tròn 20
  + "Thanh n" 13/800 màu viện · âm tiết của lượt mang dấu thanh của ô Lora 40/700 `#5B3B26` (bā · bá · bǎ · bà) · **đường cao độ** 88 × 40 (lưới 5 bậc mảnh, nét 4 màu viện: 1 ngang cao,
  2 lên chéo, 3 xuống rồi lên, 4 xuống mạnh) · "viện {Tên}" 11,5/700. Nhấn: ô lún 3.
  Màu viện (thanh 1–4): **Rùa** `#2E8C7A` / nhạt `#DDF0EA` · **Sóng** `#D9781E` / `#FCEBD8` · **Chép** `#C24A3A` / `#F9E1DC` · **Thác** `#4B4A8C` / `#E4E3F2`. Hình viện trắng trên tròn màu: rùa trên
  mặt nước phẳng · sóng vút lên · cá uốn chữ V · thác gãy khúc. Phân biệt bằng số thanh + hình + đường cao độ, không chỉ màu.
- **Đúng**: ô chọn viền `#2E9E64` 3 + quầng 5 xanh 22 % + ✓ tròn 28 góc trên phải; ô khác mờ 45 %; quầng xanh quanh ô đề; viên "Chính xác! {âm} · thanh {n}" (nền `#E5F6EC` viền xanh 2,
  14/800) đỉnh 152, 1,3 s; ô điểm nảy 1,14 + "+1" xanh; chấm lượt thành xanh → lượt sau.
- **Sai**: ô đề rung ngang ±5 px 320 ms + quầng son; ô chọn viền son `#D44A3A` 3 + × tròn 28; **hiện đúng**: ô đúng viền xanh + ✓; viên son "Chưa đúng — đây là {âm} · thanh {n}" (nền
  `#FFE9E4`); âm phát lại 1 lần; 1,6 s rồi đi tiếp (không chặn, không lưu sai, không hỏi lại — V-206); chấm lượt xám.
- **Lượt cuối**: viên son "Lượt cuối" 11/800 cạnh ô điểm. Trả lời xong → 1,3 s → thẻ kết quả.
- **Thẻ kết quả** = thẻ Cung Ngọc 600 × 340: chip "Nghe thanh"; sao 8/8 = 3 · 7/8 = 2 · 6/8 = 1 (bật 120 / 250 / 380 ms); "x / 8 âm đúng"; cột phải "Âm trong ván" (8 dòng cuộn: âm Lora 19 · hình
  viện 16 · "thanh n" · âm sai chữ son + "· bạn chọn thanh m" + viên "sai" · loa 15 nghe lại).
  **Đạt** (≥ 6/8): ô đề "Hoàn thành!"; nút son **"Tiếp ›"** (về mạch truyện) · kem "Chơi lại". **Trượt** (< 6/8): ô đề rộng 330 "Chưa qua — nghe lại nhé" Lora 19; sao xám; dòng son "cần 6 / 8 để qua";
  nút son **"Chơi lại"** 210 (ván mới ngay) · kem "Rời ván".
- **Rời ván?** (chạm × giữa ván): thẻ kem 320 × 210 giữa màn + ô đề mây 220 "Rời ván?"; "Ván này không được tính." 15/700 + "Đang ở lượt n / 8 — điểm ván sẽ mất." 12,5; "Ở lại" son · "Rời ván" kem.
- **Giảm chuyển động**: không rung, không nảy, không pháo giấy, sao hiện ngay, vòng sóng loa đứng yên — chỉ đổi viền / màu + chữ.
- Máy tính: phím 1–4 chọn thanh (ô phím nhỏ `phimNho`, R-DIEU-9), R = nghe lại, Esc = Rời ván?.
- Ảnh `screens/NgheThanh-*.png`. Nguồn `source/NgheThanh-*.dc.html`. Chuỗi: `ngheThanhDe`, `ngheThanhReplay`, `ngheThanhPlaying`, `ngheThanhTone`, `ngheThanhVien`, `ngheThanhRight`,
  `ngheThanhWrong`, `ngheThanhLast`, `ngheThanhScore`, `ngheThanhNeed`, `ngheThanhFail`, `ngheThanhPicked`, `ngheThanhList`, `ngheThanhChip`, `ngheThanhLeaveBody`; dùng lại `troDone`, `troReplay`,
  `troStay`, `troLeave`, "Tiếp".

## Lễ Bốn Chuông + viện — cụm chuông, chọn viện, huy hiệu, bảng điểm viện · artboard `LeBonChuong-*` (18) · từ mục 2026-12-12.5

- Mục đích: phiếu `docs/phieu_thiet_ke/2026-12-12-le-bon-chuong.md` (kịch bản `docs/y_tuong/2026-12-12-kich-ban-hoc-vien.md` §4, V-363). Luật R-VIEN-1..4 (chờ sổ), R-HUD-4, V-201, V-206.
- **Màu viện** (dùng lại từ trò Nghe thanh): Rùa `#2E8C7A` / nhạt `#DDF0EA` / đậm `#1D6457` · Sóng `#D9781E` / `#FCEBD8` / `#A0551A` · Chép `#C24A3A` / `#F9E1DC` / `#8E3226` ·
  Thác `#4B4A8C` / `#E4E3F2` / `#33326A`. Châm ngôn: Rùa "Nói ít, nói đúng." · Sóng "Hỏi một câu, đi được mười dặm." · Chép "Lặn sâu thì nhảy cao." · Thác "Nói to, nói rõ, nói một lần."
- **(A) Cụm 4 chuông** `LeBonChuong-chuong-{0,1,2,4}-ngang`, `-{1,4}-doc`: thẻ kính sương `rgba(244,247,246,.92)` bo 14, đệm 6 8, ngay **dưới bản đồ nhỏ** (ngang trái 63 trên 122; dọc
  trái 20 trên 175) — không phải dải đỉnh màn (V-201). Đầu: "Lễ Bốn Chuông" 10,5/800 + "n / 4" `MUTED`. Bốn ô 44 khe 4: chuông 34 (thân mang hình dấu thanh của viện: ngang · lên · võng · xuống — không
  chữ Hán) + tên viện 10,5/700. **Chưa** = thân `#F4F2EC` nét `#B8B2A6`, tên xám · **đang** = màu viện + quầng 44 màu viện nhấp nháy nhẹ 1,6 s, tên 800 · **xong** = màu viện + ✓ tròn 15 `#2E9E64` góc
  trên phải. Chạm cụm → mũi tên chỉ đường tới cổng chuông đang làm. 4 / 4 → 0,8 s sau mở thẻ (B); chọn viện xong thì cụm đóng. Giảm chuyển động: chuông đang làm = viền đậm tĩnh.
- **(B) Hai chuông gọi con** `goi-ngang`, `goi-chon-ngang`, `hoa-ngang`, `xac-nhan-{ngang,doc}`, `goi-doc`: màn tối `rgba(20,30,36,.42)`; thẻ kính `.96` bo 18 (ngang trái/phải 140, trên 8; dọc
  trái/phải 12, trên 120). Hai chuông 24 nhỏ · tiêu đề "Hai chuông gọi con" Lora 19/700 · dòng phụ 12/600 `MUTED`. Hai **ô viện** (ngang cạnh nhau, dọc chồng — huy hiệu trái): huy hiệu 46 (dọc 60),
  "Viện X" 18/800 màu đậm, châm ngôn Lora nghiêng 13, tính cách 12/600, "Chuông ngân" + 5 chấm 9 (điểm chuông), nút "Chọn viện này" 40 (viền → jade khi chọn). Ô điểm cao hơn bên trái; hoà → thứ tự
  Rùa, Sóng, Chép, Thác (R-VIEN-2) + dòng phụ nói rõ hoà. **Đã chọn**: viền 3 màu viện + quầng 5 + ✓ tròn 26; ô kia mờ 50 % (chạm được để đổi). Dưới: nút chữ "Xem lại bốn chuông" (mở lại điểm từng chuông).
  **Xác nhận**: hộp trắng 310 (dọc 330) bo 16: huy hiệu 52, "Vào viện X?" 18/800, "Năm học này con sẽ ở viện X. Đổi viện chỉ ở Lễ Khai Giảng năm sau." 12,5, nút viền "Nghĩ lại" + jade "Vào viện X" (R-VIEN-4).
- **(C) Huy hiệu** `huy-hieu` (bảng mẫu), `nhan-ten-ngang`: tròn, nền gradient màu viện → đậm, hình trắng (rùa trên mặt hồ phẳng · sóng vút lên · cá chép uốn võng · thác gãy khúc). Cỡ 96 / 64 / 52 / 40:
  viền trắng + vòng `gold`; cỡ 30 / 28 / 18: chỉ viền trắng 1,5. **Nhãn tên**: huy hiệu 18 bên trái tên, cách 5; người chơi 14/800, NPC 14/700, chữ trên cảnh viền mực. Chưa có viện → không huy hiệu.
  SVG trên canvas là bản giữ chỗ — hình đất sét thật đề xuất làm phiếu hình riêng.
- **(D) Bảng điểm viện** `diem-dau-ngang`, `diem-ngang`, `diem-day-ngang`, `diem-doc`: màn tối + thẻ kính `.97` bo 18 (ngang trái/phải 80 trên 30, hai cột; dọc trái/phải 12 trên 110), nút × 36.
  "Điểm viện" Lora 20 + "· Năm 1"; đầu năm thêm "Đầu năm — viện nào cũng mới bắt đầu.". Bốn hàng xếp Vảy giảm dần: huy hiệu 30, "Viện X" 13,5/800, nhãn "viện của con" (viên màu viện) hoặc "bạn NPC",
  "n Vảy", thanh 9 màu viện (tỉ lệ theo viện cao nhất). Hàng viện mình: nền nhạt + viền 2 màu viện. **Trăm Lời Chào** (ô trắng bo 12): "Trăm Lời Chào" + "n / 100" jade, thanh 12 có vạch 10 %;
  0 → "Chưa có lời chào nào. Chào 10 người khác nhau để góp."; giữa → "Con góp a · các bạn góp b. Còn c lời chào nữa."; 100 → nền `#FFF6DF` viền `gold` 2 + "Đủ trăm lời chào! …".
  Dòng luật: "Vảy: +5 mỗi bài có dấu ấn · +10 mỗi chương truyện · +1 mỗi lời chào. Sai không bị trừ." (R-VIEN-1).
- Ảnh `screens/LeBonChuong-*.png`. Nguồn `source/LeBonChuong-*.dc.html`. Chuỗi: `vienRua`, `vienSong`, `vienChep`, `vienThac`, `vienMotto*`, `leBonChuong`, `leBonChuongGoi`, `leBonChuongGoiSub`,
  `leBonChuongHoaSub`, `vienChon`, `vienXemLai`, `vienXacNhan`, `vienXacNhanBody`, `vienNghiLai`, `vienVao`, `vienChuongNgan`, `vienCuaCon`, `vienBanNpc`, `diemVien`, `diemVienDau`, `vay`,
  `tramLoiChao`, `tramLoiChao0`, `tramLoiChaoGop`, `tramLoiChaoDu`, `vayLuat`.

## Chợ quê gộp — Thôn Hạnh Hoa, ba sạp một màn · artboard `ChoQue-{hat,con-giong,xac-nhan,thieu-tien,ban,ban-tran,ban-trong}-ngang`, `ChoQue-{hat,ban}-doc` · từ mục 2026-12-12.6

- Mục đích: phiếu `docs/phieu_thiet_ke/2026-12-05-cho-que.md` (kế hoạch `docs/tasks/2026-12-05-lang-que.md` đợt 4 nhiệm vụ 25). Thay hai bảng Cửa hàng gia viên + Cửa hàng nông trại khi mở
  từ chợ. Luật R-LANG-5 (một nguồn giá, chợ là nơi mua / bán nông sản duy nhất), R-VUON-7/9/12, R-NONG-7/11/17, R-LANG-7, R-HUD-4, R-TIEN-5.
- **Khung** = quầy chợ mái ngói dùng chung (`cuaHangKhung.ts` + `cuaHang.css`, mục 2026-11-19.2 / 2026-11-21.1) — không đổi số đo, màu, thẻ treo, hộp xác nhận, lật trang; co theo màn bằng `--k`
  (artboard: ngang 0,53, dọc 0,72). Dải tên: **"Chợ quê"**.
- **Tab lớn = sạp** (hình 26 + tên): "Sạp hạt giống" (gói hạt) · "Sạp con giống" (gà trắng) · "Quầy thu mua" (giỏ). Mở từ thoại NPC → đúng tab sạp đó ("Xem hạt giống" · "Xem con giống" ·
  "Bán nông sản" — `SAP_CHO`); đổi tab tự do. Dọc: tab chia đều, hình trên chữ, cao 58, chữ 13.
- **Dòng sạp** dưới tab (12,5/700 trên gỗ, tên NPC trắng đậm): "Bà bán hàng · hạt giống + phân bón" · "Bác nông dân · vật nuôi · cá giống · thức ăn cá" · "Người thu mua · mua lại nông sản".
  Dọc: ô xu số dư dời lên dòng này (bên phải) để hàng tai hồ sơ đủ chỗ.
- **Tai hồ sơ** theo sạp: hạt **Mau lớn · Thường · Lâu lớn · Phân bón** (phân bón từ tab "Đạo cụ" cũ thành tai) · con giống **Vật nuôi · Cá · Thức ăn** (như `NONG_SHOP_TABS`) · thu mua
  **Tất cả · Vườn ruộng · Nông trại**.
- **Thẻ**: hạt = tên "Hạt X", hình cây + gói hạt, giá · thời gian · thu hoạch 2–4, chấm son = số trong túi; phân bón = giá + "chín nhanh gấp đôi"; vật nuôi = ảnh, giá, "Trong kho n" / "Sân gà n / 8" /
  "Chuồng bò n / 2" — chỗ ở đầy → thẻ mờ (`.off`) + "Sân gà đầy", chạm không mở hộp; thu mua = hình, "n / cái", "Có n", chấm son = số có. Lúa ruộng gộp thẻ **Lúa** (R-LANG-7).
- **Hộp xác nhận** như cũ (× 1 · × 5 · × 10, Đang có / Giá / Còn lại, "Thôi" + "Mua · n"); thiếu tiền → nút nét đứt "Còn thiếu n". Câu phụ hạt: "Hạt vào túi hạt · gieo ở Vườn rau hoặc ruộng."
- **Chân Quầy thu mua**: dải "Hôm nay đã bán n / 60 Văn tiền · vườn ruộng" + thanh 150 · lật trang · nút son "Bán hết · +n". Trần chỉ tính nông sản vườn ruộng; sản phẩm nông trại không trần.
  **Đủ trần**: thay dải bằng viên vàng "Hôm nay thu mua đã đủ — mai bán tiếp"; thẻ vườn ruộng mờ + "mai bán tiếp"; "Bán hết" chỉ cộng phần nông trại. **Kho trống**: lưới thành dòng trống
  (giỏ 44, "Kho trống — thu hoạch rồi bán ở đây", "Rau quả ở Vườn rau · lúa ở ruộng · trứng, sữa, cá ở Nông trại"), không nút bán.
- Ảnh `screens/ChoQue-*.png`. Nguồn `source/ChoQue-*.dc.html`. Chuỗi: `choQueTitle`, `sapHatGiong`, `sapConGiong`, `quayThuMua`, `choQueSapHat`, `choQueSapCon`, `choQueSapMua`,
  `choQueFoldPhanBon`, `choQueFoldVuonRuong`, `choQueFoldNongTrai`, `choQueSold`, `choQueMaiBan`, `choQueEmptySub`, `choQueChuongDay`; dùng lại chuỗi cửa hàng cũ.
