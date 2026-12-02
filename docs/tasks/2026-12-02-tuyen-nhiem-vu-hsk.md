# Tuyến nhiệm vụ theo mục tiêu HSK (V-281)
- Yêu cầu: "game đang thiếu **tuyến nhiệm vụ**, tôi muốn tuyến nhiệm vụ liên quan đến **mục tiêu HSK** mà người dùng lựa chọn"
  (người dùng 2026-12-02). Đã chốt cùng người dùng:
  - **Chọn mục tiêu**: Mặc Ông hỏi trong game (lựa chọn trong khung thoại có sẵn); nhiệm vụ đầu tiên là gặp Mặc Ông; mục tiêu
    HSK 1 / 2 / 3 / 4 / 5 / 6 / 7–9; đổi lại được sau, cũng qua Mặc Ông. Hiện chưa lưu mục tiêu nào.
  - **Loại nhiệm vụ**: **nhiệm vụ chính theo chương** (Bộ thủ → từng cấp HSK tới đúng mục tiêu: học buổi, chơi trò ở vùng của cấp,
    qua bài kiểm tra cuối cấp…) + **nhiệm vụ phụ của NPC** (việc nhỏ gắn từ vựng cấp của vùng). **Không** nhiệm vụ hằng ngày.
  - **Giao diện**: NPC giao qua thoại + **sổ nhiệm vụ** (nút trên thanh công cụ — đang làm / xong) + **dấu chỉ đường** ("!" / "?"
    trên đầu NPC, đánh dấu trên bản đồ nhỏ / lớn, có thể mũi tên hướng). Giao diện mới → phiếu
    [docs/phieu_thiet_ke/2026-12-02-nhiem-vu.md](../phieu_thiet_ke/2026-12-02-nhiem-vu.md), không dựng tạm.
  - **Thưởng**: **danh hiệu** (hiện dưới tên nhân vật, theo cấp đã qua). **Cách hiểu của kế hoạch này (người dùng xác nhận khi
    duyệt):** Văn tiền, điểm trò, đồ… **tạm để sau** — đợt này nhiệm vụ chỉ cho danh hiệu (chính) và lời cảm ơn của NPC (phụ).
- Loại: thêm tính năng (luật + dữ liệu + lưu + cầu nối + thoại; giao diện chờ thiết kế) · Cỡ: **lớn** · Trạng thái: **đang làm** (duyệt 2026-12-02 — đợt 1 + 2 + 3 làm xong (đợt 3 áp thiết kế 2026-12-02.1, chờ thử máy), đợt 4 chờ nội dung)
- Bối cảnh: học theo vùng (V-261 — `docs/tasks/2026-11-23-hoc-theo-vung.md`): Khởi Nguyên Trấn = 214 bộ thủ (khoá Bộ thủ ở Học
  Đường), Thung Trúc Gió Hát HSK 1–2, Chợ Đêm Đèn Hoa HSK 3, Long Cung HSK 4, Rừng Nấm Tiên HSK 5, Đỉnh Hạc Bay HSK 6, Thành Cát
  Ngủ Quên HSK 7–9 (HSK 3.0); **không khoá vùng / khoá học** (R-HANH-1, R-LOP-2) — tuyến nhiệm vụ **chỉ dẫn đường**, không khoá gì.
- Lịch sử cần nhớ: nhiệm vụ hằng ngày 日課榜 (2026-11-13) đã bỏ ở V-206 — khoá lưu cũ `nhiem-vu.ngay-xong` **cất, không đọc, không
  dùng lại tên** (R-TU-5). Nút "Nhiệm vụ" trên thanh công cụ đã đổi thành "Sổ từ" ở V-153 (R-THANH-1) — xem điểm quyết định Q1.

## Quyết định (người dùng duyệt 2026-12-02)

- **Q0**: thưởng **chỉ danh hiệu**; Văn tiền / đồ làm sau.
- **Q1 — khác đề xuất**: **không thêm nút thứ 6** trên thanh công cụ. Thay bằng **"Khung nhiệm vụ góc màn"**: một khung nhỏ luôn hiện
  việc đang theo dõi ở góc màn (kiểu game nhập vai), chạm → mở sổ nhiệm vụ. Giao diện mới → phiếu `2026-12-02-nhiem-vu` (đã sửa theo
  hướng này), không dựng tạm. Luật R-NHIEM-11 (chờ thiết kế).
- **Q2 … Q10**: theo đề xuất — chọn mục tiêu 3 trang thoại; danh hiệu thang khoa cử; chương HSK 4 bước ⑥ = 30 sao; chủ trò không thêm
  lựa chọn vượt khung (việc thay chỗ "Cách chơi"); luật một nguồn TS, Flutter chỉ lưu; việc phụ chưa thưởng; việc phụ cấp > mục tiêu
  không "!"; mũi tên chỉ khi bấm "Theo dõi"; chương Bộ thủ có trong mọi tuyến ("Thi ngay" đạt → xong cả chương).
- **Chỉnh khi làm** (không đổi ý duyệt): bước "bán 5 măng" → **"Bán măng cho Măng bà bà"** (một lần — `MangState` không đếm số đã bán,
  ghi sự kiện `ban-mang` khi chọn "Bán măng"); chương chờ nội dung = chương có **bước kiểm tra Sắp có** (thay "toàn Sắp có"), không chặn
  chương sau; Flutter kiểm **dạng mã** (không giữ bảng mã chép từ TS — đúng Q6 "chỉ lưu"); khung thoại NPC thường được thêm 1 lựa chọn
  (tối đa 4, như "Đổi quà"); chọn mục tiêu lần đầu trả luôn Chương 0 (danh hiệu "Đệ tử nhập môn").

