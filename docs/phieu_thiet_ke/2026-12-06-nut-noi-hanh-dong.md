# Phiếu: Nút nổi hành động (truyền tống / Ngồi / Nói chuyện / Vào nhà…) — làm lại cho chuyên nghiệp
- Trạng thái: đã áp (2026-12-06.5)
- Đã vẽ: 2026-12-06.5
- Đợi bởi: V-340
- Nguồn: người dùng 2026-12-06 "các nút nhấn khi truyền tống đang chưa chuyên nghiệp"; chốt làm lại **mọi** nút nổi cùng kiểu, **chọn kiểu bằng ảnh mẫu Gemini trước** (3 hướng), rồi mới áp code.
- Ảnh hiện trạng: `docs/tasks/anh/V340-nut-hien-tai.png` (viên thuốc xanh rêu đậm + icon cuộn giấy + chữ trắng "Về Thôn Hạnh Hoa", huy hiệu phím "E" xám chìa ra góc trái, mũi nhọn dưới; phía sau lộ biểu tượng thế giới khác có số "1" chồi lên → rối).
- Nơi lưu khi chốt: `design/concept/nut-noi-hanh-dong/` (nháp `C:/ai3d/gemini/ra/nut-noi-hanh-dong/`).

## Hiện trạng — mọi nút nổi cùng kiểu (tìm trong code)

