"""
Cắt hoành phi (biển tên công trình, V-188) từ chính ảnh concept đã chốt — memory "dựng theo ảnh mẫu thì cắt từ ảnh mẫu":
bỏ hai dây treo (vá gờ mép bằng đoạn cạnh, phần trong viền bằng mép dưới lật dọc), nền → trong suốt, co 640 px.

    python tool/cat_hoanh_phi.py design/concept/bien-ten/a-hoanh-phi.png web/src/scene/kien_truc/hoanh-phi.webp

In tỉ lệ ô kem giữa (code đặt chữ ở đó — `HOANH_PHI_O` trong `web/src/scene/kien_truc/hoanh_phi.ts`).
"""
import sys
from PIL import Image, ImageDraw, ImageFilter
import numpy as np

src, out = sys.argv[1], sys.argv[2]
im = np.asarray(Image.open(src).convert('RGB')).astype(np.int32)
X0, X1, Y0, Y1 = 366, 1194, 270, 642
c = im[Y0:Y1, X0:X1].copy()
h, w, _ = c.shape
rb = c[..., 0] - c[..., 2]
col = rb[:, w // 2] > 52
top = int(np.argmax(col)); bot = h - 1 - int(np.argmax(col[::-1]))
print('top', top + Y0, 'bot', bot + Y0)
BEVEL = 16
orig = c.copy()
for xa, xb, shift in [(572, 614, 60), (946, 990, -60)]:
    a, b = xa - X0, xb - X0
    for y in range(0, top + 64):
        if y < top:
            src_row = orig[0, 4][None].repeat(b - a, 0)  # trên mép tấm: nền
        elif y < top + BEVEL:
            src_row = orig[y, a + shift:b + shift]  # gờ mép ngoài: chép ngang từ đoạn cạnh
        else:
            yy = top + bot - y
            src_row = orig[yy, a:b]  # trong viền: mép dưới lật dọc, chỉnh sáng theo hai cột cạnh dây
            ref = np.concatenate([orig[y, a - 10:a - 2], orig[y, b + 2:b + 10]])
            mir = np.concatenate([orig[yy, a - 10:a - 2], orig[yy, b + 2:b + 10]])
            src_row = np.clip(src_row * (ref.mean(0) / np.maximum(mir.mean(0), 1)), 0, 255)
        # hoà mép 6 px hai bên cho khỏi thấy đường nối
        k = np.ones(b - a)
        k[:6] = np.linspace(0, 1, 6); k[-6:] = np.linspace(1, 0, 6)
        c[y, a:b] = (orig[y, a:b] * (1 - k[:, None]) + src_row * k[:, None]).astype(np.int32)
rb = c[..., 0] - c[..., 2]
m = Image.fromarray(((rb > 52) * 255).astype(np.uint8), 'L')
m = m.filter(ImageFilter.MinFilter(3)).filter(ImageFilter.MaxFilter(3))
# lấp lỗ: tô nền ngoài từ góc, phần chưa tô = tấm
pad = Image.new('L', (w + 2, h + 2), 0)
pad.paste(m, (1, 1))
ImageDraw.floodfill(pad, (0, 0), 128)
solid = (np.asarray(pad)[1:-1, 1:-1] != 128)
a = Image.fromarray((solid * 255).astype(np.uint8), 'L').filter(ImageFilter.GaussianBlur(0.9))
alpha = np.clip((np.asarray(a).astype(float) / 255 - 0.2) / 0.6, 0, 1)
ys, xs = np.where(alpha > 0.01)
y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
print('bbox', x0 + X0, y0 + Y0, x1 + X0, y1 + Y0, 'size', x1 - x0, y1 - y0)
rgba = np.dstack([c, (alpha * 255).astype(np.int32)])[y0:y1, x0:x1].astype(np.uint8)
img = Image.fromarray(rgba, 'RGBA')
img = img.resize((640, round(640 * img.height / img.width)), Image.LANCZOS)
img.save(out, quality=90, method=6)
print('ra', out, img.size)
cc = c[y0:y1, x0:x1]
cream = lambda p: (p[..., 0] > 215) & (p[..., 2] > 150) & (p[..., 0] - p[..., 2] > 45)
xs2 = np.where(cream(cc[(y1 - y0) // 2]))[0]
ys2 = np.where(cream(cc[:, (x1 - x0) // 2]))[0]
print('cream x %.3f %.3f y %.3f %.3f' % (xs2.min() / (x1 - x0), xs2.max() / (x1 - x0), ys2.min() / (y1 - y0), ys2.max() / (y1 - y0)))