## Hiện trạng nội dung (để biết chương nào làm được ngay)

| Cấp / vùng | Khoá học (R-LOP-2) | Dữ liệu từ | Trò ở vùng | NPC ở vùng | Chương làm được? |
|---|---|---|---|---|---|
| Bộ thủ · Khởi Nguyên Trấn | **có** (36 buổi + kiểm tra) | 214 bộ (`zones/boThu/`) | Cờ caro (Kỳ Muội — không theo cấp) | 9 NPC (`scene.json`) | **đủ** |
| HSK 1 · Thung Trúc | **có** (25 buổi + kiểm tra) | `hsk30-1.ts` | Đàn cầm, Hái măng (không phải trò từ vựng) — **chưa có trò từ vựng HSK 1** | Măng bà bà (`truc-ong`), Cầm Nương (`cam-nu`) | **đủ** (bước trò từ vựng "Sắp có") |
| HSK 2 · Thung Trúc | **có** (25 buổi + kiểm tra) | `hsk30-2.ts` | như trên | như trên | **đủ** (như trên) |
| HSK 3 · Chợ Đêm Đèn Hoa | Đang biên soạn | `hsk30-3.ts` (~970 từ) | **chưa** | **chưa** (`giang-nam.json` không có NPC) | **chờ nội dung** (chỉ "đến vùng" + Sổ từ) |
| HSK 4 · Long Cung | Đang biên soạn | `hsk30-4.ts` (1 000 từ) | **4 trò** (Câu cá, Đưa cá, Xâu ngọc, Mò ngọc) | Quy Thừa Tướng, Cua Tướng, Long Nữ, Tôm Binh Tuần Biển | **một phần** (trò làm được; kiểm tra cuối cấp chờ khoá HSK 4) |
| HSK 5 · Rừng Nấm Tiên | Đang biên soạn | **chưa** | chưa | chưa | **chờ nội dung** |
| HSK 6 · Đỉnh Hạc Bay | Đang biên soạn | **chưa** | chưa | chưa | **chờ nội dung** |
| HSK 7–9 · Thành Cát Ngủ Quên | Đang biên soạn | **chưa** | chưa | chưa | **chờ nội dung** |

## Mô hình dữ liệu nhiệm vụ

**Một tuyến chính = các chương; chương = các bước; nhiệm vụ phụ = một NPC + 1–2 bước.** Tiến độ của phần lớn bước **tính ra từ tiến
độ đã có** (khoá học, Sổ từ, sao trò, điểm trò…), không ghi riêng — nên **người chơi đã làm trước thì bước tự xong** (người cũ có
chứng chỉ HSK 1 mở sổ là thấy chương HSK 1 xong hết, chỉ còn "Về báo Mặc Ông").

```ts
// web/src/zones/nhiemVu/kieu.ts (thuần)
type Cap = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7;            // 0 = Bộ thủ, 7 = HSK 7–9 — trùng mã khoá trên cầu nối (R-LOP-2)
type MucTieu = 1 | 2 | 3 | 4 | 5 | 6 | 7;             // chưa chọn = null

type Buoc =                                            // mỗi bước một điều kiện
  | { loai: 'gap'; npc: string; canh: string }         // nói chuyện với NPC (sự kiện — ghi khi mở thoại)
  | { loai: 'muc-tieu' }                               // đã chọn mục tiêu (Mặc Ông)
  | { loai: 'den'; canh: string }                      // đến cảnh (sự kiện — ghi khi vào cảnh, từ ngày có tính năng)
  | { loai: 'dang-ky'; cap: Cap }                      // đã đăng ký khoá (hoặc đã có chứng chỉ) — getCourse
  | { loai: 'hoc-buoi'; cap: Cap; so: number }         // đã học ≥ so buổi của khoá — getCourse / tu-vung.bai
  | { loai: 'thi'; cap: Cap }                          // có chứng chỉ cấp (thi thường hay "Thi ngay") — R-LOP-5
  | { loai: 'nhat-tu'; cap: Cap; so: number }          // Sổ từ có ≥ so từ đã nhặt của cấp — R-VAT-8
  | { loai: 'nhat'; tu: string[] }                     // đã nhặt đúng các từ này (chạm vật / học bài) — R-VAT-8
  | { loai: 'tro'; tro: TroMa; cap: Cap; qua: number } // trò từ vựng: đã qua màn `qua` (≥ 1 sao) — tro.sao (R-TRO-3)
  | { loai: 'sao'; tro: TroMa; cap: Cap; so: number }  // tổng sao của trò ở cấp ≥ so
  | { loai: 'diem'; tro: DiemMa; so: number }          // quỹ điểm trò (tổng) ≥ so — diem.tro (R-DIEM-4) — Cờ caro, Đàn cầm
  | { loai: 'mang'; so: number }                       // đã bán ≥ so măng từ lúc nhận việc (sự kiện bán — R-MANG)
  | { loai: 'do'; cap: Cap; so: number; nhom?: string[] } // câu đố trong thoại: trả lời đúng `so` câu (sự kiện)
  | { loai: 'bao'; npc: string; canh: string };        // bước cuối: về báo NPC giao (trả việc — sự kiện)

interface Chuong { id: string; cap: Cap; vung: string; giao: string /* npc */; ten: string; danhHieu: string; buoc: Buoc[] }
interface ViecPhu { id: string; npc: string; canh: string; cap: Cap; ten: string; loiNho: string; loiTra: string; buoc: Buoc[] }
```

