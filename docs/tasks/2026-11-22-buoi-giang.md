# Buổi giảng — Mặc Ông giảng trên bảng, nhân vật ngồi nghe (V-20261122-243)
- Yêu cầu: "ban đầu Mặc Ông sẽ ở ngoài lớp, sau đó nói chuyện đăng ký lớp, rồi từ đó vào học, nhưng việc học không phải như bây giờ mà là
  học nghĩa là Mặc Ông sẽ giảng trên bảng còn nhân vật sẽ ngồi nghe".
- Đã hỏi, chốt (người dùng 2026-11-22):
  1. Mặc Ông **đứng sân trước giảng đường**; nói chuyện → đăng ký (màn chọn cấp V-231C giữ) → **"Vào lớp"**: thầy đi vào đứng bục giảng,
     **nhân vật tự đi vào ngồi án**, bắt đầu giảng; học xong thầy ra lại sân.
  2. Buổi học = **giảng từng từ, có câu hỏi xen**: camera ngồi nhìn lên bảng; thầy viết từng từ lên **bảng đen 3D** (chữ Hán + pinyin + hình
     minh hoạ), đọc to (âm R-AM-5), giảng nghĩa + câu ví dụ bằng bong bóng thoại, chỉ tay vào bảng; sau vài từ hỏi 1 câu nhanh (chọn đáp án);
     nút **Tiếp / Nghe lại** (máy tính có ô phím).
  3. **Thay hẳn** màn trang từ kiểu Sổ từ của buổi học (V-231C) bằng buổi giảng; xem lại từ thì mở Sổ từ như thường.
- Loại: sửa hành vi + giao diện mới + cảnh (động tác NPC, bảng động) · Cỡ: **lớn** · Trạng thái: **chờ duyệt** (kế hoạch + thiết kế
  `design/screens/BuoiGiang-*.png` chưa chốt)
- Thiết kế (chờ duyệt): `design/docs/screen_specs.md` mục "Buổi giảng", 9 artboard `design/source/BuoiGiang-*.dc.html`, chuỗi `lecture*` (`design/l10n/vi.arb`).
  Không cần ảnh concept (không có công trình / khu mới — nội thất `lop-hoc` + bảng đen sẵn có, decisions/0006 miễn).

## Phạm vi
**Sẽ sửa**
- `docs/testing/quy_tac/LOP.md` — R-LOP-1 (chỗ đứng thầy: sân ↔ bục), R-LOP-2 (lựa chọn "Vào lớp"), R-LOP-3 (nội dung buổi = buổi giảng), thêm
  R-LOP-8 (buổi giảng: nhịp, câu hỏi xen, Tiếp / Nghe lại, dừng giữa chừng); `HANH.md` R-HANH-3 (màn bài từ không còn là buổi học), `DIEU.md`
  (camera ngồi nghe giảng — ngoại lệ R-DIEU-7 / R-NGOI-1).
- `web/src/zones/lopHocBuoi.ts` — máy trạng thái buổi viết lại thành buổi giảng (mở đầu → từ i (viết · đọc · giảng) → câu hỏi xen → … → kết
  thúc); thuần, vitest.
- `web/src/zones/lopHocThoai.ts` — lựa chọn "Vào lớp — Buổi n · <chủ đề>" thay "Học buổi tiếp"; thoại giảng (mở đầu, khen, sửa, kết) mới
  `web/src/zones/lopHocGiang.ts` (thuần).
- `web/src/scene/kien_truc/noi_that.ts` — bảng đen `lop-hoc` thêm mặt chữ động (canvas texture) + trả mốc: chỗ thầy viết / chỉ, chỗ ngồi án
  "học trò" (án hàng đầu, lối giữa); vẽ bảng mới `web/src/scene/bangDen.ts` (canvas 1024 × 512, vẽ lại khi đổi bước).
- `web/src/player/` — động tác thầy **viết bảng** / **chỉ bảng** (dáng tay như `lamVuonDang.ts` / `bieuCamDang.ts`), đi giữa sân ↔ bục
  (`npcRoute.ts` `RouteWalker` hoặc `collision/gridPath.ts` như tiểu nhị).
- Ghép mới `web/src/buoiGiang.ts` (dẫn vào lớp, ngồi, camera, nhịp, âm, gọi `courseAct`), `web/src/lopHoc.ts` (mở buổi giảng thay trang từ),
  `main.ts` vài dòng (camera / phím / Esc / back).
- HUD mới `web/src/ui/buoiGiangHud.ts` + `buoiGiang.css` (tiêu đề trên cảnh, bong bóng thầy, khay Tiếp / Nghe lại, thẻ câu hỏi, thẻ kết thúc,
  hộp dừng) — dùng lại `phimNho`, `amTu.ts` (`phatTu`), khung gỗ + giấy `lopHoc.css`, hộp `.ch-confirm`, `thongBao` (xu bay).
