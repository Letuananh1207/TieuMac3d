# Cắt ảnh LƯỚI nhiều hình minh hoạ (một ảnh Gemini chứa C × R hình) thành từng ảnh `<mã>-<n>.png` cho `chot` (V-20261121-157).
#
#   python cat_luoi.py <tên | phiếu> [--luoi 5x2] [--so 1] [--ep]
#   (hoặc: bash .claude/skills/ui-design/scripts/gemini-anh.sh cat <tên> …)
#
# Đọc C:/ai3d/gemini/ra/<tên>/luoi-<so>.png → tách nền (màu gần `nen`, mặc định #DDDDDD, loang từ mép) → các khối vật bằng
# thành phần liên thông; đường cắt hàng / cột = khoảng trống lớn nhất trên hình chiếu của các khối lớn (không chia đều cứng);
# mảnh nhỏ nhập vào ô chứa tâm của nó; chấm li ti / sao Gemini góc phải dưới bỏ đi. Sai số ô → báo lỗi, gợi ý tạo lại.
# Ra (cạnh file lưới): <mã>-<so>.png (vuông, đệm nền) theo thứ tự khối trong phiếu (hàng rồi cột), luoi-so.png (đánh số ô để
# duyệt), tao.json (để `chot` chạy thẳng). Sau đó: gemini-anh.sh chot <tên> <mã>=<so>,… (script in sẵn lệnh).
import argparse
import json
import re
import sys
import time
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
import gemini_anh as G  # noqa: E402

THU_PHIEU = G.REPO / 'docs' / 'phieu_thiet_ke'
K = 4  # lưới thu nhỏ khi gán nhãn thành phần


def phan_tich_luoi(chuoi):
    m = re.fullmatch(r'\s*(\d+)\s*[x×X*]\s*(\d+)\s*', chuoi or '')
    if not m or int(m.group(1)) < 1 or int(m.group(2)) < 1:
        raise G.Loi(f'luoi "{chuoi}" không hợp lệ — dạng <cột>x<hàng>, vd. 5x2')
    return int(m.group(1)), int(m.group(2))


def tim_phieu(ten, thu=None):
    """<tên> (trong `ten:` của phiếu) hoặc tên file phiếu / đường dẫn → phiếu đã đọc."""
    thu = Path(thu or THU_PHIEU)
    for p in (Path(ten), thu / ten, thu / f'{ten}.md'):
        if p.is_file():
            return G.doc_phieu(p)
    for p in sorted(thu.glob('*.md')):
        t = p.read_text(encoding='utf-8')
        if '```gemini-cau-hinh' in t and re.search(rf'^ten:\s*{re.escape(ten)}\s*(#.*)?$', t, re.M):
            return G.doc_phieu(p)
    raise G.Loi(f'không thấy phiếu có "ten: {ten}" trong {thu}')


def _nhan(mat):
    """Gán nhãn thành phần liên thông 4 hướng (numpy + ngăn xếp) → (nhãn, [diện tích], [(y0,x0,y1,x1)], [(cy,cx)])."""
    import numpy as np
    hh, ww = mat.shape
    nhan = np.zeros(mat.shape, dtype=np.int32)
    dt, khung, tam = [0], [None], [None]
    for y0 in range(hh):
        for x0 in np.nonzero(mat[y0] & (nhan[y0] == 0))[0]:
            if nhan[y0, x0]:
                continue
            so = len(dt)
            nhan[y0, x0] = so
            ngan = [(y0, x0)]
            n = sy = sx = 0
            a, b, c, d = y0, x0, y0, x0
            while ngan:
                y, x = ngan.pop()
                n += 1
                sy += y
                sx += x
                a, b, c, d = min(a, y), min(b, x), max(c, y), max(d, x)
                for yy, xx in ((y + 1, x), (y - 1, x), (y, x + 1), (y, x - 1)):
                    if 0 <= yy < hh and 0 <= xx < ww and mat[yy, xx] and not nhan[yy, xx]:
                        nhan[yy, xx] = so
                        ngan.append((yy, xx))
            dt.append(n)
            khung.append((a, b, c + 1, d + 1))
            tam.append((sy / n, sx / n))
    return nhan, dt, khung, tam