- **Bước "Sắp có"**: bước nào trỏ tới nội dung chưa có (khoá "Đang biên soạn", trò / NPC / cảnh chưa có — tra bằng bảng "có nội
  dung" trong code: `zones/lopHoc.ts` khoá có bài, `TRO_MA` + cảnh có chỗ vào trò, NPC trong đặc tả) → trạng thái `sap-co`: hiện mờ,
  **không tính** khi xét chương xong — **trừ bước `thi`** (chương phải kết bằng chứng chỉ; kiểm tra chưa có → chương chưa trả được).
- **Thứ tự**: bước hiện theo thứ tự; **bước hiện tại** = bước đầu tiên chưa xong (bỏ qua bước `sap-co`). Bước sau xong trước vẫn
  tính (không bắt làm lại). Bước `bao` chỉ xong khi mọi bước trước đã xong (hoặc `sap-co` trừ `thi`).
- **"Thi ngay" đạt** (R-LOP-4) → mọi bước của chương cấp đó coi như xong (trừ `bao`) — học viên giỏi không bị bắt học lại.
- **Một nguồn luật**: luật tính trạng thái ở **TS** `web/src/zones/nhiemVu/` (thuần, vitest) — vì mọi đầu vào (getCourse, Sổ từ
  `getTuVat`, `getTro`, `getDiem`, `getMang`) web đều đã đọc qua cầu nối, và nhiệm vụ **không đụng tiền** (thưởng là danh hiệu).
  Flutter **chỉ lưu** (mục tiêu, sự kiện, việc phụ đã nhận / trả, chương đã trả, danh hiệu đang đeo) và kiểm dạng. Khác mẫu "Dart
  gốc" của ví / lớp học — xem Q6. Khi nào thưởng có Văn tiền → chuyển phần thưởng sang Dart (như `course.dart`).

## Danh sách chương

Tuyến của người chơi = **Chương 0 + Chương 1 + chương của mọi cấp ≤ mục tiêu**, theo thứ tự. Chương làm **lần lượt**: trả chương
trước (bước `bao`) thì nhận chương sau; chương chưa tới hiện "Chưa mở" trong sổ (đây là khoá của *tuyến*, không khoá nội dung —
khoá học / vùng / trò vẫn mở cho mọi người). Chương toàn bước `sap-co` (chờ nội dung) → **không chặn**: hiện "Sắp có", chương sau mở
luôn.

| # | Chương · vùng | Bước (theo thứ tự) | NPC giao / trả | Danh hiệu khi trả |
|---|---|---|---|---|
| 0 | **Nhập môn** · Khởi Nguyên Trấn | ① Lên Học Đường gặp Mặc Ông (`gap su-phu`) ② Chọn mục tiêu (`muc-tieu`) | tự có khi vào game (Tiểu Mặc nhắc "lên gặp Mặc Ông") / Mặc Ông | **Đệ tử nhập môn** |
| 1 | **Bộ thủ** · Khởi Nguyên Trấn | ① Đăng ký khoá Bộ thủ ② Chạm 5 vật có chữ quanh trấn (`nhat` 水 门 家 茶 书 — từ vật R-VAT-1 có ở trấn; danh sách đúng lấy theo `scene.json` lúc làm) ③ Học 12 buổi ④ Học đủ 36 buổi ⑤ Qua bài kiểm tra Bộ thủ ⑥ Về báo Mặc Ông | Mặc Ông | **Đồng sinh** |
| 2 | **HSK 1** · Thung Trúc Gió Hát | ① Đăng ký HSK 1 ② Đến Thung Trúc Gió Hát, chào Măng bà bà (`gap truc-ong`) ③ Học 10 buổi ④ Nhặt 40 từ HSK 1 vào Sổ từ ⑤ Chơi Đàn cầm một bài với Cầm Nương (`diem dan-cam ≥ 1`) ⑥ *Trò từ vựng HSK 1 ở Thung Trúc — Sắp có* ⑦ Học đủ 25 buổi ⑧ Qua kiểm tra HSK 1 ⑨ Về báo Mặc Ông | Mặc Ông | **Tú tài** |
| 3 | **HSK 2** · Thung Trúc Gió Hát | ① Đăng ký HSK 2 ② Bán măng cho Măng bà bà (sự kiện `ban-mang`) ③ Học 10 buổi ④ Nhặt 40 từ HSK 2 ⑤ *Trò từ vựng HSK 2 — Sắp có* ⑥ Học đủ 25 buổi ⑦ Qua kiểm tra HSK 2 ⑧ Về báo Mặc Ông | Mặc Ông | **Cử nhân** |
| 4 | **HSK 3** · Chợ Đêm Đèn Hoa | ① Đến Chợ Đêm Đèn Hoa ② *Đăng ký HSK 3 — Sắp có* ③ *Gặp chủ trò Chợ Đêm — Sắp có* ④ *Trò từ vựng HSK 3 — Sắp có* ⑤ *Học đủ buổi — Sắp có* ⑥ *Qua kiểm tra HSK 3 — Sắp có* ⑦ Về báo Mặc Ông | Mặc Ông | **Cống sĩ** |
| 5 | **HSK 4** · Long Cung | ① Đến Long Cung, chào Quy Thừa Tướng ② Câu cá qua màn 3 ③ Đưa cá về hang qua màn 3 ④ Xâu chuỗi ngọc qua màn 3 ⑤ Mò ngọc trai qua màn 3 ⑥ Tổng 30 sao ở 4 trò HSK 4 *(hoặc "Nhặt 60 từ HSK 4" — Q4)* ⑦ *Đăng ký + học HSK 4 — Sắp có* ⑧ *Qua kiểm tra HSK 4 — Sắp có (chặn trả chương)* ⑨ Về báo Mặc Ông | Mặc Ông | **Tiến sĩ** |
| 6 | **HSK 5** · Rừng Nấm Tiên | khung như chương 5 (đến vùng · gặp chủ trò · 2–4 trò qua màn 3 · học · kiểm tra · báo) — **toàn Sắp có** | Mặc Ông | **Thám hoa** |
| 7 | **HSK 6** · Đỉnh Hạc Bay | như trên — **toàn Sắp có** | Mặc Ông | **Bảng nhãn** |
| 8 | **HSK 7–9** · Thành Cát Ngủ Quên | như trên — **toàn Sắp có** | Mặc Ông | **Trạng nguyên** |

**Theo mục tiêu** (chương trong tuyến):

| Mục tiêu | Chương | Làm trọn được hôm nay | Danh hiệu cao nhất hôm nay |
|---|---|---|---|
| HSK 1 | 0 · 1 · 2 | cả 3 | Tú tài |
| HSK 2 | 0 · 1 · 2 · 3 | cả 4 | Cử nhân |
| HSK 3 | 0 – 4 | 0–3; chương 4 Sắp có (chỉ "đến vùng") | Cử nhân |
| HSK 4 | 0 – 5 | 0–3; chương 5 làm được ②–⑥, chưa trả được (chờ khoá HSK 4) | Cử nhân |
| HSK 5 / 6 / 7–9 | 0 – 6 / 7 / 8 | như HSK 4; chương 6–8 Sắp có | Cử nhân |

- **Đổi mục tiêu** (qua Mặc Ông, bất cứ lúc nào): lên cao → thêm chương ở cuối; xuống thấp → chương vượt mục tiêu **ẩn khỏi "Đang
  làm"**, chương đã trả **giữ** (cả danh hiệu); chương đang dở vượt mục tiêu → ẩn, tiến độ vẫn tính lại được khi nâng mục tiêu (vì
  phần lớn tính từ tiến độ học). Trả xong chương cuối của mục tiêu → Mặc Ông chúc mừng + gợi ý "nâng mục tiêu?" (lựa chọn trong thoại).
