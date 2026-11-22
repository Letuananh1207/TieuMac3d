# Phiếu concept: nhân vật chính nữ (nữ đệ tử nhập môn) — ảnh concept → ảnh 4 góc cho Tripo (V-20261122-251)
- Trạng thái: đã chốt (2026-11-22.31) — chờ người dùng chạy Tripo
- Đợi bởi: kế hoạch `docs/tasks/2026-11-22-gioi-tinh.md` phần D (nhiệm vụ 10–11); màn chọn `2026-11-22-chon-gioi-tinh.md` dùng ảnh trước
- **Thước: dáng nữ quyết bằng ảnh** (người dùng duyệt 2026-11-22, kế hoạch Q5): lưới `kieu-4` có hai cỡ — **cùng cỡ nam** (cao ≈ 2,1 m,
  `GLB_HEIGHT`) hoặc **thấp hơn ~5 %** (≈ 2,0 m) — cùng tỉ lệ đầu / thân / chân, cùng dáng chữ A như nam `design/models/anh/nhan-vat-*.png`.
  Người dùng **nghiêng về cùng cỡ + tóc dài xoã**, nhưng xem ảnh rồi mới chốt.

Người dùng 2026-11-22: người chơi mới chọn **Nam / Nữ**; nữ cần model riêng, cùng phong cách chibi đất sét mờ với `design/models/nhan-vat.glb`,
mặc **đồ nhập môn** (đồng phục đệ tử): áo giao lĩnh xanh nhạt viền chàm, thắt lưng chàm, ngọc bội xanh lục, giày chàm đế trắng như nam — may
kiểu nữ (vạt dài chấm gót, tay áo rộng hơn chút được, cùng màu). Khác nam: **tóc** và **mặt** (và có thể cỡ — xem Thước). Tóc: lưới cho chọn
**tóc dài xoã** (người dùng nghiêng về kiểu này) hoặc **búi gọn**. Trâm / hoa cài tóc nhỏ, ôm sát đầu. Không trang điểm đậm, không gấm thêu
vàng, không cung đình, không hiện đại (memory phong cách); khuôn mặt hiền, cùng nét vẽ mắt / mũi / miệng như nam.

**Rủi ro (ghi chú, không phải yêu cầu cứng)** — người dùng chọn xong thì cân nhắc khi làm 4 góc / Tripo:
- **Tóc dài xoã** dễ bị Tripo dính tóc vào lưng / vai (một khối với áo) và khó rig (tóc kéo theo xương lưng, vai khi vẫy tay / cúi chào). Giảm
  rủi ro: tóc xoã thành **một mảng gọn sau lưng, tách khỏi tay áo**, không lọn bay; dải lụa dài bay cũng cùng rủi ro. Nếu Tripo hỏng → quay về
  bản búi gọn của cùng lưới.
- **Đồ cứng gắn đầu** (nón lá, trâm hoa đào, khăn vuông — `GAN_CUNG` ở `web/src/player/trangPhucRig.ts`) phải **đo lại** cho đầu / tóc nữ (tóc
  dày, búi cao đẩy nón lên); chọn **thấp hơn ~5 %** thì đo lại cả tay ngôi 1, chỗ ngồi hạc / ghế (nhiệm vụ 12).