def _khoang_trong(co):
    """Dãy bool (có vật) → các khoảng trống nằm GIỮA vật: [(độ dài, đầu, cuối)]."""
    import numpy as np
    idx = np.nonzero(co)[0]
    if len(idx) == 0:
        return []
    ra = []
    for i, j in zip(idx[:-1], idx[1:]):
        if j - i > 1:
            ra.append((int(j - i - 1), int(i + 1), int(j)))
    return ra


def _chon_cat(co, n_cat, ten_truc, ep):
    """Chọn n_cat khoảng trống dài nhất làm đường cắt; kiểm vị trí gần lưới đều + không có khoảng trống khác gần bằng."""
    import numpy as np
    if n_cat == 0:
        return []
    kt = _khoang_trong(co)
    if len(kt) < n_cat:
        raise G.Loi(f'chỉ thấy {len(kt) + 1} {ten_truc} hình tách rời, cần {n_cat + 1} — Gemini vẽ dính / sai số ô. '
                    'Tạo lại ảnh lưới (chat mới, nhắc "generous gaps, nothing touching"), hoặc thử --luoi khác.')
    kt = sorted(kt, key=lambda t: -t[0])
    chon, du = kt[:n_cat], kt[n_cat:]
    if du and not ep and du[0][0] >= 0.75 * chon[-1][0]:
        raise G.Loi(f'{ten_truc}: khoảng trống thứ {n_cat + 1} ({du[0][0] * K}px) gần bằng khoảng cắt nhỏ nhất '
                    f'({chon[-1][0] * K}px) — có thể Gemini vẽ thừa {ten_truc} hoặc một hình rời nhiều mảnh. '
                    'Xem ảnh lưới; đúng thì chạy lại với --ep, sai thì tạo lại.')
    cat = sorted((a + b) / 2 for _, a, b in chon)
    idx = np.nonzero(co)[0]
    lo, hi = idx[0], idx[-1] + 1
    o = (hi - lo) / (n_cat + 1)
    for j, c in enumerate(cat, 1):
        if abs(c - (lo + j * o)) > 0.45 * o and not ep:
            raise G.Loi(f'{ten_truc}: đường cắt {j} lệch xa lưới đều ({c * K:.0f}px, mong ~{(lo + j * o) * K:.0f}px) — '
                        'ô to nhỏ rất khác nhau / thiếu hình. Xem ảnh lưới; đúng thì --ep, sai thì tạo lại.')
    return cat