- **Chưa chọn mục tiêu**: tuyến chỉ có Chương 0.
- Danh hiệu theo **khoa cử cổ** (đọc ra thứ bậc, tiếng Việt — R-HUD-4); sổ nhiệm vụ ghi kèm "(qua HSK n)". Tên khác → Q3.

## Nhiệm vụ phụ mẫu (NPC đang có — 2–3 việc / NPC, từ vựng cấp của vùng)

- **Nhận / trả qua thoại**: NPC có việc → thêm lựa chọn **"Có việc gì cần giúp không?"** vào thoại (giữ "Tạm biệt" — R-NPC-12);
  NPC kể việc → "Để cháu / đệ giúp" (nhận) · "Để sau". Đủ điều kiện → quay lại NPC, lựa chọn **"Việc … xong rồi"** → lời cảm ơn
  (`loiTra`), việc vào mục Xong. Việc của một NPC mở **lần lượt** (xong việc 1 mới có việc 2). Không giới hạn số việc đang nhận.
- **Câu đố trong thoại** (`do`, không cần màn mới): NPC hỏi bằng khung thoại có sẵn — câu hỏi dạng R-TU-2 a / d (chữ → nghĩa, nghĩa →
  chữ, dựng bằng `cauHoi`), **3 lựa chọn đáp án** (khung thoại chỉ có tối đa 3 lựa chọn — câu đố không có "Tạm biệt"; rời đi = ra xa
  / nút đóng, câu đố huỷ, hỏi lại từ đầu — Q5). Sai → NPC nhắc pinyin + nghĩa, hỏi câu khác; đúng đủ `so` câu → bước xong. Từ lấy
  trong `nhom` (nếu có) hoặc toàn cấp, ưu tiên từ đã nhặt.
- Từ trong bảng dưới là **gợi ý nhóm từ**; lúc làm soát lại với sổ HSK 3.0 (`hsk30-*.ts`) — từ không đúng cấp thì thay từ cùng chủ đề.

