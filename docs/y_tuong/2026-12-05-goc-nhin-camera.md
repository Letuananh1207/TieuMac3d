# Góc nhìn camera: nghiên cứu và đề xuất (V-334)
- Ngày: 2026-12-05 · Việc: V-334 (chỉ nghiên cứu + đề xuất, **chưa sửa code**) · Trạng thái: **đã quyết (2026-12-05)** — đợt 1 đã làm
> **Người dùng quyết 2026-12-05:**
> - Chọn **phương án C**, làm **đợt 1 ngay** (= B: ~7,5 m, ~26°, FOV theo tỉ lệ màn, gặp vật cản nâng trước kéo gần sau). Đợt 2 (khung 2
>   người khi thoại), đợt 3 (khung tiện ích) làm sau.
> - Màn chính **chủ yếu NGANG** — tối ưu ngang; màn dọc chỉ cần dùng được, không tinh chỉnh riêng.
> - Trong nhà **ẩn hẳn** mái + sàn tầng trên + tường giữa camera và nhân vật (nhà búp bê), ra ngoài hiện lại; mái ẩn không cản camera.
> - **Không thêm nút đổi góc** — zoom chụm / cuộn chuột giữ như cũ.
> - Đợt 1: kế hoạch `docs/tasks/2026-12-05-goc-nhin-dot-1.md`, ảnh `docs/tasks/anh/V334-dot1-*.jpg`.

- Người dùng: "góc nhìn của nhân vật đang chưa thật sự tối ưu để trải nghiệm game, hãy suy nghĩ nghiên cứu sau đó đề xuất, hãy chú ý trải
  nghiệm ở các tiện ích… trong map".
- Ảnh: `docs/tasks/anh/V334-*.jpg`. Chụp bằng Canvas 3D (đúng code dựng cảnh + `OrbitCamera` của app, có tránh vật cản R-DIEU-4 và giới hạn
  phòng R-HUD-2), màn dọc 390 × 844 (trừ ảnh `-ngang` 844 × 390). Ảnh phương án dùng tham số tạm trong worktree, **code không đổi**.

## 1. Hiện trạng

### 1.1 Số đo camera (đặc tả `camera` trong `design/scene/*.json`, code `web/src/input/orbitCamera.ts`)

| Mục | Giá trị hiện nay | Ghi chú |
|---|---|---|
| FOV dọc | 55° (mọi cảnh) | Màn dọc 390 × 844 → **FOV ngang chỉ ≈ 27°**; màn ngang 844 × 390 → FOV ngang ≈ 97° |
| Khoảng cách mặc định (`near`) | **4,2 m** (trấn, Long Cung, Nhà của ta, các vùng) | Prototype gốc: 9 m. Code mặc định `DEFAULT_ORBIT`: 9 m |
| Góc cúi mặc định | **0,32 rad ≈ 18°** | Prototype: 0,42 rad ≈ 24° |
| Điểm ngắm | đầu nhân vật (1,2 m) + `dist × 0,17` | nhân vật nằm ở 1/3 dưới màn |
| Zoom (chụm 2 ngón / lăn chuột) | 3 m … 15–26 m tuỳ cảnh | **Không có nút đổi góc**: `toggleView()` (góc gần ↔ góc cả sân `far`) còn trong code nhưng app không gọi |
| Xoay | kéo màn (ngoài 45 % trái) xoay tự do; góc cúi 7°…69° | R-DIEU-1 |
| Tự theo | dây kéo 0,6 + tự về sau lưng ≤ 75°/s khi đang đi, chờ 1,5 s sau khi kéo tay; đứng yên không tự xoay | R-DIEU-3 |
| Vật cản | vật đặc (tường, nhà, mái, cổng, đá) → kéo camera lại gần (sát nhất 1,2 m) + nâng tới 50°; cây / trúc → mờ còn 30 % | R-DIEU-4, `camera.occlusion` |
| Trong nhà | camera ≤ 6 m, không ra khỏi sàn; mái + tường trước + sàn tầng 2 mờ còn 15 % | R-HUD-2 |
| Gian trong Nhà của ta | khung phòng **khoá cố định**: 22 m, 41°, không xoay / zoom / bám | R-NHA-1, V-134 |
| Ngồi án / bàn trà / Tĩnh toạ | góc toàn cảnh 6,5 m, 24°, xoay ±90° | R-NGOI-1, R-DIEU-7, V-181 |
| Bàn chơi (cờ) | sau lưng người ngồi lệch 20°, 3,2 m, 64°, ngắm tâm bàn | R-GIAO-1, `gamePlay.tableCamera` |
| Trang trí / Kho nông trại | camera bao quát cố định theo khu, 0,92 rad | V-182 |
| Nghe giảng Học Đường | camera cố định nhìn bảng | R-LOP-9, V-243 |
| Nói chuyện NPC | **không đổi camera**; NPC khuất thì bong bóng về giữa trên màn | R-NPC-2 |
| Long Cung (dưới nước) | như trấn (4,2 m, 18°); không có gì riêng | |

