# V-275 — Long Cung: thêm công trình, giãn bốn chủ trò thành bốn "nha môn" quanh quảng trường
- Yêu cầu (người dùng 2026-11-24, chuyển tiếp nhận xét): "map Cung Ngọc [Long Cung, mã `bong-lai`] đang cảm giác **thiếu các công
  trình như Khởi Nguyên Trấn** và các NPC đang **đứng chơi vơi**, ngoài ra đang **co cụm lại 1 chỗ** — chưa hài lòng, hãy lên kế hoạch cải thiện".
- Loại: cảnh 3D (bố cục + công trình mới) · Cỡ: lớn · Trạng thái: **đang làm** (duyệt 2026-11-24: phương án **A**; **Đợt 0** làm ngay; gói nhỏ đồng ý — khối trước Tripo sau, nhà ốc kín, Thuỷ Tạ có ghế, Long Vương để dành Cung Vỏ Sò) (bước 1 = ảnh concept — decisions/0006)
- Phiếu ảnh: `docs/phieu_thiet_ke/2026-11-24-concept-long-cung-cong-trinh.md` (6 ảnh). Hồ sơ phong cách: `docs/tham_khao/long-cung-cong-trinh.md`.

## Hiện trạng (đặc tả `design/scene/bong-lai.json`, ảnh `anh/V269-sau-tren.jpg`, `anh/V269-sau-nguoi.jpg`)

- Ranh đi được x −28 … 32, z −12 … 48 (60 × 60 m); nền phẳng (plateau) rộng hơn: x −34 … 38, z −18 … 52.
- **Một công trình duy nhất**: Cung Vỏ Sò tâm (4; 4), nền r 10 (chiếm x −6 … 14, z −6 … 14). `buildings[]`, `gates[]`, `props[]`
  **rỗng**; 1 lối cát chéo (−8,4; 41,2) → (0,7; 14,4); bãi cát trắng; 5 hang đá, 3 vỏ trai, san hô / rong.
- 4 chủ trò: Bến Câu Quy Thừa Tướng (−12,7; 27) · Hang Cá Cua Tướng (−10; 12) · Án Ngọc Long Nữ (8; 16) · Bãi Trai Tôm Binh (8; 26).
- So với Khởi Nguyên Trấn (`scene.json`): **6 nhà + 1 cổng bài phường + 58 đồ (props) + 13 lối + 4 dây đèn + 13 khu có tên**.
  Long Cung: **0 nhà, 0 cổng, 0 đồ, 1 lối, 4 khu**.

## Chẩn đoán

1. **Chơi vơi**: NPC đứng trên bãi cát phẳng, cụm vật cao ≤ 1,8 m (thấp hơn NPC 2,3–2,6 m). Không có gì **sau lưng / trên đầu**
   NPC (mái, cột, tường, cổng) để đóng khung → NPC như đặt tạm giữa sân. Trấn thì mỗi NPC đứng trước / trong một nhà.
2. **Co cụm**: cả 4 chủ trò nằm trong khung x −13 … 8, z 12 … 27 (≈ 21 × 15 m) ở giữa map, cách nhau 8–15 m, bám một lối cát
   duy nhất; nửa đông (x > 14), tây bắc và hai bãi cát lớn phía nam trống. Nhìn từ bãi hạc thấy một đám ở cuối lối.
3. **Không có nhịp "thành phố"**: không cổng, không quảng trường, không lối nhánh — lối cát đi thẳng tới bậc cung là hết. Trấn có
   nhịp cổng → phố → quảng trường → điện; Long Cung chưa có.

## Bố cục — hai phương án (bắc = trên, −z; tây = trái)

### Phương án A — "Giãn trong ranh cũ" (khuyên dùng)

Giữ ranh 60 × 60 (có thể nới nhẹ tới mép nền phẳng sẵn có x −32 … 36 cho hậu cảnh — không đổi địa hình). Đổi lối chéo thành
**trục ngự gần thẳng bắc – nam** x ≈ 1…2; bốn nha môn ra **bốn góc**, mỗi khu cách trục 15–19 m, nối bằng lối nhánh.

