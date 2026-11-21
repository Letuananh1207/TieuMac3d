# Test không mạng cho cat_luoi.py: ảnh lưới giả (hình tròn màu, lệch nhẹ không đều) → cắt đúng số ô, đúng thứ tự.
#   bash .claude/skills/ui-design/scripts/gemini-anh.sh test
import importlib
import json
import random
import sys
from pathlib import Path

import numpy as np
import pytest
from PIL import Image, ImageDraw

sys.path.insert(0, str(Path(__file__).parent))

MAU = [(200, 40, 40), (40, 160, 60), (40, 80, 200), (230, 180, 30), (150, 50, 170),
       (30, 170, 170), (240, 120, 30), (120, 80, 40), (230, 90, 150), (90, 110, 30)]


def _phieu(thu, ten='hinh-thu', n=10, luoi='5x2'):
    khoi = '\n'.join(f'```gemini o-{i}\nCircle {i}.\n```\n' for i in range(1, n + 1))
    p = thu / f'2026-11-21-{ten}.md'
    p.write_text(f'# thử\n\n```gemini-cau-hinh\nten: {ten}\nloai: hinh\nluoi: {luoi}   # cột x hàng\n```\n\n'
                 f'```gemini chung\nClay.\n```\n\n{khoi}', encoding='utf-8')
    return p


def _luoi_gia(f, cot=5, hang=2, rong=1600, cao=800, hat=7, sao=True, manh=True):
    """Hình tròn màu khác nhau trên nền #DDDDDD, tâm + bán kính lệch ngẫu nhiên; ô 1 thêm một mảnh rời nhỏ (tim bay)."""
    rnd = random.Random(hat)
    im = Image.new('RGB', (rong, cao), (221, 221, 221))
    v = ImageDraw.Draw(im)
    ow, oh = rong / cot, cao / hang
    for r in range(hang):
        for c in range(cot):
            k = r * cot + c
            cx = (c + 0.5) * ow + rnd.uniform(-0.08, 0.08) * ow
            cy = (r + 0.5) * oh + rnd.uniform(-0.08, 0.08) * oh
            bk = min(ow, oh) * rnd.uniform(0.25, 0.36)
            v.ellipse([cx - bk, cy - bk, cx + bk, cy + bk], fill=MAU[k % len(MAU)])
            if manh and k == 0:
                v.ellipse([cx + bk * 0.6, cy - bk * 1.35, cx + bk * 0.95, cy - bk * 1.05], fill=(250, 120, 160))
    if sao:  # sao Gemini góc phải dưới
        v.polygon([(rong - 40, cao - 50), (rong - 34, cao - 34), (rong - 18, cao - 30), (rong - 34, cao - 26),
                   (rong - 40, cao - 10), (rong - 46, cao - 26), (rong - 62, cao - 30), (rong - 46, cao - 34)],
                  fill=(250, 250, 250))
    f.parent.mkdir(parents=True, exist_ok=True)
    im.save(f)


@pytest.fixture
def cl(tmp_path, monkeypatch):
    monkeypatch.setenv('GEMINI_RA', str(tmp_path / 'ra'))
    import gemini_anh
    importlib.reload(gemini_anh)
    import cat_luoi
    return importlib.reload(cat_luoi)


def _mau_giua(f):
    with Image.open(f) as im:
        a = np.asarray(im.convert('RGB'))
    return tuple(int(x) for x in a[a.shape[0] // 2, a.shape[1] // 2])


def test_cat_dung_10_o_dung_thu_tu(cl, tmp_path, capsys):
    _phieu(tmp_path)
    d = tmp_path / 'ra' / 'hinh-thu'
    _luoi_gia(d / 'luoi-1.png')
    assert cl.main(['hinh-thu', '--thu-phieu', str(tmp_path)]) == 0
    for i in range(1, 11):
        f = d / f'o-{i}-1.png'
        with Image.open(f) as im:
            assert im.width == im.height
        assert np.abs(np.array(_mau_giua(f)) - MAU[i - 1]).max() <= 3, f'ô {i} sai thứ tự'
    assert (d / 'luoi-so.png').is_file()
    tt = json.loads((d / 'tao.json').read_text(encoding='utf-8'))
    assert tt['loai'] == 'hinh' and tt['goc'] == [f'o-{i}' for i in range(1, 11)]
    out = capsys.readouterr().out
    assert 'chot hinh-thu o-1=1,o-2=1' in out
    # mảnh rời (tim bay) nằm trong ô 1, sao Gemini bị bỏ khỏi ô 10
    with Image.open(d / 'o-1-1.png') as im:
        assert (np.abs(np.asarray(im.convert('RGB')).astype(int) - (250, 120, 160)).max(axis=2) <= 3).any()
    with Image.open(d / 'o-10-1.png') as im:
        assert not (np.asarray(im.convert('RGB')).min(axis=2) >= 245).any()


def test_chot_sau_khi_cat(cl, tmp_path):
    import gemini_anh
    _phieu(tmp_path)
    _luoi_gia(tmp_path / 'ra' / 'hinh-thu' / 'luoi-1.png')
    assert cl.main(['hinh-thu', '--thu-phieu', str(tmp_path)]) == 0
    repo = tmp_path / 'repo'
    assert gemini_anh.main(['chot', 'hinh-thu', 'o-3=1', '--repo', str(repo)]) == 0
    with Image.open(repo / 'design/icons/nguon/o-3.png') as im:
        assert im.size == (512, 512) and im.mode == 'RGBA' and np.asarray(im)[0, 0, 3] == 0


def test_luoi_2x2_va_nhieu_hat(cl, tmp_path):
    _phieu(tmp_path, n=4, luoi='2x2')
    d = tmp_path / 'ra' / 'hinh-thu'
    for hat in (1, 2, 3):
        _luoi_gia(d / 'luoi-1.png', cot=2, hang=2, rong=1000, cao=1000, hat=hat)
        assert cl.main(['hinh-thu', '--thu-phieu', str(tmp_path)]) == 0
        for i in range(1, 5):
            assert np.abs(np.array(_mau_giua(d / f'o-{i}-1.png')) - MAU[i - 1]).max() <= 3


def test_sai_so_o_bao_loi(cl, tmp_path, capsys):
    _phieu(tmp_path)
    d = tmp_path / 'ra' / 'hinh-thu'
    _luoi_gia(d / 'luoi-1.png', cot=4, hang=2)  # Gemini vẽ 4 cột thay vì 5
    assert cl.main(['hinh-thu', '--thu-phieu', str(tmp_path)]) == 2
    assert 'Tạo lại' in capsys.readouterr().err
    assert cl.main(['hinh-thu', '--thu-phieu', str(tmp_path), '--luoi', '3x3']) == 2
    assert '9 ô' in capsys.readouterr().err
