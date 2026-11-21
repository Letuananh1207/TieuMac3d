# Tạo ảnh Gemini tự động (`gemini-anh.sh`) — V-20261116-98

Phiên Claude (VS Code hay thiết kế) tự chạy Gemini thay người dùng cho mọi **phiếu ảnh**: bộ ảnh 4 góc cho model Tripo
(`*-anh-*.md`), ảnh concept bối cảnh (`*-concept-*.md`), hình minh hoạ (`design/icons/`). Người dùng chỉ **chọn bản**.

- Thư viện: [`gemini_webapi`](https://github.com/HanaokaYuzu/Gemini-API) 2.1.1 (AGPL-3.0) — **không chính thức**, gọi web
  gemini.google.com bằng cookie tài khoản **Gemini Pro** của người dùng. Người dùng đã chọn và đã biết rủi ro (2026-11-16):
  Google có thể chặn / khoá tài khoản, thư viện hỏng khi Google đổi web. Hỏng → báo người dùng, quay về chạy Gemini tay.
- Python riêng ngoài repo: `C:/ai3d/gemini/venv` (gói ghim: `scripts/gemini-requirements.txt`). **Mỗi máy mới** (sau
  `git pull`): cần Python ≥ 3.10 (script tự tìm `py -3.11` → `py -3` → `python3` → `python`; venv Windows hay macOS / Linux
  đều được) → `bash .claude/skills/ui-design/scripts/gemini-anh.sh cai` → đặt cookie (dưới) → `kiem`. Đổi chỗ để:
  `GEMINI_GOC=<thư mục>`; ép Python: `GEMINI_PY=<đường dẫn python>`.
- Ảnh nháp: `C:/ai3d/gemini/ra/<tên>/<góc>-<n>.png` + `tao.json` (câu lệnh, tham chiếu, bản chọn). Không vào repo.

## Làm THỦ CÔNG (mặc định từ 2026-11-20 — tự động bị Google chặn)

`C:/ai3d/gemini/venv/Scripts/python.exe .claude/skills/ui-design/scripts/gemini_tay.py <phiếu…>` → `C:/ai3d/gemini/HUONG-DAN-GOP.md`:
mỗi lô một câu lệnh (Image 1…n, cùng một chat để giữ thiết kế), bảng Image → tên file `<góc>-1.png`, thư mục
`C:/ai3d/gemini/ra/<tên>/`, đính kèm dạng `"địa chỉ" "địa chỉ"` (dán vào ô File name). Người dùng lưu ảnh → `so` / `chot` như dưới.
Góc `phai` của vật đối xứng: không cần vẽ, `chot … phai=lat-trai`.
Phiếu có `luoi:` → lô đó ra **một** ảnh lưới (`luoi-1.png`), cắt bằng `cat` (mục "Lưới nhiều hình" dưới).

## Lưới nhiều hình (người dùng 2026-11-21 — V-157)

Hình minh hoạ nhỏ (dùng ≤ 160 px: thẻ từ, Sổ từ, nút) không cần độ phân giải cao → **một ảnh Gemini chứa cả lô** rồi cắt ra,
nhanh gấp ~10 lần. **Không** dùng cho bộ 4 góc Tripo (cần ảnh to, góc thẳng) hay ảnh concept.
1. Cấu hình phiếu `loai: hinh` thêm `luoi: 5x2` (cột × hàng; cột × hàng = số khối hình). `gemini_tay.py` soạn câu lệnh "ONE single
   image … strict grid of 5 columns × 2 rows … cell 1 = …" (khối `chung` áp cho từng ô), tỉ lệ ảnh theo lưới: 5x2 → **2:1** (không
   được thì 16:9), 2x2 → 1:1, 4x3 → 4:3. Bảng chỉ một dòng: Image 1 → `luoi-1.png` (tạo lại → `luoi-2.png`).
2. `gemini-anh.sh cat <tên> [--so 2] [--luoi 5x2] [--ep]` (= `cat_luoi.py`): tách nền loang từ mép (màu viền, gần `nen`), tìm khối
   vật bằng thành phần liên thông, đường cắt = khoảng trống lớn nhất trên hình chiếu (không chia đều cứng), mảnh nhỏ (tim bay, quả
   rời) nhập vào ô chứa tâm nó, chấm li ti / sao Gemini góc phải dưới bỏ. Ra `<mã>-<so>.png` (vuông, đệm nền) theo thứ tự khối của
   phiếu, `luoi-so.png` (khung đỏ + "số mã" từng ô), `tao.json`; in sẵn lệnh `chot <tên> <mã>=<so>,…`.