```
 z=-12 ┌────────────────────────────────────────────────────────────┐
       │              ~~ rong ~~      ╭──────────╮                    │
       │  hang đá                     │  CUNG    │   hang (dời 28;-2) │
       │ ┌──────────────┐             │ VỎ SÒ    │                    │
 z=4   │ │ THUỶ TRẠI    │             │ (4;4)    │  ┌──────────────┐  │
       │ │ Cua Tướng    │◄──lối──┐    ╰──bậc─────╯  │ NGỌC CÁC     │  │
 z=10  │ │ (-14;10) →   │        │   cột rồng ║ ║   │ Long Nữ      │  │
       │ │ cổng trại,   │        │  ┌─────────────┐ │ ← (19;14)    │  │
       │ │ lều, cờ, 3 hang│      └──┤ QUẢNG TRƯỜNG├─┤ lầu ngọc 6 góc│  │
 z=20  │ └──────────────┘ lầu trống │  (2;20) ∅12 │ │  2 mái        │  │
       │                    ▣       │ bệ Định Hải │ └──────────────┘  │
       │                            └──────┬──────┘  lầu chuông ▣      │
 z=26  │ ┌──────────────┐    nhà ốc ○      │      ○ nhà ốc           │
       │ │ THUỶ TẠ CÂU  │    đèn ngọc •    │trục  • đèn ngọc  ┌──────┐ │
 z=31  │ │ Quy Thừa Tướng◄────lối────┐     │      ┌──lối────►│ CHÒI │ │
       │ │ (-16;31) →   │  vực xanh  │  ═══╧═══ CỔNG LONG    │TUẦN  │ │
       │ │ đình trên sàn│            └──(1;34)  CUNG ──────┘ │BIỂN  │ │
 z=39  │ └──────────────┘                  ( bãi hạc 0;39 )   │(20;33)│ │
       │        cột cửa lặn ◇◇ → Chợ Đêm (-9;42)              └──────┘ │
 z=48  └────────────────────────────────────────────────────────────┘
      x=-28                         x=2                            x=32
```

- Khoảng cách NPC: Thuỷ Trại ↔ Thuỷ Tạ 21 m · Ngọc Các ↔ Chòi Tuần 19 m · tây ↔ đông 33–36 m (hiện nay 8–15 m).
- Đi từ bãi hạc: qua **cổng** → hai nhà ốc + đèn ngọc → **quảng trường** (bệ Định Hải giữa, lầu chuông đông / lầu trống tây,
  cột rồng hai bên bậc) → cửa cung. Bốn lối nhánh ra bốn góc, mỗi nha môn quay mặt về quảng trường / trục.
- Hang đá (22,5; 13) dời (28; −2) nhường Ngọc Các; vỏ trai (22; 31) nhập cụm Chòi Tuần; san hô / rong / bãi cát vẽ lại theo lối mới.
- Ưu: sửa cả "co cụm" lẫn "chơi vơi", đi bộ ≈ 4–5 s giữa hai chỗ (trẻ không mỏi), **không đổi địa hình / ranh / cổng Chợ Đêm**,
  hiệu năng an toàn. Nhược: phố chỉ 2–4 nhà ốc (đoạn cổng → quảng trường ≈ 8 m), chưa "rộng" như trấn.

### Phương án B — "Nới map thành kinh thành"

Nới ranh x −46 … 50, z −24 … 66 (≈ 96 × 90 m): nền phẳng + `edge.radius` 66 → ≈ 86, đẩy các đồi `peaks` ra ngoài. Trục dài:
bãi hạc + cổng Chợ Đêm dời (2; 60) → **cổng** (2; 52) → **Phố San Hô** z 34 … 50 (6–8 nhà ốc kín hai bên, đèn, cây san hô lớn)
→ quảng trường (2; 24) ∅ 18 → cung. Bốn nha môn cách trục ≈ 32 m, **mỗi khu 2–3 công trình** (trại có tháp canh + lều + bãi tập;
thuỷ tạ cạnh "vực xanh" ∅ 12; Ngọc Các có hành lang + hồ ngọc; chòi tuần + bãi trai rộng), còn đất cho Long Vương / cửa hàng sau.

