# -*- coding: utf-8 -*-
"""Sinh âm phát âm từ vựng (R-AM-5) bằng CosyVoice 2 (CosyVoice2-0.5B, Apache-2.0) chạy offline trên CPU.

Gọi qua `am-tu.sh --nguon cosyvoice` (Python riêng của CosyVoice `C:/ai3d/tts/cosyvoice/venv`). Đầu vào như `am_tu.py`
(danh sách `tu:am-list`). Đầu ra: `<ra>/tu/<tệp>.mp3`, `<ra>/cau/<tệp>.mp3` (thư mục TẠM — `am_cham.py` chấm rồi mới chép
bản đạt vào `design/am/tu-vung/`). Giọng: nhái (zero-shot) giọng mẫu `asset/zero_shot_prompt.wav` của repo CosyVoice.

Điểm yếu của CosyVoice: từ đứng một mình hay vút giọng lên cuối như câu hỏi (了 / 得 / 不). Cách đọc từ (`--cach`):
  tran   đọc trần chữ của từ
  cham   thêm "。" sau từ
  khung  đọc trong khung câu kể "请跟我读：<từ>。" rồi cắt bỏ phần dẫn (chỗ lặng dài nhất trước từ)
  tron   (mặc định) lần đọc lại thứ 1, 2, 3… lần lượt dùng cham → khung → tran → cham…
Thử trên 10 từ khó 2026-11-22 (一 不 了 得 觉得 东西 谢谢 老师 喜欢 朋友; máy chấm `am_cham.py`): mỗi cách đọc một lần đều đạt
6/10, mỗi cách trượt từ khác nhau (khung chữa được 喜欢, cham chữa 不 / 朋友); đọc lại khi vút cuối (trần + đọc lại 7/10) →
trộn các cách qua các lần đọc lại cho nhiều ứng viên nhất. 了 đứng riêng máy nghe không nhận ra với cách nào (giữ Kokoro).
Âm từ vút cuối (F0 âm tiết cuối thanh 1 / 4 / nhẹ đi lên > 4 bán cung, như `am_cham.py`) → đọc lại (`--thu-lai`, LLM lấy
mẫu ngẫu nhiên nên mỗi lần một khác), giữ lần vút ít nhất. Câu ví dụ đọc nguyên câu của sổ. Hậu kỳ như Kokoro (`am_tu.hau_ky`: cắt lặng, RMS -18 dBFS, đỉnh -1 dBFS, MP3 mono 24 kHz).
"""
import argparse
import os
import subprocess
import sys
import tempfile
import time

import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from am_cham import f0_dat_so, f0_vut  # noqa: E402
from am_tu import SR, hau_ky  # noqa: E402

DAN = '请跟我读：'
PROMPT_T = '希望你以后能够做的比我还好呦。'