3. Read `luoi-so.png` soát: mỗi ô đúng nghĩa từ, không chữ / số. Ô hỏng → bỏ khỏi lệnh `chot`, tạo lại lô (hoặc vẽ riêng ô đó cách cũ).
Lỗi "chỉ thấy N cột / hàng", "ô trống", "khoảng trống gần bằng", "lệch xa lưới đều" = Gemini vẽ dính, thiếu / thừa hình → tạo lại
(chat mới, nhấn "generous gaps, nothing touching"); đã xem ảnh và lưới đúng (vd. một hình gồm nhiều vật rời cách xa) → `--ep`.

## Claude Desktop tự làm trên trình duyệt (người dùng 2026-11-21)

Phiên chạy trong **Claude Desktop** có Claude in Chrome (`mcp__claude-in-chrome__*`, đọc skill `anthropic-skills:chrome-browser`)
hoặc Computer use (`anthropic-skills:computer-use`) → Claude tự làm bước "thủ công" thay người dùng, trên Gemini **đã đăng nhập sẵn**
trong trình duyệt của người dùng (không đọc / chép cookie):
1. `gemini_tay.py <phiếu…>` như trên → mỗi lô: câu lệnh + danh sách đính kèm + bảng Image → tên file.
2. Mở tab mới gemini.google.com → chat mới → đính kèm đúng các file của lô (nút "+" / Upload, dán chuỗi `"địa chỉ" "địa chỉ"` vào ô File
   name) → dán câu lệnh → gửi; Gemini dừng giữa chừng → `Continue with the next image` trong cùng chat.
3. Tải từng ảnh (nút tải ảnh cỡ đầy đủ) → file về thư mục Downloads → chuyển + đổi tên vào `C:/ai3d/gemini/ra/<tên>/<góc>-<n>.png`
   theo bảng (lệnh `mv` / PowerShell; ảnh mới nhất trong Downloads theo thời gian).
4. `so` / Read ảnh → trình người dùng chọn (AskUserQuestion) → `chot`.
Không: bấm nâng cấp / trả tiền, đổi cài đặt tài khoản, xoá lịch sử chat cũ. Hết lượt tạo ảnh / Gemini báo lỗi → dừng, báo ngay.
Mỗi lô xong báo ngay (memory `bao-ngay-khi-xong`).

## Cookie (người dùng làm, một lần — lặp lại khi hết hạn)

1. Chrome → https://gemini.google.com, đăng nhập đúng tài khoản Pro.
2. F12 → **Application** → **Storage → Cookies** → `https://gemini.google.com` (không thấy thì `https://www.google.com`);
   ô lọc gõ `__Secure-1PSID`.
3. Chép **Value** của hai dòng `__Secure-1PSID` và `__Secure-1PSIDTS`.
4. Tạo `C:\ai3d\gemini\cookie.json` (**ngoài repo**):
   `{"__Secure-1PSID": "<giá trị>", "__Secure-1PSIDTS": "<giá trị>"}`
   (file xuất từ tiện ích kiểu Cookie-Editor dạng `[{"name": …, "value": …}]` cũng đọc được; hoặc biến môi trường
   `GEMINI_PSID` / `GEMINI_PSIDTS`; file khác: `GEMINI_COOKIE_FILE`).
5. `bash .claude/skills/ui-design/scripts/gemini-anh.sh kiem` → "Cookie dùng được" + danh sách model.

Thư viện tự làm mới `__Secure-1PSIDTS` và lưu ở `C:/ai3d/gemini/cache/`. Đăng xuất Gemini trên trình duyệt / đổi mật khẩu làm
cookie mất hiệu lực. **Claude không tự đọc cookie trình duyệt, không in, không chép cookie vào repo / chat**; lỗi cookie
(mã thoát 3) → chuyển nguyên hướng dẫn script in ra cho người dùng.

## Tỉ lệ so với người (bắt buộc cho ảnh làm model — người dùng 2026-11-19)

Ảnh vật đứng một mình → Gemini đoán cỡ, hay vẽ **to / sai tỉ lệ** so với nhân vật. Mọi phiếu `cong-trinh` cho Tripo:
ghi chiều cao nhân vật người chơi ở đầu phiếu; câu lệnh nêu cỡ bằng **cả mét lẫn bội số chiều cao một em bé chibi**
("stones about one third of a small child's height"); thêm góc thứ 5 **`so-co`** (cùng vật, chéo 3/4 từ nam, CÓ em bé chibi
áo hanfu xanh nhạt đứng cạnh) chỉ để người dùng duyệt tỉ lệ — **không** đưa góc này vào Tripo. Khi đặt model vào game, co theo
cỡ thật (mét) và soát lại cạnh nhân vật.

