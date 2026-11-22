# Phiếu concept: thông báo & gợi ý thao tác — bỏ dải viên thuốc, kiểu chuyên nghiệp hơn (V-201)
- Trạng thái: đã chốt (2026-11-22.2) — D vật phẩm bay
- Đợi bởi: V-20261122-201
- Đã vẽ chi tiết (CHỜ DUYỆT, chưa có mục CHANGELOG): 16 artboard `design/source/ThongBao-*.dc.html`, ảnh `design/screens/ThongBao-*.png`, đặc tả `design/docs/screen_specs.md` mục "Thông báo"

Người dùng 2026-11-22: "từ này dừng để phần gợi ý ở đây nữa ví dụ các thanh khi câu được cái gì hay… nếu đang dùng thanh như này thì phải đổi
sang kiểu chuyên nghiệp khác vì để như này nhìn nhất thiếu chuyên nghiệp". Ảnh hiện trạng: `design/screens/GoiY-dai-dinh-hien-trang.png`
(dải viên thuốc trắng ở đỉnh màn: "Click luống · [E] mở vòng ở luống gần nhất").

## Kiểm kê chỗ đang dùng dải / tấm thông báo (theo code, 2026-11-22)

| Chỗ | Loại | File |
|---|---|---|
| Viên "Click luống · E mở vòng ở luống gần nhất" (vườn, máy tính) | gợi ý thao tác thường trực | `web/src/ui/gardenRing.ts` (`hintEl`), `gardenRing.css` |
| `#decorHint` — gợi ý khi trang trí (đang kéo / chọn đồ, vòng ngọc + chữ) | gợi ý thao tác thường trực | `web/src/ui/decorHud.ts` `setHint`, `decor.css` |
| Hàng phím trang trí `#keys` ("Q E xoay · Click đặt · Esc huỷ · Delete cất") + toast gợi ý phím lần đầu | gợi ý thao tác (thường trực / lần đầu) | `ui/decorHud.ts`, `homeDecor.ts:310` |
| `#decorToast`: "Đã cất … vào túi", "Mua … ở Tạp hoá…" | báo sự kiện thoáng qua | `ui/decorHud.ts` `toast`, `homeDecor.ts` |
| `#decorToast`/lý do: "Không đặt được — …" | báo lỗi | `homeDecor.ts:293`, `decorHud.ts` (`reason`) |
| `#gardenToast` (`.gh-toast`): thu hoạch, "chín rồi", "+1 Cỏ khô vào kho", đã làm xong việc | báo sự kiện thoáng qua (hình món + chữ) | `ui/gardenHud.ts`, `homeGarden.ts`, `nongTrai.ts`, `style.css:501` |
| Toast từ chối nông trại (thiếu hạt, kho đầy…) | báo lỗi | `zones/nongHud.ts` `refuseToast` → `gardenHud.toast` |
| Bảng/nhãn ao cá `#gardenLabel` (tên cá, thanh tiến độ; kết quả câu cá ở `zones/aoCa.ts`) | báo sự kiện (câu được gì) + trạng thái | `ui/bangAoCa.ts`, `bangAoCa.css`, `zones/aoCa.ts` |
| `.mm-hint` viên cạnh bản đồ nhỏ | gợi ý thao tác | `ui/miniMap.ts`, `areaMap.css:27` |
| `.hc-hint` chữ gợi ý đáy (cuộn mực / dẫn cam) | gợi ý thao tác thường trực | `style.css:158`, `ui/danCamHud.css` |
| `.sp-toast` / `.ch-toast`: "đã mua", "không đủ xu" | báo sự kiện / báo lỗi | `ui/shop.css:69`, `ui/cuaHang.css:125` |
| `.lt-hint`, `.mh-hint` (lưu thưởng, mảng) | gợi ý thao tác | `ui/luuHud.css`, `mangHud.css` |

Ghi chú: các toast hiện đều là viên thuốc / thẻ bo tròn nền trắng sương hoặc xanh đen phẳng — khác chất liệu giấy kem · gỗ ấm · son của
phần còn lại (túi đồ, cửa hàng), nên trông "dán thêm". Cần một bộ chung thay cho tất cả.

## Hai nhu cầu, bốn kiểu đề xuất

