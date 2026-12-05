"""Cắt đồ hoạ 4 màn trò Cung Ngọc **v2** (thiết kế 2026-11-24.9, V-268) từ ảnh mẫu đã chốt:
design/screens/TroCungNgoc-{cau-ca,dua-ca-ve-hang,xau-chuoi-ngoc,mo-ngoc-trai}-v2-ngang.png (1688 × 781 = 2 × khung 844 × 390)
và tờ tư thế Tiểu Mặc design/concept/tro-cung-ngoc/<trò>/tu-the.png (1024 vuông, nền #E8E8E8, lưới 2 × 2: chờ · đúng · sai · làm).

Ra:  design/icons/tro-cung-ngoc/<tên>.png   (nguồn, nền trong suốt)
     web/src/ui/tro/<tên>.webp                (bản dùng trong web — Vite đóng gói, không mạng)
     web/src/ui/tro/viTriV2.json              (chỗ + cỡ từng hình trong khung 844 × 390 như ảnh mẫu v2)
     web/src/ui/tro/tuThe.json                (sprite Tiểu Mặc: điểm neo + đầu cần câu trong hình, khung 844 × 390)

Chạy lại:  C:/ai3d/gemini/venv/Scripts/python.exe -I tool/cat_tro_cung_ngoc_v2.py   (cần Pillow + numpy)
           thêm đối số `dn` = chỉ khối Dây ngọc (`design/concept/tro-day-ngoc/` → `dn-*.webp` + `dnHinh.json`).

Tên hình: cc- câu cá · dc- đưa cá · xn- xâu ngọc · mn- mò ngọc · tm-<trò>-<tư thế> Tiểu Mặc. Màn chọn màn giữ bộ hình cũ
(`tool/cat_tro_cung_ngoc.py`).
Tách vật khỏi nền ảnh mẫu: "đũa thần" loang từ mép hộp qua điểm ảnh **gần giống điểm bên cạnh** (theo được nền chuyển màu, dừng ở
nét viền). Nền mỗi màn: **tạm** — ảnh mẫu bỏ HUD, Tiểu Mặc, vật chơi động, **sao Gemini góc phải dưới**, vá màu xung quanh (kéo-đẩy);
chờ phiếu nền sạch v2. Hang + bảng (Đưa cá), án xà cừ + dây + nút (Xâu ngọc) là cảnh tĩnh — giữ trong nền.
Tờ tư thế: nền xám #E8E8E8 (mảnh lớn gần đúng màu) → trong suốt; quầng sáng (đèn lồng, lấp lánh) tách màu nền (color-to-alpha); dây câu
vẽ sẵn của tờ câu cá xoá (code vẽ dây từ đầu cần); sao Gemini xoá.
"""
import json
from pathlib import Path

import numpy as np
from PIL import Image, ImageFilter

ROOT = Path(__file__).resolve().parents[1]
SCR = ROOT / 'design/screens'
TU_THE = ROOT / 'design/concept/tro-cung-ngoc'
OUT_PNG = ROOT / 'design/icons/tro-cung-ngoc'
OUT_WEB = ROOT / 'web/src/ui/tro'

VI_TRI: dict = {}
TT: dict = {}


def load(name: str) -> np.ndarray:
    return np.asarray(Image.open(SCR / f'TroCungNgoc-{name}-v2-ngang.png').convert('RGB')).astype(np.int16)


def morph(mask: np.ndarray, r: int, op: str) -> np.ndarray:
    if r <= 0:
        return mask
    im = Image.fromarray((mask * 255).astype(np.uint8))
    f = ImageFilter.MinFilter if op == 'erode' else ImageFilter.MaxFilter
    return np.asarray(im.filter(f(2 * r + 1))) > 127


