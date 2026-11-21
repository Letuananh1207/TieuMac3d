"""Cắt trục gỗ, giấy, ô đất sét + hình của cuộn bảng chọn treo trái từ ảnh mẫu đã chốt (design/CHANGELOG.md 2026-11-21.40, V-181):
design/concept/goc-ngoi/toan-canh.png (ảnh Gemini người dùng chọn 2026-11-21, 2730 × 1536).

Ra:  design/icons/cuon-treo/{day-treo,truc-tren,truc-duoi}.png  (nguồn, nền trong suốt, cỡ gốc)
     web/src/ui/cuonTreo/{day-treo,truc-tren,truc-duoi}.webp    (bản dùng trong web — Vite đóng gói, không mạng)
     + `giay` (dải giấy trơn, lặp dọc làm nền giấy canvas), `o` (ô đất sét trống — hình trong ô xoá bằng nội suy màu nền ô),
       `hinh-sach`, `hinh-so`, `hinh-cuon` (hình trong 3 ô concept: sách mở · sổ từ · cuộn giấy) — V-192, lấy từ bản V-185

Chạy lại:  C:/ai3d/gemini/venv/Scripts/python.exe -I tool/cat_cuon_treo.py   (cần Pillow + numpy)

Tách nền theo màu: trục sơn son, đầu trục + dây treo gỗ nâu (đỏ > lục rõ, lục ≥ lam) giữ lại; trời, hoa đào hồng (lam > lục),
giấy kem (đỏ ≈ lục) bỏ. Giấy ở giữa là canvas (ui/cuonMucPaint.ts) dán nền `giay` + khung `o` + hình. Ba hộp cùng mốc x 40…376 (giấy
mẫu ở x 75…340). Toạ độ hộp theo điểm ảnh gốc.
"""
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

ROOT = Path(__file__).resolve().parents[1]
SRC = ROOT / 'design/concept/goc-ngoi/toan-canh.png'
OUT_PNG = ROOT / 'design/icons/cuon-treo'
OUT_WEB = ROOT / 'web/src/ui/cuonTreo'

# (trái, trên, phải, dưới) — dây + núm treo (ẩn khi màn thấp), trục trên, trục dưới
BOX = {'day-treo': (40, 50, 376, 132), 'truc-tren': (40, 128, 376, 182), 'truc-duoi': (40, 846, 376, 904)}


def cut(box: tuple[int, int, int, int]) -> Image.Image:
    im = Image.open(SRC).convert('RGB').crop(box)
    a = np.asarray(im).astype(int)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    keep = (r > g + 18) & (g >= b - 8) & (r > 70)
    alpha = Image.fromarray((keep * 255).astype('uint8')).filter(ImageFilter.MaxFilter(3)).filter(ImageFilter.MinFilter(3))
    alpha = alpha.filter(ImageFilter.GaussianBlur(0.6))
    out = im.convert('RGBA')
    out.putalpha(alpha)
    bb = out.getbbox()
    return out.crop((0, bb[1], out.width, bb[3]))  # giữ nguyên bề ngang hộp (cùng mốc x với giấy), cắt sát trên / dưới


def save(name: str, im: Image.Image) -> None:
    OUT_PNG.mkdir(parents=True, exist_ok=True)
    OUT_WEB.mkdir(parents=True, exist_ok=True)
    im.save(OUT_PNG / f'{name}.png')
    im.save(OUT_WEB / f'{name}.webp', 'WEBP', quality=88, method=6)
    print(name, im.size)


# giấy trơn ngay trên ô 1 (x trong mép giấy 75…340)
GIAY = (78, 186, 338, 202)
# ô 2 (sổ): hình xa mép nhất → khung trống sạch. Khung ngoài x 113…302; ô 2 y 418…606.
TILE = (112, 418, 304, 608)
TILES = {'hinh-sach': (112, 204, 304, 394), 'hinh-so': TILE, 'hinh-cuon': (112, 630, 304, 824)}
INNER = 30  # hình nằm trong ô cách mép hộp ≥ chừng này


def empty_tile(a: np.ndarray) -> Image.Image:
    """Ô đất sét trống: trong ô nội suy ngang giữa màu nền hai bên hình; ngoài khung bo góc trong suốt."""
    x0, y0, x1, y1 = TILE
    t = a[y0:y1, x0:x1].astype(float)
    h, w = t.shape[:2]
    lo, hi = INNER, w - INNER
    out = t.copy()
    for y in range(INNER, h - INNER):
        left, right = t[y, lo - 2], t[y, hi + 1]
        for x in range(lo, hi):
            k = (x - lo) / (hi - lo)
            out[y, x] = left * (1 - k) + right * k
    mask = Image.new('L', (w, h), 0)
    ImageDraw.Draw(mask).rounded_rectangle((1, 1, w - 2, h - 2), radius=30, fill=255)
    im = Image.fromarray(out.clip(0, 255).astype(np.uint8)).convert('RGBA')
    im.putalpha(mask.filter(ImageFilter.GaussianBlur(0.8)))
    return im


def icon(src: Image.Image, a: np.ndarray, box: tuple[int, int, int, int]) -> Image.Image:
    """Hình trong ô: loang từ mép hộp qua điểm gần màu nền ô → bỏ (nét viền nâu của hình là "tường")."""
    x0, y0, x1, y1 = box
    x0, y0, x1, y1 = x0 + INNER - 4, y0 + INNER - 4, x1 - INNER + 4, y1 - INNER + 4
    t = a[y0:y1, x0:x1]
    h, w = t.shape[:2]
    ring = np.concatenate([t[0], t[-1], t[:, 0], t[:, -1]])
    bg = np.median(ring, axis=0)
    near = np.abs(t - bg).sum(axis=2) < 34
    m = Image.fromarray(np.where(near, 255, 0).astype(np.uint8)).copy()
    for s in [(0, 0), (w - 1, 0), (0, h - 1), (w - 1, h - 1), (w // 2, 0), (w // 2, h - 1), (0, h // 2), (w - 1, h // 2)]:
        if m.getpixel(s) == 255:
            ImageDraw.floodfill(m, s, 128, thresh=0)
    outside = np.asarray(m) == 128
    alpha = Image.fromarray(np.where(outside, 0, 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(3)).filter(ImageFilter.GaussianBlur(0.7))
    im = src.crop((x0, y0, x1, y1)).convert('RGBA')
    im.putalpha(alpha)
    bb = im.getbbox()
    return im.crop(bb) if bb else im


def main() -> None:
    for name, box in BOX.items():
        save(name, cut(box))
    src = Image.open(SRC).convert('RGB')
    a = np.asarray(src).astype(np.int32)
    save('giay', src.crop(GIAY))
    save('o', empty_tile(a))
    for name, box in TILES.items():
        save(name, icon(src, a, box))


if __name__ == '__main__':
    main()
