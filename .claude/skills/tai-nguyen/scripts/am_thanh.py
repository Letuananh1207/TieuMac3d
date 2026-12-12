# -*- coding: utf-8 -*-
"""Ép đường thanh cho âm tiết đơn trò Nghe thanh (R-AM-11, R-TRO-21 — V-363).

Kokoro đọc âm tiết đứng một mình gần như phẳng (đo F0 2026-12-12: mā / má / mǎ / mà chênh nhau < 2 bán cung), CosyVoice 2
lúc lên lúc xuống thất thường — trò luyện phân biệt bốn thanh cần đường thanh đúng chuẩn. Cách làm: giữ âm sắc bản Kokoro
(phổ + độ hữu thanh tách bằng vocoder WORLD — `pyworld`, MIT), **thay đường cao độ** bằng đường chuẩn của thanh (thang
5 bậc Chao: thanh 1 = 55, thanh 2 = 35, thanh 3 đứng riêng = 214, thanh 4 = 51) quanh cao độ giữa của giọng, rồi tổng hợp
lại; thanh 3 kéo dài thêm (thanh 3 đứng riêng dài nhất). Hậu kỳ như `am_tu.hau_ky` (cắt lặng, RMS -18 dBFS) → MP3 mono 48 kbps.
Câu Mặc Ông đọc mẫu bốn thanh `hoi1-bon-thanh.mp3` (mā · má · mǎ · mà) ghép lại từ bốn tệp thanh-ma1…4 đã ép (nghỉ 0,35 s) — cùng
đường thanh với trò.

Gọi qua `am-tu.sh --bo thoai` (Python của CosyVoice `C:/ai3d/tts/cosyvoice/venv` — có pyworld). Chỉ sửa tệp `thanh-*.mp3`
trong `--ra` (sửa tại chỗ; tệp đã ép ghi dấu vào `<ra>/thanh-ep.txt` để chạy lại không ép chồng — `--ghi-de` của am_tu.py sinh
lại tệp gốc thì dấu tự xoá theo tệp).
"""
import argparse
import os
import re
import subprocess
import sys
import tempfile

import numpy as np

SR = 24000
# bậc Chao 1…5 → bán cung quanh cao độ giữa (bậc 3 = 0; mỗi bậc 2,5 bán cung — biên độ ~10 bán cung như giọng nữ đọc chậm)
BAC = 2.5
# điểm neo đường thanh (vị trí 0…1 trong phần hữu thanh, bậc Chao)
DUONG = {
    1: [(0, 5), (1, 5)],
    2: [(0, 3), (0.25, 3), (1, 5)],
    3: [(0, 2), (0.45, 1), (0.65, 1), (1, 4)],
    4: [(0, 5), (1, 1)],
}
KEO = {1: 1.0, 2: 1.05, 3: 1.3, 4: 0.9}


def doc(path: str, ffmpeg: str) -> np.ndarray:
    raw = subprocess.run([ffmpeg, '-loglevel', 'error', '-i', path, '-ac', '1', '-ar', str(SR), '-f', 'f64le', '-'],
                         check=True, capture_output=True).stdout
    return np.frombuffer(raw, dtype=np.float64).copy()


def ep(x: np.ndarray, thanh: int, f_giua: float) -> np.ndarray:
    import pyworld as pw

    f0, t = pw.harvest(x, SR, f0_floor=80, f0_ceil=600, frame_period=5.0)
    sp = pw.cheaptrick(x, f0, t, SR)
    ap = pw.d4c(x, f0, t, SR)
    k = KEO[thanh]
    if k != 1.0:  # kéo dài phần giữa (nguyên âm) bằng nội suy khung
        n = len(f0)
        idx = np.clip(np.round(np.linspace(0, n - 1, int(n * k))).astype(int), 0, n - 1)
        f0, sp, ap = f0[idx], sp[idx], ap[idx]
    huu = np.where(f0 > 0)[0]
    if len(huu) < 3:
        return x
    a, b = huu[0], huu[-1]
    # lấp lỗ vô thanh nhỏ giữa nguyên âm, để đường liền
    f0[a:b + 1] = np.where(f0[a:b + 1] > 0, f0[a:b + 1], 1.0)
    pos = (np.arange(a, b + 1) - a) / max(1, b - a)
    xs, ys = zip(*DUONG[thanh])
    st = (np.interp(pos, xs, ys) - 3) * BAC
    f0[a:b + 1] = f_giua * 2 ** (st / 12)
    y = pw.synthesize(np.ascontiguousarray(f0), np.ascontiguousarray(sp), np.ascontiguousarray(ap), SR, 5.0)
    return y


