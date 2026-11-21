# Phiếu concept: lớp học HSK ở Khởi Nguyên Trấn (V-206)
- Trạng thái: chờ thiết kế — người dùng chọn **chỗ đặt** (A / B / C) rồi tạo ảnh Gemini dáng nhà, chốt vào `design/concept/lop-hoc/`
- Đợi bởi: `docs/tasks/2026-11-22-lop-hoc-hsk.md` (phần B)

Người dùng 2026-11-22: "Bây giờ ở khởi nguyên trấn tôi cần thêm 1 lớp học ở nơi nào đó nhằm mục đích là nơi để người học đăng ký học
chuyên nghiệp các cấp độ". Lớp học là **nguồn học chính** (cùng từ gắn vật): gặp thầy → chọn cấp HSK → học theo buổi → kiểm tra cuối
cấp → chứng chỉ. Công trình mới trong trấn → ảnh concept trước (`decisions/0006`). Chữ trên biển do code viết (tiếng Việt, R-HUD-4) —
ảnh để **trống chỗ chữ**. Biển tên theo kiểu **hoành phi** đã chốt (`design/concept/bien-ten/a-hoanh-phi.png`).

## 1. Chỗ đặt — người dùng chọn một

Ảnh: `design/screens/LopHoc-cho-dat-tren.png` (Canvas 3D nhìn trên xuống, khung màu A / B / C; bắc ở trên, Cổng Trấn + "Về nhà" ở dưới)
· `design/screens/LopHoc-cho-dat-a.png` (chỗ A nhìn từ đường chính Cổng Trấn). Toạ độ theo `npm run scene:check` (x đông, z nam).

| Chỗ | Ở đâu | Toạ độ / cỡ nền | Vì sao | Điểm trừ |
|---|---|---|---|---|
| **A** (đề xuất) | Bãi cỏ **phía tây Cổng Trấn**, sau tiệm Tạp hoá, dưới tường nam Kỳ Văn Uyển | tâm **(-33; 30)**, nền đến **24 × 16 m** (x -45…-21, z 22…38); hiện là bục phẳng `terrain.plateaus` (-53; 18)…(-8; 42), **không nhà, cây, vật, NPC** | Người mới hạc / cổng xuống ở (0; 48) đi lên là thấy ngay bên trái; sát **bảng nhiệm vụ** + Tiểu Mặc (ôn / việc hằng ngày cùng một góc); đất phẳng sẵn, rộng nhất trấn; núi tây làm nền đẹp | Cần lối đá từ đường chính (đi phía nam Tạp hoá, z ≈ 38) — tiệm Tạp hoá che một phần mặt nhà nếu nhà quay đông |
| **B** | Sau hàng trúc nam **Mặc Trì**, phía đông Cổng Trấn | tâm **(22; 37)**, nền ≈ **14 × 14 m** (x 15…29, z 30…44); trống, chưa có bục (đất nhấp nhô nhẹ, noise 1,2 m) | Đối xứng Tạp hoá qua đường chính, yên tĩnh, có hàng trúc che phía bắc — hợp "học đường" | Nhỏ hơn A; sát chân đồi đông (đỉnh (41,9; 48,6) r 16) → phải thêm bục san nền; lối vào ngắn từ đường chính |
| **C** | **Dùng lại Tàng Thư Các** (tầng 2 "Khu tự học", 24 bồ đoàn) | nhà sẵn tâm (-33; -22) 18 × 9 m | Không xây mới; "thư viện + lớp" hợp nghĩa; cho Tàng Thư Các vai trò mới khi bỏ mượn sách | Xa cổng (phía tây bắc, qua Quảng Trường + Kỳ Văn Uyển); không phải "nhà lớp" riêng nổi bật; tầng 2 phải leo cầu thang |

Chọn A hoặc B → làm ảnh mục 2 (dáng nhà). Chọn C → chỉ làm ảnh nội thất (`trong-lop`) + biển.

## Câu lệnh Gemini