Tóm lại camera ngoài trời là **camera "vai" kiểu game hành động** (gần, thấp, sau lưng) trong khi trò là **game xã hội / tiện ích**
(đi tới NPC, quầy, bàn, ao, bia) và **màn dọc là chính**.

### 1.2 Vấn đề thấy được (ảnh)

| Chỗ | Ảnh | Vấn đề |
|---|---|---|
| Sân trấn | `V334-hien-san.jpg` | Nhân vật chiếm ~40 % chiều cao màn dọc, che giữa màn; FOV ngang 27° → hai bên đường, NPC đứng lệch, cửa hàng đều ra ngoài khung |
| Sân trấn, màn ngang | `V334-hien-san-ngang.jpg` | Màn ngang thì ổn (rộng 97°) — **cùng số nhưng trải nghiệm dọc / ngang khác hẳn** |
| Trà lâu tầng 1 | `V334-hien-tralau.jpg` | Tường sau lưng → camera bị kéo sát 1–2 m (R-DIEU-4): lưng nhân vật che **tiểu nhị** đang đứng quầy; thấy ½ cái bàn |
| Tạp hoá | `V334-hien-taphoa.jpg` | Đầu nhân vật che mặt **Chưởng quỹ**, chỉ thấy một khúc kệ |
| Học Đường | `V334-hien-hocduong.jpg` | Gáy nhân vật chiếm ½ màn, phía trước là bảng đen (lúc đứng; lúc ngồi nghe giảng thì đã có camera riêng — ổn) |
| Kỳ Văn Uyển (bàn cờ) | `V334-hien-banco.jpg` | Đi tới bàn cờ: nhân vật che bàn, không thấy ghế / NPC đối thủ; ngồi xuống thì camera bàn chơi ổn |
| Mặc Trì thuỷ tạ (cho cá ăn) | `V334-hien-thuyta.jpg` | Cột đình (vật mỏng, không làm mờ) chiếm 1/4 màn; ao cá — chỗ đang chơi — chỉ thấy một góc |
| Long Cung, chủ trò Quy Thừa Tướng | `V334-hien-lc-chutro.jpg` | **Nhân vật che hẳn chủ trò** — người chơi không thấy người mình đang nói chuyện |
| Nhà của ta — gian trong | `V334-hien-nhatrong.jpg` | Ngược lại: khung phòng khoá 22 m → màn dọc nhân vật nhỏ như hạt đậu, ½ màn là nền tối |
| Trà lâu tầng 2 / nhà 2 tầng | (thử) | Muốn nâng camera trong nhà thì đụng sàn tầng 2 / trần → hiện chỉ có cách kéo sát nhân vật |

Gốc vấn đề: (1) **khoảng cách 4,2 m + cúi 18° + FOV dọc cố định** quá gần cho màn dọc; (2) **một camera dùng cho mọi nơi** — tiện ích
không có khung nhìn riêng; (3) tránh vật cản bằng **kéo lại gần** (thay vì nâng cao / ẩn vật) làm trong nhà luôn ở cự ly 1–2 m;
(4) mái mờ 15 % vẫn là vật cản tầm nhìn nên không nâng camera lên được.

## 2. Tham khảo (ngắn)

