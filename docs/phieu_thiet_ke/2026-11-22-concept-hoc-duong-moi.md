# Phiếu concept: Học Đường mới ở Quảng Trường + Tổ Sư Đường (V-20261122-255)
- Trạng thái: đã chốt (2026-11-22.35) — chỗ 1, phương án **A thư viện sân trong**; Tổ Sư Đường bên trong chốt
- Đợi bởi: V-20261122-255 (dời lớp học + Mặc Ông sang Học Đường mới; Học Đường cũ thành Tổ Sư Đường)

Người dùng 2026-11-22: "học đường hiện tại chuyển thành tổ sư đường, còn ở đối diện chỗ tôi gửi ảnh hãy tạo ra học đường mới, thiết
kế cũng mới". Đã chọn (qua phiên chính): (1) Học Đường mới dựng **đúng chỗ người dùng đứng chụp ảnh**; (2) Học Đường cũ (`hoc-duong`,
tâm (0; −68,5) 17 × 9, y 18, model `giang-duong`) thành **Tổ Sư Đường** — nơi thờ tổ sư (bàn thờ, tượng, bài vị); lớp học HSK + Mặc Ông
(`su-phu`, nay ở (−2,4; −63,7)) dời sang Học Đường mới; (3) thiết kế mới: **3 phương án** ảnh concept để chọn.
Công trình mới + đổi công dụng một công trình → ảnh concept trước (`decisions/0006`). Chữ trên biển do code viết, **tiếng Việt** (R-HUD-4)
— ảnh để **trống chỗ chữ**, không chữ Hán / số / chữ nào; biển tên kiểu **hoành phi** đã chốt (`design/concept/bien-ten/a-hoanh-phi.png`).

## 1. Chỗ đặt — dò từ ảnh người dùng

Ảnh người dùng (chụp trong app, ban ngày): sân lát đá xám, cây tùng trong bồn, lan can đá; qua lan can là bãi cỏ có lối lát + biển gỗ,
xa hơn sườn dốc + bậc đá lên một đài cao có lan can, đèn lồng đá, một NPC đứng; vách đá có hang phía sau; cột + mái cổng ở mép phải.
Đối chiếu Canvas 3D (`npm run dev` → `design.html?chup&cam=…`), khớp từng vật:

| Trong ảnh | Trong đặc tả `design/scene/scene.json` |
|---|---|
| sân lát đá xám chỗ đứng | **Quảng Trường** — bục `(−18; −18)…(18; 18)` y 0, lát `vuong` |
| tùng trong bồn (gần, bên trái) | `trees.yard` tùng `planter` **(−12,5; −12,5)** ×1,1 |
| lan can đá trước mặt | `fences` **(−16,6; −17) → (−6,1; −17)** (+ đoạn tây (−17; −16,6) → (−17; −10)), đá cao 0,8 |
| tường xám có ô cửa gỗ bên trái | tường Tàng Thư Các x −17 (`wallSegments` (−17; −32) → (−17; −17)) |
| bãi cỏ + lối lát + biển gỗ | lối `paths` (−5; −21,5) → (−20; −35,6) rộng 2,4 · `bien-go` "Vườn Bia" (−14,5; −27,5) |
| dốc + đài cao lan can, đèn đá | **Truyền Tống Đài** bục `(−10; −53)…(10; −35)` y 5,5 `rail` · `den-da` (−3,95; −35,45) |
| vách có hang phía sau | `alcoves` (−7,2; −64,2)…(7,2; −53,5) (hang đá sau vòng trận); trên đỉnh là Học Đường cũ (y 18) |
| bậc dài chéo phía trên trái | `stairs` (−10; −51,5) → (−22; −51,5) lên đài tây y 11,75 |
| cột + mái bên phải | cổng `wallSegments` z −17 tâm x 0 ("Lên Đài truyền tống") |
| NPC đứng trên đài | **Lão Canh** (`go-mo`) — tuyến đi tuần có điểm (−1,5; −35) đầu Thiên Bậc; không phải Mặc Ông (Mặc Ông đứng trong lớp trên đỉnh) |