| NPC · nơi | Cấp | Việc 1 | Việc 2 | Việc 3 |
|---|---|---|---|---|
| Tiểu Mặc · trấn | Bộ thủ / HSK 1 (từ trên vật) | **Đi tìm chữ**: chạm 3 vật có chữ 水 · 门 · 茶 (`nhat`) | **Đố bộ thủ**: đúng 3 câu bộ thủ đã học (`do cap 0`) | — |
| Mặc Ông · Học Đường | Bộ thủ | **Ôn bộ thủ**: đúng 5 câu bộ thủ (`do cap 0`) | — | — |
| Tiểu nhị · trà lâu | HSK 1 | **Gọi món cho khách**: đố 3 câu đồ uống / ăn (茶 水 喝 吃 饭) | **Đếm chén**: đố 3 câu số đếm (一…十) | — |
| Kỳ Muội · Kỳ Văn Uyển | HSK 1 | **Đấu một ván**: chơi một ván Cờ caro (`diem co ≥ 1`) | **Nhớ số quân**: đố 3 câu số đếm | — |
| La đại thúc · Truyền Tống Đài | HSK 1–2 | **Lần đầu xuất hành**: đến Thung Trúc Gió Hát (`den`) | **Hỏi đường**: đố 3 câu phương hướng (东 西 南 北 左 右) | **Thăm biển**: đến Long Cung |
| Thư cô nương · Tàng Thư Các | HSK 1 | **Sách thất lạc**: nhặt 书 · 字 · 学习 (`nhat`) | **Đố chữ học đường**: đố 3 câu (老师 学生 学校) | — |
| Lão Canh · đi quanh trấn | HSK 1 | **Hỏi giờ**: đố 3 câu giờ giấc (点 分 早上 晚上 今天) | — | — |
| Tô đại nương · tiệm may | HSK 1–2 | **Màu vải**: đố 3 câu màu (红 白 黑 颜色) | **Đồ mặc**: đố 3 câu (衣服 穿 买) | — |
| Phúc đại thúc · Tạp hoá | HSK 1 | **Kiểm hàng**: đố 3 câu tiền / mua bán (块 钱 买 卖 多少) | **Nhặt hàng**: chạm 3 vật có chữ ở phố | — |
| Măng bà bà · Thung Trúc | HSK 1–2 | **Hái măng giúp bà**: bán măng cho bà (`su ban-mang`) | **Tên rau quả**: đố 3 câu (菜 水果 米饭) | **Mưa chiều**: đố 3 câu thời tiết (天气 下雨 冷 热) |
| Cầm Nương · Thung Trúc | HSK 1–2 | **Tri âm**: một bài Đàn cầm theo bài (`diem dan-cam`) | **Lời bài hát**: đố 3 câu (唱歌 听 音乐) | — |
| Quy Thừa Tướng · Long Cung | HSK 4 | **Cá cho Long Vương**: Câu cá đạt 9 sao HSK 4 (`sao`) | **Sổ cá**: đố 3 câu từ HSK 4 (`do cap 4`) | — |
| Cua Tướng · Long Cung | HSK 4 | **Luyện binh**: Đưa cá qua màn 5 | **Quân lệnh**: đố 3 câu HSK 4 | — |
| Long Nữ · Long Cung | HSK 4 | **Chuỗi ngọc dâng mẹ**: Xâu ngọc qua màn 3 với 3 sao màn 3 | **Đố chữ trong câu**: đố 3 câu HSK 4 | — |
| Tôm Binh Tuần Biển · Long Cung | HSK 4 | **Tuần tra đáy biển**: Mò ngọc qua màn 3 | — | — |

Cầm Nương bục đàn (trấn), Tôm Binh gác cổng Thuỷ Trại: không có việc (NPC phụ cảnh). Chợ Đêm / Rừng Nấm / Đỉnh Hạc / Thành Cát:
việc phụ thêm khi vùng có NPC.

## Luật mới — nhóm **NHIEM** (mã `NV` đã dùng cho nhân vật chính)

Ghi vào sổ `docs/testing/quy_tac/NHIEM.md` + dòng mục lục ở nhiệm vụ A (sau khi duyệt), rồi `/dong-bo-quy-tac`.

| Mã | Nội dung (tóm — viết đủ ví dụ lúc ghi sổ) |
|---|---|
| R-NHIEM-1 | **Mục tiêu HSK**: chọn trong thoại Mặc Ông (lựa chọn "Con muốn học tới…" → hai trang lựa chọn vì khung thoại ≤ 3 lựa chọn: "HSK 1 · HSK 2 · Cấp cao hơn…" → "HSK 3 · HSK 4 · Cấp cao hơn…" → "HSK 5 · HSK 6 · HSK 7–9" — Q2); đổi qua lựa chọn "Con muốn đổi mục tiêu"; chưa chọn → chỉ Chương 0. Chọn / đổi ghi ngay. |
| R-NHIEM-2 | **Tuyến chính**: chương 0, 1 + chương các cấp ≤ mục tiêu, lần lượt; trả chương trước mới nhận chương sau; chương toàn Sắp có không chặn. Tuyến không khoá vùng / khoá học / trò (R-HANH-1, R-LOP-2). |
| R-NHIEM-3 | **Bước + tự hoàn thành**: các loại bước (bảng "Mô hình"); bước theo tiến độ tính lại mỗi lần mở thoại / sổ / vào cảnh — đã làm trước thì xong ngay; "Thi ngay" đạt → cả chương xong trừ "Về báo". |
| R-NHIEM-4 | **Sắp có**: bước trỏ tới nội dung chưa có hiện mờ "Sắp có", không tính; riêng bước kiểm tra cuối cấp chặn trả chương. Nội dung ra đời → bước tự thành bước thường (tiến độ tính lại). |
| R-NHIEM-5 | **Trả chương → danh hiệu**: bước cuối "Về báo Mặc Ông" — thoại có lựa chọn "Thưa thầy, con đã xong …" → lời khen + danh hiệu của chương + giao chương sau. Danh hiệu theo thang (bảng chương). |
| R-NHIEM-6 | **Việc phụ**: nhận / trả qua thoại NPC; lần lượt trong một NPC; không giới hạn đang nhận; không thưởng ngoài lời cảm ơn (tạm — Q7). |
| R-NHIEM-7 | **Câu đố trong thoại**: 3 đáp án, dạng R-TU-2 a / d, sai nhắc pinyin + nghĩa rồi câu khác, đủ số câu đúng → xong; rời giữa chừng huỷ. Chữ Hán chỉ ở câu hỏi / đáp án (nội dung học — R-HUD-4). |
| R-NHIEM-8 | **Danh hiệu**: có khi trả chương; mặc định đeo danh hiệu **cao nhất**; đổi trong sổ nhiệm vụ (chờ thiết kế); hiện **dưới nhãn tên** nhân vật (chờ thiết kế); chỉ chữ Việt. |
| R-NHIEM-9 | **Dấu chỉ đường** (logic; hình chờ thiết kế): "!" trên NPC có việc **mới** nhận được (chương kế hoặc việc phụ — việc phụ ở vùng cấp > mục tiêu: không "!", vẫn nhận được qua thoại — Q8); "?" trên NPC có việc **đủ điều kiện trả**; "?" ưu tiên hơn "!". Bản đồ nhỏ / lớn đánh dấu NPC đó + nơi của bước hiện tại (nếu bước gắn nơi); mũi tên hướng chỉ khi đang **theo dõi** một việc (Q9). Ẩn khi ẩn bản đồ nhỏ (R-BANDO-1). |
| R-NHIEM-10 | **Lưu**: Flutter khoá `nhiem-vu.tuyen` (khoá mới — không dùng `nhiem-vu.ngay-xong` đã cất); dữ liệu hỏng → như chưa có (mục tiêu chưa chọn), tiến độ học không mất (vì tính lại). Trình duyệt → ví thử (R-TIEN-7), `?tien=xoa` xoá cả. Không nhiệm vụ hằng ngày, không thưởng tiền (tạm). |

