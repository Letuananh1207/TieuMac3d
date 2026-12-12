# -*- coding: utf-8 -*-
"""Sinh âm phát âm từ vựng (R-AM-5) bằng Kokoro-82M-v1.1-zh (Apache-2.0) chạy offline trên CPU / GPU.

Gọi qua `am-tu.sh` (chạy bằng Python riêng ngoài repo `C:/ai3d/tts/venv`). Đầu vào: danh sách `tu:am-list`
(`<loại>\\t<tên tệp>\\t<chữ>\\t<pinyin>\\t<âm tiết số thanh>`). Đầu ra: `<ra>/tu/<tên tệp>.mp3`, `<ra>/cau/<tên tệp>.mp3`
+ `<ra>/bao-cao.tsv` (chỗ máy đọc chữ khác pinyin sổ → đã đọc theo pinyin sổ; người dùng nghe soát).

Cách đọc: chữ Hán → âm vị bằng misaki ZHG2P 1.1 (tách từ jieba + pypinyin + biến điệu 一 / 不 / thanh 3 liền thanh 3,
thanh nhẹ, 儿 hoá). Mỗi âm tiết so với pinyin sổ (`web/src/zones/sach/hsk*.ts` — sổ đã ghi biến điệu 一 / 不); khác âm
hoặc khác thanh (trừ 3 → 2 trước thanh 3) → thay âm tiết đó bằng âm tiết theo pinyin sổ. Sổ là nguồn sự thật.
Hậu kỳ: cắt lặng đầu / cuối (để lại 0,05 s), chuẩn hoá âm lượng (RMS ~ -18 dBFS, đỉnh ≤ -1 dBFS), ffmpeg → MP3 mono.
Không gửi gì lên mạng; lần đầu tải model từ Hugging Face vào HF_HOME (am-tu.sh đặt C:/ai3d/tts/hf).
"""
import argparse
import os
import re
import subprocess
import sys
import tempfile
import time

import numpy as np
import soundfile as sf

SR = 24000
REPO = 'hexgrad/Kokoro-82M-v1.1-zh'
PUNC = ';:,.!?—…"()“” /'


def py_to_phon(syl: str) -> str:
    """'xie4' / 'dian3r' / 'nv3' → âm vị misaki (bopomofo + số thanh)."""
    from misaki.zh_frontend import ZH_MAP
    from pypinyin.contrib.tone_convert import to_finals, to_initials

    m = re.fullmatch(r'([a-z]+)([1-5])(r?)', syl)
    if not m:
        raise ValueError(f'âm tiết lạ: {syl}')
    base, tone, er = m.groups()
    ini = to_initials(base, strict=True)
    fin = to_finals(base, strict=True)
    if fin == 'i' and ini in ('z', 'c', 's'):
        fin = 'ii'
    elif fin == 'i' and ini in ('zh', 'ch', 'sh', 'r'):
        fin = 'iii'
    out = (ZH_MAP[ini] if ini else '') + ZH_MAP[fin]
    return out + ('R' if er else '') + tone


SYL_RE = re.compile(r'[^\d;:,.!?—…"()“” /]+?R?[1-5]')


def g2p_syllables(ps: str):
    """Các âm tiết (vị trí, chuỗi) trong chuỗi âm vị của misaki."""
    return [(m.start(), m.end(), m.group()) for m in SYL_RE.finditer(ps)]


def ok_tone(data_t: str, g2p_t: str, next_data_t: str | None) -> bool:
    if data_t == g2p_t:
        return True
    if data_t == '3' and g2p_t == '2' and next_data_t == '3':
        return True  # biến điệu 3 + 3
    return False


def doi_chieu(ps: str, so: list[str]):
    """Sửa chuỗi âm vị `ps` theo pinyin sổ `so`. Trả (âm vị mới, ghi chú các chỗ sửa)."""
    want = [py_to_phon(s) for s in so]
    sy = g2p_syllables(ps)
    notes = []
    if len(sy) != len(want):
        # lệch số âm tiết (儿 hoá / chữ số…) → đọc hẳn theo pinyin sổ, ngắt như dấu câu gốc không giữ được
        notes.append(f'lệch số âm tiết ({len(sy)} ≠ {len(want)}) → đọc theo sổ')
        return ' '.join(apply_33(want)), notes
    out, last = [], 0
    for k, ((a, b, g), w) in enumerate(zip(sy, want)):
        nt = want[k + 1][-1] if k + 1 < len(want) else None
        same_base = g[:-1] == w[:-1]
        if same_base and ok_tone(w[-1], g[-1], nt):
            rep = g
        else:
            rep = w
            notes.append(f'{so[k]}: máy {g} → sổ {w}')
        out.append(ps[last:a] + rep)
        last = b
    out.append(ps[last:])
    return ''.join(out), notes