→ Người dùng đứng ở **góc tây nam Quảng Trường, cạnh tùng bồn**: nhân vật ≈ **(−9; −13)**, camera ≈ (−11; −8) cao ≈ 2,6 m, **nhìn về −z**
(về Truyền Tống Đài, hơi lệch đông). Độ chắc: **cao**. Ảnh đối chiếu (scratchpad phiên V-255, chép vào `design/screens/` khi chốt):
`…/scratchpad/v255/ung-vien-2.png` (ban ngày, gần đúng góc người dùng), `…/scratchpad/v255/ung-vien-1.png` (ban đêm, lùi xa hơn).
Học Đường cũ (Tổ Sư Đường) nằm đúng trên trục nhìn, trên đỉnh vách, cách ≈ 57 m — đứng ở Học Đường mới ngẩng lên là thấy Tổ Sư Đường.

| Chỗ | Ở đâu | Nền / hướng | Phải dời | Điểm trừ |
|---|---|---|---|---|
| **1 — CHỐT** (người dùng 2026-11-22: "góc quảng trường nhưng lưng không phải tựa lan can và lối vào nằm ngang lan can" → nhà ≈ 11 × 9 m, **cửa quay về lan can** (nhìn −z, sang vách Truyền Tống Đài + Tổ Sư Đường), sân trước hẹp ≈ 3 m giữa cửa và lan can, lưng ra giữa quảng trường; tâm ≈ (−11; −9,5)) — bảng dưới là phân tích ban đầu | góc tây nam Quảng Trường, trong góc lan can | **1a** ≈ **11 × 9 m** (x −16,5…−5,5; z −16,5…−7,5), tâm (−11; −12), quay **0°** (cửa nhìn +z ra giữa quảng trường / Cổng Trấn, lưng tựa lan can) · **1b** cỡ cũ **17 × 9** quay **90°** (cửa nhìn đông), x −16…−7, z −16,5…0,5, tâm (−11,5; −8) | tùng bồn (−12,5; −12,5) · tuyến Lão Canh đoạn (−8; 8) → (−8; −8) → (−2,5; −14) dời về x ≈ −4 · 1b: lối Quảng Trường ↔ Kỳ Văn Uyển (mép x −17, z −10…10) hẹp lại còn z 0…10 | cỡ cũ 17 × 9 quay mặt +z **không vừa** (x −17…−4,5 chỉ 12 m, không được lấn lối cổng Thiên Bậc x −4,5…4,5); Quảng Trường mất ≈ ⅛ (1a) / ¼ (1b) |
| **2** (dự phòng — nếu "đối diện" là **bên kia lan can**) | bãi cỏ giữa lan can Quảng Trường và Truyền Tống Đài | ≈ **12 × 13 m** (x −16,5…−4,5; z −19…−32), cần bục mới y ≈ 0,5 (giờ là dốc chuyển của hai bục), quay 0° (cửa nhìn về quảng trường, mở một khe lan can + 2–3 bậc) | lối (−5; −21,5) → (−20; −35,6) đi vòng sau nhà · biển "Vườn Bia" (−14,5; −27,5) · khe ở `fences` (−16,6; −17) → (−6,1; −17) | sát chân dốc Truyền Tống Đài, La đại thúc (`tran-su`) (−8,2; −35,7) ngay sau lưng; nhà bị đài cao che khi nhìn từ trên |

Cả hai chỗ đều ở y 0, sát trung tâm — Học Đường mới là **C4** (công trình công cộng, `docs/tham_khao/kien-truc-chuan.md`), **thấp hơn
và giản dị hơn** Tổ Sư Đường trên đỉnh (trần cấp của trấn giữ ở trên núi). Mái cao ≤ ≈ 9 m (≈ 4 lần đứa trẻ 2,1 m).

## 2. Ba phương án (khác hẳn nhau)

