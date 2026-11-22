# Buổi giảng — Mặc Ông viết bảng + giảng bằng tiếng nói, nhân vật ngồi nghe (V-20261122-243)
- Yêu cầu: "ban đầu Mặc Ông sẽ ở ngoài lớp, sau đó nói chuyện đăng ký lớp, rồi từ đó vào học, nhưng việc học không phải như bây giờ mà là
  học nghĩa là Mặc Ông sẽ giảng trên bảng còn nhân vật sẽ ngồi nghe" · lượt 2: "Tôi không muốn có bất cứ hình thoại nào mà tất cả phải được
  viết ở trên bảng và âm thanh giảng bài, nói chung giống như buổi học ngoài thực tế".
- Đã chốt (người dùng 2026-11-22):
  1. Mặc Ông **đứng sân trước giảng đường**; nói chuyện → đăng ký / lộ trình / chứng chỉ (màn V-231C giữ) → **"Vào lớp"**: thầy đi vào bục,
     **nhân vật tự đi vào ngồi án**; học xong, đứng dậy → thầy ra lại sân.
  2. **Không bong bóng thoại, không thẻ nổi**: mọi chữ (Hán, pinyin, nghĩa tiếng Việt, câu ví dụ, câu hỏi, đáp án) **viết trên bảng đen 3D**;
     thầy **giảng bằng tiếng nói** — giọng nam tiếng Việt Microsoft qua Azure (vd. `vi-VN-NamMinhNeural`, cùng khoá Azure của V-207), file âm
     **tạo sẵn theo bài**; phần tiếng Trung dùng âm từ vựng sẵn có (R-AM-5). Chưa có khoá → chỉ âm Trung, phần Việt im lặng (chữ vẫn trên bảng).
  3. **Giảng liền mạch** (viết → đọc → giảng → tự sang từ sau); người học có **Tạm dừng / Nghe lại từ vừa rồi** (HUD tối thiểu ở mép, máy tính
     có ô phím).
  4. Vài từ một lần thầy **viết câu hỏi lên bảng**, người học **chọn ngay trên bảng** (chạm / phím số); sai → thầy giảng lại đáp án rồi đi tiếp.
  5. Hết buổi thầy hỏi học tiếp (viết + nói) — học tiếp ngồi tại chỗ; đứng dậy thì thầy ra sân. **Bài kiểm tra cuối cấp cũng làm ngồi tại án,
     đề trên bảng.**
- Loại: sửa hành vi + giao diện mới + cảnh (bảng động, động tác NPC) + âm (tạo âm giảng) · Cỡ: **lớn** · Trạng thái: **code xong (nhánh `viec/buoi-giang`) — chờ: chép luật online (phiên chính), tạo âm giảng (cần khoá Azure), thử máy** (thiết kế chốt mục 2026-11-22.25).
- Thiết kế (chốt 2026-11-22.25): `design/docs/screen_specs.md` mục "Buổi giảng", 12 artboard `design/source/BuoiGiang-*.dc.html`, chuỗi `lecture*` + `board*`
  (`design/l10n/vi.arb`). Không cần ảnh concept (nội thất `lop-hoc` sẵn có; đổi cỡ bảng = việc nhỏ, decisions/0006 miễn).

## Phạm vi
**Sẽ sửa**
- Sổ luật `docs/testing/quy_tac/LOP.md` (R-LOP-1 chỗ thầy sân ↔ bục; R-LOP-2 "Vào lớp"; R-LOP-3 buổi = buổi giảng; R-LOP-4 bài kiểm tra trên
  bảng; mới **R-LOP-8** buổi giảng, **R-LOP-9** dẫn vào lớp / ra sân), `AM.md` (mới **R-AM-6** âm giảng tiếng Việt tạo sẵn), `HANH.md` R-HANH-3,
  `DIEU.md` (camera nghe giảng, ngoại lệ R-DIEU-4 / R-DIEU-7).
- Kịch bản giảng thuần `web/src/zones/lopHocGiang.ts` (mới) — sinh từ dữ liệu từ (`zones/sach/hsk*.ts`: Hán, pinyin, nghĩa, câu ví dụ) + giáo trình
  `zones/tuVung/bai.ts`: danh sách bước (viết · âm Trung · lời Việt · nghỉ), câu hỏi xen, lời khen / sửa, lời kết; **cùng nguồn** cho công cụ tạo âm.
