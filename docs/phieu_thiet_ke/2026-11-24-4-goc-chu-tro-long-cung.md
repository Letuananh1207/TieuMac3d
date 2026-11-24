# Phiếu ảnh 4 góc: bốn NPC Long Cung — Quy Thừa Tướng, Cua Tướng, Tôm Binh, Long Nữ (V-264)
- Trạng thái: đã chốt ảnh (2026-11-24.7) → chờ người dùng chạy Tripo
- Đã vẽ: 2026-11-24.7 — **thay đổi khi duyệt:** Quy Thừa Tướng **đứng** chữ A (không ngồi); Cua Tướng không nét viền; tỉ lệ cao: Cua ≈ 1,3 (mũ), Tôm ≈ 1,05 (mũ),
  Quy ≈ 1,1, Long Nữ ≈ 1,05–1,2; bổ sung sau: góc trái / phải của rùa, cua, Long Nữ lấy từ **bảng xoay 4 hình** (nghiêng thật 90°, hơi mềm nét) → **cả 4 NPC đủ 4 góc** cho Tripo.
- Từ concept đã chốt design 2026-11-24.5: `design/concept/chu-tro-cung-ngoc/{cau-ca,dua-ca,xau-ngoc,mo-ngoc}.png` (phiếu concept `2026-11-24-concept-chu-tro-cung-ngoc.md`).
- Phong cách khoá: hoạt hình 3D cường điệu 4–5 đầu (không chibi đầu to), đầu / thân là con vật biển thật (trừ Long Nữ), mặc áo quan / giáp / cung phục cổ trang,
  nét mặt biểu cảm riêng từng NPC. Không chữ, không chữ Hán trên áo / cờ / mũ (R-HUD-4).
- Mỗi góc một chat Gemini. Mỗi NPC đính kèm: ảnh 1 = ảnh concept tương ứng (chỉ lấy thiết kế NPC, bỏ cảnh), ảnh 2 = `design/models/anh/nhan-vat-truoc.png`
  (thước cỡ nhân vật chính, đúng khung / camera). Ảnh ra vuông 1024, nền #DDDDDD, lưu `design/models/anh/<mã>-{truoc,trai,sau,phai,so-co}.png`.
- Quy ước: `-trai` = bên trái của chính NPC (mũi / mặt chỉ sang TRÁI ảnh, góc ngang đúng 90°); `-phai` ảnh riêng, mặt chỉ sang PHẢI. `-so-co` chỉ để duyệt (NPC cạnh nhân vật chính), không vào Tripo.

## Quyết định cho Tripo / rig (đề xuất, người dùng duyệt)
| NPC | Dáng model | Rig | Đạo cụ |
|---|---|---|---|
| Quy Thừa Tướng | **Ngồi xếp bằng cố định** (không đi lại); đệm tròn là khối dựng sẵn ở cảnh | Không rig; nhún / chớp mắt bằng biến đổi cả khối | Cần câu **tách rời** (khối thẳng gắn vào tay); model chỉ có bàn tay nắm hờ |
| Cua Tướng | Đứng trên tám chân trung tính, hai càng hạ thấp | Không rig; vẫy càng bằng xoay cả khối | **Cờ lệnh tách rời** (cắm vào càng phải); càng phải hơi khum |
| Tôm Binh | Đứng thẳng thân trên, tay buông chữ A; **một model dùng cho 2 lính nhỏ + tôm tuần biển** | Rig đơn giản hoặc không rig | **Vợt / ốc / giáo / ngọc tách rời**, model tay rỗng; mũ + áo xám trung tính, đổi màu bằng vật liệu (lính: vàng đồng; tuần biển: lam sao biển) |
| Long Nữ | Đứng chữ A, đuôi rồng ngọc nằm sau váy chạm đất | Humanoid Mixamo (thân trên người); đuôi tĩnh | Minh châu **tách rời** (cầu gắn lòng bàn tay mở ngửa) |

Tỉ lệ cao so nhân vật chính (= 1,0): Quy Thừa Tướng ngồi ≈ 0,95 · Cua Tướng ≈ 1,0 cao, rộng ≈ 1,5 · Tôm Binh ≈ 0,7 (kể cả râu ≈ 0,8) · Long Nữ ≈ 1,2 (kể cả sừng).

## 1. Quy Thừa Tướng (`quy-thua-tuong`)
Mô tả khoá: rùa già béo tròn vui tính hơi ranh, da xanh lá nhạt lốm đốm, mai xanh lục đậm vạch vàng nhạt sau lưng; mũ ô sa đen hai cánh ngang có ngọc xanh ngọc ở trước;
lông mày + râu dài trắng bạc; áo quan dài xanh lam đậm viền vàng nhạt, thắt lưng da nâu khoá ngọc, vạt trước hoạ tiết mây (chỉ hoạ tiết, KHÔNG chữ); ngồi xếp bằng
(không đệm), một tay chạm râu, tay kia thả lỏng trên gối không cầm gì; cười tít mắt.

