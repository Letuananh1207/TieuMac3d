# Phiếu concept: nhân vật chính nữ (nữ đệ tử nhập môn) — ảnh concept → ảnh 4 góc cho Tripo (V-20261122-251)
- Trạng thái: chờ làm ảnh (Claude Desktop: "làm ảnh Gemini phiếu nhan-vat-nu")
- Đợi bởi: kế hoạch `docs/tasks/2026-11-22-gioi-tinh.md` phần D (nhiệm vụ 10–11); màn chọn `2026-11-22-chon-gioi-tinh.md` dùng ảnh trước
- **Thước: nhân vật cao ≈ 2,1 m** (`GLB_HEIGHT`) — **cùng chiều cao, cùng tỉ lệ đầu / thân / chân, cùng dáng chữ A** như nhân vật nam
  `design/models/anh/nhan-vat-*.png` (đồ cứng gắn xương và động tác dùng chung — kế hoạch Q5).

Người dùng 2026-11-22: người chơi mới chọn **Nam / Nữ**; nữ cần model riêng, cùng phong cách chibi đất sét mờ với `design/models/nhan-vat.glb`,
mặc **đồ nhập môn** (đồng phục đệ tử): áo giao lĩnh xanh nhạt viền chàm, thắt lưng chàm, ngọc bội xanh lục, giày chàm đế trắng như nam — may
kiểu nữ (vạt dài chấm gót, tay áo rộng hơn chút được, cùng màu). Khác nam: **tóc** và **mặt**. Tóc **gọn**: búi (đôi / cao), không tóc xoã dài
quá vai, không dải lụa dài bay (Tripo dính tóc / dải vào lưng, khó rig). Trâm / hoa cài tóc nhỏ, ôm sát búi. Không trang điểm đậm, không gấm
thêu vàng, không cung đình, không hiện đại (memory phong cách); khuôn mặt hiền, cùng nét vẽ mắt / mũi / miệng như nam.

Bước: (1) `kieu-4` — 4 kiểu tóc trên một lưới, người dùng chọn ô; (2) `kieu-chon` bản to ô đã chọn → **chốt** `design/concept/nhan-vat-nu/`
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
Use the attached reference picture of the chibi boy disciple as the exact style, scale and outfit guide. Create his GIRL counterpart: a chibi girl disciple of the same ancient-Chinese academy, SAME height and SAME body proportions (big head, short body, same hand and leg size), same A-pose (arms slightly away from the body, sleeves not touching the torso), same soft matte clay / vinyl-toy 3D render, same camera, framing and scale, plain flat light-grey background #DDDDDD, no shadow plate, no text, no letters, no Chinese characters, no logo, no watermark, square 1:1 image. SAME novice uniform as the boy, cut for a girl: pale-blue cross-collar hanfu robe (left lapel over right, a "y" at the chest) reaching the heels, dark indigo-blue trim on the collar, front lapel edge, hem and sleeve cuffs, a dark indigo sash at the waist with the same small green jade disc pendant on a short cord, the same dark-blue shoes with white soles peeking out under the hem. Face: same gentle cartoon features as the boy (small dark oval eyes, small nose, small smile), soft rosy cheeks, thin dark eyebrows, no heavy make-up. Hair: black, NEAT and COMPACT, tied up — no loose long hair below the shoulders, no long flying ribbons. Humble, friendly student, not imperial, not modern, not sexy.
```

```gemini kieu-4
ONE single image split into a 2 x 2 grid of four equal panels separated by thin cream gaps, NO text, NO letters anywhere. Every panel shows the same chibi girl disciple from the front, same uniform and pose as described, standing on the plain light-grey background. Only the HAIR differs. Panel top-left "twin buns": two round buns on the top sides of the head, each wrapped with a small dark-blue ribbon, short straight bangs. Panel top-right "high bun with hairpin": one round top bun like the boy's, a small gold hairpin with a tiny peach-blossom, two short side locks framing the face to the jaw. Panel bottom-left "double loops": two small hair loops on top of the head (shuang huan ji), dark-blue ribbon ties, side-swept bangs. Panel bottom-right "half-up bun with short tail": a small top bun with a dark-blue ribbon, the rest of the hair in a short low tail that ends at the nape (not below the shoulders), soft bangs.
```

```gemini kieu-chon
tham-chieu: C:/ai3d/gemini/ra/nhan-vat-nu/kieu-4-1.png, design/models/anh/nhan-vat-truoc.png
Large single version of the chosen panel from the first attached 2 x 2 sheet (replace this line with the chosen hair description from block kieu-4 before running), full body, front view, standing beside nothing, exactly the same scale and framing as the second attached picture (the boy disciple), A-pose, plain light-grey background #DDDDDD.
```

```gemini truoc
tham-chieu: design/concept/nhan-vat-nu/chot.png, design/models/anh/nhan-vat-truoc.png
STRICT FRONT VIEW, orthographic, the girl from the first attached picture with the framing, scale and pose of the second attached picture (the boy, front): the face looks straight at the camera, both arms visible, both shoes visible, the crossing lapels, sash and jade pendant visible in front. Top of the hair at 10 % of the image height, shoe soles at 90 %, body centred.
```

```gemini trai
tham-chieu: design/concept/nhan-vat-nu/chot.png, design/models/anh/nhan-vat-trai.png
STRICT SIDE PROFILE of the girl's LEFT side (camera on the character's left), orthographic, exactly perpendicular (90 degrees, NOT three-quarter), framed exactly like the second attached picture (the boy's left side): the face points to the LEFT edge of the image, only one eye visible, the hair buns / tail seen from the side; one arm visible; the lapel edge and sash band seen from the side.
```

```gemini sau
tham-chieu: design/concept/nhan-vat-nu/chot.png, design/models/anh/nhan-vat-sau.png
STRICT BACK VIEW, orthographic, framed exactly like the second attached picture (the boy's back): seen from directly behind, NO face visible; the back of the hair and buns / ribbons, the plain back of the robe, the knot of the sash at the back, both shoes.
```

```gemini phai
tham-chieu: design/concept/nhan-vat-nu/chot.png, design/models/anh/nhan-vat-phai.png
STRICT SIDE PROFILE of the girl's RIGHT side (camera on the character's right), orthographic, exactly perpendicular (90 degrees, NOT three-quarter), framed exactly like the second attached picture (the boy's right side): the face points to the RIGHT edge of the image, only one eye visible, the hair buns / tail seen from the side; one arm visible; the lapel edge and sash band seen from the side.
```

```gemini so-co
tham-chieu: design/concept/nhan-vat-nu/chot.png, design/models/anh/nhan-vat-truoc.png
Scale check only (not for Tripo): the girl from the first attached picture and the boy from the second attached picture standing side by side, both front view, same ground line, the SAME height (top of hair at the same level ± a bun), same head size, plain light-grey background #DDDDDD, no text.
```

## Kết quả
- Chờ Claude Desktop làm `kieu-4` → `C:/ai3d/gemini/ra/nhan-vat-nu/` → người dùng chọn ô → `kieu-chon` → chốt `design/concept/nhan-vat-nu/chot.png`
  → khối 4 góc + `so-co` → người dùng duyệt → chuẩn hoá → Tripo.