```
              [hang]        ( CUNG VỎ SÒ )         [hang]
   THUỶ TRẠI (-32;8) ◄──── QUẢNG TRƯỜNG (2;24) ────► NGỌC CÁC (34;6)
                              │  Phố San Hô
   THUỶ TẠ (-30;40) ◄─────────┤  nhà ốc · đèn · san hô ─────► CHÒI TUẦN (32;42)
     vực xanh                 │
                           CỔNG (2;52)
                           bãi hạc (2;60) ── cổng Chợ Đêm
```

- Ưu: "có phố" thật, giống trấn nhất; chỗ cho nội dung sau. Nhược: đi 30–40 m giữa hai chỗ (8–10 s), phải lấp đất trống (thêm
  ≈ 40–55 draw call, 40–60k tam giác — vượt trần ở góc nhìn rộng nếu không ẩn theo tầm), sửa địa hình + ranh + cổng Chợ Đêm +
  điểm xuất phát + bản đồ lớn; việc gấp đôi A.

**Khuyên A.** A là "B thu nhỏ" — cùng hướng bốn khu, cùng trục; nếu ảnh toàn cảnh chốt xong vẫn thấy chật thì nới dần ra B
(dời mỗi khu ra xa theo đúng hướng), không làm lại.

## Công trình

Nguyên tắc: mỗi chủ trò **đứng trước / dưới mái** một công trình hợp chức vụ, cụm vật hiện có (V-264) giữ và xếp vào sân / hiên
công trình; màu công trình theo màu vòng cát sáng của trò. Dựng bằng khối (`kien_truc/` có sẵn đổi màu khi được) — **không model
Tripo ở đợt 1** (xem "Cần quyết").

| Chủ trò → công trình | Kích thước, chất liệu, màu | Dựng |
|---|---|---|
| **Quy Thừa Tướng → Thuỷ Tạ Câu** (đình bến trên sàn gỗ nhô ra một **vực xanh** ∅ 8 — chỗ nước sâu để câu) | đình 4 cột 4 × 4, cột 2,6, mái cong lam ngọc `#3F8F9A` viền kim, cột san hô `#D9776A`; sàn gỗ 6 × 4 `#B0784A` cao 0,4 + bậc; vực = đĩa xanh đậm `#2E7F8C` viền đá; NPC ngồi đệm dưới mái nhìn ra vực, bến / giỏ / lưới / đèn cá chép đặt quanh sàn | `dinh` (sides 4, `roofColor` `pillarColor` `trim`, `benches`) **có sẵn**; sàn = khối mới nhỏ (hoặc `ben-nuoc`); vực = trường mới `seaFloor.pits` (đĩa decal, không va chạm) |
| **Cua Tướng → Thuỷ Trại** (doanh trại thuỷ binh) | sân trại 10 × 8, hàng rào cọc san hô cao 0,8; **cổng trại** 2 trụ 3,2 + xà + 3 cờ tam giác đỏ / lam / lục; 2 **lều tròn** ∅ 3 cao 2,6 (nón cụt + mái nửa cầu vỏ sò kem); giá binh khí (gậy, kích đầu tròn); ba hang cá vòm màu giữ trong sân; Cua Tướng đứng giữa cổng trại, Tôm Binh hai bên | **kiểu mới** `thuy-trai` (prop nhóm khối, gộp 1–2 lưới); cờ dùng lại cờ cụm Hang Cá |
| **Long Nữ → Ngọc Các** (lầu ngọc lục giác hai tầng mái) | ∅ 5, cột 3,0, mái chồng 2 tầng tím xà cừ `#B58BD6` viền kim, cột ngà `#F4E9DC`, chóp minh châu trắng sáng; nền tròn 2 bậc san hô ∅ 7; án ngọc + giá chuỗi + rương dưới mái, Long Nữ sau án | `dinh` (`sides` 6, `eaves` 2, `pillarH` 3) **có sẵn** đổi màu; chóp minh châu = prop nhỏ; nền = bục mới (hoặc `stoneYard`-kiểu đĩa) |
| **Tôm Binh Tuần Biển → Chòi Tuần Biển** (chòi canh cao) | 4 cọc san hô cao 3,6, sàn 2,6 × 2,6 ở 2,4 m, lan can, thang, mái chóp nhỏ lam biển sâu `#2E5F8C`; **ốc loa lớn** treo / dựng cạnh làm kèn báo; ba vỏ trai + vòng sóng âm trên bãi trước chòi; Tôm đứng dưới chân chòi | **kiểu mới** `choi-canh` (khối, 1–2 lưới); cụm Bãi Trai giữ |
| **Cổng Long Cung** (bài phường 3 gian 4 trụ 3 mái) | rộng 9, cao 6,2; trụ san hô, chân xà cừ, mái lam ngọc, chóp ngọc trai; **biển trống** | `gates[]` bài phường **có sẵn**; cần trường mới "không biển" (`GateSpec.title` đang bắt buộc — R-HUD-4) |
| **Quảng trường Thuỷ Tinh** | nền tròn xà cừ ∅ 12 (A) / 18 (B), viền cuội; **6 cột rồng** cao 4 hai bên bậc cung; **bệ Định Hải** trống giữa (∅ 2,4 — vật kể chuyện hồi 3) | nền = đĩa (mở rộng `stoneYard` thành mảng, hoặc `seaFloor.sand` thêm `color`); `cot-rong` **prop mới** (instancing); bệ = prop mới |
| **Lầu chuông (đông) · lầu trống (tây)** | đình 4 cột 3 × 3, chuông đồng vàng ∅ 0,9 / trống đỏ ∅ 1,1 treo giữa | `dinh` có sẵn + prop mới `chuong` / `trong-lon` |
| **Phố San Hô — nhà ốc kín** ×2–4 (A) / 6–8 (B) | ∅ 3–4, cao 3–3,5, cửa vòm rèm rong khép | **kiểu mới** dùng lại hình ốc của Cung Vỏ Sò thu nhỏ (`seaFloor` thêm `shells[]`) |
| **Đèn minh châu** ×8–12 dọc trục + lối nhánh · **cây san hô lớn** ×6–10 | trụ 1,6 + cầu ∅ 0,35 sáng · san hô cao 3–5 | đèn: `den-da` thêm đỉnh cầu (hoặc prop mới); cây: `corals` thêm `scale` |

