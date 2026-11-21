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