Bước: (1) `kieu-4` — lưới 2 × 2: **cỡ** (cùng cỡ nam / thấp hơn ~5 %) × **tóc** (dài xoã / búi gọn), mỗi ô cô gái đứng cạnh cậu nam để so
cỡ, người dùng chọn ô; (2) `kieu-chon` bản to ô đã chọn → **chốt** `design/concept/nhan-vat-nu/`
+ mục `design/CHANGELOG.md`; (3) khối `truoc` `trai` `sau` `phai` (+ `so-co` để duyệt tỉ lệ, không vào Tripo) → chuẩn hoá Pillow như
`nhan-vat-*` (nền #DDDDDD, xoá sao Gemini, 4 góc chung hệ số thu, đỉnh búi 10 %, đế giày 90 %) → `design/models/anh/nhan-vat-nu-*.png`.

Cấu hình Tripo (người dùng chạy sau khi chốt 4 góc): nhân vật — Multiview Front `nhan-vat-nu-truoc` · Back `-sau` ·
**Left ← `-trai` · Right ← `-phai`** (nạp thẳng; `-trai` = bên TRÁI của chính nhân vật, mặt chỉ sang TRÁI ảnh) · H3.1 Best Quality ·
Triangle 16000, Texture 2K, PBR tắt / Remove Lighting tắt như `.claude/skills/tai-nguyen/SKILL.md` luồng nhân vật · **Rig Humanoid, Skeleton
Preset Mixamo** (không Animate) · Export GLB + Skeleton → `C:\ai3d\tripo\nhan-vat-nu-lowpoly.glb` → `tripo.sh` → `npm run model:clean --
--loai nhan-vat --khong-sang --ten nhan-vat-nu` → `npm run model:mat` → LICENSES.

## Câu lệnh Gemini

```gemini-cau-hinh
ten: nhan-vat-nu
loai: nhan-vat
tham-chieu: design/models/anh/nhan-vat-truoc.png
mau: truoc
nen: #DDDDDD
```

```gemini chung
Use the attached reference picture of the chibi boy disciple as the exact style, scale and outfit guide. Create his GIRL counterpart: a chibi girl disciple of the same ancient-Chinese academy, SAME body proportions (big head, short body, same hand and leg size; height as stated per panel), same A-pose (arms slightly away from the body, sleeves not touching the torso), same soft matte clay / vinyl-toy 3D render, same camera, framing and scale, plain flat light-grey background #DDDDDD, no shadow plate, no text, no letters, no Chinese characters, no logo, no watermark, square 1:1 image. SAME novice uniform as the boy, cut for a girl: pale-blue cross-collar hanfu robe (left lapel over right, a "y" at the chest) reaching the heels, dark indigo-blue trim on the collar, front lapel edge, hem and sleeve cuffs, a dark indigo sash at the waist with the same small green jade disc pendant on a short cord, the same dark-blue shoes with white soles peeking out under the hem. Face: same gentle cartoon features as the boy (small dark oval eyes, small nose, small smile), soft rosy cheeks, thin dark eyebrows, no heavy make-up. Hair: black, style as stated per panel; keep hair as one clean shape, no strands flying away from the body. Humble, friendly student, not imperial, not modern, not sexy.
```

```gemini kieu-4
ONE single image split into a 2 x 2 grid of four equal panels separated by thin cream gaps, NO text, NO letters anywhere. Every panel shows the same chibi girl disciple from the front, same uniform and pose as described, standing on the plain light-grey background, with the boy from the attached reference standing beside her on her right (same ground line, same camera) as a size guide. Only the HEIGHT and the HAIR differ. Columns = height: LEFT column the girl is EXACTLY the boy's height (top of her head level with the top of his head, not counting his bun); RIGHT column the girl is about 5 % SHORTER than the boy (same proportions, scaled down slightly). Rows = hair: TOP row "long loose hair": straight black hair falling down her back to the waist as one smooth clean mass behind the shoulders (not over the sleeves, no flying strands), short straight bangs, a small peach-blossom hairpin above one ear. BOTTOM row "neat bun": one round high bun like the boy's with a small gold hairpin with a tiny peach-blossom, two short side locks framing the face to the jaw.
```

```gemini kieu-chon
tham-chieu: C:/ai3d/gemini/ra/nhan-vat-nu/kieu-4-1.png, design/models/anh/nhan-vat-truoc.png
Large single version of the chosen panel from the first attached 2 x 2 sheet (replace this line with the chosen height + hair description from block kieu-4 before running), the girl alone (no boy), full body, front view, exactly the same scale and framing as the second attached picture (the boy disciple) — if the chosen panel is the shorter one, keep her about 5 % shorter than the boy in that framing — A-pose, plain light-grey background #DDDDDD.
```

```gemini truoc
tham-chieu: design/concept/nhan-vat-nu/chot.png, design/models/anh/nhan-vat-truoc.png
STRICT FRONT VIEW, orthographic, the girl from the first attached picture with the framing, scale and pose of the second attached picture (the boy, front): the face looks straight at the camera, both arms visible, both shoes visible, the crossing lapels, sash and jade pendant visible in front. Top of the hair at 10 % of the image height, shoe soles at 90 %, body centred.
```

```gemini trai
tham-chieu: design/concept/nhan-vat-nu/chot.png, design/models/anh/nhan-vat-trai.png
STRICT SIDE PROFILE of the girl's LEFT side (camera on the character's left), orthographic, exactly perpendicular (90 degrees, NOT three-quarter), framed exactly like the second attached picture (the boy's left side): the face points to the LEFT edge of the image, only one eye visible, the hair (as chosen) seen from the side; one arm visible; the lapel edge and sash band seen from the side.
```

```gemini sau
tham-chieu: design/concept/nhan-vat-nu/chot.png, design/models/anh/nhan-vat-sau.png
STRICT BACK VIEW, orthographic, framed exactly like the second attached picture (the boy's back): seen from directly behind, NO face visible; the back of the hair (as chosen — long hair as one smooth mass, not stuck to the sleeves), the plain back of the robe, the knot of the sash at the back, both shoes.
```

```gemini phai
tham-chieu: design/concept/nhan-vat-nu/chot.png, design/models/anh/nhan-vat-phai.png
STRICT SIDE PROFILE of the girl's RIGHT side (camera on the character's right), orthographic, exactly perpendicular (90 degrees, NOT three-quarter), framed exactly like the second attached picture (the boy's right side): the face points to the RIGHT edge of the image, only one eye visible, the hair (as chosen) seen from the side; one arm visible; the lapel edge and sash band seen from the side.
```

```gemini so-co
tham-chieu: design/concept/nhan-vat-nu/chot.png, design/models/anh/nhan-vat-truoc.png
Scale check only (not for Tripo): the girl from the first attached picture and the boy from the second attached picture standing side by side, both front view, same ground line, the height chosen in kieu-4 (same as the boy, or about 5 % shorter), same head size, plain light-grey background #DDDDDD, no text.
```

## Kết quả
- 2026-11-22.31: người dùng chọn **ô 3 — cùng cỡ nam + búi gọn**; bản to `design/concept/nhan-vat-nu/chot.png`; 4 góc + so cỡ chốt cả →
  `design/models/anh/nhan-vat-nu-*.png`. Ảnh gốc `C:/ai3d/gemini/ra/nhan-vat-nu/`.
- (cũ) Chờ Claude Desktop làm `kieu-4` → `C:/ai3d/gemini/ra/nhan-vat-nu/` → người dùng chọn ô → `kieu-chon` → chốt `design/concept/nhan-vat-nu/chot.png`
  → khối 4 góc + `so-co` → người dùng duyệt → chuẩn hoá → Tripo.