Công trình nổi bật cho Tripo (decisions/0003) — **để sau, tuỳ chọn**: Cổng Long Cung hoặc Ngọc Các (≤ 6k tam giác), chỉ khi bản khối
đã đặt đúng chỗ và người dùng muốn "đẹp hơn".

## Hiệu năng (trần 150 draw call / 150k tam giác — quy tắc cứng 4)

- Hiện góc chơi ≈ 46–57 draw call, ≈ 96–131k tam giác.
- A thêm (cả cảnh): đình ×3 (Thuỷ Tạ, lầu chuông, lầu trống) + Ngọc Các ≈ 12–14 DC; cổng 3; thuỷ trại 2–3; chòi canh 2; cột rồng /
  đèn / bệ instanced 3–4; nhà ốc gộp 1–2; nền quảng trường + vực 2 → **≈ +26–30 DC cả cảnh, ≈ +14–18 trong một góc** (khu rải ra
  nên một góc không thấy hết) → ≈ 60–75 / 150. Tam giác: đình ≈ 1,5–3k, lầu ngọc ≈ 4k, cổng ≈ 2,5k, thuỷ trại ≈ 3k, chòi ≈ 1,5k,
  cột rồng 6 × 0,6k, nhà ốc 4 × 0,8k → **≈ +20–24k cả cảnh, +10–16k một góc** → góc nặng nhất ≈ 141–147k, **sát trần**.
- Bắt buộc kèm: (1) **gộp lưới tĩnh theo vật liệu** mỗi khu (`mergeGeometries`, màu đỉnh — một khu ≈ 1–2 DC); (2) **đo trước**
  góc 131k xem tam giác nằm đâu (đoán: 4 model Tripo chủ trò + san hô / rong) — giảm model chủ trò về ≤ 8k mỗi con (`model:clean`)
  và bớt cụm san hô / rong trùng chỗ công trình mới → gỡ 15–25k; (3) ẩn cụm vật / công trình ngoài 45 m như NPC (R-NPC-1).
