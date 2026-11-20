"""Cắt đồ hoạ bảng ao cá từ ảnh mẫu người dùng đã chọn (design/concept/bang-ao-ca/ban-1.png, ảnh Gemini 2026-11-20).

Ra:  design/icons/bang-ao-ca/<tên>.png  (nguồn, nền trong suốt, cỡ gốc)
     web/src/ui/ao/<tên>.webp           (bản dùng trong web — Vite đóng gói, không mạng)

Chạy lại:  C:/ai3d/gemini/venv/Scripts/python.exe -I tool/cat_bang_ao_ca.py   (cần Pillow + numpy)

Cách tách: viền đen đậm của nét vẽ là "tường" — loang (flood fill) từ mép hộp cắt qua điểm không tối = nền bị bỏ; nước = điểm
xanh ngọc (b, g ≫ r) loang từ giữa ao. Toạ độ hộp theo điểm ảnh gốc 2730 × 1536. Khung đá: góc + đoạn cạnh cắt đúng chỗ giáp
hai viên đá (đo bằng chỗ ít "lòng đá" nhất theo cột / hàng) để lặp nối không lộ vết. Số đo ghi ở bangAoCa.css (đơn vị --u).
"""
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageOps

ROOT = Path(__file__).resolve().parents[1]
SRC = ROOT / 'design/concept/bang-ao-ca/ban-1.png'
OUT_PNG = ROOT / 'design/icons/bang-ao-ca'
OUT_WEB = ROOT / 'web/src/ui/ao'

IM = Image.open(SRC).convert('RGB')
A = np.asarray(IM).astype(np.int32)
LUMA = (A[..., 0] * 299 + A[..., 1] * 587 + A[..., 2] * 114) // 1000
DARK = LUMA < 95
CYAN = (A[..., 2] - A[..., 0] > 30) & (A[..., 1] - A[..., 0] > 20)


def flood(passable: np.ndarray, seeds) -> np.ndarray:
    m = Image.fromarray(np.where(passable, 255, 0).astype(np.uint8)).copy()
    for s in seeds:
        if m.getpixel(s) == 255:
            ImageDraw.floodfill(m, s, 128, thresh=0)
    return np.asarray(m) == 128


def morph(mask: np.ndarray, r: int, op: str) -> np.ndarray:
    im = Image.fromarray((mask * 255).astype(np.uint8))
    f = ImageFilter.MinFilter if op == 'erode' else ImageFilter.MaxFilter
    return np.asarray(im.filter(f(2 * r + 1))) > 127


def opening(mask, r):
    return morph(morph(mask, r, 'erode'), r, 'dilate')


def fill_holes(mask: np.ndarray) -> np.ndarray:
    outside = flood(np.pad(~mask, 1, constant_values=True), [(0, 0)])[1:-1, 1:-1]
    return mask | ~outside


