---
name: ui-design
description: Phiên THIẾT KẾ giao diện 2D Học Xá 3D — vẽ màn / thành phần HUD mới (lớp nổi trên cảnh 3D, màn Flutter như màn bài học) trên canvas theo phiếu, chốt thì xuất vào design/ và đẩy lên nhánh chính. Dùng khi người dùng gõ /ui-design, dán một phiếu "Dán vào canvas", hoặc nói "vẽ màn …", "sửa thiết kế HUD / màn …", "chốt". Cảnh 3D (bố cục, nhà, địa hình, màu trời) → /canh.
argument-hint: "[<phiếu dán vào> | <yêu cầu vẽ> | chot]"
---

# /ui-design — vẽ giao diện 2D trên canvas

Tham số: $ARGUMENTS

**Mọi câu trả lời mở đầu bằng một dòng:** `Canvas: https://claude.ai/artifact/RXpWru4i7zZtbRBdQPGhD1`

## Vai

Phiên này **chỉ** vẽ canvas và ghi thư mục `design/` (cùng trạng thái phiếu trong `docs/phieu_thiet_ke/`). **Không sửa
code ứng dụng** (`web/`, `app/`, `tool/`), không sửa sổ quy tắc — thiết kế cần đổi luật thì ghi rõ trong mục CHANGELOG,
phiên code (`/ui-apply`) hỏi người dùng rồi sửa sổ. Thường chạy ngoài VS Code; người dùng nhờ thì phiên VS Code làm thay
(ghi rõ trong mục CHANGELOG), vẫn giữ đúng vai: vẽ, cho duyệt, "chốt" rồi mới áp.

| Lệnh | Làm gì |
|---|---|
| `/ui-design <phiếu>` hoặc `<yêu cầu>` | Đọc bối cảnh, vẽ / sửa artboard trên canvas. Chưa ghi repo. |
| `/ui-design chot` (hoặc người dùng nói "chốt") | Xuất mọi thứ đã vẽ vào `design/`, commit, đẩy lên nhánh chính. |

Không thuộc skill này: cảnh 3D → `/canh` · model .glb → `/tai-nguyen` · nghiên cứu phong cách → `/khao-cuu`.

**Phiếu ảnh concept bối cảnh / kiến trúc** (`docs/phieu_thiet_ke/*-concept-*.md`, `decisions/0006-anh-concept-truoc.md`,
2026-11-16): skill này nhận như phiếu ảnh 4 góc — tạo bằng Gemini (mục dưới), người dùng chọn / sửa tới khi ưng;
"chốt" → ảnh vào `design/concept/<tên>/*.png` (chuẩn hoá: PNG, tên theo góc trong phiếu), mục `design/CHANGELOG.md`
(loại: concept, đáp phiếu …), trạng thái phiếu `đã chốt`, dòng ảnh trong `design/models/LICENSES.md` (công cụ Gemini, ngày).
Sau đó phiên `/canh` / `/lead` mới dựng theo ảnh.

## Phiếu ảnh — Claude tự chạy Gemini (2026-11-16, V-98)

Phiếu ảnh 4 góc (`*-anh-*.md`), concept (`*-concept-*.md`), hình minh hoạ: **Claude tự tạo ảnh** bằng
`bash .claude/skills/ui-design/scripts/gemini-anh.sh` (thư viện không chính thức `gemini_webapi`, cookie Gemini Pro của người
dùng ở `C:/ai3d/gemini/cookie.json` — người dùng đã chọn, đã biết rủi ro). Người dùng **chỉ chọn bản**. Chi tiết, dạng khối
câu lệnh, cách lấy cookie: `references/gemini.md`. Chạy được ở phiên VS Code (người dùng nhờ) lẫn phiên thiết kế có shell.