- Gỡ: thân buổi trong `web/src/ui/lopHocHoc.ts` (trang từ, câu nhanh, cuối buổi), CSS `.lh-b-*` trong `lopHoc.css`, test tương ứng.
- Đặc tả `design/scene/scene.json` — Mặc Ông (`su-phu`) dời ra sân trước giảng đường (việc `/canh`, nhỏ — miễn concept); `NpcSpec` thêm chỗ
  đứng bục nếu cần (`spec.ts` mặc định giữ cảnh cũ).

**Cần kiểm tra** — `web/src/bridge/courseBridge.ts` + `docs/bridge.md` (`courseAct` "học xong buổi" giữ nguyên dạng → **không đổi cầu nối**),
`app/lib/journey/course.dart` (luật lưu + thưởng không đổi), `ngoiMat.ts` / `gamePlay.ts` `tableCamera` (mẫu camera ngồi), `townNpcs.ts`
(NPC đi), `tieuNhi.ts` (đường lưới trong nhà), `thanhCongCu` (ẩn thanh khi giảng), `chatRoom.ts` (bong bóng NPC), `hocDuong.test.ts`,
`lopHocView.test.ts`, `lopHocBuoi.test.ts`, Canvas 3D (`designPreview.ts`).

**Không đụng** — màn chọn cấp / lộ trình / bài kiểm tra / kết quả / chứng chỉ (V-231C), luật lưu Flutter, Sổ từ, từ gắn vật (R-VAT-*), Nói theo
ở thẻ từ gắn vật.

## Giả định / cần quyết định
1. **"Nói theo"** (ghi âm so giọng ở trang từ cũ) — bỏ khỏi buổi giảng (đề xuất; vẫn có ở thẻ từ gắn vật / Sổ từ) hay thêm nút "Nói theo" trên khay?
2. **Câu hỏi xen**: mỗi 2–3 từ một câu (buổi 6–7 từ → 2–3 câu), câu về từ vừa giảng, sai không trừ gì, thầy giảng lại. Có muốn **bắt trả lời lại
   tới khi đúng** không? (đề xuất: không — chỉ đếm "đúng a / q" cho vui, thưởng +10 không phụ thuộc.)
3. **Tiếp** chỉ bằng tay (đề xuất) hay có chế độ thầy tự giảng tiếp sau ≈ 3 s?
4. **Đang ở trong lớp** mà mở buổi (ví dụ "Học tiếp: Buổi n+1" ở thẻ kết thúc, hay từ lộ trình): ngồi luôn, thầy ở bục — đề xuất có. Thầy ra sân
   khi nhân vật **đứng dậy** hoặc rời lớp.
5. Màn lớp (chọn cấp / lộ trình / thi) vẫn mở bằng thoại ở **sân** (thầy ngoài lớp) — đề xuất; "Làm bài kiểm tra" giữ dạng bảng giữa màn (không
   ngồi án).
6. Ngồi án **thường** (R-NGOI-1) trong lớp khi không có buổi: giữ như cũ (camera ngồi toàn cảnh).

## Nhiệm vụ
Lớp dưới lên. Cỡ: S ≤ 1 file nhỏ · M vài file · L nhiều file / cần thử máy.

- [ ] 1. **Sổ luật** (S) — sửa R-LOP-1/2/3, R-HANH-3, thêm R-LOP-8 + camera nghe giảng (DIEU); `/dong-bo-quy-tac` chép online. Xong khi:
      `dart tool/rule_trace.dart` sạch, sổ online khớp.
- [ ] 2. **Luật buổi giảng thuần** (M · `zones/`) — `lopHocBuoi.ts` viết lại: bước `mo-dau | tu(i, pha: viet·doc·giang) | hoi(j) | xong`,
      lịch câu hỏi (sau từ 2, 4, 6…; ≤ 3 câu), `tiep`, `ngheLai`, `chon`, `soDung`; thoại `lopHocGiang.ts` (mở đầu, câu giảng, khen / sửa, kết — R-HUD-4).
      Test vitest `lopHocBuoi.test.ts` (đổi), `lopHocGiang.test.ts`. Xong khi: `npm test` xanh, đủ nhánh câu hỏi đúng / sai / dừng giữa.
- [ ] 3. **Vị trí thầy + dẫn vào lớp** (M · `scene/`, `player/`, ghép) — `su-phu` đứng sân trước cửa (đặc tả, `/canh`); "Vào lớp" → thầy đi
      theo đường (cửa → lối giữa → bục, `gridPath` như tiểu nhị), nhân vật tự đi tới án học trò (đi như chạm-để-đi, khoá điều khiển), "Chạm để
      bỏ qua" → dịch chuyển tức thì; kết thúc → thầy đi ra sân. Test: `hocDuong.test.ts` (mốc bục / án / sân trong phòng, đường không chạm va chạm).
      Xong khi: thử trình duyệt đi vào / ra không kẹt, ≤ 6 s.
- [ ] 4. **Ngồi án + camera nhìn bảng** (M · `input/` / ghép) — dáng ngồi án (R-NGOI-1 sẵn có), camera cố định sau – trên đầu nhân vật nhìn tâm
      bảng (khung theo `screen_specs` — dọc bảng nửa trên, ngang lệch trái), số camera trong `SceneSpec` (`camera.lecture`, mặc định), khoá xoay /
      zoom, R-DIEU-4 không áp. Xong khi: ảnh chụp 3 tỉ lệ khớp `BuoiGiang-giang-*`.