def soft(mask: np.ndarray) -> np.ndarray:
    """Mép mềm ~1 px (khử răng cưa)."""
    im = Image.fromarray((mask * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(0.8))
    a = np.asarray(im).astype(np.float32)
    return np.clip((a - 40) * 255 / 175, 0, 255).astype(np.uint8)


def water_mask() -> np.ndarray:
    seeds = [(1350, 900), (800, 1100), (1900, 700), (1300, 420)]
    return fill_holes(flood(CYAN, seeds))


WATER = water_mask()


def cut(box, seeds, *, no_water=True, open_r=3, holes=True, sides='tblr', bg='dark') -> np.ndarray:
    """Mặt nạ vật trong [box] (x0, y0, x1, y1): bỏ nền loang từ các mép [sides] của hộp (tường = nét tối), bỏ nước, giữ
    mảnh chứa [seeds]. Đoạn khung cắt ngang qua đá → chỉ loang từ mép ngoài."""
    x0, y0, x1, y1 = box
    # bg='cyan': nền là nước — loang qua điểm xanh ngọc (cá có nét viền nâu nhạt, không đủ tối)
    wall = ~CYAN[y0:y1, x0:x1] if bg == 'cyan' else DARK[y0:y1, x0:x1]
    pas = np.pad(~wall, 1, constant_values=False)
    h, w = pas.shape
    if 't' in sides: pas[0, :] = True
    if 'b' in sides: pas[-1, :] = True
    if 'l' in sides: pas[:, 0] = True
    if 'r' in sides: pas[:, -1] = True
    starts = {'t': (w // 2, 0), 'b': (w // 2, h - 1), 'l': (0, h // 2), 'r': (w - 1, h // 2)}
    out = flood(pas, [starts[c] for c in sides])[1:-1, 1:-1]
    keep = ~out
    if no_water:
        keep &= ~WATER[y0:y1, x0:x1]
    if open_r:
        keep = opening(keep, open_r)
    keep = flood(keep, [(sx - x0, sy - y0) for sx, sy in seeds])
    return fill_holes(keep) if holes else keep


def rgba(box, mask_or_alpha) -> Image.Image:
    x0, y0, x1, y1 = box
    a = mask_or_alpha if mask_or_alpha.dtype == np.uint8 else soft(mask_or_alpha)
    return Image.fromarray(np.dstack([A[y0:y1, x0:x1].astype(np.uint8), a]), 'RGBA')


def circle(box, cx, cy, r) -> np.ndarray:
    x0, y0, x1, y1 = box
    yy, xx = np.mgrid[y0:y1, x0:x1]
    d = np.sqrt((xx - cx) ** 2 + (yy - cy) ** 2)
    return (np.clip((r - d + 0.5), 0, 1) * 255).astype(np.uint8)


def inpaint(img: Image.Image, hole: np.ndarray, radius=10) -> Image.Image:
    """Lấp [hole] bằng màu xung quanh (nhoè chuẩn hoá) — xoá chữ / mũi tên khỏi phiến đá."""
    arr = np.asarray(img).astype(np.float32)
    w = (~hole).astype(np.float32)
    if arr.shape[-1] == 4:
        w *= arr[..., 3] > 250  # chỉ lấy màu từ lòng đá, không từ mép trong suốt
    res = arr.copy()
    done = np.zeros(hole.shape, bool)
    for rad in (radius, radius * 2, radius * 4):
        blur = lambda ch: np.asarray(Image.fromarray(np.clip(ch, 0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(rad))).astype(np.float32)
        num = np.stack([blur(arr[..., c] * w) for c in range(3)], -1)
        den = blur(w * 255) / 255
        todo = hole & ~done & (den > 0.05)
        res[..., :3][todo] = (num / np.maximum(den, 1e-4)[..., None])[todo]
        done |= todo
    return Image.fromarray(res.astype(np.uint8), img.mode)


def save(name: str, im: Image.Image, web_scale: float = 1.0) -> None:
    OUT_PNG.mkdir(parents=True, exist_ok=True)
    OUT_WEB.mkdir(parents=True, exist_ok=True)
    bb = im.getbbox() if im.mode == 'RGBA' else None
    im.save(OUT_PNG / f'{name}.png', optimize=True)
    w = im if web_scale == 1 else im.resize((round(im.width * web_scale), round(im.height * web_scale)), Image.LANCZOS)
    w.save(OUT_WEB / f'{name}.webp', quality=86, method=6)
    print(f'{name}: {im.width}x{im.height} bbox={bb}')


# ── khung đá: 4 góc + 4 đoạn cạnh lặp (đầu / cuối mỗi đoạn = chỗ giáp hai viên đá) ──
# Hộp đặt theo mép ngoài khung mẫu: trái 400, trên 258, phải 2335, dưới 1432 (khung ≈ 1935 × 1174).
FRAME = {
    # tên: (hộp, điểm hạt trên đá)
    'goc-tt': ((398, 258, 512, 492), [(455, 400)], 'tl'),  # phần dưới bị huy hiệu che → bỏ vòng huy hiệu (huy hiệu đặt đúng chỗ)
    'goc-tp': ((2036, 250, 2337, 596), [(2090, 300), (2290, 420), (2290, 540)], 'tr'),  # bỏ vòng nút đóng (nút đặt đúng chỗ)  # trên-trái: phiến đá vàng đứng
    'goc-dt': ((398, 1186, 672, 1434), [(450, 1300), (470, 1395), (590, 1370), (440, 1220)], 'lb'),  # dưới-trái
    'goc-dp': ((2040, 1166, 2337, 1434), [(2170, 1370), (2280, 1230), (2290, 1320)], 'rb'),  # dưới-phải
    'canh-tren': ((508, 258, 793, 402), [(570, 320), (720, 320)], 't'),
    'canh-duoi': ((668, 1282, 1042, 1434), [(740, 1360), (860, 1360), (975, 1360)], 'b'),
    'canh-trai': ((398, 746, 548, 1188), [(460, 800), (460, 890), (460, 965), (460, 1040), (460, 1130)], 'l'),
    'canh-phai': ((2160, 595, 2337, 1167), [(2250, 630), (2250, 715), (2250, 785), (2250, 850), (2250, 920), (2250, 980), (2250, 1055), (2250, 1130)], 'r'),
}


BADGE = (505.5, 465.5, 61)  # tâm x, y, bán kính — huy hiệu bát thức ăn
CLOSE = (2203.5, 335.5, 66)  # nút đóng


def frame_piece(box, seeds, sides):
    m = cut(box, seeds, open_r=5, sides=sides)
    sub = A[box[1]:box[3], box[0]:box[2]]
    m &= ~((sub[..., 2] - sub[..., 0] > 18) & (sub[..., 1] - sub[..., 0] > 8))  # nước khuất bóng giữa hai viên
    for cx, cy, r in (BADGE, CLOSE):
        m &= circle(box, cx, cy, r + 2) == 0
    if box[0] < 405:
        m[:, :406 - box[0]] = False  # mép trái: vụn nét nhà phía sau dính vào viền đá
    m = opening(m, 2)
    return rgba(box, flood(m, [(sx - box[0], sy - box[1]) for sx, sy in seeds]))


def main():
    for name, (box, seeds, sides) in FRAME.items():
        save(name, frame_piece(box, seeds, sides))

    # ── phiến đá tiêu đề có cá vàng ──
    box = (1078, 84, 1652, 284)
    save('phien-da', rgba(box, cut(box, [(1360, 170), (1160, 170)], no_water=False, open_r=4)))

    # ── cuộn giấy dải nhắc ──
    # nét viền cuộn nâu nhạt (không đủ tối để làm tường) → mặt nạ hình học: hai lõi cuộn + thân giấy (đo trên ảnh)
    box = (890, 276, 1870, 374)
    m = np.zeros((box[3] - box[1], box[2] - box[0]), bool)
    for rx0, ry0, rx1, ry1 in ((894, 280, 929, 368), (920, 287, 1840, 366), (1830, 280, 1865, 368)):
        m[ry0 - box[1]:ry1 - box[1], rx0 - box[0]:rx1 - box[0]] = True
    save('cuon-giay', rgba(box, m))

    # ── huy hiệu bát thức ăn (tròn) ──
    box = (440, 400, 571, 531)
    save('huy-hieu', rgba(box, circle(box, *BADGE)))

    # ── nút đóng đỏ ──
    box = (2134, 266, 2273, 405)
    save('nut-dong', rgba(box, circle(box, *CLOSE)))

    # ── đá lật trang (xoá chữ + mũi tên) + 2 mũi tên ──
    box = (1200, 1318, 1536, 1468)
    m = cut(box, [(1290, 1440), (1440, 1440), (1370, 1345)], no_water=True, open_r=4)
    x0, y0, x1, y1 = box
    sub = A[y0:y1, x0:x1]
    red = (sub[..., 0] - sub[..., 1] > 60)
    hole = np.zeros(m.shape, bool)
    hole[1360 - y0:1426 - y0, 1232 - x0:1504 - x0] = True
    hole &= red | (LUMA[y0:y1, x0:x1] < 150) | morph(red, 6, 'dilate')
    hole = morph(hole, 3, 'dilate') & m & ~morph(~m, 8, 'dilate')
    stone = inpaint(rgba(box, m), hole, 6)
    save('da-trang', stone)
    for name, abox in (('mui-trai', (1230, 1356, 1292, 1426)), ('mui-phai', (1440, 1356, 1502, 1426))):
        ax0, ay0, ax1, ay1 = abox
        s = A[ay0:ay1, ax0:ax1]
        r = (s[..., 0] - s[..., 1] > 60)
        mm = fill_holes(morph(r, 1, 'dilate'))
        mm = mm | (morph(mm, 3, 'dilate') & (LUMA[ay0:ay1, ax0:ax1] < 120))
        save(name, rgba(abox, fill_holes(mm)))

    # ── nền nước: ô trống hàng 2 cột 6, lật gương 2 × 2 → ô lặp liền mạch ──
    core = IM.crop((1930, 784, 2160, 1026))
    tile = Image.new('RGB', (core.width * 2, core.height * 2))
    tile.paste(core, (0, 0))
    tile.paste(ImageOps.mirror(core), (core.width, 0))
    tile.paste(ImageOps.flip(core), (0, core.height))
    tile.paste(ImageOps.flip(ImageOps.mirror(core)), (core.width, core.height))
    save('nuoc', tile)

    # ── cá: tách khỏi nước, bỏ bóng (bóng = mảng nước tối, không có nét viền) ──
    FISH = {
        'ca-diec': ((560, 552, 785, 700), [(660, 630)]),  # hàng 1 cột 1 — xanh xám
        'ca-chep': ((852, 836, 1050, 965), [(950, 900)]),  # hàng 2 cột 2 — koi trắng đỏ
        'ca-vang': ((1130, 1102, 1320, 1250), [(1215, 1180)]),  # hàng 3 cột 3 — vàng
    }
    for name, (box, seeds) in FISH.items():
        save(name, rgba(box, cut(box, seeds, no_water=False, open_r=1, bg='cyan')))


if __name__ == '__main__':
    main()