def cat_dan(x: np.ndarray, sr: int) -> np.ndarray:
    """Bỏ phần dẫn "请跟我读：" — cắt ở chỗ lặng dài nhất (khung 10 ms dưới ngưỡng) nằm trong 75 % đầu đoạn."""
    win = int(0.01 * sr)
    n = len(x) // win
    rms = np.sqrt(np.mean(x[: n * win].reshape(n, win) ** 2, axis=1) + 1e-12)
    thr = float(np.max(rms)) * 10 ** (-30 / 20)
    quiet = rms < thr
    best, best_len, i = None, 0, 0
    lim = int(n * 0.75)
    while i < lim:
        if quiet[i]:
            j = i
            while j < n and quiet[j]:
                j += 1
            # bỏ lặng đầu đoạn (trước khi có tiếng)
            if i > 0 and np.any(~quiet[:i]) and j - i > best_len:
                best, best_len = (i, j), j - i
            i = j
        else:
            i += 1
    if best is None or best_len < 8:  # < 80 ms: không thấy chỗ ngắt rõ — trả nguyên (chấm sẽ loại)
        return x
    return x[best[1] * win - int(0.02 * sr):]


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument('--ds', required=True, help='danh sách tu:am-list (.tsv)')
    ap.add_argument('--ra', required=True, help='thư mục ra (tạm)')
    ap.add_argument('--repo', default='C:/ai3d/tts/cosyvoice/CosyVoice')
    ap.add_argument('--model', default='C:/ai3d/tts/cosyvoice/models/CosyVoice2-0.5B')
    ap.add_argument('--mau', default='', help='giọng mẫu .wav (trống = asset/zero_shot_prompt.wav của repo)')
    ap.add_argument('--mau-chu', default=PROMPT_T, help='lời của giọng mẫu')
    ap.add_argument('--cach', default='tron', choices=['tran', 'cham', 'khung', 'tron'])
    ap.add_argument('--toc', type=float, default=0.9)
    ap.add_argument('--thu-lai', type=int, default=4, help='số lần đọc tối đa một âm từ vút cuối')
    ap.add_argument('--kbps', type=int, default=48)
    ap.add_argument('--chi', default='')
    ap.add_argument('--loai', default='')
    ap.add_argument('--ghi-de', action='store_true')
    ap.add_argument('--ffmpeg', default='ffmpeg')
    ap.add_argument('--luong', type=int, default=max(1, (os.cpu_count() or 4) - 2))
    a = ap.parse_args()

    ra = os.path.abspath(a.ra)
    ds = os.path.abspath(a.ds)
    sys.path[:0] = [a.repo, os.path.join(a.repo, 'third_party/Matcha-TTS')]
    os.chdir(a.repo)
    import torch
    torch.set_num_threads(a.luong)
    from cosyvoice.cli.cosyvoice import AutoModel

    cv = AutoModel(model_dir=a.model)
    assert cv.sample_rate == SR, cv.sample_rate
    mau = a.mau or os.path.join(a.repo, 'asset/zero_shot_prompt.wav')
    assert cv.add_zero_shot_spk(a.mau_chu, mau, 'mau')

    def doc(text: str) -> np.ndarray:
        segs = [j['tts_speech'] for j in cv.inference_zero_shot(text, '', '', zero_shot_spk_id='mau', stream=False,
                                                                 speed=a.toc)]
        return torch.cat(segs, dim=1)[0].numpy().astype(np.float32)

    rows = [l.rstrip('\n').split('\t')[:5] for l in open(ds, encoding='utf-8') if l.count('\t') >= 4]
    chi = {c.strip().removesuffix('.mp3') for c in a.chi.split(',') if c.strip()}
    for loai in ('tu', 'cau'):
        os.makedirs(os.path.join(ra, loai), exist_ok=True)
    tmp = tempfile.mkdtemp(prefix='am-cosy-')
    todo = [r for r in rows if (not a.loai or r[0] == a.loai) and (not chi or r[1].removesuffix('.mp3') in chi)
            and (a.ghi_de or not os.path.exists(os.path.join(ra, r[0], r[1])))]
    t0 = time.time()
    print(f'CosyVoice 2 · cách đọc từ "{a.cach}" · {len(todo)} tệp cần sinh', flush=True)
    for k, (loai, tep, han, _pinyin, so) in enumerate(todo, 1):
        text = han.replace('…', '，').replace('——', '，')
        lan = ''
        if loai == 'tu':
            best = None
            for n in range(1, max(1, a.thu_lai) + 1):
                cach = ('cham', 'khung', 'tran')[(n - 1) % 3] if a.cach == 'tron' else a.cach
                if cach == 'tran':
                    x = doc(text)
                elif cach == 'cham':
                    x = doc(text + '。')
                else:
                    x = cat_dan(doc(DAN + text + '。'), SR)
                x = hau_ky(x)
                vut = f0_vut(x, len(so.split()), SR)
                diem = 99.0 if vut is None else vut
                if best is None or diem < best[0]:
                    best = (diem, x)
                if f0_dat_so(vut, so):
                    break
            x = best[1]
            lan = f' · {n} lần, vút {best[0]:.1f}'
        else:
            x = hau_ky(doc(text))
        wav = os.path.join(tmp, 'x.wav')
        import soundfile as sf
        sf.write(wav, x, SR, subtype='PCM_16')
        subprocess.run(
            [a.ffmpeg, '-y', '-loglevel', 'error', '-i', wav, '-ac', '1', '-ar', str(SR), '-codec:a', 'libmp3lame',
             '-b:a', f'{a.kbps}k', '-map_metadata', '-1', '-id3v2_version', '0', os.path.join(ra, loai, tep)],
            check=True,
        )
        dt = time.time() - t0
        print(f'  {k}/{len(todo)} {loai}/{tep} {len(x) / SR:.1f}s{lan} · {dt:.0f} s · còn ~{dt / k * (len(todo) - k) / 60:.0f} phút',
              flush=True)
    print(f'Xong: {len(todo)} tệp · {time.time() - t0:.0f} s')


if __name__ == '__main__':
    sys.stdout.reconfigure(encoding='utf-8')
    main()