def main() -> None:
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
    ap = argparse.ArgumentParser()
    ap.add_argument('--ra', required=True, help='thư mục âm thoại (design/am/thoai)')
    ap.add_argument('--kbps', type=int, default=48)
    ap.add_argument('--ffmpeg', default='ffmpeg')
    ap.add_argument('--f-giua', type=float, default=0, help='cao độ giữa (Hz); 0 = trung vị giọng của cả bộ âm tiết')
    a = ap.parse_args()
    import pyworld as pw
    from am_tu import hau_ky

    dau = os.path.join(a.ra, 'thanh-ep.txt')
    da = {}
    if os.path.exists(dau):
        for l in open(dau, encoding='utf-8'):
            p = l.split()
            if len(p) == 2:
                da[p[0]] = p[1]
    tep = sorted(t for t in os.listdir(a.ra) if re.fullmatch(r'thanh-[a-z]+[1-4]\.mp3', t))
    can = [t for t in tep if da.get(t) != str(int(os.path.getmtime(os.path.join(a.ra, t))))]
    bon = os.path.join(a.ra, 'hoi1-bon-thanh.mp3')
    ghep = os.path.exists(bon) and (any(t.startswith('thanh-ma') for t in can) or da.get('hoi1-bon-thanh.mp3') != str(int(os.path.getmtime(bon))))
    if not can and not ghep:
        print('Ép thanh: không có tệp mới')
        return
    tmp = tempfile.mkdtemp(prefix='am-thanh-')
    xs = {t: doc(os.path.join(a.ra, t), a.ffmpeg) for t in can}
    f_giua = a.f_giua
    if xs and not f_giua:
        allf = np.concatenate([pw.harvest(x, SR, f0_floor=80, f0_ceil=600)[0] for x in xs.values()])
        f_giua = float(np.median(allf[allf > 0])) if len(allf) else 250.0
    for t, x in xs.items():
        thanh = int(t[-5])
        y = hau_ky(ep(x, thanh, f_giua).astype(np.float32))
        import soundfile as sf

        wav = os.path.join(tmp, 'x.wav')
        sf.write(wav, y, SR, subtype='PCM_16')
        out = os.path.join(a.ra, t)
        subprocess.run([a.ffmpeg, '-y', '-loglevel', 'error', '-i', wav, '-ac', '1', '-ar', str(SR), '-codec:a', 'libmp3lame',
                        '-b:a', f'{a.kbps}k', '-map_metadata', '-1', '-id3v2_version', '0', out], check=True)
        da[t] = str(int(os.path.getmtime(out)))
    if ghep:
        nghi = np.zeros(int(0.35 * SR), np.float32)
        parts = []
        for k in range(1, 5):
            parts += [doc(os.path.join(a.ra, f'thanh-ma{k}.mp3'), a.ffmpeg).astype(np.float32), nghi]
        import soundfile as sf

        wav = os.path.join(tmp, 'bon.wav')
        sf.write(wav, np.concatenate(parts[:-1]), SR, subtype='PCM_16')
        subprocess.run([a.ffmpeg, '-y', '-loglevel', 'error', '-i', wav, '-ac', '1', '-ar', str(SR), '-codec:a', 'libmp3lame',
                        '-b:a', f'{a.kbps}k', '-map_metadata', '-1', '-id3v2_version', '0', bon], check=True)
        da['hoi1-bon-thanh.mp3'] = str(int(os.path.getmtime(bon)))
        print('Ép thanh: ghép lại hoi1-bon-thanh.mp3 từ thanh-ma1…4')
    with open(dau, 'w', encoding='utf-8', newline='\n') as f:
        f.write(''.join(f'{k} {v}\n' for k, v in sorted(da.items())))
    print(f'Ép thanh: {len(can)} tệp (cao độ giữa {f_giua:.0f} Hz)' if can else 'Ép thanh: không có âm tiết mới')


if __name__ == '__main__':
    sys.stdout.reconfigure(encoding='utf-8')
    main()