## Cầu nối (sửa `docs/bridge.md` trước — hai phía cùng lúc)

| Sự kiện | Hướng | Dạng |
|---|---|---|
| `getNhiemVu` | JS → Flutter | `{}` → `{mucTieu: 1..7 \| null, gap: ['su-phu@scene', …], den: ['rung-truc', …], do: {'<việc>#<bước>': true}, mang: {'<việc>': <số măng đã bán lúc nhận>}, phu: {'<mã việc>': 'nhan' \| 'xong'}, chuong: {'<mã chương>': '<ngày VN>'}, deo: '<mã danh hiệu>' \| null}` · `null` = không có Flutter → ví thử |
| `nhiemVuAct` | JS → Flutter | `{act: 'muc-tieu', cap}` · `{act: 'gap', npc, canh}` · `{act: 'den', canh}` · `{act: 'su', su}` (bán măng, câu đố xong `do:<việc>#<bước>`) · `{act: 'nhan', viec}` · `{act: 'tra', viec, chuong?}` (việc phụ hoặc chương — trang đã kiểm đủ điều kiện) · `{act: 'deo', danhHieu \| null}` → `{ok: true, state}` · `{ok: false, reason: 'bad' \| 'da-xong' \| 'chua-nhan'}` |

Flutter kiểm dạng bằng một bảng mã chương / việc / danh hiệu hợp lệ chép từ TS (test đối chiếu hai bảng, như `tro.dart`
`troGames`); mã lạ → `bad`, không ghi. Việc `mang`: lúc nhận ghi số măng đã bán (từ `mang.state`) để đếm phần bán thêm.

## Phạm vi

**Sẽ sửa / thêm**
- Mới (thuần, vitest): `web/src/zones/nhiemVu/{kieu,chuong,viecPhu,trangThai,thoai,cauDo,luu}.ts` — kiểu, dữ liệu chương + việc
  phụ, tính trạng thái từ bản chụp tiến độ, thang danh hiệu, câu đố (dùng `zones/tuVung/cauHoi.ts`), NPC nào "!" / "?".
- Thoại: `web/src/zones/dialogs.ts` (Mặc Ông `su-phu`, Tiểu Mặc nhắc), `zones/lopHocThoai.ts` (Mặc Ông ở lớp — lựa chọn mục tiêu / báo
  chương), `zones/longCungThoai.ts`, `zones/chuTroThoai.ts`, `zones/trucLamThoai.ts`; `DialogChoice.action` thêm `'nhiem-vu'` + trường
  `nv?: {...}`. Ghép mới `web/src/nhiemVu.ts` (đọc / ghi qua cầu nối, chèn lựa chọn vào thoại, ghi `gap` / `den`), `main.ts` vài dòng.
- Cầu nối: `docs/bridge.md`, mới `web/src/bridge/nhiemVuBridge.ts`, `bridge/browserStore.ts` (ví thử); Flutter mới
  `app/lib/journey/nhiem_vu.dart` (dạng lưu + kiểm), `app/lib/scene/nhiem_vu_event.dart`, `progress_store.dart` (khoá `nhiem-vu.tuyen`).
- Sổ luật `docs/testing/quy_tac/NHIEM.md` + `quy_tac.md`; bảng "Bản đồ tính năng" trong `.claude/skills/lead/SKILL.md` thêm một dòng.
- Đợt 3 (chờ thiết kế): `web/src/ui/` sổ nhiệm vụ, dấu trên đầu NPC, `ui/miniMap.ts` / `areaMapPaint.ts`, `ui/hud.ts` (danh hiệu dưới
  `#nameTag`), khung nhiệm vụ góc màn (mới, `web/src/ui/`), thông báo dùng bộ V-201.

**Cần kiểm tra**: `zones/lopHoc.ts` (khoá có bài / trạng thái khoá — đầu vào), `zones/troLuu.ts` (`TRO_MA`, sao theo cấp),
`zones/diemTro.ts`, `zones/mang.ts`, Sổ từ (`tuVat.ts`, `getTuVat`), `player/npc.ts` (điểm neo trên đầu NPC — đợt 3), luật R-NPC-2
(nút "Nói chuyện"), R-NPC-12 (thứ tự lựa chọn chủ trò: "Chơi …" · "Cách chơi" · "Đổi quà" · "Tạm biệt" — thêm việc phụ làm khung
thoại vượt 3 lựa chọn → Q5), R-THANH-1 (số nút), R-BANDO-1/2 (bản đồ), R-HUD-4.

**Không đụng**: khoá học / bài kiểm tra / buổi giảng (chỉ đọc kết quả), luật trò + điểm trò, ví / Văn tiền, cảnh 3D, vùng chưa
dựng nội dung (không tạo nội dung Chợ Đêm / Rừng Nấm… trong việc này).