- B: thêm ≈ 40–55 DC, 40–60k tam giác → chỉ làm khi có (1)–(3) và đo fps Android tầm trung ≥ 30.

## Thứ tự làm

0. **Đợt 0 — làm ngay, không cần concept** (miễn theo decisions/0006: "dời, đặt NPC"): **chỉ nếu người dùng chọn A** — dời 4 chủ
   trò + cụm vật về bốn góc theo sơ đồ A, trục ngự thẳng + 4 lối nhánh (`paths`), vẽ lại bãi cát / san hô / rong, dời hang
   (22,5; 13). Không thêm công trình. Sửa sổ R-TRO-1, R-NPC-12, R-HANH-10 trước → `/dong-bo-quy-tac` → `cungNgoc.test.ts` → json.
   Cỡ nhỏ (một việc `/canh`), sửa ngay "co cụm"; "chơi vơi" còn tới đợt 2.
   **Đã làm (2026-11-24, nhánh `viec/long-cung-dot0`)**: Cua Tướng (−14; 10) nhìn 55° (+ hai Tôm Binh (−14,5; 11,25) · (−13; 9,1)),
   Quy Thừa Tướng (−16; 31) nhìn 93°, Long Nữ (19; 14) nhìn −73°, Tôm Binh Tuần Biển (20; 33) nhìn −99° — mỗi NPC nhìn dọc lối
   nhánh của mình, lối dừng trước mặt 2,3 m. `paths`: trục (0,2; 35) → (0,7; 14,4), lối cổng Chợ Đêm → bãi hạc, 4 nhánh từ hai ngã
   z 30 / z 20. Dời hang (−18; 7) → (−23; 5), (22,5; 13) → (30; 10); vỏ trai (−21; 28) → (−24; 24), (12,6; 29,2) → (11; 41),
   (22; 31) → (27; 38); san hô / rong / bọt dời khỏi lối và trước mặt NPC; bãi cát 6 đĩa (4 dưới chủ trò + 2 nhỏ giữa nhánh),
   không đè lối. Cổng (1; 34), quảng trường (2; 20) để trống. Không thêm vật / lưới mới (lối vẽ vào màu đất). Sổ R-HANH-10,
   R-TRO-1, R-NPC-12 đã sửa — **chưa chép online** (phiên chính chép). Test `cungNgoc.test.ts` (lối nhánh, hướng, trước mặt thoáng,
   cách nhau ≥ 18 m, chừa chỗ công trình). Ảnh `anh/V275-dot0-{tren,nguoi,tay,dong}.jpg`.
1. **Ảnh concept** (bắt buộc — công trình / kiến trúc mới): phiếu `2026-11-24-concept-long-cung-cong-trinh.md`, 6 ảnh (toàn cảnh,
   4 công trình chủ trò, cổng + quảng trường). Làm: Claude Desktop. Người dùng chốt → `design/concept/long-cung-cong-trinh/` + CHANGELOG.
