"""Cắt đồ hoạ màn trò từ vựng 2D Cung Ngọc từ ảnh mẫu đã chốt (design/CHANGELOG.md 2026-11-24.2, V-262):
design/screens/TroCungNgoc-{cau-ca,chon-man,...}-ngang.png (ảnh Gemini, 1688 × 781 = 2 × khung 844 × 390).

Ra:  design/icons/tro-cung-ngoc/<tên>.png  (nguồn, nền trong suốt, cỡ gốc)
     web/src/ui/tro/<tên>.webp               (bản dùng trong web — Vite đóng gói, không mạng)
     web/src/ui/tro/viTri.json               (chỗ + cỡ từng hình trong khung 844 × 390 như ảnh mẫu — code đặt đúng chỗ mẫu)

Chạy lại:  C:/ai3d/gemini/venv/Scripts/python.exe -I tool/cat_tro_cung_ngoc.py   (cần Pillow + numpy)

Cách tách: nền là nước xanh ngọc (G, B cao hơn R rõ) → loang từ mép hộp qua điểm "giống nước" = nền bỏ; nét viền ấm / xám chặn
loang; lấp lỗ, giữ mảnh lớn. Số vẽ sẵn trên vỏ sò được xoá (phủ ngọc trơn) — số do code vẽ. Đường chấm, dây thừng, vòng sáng,
phân trang: code vẽ.
Nền: **tạm** = trung vị điểm ảnh của 4 ảnh đáy biển cùng bố cục (vật chỉ có ở 1–2 ảnh bị bỏ) — chờ phiếu ảnh P3
(docs/phieu_thiet_ke/2026-11-24-anh-nen-tro-cung-ngoc.md): có `design/screens/TroCungNgoc-cau-ca-nen.png` thì lấy nền từ đó.
Toạ độ hộp theo điểm ảnh gốc (1688 × 781).
V-268: 4 màn chơi đổi sang bộ v2 (`tool/cat_tro_cung_ngoc_v2.py`); web chỉ còn dùng hình màn chọn màn + nút vào trò của bộ này
(danh sách `TEN_HINH` trong `web/src/ui/tro/troArt.ts`) — chạy lại script này thì xoá các .webp thừa (`nganSach.test.ts` báo).
"""
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

ROOT = Path(__file__).resolve().parents[1]
SCR = ROOT / 'design/screens'
OUT_PNG = ROOT / 'design/icons/tro-cung-ngoc'
OUT_WEB = ROOT / 'web/src/ui/tro'


def load(name: str) -> np.ndarray:
    return np.asarray(Image.open(SCR / f'TroCungNgoc-{name}-ngang.png').convert('RGB')).astype(np.int32)


CAU = load('cau-ca')
CHON = load('chon-man')
DUA = load('dua-ca-ve-hang')
XAU = load('xau-chuoi-ngoc')
MO = load('mo-ngoc-trai')
# chỗ các vật cần bỏ khỏi từng ảnh để vá nền tạm của màn đó (khoá = id ảnh)
DA_CAT: dict = {id(a): np.zeros(a.shape[:2], bool) for a in (CAU, DUA, XAU, MO)}


def xoa(src: np.ndarray, *rects) -> None:
    """Đánh dấu thêm vùng chữ nhật cần bỏ khỏi nền tạm của ảnh [src]."""
    for x0, y0, x1, y1 in rects:
        DA_CAT[id(src)][y0:y1, x0:x1] = True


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