- Máy trạng thái `web/src/zones/lopHocBuoi.ts` (viết lại: chạy theo đồng hồ + tạm dừng / nghe lại / chọn / dừng), `lopHocThi.ts` (giữ luật, thêm
  trạng thái "hỏi nộp", "kết quả" để vẽ bảng), `lopHocThoai.ts` ("Vào lớp — Buổi n", "Làm bài kiểm tra" → vào lớp).
- Âm: công cụ tạo âm giảng `web/scripts/am-giang.mjs` (+ `npm run am:giang`, theo mẫu `am-tu.sh` / `am.mjs` V-207) → `design/am/giang/<bài>/*.mp3`
  (người dùng nghe duyệt) → chép `web/public/am/giang/**` + bảng sinh `web/src/zones/lopHocGiang.g.ts` (file sinh — ghi vào bảng CLAUDE.md).
- Cảnh: bảng đen `web/src/scene/kien_truc/noi_that.ts` `lop-hoc` (cỡ bảng theo đặc tả, mặt chữ động, mốc thầy viết / chỉ, án học trò, chỗ đứng
  sân) + vẽ bảng `web/src/scene/bangDen.ts` (mới: canvas → `CanvasTexture`, chọn ô bằng toạ độ UV), `SceneSpec` (cỡ bảng, `camera.lecture`;
  mặc định giữ cảnh cũ), `design/scene/scene.json` (Mặc Ông ra sân — `/canh`).
- NPC: động tác **viết / chỉ / quay** (`web/src/player/` theo `lamVuonDang.ts`), đi sân ↔ bục (`collision/gridPath.ts` như tiểu nhị).
- Ghép mới `web/src/buoiGiang.ts` (vào lớp, ngồi, camera, chạy kịch bản, âm, chạm bảng, gọi `courseAct`), `web/src/lopHoc.ts` (mở buổi / kiểm tra
  qua buổi giảng), `main.ts` vài dòng (camera, phím, Esc, back).
- HUD `web/src/ui/buoiGiangHud.ts` + `.css` (chữ trên cảnh, nút tròn Tạm dừng / Tiếp tục / Nghe lại, nút đóng; dùng lại `#actions` style, `phimNho`).
- Gỡ: thân buổi + bài kiểm tra + kết quả trong `web/src/ui/lopHocHoc.ts`, CSS `.lh-b-*` / kiểm tra trong `lopHoc.css`, test tương ứng.

**Cần kiểm tra** — `bridge/courseBridge.ts` + `docs/bridge.md` (`courseAct` học xong buổi / nộp bài **giữ nguyên dạng** → không đổi cầu nối),
`app/lib/journey/course.dart`, `ui/amTu.ts` (`phatTu`), `zones/tuVung/am.g.ts`, `web/scripts/am.mjs`, `.claude/skills/tai-nguyen/scripts/am-tu.sh`
(khoá Azure V-207), `ngoiMat.ts` / `gamePlay.ts` `tableCamera`, `tieuNhi.ts`, `thanhCongCu` (ẩn thanh), `thongBao` (xu bay), `hocDuong.test.ts`,
`lopHocView.test.ts`, `lopHocThi.test.ts`, Canvas 3D `designPreview.ts`, font chữ Hán (`fonts:han` phải có đủ chữ câu ví dụ để vẽ canvas).

**Không đụng** — chọn cấp / lộ trình / chứng chỉ / Túi đồ / treo nhà (V-231C), luật lưu + thưởng Flutter, Sổ từ, từ gắn vật (R-VAT-*).

## Giả định / cần quyết định
1. **Cỡ bảng đen**: 4 × 1,6 m hiện tại quá dẹt để viết đủ chữ khi màn dọc → đề xuất **4,6 × 3,1 m** (tỉ lệ 1,48, chiếm gần hết vách sau 13 m,
   mép dưới ≈ 0,9 m trên bục). Thiết kế vẽ theo tỉ lệ này.