2. **Đặc tả + code theo concept** (`/canh` + `/lead tiếp`), mỗi bước đo fps / draw call / tam giác trước – sau:
   - [x] 2a. Đặc tả: `buildings[]` (Thuỷ Tạ, Ngọc Các, lầu chuông, lầu trống — `dinh` đổi màu), `gates[]` (cổng, không biển),
     `site.areas` (5 khu mới có tên), toạ độ cụm / NPC khớp công trình. Mặc định trường mới giữ cảnh cũ (quy tắc 8).
   - [x] 2b. Code nhỏ trong `web/src/scene/`: cổng không biển, `seaFloor.pits` (vực), `corals.scale`, đèn đỉnh cầu, nền quảng trường.
   - [x] 2c. Kiểu mới `thuy-trai`, `choi-canh`, `cot-rong`, `chuong` / `trong-lon`, bệ Định Hải, nhà ốc (`seaFloor.shells`) — gộp lưới.
   - [x] 2d. Gộp lưới tĩnh theo khu + ẩn theo tầm; giảm model chủ trò nếu đo thấy nặng.
   - [x] 2e. Ảnh so concept 3 góc (`docs/tasks/anh/V275-*.jpg`); `scene:check` (chạm, khoảng cách chỗ trò ≥ 8 m, không chữ Hán).
   **Đợt 1 đã làm (2026-11-24, nhánh `viec/long-cung-dot1`)** — 2a–2e: `gates[]` cổng (0,3; 33,6) `blank` + `pearl`; `buildings[]` 4 đình
   (Thuỷ Tạ có ghế, lầu trống, lầu chuông, Ngọc Các 6 cạnh 2 mái); `seaFloor` thêm `plazas` `pits` `decks` `rounds` `altars`
   `dragonPillars` `shellHouses` `lamps` `bells` `camps` `towers` + `townColors` (`congTrinhBienSpec.ts`, dựng `congTrinhBien.ts`,
   `traiChoiBien.ts` — khối Lambert, `mergeSoft` gộp chung); khu bản đồ: Quảng Trường, Thuỷ Trại, Chòi Tuần Biển (bỏ Sân Cát Trắng,
   Hang Cá; Thuỷ Tạ / Ngọc Các ghi bằng tên đình). Hiệu năng Canvas 3D (SwiftShader): góc chơi 71 → 72 draw call, 111,6k → 125,2k
   tam giác; góc nặng nhất (trên cao) 92 → 94, 123,7k → 137,3k — dưới trần, chưa cần ẩn theo tầm. Test `longCungCongTrinh.test.ts`.
   Ảnh `anh/V275-dot1-*-so.jpg`. Sổ R-HANH-10, R-TRO-1, R-NPC-12, R-NGOI-1, R-BANDO-2 đã sửa — chưa chép online.
3. (Tuỳ) Tripo cho Cổng / Ngọc Các · Long Vương ở cửa cung (phiếu riêng, để dành).

## Luật sẽ đổi (sổ trước → `/dong-bo-quy-tac` → test → code)

- **R-HANH-10** — bố cục Long Cung: trục ngự, cổng, quảng trường (lầu chuông / trống, cột rồng, bệ Định Hải), nhà ốc, bốn nha môn;
  vật chặn mới (R-VA-1); dời hang; (B: ranh mới, cổng Chợ Đêm, điểm xuất phát).
- **R-TRO-1** — bốn chỗ trò "xen trái phải dọc lối cát" → "bốn nha môn quanh quảng trường", toạ độ + ví dụ mới, khoảng cách.
- **R-NPC-12** — NPC đứng trước / trong công trình (Quy Thừa Tướng ngồi dưới mái thuỷ tạ), ví dụ toạ độ (ví dụ Long Nữ (−3; 13) đang cũ).
- **R-HANH-1 / R-BANDO-*** — nếu tên khu mới hiện trên bản đồ lớn (`site.areas`): kiểm nhãn khu.
- **R-NGOI-1** — nếu thuỷ tạ / lầu có ghế ngồi (`benches`).
- **R-HUD-4** — không đổi; kiểm biển cổng trống, cờ trơn.
- Test: `web/src/cungNgoc.test.ts` (toạ độ chỗ trò, chặn, đi qua được).

## Cần quyết (đề xuất kèm theo)

1. **Bố cục A hay B** — khuyên **A** (đủ sửa cả hai lỗi, nhẹ, giữ ranh; nới ra B sau được).
2. **Làm Đợt 0 ngay?** — khuyên **có** nếu chọn A (dời NPC miễn concept, thấy đổi ngay). Phương án khác: chờ ảnh toàn cảnh rồi dời một lần.
3. **Tripo cho công trình?** — khuyên **không ở đợt 1** (khối đổi màu đủ "ra chất", tiết kiệm tam giác); cân nhắc cổng / Ngọc Các sau.
4. **Nhà ốc ở phố** — khuyên **kín, chỉ trang trí** (như `nha-o` closed); sau có thể thành cửa hàng.
5. **Ngồi được trong thuỷ tạ / lầu** (R-NGOI-1)? — khuyên có ghế ở thuỷ tạ (cạnh Quy Thừa Tướng), lầu chuông / trống không.
6. **Long Vương** — giữ để dành cho Cung Vỏ Sò (không đặt trong đợt này).