| | Tên | Ý | Vào chơi thế nào |
|---|---|---|---|
| **A** | **Thư viện sân trong** (kiểu thư viện 書院) | tường vôi thấp + cổng nhỏ, bước vào **sân trong** có giếng / chậu sen + cây mai, gian giảng ở cuối sân, hai hành lang hai bên treo cuộn tranh trống | yên tĩnh, "vào trường" — đi qua cổng mới tới lớp |
| **B** | **Giảng đường lầu hai tầng mái** | một khối **lầu 2 tầng**, mái hai tầng hiên (tầng trên là gác sách có ban công vòng), nền đá có bậc, hiên rộng cột đỏ, cửa bức bàn mở cả mặt | nổi bật nhất quảng trường, thấy từ Cổng Trấn |
| **C** | **Học đình mở** | đình / nhà cột **không tường**, mành tre cuốn lên, bàn học thấp nhìn thấy từ ngoài, trống + chuông treo ở hiên, cổ thụ che một góc mái | vui, gần gũi — người đi ngang thấy lớp đang học |

Mỗi phương án: ảnh **ngoài** (đặt đúng bối cảnh chỗ 1: góc Quảng Trường, lan can đá, nhìn lên Truyền Tống Đài + hang + Tổ Sư Đường trên
đỉnh) + ảnh **trong lớp** (Mặc Ông, bảng, bàn học). Thêm **1 ảnh Tổ Sư Đường bên trong** (giữ nhà cũ bên ngoài, chỉ đổi nội thất).

Màu theo cảnh hiện có (`design/scene/scene.json` `buildingStyle`): cột `#a8322a`, ngói xám `#3a3e46` / lục `#2b5446`, tường vôi `#e8e1d2`,
nền đá `#d9d4c7`, sân `#727a7e`, gỗ `#8a5a3c`. Low-poly đất sét mềm như `design/concept/lop-hoc/a-giang-duong-tua-vach.png`.

## Câu lệnh Gemini

Ảnh kèm thứ ba (bối cảnh): `design/screens/HocDuongMoi-cho-dat.png` — **chưa có**: chép từ ảnh người dùng
(`C:\Users\admin\AppData\Local\Temp\claude\651327167d39025b\51df7f0c-c8dd-448d-8a23-6df66204bf24\images\96.png`) hoặc
`…/scratchpad/v255/ung-vien-2.png` trước khi chạy (phiên chính / `/ui-design` chép; nếu mất file thì chụp lại Canvas 3D
`design.html?chup&gio=10&nv=-8.5,-12&cam=-9.5,2.6,-6.5&tam=-6,-32,6`).

```gemini-cau-hinh
ten: hoc-duong-moi
loai: concept
tham-chieu: design/concept/gia-vien-moi/san-nha.png, design/concept/bien-ten/a-hoanh-phi.png, design/screens/HocDuongMoi-cho-dat.png
mau: khong
```

```gemini chung
Concept art for a cozy children's mobile game in a gentle ancient-Chinese fairy-tale world, soft low-poly clay 3D exactly like the first attached picture (matte, rounded, warm colours, soft daylight, chibi child in a pale-blue hanfu with a black hair bun, 2.1 m tall for scale). The subject is the town's NEW ACADEMY (a school where children enroll to study Chinese by levels with a kind old teacher). SITE, as in the third attached picture: the south-west corner of a big grey stone-paved town plaza, enclosed on two sides by a low white stone balustrade; beyond the balustrade a grassy slope with a small paved path and a little wooden signpost, then a long stone stairway up to a high railed stone terrace with stone lanterns, a grey rock cliff with a lit cave behind it, and on top of the cliff a red-pillared hall with a grey roof (the old hall, now a shrine to the school's founder — keep it small in the background). One small pine in a stone planter stands near the plaza corner. The new academy stands IN that plaza corner, a few steps back from the balustrade: its FRONT ENTRANCE faces the balustrade (and, beyond it, the cliff and the old hall — the new academy looks across at the founder's shrine), with a narrow paved forecourt about 3 m deep between the entrance and the balustrade; its back faces the plaza (the back wall is still pretty: lime-white wall, small lattice windows); footprint about 11 m wide and 9 m deep (about 5 times the child's width), roof ridge at most 9 m high; it must look humbler than the hall on the cliff. Colours: red pillars #a8322a, grey roof tiles #3a3e46 or green-grey #2b5446, lime-white walls #e8e1d2, pale stone base #d9d4c7, warm wood #8a5a3c. Above the entrance hangs a horizontal name plaque in exactly the style of the second attached picture (dark-red lacquer, carved gold cloud border, cream inner panel) — the plaque face is BLANK. NO letters, NO Chinese characters, NO numbers, no text anywhere (couplet boards and scrolls are blank too). View from above and slightly to the side of the plaza corner, three-quarter angle, so the entrance facing the balustrade, the forecourt and the cliff with the old hall beyond are all visible. Landscape 16:9.
```