| Game | Cách làm camera | Học được |
|---|---|---|
| **摩尔庄园 mobile (2021)** / Moly bản web | Góc 3/4 cao cố định, hướng gần như không đổi theo khu; zoom gần / xa; nhà là "nhà búp bê" không mái | Người chơi luôn thấy nhân vật **và** xung quanh; không phải điều khiển camera (đã áp ở gian trong — V-71 / V-134) |
| **Animal Crossing: New Horizons** | Ngoài trời camera **cố định hướng**, chỉ nghiêng lên / xuống một chút; gạt cần xuống = góc từ trên; trong nhà camera cố định theo phòng ([Daily Eastern News](https://www.dailyeasternnews.com/2021/07/12/column-animal-crossing-new-horizons-still-needs-some-improvements/), [Destructoid](https://www.destructoid.com/?p=256555), [Dexerto](https://www.dexerto.com/animal-crossing/animal-crossing-new-horizons-players-want-frustrating-camera-issue-fix-1363483)) | Game xã hội không cần xoay tự do; 2 nấc (thường / từ trên) đủ dùng |
| **Sky: Children of the Light** (mobile) | Theo sau mềm, xoay bằng một ngón, tự kéo xa khi vào khu rộng và lại gần trong hang / phòng | Khoảng cách **theo khu** (rộng → xa, hẹp → cao) |
| **Genshin / Honkai: Star Rail** (thị trấn) | Theo sau tự do; **nói chuyện NPC cắt sang khung 2 người** (vai qua vai); vào cửa hàng / ghế thì cắt cảnh cố định | Khung hội thoại + khung tiện ích riêng, thoát ra trả camera cũ |
| **Pokémon Let's Go / Scarlet-Violet** | Let's Go: thị trấn camera cố định cao kiểu bản đồ; SV: tự do ngoài trời, vào Pokémon Center camera cố định | Trong nhà / tiện ích = góc cố định đặt sẵn |
| **Disney Dreamlight Valley, Cozy Grove, Ooblets, Hello Kitty Island Adventure** | Góc 3/4 cao (≈ 40–55°), xoay hạn chế hoặc 90° một nấc; trong nhà bỏ mái | Thể loại "ấm cúng" đều chọn góc cao, nhân vật nhỏ, thấy nhiều cảnh |
| Bài thiết kế camera ngôi 3 ([Unreal — Six ingredients for a dynamic third person camera](https://www.unrealengine.com/tech-blog/six-ingredients-for-a-dynamic-third-person-camera), [Game Developer — Third person camera problems](https://www.gamedeveloper.com/design/third-person-camera-view-in-games-a-record-of-the-most-common-problems-in-modern-games-solutions-taken-from-new-and-retro-games)) | Camera "theo vùng" bằng các bộ chỉnh (modifier) chồng lên camera gốc; người chơi luôn giành lại quyền điều khiển được | Kiến trúc: camera gốc + "khung cảnh" theo vùng, thoát bằng kéo tay / đi khỏi vùng |

Điểm chung: game cùng thể loại **cao hơn, xa hơn, ít xoay hơn** camera hiện tại; **tiện ích và hội thoại có khung riêng**; trong nhà **bỏ
mái** chứ không chui camera vào sát lưng.

## 3. Phương án

### A — Góc cố định 3/4 cao kiểu 摩尔 (ảnh `V334-a-san.jpg`, `V334-a-taphoa.jpg`)
- Ngoài trời: ~13 m, cúi 42°, **hướng cố định theo cảnh** (vd. luôn nhìn về bắc), không tự xoay theo hướng đi; 2 nấc zoom (gần / xa) bằng nút +
  chụm; kéo xoay chỉ ±30° rồi bật về.
- Trong nhà: ẩn hẳn mái + tường trước + sàn tầng 2, camera cao nhìn trọn gian như gian trong Nhà của ta.
- Ưu: dễ nhất cho người không chơi game; thấy nhiều, không bao giờ lạc hướng; joystick = hướng màn (đơn giản). Hợp màn dọc.
- Nhược: mất cảm giác "đi trong trấn" (cổng, núi, trời ít thấy); cảnh đã dựng theo góc sau lưng (biển, hoành phi quay về một phía) — hướng
  cố định sẽ nhìn lưng nhiều công trình; nhân vật nhỏ, khó thấy cử chỉ / trang phục. Bỏ phần lớn R-DIEU-3, R-DIEU-4.
- Hiệu năng: thấy nhiều cảnh hơn → **draw call tăng ở trấn** (phải đo; trần 150), sương xa phải đẩy ra. Độ khó: vừa.

### B — Theo sau mềm, xa và cao hơn (ảnh `V334-b-san.jpg`, `V334-b-san-ngang.jpg`, `V334-b-taphoa.jpg`)
- Giữ R-DIEU-3 (dây kéo, tự về sau lưng, xoay tay) nhưng **đổi số**: ~7,5 m, cúi ~26°; **FOV theo tỉ lệ màn** (màn dọc giữ FOV ngang ≥ ~40°
  bằng cách lùi thêm / nới FOV dọc tới ~65°, màn ngang giữ 55°).
- Vật cản: vật đặc → **nâng cao trước, kéo gần sau** (tối thiểu ~4 m thay 1,2 m); trong nhà **ẩn hẳn** mái / tường trước / sàn tầng 2 để nâng
  camera được (6 m, cúi ~50°), nhà 2 tầng thì trần camera dưới sàn tầng trên.
- Ưu: sửa ít (đổi số + logic vật cản / trong nhà), giữ cảm giác thế giới 3D; Tạp hoá thấy được Chưởng quỹ.
- Nhược: tiện ích vẫn chung một camera — nhân vật vẫn có thể che NPC / ao / bàn khi đứng thẳng trước; người chơi vẫn phải tự xoay.
- Hiệu năng: tăng nhẹ vật trong khung (đo fps trấn). Độ khó: thấp.

### C — Lai: B ngoài trời + "khung cảnh" đặt sẵn ở tiện ích (ảnh `V334-c-lc-chutro.jpg`, `V334-c-thuyta.jpg`)
- Đi lại: như B.
- Bước vào **vùng tiện ích** (vòng sáng / vùng chạm đã có) hoặc **bấm Nói chuyện / Cho cá ăn / Ngồi** → camera trượt 0,5 s sang **khung đặt sẵn
  trong đặc tả** (`camera.spots[]`: tâm, hướng, khoảng cách, góc, màn dọc / ngang), tắt tự về sau lưng; kéo tay vẫn xoay được trong ±giới hạn;
  rời vùng / xong việc → trượt về camera sau lưng.
- **Nói chuyện NPC**: khung 2 người tự tính (vai qua vai, nhân vật ⅓ một bên, NPC ⅓ bên kia), không cần đặt tay từng NPC.
- Ưu: tiện ích nào cũng "đẹp như ảnh concept" và luôn thấy thứ đang tương tác; dùng lại được camera đã có (bao quát V-182, bàn chơi, nghe giảng,
  khung phòng) — gom thành một hệ "khung cảnh"; phiên thiết kế `/canh` đặt khung bằng số trong đặc tả (luật 8).
- Nhược: nhiều việc nhất (mỗi tiện ích một khung + thử 2 hướng màn); chuyển camera nhiều quá dễ chóng mặt → phải trượt êm, chỉ khi dừng / bấm.
- Hiệu năng: như B; khung cố định còn cho phép tắt cây xa / núi xa theo khung (giảm tải). Độ khó: vừa – cao (làm theo đợt).

### Bảng theo tiện ích (đề xuất cho phương án C)

| Tiện ích | Khi tới gần / dùng | Khung đề xuất |
|---|---|---|
| Sân trấn, đường đi | đi lại | B: 7,5 m, 26°, theo sau mềm |
| Trà lâu tầng 1 | bước vào gian | ẩn mái + sàn tầng 2; camera chéo cao từ phía cửa thấy quầy + tiểu nhị + các bàn; ngồi bàn trà → góc ngồi hiện có |
| Trà lâu / Tàng Thư Các tầng 2 | lên tầng 2 | ẩn mái; camera dưới mái, cúi ~45°, thấy lan can + án thư |
| Tạp hoá, Tiệm May | tới quầy (vùng nút Mua) | khung 2 người với chưởng quỹ / thợ may, quầy ở giữa dưới |
| Học Đường | vào giảng đường | ẩn mái, chéo cao thấy bảng + án; ngồi án → camera nghe giảng (đã có) |
| Kỳ Văn Uyển bàn cờ | đứng cạnh bàn | khung chéo thấy cả bàn + ghế + NPC đánh cờ; ngồi → camera bàn chơi (đã có) |
| Mặc Trì thuỷ tạ (cho cá ăn) | vào thuỷ tạ / bấm Cho cá ăn | camera bên kia ao nhìn vào đình: ao cá ở tiền cảnh, nhân vật quay mặt về camera (`V334-c-thuyta.jpg`) |
| Vườn Bia | tới gần bia / bấm Ngâm | khung chính diện bia, nhân vật nhỏ một bên để đọc được chữ bia |
| Long Cung quảng trường | đi lại | B; nước / san hô không cần gì riêng |
| Long Cung chủ trò (4 nơi) | bấm Nói chuyện / mở trò | khung 2 người (`V334-c-lc-chutro.jpg`), trò 2D phủ lên như cũ |
| Nói chuyện NPC (mọi nơi) | bấm Nói chuyện | khung 2 người tự tính; xong thoại trả camera |
| Nhà của ta — sân | đi lại / Trang trí | B; Trang trí → bao quát (đã có) |
| Nhà của ta — gian trong | trong phòng | giữ khung phòng nhưng **màn dọc lùi ít hơn + bám nhân vật một phần** (hiện quá xa, `V334-hien-nhatrong.jpg`) |

### Luật cần đổi (khi làm)
- R-DIEU-3: số khoảng cách / góc mới; tắt tự về sau lưng trong khung cảnh. R-DIEU-4: nâng trước kéo sau, gần nhất ~4 m (B / C).
- R-HUD-2: mái / tường trước / sàn tầng trên **ẩn hẳn** thay mờ 15 %; bỏ "≤ 6 m" hoặc đổi thành góc cao.
- R-NPC-2: thêm khung 2 người khi thoại. Luật mới (vd. R-DIEU-9) "khung cảnh tiện ích". R-NHA-1: gian trong theo màn dọc.
- Không đổi renderer: không shadow realtime, pixelRatio ≤ 1,5; mỗi bước đo fps trấn trước / sau (thấy nhiều cảnh hơn = nhiều draw call hơn).

## 4. Đề xuất

**Phương án C, làm theo 3 đợt** — đợt 1 chính là phương án B (rẻ, sửa được phần lớn khó chịu ngay):
1. **Đợt 1** — số camera mới + FOV theo tỉ lệ màn + trong nhà ẩn mái / sàn tầng trên + vật cản nâng trước kéo sau. Đo fps.
2. **Đợt 2** — khung 2 người khi nói chuyện NPC (tự tính, áp mọi NPC + chủ trò Long Cung).
3. **Đợt 3** — `camera.spots[]` trong đặc tả + khung cho thuỷ tạ, quầy Tạp hoá / Tiệm May, bàn cờ, Vườn Bia; gom bao quát / bàn chơi / nghe giảng
   vào cùng hệ. Gian trong Nhà của ta chỉnh theo màn dọc.

Lý do không chọn A: cảnh và công trình đã dựng cho góc sau lưng; khoá hướng sẽ mất phần "đi trong trấn cổ" mà dự án đầu tư nhiều — nhưng lấy
tinh thần của A (cao hơn, ít phải xoay) vào B / C.

## 5. Câu hỏi cho người dùng
1. **Màn chính là dọc hay ngang?** Ngang hiện đã ổn, dọc thì quá hẹp. *Đề xuất*: hỗ trợ cả hai, chỉnh riêng cho dọc (FOV / khoảng cách theo tỉ lệ màn).
2. **Chọn phương án nào?** *Đề xuất*: C, làm đợt 1 (= B) ngay, đợt 2–3 sau.
3. **Có thêm nút đổi góc 2 nấc (gần / xa)** trên HUD không, hay chỉ chụm 2 ngón? *Đề xuất*: có — nút tròn trắng cùng cột nút hiện có
   (cần phiếu `/ui-apply phieu`, chờ thiết kế); code đổi góc (`toggleView`) đã có sẵn.
4. **Trong nhà ẩn hẳn mái / tường trước** (kiểu nhà búp bê như gian trong Nhà của ta) thay vì mờ 15 %? *Đề xuất*: có — đây là điều kiện để nâng
   camera trong Trà lâu, Tạp hoá, Học Đường.
