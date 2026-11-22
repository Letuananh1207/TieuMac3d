# -*- coding: utf-8 -*-
"""Chấm tự động âm CosyVoice vừa sinh (thư mục tạm) so với bản đang dùng, chép bản đạt vào `design/am/tu-vung/`.

Gọi qua `am-tu.sh --nguon cosyvoice` (Python Kokoro `C:/ai3d/tts/venv`: sherpa-onnx, librosa). Hai phép chấm mỗi file:
  1. Máy nghe (Paraformer-zh offline, như `am_nghe.py`; từ đặt sau câu dẫn "请跟我读："): `dung` đúng chữ · `dong-am` đúng âm
     + thanh · `sai-thanh` · `khac`. Đạt khi `dung` / `dong-am`.
  2. Chỉ âm từ: đường cao độ (F0, pyin) âm tiết cuối không vút lên như câu hỏi — âm tiết cuối thanh 1 / 4 / nhẹ mà cuối
     cao hơn đáy của chính nó > `--vut` bán cung (mặc định 4) là trượt. Thanh 2 / 3 cuối được lên (bản chất thanh).
File mới đạt cả hai → chép đè vào `--dich`; trượt → giữ bản cũ (Kokoro). Ghi `<dich>/bao-cao.tsv` (cột nguồn + điểm)
và `<tam>/cham.tsv` (điểm cả hai bản).
"""
import argparse
import os
import re
import shutil
import sys

import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from am_nghe import DAN, bo_r, doc_mp3, py3  # noqa: E402
from am_tu import doc_bao_cao, ghi_bao_cao  # noqa: E402

SR = 16000
DAT = ('dung', 'dong-am')


def f0_vut(y: np.ndarray, n_syl: int, sr: int = SR) -> float | None:
    """Độ vút cuối (bán cung) của âm tiết cuối: trung bình 3 khung hữu thanh cuối − đáy của âm tiết cuối."""
    import librosa
    from scipy.signal import medfilt

    if sr != SR:
        y = librosa.resample(y, orig_sr=sr, target_sr=SR)
    f0, vf, _ = librosa.pyin(y, fmin=70, fmax=500, sr=SR, frame_length=1024, hop_length=160)
    v = np.where(vf & ~np.isnan(f0))[0]
    if len(v) < 6:
        return None
    st = 12 * np.log2(f0[v] / np.median(f0[v]))
    st = medfilt(st, 5)
    seg = np.array_split(np.arange(len(v)), max(1, n_syl))[-1]
    if n_syl >= 2:  # tách theo chỗ hở hữu thanh lớn nhất ở nửa sau nếu có
        gaps = np.diff(v)
        half = len(v) // 3
        k = half + int(np.argmax(gaps[half:])) if len(gaps) > half else -1
        if k >= 0 and gaps[k] > 3:
            seg = np.arange(k + 1, len(v))
    if len(seg) < 4:
        return None
    s = st[seg]
    return float(np.mean(s[-3:]) - np.min(s))