```gemini a-ngoai
Option A "courtyard academy": a low lime-white wall with grey tile coping wraps the plaza corner; in the middle of the front wall a small gate house with a single upturned grey roof, two red pillars and the blank plaque; through the open gate the child sees a small stone-paved COURTYARD with a round well or a stone basin of lotus and a blossoming plum tree; at the back of the courtyard, against the balustrade, the single-storey lecture hall (3 bays, grey hip-and-gable roof, red pillars, lattice doors folded open); covered side corridors on the left and right with blank hanging scrolls. Quiet, scholarly, intimate. The chibi child stands at the gate for scale.
```

```gemini a-trong
Option A interior: inside the courtyard academy's lecture hall, seen from the back of the room toward the front, the open lattice doors behind showing the little courtyard with the plum tree and well. Three rows of low wooden desks with red floor cushions (one chibi child in a pale-blue hanfu kneeling at a desk for scale), at the front a low raised wooden platform with the teacher's desk, an ink stone and a brush rest, the kind elderly teacher (long white beard, a wide ivory over-robe with dark-indigo trim at the collar, sleeves and hem over a grey-blue inner robe) standing beside a large dark blackboard on a wooden frame, shelves of scroll cases and stitched books on the side walls, paper lattice windows with soft daylight. Blackboard, books and scrolls are BLANK — NO letters, NO Chinese characters, no text anywhere. Landscape 16:9.
```

```gemini b-ngoai
Option B "two-storey lecture hall": one compact, tall TWO-STOREY building on a raised pale stone platform with five wide stone steps up from the plaza; ground floor: a deep front veranda with red pillars and lattice doors that fold fully open so desks are visible inside; first floor: a reading loft with a wraparound wooden balcony and red railing; TWO tiers of grey upturned eaves (a skirt roof over the ground-floor veranda and the main hip-and-gable roof on top), small green-grey ridge ornaments, red lanterns hanging at the corners of the lower eave, the blank plaque between the two roofs. A small stone lantern at each side of the steps. Clearly the most noticeable building on the plaza, but still lower than the hall on the cliff behind. The chibi child stands on the steps for scale.
```

```gemini b-trong
Option B interior: the ground-floor classroom of the two-storey lecture hall, seen from the back of the room toward the front, the folded-open front doors letting in the plaza daylight. Three rows of low wooden desks with red floor cushions (one chibi child in a pale-blue hanfu kneeling at a desk for scale), a raised teacher's platform with a low desk, the kind elderly teacher (long white beard, wide ivory over-robe with dark-indigo trim over a grey-blue inner robe) beside a large dark blackboard on a wooden frame; on one side a wooden staircase climbs to the reading loft above, its balcony railing visible through an opening in the ceiling with shelves of books; red pillars and exposed wooden beams. Blackboard, books and scrolls are BLANK — NO letters, NO Chinese characters, no text anywhere. Landscape 16:9.
```

