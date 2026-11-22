# Phiếu concept: lớp học HSK trên núi ở Khởi Nguyên Trấn (V-206)
- Trạng thái: đã chốt (2026-11-22.16) — chỗ **1**, dáng **ô 1 giảng đường tựa vách**; ảnh `design/concept/lop-hoc/`
- Đợi bởi: `docs/tasks/2026-11-22-lop-hoc-hsk.md` (phần B)

Người dùng 2026-11-22: "Bây giờ ở khởi nguyên trấn tôi cần thêm 1 lớp học ở nơi nào đó nhằm mục đích là nơi để người học đăng ký học
chuyên nghiệp các cấp độ". Lớp học là **nguồn học chính** (cùng từ gắn vật): gặp thầy **Mặc Ông** → chọn cấp HSK → học theo buổi →
kiểm tra cuối cấp → chứng chỉ. Công trình mới → ảnh concept trước (`decisions/0006`). Chữ trên biển do code viết (tiếng Việt, R-HUD-4)
— ảnh để **trống chỗ chữ**. Biển tên kiểu **hoành phi** đã chốt (`design/concept/bien-ten/a-hoanh-phi.png`).

Lượt 1 (A tây Cổng Trấn / B sau Mặc Trì / C Tàng Thư Các — đều là bãi bằng): người dùng **không chọn** — "phải chọn vị trí khác phải vừa
gần các tiện ích như thư viện, vừa cao, tôi nghĩ nên khoét trên núi hay gì đó". → Lượt 2: nền **khoét vào sườn núi**, **bậc đá dẫn lên**,
nhà dựa vách, sân trước có lan can **nhìn xuống trấn**.

## 1. Chỗ đặt trên núi — người dùng chọn một

Ảnh: `design/screens/LopHoc-cho-dat-nui-tren.png` (Canvas 3D trên xuống, khung 1 / 2 / 3, vạch = bậc đá; bắc ở trên) ·
`LopHoc-cho-dat-nui-1.png`, `-2.png`, `-3.png` (từng sườn nhìn từ trấn, hiện là sườn trống). Toạ độ `npm run scene:check` (x đông,
z nam); độ cao lấy mẫu từ hàm địa hình (`terrainHeightFn`) — nền mới sẽ là một bục `terrain.plateaus` ở độ cao đó, sườn phía sau thành vách.

| Chỗ | Ở đâu | Toạ độ / nền / độ cao | Gần tiện ích | Vì sao | Điểm trừ |
|---|---|---|---|---|---|
| **1** (đề xuất) | **Đài bắc sau Truyền Tống Đài**, trên trục chính của trấn | tâm **(0; -64)**, nền ≈ **18 × 10 m** (x -9…9, z -69…-59) ở **y ≈ 18 m**; sau lưng sườn lên 35–42 m (vách); bậc đá nối tiếp Thiên Bậc từ mép bắc đài (y 5,5; z -53) lên ≈ 12 m (bậc gấp khúc hai đợt) | Truyền Tống Đài 20 m · Đồi Chè 15 m · Vườn Bia 30 m · Phẩm Minh Các (trà lâu) 45 m · Tàng Thư Các ≈ 55 m; Mặc Ông hiện đứng ngay chân đài (6,5; -38,5) | Cao nhất, nằm đúng trục bắc–nam: đứng ở Cổng Trấn nhìn lên là thấy lớp trên đỉnh bậc — "học đường trên núi" đúng chất; ai cưỡi hạc / truyền tống cũng đi qua chân bậc | Phải lấy bớt cây rừng tùng (`groves` sau đài); đài truyền tống và lớp chồng trên một trục — cần nhà rộng, mái nổi để không lẫn |
| **2** | **Sườn bắc sau Vườn Bia**, nối thẳng Tàng Thư Các qua cổng trăng | tâm **(-30; -68)**, nền ≈ **16 × 10 m** (x -38…-22, z -73…-63) ở **y ≈ 10 m**; sau lưng sườn lên ≈ 20 m; bậc đá từ bia rùa (-33; -45) lên ≈ 10 m | Tàng Thư Các ≈ 46 m theo một trục (Tàng Thư → cổng trăng → Vườn Bia → bậc → lớp) · Vườn Bia ngay dưới · Truyền Tống 30 m | Gần thư viện nhất, "thư viện – bia – học đường" thành một trục văn: hợp nghĩa nhất; yên tĩnh | Thấp hơn chỗ 1, khuất sau Tàng Thư Các nhìn từ Cổng Trấn; cũng phải bớt cây rừng tùng |
| **3** | **Sườn tây sau Kỳ Văn Uyển** | tâm **(-70; -8)**, nền ≈ **12 × 16 m** (x -76…-64, z -16…0) ở **y ≈ 8 m**; sau lưng sườn lên 19 m rồi đỉnh 34 m; mở cửa ở tường tây Kỳ Văn Uyển (x -51), bậc đá ≈ 13 m chạy tây | Kỳ Văn Uyển 20 m · Tàng Thư Các ≈ 38 m · Quảng Trường 55 m | Nhìn đông thấy cả trấn (bình minh); gần sân chơi + thư viện | Bị tường Kỳ Văn Uyển che (ảnh 3), phải khoét tường; nền hẹp, vách thấp nhất |

