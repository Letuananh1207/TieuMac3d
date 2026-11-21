"""Cắt hai trục gỗ của cuộn bảng chọn treo trái từ ảnh mẫu đã chốt (design/CHANGELOG.md 2026-11-21.40, V-181):
design/concept/goc-ngoi/toan-canh.png (ảnh Gemini người dùng chọn 2026-11-21, 2730 × 1536).

Ra:  design/icons/cuon-treo/{day-treo,truc-tren,truc-duoi}.png  (nguồn, nền trong suốt, cỡ gốc)
     web/src/ui/cuonTreo/{day-treo,truc-tren,truc-duoi}.webp    (bản dùng trong web — Vite đóng gói, không mạng)

Chạy lại:  C:/ai3d/gemini/venv/Scripts/python.exe -I tool/cat_cuon_treo.py   (cần Pillow + numpy)

Tách nền theo màu: trục sơn son, đầu trục + dây treo gỗ nâu (đỏ > lục rõ, lục ≥ lam) giữ lại; trời, hoa đào hồng (lam > lục),
giấy kem (đỏ ≈ lục) bỏ. Giấy ở giữa do code vẽ (ui/cuonMucPaint.ts) — chỉ cắt trục + dây. Ba hộp cùng mốc x 40…376 (giấy
mẫu ở x 75…340). Toạ độ hộp theo điểm ảnh gốc.
"""
from pathlib import Path

import numpy as np
from PIL import Image, ImageFilter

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


def main() -> None:
    OUT_PNG.mkdir(parents=True, exist_ok=True)
    OUT_WEB.mkdir(parents=True, exist_ok=True)
    for name, box in BOX.items():
        im = cut(box)
        im.save(OUT_PNG / f'{name}.png')
        im.save(OUT_WEB / f'{name}.webp', 'WEBP', quality=88, method=6)
        print(name, im.size)


if __name__ == '__main__':
    main()