## Nhiệm vụ

**Đợt 1 — làm được ngay, không cần thiết kế** (dữ liệu + luật + Mặc Ông hỏi mục tiêu + chương 0–1)
- [x] A. Sổ luật: tạo `docs/testing/quy_tac/NHIEM.md` (R-NHIEM-1…11), dòng mục lục; **chép online: phiên chính**. Xong khi `rule_trace` thấy mã.
- [x] B. Luật thuần `web/src/zones/nhiemVu/` (kiểu, chương 0–8 + bước Sắp có, trạng thái, danh hiệu, đổi mục tiêu) · lớp `zones/` · test `nhiemVu/*.test.ts` (R-NHIEM-2/3/4/5/8, mỗi loại bước, người cũ có chứng chỉ → tự xong, "Thi ngay", đổi mục tiêu lên / xuống). Xong khi vitest xanh.
- [x] C. Cầu nối + lưu: `docs/bridge.md` (`getNhiemVu`, `nhiemVuAct`) → Flutter `nhiem_vu.dart` + `nhiem_vu_event.dart` + `progress_store.dart`, test `app/test/rules/nhiem_vu_test.dart` (dạng hỏng, mã lạ, R-NHIEM-10); web `bridge/nhiemVuBridge.ts` + ví thử. Xong khi `flutter test` + vitest xanh.
- [x] D. Thoại Mặc Ông: lựa chọn chọn / đổi mục tiêu (R-NHIEM-1), "Việc của con bây giờ là gì ạ?" → Mặc Ông **nói bước hiện tại bằng lời** (thay sổ tạm thời — không phải giao diện mới), báo chương 0 / 1 → danh hiệu được ghi (chưa hiện dưới tên). Tiểu Mặc nhắc lên gặp Mặc Ông khi chưa chọn mục tiêu. Ghi `gap`, `den` từ ghép `web/src/nhiemVu.ts`. Test thoại (`zones/*.test.ts`). Xong khi trên trình duyệt (`npm run dev`, ví thử): gặp Mặc Ông → chọn HSK 2 → hỏi việc → "Đăng ký khoá Bộ thủ"; có chứng chỉ Bộ thủ thử → "Về báo" → danh hiệu Đồng sinh.
- [x] E. Kiểm cuối đợt 1 (mục "Kiểm tra cuối") + `npm run build`.

**Đợt 2 — không cần thiết kế, làm sau đợt 1** (chương 2–3, 5 + việc phụ qua thoại)
- [x] F. Chương 2, 3, 5 vào dữ liệu (bước `nhat-tu`, `tro`, `sao`, `diem`, `mang`) + test với bản chụp tiến độ mẫu.
- [x] G. Việc phụ: dữ liệu bảng trên (soát từ với `hsk30-*.ts`), lựa chọn "Có việc gì cần giúp không?" / "Việc … xong rồi" trong thoại 15 NPC, câu đố trong thoại (R-NHIEM-6/7) — `cauDo.ts` + ghép; giữ thứ tự lựa chọn chủ trò R-NPC-12.
- [x] H. Kiểm cuối đợt 2.

**Đợt 3 — áp thiết kế 2026-12-02.1 (phiếu `docs/phieu_thiet_ke/2026-12-02-nhiem-vu.md` — đã áp)** · luật đã duyệt: R-NHIEM-8 (đích bay khung), R-NHIEM-9 ("?" mép màn ≤ 25 m khi không theo dõi), R-NHIEM-11 (khung vẫn hiện khi đạt mục tiêu); phím sổ **L** (J là Sổ từ, N là bản đồ lớn). Ghép `web/src/nhiemVuHud.ts`; luật thuần `zones/nhiemVu/xem.ts` (+ test); ảnh so `docs/tasks/anh/V281-*-so.jpg`.
- [x] I. **Khung nhiệm vụ góc màn** + sổ nhiệm vụ mở từ khung (Q1 — không thêm nút thanh công cụ) — `ui/nhiemVuKhung.ts`, `ui/nhiemVuSo.ts` + `nhiemVuSoTrang.ts`.
- [x] J. Dấu "!" / "?" trên đầu NPC (DOM neo như bong bóng chat — 0 draw call, đo 74 dc trước / sau) — `ui/nhiemVuCanh.ts`.
- [x] K. Đánh dấu trên bản đồ nhỏ / lớn + mũi tên hướng khi theo dõi — `ui/nhiemVuMapIcons.ts`, `ui/nhiemVuCanh.ts`.
- [x] L. Thông báo nhận việc / xong bước / xong việc / nhận danh hiệu (bộ thông báo V-201, không dải đỉnh màn) — `ui/thongBao.ts` (`dich`, `vang`, `baoTinPhu`).
- [x] M. Danh hiệu dưới nhãn tên + chọn danh hiệu trong sổ — `#nvDanhHieu` (nhiemVuHud.ts), tab Danh hiệu.
- [ ] N. Thử máy thật (Android dọc + ngang): khung, sổ, dấu, mũi tên, thông báo — `chờ thử máy`.

**Đợt 4 — chờ nội dung vùng** (không phải việc của kế hoạch này; tự thành bước thường khi có — R-NHIEM-4)
- Chương 2–3 bước trò từ vựng HSK 1 / 2 ở Thung Trúc (chưa có trò); chương 4 (Chợ Đêm: NPC, trò, khoá HSK 3); chương 5 bước học +
  kiểm tra HSK 4 (khoá HSK 4 "Đang biên soạn"); chương 6–8 (Rừng Nấm, Đỉnh Hạc, Thành Cát: dữ liệu từ HSK 5 / 6 / 7–9, NPC, trò,
  khoá). Việc phụ ở các vùng này thêm khi có NPC.