def soft(mask: np.ndarray) -> np.ndarray:
    im = Image.fromarray((mask * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(0.8))
    a = np.asarray(im).astype(np.float32)
    return np.clip((a - 40) * 255 / 175, 0, 255).astype(np.uint8)


def components(mask: np.ndarray):
    """Các mảnh liền (4 hướng) — trả danh sách mặt nạ, lớn trước."""
    out = []
    im = Image.fromarray(np.where(mask, 255, 0).astype(np.uint8)).copy()
    ys, xs = np.nonzero(mask)
    for y, x in zip(ys[::7], xs[::7]):
        s = (int(x), int(y))
        if im.getpixel(s) != 255:
            continue
        ImageDraw.floodfill(im, s, 100, thresh=0)
        out.append(np.asarray(im) == 100)
        ImageDraw.floodfill(im, s, 50, thresh=0)
    return sorted(out, key=lambda m: -int(m.sum()))


def water_like(a: np.ndarray, t: int, sky_ok: bool = True) -> np.ndarray:
    """Giống nền: nước xanh ngọc (G, B hơn R quá [t]) hoặc trời / bọt sáng gần trắng không ngả vàng."""
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    luma = (r * 299 + g * 587 + b * 114) // 1000
    sky = (luma > 212) & (a.max(-1) - a.min(-1) < 34) & (b >= r - 4)
    return ((g - r > t) & (b - r > t)) | (sky & sky_ok)


def cut(src: np.ndarray, box, *, t=14, keep=0.12, grow=1, open_r=1, bo=(), xoa_nen=True, sky=True) -> Image.Image:
    """Vật trong [box] = phần không loang tới từ mép hộp qua điểm giống nước; lấp lỗ; giữ mảnh ≥ [keep] × mảnh lớn nhất."""
    x0, y0, x1, y1 = box
    a = src[y0:y1, x0:x1]
    wl = water_like(a, t, sky)
    for bx0, by0, bx1, by1 in bo:  # vùng coi là nền (vật khác lấn vào hộp)
        wl[max(0, by0 - y0):max(0, by1 - y0), max(0, bx0 - x0):max(0, bx1 - x0)] = True
    pas = np.pad(wl, 1, constant_values=True)
    bg = flood(pas, [(0, 0)])[1:-1, 1:-1]
    obj = ~bg
    if open_r:
        obj = morph(morph(obj, open_r, 'erode'), open_r, 'dilate')
    parts = components(obj)
    if not parts:
        raise SystemExit(f'hộp {box}: không thấy vật')
    big = parts[0].sum()
    obj = np.zeros_like(obj)
    for p in parts:
        if p.sum() >= keep * big:
            obj |= p
    # lấp lỗ (nước nhìn qua khe trong vật vẫn giữ nếu thông ra mép — chỉ lấp lỗ kín)
    outside = flood(np.pad(~obj, 1, constant_values=True), [(0, 0)])[1:-1, 1:-1]
    obj = obj | ~outside
    if grow:
        obj = morph(obj, grow, 'dilate') & ~bg | obj
    if id(src) in DA_CAT and xoa_nen:  # nhớ chỗ vật để xoá khỏi nền tạm
        DA_CAT[id(src)][y0:y1, x0:x1] |= morph(obj, 4, 'dilate')
    rgba = np.dstack([a.astype(np.uint8), soft(obj)])
    im = Image.fromarray(rgba, 'RGBA')
    bb = im.getbbox()
    out = im.crop(bb)
    out.info['o'] = (x0 + bb[0], y0 + bb[1])
    return out


def erase_number(im: Image.Image, cx: float, cy: float, r: float) -> Image.Image:
    """Phủ ngọc trơn lên số vẽ sẵn giữa vỏ sò (tâm [cx, cy] bán kính [r], toạ độ trong sprite)."""
    o = im.info.get('o')
    im = im.copy()
    im.info['o'] = o
    s = 4
    w, h = int(r * 2 * s), int(r * 2 * s)
    pearl = Image.new('RGBA', (w, h), (0, 0, 0, 0))
    px = pearl.load()
    for y in range(h):
        for x in range(w):
            dx, dy = (x - w / 2) / (w / 2), (y - h / 2) / (h / 2)
            d = (dx * dx + dy * dy) ** 0.5
            if d > 1:
                continue
            hx, hy = dx + 0.35, dy + 0.4
            hl = max(0.0, 1 - (hx * hx + hy * hy) ** 0.5 * 1.3)
            base = np.array([246, 232, 205]) * (1 - 0.18 * d) + np.array([255, 252, 244]) * hl * 0.6
            edge = d > 0.9
            c = np.array([214, 170, 120]) if edge else np.clip(base, 0, 255)
            px[x, y] = (int(c[0]), int(c[1]), int(c[2]), 255)
    pearl = pearl.resize((int(r * 2), int(r * 2)), Image.LANCZOS)
    im.alpha_composite(pearl, (int(cx - r), int(cy - r)))
    return im


def push_pull(img: np.ndarray, known: np.ndarray) -> np.ndarray:
    """Lấp chỗ chưa biết bằng màu trơn từ xung quanh (kéo xuống ảnh nhỏ dần rồi đẩy lên)."""
    if known.all() or min(known.shape) < 2:
        return img
    h, w = known.shape
    H, W = (h + 1) // 2 * 2, (w + 1) // 2 * 2
    pi = np.zeros((H, W, 3)); pk = np.zeros((H, W))
    pi[:h, :w] = img * known[..., None]; pk[:h, :w] = known
    sk = pk.reshape(H // 2, 2, W // 2, 2).sum((1, 3))
    si = pi.reshape(H // 2, 2, W // 2, 2, 3).sum((1, 3))
    small = np.where(sk[..., None] > 0, si / np.maximum(sk, 1e-9)[..., None], 0)
    small = push_pull(small, sk > 0)
    up = np.asarray(Image.fromarray(np.clip(small, 0, 255).astype(np.uint8)).resize((W, H), Image.BILINEAR)).astype(np.float64)[:h, :w]
    return np.where(known[..., None], img, up)


def tron(im: Image.Image, pad: float = 1.0) -> Image.Image:
    """Giữ phần trong hình tròn nội tiếp (nút tròn nằm trên cát — bỏ góc cát)."""
    w, h = im.size
    m = Image.new('L', (w * 4, h * 4), 0)
    r = min(w, h) * 2 - pad * 4
    ImageDraw.Draw(m).ellipse((w * 2 - r, h * 2 - r, w * 2 + r, h * 2 + r), fill=255)
    m = m.resize((w, h), Image.LANCZOS)
    out = im.copy()
    out.putalpha(Image.fromarray(np.minimum(np.asarray(im.getchannel('A')), np.asarray(m))))
    s = min(w, h)
    l, u = (w - s) // 2, (h - s) // 2
    out = out.crop((l, u, l + s, u + s))  # vuông quanh hình tròn
    o = im.info.get('o') or (0, 0)
    out.info['o'] = (o[0] + l, o[1] + u)
    return out


def background(src: np.ndarray, mau: str) -> Image.Image:
    """Nền màn [mau]: bản sạch của phiếu P3 nếu đã chốt; chưa có → **tạm**: ảnh mẫu bỏ các vật động đã đánh dấu, vá màu xung quanh."""
    clean = SCR / f'TroCungNgoc-{mau}-nen.png'
    if clean.exists():
        return Image.open(clean).convert('RGB')
    filled = push_pull(src.astype(np.float64), ~DA_CAT[id(src)])
    return Image.fromarray(np.clip(filled, 0, 255).astype(np.uint8), 'RGB')


def ngoc_trong(src: np.ndarray, box) -> tuple:
    """Tâm + bán kính ngọc trai trong hộp [box] (vùng sáng gần trắng lớn nhất, trong viền vỏ) — toạ độ ảnh gốc."""
    x0, y0, x1, y1 = box
    a = src[y0:y1, x0:x1]
    luma = (a[..., 0] * 299 + a[..., 1] * 587 + a[..., 2] * 114) // 1000
    m = (luma > 222) & (a.max(-1) - a.min(-1) < 48) & ~water_like(a, 14, False)
    m = morph(m, 2, 'erode')
    p = components(m)[0]
    ys, xs = np.nonzero(p)
    return x0 + (xs.min() + xs.max()) / 2, y0 + (ys.min() + ys.max()) / 2, (xs.max() - xs.min() + ys.max() - ys.min()) / 4 + 3


def vo_trai(src: np.ndarray, box) -> np.ndarray:
    """Mặt nạ vỏ trai trong [box] (Mò ngọc): loang từ mép hộp qua nước + cát sáng, chặn ở nét viền sẫm của vỏ; giữ mảnh lớn nhất."""
    x0, y0, x1, y1 = box
    a = src[y0:y1, x0:x1]
    luma = (a[..., 0] * 299 + a[..., 1] * 587 + a[..., 2] * 114) // 1000
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    cat = (luma > 185) & (r >= g) & (g - b >= 20)  # cát + bóng vỏ trên cát (vàng ngà; mép vỏ hồng đào g − b nhỏ hơn)
    pas = water_like(a, 14, False) | (luma > 205) | cat
    pas = np.pad(pas, 1, constant_values=True)
    obj = ~flood(pas, [(0, 0)])[1:-1, 1:-1]
    obj = morph(morph(obj, 1, 'erode'), 1, 'dilate')
    obj = components(obj)[0]
    outside = flood(np.pad(~obj, 1, constant_values=True), [(0, 0)])[1:-1, 1:-1]
    obj = obj | ~outside
    xanh = (g.astype(int) > r + 8) & (luma < 215)  # rong / lan can xanh dính mép vỏ (vỏ không có màu xanh)
    return obj & ~morph(xanh, 1, 'dilate')


def trai_doi_xung(src: np.ndarray, box, ax: int) -> Image.Image:
    """Vỏ trai mở (Mò ngọc) **không ngọc**: nửa trái vỏ trong [box] (nửa phải có san hô lấn) lật sang phải quanh trục x = [ax]
    (tâm ngọc); chỗ ngọc vá màu lòng vỏ xung quanh (ngọc code vẽ riêng — `ngoc-trai`)."""
    x0, y0, x1, y1 = box
    m = vo_trai(src, box)
    k = ax - x0
    rgb = src[y0:y1, x0:ax].astype(np.float64)
    rgb = np.concatenate([rgb, rgb[:, ::-1]], 1)
    mk = np.concatenate([m[:, :k], m[:, :k][:, ::-1]], 1)
    cx, cy, r = ngoc_trong(src, box)
    yy, xx = np.mgrid[0:mk.shape[0], 0:mk.shape[1]]
    dia = (xx - k) ** 2 + (yy - (cy - y0)) ** 2 <= (r + 10) ** 2
    rgb = push_pull(rgb, mk & ~dia)
    im = Image.fromarray(np.dstack([np.clip(rgb, 0, 255).astype(np.uint8), soft(mk)]), 'RGBA')
    bb = im.getbbox()
    out = im.crop(bb)
    out.info['o'] = (x0 + bb[0], y0 + bb[1])
    print(f'  trai: tam ngoc khung ({ax / 2:.1f}; {cy / 2:.1f}) r {r / 2:.1f}, o {[(x0 + bb[0]) / 2, (y0 + bb[1]) / 2]}')
    return out


def save_nen(name: str, bg: Image.Image) -> None:
    bg.save(OUT_PNG / f'{name}.png')
    bg.save(OUT_WEB / f'{name}.webp', 'WEBP', quality=74, method=6)
    print(f'{name:12s} {bg.size[0]} × {bg.size[1]} {(OUT_WEB / f"{name}.webp").stat().st_size / 1024:6.1f} KB')


VI_TRI: dict = {}


def save(name: str, im: Image.Image, *, q=82):
    OUT_PNG.mkdir(parents=True, exist_ok=True)
    OUT_WEB.mkdir(parents=True, exist_ok=True)
    ox, oy = im.info.get('o', (0, 0))
    VI_TRI[name] = [ox / 2, oy / 2, im.size[0] / 2, im.size[1] / 2]  # khung 844 × 390: x, y, rộng, cao như trong ảnh mẫu
    im.save(OUT_PNG / f'{name}.png')
    im.save(OUT_WEB / f'{name}.webp', 'WEBP', quality=q, method=6)
    print(f'{name:12s} {im.size[0]:4d} × {im.size[1]:<4d} {(OUT_WEB / f"{name}.webp").stat().st_size / 1024:6.1f} KB')


def main():
    # --- chung (ảnh Câu cá) ---
    save('khung-de', cut(CAU, (566, 44, 1122, 188), t=10))
    save('o-diem', cut(CAU, (1438, 18, 1556, 128), t=10))
    save('nut-dong', cut(CAU, (1568, 22, 1668, 118), t=10))
    save('luoi-cau', cut(CAU, (106, 26, 176, 106), t=30))
    cut(CAU, (36, 26, 106, 106), t=30), cut(CAU, (176, 26, 250, 106), t=30)  # hai lưỡi câu còn lại — chỉ để xoá khỏi nền
    # --- Câu cá ---
    save('can-cau', cut(CAU, (1250, 36, 1482, 228), t=24, keep=0.01, open_r=0, grow=2, bo=[(1438, 0, 1600, 130), (1210, 72, 1288, 300)]))
    save('phao', cut(CAU, (1222, 214, 1286, 286), t=12))
    save('ca-1', cut(CAU, (458, 198, 780, 392)))
    save('ca-2', cut(CAU, (940, 336, 1292, 542)))
    save('ca-3', cut(CAU, (668, 506, 1008, 698)))
    save('ca-hoang', cut(CAU, (156, 350, 380, 506)))
    # --- chọn màn ---
    vo = cut(CHON, (792, 236, 896, 330))
    save('vo-so', erase_number(vo, vo.size[0] / 2, vo.size[1] * 0.54, 19))
    vx = cut(CHON, (1254, 596, 1362, 694))
    save('vo-so-khoa', erase_number(vx, vx.size[0] / 2, vx.size[1] * 0.5, 19))
    save('sao', cut(CHON, (366, 206, 398, 238), t=10, grow=0))
    save('khoa', cut(CHON, (626, 402, 664, 446), t=10, grow=0))
    save('tieu-mac', cut(CHON, (232, 286, 324, 448), t=40))
    save('trang-trai', tron(cut(CHON, (712, 708, 770, 768), t=10)))
    save('trang-phai', tron(cut(CHON, (916, 708, 976, 768), t=10)))
    # --- nền tạm (chờ P3) ---
    # dây câu, gợn phao, vệt nước cá hoảng
    xoa(CAU, (1250, 30, 1484, 232), (1196, 190, 1316, 300), (126, 330, 176, 392), (346, 360, 436, 490))
    save_nen('nen', background(CAU, 'cau-ca'))
    # --- Đưa cá về hang (ảnh dua-ca-ve-hang): 3 hang + biển hình + bảng nhãn là cảnh tĩnh — giữ trong nền (phiếu P3 cũng giữ)
    save('ngoc-mang', cut(DUA, (36, 26, 120, 112), t=30))
    cut(DUA, (120, 26, 204, 112), t=30), cut(DUA, (204, 26, 290, 112), t=30)
    for k, box in (('khung-de', (566, 44, 1122, 188)), ('o-diem', (1438, 18, 1556, 128)), ('nut-dong', (1568, 22, 1668, 118))):
        cut(DUA, box, t=10)
    cut(DUA, (458, 214, 816, 428))  # cá mẫu (vẽ bằng hình ca-1)
    save('ban-tay', cut(DUA, (970, 352, 1150, 512), t=45, sky=False))
    xoa(DUA, (812, 300, 1010, 362), (974, 340, 1170, 522), (24, 16, 300, 124))  # đường chấm, bàn tay gợi ý (code vẽ), 3 mạng
    save_nen('nen-dua-ca', background(DUA, 'dua-ca-ve-hang'))
    # --- Xâu chuỗi ngọc (ảnh xau-chuoi-ngoc): án xà cừ + dây + nút mây giữ trong nền; ngọc, chỗ trống, mạng, khung bỏ
    cut(XAU, (36, 26, 124, 120), t=30), cut(XAU, (124, 26, 216, 120), t=30), cut(XAU, (216, 26, 312, 120), t=30)
    for box in ((566, 44, 1122, 188), (1438, 18, 1556, 128), (1568, 22, 1668, 118)):
        cut(XAU, box, t=10)
    save('ngoc-xau', cut(XAU, (458, 216, 588, 340), t=12))
    ng = tron(cut(XAU, (466, 218, 580, 306), t=12, xoa_nen=False, bo=[(458, 300, 590, 340)]), pad=6)
    a = np.asarray(ng).copy()
    vang = (a[..., 0].astype(int) - a[..., 2] > 70) & (np.arange(a.shape[0])[:, None] > a.shape[0] * 0.75)  # mép đế vàng lọt vào đáy
    a[vang, 3] = 0
    o = ng.info['o']
    ng = Image.fromarray(a, 'RGBA')
    ng.info['o'] = o
    save('ngoc', ng)
    cut(XAU, (618, 232, 748, 340), t=12)
    xoa(XAU, (404, 200, 1288, 360), (430, 370, 1260, 560), (24, 16, 320, 130))  # ngọc đã xâu + chỗ trống (dây giữa hai nút mây do code vẽ), 5 ngọc rời, 3 mạng
    save('may-trai', cut(XAU, (280, 200, 404, 280), t=12, xoa_nen=False))
    save('may-phai', cut(XAU, (1284, 200, 1410, 284), t=12, xoa_nen=False))
    save_nen('nen-xau-ngoc', background(XAU, 'xau-chuoi-ngoc'))
    # --- Mò ngọc trai (ảnh mo-ngoc-trai — R-TRO-16): 3 vỏ trai, ngọc, loa, mạng, hạt chuỗi do code vẽ; nền giữ cát + hai đầu mây chuỗi
    for i, box in enumerate(((36, 26, 114, 112), (126, 26, 206, 112), (214, 26, 296, 112))):
        save(f'trai-mang-{i + 1}', cut(MO, box, t=55 if i == 2 else 30))  # vỏ lục: nước phải xanh hơn hẳn
    for box in ((566, 44, 1122, 188), (1438, 18, 1556, 128), (1568, 22, 1668, 118)):
        cut(MO, box, t=10)
    save('loa', cut(MO, (790, 186, 896, 294), t=12))
    xoa(MO, (740, 176, 954, 304))  # sóng âm hai bên loa (code vẽ, động khi đọc)
    TRAI = ((250, 300, 600, 668), (672, 300, 1022, 668), (1090, 300, 1450, 670))
    # bỏ cả 3 vỏ khỏi nền: mặt nạ vỏ phải (sạch nhất) dời theo tâm ngọc từng vỏ (vỏ giữa có vòng sáng cắt ngang viền — loang lọt)
    cx, cy, r = ngoc_trong(MO, TRAI[2])
    mk = morph(vo_trai(MO, TRAI[2]), 16, 'dilate')  # vỏ trái / giữa to hơn vỏ phải chút
    for box in TRAI:
        tx, ty, _ = ngoc_trong(MO, box)
        dx, dy = int(round(tx - cx)), int(round(ty - cy))
        x0, y0, x1, y1 = TRAI[2]
        DA_CAT[id(MO)][y0 + dy:y1 + dy, x0 + dx:x1 + dx] |= mk
    DA_CAT[id(MO)][300:668, 250:600] |= morph(vo_trai(MO, TRAI[0]), 8, 'dilate')  # vỏ trái rộng hơn vỏ phải — thêm mặt nạ riêng
    xoa(MO, (740, 370, 950, 590), (24, 16, 310, 124))  # vòng sáng + nút của trai giữa; 3 mạng
    r += 7  # gồm viền ngọc
    for box in TRAI[:2]:
        print('  ngoc', [round(v / 2, 1) for v in ngoc_trong(MO, box)])
    save('trai', trai_doi_xung(MO, TRAI[2], int(round(cx))))
    ng = Image.fromarray(np.dstack([MO[int(cy - r):int(cy + r), int(cx - r):int(cx + r)].astype(np.uint8), np.full((int(cy + r) - int(cy - r), int(cx + r) - int(cx - r)), 255, np.uint8)]), 'RGBA')
    ng.info['o'] = (int(cx - r), int(cy - r))
    save('ngoc-trai', tron(ng, pad=2))
    hat = Image.fromarray(np.dstack([MO[658:726, 631:699].astype(np.uint8), np.full((68, 68), 255, np.uint8)]), 'RGBA')
    hat.info['o'] = (631, 658)
    save('hat', tron(hat, pad=2))
    xoa(MO, (626, 640, 1064, 760))  # hạt + chỗ trống + hạt nối của chuỗi (hai đầu mây giữ)
    save_nen('nen-mo-ngoc', background(MO, 'mo-ngoc-trai'))
    import json
    (OUT_WEB / 'viTri.json').write_text(json.dumps(VI_TRI, indent=1) + chr(10), encoding='utf-8')


if __name__ == '__main__':
    main()
