# Bù nguyên âm pinyin Lora thiếu (L-51) → web/src/fonts-pinyin/ (file sinh, không sửa tay; chạy lại khi đổi bản @fontsource/lora).
#
# Vì sao: Lora (@fontsource) có ǎ ǔ nhưng KHÔNG có ǐ ǒ ǖ ǘ ǚ ǜ (Ǐ Ǒ Ǖ…), dù unicode-range của phần latin-ext nhận cả dải U+0100-02BA.
# Trình duyệt thấy Lora "nhận" chữ mà không có hình → tìm font sau (Georgia) → Georgia cũng thiếu → vẽ i + ˇ rời ("yi ˇ").
# Bù bằng mặt chữ font từ font Noto lúc chạy (FontFace weight 100-900) thì đè sai cả chữ Việt nghiêng ("lâ `n").
# Cách này: ghép đúng hình Lora — dựng glyph ghép (composite) từ chính các nét có trong Lora latin-ext (ı + dấu ˇ, o + ˇ,
# u + ¨ + dấu thanh), canh dấu bằng điểm neo GPOS mark-to-base / mark-to-mark của Lora → mỗi độ đậm / kiểu một file nhỏ,
# khai báo @font-face họ 'Lora' đúng độ đậm, unicode-range U+01CD-01DC, đặt SAU các @import của gói → được ưu tiên (CSS Fonts 4).
#
# Chạy: python web/scripts/lora-pinyin.py   (cần fontTools + brotli; chỉ chạy tay — kết quả đã commit, build không gọi)
import os
import sys

from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.ttLib.tables._g_l_y_f import Glyph, GlyphComponent

WEB = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def node_module(rel):
    d = WEB
    while True:
        p = os.path.join(d, 'node_modules', rel)
        if os.path.exists(p):
            return p
        if os.path.dirname(d) == d:
            sys.exit(f'lora-pinyin: không thấy node_modules/{rel}')
        d = os.path.dirname(d)


SRC = os.path.join(node_module('@fontsource/lora'), 'files')
OUT = os.path.join(WEB, 'src', 'fonts-pinyin')
# (độ đậm, kiểu) app dùng cho Lora: style.css (700, 500 nghiêng), ui/buoiGiang.css (600 thường + nghiêng)
FACES = [(500, 'italic'), (600, 'normal'), (600, 'italic'), (700, 'normal')]

# mã → (nét gốc, [dấu…]) — dấu sau chồng lên dấu trước (mark-to-mark)
GHEP = {
    0x01CD: ('A', ['uni030C.case']), 0x01CE: ('a', ['uni030C']),
    0x01CF: ('I', ['uni030C.case']), 0x01D0: ('dotlessi', ['uni030C']),
    0x01D1: ('O', ['uni030C.case']), 0x01D2: ('o', ['uni030C']),
    0x01D3: ('U', ['uni030C.case']), 0x01D4: ('u', ['uni030C']),
    0x01D5: ('U', ['uni0308.case', 'uni0304']), 0x01D6: ('u', ['uni0308', 'uni0304']),
    0x01D7: ('U', ['uni0308.case', 'acutecomb.case']), 0x01D8: ('u', ['uni0308', 'acutecomb']),
    0x01D9: ('U', ['uni0308.case', 'uni030C.case']), 0x01DA: ('u', ['uni0308', 'uni030C']),
    0x01DB: ('U', ['uni0308.case', 'gravecomb.case']), 0x01DC: ('u', ['uni0308', 'gravecomb']),
}


def mark_mark(font):
    """(dấu dưới, dấu trên) → (dx, dy) từ GPOS MarkMarkPos (6) — dấu thanh chồng lên ¨."""
    out = {}
    for lk in font['GPOS'].table.LookupList.Lookup:
        for st in lk.SubTable:
            if lk.LookupType == 9:
                st = st.ExtSubTable
            if getattr(st, 'LookupType', lk.LookupType) != 6:
                continue
            for mi, m in enumerate(st.Mark1Coverage.glyphs):
                rec = st.Mark1Array.MarkRecord[mi]
                for bi, b in enumerate(st.Mark2Coverage.glyphs):
                    a = st.Mark2Array.Mark2Record[bi].Mark2Anchor[rec.Class]
                    if a is not None:
                        out.setdefault((b, m), (a.XCoordinate - rec.MarkAnchor.XCoordinate, a.YCoordinate - rec.MarkAnchor.YCoordinate))
    return out


def composites(*fonts):
    """(nét gốc, dấu) → (dx, dy) đọc từ các chữ ghép sẵn của Lora (á = a + ´ ở (191, 0)…)."""
    out = {}
    for f in fonts:
        g = f['glyf']
        for n in f.getGlyphOrder():
            gl = g[n]
            if gl.isComposite() and len(gl.components) == 2 and (gl.components[0].x, gl.components[0].y) == (0, 0):
                b, m = gl.components
                out.setdefault((b.glyphName, m.glyphName), (m.x, m.y))
    return out


