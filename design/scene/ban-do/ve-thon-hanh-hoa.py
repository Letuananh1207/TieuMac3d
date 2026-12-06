"""
V-350 (2026-12-06): vẽ lại góc trái dưới tranh bản đồ truyền tống `ban-do-nen.webp` — đảo "Nhà của ta" cũ thành vignette
**Thôn Hạnh Hoa** (R-LANG-1): đảo mây nổi rộng hơn, ruộng bậc, nhà mái ngói + mái tranh, cây hạnh hoa hồng trắng, ao nhỏ;
nhãn "Thôn Hạnh Hoa" cùng kiểu tên các nơi (Be Vietnam Pro đậm, mực xanh than, quầng kem); đường mòn đứt nét về Khởi
Nguyên Trấn (cùng kiểu đường các vùng: dải kem + gạch nâu). Nhãn cấp "Quê nhà" do code vẽ (R-BANDO-8, `PLACE_LEVELS`).

Chạy một lần trên tranh CŨ (có đảo "Nhà của ta"):  python ve-thon-hanh-hoa.py <vào.webp> <ra.webp>
Toạ độ px tranh 2048 × 1152. Khung nhãn tên đo lại → `PLACE_LABELS['lang-que']` (web/src/zones/journeyMap.ts).
"""
import math
import sys
from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter, ImageFont

SS = 4  # vẽ phóng 4 lần rồi thu — nét mịn như tranh
FONT_SUBSETS = ('latin', 'vietnamese', 'latin-ext')  # @fontsource tách font theo bộ chữ — mỗi ký tự lấy bộ có nó
INK, HALO = (35, 49, 58), (248, 239, 222)


def font_files() -> list:
    here = Path(__file__).resolve()
    for root in (here.parents[3] / 'web/node_modules', here.parents[4] / 'node_modules'):  # web/ hoặc gói chung các worktree
        d = root / '@fontsource/be-vietnam-pro/files'
        if d.exists():
            return [str(d / f'be-vietnam-pro-{s}-700-normal.woff') for s in FONT_SUBSETS]
    raise SystemExit('Không thấy font Be Vietnam Pro (npm install trong web/)')


def erase_old(im: Image.Image) -> None:
    """Lấp đảo + chữ "Nhà của ta" bằng mây chép từ dải mây sạch bên phải (x 360–530), mép mờ."""
    def patch(dst, src_x):
        x0, y0, x1, y1 = dst
        src = im.crop((src_x, y0, src_x + (x1 - x0), y1))
        m = Image.new('L', src.size, 0)
        ImageDraw.Draw(m).rounded_rectangle((9, 9, src.size[0] - 9, src.size[1] - 9), 20, fill=255)
        im.paste(src, (x0, y0), m.filter(ImageFilter.GaussianBlur(7)))

    patch((140, 885, 250, 950), 40)  # ngọn tre: núi + mây bên trái
    patch((150, 905, 312, 1048), 365)
    patch((60, 1004, 240, 1090), 356)
    patch((220, 1004, 390, 1090), 366)


