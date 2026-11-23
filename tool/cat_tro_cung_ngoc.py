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
# chỗ các vật đã cắt khỏi ảnh Câu cá (để vá nền tạm)
DA_CAT = np.zeros(CAU.shape[:2], bool)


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


def water_like(a: np.ndarray, t: int) -> np.ndarray:
    """Giống nền: nước xanh ngọc (G, B hơn R quá [t]) hoặc trời / bọt sáng gần trắng không ngả vàng."""
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    luma = (r * 299 + g * 587 + b * 114) // 1000
    sky = (luma > 212) & (a.max(-1) - a.min(-1) < 34) & (b >= r - 4)
    return ((g - r > t) & (b - r > t)) | sky


def cut(src: np.ndarray, box, *, t=14, keep=0.12, grow=1, open_r=1, bo=()) -> Image.Image:
    """Vật trong [box] = phần không loang tới từ mép hộp qua điểm giống nước; lấp lỗ; giữ mảnh ≥ [keep] × mảnh lớn nhất."""
    x0, y0, x1, y1 = box
    a = src[y0:y1, x0:x1]
    wl = water_like(a, t)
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
    if src is CAU:  # nhớ chỗ vật để xoá khỏi nền tạm
        DA_CAT[y0:y1, x0:x1] |= morph(obj, 4, 'dilate')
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
    out.info['o'] = im.info.get('o')
    return out


def background() -> Image.Image:
    clean = SCR / 'TroCungNgoc-cau-ca-nen.png'
    if clean.exists():
        return Image.open(clean).convert('RGB')
    # tạm (chờ P3): ảnh Câu cá bỏ mọi vật đã cắt (cá, cần, phao, khung, mạng), vá bằng màu nước xung quanh
    for x0, y0, x1, y1 in [(1250, 30, 1484, 232), (1196, 190, 1316, 300), (126, 330, 176, 392), (346, 360, 436, 490)]:  # dây câu, gợn phao, vệt nước cá hoảng
        DA_CAT[y0:y1, x0:x1] = True
    filled = push_pull(CAU.astype(np.float64), ~DA_CAT)
    return Image.fromarray(np.clip(filled, 0, 255).astype(np.uint8), 'RGB')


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
    bg = background()
    OUT_PNG.mkdir(parents=True, exist_ok=True)
    bg.save(OUT_PNG / 'nen.png')
    bg.save(OUT_WEB / 'nen.webp', 'WEBP', quality=74, method=6)
    import json
    (OUT_WEB / 'viTri.json').write_text(json.dumps(VI_TRI, indent=1) + chr(10), encoding='utf-8')
    print(f'nen          {bg.size[0]} × {bg.size[1]} {(OUT_WEB / "nen.webp").stat().st_size / 1024:6.1f} KB')


if __name__ == '__main__':
    main()