- [ ] 5. **Bảng đen vẽ chữ động** (M · `scene/`) — `bangDen.ts`: canvas 1024 × 512 → `CanvasTexture` trên mặt bảng (`MeshBasicMaterial`, 1 draw
      call, thay lớp chữ phấn cũ), vẽ: mở đầu / từ (hình `hinh.g.ts` + Hán font `Han Serif` + pinyin) / câu hỏi / tổng kết; hiện dần (viết) bằng mặt
      nạ quét trái → phải 1,2 s; vẽ lại chỉ khi đổi bước (`needsUpdate`). Font chữ Hán: bảo đảm subset `fonts:han` có đủ chữ của giáo trình.
      Xong khi: Canvas 3D `?dang=buoi-giang` hiện đủ 4 trạng thái.
- [ ] 6. **Động tác thầy viết / chỉ** (M · `player/`) — dáng "viết" (tay phải giơ chạm bảng, lắc nhẹ theo nét) + "chỉ" (tay duỗi về chữ, đầu nhìn
      người học) + quay người giữa bảng ↔ lớp; dùng xương chuẩn như `lamVuonDang.ts`. Xong khi: phòng thử `?dang=dong-tac` có hai dáng, không
      xuyên thân.
- [ ] 7. **Nhịp giảng + âm** (M · ghép `buoiGiang.ts`) — mỗi từ: viết → chỉ + đọc từ (`phatTu`) → bong bóng giảng → đọc câu ví dụ → chờ Tiếp; Tiếp
      khi đang nói = cắt âm sang bước kế; Nghe lại = đọc lại từ + câu. Không có âm → chỉ bong bóng (R-AM-5). Xong khi: thử máy nghe đủ, không chồng âm.
- [ ] 8. **HUD buổi giảng** (M · `ui/`) — theo `BuoiGiang-*`: tiêu đề chữ trên cảnh, nút đóng + hộp "Dừng buổi giảng?", bong bóng thầy (neo đầu
      thầy chiếu màn hình, kẹp trong vùng an toàn), khay "Từ i / k" + Nghe lại + Tiếp, thẻ câu hỏi 4 phương án, thẻ kết thúc; ô phím R · Enter /
      Space · 1–4 · S · Esc (R-DIEU-9); ẩn thanh công cụ / bản đồ nhỏ / chat trong buổi. Test DOM nhẹ (vitest jsdom nếu có sẵn) hoặc ảnh so.
- [ ] 9. **Câu hỏi xen** (S · ghép + HUD) — bảng chuyển chữ hỏi; chọn → chấm tại chỗ, thầy khen / sửa, bảng khoanh + pinyin; Tiếp.
- [ ] 10. **Kết thúc + thưởng** (S) — `courseAct` hoàn thành buổi như cũ (+10 lần đầu, bài vào Sổ từ — R-LOP-3 / R-VAT-8), xu bay hệ thông báo
      V-201; "Học tiếp" → buổi kế tại chỗ; "Xem Sổ từ" → mở Sổ từ (nhân vật đứng dậy); "Đứng dậy" → thầy ra sân. Dừng giữa → không gửi gì.
- [ ] 11. **Gỡ màn trang từ cũ** (S) — xoá thân buổi trong `ui/lopHocHoc.ts` (`dauBuoi`, trang từ, câu nhanh, cuối buổi), CSS `.lh-b-*`, chuỗi
      không dùng; lộ trình chạm ô buổi → buổi giảng. Liệt kê rác: `LopHoc-buoi-dau-*`, `LopHoc-buoi-xong-*` (đánh dấu "thay bởi BuoiGiang" khi chốt).
- [ ] 12. **Canvas 3D + build** (S) — `?dang=buoi-giang&buoc=mo-dau|tu|hoi|xong`; `npm run build`; đo fps trước / sau trong lớp.

## Rủi ro hiệu năng
- Bảng: thay 1 mặt phẳng chữ phấn (đã có khi `han` khác rỗng) bằng 1 mặt `CanvasTexture` 1024 × 512 (≈ 2 MB VRAM) → **+0–1 draw call**; vẽ lại
  canvas chỉ khi đổi bước (≈ 10–20 lần / buổi), hiệu ứng "viết" quét 1,2 s = cập nhật texture mỗi khung trong 1,2 s → giới hạn 20 lần / s.
- Thầy đi trong lớp: dùng model có sẵn, không thêm đèn / bóng (quy tắc 4). Camera cố định → giảm việc R-DIEU-4.
- Hình minh hoạ vẽ vào canvas: ảnh webp ≤ 10 KB đã nạp cho Sổ từ, không tải thêm.
- Âm: một kênh `phatTu`, dừng âm cũ trước khi phát.

## Kiểm tra cuối
dart tool/check.dart --changed · cd web && npx tsc --noEmit && npm test && npm run build · cd app && flutter analyze ·
flutter test -r failures-only test/rules · dart tool/rule_trace.dart · thử máy: Android tầm trung fps trong lớp ≥ 30, dọc + ngang, máy tính phím.
