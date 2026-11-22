# Phiếu: PoC trang phục — Tiểu Mặc mặc "Áo giao lĩnh xanh trúc" — bộ ảnh 4 góc (V-240)
- Trạng thái: đã chốt ảnh (2026-11-22.26) — chờ người dùng chạy Tripo
- Đợi bởi: V-20261122-240 (kế hoạch `docs/tasks/2026-11-22-trang-phuc.md`, nhiệm vụ 4 — PoC áo `than`)
- **Thước: nhân vật cao ≈ 2,1 m** (`GLB_HEIGHT`) — cùng chibi, cùng dáng chữ A như `design/models/anh/nhan-vat-*.png`.

Mục đích: ảnh đầu vào Tripo cho **một Tiểu Mặc đủ người mặc áo mới**; sau đó `model:tach` cắt vùng thân + tay làm món `than`, gắn vào
bộ xương nhân vật chính. Vì thế **chỉ đổi áo** — giữ NGUYÊN dáng, tỉ lệ, đầu / tóc búi / trâm, mặt, tay, chân, giày, nền, ánh sáng
như ảnh gốc từng góc (mỗi góc đính kèm đúng ảnh gốc cùng góc). Áo giao lĩnh vạt trái đè vạt phải (chữ "y"), dài tới mắt cá như áo cũ
(giữ đường nối thân / chân ở cùng chỗ). Học trò thanh nhã, chất đất sét mờ trầm — không cung đình, không gấm thêu vàng, không hiện đại.

Áo mới: xanh trúc nhạt #8FB59A, viền cổ + vạt + gấu + cửa tay xanh trúc đậm #4F7F63, thắt lưng vải nâu trà #7A5C45 trơn (BỎ ngọc bội
xanh lục và dây treo — đồ trang trí là vị trí riêng, làm sau), tay áo rộng vừa như cũ, không hoạ tiết, không thêu.

Cấu hình Tripo (người dùng chạy sau khi chốt ảnh): nhân vật — Multiview Front `ao-giao-linh-truoc` · Back `-sau` ·
**Left ← `-trai` · Right ← `-phai`** (nạp thẳng; `-trai` = bên TRÁI của chính nhân vật, mặt chỉ sang TRÁI ảnh) · H3.1 Best Quality ·
Geometry & Texture như `.claude/skills/tai-nguyen/SKILL.md` luồng nhân vật (Triangle 16000, Texture 2K, Remove Lighting tắt) ·
**Rig Humanoid, Skeleton Preset Mixamo** (như nhân vật chính, không Animate) · Export GLB + Skeleton → `C:\ai3d\tripo\ao-giao-linh-lowpoly.glb`.
Sau đó: `npm run model:tach -- <file> --vung than --ten ao-giao-linh` (không `--dat` thành nhân vật).

## Câu lệnh Gemini

```gemini-cau-hinh
ten: ao-giao-linh
loai: nhan-vat
tham-chieu: design/models/anh/nhan-vat-truoc.png
mau: truoc
nen: #DDDDDD
```

```gemini chung
Edit the attached reference picture of the chibi child character (Tieu Mac). Change ONLY the robe; keep everything else EXACTLY identical to the reference: same pose (A-pose, arms slightly away from the body, sleeves not touching the torso), same proportions, same head, face, black hair in a top bun with the small gold hairpin and dark-blue ribbon, same hands, same dark-blue shoes with white soles, same camera angle, same framing and scale, same soft matte clay / vinyl-toy 3D render, same plain flat light-grey background #DDDDDD, no shadow plate, no text, no logo, no watermark, square 1:1 image. The NEW robe: a traditional hanfu cross-collar robe (jiaoling), LEFT lapel over RIGHT lapel (a "y" shape at the chest), ankle-length like the old one, soft bamboo-green fabric #8FB59A with darker bamboo-green trim #4F7F63 on the collar, the front lapel edge, the hem and the sleeve cuffs; a plain tea-brown cloth sash #7A5C45 at the waist; NO jade pendant, NO hanging cord, NO embroidery, NO pattern, NO gold, NO extra accessories. Humble scholar style, simple and elegant, not imperial, not modern.
```

```gemini truoc
tham-chieu: design/models/anh/nhan-vat-truoc.png
STRICT FRONT VIEW, orthographic, exactly like the reference front picture: the face looks straight at the camera, both arms visible, both shoes visible, the crossing lapels and the sash visible in front.
```

```gemini trai
tham-chieu: design/models/anh/nhan-vat-trai.png
STRICT SIDE PROFILE of the character's LEFT side (camera on the character's left), orthographic, exactly perpendicular (90 degrees, NOT three-quarter), exactly like the reference side picture: the face points to the LEFT edge of the image, the top bun to the right of the head; one arm visible; the lapel edge seen from the side and the sash band visible.
```

```gemini sau
tham-chieu: design/models/anh/nhan-vat-sau.png
STRICT BACK VIEW, orthographic, exactly like the reference back picture: seen from directly behind, no face visible; the plain back of the robe (no pattern), the knot of the sash at the back, the back of the bun and ribbon, both shoes.
```

```gemini phai
tham-chieu: design/models/anh/nhan-vat-phai.png
STRICT SIDE PROFILE of the character's RIGHT side (camera on the character's right), orthographic, exactly perpendicular (90 degrees, NOT three-quarter), exactly like the reference right-side picture: the face points to the RIGHT edge of the image, the top bun to the left of the head; one arm visible; the lapel edge seen from the side and the sash band visible.
```
