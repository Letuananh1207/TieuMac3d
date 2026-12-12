#!/usr/bin/env bash
# Sinh âm phát âm từ vựng (R-AM-5) — TTS mã nguồn mở chạy OFFLINE trên máy người dùng: Kokoro-82M-v1.1-zh (Apache-2.0).
# Danh sách đọc `tu:am-list` (từ + câu ví dụ) → MP3 mono vào nguồn duyệt design/am/tu-vung/{tu,cau}/ → `npm run am` /
# build chép vào app. Ghi chú đọc theo sổ: design/am/tu-vung/bao-cao.tsv; máy nghe soát (--nghe): nghe-kiem.tsv.
#
#   bash .claude/skills/tai-nguyen/scripts/am-tu.sh [--chi 4e00,4e0d] [--loai tu|cau] [--ghi-de] [--giong zf_017]
#        [--kbps 48] [--nghe] [--ra <thư mục>]
#   bash .claude/skills/tai-nguyen/scripts/am-tu.sh --nguon cosyvoice [--chi …] [--loai …] [--ghi-de] [--cach khung]
#        [--tam <thư mục tạm>] [--chi-cham]
#   bash .claude/skills/tai-nguyen/scripts/am-tu.sh --bo thoai [--chi hoi1-chao,thanh-ma3] [--ghi-de] [--nghe]
#   bash .claude/skills/tai-nguyen/scripts/am-tu.sh --cai     # cài một lần (cần mạng lúc cài)
#
# Bộ âm (--bo): tu-vung (mặc định — từ + câu ví dụ, R-AM-5) | thoai — âm thoại truyện Hồi 1 (R-AM-11, V-363): câu tiếng Trung
# `web/src/zones/truyen/cau.ts` + 16 âm tiết Nghe thanh (`ngheThanh.ts`), danh sách `node web/scripts/am-thoai-list.mjs`, ra
# design/am/thoai/<mã âm>.mp3 (tên phẳng: hoi1-<tên>, thanh-<âm tiết><thanh>) + bao-cao.tsv / nghe-kiem.tsv cùng thư mục. Chỉ Kokoro;
# 16 âm tiết + câu bốn thanh sau đó ép đường thanh chuẩn bằng am_thanh.py (Kokoro đọc âm tiết đơn gần phẳng).
# Sửa câu: sửa pinyin trong cau.ts (nguồn sự thật) rồi `--bo thoai --chi <mã âm> --ghi-de`.
#
# Nguồn (--nguon): kokoro (mặc định) | cosyvoice — CosyVoice 2 (CosyVoice2-0.5B, Apache-2.0, cài sẵn C:/ai3d/tts/cosyvoice,
# CPU, ~10–20 s / tệp). CosyVoice sinh vào thư mục tạm (mặc định C:/ai3d/tts/cosy-tam) → am_cham.py chấm từng tệp (máy nghe
# Paraformer khớp chữ + âm từ không vút giọng cuối) → chỉ bản ĐẠT chép đè vào design/am/tu-vung/, trượt thì giữ bản cũ;
# bao-cao.tsv ghi nguồn + điểm từng tệp. --chi-cham: chỉ chấm lại thư mục tạm có sẵn, không sinh.
#
# File đã có thì bỏ qua (sinh tiếp phần thiếu); --ghi-de sinh lại. Sửa một từ đọc sai: sửa pinyin trong sổ
# (web/src/zones/sach/hsk*.ts — sổ là nguồn sự thật, máy đọc theo pinyin sổ) rồi `--chi <tên tệp> --ghi-de`.
#
# Cài (--cai): Python riêng ngoài repo C:/ai3d/tts (uv tải CPython 3.11 — kokoro chưa chạy 3.13), torch CPU (có GPU
# NVIDIA thì cài torch CUDA thay), kokoro + misaki[zh], sherpa-onnx + Paraformer-zh (chỉ để máy nghe soát, không vào app).
# Model tải một lần từ Hugging Face vào C:/ai3d/tts/hf; sau đó chạy không cần mạng (HF_HUB_OFFLINE=1).
# ffmpeg: cần trong PATH (máy này C:/ffmpeg/bin) — chưa có thì `winget install Gyan.FFmpeg`.
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/../../../.." && pwd)"
TTS="${TTS_HOME:-C:/ai3d/tts}"
PY="$TTS/venv/Scripts/python.exe"
RA="$ROOT/design/am/tu-vung"
export HF_HOME="$TTS/hf" PYTHONIOENCODING=utf-8 PYTHONUTF8=1

if [[ "${1:-}" == "--cai" ]]; then
  mkdir -p "$TTS"
  command -v python3.13 >/dev/null || { echo "Cần Python 3 (Microsoft Store / python.org) để khởi động uv" >&2; exit 1; }
  [[ -x "$TTS/boot/Scripts/uv.exe" ]] || { python3.13 -m venv "$TTS/boot" && "$TTS/boot/Scripts/python" -m pip install -q uv; }
  UV="$TTS/boot/Scripts/uv.exe"
  UV_PYTHON_INSTALL_DIR="$TTS/python" "$UV" python install 3.11
  [[ -x "$PY" ]] || UV_PYTHON_INSTALL_DIR="$TTS/python" "$UV" venv "$TTS/venv" --python 3.11
  "$UV" pip install --python "$PY" torch --index-url https://download.pytorch.org/whl/cpu
  "$UV" pip install --python "$PY" "kokoro==0.9.4" "misaki[zh]==0.9.4" soundfile pypinyin sherpa-onnx
  if [[ ! -d "$TTS/asr/sherpa-onnx-paraformer-zh-2024-03-09" ]]; then
    mkdir -p "$TTS/asr"
    curl -sL -o "$TTS/asr/pf.tar.bz2" \
      https://github.com/k2-fsa/sherpa-onnx/releases/download/asr-models/sherpa-onnx-paraformer-zh-2024-03-09.tar.bz2
    tar -xjf "$TTS/asr/pf.tar.bz2" -C "$TTS/asr"
  fi
  "$PY" -c "from kokoro import KModel; KModel(repo_id='hexgrad/Kokoro-82M-v1.1-zh')" && echo "Đã cài TTS ở $TTS"
  exit 0
