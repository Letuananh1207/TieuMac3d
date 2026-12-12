# Sổ lỗi — Học Xá 3D

| Lệnh | Làm gì |
|---|---|
| `/loi` | Liệt kê lỗi chưa `xong`, xếp theo mức độ rồi theo mã. |
| `/loi <mô tả>` | Ghi lỗi mới, chưa sửa. |
| `/loi sua [L-…]` | Sửa lỗi đó (không mã → lỗi đầu danh sách mở). |
| `/loi xong L-…` | Thử trên máy thật đạt → `xong`. |
| `/loi mo L-…` | Thử trên máy vẫn lỗi → mở lại. |

Trạng thái: `mới` → `đang sửa` → `chờ thử máy` → `xong` · `không sửa (<lý do>)`.
Mã `L-<số>` tăng dần, không dùng lại. Trong worktree (làm song song) ghi tạm `L-?1`, `L-?2`… — `dart tool/viec.dart
gop` cấp số thật khi gộp vào main.

Mức độ:
- **chặn dùng** — văng app, màn trắng / scene không hiện, nhân vật không đi được hoặc kẹt cứng, không vào được bài học.
- **khó chịu** — điều khiển sai hướng / giật, thẻ mời hiện sai lúc, va chạm xuyên vật, chữ vỡ dấu, HUD bị tai thỏ che, tụt fps rõ.
- **nhỏ** — lệch màu, lệch vài pixel, chữ sai chính tả, thứ chỉ thấy khi cố tìm.

## Đang mở

### L-?1 · Cụm 4 chuông bị khung thoại che ở màn ngang (chân dung NPC đè nhãn chuông)

- Trạng thái: chờ thử máy · Mức độ: khó chịu (che tiến độ lễ) · Phần: Lễ Bốn Chuông `ui/leBonChuong.ts`, khung thoại · Quy tắc: R-VIEN-1
- Báo: 2026-12-12 — máy tự chơi Hồi 1 (headless, ngang 844×390), không phải người dùng báo
- Các bước: 1. Vào Lễ Bốn Chuông, nói với Ninh 2. Đang có khung thoại, nhìn cụm chuông dưới bản đồ nhỏ
- Mong đợi / thực tế: cụm chuông đọc được / chân dung che nhãn chuông
- Bằng chứng: ảnh `C:/Users/admin/AppData/Local/Temp/claude/651327167d39025b/51df7f0c-c8dd-448d-8a23-6df66204bf24/scratchpad/choi-thu/shots/` `21b-sau-bo-qua.png`

**Sửa**
- Nguyên nhân: cụm chuông (`#leChuong`) đặt cố định dưới chỗ bản đồ nhỏ (ngang: 16 + 128 + 10 px); lúc thoại bản đồ nhỏ ẩn nhưng cụm vẫn ở đó, khung thoại tiếng Trung ở màn ngang 390 cao chồm lên (chân dung trồi 36 px trên khung) → đè nhãn chuông.
- Code: `web/src/ui/leBonChuong.css` — màn ngang, `body.talking` → cụm lên chỗ bản đồ nhỏ (top 12 + vùng an toàn); không đổi hình / thành phần.
- Test: chưa khoá được bằng test (CSS bố cục — chụp headless / máy).
- Thử máy: màn ngang, Lễ Bốn Chuông, đang hỏi Chuông Chép → cụm chuông nằm góc trên trái chỗ bản đồ nhỏ, chân dung Ninh không đè nhãn Rùa / Sóng / Chép / Thác; đóng thoại → cụm về dưới bản đồ nhỏ. Còn lỗi: gửi ảnh.

**Lịch sử**
- 2026-12-12: ghi từ lượt chơi tự động V-363.

### L-?1 · Cảnh đò mở khi đã đứng giữa phố Học Viện; nút cuối thẻ ghi "Tiếp" thay "Lên cổng"; "Ra bến đò" không dẫn đi đâu

- Trạng thái: chờ thử máy · Mức độ: khó chịu (lệch mạch truyện) · Phần: truyện Hồi 1 `truyen.ts`, `zones/truyen/hoi1.ts`, `theCanh.ts` · Quy tắc: R-TRUYEN-3, R-TRUYEN-1
- Báo: 2026-12-12 — máy tự chơi Hồi 1 (headless, ngang 844×390), không phải người dùng báo
- Các bước: 1. Xong cảnh cá chép, bấm "Ra bến đò" 2. Tự đi cổng nam làng tới Học Viện
- Mong đợi / thực tế: đò mở ở bến / cổng, nút cuối "Lên cổng", "Ra bến đò" dẫn đường / thoại Càng "trên đò" hiện trên nền phố, nút "Tiếp", "Ra bến đò" không làm gì
- Bằng chứng: ảnh `C:/Users/admin/AppData/Local/Temp/claude/651327167d39025b/51df7f0c-c8dd-448d-8a23-6df66204bf24/scratchpad/choi-thu/shots/`

**Sửa**
- Nguyên nhân: (1) cảnh đò tự mở khi vào cảnh `tong-mon` bất kể tới bằng đường nào, còn "Ra bến đò" (nút cuối cảnh cá chép) chỉ đóng khung — người chơi phải tự đi bộ qua cổng làng, tới nơi đã đứng giữa phố; (2) nhịp cuối cảnh đò có `the` nên thành thẻ cảnh chuyển, `theTuNhip` bỏ mất `nut` → thẻ cuối chỉ "Tiếp".
- Code: `zones/truyen/hoi1.ts` (cảnh có `diSau` — cá chép → `tong-mon`), `truyen.ts` (hết cảnh có `diSau` → `host.diCanh`, sau khi đã ghi), `main.ts` (`diCanh` = `travel(…, 'vong')` — tới chỗ xuất phát cổng xuống núi, đò tự mở), `zones/truyen/theCanh.ts` + `ui/theCanh.ts` (thẻ mang `nut` → chữ nút Tiếp).
- Luật: R-TRUYEN-5 (Ra bến đò đưa thẳng tới Học Viện), R-TRUYEN-3 (chữ nút của nhịp trên thẻ).
- Test: `web/src/truyen.test.ts` — `'R-TRUYEN-5 (L-?1): hết cảnh cá chép ("Ra bến đò") → đi thẳng tới Học Viện'`; `zones/truyen/hoi1.test.ts` — `'R-TRUYEN-5 (L-?1): "Ra bến đò" …'`, `'R-TRUYEN-3 (L-?1): thẻ cuối cảnh đò mang nút của nhịp — "Lên cổng" …'`.
- Thử máy: máy mới, xong cảnh cá chép bấm "Ra bến đò" → màn tải Học Viện, đứng ở cổng xuống núi, chuỗi thẻ đò mở; thẻ cuối nút "Lên cổng". Còn lỗi: gửi ảnh.

**Lịch sử**
- 2026-12-12: ghi từ lượt chơi tự động V-363.

### L-?1 · Khung nhiệm vụ ghi "Nhập môn" khi chưa chọn mục tiêu, thay vì "Tuần 1 · Ngược dòng"

- Trạng thái: xong · Mức độ: nhỏ · Phần: nhiệm vụ `ui/nhiemVuKhung.ts:130` · Quy tắc: R-NHIEM-10
- Báo: 2026-12-12 — máy tự chơi Hồi 1 (headless, ngang 844×390), không phải người dùng báo
- Các bước: 1. Hồi 1 trước khi chọn mục tiêu HSK 2. Xem khung nhiệm vụ góc màn
- Mong đợi / thực tế: "Tuần 1 · Ngược dòng" / "Nhập môn"
- Bằng chứng: ảnh `C:/Users/admin/AppData/Local/Temp/claude/651327167d39025b/51df7f0c-c8dd-448d-8a23-6df66204bf24/scratchpad/choi-thu/shots/`

**Sửa**
- Nguyên nhân: trạng thái "chưa chọn mục tiêu" của khung (`khungXem`) không mang tên chương, `ui/nhiemVuKhung.ts` gán cứng tiêu đề "Nhập môn" (từ trước V-363 — Chương 0 đã thay bằng Tuần 1).
- Code: `zones/nhiemVu/xem.ts` (trạng thái `chua-muc-tieu` thêm `ten` = tên chương đang làm, không có → "Nhập môn"), `ui/nhiemVuKhung.ts:130` dùng `k.ten`.
- Luật: R-NHIEM-11 (tiêu đề = tên chương truyện đang làm).
- Test: `zones/nhiemVu/xem.test.ts` — `'R-NHIEM-11 (L-?1): chưa chọn mục tiêu → tiêu đề khung = tên chương truyện đang làm "Tuần 1 · Ngược dòng", không "Nhập môn"'`.
- Thử máy: máy mới → khung góc màn tiêu đề "Tuần 1 · Ngược dòng".

**Lịch sử**
- 2026-12-12: ghi từ lượt chơi tự động V-363.

### L-?1 · Lệch lời: Trưởng làng bảo "dắt trâu về" mà bước là "Chạm con trâu", thẻ 牛 ghi nghĩa "bò"; ô "Nói theo" mang chân dung NPC dù tới lượt người chơi

- Trạng thái: chờ thử máy (phần lời); ô Nói theo chờ thiết kế · Mức độ: nhỏ · Phần: `zones/truyen/hoi1.ts`, thẻ học từ vật, `ui/thoaiTrung.ts` · Quy tắc: R-TRUYEN-2
- Báo: 2026-12-12 — máy tự chơi Hồi 1 (headless, ngang 844×390), không phải người dùng báo
- Các bước: 1. Cảnh con trâu 2. Bước Nói theo bất kỳ
- Mong đợi / thực tế: lời khớp bước, 牛 = "trâu, bò"; ô Nói theo mang chân dung người chơi / lệch như trên
- Bằng chứng: ảnh `C:/Users/admin/AppData/Local/Temp/claude/651327167d39025b/51df7f0c-c8dd-448d-8a23-6df66204bf24/scratchpad/choi-thu/shots/`

**Sửa**
- Nguyên nhân: lời mở đầu Trưởng làng (`zones/langThoai.ts` `LOI_MO_DAU`) viết "dắt trâu về" từ trước khi bước thành "Chạm con trâu"; từ nạp sẵn 牛 (`zones/sach/napSan.ts`) nghĩa "bò". Ô Nói theo: `ui/thoaiTrung.ts` cố ý dùng chân dung NPC của khung (`nguoi(undefined)`) — **đúng thiết kế** 2026-12-12.3 (`ThoaiTrung-noi-cho-ngang`: bảng tên "Trưởng làng").
- Code: lời → "Cháu ra ruộng vỗ đầu con trâu một cái cho nó chừa, rồi…" (cả bảng duyệt `docs/tasks/2026-12-12-hoi-1-loi-thoai.md`); 牛 nghĩa "trâu, bò".
- Luật: R-LANG-3 (lời con trâu khớp bước).
- Test: `zones/langQue.test.ts` — `'R-TRUYEN-1 (L-?1): lời Trưởng làng khớp bước "Chạm con trâu" (không "dắt trâu về"); thẻ 牛 nghĩa "trâu, bò"'`.
- **Chưa sửa — chờ thiết kế:** ô Nói theo mang chân dung / bảng tên người chơi là giao diện mới (thiết kế đang vẽ chân dung NPC) → cần phiếu `/ui-apply phieu` (chân dung người chơi trên khung thoại tiếng Trung lúc Nói theo), không dựng tạm.
- Thử máy: máy mới, nghe Trưởng làng → lời "vỗ đầu con trâu"; chạm trâu → thẻ 牛 "trâu, bò".

**Lịch sử**
- 2026-12-12: ghi từ lượt chơi tự động V-363.

### L-?1 · Bước "Đêm đầu": nút "Về nhà" ở Học Viện đưa về Thôn Hạnh Hoa, không vào thẳng Nhà của ta

- Trạng thái: chờ thử máy · Mức độ: nhỏ (phải đi thêm một chặng) · Phần: về nhà `truyen.ts` / nút Về nhà · Quy tắc: R-TRUYEN-1
- Báo: 2026-12-12 — máy tự chơi Hồi 1 (headless, ngang 844×390), không phải người dùng báo
- Các bước: 1. Chọn viện xong, bước "Đêm đầu" 2. Bấm "Về nhà"
- Mong đợi / thực tế: vào Nhà của ta / về Thôn Hạnh Hoa, phải đi bộ vào nhà
- Bằng chứng: ảnh `C:/Users/admin/AppData/Local/Temp/claude/651327167d39025b/51df7f0c-c8dd-448d-8a23-6df66204bf24/scratchpad/choi-thu/shots/`

**Sửa**
- Nguyên nhân: nút Về nhà luôn `travel(HOME_TRIP)` = Thôn Hạnh Hoa trước cổng ngõ (R-HANH-7), không biết đang ở bước "Đêm đầu" (cảnh tự mở ở `nha-ta`).
- Code: `zones/truyen/mach.ts` `noiVeNha` (đang chờ cảnh tự mở ở Nhà của ta → `nha-ta`), `truyen.ts` `noiVeNha()`, `main.ts` `goHome`.
- Luật: R-HANH-7 (Hồi 1 bước Đêm đầu → vào thẳng Nhà của ta).
- Test: `zones/truyen/hoi1.test.ts` — `'R-HANH-7 (L-?1): bước Đêm đầu (đã chọn viện, chưa xong đêm đầu) → Về nhà vào thẳng Nhà của ta; khác → không đổi'`.
- Thử máy: chọn viện xong, ở Học Viện bấm Về nhà → màn tải vào sân Nhà của ta, cảnh đêm đầu tự mở.

**Lịch sử**
- 2026-12-12: ghi từ lượt chơi tự động V-363.

### L-?1 · Mở lại Lễ Bốn Chuông: nói lại với Ninh thì về 0/4 (nghe lại Chuông Rùa), chạm cụm chuông thì làm tiếp — hai đường vào khác kết quả

- Trạng thái: chờ thử máy · Mức độ: khó chịu (mất tiến độ lễ) · Phần: `truyen.ts` (`tiepLe`, moTai Ninh) · Quy tắc: R-TRUYEN-5, R-VIEN-1 — cần người dùng chọn cùng câu "chạm cụm chuông"
- Báo: 2026-12-12 — máy tự chơi Hồi 1 (headless, ngang 844×390), không phải người dùng báo
- Các bước: 1. Lễ Bốn Chuông, xong Chuông Rùa 2. Esc giữa câu hỏi 3. Nói lại với Ninh
- Mong đợi / thực tế: làm tiếp phần dở / về 0/4
- Bằng chứng: ảnh `C:/Users/admin/AppData/Local/Temp/claude/651327167d39025b/51df7f0c-c8dd-448d-8a23-6df66204bf24/scratchpad/choi-thu/shots/`

**Sửa**
- Nguyên nhân: `Truyen.moTai` luôn dựng cảnh mới (phần 0, câu trả lời trống) khi nói với Ninh, còn `tiepLe` (chạm cụm chuông) mở lại phần đang dở → hai đường khác kết quả.
- Hành vi: người dùng chốt 2026-12-12 — cả hai đường đều làm tiếp phần lễ đang dở; chạm cụm chuông giữ mở tiếp lễ (thay "chỉ đường" của ghi chú thiết kế 2026-12-12.5).
- Code: `truyen.ts` `moTai` — đang dở đúng Lễ Bốn Chuông → vẽ lại cụm + mở phần đang làm, giữ câu trả lời lần đầu.
- Luật: R-TRUYEN-5 (ngoại lệ Lễ Bốn Chuông), R-VIEN-2 (đóng giữa lễ, chạm cụm chuông).
- Test: `web/src/truyen.test.ts` — `'R-TRUYEN-5 (L-?1): Lễ Bốn Chuông — xong Chuông Rùa, Esc giữa câu hỏi, nói lại với Ninh → làm tiếp phần dở (không về 0/4)'`.
- Thử máy: Lễ Bốn Chuông, xong Chuông Rùa, Esc giữa câu Chuông Sóng → nói lại với Ninh → vào thẳng Chuông Sóng, cụm vẫn 1 / 4; làm lại với chạm cụm chuông → cùng kết quả.

**Lịch sử**
- 2026-12-12: ghi từ lượt chơi tự động V-363.


### L-51 · Pinyin nghiêng (Lora) vỡ dấu ở ǐ, ǒ: "nǐ" hiện i + ˇ lệch

- Trạng thái: chờ thử máy · Mức độ: khó chịu (chữ vỡ dấu ở nội dung học) · Phần: font — `web/src/style.css` (`@fontsource/lora`), pinyin nghiêng
  `ui/thoaiTrung.css` (`.ttr-py`), `ui/tro/tro.css` (`.py`) · Quy tắc: R-TRUYEN-2
- Báo: 2026-12-12 (V-363 nhiệm vụ 11, phiên code tự thấy khi chụp so khung thoại tiếng Trung).
- Các bước: 1. Mở khung thoại tiếng Trung có câu 你好 (nǐ hǎo) hoặc 我叫 (wǒ jiào). 2. Nhìn dòng pinyin.
- Mong đợi / thực tế: ǐ, ǒ liền nét như ǎ / ǐ thành "i" với dấu ˇ tách lệch (Chrome máy tính; điện thoại chưa thử).
- Bằng chứng: kiểm bảng glyph `@fontsource/lora` (mọi phần, cả 500-italic / 700): **có** U+01CE ǎ, U+01D4 ǔ, **không có** U+01D0 ǐ,
  U+01D2 ǒ; Be Vietnam Pro cũng không có → trình duyệt rơi về font hệ thống. Ảnh `docs/tasks/anh/V363-thoai-cau-ngang.png`.
  Ghi chú style.css (V-325) tưởng đã sửa bằng latin-ext — Lora vốn thiếu hai chữ này.

**Sửa**
- Nguyên nhân: (1) Lora (mọi phần, mọi độ đậm) không có ǐ ǒ ǖ ǘ ǚ ǜ (Ǐ Ǒ…) nhưng phần latin-ext khai unicode-range U+0100-02BA
  "nhận" cả dải → Chrome tìm sang font sau trong chuỗi (`Lora,Georgia,serif`); Georgia cũng thiếu → vẽ phân rã i + U+030C rời ("yi ˇ").
  (2) Bản bù V-325 (`ui/tro/pinyinFont.ts`) thêm lúc chạy một `FontFace` 'Lora' từ Noto Serif SC, weight 100-900, chỉ dải U+01CD-01DC:
  với chữ đậm 700 không được chọn (pinyin vẫn vỡ), với nghiêng 500 lại chen vào nhóm mặt chữ làm "ầ" tách thành â + ` ("lâ `n") —
  chỉ hiện sau khi đã mở Nghe thanh / màn trò (lượt chơi mở Nghe thanh trước thẻ Hai chuông). Chuỗi dữ liệu đều NFC — không phải lỗi dữ liệu.
  Font Flutter không bị: `fonts-app` đã có họ dự phòng `Pinyin*` (Noto), Flutter lấy chữ dựng sẵn.
- Test: `web/src/ui/tro/pinyinFont.test.ts` — `(L-51)` mặt bù có đủ ǍǎǏǐǑǒǓǔǕǖǗǘǙǚǛǜ ở 700 / 500i / 600 / 600i (đọc cmap qua
  `subset-font`); các phần Lora đóng gói đủ chữ Việt có dấu (thường + hoa) ở mọi độ đậm / kiểu dùng; mặt bù nạp SAU mọi `@import` Lora
  (`style.css`, `ui/buoiGiang.css`) và không còn `new FontFace`. Đỏ trước khi sửa (thiếu mặt bù, còn FontFace). Đã tái hiện trên Chrome
  headless: trang chỉ có CSS Lora + FontFace cũ → "yi ˇ" và "lâ `n".
