"""Cắt đồ hoạ Kho nông trại + Cửa hàng nông trại từ ảnh mẫu đã chốt (design/CHANGELOG.md 2026-11-21.1, V-131):
design/concept/kho-cua-hang-nong-trai/kho.png + cua-hang.png (ảnh Gemini người dùng làm 2026-11-21, 2730 × 1536).

Ra:  design/icons/kho-nong-trai/<tên>.png  (nguồn, nền trong suốt, cỡ gốc)
     web/src/ui/khoNong/<tên>.webp          (bản dùng trong web — Vite đóng gói, không mạng)

Chạy lại:  C:/ai3d/gemini/venv/Scripts/python.exe -I tool/cat_kho_nong_trai.py   (cần Pillow + numpy)

Cách tách như tool/cat_bang_ao_ca.py: nét vẽ tối là "tường", loang từ mép hộp qua điểm không tối = nền bỏ; hình trên nền
phẳng (ô hình, ô kho) loang theo màu nền. Chỗ có hình / chữ mẫu cần trống (lòng ô, giấy sạp, thẻ) → lấp bằng màu xung quanh
hoặc chép mảng giấy trống. Toạ độ hộp theo điểm ảnh gốc. Số đo đặt ghép ở khoNong.css (đơn vị --u = 1 px ảnh mẫu).
"""
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageOps

ROOT = Path(__file__).resolve().parents[1]
SRC_DIR = ROOT / 'design/concept/kho-cua-hang-nong-trai'
OUT_PNG = ROOT / 'design/icons/kho-nong-trai'
OUT_WEB = ROOT / 'web/src/ui/khoNong'


class Src:
    def __init__(self, name: str):
        self.im = Image.open(SRC_DIR / name).convert('RGB')
        self.a = np.asarray(self.im).astype(np.int32)
        a = self.a
        self.luma = (a[..., 0] * 299 + a[..., 1] * 587 + a[..., 2] * 114) // 1000


KHO = Src('kho.png')
CUA = Src('cua-hang.png')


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


def rgba_of(rgb: np.ndarray, mask_or_alpha) -> Image.Image:
    a = mask_or_alpha if mask_or_alpha.dtype == np.uint8 else soft(mask_or_alpha)
    return Image.fromarray(np.dstack([rgb.astype(np.uint8), a]), 'RGBA')


def sub(src: Src, box) -> np.ndarray:
    x0, y0, x1, y1 = box
    return src.a[y0:y1, x0:x1]