(a) **Báo sự kiện thoáng qua** — vd. câu được cá chép: có hình món + tên + số lượng, tự tắt sau ~ 2,5 s, nhiều cái xếp hàng.
(b) **Gợi ý thao tác thường trực** khi ở chế độ (trang trí / vườn): ô phím + việc, không chiếm giữa màn.

- **A. Thẻ giấy cuộn trượt từ cạnh** — (a) thẻ giấy kem cuộn nhỏ trượt ra từ mép phải, ấn triện son ở góc, hình món trong khung tròn gỗ,
  tên + "× 1"; (b) cuộn giấy nhỏ gắn mép dưới trái, ô phím như phím gỗ nổi + việc bên cạnh.
- **B. Dải lụa treo** — (a) dải lụa treo từ đỉnh màn bằng hai dây, hình món ở giữa + tên dưới, đuôi cờ cắt chéo; (b) dải lụa hẹp treo góc
  trên trái, ô phím là nút tròn son.
- **C. Khung gỗ chạm góc** — (a) khung gỗ ấm viền chạm góc, nền giấy kem, hình món lồi như ô trong túi đồ; (b) bảng gỗ nhỏ có ô phím lõm.
- **D. "Nhận được" kiểu nhập vai** — (a) không khung: hình món to bay lên giữa màn kèm vầng sáng và tên + số lượng ngay dưới, rồi thu nhỏ bay
  vào nút túi đồ; (b) gợi ý chỉ là hàng ô phím tròn nhỏ ở đáy, nhãn hiện khi lướt / giữ.

## Câu lệnh Gemini

```gemini-cau-hinh
ten: thong-bao
loai: concept
luoi: 2x2
tham-chieu: design/screens/GoiY-dai-dinh-hien-trang.png, design/screens/BaoQuat-TrangTri-ngang.png, design/concept/tui-do-kieu-moly/giay-son.png
mau: khong
```

```gemini chung
Mobile game UI concept, landscape 16:9 panels, for a cozy children's game in a gentle ancient-Chinese fairy-tale world. Keep the soft low-poly 3D yard and the chibi child in a pale-blue hanfu with a black hair bun from the SECOND attached in-game screenshot, and use the UI materials of the THIRD picture (cream paper, warm wood, vermilion seal accents, rounded shapes). The FIRST picture shows the CURRENT unprofessional notification: a plain white pill bar at the top of the screen. Replace it with a professional, polished game notification system that looks like it belongs to the same craft-paper and wood UI as the inventory. Each panel shows the SAME gameplay screen with TWO elements: (a) a transient "item received" notification for catching a carp (little orange carp picture, name and quantity "x1"), and (b) a persistent control hint with a keyboard key cap and a short action. No Chinese characters anywhere; any text must be short fake Vietnamese-looking labels or left blank.
```

```gemini huong-a
Panel top-left, style A "paper scroll card": (a) a small cream paper scroll card slides in from the right screen edge with a vermilion seal stamp on one corner, a round wooden frame holding the carp picture, name and "x1"; (b) a small paper scroll attached at the bottom-left edge with a wooden key cap and a short action label.
```

```gemini huong-b
Panel top-right, style B "hanging silk banner": (a) a silk banner hangs from the top of the screen on two short cords, the carp picture in the center with its name beneath and a swallow-tail cut bottom edge; (b) a slim silk strip hangs at the top-left with a round vermilion key button and a short label.
```

```gemini huong-c
Panel bottom-left, style C "carved wooden frame": (a) a warm wooden frame with carved corners and cream paper inside, the carp picture raised like an inventory slot, name and "x1"; (b) a small wooden plaque with a recessed key cap and a short label.
```

```gemini huong-d
Panel bottom-right, style D "RPG item received": (a) NO frame: a large carp picture floats up in the middle of the screen with a soft golden glow, its name and "x1" right below, and a faint trail suggesting it flies into the bag button at the screen edge; (b) the hint is only a row of small round key caps at the bottom edge with tiny labels.
```

## Kết quả (2026-11-22)
- Ảnh `C:/ai3d/gemini/ra/thong-bao/luoi-4kieu-1.png` (một ảnh 2 × 2; câu lệnh gộp tự sinh theo kiểu lưới icon nên viết lại cho khung 16:9). Người dùng chọn **D** → 2026-11-22.2.
