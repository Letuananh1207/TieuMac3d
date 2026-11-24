# V-267 — Bố trí lại NPC ở Cung Ngọc Đáy Biển (đề xuất, chờ người dùng chọn)

Người dùng (2026-11-24): "điều chỉnh lại vị trí của các npc trong map cung ngọc đáy biển, cảm giác hiện tại là quá tập
trung tại 1 chỗ và hướng đang bất tiện".

Đặc tả: `design/scene/bong-lai.json` — mỗi chỗ trò sửa **ba nơi cùng toạ độ**: `npcs[]` (NPC), `troTuVung[]` (chỗ vào,
`rotY` giữ 0 — chỉ dùng cho biển gỗ khi không có NPC), `chuTro.cum[]` (cụm vật, `rotY` = hướng NPC). Hướng: `rotY` 0 = nhìn
+z (về phía bãi hạc / camera lúc mới vào); cụm vật dựng sau lưng NPC, phía trước để trống.

## Đã chọn: phương án B (người dùng 2026-11-24) — đã áp

- json, sổ luật (R-TRO-1, R-NPC-12), `cungNgoc.test.ts` theo bảng B dưới. Bỏ dời san hô (17; 20) của A (giữ chỗ cũ); cột
  bong bóng Bãi Trai đi theo Bãi Trai → (9,6; 24).
- Nhược 1 đã sửa: san hô `seaFloor.corals` r 2 (−9,5; 32) → **(−14,5; 33)** — ra khỏi tầm nhìn bãi hạc → Quy Thừa Tướng (ảnh
  `anh/V267-B-nguoi.jpg` chụp lại: thấy trọn). NPC không dời.
- Nhược 2 đã kiểm: tên khu chỉ dùng cho mảng tô + nhãn trên bản đồ lớn và dòng "nơi đang ngồi" (`main.ts`), theo hình chữ nhật
  `site.areas`. Khu "Hang Cá" là x −22 … −6, z 2 … 26 — Bến Câu (−11; 28) và chỗ đứng trước mặt (−9,3; 29) nằm **ngoài** (phía
  nam), không bị gọi là "Hang Cá"; "bãi cát tây" chỉ là tên mô tả trong tài liệu. Không đổi ranh khu; có test giữ điều này.
- Ví dụ "giữa bãi cát đông (11; 24) đi qua được" đổi thành (13; 22) — (11; 24) giờ sát vỏ trai của Bãi Trai (8; 26).

~~Trên nhánh, json đang ở phương án A~~ (bản đề xuất ban đầu, giữ để tra).

## Bản đồ hiện trạng

- Xuất phát (−1,25; 39) trên bãi hạc tròn (0; 39), phía nam. Tới từ Chợ Đêm: cổng (−9; 42,2), đứng (−5; 41,8).
- Lối cát duy nhất: (−8,4; 41,2) → (0,7; 14,4), chéo từ tây nam lên bậc tím cửa Cung Vỏ Sò.
- Cung Vỏ Sò tâm (4; 4), nền tròn r 10 (x −6 … 14, z −6 … 14) — chiếm cả phía bắc.
- Bãi cát tây (khu Hang Cá): (−13; 23) r 6, (−10; 15) r 4,5, (−17; 15) r 4,5. Bãi cát đông (Sân Cát Trắng): (6; 32) r 7,
  (11; 24) r 7, (17; 16) r 6, (9; 14) r 5. Hang đá (chặn): (−18; 7), (−9,5; 1,5), (22,5; 13), (24; 2,5), (−23,5; 21).
  Vỏ trai (chặn): (−21; 28), (−6; 9), (22; 31). Ranh đi được x −28 … 32, z −12 … 48.

**Vì sao bất tiện** (ảnh `anh/V267-hien-trang.jpg`):
1. Cả 4 chủ trò nằm trong một dải hẹp sát chân Cung Vỏ Sò (z 8 … 22) — khoảng cách gần nhất chỉ 8,2 m (Án Ngọc ↔ Hang Cá)
   và 8,4 m (Bến Câu ↔ Bãi Trai); từ bãi hạc nhìn lên thấy một cụm người dồn ở cuối lối, nửa nam bản đồ (hai bãi cát lớn) trống.
2. Hướng: ba NPC `rotY` 0 nhìn thẳng nam, không nhìn về lối đi; Cua Tướng + Long Nữ đứng hai bên đầu lối sát bậc cửa, Quy
   Thừa Tướng / Tôm Binh ở phía đông nhìn lệch — người chơi đi theo lối thấy nghiêng / bên hông, phải vòng ra trước mới gặp mặt.