Chọn xong → khối `kieu-4` (dáng nhà) + `trong-lop` (nội thất) dùng chung; sửa dòng "SITE" trong khối `chung` theo chỗ đã chọn.

## Câu lệnh Gemini

```gemini-cau-hinh
ten: lop-hoc
loai: concept
tham-chieu: design/concept/gia-vien-moi/san-nha.png, design/concept/bien-ten/a-hoanh-phi.png, design/screens/LopHoc-cho-dat-nui-1.png
mau: khong
```

```gemini chung
Concept art for a cozy children's mobile game in a gentle ancient-Chinese fairy-tale world, soft low-poly clay 3D exactly like the first attached picture (matte, rounded, warm colours, soft daylight, chibi child in a pale-blue hanfu with a black hair bun, 2.1 m tall for scale). The subject is a mountain ACADEMY (a school hall where children enroll to study by levels) built on a flat terrace CARVED INTO a soft grey-green mountainside: behind the building a natural rock cliff rises, a few pine trees cling to the slope. A long stone STAIRWAY with low stone balustrades climbs from the little town below (grey tiled roofs, a stone plaza and a round white teleport platform — see the third attached picture) up to the terrace; the stairs turn once at a small landing with a stone lantern. The terrace front has a stone railing overlooking the town. SITE: directly above and behind the round white teleport platform, on the main north–south axis of the town. Above the academy entrance hangs a horizontal name plaque in exactly the style of the second attached picture (dark-red lacquer, carved gold cloud border, cream inner panel) — the plaque face is BLANK. NO letters, NO Chinese characters, NO numbers, no text anywhere. View from the town plaza looking up the stairway, slightly from above. Landscape 16:9.
```

```gemini kieu-4
ONE single image split into a 2 x 2 grid of four equal panels separated by thin cream gaps, NO text, NO letters, NO Chinese characters anywhere, blank plaques only. Every panel: soft low-poly clay 3D exactly like the attached pictures, the SAME mountainside terrace carved into the slope with a rock cliff behind, the SAME stone stairway climbing from the town below to the terrace, the chibi child halfway up the stairs for scale, a blank dark-red hoanh-phi plaque above the door, the terrace railing overlooking the town. Panel top-left "cliff-backed lecture hall": one wide single-storey hall with a grey tiled hip-and-gable roof and upturned eaves, red pillars, open lattice doors, its back wall set right against the cliff, two old pines at the terrace corners. Panel top-right "two-level academy": a lower hall at the terrace front and, up a few more steps, a smaller upper pavilion half-sunk into the cliff, green-glazed tiles, a covered walkway between them. Panel bottom-left "pavilion on stilts": the hall's front half stands on wooden stilts projecting over the slope like a hanging temple, wraparound balcony with red railing, bamboo blinds rolled up showing rows of low desks and a blackboard inside. Panel bottom-right "courtyard in the rock": a small walled courtyard carved into the mountain, a moon gate at the top of the stairs, inside a half-moon pond with a tiny stone bridge and the lecture hall at the back against the cliff, a bell hanging under the eaves.
```

```gemini kieu-chon
tham-chieu: C:/ai3d/gemini/ra/lop-hoc/kieu-4-1.png
Large version of the chosen panel from the attached 2 x 2 sheet (replace this line with the chosen style's description from block kieu-4 before running): same terrace carved into the cliff, same stairway from the town, building about 16–18 m wide, roof ridge about 9 m above the terrace (clearly much taller than the child), the stairway turning once at a landing with a stone lantern, the town plaza and teleport platform visible small at the bottom of the frame, the plaque blank.
```

```gemini trong-lop
Interior of the mountain academy classroom, same soft low-poly clay style: a warm wooden hall seen from the back of the room toward the front, three rows of low wooden desks with red floor cushions for students (seats empty, one chibi child in a pale-blue hanfu kneeling at a desk for scale), at the front a raised wooden platform with the teacher's low desk, the kind elderly teacher (long white beard, a wide ivory over-robe with dark-indigo trim at the collar, sleeves and hem over a grey-blue inner robe) standing beside a large dark blackboard on a wooden frame, a shelf of scroll cases on the side wall, the back of the room is bare rock of the cliff with a small waterfall-shaped crack and moss, paper lattice windows on the front side letting in soft daylight and a glimpse of the valley. The blackboard and every scroll are BLANK — NO letters, NO Chinese characters, no text anywhere. Landscape 16:9.
```

## Kết quả
- Lượt 1 (bãi bằng A / B / C, ảnh `design/screens/LopHoc-cho-dat-{tren,a}.png`): người dùng không chọn.
- Lượt 2: chờ người dùng chọn chỗ 1 / 2 / 3 → `kieu-4` + `trong-lop` → chọn ô → sửa `kieu-chon` → chốt `design/concept/lop-hoc/<kieu>.png`,
  `design/concept/lop-hoc/trong-lop.png` + mục `design/CHANGELOG.md`.
- Lượt 2 (2026-11-22): người dùng chọn **chỗ 1** → lưới 4 kiểu → chọn **ô 1** → bản to + nội thất → "Ổn, chốt" (2026-11-22.16).