def cat_luoi(anh, cot, hang, nen='#DDDDDD', sai=18, ep=False):
    """Ảnh lưới (PIL) → danh sách C×R (khung (x0,y0,x1,y1) trên ảnh gốc, ảnh ô vuông PIL), theo hàng rồi cột."""
    import numpy as np
    from PIL import Image
    im = anh.convert('RGB')
    a = np.asarray(im).astype(np.int16)
    h, w, _ = a.shape
    vien = np.concatenate([a[0], a[-1], a[:, 0], a[:, -1]])
    mau_nen = np.median(vien, axis=0)
    if np.abs(mau_nen - np.array(G._mau_hex(nen))).max() > 40:
        print(f'Chú ý: nền viền ảnh {tuple(int(x) for x in mau_nen)} khác xa {nen} — vẫn cắt theo màu viền.')
    gan = np.abs(a - mau_nen).max(axis=2) <= sai
    if (mau_nen.max() - mau_nen.min()) <= 12:
        gan &= (a.max(axis=2) - a.min(axis=2)) <= 16
    vat = ~G._loang_tu_mep(gan)
    hk, wk = h // K, w // K
    nho = vat[:hk * K, :wk * K].reshape(hk, K, wk, K).any(axis=(1, 3))
    nhan, dt, khung, tam = _nhan(nho)
    if len(dt) <= 1:
        raise G.Loi('ảnh lưới không có vật (toàn nền?)')
    lon = max(dt)
    so_tp = range(1, len(dt))
    bo = set()
    for i in so_tp:  # chấm li ti; sao Gemini (nhỏ, ở góc phải dưới)
        y0, x0, y1, x1 = khung[i]
        goc_pd = y0 >= 0.85 * hk and x0 >= 0.85 * wk
        if dt[i] < 0.003 * lon or (goc_pd and dt[i] < 0.03 * lon):
            bo.add(i)
    lon_ds = [i for i in so_tp if i not in bo and dt[i] >= 0.015 * lon]
    mat_lon = np.isin(nhan, lon_ds)

    cat_y = _chon_cat(mat_lon.any(axis=1), hang - 1, 'hàng', ep)
    bien_y = [0] + cat_y + [hk]
    cat_x = []
    for r in range(hang):
        dai = mat_lon[int(bien_y[r]):int(np.ceil(bien_y[r + 1]))]
        if not dai.any():
            raise G.Loi(f'hàng {r + 1} không có hình — tạo lại ảnh lưới.')
        cat_x.append([0] + _chon_cat(dai.any(axis=0), cot - 1, f'cột (hàng {r + 1})', ep) + [wk])

    o_cua = {}
    for i in so_tp:
        if i in bo:
            continue
        cy, cx = tam[i]
        r = min(hang - 1, sum(cy > c for c in cat_y))
        c = min(cot - 1, sum(cx > x for x in cat_x[r][1:-1]))
        o_cua.setdefault((r, c), []).append(i)

    nhan_lon = np.zeros((h, w), dtype=np.int32)
    nhan_lon[:hk * K, :wk * K] = np.repeat(np.repeat(nhan, K, axis=0), K, axis=1)
    nen_rgb = tuple(int(x) for x in mau_nen)
    ra = []
    for r in range(hang):
        for c in range(cot):
            ds = o_cua.get((r, c), [])
            if not any(i in lon_ds for i in ds):
                raise G.Loi(f'ô {r * cot + c + 1} (hàng {r + 1}, cột {c + 1}) trống — Gemini thiếu hình; tạo lại ảnh lưới.')
            y0 = min(khung[i][0] for i in ds) * K
            x0 = min(khung[i][1] for i in ds) * K
            y1 = min(h, max(khung[i][2] for i in ds) * K)
            x1 = min(w, max(khung[i][3] for i in ds) * K)
            vung = np.asarray(im.crop((x0, y0, x1, y1))).copy()
            la = nhan_lon[y0:y1, x0:x1]
            cua_minh = np.isin(la, ds)
            khac = (la > 0) & ~cua_minh
            vung[khac] = nen_rgb  # mảnh ô khác / chấm đã bỏ lọt vào khung chữ nhật
            canh = int(max(x1 - x0, y1 - y0) * 1.2) + 8
            o = Image.new('RGB', (canh, canh), nen_rgb)
            o.paste(Image.fromarray(vung), ((canh - (x1 - x0)) // 2, (canh - (y1 - y0)) // 2))
            ra.append(((x0, y0, x1, y1), o))
    return ra


def _phong(co):
    from PIL import ImageFont
    for ten in ('arial.ttf', 'DejaVuSans.ttf'):
        try:
            return ImageFont.truetype(ten, co)
        except OSError:
            pass
    try:
        return ImageFont.load_default(size=co)
    except TypeError:
        return ImageFont.load_default()


def anh_so(anh, o, ma):
    """Ảnh duyệt: lưới gốc + khung đỏ từng ô + số thứ tự và mã hình."""
    from PIL import ImageDraw
    im = anh.convert('RGB').copy()
    v = ImageDraw.Draw(im)
    co = max(14, im.width // 60)
    f = _phong(co)
    for k, ((x0, y0, x1, y1), _) in enumerate(o, 1):
        v.rectangle([x0, y0, x1 - 1, y1 - 1], outline=(220, 30, 30), width=max(2, im.width // 500))
        nhan = f'{k} {ma[k - 1]}'
        bx = v.textbbox((x0 + 4, y0 + 4), nhan, font=f)
        v.rectangle([bx[0] - 3, bx[1] - 2, bx[2] + 3, bx[3] + 2], fill=(255, 255, 255))
        v.text((x0 + 4, y0 + 4), nhan, fill=(200, 20, 20), font=f)
    return im


def lenh_cat(a):
    from PIL import Image
    phieu = tim_phieu(a.ten, a.thu_phieu)
    ten = phieu['ten']
    cot, hang = phan_tich_luoi(a.luoi or phieu['cau_hinh'].get('luoi', ''))
    ma = [g['ten'] for g in phieu['goc']]
    if len(ma) != cot * hang:
        raise G.Loi(f'phiếu có {len(ma)} khối hình, lưới {cot}x{hang} = {cot * hang} ô — sửa `luoi:` cho khớp.')
    d = G.thu_muc(ten)
    f = d / f'luoi-{a.so}.png'
    if not f.is_file():
        raise G.Loi(f'chưa có ảnh lưới {f} — lưu ảnh Gemini thành luoi-{a.so}.png trước.')
    with Image.open(f) as im:
        im = im.convert('RGB')
    o = cat_luoi(im, cot, hang, nen=phieu['cau_hinh'].get('nen', G.NEN_MAC_DINH), ep=a.ep)
    for k, ((x0, y0, x1, y1), anh_o) in enumerate(o):
        anh_o.save(d / f'{ma[k]}-{a.so}.png', optimize=True)
        print(f'ô {k + 1:>2} → {ma[k]}-{a.so}.png  (khung {x1 - x0}×{y1 - y0} tại {x0},{y0})')
    anh_so(im, o, ma).save(d / 'luoi-so.png', optimize=True)
    tt_f = d / 'tao.json'
    tt = json.loads(tt_f.read_text(encoding='utf-8')) if tt_f.is_file() else {'ten': ten, 'chon': {}, 'lich_su': []}
    tt.update({'phieu': phieu['phieu'], 'loai': phieu['loai'], 'cau_hinh': phieu['cau_hinh']})
    tt['goc'] = list(dict.fromkeys(tt.get('goc', []) + ma))
    tt.setdefault('lich_su', []).extend(
        {'anh': f'{m}-{a.so}.png', 'cau_lenh': f'(cắt từ luoi-{a.so}.png, ô {k + 1}/{cot}x{hang} — Gemini làm tay)',
         'luc': time.strftime('%Y-%m-%d %H:%M')} for k, m in enumerate(ma))
    G.ghi_trang_thai(tt)
    print(f'Ảnh duyệt: {d / "luoi-so.png"}')
    print(f'Chốt (sau khi duyệt): bash .claude/skills/ui-design/scripts/gemini-anh.sh chot {ten} '
          + ','.join(f'{m}={a.so}' for m in ma))
    return o


def main(argv=None):
    for s in (sys.stdout, sys.stderr):
        try:
            s.reconfigure(encoding='utf-8')
        except (AttributeError, ValueError):
            pass
    ap = argparse.ArgumentParser(prog='cat_luoi.py', description='Cắt ảnh lưới nhiều hình minh hoạ (V-157).')
    ap.add_argument('ten', help='tên lô (ten: trong phiếu) hoặc tên file phiếu')
    ap.add_argument('--luoi', help='<cột>x<hàng> (mặc định: luoi: trong phiếu)')
    ap.add_argument('--so', type=int, default=1, help='luoi-<so>.png → <mã>-<so>.png (mặc định 1)')
    ap.add_argument('--ep', action='store_true', help='bỏ kiểm "khoảng trống lạ / lệch lưới" (đã xem ảnh, đúng)')
    ap.add_argument('--thu-phieu', dest='thu_phieu', help=argparse.SUPPRESS)
    a = ap.parse_args(argv)
    try:
        lenh_cat(a)
    except G.Loi as e:
        print(f'LỖI: {e}', file=sys.stderr)
        return 2
    return 0


if __name__ == '__main__':
    sys.exit(main())