```gemini c-ngoai
Option C "open study pavilion": a wide single-storey pavilion with NO walls, only rows of red pillars on a low stone base, a broad grey upturned hip-and-gable roof; rolled-up bamboo blinds hang under the eaves; inside, clearly visible from the plaza, rows of low wooden desks with red cushions and a dark blackboard on a wooden frame at the back (facing the plaza); a small wooden drum on a stand and a bronze bell hanging at one front corner of the eave; a big old pine from the plaza corner leans over one end of the roof; potted orchids and a low wooden bench along the front. Light, open, friendly — passers-by can see the class studying. The chibi child sits at a desk for scale.
```

```gemini c-trong
Option C interior: under the roof of the open study pavilion, seen from the plaza side toward the teacher, the stone plaza and balustrade visible between the pillars on both sides, bamboo blinds half rolled. Rows of low wooden desks with red floor cushions (one chibi child in a pale-blue hanfu kneeling at a desk for scale), the kind elderly teacher (long white beard, wide ivory over-robe with dark-indigo trim over a grey-blue inner robe) standing beside a large dark blackboard on a wooden frame, a low wooden cabinet of scroll cases, the small drum and the hanging bell at the corner, soft daylight and the pine branches above the roof edge. Blackboard and scrolls are BLANK — NO letters, NO Chinese characters, no text anywhere. Landscape 16:9.
```

```gemini to-su-trong
tham-chieu: design/concept/lop-hoc/a-giang-duong-tua-vach.png
Interior of the FOUNDER'S ANCESTRAL HALL of the academy — this is the hall in the attached picture (single-storey, red pillars, grey tiled roof, built on a terrace against a rock cliff), its classroom furniture now removed. Same soft low-poly clay style. Seen from the open doorway toward the back wall: a long dark-red lacquered ALTAR TABLE across the back, on it a bronze incense burner with thin curls of smoke, two red candles, offering plates of peaches and buns, and a row of small wooden ANCESTOR TABLETS (blank faces); behind the altar on a raised dais a seated, gentle, life-size STATUE of the founding master (an elderly scholar in a wide robe and a scholar's cap, hands folded, kind expression, painted in soft muted colours, not gold-plated); above it a blank horizontal plaque, two long blank vertical boards on the pillars either side; yellow silk curtains tied back, a pair of tall stone lanterns, a prayer cushion on the floor in front of the altar with the chibi child in a pale-blue hanfu bowing on it for scale. Part of the back wall is the natural rock of the cliff with moss. Calm, warm, respectful, not scary, not imperial gold. Plaque, boards and tablets are BLANK — NO letters, NO Chinese characters, NO numbers, no text anywhere. Landscape 16:9.
```

## Kết quả
- Chờ Claude Desktop làm 7 ảnh (`a-ngoai` `a-trong` `b-ngoai` `b-trong` `c-ngoai` `c-trong` `to-su-trong`) — "làm ảnh Gemini phiếu
  hoc-duong-moi" → `C:/ai3d/gemini/ra/hoc-duong-moi/`.
- Sau đó: người dùng xác nhận **chỗ 1a / 1b** (hoặc 2) + chọn **A / B / C** (+ duyệt ảnh Tổ Sư Đường) → chụp Canvas 3D đánh dấu chỗ
  (`design/screens/HocDuongMoi-cho-dat-1.png`) → chốt `design/concept/hoc-duong-moi/<a|b|c>-ngoai.png`, `<…>-trong.png`,
  `to-su-trong.png` + mục `design/CHANGELOG.md` → mới sửa đặc tả (`buildings` thêm nhà mới, đổi `title` nhà cũ "Tổ Sư Đường", dời
  `su-phu` + phòng học) / code / model (`/tai-nguyen` nếu làm `.glb` như `giang-duong`).
- 2026-11-22.35: 7 ảnh làm xong (`C:/ai3d/gemini/ra/hoc-duong-moi/`; ảnh trong lớp gửi kèm ảnh ngoài cùng phương án). Người dùng chọn **A**, chốt Tổ Sư Đường
  → `design/concept/hoc-duong-moi/`. Ảnh A đặt cổng quay ra phía camera — dựng cảnh giữ hướng cửa về lan can theo chỗ 1.