fi

[[ -x "$PY" ]] || { echo "Chưa cài TTS — chạy: bash $0 --cai" >&2; exit 1; }
command -v ffmpeg >/dev/null || { echo "Cần ffmpeg trong PATH (winget install Gyan.FFmpeg)" >&2; exit 1; }
[[ -d "$HF_HOME/hub/models--hexgrad--Kokoro-82M-v1.1-zh" ]] && export HF_HUB_OFFLINE=1

NGHE=0
BO=tu-vung
NGUON=kokoro
TAM="$TTS/cosy-tam"
CHI_CHAM=0
ARGS=()
CHAM_ARGS=()
while [[ $# -gt 0 ]]; do
  case "$1" in
    --nghe) NGHE=1 ;;
    --bo) BO="$2"; shift ;;
    --ra) RA="$2"; shift ;;
    --nguon) NGUON="$2"; shift ;;
    --tam) TAM="$2"; shift ;;
    --chi-cham) CHI_CHAM=1 ;;
    --chi) ARGS+=("$1" "$2"); CHAM_ARGS+=("$1" "$2"); shift ;;
    *) ARGS+=("$1") ;;
  esac
  shift
done

S="$ROOT/.claude/skills/tai-nguyen/scripts"
if [[ "$BO" == thoai ]]; then
  [[ "$NGUON" == kokoro ]] || { echo "--bo thoai: chỉ nguồn kokoro" >&2; exit 1; }
  [[ "$RA" == "$ROOT/design/am/tu-vung" ]] && RA="$ROOT/design/am/thoai"
  DS="$TTS/am-thoai.tsv"
  (cd "$ROOT/web" && node scripts/am-thoai-list.mjs --ra "$DS")
  "$PY" "$S/am_tu.py" --ds "$DS" --ra "$RA" --phang "${ARGS[@]}"
  # âm tiết đơn Kokoro đọc gần phẳng → ép đường thanh chuẩn (am_thanh.py, pyworld của venv CosyVoice); bản gốc giữ ở $TTS/thoai-goc
  CPY="$TTS/cosyvoice/venv/Scripts/python.exe"
  if [[ -x "$CPY" ]]; then
    mkdir -p "$TTS/thoai-goc"
    for f in "$RA"/thanh-*.mp3; do grep -q "^$(basename "$f") $(stat -c %Y "$f")\$" "$RA/thanh-ep.txt" 2>/dev/null || cp "$f" "$TTS/thoai-goc/"; done
    "$CPY" "$S/am_thanh.py" --ra "$RA"
  else
    echo "CẢNH BÁO: chưa có $CPY (pyworld) — âm tiết Nghe thanh chưa ép đường thanh, thanh có thể phẳng" >&2
  fi
  [[ $NGHE == 1 ]] && "$PY" "$S/am_nghe.py" --ds "$DS" --ra "$RA" --phang
  du -sh "$RA" 2>/dev/null || true
  echo "Xong. Chép vào app: cd web && npm run am (build tự chạy). Nghe duyệt: design/am/mau-nghe.md"
  exit 0
fi
[[ "$BO" == tu-vung ]] || { echo "--bo: tu-vung | thoai" >&2; exit 1; }
DS="$TTS/am-list.tsv"
(cd "$ROOT/web" && node scripts/check-tu.mjs --am-list --ra "$DS")
case "$NGUON" in
  kokoro) "$PY" "$S/am_tu.py" --ds "$DS" --ra "$RA" "${ARGS[@]}" ;;
  cosyvoice)
    CPY="$TTS/cosyvoice/venv/Scripts/python.exe"
    [[ -x "$CPY" ]] || { echo "Chưa cài CosyVoice ở $TTS/cosyvoice (venv + repo + models/CosyVoice2-0.5B)" >&2; exit 1; }
    export MODELSCOPE_CACHE="$TTS/cosyvoice/ms"
    [[ $CHI_CHAM == 1 ]] || "$CPY" "$S/am_cosy.py" --ds "$DS" --ra "$TAM" "${ARGS[@]}"
    "$PY" "$S/am_cham.py" --ds "$DS" --tam "$TAM" --dich "$RA" "${CHAM_ARGS[@]}"
    ;;
  *) echo "--nguon: kokoro | cosyvoice" >&2; exit 1 ;;
esac
[[ $NGHE == 1 ]] && "$PY" "$ROOT/.claude/skills/tai-nguyen/scripts/am_nghe.py" --ds "$DS" --ra "$RA"
du -sh "$RA/tu" "$RA/cau" 2>/dev/null || true
echo "Xong. Chép vào app: cd web && npm run am (build tự chạy). Nghe duyệt: design/am/mau-nghe.md"
