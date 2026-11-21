# Nghe duyệt âm từ vựng — 10 từ mẫu

**Đã duyệt** — người dùng nghe mẫu 2026-11-21: "Đạt, gộp vào game" (bộ âm giọng `zf_001`, V-149).

Âm sinh bằng Kokoro-82M-v1.1-zh, giọng nữ `zf_001` (V-149, 2026-11-21; giấy phép `LICENSES.md`). Mở file bằng trình
nghe nhạc bất kỳ (Windows: bấm đúp). Mẫu chọn ở chỗ máy đọc **dễ sai thanh**: 一, 不 (biến điệu), 了 / 的 (thanh nhẹ),
儿 hoá, 3 + 3, thanh nhẹ cuối từ.

| # | Từ | Pinyin sổ | Âm từ | Âm câu ví dụ | Nghe xem |
|---|---|---|---|---|---|
| 1 | 一 | yī | `design/am/tu-vung/tu/4e00.mp3` | `design/am/tu-vung/cau/4e00.mp3` (我有一个女儿。) | từ: thanh 1 ngang; câu: "yí gè" |
| 2 | 不 | bù | `design/am/tu-vung/tu/4e0d.mp3` | `design/am/tu-vung/cau/4e0d.mp3` (我不喝茶。) | thanh 4 rơi |
| 3 | 不客气 | bú kèqi | `design/am/tu-vung/tu/4e0d-5ba2-6c14.mp3` | `design/am/tu-vung/cau/4e0d-5ba2-6c14.mp3` | "bú" lên (biến điệu trước thanh 4), "qi" nhẹ |
| 4 | 了 | le | `design/am/tu-vung/tu/4e86.mp3` | `design/am/tu-vung/cau/4e86.mp3` (我吃饭了。) | thanh nhẹ, "le" không phải "liǎo" |
| 5 | 的 | de | `design/am/tu-vung/tu/7684.mp3` | `design/am/tu-vung/cau/7684.mp3` (这是我的书。) | thanh nhẹ, không phải "dí / dì" |
| 6 | 一点儿 | yìdiǎnr | `design/am/tu-vung/tu/4e00-70b9-513f.mp3` | `design/am/tu-vung/cau/4e00-70b9-513f.mp3` | "yì" + 儿 hoá "diǎnr" (một âm tiết, không "diǎn ér") |
| 7 | 哪儿 | nǎr | `design/am/tu-vung/tu/54ea-513f.mp3` | `design/am/tu-vung/cau/54ea-513f.mp3` (你去哪儿？) | 儿 hoá, thanh 3 |
| 8 | 女儿 | nǚ'ér | `design/am/tu-vung/tu/5973-513f.mp3` | `design/am/tu-vung/cau/5973-513f.mp3` | **hai** âm tiết (không 儿 hoá) |
| 9 | 谢谢 | xièxie | `design/am/tu-vung/tu/8c22-8c22.mp3` | `design/am/tu-vung/cau/8c22-8c22.mp3` | "xie" sau đọc nhẹ |
| 10 | 水果 | shuǐguǒ | `design/am/tu-vung/tu/6c34-679c.mp3` | `design/am/tu-vung/cau/6c34-679c.mp3` | 3 + 3 → "shuí guǒ" |

Thấy từ nào sai: báo tên từ — Claude sửa pinyin sổ (nếu sổ sai) hoặc sinh lại
`bash .claude/skills/tai-nguyen/scripts/am-tu.sh --chi <tên tệp> --ghi-de` (thử giọng khác: `--giong zf_019`).
Cả bộ: 304 từ trong `tu-vung/tu/`, 304 câu trong `tu-vung/cau/` (tên tệp = mã điểm chữ — tra bằng `npm run tu:am-list`).
Máy soát sơ: `tu-vung/bao-cao.tsv` (chỗ máy đọc theo pinyin sổ), `tu-vung/nghe-kiem.tsv` (máy nghe lại — dòng đầu là
đáng ngờ nhất, nên nghe trước).

## So nguồn 2026-11-22

**Chờ người dùng nghe chọn** (V-20261122-207) — người dùng báo âm hiện tại "rất tệ": giọng máy, sai thanh / sai âm.
Bộ âm game (`tu-vung/`) **chưa đổi**.

Trang nghe so: **`C:/ai3d/tts/so/index.html`** (mở bằng trình duyệt, bấm đúp; MP3 nằm cạnh, ngoài repo). 10 từ:
一, 不, 了, 得, 觉得, 东西, 谢谢, 老师, 喜欢, 朋友. Mỗi từ có âm từ và âm câu ví dụ của sổ. Tất cả qua cùng hậu kỳ như bộ âm
game (cắt lặng, RMS -18 dBFS, MP3 mono 24 kHz 48 kbps). Công cụ sinh: `C:/ai3d/tts/so-tool/`.

| Cột | Nguồn | Chạy | Máy nghe đúng chữ (20 file) | Điều khoản |
|---|---|---|---|---|
| Kokoro (đang dùng) | Kokoro-82M-v1.1-zh, `zf_001`, offline | có sẵn | 13 (+1 đúng âm) | Apache-2.0 |
| Microsoft Xiaoxiao | `edge-tts` 7.3.1, `zh-CN-XiaoxiaoNeural` (nữ), `-10%` | được | 17 (+1) | dịch vụ đọc của Edge, xem dưới |
| Microsoft Yunxi | `edge-tts`, `zh-CN-YunxiNeural` (nam), `-10%` | được | 18 (+1) | như trên |
| CosyVoice 2 | CosyVoice2-0.5B, nhái giọng mẫu của repo, CPU | được (không có GPU NVIDIA; ~15–200 s mỗi file) | 19 | Apache-2.0 (mã + model) |
| MeloTTS (thêm) | MeloTTS zh_en qua sherpa-onnx, đã có trên máy | được, nhưng **cắt cụt từ ngắn** (0,05–0,3 s) | 8 | MIT |

Máy nghe là Paraformer-zh offline; đó chỉ là lọc sơ. Đường cao độ (F0) của âm từ, xem sơ:
- **Microsoft** đúng sách nhất: 老师 "lǎo" thấp rồi "shī" ngang cao; 喜欢 / 谢谢 / 东西 có âm sau nhẹ, hạ xuống. Sai chỗ
  trợ từ đứng một mình: 得 đọc như "dé / děi", Xiaoxiao đọc 了 nghe như "la". Khi nằm trong câu thì đúng. Không ép được
  pinyin (edge-tts không nhận SSML phoneme).
- **Kokoro** đọc theo pinyin sổ (đúng âm tiết), nhưng đường thanh nhoè: 喜欢 "xǐ" bắt đầu cao (giống thanh 4), 一 không phẳng.
  Có câu bị dính tiếng lạ: 谢谢你 máy nghe ra "不谢谢你", 我吃饭了 máy nghe ra "…冷". Đây là chỗ "giọng máy".
- **CosyVoice 2** tự nhiên, câu rõ nhất. Âm từ đứng một mình hay cao giọng lên cuối như câu hỏi: 了 / 得 vút +7 → +12
  bán cung, 不 đi lên (đáng lẽ rơi). Sinh chậm trên CPU, cả bộ 608 file mất vài giờ.

Điều khoản `edge-tts`: gói (LGPL-3.0) gọi dịch vụ đọc trực tuyến của trình duyệt Edge, không phải API có hợp đồng.
Dùng thương mại hoặc phát hành âm trong app thì nên mua **Azure AI Speech** (cùng giọng neural, có điều khoản cho phép).
Chỉ gửi chữ Hán từ vựng lên mạng lúc sinh; app vẫn offline.
