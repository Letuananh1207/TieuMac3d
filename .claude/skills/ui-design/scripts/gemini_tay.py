# Soạn câu lệnh Gemini làm TAY (khi tự động bị chặn — người dùng 2026-11-20 chuyển sang làm thủ công).
import re
BS = '\\'
ROOT = r'C:\Users\admin\Desktop\Start_Up\TieuMac3d'
import sys
# Dùng: python gemini_tay.py <phiếu1> [<phiếu2> …]  (tên file trong docs/phieu_thiet_ke, bỏ .md)
# Ra: C:/ai3d/gemini/HUONG-DAN-GOP.md — mỗi lô một câu lệnh, đính kèm dạng "địa chỉ" "địa chỉ" (dán vào ô File name).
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