```gemini-cau-hinh
ten: lop-hoc
loai: concept
tham-chieu: design/concept/gia-vien-moi/san-nha.png, design/concept/bien-ten/a-hoanh-phi.png, design/screens/LopHoc-cho-dat-a.png
mau: khong
```

```gemini chung
Concept art for a cozy children's mobile game in a gentle ancient-Chinese fairy-tale world, soft low-poly clay 3D exactly like the first attached picture (matte, rounded, warm colours, soft daylight, chibi child in a pale-blue hanfu with a black hair bun, 2.1 m tall for scale). The subject is a small village ACADEMY / school hall (a classroom where children enroll to study by levels) placed on a flat grassy meadow at the foot of soft grey-green mountains, next to a stone-paved main street, like the third attached picture. Above the entrance hangs a horizontal name plaque in exactly the style of the second attached picture (dark-red lacquer, carved gold cloud border, cream inner panel) — the plaque face is BLANK. NO letters, NO Chinese characters, NO numbers, no text anywhere. Three-quarter view from the street, slightly from above. Landscape 16:9.
```

```gemini kieu-4
ONE single image split into a 2 x 2 grid of four equal panels separated by thin cream gaps, NO text, NO letters, NO Chinese characters anywhere, blank plaques only. Every panel: soft low-poly clay 3D exactly like the attached pictures, the same grassy meadow and stone street, the chibi child walking toward the entrance for scale, a blank dark-red hoanh-phi plaque above the door. Panel top-left "courtyard academy": a low white-washed wall with a small tiled gate in front, through the gate a stone courtyard with a half-moon pond and a tiny arched stone bridge, at the back a one-storey lecture hall with grey tiled hip-and-gable roof, red pillars and open lattice doors, two pine trees. Panel top-right "two-storey study hall": a two-storey hall with a wraparound wooden balcony on the upper floor, green-glazed tile roof with upturned eaves, wide stone steps up to the open front, red lanterns, a stone notice board for class levels beside the steps. Panel bottom-left "garden pavilion school": an open-sided long hall with rolled-up bamboo blinds so the rows of low desks and the teacher's blackboard are visible inside, surrounded by bamboo and blossoming plum, a small bell hanging under the eaves. Panel bottom-right "village schoolhouse": a modest single building with dark wooden walls, grey tiles, a deep front porch with benches, paper windows glowing warm, a wooden rack of scroll cases outside, a small vegetable patch and a well.
```

```gemini kieu-chon
tham-chieu: C:/ai3d/gemini/ra/lop-hoc/kieu-4-1.png
Large version of the chosen panel from the attached 2 x 2 sheet (replace this line with the chosen style's description from block kieu-4 before running): same building, same plaque blank, seen from the stone street at three-quarter view with the chibi child at the entrance steps for scale, building about 14–16 m wide, roof ridge about 9 m high (clearly much taller than the child), stone path linking the door to the main street, two stone lanterns at the path.
```

```gemini trong-lop
Interior of the academy classroom, same soft low-poly clay style: a warm wooden hall seen from the back of the room toward the front, three rows of low wooden desks with red floor cushions for students (seats empty, one chibi child in a pale-blue hanfu kneeling at a desk for scale), at the front a raised wooden platform with the teacher's low desk, an elderly kind teacher with a white beard in grey-green scholar robes standing beside a large dark blackboard on a wooden frame, a shelf of scroll cases and a potted orchid on the side, paper lattice windows letting in soft daylight. The blackboard and every scroll are BLANK — NO letters, NO Chinese characters, no text anywhere. Landscape 16:9.
```

## Kết quả
- (chưa tạo) — người dùng chọn chỗ A / B / C; lượt 1 `kieu-4` (A / B) → chọn ô → sửa khối `kieu-chon` → lượt 2; `trong-lop` làm cùng
  lượt 1. Chốt → `design/concept/lop-hoc/<kieu>.png`, `design/concept/lop-hoc/trong-lop.png` + mục `design/CHANGELOG.md`.