## Phạm vi
**Sẽ sửa**: `design/scene/bong-lai.json` (sau khi chốt — qua `/canh`), `web/src/scene/` (kiểu mới, trường mới, gộp lưới),
`web/src/scene/{chuTroSpec,vat_chu_tro,cungNgocSpec}.ts`, `scene/parts/cungNgoc*.ts` (cụm vật, đáy biển), sổ `HANH.md` `TRO.md` `NPC.md`, `cungNgoc.test.ts`.
**Cần kiểm tra**: `scene:check`, bản đồ lớn (`ban-do.json` nhãn khu), Canvas 3D `?canh=bong-lai`, fps Android.
**Không đụng**: cử động / mắt NPC (`web/src/player/` — V-274 đang làm), màn trò 2D, các vùng khác.

## Kiểm tra cuối
dart tool/check.dart --changed · cd web && npx tsc --noEmit && npm test && npm run scene:check && npm run build ·
cd app && flutter analyze · dart tool/rule_trace.dart · ảnh so concept 3 góc + số draw call / tam giác / fps trước – sau

## V-277 — nới bố cục theo concept (người dùng 2026-11-24: "quá hẹp, không giống ảnh minh hoạ")

Làm 2026-11-24, nhánh `viec/long-cung-rong` — nới dần theo hướng B như đã ghi ("A là B thu nhỏ"), không làm lại.

| Đo | V-275 đợt 1 | Concept (`toan-canh`, `cong-quang-truong`) | V-277 |
|---|---|---|---|
| Ranh đi được | 60 × 60 (x −28…32, z −12…48) | — | **84 × 89** (x −40…44, z −12…77); nền phẳng (−46…50, −18…82), mép vực 66 → 70 quanh (2; 30), đồi ra ngoài |
| Chỗ xuất phát → cổng | 5,4 m (cổng chiếm hết khung) | cổng tiền cảnh, thấy quảng trường + cung | **12 m** (bãi hạc (0,5; 68), cổng (0,5; 56)); tới từ Chợ Đêm (−4,5; 70,8) nhìn 170° (trước 96° — nhìn ngang) |
| Cổng → mép quảng trường | 7,6 m | ≈ 2 bề ngang cổng | **18 m** (Phố San Hô giữa) |
| Quảng trường | ∅ 12, mép bắc sát bậc cung (0,5 m) | tròn, rộng ≈ 1,6 bề ngang cổng | **∅ 18** tâm (0,5; 29), cách bậc cung 6,5 m (cột rồng giữa) |
| Nhà ốc ↔ trục | 4 m, chen z 27…29 | hai hàng so le, có khoảng | **6–11 m**, hàng z 42 / 47,5 trên hai bãi cát |
| Nha môn ↔ trục / nhau | 13–20 m / ≥ 18 m, bãi ∅ 11–12 | bốn góc, sân riêng | **24–28 m / ≥ 37 m**, bãi riêng ∅ 14 không chạm nhau |
| Cỡ so người (2,1 m) | cổng 6,2 (≈ 3×), nhà ốc 3,8–4,2 | cổng 2–2,5×, nhà ốc ≈ 2× | cổng giữ 6,2 (luật cổng ≥ 6 m — camera không lọt sau biển); nhà ốc 4,2–4,4 (≈ 2×) |

- Nhà ốc → **vỏ ốc xoắn**: một ống xoắn liền 3,5 vòng thu nhỏ dần, chóp nhọn, mỗi vòng một màu (hồng / kem / tím) trên đế kem (`congTrinhBien.ts`).
- Thuỷ Trại: trường mới `camps[].gate` (thiếu = `w`, như cũ) — cổng 7 m trong trại 13 × 8,5, rào trước từ trụ ra hai góc, lều to (r 1,6, thân 2,5 m) lộ hai bên cổng.
- Màu: sương 26 / 120 → **40 / 150**; nền đáy biển `#7fbab0…` → `#5aa6a3…` (chỉ `bong-lai.json`).
- Hiệu năng (Canvas 3D, SwiftShader): nhìn trên cao 71 DC / 158,0k ▲ (đã vượt trước việc) → **62 DC / 148,6k**; góc chơi 49 / 136,5k → 44 / 128,9k. Bù tam giác: cuội 20 → 15 tam giác + giãn 0,55 → 0,7 m, san hô nhánh ≈ 300 → 170, san hô ống 7 → 6 cạnh, ô địa hình 2 → 3 m. Chưa cần ẩn công trình xa.
- Sổ: R-HANH-10, R-HANH-4, R-TRO-1, R-NPC-12, R-NGOI-1, R-BANDO-2, R-MAT-3 — **chưa chép online**. Ảnh `anh/V277-{toan-canh,cong-quang-truong,nguoi}-so.jpg`, `anh/V277-tren.jpg`.

