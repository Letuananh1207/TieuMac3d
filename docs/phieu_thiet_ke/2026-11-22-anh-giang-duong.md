# Phiếu: Giảng đường lớp học HSK (model Tripo) — bộ ảnh 4 góc (V-232)
- Trạng thái: xong — model `design/models/giang-duong.glb` (2026-11-22.20); đặt vào cảnh ở V-229
- Đợi bởi: V-20261122-232 (từ kế hoạch lớp học HSK `docs/tasks/2026-11-22-lop-hoc-hsk.md` phần B; code lớp học V-229 sẽ có trường `model` để thả vào)
- Concept đã chốt: `design/CHANGELOG.md` mục 2026-11-22.16, ảnh `design/concept/lop-hoc/a-giang-duong-tua-vach.png` (ô 1 "giảng đường tựa vách").
- **Thước: nhân vật cao ≈ 2,1 m** (`GLB_HEIGHT`). Điện rộng ≈ 16–18 m ngang, sâu ≈ 9–10 m, một tầng, cao tới nóc mái ≈ 8–9 m (tỉ lệ so với em bé: cửa chính cao ≈ 3 m).
- **Chỉ công trình**: KHÔNG vách núi, KHÔNG cây tùng, KHÔNG lan can / sân đá, KHÔNG bậc thang dài (cảnh, địa hình, cây, lan can dựng bằng code). Đáy model = mặt nền điện (nền đá thấp tối đa 0,4 m), phẳng.
- Biển hoành phi trên cửa **để trống** (mảng đỏ / gỗ trơn, không chữ, không chữ Hán — R-HUD-4; code viết chữ Việt).

Quy tắc ảnh Tripo (`.claude/skills/ui-design/references/gemini.md`): góc thẳng, bên ngang 90°, phải = lật gương trái (`chot … phai=lat-trai`);
Tripo: Front `giang-duong-truoc` · Back `giang-duong-sau` · **Left ← `giang-duong-trai` · Right ← `giang-duong-phai`** (quy ước mới 2026-11-22: `-trai` = bên TRÁI CỦA CHÍNH CÔNG TRÌNH, mặt tiền chỉ sang TRÁI ảnh; nạp thẳng, không chéo); góc `so-co` chỉ để duyệt, không đưa vào Tripo.

Tham chiếu phong cách: đất sét 3D mềm như ảnh concept (không mặt phẳng low-poly, không nét viền), cùng kiểu công trình đã duyệt (`design/models/anh/nha-ta-truoc.png` nếu có).

## Cấu hình Tripo (bước sau, theo `.claude/skills/tai-nguyen/SKILL.md` mục "Luồng chuẩn MỚI")

Model → Multiview: Front `giang-duong-truoc`, Left `giang-duong-trai`, Back `giang-duong-sau`, Right `giang-duong-phai`. HD Model, AI Model H3.1 – Best Quality · Ultra Mesh Quality bật · Texture bật 2K · Remove Lighting tắt · **PBR tắt** · Topology **Triangle** · Polycount **~18000** (ngân sách công trình, quyết định 0003) · 8K Texture, Generate in Parts tắt. **KHÔNG Rig**. Export GLB, Texture 2k, Export Skeleton tắt → `C:\ai3d\tripo\giang-duong-lowpoly.glb`. Không giảm lưới bằng meshopt sau khi xuất (xé UV).
Bước sau nữa: `bash .claude/skills/tai-nguyen/scripts/tripo.sh giang-duong --loai cong-trinh` → `design/models/giang-duong.glb`.

## Câu lệnh Gemini

```gemini-cau-hinh
ten: giang-duong
loai: cong-trinh
tham-chieu: design/concept/lop-hoc/a-giang-duong-tua-vach.png, design/concept/bien-ten/a-hoanh-phi.png
mau: truoc
day: 75
ngang: 56
nen: #DDDDDD
```

```gemini chung
3D game asset for a cozy children's mobile game, SOFT CLAY / vinyl-toy 3D render exactly in the style of the first attached picture (the hillside lecture hall), soft studio lighting with gentle volume shading, no outlines, no cel shading. The object: ONLY the lecture hall building itself, ONE wide single-storey ancient-Chinese hall about 17 m wide and 9 m deep: a low grey-stone platform base (0.4 m high) with a few shallow stone steps in front of the central bay; a row of sturdy round RED columns (#B23A30, thick and chunky) across the front forming a covered veranda; a large central double door of dark wood (closed, with clear frame) flanked by lattice windows with cream paper (#EFE4C8, carved in relief, not see-through); white-ish plaster walls (#F1EEE6) with dark timber frame; a big hip-and-gable roof of dark grey tiles (#3B3F44, with raised tile ridges), gently up-curved eaves with chunky rounded (not needle-sharp) tips, a thick ridge with two small upturned ends, deep overhanging eaves. Above the central door a plaque board (hoanh phi) shaped like the one in the second attached picture but COMPLETELY BLANK: plain red-brown wood, NO text, NO characters, NO Chinese writing anywhere. The BACK wall is plain plaster with timber frame and no door (the real hall leans against a cliff — do NOT draw any cliff, rock, mountain, tree, pine, balustrade, courtyard, lanterns, plants, people or animals). Chunky solid forms, no thin spikes, no see-through gaps. Object alone, centred, flat ground-level base (the bottom of the stone platform is a flat plane), on a plain flat light-grey background #DDDDDD, no shadow plate, no ground, no other objects, no text, no letters, no logo, no watermark, square 1:1 image.
```

```gemini truoc
STRICT FRONT VIEW, orthographic, camera exactly level (eye height about 1.6 m) and directly in front, centred on the central double door: facade perfectly symmetric left-right, the row of red columns, central door, blank plaque, two side lattice windows, steps and the full roof visible. No people.
```

```gemini trai
STRICT SIDE ELEVATION of the building's LEFT side (the side on the building's own left when the facade faces the viewer; camera on the building's left), orthographic, camera exactly level and exactly perpendicular (90 degrees, NOT three-quarter): the FRONT of the building (veranda with columns) points to the LEFT edge of the image, the back wall to the RIGHT; show the gable end wall with its timber frame and the side roof profile. Keep the SAME scale as the front view (do not zoom in): the roof depth fills only about 56 % of the image width, centred. No people.
```

```gemini sau
STRICT BACK VIEW, orthographic, camera exactly level and directly behind: the plain plaster back wall with timber frame (no door, at most two small closed carved windows), the back slope of the grey tiled roof and the ridge; NO columns, NO veranda, NO front door visible. Same scale as the front view. No people.
```

```gemini so-co
tham-chieu: design/models/anh/nhan-vat-truoc.png
mau: truoc
SIZE CHECK view (this image ONLY): the same lecture hall seen from the front, camera at eye level and slightly right, with ONE small chibi child (the player character: big round head, black hair in a top bun with a small dark-blue ribbon, light-blue hanfu robe, dark shoes) standing in front of the central door facing the camera, drawn at TRUE scale: the child is 2.1 m tall, the hall is about 17 m wide and one storey (the door about 3 m high, so the child's head reaches about two-thirds of the door height). Same plain light-grey background, no cliff, no trees.
```

## Kết quả (2026-11-22)
- `C:/ai3d/gemini/ra/giang-duong/`: truoc-1 (3 gian — hẹp, bỏ), **truoc-2** (vẽ lại 7 gian 8 cột, chọn), trai-1, sau-1, so-co-1. Người dùng "Chốt" → 2026-11-22.18.