**Quy ước góc bên (người dùng 2026-11-22):** `trai` = bên TRÁI CỦA CHÍNH VẬT — camera đứng bên trái vật, mặt / mũi trước của vật chỉ sang
TRÁI ảnh; `phai` = bên phải của vật, mặt trước chỉ sang PHẢI ảnh. Câu lệnh góc `trai` ghi: "the subject's LEFT side, camera on the
subject's left, the subject's face/front pointing to the LEFT edge of the image, strict 90° profile" (góc `phai`: RIGHT side, …RIGHT
edge). Ô Tripo nạp thẳng: **Left ← `-trai`, Right ← `-phai`**. Ảnh trước 2026-11-22 theo quy ước cũ (`-trai` = nhìn từ tây, mũi chỉ
sang phải) — nhìn hướng mũi trước khi nạp. Soát ảnh Gemini: mũi `-trai` phải chỉ sang trái, không đúng → đổi tên hoán vị. `phai=lat-trai` vẫn đúng.

**Góc thẳng (người dùng 2026-11-19):** 4 góc cho Tripo phải **thẳng** — trước / sau nhìn thẳng, hai bên **nhìn ngang 90°**
(một mắt, mặt trước không lộ), không nghiêng 3/4; ảnh bên nghiêng → Tripo đắp mặt / mắt ra sau lưng (bò con). Con vật / vật
đối xứng: chỉ tạo một góc bên rồi `chot … phai=lat-trai`.
Góc **sau** của con vật nhấn mạnh đặc điểm lưng — đuôi to, cánh, lưng tròn, **không có mặt / mắt / mỏ** (câu lệnh ghi rõ "seen
from directly behind: only the back, tail and wings are visible, no face, no eyes, no beak") — để Tripo bớt chiếu mặt ra sau
(gà trắng 2026-11-20 vẫn bị 2 mắt sau lưng). Lỡ bị: `tripo.sh … --xoa-mat-sau` (skill `tai-nguyen`).

## Khối câu lệnh trong phiếu (chuẩn từ 2026-11-16)

Mục `## Câu lệnh Gemini` trong phiếu, **ngoài** khối ```` ```text ```` "Dán vào canvas" (khối lồng nhau vỡ). Câu lệnh viết
tiếng Anh (Gemini làm ảnh tốt hơn), mỗi góc một khối, đủ ý để tạo **riêng** từng ảnh:

````text
```gemini-cau-hinh
ten: su-phu                 # tên file (mặc định: tên phiếu bỏ ngày + "anh-"/"concept-")
loai: nhan-vat              # nhan-vat | cong-trinh | concept | hinh (mặc định theo tên phiếu: concept-* → concept, còn lại nhan-vat)
tham-chieu: design/models/anh/nhan-vat-truoc.png   # ảnh gửi kèm MỌI góc (giữ chất liệu / tỉ lệ)
mau: truoc                  # góc làm mẫu: tạo trước, bản chọn gửi kèm các góc sau (mặc định góc đầu; "khong" = tắt)
rieng: mat                  # góc chuẩn hoá riêng (cận mặt) — mặc định "mat"
day: 75                     # công trình: đáy vật ở 75 % chiều cao; ngang: 84 (bề ngang lớn nhất 84 %)
nen: #DDDDDD                # màu nền khi chuẩn hoá
```

```gemini chung
<đoạn chung ghép trước mọi góc: nhân vật / vật là gì, kiểu render, màu hex, nền trơn, không chữ, khung 1:1 …>
```

```gemini truoc
FRONT view, straight on, orthographic …
```

```gemini trai
tham-chieu: design/screens/Nha-ta-khoi-trai.png    # (tuỳ) ảnh kèm riêng góc này — dòng đầu khối
mau: truoc                                          # (tuỳ) đổi góc mẫu cho riêng góc này / "khong"
LEFT side view: the character's left side faces the camera, face pointing to the LEFT of the image …
```
````

Script tự thêm sau câu lệnh: câu "ảnh kèm là cùng vật ở góc khác — giữ y thiết kế" (khi có ảnh mẫu) và "Generate exactly ONE
image now…". Hình minh hoạ (`loai: hinh`): mỗi khối là một **mã hình** (`ban-do`, `gieo`…), không gửi ảnh mẫu giữa các hình —
dùng `tham-chieu:` trong cấu hình để giữ phong cách. Phiếu cũ chưa có khối → `doc` / `tao` báo lỗi: soạn thêm mục này từ phần
"Dán vào canvas" (giữ nguyên yêu cầu kỹ thuật).

## Lệnh

| Lệnh | Làm gì |
|---|---|
| `gemini-anh.sh doc <phiếu>` | đọc phiếu, in câu lệnh từng góc (không mạng) |
| `gemini-anh.sh tao <phiếu> [--ban 3] [--goc truoc,trai] [--mau truoc=2] [--thu]` | mỗi góc N bản; góc mẫu tạo trước, góc sau gửi kèm bản `--mau` (hoặc bản đã chọn / bản 1); chạy lại → đánh số tiếp, không ghi đè. `--thu`: chỉ in kế hoạch. `--nghi 20` giây giữa hai lần gọi; `--mo-hinh <tên>` (xem `kiem`) |
| `gemini-anh.sh so <tên>` | trang so sánh góc × bản → `C:/ai3d/gemini/ra/<tên>/so.png` (nhãn `góc=số`) |
| `gemini-anh.sh chot <tên> truoc=2,trai=1,sau=3,phai=lat-trai` | chép + chuẩn hoá vào `design/` (dưới); `lat-<góc>` = lật ngang bản đã chọn của góc kia |
| `gemini-anh.sh sua <tên> <góc> "<lời sửa>" [--tu 2] [--ban 2]` | gửi bản đang chọn (hoặc `--tu`) + lời sửa → bản mới cùng góc |
| `gemini-anh.sh cat <tên> [--so 1] [--luoi 5x2] [--ep]` | cắt ảnh lưới `luoi-<so>.png` thành `<mã>-<so>.png` + `luoi-so.png` để duyệt (mục "Lưới nhiều hình") |
| `gemini-anh.sh kiem` | thử cookie, in trạng thái tài khoản + model |
| `gemini-anh.sh test` | test không mạng (đọc phiếu, so sánh, chốt + chuẩn hoá ảnh giả, cắt lưới giả) |

Lỗi: mạng / timeout / Gemini trả chữ không ảnh → tự thử lại 4 lần (nghỉ tăng dần); 429 tạm chặn → nghỉ 2, 4, 6 phút; hết lượt
gói (`UsageLimitExceeded`) → dừng, ảnh đã tạo giữ nguyên; cookie → mã 3 + hướng dẫn. Đừng chạy song song hai `tao` cùng
tài khoản (dễ bị chặn); mỗi bộ 4 góc × 3 bản ≈ 12 lần gọi, ~1 phút / lần.

## Chốt — đi đâu, chuẩn hoá gì

| loai | Ra | Chuẩn hoá (Pillow + numpy, như các bộ ảnh tay trước) |
|---|---|---|
| `nhan-vat` | `design/models/anh/<tên>-<góc>.png` | tách nền loang từ mép (xám / trắng trung tính), xoá mảnh nhỏ (sao Gemini), nền trơn `nen`, PNG 1024 vuông, **chung một hệ số thu**: vật cao nhất đỉnh 10 % – đế 90 %, mọi góc đế 90 %, trục theo chân giữa ảnh; góc `rieng` (mat) vừa 80 %, căn giữa |
| `cong-trinh` | `design/models/anh/<tên>-<góc>.png` | như trên nhưng bề ngang lớn nhất `ngang` % (8 → 92 %), đáy `day` % (đỉnh không chạm mép), tâm khung giữa — khớp `xem.py --vua` |
| `concept` | `design/concept/<tên>/<góc>.png` | chỉ đổi sang PNG, giữ khung (sao Gemini nếu có → ghi chú, không vá) |
| `hinh` | `design/icons/nguon/<mã>.png` + `design/icons/xuat/<mã>.webp` (`--256` thêm `@256`) | tách nền → alpha, vật 84 % khung 512, căn giữa; xuất 160 WebP q80. Dòng `design/icons/hinh.json` (mã, nhóm, câu lệnh…) phiên chốt tự thêm |

Sau `chot`: Read lại ảnh trong `design/` (soát cắt mép / nền loang vào vật — tóc bạc, áo trắng sát màu nền: tách lỗi → chỉnh
bằng tay hoặc `sua` cho nền khác màu vật) rồi các bước chốt của `/ui-design` (CHANGELOG, LICENSES, phiếu).
