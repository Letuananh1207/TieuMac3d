# Soạn câu lệnh Gemini làm TAY (khi tự động bị chặn — người dùng 2026-11-20 chuyển sang làm thủ công).
import re
BS = '\\'
ROOT = r'C:\Users\admin\Desktop\Start_Up\TieuMac3d'
import sys
# Dùng: python gemini_tay.py <phiếu1> [<phiếu2> …]  (tên file trong docs/phieu_thiet_ke, bỏ .md)
# Ra: C:/ai3d/gemini/HUONG-DAN-GOP.md — mỗi lô một câu lệnh, đính kèm dạng "địa chỉ" "địa chỉ" (dán vào ô File name).
# Phiếu có `luoi: 5x2` trong cấu hình → MỘT ảnh lưới (luoi-1.png) → cat_luoi.py cắt ra <mã>-1.png (V-157).
phieu = []
for f in sys.argv[1:]:
    t = open(ROOT + r'\docs\phieu_thiet_ke' + BS + f + '.md', encoding='utf-8').read()
    m = re.search(r'ten:\s*([\w-]+)', t)
    phieu.append((f, m.group(1) if m else f, f))
out = ['# Tạo ảnh Gemini — mỗi lô MỘT câu lệnh (2026-11-20)', '',
       '1. Mở **một chat mới** cho mỗi lô ở gemini.google.com.',
       '2. **Đính kèm** mọi ảnh ở dòng "Đính kèm" của lô.',
       '3. Dán nguyên câu lệnh trong khung → gửi. Gemini sẽ vẽ lần lượt từng ảnh (Ảnh 1, Ảnh 2, …).',
       '4. Nếu Gemini chỉ vẽ một phần: gõ tiếp `Continue with the next image` (hoặc `Now image 3`) trong **cùng chat**.',
       '5. Tải từng ảnh về, đặt **đúng tên file** theo bảng của lô, vào thư mục của lô. Xong báo Claude.', '']
def ti_le(C, R):
    """Tỉ lệ ảnh hợp lưới (Gemini nhận 1:1, 4:3, 3:2, 16:9, 2:1… — ghi kèm tỉ lệ dự phòng)."""
    r = C / R
    doc = r < 1
    r = 1 / r if doc else r
    if r >= 1.9:
        t = ('2:1 wide landscape (if 2:1 is not possible, 16:9)' if not doc
             else '1:2 tall portrait (if 1:2 is not possible, 9:16)')
    elif r >= 1.6:
        t = '16:9 landscape' if not doc else '9:16 portrait'
    elif r >= 1.4:
        t = '3:2 landscape' if not doc else '2:3 portrait'
    elif r >= 1.15:
        t = '4:3 landscape' if not doc else '3:4 portrait'
    else:
        t = '1:1 square'
    return t