## NPC trong `npcs[]` (đủ cả 6)

| # | NPC | Vai | Hiện trạng | Đi theo |
|---|---|---|---|---|
| 1 | `quy-thua-tuong` (ngồi) | chủ trò Bến Câu — Câu cá | (11; 21,8) 0° | chỗ trò |
| 2 | `cua-tuong` | chủ trò Hang Cá — Đưa cá | (−9,5; 8) 0° | chỗ trò |
| 3 | `tom-binh` 0,6 "chao" | trang trí, đứng trái Cua Tướng | (−10,8; 8,3) 15° | lệch (−1,3; 0,3) theo hệ cụm, hướng cụm +15° |
| 4 | `tom-binh` 0,6 "vot" | trang trí, đứng phải Cua Tướng | (−8,2; 8,3) −15° | lệch (+1,3; 0,3) theo hệ cụm, hướng cụm −15° |
| 5 | `long-nu` | chủ trò Án Ngọc — Xâu ngọc | (−3; 13) 0° | chỗ trò |
| 6 | `tom-binh` 0,85 "oc" | chủ trò Bãi Trai — Mò ngọc | (16; 15) −45° | chỗ trò |

Không có NPC nào khác ở map này — "giãn" là giãn chính 4 chỗ trò (2 tôm trang trí đi theo Cua Tướng).

## Phương án A — "bốn góc quanh sân" (khuyên dùng)

Mỗi trò một khu riêng của map: tây (Hang Cá), cửa cung (Án Ngọc), đông (Bãi Trai), nam gần bãi hạc (Bến Câu). Tất cả quay
mặt về phía bãi hạc / lối cát (lệch hướng tới chỗ xuất phát ≤ 28°).

| Chỗ / NPC | Cũ | Mới | rotY | Lý do |
|---|---|---|---|---|
| Bến Câu · Quy Thừa Tướng | (11; 21,8) 0° | **(11; 31)** | **−60°** | góc tây nam Sân Cát Trắng — vùng thoáng lớn nhất, gần bãi hạc (14,6 m): trò đầu tiên thấy khi vào; bến gỗ chĩa ra bãi cát trống phía đông nam, mặt nhìn về bãi hạc |
| Hang Cá · Cua Tướng | (−9,5; 8) 0° | **(−14; 19)** | **60°** | giữa bãi cát tây (khu "Hang Cá"); ba hang nhỏ sau lưng quay về phía hang đá lớn tây (−23,5; 21) / (−18; 7) — "trước cửa hang"; mặt nhìn ra lối cát |
| ↳ Tôm Binh "chao" | (−10,8; 8,3) 15° | **(−14,4; 20,3)** | **75°** | giữ chỗ trái Cua Tướng theo hệ cụm |
| ↳ Tôm Binh "vot" | (−8,2; 8,3) −15° | **(−13,1; 18)** | **45°** | giữ chỗ phải Cua Tướng |
| Án Ngọc · Long Nữ | (−3; 13) 0° | **(−4,5; 15)** | **30°** | vẫn "trước Cung Vỏ Sò" nhưng lùi khỏi đầu lối / bậc tím 5,2 m về bên trái lối; án ngọc quay chéo về người đi lên lối |
| Bãi Trai · Tôm Binh Tuần Biển | (16; 15) −45° | **(18; 18)** | −45° | giữa bãi cát đông (17; 16) — bãi trai riêng, cạnh hang đá (22,5; 13) |
| (vật) cột bong bóng Bãi Trai `seaFloor.bubbles[0]` | (17,6; 13) | (19,6; 16) | — | đi theo Bãi Trai |
| (vật) san hô `seaFloor.corals` r 1,8 | (17; 20) | (21,5; 22) | — | khỏi đứng chắn ngay trước mặt Tôm Binh |

Khoảng cách: Hang Cá ↔ Án Ngọc 10,3 m (gần nhất) · Bến Câu ↔ Bãi Trai 14,8 · Bến Câu ↔ Án Ngọc 22,3 · Án Ngọc ↔ Bãi Trai
22,7 · Bến Câu ↔ Hang Cá 27,7 · Hang Cá ↔ Bãi Trai 32. Từ bãi hạc: Bến Câu 14,6 m · Hang Cá 23,7 · Án Ngọc 24,2 · Bãi Trai 28,5.

Ảnh: `anh/V267-A-tren.jpg` (trên xuống, đánh dấu + mũi tên hướng), `anh/V267-A-nguoi.jpg` (góc "cả sân" từ chỗ xuất phát).

## Phương án B — "dọc lối cát, xen trái phải"

