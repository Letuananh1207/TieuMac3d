# Phiếu: PoC trang phục — "Nón lá tre" (vật cứng, vị trí `dau`) — bộ ảnh 4 góc (V-240)
- Trạng thái: đã chốt ảnh (2026-11-22.26) — chờ người dùng chạy Tripo
- Đợi bởi: V-20261122-240 (kế hoạch `docs/tasks/2026-11-22-trang-phuc.md`, nhiệm vụ 4 — PoC mũ `dau`, thử rủi ro tóc xuyên mũ)
- **Thước: nhân vật cao ≈ 2,1 m**; đầu ≈ 0,7 m cao, rộng ≈ 0,6 m, búi tóc đỉnh đầu cao ≈ 2,1 m. Nón: **đường kính vành ≈ 1,05 m, cao ≈ 0,32 m** —
  dốc thoai thoải, vành tròn rộng hơn đầu mỗi bên ~0,2 m, chóp thấp, lòng nón vừa chứa búi tóc (gần khít, để thử xuyên).

Món đứng riêng (không người) — **vật cứng gắn xương `Head`**, không rig: tạo bằng Tripo kiểu công trình, `model:clean --loai cong-trinh
--tam-giac 1500`. Nón lá tre dân dã thời Tống (斗笠), chất đất sét mờ trầm ấm, mịn như đồ chơi vinyl — không cung đình, không hiện đại,
không hoạ tiết lòe loẹt. Khớp phong cách Tiểu Mặc (`design/models/anh/nhan-vat-truoc.png`).

Hình: chóp thấp tròn, vành rộng thoải; đan lá / tre vàng rơm #D9B97A, vài đường vòng đồng tâm nổi nhẹ + vài nan toả từ chóp (không chi tiết nhỏ);
mép vành viền tre nâu #9A7449; **dây quai** nâu #7A5C45 buộc hai bên vành, rủ gọn thành vòng ngắn (không dài chạm đất). Đặt nón úp
chuẩn, trục thẳng đứng, chóp lên trên, không nghiêng.

Cấu hình Tripo (người dùng chạy sau khi chốt ảnh): **không rig, không Animate** — Multiview Front `non-la-truoc` · Back `non-la-sau` ·
**Left ← `-trai` · Right ← `-phai`** (nạp thẳng; vật tròn đối xứng nên 4 góc gần giống nhau, chỉ khác dây quai) · H3.1 Best Quality ·
Texture 2K · Remove Lighting tắt · Polycount thấp (≤ 8000 rồi `model:clean` về ≤ 1500) · Export GLB, không xuất xương → `C:\ai3d\tripo\non-la-lowpoly.glb`.
Ảnh `so-co` chỉ để duyệt tỉ lệ nón trên đầu, không nạp Tripo.

## Câu lệnh Gemini

```gemini-cau-hinh
ten: non-la
loai: cong-trinh
tham-chieu: design/models/anh/nhan-vat-truoc.png
mau: truoc
day: 75
ngang: 80
nen: #DDDDDD
```

```gemini chung
3D game asset for a cozy children's mobile game, in the soft matte clay / vinyl-toy style of the attached character picture (perfectly smooth rounded surfaces, gentle soft shading, NOT faceted low-poly planes). The object: ONE traditional conical straw-and-bamboo hat (non la / douli), a low gentle cone with a wide round brim, straw-yellow #D9B97A with faint concentric woven rings and a few ribs radiating from the apex, a rim of brown bamboo #9A7449, and a short brown cloth chin strap #7A5C45 tied at both sides of the inner rim, hanging in a small loop. The hat is about 1.05 m wide and 0.32 m tall, resting upright (apex up) on nothing. Object alone, centred, on a plain flat light-grey background #DDDDDD, no shadow plate, no head, no person, no other objects, no text, no logo, no watermark, square 1:1 image. Simple big shapes, few small details.
```

```gemini truoc
STRICT FRONT VIEW, orthographic, camera exactly level with the hat's rim: a clean low-cone silhouette with the wide brim as a flat line; chin strap loops visible at both ends of the rim.
```

```gemini trai
STRICT SIDE VIEW from the LEFT, orthographic, camera exactly level, 90 degrees: same cone silhouette; the strap tie at the centre of the near rim.
```

```gemini sau
STRICT BACK VIEW, orthographic, camera exactly level, from directly behind: same cone silhouette; the back of the brim plain; the two strap ends only at the far left and right of the rim.
```

```gemini phai
STRICT SIDE VIEW from the RIGHT, orthographic, camera exactly level, 90 degrees: same cone silhouette; the strap tie at the centre of the near rim.
```

```gemini so-co
tham-chieu: design/models/anh/nhan-vat-truoc.png
mau: truoc
SIZE CHECK view (this image ONLY): the same straw hat seen from the front, worn on the head of the chibi child in the attached picture (same character, same robe, unchanged), the child 2.1 m tall; the hat covers the top bun inside its low cone and the brim is wider than the head by about 0.2 m on each side. Same plain light-grey background. For checking proportions only.
```
