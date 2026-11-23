# Phiếu: Ảnh mẫu MÀN CHƠI 2D — 4 trò từ vựng ở Cung Ngọc Đáy Biển (vùng `bong-lai`, HSK 4)

- Trạng thái: đã chốt (2026-11-24.2)
- Đã vẽ: 2026-11-24.2 — 5 ảnh ngang `design/screens/TroCungNgoc-*-ngang.png`; T1 chọn bản ngang (bỏ `cau-ca-doc`)
- Việc: V-262. Phiếu ý tưởng: `docs/y_tuong/2026-11-23-tro-choi-cung-ngoc.md`. Quyết định 0006 (ảnh mẫu trước).
- Người dùng (2026-11-23): chọn cả 4 trò T1–T4 và dặn **"các game phải là 2D"** → mỗi trò là **màn chơi 2D phủ lên cảnh** (như trò câu cá của
  phadaotiengnhat: cá bơi ngang trong khung 2D). Cảnh 3D chỉ là **chỗ vào trò** (biển nhỏ + nút nổi "Chơi …"); **không** dựng chỗ chơi 3D, không mesh trò.
  Bản phiếu trước (4 ảnh concept chỗ chơi 3D) đã bỏ.
- Mục đích: ảnh mẫu giao diện từng màn chơi 2D để `/ui-apply` dựng (nền minh hoạ đáy biển + vật chơi sprite 2D + HUD).
- Màn: **ngang 844×390** (điện thoại ngang, 2,16:1) cho cả 4 trò; T1 thêm bản **dọc 390×844** (`cau-ca-doc`) phòng khi HUD game hiện tại dùng dọc
  (kế hoạch V-261 chưa chốt hướng màn → thiết kế chọn 1 bản khi chốt; bản kia bỏ).
- Nơi lưu khi chốt: `design/screens/TroCungNgoc-<mẫu>-ngang.png` (`cau-ca`, `dua-ca-ve-hang`, `mo-ngoc-trai`, `xau-chuoi-ngoc`) và
  `design/screens/TroCungNgoc-cau-ca-doc.png`. (`gemini-anh.sh chot` loại `concept` ra `design/concept/tro-cung-ngoc/<mẫu>.png` → chép sang tên trên.)

## Thành phần chung mọi màn
| Thành phần | Vị trí | Ghi chú |
|---|---|---|
| Nền | cả màn | minh hoạ 2D đáy biển (cát trắng đáy, san hô, rong, tia nắng xiên, bong bóng), **phẳng như tranh vẽ**, không mô hình 3D |
| Ô đề | giữa-trên | viên thuốc / bảng sò lớn, **để TRỐNG** (chữ Hán, pinyin, nghĩa dựng bằng code) |
| Mạng | góc trên-trái | 3 biểu tượng: mồi câu (T1), ngọc hộ mệnh (T2), ngọc trong chuỗi (T3, T4) — sáng / mờ |
| Điểm / tiến độ | góc trên-phải, cạnh nút đóng | ô nhỏ trống (số câu) |
| Nút đóng | góc trên-phải | **vòng tròn son ×** kiểu có sẵn |
| Vật chơi | giữa màn | sprite 2D rõ nét, to, dễ chạm (≥ 56 px): cá, hang, trai, ngọc |
| Chữ trong ảnh | — | **không chữ nào**; ô chữ để trống (hoặc vạch xám giả). Không chữ Hán (R-HUD-4) |

## Nhiều màn + màn chọn màn (người dùng 2026-11-23)
Mỗi trò nhiều màn (~8–10 từ mới / màn, khoảng 100 màn HSK 4, 20 màn / trang, 1–3 sao, màn sau mở khi qua màn trước — **khoá màn chờ người dùng
xác nhận**, xem phiếu ý tưởng). Mẫu `chon-man` (ngang 844×390): khung màn chọn màn dùng chung 4 trò, đáy biển 2D; lưới 20 nút **vỏ sò / ngọc trai**
nối bằng sợi dây ngoằn ngoèo kiểu rắn; mỗi nút một **số màn (chữ số được vẽ)**, 3 ngôi sao nhỏ trên đầu (sáng / mờ), nút chưa mở có khoá nhỏ;
Tiểu Mặc chibi áo hán phục xanh nhạt đứng trên nút đang chơi; dưới cùng phân trang (1 2 3 và mũi tên < >); nút đóng son ×. Mỗi trò đổi vật đánh dấu
(vỏ sò / ngọc / hang / cá) và nền; không chép hình của trò tham khảo (không phao cứu sinh đỏ-trắng, không thỏ, không đảo dừa).

