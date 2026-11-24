# Long Cung — công trình thuỷ phủ (水晶宮 · 東海龍宮) cho vùng `bong-lai`
- Ngày: 2026-11-24 · Khu: Long Cung (cảnh `design/scene/bong-lai.json`, HSK 4) · Trạng thái: tham khảo, chưa chốt — dùng cho
  phiếu `docs/phieu_thiet_ke/2026-11-24-concept-long-cung-cong-trinh.md` và kế hoạch `docs/tasks/2026-11-24-long-cung-cong-trinh.md` (V-275).
- Thay phần "bố cục / kiến trúc" của `bong-lai.md` (hồ sơ cũ là Bồng Lai trên mây — vùng đã đổi thành đáy biển từ V-110); màu
  đáy biển giữ theo `design/concept/cung-ngoc-day-bien/` và R-HANH-10.

## Một câu

Long Cung là **một kinh thành nhỏ dưới nước** chứ không phải một vỏ ốc giữa bãi cát: có **cổng bài phường**, **trục đường
ngự** dẫn qua **quảng trường có lầu chuông – lầu trống** tới cửa **Thuỷ Tinh Cung** (Cung Vỏ Sò), hai bên trục là **các
"nha môn" của quần thần thuỷ tộc** — mỗi chủ trò giữ một công trình hợp chức vụ (thừa tướng có thuỷ tạ, tướng có doanh trại,
công chúa có lầu ngọc, lính tuần có chòi canh). Đọc được "đây là một nơi có tổ chức, có người ở" ngay từ bãi hạc.

## Truyện gốc — dùng gì cho cảnh

Nguồn chính: *Tây Du Ký* hồi 3 (Ngộ Không xuống Đông Hải xin binh khí). **Tóm theo nguyên tác, chưa đối chiếu lại bản gốc
trong phiên này** — đối chiếu `zh.wikisource.org/wiki/西遊記/第003回` trước khi đưa chi tiết vào lời thoại.

| Chi tiết truyện | Thành vật trong cảnh |
|---|---|
| Đông Hải Long Vương **Ngao Quảng** ở **Thuỷ Tinh Cung** (水晶宮); quần thần là **tôm binh cua tướng** (蝦兵蟹將), có quy (rùa) làm quan văn | Cung Vỏ Sò = Thuỷ Tinh Cung (Long Vương để dành, chưa đặt); các chủ trò là quần thần → mỗi người một "nha môn" quanh cung |
| Dạ xoa tuần biển gặp Ngộ Không trước tiên rồi về báo | **chòi canh tuần biển** ở rìa (Tôm Binh Tuần Biển) — người lạ tới là lính tuần thấy trước |
| Long Vương bày binh khí thử (đao, xoa, kích) — không vừa | giá binh khí ở **thuỷ trại** (Cua Tướng) — khối gậy / kích đầu tròn, không nhọn |
| Cột sắt **Định Hải Thần Châm** trong kho biển (海藏), toả sáng; Ngộ Không lấy đi | **bệ đá tròn trống có lỗ cắm** giữa quảng trường, quanh bệ vết sáng mờ — "nơi cây cột thần từng đứng" (vật kể chuyện, không chữ) |
| Ngộ Không đòi giáp, Long Vương **đánh chuông vàng, gõ trống sắt** gọi ba em Nam / Bắc / Tây Hải tới | **lầu chuông + lầu trống** hai bên quảng trường (đúng bố cục cung / miếu: chuông đông, trống tây) |
| Minh châu, san hô là báu vật Long Cung (quy ước truyện cổ, "thất bảo") | đèn **minh châu** trên trụ dọc trục; **cây san hô lớn** làm "cây" của phố |

Không chép tạo hình Long Cung của phim / hoạt hình cụ thể nào (như phiếu chủ trò) — chỉ lấy truyện + quy ước mỹ thuật chung.

## Quy ước mỹ thuật cổ trang cho thuỷ phủ

- Tranh minh hoạ / tranh Tết vẽ Long Cung **như cung điện nhân gian dựng dưới sóng**: mái cong ngói lưu ly, cột cuốn rồng
  (蟠龍柱), bài phường trước cửa, bậc nhiều tầng — rồi thêm chất biển (san hô, vỏ sò, ngọc, rong). Game hoạt hình mềm dịch
  thành: **khung kiến trúc cổ trang quen** (đình, lầu, bài phường — đã có code) + **vật liệu biển** (cột san hô, mái xà cừ,
  chóp ngọc trai, viền vỏ sò).
- **Thứ bậc màu**: vàng chỉ ở viền (Long Vương là vua biển nhưng dưới Thiên Đình; vàng mái để Chưởng Môn Điện — `bong-lai.md`
  "Quy chế"). Mái công trình phụ: **lam ngọc / lục ngọc** (ngói lưu ly chốn thuỷ), riêng lầu của Long Nữ **tím xà cừ**; cột
  **san hô đỏ** thay cột son; nền **đá xà cừ kem**.
- **Cột rồng** là dấu hiệu "cung vua" mạnh nhất, đọc được từ xa — dùng cho quảng trường trước cửa cung, không rải khắp.
- **Phố có nhịp**: cổng → phố nhỏ → quảng trường → cung (như trấn: cổng → phố → quảng trường → điện). Nhà trang trí kín
  cửa (không vào) là đủ cho cảm giác "có phố".