def blossom(d: ImageDraw.ImageDraw, cx: float, cy: float, s: float) -> None:
    """Cây hạnh: thân nâu, tán tròn từ chùm hoa hồng – trắng."""
    k = SS
    d.line([(cx * k, (cy + 16 * s) * k), (cx * k, (cy + 2 * s) * k)], fill=(122, 90, 68), width=int(4 * s * k))
    d.line([(cx * k, (cy + 6 * s) * k), ((cx - 6 * s) * k, (cy - 2 * s) * k)], fill=(122, 90, 68), width=int(2.4 * s * k))
    d.line([(cx * k, (cy + 4 * s) * k), ((cx + 7 * s) * k, (cy - 3 * s) * k)], fill=(122, 90, 68), width=int(2.4 * s * k))
    blobs = [(-9, -4, 9), (9, -4, 9), (0, -10, 10), (-4, 1, 8), (5, 1, 8), (0, -2, 9)]
    for dx, dy, r in blobs:
        d.ellipse([(cx + dx * s - r * s) * k, (cy + dy * s - r * s) * k,
                   (cx + dx * s + r * s) * k, (cy + dy * s + r * s) * k], fill=(240, 182, 196))
    for dx, dy, r in [(-7, -6, 6), (6, -8, 6), (1, -12, 5), (-2, -1, 6), (8, 0, 5)]:
        d.ellipse([(cx + dx * s - r * s) * k, (cy + dy * s - r * s) * k, (cx + dx * s + r * s) * k, (cy + dy * s + r * s) * k], fill=(251, 226, 231))
    for dx, dy in [(-11, -2), (-5, -9), (3, -14), (10, -6), (12, 2), (-8, 4), (2, 3), (6, -3), (-2, -6)]:
        r = 1.6 * s
        d.ellipse([(cx + dx * s - r) * k, (cy + dy * s - r) * k, (cx + dx * s + r) * k, (cy + dy * s + r) * k], fill=(214, 116, 142))


def house(d: ImageDraw.ImageDraw, cx: float, base: float, w: float, thatch: bool) -> None:
    """Nhà nhỏ chính diện: tường trắng ngà, mái ngói xám lam cong đầu đao hoặc mái tranh vàng rơm, cửa son."""
    k = SS
    h = w * 0.42
    wall = [(cx - w * 0.38) * k, (base - h) * k, (cx + w * 0.38) * k, base * k]
    d.rectangle([wall[0], wall[1] + 2 * k, wall[2], wall[3] + 3 * k], fill=(205, 201, 190))  # nền đá
    d.rectangle(wall, fill=(244, 240, 230))
    d.rectangle([(cx - w * 0.08) * k, (base - h * 0.72) * k, (cx + w * 0.08) * k, base * k], fill=(168, 58, 48))
    for sx in (-0.25, 0.25):
        d.rectangle([(cx + w * sx - w * 0.06) * k, (base - h * 0.7) * k, (cx + w * sx + w * 0.06) * k, (base - h * 0.4) * k], fill=(150, 130, 110))
    top = base - h - w * 0.36
    if thatch:
        roof = [((cx - w * 0.56) * k, (base - h + 2) * k), ((cx - w * 0.2) * k, top * k), ((cx + w * 0.2) * k, top * k), ((cx + w * 0.56) * k, (base - h + 2) * k)]
        d.polygon(roof, fill=(214, 178, 108))
        for i in range(1, 6):
            t = i / 6
            y = top + (base - h + 2 - top) * t
            d.line([((cx - w * (0.2 + 0.36 * t)) * k, y * k), ((cx + w * (0.2 + 0.36 * t)) * k, y * k)], fill=(186, 146, 80), width=max(1, int(0.6 * k)))
        d.line([((cx - w * 0.22) * k, top * k), ((cx + w * 0.22) * k, top * k)], fill=(160, 120, 62), width=int(2 * k))
    else:
        eave = base - h + 1
        roof = [((cx - w * 0.6) * k, (eave - 3) * k), ((cx - w * 0.52) * k, eave * k), ((cx + w * 0.52) * k, eave * k), ((cx + w * 0.6) * k, (eave - 3) * k),
                ((cx + w * 0.4) * k, (eave - 4) * k), ((cx + w * 0.24) * k, top * k), ((cx - w * 0.24) * k, top * k), ((cx - w * 0.4) * k, (eave - 4) * k)]
        d.polygon(roof, fill=(88, 98, 122))
        for i in range(-4, 5):
            x = cx + i * w * 0.1
            d.line([(cx + i * w * 0.055) * k, (top + 1) * k, x * k, (eave - 1) * k], fill=(70, 78, 100), width=max(1, int(0.7 * k)))
        d.line([((cx - w * 0.28) * k, top * k), ((cx + w * 0.28) * k, top * k)], fill=(52, 60, 80), width=int(2.4 * k))


