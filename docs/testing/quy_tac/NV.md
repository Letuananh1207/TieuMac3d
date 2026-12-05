> Sổ luật — mục lục, cách đọc cột: [../quy_tac.md](../quy_tac.md)

## NV — nhân vật chính (giới tính Nam / Nữ)

Code: **một nguồn luật** [app/lib/journey/nhan_vat.dart](../../../app/lib/journey/nhan_vat.dart), lưu
[app/lib/journey/progress_store.dart](../../../app/lib/journey/progress_store.dart) (khoá `nv.gioi-tinh`); bản TS chép
[web/src/zones/gioiTinh.ts](../../../web/src/zones/gioiTinh.ts) (ví thử R-TIEN-7 — `bridge/browserStore.ts`); cầu nối `getProgress.gender`,
`setGender` (docs/bridge.md); nhân vật [web/src/player/playerCharacter.ts](../../../web/src/player/playerCharacter.ts), ghép
[web/src/gioiTinh.ts](../../../web/src/gioiTinh.ts). Kế hoạch `docs/tasks/2026-11-22-gioi-tinh.md` (V-251).

| Mã | Quy tắc | Ví dụ | Xác nhận | App |
|---|---|---|---|---|
| R-NV-1 | **Chọn giới tính lần đầu**: máy chưa có dữ liệu → trước khi vào cảnh hiện màn chọn **Nam / Nữ** (chữ tiếng Việt, không chữ Hán — R-HUD-4); chọn một bên → **hộp xác nhận** ("Chọn Nữ? Sau này không đổi được." · Chọn · Quay lại); "Chọn" → lưu ngay, vào cảnh với nhân vật đúng giới; "Quay lại" → về màn chọn. Chưa chọn thì không vào cảnh (không có nút bỏ qua). Màn chọn theo thiết kế 2026-11-22.37 ("Chọn đệ tử"). **V-335 (R-LANG-3)**: chọn xong → người chơi mới vào mở đầu ở Thôn Hạnh Hoa (khi làng có cảnh). | Cài mới → màn chọn → Nữ → "Vào Học Xá" → hộp "Chọn đệ tử nữ? Sau này không đổi được." → Chọn → vào cảnh với nhân vật nữ; "Quay lại" → còn ở màn chọn. | chờ | ok · màn `web/src/ui/chonDeTu.ts`; trạng thái màn `ui/chonDeTuBoCuc.test.ts`; lưu + từ chối `nhan_vat_test.dart`, `zones/gioiTinh.test.ts` |
| R-NV-2 | **Một lần, không đổi**: đã có giới tính → không hiện màn chọn nữa; không có chỗ nào đổi; `setGender` khi đã có → từ chối (`da-chon`), giữ giới cũ. Giá trị lạ → từ chối (`bad`). | Đã chọn Nữ → mở lại app → vào thẳng cảnh, nhân vật nữ; `setGender('nam')` → `{ok: false, reason: 'da-chon', gender: 'nu'}`. | chờ | ok |
| R-NV-3 | **Người chơi cũ giữ Nam**: máy đã có dữ liệu app (bất kỳ khoá tiến độ nào — bài đã học, Văn tiền, nhà, vườn, trang phục, khoá học…; ví thử trình duyệt đã có dữ liệu) mà chưa có giới tính → coi là **Nam**, lưu luôn, không hỏi. Flutter bản cũ không gửi giới tính → Nam. | Bản cũ đã học "Chào hỏi" → cập nhật app → vào thẳng cảnh, nhân vật Nam; giới tính đã lưu "nam". Máy mới tinh → chưa có giới tính (màn chọn). | chờ | ok |
| R-NV-4 | **Nhân vật theo giới tính**: nhân vật trong cảnh, thẻ nhân vật trong túi đồ (R-TUI-1), nhân vật trên hạc (R-HANH-5), tay ngôi 1 (R-DIEU-7) dùng model của giới đã chọn; model nữ chưa có → tạm dùng model nam (không lỗi, không màn trắng — một dòng Console). Trình duyệt thử: `?gioi=nam` hoặc `?gioi=nu`\| `?gioi=nu` ép giới cho lần chạy đó (không lưu). | `?gioi=nu` khi chưa có `nhan-vat-nu.glb` → nhân vật Nam, Console "chưa có model nữ"; có file → nhân vật nữ đi / chạy / biểu cảm bình thường, thẻ nhân vật trong túi cũng là nữ. | chờ | ok · model nữ chờ concept (`docs/phieu_thiet_ke/2026-11-22-concept-nhan-vat-nu.md`); chọn model có test `player/playerCharacter.test.ts` |