## Từng trò
| Trò | Mẫu | Nội dung màn |
|---|---|---|
| T1 Câu Cá Mang Chữ | `cau-ca`, `cau-ca-doc` | mặt nước ở trên, 3 làn nước; 3–4 cá tròn bơi ngang, mỗi cá có **ô chữ trống** to ở thân; cần câu + dây thả từ trên; 3 mồi |
| T2 Đưa Cá Về Hang | `dua-ca-ve-hang` | 3 hang đá ở đáy, mỗi hang một **nhãn hình** (bong bóng / sò / sao biển) trên cửa; một cá mang ô chữ trống ở giữa, mũi tên mờ kéo; 3 ngọc hộ mệnh |
| T3 Mò Ngọc Trai Nghe Âm | `mo-ngoc-trai` | nút loa lớn giữa-trên (nghe lại); 3 trai khổng lồ mở trong một cung, mỗi trai giữ ngọc có **ô chữ trống**; vòng sáng thu nhỏ quanh một trai; chuỗi ngọc 5 hạt phía dưới |
| T4 Xâu Chuỗi Ngọc | `xau-chuoi-ngoc` | một sợi dây ngang với 5 chỗ trống; dưới là 5 ngọc trai rời có ô chữ trống (xáo trộn) để kéo; ô nghĩa Việt (trống) phía trên; án xà cừ làm nền |

## Phong cách
Hình minh hoạ hoạt hình mềm, đường nét bo tròn, màu phấn — **cùng bộ hình minh hoạ đã duyệt của dự án** (neo vào ảnh đính kèm
`design/icons/nguon/cg-dan.png`, chính diện, đáng yêu, không cung đình / hiện đại) — và **cùng bảng màu concept đã chốt**
`design/concept/cung-ngoc-day-bien/*.png`: nước `#5FB7B0` → `#2E7F8C`, cát `#EFE6D2`, san hô hồng `#F08A7E` / cam `#F4A261` / tím `#B58BD6`.
Không 3D, không low-poly khối, không hậu kỳ (không bokeh / caustics / bloom).

## Tiêu chí chốt
Nhìn ra ngay cách chơi (câu cá / kéo cá vào hang / chạm trai / xâu ngọc) không cần chữ; đề, mạng, điểm, nút đóng đúng chỗ như bảng; nút đóng son
× đồng bộ HUD có sẵn; vật chơi đủ to cho ngón cái; cùng bảng màu cảnh.

## Dán vào canvas
```text
PHIẾU MÀN CHƠI 2D: Trò từ vựng, Cung Ngọc Đáy Biển (bong-lai) — 2026-11-23
4 màn chơi 2D ngang 844×390 (+ T1 dọc 390×844): câu cá mang chữ, đưa cá về hang, mò ngọc trai nghe âm, xâu chuỗi ngọc. Nền đáy biển minh hoạ 2D;
ô đề trống giữa-trên, mạng trên-trái, điểm + nút đóng son × trên-phải. Không chữ Hán, không chữ nào (ô chữ để trống). Cảnh 3D chỉ có biển + nút "Chơi".
Lưu design/screens/TroCungNgoc-<mẫu>-ngang.png.
```

## Câu lệnh Gemini

```gemini-cau-hinh
ten: tro-cung-ngoc
loai: concept
tham-chieu: design/concept/cung-ngoc-day-bien/toan-canh.png, design/icons/nguon/cg-dan.png
mau: khong
```

(Mẫu thứ 6 `chon-man` ở cuối: lưu `design/screens/TroCungNgoc-chon-man-ngang.png`.)