def vignette(size) -> Image.Image:
    k = SS
    lay = Image.new('RGBA', (size[0] * k, size[1] * k), (0, 0, 0, 0))
    d = ImageDraw.Draw(lay)
    cx, top = 212, 978  # tâm mặt đảo
    rx, ry = 118, 22
    # bóng mờ trên mây
    sh = Image.new('RGBA', lay.size, (0, 0, 0, 0))
    ImageDraw.Draw(sh).ellipse([(cx - 95) * k, 1030 * k, (cx + 95) * k, 1046 * k], fill=(120, 128, 120, 70))
    lay.alpha_composite(sh.filter(ImageFilter.GaussianBlur(5 * k)))
    # chóp đất dưới đảo
    cone = [((cx - rx) * k, top * k), ((cx - rx * 0.7) * k, (top + 24) * k), ((cx - 40) * k, (top + 46) * k), (cx * k, (top + 58) * k),
            ((cx + 45) * k, (top + 44) * k), ((cx + rx * 0.72) * k, (top + 22) * k), ((cx + rx) * k, top * k)]
    d.polygon(cone, fill=(140, 124, 108))
    d.polygon([((cx - 20) * k, top * k), ((cx + rx) * k, top * k), ((cx + rx * 0.72) * k, (top + 22) * k), ((cx + 45) * k, (top + 44) * k), (cx * k, (top + 58) * k)], fill=(118, 104, 92))
    # mặt cỏ
    d.ellipse([(cx - rx) * k, (top - ry) * k, (cx + rx) * k, (top + ry) * k], fill=(122, 170, 72))
    d.ellipse([(cx - rx + 3) * k, (top - ry) * k, (cx + rx - 3) * k, (top + ry - 5) * k], fill=(146, 195, 92))
    # ruộng bậc thang (trái sau): các luống cong chồng, xanh non / vàng lúa
    tiers = [(cx - 62, top - 8, 52, (170, 205, 100)), (cx - 66, top - 16, 44, (196, 214, 112)), (cx - 70, top - 24, 36, (160, 200, 96)), (cx - 74, top - 31, 27, (210, 200, 110))]
    for x, y, w, col in tiers:
        d.chord([(x - w) * k, (y - 9) * k, (x + w) * k, (y + 9) * k], 180, 360, fill=col, outline=(112, 150, 66), width=int(1.1 * k))
        d.rectangle([(x - w) * k, y * k, (x + w) * k, (y + 3) * k], fill=(128, 160, 78))
    # cây hạnh sau nhà
    blossom(d, cx + 18, top - 52, 1.15)
    # nhà
    house(d, cx + 30, top - 6, 58, thatch=False)
    house(d, cx - 22, top + 2, 46, thatch=True)
    house(d, cx + 82, top + 0, 38, thatch=True)
    # ao nhỏ phía trước phải
    px, py = cx + 58, top + 10
    d.ellipse([(px - 30) * k, (py - 8) * k, (px + 30) * k, (py + 8) * k], fill=(104, 160, 172))
    d.ellipse([(px - 27) * k, (py - 7) * k, (px + 27) * k, (py + 6) * k], fill=(150, 200, 210))
    d.line([((px - 14) * k, (py - 2) * k), ((px + 2) * k, (py - 2) * k)], fill=(222, 240, 242), width=int(1.4 * k))
    for lx, ly in [(px + 12, py + 1), (px - 18, py + 2)]:
        d.ellipse([(lx - 4) * k, (ly - 2) * k, (lx + 4) * k, (ly + 2) * k], fill=(96, 150, 80))
    # cây hạnh trước (trái, phải)
    blossom(d, cx - 88, top - 22, 1.0)
    blossom(d, cx + 104, top - 26, 0.9)
    return lay.resize(size, Image.LANCZOS)


