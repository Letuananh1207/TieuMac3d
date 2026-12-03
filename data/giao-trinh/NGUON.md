# Nguồn danh mục từ giáo trình (`web/src/zones/giaoTrinh/hskK4.ts`)

| Dữ liệu | Nguồn | Lấy gì |
|---|---|---|
| `GIAO_TRINH_HSK4` (20 bài) | 《新HSK教程 4》 上 / 下 (*New HSK Course 4A / 4B*), chủ biên 郭风岚, 外语教学与研究出版社 (Foreign Language Teaching and Research Press, FLTRP), 2025 — sách người dùng cung cấp (2026-12-04, V-320) | chỉ **danh mục từ mới theo bài**: chữ + pinyin + số bài, chép tay từ bảng 词语表 / 专有名词 cuối mỗi quyển; dấu "*" (vượt đề cương cấp 4) → `VUOT_CUONG` |

- **Không** chép vào repo: tệp PDF, bài khoá, hội thoại, bài tập, giải thích ngữ pháp, hình, nghĩa tiếng Anh của sách. Danh mục từ
  theo bài là dữ kiện ngắn, dùng để xếp từ ôn theo bài.
- Tên bài tiếng Việt trong `hskK4.ts` là **tự dịch ngắn**. Nghĩa, câu ví dụ của từ lấy từ sổ tự soạn `web/src/zones/sach/hsk30-*.ts`;
  187 từ chưa có trong sổ (`THIEU`) soạn đủ ở sổ mở rộng `web/src/zones/giaoTrinh/hskK4Them.ts` (V-321): nghĩa + câu ví dụ
  **tự soạn** (không chép câu sách), cấp HSK 3.0 đối chiếu `data/hsk30/hsk30.tsv`.
- Sách theo đề cương **HSK mới (3.0, GF0025-2021)** cấp 4 "có mở rộng" (lời nói đầu sách) — không phải *HSK Standard Course* (HSK 2.0, BLCU).