## Hiệu năng

Đợt 1–2: không thêm mesh / đèn / texture — luật thuần + thoại; tính trạng thái O(số bước ≈ 80) mỗi lần mở thoại / vào cảnh, không
chạy mỗi khung. Đợt 3: dấu trên đầu NPC đề xuất **DOM** (như `chatBubbles.ts`, chiếu toạ độ mỗi khung) — **0 draw call**, ≤ 6 phần tử
/ cảnh (Long Cung nhiều nhất); nếu thiết kế chọn sprite 3D → ≤ 6 draw call (gộp `InstancedMesh` → 1). Bản đồ nhỏ: vẽ thêm ≤ 6 điểm
trên canvas 2D đang có. Mũi tên: 1 phần tử DOM. Không ảnh hưởng fps đáng kể (đo trước / sau ở đợt 3 theo quy tắc 4).

## Điểm đã hỏi người dùng (đề xuất lúc lập kế hoạch — đã quyết, xem mục "Quyết định" đầu file)

- **Q0 — Thưởng**: hiểu là đợt này **chỉ danh hiệu** (chính) + lời cảm ơn (phụ); Văn tiền / đồ để sau. *Đề xuất: đúng vậy.*
- **Q1 — Nút sổ nhiệm vụ trên thanh công cụ**: V-153 đã đổi nút "Nhiệm vụ" thành "Sổ từ". *Đề xuất: thêm nút thứ 6 "Nhiệm vụ"* (hình
  cuốn sổ `nhiem-vu` đang dùng cho Sổ từ → Sổ từ cần hình riêng hoặc ngược lại — thiết kế chọn), phím đề xuất **L** (kiểm trùng lúc áp;
  J đang là Sổ từ). Phương án khác: sổ nhiệm vụ thành tab trong Sổ từ (không thêm nút).
- **Q2 — Chọn mục tiêu bằng thoại**: khung thoại ≤ 3 lựa chọn → 7 mục tiêu chia **3 trang** ("Cấp cao hơn…"). Cấp chưa có khoá (3–7–9)
  vẫn chọn được, Mặc Ông nói "khoá này lão đang soạn, cứ học tới đâu tính tới đó". *Đề xuất: như vậy.* Phương án khác: chỉ cho chọn
  HSK 1–2 tới khi có khoá 3+ (không khuyến nghị — người dùng chốt mục tiêu 1…7–9).
- **Q3 — Tên danh hiệu**: thang khoa cử Đệ tử nhập môn → Đồng sinh → Tú tài → Cử nhân → Cống sĩ → Tiến sĩ → Thám hoa → Bảng nhãn →
  Trạng nguyên. *Đề xuất: dùng thang này* (cổ trang, đọc ra thứ bậc). Phương án khác: "Qua HSK n" thẳng thắn.
- **Q4 — Chương HSK 4 bước ⑥**: tổng 30 sao 4 trò, hay nhặt 60 từ HSK 4? *Đề xuất: 30 sao* (Sổ từ HSK 4 hiện chỉ nhặt được qua bài
  học — khoá HSK 4 chưa có).
- **Q5 — Khung thoại 3 lựa chọn**: chủ trò Long Cung đã đủ 4 lựa chọn (R-NPC-12) + thêm "Có việc gì…" → vượt. *Đề xuất: lựa chọn việc
  nhiệm vụ thay "Cách chơi" ở câu đầu khi có việc mới / việc trả, "Cách chơi" lùi vào câu sau*; câu đố trong thoại không có "Tạm biệt"
  (rời = đóng khung / ra xa). Hoặc nới luật khung thoại lên 4 lựa chọn (cần thiết kế lại khung).
- **Q6 — Một nguồn luật ở TS** (không phải Dart như ví / lớp học), Flutter chỉ lưu. *Đề xuất: đồng ý* — đỡ chép luật hai nơi; khi thưởng
  có Văn tiền thì phần thưởng chuyển sang Dart.
- **Q7 — Việc phụ có thưởng không?** *Đề xuất: tạm không* (theo Q0); sau có thể cho điểm trò của vùng hoặc danh hiệu nhỏ "Bạn của Long
  Cung" khi xong mọi việc phụ một vùng.
- **Q8 — Việc phụ ở vùng cao hơn mục tiêu**: *Đề xuất: không hiện "!"* (đỡ rối, giữ tập trung mục tiêu), vẫn nhận được qua thoại.
- **Q9 — Mũi tên hướng**: *Đề xuất: có, chỉ khi người chơi bấm "Theo dõi" một việc trong sổ*, mũi tên nhỏ quanh chân / mép màn chỉ về
  NPC hoặc nơi của bước; đến gần ≤ 5 m tự ẩn. Bước ở cảnh khác → chỉ về cổng / vòng trận đi tới cảnh đó (hoặc chỉ ghi "Ở {vùng}").
- **Q10 — Chương "Bộ thủ" bắt buộc với mọi mục tiêu?** *Đề xuất: có* (chương 1 của mọi tuyến), nhưng "Thi ngay" Bộ thủ đạt → xong cả
  chương — người đã biết không mất công.

## Kiểm tra cuối
`dart tool/check.dart --changed` · `cd web && npx tsc --noEmit && npm test && npm run build` (PowerShell — memory) · `cd app && flutter
analyze && flutter test -r failures-only test/journey test/scene` · `dart tool/rule_trace.dart` · thử trình duyệt ví thử (`?tien=xoa`
rồi đi tuyến chương 0 → 1).