2. **Câu hỏi xen**: sau từ 2, 4, 6 (≤ 3 câu / buổi), hỏi từ vừa giảng, dạng a / d xen kẽ; chọn sai → giảng lại rồi đi tiếp, không bắt chọn lại.
3. **"Nói theo"** (ghi âm so giọng) — bỏ khỏi buổi giảng (vẫn có ở từ gắn vật / Sổ từ).
4. **Lời giảng tiếng Việt**: theo mẫu cố định sinh từ dữ liệu ("<từ> — đọc là <pinyin>, nghĩa là <nghĩa>. Ví dụ: … nghĩa là …") — không viết tay
   từng bài; câu dẫn / khen / sửa / kết có vài biến thể. Pinyin trong lời Việt đọc bằng âm Trung của từ (không để giọng Việt đọc pinyin).
5. **Khoá Azure**: dùng khoá của V-207 trên máy người dùng (biến môi trường, không commit); chưa có → bỏ qua, chạy chế độ im lặng phần Việt.
6. Ngồi án thường (R-NGOI-1) trong lớp khi không có buổi: giữ như cũ.

**Người dùng duyệt (2026-11-22):** thiết kế bản 2 (12 ảnh `BuoiGiang-*`) **duyệt**; cả 5 điểm theo đề xuất — (1) bảng **4,6 × 3,1 m** ·
(2) câu hỏi sau từ 2, 4, 6, sai → thầy giảng lại rồi đi tiếp, không bắt chọn lại · (3) **bỏ "Nói theo"** · (4) lời giảng tiếng Việt **sinh tự động
theo câu mẫu** · (5) âm giảng **HSK 1 trước** (đóng gói HSK 1; HSK 2 sau). Thiết kế chốt: `design/CHANGELOG.md` mục 2026-11-22.25.

## Nhiệm vụ
Cỡ: S ≤ 1 file nhỏ · M vài file · L nhiều file / cần thử máy.

- [x] 1. **Sổ luật** (S) — sửa R-LOP-1/2/3/4, R-HANH-3, thêm R-LOP-8/9, R-AM-6, camera nghe giảng (DIEU); `/dong-bo-quy-tac`. Xong khi:
      `dart tool/rule_trace.dart` sạch, sổ online khớp.
- [x] 2. **Kịch bản giảng mỗi bài** (M · `zones/`) — `lopHocGiang.ts`: từ dữ liệu từ + bài sinh danh sách bước `{viet: phần bảng, am: 'zh:<id>' |
      'vi:<mã câu>', nghi: s}` + câu hỏi xen (R-TU-2) + lời khen / sửa / kết; mã câu Việt ổn định (băm nội dung) để công cụ âm dùng chung. Test vitest
      `lopHocGiang.test.ts` (mỗi bài HSK 1–2 sinh đủ bước, không thiếu nghĩa / ví dụ, câu hỏi đúng vị trí). Xong khi: `npm test` xanh.
- [~] 3. **Tạo âm giảng tiếng Việt qua Azure** (M · `web/scripts/`, skill `tai-nguyen`) — `am-giang.mjs`: đọc kịch bản (task 2) → gọi Azure TTS
      `vi-VN-NamMinhNeural` (SSML, tốc độ chậm −10 %), lưu `design/am/giang/<bài>/<mã>.mp3`, bỏ qua file đã có, `--chi <bài>`, `--nghe`; chép +
      sinh `lopHocGiang.g.ts` (danh sách mã có âm) trong `npm run am`. Không khoá → báo + thoát 0. Ghi giấy phép / nguồn âm (`design/am/`). Người
      dùng nghe duyệt bài 01–03 trước rồi tạo hết 50 bài. Xong khi: bài 01 phát đủ, build nhận âm, kích thước ghi lại (ước ≈ 25 câu × 50 bài × 15 KB
      ≈ 19 MB — cần duyệt nếu lớn).
- [x] 4. **Máy trạng thái buổi giảng** (M · `zones/`) — `lopHocBuoi.ts` viết lại: chạy bước theo thời lượng âm (hoặc độ dài chữ khi im lặng),
      `tamDung`, `tiepTuc`, `ngheLai` (về đầu từ đang / vừa giảng), `chon(i)` ở câu hỏi (đúng → khen; sai → bước giảng lại), cuối buổi (học tiếp /
      đứng dậy / làm bài kiểm tra), dừng giữa (chưa học). Bài kiểm tra: `lopHocThi.ts` thêm bước hỏi nộp + kết quả. Test vitest đủ nhánh.