for f, ten, title in phieu:
    s = open(ROOT + r'\docs\phieu_thiet_ke' + BS + f + '.md', encoding='utf-8').read()
    blocks = re.findall(r'```gemini(-cau-hinh)? ?([^\n]*)\n(.*?)```', s, re.S)
    cfg = {}; chung = ''; goc = []
    for kind, name, body in blocks:
        if kind:
            for l in body.splitlines():
                if ':' in l:
                    k, v = l.split(':', 1); cfg[k.strip()] = v.split('#')[0].strip()
        elif name.strip() == 'chung':
            chung = body.strip()
        else:
            goc.append((name.strip(), body.strip()))
    atts = []
    def add(a):
        for x in [y.strip() for y in a.split(',') if y.strip()]:
            x = x.replace('/', BS); x = x if x.startswith('C:') else ROOT + BS + x
            if x not in atts: atts.append(x)
    add(cfg.get('tham-chieu', ''))
    items = []
    for g, body in goc:
        lines = body.splitlines()
        while lines and re.match(r'^(tham-chieu|mau):', lines[0]):
            k, v = lines[0].split(':', 1)
            if k == 'tham-chieu': add(v)
            lines.pop(0)
        items.append((g, '\n'.join(lines).strip()))
    n = len(items)
    luoi = cfg.get('luoi', '')
    if luoi:  # chế độ LƯỚI (V-157): một ảnh chứa C × R hình → cat_luoi.py cắt ra <mã>-1.png
        m = re.fullmatch(r'(\d+)\s*[x×X]\s*(\d+)', luoi)
        if not m or int(m.group(1)) * int(m.group(2)) != n:
            sys.exit(f'{f}: luoi "{luoi}" không khớp {n} khối hình (cần <cột>x<hàng>, cột × hàng = {n})')
        C, R = int(m.group(1)), int(m.group(2))
        nen = cfg.get('nen', '#DDDDDD')
        prompt = [f'Please generate ONE single image (not several images): a sheet of {n} small illustrations laid out as a '
                  f'strict grid of {C} columns × {R} rows of equal square-ish cells, each cell one separate illustration, '
                  f'centred in its cell, all drawn at the same size, with generous plain {nen} background gaps between '
                  'cells (no lines, no borders, no frames, no numbers, no labels, no text). Nothing may touch or overlap '
                  f'a neighbouring cell. Image aspect ratio: {ti_le(C, R)}. Order left-to-right, then top-to-bottom: '
                  f'cell 1 is top-left, cell {C} is top-right' + (f', cell {C + 1} starts row 2' if R > 1 else '')
                  + '. Do not ask questions.', '',
                  'STYLE FOR EVERY CELL (below, "the frame" / "the picture" means ONE cell; "square 1:1" applies to '
                  'each cell, not to the whole sheet):', chung, '']
        for i, (g, b) in enumerate(items, 1):
            prompt += [f'Cell {i}: {b}', '']
        prompt += [f'Exactly {n} illustrations: {R} row(s) of exactly {C}. No text, no letters, no numerals, no watermark '
                   'anywhere in the image.']
        out += ['## ' + title + f' — LƯỚI {C}x{R}', '', 'Thư mục lưu: `C:' + BS + 'ai3d' + BS + 'gemini' + BS + 'ra' + BS
                + ten + BS + '`', '', 'Đính kèm (dán cả dòng vào ô File name):', '', '```text',
                ' '.join('"' + a + '"' for a in atts), '```', '', '| Ảnh Gemini | Lưu thành |', '|---|---|',
                '| Image 1 (cả lưới) | `luoi-1.png` (tạo lại → `luoi-2.png`…) |', '',
                f'Rồi cắt: `C:/ai3d/gemini/venv/Scripts/python.exe .claude/skills/ui-design/scripts/cat_luoi.py {ten}` '
                '(`--so 2` cho `luoi-2.png`) → Read `luoi-so.png` (ô số mấy = mã nào) → lệnh `chot` script in sẵn.', '',
                'Thứ tự ô: ' + ', '.join(f'{i} = `{g}`' for i, (g, b) in enumerate(items, 1)), '',
                '```text', '\n'.join(prompt), '```', '']
        continue
    prompt = [f'Please generate {n} SEPARATE images, one after another, numbered "Image 1" to "Image {n}". '
              'All of them show the SAME design described below (keep every image consistent with the first one). '
              'Generate each image as its own picture — do not combine them into a grid or collage. Do not ask questions.', '',
              'SHARED DESCRIPTION:', chung, '']
    for i, (g, b) in enumerate(items, 1):
        prompt += [f'Image {i}: {b}', '']
    prompt += ['No text, no letters, no watermark in any image.']
    out += ['## ' + title, '', 'Thư mục lưu: `C:' + BS + 'ai3d' + BS + 'gemini' + BS + 'ra' + BS + ten + BS + '`', '',
            'Đính kèm (dán cả dòng vào ô File name):', '', '```text', ' '.join('"' + a + '"' for a in atts), '```', '',
            '| Ảnh Gemini | Lưu thành |', '|---|---|']
    for i, (g, b) in enumerate(items, 1):
        out.append(f'| Image {i} | `{g}-1.png` |')
    out += ['', '```text', '\n'.join(prompt), '```', '']
open(r'C:\ai3d\gemini\HUONG-DAN-GOP.md', 'w', encoding='utf-8').write('\n'.join(out))
print('ok')