```gemini chung-quy-thua-tuong
The first attached picture is the approved concept of an NPC: Quy Thua Tuong, a jolly plump old sea turtle minister (real turtle head and shell, light-green speckled skin, dark-green shell with pale gold lines on his back, black winged gauze official hat with a small jade-green gem on the front, long white eyebrows and long white beard, deep-blue long official robe with pale gold trim and a jade belt buckle, cloud pattern on the front panel - pattern only, NO writing). Draw ONLY the turtle, ignore the sea scene, the dock, the cushion, the fishing rod, the fish basket and the child. The second attached picture is the main character of the same game: use it as the exact framing, camera and scale guide. Draw THE TURTLE ALONE sitting cross-legged on nothing (no cushion, no ground props), full body, exactly the same design, colours and proportions as the first picture (stylised 3D cartoon, about 4.5 heads tall if standing, expressive Chinese fairy-tale game style), seated height about 0.95 of the main character's standing height, one hand lightly touching the beard, the other hand relaxed open on the knee holding NOTHING, eyes closed in a laugh, soft matte clay / vinyl-toy 3D render, soft even studio light, NO outline, orthographic camera, plain flat light-grey background #DDDDDD, no shadow plate, no text, no letters, no Chinese characters, no logo, no watermark, square 1:1 image. Keep a small gap between arms and body, and between the shell and the robe where possible.
```

## 2. Cua Tướng (`cua-tuong`)
Mô tả khoá: cua đỏ cam ưỡn ngực oai vệ, bụng tròn màu kem; mũ trụ vàng có chùm lông đỏ cong ra sau; lông mày đen dựng, mắt tròn to, miệng há cười "hống hách mà đáng yêu";
giáp vai vàng hai bên; áo choàng đỏ sẫm ngắn sau lưng; tám chân + hai càng đỏ cam đậm; càng phải khum (để cắm cờ rời), càng trái chống hông. Không chữ trên mũ / áo.

```gemini chung-cua-tuong
The first attached picture is the approved concept of an NPC: Cua Tuong, a proud red crab general (real crab body in orange-red with a round cream belly, big round eyes, thick black raised eyebrows, wide happy bossy grin, golden helmet with a curved red plume, golden shoulder armour plates, short dark-red cape on the back, eight legs, two big claws). Draw ONLY the big crab, ignore the sea scene, the two small shrimp soldiers, the flag, the caves, the drum, the ball well and the child. The second attached picture is the main character of the same game: use it as the exact framing, camera and scale guide. Draw THE CRAB ALONE, full body, exactly the same design, colours and proportions as the first picture (stylised 3D cartoon, expressive Chinese fairy-tale game style), standing neutral on its legs, chest out; body height about the same as the main character, about 1.5 times as wide as tall, soft matte clay / vinyl-toy 3D render, soft even studio light, NO outline, orthographic camera, plain flat light-grey background #DDDDDD, no shadow plate, no text, no letters, no Chinese characters, no logo, no watermark, square 1:1 image. Pose: right claw held slightly open and curled in front of the shoulder holding NOTHING (no flag), left claw resting at the side; keep a clear gap between claws and body, legs spread slightly so each leg is visible.
```

## 3. Tôm Binh (`tom-binh`)
Mô tả khoá: tôm đỏ cam nhỏ nhắn, thân trên dựng thẳng như lính, mắt tròn to lanh lợi, hai râu cong dài, má hồng, miệng cười háo hức; mũ trụ nhỏ **xám đồng trung tính** không huy hiệu;
giáp ngực ngắn **xám lam trung tính** thắt đai nâu, không túi, không sao; đuôi xoè cong sau, chân đi; hai tay buông thả chữ A, không cầm gì.

```gemini chung-tom-binh
The first attached picture is the approved concept of an NPC type: Tom Binh, a small eager shrimp soldier (real shrimp head and body in orange-red, big round bright eyes, two long curly antennae, rosy cheeks, excited open smile, small helmet, short armour vest, curved tail fan behind, standing upright with walking legs). Draw ONLY one shrimp, ignore the sea scene, the shells, the spear, the pearl, the conch, the net and the child. Make this a neutral base model: the helmet is plain grey-bronze with no emblem, the vest is plain grey-blue with a thin brown belt, no bag, no star. The second attached picture is the main character of the same game: use it as the exact framing, camera and scale guide. Draw THE SHRIMP ALONE, full body, same design language and proportions as the first picture (stylised 3D cartoon, expressive Chinese fairy-tale game style), height about 0.7 of the main character (antennae reaching about 0.8), soft matte clay / vinyl-toy 3D render, soft even studio light, NO outline, orthographic camera, plain flat light-grey background #DDDDDD, no shadow plate, no text, no letters, no Chinese characters, no logo, no watermark, square 1:1 image. Pose: A-pose, both arms hanging slightly away from the body, hands empty (NO weapon, NO net, NO conch, NO pearl), tail fan curved behind, antennae not touching the body.
```