- [x] 5. **Vị trí thầy + dẫn vào lớp / ra sân** (M · `scene/`, `player/`, ghép) — `su-phu` đứng sân trước cửa (đặc tả, `/canh`); "Vào lớp" / "Làm bài
      kiểm tra" → thầy đi cửa → lối giữa → bục (`gridPath`), nhân vật tự đi tới án học trò (khoá điều khiển), "Chạm để bỏ qua" → dịch tức thì;
      đứng dậy → thầy đi ra sân. Test `hocDuong.test.ts` (mốc bục / án / sân, đường không chạm va chạm). Xong khi: đi vào / ra ≤ 6 s, không kẹt.
- [x] 6. **Ngồi án + camera nhìn bảng** (M · ghép, `SceneSpec`) — camera cố định sau – trên đầu nhìn tâm bảng, khung theo `BuoiGiang-*` (dọc: bảng
      gần hết bề ngang, nửa trên; ngang / máy: bảng ≈ 76 % cao); `camera.lecture` trong đặc tả (mặc định); khoá xoay / zoom; R-DIEU-4 không áp.
- [x] 7. **Bảng đen vẽ chữ động + chọn trên bảng** (L · `scene/`) — cỡ bảng mới (quyết định 1); `bangDen.ts`: canvas 1024 × 690 → `CanvasTexture`
      (1 mặt, `MeshBasicMaterial`, thay lớp chữ phấn cũ); vẽ các trạng thái: giảng từ (hình `hinh.g.ts`, Hán, pinyin, nghĩa, ví dụ, gạch chân phần
      đang đọc), câu hỏi + 4 ô, đúng / sai + dòng giảng lại, hết buổi + 2 ô, hỏi dừng, bài kiểm tra (vạch 30, ô chọn, ‹ ›), hỏi nộp, kết quả;
      "viết dần" = mặt nạ quét 1,2 s; `hitBoard(uv)` → ô nào (tia chọn từ `tapToMove` `pickObject`). Xong khi: Canvas 3D `?dang=buoi-giang&buoc=…`
      khớp 12 ảnh thiết kế; chạm đúng ô trên điện thoại.
- [x] 8. **Động tác thầy viết / chỉ / quay** (M · `player/`) — dáng viết (tay phải chạm bảng, rung nhẹ theo nét), chỉ (tay duỗi về phần đang đọc,
      đầu nhìn học trò), quay người bảng ↔ lớp; phòng thử `?dang=dong-tac`. Xong khi: không xuyên thân, khớp nhịp task 4.
- [~] 9. **Ghép âm + nhịp** (M · `buoiGiang.ts`) — phát nối tiếp âm Trung (`phatTu`) + âm Việt (task 3) theo bước; tạm dừng = pause âm + đồng hồ;
      nghe lại = cắt âm, chạy lại từ; một kênh, không chồng âm; app xuống nền → tạm dừng. Thử máy: Android + iOS + trình duyệt.
- [x] 10. **HUD tối thiểu** (S · `ui/`) — chữ trên cảnh (tiêu đề + trạng thái), nút tròn Tạm dừng ↔ Tiếp tục / Nghe lại (Nghe đề) + nhãn viên thuốc,
      nút đóng; ô phím Space · R · 1–4 · ← → · Esc (R-DIEU-9); ẩn thanh công cụ / bản đồ nhỏ / ví / chat / joystick trong buổi.
- [x] 11. **Kết thúc + thưởng + bài kiểm tra** (S) — `courseAct` hoàn thành buổi như cũ (+10 lần đầu, bài vào Sổ từ — R-LOP-3 / R-VAT-8), xu bay
      V-201; học tiếp → buổi kế tại chỗ; sau buổi 25 → "Làm bài kiểm tra" tại chỗ; nộp bài → `courseAct` thi như cũ → kết quả trên bảng → "Xem
      chứng chỉ" mở giấy V-231 (đứng dậy).
