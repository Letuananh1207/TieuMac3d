# Phiếu ảnh 4 góc: hai NPC cửa hàng — chưởng quỹ Tạp hoá + Tô đại nương (V-20261122-252)
- Trạng thái: đã chốt ảnh (2026-11-22.34) — chờ người dùng chạy Tripo
- Từ concept đã chốt 2026-11-22.33 (`design/concept/npc-cua-hang/{chuong-quy,to-dai-nuong}/chot.png`, phiếu `2026-11-22-concept-npc-cua-hang.md`).
- Claude Desktop làm trên Gemini web (người dùng bảo "Làm 4 góc", 2026-11-22), mỗi góc một chat, 5 tab song song; tham chiếu khung / cỡ người lớn
  = `design/models/anh/thu-thu-{truoc,trai,sau,phai}.png`; so cỡ với `nhan-vat-truoc.png`.

## Kết quả
- `design/models/anh/chuong-quy-{truoc,trai,sau,phai,so-co}.png`, `design/models/anh/to-dai-nuong-{truoc,trai,sau,phai,so-co}.png` (`gemini-anh.sh chot`,
  vuông 1024, nền #DDDDDD). `-trai` = bên trái của chính nhân vật (mặt chỉ sang TRÁI ảnh); `-phai` ảnh riêng. `-so-co` chỉ để duyệt, không vào Tripo.
  Ảnh gốc `C:/ai3d/gemini/ra/{chuong-quy,to-dai-nuong}/`.

## Cấu hình Tripo (người dùng chạy)
Multiview Front `<npc>-truoc` · Back `-sau` · **Left ← `-trai` · Right ← `-phai`** · H3.1 Best Quality · Triangle 16000, Texture 2K, PBR tắt ·
**Rig Humanoid, Skeleton Preset Mixamo** (NPC đứng có `standingMixamoNpc`) · Export GLB → `C:\ai3d\tripo\<npc>-lowpoly.glb` → báo phiên VS Code
(`tripo.sh <npc> --loai nhan-vat`, `model:clean --ten <npc>`, `model:mat`).
Rủi ro: bàn tính / kéo cầm tay dễ dính vào tay / thân khi rig — nếu hỏng có thể bỏ đồ cầm tay khỏi lưới, gắn đồ cứng riêng sau.

## Câu lệnh Gemini (đã dùng)

```gemini chung-chuong-quy
The first attached picture is the approved chibi NPC design: a middle-aged general-store shopkeeper (square flat indigo cloth hat, round jolly face, short moustache, rosy cheeks, slightly round belly, long dark-brown cross-collar robe with beige trim, light-brown sash tied in front with hanging ends, brown shoes, both hands holding a plain wooden abacus horizontally in front of the belly - beads only, NO writing). The second attached picture is another adult NPC of the same game seen from the requested angle: use it as the exact framing, scale, camera, height and pose guide. Draw the SHOPKEEPER ALONE, full body, exactly the same design, colours and proportions as the first picture, same height in the frame as the adult in the second picture, same soft matte clay / vinyl-toy 3D render, soft even studio light, NO outline, orthographic camera, plain flat light-grey background #DDDDDD, no shadow plate, no text, no letters, no Chinese characters, no logo, no watermark, square 1:1 image. Keep the abacus in both hands in front of the belly, with a little gap between the forearms and the torso where possible.
```

```gemini chung-to-dai-nuong
The first attached picture is the approved chibi NPC design: Madam To, a young stylish village tailor (about 30-35, pretty oval face, light natural make-up, rose-coral long open over-robe with ivory trim over a white cross-collar inner robe, long dove-grey pleated skirt with a grey sash bow in front, glossy black hair in a high elegant bun tied with a short coral silk ribbon and a small pearl pin, silver tailor scissors held in her right hand away from the body, left hand resting on her hip, brown shoes). The second attached picture is another adult NPC of the same game seen from the requested angle: use it as the exact framing, scale, camera and height guide. Draw MADAM TO ALONE, full body, exactly the same design, colours and proportions as the first picture, same height in the frame as the adult in the second picture, same soft matte clay / vinyl-toy 3D render, soft even studio light, NO outline, orthographic camera, plain flat light-grey background #DDDDDD, no shadow plate, no text, no letters, no Chinese characters, no logo, no watermark, square 1:1 image. Keep the same pose: scissors in the right hand clear of the body, left hand on the hip; ribbon ends short.
```

Góc (nối sau khối chung): `truoc` STRICT FRONT VIEW, đỉnh mũ / búi 10 %, đế giày 90 % · `trai` STRICT SIDE PROFILE LEFT side, 90°, mặt chỉ sang
TRÁI ảnh · `sau` STRICT BACK VIEW, không thấy mặt · `phai` STRICT SIDE PROFILE RIGHT side, mặt chỉ sang PHẢI ảnh · `so-co` NPC + đệ tử (nam) cạnh
nhau, NPC ≈ 1,1 lần (≤ 1,15).