## Bố cục (hệ toạ độ cảnh; nhân vật 2,1 m; Cung Vỏ Sò tâm (4; 4) nền r 10)

Xem hai phương án trong kế hoạch V-275. Khung chung: trục ngự gần **thẳng bắc – nam** x ≈ 1…2 từ bãi hạc (0; 39) tới bậc
cung (1; 13); **quảng trường** trước cung; bốn nha môn **tách khỏi trục 18–24 m**, mỗi khu một hướng (tây bắc · tây nam ·
đông bắc · đông nam), nối trục bằng lối nhánh.

## Số đo đề xuất (khối low-poly)

| Công trình | Kích thước (m) | Dựng | Màu |
|---|---|---|---|
| Cổng Long Cung (bài phường 3 gian 4 trụ 3 mái) | rộng 9, gian giữa 3,6, cao 6,2; trụ ∅ 0,55 | `gates[]` kiểu bài phường có sẵn, **biển để trống** (cần cờ "không biển") | trụ san hô `#D9776A`, chân trụ xà cừ `#F4E9DC`, mái lam ngọc `#3F8F9A`, viền kim `#D4A64A`, chóp ngọc trai trắng trên mái giữa |
| Phố San Hô (2–4 nhà ốc kín) | mỗi nhà ∅ 3–4, cao 3–3,5 | thu nhỏ hình ốc của Cung Vỏ Sò (×0,3–0,35) + cửa vòm khép rèm rong | dải kem / hồng / tím như cung, mỗi nhà lệch màu |
| Quảng trường Thuỷ Tinh | nền tròn ∅ 14, cao 0,15, viền cuội | đĩa nền (như `stoneYard`) | xà cừ `#EFE6D2` + vân tròn hồng nhạt `#F2C6C2` |
| Cột rồng ×6–8 | cao 4, ∅ 0,5; rồng = vòng xoắn 3 vòng + đầu khối | prop mới, instancing | thân san hô / ngà, rồng lục ngọc `#4FA6A0` |
| Lầu chuông / lầu trống | đình 4 cột 3 × 3, cột 2,6, mái chóp; chuông ∅ 0,9 cao 1,1 / trống ∅ 1,1 | `dinh` (sides 4) đổi màu + prop chuông / trống mới | mái lam ngọc, chuông vàng đồng `#D4A64A`, trống đỏ san hô |
| Bệ Định Hải (bệ trống) | ∅ 2,4 cao 0,6, lỗ tròn ∅ 0,5 | prop mới (trụ + vòng) | đá xám lục `#7D9C98`, vòng sáng mờ |
| Đèn minh châu ×8–12 | trụ cao 1,6 + cầu ∅ 0,35 | `den-da` đổi hình đỉnh (cầu) hoặc prop mới | trụ san hô, cầu trắng sáng `#FFF6E0` (lanternGlow) |
| Cây san hô lớn ×6–10 | cao 3–5, tán ∅ 2–3 | `corals` thêm trường `scale` (nhánh trụ to) | ba màu san hô sẵn có |

Công trình riêng từng chủ trò — xem bảng trong kế hoạch V-275 (Thuỷ Tạ Câu · Thuỷ Trại · Ngọc Các · Chòi Tuần Biển).

## Sai thường gặp cần tránh

- **Chữ trên biển cổng / bài phường** ("水晶宮", "龍宮") — cấm (R-HUD-4); biển để trống hoặc khắc hoa văn sóng.
- **Mái vàng / dát vàng toàn bộ** vì "cung vua" — phá thứ bậc; vàng chỉ ở viền, chuông.
- **Thành Atlantis kiểu Tây** (cột Hy Lạp, mái vòm tròn kính, đinh ba) hay thành nàng tiên cá — Long Cung là cung điện Trung
  Hoa dưới nước: mái cong, cột rồng, bài phường.
- **Đặt công trình to chắn trục nhìn** từ bãi hạc tới Cung Vỏ Sò — cung phải luôn thấy ở cuối trục.
- **Rồng dữ / răng nanh** trên cột — rồng tròn trịa, mắt tròn, dễ thương như NPC.
- **Mọi công trình cùng một màu san hô** → rối; mỗi nha môn một màu nhận diện trùng màu vòng cát sáng của trò (lam ngọc ·
  cam san hô · tím xà cừ · hồng đào).

## Nguồn

- *Tây Du Ký* hồi 3 — https://zh.wikisource.org/wiki/西遊記/第003回 — Ngộ Không xuống Đông Hải, Thuỷ Tinh Cung, tôm binh cua tướng,
  Định Hải Thần Châm, chuông vàng trống sắt gọi ba Long Vương (*tóm theo nguyên tác, chưa mở lại nguồn trong phiên này*).
- Dragon King — Wikipedia — https://en.wikipedia.org/wiki/Dragon_King — Tứ Hải Long Vương, Ngao Quảng Đông Hải, cung pha lê (*như trên*).
- Quy ước cột cuốn rồng, bài phường, lầu chuông – lầu trống: `docs/tham_khao/cong-trinh-noi-bat.md`, `kien-truc-chuan.md` (hồ sơ có sẵn).
- Bảng màu đáy biển: `design/concept/cung-ngoc-day-bien/toan-canh.png`, R-HANH-10.