## V-278 — lượt trang trí dày như concept (người dùng 2026-11-24: "rộng mà trống")

Làm 2026-11-24, nhánh `viec/long-cung-trang-tri`. Camera giữ chuẩn.

- Trường mới `seaFloor` (`trangTriBienSpec.ts`, mặc định rỗng = cảnh cũ): `coralTrees` (cây san hô lớn 2,4–3,8 m), `fans` (san hô
  quạt), `shells` (sò / ốc / sao biển), `boulders` (đá xám to + tảng kề, chặn), `fences` (đoạn rào cọc san hô, chặn), `chests`
  (rương gỗ), `pots` (chậu san hô, chặn); `kelp[].h` (rong cao). Dựng `trangTriBien.ts`.
- Đặc tả `bong-lai.json`: 25 đá (21 dọc mép + 4 giữa các bãi), 5 đoạn rào vòng sau Thuỷ Trại, 21 cụm cây san hô lớn, 15 cụm quạt,
  16 cụm sò ốc, 7 rương, 4 chậu hai bên cổng; thêm 12 đèn minh châu hai bên 4 lối nhánh, 11 cụm san hô, 10 cụm rong cao, 7 cột
  bong bóng, 5 đàn cá. Giữ trống: lối, quảng trường, bãi hạc, sân trước chủ trò (vật to cách ≥ r + 1,5 m mọi điểm 0–3 m trước
  mặt; vật nhỏ tránh vòng 2 m quanh + 3 m trước mặt), dải nhìn trục x −3,5 … 4,5.
- Ẩn xa: vật nhỏ (san hô rải, cây san hô, quạt, sò ốc, rương, chậu, rong, cuội) gộp theo ô 18 m — mỗi ô 1 khối màu đỉnh + rong +
  cuội; ô có tâm cách nhân vật ≥ 38 m ẩn (như NPC 35 m). Đá, rào, đèn, ngọn san hô của cung luôn hiện.
- Bù tam giác: bong bóng 80 → 20, ngọc / đèn 180 → 80, cá 42 → 26, cọc rào 18.

| Đo (Canvas 3D, SwiftShader) | trước | sau |
|---|---|---|
| Trên cao (`view=tren`, nhân vật ở bãi hạc) — góc nặng nhất | 62 DC · 148,9k | **85 DC · 147,2k** |
| Góc chơi (bãi hạc nhìn cổng) | 44 DC · 128,9k | **54 DC · 121,1k** |
| Góc chơi giữa map (0,5; 40) · (−6; 29) · tây (−14; 22) | — | 48 · 121,1k · 43 · 103,4k · 42 · 103,6k |
| Toàn cảnh camera 100 m, nhân vật ở quảng trường (không phải góc chơi) | — | 96 · 154,1k ▲ — Canvas 3D vẽ cả NPC xa (≈ 32k) app ẩn (R-NPC-1) |

- Sổ: R-HANH-10 (trang trí, chặn / đi qua, ẩn xa) — **chưa chép online**. Test `longCungTrangTri.test.ts`; `longCungCongTrinh.test.ts`
  (đèn phố đếm riêng). Ảnh `anh/V278-{toan-canh,nguoi}-so.jpg` (toàn cảnh: nhân vật ở Phố San Hô), `anh/V278-tren.jpg` (nhân vật ở
  bãi hạc | ở quảng trường — thấy ô ẩn / hiện).