def cut(src: Src, box, seeds, *, dark=95, open_r=2, sides='tblr') -> np.ndarray:
    """Mặt nạ vật trong [box]: loang nền từ các mép [sides] qua điểm không tối (nét vẽ tối = tường), giữ mảnh chứa [seeds]."""
    x0, y0, x1, y1 = box
    wall = src.luma[y0:y1, x0:x1] < dark
    pas = np.pad(~wall, 1, constant_values=False)
    h, w = pas.shape
    if 't' in sides: pas[0, :] = True
    if 'b' in sides: pas[-1, :] = True
    if 'l' in sides: pas[:, 0] = True
    if 'r' in sides: pas[:, -1] = True
    starts = {'t': (w // 2, 0), 'b': (w // 2, h - 1), 'l': (0, h // 2), 'r': (w - 1, h // 2)}
    keep = ~flood(pas, [starts[c] for c in sides])[1:-1, 1:-1]
    if open_r:
        keep = opening(keep, open_r)
    keep = flood(keep, [(sx - x0, sy - y0) for sx, sy in seeds])
    return fill_holes(keep)


def cut_on_flat(src: Src, box, tol=26.0, open_r=1) -> np.ndarray:
    """Hình trên nền phẳng (ô hình thẻ, lòng ô kho): nền = điểm gần màu mép hộp, loang từ cả 4 mép."""
    s = sub(src, box).astype(np.float32)
    edge = np.concatenate([s[0], s[-1], s[:, 0], s[:, -1]])
    bg = np.median(edge, axis=0)
    near = np.sqrt(((s - bg) ** 2).sum(-1)) < tol
    pas = np.pad(near, 1, constant_values=True)
    out = flood(pas, [(0, 0)])[1:-1, 1:-1]
    keep = opening(~out, open_r) if open_r else ~out
    # giữ mảnh lớn nhất (bỏ vụn)
    lab = Image.fromarray((keep * 255).astype(np.uint8))
    ys, xs = np.nonzero(keep)
    if len(xs) == 0:
        return keep
    cy, cx = int(np.median(ys)), int(np.median(xs))
    if not keep[cy, cx]:
        d = (ys - cy) ** 2 + (xs - cx) ** 2
        cy, cx = ys[d.argmin()], xs[d.argmin()]
    del lab
    return fill_holes(flood(keep, [(cx, cy)]))


def circle(box, cx, cy, r) -> np.ndarray:
    x0, y0, x1, y1 = box
    yy, xx = np.mgrid[y0:y1, x0:x1]
    d = np.sqrt((xx - cx) ** 2 + (yy - cy) ** 2)
    return (np.clip((r - d + 0.5), 0, 1) * 255).astype(np.uint8)


def inpaint(arr: np.ndarray, hole: np.ndarray, radius=0) -> np.ndarray:
    """Lấp [hole] bằng màu xung quanh: khuếch tán (giải Laplace) từ mép lỗ vào — mịn, không vệt; giấy / lòng ô phẳng
    nên vừa đủ. [radius] giữ cho lời gọi cũ (không dùng)."""
    res = arr.astype(np.float32).copy()
    if not hole.any():
        return res
    ring = morph(hole, 2, 'dilate') & ~hole
    res[hole] = res[ring].mean(0) if ring.any() else res[~hole].mean(0)
    # thu nhỏ → lấp → phóng to làm điểm đầu (hội tụ nhanh cho lỗ lớn), rồi lặp trên cỡ gốc
    ys, xs = np.nonzero(hole)
    y0, y1, x0, x1 = max(ys.min() - 2, 0), ys.max() + 3, max(xs.min() - 2, 0), xs.max() + 3
    r = res[y0:y1, x0:x1]
    hm = hole[y0:y1, x0:x1]
    for _ in range(min(1500, max(150, min(y1 - y0, x1 - x0) * 6))):
        p = np.pad(r, ((1, 1), (1, 1), (0, 0)), mode='edge')
        avg = (p[:-2, 1:-1] + p[2:, 1:-1] + p[1:-1, :-2] + p[1:-1, 2:]) / 4
        r[hm] = avg[hm]
    res[y0:y1, x0:x1] = r
    return res


def polygon_mask(box, pts) -> np.ndarray:
    x0, y0, x1, y1 = box
    m = Image.new('L', (x1 - x0, y1 - y0), 0)
    ImageDraw.Draw(m).polygon([(x - x0, y - y0) for x, y in pts], fill=255)
    return np.asarray(m) > 127


def save(name: str, im: Image.Image, web_scale: float = 1.0) -> None:
    OUT_PNG.mkdir(parents=True, exist_ok=True)
    OUT_WEB.mkdir(parents=True, exist_ok=True)
    im.save(OUT_PNG / f'{name}.png', optimize=True)
    w = im if web_scale == 1 else im.resize((round(im.width * web_scale), round(im.height * web_scale)), Image.LANCZOS)
    w.save(OUT_WEB / f'{name}.webp', quality=88, method=6)
    print(f'{name}: {im.width}x{im.height} -> web {w.width}x{w.height}')


# ───────────────────────── Kho nông trại (kho.png) ─────────────────────────

BAR_TOP, BAR_BOT = 1160, 1490


def kho_bar() -> None:
    """Thanh kho: đầu trái (đinh tán, góc bo) + dải giữa (khe giữa ô 1 và ô 2) + đầu phải = đầu trái lật gương
    (mép phải mẫu bị nút X che). Dùng 9-slice: trái / phải 68 px, giữa giãn."""
    lbox = (70, BAR_TOP, 152, BAR_BOT)
    lm = cut(KHO, lbox, [(110, 1230), (110, 1430), (140, 1330)], sides='tbl', open_r=1)
    lm[:, :14] = False  # vụn nền ngoài mép gỗ (x < 84)
    left = sub(KHO, lbox).astype(np.float32)
    # mũi tên trái lấn vào mép ô 152 → không; đinh tán giữ nguyên
    mid_box = (410, BAR_TOP, 424, BAR_BOT)
    mid = sub(KHO, mid_box).astype(np.float32)
    mm = np.zeros(mid.shape[:2], bool)
    # mép trên / dưới của dải giữa lấy theo mặt nạ cột cuối của đầu trái (cùng một nét viền gỗ)
    col = lm[:, -1]
    mm[:, :] = col[:, None]
    mid_w = 40
    mid_s = np.asarray(Image.fromarray(mid.astype(np.uint8)).resize((mid_w, mid.shape[0]), Image.BILINEAR)).astype(np.float32)
    rgb = np.concatenate([left, mid_s, left[:, ::-1]], 1)
    m = np.concatenate([lm, np.repeat(mm[:, :1], mid_w, 1), lm[:, ::-1]], 1)
    save('thanh', rgba_of(rgb, m))


def all_parts(src: Src, box, tol=30.0) -> np.ndarray:
    """Như cut_on_flat nhưng giữ mọi mảnh (icon nhiều mảnh: ô lưới 4 ô vuông)."""
    s = sub(src, box).astype(np.float32)
    edge = np.concatenate([s[0], s[-1], s[:, 0], s[:, -1]])
    bg = np.median(edge, axis=0)
    near = np.sqrt(((s - bg) ** 2).sum(-1)) < tol
    out = flood(np.pad(near, 1, constant_values=True), [(0, 0)])[1:-1, 1:-1]
    return fill_holes(opening(~out, 1))


def kho_tabs() -> None:
    # tab đang chọn (viền son) — đáy hoà vào lòng thanh: mép dưới thẳng (không loang đáy); icon lấp kín bằng kem xung quanh
    box = (148, 1084, 396, 1196)
    m = cut(KHO, box, [(270, 1140), (160, 1150), (385, 1150)], sides='tlr', open_r=1)
    arr = sub(KHO, box).astype(np.float32)
    hole = np.zeros(m.shape, bool)
    arr[1106 - box[1]:1178 - box[1], 172 - box[0]:242 - box[0]] = arr[1106 - box[1]:1178 - box[1], 292 - box[0]:362 - box[0]]  # icon ô lưới ← giấy trống bên phải
    save('tab-on', rgba_of(arr, m))
    ibox = (172, 1108, 240, 1174)
    save('icon-tat-ca', rgba_of(sub(KHO, ibox), all_parts(KHO, ibox, tol=40)))
    # tab thường (sau thanh): cắt tới nét viền trên thanh
    box = (392, 1086, 634, 1176)
    m = cut(KHO, box, [(510, 1130), (400, 1150), (625, 1150)], sides='tlr', open_r=1)
    arr = sub(KHO, box).astype(np.float32)
    hole = np.zeros(m.shape, bool)
    arr[1100 - box[1]:1172 - box[1], 414 - box[0]:496 - box[0]] = arr[1100 - box[1]:1172 - box[1], 520 - box[0]:602 - box[0]]  # gà con ← giấy trống bên phải
    save('tab-off', rgba_of(arr, m))
    ibox = (420, 1100, 492, 1174)
    save('icon-gia-cam', rgba_of(sub(KHO, ibox), cut(KHO, ibox, [(455, 1140)], dark=150, open_r=1)))


def kho_cell() -> None:
    """Ô kho: ô 5 (trứng 12) — lấp kín lòng ô (hình + số) bằng màu kem của vành trong."""
    box = (1000, 1240, 1176, 1424)
    m = cut(KHO, box, [(1088, 1250), (1010, 1330)], sides='tblr', open_r=1, dark=120)
    arr = sub(KHO, box).astype(np.float32)
    hole = np.zeros(m.shape, bool)
    hole[18:-18, 18:-18] = True
    save('o', rgba_of(inpaint(arr, hole, 6), m))


def kho_bits() -> None:
    for name, box, seed in (('mui-trai', (150, 1286, 216, 1376), (185, 1330)), ('mui-phai', (2150, 1286, 2218, 1376), (2180, 1330))):
        save(name, rgba_of(sub(KHO, box), cut_on_flat(KHO, box, tol=34)))
    # nút đóng (tròn son)
    c = (2254, 1214, 54)
    box = (c[0] - 58, c[1] - 58, c[0] + 58, c[1] + 58)
    save('nut-dong', rgba_of(sub(KHO, box), circle(box, *c)))
    # cá nhỏ (tab Cá) — ô 7
    box = (1400, 1280, 1545, 1385)
    save('icon-ca', rgba_of(sub(KHO, box), cut_on_flat(KHO, box, tol=30)))


def kho_buttons() -> None:
    """Nút mép phải: thùng gỗ có gà con (Cửa hàng), giỏ tre rỗng (Kho), dải nhãn kem dưới thùng — viền trắng dán là mép."""
    for name, box, seeds, open_bottom in (
        ('nut-cua-hang', (2532, 556, 2716, 700), [(2620, 640), (2600, 600)], True),  # đáy dưới dải nhãn → không loang đáy
        ('nut-kho', (2526, 770, 2716, 945), [(2620, 860)], False),
    ):
        a = sub(KHO, box)
        white = (KHO.luma[box[1]:box[3], box[0]:box[2]] > 232) & (np.abs(a[..., 0] - a[..., 2]) < 34)
        white = morph(white, 1, 'dilate')
        pas = np.pad(~white, 1, constant_values=True)
        if open_bottom:
            pas[-12:, :] = False  # chân viền trắng hết ở y ≈ 690 (dải nhãn đè) — chặn 11 hàng đáy
        out = flood(pas, [(0, 0)])[1:-1, 1:-1]
        keep = fill_holes(opening(~out, 1))
        keep = flood(keep, [(sx - box[0], sy - box[1]) for sx, sy in seeds])
        keep = fill_holes(keep)
        if open_bottom:
            keep[-10:, :] = False  # dải nhãn đè chỗ này
        save(name, rgba_of(a, keep))
    box = (2508, 690, 2722, 760)
    m = cut(KHO, box, [(2615, 722), (2530, 735), (2700, 735)], sides='tblr', open_r=1, dark=110)
    save('nhan', rgba_of(sub(KHO, box), m))


# ───────────────────────── Cửa hàng nông trại (cua-hang.png) ─────────────────────────

STALL = (440, 20, 2290, 1505)
STALL_PTS = [
    (498, 72), (600, 36), (700, 76), (982, 76), (982, 34), (1300, 40), (1740, 56), (1740, 78), (1962, 80), (2062, 72), (2126, 28), (2252, 36),
    (2282, 168), (2282, 262), (2208, 264), (2206, 1150), (2262, 1150), (2266, 1370), (2244, 1452), (2216, 1490),
    (800, 1502), (700, 1502), (494, 1488), (456, 1390), (456, 1258), (530, 1150), (538, 640), (530, 520), (538, 258),
    (450, 252), (450, 178), (486, 106),
]
PAPER = (612, 486, 2114, 1404)  # lòng giấy (gồm bóng mép trên)


def shop_stall() -> None:
    box = STALL
    x0, y0, x1, y1 = box
    poly = polygon_mask(box, STALL_PTS)
    core = morph(poly, 36, 'erode')
    band = poly & ~core
    wall = CUA.luma[y0:y1, x0:x1] < 100
    pas = np.pad(band & ~wall | ~poly, 1, constant_values=True)
    out = flood(pas, [(0, 0)])[1:-1, 1:-1]
    keep = (core | (poly & ~out))
    keep = fill_holes(opening(keep, 2))
    rgb = sub(CUA, box).astype(np.float32).copy()
    # lòng giấy: thẻ + hình → chép giấy trống (góc dưới phải) vào, viền giấy giữ nguyên
    A = CUA.a.astype(np.float32)
    def put(dx0, dy0, dx1, dy1, sx0, sy0):
        rgb[dy0 - y0:dy1 - y0, dx0 - x0:dx1 - x0] = A[sy0:sy0 + (dy1 - dy0), sx0:sx0 + (dx1 - dx0)]
    # hàng 1 (y 506…966) ← giấy trống y 936…1396 cùng cột (cột 1 dời sang phải 400 vì thẻ 5 chiếm chỗ)
    # giấy trống nguồn: y 964…1350 (dưới nút son hàng 1, trên bóng mép đáy giấy); cột thẻ 1 / thẻ 5 lấy lệch sang phải 400
    put(1010, 506, 2112, 892, 1010, 964)
    put(1010, 892, 2112, 966, 1010, 964)
    put(630, 506, 1010, 892, 1030, 964)
    put(630, 892, 1010, 966, 1030, 964)
    put(630, 966, 1010, 1352, 1030, 966)
    put(630, 1352, 1010, 1394, 1030, 1352)
    for (sx0, sy0, sx1, sy1) in ((630, 500, 2112, 512), (630, 886, 2112, 898), (630, 960, 2112, 972), (1004, 506, 1016, 1394), (624, 506, 636, 1394), (2106, 506, 2116, 966)):
        seam = np.zeros(rgb.shape[:2], bool)
        seam[sy0 - y0:sy1 - y0, sx0 - x0:sx1 - x0] = True
        rgb = inpaint(rgb, seam)
    save('sap', rgba_of(rgb, keep))


CARD = (648, 504, 998, 966)


def shop_card() -> None:
    """Thẻ treo trống (thẻ 1): lấp hình trong ô hình, xu + giá; nút son giữ (nút cắt riêng đè lên). Mép thẻ mềm dần vào giấy."""
    box = CARD
    x0, y0, x1, y1 = box
    rgb = sub(CUA, box).astype(np.float32).copy()
    hole = np.zeros(rgb.shape[:2], bool)
    hole[615 - y0:771 - y0, 751 - x0:896 - x0] = True  # lòng ô hình (vành bo giữ)
    hole[838 - y0:888 - y0, 760 - x0:880 - x0] = True  # xu + số giá
    rgb = inpaint(rgb, hole, 5)
    h, w = rgb.shape[:2]
    yy, xx = np.mgrid[0:h, 0:w]
    edge = np.minimum.reduce([xx, yy, w - 1 - xx, h - 1 - yy]).astype(np.float32)
    alpha = (np.clip(edge / 8.0, 0, 1) * 255).astype(np.uint8)
    save('the', rgba_of(rgb, alpha))
    # nút son
    bbox = (732, 890, 914, 962)
    save('nut-mua', rgba_of(sub(CUA, bbox), cut(CUA, bbox, [(823, 925)], sides='tblr', dark=110, open_r=1)))
    cbox = (771, 844, 809, 882)
    save('xu', rgba_of(sub(CUA, cbox), circle(cbox, 790, 863, 17.5)))


ANIMALS = {
    # tên: hộp ô hình trên thẻ (nền phẳng của ô; thẻ cách nhau 360 px)
    'ga-trang': (745, 620, 902, 772),
    'ga-nau': (1105, 620, 1262, 772),
    'bo-con': (1465, 620, 1622, 772),
    'ca-giong': (1825, 620, 1982, 772),
    'thuc-an-ca': (745, 1048, 902, 1200),
}


def shop_animals() -> None:
    """Con vật / bao trên ô hình: nét viền nâu là tường, loang nền ô từ 4 mép."""
    for name, box in ANIMALS.items():
        box = (box[0] + 4, box[1] + 4, box[2] - 4, box[3] - 4)  # trong vành bo của ô
        save(name, rgba_of(sub(CUA, box), cut_on_flat(CUA, box, tol=18, open_r=1)))


def main():
    kho_bar()
    kho_tabs()
    kho_cell()
    kho_bits()
    kho_buttons()
    shop_stall()
    shop_card()
    shop_animals()


if __name__ == '__main__':
    main()