def apply_33(phons: list[str]) -> list[str]:
    out = list(phons)
    for i in range(len(out) - 1):
        if out[i][-1] == '3' and out[i + 1][-1] == '3':
            out[i] = out[i][:-1] + '2'
    return out


def hau_ky(wav: np.ndarray) -> np.ndarray:
    """Cắt lặng đầu / cuối (ngưỡng -45 dBFS, để lại 0,05 s) + chuẩn hoá RMS -18 dBFS, đỉnh ≤ -1 dBFS."""
    x = wav.astype(np.float32)
    win = int(0.01 * SR)
    n = len(x) // win
    if n == 0:
        return x
    rms = np.sqrt(np.mean(x[: n * win].reshape(n, win) ** 2, axis=1) + 1e-12)
    thr = 10 ** (-45 / 20) * max(1.0, float(np.max(np.abs(x))) / 0.5)
    loud = np.where(rms > thr)[0]
    if len(loud):
        pad = int(0.05 * SR)
        s = max(0, loud[0] * win - pad)
        e = min(len(x), (loud[-1] + 1) * win + pad)
        x = x[s:e]
    voiced = x[np.abs(x) > 10 ** (-40 / 20)]
    cur = float(np.sqrt(np.mean(voiced ** 2))) if len(voiced) else 1e-3
    x = x * (10 ** (-18 / 20) / max(cur, 1e-4))
    peak = float(np.max(np.abs(x)))
    lim = 10 ** (-1 / 20)
    if peak > lim:
        x = x * (lim / peak)
    # vào / ra mờ 5 ms, khỏi tiếng "bụp"
    f = min(int(0.005 * SR), len(x) // 2)
    if f:
        ramp = np.linspace(0, 1, f, dtype=np.float32)
        x[:f] *= ramp
        x[-f:] *= ramp[::-1]
    return x


BAO_COT = ['loai', 'tep', 'chu', 'pinyin', 'nguon', 'nghe', 'f0', 'sua']
BAO_DAU = ('# Mỗi tệp âm: nguồn (kokoro | cosyvoice) + điểm máy chấm (am_cham.py — máy nghe "mức:nghe ra"; vút cuối = số bán\n'
           '# cung âm tiết cuối của âm từ đi lên) + sửa (Kokoro: chỗ máy đọc chữ khác pinyin sổ → đã đọc theo sổ). Sinh bởi am-tu.sh\n'
           'loại\ttệp\tchữ\tpinyin\tnguồn\tmáy nghe\tvút cuối\tsửa\n')


def doc_bao_cao(path: str) -> dict:
    """bao-cao.tsv → {(loại, tệp): dòng}. Đọc được cả dạng cũ (chỉ ghi chỗ sửa, 5 cột)."""
    out = {}
    if not os.path.exists(path):
        return out
    lines = [l.rstrip('\n') for l in open(path, encoding='utf-8') if not l.startswith('#')]
    if not lines:
        return out
    cu = len(lines[0].split('\t')) == 5
    for l in lines[1:]:
        p = l.split('\t')
        if cu:
            r = out.setdefault((p[0], p[1]), dict(zip(BAO_COT, p[:4] + ['kokoro', '', '', ''])))
            r['sua'] = (r['sua'] + '; ' if r['sua'] else '') + p[4]
        else:
            out[(p[0], p[1])] = dict(zip(BAO_COT, p + [''] * (len(BAO_COT) - len(p))))
    return out


def ghi_bao_cao(path: str, bao: dict, rows: list) -> None:
    """Ghi bao-cao.tsv theo thứ tự danh sách (đủ mọi tệp)."""
    with open(path, 'w', encoding='utf-8', newline='\n') as f:
        f.write(BAO_DAU)
        for loai, tep, han, pinyin, _ in rows:
            r = bao.get((loai, tep)) or {'loai': loai, 'tep': tep, 'nguon': 'kokoro'}
            r.update(loai=loai, tep=tep, chu=han, pinyin=pinyin)
            f.write('\t'.join(r.get(c, '') for c in BAO_COT) + '\n')


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument('--ds', required=True, help='danh sách tu:am-list (.tsv)')
    ap.add_argument('--ra', required=True, help='thư mục ra (design/am/tu-vung)')
    ap.add_argument('--giong', default='zf_001')
    ap.add_argument('--toc-tu', type=float, default=1.0)
    ap.add_argument('--toc-cau', type=float, default=0.9)
    ap.add_argument('--kbps', type=int, default=48)
    ap.add_argument('--chi', default='', help='chỉ sinh các tên tệp này (phẩy), vd. 4e00,4e0d')
    ap.add_argument('--loai', default='', help='tu | cau (trống = cả hai)')
    ap.add_argument('--ghi-de', action='store_true', help='sinh lại cả file đã có')
    ap.add_argument('--ffmpeg', default='ffmpeg')
    ap.add_argument('--phang', action='store_true', help='tệp ra thẳng <ra>/<tên tệp> (âm thoại design/am/thoai/ — R-AM-11)')
    a = ap.parse_args()

    import torch
    from kokoro import KModel, KPipeline

    dev = 'cuda' if torch.cuda.is_available() else 'cpu'
    torch.set_num_threads(max(1, (os.cpu_count() or 4) - 2))
    model = KModel(repo_id=REPO).to(dev).eval()
    pipe = KPipeline(lang_code='z', repo_id=REPO, model=model)
    g2p = pipe.g2p

    rows = []
    with open(a.ds, encoding='utf-8') as f:
        for line in f:
            p = line.rstrip('\n').split('\t')
            if len(p) >= 5:
                rows.append(p[:5])
    chi = {c.strip().removesuffix('.mp3') for c in a.chi.split(',') if c.strip()}
    for d in ([''] if a.phang else ['tu', 'cau']):
        os.makedirs(os.path.join(a.ra, d), exist_ok=True)
    bao = doc_bao_cao(os.path.join(a.ra, 'bao-cao.tsv'))
    t0, made = time.time(), 0
    tmp = tempfile.mkdtemp(prefix='am-tu-')
    for loai, tep, han, pinyin, so in rows:
        out = os.path.join(a.ra, tep) if a.phang else os.path.join(a.ra, loai, tep)
        text = han.replace('…', '，').replace('——', '，')
        ps, _ = g2p(text)
        ps2, notes = doi_chieu(ps, so.split())
        # báo cáo luôn đủ cả danh sách, kể cả khi chỉ sinh vài tệp; ghi chú đọc theo sổ chỉ đúng cho bản Kokoro
        sua = '; '.join(notes)
        r = bao.setdefault((loai, tep), {'loai': loai, 'tep': tep, 'nguon': 'kokoro', 'nghe': '', 'f0': '', 'sua': ''})
        if r.get('nguon', 'kokoro') == 'kokoro':
            r['sua'] = sua
        if a.loai and loai != a.loai:
            continue
        if chi and tep.removesuffix('.mp3') not in chi:
            continue
        if os.path.exists(out) and not a.ghi_de:
            continue
        r.update(nguon='kokoro', nghe='', f0='', sua=sua)
        speed = a.toc_tu if loai == 'tu' else a.toc_cau
        audio = None
        for seg in pipe.generate_from_tokens(ps2, voice=a.giong, speed=speed):
            audio = seg.audio.cpu().numpy() if audio is None else np.concatenate([audio, seg.audio.cpu().numpy()])
        x = hau_ky(audio)
        wav = os.path.join(tmp, 'x.wav')
        sf.write(wav, x, SR, subtype='PCM_16')
        subprocess.run(
            [a.ffmpeg, '-y', '-loglevel', 'error', '-i', wav, '-ac', '1', '-ar', str(SR), '-codec:a', 'libmp3lame',
             '-b:a', f'{a.kbps}k', '-map_metadata', '-1', '-id3v2_version', '0', out],
            check=True,
        )
        made += 1
        if made % 25 == 0:
            print(f'  … {made} tệp ({time.time() - t0:.0f} s)', flush=True)
    ghi_bao_cao(os.path.join(a.ra, 'bao-cao.tsv'), bao, rows)
    nsua = sum(1 for r in bao.values() if r.get('sua'))
    print(f'Xong: {made} tệp mới · {nsua} tệp đọc theo sổ (bao-cao.tsv) · {time.time() - t0:.0f} s · {dev}')


if __name__ == '__main__':
    sys.stdout.reconfigure(encoding='utf-8')
    main()