def soft(mask: np.ndarray, r: float = 0.8) -> np.ndarray:
    im = Image.fromarray((mask * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(r))
    a = np.asarray(im).astype(np.float32)
    return np.clip((a - 40) * 255 / 175, 0, 255).astype(np.uint8)


def lan(passable_edge_x: np.ndarray, passable_edge_y: np.ndarray, seed: np.ndarray, ok: np.ndarray | None = None) -> np.ndarray:
    """Loang từ [seed] qua cạnh cho phép (x: giữa (y, x)–(y, x+1); y: giữa (y, x)–(y+1, x)); [ok] = điểm được tới."""
    m = seed.copy()
    while True:
        n = m.copy()
        for _ in range(12):
            n[:, 1:] |= n[:, :-1] & passable_edge_x
            n[:, :-1] |= n[:, 1:] & passable_edge_x
            n[1:] |= n[:-1] & passable_edge_y
            n[:-1] |= n[1:] & passable_edge_y
            if ok is not None:
                n &= ok | seed
        if (n == m).all():
            return m
        m = n


def components(mask: np.ndarray) -> list:
    """Mảnh liền 4 hướng (lớn trước) — gán nhãn bằng loang lặp."""
    lab = np.zeros(mask.shape, np.int32)
    out = []
    ex = mask[:, 1:] & mask[:, :-1]
    ey = mask[1:] & mask[:-1]
    left = mask.copy()
    while left.any():
        ys, xs = np.nonzero(left)
        seed = np.zeros_like(mask)
        seed[ys[0], xs[0]] = True
        c = lan(ex, ey, seed)
        out.append(c)
        left &= ~c
        if len(out) > 400:
            break
    del lab
    return sorted(out, key=lambda m: -int(m.sum()))


def dua_than(a: np.ndarray, tol: int, bo=(), xa: int | None = None) -> np.ndarray:
    """Nền trong hộp [a]: loang từ mép qua điểm khác điểm bên cạnh < [tol] (mỗi kênh). [bo]: hộp (toạ độ trong a) coi là nền.
    [xa]: chỉ qua điểm khác màu trung vị mép hộp < [xa] (vật sáng nhoè vào nền — không loang lọt vào lòng vật)."""
    ex = np.abs(a[:, 1:] - a[:, :-1]).max(-1) < tol
    ey = np.abs(a[1:] - a[:-1]).max(-1) < tol
    if xa is not None:
        mep = np.concatenate([a[0], a[-1], a[:, 0], a[:, -1]])
        gan = np.abs(a - np.median(mep, 0)).max(-1) < xa
        ex &= gan[:, 1:] & gan[:, :-1]
        ey &= gan[1:] & gan[:-1]
    seed = np.zeros(a.shape[:2], bool)
    seed[0, :] = seed[-1, :] = seed[:, 0] = seed[:, -1] = True
    for x0, y0, x1, y1 in bo:
        seed[y0:y1, x0:x1] = True
    return lan(ex, ey, seed)


def cut(src: np.ndarray, box, *, tol=14, keep=0.1, grow=1, bo=(), nen: np.ndarray | None = None, xa: int | None = None) -> Image.Image:
    """Vật trong [box] của ảnh mẫu; đánh dấu chỗ vật vào [nen] (mặt nạ bỏ khỏi nền tạm)."""
    x0, y0, x1, y1 = box
    a = src[y0:y1, x0:x1]
    bg = dua_than(a, tol, [(bx0 - x0, by0 - y0, bx1 - x0, by1 - y0) for bx0, by0, bx1, by1 in bo], xa)
    obj = morph(morph(~bg, 1, 'erode'), 1, 'dilate')
    parts = components(obj)
    if not parts:
        raise SystemExit(f'hộp {box}: không thấy vật')
    big = parts[0].sum()
    obj = np.zeros_like(obj)
    for p in parts:
        if p.sum() >= keep * big:
            obj |= p
    if grow:
        obj = obj | (morph(obj, grow, 'dilate') & ~bg)
    if nen is not None:
        nen[y0:y1, x0:x1] |= morph(obj, 4, 'dilate')
    im = Image.fromarray(np.dstack([a.astype(np.uint8), soft(obj)]), 'RGBA')
    bb = im.getbbox()
    out = im.crop(bb)
    out.info['o'] = (x0 + bb[0], y0 + bb[1])
    return out


def chu_nhat(src: np.ndarray, box) -> Image.Image:
    x0, y0, x1, y1 = box
    a = src[y0:y1, x0:x1].astype(np.uint8)
    im = Image.fromarray(np.dstack([a, np.full(a.shape[:2], 255, np.uint8)]), 'RGBA')
    im.info['o'] = (x0, y0)
    return im


def tron(im: Image.Image) -> Image.Image:
    """Giữ phần trong hình tròn nội tiếp (ngọc cắt vuông)."""
    w, h = im.size
    yy, xx = np.mgrid[0:h * 4, 0:w * 4]
    r = min(w, h) * 2 - 4
    m = Image.fromarray((((xx - w * 2) ** 2 + (yy - h * 2) ** 2 <= r * r) * 255).astype(np.uint8)).resize((w, h), Image.LANCZOS)
    out = im.copy()
    out.putalpha(m)
    out.info['o'] = im.info.get('o', (0, 0))
    return out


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


def sao_gemini(src: np.ndarray, nen: np.ndarray, cx: int, cy: int, r: int = 42) -> None:
    """Đánh dấu sao Gemini (lấp lánh 4 cánh mờ, sáng hơn nền quanh) quanh (cx, cy)."""
    x0, y0, x1, y1 = cx - r, cy - r, cx + r, cy + r
    a = src[y0:y1, x0:x1].astype(np.float32)
    l = a @ np.array([0.299, 0.587, 0.114], np.float32)
    nen_l = np.asarray(Image.fromarray(l.astype(np.uint8)).filter(ImageFilter.MedianFilter(31))).astype(np.float32)
    m = (l - nen_l) > 6
    yy, xx = np.mgrid[y0:y1, x0:x1]
    m &= (np.abs(xx - cx) + np.abs(yy - cy)) < r  # trong hình thoi quanh tâm sao
    nen[y0:y1, x0:x1] |= morph(m, 3, 'dilate')


def save(name: str, im: Image.Image, *, q=82, k=1.0):
    """Lưu hình [name]; [k] = thu nhỏ trước khi lưu (chỗ / cỡ khung giữ như mẫu)."""
    OUT_PNG.mkdir(parents=True, exist_ok=True)
    ox, oy = im.info.get('o', (0, 0))
    w, h = im.size
    VI_TRI[name] = [ox / 2, oy / 2, w / 2, h / 2]
    if k != 1:
        im = im.resize((max(1, round(w * k)), max(1, round(h * k))), Image.LANCZOS)
    im.save(OUT_PNG / f'{name}.png')
    im.save(OUT_WEB / f'{name}.webp', 'WEBP', quality=q, method=6)
    print(f'{name:14s} {im.size[0]:4d} × {im.size[1]:<4d} {(OUT_WEB / f"{name}.webp").stat().st_size / 1024:6.1f} KB')


def save_nen(name: str, mau: str, src: np.ndarray, bo: np.ndarray, q=72) -> None:
    clean = SCR / f'TroCungNgoc-{mau}-v2-nen.png'
    if clean.exists():  # phiếu nền sạch v2 đã chốt
        bg = Image.open(clean).convert('RGB')
    else:
        bg = Image.fromarray(np.clip(push_pull(src.astype(np.float64), ~bo), 0, 255).astype(np.uint8), 'RGB')
    bg.save(OUT_PNG / f'{name}.png')
    bg.save(OUT_WEB / f'{name}.webp', 'WEBP', quality=q, method=6)
    print(f'{name:14s} {bg.size[0]} × {bg.size[1]} {(OUT_WEB / f"{name}.webp").stat().st_size / 1024:6.1f} KB')


# ---------------- tờ tư thế ----------------

XAM = np.array([232, 232, 232], np.float32)
TU_THE_TEN = ('cho', 'dung', 'sai', 'lam')


def tach_nen_xam(a: np.ndarray) -> np.ndarray:
    """RGBA từ ô tờ tư thế nền #E8E8E8: mảnh lớn gần đúng màu nền → trong suốt; quầng sáng nối với nền (điểm sáng, không phải
    nét) → tách màu nền ra alpha."""
    f = a.astype(np.float32)
    d = np.abs(f - XAM).max(-1)
    gan = d < 9
    nen = np.zeros(gan.shape, bool)
    for c in components(morph(gan, 1, 'erode')):
        if c.sum() < 1500:
            break
        nen |= c
    nen = morph(nen, 1, 'dilate') & (d < 12)
    luma = f @ np.array([0.299, 0.587, 0.114], np.float32)
    # quầng: loang từ nền qua điểm sáng (không qua nét viền sẫm), tối đa ~40 điểm
    sang = luma > 175
    ex = sang[:, 1:] & sang[:, :-1]
    ey = sang[1:] & sang[:-1]
    quang = nen.copy()
    for _ in range(40):
        n = quang.copy()
        n[:, 1:] |= quang[:, :-1] & ex
        n[:, :-1] |= quang[:, 1:] & ex
        n[1:] |= quang[:-1] & ey
        n[:-1] |= quang[1:] & ey
        quang = n
    # color-to-alpha so với nền xám
    hi = np.where(f > XAM, (f - XAM) / (255 - XAM), (XAM - f) / XAM)
    al = np.clip(hi.max(-1) * 1.15, 0, 1)
    alpha = np.ones(gan.shape, np.float32)
    vung = quang & ~nen
    alpha[vung] = al[vung]
    alpha[nen] = 0
    # màu thật dưới phần trong suốt
    rgb = f.copy()
    safe = np.maximum(alpha, 1e-3)[..., None]
    rgb = np.where(vung[..., None], np.clip((f - (1 - safe) * XAM) / safe, 0, 255), f)
    # viền mảnh vật: làm mềm 1 điểm
    vat = alpha > 0.5
    mem = soft(vat, 0.6).astype(np.float32) / 255
    alpha = np.where(vung, alpha, np.minimum(alpha, np.maximum(mem, alpha * vat)))
    return np.dstack([rgb.astype(np.uint8), (alpha * 255).astype(np.uint8)])


def xoa_xam(a: np.ndarray, box, ham=None) -> None:
    """Tô nền xám vào [box] của tờ (chỉ điểm thoả [ham] nếu có) — xoá sao Gemini / dây câu vẽ sẵn."""
    x0, y0, x1, y1 = box
    v = a[y0:y1, x0:x1]
    m = np.ones(v.shape[:2], bool) if ham is None else ham(v.astype(np.int16))
    v[m] = XAM.astype(np.uint8)


def sao_to(v):
    """Sao Gemini trên tờ: điểm gần trắng, ít màu (sáng hơn nền)."""
    return (v.min(-1) > 236) & (v.max(-1) - v.min(-1) < 10)


def to_tu_the(tro: str, ma: str, s: float, neo: str, can=None, xoa=(), xoa_day=()) -> None:
    """Cắt 4 tư thế từ tờ [tro]: [s] = điểm khung / điểm tờ (cỡ như nhân vật trong ảnh mẫu v2); [neo] 'chan' (giữa đáy) |
    'dau' (giữa tóc); [can] = đầu cần câu (toạ độ tờ) từng tư thế."""
    a = np.asarray(Image.open(TU_THE / tro / 'tu-the.png').convert('RGB')).copy()
    xoa_xam(a, (840, 840, 1000, 1000), sao_to)  # sao Gemini góc phải dưới
    for box in xoa:
        xoa_xam(a, box, sao_to)
    for box in xoa_day:  # dây câu + lưỡi câu vẽ sẵn (cả quầng sáng mảnh quanh dây) — vùng chỉ có dây
        xoa_xam(a, box)
    for i, ten in enumerate(TU_THE_TEN):
        cx, cy = (i % 2) * 512, (i // 2) * 512
        o = tach_nen_xam(a[cy:cy + 512, cx:cx + 512])
        # quầng sáng chạm mép ô (đèn lồng sát mép): mờ dần 16 điểm cuối — không thành vạch cắt thẳng
        ram = np.minimum(np.arange(512), np.arange(512)[::-1]).astype(np.float32)
        ram = np.clip(ram / 16, 0, 1)
        o[..., 3] = (o[..., 3] * np.minimum(ram[:, None], ram[None, :])).astype(np.uint8)
        im = Image.fromarray(o, 'RGBA')
        # chỉ giữ mảnh vật lớn + mảnh gần (lấp lánh, giọt mồ hôi), bỏ vụn
        al = o[..., 3] > 40
        parts = components(morph(al, 2, 'dilate'))
        giu = np.zeros_like(al)
        for p in parts:
            if p.sum() >= 120:
                giu |= p
        o[..., 3] = np.where(giu, o[..., 3], 0)
        im = Image.fromarray(o, 'RGBA')
        bb = im.getbbox()
        im = im.crop(bb)
        A = np.asarray(im)[..., 3] > 128
        ys, xs = np.nonzero(A)
        h = A.shape[0]
        if neo == 'chan':
            day = ys >= ys.max() - h * 0.06
            nx, ny = xs[day].mean(), ys.max()
        else:
            rgb = np.asarray(im)[..., :3].astype(np.int16)
            toc = A & (rgb.max(-1) < 70) & (np.arange(h)[:, None] < h * 0.5)
            ty, tx = np.nonzero(toc)
            nx, ny = tx.mean(), ty.mean()
        k = 1.5 * s  # lưu 1,5 × khung (= DPR tối đa của màn trò — rule 4)
        name = f'tm-{ma}-{ten}'
        w2, h2 = round(im.size[0] * k), round(im.size[1] * k)
        im2 = im.resize((w2, h2), Image.LANCZOS)
        im2.save(OUT_PNG / f'{name}.png')
        im2.save(OUT_WEB / f'{name}.webp', 'WEBP', quality=80, method=6)
        VI_TRI[name] = [0, 0, round(w2 / 1.5, 1), round(h2 / 1.5, 1)]  # cỡ khung; chỗ đặt do code (điểm neo tuThe.json)
        rec = {'neo': [round(nx * s, 1), round(ny * s, 1)]}
        if can:
            px, py = can[i]
            rec['can'] = [round((px - cx - bb[0]) * s, 1), round((py - cy - bb[1]) * s, 1)]
        TT[name] = rec
        print(f'{name:14s} {w2:4d} × {h2:<4d} {(OUT_WEB / f"{name}.webp").stat().st_size / 1024:6.1f} KB  {rec}')


# ---------------- khối dn: Dây ngọc thành câu (thiết kế 2026-12-05.1, V-325) ----------------
# Nguồn design/concept/tro-day-ngoc/{hat-ngoc,day-xoay,vo-so,long-nu}.png (tờ sprite nền trắng) → web/src/ui/tro/dn-*.webp, lưu ×2
# cỡ hiển thị (khung 844 × 390). Chỗ đặt do code (`tuVungTroDay.ts`) — `dnHinh.json`: `vi` = [0, 0, rộng, cao] (cỡ hiển thị, cho
# `VI_TRI`), `than` = hộp thân vật trong hình (đơn vị hiển thị) để code kéo giãn hạt / dây (3 lát: hai đầu giữ, giữa giãn) và đặt
# điểm neo (đầu Long Nữ, lòng vỏ sò, tâm xoáy).

DN_SRC = ROOT / 'design/concept/tro-day-ngoc'
DN_K = 2  # lưu ×2 cỡ hiển thị
DN: dict = {'vi': {}, 'than': {}}


def tach_trang(a: np.ndarray, tol: float = 10, buoc: int = 160, dac: np.ndarray | None = None) -> np.ndarray:
    """RGBA từ ô tờ sprite nền trắng: mảnh nền (gần màu mép) → trong suốt; quầng sáng / lụa mờ nối nền (điểm sáng, không qua nét
    viền sẫm) → tách màu nền ra alpha; còn lại đặc."""
    f = a.astype(np.float32)
    mep = np.concatenate([f[0], f[-1], f[:, 0], f[:, -1]])
    bg = np.median(mep, 0)
    d = np.abs(f - bg).max(-1)
    gan = d < tol
    ex = gan[:, 1:] & gan[:, :-1]
    ey = gan[1:] & gan[:-1]
    seed = np.zeros(gan.shape, bool)
    seed[0, :] = seed[-1, :] = seed[:, 0] = seed[:, -1] = True
    nen = lan(ex, ey, seed & gan)
    if dac is not None:  # [dac]: chắc chắn là vật (đặc)
        nen &= ~dac
    luma = f @ np.array([0.299, 0.587, 0.114], np.float32)
    sang = (luma > 170) & (d < 120)  # điểm sáng nhạt (quầng, lụa) — không qua viền vàng / nét sẫm
    ex = sang[:, 1:] & sang[:, :-1]
    ey = sang[1:] & sang[:-1]
    quang = nen.copy()
    for _ in range(buoc):
        n = quang.copy()
        n[:, 1:] |= quang[:, :-1] & ex
        n[:, :-1] |= quang[:, 1:] & ex
        n[1:] |= quang[:-1] & ey
        n[:-1] |= quang[1:] & ey
        if (n == quang).all():
            break
        quang = n
    al = np.clip(((bg - f) / np.maximum(bg, 1)).max(-1) * 1.1, 0, 1)
    al = np.where(al < 0.03, 0, al)
    alpha = np.ones(gan.shape, np.float32)
    vung = quang & ~nen
    if dac is not None:
        vung &= ~dac
    alpha[vung] = al[vung]
    alpha[nen] = 0
    safe = np.maximum(alpha, 1e-3)[..., None]
    rgb = np.where(vung[..., None], np.clip((f - (1 - safe) * bg) / safe, 0, 255), f)
    vat = alpha > 0.5
    mem = soft(vat, 0.6).astype(np.float32) / 255
    alpha = np.where(vung, alpha, np.minimum(alpha, np.maximum(mem, alpha * vat)))
    o = np.dstack([rgb.astype(np.uint8), (alpha * 255).astype(np.uint8)])
    # bỏ vụn nhỏ lẻ (nhiễu nền)
    al2 = o[..., 3] > 30
    giu = np.zeros_like(al2)
    for p in components(morph(al2, 3, 'dilate')):
        if p.sum() >= 400:
            giu |= p
    o[..., 3] = np.where(giu, o[..., 3], 0)
    return o


def dn_to(name: str) -> np.ndarray:
    a = np.asarray(Image.open(DN_SRC / f'{name}.png').convert('RGB')).copy()
    h, w = a.shape[:2]
    a[h - 140:, w - 140:] = a[h - 141, w - 141]  # sao Gemini góc phải dưới (nếu có): tô màu nền
    return a


def dn_bbox(o: np.ndarray, nguong: int = 8):
    ys, xs = np.nonzero(o[..., 3] > nguong)
    return xs.min(), ys.min(), xs.max() + 1, ys.max() + 1


def dn_luu(name: str, o: np.ndarray, s: float, than=None, q: int = 80) -> None:
    """Lưu RGBA [o] (điểm tờ) với [s] = điểm hiển thị / điểm tờ; [than] = hộp thân (điểm tờ, trong o)."""
    im = Image.fromarray(o, 'RGBA')
    w, h = im.size
    W, H = round(w * s * DN_K), round(h * s * DN_K)
    im2 = im.resize((W, H), Image.LANCZOS)
    OUT_PNG.mkdir(parents=True, exist_ok=True)
    im2.save(OUT_PNG / f'{name}.png')
    im2.save(OUT_WEB / f'{name}.webp', 'WEBP', quality=q, method=6)
    kx, ky = W / DN_K / w, H / DN_K / h
    DN['vi'][name] = [0, 0, round(W / DN_K, 2), round(H / DN_K, 2)]
    if than is not None:
        x0, y0, x1, y1 = than
        DN['than'][name] = [round(x0 * kx, 2), round(y0 * ky, 2), round((x1 - x0) * kx, 2), round((y1 - y0) * ky, 2)]
    print(f'{name:16s} {W:4d} × {H:<4d} {(OUT_WEB / f"{name}.webp").stat().st_size / 1024:6.1f} KB  {DN["than"].get(name)}')


def dn_cat(a: np.ndarray, box, buoc: int = 160, dac: np.ndarray | None = None) -> np.ndarray:
    x0, y0, x1, y1 = box
    return tach_trang(a[y0:y1, x0:x1], buoc=buoc, dac=dac)


def dn_gon(o: np.ndarray, pad: int = 4) -> np.ndarray:
    x0, y0, x1, y1 = dn_bbox(o)
    return o[max(0, y0 - pad):y1 + pad, max(0, x0 - pad):x1 + pad]


def khoi_dn() -> None:
    H_HAT = 44  # cao hạt trên màn (tuVungTroDay.ts H_HAT)
    # ---------- hạt ngọc ----------
    A = dn_to('hat-ngoc')
    # hạt ngắn (vuông bo) — thân = cả hình
    o = dn_gon(dn_cat(A, (120, 150, 680, 640)))
    th = dn_bbox(o, 128)
    s = H_HAT / (th[3] - th[1])
    dn_luu('dn-hat', o, s, th)
    # hạt dài (viên thuốc, ô 2 hàng 1) — code kéo giãn giữa theo số chữ; cùng cao thân với hạt ngắn
    o = dn_gon(dn_cat(A, (700, 150, 1300, 640)))
    th = dn_bbox(o, 128)
    dn_luu('dn-hat-dai', o, H_HAT / (th[3] - th[1]), th)
    # hạt khớp sáng (tròn + quầng): thân = hạt tròn (đặc), quầng ngoài
    o = dn_gon(dn_cat(A, (60, 700, 700, 1380)))
    th = dn_bbox(o, 235)
    dn_luu('dn-hat-sang', o, H_HAT / (th[3] - th[1]), th)
    # khe trống (vòng nét đứt đôi + lòng sáng mờ): thân = vòng ngoài
    o = dn_gon(dn_cat(A, (760, 760, 1300, 1320), buoc=2000))
    o[..., 3] = np.clip(o[..., 3].astype(np.float32) * 2.4, 0, 255).astype(np.uint8)  # nét vàng nhạt mờ trên nền xà cừ → đậm lên
    th = dn_bbox(o, 60)
    dn_luu('dn-khe', o, H_HAT / (th[3] - th[1]), th)
    # đá xám nứt + mảnh vụn: thân = hòn đá (mảnh lớn nhất)
    o = dn_gon(dn_cat(A, (1330, 780, 2000, 1320)))
    lon = components(o[..., 3] > 128)[0]
    ys, xs = np.nonzero(lon)
    th = (xs.min(), ys.min(), xs.max() + 1, ys.max() + 1)
    dn_luu('dn-da', o, H_HAT * 1.05 / (th[3] - th[1]), th)
    # bụi sao vàng + ngọc (khớp đúng): cỡ ~ 2 hạt
    o = dn_gon(dn_cat(A, (2000, 760, 2700, 1330)))
    th = dn_bbox(o)
    dn_luu('dn-sao', o, 84 / (th[2] - th[0]), th)

    # ---------- dây + xoáy ----------
    B = dn_to('day-xoay')
    o = dn_gon(dn_cat(B, (60, 400, 1360, 800)))
    al = o[..., 3] > 128
    h, w = al.shape
    cot = al.sum(0)
    # nút mây: cột dày (> 3 lần sợi); sợi: tâm theo cột
    soi = np.median(cot[cot > 0])
    day = cot > soi * 3
    xs = np.nonzero(day)[0]
    nut_l = xs[xs < w / 2]
    nut_r = xs[xs > w / 2]
    lx0, lx1 = nut_l.min(), nut_l.max() + 1
    rx0, rx1 = nut_r.min(), nut_r.max() + 1
    yy = np.arange(h)[:, None]
    tam = (al * yy).sum(0) / np.maximum(al.sum(0), 1)
    # duỗi thẳng: mỗi cột dời dọc cho tâm sợi về giữa (nút: theo tâm sợi ngay cạnh nút)
    mau = 24
    tl = tam[lx1 + 2:lx1 + 2 + mau].mean()
    tr = tam[rx0 - 2 - mau:rx0 - 2].mean()
    PAD = int(max(lx1 - lx0, rx1 - rx0) * 0.7) + 6
    capL = o[:, :lx1 + mau]
    capR = o[:, rx0 - mau:]
    giua_x = (lx1 + rx0) // 2
    mid = o[:, giua_x - 3:giua_x + 3]
    HH = h + 2 * PAD
    cy = HH // 2

    def dat(p: np.ndarray, t: float) -> np.ndarray:
        q = np.zeros((HH, p.shape[1], 4), np.uint8)
        dy = int(round(cy - t))
        y0, y1 = max(0, dy), min(HH, dy + h)
        q[y0:y1] = p[y0 - dy:y1 - dy]
        return q

    ghep = np.concatenate([dat(capL, tl), dat(mid, tam[giua_x - 3:giua_x + 3].mean()), dat(capR, tr)], 1)
    ghep = np.ascontiguousarray(ghep)
    ys = np.nonzero(ghep[..., 3].max(1) > 8)[0]
    ghep = ghep[ys.min() - 2:ys.max() + 3]
    cy2 = cy - (ys.min() - 2)
    day_soi = soi
    s = 3.2 / day_soi  # sợi dày ~3,2 điểm màn
    # than: x = tâm nút trái, w = tâm nút phải − tâm nút trái (khi dây ngắn nhất = ghép sẵn), y = tâm sợi; h = dày sợi.
    # Kèm: chỗ lát giữa (cột capL .. capL + 6) — code giãn lát này.
    nl = (lx0 + lx1) / 2
    nr = capL.shape[1] + 6 + (rx0 + rx1) / 2 - (rx0 - mau)
    dn_luu('dn-day', ghep, s, (nl, cy2 - day_soi / 2, nr, cy2 + day_soi / 2))
    DN['than']['dn-day-giua'] = [round(capL.shape[1] * s, 2), 0, round(6 * s, 2), 0]
    # xoáy: trong khung vuông viền mảnh — cắt lùi 14 điểm vào trong viền; tâm xoay = tâm khung
    for name, (fx0, fx1) in (('dn-xoay', (1421, 2265)), ('dn-xoay-nhanh', (2546, 3391))):
        o = dn_cat(B, (fx0 + 14, 176 + 14, fx1 - 14, 1024 - 14))
        sz = o.shape[1]
        dn_luu(name, o, 96 / (fx1 - fx0), (0, 0, sz, o.shape[0]))

    # ---------- vỏ sò (3 khung cùng hộp — đổi khung không giật) ----------
    C = dn_to('vo-so')
    hop = [(cx - 380, 150, cx + 380, 1130) for cx in (536, 1375, 2214)]
    khung = [dn_cat(C, hop[0])]
    lon = components(khung[0][..., 3] > 128)[0]
    # thân vỏ đặc ở mọi khung (khung nạp: quầng làm sáng viền — không để loang vào lòng vỏ)
    dac = morph(lon, 2, 'erode')
    khung += [dn_cat(C, b, dac=dac) for b in hop[1:]]
    ys, xs = np.nonzero(lon)
    than = (xs.min(), ys.min(), xs.max() + 1, ys.max() + 1)
    bb = [dn_bbox(o) for o in khung]
    x0, y0 = min(b[0] for b in bb), min(b[1] for b in bb)
    x1, y1 = max(b[2] for b in bb), max(b[3] for b in bb)
    s = 70 / (than[2] - than[0])
    for name, o in zip(('dn-vo', 'dn-vo-nap', 'dn-vo-ban'), khung):
        dn_luu(name, np.ascontiguousarray(o[y0:y1, x0:x1]), s, (than[0] - x0, than[1] - y0, than[2] - x0, than[3] - y0))

    # ---------- Long Nữ (4 khung, cùng chỗ đầu): giơ vỏ sò · vỗ tay khen · che miệng tiếc · chỉ lên ----------
    D = dn_to('long-nu')
    dau = [(504, 603), (1230, 584), (1956, 584), (2718, 590)]
    khung = [dn_cat(D, (hx - 372, hy - 470, hx + 372, min(D.shape[0], hy + 680))) for hx, hy in dau]
    hmin = min(o.shape[0] for o in khung)
    khung = [o[:hmin] for o in khung]
    bb = [dn_bbox(o) for o in khung]
    x0, y0 = min(b[0] for b in bb), min(b[1] for b in bb)
    x1, y1 = max(b[2] for b in bb), max(b[3] for b in bb)
    s = 0.187  # mặt ~46 điểm màn
    y1 = min(y1, 470 + round(76 / s))  # đầu ở y 322 — dưới đáy khung (390) không cần
    for name, o in zip(('dn-ln-vo', 'dn-ln-khen', 'dn-ln-tiec', 'dn-ln-chi'), khung):
        # than = điểm neo (tâm mặt) — hộp 0 cỡ
        dn_luu(name, np.ascontiguousarray(o[y0:y1, x0:x1]), s, (372 - x0, 470 - y0, 372 - x0, 470 - y0), q=72)

    (OUT_WEB / 'dnHinh.json').write_text(json.dumps(DN, indent=1) + chr(10), encoding='utf-8')


def main():
    import sys
    if sys.argv[1:] == ['dn']:  # chỉ khối dn (Dây ngọc) — không ghi lại hình các trò khác
        return khoi_dn()
    OUT_PNG.mkdir(parents=True, exist_ok=True)
    # ---------- Câu cá ----------
    CC = load('cau-ca')
    bo = np.zeros(CC.shape[:2], bool)
    save('cc-khung', cut(CC, (650, 0, 1040, 125), nen=bo))
    save('cc-diem', cut(CC, (1478, 15, 1580, 115), nen=bo))
    save('cc-dong', cut(CC, (1578, 18, 1670, 110), nen=bo))
    save('cc-mang', cut(CC, (30, 20, 88, 102), tol=18, nen=bo))
    cut(CC, (86, 20, 140, 102), tol=18, nen=bo)
    save('cc-mang-tat', cut(CC, (140, 20, 198, 102), tol=10, nen=bo))
    save('cc-ca-1', cut(CC, (200, 345, 410, 470), nen=bo))
    save('cc-ca-2', cut(CC, (485, 485, 690, 605), nen=bo))
    save('cc-ca-3', cut(CC, (1272, 578, 1478, 695), nen=bo, xa=50))
    for box in ((805, 350, 1010, 465), (935, 552, 1140, 668)):
        cut(CC, box, nen=bo)
    save('cc-phao', cut(CC, (500, 215, 536, 255), tol=18, nen=bo))
    cut(CC, (185, 50, 450, 295), tol=12, nen=bo)  # Tiểu Mặc + thuyền thúng (sprite tư thế)
    bo[60:395, 440:575] |= morph(np.abs(CC[60:395, 440:575] - np.asarray(Image.fromarray(CC[60:395, 440:575].astype(np.uint8)).filter(ImageFilter.MedianFilter(9))).astype(np.int16)).max(-1) > 14, 2, 'dilate')  # dây câu, lưỡi câu, gợn phao
    sao_gemini(CC, bo, 1548, 640)
    save_nen('cc-nen', 'cau-ca', CC, bo)
    to_tu_the('cau-ca', 'cc', 0.3077, 'chan', can=[(497, 137), (918, 82), (491, 713), (918, 530)],
              xoa_day=[(458, 185, 525, 440), (455, 740, 520, 900), (928, 540, 995, 770)])

    # ---------- Đưa cá về hang ----------
    DC = load('dua-ca-ve-hang')
    bo = np.zeros(DC.shape[:2], bool)
    save('dc-khung', cut(DC, (615, 0, 1072, 240), nen=bo, xa=60, bo=[(690, 0, 1000, 36)]))
    save('dc-diem', cut(DC, (1368, 28, 1566, 158), nen=bo, xa=60))
    save('dc-dong', cut(DC, (1576, 40, 1656, 120), nen=bo))
    save('dc-mang', cut(DC, (32, 30, 110, 145), nen=bo))
    cut(DC, (105, 30, 183, 145), nen=bo)
    save('dc-mang-tat', cut(DC, (180, 28, 258, 122), tol=10, nen=bo))
    save('dc-bong', cut(DC, (682, 310, 838, 402), nen=bo))
    save('dc-ca', cut(DC, (672, 395, 772, 480), nen=bo))
    cut(DC, (455, 228, 705, 475), tol=12, nen=bo)  # Tiểu Mặc + đèn lồng (sprite tư thế)
    bo[300:470, 600:690] = True  # quầng đèn lồng
    sao_gemini(DC, bo, 1547, 645)
    save_nen('dc-nen', 'dua-ca-ve-hang', DC, bo)
    to_tu_the('dua-ca-ve-hang', 'dc', 0.297, 'dau')

    # ---------- Xâu chuỗi ngọc ----------
    XN = load('xau-chuoi-ngoc')
    bo = np.zeros(XN.shape[:2], bool)
    save('xn-khung', cut(XN, (575, 20, 1115, 232), nen=bo))
    save('xn-diem', cut(XN, (1436, 20, 1554, 140), nen=bo))
    save('xn-dong', cut(XN, (1566, 24, 1668, 126), nen=bo))
    save('xn-mang', cut(XN, (32, 30, 132, 135), tol=8, keep=0.3, nen=bo))
    cut(XN, (127, 30, 225, 135), nen=bo), cut(XN, (220, 30, 318, 135), nen=bo)
    save('xn-ngoc', tron(chu_nhat(XN, (474, 422, 570, 518))), q=86)
    bo[412:514, 462:584] = True
    save('xn-nhan', cut(XN, (452, 505, 594, 562), nen=bo))
    for i in range(1, 5):
        x = 462 + 160 * i
        bo[416:520, x + 6:x + 116] = True
        cut(XN, (x - 10, 505, x + 132, 562), nen=bo)
    cut(XN, (240, 410, 420, 750), tol=12, nen=bo)  # Tiểu Mặc (sprite tư thế)
    sao_gemini(XN, bo, 1554, 645)
    save_nen('xn-nen', 'xau-chuoi-ngoc', XN, bo)
    to_tu_the('xau-chuoi-ngoc', 'xn', 0.372, 'chan')

    # ---------- Mò ngọc trai ----------
    MN = load('mo-ngoc-trai')
    bo = np.zeros(MN.shape[:2], bool)
    save('mn-khung', cut(MN, (625, 25, 1062, 250), nen=bo))
    save('mn-diem', cut(MN, (1432, 36, 1540, 145), nen=bo))
    save('mn-dong', cut(MN, (1552, 36, 1656, 142), nen=bo))
    save('mn-loa', cut(MN, (1552, 155, 1656, 260), nen=bo))
    save('mn-mang', cut(MN, (38, 42, 132, 136), nen=bo))
    cut(MN, (132, 42, 228, 136), nen=bo)
    save('mn-mang-tat', cut(MN, (228, 42, 322, 136), nen=bo))
    trai = cut(MN, (335, 345, 545, 575), tol=12, nen=bo)
    # bỏ ngọc khỏi vỏ (code vẽ ngọc riêng — bay xuống chuỗi): vá màu lòng vỏ xung quanh
    o = trai.info['o']
    t = np.asarray(trai).astype(np.float64)
    yy, xx = np.mgrid[0:t.shape[0], 0:t.shape[1]]
    ncx, ncy, nr = 430 - o[0], 493 - o[1], 27
    dia = (xx - ncx) ** 2 + (yy - ncy) ** 2 <= nr ** 2
    sang = (t[..., :3] @ np.array([0.299, 0.587, 0.114])) > 175  # chỉ lấy màu lòng vỏ sáng quanh ngọc (không lấy nét viền sẫm)
    t[..., :3] = np.where(dia[..., None], push_pull(t[..., :3], ~dia & (t[..., 3] > 200) & sang), t[..., :3])
    trai = Image.fromarray(t.astype(np.uint8), 'RGBA')
    trai.info['o'] = o
    save('mn-trai', trai)
    save('mn-ngoc', tron(chu_nhat(MN, (430 - 25, 493 - 25, 430 + 25, 493 + 25))), q=86)
    for box in ((760, 295, 960, 525), (1190, 345, 1400, 575)):
        cut(MN, box, tol=12, nen=bo)
    cut(MN, (140, 410, 300, 700), tol=12, nen=bo)  # Tiểu Mặc (sprite tư thế)
    sao_gemini(MN, bo, 1554, 630)
    save_nen('mn-nen', 'mo-ngoc-trai', MN, bo)
    to_tu_the('mo-ngoc-trai', 'mn', 0.321, 'chan')

    (OUT_WEB / 'viTriV2.json').write_text(json.dumps(VI_TRI, indent=1) + chr(10), encoding='utf-8')
    (OUT_WEB / 'tuThe.json').write_text(json.dumps(TT, indent=1) + chr(10), encoding='utf-8')
    khoi_dn()


# ---------------- V-325: 3 trò Long Cung (thiết kế 2026-12-04.1) — khối cg · cv · lt ----------------
# Tờ sprite nền trắng design/concept/tro-{cau-chu,cua-ve-vo,lan-tu-va}/ → web/src/ui/tro/<cg|cv|lt>-*.webp (cỡ hiển thị × 2,
# nền × 1–2) + web/src/ui/tro/viTriLongCung.json ({viTri: tên → [0, 0, rộng, cao] khung; diem: tên → {điểm neo: [x, y] trong hình}}).
# Không ghi PNG vào design/ (phiên code không sửa design/). Cần scipy: C:/ai3d/tts/venv/Scripts/python.exe -I tool/cat_tro_cung_ngoc_v2.py --long-cung
# (chỉ chạy 3 khối này; không cờ = cả bộ v2 rồi 3 khối này).
# Tách nền trắng: nét đậm + lòng kín trong nét (lấp lỗ — trừ lỗ trắng tinh như khe giữa chân) = đặc; phần còn lại color-to-alpha so
# với trắng (quầng, lấp lánh, nhoè giữ mờ). Sao Gemini góc phải dưới: tờ trắng tô trắng góc, nền vá màu (kéo-đẩy).

CONCEPT = ROOT / 'design/concept'
LC: dict = {'viTri': {}, 'diem': {}}


def lc_nap(thu: str, ten: str) -> np.ndarray:
    return np.asarray(Image.open(CONCEPT / thu / f'{ten}.png').convert('RGB')).copy()


def lc_xoa_sao(a: np.ndarray, w: float = 0.06, h: float = 0.1) -> None:
    """Tờ nền trắng: tô trắng góc phải dưới (sao Gemini)."""
    H, W = a.shape[:2]
    a[int(H * (1 - h)):, int(W * (1 - w)):] = 255


def lc_tach_trang(a: np.ndarray, T: int = 215, gain: float = 1.3, nguong: int = 10, day_dac: bool = False) -> np.ndarray:
    """RGBA float (0…255, alpha 0…1) từ tờ nền trắng. [day_dac]: dải cát đáy — từ mép cát (nửa dưới) xuống đáy là đặc (vân nắng
    trắng trên cát không thành lỗ)."""
    from scipy import ndimage
    f = a.astype(np.float32)
    mn = f.min(-1)
    dam = mn < T
    if day_dac:
        H = a.shape[0]
        mo = ndimage.gaussian_filter(mn[H // 2:], 6) < 236
        dau = np.where(mo.any(0), mo.argmax(0), H // 2)
        dau = ndimage.median_filter(dau, size=201, mode='wrap')
        dam |= np.arange(H)[:, None] >= (H // 2 + dau)[None, :] + 12
    lo = ndimage.binary_fill_holes(dam) & ~dam
    lab, n = ndimage.label(lo)
    if n:
        # lỗ trắng tinh (khe giữa tay và thân, giữa chân) giữ trong suốt; lỗ kem / kính / giấy → đặc
        trang = ndimage.median(mn, lab, np.arange(1, n + 1)) >= 246
        lo &= ~np.concatenate([[False], trang])[lab]
    dac = dam | lo
    al = np.clip((255 - mn - nguong) / (255 - nguong) * gain, 0, 1)
    alpha = np.where(dac, 1.0, al)
    s = np.maximum(alpha, 1e-3)[..., None]
    rgb = np.where(dac[..., None], f, np.clip((f - (1 - s) * 255) / s, 0, 255))
    return np.dstack([rgb, alpha])


def lc_chia(occ: np.ndarray, n: int) -> list:
    """Chia trục có vật [occ] thành [n] đoạn tại giữa n − 1 khe trống rộng nhất."""
    idx = np.nonzero(occ)[0]
    lo, hi = idx.min(), idx.max() + 1
    khe = []
    i = lo
    while i < hi:
        if not occ[i]:
            j = i
            while j < hi and not occ[j]:
                j += 1
            khe.append((j - i, (i + j) // 2))
            i = j
        else:
            i += 1
    cat = sorted(c for _, c in sorted(khe, reverse=True)[:n - 1])
    if len(cat) != n - 1:
        raise SystemExit(f'không chia được {n} đoạn')
    moc = [lo, *cat, hi]
    return [(moc[k], moc[k + 1]) for k in range(n)]


def lc_o(r: np.ndarray, cot: int, hang: int = 1) -> list:
    """Ô (x0, y0, x1, y1) theo hàng rồi cột, chia theo khe trống."""
    vat = r[..., 3] > 0.08
    out = []
    for y0, y1 in lc_chia(vat.any(1), hang):
        for x0, x1 in lc_chia(vat[y0:y1].any(0), cot):
            out.append((x0, y0, x1, y1))
    return out


def lc_khung(r: np.ndarray, box) -> tuple:
    """Hộp sát vật (alpha > 0,05) trong ô [box] — toạ độ tờ."""
    x0, y0, x1, y1 = box
    ys, xs = np.nonzero(r[y0:y1, x0:x1, 3] > 0.05)
    return x0 + xs.min(), y0 + ys.min(), x0 + xs.max() + 1, y0 + ys.max() + 1


def lc_day(r: np.ndarray, b) -> tuple:
    """Giữa đáy (chân / đá) — trung bình x của 6 % hàng dưới cùng."""
    x0, y0, x1, y1 = b
    A = r[y0:y1, x0:x1, 3] > 0.5
    ys, xs = np.nonzero(A)
    d = ys >= ys.max() - (y1 - y0) * 0.06
    return x0 + xs[d].mean(), y0 + ys.max()


def lc_than(r: np.ndarray, b, mon: int = 25) -> tuple:
    """Tâm thân: trọng tâm phần đặc sau khi mòn [mon] điểm (bỏ giáo, râu, xúc tu mảnh)."""
    from scipy import ndimage
    x0, y0, x1, y1 = b
    A = ndimage.binary_erosion(r[y0:y1, x0:x1, 3] > 0.9, iterations=mon)
    if not A.any():
        A = r[y0:y1, x0:x1, 3] > 0.9
    ys, xs = np.nonzero(A)
    return x0 + xs.mean(), y0 + ys.mean()


def lc_toc(r: np.ndarray, b) -> tuple:
    """Tóc Tiểu Mặc: trọng tâm điểm rất sẫm ở nửa trên."""
    x0, y0, x1, y1 = b
    v = r[y0:y1, x0:x1]
    h = y1 - y0
    toc = (v[..., 3] > 0.9) & (v[..., :3].max(-1) < 100) & (np.arange(h)[:, None] < h * 0.5)
    ys, xs = np.nonzero(toc)
    return x0 + xs.mean(), y0 + ys.mean()


def lc_kem(r: np.ndarray, b) -> tuple | None:
    """Hộp vùng kem lớn nhất (biển / ô trên thân) trong [b] — toạ độ tờ."""
    from scipy import ndimage
    x0, y0, x1, y1 = b
    v = r[y0:y1, x0:x1]
    c = v[..., :3]
    kem = (v[..., 3] > 0.95) & (c[..., 0] > 232) & (c[..., 1] > 218) & (c[..., 2] > 185) & (c[..., 0] - c[..., 2] < 50)
    lab, n = ndimage.label(kem)
    if not n:
        return None
    k = 1 + int(np.argmax(ndimage.sum(kem, lab, np.arange(1, n + 1))))
    ys, xs = np.nonzero(lab == k)
    return x0 + xs.min(), y0 + ys.min(), x0 + xs.max() + 1, y0 + ys.max() + 1


def lc_luu(ten: str, r: np.ndarray, b, s: float, *, diem: dict | None = None, k2: float = 2.0, q: int = 80) -> None:
    """Lưu hình [ten] = hộp [b] của tờ [r]; [s] = điểm khung / điểm tờ; lưu [k2] × cỡ khung. [diem]: điểm tờ → toạ độ khung trong hình."""
    x0, y0, x1, y1 = b
    v = r[y0:y1, x0:x1]
    im = Image.fromarray(np.dstack([np.clip(v[..., :3], 0, 255), np.clip(v[..., 3:] * 255, 0, 255)]).astype(np.uint8), 'RGBA')
    W, H = max(1, round((x1 - x0) * s * k2)), max(1, round((y1 - y0) * s * k2))
    im = im.resize((W, H), Image.LANCZOS)
    im.save(OUT_WEB / f'{ten}.webp', 'WEBP', quality=q, method=6)
    LC['viTri'][ten] = [0, 0, round(W / k2, 1), round(H / k2, 1)]
    if diem:
        LC['diem'][ten] = {k: [round((px - x0) * W / (x1 - x0) / k2, 1), round((py - y0) * H / (y1 - y0) / k2, 1)] for k, (px, py) in diem.items()}
    print(f'{ten:16s} {W:4d} × {H:<4d} {(OUT_WEB / f"{ten}.webp").stat().st_size / 1024:6.1f} KB  {LC["diem"].get(ten, "")}')


def lc_noi_mep(a: np.ndarray, B: int) -> np.ndarray:
    """Nền cuộn ngang: hoà [B] cột cuối vào đầu → lặp liền mép (bề rộng W − B)."""
    W = a.shape[1]
    f = a.astype(np.float32)
    out = f[:, :W - B].copy()
    t = np.linspace(0, 1, B, dtype=np.float32)[None, :, None]
    out[:, :B] = f[:, W - B:] * (1 - t) + f[:, :B] * t
    return out


def lc_vet_mep(a: np.ndarray) -> float:
    """Độ lệch hai mép (trung bình |cột cuối − cột đầu|)."""
    return float(np.abs(a[:, -1].astype(np.float32) - a[:, 0].astype(np.float32)).mean())


def lc_sao(a: np.ndarray, cx: int, cy: int, r: int, chi_sang: bool = False) -> np.ndarray:
    """Mặt nạ sao Gemini (4 cánh, sáng mờ) tâm (cx, cy): hình thoi bán kính [r]; [chi_sang] = chỉ điểm sáng hơn vành quanh (giữ sỏi
    sẫm nằm dưới sao)."""
    H, W = a.shape[:2]
    yy, xx = np.mgrid[0:H, 0:W]
    d = np.abs(xx - cx) + np.abs(yy - cy)
    m = d < r
    if chi_sang:
        l = a.astype(np.float32) @ np.array([0.299, 0.587, 0.114], np.float32)
        nen = np.median(l[(d >= r) & (d < r * 1.4)])
        m &= l > nen + 4
    return morph(m, 3, 'dilate')


def lc_va(a: np.ndarray, mask: np.ndarray) -> np.ndarray:
    return np.clip(push_pull(a.astype(np.float64), ~mask), 0, 255).astype(np.uint8)


def khoi_cg() -> None:
    """Câu chữ ghép từ: Quy Thừa Tướng 4 tư thế, ô ghép 3 kiểu, cá cắn câu 3 khung + vòng nước."""
    a = lc_nap('tro-cau-chu', 'quy-thua-tuong')
    lc_xoa_sao(a)
    r = lc_tach_trang(a)
    for ten, o in zip(('cho', 'dung', 'sai', 'chi'), lc_o(r, 4)):
        b = lc_khung(r, o)
        lc_luu(f'cg-quy-{ten}', r, b, 0.108, diem={'day': lc_day(r, b)})
    a = lc_nap('tro-cau-chu', 'o-ghep')
    lc_xoa_sao(a)
    r = lc_tach_trang(a)
    for ten, o in zip(('cg-o', 'cg-o-ke', 'cg-o-xong'), lc_o(r, 3)):
        b = lc_khung(r, o)
        lc_luu(ten, r, b, 0.0463, q=84)
    a = lc_nap('tro-cau-chu', 'ca-can')
    lc_xoa_sao(a)
    g = a.astype(np.int16)
    # vạch chia ô xám (cột xám ít màu cao > 35 % tờ) + dây câu trên lưỡi (code vẽ dây tới mắt lưỡi) + lưỡi trơ ở khung tuột
    xam = (g.max(-1) - g.min(-1) < 16) & (g.min(-1) < 215)
    for x in np.nonzero(xam.sum(0) > a.shape[0] * 0.35)[0]:
        a[:, max(0, x - 8):x + 9] = 255
    for x0, y0, x1, y1 in ((712, 240, 745, 598), (1098, 250, 1142, 348), (1975, 250, 2060, 465)):
        a[y0:y1, x0:x1] = 255
    r = lc_tach_trang(a)
    luoi = {'cg-ca-can': (728, 600), 'cg-ca-keo': (1130, 352)}
    for ten, o in zip(('cg-ca-can', 'cg-ca-keo', 'cg-ca-roi', 'cg-tom'), lc_o(r, 4)):
        b = lc_khung(r, o)
        d = {}
        k = lc_kem(r, b) if ten != 'cg-tom' else None
        if k:
            d['o'] = ((k[0] + k[2]) / 2, (k[1] + k[3]) / 2)
        if ten in luoi:
            d['luoi'] = luoi[ten]
        lc_luu(ten, r, b, 0.155, diem=d or None)


def khoi_cv() -> None:
    """Cua về vỏ: nền bãi cát (đá giữa tách ra làm bệ Cua Tướng), cua con 8 khung (bỏ biển — code vẽ bảng chữ), vỏ 3 × 2, Cua Tướng 4."""
    a = lc_nap('tro-cua-ve-vo', 'nen')
    H, W = a.shape[:2]
    s = 844 / W
    src = a.astype(np.int16)
    bo = np.zeros((H, W), bool)
    # đá xám phẳng giữa đáy: mảng sẫm (đá + nét viền, max kênh < 200) lấp lỗ, mảng lớn nhất → hình riêng (bệ Cua Tướng), vá cát chỗ cũ
    from scipy import ndimage
    x0, y0, x1, y1 = 1590, 1235, 2080, 1408
    dam = ndimage.binary_fill_holes(a[y0:y1, x0:x1].max(-1) < 200)
    lab, n = ndimage.label(dam)
    da = lab == 1 + int(np.argmax(ndimage.sum(dam, lab, np.arange(1, n + 1))))
    da = ndimage.binary_opening(da, iterations=2)
    al = np.asarray(Image.fromarray((da * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.2))).astype(np.float32) / 255
    r = np.dstack([a[y0:y1, x0:x1].astype(np.float32), al])
    lc_luu('cv-da', r, lc_khung(r, (0, 0, x1 - x0, y1 - y0)), s, q=82)
    bo[y0:y1, x0:x1] |= morph(da, 6, 'dilate')
    bo |= lc_sao(a, 2925, 1280, 56)
    nen = Image.fromarray(lc_va(a, bo), 'RGB').resize((1688, 781), Image.LANCZOS)
    nen.save(OUT_WEB / 'cv-nen.webp', 'WEBP', quality=72, method=6)
    print(f'cv-nen           1688 × 781  {(OUT_WEB / "cv-nen.webp").stat().st_size / 1024:6.1f} KB')

    a = lc_nap('tro-cua-ve-vo', 'cua')
    lc_xoa_sao(a, 0.04, 0.06)
    r = lc_tach_trang(a)
    for ten, o in zip(('dung', 'go', 'trai', 'phai', 'di-1', 'di-2', 'gian', 'vui'), lc_o(r, 4, 2)):
        b = lc_khung(r, o)
        k = lc_kem(r, b)  # biển kem trống → bỏ (code vẽ bảng chữ theo bề rộng chữ, đặt ở đầu que)
        que = None
        if k:
            r[max(0, k[1] - 16):k[3] + 16, max(0, k[0] - 16):k[2] + 16, 3] = 0
            que = ((k[0] + k[2]) / 2, k[3] + 10)
        b = lc_khung(r, o)
        d = {'day': lc_day(r, b)}
        if que:
            d['que'] = que
        lc_luu(f'cv-cua-{ten}', r, b, 0.17, diem=d)

    a = lc_nap('tro-cua-ve-vo', 'vo')
    lc_xoa_sao(a)
    r = lc_tach_trang(a)
    for i, o in enumerate(lc_o(r, 3, 2)):
        b = lc_khung(r, o)
        ten = f'cv-vo-{i % 3 + 1}' + ('-cua' if i >= 3 else '')
        lc_luu(ten, r, b, 0.082, diem={'tam': lc_than(r, b, 10)})

    a = lc_nap('tro-cua-ve-vo', 'cua-tuong')
    lc_xoa_sao(a)
    r = lc_tach_trang(a)
    for ten, o in zip(('cho', 'dung', 'sai', 'trong'), lc_o(r, 4)):
        b = lc_khung(r, o)
        lc_luu(f'cv-tuong-{ten}', r, b, 0.139, diem={'day': lc_day(r, b)})


def khoi_lt() -> None:
    """Lặn theo tiếng tù và: 3 lớp nền cuộn (nối mép), bong bóng 4, sứa 3 (nửa trên tờ), Tôm Binh 4, Tiểu Mặc lặn 4."""
    # nền xa: nước + tia nắng + rạn (đục), cao = khung
    a = lc_nap('tro-lan-tu-va', 'nen-xa')
    H, W = a.shape[:2]
    a = lc_va(a, lc_sao(a, 4018, 912, 60))
    print(f'lt-xa  mép lệch {lc_vet_mep(a):.1f}', end=' → ')
    f = lc_noi_mep(a, W // 16)
    print(f'{lc_vet_mep(np.concatenate([f[:, -1:], f[:, :1]], 1)):.1f}')
    s = 390 / H
    im = Image.fromarray(np.clip(f, 0, 255).astype(np.uint8), 'RGB')
    im = im.resize((round(im.size[0] * s * 1.25), round(390 * 1.25)), Image.LANCZOS)
    im.save(OUT_WEB / 'lt-xa-nen.webp', 'WEBP', quality=74, method=6)
    LC['viTri']['lt-xa-nen'] = [0, 0, round(im.size[0] / 1.25, 1), 390]
    print(f'lt-xa-nen        {im.size[0]} × {im.size[1]} {(OUT_WEB / "lt-xa-nen.webp").stat().st_size / 1024:6.1f} KB')
    # nền giữa (rong, san hô) + gần (cát, bọt): nền trắng → trong suốt; cao hiển thị [cao] (đáy ảnh = đáy khung)
    for ten, cao, k2, q in (('giua', 240, 1.5, 78), ('gan', 44 / 423 * 1024, 2.0, 78)):
        a = lc_nap('tro-lan-tu-va', f'nen-{ten}')
        H, W = a.shape[:2]
        if ten == 'gan':
            a = lc_va(a, lc_sao(a, 4015, 910, 64, chi_sang=True))
        else:
            lc_xoa_sao(a, 0.03, 0.1)
        print(f'lt-{ten} mép lệch {lc_vet_mep(a):.1f}')
        a = np.clip(lc_noi_mep(a, W // 16), 0, 255).astype(np.uint8)
        r = lc_tach_trang(a, day_dac=ten == 'gan')
        ys = np.nonzero((r[..., 3] > 0.05).any(1))[0]
        top = max(0, ys.min() - 4)
        s = cao / H
        lc_luu(f'lt-{ten}-nen', r, (0, top, a.shape[1], H), s, k2=k2, q=q)

    a = lc_nap('tro-lan-tu-va', 'bong-bong')
    lc_xoa_sao(a)
    r = lc_tach_trang(a)
    from scipy import ndimage
    for ten, o in zip(('lt-bong', 'lt-bong-vang', 'lt-bong-no', 'lt-bong-xam'), lc_o(r, 4)):
        b = lc_khung(r, o)
        # tâm = hộp mảng đặc lớn nhất (vòng bong bóng), không tính quầng / mảnh vỡ
        x0, y0, x1, y1 = b
        lab, n = ndimage.label(r[y0:y1, x0:x1, 3] > 0.9)
        k = 1 + int(np.argmax(ndimage.sum(lab > 0, lab, np.arange(1, n + 1))))
        ys, xs = np.nonzero(lab == k)
        lc_luu(ten, r, b, 0.109, diem={'tam': (x0 + (xs.min() + xs.max() + 1) / 2, y0 + (ys.min() + ys.max() + 1) / 2)})

    a = lc_nap('tro-lan-tu-va', 'sua')[:1030]  # dưới là dải cát mờ + bóng người — chỉ nửa trên
    r = lc_tach_trang(a)
    for ten, o in zip(('lt-sua', 'lt-sua-co', 'lt-sua-dien'), lc_o(r, 3)):
        b = lc_khung(r, o)
        lc_luu(ten, r, b, 0.124, diem={'tam': lc_than(r, b, 30)})

    a = lc_nap('tro-lan-tu-va', 'tom-binh')
    lc_xoa_sao(a)
    r = lc_tach_trang(a)
    for ten, o in zip(('boi', 'thoi', 'dung', 'sai'), lc_o(r, 4)):
        b = lc_khung(r, o)
        lc_luu(f'lt-tom-{ten}', r, b, 0.13, diem={'tam': lc_than(r, b, 30)})

    a = lc_nap('tro-lan-tu-va', 'tieu-mac-lan')
    lc_xoa_sao(a)
    r = lc_tach_trang(a)
    for ten, o in zip(('boi', 'luot', 'vui', 'choang'), lc_o(r, 4)):
        b = lc_khung(r, o)
        lc_luu(f'lt-tm-{ten}', r, b, 0.115, diem={'toc': lc_toc(r, b)})


def long_cung() -> None:
    OUT_WEB.mkdir(parents=True, exist_ok=True)
    khoi_cg()
    khoi_cv()
    khoi_lt()
    (OUT_WEB / 'viTriLongCung.json').write_text(json.dumps(LC, indent=1, ensure_ascii=False) + chr(10), encoding='utf-8')


if __name__ == '__main__':
    import sys
    sys.stdout.reconfigure(encoding="utf-8")
    if '--long-cung' not in sys.argv:
        main()
    long_cung()
