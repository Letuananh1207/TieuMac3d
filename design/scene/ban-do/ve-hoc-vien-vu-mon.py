"""
V-356 (2026-12-12): map trung tâm đổi tên "Khởi Nguyên Trấn" → **Học Viện Vũ Môn** — xoá nhãn cũ trên tranh bản đồ truyền
tống `ban-do-nen.webp`, viết nhãn mới cùng kiểu (Be Vietnam Pro đậm, mực xanh than, quầng kem — như `ve-thon-hanh-hoa.py`),
cùng cỡ, cùng đường chân chữ, cùng tâm ngang. Nhãn phụ "214 bộ thủ" do code vẽ (R-BANDO-8).

Chạy một lần trên tranh CÓ nhãn cũ:  python ve-hoc-vien-vu-mon.py <vào.webp> <ra.webp>
Toạ độ px tranh 2048 × 1152. In khung nhãn mới → `PLACE_LABELS['van-uyen']` (web/src/zones/journeyMap.ts).
Chỉ dùng Pillow (không numpy / OpenCV): xoá bằng lấp mờ nhiều tầng (chuẩn hoá theo mặt nạ) — nền sau nhãn là sương núi mềm.
"""
import importlib.util
import sys
from pathlib import Path

from PIL import Image, ImageChops, ImageDraw, ImageFilter, ImageFont

_spec = importlib.util.spec_from_file_location('ve_thon', Path(__file__).with_name('ve-thon-hanh-hoa.py'))
ve_thon = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(ve_thon)
SS, INK, HALO = ve_thon.SS, ve_thon.INK, ve_thon.HALO

OLD, NEW = 'Khởi Nguyên Trấn', 'Học Viện Vũ Môn'
PX = 46            # cỡ chữ nhãn tên các nơi trên tranh (đo: chữ "Khởi Nguyên Trấn" mực rộng 402 px, x 235–636, chân chữ y 884)
OLD_INK_X = (235, 636)
OLD_BASE = 884
ZONE = (205, 834, 668, 906)  # vùng nhãn cũ (chữ + quầng) — chỉ xoá trong khung này


def render(text: str, px: int):
    """Lớp chữ thu nhỏ (quầng + mực) như ve_thon.label; trả (ảnh, khung alpha, khung mực, y chân chữ trong lớp)."""
    from fontTools.ttLib import TTFont
    fonts = [(set(TTFont(f).getBestCmap()), ImageFont.truetype(f, px * SS)) for f in ve_thon.font_files()]
    pick = lambda ch: next((f for cmap, f in fonts if ord(ch) in cmap), fonts[0][1])
    stroke = int(px * 0.17 * SS)
    width = sum(pick(ch).getlength(ch) for ch in text)
    lay = Image.new('RGBA', (int(width) + 4 * stroke, int(px * 2.2 * SS)), (0, 0, 0, 0))
    ink = Image.new('L', lay.size, 0)
    d, di = ImageDraw.Draw(lay), ImageDraw.Draw(ink)
    base = lay.size[1] * 0.68
    for pass_ in ('halo', 'ink'):
        x = 2 * stroke
        for ch in text:
            f = pick(ch)
            if pass_ == 'halo':
                d.text((x, base), ch, font=f, anchor='ls', fill=HALO + (255,), stroke_width=stroke, stroke_fill=HALO + (255,))
            else:
                d.text((x, base), ch, font=f, anchor='ls', fill=INK)
                di.text((x, base), ch, font=f, anchor='ls', fill=255)
            x += f.getlength(ch)
    size = (lay.size[0] // SS, lay.size[1] // SS)
    small = lay.resize(size, Image.LANCZOS)
    ink_small = ink.resize(size, Image.LANCZOS).point(lambda v: 255 if v > 100 else 0)
    return small, small.getchannel('A').getbbox(), ink_small.getbbox(), base / SS


def old_mask(im: Image.Image) -> Image.Image:
    """Mặt nạ nhãn cũ: điểm gần màu quầng kem hoặc mực (trong ZONE), nới 4 px."""
    m = Image.new('L', im.size, 0)
    src, dst = im.load(), m.load()
    x0, y0, x1, y1 = ZONE
    for y in range(y0, y1):
        for x in range(x0, x1):
            r, g, b = src[x, y][:3]
            halo = abs(r - HALO[0]) < 14 and abs(g - HALO[1]) < 14 and abs(b - HALO[2]) < 16
            dark = r + g + b < 330
            if halo or dark:
                dst[x, y] = 255
    m = m.filter(ImageFilter.MaxFilter(9))
    return m


def fill(im: Image.Image, mask: Image.Image) -> Image.Image:
    """Lấp vùng mặt nạ bằng trung bình mờ có chuẩn hoá theo điểm còn tốt, từ mờ to tới mờ nhỏ (giữ chuyển màu sương)."""
    rgb = im.convert('RGB')
    good = ImageChops.invert(mask)
    out = rgb.copy()
    for radius in (40, 24, 14, 8, 4):
        black = Image.new('RGB', rgb.size, (0, 0, 0))
        num = Image.composite(rgb, black, good).filter(ImageFilter.GaussianBlur(radius))
        den = good.filter(ImageFilter.GaussianBlur(radius))
        n, dd = num.load(), den.load()
        est = Image.new('RGB', rgb.size)
        e = est.load()
        x0, y0, x1, y1 = ZONE[0] - 10, ZONE[1] - 10, ZONE[2] + 10, ZONE[3] + 10
        for y in range(y0, y1):
            for x in range(x0, x1):
                w = dd[x, y] / 255
                if w > 0.02:
                    e[x, y] = tuple(min(255, int(c / w)) for c in n[x, y])
        # chỉ nhận ước lượng ở chỗ đủ điểm tốt quanh (tầng mờ nhỏ ghi đè tầng to)
        ok = den.point(lambda v: 255 if v > 30 else 0)
        out = Image.composite(est, out, ImageChops.multiply(ok, mask))
    soft = mask.filter(ImageFilter.GaussianBlur(3))
    return Image.composite(out, rgb, soft)


def main() -> None:
    src, dst = sys.argv[1], sys.argv[2]
    im = Image.open(src).convert('RGB')
    # cỡ / vị trí nhãn cũ: vẽ thử chữ cũ, khớp đường chân chữ + tâm ngang mực
    _, _, ink_old, base_old = render(OLD, PX)
    print('mực cũ vẽ thử rộng', ink_old[2] - ink_old[0], '— đo trên tranh', OLD_INK_X[1] - OLD_INK_X[0])
    im = fill(im, old_mask(im)).convert('RGBA')
    lay, a, ink, base = render(NEW, PX)
    cx = (OLD_INK_X[0] + OLD_INK_X[1]) / 2
    x0 = round(cx - (ink[0] + ink[2]) / 2)
    y0 = round(OLD_BASE - base)
    im.alpha_composite(lay, (x0, y0))
    print('khung nhãn', (x0 + a[0], y0 + a[1], x0 + a[2], y0 + a[3]))
    im.convert('RGB').save(dst, 'WEBP', quality=88, method=6)


if __name__ == '__main__':
    main()
