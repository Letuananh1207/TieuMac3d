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


if __name__ == '__main__':
    main()