Đi theo lối từ bãi hạc lên cửa cung gặp lần lượt: Bến Câu (trái) → Bãi Trai (phải) → Hang Cá (trái) → Án Ngọc (phải). Mỗi
chỗ 6 … 10 m cạnh lối, quay chéo về lối / bãi hạc (lệch ≤ 42°).

| Chỗ / NPC | Cũ | Mới | rotY | Lý do |
|---|---|---|---|---|
| Bến Câu · Quy Thừa Tướng | (11; 21,8) 0° | **(−11; 28)** | **60°** | mép nam bãi cát tây, gần cổng Chợ Đêm — gặp đầu tiên khi rẽ vào lối; mặt nhìn về lối |
| Bãi Trai · Tôm Binh Tuần Biển | (16; 15) −45° | **(8; 26)** | **−60°** | giữa bãi cát đông (11; 24), bên phải lối |
| (vật) cột bong bóng Bãi Trai | (17,6; 13) | (9,6; 24) | — | đi theo Bãi Trai |
| Hang Cá · Cua Tướng | (−9,5; 8) 0° | **(−10; 12)** | **60°** | gần chỗ cũ, giữa hai hang đá (−9,5; 1,5) và (−18; 7), nhưng xoay ra lối |
| ↳ Tôm Binh "chao" | (−10,8; 8,3) 15° | **(−10,4; 13,3)** | **75°** | theo hệ cụm |
| ↳ Tôm Binh "vot" | (−8,2; 8,3) −15° | **(−9,1; 11)** | **45°** | theo hệ cụm |
| Án Ngọc · Long Nữ | (−3; 13) 0° | **(8; 16)** | **−60°** | sang phải cửa cung, trên bãi cát (9; 14), nhìn về đầu lối |

Khoảng cách: Án Ngọc ↔ Bãi Trai 10 m (gần nhất) · Bến Câu ↔ Hang Cá 16 · Hang Cá ↔ Án Ngọc 18,4 · Bến Câu ↔ Bãi Trai 19,1.

Ảnh: `anh/V267-B-tren.jpg`, `anh/V267-B-nguoi.jpg`.

Nhược: Bến Câu sát cụm san hô (−9,5; 32) — nhìn từ bãi hạc san hô che nửa người Quy Thừa Tướng (dời san hô nếu chọn B); Hang
Cá gần chỗ cũ nên nửa bắc vẫn hơi dày; ba chỗ nằm sát lối nên lối cát đông hơn.

## So sánh — khuyên dùng A

| | A — bốn góc | B — dọc lối |
|---|---|---|
| Giãn | đều bốn phía, gần nhất 10,3 m | dồn hai bên lối, gần nhất 10 m |
| Chủ đề | Hang Cá ở khu "Hang Cá", Bãi Trai ở bãi đông, Bến Câu ở sân cát thoáng, Án Ngọc ở cửa cung | Bến Câu sang bãi tây (khu "Hang Cá") — lệch tên khu |
| Đi lại | phải rẽ khỏi lối vào bãi cát (bãi trống, đi thẳng được) | gặp lần lượt khi đi theo lối |
| Nhìn từ bãi hạc | thấy cả 4, không bị che | Quy Thừa Tướng bị san hô che một phần |

## Kiểm

- `npm run scene:check` (json ở A): không lỗi; chỗ chủ trò cách nhau ≥ 8 m (`CHU_TRO_CACH`).
- `npm test`: 254 file / 1933 test đạt. `cungNgoc.test.ts` đổi theo A + thêm test hướng: NPC chủ trò quay về bãi hạc lệch ≤ 45°,
  đứng trước mặt 2,3 m đi tới được.
- Sổ luật sửa theo A (chưa chép online — phiên chính chép sau khi người dùng chọn): **R-TRO-1** (`TRO.md` — toạ độ, hướng, ví
  dụ), **R-NPC-12** (`NPC.md` — ví dụ đứng). R-HANH-10 không đổi (chỉ nhắc hang (−9,5; 1,5), không nhắc toạ độ NPC).
- Chưa đo fps: chỉ dời vật, không thêm vật (draw call / tam giác không đổi).

## V-269 dọn vật phụ (2026-11-24)

Người dùng: "dọn dẹp, di chuyển các đồ vật phụ ở map cung ngọc, mục tiêu là đẹp và phục vụ cho các trò chơi vừa mới mở".
Chỉ sửa `design/scene/bong-lai.json` (`seaFloor`), không kiểu vật / code mới; 4 chủ trò, cung, lối cát, cổng, xuất phát giữ
nguyên. Kiểm kê: 13 cụm san hô, 10 cụm rong, 3 vỏ trai, 5 hang đá, 2 cột cửa lặn, 6 cột bong bóng, 3 đàn cá, 6 vệt nắng.
Hang / cột / vệt nắng / bong bóng không đổi (bong bóng (−10; 4,8) ở miệng hang (−9,5; 1,5), (9,6; 24) cột Bãi Trai — có chủ ý).

