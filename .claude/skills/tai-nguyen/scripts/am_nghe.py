# -*- coding: utf-8 -*-
"""Máy "nghe" soát âm từ vựng vừa sinh (R-AM-5): nhận dạng giọng nói offline (sherpa-onnx + Paraformer-zh) từng file,
đổi chữ nhận được ra pinyin có thanh (pypinyin) rồi so với pinyin sổ. Chỉ là **lọc sơ** cho người dùng nghe duyệt
(nhận dạng cũng sai được — nhất là từ một âm tiết, máy chọn chữ đồng âm): xếp file đáng ngờ lên đầu.

Gọi qua `am-tu.sh --nghe`. Ra `<ra>/nghe-kiem.tsv`: loại, tệp, chữ, pinyin sổ, máy nghe được, pinyin máy nghe, mức
(từ: đặt sau câu dẫn "请跟我读："; `dung` chữ đúng · `dong-am` đúng âm + thanh · `sai-thanh` đúng âm khác thanh · `khac` khác hẳn).
"""
import argparse
import os
import re
import subprocess
import sys

import numpy as np

SR = 16000
DAN = '请跟我读'


def doc_mp3(path: str, ffmpeg: str) -> np.ndarray:
    raw = subprocess.run([ffmpeg, '-loglevel', 'error', '-i', path, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'],
                         check=True, capture_output=True).stdout
    return np.frombuffer(raw, dtype=np.float32)


def py3(text: str) -> list[str]:
    from pypinyin import Style, lazy_pinyin
    han = re.sub(r'[^\u4e00-\u9fff]', '', text)
    return lazy_pinyin(han, style=Style.TONE3, neutral_tone_with_five=True)


def bo_r(s: str) -> list[str]:
    """'dian3r' → ['dian3', 'er5'] cho khớp cách pypinyin tách 儿."""
    out = []
    for x in s.split():
        if x.endswith('r') and x[:-1][-1:].isdigit():
            out += [x[:-1], 'er']
        else:
            out.append(x)
    return out


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument('--ds', required=True)
    ap.add_argument('--ra', required=True)
    ap.add_argument('--model', default='C:/ai3d/tts/asr/sherpa-onnx-paraformer-zh-2024-03-09')
    ap.add_argument('--ffmpeg', default='ffmpeg')
    ap.add_argument('--giong', default='zf_001', help='giọng đọc câu dẫn (như am_tu.py)')
    ap.add_argument('--phang', action='store_true', help='tệp ở thẳng <ra>/<tên tệp> (âm thoại — R-AM-11)')
    a = ap.parse_args()
    # Nhận dạng từ đứng một mình (nhất là một âm tiết) rất kém → đặt câu dẫn "请跟我读：" (cùng giọng) trước âm từ.
    from kokoro import KModel, KPipeline
    repo = 'hexgrad/Kokoro-82M-v1.1-zh'
    pipe = KPipeline(lang_code='z', repo_id=repo, model=KModel(repo_id=repo).eval())
    dan = np.concatenate([r.audio.numpy() for r in pipe.generate_from_tokens(pipe.g2p(DAN + '：')[0], voice=a.giong)])
    dan = np.interp(np.arange(0, len(dan), 1.5), np.arange(len(dan)), dan).astype(np.float32)
    dan = np.concatenate([dan / (np.abs(dan).max() + 1e-6) * 0.5, np.zeros(int(0.15 * SR), np.float32)])
    import sherpa_onnx

    rec = sherpa_onnx.OfflineRecognizer.from_paraformer(
        paraformer=os.path.join(a.model, 'model.int8.onnx'), tokens=os.path.join(a.model, 'tokens.txt'),
        num_threads=max(1, (os.cpu_count() or 4) - 2), sample_rate=SR, feature_dim=80, decoding_method='greedy_search')
    rows = [l.rstrip('\n').split('\t') for l in open(a.ds, encoding='utf-8') if l.count('\t') >= 4]
    out, dem = [], {}
    for loai, tep, han, pinyin, so in rows:
        f = os.path.join(a.ra, tep) if a.phang else os.path.join(a.ra, loai, tep)
        if not os.path.exists(f):
            continue
        y = doc_mp3(f, a.ffmpeg)
        if loai == 'tu':
            y = np.concatenate([dan, y])
        x = np.concatenate([np.zeros(int(0.3 * SR), np.float32), y, np.zeros(int(0.3 * SR), np.float32)])
        s = rec.create_stream()
        s.accept_waveform(SR, x)
        rec.decode_stream(s)
        nghe = s.result.text.strip()
        if loai == 'tu':
            nghe = nghe[len(DAN):] if nghe.startswith(DAN) else '?' + nghe
        want = [p.replace('5', '') for p in bo_r(so)]
        got = [p.replace('5', '') for p in py3(nghe)]
        got = ['er' if i < len(want) and want[i] == 'er' and g.startswith('er') else g for i, g in enumerate(got)]
        strip = lambda l: [re.sub(r'\d', '', p) for p in l]
        han0 = re.sub(r'[^\u4e00-\u9fff]', '', han)
        nghe0 = re.sub(r'[^\u4e00-\u9fff]', '', nghe)
        if nghe0 == han0:
            muc = 'dung'
        elif got == want:
            muc = 'dong-am'
        elif strip(got) == strip(want):
            muc = 'sai-thanh'
        else:
            muc = 'khac'
        dem[muc] = dem.get(muc, 0) + 1
        out.append((muc, loai, tep, han, pinyin, nghe, ' '.join(got)))
    thu_tu = {'khac': 0, 'sai-thanh': 1, 'dong-am': 2, 'dung': 3}
    out.sort(key=lambda r: (thu_tu[r[0]], r[1] != 'tu', r[2]))
    with open(os.path.join(a.ra, 'nghe-kiem.tsv'), 'w', encoding='utf-8', newline='\n') as f:
        f.write('# Máy nghe soát (sherpa-onnx Paraformer-zh) — lọc sơ, người dùng nghe duyệt mới chốt. Sinh bởi am-tu.sh --nghe\n')
        f.write('mức\tloại\ttệp\tchữ\tpinyin sổ\tmáy nghe\tpinyin máy nghe\n')
        for r in out:
            f.write('\t'.join(r) + '\n')
    print('Máy nghe: ' + ' · '.join(f'{k} {v}' for k, v in sorted(dem.items(), key=lambda kv: thu_tu[kv[0]])))


if __name__ == '__main__':
    sys.stdout.reconfigure(encoding='utf-8')
    main()