# dấu tham chiếu để suy điểm neo: vị trí dấu M trên nét X = vị trí M trên nét Y + (vị trí R trên X − vị trí R trên Y)
THAM_CHIEU = ['acutecomb', 'gravecomb', 'uni0308', 'uni0304', 'acutecomb.case', 'gravecomb.case', 'uni0308.case']


def suy(k, x, m):
    if (x, m) in k:
        return k[(x, m)]
    for r in THAM_CHIEU:
        if (x, r) not in k:
            continue
        for (y, mm), v in k.items():
            if mm == m and (y, r) in k:
                return (v[0] + k[(x, r)][0] - k[(y, r)][0], v[1] + k[(x, r)][1] - k[(y, r)][1])
    return None


def suy_mm(k, mm, d, m):
    """dấu m chồng lên dấu d khi GPOS không có cặp đó (ˇ trên ¨): lấy cặp (d, R) rồi dời theo khoảng m − R trên cùng một nét."""
    for r in THAM_CHIEU:
        if (d, r) not in mm:
            continue
        for (y, x), v in k.items():
            if x == m and (y, r) in k:
                return (mm[(d, r)][0] + v[0] - k[(y, r)][0], mm[(d, r)][1] + v[1] - k[(y, r)][1])
    return None


def build(weight, style):
    font = TTFont(os.path.join(SRC, f'lora-latin-ext-{weight}-{style}.woff2'))
    font.flavor = None
    k = composites(font, TTFont(os.path.join(SRC, f'lora-latin-{weight}-{style}.woff2')))
    mm = mark_mark(font)
    glyf, hmtx = font['glyf'], font['hmtx']
    cmap = {}
    for cp, (g, dau) in GHEP.items():
        name = f'pinyin{cp:04X}'
        comps = [GlyphComponent()]
        comps[0].glyphName, comps[0].x, comps[0].y, comps[0].flags = g, 0, 0, 0x4  # ROUND_XY_TO_GRID
        prev, px, py = g, 0, 0
        for i, m in enumerate(dau):
            off = suy(k, g, m) if i == 0 else mm.get((prev, m)) or suy_mm(k, mm, prev, m)
            if off is None:
                sys.exit(f'lora-pinyin: {weight}{style} thiếu điểm neo {prev} ← {m}')
            px, py = px + off[0], py + off[1]
            c = GlyphComponent()
            c.glyphName, c.x, c.y, c.flags = m, px, py, 0x4
            comps.append(c)
            prev = m
        gl = Glyph()
        gl.numberOfContours = -1
        gl.components = comps
        if name not in font.getGlyphOrder():
            font.setGlyphOrder(font.getGlyphOrder() + [name])
        glyf.glyphOrder = font.getGlyphOrder()
        glyf[name] = gl
        gl.recalcBounds(glyf)
        hmtx[name] = (hmtx[g][0], gl.xMin)
        cmap[cp] = name
    for t in font['cmap'].tables:
        if t.isUnicode():
            t.cmap.update(cmap)
    opt = subset.Options()
    opt.layout_features = []
    opt.hinting = False
    opt.name_IDs = [0, 1, 2, 3, 4, 5, 6, 13, 14]  # giữ bản quyền + giấy phép OFL
    opt.flavor = 'woff2'
    sub = subset.Subsetter(opt)
    sub.populate(unicodes=list(GHEP))
    sub.subset(font)
    out = os.path.join(OUT, f'lora-pinyin-{weight}-{style}.woff2')
    font.save(out)
    return os.path.basename(out), os.path.getsize(out)


os.makedirs(OUT, exist_ok=True)
css = ['/* Sinh bởi web/scripts/lora-pinyin.py — không sửa tay. Lora (SIL OFL 1.1, @fontsource/lora) + nguyên âm pinyin ghép từ nét Lora (L-51).',
       '   Nạp SAU các @import @fontsource/lora: cùng họ, cùng độ đậm, dải hẹp hơn → trình duyệt lấy mặt này cho ǎ…ǜ. */']
tong = 0
for w, s in FACES:
    f, n = build(w, s)
    tong += n
    css.append(f"@font-face{{font-family:'Lora';font-style:{s};font-weight:{w};font-display:swap;src:url(./{f}) format('woff2');unicode-range:U+01CD-01DC}}")
with open(os.path.join(OUT, 'lora-pinyin.css'), 'w', encoding='utf-8', newline='\n') as fh:
    fh.write('\n'.join(css) + '\n')
print(f'lora-pinyin: {len(FACES)} file, {tong / 1024:.1f} KB → src/fonts-pinyin/')