def road(im: Image.Image, pts) -> None:
    """Đường mòn: dải kem + gạch nâu đứt nét (cùng kiểu đường nối các vùng)."""
    k = SS
    lay = Image.new('RGBA', (im.size[0] * k, im.size[1] * k), (0, 0, 0, 0))
    d = ImageDraw.Draw(lay)
    # bezier bậc 3
    (x0, y0), (x1, y1), (x2, y2), (x3, y3) = pts
    path = []
    for i in range(201):
        t = i / 200
        a, b, c, e = (1 - t) ** 3, 3 * (1 - t) ** 2 * t, 3 * (1 - t) * t * t, t ** 3
        path.append((a * x0 + b * x1 + c * x2 + e * x3, a * y0 + b * y1 + c * y2 + e * y3))
    band = [(x * k, y * k) for x, y in path]
    d.line(band, fill=(241, 231, 210, 235), width=int(14 * k), joint='curve')
    for x, y in (path[0], path[-1]):
        d.ellipse([(x - 7) * k, (y - 7) * k, (x + 7) * k, (y + 7) * k], fill=(241, 231, 210, 235))
    # gạch nâu: dài 20, hở 11 theo độ dài cung
    acc, on, seg = 0.0, True, [path[0]]
    for p, q in zip(path, path[1:]):
        acc += math.dist(p, q)
        seg.append(q)
        if acc >= (20 if on else 11):
            if on:
                d.line([(x * k, y * k) for x, y in seg], fill=(123, 92, 56), width=int(6.5 * k), joint='curve')
            on, acc, seg = not on, 0.0, [q]
    small = lay.resize(im.size, Image.LANCZOS)
    im.alpha_composite(small)


def label(im: Image.Image, text: str, cx: float, cy: float, px: int):
    """Tên nơi: Be Vietnam Pro đậm, mực xanh than, quầng kem — ghép từng ký tự từ bộ font có ký tự đó."""
    from fontTools.ttLib import TTFont
    files = font_files()
    fonts = [(set(TTFont(f).getBestCmap()), ImageFont.truetype(f, px * SS)) for f in files]
    pick = lambda ch: next((f for cmap, f in fonts if ord(ch) in cmap), fonts[0][1])
    stroke = int(px * 0.17 * SS)
    width = sum(pick(ch).getlength(ch) for ch in text)
    lay = Image.new('RGBA', (int(width) + 4 * stroke, int(px * 2.2 * SS)), (0, 0, 0, 0))
    d = ImageDraw.Draw(lay)
    base = lay.size[1] * 0.68
    for pass_ in ('halo', 'ink'):
        x = 2 * stroke
        for ch in text:
            f = pick(ch)
            if pass_ == 'halo':
                d.text((x, base), ch, font=f, anchor='ls', fill=HALO + (255,), stroke_width=stroke, stroke_fill=HALO + (255,))
            else:
                d.text((x, base), ch, font=f, anchor='ls', fill=INK)
            x += f.getlength(ch)
    small = lay.resize((lay.size[0] // SS, lay.size[1] // SS), Image.LANCZOS)
    a = small.getchannel('A').getbbox()
    x0, y0 = round(cx - (a[0] + a[2]) / 2), round(cy - (a[1] + a[3]) / 2)
    im.alpha_composite(small, (x0, y0))
    return (x0 + a[0], y0 + a[1], x0 + a[2], y0 + a[3])  # khung chữ + quầng — cho PLACE_LABELS


def main() -> None:
    src, dst = sys.argv[1], sys.argv[2]
    im = Image.open(src).convert('RGB')
    erase_old(im)
    im = im.convert('RGBA')
    road(im, [(112, 940), (70, 860), (180, 812), (368, 814)])
    im.alpha_composite(vignette(im.size))
    box = label(im, 'Thôn Hạnh Hoa', 222, 1030, 48)
    print('khung nhãn', box)
    im.convert('RGB').save(dst, 'WEBP', quality=88, method=6)


if __name__ == '__main__':
    main()