| Cụm | Vật | Cũ → mới | Lý do |
|---|---|---|---|
| Lối + bãi hạc | san hô r 2 ×8 | (−5,6; 22) → **(−12,5; 7,5)** r 1,8 ×6 | đứng giữa tầm nhìn bãi hạc → Hang Cá; sang làm khung sau lưng Cua Tướng, giữa hai hang đá |
| | san hô r 1,6 ×7 | (2,6; 22,5) → **(13,2; 18)** r 1,4 ×6 | chắn giữa lối và Bãi Trai; sang khung sau-phải Long Nữ |
| | san hô r 1,8 ×10 | (−1,8; 29) → **(−0,2; 29,6)** r 1,5 ×6 | sát mép lối (2,3 m) → lùi khỏi lối, thưa hơn — lối thoáng |
| | rong r 1,4 ×4 | (−4,6; 26) → **(−13,8; 24,6)** r 1,2 | mọc ngay mép lối, che Hang Cá từ bãi hạc → khung sau-phải Quy Thừa Tướng |
| | rong r 1,4 ×4 | (−0,5; 33) → **(14,5; 31,5)** | che tầm nhìn bãi hạc → Án Ngọc → mép đông, sau Bãi Trai |
| Bến Câu | rong r 2 ×6 | (−10,5; 36) → **(−15; 30,5)** r 1,8 | rải giữa bãi hạc và cổng → khung sau-trái Quy Thừa Tướng (rong + san hô (−14,5; 33) + vệt nắng (−17; 27)) |
| | san hô (−14,5; 33) | ×10 → ×8 | bớt tam giác bù |
| Bãi Trai | vỏ trai s 0,8 | (−6; 9) 15° → **(12,6; 29,2) −55°** s 0,9 | đè cụm san hô (−5,2; 10), sai chủ đề Hang Cá → khung sau-phải Tôm Binh, miệng trai nhìn bãi hạc (Bãi Trai có 4 vỏ trai + ốc loa) |
| Án Ngọc | san hô r 1,8 ×7 | (17; 20) → **(21; 21,5)** r 1,6 ×6 | trùng với cụm mới (13,2; 18) cách 4 m → ra mép đông, giữa hang (22,5; 13) và rong (26; 22) |
| | san hô (12; 9) | ×13 → ×11 | bớt tam giác bù; vẫn khung sau-trái Long Nữ cạnh nền cung |
| Hang Cá | đàn cá ×6 | (−14; 18) y 5 r 4 → **(−12,5; 10) y 3,8 r 3,5** | bơi vòng trên ba hang của Cua Tướng — "hang cá" |
| | san hô (−15; 10) | ×8 → ×7 | gần cụm mới (−12,5; 7,5) |
| Sau cung | san hô (0; 7) ×13 → ×11, (9; −6) ×11 → ×7 | — | khuất sau / trên nền cung; bớt bù tam giác |

Sân khấu trước mặt mỗi chủ trò (3 m theo hướng mặt) và đoạn thẳng NPC → điểm gần nhất trên lối: không còn vật nào (kiểm bằng
script toạ độ). Lối cát: không còn cụm san hô / rong nào phủ lên mép lối (trước có 3 cụm).

Hiệu năng (Canvas 3D, `nhan-vat=khoi`): trên xuống 78 → 78 draw call, 119.517 → 119.146 tam giác; cả sân 56–57 (dao động
theo đàn cá — bản cũ đo lại cũng 57) → 57, 96.315 → 95.960. San hô đặt được 86 → 82 cây; vật cản 55 → 55.

Kiểm: `scene:check` không lỗi; 10 file test nhắc `bong-lai` / Cung Ngọc đạt (94 test); `npm run build` đạt. Sổ luật không có
toạ độ vật đã dời (R-HANH-10 chỉ nhắc hang (−9,5; 1,5), vỏ trai (22; 31) — giữ nguyên, vẫn "3 vỏ trai") → không sửa luật.

Ảnh: `anh/V269-truoc-{tren,nguoi}.jpg`, `anh/V269-sau-{tren,nguoi}.jpg`, gần từng chủ trò `anh/V269-sau-{ben-cau,bai-trai,hang-ca,an-ngoc}.jpg`.
