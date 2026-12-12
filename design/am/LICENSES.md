# Giấy phép âm thanh (`design/am/`)

Âm phát âm từ vựng (R-AM-5) — kế hoạch `docs/tasks/2026-11-17-hoc-tu-vung.md` gđ 2, người dùng chọn 2026-11-21:
**giọng máy TTS mã nguồn mở, MP3 đóng gói sẵn, app chạy offline** (phương án A). Sinh trên máy người dùng bằng
`bash .claude/skills/tai-nguyen/scripts/am-tu.sh` (Python riêng ngoài repo `C:/ai3d/tts/`), không gửi dữ liệu đi đâu.

| Thư mục | Công cụ + phiên bản | Ngày | Giấy phép |
|---|---|---|---|
| `tu-vung/tu/*.mp3`, `tu-vung/cau/*.mp3` (từ HSK 1–2 + từ sổ Quanh ta và câu ví dụ) — các tệp có cột nguồn `kokoro` trong `tu-vung/bao-cao.tsv` (48 tệp từ 2026-11-22) | **Kokoro-82M-v1.1-zh** (`hexgrad/Kokoro-82M-v1.1-zh`, gói `kokoro` 0.9.4, giọng xem `mau-nghe.md`) + chữ → âm vị **misaki[zh]** 0.9.4 (jieba, pypinyin); đối chiếu pinyin sổ `web/src/zones/sach/hsk*.ts`; hậu kỳ numpy + **ffmpeg** (libmp3lame, mono 24 kHz) | 2026-11-21 | Model + giọng: **Apache-2.0** (model card: dữ liệu tiếng Trung do LongMaoData cấp phép tự do cho người huấn luyện). Apache-2.0 không hạn chế dùng âm do model sinh ra — được đóng gói trong app, kể cả thương mại. misaki: Apache-2.0; jieba, pypinyin: MIT. ffmpeg chỉ là công cụ chuyển định dạng (không vào app) |
| `tu-vung/tu/*.mp3`, `tu-vung/cau/*.mp3` — các tệp có cột nguồn `cosyvoice` trong `tu-vung/bao-cao.tsv` (thay bản Kokoro khi máy chấm đạt, V-20261122-207) | **CosyVoice 2** (`CosyVoice2-0.5B` của FunAudioLLM / Alibaba Tongyi, repo `FunAudioLLM/CosyVoice` commit `074ca6d`, chạy CPU offline ở `C:/ai3d/tts/cosyvoice/`), nhái giọng (zero-shot) bằng **giọng mẫu `asset/zero_shot_prompt.wav` có sẵn trong repo CosyVoice** (lời mẫu "希望你以后能够做的比我还好呦。"); `am_cosy.py` + cùng hậu kỳ numpy + ffmpeg | 2026-11-22 | Mã + model: **Apache-2.0** (repo `LICENSE`; trang model ModelScope `iic/CosyVoice2-0.5B` ghi apache-2.0). Âm sinh ra không bị giới hạn — được đóng gói trong app, kể cả thương mại. Giọng mẫu là tệp mẫu đi kèm repo Apache-2.0; repo không ghi người đọc là ai — nếu cần chắc chắn về quyền giọng (thương mại lớn), thay bằng giọng mẫu tự thu (`--mau <wav> --mau-chu <lời>`) rồi sinh lại |

Không vào app: **sherpa-onnx** (Apache-2.0) + **Paraformer-zh** (`sherpa-onnx-paraformer-zh-2024-03-09`, giấy phép model
FunASR) — chỉ dùng để máy "nghe" soát (`am-tu.sh --nghe` → `tu-vung/nghe-kiem.tsv`) và máy chấm bản CosyVoice
(`am_cham.py`, cùng librosa ISC để đo đường cao độ).

Đã cân nhắc, không dùng: MeloTTS-ZH (MIT — một giọng nữ, thử cùng cách soát không hơn Kokoro); TTS dữ liệu Baker / CSMSC (chỉ phi thương mại); F5-TTS, Spark-TTS, ZipVoice
(model hoặc dữ liệu Emilia giấy phép phi thương mại).

## Âm thoại truyện Hồi 1 (`thoai/*.mp3` — R-AM-11, V-363)

Cùng công cụ + giấy phép như dòng Kokoro ở bảng trên (**Kokoro-82M-v1.1-zh**, Apache-2.0; misaki, ffmpeg), sinh 2026-12-12 bằng
`am-tu.sh --bo thoai`. 16 âm tiết `thanh-*.mp3` + `hoi1-bon-thanh.mp3` thêm bước thay đường cao độ bằng vocoder **WORLD**
(`pyworld`, MIT — chỉ là công cụ xử lý, không vào app; `am_thanh.py`). Được đóng gói trong app, kể cả thương mại.

## Ngâm đọc bia Vườn Bia (`bia/*.mp3` — R-AM-8, V-329)

**Giọng người thật**, bản ghi **phạm vi công cộng** của LibriVox (người đọc tình nguyện — *Luận Ngữ* đọc tiếng Trung:
Huang Hsin-Yu, HC, Jc Guan; *Đường thi tam bách thủ quyển 5*: wxxw5775). Chỉ cắt đoạn + chuẩn hoá âm lượng bằng ffmpeg.
Từng tệp: nguồn, người đọc, đoạn cắt, link — `bia/NGUON.md`. Được đóng gói trong app, kể cả thương mại; không buộc ghi công.