- [x] 12. **Gỡ màn cũ** (S) — xoá thân buổi / kiểm tra / kết quả trong `ui/lopHocHoc.ts`, CSS, chuỗi, test thừa; lộ trình chạm ô buổi / ô kiểm tra →
      đóng màn lớp → vào lớp. Rác: `LopHoc-buoi-*`, `LopHoc-kiem-tra-*`, `LopHoc-ket-qua-*` (đánh dấu "thay bởi BuoiGiang" khi chốt).
- [x] 13. **Canvas 3D + build + đo** (S) — `?dang=buoi-giang&buoc=giang|tam-dung|hoi|sai|het|thi`; `npm run build`; đo fps trong lớp trước / sau.

## Rủi ro
- **Hiệu năng**: bảng = 1 mặt `CanvasTexture` 1024 × 690 (≈ 2,8 MB VRAM), +0–1 draw call (thay lớp chữ phấn cũ); vẽ lại khi đổi bước, "viết dần"
  cập nhật texture ≤ 20 lần / s trong 1,2 s. Thầy đi: model có sẵn, không đèn / bóng mới. Camera cố định → bớt việc R-DIEU-4.
- **Đọc chữ trên bảng 3D ở màn dọc**: chữ nhỏ nhất (pinyin câu ví dụ) ≈ 14 px; mờ nếu texture nhỏ / mipmap → canvas đủ lớn, `anisotropy`, chữ phấn
  không viền mảnh. Kiểm trên Android tầm trung.
- **Âm**: dung lượng gói app (ước ≈ 20 MB cho 50 bài) — có thể chỉ đóng gói HSK 1 trước; giọng Azure là dịch vụ trả phí ngoài máy (chỉ lúc tạo, app
  chạy offline). Chưa có khoá → chế độ im lặng phần Việt vẫn chạy.
- **Chạm trên bảng**: ô đáp án ≥ 44 px trên màn dọc (thiết kế: ô 164 × 44 đơn vị bảng ≈ 171 × 46 px) — đạt.

## Kiểm tra cuối
dart tool/check.dart --changed · cd web && npx tsc --noEmit && npm test && npm run build · cd app && flutter analyze ·
flutter test -r failures-only test/rules · dart tool/rule_trace.dart · thử máy: Android tầm trung fps trong lớp ≥ 30, dọc + ngang, máy tính phím, âm.

## Tiến độ (2026-11-22, phiên code)
- Xong: sổ luật (R-LOP-1/2/3/4/8/9, R-AM-6, R-HANH-3, R-DIEU-4 — **chờ chép online**); kịch bản `zones/lopHocGiang.ts` + máy trạng thái `lopHocBuoi.ts`
  + bố cục bảng `zones/bangGiang.ts` (vitest); bảng đen `ui/bangDen.ts` (ở `ui/` vì `scene/` không được import `zones/` — E-LOP); Mặc Ông ra hiên
  (`scene.json` su-phu) + đi vào bục (`buoiGiangThay.ts` — đường cố định theo lối giữa thay `gridPath`, test không cắt án); camera
  (`buoiGiangKhung.ts`); HUD (`ui/buoiGiangHud.ts`); ghép `buoiGiang.ts`; gỡ màn cũ; Canvas 3D `?dang=buoi-giang&buoc=…`; app thử `?lop=6&buoc=…`.
- Âm giảng: `npm run am:giang` (HSK 1 = 518 câu, ước ≈ 8 MB ở 48 kbps) — **chưa có `C:i3d	tszure.env` → chưa tạo**; tên tệp
  `design/am/giang/<mã>.mp3` phẳng (mã băm câu, câu chung giữa các bài dùng chung tệp — thay cho `<bài>/<mã>`). Có âm → ghi nguồn
  / điều khoản Azure vào `design/am/LICENSES.md` (phiên tài nguyên).
- Đo (Chrome headless SwiftShader, 390 × 844): đứng trong lớp 55 fps · 22 dc; nghe giảng 53 fps · 26 dc (bảng +1, camera nhìn bảng ít vật hơn).
  Chờ thử máy thật: Android tầm trung, iOS, âm.