1. Phiếu phải có mục `## Câu lệnh Gemini` (khối ```` ```gemini-cau-hinh ````, ```` ```gemini chung ````, ```` ```gemini <góc> ````).
   Phiếu cũ chưa có → soạn từ "Dán vào canvas" (giữ nguyên yêu cầu kỹ thuật), ghi vào phiếu. Kiểm: `gemini-anh.sh doc <phiếu>`.
2. `gemini-anh.sh tao <phiếu> --ban 3` (nền, `run_in_background`; ~1 phút / ảnh). Nhân vật / công trình nên làm hai đợt:
   `--goc truoc` → người dùng chọn → `--goc trai,sau,phai --mau truoc=<số>` (các góc sau gửi kèm bản đã chọn → cùng một vật).
   Lỗi cookie (mã 3) → chuyển nguyên hướng dẫn script in cho người dùng, dừng. **Không** tự tìm / đọc cookie trình duyệt.
3. `gemini-anh.sh so <tên>` → Read `C:/ai3d/gemini/ra/<tên>/so.png`, soát theo phiếu (góc đúng phía, đủ chi tiết, không chữ,
   nền trơn, tỉ lệ khớp nhau) → trình người dùng bằng **AskUserQuestion** (mỗi góc một câu, lựa chọn = số bản + "sửa" +
   "tạo thêm"; kèm nhận xét ngắn từng bản). Không tự quyết thẩm mỹ.
4. Chưa ưng → `gemini-anh.sh sua <tên> <góc> "<lời sửa tiếng Anh>"` hoặc `tao … --goc <góc>` thêm bản → quay lại bước 3.
   Quy ước bên (2026-11-22): `trai` = bên trái của chính vật, mặt chỉ sang TRÁI ảnh; `phai` = mặt chỉ sang PHẢI ảnh (soát hướng mũi ở bước này).
   Hai góc nghiêng gần đối xứng hỏng một bên → `phai=lat-trai` khi chốt (lật ngang).
5. Người dùng "chốt" → `gemini-anh.sh chot <tên> truoc=2,trai=1,…` (chép + chuẩn hoá vào `design/models/anh/`,
   `design/concept/<tên>/` hoặc `design/icons/nguon|xuat/` theo loại) → Read lại ảnh ra → các bước **Chốt** dưới như cũ:
   mục `design/CHANGELOG.md`, dòng `design/models/LICENSES.md` công cụ **"Google Gemini (gemini_webapi 2.1.1, gói Pro, tự động)"**
   + bản chọn + chuẩn hoá (script in dòng gợi ý), hình minh hoạ thêm dòng `design/icons/hinh.json`, trạng thái phiếu.
   Câu lệnh đã dùng nằm trong `C:/ai3d/gemini/ra/<tên>/tao.json` — ghi tóm tắt vào mục CHANGELOG (không chép cookie / đường dẫn cache).

Từ nay phiếu ảnh mới (`/tai-nguyen`, `/canh` bước 0, `/ui-apply phieu`) soạn kèm mục `## Câu lệnh Gemini` theo `references/gemini.md`.

## Trước khi vẽ — đọc

1. Phiếu: người dùng dán, hoặc `docs/phieu_thiet_ke/*.md` có trạng thái `chờ thiết kế`.
2. `design/tokens/design_tokens.json` — chỉ dùng màu, chữ, bo góc, khoảng cách ở đây; token mới thì thêm vào và ghi lý do.
   Chất liệu đã chọn cho HUD + màn: **C "ngọc bích · lụa"** (nền sương `mist`, kính sương `frost*`, chữ `slate`, nút
   chính `jade`); vàng `gold` chỉ để trang trí — chữ vàng trên nền sáng không đủ tương phản.
3. `design/docs/components.md` — dùng lại thành phần đang có trước.
4. `design/docs/screen_specs.md` — mục của màn liên quan (nếu đã có).
5. `docs/testing/quy_tac/<NHOM>.md` (mục lục `quy_tac.md`) — luật `R-…` mà phiếu nêu, chỉ file nhóm đó; thiết kế không được trái luật đã chốt (`đúng`).
6. Phong cách cổ trang: hồ sơ trong `docs/tham_khao/` (chưa có mà cần "đúng chất" → gợi ý `/khao-cuu` trước).

## Vẽ

- Canvas đã có — luôn dùng đúng link trên, không tạo canvas mới. Đọc `project/canvas.json` của canvas trước khi
  thêm artboard; làm theo hướng dẫn của loại Design khi đọc canvas.
- Mỗi màn hai artboard: `<Man>-doc.dc.html` 390×844 và `<Man>-ngang.dc.html` 844×390 (app xoay tự do), thêm
  artboard cho từng trạng thái phiếu yêu cầu. Vẽ vùng an toàn (gạch chéo): tai thỏ / thanh trạng thái trên 47 + dưới
  34 (dọc), hai bên 47 + dưới 21 (ngang).
- Giao diện tiếng Việt; chữ Hán Noto Serif SC; pinyin Lora. **Chữ Hán chỉ ở nội dung học** (thẻ, ôn, Đấu chữ, sách) —
  tiêu đề, tên nơi, ấn son, chữ trang trí chỉ tiếng Việt (R-HUD-4, người dùng 2026-11-14). Cảnh 3D không vẽ trên canvas 2D — dùng nền `scene-bg` /
  `mist` hoặc ảnh chụp Canvas 3D (`?chup`, xem `/canh`) làm nền giữ chỗ.
- Màn Flutter (vd. màn bài học): vẽ như màn web; phiên code dựng bằng widget theo số đo + token (font Flutter đóng gói
  sẵn — `web/scripts/fonts-app.mjs`).
- Chưa "chốt" thì **không commit gì**. Người dùng xem và góp ý trực tiếp trên canvas.

## Chốt

1. Mã mục mới: `<YYYY-MM-DD>.<số>` (số tiếp theo trong ngày, xem `design/CHANGELOG.md`). Mục cũ hơn 2026-11-17 ở `design/CHANGELOG-luu-tru-2026-11.md`.
2. Xuất canvas: đọc `project/canvas.json` và các artboard đã đổi → ghi vào `design/source/` (cùng tên file).
3. Ảnh: chụp artboard đã chốt vào `design/screens/<Man>-doc.png`, `-ngang.png` nếu công cụ cho phép (màn Flutter đã
   dựng: golden test nạp font thật); không được thì ghi "chưa có ảnh" trong đặc tả.
4. `design/docs/screen_specs.md`: thêm / sửa mục `## <Màn>` theo mẫu trong file (bố cục dọc + ngang, trạng thái,
   số đo theo token, chuỗi, luật `R-…`).
5. Thành phần mới → `design/docs/components.md`. Token mới / đổi → `design/tokens/design_tokens.json`.
6. Chuỗi mới → `design/l10n/vi.arb` (`"<khoá>": "<chữ>"`).
7. `design/CHANGELOG.md`: mục mới ở trên cùng — loại (token · chuỗi · giao diện · luồng/luật · dữ liệu), màn, phiếu
   đáp ứng, file đổi, luật bị chạm (nếu thiết kế cần đổi luật: ghi rõ đề xuất).
8. Phiếu đáp ứng: giữ `chờ thiết kế` (phiên code đóng phiếu khi áp xong), thêm dòng `- Đã vẽ: <mã>`.
9. `git add design/ docs/phieu_thiet_ke/` (chỉ file của mình) → commit `design <mã>: <tóm tắt>` → đẩy lên `main`.
10. Báo: mã, màn đã chốt, nhắc người dùng mở VS Code chạy `/ui-apply`.
