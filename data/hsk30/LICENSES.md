# Giấy phép dữ liệu `data/hsk30/`

| Tệp | Nguồn | Giấy phép | Lấy gì |
|---|---|---|---|
| `hsk30.tsv` | [ivankra/hsk30](https://github.com/ivankra/hsk30) `hsk30.csv` (bản lấy 2026-11-23, nhánh `master`) | MIT — © 2023 Ivan Krasilnikov, © 2021 Shawky, © 2021 Pleco Inc. (toàn văn: `LICENSE-ivankra-hsk30.txt`) | chỉ **mã nguồn (ID), chữ, pinyin, cấp, loại từ**, biến thể / từ ví dụ của tiền–hậu tố |

- Gốc của danh sách: bảng chuẩn 《国际中文教育中文水平等级标准》 GF0025-2021 (Bộ Giáo dục CHND Trung Hoa, 2021) — văn bản nhà nước,
  danh sách từ là dữ kiện. Kho ivankra/hsk30 số hoá từ elkmovie/hsk30 và shawkynasr/HSK-official-Query-System (đều MIT).
- **Không** lấy cột `Traditional`, `CEDICT` (khoá CC-CEDICT — CC BY-SA) hay nghĩa nào. Nghĩa tiếng Việt + câu ví dụ trong
  `web/src/zones/sach/hsk30-*.ts` là **tự soạn** (R-TU-4).
- Đổi dạng (một lần): cột `pinyin` = `WebPinyin` của nguồn (pinyin trang HSK, có biến điệu 一 / 不) bỏ `∥` / `·`, mục nhiều dạng
  (`爸爸|爸`, `有（一）些`) lấy dạng đầu, dạng còn lại ghi `bien_the`; tiền / hậu tố (`子（桌子）`) ghi từ ví dụ ở `vi_du`; cấp
  `7-9` ghi `7`. Đếm: 500 · 772 · 973 · 1 000 · 1 071 · 1 140 · 5 636 = **11 092** (khớp bảng chuẩn).
- App không bao giờ tải mạng: tệp này chỉ để `npm run tu:check` đối chiếu lúc build.