def f0_dat_so(vut: float | None, so: str, nguong: float = 4.0) -> bool:
    """Âm từ không vút cuối: âm tiết cuối thanh 2 / 3 luôn đạt; thanh 1 / 4 / nhẹ đạt khi vút ≤ ngưỡng."""
    tone = so.split()[-1].rstrip('r')[-1]
    if tone in '23':
        return True
    return vut is not None and vut <= nguong


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument('--ds', required=True)
    ap.add_argument('--tam', required=True, help='thư mục CosyVoice vừa sinh')
    ap.add_argument('--dich', required=True, help='design/am/tu-vung (bản đang dùng)')
    ap.add_argument('--nguon', default='cosyvoice')
    ap.add_argument('--vut', type=float, default=4.0)
    ap.add_argument('--chi', default='')
    ap.add_argument('--khong-gop', action='store_true', help='chỉ chấm, không chép')
    ap.add_argument('--model', default='C:/ai3d/tts/asr/sherpa-onnx-paraformer-zh-2024-03-09')
    ap.add_argument('--ffmpeg', default='ffmpeg')
    a = ap.parse_args()

    from kokoro import KModel, KPipeline
    repo = 'hexgrad/Kokoro-82M-v1.1-zh'
    pipe = KPipeline(lang_code='z', repo_id=repo, model=KModel(repo_id=repo).eval())
    dan = np.concatenate([r.audio.numpy() for r in pipe.generate_from_tokens(pipe.g2p(DAN + '：')[0], voice='zf_001')])
    dan = np.interp(np.arange(0, len(dan), 1.5), np.arange(len(dan)), dan).astype(np.float32)
    dan = np.concatenate([dan / (np.abs(dan).max() + 1e-6) * 0.5, np.zeros(int(0.15 * SR), np.float32)])
    import sherpa_onnx
    rec = sherpa_onnx.OfflineRecognizer.from_paraformer(
        paraformer=os.path.join(a.model, 'model.int8.onnx'), tokens=os.path.join(a.model, 'tokens.txt'),
        num_threads=max(1, (os.cpu_count() or 4) - 2), sample_rate=SR, feature_dim=80, decoding_method='greedy_search')

    def nghe(path: str, loai: str, han: str, so: str):
        y = doc_mp3(path, a.ffmpeg)
        x = np.concatenate([dan, y]) if loai == 'tu' else y
        x = np.concatenate([np.zeros(int(0.3 * SR), np.float32), x, np.zeros(int(0.3 * SR), np.float32)])
        s = rec.create_stream()
        s.accept_waveform(SR, x)
        rec.decode_stream(s)
        t = s.result.text.strip()
        if loai == 'tu':
            t = t[len(DAN):] if t.startswith(DAN) else '?' + t
        want = [p.replace('5', '') for p in bo_r(so)]
        got = [p.replace('5', '') for p in py3(t)]
        got = ['er' if i < len(want) and want[i] == 'er' and g.startswith('er') else g for i, g in enumerate(got)]
        strip = lambda l: [re.sub(r'\d', '', p) for p in l]  # noqa: E731
        if re.sub(r'[^\u4e00-\u9fff]', '', t) == re.sub(r'[^\u4e00-\u9fff]', '', han):
            muc = 'dung'
        elif got == want:
            muc = 'dong-am'
        elif strip(got) == strip(want):
            muc = 'sai-thanh'
        else:
            muc = 'khac'
        vut = None
        if loai == 'tu':
            syl = so.split()
            vut = f0_vut(y, len(syl))
        return muc, t, vut, y

    def f0_dat(vut, so: str) -> bool:
        return f0_dat_so(vut, so, a.vut)

    rows = [l.rstrip('\n').split('\t')[:5] for l in open(a.ds, encoding='utf-8') if l.count('\t') >= 4]
    chi = {c.strip().removesuffix('.mp3') for c in a.chi.split(',') if c.strip()}
    bao_path = os.path.join(a.dich, 'bao-cao.tsv')
    bao = doc_bao_cao(bao_path)
    cham = []
    dem = {'dat': 0, 'truot': 0, 'thieu': 0}
    for loai, tep, han, pinyin, so in rows:
        if chi and tep.removesuffix('.mp3') not in chi:
            continue
        moi = os.path.join(a.tam, loai, tep)
        cu = os.path.join(a.dich, loai, tep)
        key = (loai, tep)
        r = bao.setdefault(key, {'loai': loai, 'tep': tep, 'chu': han, 'pinyin': pinyin, 'nguon': 'kokoro',
                                 'nghe': '', 'f0': '', 'sua': ''})
        diem_cu = nghe(cu, loai, han, so) if os.path.exists(cu) else None
        if not os.path.exists(moi):
            dem['thieu'] += 1
            continue
        muc, t, vut, _ = nghe(moi, loai, han, so)
        ok = muc in DAT and (loai != 'tu' or f0_dat(vut, so))
        vs = '' if vut is None else f'{vut:.1f}'
        cs = ('', '', '') if diem_cu is None else (diem_cu[0], diem_cu[1],
                                                   '' if diem_cu[2] is None else f'{diem_cu[2]:.1f}')
        cham.append([loai, tep, han, pinyin, muc, t, vs, 'dat' if ok else 'truot', *cs])
        if ok:
            dem['dat'] += 1
            if not a.khong_gop:
                shutil.copyfile(moi, cu)
                r.update(nguon=a.nguon, nghe=f'{muc}:{t}', f0=vs, sua='')
        else:
            dem['truot'] += 1
            if diem_cu is not None and r.get('nguon', 'kokoro') == 'kokoro':
                r.update(nghe=f'{diem_cu[0]}:{diem_cu[1]}', f0=cs[2])
    with open(os.path.join(a.tam, 'cham.tsv'), 'w', encoding='utf-8', newline='\n') as f:
        f.write('loại\ttệp\tchữ\tpinyin\tmáy nghe (mới)\tnghe ra\tvút cuối st\tkết quả\t'
                'máy nghe (cũ)\tnghe ra (cũ)\tvút cuối (cũ)\n')
        f.write(''.join('\t'.join(c) + '\n' for c in cham))
    if not a.khong_gop:
        ghi_bao_cao(bao_path, bao, rows)
    print(f"Chấm {a.nguon}: đạt {dem['dat']} · trượt (giữ bản cũ) {dem['truot']} · chưa sinh {dem['thieu']}")


if __name__ == '__main__':
    sys.stdout.reconfigure(encoding='utf-8')
    main()
