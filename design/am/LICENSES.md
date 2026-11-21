# Giấy phép âm thanh (`design/am/`)

Âm phát âm từ vựng (R-AM-5) — kế hoạch `docs/tasks/2026-11-17-hoc-tu-vung.md` gđ 2, người dùng chọn 2026-11-21:
**giọng máy TTS mã nguồn mở, MP3 đóng gói sẵn, app chạy offline** (phương án A). Sinh trên máy người dùng bằng
`bash .claude/skills/tai-nguyen/scripts/am-tu.sh` (Python riêng ngoài repo `C:/ai3d/tts/`), không gửi dữ liệu đi đâu.

| Thư mục | Công cụ + phiên bản | Ngày | Giấy phép |
|---|---|---|---|
| `tu-vung/tu/*.mp3` (304 từ HSK 1–2), `tu-vung/cau/*.mp3` (304 câu ví dụ) | **Kokoro-82M-v1.1-zh** (`hexgrad/Kokoro-82M-v1.1-zh`, gói `kokoro` 0.9.4, giọng xem `mau-nghe.md`) + chữ → âm vị **misaki[zh]** 0.9.4 (jieba, pypinyin); đối chiếu pinyin sổ `web/src/zones/sach/hsk*.ts`; hậu kỳ numpy + **ffmpeg** (libmp3lame, mono 24 kHz) | 2026-11-21 | Model + giọng: **Apache-2.0** (model card: dữ liệu tiếng Trung do LongMaoData cấp phép tự do cho người huấn luyện). Apache-2.0 không hạn chế dùng âm do model sinh ra — được đóng gói trong app, kể cả thương mại. misaki: Apache-2.0; jieba, pypinyin: MIT. ffmpeg chỉ là công cụ chuyển định dạng (không vào app) |

Không vào app: **sherpa-onnx** (Apache-2.0) + **Paraformer-zh** (`sherpa-onnx-paraformer-zh-2024-03-09`, giấy phép model
FunASR) — chỉ dùng để máy "nghe" soát (`am-tu.sh --nghe` → `tu-vung/nghe-kiem.tsv`).

Đã cân nhắc, không dùng: MeloTTS-ZH (MIT — một giọng nữ, thử cùng cách soát không hơn Kokoro); CosyVoice (Apache-2.0 —
nặng, cài trên Windows khó, chạy CPU chậm); TTS dữ liệu Baker / CSMSC (chỉ phi thương mại); F5-TTS, Spark-TTS, ZipVoice
(model hoặc dữ liệu Emilia giấy phép phi thương mại).