## 4. Long Nữ (`long-nu`)
Mô tả khoá: thiếu nữ long tộc điềm tĩnh có uy, mặt người (≈ đôi mươi), mắt xanh ngọc; tóc đen dài thả sau lưng, búi cao cài trâm vàng; mũ ngọc vàng nhỏ có ngọc xanh, hai sừng rồng ngọc xanh-vàng cong,
tai vây xanh ngọc; chuỗi vàng ngọc trước trán; cung phục xanh ngọc thêu vàng (hoạ tiết mây / sóng, KHÔNG chữ), áo trong trắng, đai vàng, tay áo rộng, dải lụa mỏng vắt qua tay; váy dài chạm đất;
đuôi rồng ngọc xanh vây vàng ló sau váy.

```gemini chung-long-nu
The first attached picture is the approved concept of an NPC: Long Nu, a calm dignified young dragon-clan lady (human face about twenty years old, jade-green eyes, calm authoritative look, long black hair loose down the back with a high topknot and gold hairpins, small gold jade crown with a green gem, two curved jade-and-gold dragon horns, jade-green fin-shaped ears, gold-and-pearl forehead chain, jade-green court robe with gold embroidery in cloud and wave patterns - pattern only, NO writing, white inner robe, gold belt, wide sleeves, a translucent sheer ribbon over the arms, floor-length skirt, a jade-green dragon tail with gold fins peeking out behind the skirt). Draw ONLY her, ignore the sea scene, the shell palace, the pearl stand, the stall, the chest, the rug and the child. The second attached picture is the main character of the same game: use it as the exact framing, camera and scale guide. Draw LONG NU ALONE, full body, exactly the same design, colours and proportions as the first picture (stylised 3D cartoon, about 4.5 heads tall, expressive Chinese fairy-tale game style, same art style as the crab and the turtle of the same game), height about 1.2 times the main character including horns, soft matte clay / vinyl-toy 3D render, soft even studio light, NO outline, orthographic camera, plain flat light-grey background #DDDDDD, no shadow plate, no text, no letters, no Chinese characters, no logo, no watermark, square 1:1 image. Pose: A-pose, arms slightly away from the body, palms open facing up, holding NOTHING (no pearl), ribbon short and close to the arms, tail resting on the ground behind the skirt.
```

## Góc (nối sau khối chung của từng NPC, mỗi góc một chat)
- `truoc` — STRICT FRONT VIEW, đỉnh đầu (mũ / sừng / râu) cách mép trên 10 %, đáy chân / thân 90 %.
- `trai` — STRICT SIDE PROFILE showing the character's LEFT side, đúng 90°, mặt / mũi chỉ sang TRÁI ảnh.
- `sau` — STRICT BACK VIEW, không thấy mặt.
- `phai` — STRICT SIDE PROFILE showing the character's RIGHT side, đúng 90°, mặt / mũi chỉ sang PHẢI ảnh.
- `so-co` — NPC đứng cạnh nhân vật chính, đúng tỉ lệ cao ghi trên (chỉ để duyệt).

## Sau khi chốt
Ảnh chốt → `design/models/anh/<mã>-{truoc,trai,sau,phai}.png` (`gemini-anh.sh chot`). Cấu hình Tripo (người dùng chạy), mỗi NPC một lần: Multiview Front `<mã>-truoc` · Back `-sau` ·
**Left ← `-trai` · Right ← `-phai`** · H3.1 Best Quality · Triangle 16000, Texture 2K, PBR tắt · Rig: Long Nữ và Tôm Binh Humanoid (Mixamo); Quy Thừa Tướng và Cua Tướng **không rig** ·
Export GLB → `C:\ai3d\tripo\<mã>-lowpoly.glb` → báo phiên VS Code:

```sh
bash .claude/skills/tai-nguyen/scripts/tripo.sh <mã> --loai nhan-vat
cd web && npm run model:clean -- C:/ai3d/tripo/<mã>-lowpoly.glb --loai nhan-vat --ten <mã>
cd web && npm run model:mat -- <mã>
```

Đặt kết quả `design/models/<mã>.glb` (`quy-thua-tuong`, `cua-tuong`, `tom-binh`, `long-nu`). Rủi ro: đạo cụ dính thân khi rig — nên cờ / cần câu / vợt / giáo / minh châu tách rời,
tay nắm hờ chừa kẽ. Tôm Binh một model, ba biến thể (2 lính nhỏ + tuần biển) đổi màu mũ / áo bằng vật liệu.