```gemini chung
A mobile game screen mockup (UI illustration) for a cozy children's Chinese-vocabulary mini-game set on a calm sunny seabed ("Jade Palace under the Sea", gentle ancient-Chinese fairy-tale mood, cute, friendly, not scary, not modern). Style: FLAT 2D soft cartoon illustration with rounded outlines and pastel colours, matching the attached illustration style (the attached seabed picture gives the palette: water #5FB7B0 to #2E7F8C, sand #EFE6D2, coral pink #F08A7E / orange #F4A261 / purple #B58BD6). It is a 2D painted game screen, NOT 3D, NOT low-poly, NOT a photo; no depth blur, bokeh, caustics or glow bloom. Background: a 2D seabed scene (turquoise water gradient, a few soft slanted sunbeams, small bubbles, white sand floor with coral and kelp at the edges). Overlay UI, in every screen: a round vermilion-red close button with a white cross (x) in the top-right corner; a wide empty cream pill-shaped (or seashell-shaped) question plate at top-centre; three small life icons in the top-left; a small empty round score badge next to the close button. ALL text areas are EMPTY or show only light grey placeholder bars. ABSOLUTELY NO text, letters, numbers or Chinese characters anywhere; play objects are big, clear, finger-friendly sprites. No people in the picture.
```

```gemini cau-ca
Landscape phone screen, wide 2.16:1 ratio (844 x 390). Water surface line near the top with a small fishing rod and a line dropping from the top-right with a glowing bubble float; three horizontal swim lanes of water; 3 or 4 plump round cute fish swimming sideways in different lanes, each fish with a large EMPTY pale label oval on its body; the life icons are three small bait hooks (one dim). A single wrong fish is leaving with a little splash.
```

```gemini cau-ca-doc
Portrait phone screen, tall 9:19.5 ratio (390 x 844). Water surface near the top with a small fishing rod and a line dropping down with a glowing bubble float; three horizontal swim lanes stacked vertically; 3 or 4 plump round cute fish swimming sideways, each with a large EMPTY pale label oval on its body; the question plate sits under the top bar; three small bait hooks as lives (one dim).
```

```gemini dua-ca-ve-hang
Landscape phone screen, wide 2.16:1 ratio (844 x 390). Along the sand floor three rock caves side by side, each cave mouth with a different PICTURE sign above it instead of text (a round bubble, a scallop shell, a small coral starfish) and an empty small plate below; in the middle a cute round fish with a large EMPTY label oval being dragged, a faint dotted trail and a soft finger-drag hint; the life icons are three small glowing guardian pearls.
```

```gemini mo-ngoc-trai
Landscape phone screen, wide 2.16:1 ratio (844 x 390). A big round speaker button with sound waves at top-centre under the question plate; three giant open pearl-oyster clams in a gentle arc on white sand, each holding a large glowing pearl with a large EMPTY label disc on it; a thin shrinking light ring around the middle clam; at the bottom a row of five pearl slots forming a necklace, two already filled; life icons are three small pearls.
```

```gemini xau-chuoi-ngoc
Landscape phone screen, wide 2.16:1 ratio (844 x 390). A mother-of-pearl table as background shelf; a horizontal string across the upper middle with five empty round slots in a row, the first two already holding pearls; below five loose white-pink pearls scattered in a slightly shuffled row, each with a large EMPTY label disc; an empty cream plate above for the meaning; life icons are three small pearls.
```

```gemini chon-man
Landscape phone screen, wide 2.16:1 ratio (844 x 390): a LEVEL-SELECT screen. This one screen MAY show numerals: a grid of 20 level buttons numbered 1 to 20 (only digits, no other text), each button a cute pearl-oyster shell holding a pearl, connected by a winding rope path that zigzags like a snake across 4 rows of 5; above each button three tiny stars (earned ones golden, others dim); buttons not yet unlocked are greyed with a small padlock; the first few are open. A small chibi child in pale blue hanfu stands on the current level shell. Seabed 2D background with kelp, coral, soft sunbeams. Bottom centre: pagination with three small round page dots/numbers 1 2 3 and left/right arrow buttons. Round vermilion close button with white cross top-right. No Chinese characters, no other text; no red-white lifebuoys, no rabbits, no palm islands.
```