- Code: `web/scripts/lora-pinyin.py` (fontTools, chạy tay; kết quả commit) dựng chữ ghép từ chính nét Lora latin-ext (ı / o / u / I / O / U +
  ˇ, ¨ + ¯ ´ ˇ `), vị trí dấu suy từ chữ ghép sẵn của Lora (á, ǎ, ü…) + điểm neo GPOS mark-to-mark → `web/src/fonts-pinyin/lora-pinyin-*.woff2`
  (4 file, 13,5 KB) + `lora-pinyin.css` (họ 'Lora', đúng độ đậm, unicode-range U+01CD-01DC), `@import` sau các mặt Lora trong `style.css`
  và `ui/buoiGiang.css` (mặt khai báo sau được ưu tiên). `pinyinFont.ts` bỏ FontFace Noto, chỉ `document.fonts.load` trước cho canvas.
  Không đổi gói npm, không CDN.
- Ảnh sau: `docs/tasks/anh/L51-nghe-thanh-sau.png` ("yǐ" liền nét), `docs/tasks/anh/L51-hai-chuong-sau.png` ("nói một lần." — chụp sau khi
  đã mở Nghe thanh trong cùng phiên).
- Thử máy: `cd web && npm run dev` → chơi Nghe thanh (thẻ kết quả: yǐ), khung thoại tiếng Trung (nǐ hǎo, wǒ jiào), thẻ Hai chuông (Viện
  Thác "nói một lần"); trên điện thoại Android cũng xem pinyin trò từ vựng (lǜ, nǚ).
- Commit: …

**Lịch sử**
- 2026-12-12: lượt chơi tự động thấy thêm ở Nghe thanh ("yǐ" → "yi ˇ", `ui/ngheThanh.ts`) và chữ Việt nghiêng thẻ Viện Thác ("lần" → "lầ`n", `ui/leBonChuong.ts`) — ảnh `16-nghe-thanh-xong.png`, `24-hai-chuong.png`.
- 2026-12-13: sửa (chờ thử máy).

### L-48 · Cột giữa chắn lối vào Thư viện (Tàng Thư Các)

- Trạng thái: chờ thử máy · Mức độ: chặn dùng (không vào được thư viện) · Phần: cảnh 3D — `web/src/scene/kien_truc/lau_sach.ts` ·
  Quy tắc: R-VA-3
- Báo: 2026-12-06 (V-345) — "lối vào thư viện đang bị chặn bởi 1 cây cột". Ảnh `docs/tasks/anh/L-cot-thu-vien.png`: đứng
  trước mặt tiền Thư viện (`tang-thu-cac`, kiểu `lau-sach`), một cột xanh ngọc đứng ngay giữa lối, thủ thư sau quầy bị che.
- Các bước: 1. Tông môn, đi tới Thư viện (x −33, z −22). 2. Lên bậc chính, đi thẳng vào trong.
- Mong đợi / thực tế: vào thẳng tới quầy thủ thư / bị cột giữa chặn ở ngưỡng cửa, phải lách sang bên.

**Sửa**
- Nguyên nhân: lầu sách 6 gian (số chẵn) → hàng cột trước có cột thứ 4 ở x = 0, đúng trục bậc; hai gian giữa "mở" nhưng
  cột giữa (vật cản tròn r 0,27) vẫn đứng chắn giữa lối, có từ lúc dựng nhà.
- Test: `web/src/loiVaoNha.test.ts` — mọi nhà vào được (`WALK_IN`) trong mọi đặc tả cảnh (trừ nhà kín, gian trong): từ trước bậc
  chính đi thẳng vào giữa sàn phải qua ngưỡng cửa. Đỏ trước khi sửa (Thư viện kẹt ở z 4,97); các nhà khác đạt.
- Code: `lau_sach.ts` — bỏ cột trước nằm giữa hai gian mở (cả hình + vật cản), cột sau giữ; hai gian giữa thành một lối
  rộng, mặt tiền vẫn đối xứng. Không thêm số mới.
- Ảnh sau: `docs/tasks/anh/V345-sau.png` (Canvas 3D, đứng trên bậc nhìn vào: lối thông, thấy thủ thư).
- Thử máy: `cd web && npm run dev` → đi tới Thư viện, lên bậc, đi thẳng vào tới quầy thủ thư.
- Commit: …

**Lịch sử**
- 2026-12-06: ghi; sửa (V-345, chờ thử máy).
### L-49 · Cây trúc chọc xuyên cầu thang + sàn tầng 2 trà lâu (và cây khác chạm lối / nhà / tường)

- Trạng thái: chờ thử máy · Mức độ: khó chịu · Phần: cảnh — `design/scene/scene.json`, `nha-ta.json`, `lang-que.json` (`trees`)
- Báo: 2026-12-06 (V-346) — "hãy kiểm tra xem hiện nay có nơi nào có tình trạng cây chọc vào lối đi hoặc nhà kiến trúc như này không,
  đây là ở lối lên tầng 2 thư viện". Ảnh `docs/tasks/anh/V346-truc-thu-vien.png`: thân + lá trúc to xuyên bậc thang, lan can cầu
  thang lên tầng 2 (cột đỏ, thang ngoài trời hồi phải — là trà lâu **Phẩm Minh Các** (37; −36); Tàng Thư Các (−33; −22) không có cây
  nào chạm, máy kiểm xác nhận).
- Mong đợi / thực tế: lối, thang, sàn tầng 2 trống / khóm trúc đầu hàng trúc đông (42,4; −25,2) đứng đúng đầu thang + cầu nối.
- Gốc: R-VA-6 chỉ xét vòng thân ở mặt đất với lối / chân nhà theo đặc tả — không biết thang ngoài, chiếu nghỉ, cầu nối, sàn tầng 2
  (ngoài chân nhà w × d), cũng không xét tán / thân trúc nghiêng, cành liễu rủ.

**Sửa**
- Máy kiểm mới R-VA-8 `web/src/scene/cayChoc.ts` + `cayChoc.test.ts`: dựng thật mọi cảnh `design/scene/*.json`, lấy mẫu đỉnh + cạnh
  hình cây đã dựng (mesh `userData.thanCay` do `trees.ts` gắn; bỏ cánh rơi / lấp lánh / đĩa sáng hoa đào — `userData.roi`) so với tấm đi
  được (`LayeredGround.pads` — thang, sàn tầng 2… — nay đọc được), lối lát / bậc đá, chân nhà, lòng cổng, vật cản công trình.
- Tìm thấy 19 chỗ / 10 cây ở 3 cảnh (6 cảnh còn lại sạch): Khởi Nguyên Trấn 13 (trúc (42,4; −25,2) xuyên thang + cầu nối + sàn tầng 2
  trà lâu; trúc (42,4; −22,9) chĩa ngọn vào sàn tầng 2; tùng (37; −23,2) chạm thang 3,5 m; liễu (27,8; 8,3), (41; 23) rủ xuống lối lát
  1,3 m; tùng (11; 22) chạm tường trước Tiệm May) · Nhà của ta 4 (tùng chạm tường sân / rào đá, hoa đào chạm tường đông) · Thôn Hạnh
  Hoa 2 (hoa đào (−4,4; 32,6) mọc sát góc nhà hàng xóm, tán vào nhà).
- Dời (không đổi nhà / lối, giữ số cây): khóm trúc đầu thang → sau chiếu nghỉ (45,6; −25,2); khóm (42,4; −22,9) → bụi thấp
  (43; −22,7) scale 2 (ranh đông R-VA-1 vẫn kín: thân thang + bụi + tùng — `ranhDong.test.ts`; `walls.test.ts` bỏ điểm xuất phát
  nằm trong thân thang); tùng → (37; −20,8); liễu →
  (27,8; 8,8), (44; 22,6); tùng cổng Tiệm May / Tạp Hoá → z 21,6 (giữ đối xứng); Nhà của ta: cụm tùng tây → x −14,4, cụm tùng đông →
  z −14,9, hoa đào → (9,3; 6,6); Thôn Hạnh Hoa: hoa đào → (−12,4; 32,2).
- Test: `web/src/scene/cayChoc.test.ts` (10 cảnh). Ảnh sau (Canvas 3D): `docs/tasks/anh/V346-sau.png` (đầu thang nhìn xuống, góc ảnh báo),
  `V346-sau-duoi.png` (chân thang nhìn lên), `V346-ngoai-tra-lau.png` (thang + hàng trúc đông), `V346-lang-que.png` (nhà hàng xóm).


### L-50 · Đường đi chồng lên nhau, méo, viền cắt ngang lối (trước trà lâu Học Viện Vũ Môn và vài nơi khác)

- Trạng thái: chờ thử máy · Mức độ: xấu cảnh (không chặn dùng) · Phần: cảnh 3D — đường đi (`paths`, `pathEdge` trong đặc tả cảnh) +
  code dựng đường / viền / địa hình
- Báo: 2026-12-12 (V-361) — "đường đi ở 1 vài nơi đang bị xung đột với địa hình, chồng lên nhau và méo". Ảnh
  `docs/tasks/anh/L50-duong-chong.png`: trước trà lâu (cầu thang ngoài lên tầng 2), các dải đường lát đá giao nhau thành góc
  răng cưa, viền trắng của dải này chạy cắt ngang mặt dải kia, mép đường lệch bậc so với nền cỏ / thềm nhà.
- Các bước: 1. Học Viện Vũ Môn, đi tới trước trà lâu (biển "Trà lâu"). 2. Nhìn chỗ các đường gặp nhau cạnh cầu thang.
- Mong đợi / thực tế: chỗ giao nhau liền một mặt, viền chỉ chạy ở mép ngoài / viền cắt ngang lối, mặt đường răng cưa, chồng lớp.

**Sửa**
- Nguyên nhân (code dựng, không phải dữ liệu): mỗi lối dựng thành một hình chữ nhật **đầu vuông**, độc lập. Chỗ hai lối gặp nhau
  lệch góc (trước trà lâu: lối Sân Cổ Thụ `paths[11]` rộng 3 m gấp ~10° sang lối trà lâu `paths[3]` rộng 2,4 m; `paths[3]` gấp 100°
  sang `paths[7]` vào cửa trà lâu) thì góc vuông của lối này lòi ra ngoài lối kia → mép răng cưa, lớp chồng lớp. Bó vỉa chạy theo
  mép từng hình chữ nhật, chỉ xét đường tâm gờ có nằm trong lối khác không, đầu gờ luôn cắt vuông → khúc gờ lệch bậc, lẹm lên mặt
  lối kia hoặc hở góc. Không có chỗ lệch cao với nền (lối vẫn bám `groundY`).
- Test: `web/src/scene/duongChong.test.ts` — quét mọi `design/scene/*.json`: (1) đầu lối chạm lối khác không lòi góc ra ngoài mặt
  lối nối, (2) dải bó vỉa (giữa + hai mép, mỗi 0,1 m) không nằm trên mặt lối nào; + 3 ca đơn vị `pathQuads`. Trước sửa đỏ:
  tông môn 9 góc lòi (trước trà lâu `paths[3]`/`[7]`/`[11]`, Vườn Bia `[4]`/`[5]`, trục đông – tây `[8]`/`[9]`), Trường Thành 10,
  Tử Cấm Thành 4 (hai cảnh sắp bỏ — V-360), Thôn Hạnh Hoa 2 (lối đá 3 m nối thẳng sang lối đất 1,8 m — đúng thiết kế, test miễn
  khi lối hẹp dần thẳng hàng).
- Code: `web/src/scene/pathJoints.ts` (mới) — mỗi lối thành "dải" có hai đầu cắt xiên được: **góc** (hai đầu cùng gần giao điểm
  hai trục, kể cả gấp nhẹ / nối thẳng trùng đầu) → ghép vát qua giao điểm hai mép trong và hai mép ngoài (khác bề rộng vẫn khít);
  **chữ T** (đầu đâm vào thân lối khác) → cắt song song lối kia: lát gạch sân (`pathLook: "san"`, cùng ảnh) tới trục lối kia, phiến
  đá (`phien`) dừng đúng mép lối kia (không chồng vân); đầu tự do giữ vuông. `paths.ts`: mặt lối dựng theo dải này;
  `curbLines.ts` (mới, tách từ `paths.ts`): gờ chạy giữa hai đường cắt đầu lối, chỗ lối / bục / chất nền chặn thì cắt KHÍT theo
  mép hình chặn (Cyrus–Beck, đầu gờ xiên) thay vì vuông góc; `addCurbs` dựng đầu gờ xiên. Không đổi đặc tả cảnh, không thêm
  trường (luật 8 — không có số mới trong code dựng cảnh ngoài dung sai hình học).
- Đồ hoạ: Canvas 3D `?view=tren` tông môn 174 draw call · 391.442 → 391.490 tam giác (+48); góc trà lâu 66 draw call ·
  220.451 → 220.499. Draw call không đổi.
- Thử máy: Canvas 3D headless — `docs/tasks/anh/L50-tra-lau-truoc-sau.png` (đúng góc ảnh báo), `L50-tra-lau-tren-truoc-sau.png`,
  `L50-vuon-bia-tren-truoc-sau.png` (Vườn Bia — hết khấc cỏ ở góc), `L50-truc-dong-tay-tren-truoc-sau.png` (góc chữ L trục đông –
  tây ↔ lối Thung Trúc). Chờ người dùng xem trên máy.
- Luật: không có luật nghiệp vụ về hình lối lát (R-VA-* chỉ nói va chạm) — không đổi sổ luật.
- Commit: (nhánh `viec/duong-chong`)

- 2026-12-12: người dùng thử bản 5872e718 → **còn xiên xẹo**: ảnh `docs/tasks/anh/L50-con-1.png` (trước trà lâu — gờ có khấc gãy, lưới ô gạch hai đoạn lệch nhau), `L50-con-2.png` (lối dọc chân cầu thang ngoài — ô gạch méo, gờ răng cưa / chồng gần bậc). Mở lại.

**Sửa vòng 2**
- Nguyên nhân còn lại (dữ liệu + gờ): lối Sân Cổ Thụ `paths[11]` (x 30) gấp 10° sang `paths[3]` chạy xiên tới chân bậc đá Đồi Chè
  (27,5; −36,5) → mép xiên cắt chéo lưới gạch (UV lát sân vốn theo toạ độ cảnh — ô thẳng, mép lối xiên), gờ gãy khúc ở chỗ gấp;
  `paths[3]` / `paths[7]` chạy lên mặt bằng bậc đá (đất dốc dần ở chân bậc → ô gạch lượn sóng); gờ chỉ bị lối / sân lát chặn,
  không biết bậc đá, nền / dốc cửa / thang ngoài của nhà → chạy vào chân bậc, chui dưới thềm trà lâu, nêm cỏ xiên giữa lối và thềm.
- Dữ liệu (`design/scene/scene.json`, việc nhỏ — miễn concept): lối Sân Cổ Thụ chạy thẳng x 30 tới (30; −35,3) (bỏ khúc xiên, sát
  chân thang ngoài trà lâu và dốc trước mặt tiền — phần dưới dốc bị dốc che); `paths[3]` thành chiếu nghỉ ngang (30 → 26,6; z −35,3)
  rẽ vuông sang chân bậc đá Đồi Chè, mép bắc đúng chân bậc (−36,5); bỏ `paths[7]` (cửa trà lâu nay ngay cạnh lối); `paths[2]` đâm
  chữ T vào trục lối (30; −27,4). Long Cung (`bong-lai.json`): hai lối Thuỷ Tạ / Chòi Tuần Biển gấp 4,4° ở trục → thẳng z 52,9 (đầu
  ngoài giữ trước mặt NPC), cột biển chỉ đường + 4 chậu dời theo +0,9 m. Thôn Hạnh Hoa, Nhà của ta: không có gấp khúc.
- Code: gờ (`curbLines.ts`) bị chặn thêm bởi mặt bằng bậc đá `terrain.stairs` và tấm nền nổi khỏi đất (`curbBlockPads`: nền nhà,
  thềm, dốc cửa, thang ngoài, cầu…) — `world.ts` dựng gờ sau khi có mọi tấm nền. Phiến đá (lối không lát sân): UV dọc lối đo từ gốc
  toạ độ chiếu lên trục → hai lối nối thẳng hàng liền vân (`paths.ts`).
- Test: máy kiểm tách ra `web/src/scene/duongKiem.ts`; `duongChong.test.ts` thêm (mọi cảnh) gấp khúc 2°–20° giữa hai lối nối nhau,
  lối chạy lên bậc đá, gờ chui vào bậc đá — trước sửa đỏ: tông môn `paths[3]`↔`[11]` 10,3°, `paths[3]`/`[7]` lên bậc (26,7; −36,6),
  Long Cung `paths[4]`↔`[5]` 4,4°; `boViaNha.test.ts` (dựng cả cảnh tông môn / làng / nhà của ta): gờ không nằm trong tấm nền nhà /
  thang.
- Đồ hoạ: Canvas 3D `?view=tren` tông môn 170 draw call (không đổi) · 408.444 → 408.342 tam giác.
- Ảnh (Canvas 3D, trước | sau): `docs/tasks/anh/L50-v2-goc1.png` (nhìn thẳng thang ngoài trà lâu từ lối — góc ảnh 1),
  `L50-v2-goc2.png` (lối dọc trà lâu tới chân bậc đá — góc ảnh 2), `L50-v2-tren.png` (từ trên khu trà lâu).
- Trạng thái: chờ thử máy.

### L-47 · Dấu sao Gemini (watermark) còn trên ảnh trong game — bản đồ truyền tống góc dưới phải

- Trạng thái: chờ thử máy · Mức độ: nhỏ · Phần: ảnh — `design/scene/ban-do/ban-do-nen.webp`, `web/src/ui/tro/nen.webp`,
  `design/icons/chon-de-tu/nen-{doc,ngang}.jpg`, `design/icons/nguon/` + `xuat/` `tu-516b`, `tu-518d-89c1`, `tu-9c7c`
- Báo: 2026-12-04 (V-327) — "ở map đang có dấu watermark của Gemini, hãy xoá". Ảnh `docs/tasks/anh/V327-watermark.png`: góc nền xanh
  ngọc, sao 4 cánh trắng mờ sát mép phải (vệt cong bên dưới là sóng vẽ của bản đồ, có ở nhiều chỗ khác trên biển — giữ).
- Mong đợi / thực tế: ảnh sạch / sao Gemini trắng mờ ở góc dưới phải.

**Sửa**
- Dò: script Pillow + scipy quét góc dưới phải mọi ảnh game nạp (`web/src/**`, `design/scene/ban-do/`, `design/icons/xuat|chon-de-tu`,
  `design/models/anh/*-chan-dung|mat`) + tìm mảnh trắng rời ở góc hình nền trong suốt; xem tay từng ảnh nghi.
- Dính dấu (đã sửa): `ban-do-nen.webp` (bản đồ — chỗ người dùng thấy) · `ui/tro/nen.webp` (nền chung trò Long Cung: 2 sao đè rong) ·
  `chon-de-tu/nen-doc.jpg`, `nen-ngang.jpg` (nửa sao còn sót sau lần vá trước) · hình từ `tu-516b` (八: sao nhỏ rời), `tu-9c7c` (鱼: mảnh
  sao), `tu-518d-89c1` (đường viền sao + mũi sao lẹm vào đế đất).
- Cách xoá: bản đồ — đo độ trong của sao trên nền biển phẳng (≈ 0,5), lấp bằng mặt nền nội suy + hạt nhiễu, giữ nét sóng; nền trò —
  trừ lớp trắng bán trong (giữ rong phía sau), sao nhỏ mất nội dung → lấp nội suy; JPG chọn đề tử — chép mảng đá / cỏ kề bên, giữ
  bảng lượng tử gốc; hình minh hoạ — xoá mảnh trắng rời ở bản nguồn 512, dựng lại mép đế đất, xuất lại 160 WebP q80 (như
  `gemini_anh.py`). Cùng kích thước / định dạng. Không sửa: `ban-do-goc.png` (không nạp), `models/anh/nhan-vat.webp` (không nạp).
- Ảnh so: `docs/tasks/anh/V327-sau.jpg` (bản đồ trước / sau), `V327-luoi.jpg` (cận góc 7 ảnh).
- Commit: —

**Lịch sử**
- 2026-12-04: ghi + sửa (V-327).

### L-45 · Chớp nháy liên tục ở nhiều toà kiến trúc Khởi Nguyên Trấn (cột gỗ cửa Tạp hoá sọc lăn tăn)

- Trạng thái: chờ thử máy · Mức độ: khó chịu (nhìn thấy rõ, không chặn chơi) · Phần: kiến trúc — `web/src/scene/kien_truc/cua_hang.ts`, `tiem_may.ts`, `tiem_may_noi.ts`, `trang_tri_trong.ts`, `lau_sach.ts`, `do_pho.ts`, `web/src/scene/truyenTongDai.ts`, `props.ts`, `quangDen.ts`
- Báo: 2026-12-03 (V-314) — "đang bị lỗi chớp nháy liên tục ở rất nhiều toà kiến trúc ở Khởi Nguyên Trấn, hãy kiểm tra và sửa". Ảnh `docs/tasks/anh/V314-chop-nhay.png`: cột gỗ cửa Tạp hoá (cạnh cờ "Tạp hoá") có sọc lăn tăn như nhiễu suốt chiều cao cột, vách trong nhuốm cam ấm (đêm).
- Các bước: 1. Khởi Nguyên Trấn, ban đêm 2. Đứng ngoài phố trước Tạp hoá nhìn chéo vào cửa 3. Xoay / nhích camera.
- Mong đợi / thực tế: cột gỗ phẳng màu / sọc nhiễu đổi theo từng nhích camera (Canvas 3D `?gio=21&cam=-3,2.5,24&tam=-8,28` thấy ngay).
- Bằng chứng: ảnh trên; test đỏ `web/src/scene/kien_truc/chopNhay.test.ts` `'(L-45): tap-hoa (cua-hang) …'` (cột góc 0,26 × vách bên 0,22 trùng mặt).

**Sửa**
- Nguyên nhân: **z-fighting hình khối** (không phải lớp nhuộm V-307 — chụp trước / sau bỏ polygonOffset vẫn còn sọc): cột góc mặt tiền
  Tạp hoá đặt sát mép nên mặt ngoài cột trùng mặt ngoài vách bên + mặt đầu vách; xà mặt tiền / xà tầng 2 dài đúng bằng nhà → đầu xà
  trùng mặt vách. Cùng kiểu ở nhiều toà: Tiệm May (chân tường gỗ × vách, xà son × khối gỗ trên xà, áo treo kề nhau trùng mặt), Trà
  lâu (nan / ống / dây mành trúc × tấm mành), Tàng Thư Các (mép thảm × bồ đoàn), thảm V-307 (lòng thảm cao hơn viền chỉ 4 mm),
  Truyền Tống Đài (đĩa đỉnh thân tầng trùng đĩa gờ đá trắng — chớp cả mặt tầng), nhật quỹ (mặt khắc cách đĩa 1 mm). Máy dò
  `zfightRegions.test.ts` không thấy vì quét sau `mergeSoft` (hai mặt trùng cùng nằm một khối gộp bị bỏ qua).
- Thêm: lớp ánh ấm trong gian (V-307, `addRoomPools`) bỏ `polygonOffsetFactor` (đẩy theo độ dốc → tấm vách nhìn sát cạnh vẽ đè
  lên vật trước nó) — chỉ đẩy hằng `units`, cách mặt thật bằng khoảng hở `ROOM_POOL_GAP` 3,5 cm; diện mạo ấm giữ nguyên.
- Đã sửa: các mặt lệch nhau ≥ 1 cm (cột / xà nhô 1–2 cm, áo so le 1,5 cm + 1,2 cm, thảm viền 1,2 cm / lòng 2,4 cm, thân tầng đài
  thấp hơn gờ 1 cm, mặt khắc nhật quỹ cách 1 cm). Quét cả tông môn (không gộp): 119 → 17 cặp, còn lại là mặt đáy úp xuống / địa
  hình cũ (không thấy được).
- Test: `web/src/scene/kien_truc/chopNhay.test.ts` — quét riêng Tạp hoá, Tiệm May, Trà lâu, Tàng Thư Các (đỏ → xanh), lớp ánh
  ấm không `polygonOffsetFactor`, thảm / đĩa sáng cách ≥ 1 cm.
- Thử máy: Khởi Nguyên Trấn ban đêm, đi dọc phố trước Tạp hoá / Tiệm May, xoay camera quanh cột cửa; lên Truyền Tống Đài nhìn mặt
  tầng. Ảnh sau: `docs/tasks/anh/V314-sau.jpg` (ô 1: cột trước / sau).

**Lịch sử**
- 2026-12-03: ghi + sửa (V-314) → chờ thử máy.
### L-46 · Cỏ trồi lên phủ mấy bậc trên của Thiên Bậc (thang lên sân Truyền Tống Đài)
### L-45 · Cỏ trồi lên phủ mấy bậc trên của Thiên Bậc (thang lên sân Truyền Tống Đài)

- Trạng thái: chờ thử máy · Mức độ: nhỏ (nhìn thấy rõ, vẫn đi được) · Phần: mặt đất — `design/scene/scene.json` `terrain.stairs[0]` (Thiên Bậc), `stairs[1]` (bậc Bến xuống nam), `stairs[2]` (bậc đá đông Đồi Chè); `web/src/scene/terrainHeight.ts`
- Báo: 2026-12-03 (V-318) — "phần thang lên đài chỗ này đang bị lỗi". Ảnh `docs/tasks/anh/V318-thang-dai.png` (ban đêm): nhân vật đứng dưới bậc đá rộng lên sân có lan can đá, hai đèn đá đầu bậc; nền cỏ xanh trồi lên phủ lấp các bậc trên — mặt cỏ cắt ngang thang, mấy bậc trên chìm dưới cỏ.
- Các bước: 1. Khởi Nguyên Trấn, từ cổng bắc Quảng Trường (0; −14) đi lên bắc 2. Nhìn lên đầu Thiên Bậc.
- Mong đợi / thực tế: bậc đá liền tới mép sân lát / ~4 bậc trên cùng (z −33 … −35) chìm dưới một dải cỏ cao hơn mặt bậc tới 0,31 m.
- Bằng chứng: ảnh trên; ảnh trước nhìn trên xuống `docs/tasks/anh/V318-truoc-tren.jpg`; test đỏ `web/src/thangCo.test.ts`.

**Sửa**
- Nguyên nhân: Thiên Bậc chạy tới z −36 nhưng bục sân đài bắt đầu ở z −35 → dải bậc chồng lên bục 1 m. Lưới địa hình ô 2 m có
  hàng nút ở z −35: ở đó bục và bậc cùng khoảng cách 0, bục khai báo trước thắng → nút = 5,5 (bậc chỉ cao 5,14) → mặt cỏ từ
  z −33 (4,74) dốc lên 5,5 ở z −35 nhanh hơn bậc, cao hơn mặt bậc tới 0,31 m. Soát mọi bậc trấn (quét cỏ − mặt bậc dọc
  từng thang): bậc đá đông Đồi Chè (`stairs[2]`, 0,16 m — bậc hẹp 1,8 m nằm giữa hai cột nút, nút ngoài thuộc luống chè;
  đầu bậc z −47,2 cũng chồng lối lát z −47) và bậc Bến (`stairs[1]`, 0,13 m) cỏ lấn mép bậc; 4 thang Học Đường không lỗi.
- Đặc tả: `stairs[0].to` z −36 → −35 (bậc dừng đúng mép sân); `stairs[2].to` z −47,2 → −47 (dừng đúng mép lối lát) +
  `"cut": true`; `stairs[1]` + `"cut": true` (bậc thắng nền trong dải, vai 1,6 m) — hai bậc này đi trên tấm `pad` nên cắt
  nền chỉ đổi hình. Không đổi code. Còn lại ≤ 0,10 m ở mép bậc chân thang (chỗ bậc gặp đất — tự nhiên).
- Test: `web/src/thangCo.test.ts` — nửa trên Thiên Bậc cỏ không cao hơn mặt bậc; mọi bậc trấn cỏ không phủ quá 0,12 m (2/3
  một bậc); đi lên tới sân 5,5 rồi xuống lại chân bậc (đỏ → xanh). `thienBac`, `thangDoiXung`, `doiChe` vẫn xanh. Luật R-VA-2
  sửa ví dụ (chưa chép online).
- Thử máy: `npm run dev` → Quảng Trường → nhìn lên Thiên Bậc: bậc liền tới mép sân, không dải cỏ. Ảnh sau
  `docs/tasks/anh/V318-sau.jpg` (cùng góc), `V318-sau-tren.jpg`; soát bậc Đồi Chè / Bến / Học Đường `V318-soat.jpg`.

**Lịch sử**
- 2026-12-03: ghi + sửa (V-318) → chờ thử máy.

### L-44 · Bậc đá đông Đồi Chè (từ lối lát chè trên cùng xuống bãi biển "Đồi Chè") không đi được

- Trạng thái: chờ thử máy · Mức độ: chặn dùng (nhân vật không đi được) · Phần: mặt đất — `design/scene/scene.json` `terrain.stairs[2]` (x 27,5, z −36,5 … −47,2), `web/src/scene/terrainHeight.ts`, `web/src/player/controller.ts` (`canStep`)
- Báo: 2026-12-03 (V-304) — "cầu thang gần đồi chè vẫn chưa đi được". Ảnh `docs/tasks/anh/V304-cau-thang-che.png`: từ lối lát xám có lan can đá trắng trụ tròn, bậc đá trắng dài đi xuống về phía bãi cỏ có đèn đá, biển gỗ "…chè", luống chè xanh. ("vẫn": V-296 vừa đổi đầu bậc lên 5,5 m.)
- Các bước: 1. Lên sân Truyền Tống Đài 2. Qua khe lan can đông (z −48) theo lối lát chè tới đầu bậc đá (27,5; −48) 3. Đi xuống bậc (hoặc từ bãi biển "Đồi Chè" (27,5; −36) đi lên).
- Mong đợi / thực tế: xuống / lên hết bậc / đứng khựng ở đầu bậc (y 5,5, z −47,05) và ở chân bậc (y 0,22, z −37).
- Bằng chứng: ảnh trên; test đỏ `'R-VA-2 (L-44): …'` (kẹt đúng hai chỗ đó).

**Sửa**
- Nguyên nhân: không phải lan can (khe đầu bậc mở, không vật cản dọc bậc). Mặt đi trên bậc lấy theo **lưới địa hình ô 2 m**:
  bậc rộng 1,8 tâm x 27,5 nằm giữa hai cột nút x 26 và x 28; cột x 26 rơi vào mép luống chè bậc dưới / giữa (y 0,9 / 2,7)
  hoặc đất tự nhiên (ngoài `blend` 0,5) → mặt bậc lún gồ (đầu bậc 5,5 → 4,34 trong 0,5 m, z −45 → −44,5 lại gồ lên
  0,46) → tam giác lưới dốc > 35°, `canStep` chặn cả lên lẫn xuống.
- Đặc tả: `stairs[2]` thêm `"pad": true` (V-223 — đi trên tấm dốc đúng mặt bậc thay vì lưới; bậc thẳng trục) → mặt bậc dốc đều
  5,5 → 0 (≈ 27°). Không đổi code, không đổi hình bậc.
- Test: `web/src/thangDoiXung.test.ts` — `'R-VA-2 (L-44): từ sân Truyền Tống Đài theo lối lát chè xuống bậc đá đông …'`,
  `'… từ chân bậc đá đông leo lên …'` (đỏ → xanh); thêm chiều xuống của các thang khác quanh sân (thang đông / tây Học
  Đường, bậc nam đài + Thiên Bậc) — đều xanh. Luật R-VA-2 thêm ví dụ (chưa chép online).
- Thử máy: `npm run dev` → sân Truyền Tống Đài → khe lan can đông → lối lát chè → đi xuống bậc đá tới biển "Đồi Chè", rồi đi
  ngược lên. Ảnh sau: `docs/tasks/anh/V304-sau.png`.

**Lịch sử**
- 2026-12-03: ghi + sửa (V-304) → chờ thử máy.

### L-43 · Lão Canh gõ mõ đầu giờ: giơ nhầm tay cầm mõ lên làm dùi

- Trạng thái: chờ thử máy · Mức độ: nhỏ (chỉ thấy 12 s đầu giờ, nhìn kỹ) · Phần: NPC Lão Canh (`web/src/player/dang7.ts` `goMoDang`) · Quy tắc: R-NPC-8
- Báo: 2026-12-03 — phát hiện khi làm V-292 (chưa có người dùng báo)
- Các bước: 1. Khởi Nguyên Trấn, chờ Lão Canh lúc hh:00. 2. Nhìn ông gõ mõ.
- Mong đợi / thực tế: tay trái (cầm **dùi** gỗ vàng) giơ lên gõ vào mõ ống tay phải đưa ra trước / `goMoDang` giơ **tay phải**
  (đang cầm mõ ống nâu — ảnh `design/models/anh/go-mo-truoc.png`) như dùi, tay trái (dùi) đưa ra trước như đỡ mõ.
- Bằng chứng: ảnh model `design/models/anh/go-mo-truoc.png`; chú thích `goMoDang` "tay trái đưa mõ, tay phải giơ dùi".

**Sửa**
- Nguyên nhân: `goMoDang` (`web/src/player/dang7.ts`) viết từ trước khi có model — giả định tay trái cầm mõ, tay phải cầm
  dùi; model `go-mo.glb` ngược lại (mõ ống tay phải, dùi tay trái), dáng đi tuần V-292 đã theo model nhưng dáng đầu giờ chưa.
- Sửa: đổi tay trong `goMoDang` — tay phải gập khuỷu đưa mõ ra trước ngực (đứng yên), tay trái giơ dùi theo `strike`
  (`glbCharacter.ts` + `mixamoCharacter.ts` dùng chung). Test `player/dang7.test.ts` 'R-NPC-8 (L-43): …' (đỏ trước, xanh sau).
- Thử máy: Khởi Nguyên Trấn lúc hh:00 — tay trái (dùi vàng) giơ lên bổ xuống mõ nâu tay phải.

**Lịch sử**
- 2026-12-03: sửa (V-300) — chờ thử máy.
- 2026-12-03: ghi từ V-292 (dáng đi tuần mới đã theo đúng tay: mõ phải, dùi trái — `goMoDi.ts`).

### L-42 · Tay La đại thúc (trận sư) dính liền vào thân — kiểm mọi NPC khác

- Trạng thái: chờ thử máy · Mức độ: khó chịu (NPC chính ở Truyền Tống Đài trông như không có tay; có thể lặp ở NPC khác) · Phần: NPC — cử chỉ / xương (`web/src/player/{cuChi,npcCuDong,npcUon,ranhXuong}.ts`, model `design/models/tran-su.glb`) · Quy tắc: R-NPC-5, R-NPC-15
- Báo: 2026-12-03 — "vì sao tay của la thúc lại dính vào thân như này hãy kiểm tra xem còn nhân vật nào bị nữa không rồi sửa"
- Các bước: 1. Khởi Nguyên Trấn, đi tới Truyền Tống Đài. 2. Nhìn La đại thúc đứng (nghiêng ¾).
- Mong đợi / thực tế: hai tay tách khỏi thân, buông tự nhiên / làm động tác rảnh (khoanh tay, vuốt râu) / hai cánh tay ép sát, liền khối vào thân áo, không thấy tay — chỉ lộ một chút tay ở hông.
- Bằng chứng: `docs/tasks/anh/L42-la-thuc-tay-dinh.png` (trình duyệt / app, chưa rõ máy)

**Sửa**
- Nguyên nhân: không phải model. NPC có xương chuẩn hạ tay từ tư thế chữ A của model theo **một số chung** `haTay` của tính
  cách (`TINH`, ≈ 26–29°), còn góc chữ A mỗi model khác nhau (đo từ xương: La đại thúc **19,7°**, Tô đại nương 22,9°,
  Phúc đại thúc 12,4°, thủ thư 32,1°, Cầm Nương 35,2°, còn lại 38–43°). La đại thúc `nghiem` hạ 28,6° > 19,7° → tay quá
  phương thẳng đứng ~9° vào thân, ép / xuyên áo; động tác rảnh `khoanh-tay` còn đưa cánh tay ra sau + khép thêm → càng dính.
  Người chơi đã đo theo xương từ L-23, NPC thì chưa.
- Kiểm mọi NPC (`docs/tasks/anh/L42-truoc-sau-dung.jpg`, đứng yên nghiêng ¾): **bị** — La đại thúc (nặng), thủ thư (tay sát
  áo, dạng ~5°), Cầm Nương Thung Trúc (dạng ~8°, nhẹ) → **đã sửa cả ba bằng code**. Tô đại nương, Phúc đại thúc góc chữ A hẹp
  nhưng `giuTay` (giữ nguyên tay như model) → không bị. Tiểu Mặc, Kỳ Muội, tiểu nhị, Mặc Ông, Lão Canh, Tiểu Líu Lo → không
  bị. Long Cung (model tĩnh, không xương) / Măng bà bà (khối) → không áp dụng. **Không NPC nào cần làm lại model.**
- Hành vi đúng: R-NPC-15 thêm "tay tách khỏi thân theo góc chữ A từng model; động tác rảnh không đưa bàn tay lên quá cổ" +
  mô tả khoanh tay / vuốt râu của La đại thúc (chờ đồng bộ online).
- Sửa: `tinhTheoModel` (`dongTac.ts`): tay đứng / đi không hạ quá `NPC_TAY_DANG` 12° trước phương thẳng đứng — phần thừa
  thành `dangTay` (cơ chế L-23), `haTay` giữ nguyên nên dáng riêng (gõ mõ, gảy đàn, ngồi) không đổi; dùng ở NPC đứng
  (`npcDung.ts`) và NPC đi (`tinhFor` — `mixamoCharacter.ts`). Model tay xoè rộng không đổi gì. `ranhXuong.ts`:
  `khoanh-tay` = hai cẳng tay gập trước bụng (không ra sau), `vuot-rau` hạ bàn tay xuống ngang ngực (không chạm cằm).
- Test: `web/src/player/tayNpc.test.ts` (đo trên model thật) — `'R-NPC-15 (L-42): đứng / thở — hai cánh tay mọi NPC dạng
  khỏi phương thẳng đứng ít nhất 8°…'` (trước sửa đỏ: thủ thư 5°, La đại thúc âm), `'R-NPC-15 (L-42): model tay xoè rộng giữ
  bộ số chung…'`, `'R-NPC-15 (L-42): động tác rảnh dùng tay — bàn tay không lên quá cổ…'`.
- Code: `web/src/player/{dongTac,npcDung,mixamoCharacter,ranhXuong}.ts`.
- Thử máy: Canvas 3D headless — `L42-truoc-sau-dung.jpg` (trước / sau 6 NPC), `L42-tran-su-ranh.jpg` (đứng trước / sau,
  khoanh tay, vuốt râu), `L42-cam-nu-sau.jpg`; chờ người dùng xem trên máy.
- Commit: (nhánh `viec/npc-tay-di`)

**Lịch sử**
- 2026-12-03: ghi; xếp sau V-289 (cùng sửa phần cử chỉ NPC).
- 2026-12-03: sửa (V-290) — chờ thử máy.

### L-41 · Pinyin trên bảng đen thiếu dấu ǐ (shuǐ, xǐ hiện tách dấu)

- Trạng thái: mới · Mức độ: nhỏ (chữ vẫn đọc được, dấu thanh tách rời — sai thanh điệu khi học) · Phần: lớp học / bảng đen 3D (`bangGiangBo.ts`, bảng HSK) · Quy tắc: R-LOP-8
- Báo: 2026-11-24 — phát hiện khi làm V-261 B (chụp headless bảng đen bộ thủ), chưa có người dùng báo
- Các bước: 1. Vào Học Đường, học buổi Bộ thủ có bộ 水 (tên gọi 三点水 sān diǎn shuǐ) 2. Nhìn dòng pinyin trên bảng đen
- Mong đợi / thực tế: "shuǐ" liền một chữ / chữ i và dấu thanh hiện tách rời (font Lora thiếu ký tự ǐ — nghi các mặt font cùng độ đậm không khai `unicode-range`, rơi sang font khác)
- Bằng chứng: ảnh `docs/tasks/anh/V261B-*.png` (bảng đen bộ thủ). Chưa kiểm bảng HSK.

**Sửa**
- Nguyên nhân: …

**Lịch sử**
- 2026-11-24: ghi từ báo cáo V-261 B.


### L-40 · Đồ đội đầu (nón lá…) nằm quá cao, không khớp đầu

- Trạng thái: chờ thử máy · Mức độ: khó chịu (trông như nón bay trên đầu) · Phần: trang phục (`web/src/player/trangPhucRig.ts` `GAN_CUNG`) · Quy tắc: R-TP-3
- Báo: 2026-11-23 — "với các món đội như này tôi cảm giác là không khớp vì nó bị đẩy lên quá cao" (ảnh: nón lá cách đỉnh đầu, hở khe giữa vành nón và tóc)
- Các bước: 1. mặc Nón lá 2. nhìn nhân vật trong cảnh gần
- Mong đợi / thực tế: nón ôm sát đầu, vành che xuống ngang trán / nón nổi cao hở khe
- Bằng chứng: ảnh người dùng gửi trong chat (lưu tạm scratchpad L40-non-cao.png)

**Sửa**
- Nguyên nhân: `GAN_CUNG['non-la']` cao 0,52 → vành nón nổi trên tóc.
- Code: `web/src/player/trangPhucRig.ts` `GAN_CUNG['non-la']` cao 0,34 / rộng 1,8 / kéo cao `dai` 1,35 (trường mới của `GanCung`, mặc định 1) / lệch −0,11 — nón nhỏ hơn 10 %, vành trước hạ thêm ≈ 5 cm (sát lông mày, mắt không bị che); kéo cao để lòng nón đủ sâu cho búi. Khăn vuông, trâm hoa đào: ôm sát sẵn, không đổi.
- Test: dò tia headless từ đỉnh lưới người lên vỏ nón — không xuyên (nam / nữ, đứng / đi), khe nhỏ nhất 1,8 cm (nam) / 2,3 cm (nữ); ảnh `docs/tasks/anh/L40-non-la-{truoc,sau}.png`, `docs/tasks/anh/L40b-non-la-{truoc,sau}.png`.
- Thử máy: đội nón nam / nữ, xoay 4 góc + đi — nón nhỏ hơn, đội sâu, vành sát lông mày, mắt vẫn thấy, búi không lòi chóp.
- Commit: 28d11ebb (nhánh viec/loi-sam-mau, đã gộp).

**Lịch sử**
- 2026-11-23: ghi sổ, giao sửa cùng L-39 (cùng file).
- 2026-11-23: người dùng xin thu nhỏ + hạ thấp nữa → rộng 2 → 1,8, cao 0,43 → 0,31, kéo cao 1,4 (co đều nhỏ + thấp hơn là búi thủng chóp).
- 2026-11-23: người dùng chọn bản "bớt nhọn" → cao 0,34, kéo cao 1,35 (rộng 1,8 giữ).

### L-39 · Mặc đồ: lúc đầu đúng màu, một lúc sau đồ bị sạm tối (nón lá)

- Trạng thái: chờ thử máy · Mức độ: khó chịu (đồ mua về trông xỉn, sai thiết kế) · Phần: trang phục (`web/src/player/gopCung.ts`, `trangPhucRig.ts`, `trangPhuc.ts`) · Quy tắc: R-TP-3, R-TP-6
- Báo: 2026-11-23 — "đang bị lỗi khi mặc đồ nhân vật ban đầu màu đúng sau đó bị sạm đi" (2 ảnh: thẻ nhân vật túi đồ, nón lá vàng tre → nâu sạm; áo giao lĩnh không đổi rõ)
- Các bước: 1. mặc Áo giao lĩnh + Nón lá 2. xem thẻ nhân vật / nhân vật 3. chờ một lúc (hoặc mặc / cởi / cầm nông cụ)
- Mong đợi / thực tế: nón giữ màu vàng tre / nón sạm nâu tối
- Bằng chứng: ảnh người dùng gửi trong chat (trước: vàng tre sáng; sau: nâu sạm). Nghi: V-240 nv20 gộp đồ cứng — tờ ảnh ghép dựng lại khi mặc / cởi / ẩn tạm có thể sai không gian màu (sRGB ↔ linear) hoặc vật liệu khác bản gốc.

**Sửa**
- Nguyên nhân: không phải không gian màu của tờ ảnh gộp (soát `gopCung.ts`: tờ ảnh giữ `colorSpace` sRGB, `flipY` như glTF, vật liệu
  chép từ món — không-sáng `MeshBasicMaterial` như file gốc). Lỗi ở chỗ **chung vật liệu giữa hai nhân vật**: tờ ảnh gộp (khoá theo tổ
  hợp món) và file món lưới (bộ đệm `napMon`) dùng chung giữa nhân vật chính và nhân vật thứ hai của thẻ túi đồ — cùng **một** vật
  liệu. `scene/apGio.ts` (ngày đêm) cứ vài giây quét cảnh chính (`ngayDem.ts` `scan`) và **nhân màu đêm / hoàng hôn vào mọi vật liệu
  không-sáng** → vật liệu của nón bị nhân màu tối, thẻ túi đồ (đèn riêng, luôn sáng ban ngày) dùng chung vật liệu nên nón sạm theo
  ("lúc đầu đúng, một lúc sau sạm" = lúc lần quét kế tiếp bắt được vật liệu). Áo cũng chung vật liệu nhưng màu tối hơn nên ít thấy.
- Test: `web/src/player/trangPhucRig.test.ts` — `'(L-39): hai nhân vật mặc cùng món (nhân vật chính + thẻ túi đồ) không chung vật
  liệu — tô đêm (apGio) nhân vật chính không làm sạm thẻ'` (đỏ trước sửa: màu nón ở thẻ = màu đã nhân đêm).
- Code: `web/src/player/trangPhucRig.ts` — mỗi nhân vật một bản chép vật liệu (`rieng()`, khoá theo vật liệu gốc) cho lưới gộp vật
  cứng và món lưới; tờ ảnh / hình học / ảnh màu vẫn dùng chung (không tốn thêm bộ nhớ ảnh). Dựng lại lưới gộp cùng tờ ảnh dùng lại
  vật liệu cũ (giữ màu đêm đã áp, không sinh vật liệu mới mỗi lần cầm nông cụ); đổi tờ ảnh → bỏ bản chép cũ; `dispose` giải phóng.
- Thử máy: mặc Áo giao lĩnh + Nón lá → mở túi đồ xem thẻ nhân vật → đóng túi, chờ tới chiều tối / đêm (hoặc `?gio=19` khi thử
  trình duyệt) vài giây → mở lại túi: nón ở thẻ vẫn vàng tre như lúc đầu (ngoài cảnh đêm thì nón tối theo trời là đúng). Còn lỗi →
  gửi ảnh thẻ + giờ trong game.

**Lịch sử**
- 2026-11-23: ghi sổ, giao sửa.
- 2026-11-23: sửa (vật liệu riêng mỗi nhân vật), chờ thử máy.

### L-38 · Tham số thử `?phuc=<món>` không mặc được đồ lên nhân vật

- Trạng thái: mới · Mức độ: nhỏ (chỉ ảnh hưởng tham số thử trên trình duyệt; mặc qua túi đồ / `__hocXaPhuc.wear` vẫn được) · Phần: trang phục (`web/src/trangPhuc.ts`) · Quy tắc: R-TP-6
- Báo: 2026-11-22 — trợ lý V-251 D phát hiện khi thử `index.html?phuc=non-la` (cả `?gioi=nu` lẫn nam)
- Các bước: 1. `cd web && npm run dev` 2. mở `/?phuc=non-la` (hoặc `?gioi=nu&phuc=non-la`)
- Mong đợi / thực tế: nhân vật đội nón lá / không đội gì
- Bằng chứng: chưa có ảnh; nghi đồ đã lưu (R-TP-6) được áp lại sau `tai()` ghi đè `?phuc=`

**Sửa**
- Nguyên nhân: …

**Lịch sử**
- 2026-11-22: ghi sổ.

### L-37 · Bản đồ truyền tống: phải bấm trúng chỗ nhỏ mới sang map

- Trạng thái: chờ thử máy · Mức độ: khó chịu (sang map được nhưng hay bấm hụt) · Phần: truyền tống / bản đồ · Quy tắc: R-HANH-2, R-BANDO-7
- Báo: 2026-11-22 — "hiện nay mỗi khi click vào map thì phải nhấn vào 1 vị trí nhỏ thì mới qua map làm khó khăn" (V-20261122-249)
- Các bước: 1. Mở bản đồ truyền tống (nút Bản đồ / M). 2. Bấm / chạm vào một nơi — vào nhãn tên, mép vùng, hoặc chạm hơi chậm.
- Mong đợi / thực tế: bấm / chạm bất cứ đâu trong vùng đất hay trên nhãn tên là sang nơi đó / nhiều lần bấm không có gì xảy ra.
- Bằng chứng: chưa có (tái hiện trên Chrome headless qua CDP).

**Sửa**
- Nguyên nhân: (1) đường bao V-241 đã đúng cho rê + nhấp, nhưng chạm / nhấp chỉ được tính khi ngón dời < 8 px **và** nhả trong
  0,3 s (ngưỡng phân biệt chạm với kéo xoay camera) — áp cả khi bản đồ mở, dù lúc đó không kéo gì được: chạm chậm (0,45 s) hay ngón
  rung 12 px trên 844×390 → 0 / 21 lần đi; (2) vài nhãn tên in trên tranh tràn ra ngoài đường bao của nơi đó: "Chợ" (Chợ Đêm Đèn
  Hoa) nằm trên đồng Thung Trúc → đi nhầm Thung Trúc; "Cung" (Cung Ngọc Đáy Biển) trên vùng Chợ Đêm; "Nhà" / "ta" (Nhà của ta)
  ngoài đảo → không gì; (3) nơi được chọn lấy theo chỗ **nhả** ngón chứ không chỗ chạm xuống — ngón trượt lúc nhả ở gần mép vùng
  chọn nhầm / ra ngoài (390×844: chạm Chợ Đêm, nhả lệch 12 px → không gì). Hover / nhấp / chạm cùng đi `scroll.pick` →
  `placeAt` (không còn vòng `r` nào dùng: 8 / 8 nơi có đường bao).
- Test: `web/src/input/pointers.test.ts` — `'R-HANH-2 (L-37): bản đồ mở (chỉ-chạm) — chạm chậm / ngón rung nhẹ…'`;
  `web/src/zones/journeyMap.test.ts` — `'R-HANH-2 (L-37): giữa nhãn tên…'`, `'R-HANH-2 (L-37): tâm biểu tượng và mép vùng…'` (đỏ trên code cũ). Ý (3) (chỗ chạm xuống) chưa khoá được bằng test (trình
  xử lý DOM) — kiểm bằng Chrome headless + CDP chạm giả lập.
- Code: `web/src/input/pointers.ts` (`isTap`: chỉ-chạm → dời < 24 px, giữ < 1,5 s; ngoài bản đồ giữ 8 px / 0,3 s; chạm tính
  ở chỗ chạm xuống),
  `web/src/zones/journeyMap.ts` (`PLACE_LABELS` khung nhãn tên, `placeAt` xét nhãn trước đường bao — rê sáng cùng nơi).
- Thử máy: điện thoại, mở bản đồ → chạm chậm / hơi trượt ngón vào giữa vùng, mép vùng, chữ "Chợ" của Chợ Đêm Đèn Hoa, chữ "Nhà"
  của Nhà của ta → đi đúng nơi (Chợ Đêm / Nhà của ta). Máy tính: nhấp giữ lâu vẫn đi. Còn lỗi → quay màn chỗ chạm.
- Commit: …

**Lịch sử**
- 2026-11-22: ghi + sửa (V-20261122-249).

### L-36 · Bậc thềm lên Học Đường bị đi xuyên

- Trạng thái: xong · Mức độ: khó chịu (va chạm xuyên vật) · Phần: va chạm / mặt đất — bậc thềm trắng giữa sân trước Học Đường (`web/src/scene/cung_dien.ts`, `web/src/collision/{ground,colliders,heightfield}.ts`, `design/scene/scene.json` building "hoc-duong")
- Báo: 2026-11-22 — "đã đi qua được nhưng bậc thang lên học đường đang bị đi xuyên" (ngay sau khi sửa L-34 / L-35, commit 89896452 — có thể hồi quy từ `railRuns` / minY-maxY vật cản tròn, hoặc lỗi có từ trước).
- Các bước: 1. Vào sân trước Học Đường 2. Đi vào bậc thềm trắng lên nền Học Đường.
- Mong đợi / thực tế: nhân vật bước lên từng bậc (hoặc bị chặn ở thành bậc) / nhân vật đi xuyên qua khối bậc.

**Sửa**
- Nguyên nhân: không phải hồi quy 89896452 — có từ V-244. Mái hốc Truyền Tống Đài là tấm **tầng trên** y 18 (`hocNui.ts`
  `addAlcoves`, phủ x ±10, z −67,4…−57) chồng lên cả dốc bậc (z −63…−60,75, y 18 → 18,96) lẫn mép trước nền Học Đường.
  `LayeredGround.padAt` cho tấm tầng trên chân với tới **luôn thắng** tấm thường → trên bậc chân giữ y 18, đi xuyên khối
  bậc, tới nền (z < −63) thì nhảy vọt 0,96 m. (Tấm thường đầu tiên ở đó lại là mặt đài dưới hốc y 6,5 — nên không thể chỉ
  đổi thứ tự.)
- Code: `collision/ground.ts` — có tấm tầng trên chân với tới thì tấm thường **cao hơn** nó mà chân vẫn với tới (≤ `STEP_UP`)
  thắng (bậc / nền nhà dựng trên mái); tấm thường thấp hơn (đài dưới hốc) bỏ qua như cũ.
- Test: `web/src/scene/hocDuongVaCham.test.ts` — `'R-VA-2 (L-36): đi thẳng từ sân lên bậc thềm — chân cao dần …'` (đỏ: nhảy
  0,96 m; xanh: 18 → 18,96 dần); `web/src/collision/ground.test.ts` — `'(L-36): chân trên mái với tới bậc …'`. Test L-34 / L-35 vẫn xanh.
- Hông bậc (V-20261122-247, người dùng chọn **chặn hai bên hông** — chỉ lên từ phía trước): `kien_truc/hoc_duong.ts` thêm
  thành bậc hai bên (x ±2…±2,2 — lấp khe giữa mép bậc và đầu lan can nền, dọc suốt bậc z −63…−60,75), chặn chân từ sân
  tới nền nhà (minY/maxY: y 17…19,46) → người ở hốc Truyền Tống Đài dưới không vướng. Test L-34 quét sân trừ đúng chân
  thành bậc (+ R). Test: `'R-VA-1 (L-36): đi ngang từ sân vào hông bậc bị chặn …'`, `'… vật cản khớp chân thành …'`,
  `'R-VA-2 (L-36): đi thẳng từ sân lên bậc vẫn lên tới nền nhà …'`; L-34 / L-35 vẫn xanh.
- Thử máy: `npm run dev` (hoặc app sau `npm run build`) → lên sân Học Đường, đi thẳng vào giữa bậc thềm trắng lên nền →
  nhân vật bước cao dần, đứng trên nền giảng đường rồi vào lớp; đi ngang sân trước bậc vẫn không bị chặn; đi ngang vào
  hông bậc thì bị thành bậc chặn. Còn lỗi: quay
  màn / ảnh chỗ xuyên + toạ độ (Canvas 3D bật "Khung va chạm").

**Lịch sử**
- 2026-11-22: ghi.
- 2026-11-22: sửa (tấm thường trên mái hốc thắng tầng trên) → chờ thử máy.
- 2026-11-22: sửa tiếp (V-20261122-247): chặn hai bên hông bậc bằng thành bậc → chờ thử máy.
- 2026-11-22: người dùng thử trình duyệt — đạt → xong.

### L-34 · Sân trước Học Đường có tường vô hình — đi ngang sân bị chặn

- Trạng thái: xong · Mức độ: chặn dùng (kẹt, không đi qua được) · Phần: va chạm — sân Học Đường (`web/src/collision/colliders.ts`, `web/src/scene/{hocNui,hocNuiDa,lanCan,truyenTongDai,hocDuongModel}.ts`, `design/scene/scene.json`) · Quy tắc: R-VA-1
- Báo: 2026-11-22 — "tôi đang bị lỗi ở đây không đi qua được"; đi ngang trên nền gạch xám của sân thì vướng tường vô hình (trình duyệt, `npm run dev`).
- Các bước: 1. Lên sân trước Học Đường (sân lát gạch xám, bậc thềm trắng giữa, lan can trắng hai bên) 2. Đi ngang sân, đứng cạnh lan can bên trái.
- Mong đợi / thực tế: đi tự do trên toàn sân / bị chặn giữa sân dù không thấy vật gì.
- Nghi: collider cũ còn sót sau V-244…246 (Truyền Tống Đài lùi vào hốc dưới sân, lan can quanh bề, hốc vách đá) hoặc khối tạm giảng đường.
- Bằng chứng: `design/screens/Loi-hoc-duong-tuong-vo-hinh.png`.

**Sửa**
- Nguyên nhân: Truyền Tống Đài lùi vào hốc dưới sân (V-244) nhưng vật cản của đài (trụ lan can 0,4 m quanh hai tầng — hai cung bán kính ~4,7 / 6,2 m
  tâm (0; −57,5) — và 4 trụ phù văn) chặn ở **mọi độ cao**; nửa phía bắc (z < −57) nằm ngay dưới sân (y 18) → hai vòng cung tường vô hình trên
  sân trước, giữa bậc thềm và mép sân (x ≈ ±4,5…6,3). Thêm: hai cây tùng có bồn (±10,4; −63,5) bịt kín lối hai bên nền Học Đường (người dùng
  báo thêm: "cây chắn lối vào ngách").
- Code: `collision/colliders.ts` — vật cản tròn có khoảng cao `minY`/`maxY` như hộp; `scene/truyenTongDai.ts` — lan can + trụ đài chỉ chặn chân
  tới mặt tầng trên cùng + 2 m. Đặc tả: hai cây tùng dời lên sườn núi ngoài lan can sân (design 2026-11-22.26).
- Test: `web/src/scene/hocDuongVaCham.test.ts` — `'R-VA-1 (L-34): đi ngang sân … không vướng tường vô hình'`, `'… lối hai bên nền Học Đường … thông'`,
  `'… lan can thật vẫn chặn'` (đỏ trước sửa, xanh sau).
- Thử máy: `npm run dev` (hoặc app sau `npm run build`) → lên sân Học Đường, đi ngang sân sát lan can trái / phải và giữa sân trước bậc thềm, rồi
  đi dọc lối hẹp hai bên nền Học Đường ra sau → không bị chặn; lan can mép sân vẫn chặn; xuống hốc Truyền Tống Đài, đài vẫn chặn. Còn lỗi: ảnh
  chỗ bị chặn + toạ độ (Canvas 3D bật "Khung va chạm").

**Lịch sử**
- 2026-11-22: ghi.
- 2026-11-22: sửa (V-20261122-247) → chờ thử máy.
- 2026-11-22: người dùng thử trình duyệt — đi qua được → xong.

### L-35 · Lan can Học Đường và đường lên Học Đường bị hổng từng đoạn

- Trạng thái: xong · Mức độ: nhỏ (đồ hoạ) · Phần: cảnh — `web/src/scene/lanCan.ts`, lan can sân / lối lên Học Đường trong `design/scene/scene.json` · Quy tắc: R-VA-1
- Báo: 2026-11-22 — "ở lan can ở học đường và đường lên học đường có những chỗ bị hổng" (ảnh nhìn từ trên xuống lối đá lát xám lên Học Đường: tường / lan can trắng đứt quãng, hở chỗ góc và chỗ nối).
- Các bước: 1. Đi trên đường lên Học Đường và quanh sân 2. Nhìn dọc lan can.
- Mong đợi / thực tế: lan can liền mạch (chỉ hở ở lối vào / bậc) / hở từng khúc ở góc / chỗ nối đoạn.

**Sửa**
- Nguyên nhân: lan can bục (`terrain.plateaus[].rail`, `scene/cung_dien.ts` `addPlateauRails`) chia mép thành khúc ~2 m và bỏ **cả khúc** khi điểm
  giữa rơi vào "hành lang bậc" — hành lang nới 10 % chiều dài bậc + 0,4 m, nên cả bậc chạy song song mép cũng khoét mép (góc trước sân x ±10…12,
  mép chiếu nghỉ đường lên z −50 / −61 x ±22…24); trụ chỉ dựng ở đầu khúc → góc cuối mép và mép lối mở thiếu trụ.
- Code: `scene/cung_dien.ts` — `railRuns` (thuần): mép trừ đúng lối bậc **cắt qua** mép (bề rộng bậc + gờ 0,35 m mỗi bên) và khe `railGaps`, phần
  còn lại thành đoạn liền; trụ ở cả hai đầu đoạn (góc chung một trụ); hộp va chạm khớp đoạn, nối kín góc. Khúc vụn < 1 m bỏ.
- Test: `web/src/scene/hocDuongVaCham.test.ts` — `'R-VA-1 (L-35): góc / chỗ nối không hổng …'`, `'(L-35): lối bậc vẫn mở …'`, `'(L-35): bậc chạy song
  song mép bục không mở mép đó …'`. Ảnh sau: `design/screens/Canh-hoc-duong-{san-tren,chieu-nghi,loi-ben}.png`.
- Thử máy: đi đường lên Học Đường (bậc từ sân Truyền Tống → chiếu nghỉ → bậc lên sân) và quanh sân, nhìn lan can ở góc / chỗ nối → liền, chỉ hở ở
  miệng bậc. Còn lỗi: ảnh chỗ hổng.

**Lịch sử**
- 2026-11-22: ghi.
- 2026-11-22: sửa (V-20261122-247) → chờ thử máy.
- 2026-11-22: người dùng thử trình duyệt — đạt → xong.

### L-33 · Học Đường (model) nhìn từ sân trước bị nhoè + hai biển chồng nhau

- Trạng thái: chờ thử máy · Mức độ: nhỏ (đồ hoạ, không chặn chơi) · Phần: cảnh — Học Đường (`web/src/scene/hocDuongModel.ts`, `web/src/scene/staticModel.ts`, `design/models/giang-duong.glb`, `.claude/skills/tai-nguyen/scripts/tripo.sh`, `web/scripts/model-clean.mjs`) · Quy tắc: R-HUD-4 (biển tiếng Việt)
- Báo: 2026-11-22 — "mô hình học đường khi nhìn ngoài đang bị nhoè" (ảnh từ sân trước nhìn cửa: mái ngói, cột đỏ, cửa song, đấu củng mờ; biển hoành phi gốc khắc vàng của model lộ sau tấm biển "Học Đường" của code).
- Các bước: 1. Vào sân trước Học Đường (bậc thềm, z ≈ -58) 2. Nhìn mặt tiền.
- Mong đợi / thực tế: mặt tiền rõ nét, một biển "Học Đường" / texture mờ nhoè, viền biển bát giác gốc lộ quanh / dưới biển code.
- Bằng chứng: `design/screens/GiangDuong-net-truoc.png`.

**Sửa**
- Nguyên nhân: (1) `tripo.sh` luôn thu texture Tripo 2048 → 1024 + nén lại JPEG 88 (`giang-duong.glb` 1024², 239 KB ảnh) — công trình rộng 19 m chỉ còn ~54 px/m; (2) texture GLTF mặc định `anisotropy` 1 → mái / cột nhìn xiên mờ thêm (pixelRatio ≤ 1,5 và vật liệu không-sáng không liên quan); (3) `MODEL_SIGN` đặt biển code cao hơn tâm biển gốc (0,465 so 0,446 × cao), lồi trước ~0,5 m và hẹp hơn → nhìn từ dưới / xiên thấy biển gốc phía sau.
- Code / tài nguyên: `tripo.sh --tex 2048` (bằng / nhỏ hơn cạnh texture gốc thì giữ nguyên ảnh gốc, không nén lại); `model-clean` ngân sách texture theo loại (nhân vật 1024, công trình 2048); làm lại `giang-duong.glb` từ `C:/ai3d/tripo/giang-duong-lowpoly.glb` (texture 2048² ảnh gốc, 15 952 tam giác như cũ, 353 KB → 1 215 KB); `loadStaticModel(url, anisotropy)` + Học Đường dùng 8 (three tự kẹp theo GPU); `MODEL_SIGN` = `{ y: 0.449, z: 0.342, scale: 1.2 }` — đặt sát ngay trước mặt biển gốc (đo đỉnh khung vàng trên lưới: tâm 0,446 × cao, mặt trước 0,336 × sâu), to hơn biển gốc → che kín, chỉ còn một biển (không sửa texture).
- Kiểm: tsc, `hocDuong.test.ts`, `npm run build`; Canvas 3D trước / sau `design/screens/GiangDuong-net-{truoc,sau}.png` (+ góc chơi, góc xiên: một biển). Bench GPU máy tính trước / sau: 60 / 60 fps mọi chặng, draw call như cũ (model vẫn 1 lưới 1 vật liệu); GPU thêm ~12 MB texture (4 → 16 MB + mipmap).
- Thử máy: `npm run build` → app → đi lên sân trước Học Đường nhìn cửa: mái ngói / cột / song cửa rõ hơn, chỉ một biển "Học Đường"; fps Android tầm trung vẫn ≥ 30 (bảng `?debug`).

**Lịch sử**
- 2026-11-22: ghi.
- 2026-11-22: sửa (texture 2K, anisotropy, biển đè kín biển gốc) — chờ thử máy.

### L-32 · Nông trại hiện vật nuôi "ảo" (gà nâu, bò con, cá) dù người chơi chưa thả con nào

- Trạng thái: chờ thử máy · Mức độ: khó chịu (số vật nuôi sai với dữ liệu, người chơi không biết con nào là của mình) · Phần: nông trại (`app/lib/journey/nong.dart`, `web/src/zones/nong.ts`, `web/src/nongTrai.ts`, `web/src/scene/nongTrai.ts`) · Quy tắc: R-NONG-4, R-NONG-10, R-NONG-13
- Báo: 2026-11-22 — "hiện nay nông trại của tôi đang có những con vật ảo cũ ví dụ gà nâu mặc dù tôi chưa thả mà vẫn hiện, hãy trả về con số thật"
- Các bước: 1. Vào map Nông trại (chưa mua / thả con nào từ Kho nông trại) 2. Nhìn sân gà, chuồng bò, ao.
- Mong đợi / thực tế: chỉ hiện đúng số con mỗi loài đã thả (chưa thả → chuồng / bãi / ao trống) / sân có 4 gà (2 nâu), chuồng 1 bò con, ao 3 cá.
- Bằng chứng: chưa có.

**Sửa**
- Nguyên nhân: không phải cảnh trang trí, mà **luật dữ liệu tặng sẵn** (R-NONG-13 cũ "vật nuôi sẵn có 4 gà trắng, nâu, trắng, nâu + 1 bò con", R-NONG-10 "ao khởi đầu tặng 3 cá"): `freshNong` / `NongState.fresh` và bản lưu thiếu `ga` / `bo` cho 4 gà + 1 bò, lần nạp đầu `withStarterPond` thả 2 diếc + 1 chép — cả Flutter (`nong.dart`, ghi vào `nong.state`) lẫn ví thử trình duyệt (`zones/nong.ts`). Cảnh còn luôn dựng 1 bò con (`addCowPen` chỉ thêm, không bớt), đàn gà mẫu `farm.coop.chickens` và 6 bóng cá `pond.fish` của đặc tả hiện tới khi nạp xong (bóng cá luôn hiện).
- Hành vi mới (sổ sửa trước): R-NONG-13 / R-NONG-10 / R-NONG-4 — không con tặng; chỉ con đã thả. Bản lưu cũ chuyển một lần (dấu `that`): bỏ 4 gà đầu đúng màu tặng + bò đầu + nhóm cá thả sớm nhất ≤ 2 diếc + ≤ 1 chép, giữ con đã thả. Cầu nối `getNong` ghi `that` + mặc định 0 (`docs/bridge.md`).
- Test: `web/src/nongThat.test.ts` (đỏ trước: 4 gà / 1 bò / 3 cá) — `'R-NONG-13 (L-32): chưa thả con nào → 0 gà trắng, 0 gà nâu, 0 vịt, 0 ngỗng, 0 thỏ, 0 bò con, 0 cá …'`, thả đúng số, chuyển bản cũ, cảnh `setHerd` 0 ↔ 1 ↔ 2 bò / gà / vịt / ngỗng / thỏ, bóng cá đúng số; `app/test/rules/nong_test.dart` nhóm "vật nuôi thật" (cùng ví dụ). Test cũ dùng đàn mẫu tường minh (`farm4` / `pond3`).
- Code: `app/lib/journey/nong.dart`, `web/src/zones/nong.ts` (mặc định 0, `_gifts` / `dropGifts`, `withStarterPond` → ao trống), `web/src/scene/nongTrai.ts` (`setCows` 0…2, `setPondFish`), `scene/aoCa.ts` + `aoCaNuoc.ts` (`FishSchool.setCount`), `web/src/nongTrai.ts` (đặt đàn ngay khi tạo + khi số con / cá đổi). Đặc tả `chickens` / `pond.fish` nay chỉ là đàn mẫu Canvas 3D.
- Kiểm: tsc, vitest 213 file đạt, `npm run build`, `flutter analyze`, `flutter test test/journey test/rules` (nông trại đạt; `vuon_cham_test` R-VUON-11 đỏ sẵn, không liên quan); trình duyệt headless `?vung=nong-trai`: ví thử mới 0 con mọi loài; ví thử cũ (4 gà tặng + 1 gà nâu thả + 1 bò + 3 cá tặng) → chỉ 1 gà nâu.
- Thử máy: 1. `npm run build` → mở app → vào Nông trại: sân gà / chuồng bò / ao trống nếu chưa thả (bản cũ: chỉ còn con đã thả) 2. Cửa hàng nông trại mua 1 Gà nâu → Kho chạm thả → gà nâu hiện ngay; tương tự bò con, cá giống (bóng cá +1) 3. Câu 1 cá → bóng cá −1. Còn sai → ảnh + log `chrome://inspect` (`__hocXaNong.state()`, `__hocXaNong.vat()`).

**Lịch sử**
- 2026-11-22: ghi.
- 2026-11-22: sửa (bỏ vật nuôi tặng sẵn, chuyển bản cũ, cảnh đúng số) — chờ thử máy.

### L-?1 · Cỏ dại mọc xuyên lên nền công trình (luống vườn, nền lát, sân…)

- Trạng thái: chờ thử máy · Mức độ: khó chịu (nhìn vô lý, lặp ở nhiều nơi) · Phần: cảnh 3D — rải cỏ trang trí (`web/src/scene/grass.ts`, `coHoa.ts`, mặt nạ `coLoaiTru.ts`) · Quy tắc: R-VA-7
- Báo: 2026-11-22 — "hiện nay ở các kiến trúc ở phần nền đang có cỏ mọc lên rất vô lý ví dụ ở ruộng này" (ảnh: khối luống sân nhà, vài bụi cỏ cao mọc giữa đất luống và trên ô luống)
- Các bước: 1. Nhà của ta, nhìn khối luống rau 2. Nhìn các nền lát / sân / nền nhà ở map khác.
- Mong đợi / thực tế: cỏ chỉ trên mặt cỏ tự nhiên / cỏ mọc cả trên đất luống, nền lát, nền công trình.
- Bằng chứng: ảnh người dùng 2026-11-22.

**Sửa**
- Nguyên nhân: cỏ / hoa / đá trang trí rải ngẫu nhiên trên địa hình (`scene/grass.ts`, `coHoa.ts`) chỉ tránh bục lát + lối + bậc (`onBuilt`) và một danh sách vá lẻ ở `world.ts` (luống chè, đài đá, nền đình / nhà tranh, đế tháp, ao sân); luống vườn, nền nhà khác, nền khu (`terrain.floors`), ao, chuồng, đồ trang trí, vòng sáng… không có trong danh sách. Cỏ cứng (`addGrassAndRocks`, Nhà của ta / Nông trại) còn bỏ qua cả danh sách đó (chỉ đá xét).
- Code: mặt nạ loại trừ chung `web/src/scene/coLoaiTru.ts` (`noGrassZones` / `grassBlocked`) dựng từ đặc tả — luống + nền đất nện vườn, luống chè, sân lát / nền khu / lối / bậc, nền + bậc mọi nhà, cổng, ao + bờ, kênh, cầu, hành lang, lan can, đài đá, chỗ ngồi, props, bàn chơi, giếng, đài truyền tống, sân đá, vòng sáng `portals`, đế phần cảnh (`ScenePart.grassFree` — nay ở phần thuần: ao sân, tháp sáo, nông trại sân gà / chuồng bò / ao cá / bến / đệm câu / thùng, chợ đêm cây đèn / sạp / bến); lề 0,3 m. `world.ts` truyền một hàm chặn cho cả cỏ cứng (thêm xét, búi bị chặn bỏ không dời), cỏ mềm, hoa, đá. `scene:check` dựng từng cảnh, báo lỗi khi có búi / bông trong vùng loại trừ (`grassOnBuilt`). Luật mới R-VA-7.
- Test: `web/src/scene/coLoaiTru.test.ts` (đỏ trước: 3 búi trên luống Nhà của ta, + nền nhà) — luống + nền vườn 0 búi; mặt nạ đủ loại nền; 7 cảnh có cỏ: 0 búi trong vùng loại trừ. Trước sửa (không mặt nạ): Nhà của ta 13, Khởi Nguyên Trấn 130 (trà lâu, tạp hoá, ao, luống chè, đèn đá, bia…), Giang Nam 116 (ao), Thung Trúc 45, Nông trại 11, Đỉnh Hạc 6, Rừng Nấm 5.
- Kiểm: tsc, vitest toàn bộ (211 file) đạt, `scene:check` mọi cảnh "không cụm nào trên nền công trình", `npm run build`; ảnh `design/screens/CoNen-luong-truoc.png` / `-sau.png` (khối luống sân nhà), `CoNen-tran-truoc.png` / `-sau.png` (nền tiệm Tạp hoá, Khởi Nguyên Trấn).

**Lịch sử**
- 2026-11-22: ghi.
- 2026-11-22: sửa (mặt nạ loại trừ cỏ chung, R-VA-7) — chờ thử máy.

### L-?1 · Ngồi đôn bàn trà ở sân nhà: nhân vật lún vào trong đôn, chân xuyên đôn

- Trạng thái: chờ thử máy · Mức độ: khó chịu (thấy rõ lỗi hình khi ngồi) · Phần: ngồi (chỗ ngồi kiểu `don` — V-177, bàn trà sân nhà) · Quy tắc: R-NGOI-1
- Báo: 2026-11-22 — "ngồi trên ghế đang bị hỏng" (ảnh: nhân vật ngồi ở đôn gỗ cạnh bàn trà, hông thấp hơn mặt đôn, thân như cắm vào trong đôn, hai bàn chân thò ra trước đôn dưới đất)
- Các bước: 1. Nhà của ta, tới bàn trà góc trái trước 2. Đứng cạnh một đôn → "Ngồi".
- Mong đợi / thực tế: ngồi trên mặt đôn (mông chạm mặt đôn, chân buông trước đôn hoặc xếp bằng trên đôn), quay mặt vào bàn / lún xuống trong đôn.
- Bằng chứng: ảnh người dùng 2026-11-22.

**Sửa**
- Nguyên nhân: `main.sitAt` dời nhân vật lên mặt đôn (y = đất + 0,58 — `SEAT_TOP.don`), nhưng mỗi khung `PlayerController.update` lại đặt y = mặt đất (`ground.heightAt`); đôn bàn trà sân nhà (V-177) chỉ là chỗ ngồi, không có mặt đệm (pad) trong mặt đất như đôn trà lâu → gốc nhân vật về đất, dáng ngồi xếp bằng (hạ thân 0,3) cắm vào đôn, chân thò ra dưới.
- Code: `web/src/player/controller.ts` — ngồi xuống (`toggleSit`) nhớ độ cao chỗ ngồi lúc đó, đang ngồi thì giữ (không bám mặt đất); đứng dậy / đi → về mặt đất như cũ. Dáng: xếp bằng trên mặt đôn (dáng ngồi có sẵn), quay mặt vào bàn (hướng chỗ ngồi như cũ). Cùng sửa đệm cỏ / tảng đá ngồi ngoài trời (`dem` 0,14, `da` 0,34) vốn cũng lún bằng chừng đó; bồ đoàn / Tĩnh toạ tại chỗ (y = đất), ghế bàn chơi (y = đất), đôn trà lâu (có mặt đệm), đệm câu (biểu cảm, không `toggleSit`) không đổi.
- Test: `web/src/ngoiDon.test.ts` (đỏ trước: y = 0 < 0,58) — ngồi đôn gốc ≥ mặt đôn; đi → về đất; Tĩnh toạ trên đất giữ đất.
- Kiểm: tsc, vitest (player, input, ngồi / trà lâu / bàn chơi / biểu cảm) đạt; ảnh `design/screens/NgoiDon-ngang.png`, `NgoiDon-ben-ngang.png`, `NgoiDon-doc.png`.
- Thử máy: sân nhà → bàn trà góc trái trước → đứng cạnh đôn → "Ngồi": ngồi trên mặt đôn, không lún; kéo cần → đứng dậy xuống đất.

**Lịch sử**
- 2026-11-22: ghi.
- 2026-11-22: sửa (V-185 kèm) — chờ thử máy.

### L-31 · Thẻ từ: pinyin dài đẩy nút nghe + ô phím "Space" ra ngoài mép thẻ

- Trạng thái: chờ thử máy · Mức độ: khó chịu (nút nghe lệch / tràn mép, khó chạm) · Phần: học từ vật (`web/src/ui/theTu.ts`, `ui/tuVat.css`, `ui/soTuPanel.ts`, `ui/soTu.css`) · Quy tắc: R-VAT-6
- Báo: 2026-11-21 — từ pinyin dài (商店 shāngdiàn, 出租车 chūzūchē, 不客气 bú kèqi) làm nút nghe và ô phím Space (bản máy tính) trồi ra ngoài thẻ.
- Các bước: 1. Mở thẻ từ 商店 / 出租车 (ngang, dọc, bản máy tính) 2. Mở Sổ từ trang từ cùng từ.
- Mong đợi / thực tế: nút nghe + ô phím nằm trong thẻ / bị đẩy ra ngoài mép phải.
- Bằng chứng: chưa có ảnh người dùng.

**Sửa**
- Nguyên nhân: cột pinyin `.tt-tu` (flex:1) không có `min-width:0`, chữ 40 px một từ liền không ngắt dòng → cột rộng theo chữ, đẩy nút nghe khỏi thẻ; trang từ Sổ từ (`.st-tp-am`) cỡ 32 px cố định cũng vậy.
- Code: `theTu.ts` / `soTuPanel.ts` đặt `--n` (số ký tự pinyin); `tuVat.css` `.tt-tu` min-width:0 + container query, pinyin `clamp(15px, 100cqw / (n·0,6), 40px)` (dọc 34 px), cho xuống dòng khi quá hẹp; `soTu.css` `.st-tp-am` / `.st-tp-py` tương tự (trừ chỗ nút nghe).
- Kiểm: tsc, vitest src/ui, `npm run build` đạt; ảnh `design/screens/TheTu-pinyin-dai-*.png`.
- Thử máy: mở thẻ 商店 / 出租车 / 不客气 ở ngang, dọc, máy tính + Sổ từ → nút nghe và ô Space nằm trong thẻ.

### L-?1 · Bong bóng 菜 (vườn rau) vẫn lệch: nổi giữa lối đá / trước cửa nhà, kể cả khi luống trống

- Trạng thái: chờ thử máy · Mức độ: khó chịu (từ không nằm trên vật mang nghĩa; luống trống mà vẫn hiện "rau") · Phần: học từ vật (`scene/vatNeo.ts`, `scene/vatTu.ts`, `ui/tuVatBong.ts`) · Quy tắc: R-VAT-2
- Báo: 2026-11-21 — "vì sao bạn đã sửa lệch chú thích rồi mà vẫn có những chỗ như này" (2 ảnh: 菜 nổi trên lối đá trục giữa trước cửa nhà, và trên cỏ mép lối cạnh vườn)
- Các bước: 1. Nhà của ta, đi trên lối trục giữa hai mảnh vườn 2. Nhìn bong bóng 菜.
- Mong đợi / thực tế: bong bóng trên đúng một luống có rau; luống trống không có từ / nổi giữa lối đi (tâm khu vườn gồm hai mảnh hai bên lối).
- Bằng chứng: 2 ảnh người dùng 2026-11-21.
- Nguyên nhân sơ bộ: L-trước (V-152) chỉ neo vật có khối riêng; từ gắn theo **khu** (vườn rau, ao, luống chè, cửa vào nhà) vẫn neo tâm khu.

**Sửa**
- Nguyên nhân: V-152 chỉ neo vật có khối riêng; từ gắn theo **khu** lấy tâm khu đặc tả — 菜 = tâm 12 luống (x 0, giữa lối đá
  trục giữa), không nhìn luống có rau hay không; 水 / 鱼 tâm ao + 1,4–1,6 m; 茶 tâm cả đồi chè; 门 (cửa vào nhà) tâm vùng cổng đi
  bộ trước bậc, 2,6 m — lơ lửng giữa sân.
- Code: `scene/vatTu.ts` — chỗ gắn có `khu` (`nuoc` / `cac` / `song`), `nuocGan`, `RAU_CROPS`, `vatKey.rau` / `cuaVao`;
  `scene/vatNeo.ts` — `setParts` / `parts` (phần lúc chạy), `ganNhat`, `spotGan` (phần tử thấy được gần người chơi nhất; không
  có → `null` = không hiện); `cayTrong.ts` `plantTops` (luống có cây mầm / lớn / chín, đỉnh hình cây); `world.ts` đăng ký luống
  rau, dấu cửa: nhà kín `nha-o` = hộp cửa bức bàn gian giữa (`nhaOFront.doorway`, model co vừa khung), gian trong = nhóm cửa ra
  (`GIAN_TRONG_DOOR_NAME`); `tuVat.ts` tính chỗ gắn khu mỗi khung theo người chơi (nghe rồi tìm chỉ lấy từ khu có phần thấy
  được). Rà 7 cảnh: 菜 (Nhà của ta sân), 水 (Khởi Nguyên Trấn 3 ao, Thung Trúc 1 ao, Thành Cát 1 ao, Chợ Đêm 4 kênh), 鱼 (Nông
  trại), 茶 luống chè (Khởi Nguyên Trấn), 门 cửa nhà (sân + gian trong); cổng (门), nhà (家…), đồ bày đã neo hình thật từ V-152. Ao nhỏ (≤ 6 m) neo giữa mặt
  ao (mép gần thì bong bóng đè đầu nhân vật), kênh dài neo mặt nước ngay phía người chơi.
  Chọn: 菜 chỉ tính rau màu (cải, củ cải, bí, ngô); lúa, cúc, dưa hấu, trà không phải 菜; vừa gieo (ụ đất) chưa tính.
- Bong bóng (`ui/tuVatBong.ts`, `tuVat.css`): bỏ icon loa; chữ Hán 30 px chủ đạo, pinyin 12 px dưới; mới hiện / đổi từ → nảy
  0,55 s + viền sáng 1,4 s (giảm chuyển động: chỉ viền sáng); chấm vật xa → chấm tròn 12 px không loa (giữ — báo còn vật ở xa);
  hai bong bóng chiếu trùng (家 mái + 门 cửa cùng ghim mép trên) → vật nhỏ giữ chỗ, vật to dịch ngang. Thẻ từ (`ui/theTu.ts`)
  giữ nguyên pinyin to. Không sửa `zones/tuVat.ts`, `zones/tuVatView.ts`, `ui/soTuPanel.ts` (việc song song).
- Sổ luật: R-VAT-2 (neo theo khu, kiểu bong bóng, chấm tròn) — chưa chép online.
- Test: `web/src/scene/vatKhu.test.ts` (7 test): luống trống → không 菜; có cải → 菜 trên luống ≤ 0,3 m, luống gần hơn thắng;
  vừa gieo / cúc / lúa → không; 门 trên cửa nhà ta + cửa ra gian trong; 水 giữa ao trấn, kênh Chợ Đêm sát bờ phía người chơi;
  茶 trên đoạn chè gần nhất; 鱼 giữa ao cá; rà mọi map không còn từ khu thiếu `khu` / cửa thiếu khoá. Đỏ trước (6/6 hỏng —
  chưa có neo khu), xanh sau. `vatNeo.test.ts` sửa phần rà (khu kiểm đã đăng ký phần). `npx vitest run src/scene src/zones
  src/tuVat.test.ts` 117 file đạt; tsc, `npm run build` đạt.
- Kiểm: Chrome headless bản build — `design/screens/BongTu-vuon-trong.png` (luống trống, không 菜),
  `BongTu-vuon-rau.png` (菜 trên luống có cải), `BongTu-cua.png` (门 trên cửa, 家 dịch ngang), `BongTu-ao.png` (水 giữa ao trấn),
  `BongTu-ao-ca.png` (鱼 giữa ao cá).
- Thử máy: Nhà của ta, luống trống → đi trên lối giữa không có 菜; gieo cải, chờ lên mầm → 菜 trên luống đó; đứng trước cửa → 门
  trên cánh cửa; chạm bong bóng → nghe + thẻ từ; bong bóng mới hiện nảy nhẹ.

**Lịch sử**
- 2026-11-21: ghi (tái phát dạng khác của lỗi bong bóng lệch).
- 2026-11-21: sửa (V-162) — neo theo phần tử thấy được của khu, bỏ loa, chữ Hán to; chờ thử máy.

### L-26 · Thẻ cá / gà / bò đang đói ghi "Đói" hai dòng

- Trạng thái: chờ thử máy · Mức độ: nhỏ (thừa chữ, không sai nghĩa) · Phần: nông trại — thẻ con (`ui/theCon.ts`, `zones/thungThucAn.ts`) · Quy tắc: R-NONG-9, R-NONG-15
- Báo: 2026-11-21 — thẻ cá đói hiện "Đói — ngừng lớn" + "Đói — đổ Thức ăn cá vào thùng"
- Các bước: 1. Nông trại, thùng hết Thức ăn cá, cá hết no 2. Mở bảng ao, chạm một con.
- Mong đợi / thực tế: một dòng tình trạng "Đói — đổ Thức ăn cá vào thùng", vạch tiến độ giữ / hai dòng "Đói".
- Bằng chứng: người dùng mô tả (V-155).

**Sửa**
- Nguyên nhân: `fishCard` / `animalCard` đói thì dòng thời gian thành "Đói — ngừng lớn" / "Đói — ngừng ra trứng|sữa", cạnh dòng No / Đói.
- Code: đói → `growText` rỗng, `TheCon` ẩn dòng thời gian rỗng (cá, gà, bò cùng thẻ). Sổ luật NONG R-NONG-9, R-NONG-15 sửa theo.
- Test: `zones/aoCa.test.ts`, `zones/thungThucAn.test.ts` (đỏ trước, xanh sau).
- Thử máy: thùng hết món → chạm cá / gà đói → chỉ một dòng "Đói — đổ … vào thùng" + vạch.

### L-27 · Nút Kho (nông trại) / Trang trí (sân nhà) đè nút Tĩnh toạ ở màn ngang thấp

- Trạng thái: chờ thử máy · Mức độ: khó chịu (bấm nhầm nút) · Phần: HUD cột nút phải (`ui/cuaHang.css`, `decor.css`, `toolbarMay.css`) · Quy tắc: chưa có
- Báo: 2026-11-21 — Kho / Trang trí đè Tĩnh toạ ở 844×390, 915×412
- Các bước: 1. Màn ngang thấp, bản máy tính (chuột) 2. Vào Nông trại hoặc Nhà của ta.
- Mong đợi / thực tế: các nút không chồng / Kho, Trang trí nằm lên Tĩnh toạ.
- Bằng chứng: `design/screens/SuaNho-kho-ngang-truoc.png`, `SuaNho-trang-tri-ngang-truoc.png`.

**Sửa**
- Nguyên nhân: bản máy tính, ngang ≤ 430 px, không có Đọc sách: Trang trí / Kho hạ xuống đáy + 119 px — trùng chỗ Tĩnh toạ (đáy + 116 … 188).
  Bản cảm ứng không dính (Trang trí / Kho đã ở cột trái Tĩnh toạ).
- Code: `cuaHang.css` — trường hợp đó Trang trí / Kho sang trái Tĩnh toạ, cùng hàng (như bản cảm ứng); Cửa hàng giữ trên Tĩnh toạ.
- Test: chưa khoá được bằng test (CSS) — ảnh trước / sau `design/screens/SuaNho-kho-ngang-*.png`, `SuaNho-trang-tri-ngang-*.png`;
  đã chụp thêm dọc 390×844, 1280×720, cảm ứng 844×390 / 915×412 — không chồng.
- Thử máy: máy tính, cửa sổ ngang thấp → Nông trại / Nhà của ta → Kho / Trang trí nằm trái Tĩnh toạ, không chồng.

### L-28 · Thẻ từ ở màn dọc hơi to, đè cột nút phải

- Trạng thái: chờ thử máy · Mức độ: khó chịu (che Trang trí / Trò chuyện / Tĩnh toạ) · Phần: học từ vật — thẻ từ (`ui/tuVat.css`) · Quy tắc: R-VAT-3
- Báo: 2026-11-21 — thẻ từ màn dọc đè cột nút phải
- Các bước: 1. Màn dọc 390×844 2. Chạm bong bóng từ (vd. 菜 ở Nhà của ta).
- Mong đợi / thực tế: thẻ nằm trong khoảng trống bên trái cột nút / thẻ 300 px giữa màn trùm lên cột nút.
- Bằng chứng: `design/screens/SuaNho-the-tu-doc-truoc.png`.

**Sửa**
- Nguyên nhân: màn dọc thẻ rộng cố định 300 px canh giữa màn — 390 px thì mép phải thẻ vào cột nút (≈ 86 px).
- Code: `tuVat.css` dọc — thẻ canh giữa khoảng từ lề trái tới trước cột nút (chừa 100 px), rộng ≤ 300 px (màn hẹp co lại), hình 60,
  pinyin 34, nút nghe 48.
- Test: chưa khoá được bằng test (CSS) — ảnh `SuaNho-the-tu-doc-*.png`; đã chụp 360×740, 768×1024.
- Thử máy: điện thoại dọc → chạm bong bóng từ → thẻ không che nút bên phải.

### L-29 · Gợi ý "‹ Chạm để mở bản đồ" đè cuộn "nghe rồi tìm"

- Trạng thái: chờ thử máy · Mức độ: nhỏ (gợi ý chỉ hiện 2 lần đầu, 4 s) · Phần: bản đồ nhỏ + cuộn nghe rồi tìm (`ui/tuVat.css`) · Quy tắc: R-BANDO-1, R-VAT-5
- Báo: 2026-11-21 — gợi ý bản đồ đè cuộn nghe rồi tìm
- Các bước: 1. Màn ngang 2. Nhận lượt "nghe rồi tìm" của Mặc Ông, vào cảnh lúc gợi ý bản đồ còn hiện.
- Mong đợi / thực tế: không chồng / viên gợi ý nằm đè dòng thứ hai của cuộn.
- Bằng chứng: `design/screens/SuaNho-cuon-tim-ngang-truoc.png`.

**Sửa**
- Nguyên nhân: màn ngang cuộn đặt ngay phải bản đồ nhỏ — đúng chỗ viên gợi ý (giữa cạnh phải bản đồ). Màn dọc cuộn dưới bản đồ, không dính.
- Code: `tuVat.css` — cuộn đang hiện thì ẩn gợi ý (`body:has(#cuonTim:not([hidden])) .mm-hint`).
- Test: chưa khoá được bằng test (CSS) — ảnh `SuaNho-cuon-tim-ngang-*.png`.
- Thử máy: xoá dữ liệu trang (gợi ý hiện lại), có lượt nghe rồi tìm → vào cảnh ngang → chỉ thấy cuộn.

### L-30 · Thuyền neo ở Chợ Đêm gần như chìm dưới mặt kênh

- Trạng thái: chờ thử máy · Mức độ: khó chịu (thuyền mang từ 船 gần như không thấy) · Phần: cảnh Giang Nam — thuyền (`scene/fauna.ts`) · Quy tắc: R-VA-1
- Báo: 2026-11-21 — thuyền neo ở Chợ Đêm chìm dưới mặt kênh
- Các bước: 1. Vào Chợ Đêm (`giang-nam`) 2. Nhìn thuyền neo cạnh bến.
- Mong đợi / thực tế: thân thuyền nổi, mạn lộ rõ / chỉ thấy đỉnh mui ngang mặt nước.
- Bằng chứng: `design/screens/SuaNho-thuyen-ngang-truoc.png`.

**Sửa**
- Nguyên nhân: thuyền đặt ở "đất tại chỗ − sunk + 0,06"; lòng kênh có kè đã là bục thấp (đất tại chỗ = bờ − 1 m) nên thuyền `sunk: 1`
  chìm hai lần (đỉnh mui ≈ mặt nước). Thuyền chạy (không `sunk`) thì đúng mặt nước nhưng mạn thấp.
- Code: `scene/water.ts` `waterSurfaceAt` (mặt nước của ao / kênh chứa điểm, đúng như `addWater`); `fauna.ts` — thuyền trong mặt
  nước khai báo đặt ở mặt nước + 0,08 m (đáy ≈ 0,2 m dưới nước, mạn ≈ 0,47 m trên); ngoài mặt nước khai báo giữ cách cũ. Bong bóng 船
  neo hộp bao thuyền (động) nên theo.
- Test: `web/src/scene/fauna.test.ts` — `'(L-30): <cảnh> — thuyền nổi…'` cho 6 cảnh có thuyền (đỏ ở giang-nam trước khi sửa).
- Thử máy: Chợ Đêm → thuyền neo cạnh bến nổi, thấy thân gỗ, bong bóng 船 trên mui.

### L-?1 · Bong bóng từ (học từ vật) gắn lệch khỏi vật mang nghĩa

- Trạng thái: chờ thử máy · Mức độ: khó chịu (bé chạm / nghe từ mà không biết từ thuộc vật nào — sai nghĩa) · Phần: học từ vật (`web/src/scene/vatTu.ts`, `web/src/tuVatView.ts`, `ui/tuVatBong.ts`) · Quy tắc: R-VAT-2
- Báo: 2026-11-21 — "vị trí bạn gắn đang không đúng vị trí của vật mang nghĩa có nghĩa đang bị lệch"
- Các bước: 1. Vào một map có từ (Nhà của ta / Nông trại / Khởi Nguyên Trấn …) 2. Đi tới gần vật có từ.
- Mong đợi / thực tế: bong bóng nổi ngay trên đúng vật (cá trên ao, 门 trên cửa …) / bong bóng lệch sang chỗ khác.
- Bằng chứng: chưa có (nghi: neo lấy toạ độ spec gốc, không theo model xoay / dời — V-150 vừa xoay chuồng, dời ao).

**Sửa**
- Nguyên nhân: chỗ gắn từ (`scene/vatTu.ts`) lấy **tâm khu trong đặc tả** + **độ cao cố định theo loại** (bảng `LIFT`), không
  nhìn hình thật. Lệch rõ nhất ở Nông trại: 鸡蛋 gắn giữa sân gà trong khi ổ trứng của model chuồng gà (xoay 270°) cách đó
  2,1 m; 牛奶 gắn giữa chuồng bò trong khi ghế + bình sữa của model (xoay 270°) nằm ở mép nam, cách 3,1 m. Đồ bày đặt trên bục /
  sàn (`y` riêng) hay hình lệch gốc thì bong bóng thấp / cao sai (kệ sách trên bục 1,5 m: lệch 1,8 m); nhà cao (Phẩm Minh Các
  12 m, Tàng Thư Các 15 m) bong bóng ở lưng chừng mặt tiền; đồ trang trí chỉ lấy điểm đặt, không theo hình / hướng xoay.
  Chiếu 3D→2D (DPR, safe area) không sai — `left/top` theo px CSS của cửa sổ, canvas phủ kín.
- Code: `web/src/scene/vatNeo.ts` (mới) — sổ dấu vật mang từ: nơi dựng đánh dấu đúng vật theo khoá chỗ gắn (`vatKey` thêm
  vào `vatTu.ts`), neo = tâm hộp bao thế giới (đã tính xoay / dời / co của model và nhóm cha), bong bóng trên đỉnh + 0,3 m;
  hộp chụp trước khi gộp khối, model nạp sau / thuyền động tính lại. Đánh dấu ở `world.ts` (nhà: phần nhà thêm vào cảnh; nhà
  kín có model: khung model; cổng khối + cổng model), `props.ts` (đồ bày), `fauna.ts` (thuyền neo — đặt chỗ ngay khi dựng),
  `nongTrai.ts` (ổ trứng; bình sữa: lưới con trong nhóm chuồng xoay, model: ghế + bình). `decorLayer.ts` `boxOf` — hộp món
  trang trí theo chỗ + hướng xoay. `tuVat.ts` dùng neo, tính lại mỗi 0,5 s (dời / xoay món, model nạp xong). `ui/tuVatBong.ts`:
  vật cao vượt mép trên màn → mũi bong bóng ghim sát mép trên (màn dọc: dưới bản đồ nhỏ), vẫn thẳng trên vật. Ao, nước, luống
  chè, vườn rau, cửa vào nhà giữ chỗ đặc tả (tâm đã đúng vật). Sổ luật: R-VAT-2 thêm "ngay trên đỉnh đúng vật mang nghĩa".
- Test: `web/src/scene/vatNeo.test.ts` — `'R-VAT-2 (L-?1): …'` (5 test): vật con trong nhóm xoay 90° / 270° (cả sau khi gộp
  khối) neo = tâm hộp thế giới ≤ 0,3 m, đỉnh + khoảng nhỏ; kệ sách trên bục xoay 90°; Nông trại 鸡蛋 trên ổ, 牛奶 trên bình sữa;
  mọi cảnh (10 map) chỗ gắn có vật dựng đều có neo. Trước khi sửa đỏ đúng hiện tượng (ổ trứng lệch 2,09 m, kệ sách lệch
  1,8 m), sau xanh. `npx vitest run src/scene src/zones src/tuVat.test.ts`: 115 file, 982 test đạt; tsc, `npm run build` đạt.
- Kiểm: chụp Chrome headless bản build (`?vung=…&dung=x,z`) mỗi map một tấm — `design/screens/HocTuVat-neo-<map>.png`
  (khoi-nguyen-tran 书 · nha-ta-san 家 + 门 · nha-ta-trong 书 trên kệ sách + 字 trên tranh chữ đặt thử · nong-trai 牛奶 trên
  ghế + bình · cho-dem 猫 trên mèo · thung-truc 家 · thanh-cat 水): bong bóng nằm trên đúng vật. Ghi nhận thêm (không sửa
  ở đây): thuyền neo Chợ Đêm chìm gần hết dưới mặt kênh (đỉnh thuyền ≈ mặt nước) — bong bóng 船 sát mặt nước.
- Thử máy: 1. `cd web && npm run dev` (hoặc app) 2. Nông trại: đứng nam chuồng bò → "niúnǎi" nằm trên ghế đẩu + bình sữa;
  cạnh sân gà → "jīdàn" trên ổ trứng (cùng chỗ nhãn "Chưa có trứng") 3. Khởi Nguyên Trấn: lại gần Tàng Thư Các / Phẩm Minh Các
  → bong bóng thẳng trên lầu, không bay khỏi màn 4. Nhà của ta gian trong: đặt Kệ sách / Tranh chữ, dời / xoay → bong bóng
  theo món (≤ 0,5 s). Còn lệch: gửi ảnh chụp màn + tên map + vật.

**Lịch sử**
- 2026-11-21: ghi.
- 2026-11-21: sửa (V-20261121-152) — neo theo hộp bao thế giới của vật, test `vatNeo.test.ts`; chờ thử máy.

### L-25 · Lúc vào game / đổi map hiện HTML trần (chữ "kéo để đi", "Nhảy Space", nút trống, núi xám) rồi mới load

- Trạng thái: chờ thử máy · Mức độ: khó chịu (lộ giao diện vỡ mỗi lần vào / đổi cảnh, trông như lỗi) · Phần: HUD / `web/index.html`, `style.css`, màn tải (R-MAN-2) · Quy tắc: R-MAN-2
- Báo: 2026-11-17 — "bây giờ cứ lúc vào game hoặc sang map khác thì màn hình lại bị như này xong rồi mới load"
- Các bước: 1. Mở game (trình duyệt) 2. Hoặc đổi sang map khác
- Mong đợi / thực tế: màn tải che kín ngay từ khung hình đầu / thấy chữ HUD không kiểu ("kéo để đi", "Tuấn Anh", "Nhảy Space", "Chào F", "Tĩnh toạ C"), nút trống và hình núi xám chưa có CSS trong chốc lát rồi mới vào màn tải
- Bằng chứng: ảnh người dùng (trình duyệt máy tính); bản dev hay build: chưa rõ

**Sửa**
- Nguyên nhân: toàn bộ kiểu dáng (`style.css`, kể cả kiểu của màn tải) do `main.ts` nạp. Khi chạy `npm run dev`, Vite
  không có thẻ `<link>` mà chèn CSS bằng JavaScript — chỉ sau khi trình duyệt tải xong cả cây module (three.js + hàng trăm
  file), mất 0,3–2 giây. Trong lúc đó trình duyệt vẽ HTML trần: chữ HUD không kiểu, nút trống, SVG núi của màn tải phình to
  theo bề ngang. Đổi map = tải lại trang (`location.replace`) nên lần nào cũng bị. Bản build (`npm run build`, app Flutter /
  WebView) có `<link>` CSS trong `<head>` chặn vẽ nên không lộ (chụp headless: khung đầu đã là màn tải) — lỗi người dùng
  thấy là ở bản dev.
- Code: `web/index.html` — khối `<style>` nội tuyến đầu `<head>`, chỉ áp khi `html` chưa có lớp `css-san`: nền sương
  `#e9eeec`, màn tải `position:fixed` phủ kín, núi SVG bám đáy cao cố định (300 px; màn thấp 170 px + đổi SVG ngang),
  mọi phần HUD khác `visibility:hidden`; khi cưỡi hạc (`html.hac`) thì màn mây phủ kín (đêm: chàm), chữ ẩn, màn tải
  tắt. `web/src/main.ts` — gắn `css-san` ngay sau khối import (lúc đó `style.css` đã vào) → khối tạm thôi áp, `style.css`
  lo hết như cũ. Không đổi giao diện, không nạp gì từ mạng.
- Test: `web/indexHtml.test.ts` — `'R-MAN-2 (L-25): …'` (4 test: khối CSS nội tuyến đứng trước script / link; màn tải
  phủ kín nền sương, SVG cao cố định; HUD ẩn, màn mây khi hạc; `main.ts` gắn `css-san`) — đỏ trước khi sửa, xanh sau.
  Kiểm tĩnh trên file; hành vi vẽ kiểm thêm bằng chụp Chrome headless (dưới).
- Kiểm: chụp Chrome headless mỗi ~30 ms từ lúc mở trang / đổi map (`?vung=giang-nam`) / tới bằng hạc (`&den=hac`), dò
  DOM xem có phần HUD nào hiện mà chưa có lớp che kín. Trước: dev lộ HTML trần ~0,3–0,5 s mỗi lần (mở, đổi map, hạc);
  build không lộ. Sau: dev và build đều 0 khung lộ — khung đầu là màn tải (hạc: màn mây), cảnh + HUD hiện bình thường sau
  khi tải xong.
- Thử máy: 1. `cd web && npm run dev`, mở trình duyệt máy tính, tải lại trang (Ctrl+Shift+R) vài lần → từ đầu chỉ thấy
  nền sương + núi mờ của màn tải, không còn chữ "kéo để đi" / "Nhảy Space" trần. 2. Đổi map bằng cổng đi bộ và bằng bản
  đồ (cưỡi hạc) → chỉ thấy màn tải / màn mây. 3. App (Android / Flutter web) sau `npm run build`: mở app, đổi map → như
  trên. Còn lỗi → gửi ảnh / quay màn + cho biết bản dev hay app.
- Commit: (nhánh `viec/l25-fouc`)

**Lịch sử**
- 2026-11-17: ghi, giao sửa.
- 2026-11-17: sửa (CSS che tạm nội tuyến trong `index.html`), chờ thử máy.

### L-24 · Cầm Nương mắt lé: hai con ngươi hướng vào trong, khác mắt các nhân vật khác

- Trạng thái: chờ thử máy · Mức độ: nhỏ (ngoại hình NPC) · Phần: model `design/models/cam-nu.glb` (texture Tripo) · Quy tắc: R-NPC-9
- Báo: 2026-11-16 — "mắt của nhân vật này đang rất sầu không linh hoạt … 2 con ngươi đang hướng vào trong nhìn rất xấu và không giống mắt các nhân vật còn lại"
- Các bước: 1. Tới bàn đàn Cầm Nương. 2. Nhìn cận mặt.
- Mong đợi / thực tế: tròng đen nằm giữa mắt như các nhân vật khác / hai tròng đen lệch vào phía mũi (lé).
- Bằng chứng: ảnh người dùng gửi trong chat (cận Cầm Nương gảy đàn).

**Sửa**
- Hướng: sửa texture — dò vùng mắt (`matDo`), dời tròng đen ra giữa, vá lòng trắng; không tạo lại model (0 coin). Không đẹp → hỏi người dùng tạo lại bằng Tripo.
- Nguyên nhân: texture Tripo vẽ tròng đen sát khoé trong (lòng trắng chỉ còn phía ngoài) — lỗi ảnh nướng, không phải lưới / mí.
- Cách: dựng ảnh mặt trước từ model, dò mắt (`matDo`), tách lòng trắng / tròng, dời tròng + đốm sáng về phía giữa ổ (≈ 5–6 texel), vá lòng trắng
  (nội suy từ lòng trắng quanh đó), ghi chênh lệch về texel qua UV. Chỉ đổi texture; lưới / UV / xương / meshopt / unlit y nguyên (9 741 đỉnh).
  Bản glb này làm ở phiên VS Code — script của phiên đó **không được lưu** vào nhánh. Phiên cloud (2026-11-16) soát lại: so texture gốc (main) / sau
  phóng ×4 và Canvas 3D chính diện + chéo ¾ → mắt nhìn thẳng tự nhiên, không vết vá → **giữ**.
- Đo: `npm run model:mat-sua -- cam-nu` (`web/scripts/model-mat-sua.mjs`, mặc định chỉ đo, ảnh mặt 640 px): lòng trắng hai bên tròng trước
  29 % | 0 % và 0 % | 31 % (lệch tâm ±15–16 % bề ngang ổ) → sau 22 % | 2 % và 5 % | 24 % (±9–10 %). Chế độ `--sua` của script này là thử nghiệm,
  **chưa đạt** (để lại vệt chấm viền tròng cũ, cạnh tròng phía mũi bị bằng) — không dùng cho glb này. Nếu người dùng muốn tròng giữa hẳn hơn
  (còn lệch ~9 %) mà sửa texture không đẹp được → tạo lại Cầm Nương bằng Tripo (vẽ ảnh mặt chính diện tròng giữa mắt).
  `model:mat -- cam-nu` chạy lại (mat.json khớp 9 741 đỉnh). Thiết kế 2026-11-16.24.
- Ảnh: `design/screens/Loi-L24-cam-nu-mat.png` (trước | sau: chính diện, chéo ¾, gảy đàn, so Thủ thư).
- Thử máy: `cd web && npm run build` → app → tới bục đàn Quảng Trường, đứng trước mặt Cầm Nương nhìn cận (xoay camera chính diện + chéo): hai tròng đen
  nằm giữa mắt, lòng trắng thấy cả hai bên, không vết vá / viền xám; lúc gảy đàn mắt lim dim + chớp vẫn khép đúng mắt. Còn lỗi → chụp cận mặt.

**Lịch sử**
- 2026-11-16: ghi.
- 2026-11-16: sửa texture bằng script (dời tròng về giữa), chờ thử máy.
- 2026-11-16 (cloud): soát bản WIP — đạt (Canvas 3D chính diện + chéo ¾), giữ glb; thêm `model:mat-sua` (đo lệch tròng); chờ thử máy.

### L-23 · Hai tay nhân vật chính lúc đứng ép sát thân, trông xấu

- Trạng thái: chờ thử máy · Mức độ: nhỏ (ngoại hình, không chặn dùng) · Phần: nhân vật (`player/dongTac.ts`, `mixamoCharacter.ts`) · Quy tắc: R-DIEU-8 (dáng đứng)
- Báo: 2026-11-16 — "2 tay nhân vật đang bám thân quá sát xấu"
- Các bước: 1. Mở app, đứng yên. 2. Nhìn nhân vật từ sau lưng.
- Mong đợi / thực tế: tay buông xuôi nhưng dạng khỏi thân ~15°, khuỷu hơi cong, có khe hở giữa tay và áo / hai tay dính sát hai bên thân.
- Bằng chứng: `design/screens/Loi-L23-tay-sat-than.png`.

**Sửa**
- Cách (người dùng chọn 2026-11-16): dạng ~15°, ảnh trước / sau duyệt rồi gộp.
- Nguyên nhân: `tinhFor` (`mixamoCharacter.ts`) cho người chơi `haTay` = góc chữ A đo từ xương − `ARM_DOWN_GAP` 0,06 rad → tay
  đứng chỉ lệch phương thẳng đứng ~3,4°, áp vào áo.
- Hành vi đúng: R-DIEU-8 không nói dáng tay → không sửa sổ quy tắc.
- Sửa: thêm trường tuỳ chọn `dangTay` vào `Tinh` (`dongTac.ts`) — chỉ cộng vào dáng đứng / thở / đi (góc `z` vai), không đổi
  `haTay`. Người chơi `dangTay` = 15° − 0,06 → cánh tay dạng 15° khỏi phương thẳng đứng; khuỷu cong sẵn `khuyuCong` 0,28 của
  `hoat-bat` giữ (đi / chạy L-20 vẫn duỗi thẳng, vung từ vai; `sway` dạng thêm theo bước). `haTay` — mốc của dáng riêng (`cal`
  của `tronDang7`: chào, biểu cảm, vươn vai, gõ mõ…), ngồi, nhảy — giữ nguyên nên các dáng đó không đổi. NPC không có
  `dangTay` (= 0) → thủ thư, Tiểu Mặc… không đổi (NPC dùng `TINH` riêng, không chung dáng đứng người chơi). Thanh trượt phòng
  thử `?dang=dong-tac` bỏ qua `dangTay`.
- Test: `web/src/player/mixamoCharacter.test.ts` — `'R-DIEU-8 (L-23): đứng / thở — hai tay dạng khỏi thân ~15°, khuỷu hơi cong'`
  (3 pha thở, 12°–18°, khuỷu < −0,15 rad), `'R-DIEU-5 (L-23): đi / chạy — tay vẫn dạng ít nhất như lúc đứng'`,
  `'R-BIEU-2 (L-23): dáng riêng (chắp tay) giữ đúng đích cũ'`. Trước sửa: 2 test đầu đỏ (dạng 2,5°–3,6°).
- Code: `web/src/player/dongTac.ts`, `mixamoCharacter.ts`, `dongTacPreview.ts` (kiểu thanh trượt).
- Ảnh: `design/screens/Loi-L23-truoc-sau.png` (Canvas 3D, sau lưng · trước mặt · chéo ¾ · đang đi · đang chạy; hàng trên
  trước, dưới sau). Đã soát thêm chào, ngồi ôn, nhảy, vươn vai — không hỏng; nách không phồng / méo ở 15° (L-19).
- Thử máy: 1. App (bản build mới) → đứng yên, xoay camera ra sau lưng / trước mặt: hai tay buông chếch ra, có khe giữa tay
  và áo, khuỷu hơi cong. 2. Đi / chạy: tay vung từ vai, không xuyên áo. 3. Chắp tay / biểu cảm / Tĩnh toạ như cũ. Còn lỗi →
  chụp màn (sau lưng, trước mặt).
- Commit: nhánh `viec/tay-dang`.

**Lịch sử**
- 2026-11-16: ghi.
- 2026-11-16: sửa — tay đứng dạng 15° (`dangTay`), chờ thử máy.

### L-22 · Hạc cưỡi (model Tripo) nằm phục khi đáp — phải đứng trên hai chân rồi mới bay

- Trạng thái: chờ thử máy · Mức độ: khó chịu (hoạt cảnh truyền tống trông sai dáng, không chặn dùng) · Phần: cưỡi hạc (`scene/hac.ts`, `scene/hacModel.ts`, `cuoiHac.ts`) · Quy tắc: R-HANH-5
- Báo: 2026-11-16 — "tôi muốn lúc hạc đến phải giống như ban đầu nghĩa là đứng rồi mới bay"
- Các bước: 1. Mở bản đồ truyền tống, chọn nơi đến. 2. Xem hạc sà xuống trước mặt. 3. Tới nơi, xem hạc hạ cánh thả nhân vật.
- Mong đợi / thực tế: hạc đáp xuống **đứng trên hai chân** (thân nâng, cổ ngẩng, cánh xếp), nhân vật nhảy lên / xuống, rồi hạc nhún chân bật lên bay (chân thu ra sau) / model Tripo tư thế bay, chân duỗi ra sau → lúc đáp chỉ gập cánh, bụng sát đất như "nằm phục".
- Bằng chứng: `design/screens/Hac-model-dat.png` (hàng "Đứng đáp", cột phải).

**Sửa**
- Nguyên nhân: model không có dáng đứng; `hacModel.ts` chỉ tự tách 5 xương (gốc, vai, đầu cánh), không có xương chân → `fold` chỉ gập cánh.
- Cách (người dùng chọn 2026-11-16): code tự tách hai chân như cánh, bẻ chân thẳng đứng khi đáp, nâng thân; cất cánh nhún + thu chân. 0 coin.
- Đo `hac.glb` (sau chuẩn hoá, chưa nhân scale 1,25): hông y 0,29 z −1,19 · gối z −1,74 · cổ chân y 0,10 z −2,23 · ngón z −2,57 · |x| chân 0,14 · bán kính ống chân 0,095 / bàn chân 0,073 · gốc cổ y 0,72 z 0,97 · khớp đầu y 0,83 z 1,44 → đứng: chỗ ngồi y 1,34 → 2,08 (≈ 2,6 m trên đất sau scale), thân ngẩng 0,38 rad, chân khuỵu.
- Hành vi đúng: R-HANH-5 không đổi chữ, mốc `CRANE_TIMING` giữ nguyên → không sửa sổ quy tắc.
- Test: `web/src/scene/hacChan.test.ts` — `'R-HANH-5 (L-22): hạc model đáp xuống đứng trên hai chân — đo chân, dáng đứng'` (lưới giả chân duỗi sau `hacGia.ts`: tìm chân, trọng số + dải chuyển mềm ở hông, đứng chạm y = 0, chân gần thẳng đứng, nhún giữ bàn chân); `web/src/scene/hacModel.test.ts` — `'R-HANH-5 (L-22): hạc model đáp xuống đứng trên hai chân, không nằm phục'` (`Crane.stand` qua xương thật: dáng bay đặt dưới đất = nằm phục, đứng → bàn chân chạm đất, lưng nâng ≥ 0,6 m, chỗ ngồi theo lưng, stand = 0 về đúng dáng bay, bản khối không đổi); `web/src/cuoiHacChan.test.ts` (nhịp chân trong mốc R-HANH-5: chân thẳng trước khi chạm, nhún đỡ hết trước khi nhân vật lên xong, nhún → bật → thu chân xong trước khi mây phủ). Trước sửa: `Crane` không có `stand` / xương chân → test không chạy được (đỏ).
- Code: `web/src/scene/hacChan.ts` (mới — tìm chân bằng hình chiếu mặt bên + "mở" hình, trọng số chân, `standPose`), `hacCanh.ts` (9 xương, trọng số chân), `hacModel.ts` (xương hông + cổ chân), `hac.ts` (`stand`, `squat`, chỗ ngồi theo thân, `standLift`), `hacDuong.ts` (`arriveStand`, `absorbSquat`, `launchLegs`), `cuoiHac.ts` (khúc `cat` / `ha` / bay đi: chân duỗi xuống trước khi chạm, nhún đỡ, đứng khi nhảy lên / xuống, nhún → bật → thu chân; đường bay lên chờ hết nhịp nhún; camera nhìn theo chỗ ngồi cao hơn), `hacPreview.ts` (`&chan`, `&nhun`, `&cao`, `&goc=cheo`). Vẫn 1 SkinnedMesh, vật liệu như cũ. Ảnh `design/screens/Hac-dung.png`.
- Thử máy: 1. App (bản build mới) → Bản đồ truyền tống → chọn nơi đến: hạc sà xuống, chân duỗi xuống trước khi chạm, **đứng trên hai chân**, nhân vật nhảy lên lưng, hạc nhún rồi bật lên, chân thu ra sau. 2. Tới nơi: hạc hạ đứng, nhân vật nhảy xuống, hạc nhún bật bay đi. Còn lỗi → quay màn / chụp lúc hạc đứng (bên, sau) + log `chrome://inspect`.
- Commit: nhánh `viec/hac-dung`.

**Lịch sử**
- 2026-11-16: ghi, người dùng chọn "code bẻ chân".
- 2026-11-16: sửa (9 xương: thêm hông + cổ chân hai bên), chờ thử máy.
- 2026-11-16: người dùng xem `Hac-dung.png` → "chỉnh thêm": đứng chúi về trước, cổ vẫn vươn ngang, chỗ ngồi ~3,3 m cao quá. Chỉnh: 13 xương (thêm gối chim hai bên + gốc cổ + đầu — `hacCo.ts`, dáng `hacDang.ts`): thân ngẩng 0,38 rad, chân khuỵu gối gập ra sau (giải hai đoạn) đặt giữa bàn chân dưới chỗ ngồi, chỗ ngồi 2,08 (≈ 2,6 m sau scale 1,25); cổ ngẩng ~66°, đầu giữ mỏ hướng trước hơi chúc, nhúc nhích nhẹ lúc đứng; stand = 0 về đúng dáng bay. Test thêm: cổ ngẩng / về dáng bay, chỗ ngồi 2,2–2,6 m, gối nằm sau đường hông → cổ chân. Ảnh chụp lại `design/screens/Hac-dung.png` (thêm cận đầu cổ, cận hông).

### L-21 · Lưng nhân vật chính cong / vặn theo hai tay khi đi, chạy

- Trạng thái: chờ thử máy · Mức độ: khó chịu (thấy suốt khi di chuyển, nhìn từ sau lưng) · Phần: nhân vật (`player/dang7.ts` `tronDiCu` / `diCuDang`, `player/mixamoRig.ts` trọng số da) · Quy tắc: R-DIEU-5
- Báo: 2026-11-16 (thử máy sau L-20) — "ở dáng đi chạy và đi bộ có 1 chỗ tôi không ưng là lưng không thẳng mà bị cong theo hai tay đung đưa"; người dùng chọn: **lưng thẳng hoàn toàn** — bỏ vặn thân khi bước, chỉ tay + chân chuyển động, lưng thẳng đứng + sửa trọng số lưng bám tay
- Các bước: 1. App, nhân vật chính bản Tripo 2. Đi bộ / chạy, nhìn từ sau lưng
- Mong đợi / thực tế: lưng thẳng, đai ngang / lưng vặn chéo, đai lệch theo nhịp tay
- Bằng chứng: ảnh người dùng gửi trong chat (sau lưng, đai lệch chéo)
- Nghi nguyên nhân: (1) góc xoay hông `hipsY` của dáng đi cũ (autoRig: xoay cả người cứng) nay chia cho spine / chest / upperChest → lưng vặn cong; (2) đỉnh lưng sau vai bám xương tay (L-19 mới chuyển phần sườn dưới nách)

**Sửa**
- Nguyên nhân (ba phần cộng lại):
  1. Dáng: `tronDiCu` cộng `hipsY` của dáng đi cũ (±0,1 đi, ±0,18 chạy) vào xương `Hips` (Mixamo: cha của cả thân) và đầu quay ngược `headY` — thân vặn trái / phải theo nhịp tay, đầu vặn ngược lại. Không chia cho spine / chest / upperChest như nghi (chỉ `tronDang7` chia; đi / chạy không qua đó); `DongTac` (`tuDi`) để lại nghiêng ngang dồn trọng tâm (`sh`) ở hông / spine / chest tắt dần ~1 s sau khi bước.
  2. Da lưng bám tay (đo `design/models/nhan-vat.glb`, tư thế gốc; khớp `LeftArm` x 0,121 y 0,522 z −0,006, cỡ ống tay áo r = 0,045): mặt sau thân phía trong vai, dưới vai tới `Spine2` (y 0,48–0,52): tổng trọng số tay 25,2 (61 đỉnh, tới 0,79) → sau L-19 còn 11,3 (tới 0,61); vùng lưng sau trục tay > 1 r (y `Spine1` 0,40 → vai + r): sau L-19 còn 71 đỉnh, tổng 17,0, tới 0,84 (đỉnh nếp nách sau x ≈ ±0,11, z ≈ −0,055, cách trục tay chỉ 1,2–1,5 r nên L-19 — "xa trục tay > 1,6 r", "phía trong khớp vai" — chỉ chuyển một phần). Tay vung trước / sau kéo nếp lưng sau nách theo.
  3. Da đai bám chân (tìm thêm khi chụp: sau khi bỏ vặn dáng, đi bộ pha 6 đai vẫn lệch chéo): mặt lưng ngang đai (y 0,36–0,42, khớp háng y 0,247) bám `UpLeg` 0,11–0,32, ngay trên háng (0,30–0,36) tới 0,6 → đùi vung ±0,55 (chạy ±0,9) kéo một bên đai xuống / lùi, bên kia lên.
- Hành vi đúng: R-DIEU-5 không đổi chữ; người dùng chọn lưng thẳng hoàn toàn → không sửa sổ quy tắc.
- Code:
  - `web/src/player/dang7.ts` `tronDiCu` — không cộng `hipsY` / `headY` nữa (vẫn tính trong `diCuDang` cho nhánh `autoRig`, không đổi); khi bước duỗi y (vặn) và z (nghiêng ngang) của `hips · spine · chest · upperChest` theo trọng số `min(1, 2·move)·(1 − ngồi)`. Giữ: vung tay từ vai (L-20), chân, nhún, đổ người (`bob.rotation.x` — nghiêng cả thân cứng), cúi / ngửa x của lưng (dáng lưng, thở). Biểu cảm / làm vườn / chào / vươn vai trộn sau (khi đứng) không đổi; NPC không qua `tronDiCu`.
  - `web/src/player/mixamoRig.ts` `chuyenTrongSoNach` — thêm điều kiện lưng / bả vai: phía trong trục tay (so với điểm trục ngang tầm — tay buông chếch ra ngoài), sau trục tay 0,8 r → 1,2 r, cách trục > r (hết ở 1,2 r), thấp hơn khớp vai hay cao hơn tới một r; lấy max với điều kiện L-19. Mặt sau ống tay áo (cách trục ≤ r) và mặt sau đỉnh vai (cao hơn khớp > r) giữ. Đo lại: đỉnh đổi 434 → 495; vùng lưng sau trục tay: 71 đỉnh / tổng 17,0 / max 0,84 → 53 / 6,1 / 0,49 (còn lại là nếp nách sát ống tay áo, chuyển một phần cho khỏi rách).
  - `chuyenTrongSoEo` (mới) + gọi trong `suaNach` (như L-19: áp cho mọi model Tripo — cả NPC; dáng NPC không đổi): trọng số xương chân (`UpLeg / Leg / Foot / ToeBase`) của đỉnh cao hơn 30 % khoảng háng → `Spine1` chuyển dần sang `Spine`, hết ở 75 % (`nhan-vat.glb`: y 0,293 → 0,362; 770 đỉnh); vạt áo dưới giữ theo chân. Đo: mặt lưng y 0,36–0,42 bám chân 0,11–0,32 → 0; y 0,32–0,34 tb 0,34 → 0,17. Không đỉnh tay / ống tay áo nào bị đụng. Phần chuyển trọng số chung tách thành `chuyen()`.
- Test: `web/src/player/diCu.test.ts` — `'R-DIEU-5 (L-21): nhân vật chính đi bộ / chạy — hông, spine, chest, upperChest không vặn (y), không nghiêng ngang (z); đầu không quay ngược'` (đứng 20 s dồn trọng tâm rồi đi; đổ người bob vẫn > 0,04 / 0,2), `'R-DIEU-5 (L-21): trên xương thật — ngực (`Spine2`) chỉ cúi / ngửa…'` (xương giả chữ A, trục ngang Hips / Spine / Spine1 / Spine2 giữ nằm ngang); test L-18 đổi: hông y = 0 thay vì `hipsY` cũ. `web/src/player/mixamoRig.test.ts` — `'R-DIEU-5 (L-21): đỉnh lưng sau bả vai bám tay → chuyển sang Spine2, tổng 1; ống tay áo, mặt sau đỉnh vai giữ'`, `'R-DIEU-5 (L-21): đỉnh đai / lưng trên háng bám chân → chuyển sang Spine…'`. Đỏ trước khi sửa: hông y 0,042 (đi) / −0,064 (chạy), trọng số tay lưng 0,39 (> 0,2); test eo đỏ vì hàm chưa có. Toàn bộ `npm test` xanh (1187).
- Ảnh: `design/screens/Loi-L21-sau-lung.png` (sau lưng, trước / sau: đi bộ pha 2, 6, chạy pha 3, 5, vươn vai, vẫy tay) — sau sửa: đai ngang, lưng cân hai bên ở mọi pha, không rách; vươn vai / vẫy tay như trước (L-19 giữ). `design/screens/Loi-L21-ngang.png` (nhìn ngang: đi, chạy, ngồi ôn, nhảy) — đổ người khi chạy giữ, vạt áo khi ngồi / nhảy không kéo rách.
- Thử máy: `cd web && npm run build` → app → đi bộ (đẩy nửa cần) và chạy (đẩy hết) vài vòng, xoay camera ra sau lưng: đai ngang, lưng không vặn theo tay; nhìn ngang vẫn đổ người khi chạy, tay vung từ vai, chân thẳng. Đứng chờ vươn vai, vẫy tay, ngồi ôn, nhảy: thân / vạt áo không méo. Đi gần thủ thư / sư phụ / Tiểu Mặc (cùng sửa trọng số): vạt áo khi NPC đi không rách. Còn lỗi → chụp sau lưng lúc đi + quay màn 5 giây.

**Lịch sử**
- 2026-11-16: ghi, sửa ngay (người dùng chọn).

### L-20 · Dáng chạy / đi kỳ quặc: chân không thẳng, chỉ cẳng tay đung đưa (cánh tay trên đứng yên)

- Trạng thái: chờ thử máy · Mức độ: khó chịu (dáng di chuyển thấy suốt lúc chơi) · Phần: nhân vật (`player/dang7.ts` `tronDiCu`, `mixamoCharacter.ts`, `dongTac.ts` `CHAY`) · Quy tắc: R-DIEU-5
- Báo: 2026-11-16 (thử máy sau sửa L-18) — "dáng chạy rất kỳ quặc chân không được thẳng, tay đung đưa cũng kỳ quặc chỉ mình phần dưới gần bàn tay là đung đưa, còn phần trên thì không"; người dùng chọn: bỏ gối co + khuỷu gập, tay vung nguyên cánh từ vai, chân thẳng như dáng cũ — **cả đi bộ lẫn chạy**; các dáng khác (biểu cảm, làm vườn, chắp tay…) vẫn dùng khuỷu
- Các bước: 1. App, nhân vật chính bản Tripo (sau gộp L-18 `f57db3d`) 2. Chạy (đẩy hết cần) / đi bộ
- Mong đợi / thực tế: chân thẳng, cả cánh tay vung từ vai như dáng cũ / gối co (đi 0,75, chạy +0,8), khuỷu gập + trễ nhịp → chỉ cẳng tay lắc, cánh tay trên gần như đứng
- Bằng chứng: người dùng thử máy 2026-11-16

**Sửa**
- Nguyên nhân: nhánh Mixamo của nhân vật chính (L-18) cộng dáng đi cũ lên nền `DongTac` nhưng (1) `tronDiCu` thêm gối co theo nhịp (`DI_CU_GOI` 0,75 đi / +0,8 chạy) → chân không thẳng; (2) khuỷu vẫn lấy từ `DongTac` (`bent` = `khuyuCong` 0,28 khi đi, lên tới `CHAY.khuyu` 1,2 khi chạy — cờ `tuDi` chỉ tắt phần theo bước, không tắt khuỷu) → cánh tay trên có vung đúng ±0,34 / ±0,79 từ vai (đo bằng test: góc xương `LeftArm` đúng `diCuDang`), nhưng cẳng tay gập lệch hướng cánh tay trên nên mắt chỉ thấy bàn tay / cẳng tay lắc. Hàm `elbow` của `tronDang7` không dính vào đi / chạy.
- Hành vi đúng: R-DIEU-5 không đổi chữ; người dùng chọn chân thẳng + tay thẳng vung từ vai như dáng 7 khớp cũ → không sửa sổ quy tắc.
- Code: `web/src/player/dang7.ts` `tronDiCu` — bỏ `DI_CU_GOI`; khi bước, gối (`legL/legR`) và khuỷu (`foreL/foreR`, kể cả khuỷu chạy) duỗi về 0 theo trọng số `min(1, 2·move)·(1 − nhảy)·(1 − ngồi)` (đứng ↔ đi chuyển mượt; nhảy / ngồi giữ gối / khuỷu của dáng đó); vung tay vẫn đặt vào `armL/armR` (cánh tay trên). Biểu cảm, làm vườn, chắp tay, gõ mõ, gảy đàn trộn đè sau nên giữ khuỷu như cũ; NPC không đi qua `tronDiCu` (không đổi); nhánh `autoRig` không đổi.
- Test: `web/src/player/diCu.test.ts` — `'R-DIEU-5 (L-20): nhân vật chính đi bộ / chạy — chân thẳng (gối 0), cả cánh tay vung từ vai, cẳng tay đi theo (khuỷu 0)'` chạy `mixamoCharacter` + `mixamoRig` thật trên xương giả chữ A, đo hướng xương thế giới: đùi ∥ cẳng chân, cẳng tay ∥ cánh tay trên, góc ra trước của `LeftArm` (khung ngực) = tay đưa trước + vung tay dáng cũ từng khung, biên độ hai chiều. Đỏ trước khi sửa (gối 0,03…0,31 rad; khuỷu 0,21 đi / 0,89 chạy). Toàn bộ `npm test` xanh.
- Ảnh: `design/screens/Loi-L20-dang-di.png` (bản cũ Hunyuan autoRig · trước sửa · sau sửa; đi bộ pha 2/4/6, chạy pha 3/4/5, nhìn ngang) — sau sửa: chân thẳng, tay thẳng vung trước / sau từ vai (rõ nhất chạy pha 4), không xuyên thân.
- Thử máy: `cd web && npm run build` → app → đi bộ (đẩy nửa cần) và chạy (đẩy hết) vài vòng, nhìn ngang: chân thẳng, cả cánh tay vung từ vai; dừng lại → đứng / vươn vai / biểu cảm chuyển mượt, khuỷu biểu cảm vẫn gập. Còn lỗi → quay màn 5 giây khi đi + chạy.

**Lịch sử**
- 2026-11-16: ghi, sửa ngay (người dùng chọn). Liên quan L-18 (hai chỗ "tự chọn khác bản cũ" của L-18 bị bỏ).

### L-18 · Dáng đi nhân vật chính (bản Tripo) kém dáng đi cũ — trả về đúng dáng đi cũ

- Trạng thái: chờ thử máy · Mức độ: khó chịu (dáng đi thấy suốt lúc chơi) · Phần: nhân vật (`player/mixamoCharacter.ts`, `dongTac.ts`, `dang7.ts`) · Quy tắc: R-DIEU-5 (dáng đi / chạy), R-NPC-10
- Báo: 2026-11-16 — "tôi chưa hài lòng với dáng đi hiện nay của nhân vật tôi cảm giác ban đầu trước đó vẫn tốt hơn"; người dùng chọn: trả về đúng dáng đi cũ (nhịp, vung tay, nhún như trước khi đổi model), các dáng khác giữ nguyên
- Các bước: 1. Mở app (nhân vật chính bản Tripo, sau đợt 2 `b69fdbd`) 2. Đi bộ / chạy
- Mong đợi / thực tế: dáng đi như bản cũ (nhánh `autoRig` của `glbCharacter.ts`: nhịp `2,4·max(mps, 2,2)`, đùi 0,55 (+0,35 chạy), vung tay 0,34 (+0,45), nhún |sin|·0,05, đổ người 0,05 (+0,2)) / dáng `hoat-bat` của `dongTac` (nhanh, nhún nhiều, vung rộng)
- Bằng chứng: người dùng thử máy 2026-11-16

**Sửa**
- Nguyên nhân: đổi sang model Tripo (xương Mixamo, `b69fdbd`) thì nhân vật chính đi bằng `DongTac` bảng `hoat-bat` (`mixamoCharacter.ts`, `opts.player`): nhịp `3,1·mps` (đi bộ 9,9 rad/s thay vì 7,7), nhún `0,05·(|cos|−0,64)` + gối co 0,75, vung tay 0,42 kèm khuỷu trễ, xoay vai / hông, nghiêng khi rẽ — khác hẳn dáng 7 khớp cũ của nhánh `autoRig` (`glbCharacter.ts`).
- Hành vi đúng: R-DIEU-5 (đi / chạy theo tốc độ) không đổi chữ; người dùng chọn trả về đúng dáng cũ → không sửa sổ quy tắc.
- Code: dáng đi / chạy cũ rút thành hàm thuần ở `web/src/player/dang7.ts` — `diCuTien` (cường độ bước, hoà chạy, nhảy, pha `2,4·max(mps, 2,2)`), `diCuDang` (đùi 0,55 (+0,35), vung tay 0,34 (+0,45), tay dạng |sin|·0,07, nhún |sin|·(0,05 + 0,06), đổ người 0,05 (+0,2), hông 0,1 (+0,08), đầu −0,06 — số chép nguyên); nhánh `autoRig` của `glbCharacter.ts` gọi lại hai hàm này (không đổi hành vi). Nhánh Mixamo nhân vật chính: `DongTac.update(…, { tuDi: true })` (`dongTac.ts` — cờ mới tắt mọi phần theo bước, giữ đứng / thở / nhảy / ngồi / khuỷu) + `tronDiCu` cộng dáng cũ vào 18 khớp (đùi, gối co đúng nhịp `walkT` 0,75 (+0,8 chạy) vì xương mới có gối, bàn chân bù, vung tay, hông / cổ / đầu xoay, nhún) + `bob.rotation.x` = đổ người như cũ. NPC không đổi (không bật `tuDi`). Canvas 3D: `?pha=<n>&dung` giữ nguyên một khung đi (`&dang=chay` → chạy) để chụp so dáng (`designPreview.ts`).
- Test: `web/src/player/diCu.test.ts` — `'R-DIEU-5 (L-18): nhân vật chính đi bộ / chạy — đùi, vung tay, nhún, đổ người, xoay hông bằng dáng đi cũ'` (so từng khung với công thức cũ chép nguyên văn), `'R-DIEU-5 (L-18): nhịp bước như cũ…'` (đỏ trước khi sửa: 3 test), `'R-NPC-10 (L-18): NPC giữ dáng đi theo tính cách…'`, `'R-DIEU-8 (L-18): đứng yên…'`. Toàn bộ `npm test` xanh.
- Ảnh: `design/screens/Loi-L18-dang-di.png` (bản cũ Hunyuan · trước sửa · sau sửa, đi bộ + chạy cùng pha) — sau sửa đổ người, nhún, sải chân như bản cũ.
- Còn khác bản cũ (cố ý): gối co theo nhịp + khuỷu gập khi chạy (`CHAY.khuyu` của `dongTac`) vì xương Tripo có gối / khuỷu, model Hunyuan cũ không có — muốn bỏ thì báo.
- Thử máy: `cd web && npm run build` → app → đi bộ (đẩy nửa cần) và chạy (đẩy hết) vài vòng sân, nhìn ngang; so với cảm giác dáng đi trước khi đổi model. Còn lỗi → quay màn 5 giây khi đi + chạy.

**Lịch sử**
- 2026-11-16: ghi, sửa ngay (người dùng chọn).

### L-19 · Thân nhân vật chính phồng / méo khi vươn vai (đứng yên lâu)

- Trạng thái: chờ thử máy · Mức độ: khó chịu (méo hình rõ, lặp mỗi 16 giây khi đứng) · Phần: xương Mixamo (`player/mixamoRig.ts`, trọng số da model Tripo) · Quy tắc: R-DIEU-8
- Báo: 2026-11-16 — "khi nhân vật dang tay thì bị phồng thân hình rất xấu" (ảnh người dùng: nhìn sau lưng, hai tay giơ ngang, thân / nách phình ra); xảy ra khi **vươn vai khi đứng lâu**
- Các bước: 1. Đứng yên > 6 giây 2. Nhân vật vươn vai (hai tay giơ cao)
- Mong đợi / thực tế: tay giơ lên, thân giữ dáng / thân và nách phồng ra theo tay
- Bằng chứng: ảnh người dùng gửi trong chat (2026-11-16); nghi nguyên nhân: Tripo cho đỉnh thân / vai bám xương `LeftArm` / `RightArm` (trọng số da), tay giơ cao kéo theo thân

**Sửa**
- Tái hiện: Canvas 3D `?dang=vuon` chụp sau lưng + chính diện — sườn dưới nách phình theo tay như cánh dơi (ảnh trước ở `design/screens/Loi-L19-vuon-vai.png`).
- Nguyên nhân (đo trọng số `nhan-vat.glb` ở tư thế gốc): ~400 đỉnh thân phía trong khớp vai (x 0,04…0,12, khớp `LeftArm` x 0,121) dưới vai tới ngực / sườn bám `LeftArm` (trung bình 0,1–0,3), thêm 144 đỉnh sườn bám `LeftForeArm` / `LeftHand` (tới 0,47) — tay giơ thì kéo sườn theo. `thu-thu`, `su-phu`, `tieu-mac` cùng kiểu (do Tripo tự gắn xương). Chọn hướng (a) sửa trọng số lúc nạp (đúng nguyên nhân, chung mọi model Tripo, không làm lại file); không cần (b) giảm biên độ vươn vai.
- Code: `web/src/player/mixamoRig.ts` — `chuyenTrongSoNach` (thuần) + `suaNach` gọi trong `mixamoRig()` lúc nạp: đỉnh "thuộc thân" (phía trong khớp vai theo x · thấp hơn khớp vai · xa trục cánh tay hơn cỡ ống tay áo `r` = trung vị khoảng cách của đỉnh bám chính cánh tay; mỗi điều kiện chuyển mềm qua dải 0,5 r / 0,6 r) chuyển phần trọng số xương tay (cánh tay, cẳng tay, bàn tay, ngón) sang `Spine2`, chuẩn hoá tổng = 1. Ống tay áo, đỉnh vai (trên khớp) giữ nguyên.
- Test: `web/src/player/mixamoRig.test.ts` — `'R-DIEU-8 (L-19): đỉnh thân cạnh nách bám tay → chuyển sang Spine2, tổng 1; ống tay áo và đỉnh vai giữ nguyên'`, `'R-DIEU-8 (L-19): đỉnh ở dải chuyển … chỉ chuyển một phần, tổng vẫn 1'` (lưới giả). Hình dạng khi biến dạng chỉ khoá bằng ảnh chụp (cần GPU).
- Ảnh: `design/screens/Loi-L19-vuon-vai.png` (sau lưng / chính diện, trước / sau) — sườn dưới nách hết phình, thân thẳng xuống đai; vai trên khớp vẫn tròn theo tay (cơ vai, cố ý). `design/screens/Loi-L19-soat-dang-khac.png` — vẫy tay, nhảy, thủ thư, sư phụ vươn vai: không rách, thân gọn hơn.
- Thử máy: `cd web && npm run build` → app → đứng yên > 6 s chờ vươn vai, xoay camera ra sau lưng + chính diện; thử vẫy tay, Vui mừng (nhảy mừng); đi gần thủ thư / sư phụ xem dáng NPC. Còn phình → chụp màn lúc tay giơ cao.

**Lịch sử**
- 2026-11-16: ghi, sửa ngay (người dùng chọn).

### L-17 · Cỏ mọc trên sàn gỗ tầng 1 trong trà lâu Phẩm Minh Các

- Trạng thái: mới · Mức độ: nhỏ (lệch hình, không ảnh hưởng điều khiển) · Phần: cỏ hoa có gió (`scene/coHoa.ts`) ↔ vùng loại trừ trong nhà (`rooms`) · Quy tắc: chưa có
- Báo: 2026-11-16 — subagent đặt tiểu nhị (V-84) thấy khi chụp; người dùng chọn ghi lỗi — "Cỏ (búi cỏ / lá) mọc trên sàn gỗ tầng 1 bên trong trà lâu Phẩm Minh Các… Đúng phải là: trong nhà không có cỏ."
- Các bước: 1. Khởi Nguyên Trấn, vào trà lâu Phẩm Minh Các tầng 1 2. Đứng trước quầy trà nhìn vào trong
- Mong đợi / thực tế: sàn gỗ trong nhà không có cỏ / vài búi cỏ, lá mọc xuyên sàn gỗ
- Bằng chứng: `design/screens/Canh-tieu-nhi-noi-chuyen.png` (Canvas 3D, chụp headless); có từ trước việc đặt tiểu nhị

**Sửa**

**Lịch sử**
- 2026-11-16: ghi.

### L-15 · `viec.dart gop` thay cả chữ mẫu `L-?1`, `L-?2` ở đầu docs/loi.md bằng số thật

- Trạng thái: xong · Mức độ: nhỏ (công cụ; lần gộp sau cấp nhầm số, lệch đánh số) · Phần: `tool/viec.dart` (hàm cấp mã, dòng ~77) · Quy tắc: chưa có
- Báo: 2026-11-16 — phiên điều phối /task thấy khi gộp V-78
- Các bước: 1. Một nhánh việc sửa `docs/loi.md` (bất kỳ) 2. `dart tool/viec.dart gop`
- Mong đợi / thực tế: chỉ cấp số cho mã tạm trong mục lỗi mới / dòng hướng dẫn "ghi tạm `L-?1`, `L-?2`…" bị đổi thành "`L-14`, `L-15`…" (in "L-?1 → L-14, L-?2 → L-15" dù việc không có lỗi mới)
- Bằng chứng: commit dc62fb2 (đã trả dòng hướng dẫn về tay)

**Sửa**
- Nguyên nhân: `assignBugIds` gom **mọi** chuỗi `L-?n` trong cả nội dung các file nhánh đã đổi (kể cả dòng cũ của main
  như hướng dẫn đầu sổ, chú thích tool / skill) rồi thay hết → nhánh nào chạm `docs/loi.md` cũng "cấp" số cho chữ mẫu.
  Thêm nữa thứ tự xếp theo chữ (`L-?10` trước `L-?2`).
- Code: `tool/viec.dart` — chỉ cấp số cho mã có tiêu đề mục lỗi `### L-?n ·` nằm ở dòng nhánh thêm (`git diff -U0
  main...HEAD`); chỉ thay ở các dòng nhánh thêm / sửa; bỏ qua dòng chữ mẫu kiểu "ghi tạm `L-?1`" / "mã tạm `L-?1`" dù nhánh sửa dòng đó; không có
  mục lỗi mới → không cấp, không commit. Đánh số theo thứ tự số. Phần thuần tách thành hàm (`addedLineNumbers`,
  `tempIdsWithHeading`, `numberTempIds`, `replaceTempIds`).
- Test: `tool/` chưa có chỗ test → bài kiểm chạy tay (2026-11-16, 14/14 đạt): script Dart import `viec.dart`, kiểm các
  hàm thuần (hunk `-U0`, thứ tự số, CRLF, giữ dòng mẫu) + chạy thật `assignBugIds` trong repo git tạm: nhánh chỉ sửa sổ
  không có lỗi mới → 0 mã, hướng dẫn giữ nguyên; nhánh thêm `### L-?2`, `### L-?1` + tham chiếu ở file `.ts` và sửa
  dòng hướng dẫn → cấp L-15, L-16 ở tiêu đề + tham chiếu, dòng hướng dẫn và chú thích cũ giữ `L-?1`, commit
  `chore: cấp mã lỗi L-15, L-16`.
- Thử máy: không cần (công cụ); lần `viec.dart gop` tới của một nhánh không có lỗi mới phải in "không có mã tạm".

**Lịch sử**
- 2026-11-16: ghi.
- 2026-11-16: sửa (V-20261116-80), bài kiểm chạy tay đạt.

### L-14 · `tool/guard.dart` báo "tsc (web/) chưa cài node_modules" khi chạy trong worktree

- Trạng thái: xong · Mức độ: nhỏ (công cụ; chốt chặn báo đỏ sai trong mọi worktree) · Phần: `tool/guard.dart` · Quy tắc: chưa có
- Báo: 2026-11-16 — subagent V-78 và V-79 cùng gặp
- Các bước: 1. Trong `.claude/worktrees/<việc>` chạy `dart tool/viec.dart chuan-bi` 2. `dart tool/guard.dart`
- Mong đợi / thực tế: tsc chạy và qua (như `npx tsc --noEmit`) / guard tìm cứng `web/node_modules/typescript/bin/tsc`, gói lại nằm ở `.claude/worktrees/node_modules` → báo thiếu
- Hướng sửa: tìm `typescript` ngược lên các thư mục cha như Node (giống `npmDirs()` trong `web/vite.config.ts` của L-12)

**Sửa**
- Nguyên nhân: guard chỉ xét `web/node_modules/typescript/bin/tsc`; worktree không có `web/node_modules` (Node tự tìm
  ngược lên `.claude/worktrees/node_modules`, guard thì không).
- Code: `tool/guard.dart` — hàm `findUp(dir, rel)` tìm `node_modules/typescript/bin/tsc` từ `web/` ngược lên các thư
  mục cha, chạy `node <đường dẫn tuyệt đối>`.
- Test: `tool/` chưa có chỗ test → kiểm tay trong worktree `sua-cong-cu` (không có `web/node_modules`, 2026-11-16):
  thêm tạm `web/src/__l14.ts` có lỗi kiểu → guard in `error TS2322` (trước: "chưa cài node_modules"), thoát 1; bỏ file,
  chạm `web/src/main.ts` không lỗi → guard im, thoát 0.
- Thử máy: không cần (công cụ).

**Lịch sử**
- 2026-11-16: ghi từ báo cáo V-78 / V-79.
- 2026-11-16: sửa (V-20261116-80), kiểm tay đạt.

### L-13 · Bộ quét mặt trùng (zfight) coi InstancedMesh là khối đặc → che mất ~18 chỗ chớp thật ở trấn

- Trạng thái: xong (bộ quét; các chỗ chớp thật còn mở — xem Sửa) · Mức độ: nhỏ (công cụ kiểm; mặt chớp thật có thể lộ khi chơi) · Phần: `web/src/scene/zfightScan.ts`, cảnh trấn · Quy tắc: chưa có
- Báo: 2026-11-15 — subagent V-20261114-58 phát hiện khi chạy `ZFIGHT=1`
- Các bước: 1. `ZFIGHT=1 npm test` (quét đầy đủ tông môn) 2. Sửa bộ quét bỏ qua InstancedMesh khi lấy khung bao
- Mong đợi / thực tế: quét ra đúng các mặt trùng / `Box3.setFromObject` gộp khung bao mọi cây thành một khối phủ cả trấn → báo sai, che 18–19 chỗ thật
- Bằng chứng: các chỗ — khối 48×48 lục cạnh địa hình quanh (−2,5; −35,7); khung gỗ `#8a5a3c` trùng nan `#3a2418` quanh (−7,9; 30); mặt tròn có texture trùng địa hình quanh (9,7; −10,5)

**Sửa**
- Nguyên nhân: khối che (`solids`, để bỏ mặt bị khối khác che) lấy khung bao bằng `Box3.setFromObject` — với
  InstancedMesh hàm này dùng khung bao gộp mọi bản sao (vd. thân cây `cay_moi.ts` là InstancedMesh trụ) → một hộp
  phủ cả vùng cây, mặt chớp nào nằm trong hộp đó bị coi là "bị che"; với khối có vật con, khung bao gộp cả con.
- Code: `web/src/scene/zfightScan.ts` — khung bao lấy từ hình của khối × `matrixWorld`; InstancedMesh: mỗi bản sao
  một khung bao (`getMatrixAt`).
- Test: `web/src/scene/zfightScan.test.ts` — `'(L-13): khoảng trống giữa các cây InstancedMesh không bị coi là khối
  đặc …'`, `'(L-13): khung bao một khối đặc không gộp khung bao vật con của nó'` (đỏ trước, xanh sau) +
  `'(L-13): chỗ chớp nằm trong một cây InstancedMesh thật thì vẫn bị che'` (giữ đúng phần che thật).
- Quét đủ (`ZFIGHT=1 npx vitest run src/scene/zfightRegions.test.ts`, 2026-11-16, trên main e1e9c22): **trước và sau
  khi sửa ra cùng một danh sách** — 37 chỗ ở 4 cảnh (trên main hiện tại không InstancedMesh nào đang che chỗ chớp; các
  chỗ ghi ở Bằng chứng đã lộ sẵn). Bộ quét giờ không che sai nữa nếu cây được đặt lại. Chỗ chớp thật (chưa sửa cảnh —
  việc riêng, thuộc L-10):
  - tong-mon (19): địa hình khối 48×48 (lục `0.19–0.20,0.31,0.10`) × địa hình 97,6×159,5 (xám đá) tại (22,7; 0; −24,3)
    và (−2,7…1,3; 5,5; −35,7); khung gỗ `#8a5a3c` (hộp 2,6×1,44×0,08) × nan `#3a2418` (0,05×1,44×0,12 và 2,6×0,05×0,12)
    quanh (−7,9; 4,9–6,3; 29,1–30,9) — 7 chỗ; mặt tròn có ảnh (Circle 1,4) × địa hình đá quanh (9,7–11,3; 2,5–3,9; −10,0…−11,0) — 8 chỗ.
  - nha-ta-trong (4): xà `#5a4030` (0,1×0,24×9,32 và 13,52×0,24×0,1) × cột trụ `#3a3430` tại (±6,7; 4; −2,4 / 2,4) và (0,1; 4; −4,7).
  - nha-ta (4): tấm `#efe4c8` (3,2×1,2×0,08) × nan `#3a3430` (0,05×1,2×0,12) tại (−18,5 / −19,3 / −11,5 / −12,3; 2; −5,15).
  - rung-truc (10): mặt `#9d9686` (4,4×0,12×3,64) × khối `#8f8b80` (0,3×0,63×3,64) quanh (24,7–29,3; 0,4–0,8; 1,8 và 6,2) — 8 chỗ;
    `#3a3f3a` (0,26×0,06×0,21) × `#c8b27a` (1,15×0,008×0,11) tại (−7,5; 0,56; −5,0); que `#6b4a2e` (0,03×0,46×0,03) × tấm `#f3e9d2` (0,4×0,04×0,4) tại (−32,0; 0,97; 28,7).
- Thử máy: không cần (công cụ kiểm chạy trong test).

**Lịch sử**
- 2026-11-15: ghi từ báo cáo V-58.
- 2026-11-16: V-78 sửa bộ quét; quét đủ liệt kê 37 chỗ thật ở 4 cảnh (chưa dập).

### L-12 · Tiêu đề "Ngồi ôn" trên cuộn sách 3D bị tách dấu ("Ngô`i ôn")

- Trạng thái: chờ thử máy · Mức độ: nhỏ (chữ vẫn đọc được, chỉ xấu) · Phần: cuộn sách Ngồi ôn (`web/src/ui/cuonMucPaint.ts`, font Lora vẽ canvas) · Quy tắc: R-ON-8, R-HUD-4
- Báo: 2026-11-15 — subagent V-20261114-43 thấy trong ảnh chụp (trước và sau khi sửa cuộn), người dùng chưa báo
- Các bước: 1. Ngồi bồ đoàn tầng 2 Tàng Thư Các (hoặc Ngồi ôn) 2. Nhìn tiêu đề cuộn
- Mong đợi / thực tế: "Ngồi ôn" dấu huyền nằm trên chữ "ô" / dấu tách ra thành "Ngô`i"
- Bằng chứng: `C:/Users/admin/AppData/Local/Temp/claude/651327167d39025b/51df7f0c-c8dd-448d-8a23-6df66204bf24/scratchpad/cuon-ngoi-to/sau-tuhoc-ngang_.png` (Chrome headless); chưa kiểm máy thật

**Sửa**
- Nguyên nhân: không phải app. Chuỗi `CUON_TITLE` là NFC; Lora 700 đóng gói có mảnh vietnamese (`style.css`); `loadCuonFonts()`
  chờ `document.fonts.load` rồi vẽ lại giấy. Ảnh V-43 chụp từ `npm run dev` **trong worktree**: gói npm nối ra
  `web/node_modules` của thư mục chính (ngoài `web/` của worktree) → Vite dev chặn file font ("outside of Vite serving
  allow list") → Lora / Be Vietnam Pro không nạp, canvas vẽ bằng Georgia (Windows) — Georgia thiếu "ồ", "ề", "ắ"… dựng
  sẵn nên trình duyệt ghép "ô" + dấu huyền rời → "Ngô`i ôn". Bản build (`app/assets/scene/`) có đủ font, vẽ đúng.
- Test: `web/viteConfig.test.ts` — `'(L-12): file font Lora / Be Vietnam Pro (đường dẫn thật, như Vite tìm) nằm trong
  server.fs.allow'` (đỏ trong worktree trước khi sửa). Ảnh mẫu trước / sau (Chrome headless, dev trong worktree): chữ
  canvas Lora "Ngô`i ôn", "ă´ ê`" → "Ngồi ôn", "ắ ề".
- Code: `web/vite.config.ts` — `npmDirs()` thêm thư mục gói npm thật vào `server.fs.allow`; `web/src/node-fs.d.ts` thêm kiểu.
- Thử máy: `npm run dev` trong một worktree → Ngồi ôn → tiêu đề cuộn "Ngồi ôn" dấu huyền nằm trên "ô"; máy thật (bản
  build) xem lại một lần. Còn lỗi → gửi ảnh + log `chrome://inspect` (tab Network, lọc woff2).

**Lịch sử**
- 2026-11-15: ghi từ báo cáo V-43.
- 2026-11-16: V-79 sửa — Vite dev trong worktree chặn font @fontsource (không phải lỗi app).

### L-10 · Bề mặt chớp sáng liên tục (sàn tầng 2 trong nhà, cổng mái ngói)

- Trạng thái: chờ thử máy (đợt 2: các vùng) · Mức độ: khó chịu (chớp liên tục trên mặt sàn / cổng khi camera di chuyển, khó chịu mắt) · Phần:
  kiến trúc — `scene/kien_truc/tuong.ts` (cổng `lau`), `lau_sach.ts` (hiên lửng), `mai.ts` / `hinh.ts` · Quy tắc: chưa có
- Báo: 2026-11-14 — "đôi khi ở các đồ họa như sàn hoặc cổng lại xuất hiện những chớp sáng liên tục trên bề mặt"
- Các bước: 1. Trình duyệt máy tính. 2. Đứng trong nhà / lên tầng 2 (Thư viện), hoặc nhìn cổng "Bậc lên Trà lâu" (cổng
  bắc, mái ngói) từ trong sân. 3. Xoay / di chuyển camera.
- Mong đợi / thực tế: bề mặt đứng yên một màu / mặt sàn và cạnh trong khung cửa chớp sọc hai màu (z-fighting: hai mặt
  khác màu nằm trùng một mặt phẳng).
- Bằng chứng: ảnh người dùng (cổng bắc — cạnh trong khung cửa phải có vệt sọc sáng); ảnh L-6 lần 3 (sàn tầng 2 Thư viện
  có vệt sọc mảnh). Chạy trên trình duyệt máy tính.

**Sửa**
- Nguyên nhân (quét hình học các khối trong nhà + tường): (1) Tàng Thư Các — hiên lửng tầng 1 (`skirt`, chóp cụt có nắp
  trên) cao đúng tới mặt sàn tầng 2: nắp 18,2 × 9,2 m màu ngói nằm trùng mặt sàn gỗ (y = 6,26) gần như cả sàn. (2) Cổng
  `lau` (門樓): trụ khung gỗ áp mặt trong trụ vôi đúng mép lối đi (x = ±2,9) — hai mặt trùng; xà ngang trên lối có mặt dưới
  trùng mặt dưới mảng tường trên cửa (y = 3,2).
- Test: `web/src/scene/zfight.test.ts` — quét mặt các khối hộp tìm cặp cùng mặt phẳng khác vật liệu:
  `'(L-10): cổng mái ngói — khung gỗ (trụ, xà) không nằm trùng mặt tường vôi của cổng'` (đỏ: 12 cặp → xanh),
  `'(L-10): Tàng Thư Các — hiên lửng tầng 1 thấp hơn mặt sàn tầng 2'` (đỏ: đỉnh hiên 6,26 = mặt sàn → xanh). Toàn bộ 205 test
  web xanh. Chớp thật chỉ thấy khi camera chuyển động trên GPU thật — ảnh tĩnh không bắt được, nên khoá bằng hình học.
- Code: `kien_truc/tuong.ts` (`PROUD` 3 cm: trụ khung gỗ nhô vào lối, xà ngang thò xuống dưới mảng tường, dải xà dưới mái
  hạ dưới đỉnh trụ), `kien_truc/lau_sach.ts` (hiên lửng cao 0,9 → 0,86: nắp thấp hơn sàn tầng 2 4 cm). Đã `npm run build`.
  Trà lâu: hiên lửng đỉnh ở mặt dưới sàn (ngược chiều) — không chớp, không đổi.
- Thử máy: trình duyệt máy tính — (1) đứng trong sân nhìn cổng bắc "Bậc lên Trà lâu" / cổng nam, xoay camera: cạnh trong
  khung cửa và mặt dưới xà không chớp; (2) lên tầng 2 Thư viện, đi quanh, xoay camera: mặt sàn không chớp sọc. Còn chớp ở
  chỗ khác → chụp màn (hoặc quay) gửi, ghi đứng ở đâu.

- **Đợt 2 (2026-11-14, người dùng chọn "sửa tận gốc từng chỗ")** — dò cả cảnh: `web/src/scene/zfightScan.ts` so mặt phẳng
  từng tam giác (tắt gộp khối), tính cả hai khối **cùng ảnh** (vôi, gạch, đá — UV lệch nhau nên vẫn lấm tấm), bỏ mặt bị khối
  khác che, khối vô hình, vật liệu có polygonOffset. Sau lọc còn ~200 chỗ thấy được; nguyên nhân + sửa:
  - Cửa bức bàn (`kien_truc/chi_tiet.ts` `addDoors`, mọi điện / nhà ở Tử Cấm Thành, Bồng Lai, tông môn): chân cửa gỗ rộng đúng
    bằng tấm vôi (mặt đầu trùng), song gỗ có mặt sau trùng mặt sau tấm → chân cửa thò vào cột 1 cm, song lệch ra trước 1 cm.
  - Góc tường (`walls.ts` gạch — Tử Cấm Thành, Con đường tơ lụa; `kien_truc/tuong.ts` vôi — Giang Nam): hai đoạn kéo dài nửa bề
    dày, chồng nhau ở góc → mặt ngoài trùng → đoạn trục x dài thêm, trục z ngắn lại `CORNER_EPS` 5 mm mỗi đầu (vật cản giữ nguyên);
    chân đá xếp dài hơn thân vôi 5 mm mỗi đầu.
  - Cuộn lụa trên sạp (`vat_sa_mac.ts`, ảnh 5): 3 cuộn cùng trục, cùng bán kính, nối đuôi lồng nhau → xếp cạnh nhau.
  - Cổng chào (`gate.ts`): mặt trên xà trên trùng đỉnh cột giữa → hạ xà 1 cm.
  - Lan can thang (`kien_truc/cau_thang.ts`): cột 0,1 áp sát tường thành / đáy trùng đáy bậc → cột 0,096, nhấc 2 mm.
- Test đợt 2: `web/src/scene/zfightRegions.test.ts` — `'(L-10): <cảnh> — không có mặt trùng khác màu'` (đỏ trước khi sửa:
  bong-lai 49, to-lua 19, tu-cam-thanh 129, giang-nam 5 … → 0 cả 7 cảnh). Mặc định chạy to-lua + bong-lai (≈ 3 s mỗi cảnh);
  cả 7 cảnh: `ZFIGHT=1 npx vitest run src/scene/zfightRegions.test.ts` (≈ 2 phút). 208 test web xanh. Đã `npm run build`.
- Chưa khoá được bằng test: ảnh 4 (chân cầu đá trên hồ Giang Nam) và ảnh 1 (góc tường nhà 2 tầng Giang Nam) — máy dò không thấy
  mặt trùng ở đó sau khi sửa; nếu còn chớp có thể là hai mặt **gần** trùng (lệch vài mm) hoặc ảnh lấm tấm của vôi → cần ảnh /
  vị trí đứng để xem tiếp.
- Thử máy đợt 2 (trình duyệt): Tử Cấm Thành — nhìn gần cửa các điện + góc tường thành, thang lên tường; Con đường tơ lụa —
  sạp lều vải (cuộn lụa), góc tường; Giang Nam — cổng chào, chân tường vôi, chân cầu; Bồng Lai — cửa Tàng Thư Các, lan can
  thang. Xoay / đi quanh camera: không còn vệt chớp. Còn chỗ chớp → ảnh + đứng ở đâu (vùng, gần vật gì).

**Lịch sử**
- 2026-11-14: ghi, sửa luôn → chờ thử máy.
- 2026-11-14: thử máy trình duyệt đạt (người dùng `/loi xong L-10`) → xong.
- 2026-11-14: **tái phát ở các vùng** (mở lại) — "hiện nay có 1 số lỗi hiện tượng chớp ở các kiến trúc ở 1 số map như
  giang nam (chân cầu, chân cổng,..), tử cấm thành, mở rộng tôi sẽ gửi ảnh". Trình duyệt máy tính; 5 ảnh: nhà 2 tầng
  Giang Nam (góc tường dưới mái), chân tường / chân cổng đỏ Tử Cấm Thành, chân cầu đá trên hồ, cuộn vải trên sạp (Con
  đường tơ lụa). Dò cả cảnh bằng `web/src/scene/zfightScan.ts` + `zfightRegions.test.ts` (chạy riêng:
  `ZFIGHT=1 npx vitest run src/scene/zfightRegions.test.ts`, tắt gộp khối): tong-mon 259 · bong-lai 164 · giang-nam 137 ·
  rung-truc 27 · to-lua 23 · truong-thanh 13 · tu-cam-thanh 380 chỗ (~195 cặp khối, ~10–15 file dựng). Nhiều nhất: song
  gỗ cửa trên tường đỏ (điện Tử Cấm Thành), cột / khung sẫm chìm trong tường vôi (Giang Nam), kệ trong nhà (0,6×2,4 × nẹp
  gỗ), đài tròn tông môn (mặt nắp trùng mặt bậc), cuộn vải đồng trục cùng bán kính (sạp tơ lụa).
- 2026-11-14: lọc mặt bị che / vô hình / có polygonOffset → còn thật ~200; sửa 5 chỗ dựng (xem Đợt 2) → 0 cả 7 cảnh, chờ thử máy.


### L-11 · Nhãn tên người chơi nổi đè lên bản đồ truyền tống

- Trạng thái: chờ thử máy · Mức độ: nhỏ (nhãn che một phần chữ trên bản đồ) · Phần: HUD — `web/src/ui/hud.ts`
  (`NameTag`), `web/src/main.ts` · Quy tắc: R-HANH-2 (bản đồ mở: nhân vật đứng yên, HUD điều khiển ẩn)
- Báo: 2026-11-14 — "tên người dùng đang bị nổi lên trên cả bản đồ" (ảnh: pill "Tuấn Anh" đè chữ 長城 Trường Thành)
- Các bước: 1. Vào vòng trận Truyền Tống Đài, đứng 1,2 s. 2. Bản đồ mở.
- Mong đợi / thực tế: bản đồ phủ, không có nhãn tên / pill "Tuấn Anh" nằm trên giấy bản đồ.
- Nguyên nhân: nhãn tên là lớp HTML (z-index 4) trên canvas 3D; cuộn bản đồ là vật 3D nên luôn nằm dưới nhãn. `main.ts`
  chỉ ẩn nhãn khi chữ nhập định hiện.
- Sửa: ẩn nhãn tên khi bản đồ mở, màn tải đang hiện, hoặc màn bài học che cảnh (`main.ts`, `nameTag.setVisible`).
  Không có test (vòng lặp khung hình trong `main.ts` — kiểm bằng thử tay).

### L-9 · Để yên chuột trên cảnh thì con trỏ hoạt hình thỉnh thoảng thành chuột máy tính

- Trạng thái: chờ thử máy · Mức độ: nhỏ (chỉ đổi hình con trỏ, vẫn dùng bình thường; di chuột là trở lại) · Phần: HUD /
  con trỏ chuột — `web/src/style.css` (`cursor: url(./cursor/*.svg)`) · Quy tắc: chưa có
- Báo: 2026-11-14 — "bây giờ có 1 vài lúc đôi khi để yên thì chuột lại quay về chuột máy tính sau đó di chuyển thì lại
  trở về chuột hoạt hình"
- Các bước: 1. `npm run dev`, mở trên trình duyệt máy tính. 2. Để chuột đứng yên trên cảnh 3D (không trên nút), chờ.
- Mong đợi / thực tế: con trỏ luôn là mũi tên ngọc lục / thỉnh thoảng thành mũi tên mặc định của máy, di chuột thì trở lại.
- Bằng chứng: chưa có (trình duyệt, `npm run dev`, chuột trên cảnh 3D).

**Sửa**
- Nguyên nhân: con trỏ trỏ tới file ảnh riêng (`url(./cursor/tro.svg)`). Bản dev phục vụ file với `Cache-Control:
  no-cache`, bản build cũng để file riêng (`assetsInlineLimit: 0`) → trình duyệt có lúc phải hỏi lại máy chủ. Để yên
  chuột mà DOM dưới chuột đổi (bong bóng thoại, nhãn tên, NPC nói trên kênh chung…) thì Chrome tính lại con trỏ; ảnh
  chưa sẵn → dùng con trỏ dự phòng `default` và giữ tới lần di chuột kế tiếp.
- Test: `web/src/ui/cursor.test.ts` — `'(L-9): style.css không trỏ con trỏ tới file ảnh riêng …'` (đỏ trước khi sửa),
  `'(L-9): con trỏ là data URI nhúng sẵn …'`. Hiện tượng trên màn (con trỏ đổi khi để yên) chưa khoá được bằng test —
  headless không vẽ con trỏ; đã kiểm `getComputedStyle(...).cursor` = `url("data:image/svg+xml,…")`.
- Code: `web/src/ui/cursor.ts` (`installCursors` → biến `--cur`, `--cur-btn` từ `src/cursor/*.svg?raw`), gọi đầu
  `web/src/main.ts`; `web/src/style.css` dùng `cursor:var(--cur,default)` / `var(--cur-btn,pointer)`;
  `web/src/node-fs.d.ts` (kiểu `readFileSync` cho test). Đã `npm run build`.
- Thử máy: `npm run dev` (tải lại trang, Ctrl+F5), để chuột yên trên cảnh 2–3 phút (gần Tiểu Mặc để có bong bóng hiện /
  mất) → con trỏ luôn là mũi tên ngọc lục. Còn lỗi → quay màn hình lúc con trỏ đổi.
- Commit: chưa (chưa được bảo).

**Lịch sử**
- 2026-11-14: ghi lỗi, sửa luôn (người dùng chọn) → nhúng con trỏ thành data URI, chờ thử máy.

### L-8 · Bàn ngồi ở các nơi nhỏ hẹp: bàn ghế nhỏ so người, ngồi sát nhau, camera khi ngồi chật

- Trạng thái: chờ thử máy · Mức độ: khó chịu (trông như đồ chơi, ngồi chen chúc, nhìn chật chội) · Phần: nội thất + chỗ ngồi —
  `scene/kien_truc/{tra_lau,lau_sach,noi_that}.ts`, `scene/gameTable.ts`, `scene/seat.ts` · Quy tắc: R-VA-4, R-GIAO-1, R-NGOI-1
- Báo: 2026-11-13 — "bàn ngồi ở các nới đang hơi nhỏ hẹp"
- Các bước: 1. Vào trà lâu / Tàng Thư Các tầng 2 / Kỳ Văn Uyển. 2. Đứng cạnh hoặc ngồi vào bàn.
- Mong đợi / thực tế: bàn ghế vừa tầm người, chỗ ngồi thoáng, camera khi ngồi thấy rõ / bàn ghế nhỏ so nhân vật, ngồi
  sát nhau, camera khi ngồi chật. Cả ba nơi (người dùng chọn "tất cả các nơi").
- Bằng chứng: chưa có

**Sửa**
- Nguyên nhân: nhân vật chibi cao 2,1 m nhưng bàn ghế làm theo cỡ người thật ~1,65 m (bàn thấp 0,35–0,4, bồ đoàn ∅ ~0,65,
  ghế cách tâm bàn 0,6–0,8, hai ghế cạnh nhau 1,0–1,2); ngồi xuống camera giữ góc đứng (4,2 m, ngang, ngắm cao 1,2 m).
- Test: `scene/gameTable.test.ts` `'R-GIAO-1 (L-8): …'` (toạ độ ghế thật), `input/orbitCamera.test.ts` `'R-NGOI-1 (L-8): …'`
  (camera ngồi); cập nhật số trong `gamePlay.test.ts`, `zones/seats.test.ts`, `traLau.test.ts`. vitest 145/145.
- Code: kế hoạch `docs/tasks/2026-11-13-ban-ghe-rong-hon.md` — `kien_truc/{do_pho,tra_lau,lau_sach}.ts`, `gameTable.ts`,
  `spec.ts` (GAME_SLOT 2,5, `camera.seated`), `input/orbitCamera.ts` (`sit`), `main.ts`.
- Thử máy: 1. Trà lâu tầng 1 + tầng 2, Tàng Thư Các tầng 2, Kỳ Văn Uyển: bàn ghế vừa tầm nhân vật, ngồi không chen
  nhau. 2. Bấm "Ngồi" ở án thư / bàn trà → camera lùi ra, chúc xuống thấy cả bàn; đi → camera về như cũ. 3. Đi quanh
  bàn tầng 2 trà lâu, lối phía đông → không vướng. Còn lỗi: ảnh chụp chỗ chật.
- Commit: …

**Lịch sử**
- 2026-11-13: ghi; người dùng chọn ghi rồi sửa luôn.
- 2026-11-13: duyệt ×1,3, camera ngồi "lùi xa + hơi chúc", làm cả 3 nơi; Kỳ Văn Uyển dọc bàn 2,5 (biển tên). Sửa xong, build.

### L-7 · Quay đầu đi về phía camera thì chỉ thấy mặt nhân vật, không thấy phía trước

- Trạng thái: chờ thử máy · Mức độ: khó chịu (điều khiển / tầm nhìn sai, không thấy đường đi) · Phần: điều khiển + camera —
  `input/orbitCamera.ts`, `main.ts` · Quy tắc: R-DIEU-3
- Báo: 2026-11-13 — "hiện nay cảm giác camera đang chưa xoay đúng ý đảm bảo tầm nhìn khi người dùng di chuyển, đặc biệt là
  khi quay lại thì lại chỉ thấy mặt nhân vật đi lên chứ không thấy những gì nhân vật đang nhìn thấy"
- Các bước: 1. Đi tới một đoạn. 2. Kéo joystick xuống (quay đầu, đi về phía camera) và giữ.
- Mong đợi / thực tế: camera vòng ra sau lưng, thấy phía trước nhân vật / camera đứng yên, chỉ thấy mặt nhân vật đi tới.
- Bằng chứng: chưa có

**Sửa**
- Nguyên nhân: R-DIEU-3 cũ cố ý không tự xoay khi hướng đi lệch hướng nhìn ≥ 120°, vì hướng joystick tính theo camera
  từng khung hình — camera mà xoay thì "xuống" đổi nghĩa, nhân vật đi vòng. Đổi luật: khoá hướng đi khi giữ joystick
  cùng hướng, nên camera xoay ra sau lưng cả khi đi về phía camera.
- Test: `web/src/input/orbitCamera.test.ts` — `'R-DIEU-3 (L-7): giữ joystick xuống (đi về phía camera) → đi thẳng, camera
  vòng ra sau lưng trong ~1,5 s'` (+ 5 test R-DIEU-3: đi ngang, thả tay bấm lại, đổi hướng ≥ 45°, kéo tay khi đi, chờ 1,5 s).
  Đỏ trước khi sửa, xanh sau (vitest 128/128).
- Code: `orbitCamera.ts` — thêm `steerYaw(ix, iy)` (khoá hướng đi; thả tay / đổi hướng ≥ 45° → theo camera; kéo tay → xoay
  theo), bỏ ngưỡng 120°, lệch càng nhiều xoay càng nhanh (180° → gấp ba). `main.ts` — controller nhận `orbit.steerYaw(…)`
  thay cho `orbit.yaw`. Cảm giác (tốc độ xoay, ngưỡng 45°) chỉ thử máy mới chốt được.
- Thử máy: 0. Đi vòng, rẽ trái / phải → camera xoay êm, không chóng mặt; dừng → camera hãm lại, đứng yên, không tự xoay
  về chính diện. 1. Đi tới vài bước. 2. Kéo joystick xuống và giữ → nhân vật đi thẳng (không vòng), camera vòng êm ra sau
  lưng trong ~3 s, thấy phía trước. 3. Vẫn giữ → đi tiếp đúng hướng. 4. Thả, đẩy lên → đi tới theo camera mới. 5. Đang đi
  dùng ngón kia kéo xoay camera → hướng đi xoay theo. Còn lỗi: quay màn / mô tả lúc nào thấy khó chịu.
- Commit: …

**Lịch sử**
- 2026-11-13: ghi; người dùng chọn "khoá hướng + xoay ra sau".
- 2026-11-13: sửa xong, build; R-DIEU-3 sửa trong sổ, **chưa chép lên tài liệu xác nhận online** (phiên VS Code không có
  công cụ Claude Docs).
- 2026-11-13: thử máy — "camera vẫn bị lệch góc nhìn từ mắt nhân vật": đổi trái / phải rồi dừng thì camera đứng chéo sau
  vai (có ảnh). Nguyên nhân: xoay theo hàm mũ nên càng gần càng chậm, bám theo quãng vừa đi (không theo hướng quay mặt),
  dừng là thôi xoay. Sửa: bám hướng quay mặt bằng lò xo giảm chấn (`AUTO_SMOOTH` 0,22 s → rẽ / quay đầu ~0,8 s lệch
  < 3°), dừng thì xoay nốt 0,8 s; `follow(dt, facing, moving)`. Thêm 3 test (trái/phải liên tục, dừng xoay nốt, kéo tay
  rồi đứng). R-DIEU-3 sửa lần 2 — cần chép lại lên tài liệu online.
- 2026-11-13: thử máy — "nhanh chóng mặt", nhờ bắt chước game cùng thể loại. Làm lại theo kiểu Zelda / Genshin / Mario
  (Cinemachine "recentering"): **dây kéo** (`LEASH` 0,6 — đi ngang thì camera bị kéo vòng theo) + **tự về sau lưng
  chậm** (lò xo `AUTO_SMOOTH` 0,5 s, tối đa 75°/s, gia tốc 200°/s² nên bắt đầu êm) + tổng xoay ≤ 90°/s; dừng thì xoay
  nốt 1,5 s. Rẽ 90° ~2 s, quay đầu ~3 s. `follow(dt, dx, dz, facing, moving)`. 10 test (có kiểm tốc độ xoay ≤ 90°/s,
  0,3 s đầu rẽ < 20°). R-DIEU-3 sửa lần 3.
- 2026-11-13: thử máy — "vẫn còn chóng mặt ở chỗ sau khi nhân vật đứng lại thì camera tự xoay về chính diện". Bỏ xoay
  nốt khi dừng: dừng thì hãm (`AUTO_BRAKE` 400°/s², ~0,2 s) rồi đứng yên, đứng yên không tự xoay (như game cùng thể
  loại). R-DIEU-3 sửa lần 4.

### L-6 · Cầu thang trà lâu + Tàng Thư Các khó đi, đi lên bị che khuất

- Trạng thái: chờ thử máy · Mức độ: khó chịu (lên tầng 2 vất vả, camera bị che) · Phần: nhà vào được — `scene/kien_truc/cau_thang.ts`,
  `lau_sach.ts`, `tra_lau.ts` · Quy tắc: R-VA-3 (+ R-DIEU-4 camera)
- Báo: 2026-11-13 — "cầu thang hiện nay đang rất khó đi ở cả trà lâu và tàng thư các khi hướng lên lại bị che đi đổi
  phong cách khác"
- Các bước: 1. Vào Tàng Thư Các (−39; −34) hoặc trà lâu Phẩm Minh Các (0; −64). 2. Đi lên cầu thang gian phải.
- Mong đợi / thực tế: lên tầng 2 dễ, nhìn rõ / thang gấp khúc hai vế trong gian hẹp ~3 m có tường: khó lái, quay đầu ở
  chiếu nghỉ, camera sau lưng bị tường + sàn tầng 2 che.
- Bằng chứng: lời người dùng; chưa có ảnh.
- Hướng sửa (Claude chọn — người dùng "tiếp tục làm"): thang **thẳng một vế ngoài trời** dọc đầu hồi phải, chiếu nghỉ +
  cầu nối vào sàn tầng 2.

**Sửa**
- Nguyên nhân: thang gấp khúc hai vế (mỗi vế 1,5 m) trong gian hồi kín tường: phải quay đầu 180° ở chiếu nghỉ; camera sau
  lưng nằm trong gian ~3 m bị tường (vật cản che tầm nhìn, R-DIEU-4) và sàn tầng 2 ép sát / che.
- Test: `web/src/lauSach.test.ts`, `web/src/traLau.test.ts` — `'R-VA-3 (L-6): thang thẳng một vế ngoài trời…'`, `'R-VA-3 (L-6):
  đang trên thang đi ngang → lan can hai bên chặn…'`, `'R-VA-3 (L-6): dưới đất không lọt vào gầm thang…'` + leo lên / xuống,
  mép hồi chỉ hở chỗ cầu nối (17 test, xanh). Camera thoáng: chưa khoá được bằng test (cần thử máy).
- Code: `scene/kien_truc/cau_thang.ts` viết lại (`stairLayout` thang thẳng ngoài trời rộng 1,8 m, dốc 30°, chiếu nghỉ + cầu
  nối; `gapForBridge` mở đầu tường cho cầu nối), `lau_sach.ts` (`lauSachStairs`, sàn tầng 2 liền, kệ tầng 1 hết bị gian
  thang cắt), `tra_lau.ts` (tầng 1 lại 3 bàn trà). Luật R-VA-3 sửa (sổ + online, `--mark-synced`). Cảnh: hồ phải Tàng Thư Các
  (−30; −25) rộng 7 → (−31,5; −25) rộng 5 (hồ trái đối xứng −46,5), tùng (−24; −31) → (−22; −31) — không chắn thang
  (design 2026-11-13.26). Ảnh `design/screens/Canh-loi-L6-*.png`.
- Thử máy: trà lâu (0; −64): ra ngoài hồi phải, đi thẳng lên thang → camera không bị che, qua cầu nối vào tầng 2. Tàng Thư
  Các: chân thang ở (−27,4; −25), đi thẳng về bắc lên. Còn khó / bị che → quay màn hình gửi.
- Lần 2 (trà lâu — khe giữa lan can thang và mép sàn tầng 2): thang đặt cách mép nền 1 m (`clear: 1`) để tránh hiên lửng
  → dọc vế thang có khe ~1 m nhìn xuống mái hiên, chỉ đoạn chiếu nghỉ có cầu nối. Người dùng chọn "áp thang sát nhà":
  `tra_lau.ts` `clear: 0` (thang sát mép nền), hiên lửng phía hồi phải lùi vào sát tường (`skirt` thêm tham số `dx` —
  `mai.ts`), cầu nối gỗ lấn 0,15 m vào trong mép nền phủ chỗ nối (`cau_thang.ts`, dùng chung cả Tàng Thư Các). Test:
  `web/src/traLau.test.ts` — `'R-VA-3 (L-6): thang áp sát nhà — … không còn khe hở'`, `'(L-6): mái hiên lửng phía hồi phải
  lùi vào, không đâm vào thang'` (đỏ trước, xanh sau). Tàng Thư Các chưa đổi: thang ở ngoài nền đá rộng 1 m có lan can →
  áp sát vẫn còn khe trên nền; muốn liền phải làm hành lang tầng 2 — chờ người dùng quyết.
- Thử máy (lần 2): trà lâu — leo thang hồi phải, nhìn sang trái: lan can thang sát mép sàn tầng 2, không còn dải hở; qua cầu
  nối vào tầng 2 không thấy khe. Còn hở → chụp màn gửi.
- Lần 3 (Tàng Thư Các — khe giữa cầu nối và sàn tầng 2): nguyên nhân — sàn tầng 2 chỉ tới x = w / 2 (9) mà cầu nối gỗ +
  lan can hai bên bắt đầu từ mặt ngoài nền đá (w / 2 + 1 = 10) → dải hở ~0,85 m nhìn xuống mái hiên, và dải đó không có lan
  can (bước ra là rơi). Sửa: `StairInput.deckX` (mới; thiếu = `xWall`, trà lâu giữ nguyên) — cầu nối, lan can trước / sau
  và hộp chặn mép trước kéo vào tới hàng lan can tầng 2; `lauSachStairs` đặt `deckX` = hàng cột hồi tầng 2 (8,4).
  Test `web/src/lauSach.test.ts` — `'R-VA-3 (L-6): cầu nối + lan can kéo vào tới hàng lan can tầng 2 …'`, `'R-VA-3 (L-6):
  đứng trên cầu nối ở dải giữa sàn tầng 2 và nền đá, đi ra trước → lan can chặn …'` (đỏ trước, xanh sau; 27 test Tàng
  Thư Các + trà lâu xanh). Code: `scene/kien_truc/cau_thang.ts`, `lau_sach.ts`. Đã `npm run build`.
- Thử máy (lần 3): Tàng Thư Các (−33; −22) — lên thang hồi phải tới chiếu nghỉ, nhìn về phía nhà: cầu nối gỗ liền vào sàn
  tầng 2, lan can hai bên chạy tới hàng cột; đi dọc mép trước cầu nối → bị lan can chặn. Còn hở → chụp màn gửi.
- Commit: chưa (chưa được yêu cầu).

**Lịch sử**
- 2026-11-13: ghi, sửa luôn.
- 2026-11-13: thử máy trà lâu — "khoảng cách giữa lan can đến bề mặt tầng 2 có khoảng trống mặc dù vẫn đi qua được" (ảnh: khung lan can cầu nối, mặt lối xám, hở trước sàn tầng 2). Mở lại, sửa luôn.
- 2026-11-13: người dùng báo đã thử máy, đạt → xong.
- 2026-11-14: "cầu thang ở tàng thư các vẫn đang lỗi . Phần cầu thang lên với phần tầng vẫn chưa khớp nhau vẫn còn khoảng
  trống" (ảnh: từ chiếu nghỉ thấy dải mái xám giữa cầu nối và sàn tầng 2). Sửa luôn (lần 3) → chờ thử máy.

## Đã xong

### L-5 · Cổng Sơn Môn (model AI) quá lớn, đế đá chân trụ cao hơn người

- Trạng thái: xong · Mức độ: nhỏ (sai tỉ lệ nhìn thấy rõ nhưng không cản chơi) · Phần: cảnh — cổng `gates[].model`
  (`web/src/scene/gate.ts`) · Quy tắc: chưa có (R-VA-1 cột cổng — va chạm giữ nguyên)
- Báo: 2026-11-13 — "cổng sơn môn hiện tại đang quá lớn đặc biệt là các khối đã ở chân"
- Các bước: 1. Mở app / Canvas 3D. 2. Đi từ chỗ xuất phát (0; 50) lên cổng Sơn Môn (0; 44).
- Mong đợi / thực tế: cổng cỡ như cổng khối cũ (~15 m), đế đá thấp hơn vai nhân vật / cổng rộng 19,9 m, cao 18,8 m, đế đá
  cao ~3 m, rộng 2,1 m (nhân vật 2,1 m).
- Bằng chứng: ảnh chụp Canvas 3D khi làm `docs/tasks/2026-11-13-cong-son-mon-model.md` (scratchpad); trên máy: chưa có.
- Hướng sửa (người dùng chọn): thu nhỏ cả cổng × 0,75 + nén riêng khối đá chân xuống ~1,2 m, hẹp lại.

**Sửa**
- Nguyên nhân: model giữ tỉ lệ ảnh thiết kế (đế đá ≈ 0,16 chiều cao cổng) và được co cho bề ngang bằng cổng khối
  (19,9 m) → cổng cao 18,8 m, đế ~3 m. Co đều cả cổng không đủ: cổng vừa cảnh thì đế vẫn ≈ cao người.
- Test: `web/src/scene/gateFeet.test.ts` — `'(L-5): khối đá chân trụ thấp xuống ~1,2 m và hẹp lại, trụ giữ nguyên bề dày'`,
  `'(L-5): đế đã thấp hơn mức cần → không đổi gì'` (đỏ trước khi có `squashFeet`).
- Code: `web/src/scene/gateFeet.ts` (mới, `squashFeet` — tìm trục trụ + đỉnh đế từ lưới, nén đế về 1,2 m, thu ngang × 0,75,
  hạ phần trên), `scene/staticModel.ts` `bakeTransforms` (toạ độ meshopt lượng tử hoá → số thực), `scene/gate.ts`
  (`FEET`, `modelScale`), `scene/spec.ts` + `specCheck.ts` (`gates[].modelScale`), `design/scene/scene.json`
  `modelScale: 0.75` (design 2026-11-13.22). Kết quả: cổng rộng ≈ 14,9 m, cao ≈ 13 m, đế 1,2 m; ảnh
  `design/screens/Canh-loi-L5.png`.
- Thử máy: `flutter run` → đi từ (0; 50) lên cổng: đế đá thấp hơn vai nhân vật, đi qua khe giữa được, đâm trụ thì dừng.
  Còn lỗi → gửi ảnh chụp màn.
- Commit: chưa (chưa được yêu cầu).

**Lịch sử**
- 2026-11-13: ghi, sửa luôn (người dùng chọn).
- 2026-11-13: người dùng báo đã thử máy, đạt → xong.

### L-4 · Quảng trường Văn Uyên Tông: lư hương + "cục trắng" + cây đặt không hợp lý

- Trạng thái: xong · Mức độ: nhỏ (bố cục / thẩm mỹ, không cản chơi) · Phần: cảnh — bố cục `design/scene/scene.json`
  (props, trees.yard, rạp phim), khói `scene/props.ts` · Quy tắc: chưa có
- Báo: 2026-11-13 — "ở quảng trường có 1 số món đồ đặt không hợp lý như lô hương cục gì trắng nổi lên và cây không
  đúng chỗ" (kèm ảnh: khu rạp phim 影戲臺, bồ đoàn, khối trắng góc phải)
- Các bước: 1. Mở app / Canvas 3D. 2. Đi vào sân Văn Uyên Tông (quanh Truyền Tống Đài, rạp phim).
- Mong đợi / thực tế: đồ vật, cây đặt có chủ ý, cân đối / lư hương đứng lẻ giữa lối, khói như khối trắng đặc, cây chen
  sát hàng ghế rạp và choán góc sân.
- Bằng chứng: ảnh người dùng chụp trên trình duyệt; ảnh Canvas 3D chụp lại.

**Sửa**
- Nguyên nhân: (1) đỉnh đồng `dinh-dong` (0; 12) đứng một mình giữa lối Sơn Môn → đài; khói là khối 20 mặt
  `MeshBasicMaterial` không bóng, nên trông như cục trắng đặc trôi lên. (2) Hai cây mai (±8,5; −9) mọc sát mép hàng
  bồ đoàn rạp phim; tùng (14; −14) to 1,68, hai tùng (±15; 15) to 1,5–1,6 choán góc sân, che tầm nhìn. (3) Rạp (bồ đoàn
  tới z −8,5) chỉ cách bậc bắc Truyền Tống Đài (z −7,2) ≈ 1,3 m.
- Hướng sửa (người dùng chọn): bỏ lư hương; bỏ 3 tùng, 2 mai sang hai bên màn chiếu; rạp sang khu giao lưu vui chơi
  mới **Tụ Hiền Viên 聚賢園** phía đông sân (R-RAP-1 viết lại + online + `--mark-synced`).
- Test: chưa khoá được bằng test (bố cục hình ảnh) — `scene:check` không lỗi; chụp Canvas 3D
  `design/screens/Canh-loi-L4-san.png`, `design/screens/Canh-loi-L4-tu-hien-vien.png`.
- Code: không đổi code — `design/scene/scene.json` (mục thiết kế `2026-11-13.15`), build lại `app/assets/scene/`.
- Thử máy: 1. Vào sân Văn Uyên Tông: không còn lư hương, cây tùng; quanh đài thoáng. 2. Ra cổng đông, rẽ theo lối đá về
  bắc tới Tụ Hiền Viên. 3. Đứng sát bồ đoàn, bấm Ngồi → ngồi lên, phim chạy. Còn lỗi → gửi ảnh chỗ đó.
- Commit: …

**Lịch sử**
- 2026-11-13: ghi; người dùng chọn ghi + sửa luôn. Sửa bằng bố cục, chờ thử máy.
- 2026-11-13: người dùng gửi ảnh khối trắng tròn → là giếng (−15; −15), "xóa khối này" → `well.enabled: false`.
- 2026-11-13: "phần dược các và các luống cây là không cần thiết nên xóa" → bỏ nhà `duoc-cac` (−49; 3) + 4 `luong-thuoc`
  (x −31).
- 2026-11-13: "cỏ và cây ở chỗ ngoài … lộn xộn xấu; phường thị … vô dụng" → xoá khu Thị Tập, cây ngoài xếp đối xứng,
  cỏ búi 6 → 1,5 / 100 m² (mục thiết kế 2026-11-13.15, đợt 3). Khu giao lưu thay chỗ Thị Tập = tính năng mới, chờ `/lead`.
- 2026-11-13: người dùng báo đã thử máy, đạt → xong.

### L-3 · Lối lát đá bị cắt ngang, chìm dưới nền gạch khi nhìn gần

- Trạng thái: xong · Mức độ: khó chịu (thấy ngay ở chỗ xuất phát) · Phần: cảnh — lối đá (`scene/paths.ts`) · Quy tắc: chưa có
- Báo: 2026-11-13 — "ở góc nhìn gần cũng đang xảy ra lỗi khi đường đi bị cắt như ảnh" (kèm ảnh: sân Sơn Môn, lối đá
  dừng giữa chừng, phía trước chỉ còn gạch nâu)
- Các bước: 1. Mở app / Canvas 3D. 2. Đứng ở chỗ xuất phát (0; 80), nhìn về cổng Sơn Môn.
- Mong đợi / thực tế: lối đá liền tới chân / lối đá bị cắt, đoạn gần chìm dưới nền gạch.
- Bằng chứng: ảnh người dùng chụp trên Chrome.

**Sửa**
- Nguyên nhân: mỗi lối đá là MỘT tứ giác phẳng nối hai đầu (Sơn Môn: z 33,6 → 89,6, dài 56 m), độ cao lấy ở hai đầu, ở
  giữa nội suy thẳng; mặt đất ở giữa cao hơn đường nội suy (bục, gờ, nhiễu) → lối chìm dưới nền.
- Test: chưa khoá được bằng test (hình ảnh) — chụp Canvas 3D ở góc người dùng.
- Code: `web/src/scene/paths.ts` — chia lối thành đoạn ≤ 1 m theo chiều dài, 3 điểm theo bề ngang, mỗi điểm lấy độ cao
  mặt đất.
- Thử máy: đứng ở chỗ xuất phát nhìn về cổng; đi dọc lối đá lên Thiên Bậc. Ảnh sau sửa: `design/screens/Canh-loi-L3.png`.
- Commit: …

**Lịch sử**
- 2026-11-13: ghi + sửa.
- 2026-11-13: người dùng báo đã thử máy, đạt → xong.

### L-2 · Nhân vật .glb: mặt loang lổ, sống mũi gồ, vệt trắng ở tai / cạnh đầu

- Trạng thái: xong · Mức độ: khó chịu (nhân vật chính nhìn lỗi ở mọi khung hình) · Phần: nhân vật, model .glb
  (`player/glbCharacter.ts`, `web/scripts/model-paint.mjs`, `tai-nguyen/scripts/atlas.py`) · Quy tắc: chưa có
- Báo: 2026-11-12 — "nhân vật đang bị lỗi và đang khá cứng đờ tôi cần có động tác" (kèm ảnh)
- Các bước: 1. `cd web && npm run dev`, mở Chrome. 2. Nhìn nhân vật ở góc chơi.
- Mong đợi / thực tế: mặt mịn, màu như ảnh gốc / mặt chia mảng sáng tối rõ từng tam giác, mũi gồ, tai và cạnh đầu có
  vệt trắng xám.
- Bằng chứng: ảnh người dùng chụp trên Chrome (`npm run dev`).
- "Cứng đờ, cần động tác" là tính năng mới → kế hoạch `docs/tasks/2026-11-12-dong-tac-nhan-vat.md`.

**Sửa**
- Nguyên nhân: (1) model Hunyuan không có pháp tuyến; `model:paint` tách đỉnh (unweld) rồi app tự tính pháp tuyến →
  mỗi tam giác một pháp tuyến riêng → mặt chia mảng sáng tối. (2) mép model (tai, cạnh đầu, hông) lấy mẫu trúng nền xám
  + nét viền của ảnh chiếu. Mũi gồ là hình khối Hunyuan dựng + giảm còn 9 500 tam giác — giảm nhẹ được, không hết.
- Test: chưa khoá được bằng test (hình ảnh — kiểm bằng chụp Canvas 3D `?chup&nv=0,80&cam=…`, trước / nghiêng / sau).
- Code: `web/scripts/model-paint.mjs` (weld → `normals()` → unweld; lấy mẫu lùi vào 3 %), `.claude/skills/tai-nguyen/
  scripts/atlas.py` (bỏ 3 px mép + lan màu bên trong ra phủ nền), model chạy lại → `design/models/nhan-vat.glb`.
- Còn lại: vạt áo dưới có vài vệt lam (mép áo), mặt hơi gợn — muốn sạch hẳn cần tô màu thật của Hunyuan (MSVC).
- Thử máy: `cd web && npm run dev` → Chrome, nhìn mặt / tai / vạt áo ở góc chơi và khi xoay quanh.
- Commit: …

**Lịch sử**
- 2026-11-12: ghi; sửa pháp tuyến + lan màu mép (chờ thử máy).
- 2026-11-13: người dùng báo đã thử máy, đạt → xong.

### L-1 · Chạy app trên máy tính (Windows) / web báo lỗi build

- Trạng thái: xong · Mức độ: chặn dùng (không mở được app trên máy tính) · Phần: app Flutter, WebView · Quy tắc: chưa có
- Báo: 2026-11-11 — "vì ứng dụng này sẽ chạy được cả trên nền tảng web nhưng hiện tại khi run ở web thì đang báo lỗi"
- Các bước: 1. `cd app && flutter run`, chọn thiết bị Windows. 2. Build lỗi.
- Mong đợi / thực tế: app mở, thấy cảnh 3D / build thất bại `error MSB3073 … NUGET-NOTFOUND install Microsoft.Web.WebView2`,
  dòng đầu "Nuget is not installed! The flutter_inappwebview_windows plugin requires it."
- Bằng chứng: log build người dùng dán (Windows 11, Visual Studio 18 Insiders). Chạy thử trên web (`flutter build web`):
  "This project is not configured for the web."

**Sửa**
- Nguyên nhân:
  1. Windows: máy chưa cài NuGet (`where nuget` không thấy). Gói `flutter_inappwebview_windows` dùng NuGet tải WebView2
     + 2 thư viện C++ khi build → lỗi môi trường, không phải code.
  2. Web (trình duyệt): app chỉ tạo cho android + ios ở mốc 1, chưa bật nền tảng web. Bật lên rồi vẫn hỏng tiếp:
     `InAppLocalhostServer` dùng `dart:io` (mở cổng http) — trình duyệt không có.
- Hướng (người dùng chọn): **chỉ web (trình duyệt)**, không làm bản Windows desktop → không cần NuGet, bỏ `app/windows/`.
- Test: `app/test/scene/scene_server_test.dart` — `'(L-1): trên web nạp cảnh thẳng từ asset cùng nguồn, không dùng máy chủ
  localhost'` (+ chạy ở gốc, + Android / iOS vẫn qua cổng 8080). Đỏ trước khi sửa (chưa có `sceneUrl`).
- Code: `flutter create . --platforms web` (`app/web/`, tên / màu / `viewport-fit=cover` / nạp `web_support.js` của
  flutter_inappwebview); `app/lib/scene/scene_server.dart` — web: không tạo `InAppLocalhostServer`, mở
  `assets/assets/scene/index.html` cùng nguồn; `app/lib/main.dart` — không gọi bật gỡ lỗi WebView Android khi chạy web.
  `flutter build web` thành công; mở `app/build/web/` bằng Chrome headless thấy cảnh 3D trong khung WebView.
- Thử máy: `cd web && npm run build`, rồi `cd ../app && flutter run -d chrome` → thấy cảnh, đi lại được; nếu còn lỗi gửi
  log terminal + ảnh màn, F12 → Console.
- Commit: —

**Lịch sử**
- 2026-11-11: ghi; người dùng chọn "ghi rồi sửa luôn". Log người dùng dán là bản **Windows** (thiếu NuGet); hỏi lại →
  người dùng chọn chỉ web.
- 2026-11-13: người dùng báo đã thử máy, đạt → xong.