Chung: CSS một khối `web/src/style.css:209-226` (`#talk,#seat,#feed,#biaLoa,#exit,#guide` — `position:fixed`, `translate(-50%, -100% - 10px)`, cột: nút + mũi nhọn `.tip`
8 px + (tuỳ) nhãn tên `.who`); nút cao 46, viên thuốc `--jade` (#2B5446), chữ trắng 15/700, viền `--frost-line`, bóng 0 6 16; hình minh hoạ 28 bên trái
(`.hinh`); huy hiệu phím gắn bởi `ganPhim(btn,'hanhDong')` (`web/src/ui/phimNho.ts`, phím **E**, R-DIEU-9/10 — chỉ hiện trên máy tính). Ẩn khi `body.talking`,
`body.map-open`, `body.at-table`. Chọn nút nào ăn phím E: `web/src/zones/nutE.ts` (ưu tiên NPC có dấu "!"/"?", rồi gần nhất).

| Nút | Hiện khi | Chữ | Icon | Phím | Đặt ở đâu | File |
|---|---|---|---|---|---|---|
| Truyền tống / cổng bấm nút | đứng trong vòng cổng (R-HANH-4) | "Đi <nơi>", "Về <nơi>" (vd. "Về Thôn Hạnh Hoa", "Về Khởi Nguyên Trấn", "Đi Trúc Lâm"), "Về nhà", "Vào nhà", "Ra sân" | cuộn bản đồ `ban-do` · mái nhà `ve-nha` · cánh cửa `ra-san` (28) | E | nổi **trên đầu nhân vật** (bám chân + 1,95 m; chạm nhãn tên thì dời xuống) | `web/src/ui/exitButton.ts`, `web/src/scene/portals.ts` (~144-160, chữ), `web/src/vaoNha.ts` |
| Vào nhà (nhà chính) | đứng trong vòng sáng nhỏ trước cửa (R-NHA-1) | "Vào nhà" | cánh cửa | E | cùng nút truyền tống (#exit) | `web/src/vaoNha.ts` |
| Ngồi | gần ghế / bệ / chỗ ngồi (R-NGOI-1) | "Ngồi" (nhãn theo loại chỗ, `SEAT_LABEL`) | `ngoi` (28) | E | nổi **phía trên chỗ ngồi** (chân + 1,3 m); tránh nút Nói chuyện (cách ≥ 8 px) | `web/src/ui/seatButton.ts`, `web/src/zones/seats.ts` |
| Nói chuyện | gần NPC (R-NPC-2) | "Nói chuyện" + dưới là nhãn tên NPC (`.who`, có thể có chữ Hán tên NPC — nội dung học) | bong bóng thoại (SVG 20) | E | nổi **trên đầu NPC** | `web/index.html:66`, `web/src/ui/dialogBox.ts`, `web/src/player/npc.ts` |
| Cho cá ăn | cạnh khe bậc thuỷ tạ Mặc Trì (R-AO-1) | "Cho cá ăn" | hình minh hoạ 28 | E | nổi trên khe bậc | `web/src/ui/choCaButton.ts` |
| Nghe lại bia | gần bia ngâm (R-AM-8) | không chữ (chỉ loa) | loa | E | nổi trên bia | `web/src/zones/bieuCam.ts` / `#biaLoa` (`index.html:110`) |
| Cách chơi (Kỳ Văn Uyển) | gần biển tên trò (R-GIAO-2) | "Cách chơi" + nhãn tên trò | dấu hỏi trong vòng (SVG) | E | trên biển tên trò | `web/index.html:72`, `web/src/ui/guide*` |
| (cùng kiểu, ghép riêng, soát khi áp) | vườn rau / nông trại / hái măng (R-VUON-2, R-NONG-1, R-MANG) — nút riêng ở chỗ riêng | "Gieo", "Thu hoạch", "Hái măng"… | hình minh hoạ | — | nổi tại vạt đất / bụi | `web/src/ui/gardenFloat.ts`, `khoNongButtons.ts`, `mangHud.css` |

Không thuộc phiếu này (giữ nguyên): cụm nút tròn góc dưới phải (Nhảy / Chào / Tĩnh toạ — `#actions`), nút Ngồi ôn thanh công cụ, nút đóng bản đồ.
Thiết kế liên quan đã chốt: `design/docs/components.md` dòng 45 (Nói chuyện `HUD-hanh-dong-*`), 94 (Ngồi / Vào bàn `NutNgoi-*`), 112 (Ngồi ôn),
phiếu cũ `2026-11-13-nut-hanh-dong.md`, `2026-11-13-nut-ngoi.md`; token `design/tokens/design_tokens.json` (jade #2B5446, on-jade #FFFFFF, frost
rgba(244,247,246,.82), gold #D4A64A, lacquer #A8322A, jade-press).

## Dán vào canvas

```text
PHIẾU THIẾT KẾ — Nút nổi hành động (Học Xá 3D) — LÀM LẠI MỌI NÚT CÙNG KIỂU

Màn: lớp HUD nổi trên cảnh 3D, màn NGANG 844×390 là chính (dọc 390×844 phải vẫn dùng được).
Vấn đề: nút nổi hiện tại (viên thuốc xanh rêu đậm, chữ trắng, huy hiệu phím E xám chìa ra góc, mũi nhọn) trông thô, chưa chuyên nghiệp;
trên nền đêm / có biểu tượng khác phía sau thì rối.
Cần gì: MỘT kiểu nút nổi duy nhất cho mọi hành động gần vật: truyền tống ("Về Thôn Hạnh Hoa", "Đi Trúc Lâm", "Về nhà"), "Vào nhà",
"Ngồi", "Nói chuyện" (kèm nhãn tên NPC), "Cho cá ăn", "Cách chơi"; chữ ngắn tiếng Việt, một nút một ý, icon nhỏ hợp nghĩa (cuộn bản đồ / mái nhà /
cánh cửa / ghế / bong bóng thoại / cá / dấu hỏi), gợi ý phím E tinh tế cho bản máy tính (điện thoại không có), mũi chỉ xuống vật, đọc rõ trên
cả nền tuyết sáng lẫn nền đêm tối.
Chọn 1 trong 3 hướng (xem ảnh mẫu Gemini), rồi vẽ đủ: bình thường / đang nhấn / vô hiệu (đang bận) · có và không có huy hiệu phím · chữ dài nhất
("Về Khởi Nguyên Trấn") · cặp "Nói chuyện" + nhãn tên · hai nút gần nhau (Ngồi + Nói chuyện, cách ≥ 8 px) · cạnh safe area.
Luật: R-HANH-4, R-NGOI-1, R-NPC-2, R-DIEU-9/10 (phím E), R-MAN-1 (safe area), R-HUD-4 (chữ trên nút chỉ tiếng Việt — không chữ Hán).
Dùng lại: token jade / on-jade / frost / frost-line / gold / lacquer; nút tròn trắng + nhãn viên thuốc của HUD hiện có (components.md) — đồng bộ, không lạ.
Không dùng: dải gợi ý viên thuốc trắng đỉnh màn.
```

## Câu lệnh Gemini

```gemini-cau-hinh
ten: nut-noi-hanh-dong
loai: concept
tham-chieu: docs/tasks/anh/V340-nut-hien-tai.png, design/screens/NutHanhDong-khong-nhan.png, design/screens/HinhMinhHoa-HUD-doc.png, design/models/anh/nhan-vat-truoc.png
mau: khong
ty-le: 16:9
```

```gemini chung
Game UI mockup (screenshot style), LANDSCAPE 16:9 phone screen of a cozy children's mobile game set in a gentle Chinese fairy-tale (xianxia) countryside in soft low-poly clay 3D (matte rounded shapes, warm muted colours, soft light; same look as the attached HUD pictures). Attached pictures: FIRST = our CURRENT floating action button (a dark moss-green pill with a paper-scroll icon, white text "Về Thôn Hạnh Hoa", a small grey square "E" key badge sticking out of its left corner and a sharp pointer under it — it looks crude, cluttered and unprofessional; do NOT copy it); SECOND and THIRD = our approved HUD style (round white frosted-glass buttons and small frosted pill labels, jade green #2B5446, gold #D4A64A, lacquer red #A8322A); FOURTH = the small chibi hero (a child disciple in a pale-blue hanfu) seen in the scene. Redesign the floating world-space action buttons that hover above a character or object. ONE single image: split the screen into a clean 2x2 arrangement of four small game-scene crops (each crop is a piece of the same 3D yard, with the chibi hero standing in it and the button floating just above the hero's or the object's head, a tiny pointer or soft tail pointing down at it): (1) top-left, bright snowy daytime yard, a TELEPORT button reading "Về Thôn Hạnh Hoa" with a small rolled-map icon; (2) top-right, same bright yard, a button reading "Nói chuyện" with a small speech-bubble icon floating above a friendly old village NPC, with a small frosted name label "Trưởng làng" under the button; (3) bottom-left, dark night yard with lanterns, a button reading "Ngồi" with a small seat icon above a stone bench; (4) bottom-right, night yard, a button reading "Vào nhà" with a small door icon in front of a small wooden house door. In every crop show a very refined keyboard hint for desktop: a small neat "E" key cap sitting INSIDE the button at its right end (not sticking out). Rules for ALL buttons: ONE consistent button style across all four crops, text in clean legible Vietnamese sans-serif with correct diacritics exactly as quoted, NO Chinese characters anywhere on the buttons, one button = one idea, uncluttered, no extra icons or numbers behind, high contrast and readable on both the bright snow and the dark night, button height about 46 px on a 844x390 screen, soft drop shadow, no watermark, no other HUD elements, no extra text. Overall image must show the four crops with thin gaps, all in the same style.
```

```gemini huong-a-giay-do
Draw STYLE A, "Cream rice-paper pill": the buttons are warm cream / ivory rice-paper (xuan paper) pills with a very thin antique-bronze-gold (#D4A64A) outline and a faint paper-fibre texture, dark ink-brown text (#3A2E26) and a small round jade-green (#2B5446) icon medallion on the left holding the white line icon; the "E" key cap is a tiny round-cornered bronze-outlined square on the right end; a small cream triangular tail points down. Elegant, gentle, calligraphy-scroll feeling, but still a clean modern game button.
```

```gemini huong-b-bang-go-son
Draw STYLE B, "Red-lacquer wooden plaque": the buttons are small red-lacquer (#A8322A) wooden signboard plaques with gently curved corners, a thin darker wood rim and a fine gold (#D4A64A) inner line, golden-yellow text (#F2D58A) with a subtle emboss, a small gold line icon on the left; the "E" key cap is a small gold-rimmed dark-wood square on the right end; a tiny carved-wood pointer tail points down. Traditional temple-signboard feeling but clean, tidy and legible, not ornate.
```

```gemini huong-c-ngoc-bich-kim
Draw STYLE C, "Translucent jade glass": the buttons are minimalist translucent jade-green frosted-glass pills (jade #2B5446 at about 70 percent opacity with blur, soft inner glow), a very thin gold-foil (#D4A64A) hairline outline, crisp white text, a thin white line icon on the left inside a faint round glow; the "E" key cap is a tiny translucent rounded square with a thin white outline on the right end; a small frosted tail points down. Modern, airy, minimal, matches the round frosted-glass HUD buttons.
```

## Người dùng chọn

- Hướng chọn: **A · giấy kem** (người dùng 2026-12-06) — ảnh `design/concept/nut-noi-hanh-dong/`; vẽ đủ trạng thái ở 2026-12-06.5.
- Sau khi chọn: `/ui-design` vẽ đủ trạng thái trên canvas (artboard `NutNoi-*`), chốt vào `design/` → `/ui-apply` sửa `style.css` khối `#talk,#seat,…`, `exitButton.ts`, `seatButton.ts`, `choCaButton.ts`, `phimNho.ts` (huy hiệu E) và các nút ghép riêng (vườn / nông / măng).
