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

## Đổi sang CosyVoice 2 — 2026-11-22 (V-20261122-207)

Người dùng chọn **CosyVoice 2 chạy trên máy**. Đã sinh lại cả bộ bằng
`bash .claude/skills/tai-nguyen/scripts/am-tu.sh --nguon cosyvoice` (CPU, ~2 giờ 30 phút cho 662 tệp + ~25 phút đọc lại
tệp trượt), máy tự chấm từng tệp, **chỉ thay tệp đạt**; tệp trượt giữ bản Kokoro cũ. Nguồn + điểm từng tệp: `tu-vung/bao-cao.tsv`.

- Chấm (`am_cham.py`): máy nghe Paraformer-zh nhận ra **đúng chữ** (hoặc đúng âm + thanh), và với âm từ: âm tiết cuối thanh
  1 / 4 / nhẹ **không vút lên** > 4 bán cung (lỗi "như câu hỏi" của CosyVoice; thanh 2 / 3 cuối được lên).
- Chữa vút giọng ở từ đơn: thử trên 10 từ khó (一 不 了 得 觉得 东西 谢谢 老师 喜欢 朋友). Đọc trần, thêm "。", đọc trong khung
  "请跟我读：…。" rồi cắt — mỗi cách một lần đều chỉ 6/10 đạt, mỗi cách trượt từ khác nhau. Cách chọn: **đọc lại tới 4 lần**
  khi đường F0 cuối đi lên, lần lượt "。" → khung → trần, giữ lần vút ít nhất; tệp vẫn trượt thì đọc thêm một lượt.
  Kết quả: cả 10 từ khó đều đạt (了 / 得 / 不 không còn vút).
- **Tỉ lệ đạt: 614 / 662 tệp (93 %)** — âm từ 290 / 331, câu ví dụ 324 / 331. Dung lượng: 4,5 MB (Kokoro cũ 4,6 MB).
- **Giữ Kokoro (48 tệp)** — máy chấm trượt (máy nghe ra chữ khác, hay âm tiết cuối vẫn vút sau khi đọc lại):
  - Âm từ (41): 爱 的 都 个 号 很 几 冷 吗 哪 呢 些 椅子 吧 白 等 非常 公共汽车 公斤 还 进 课 路 旅游 票 晴 外 玩 往 休息 眼睛
    也 阴 运动 着 鹤 水稻 花 灯 亭子 棋
  - Câu (7): 我吃饭了。 · 她女儿很漂亮。 · 我会说一点儿汉语。 · 请坐这儿。 · 这块手表很贵。 · 这是我的狗，它叫白白。 · 她笑得很高兴。
  - Nhiều câu trượt vì máy nghe chọn chữ đồng âm (她 → 他, 了 → 啦, 点儿 → 点) chứ không hẳn đọc sai — giữ bản cũ cho chắc.
- CosyVoice **không ép theo pinyin sổ** như Kokoro (tự đọc chữ); máy nghe đối chiếu chữ, nên chữ đa âm đọc nhầm mà máy nghe vẫn
  ra đúng chữ thì lọt — người dùng nghe duyệt là chính.

**Chờ người dùng nghe duyệt**: trang **`C:/ai3d/tts/so/cosy-moi.html`** — 20 từ ngẫu nhiên đã thay, Kokoro cũ ↔ CosyVoice mới
(âm từ + âm câu). Bản Kokoro đầy đủ để trả lại: `C:/ai3d/tts/kokoro-cu/` (ngoài repo). Thấy từ nào bản mới tệ hơn: báo tên
từ — chép tệp đó từ `kokoro-cu/` về `tu-vung/` và sửa cột nguồn trong `bao-cao.tsv`.

## So nguồn 2026-11-22

**Đã chọn: CosyVoice 2** (xem mục trên; V-20261122-207) — người dùng báo âm Kokoro "rất tệ": giọng máy, sai thanh / sai âm.
Bảng dưới là kết quả so lúc đó (giữ làm lịch sử).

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

## Giọng giảng tiếng Việt — so nguồn 2026-11-22

**Chờ người dùng nghe chọn** (V-20261122-248). Lý do: khoá Azure của người dùng không dùng được → `web/scripts/am-giang.mjs`
(518 câu HSK 1, ~20 nghìn ký tự) chưa sinh được. Bộ âm giảng **chưa đổi**. Trang nghe: **`C:/ai3d/tts/so-viet/index.html`** (5 câu
đầu của bài 1; cột: edge-tts NamMinh, VieNeu Hải Đăng, VieNeu Thiện Minh; MP3 nằm cạnh, ngoài repo). Claude chưa tự nghe được —
chất lượng bên dưới là theo tài liệu công khai, **người dùng nghe quyết**.

| Nguồn | Chất lượng (theo công bố) | Việt / Trung | ~600 câu (~25k ký tự) | Thương mại | Đăng ký | API / tải file |
|---|---|---|---|---|---|---|
| **VieNeu-TTS v3 Turbo** (chạy máy) | Tự nhiên, 48 kHz, 24 giọng có sẵn (nam Bắc: Hải Đăng, Thiện Minh, Quốc Tuấn…) | Việt + Anh; **không** Trung | 0 đ; **đã chạy thử trên CPU máy này, ~1–3 s / câu** (`pip install vieneu`, ONNX, không cần GPU) | **Apache-2.0** mã + trọng số + giọng có sẵn; thẻ model ghi cho phép dùng thương mại, không phí thêm. Lưu ý: dữ liệu huấn luyện không công khai (chưa kiểm được) | Không cần tài khoản | MP3 / WAV cục bộ |
| **edge-tts** NamMinh (chạy máy, gọi dịch vụ Edge) | Tốt, ổn định, giọng Azure | Việt + Trung | 0 đ; hay lỗi "No audio" rồi chạy lại được | **Không có hợp đồng** — gói LGPL chỉ là cầu nối tới dịch vụ trình duyệt Edge; không nên đóng gói thương mại | Không | MP3 cục bộ |
| **Google Cloud TTS** (vi-VN, cmn-CN) | Neural2 / Chirp 3 HD tự nhiên; có vi-VN và cmn-CN | Cả hai | Gói miễn phí hằng tháng: Standard/WaveNet 4 triệu, Neural2 1 triệu, Chirp 3 HD 1 triệu ký tự → **0 đ** (ngoài ra $4–$30 / triệu ký tự) | Có điều khoản thương mại, được lưu âm | **Cần thẻ quốc tế** bật thanh toán (cùng vướng mắc như Azure) | REST + khoá API / tài khoản dịch vụ |
| **ElevenLabs** | Rất tự nhiên, nhiều ngôn ngữ | Cả hai | Gói Free 10k credit/tháng; Starter $6/tháng 30k credit → 1–2 tháng | Chỉ từ Starter trở lên có giấy phép thương mại | Email; trả phí cần thẻ quốc tế | API + tải MP3 |
| **Vbee** (vbee.vn) | Giọng Việt thương mại, nhiều giọng Bắc / Nam (chưa thấy danh sách chính thức) | Việt (+ đa ngôn ngữ) | Trang chính thức **không niêm yết giá** (gói "linh hoạt", báo giá); nguồn thứ ba: ~$42/năm = 6 triệu credit — **chưa xác nhận** | Trang điều khoản chưa đọc được; hỏi hợp đồng bản quyền âm trước khi dùng | Có nút dùng thử miễn phí; điều kiện (thẻ / SĐT) **chưa xác nhận** — người dùng bấm đăng ký xem | API HTTPS (callback) + web tải MP3 |
| **FPT.AI TTS** | Giọng Việt nhiều vùng | Việt | Tài liệu ghi "liên hệ báo giá" | Chưa rõ | Hotline 1900 638 399 / support@fpt.ai | API + Voice Maker tải MP3 |
| **Zalo AI TTS** | Có giọng nam Bắc / Nam | Việt | Không tìm được giá chính thức | Chưa rõ | Cần API key developer | `api.zalo.ai/v1/tts/synthesize` |
| **Viettel AI TTS** | 95% tự nhiên (tự công bố); có 2 nữ + 1 nam miền Bắc | Việt | Không niêm yết giá | Chưa rõ | Đăng nhập viettelai.vn | API + web |
| **viXTTS** (XTTS-v2 tinh chỉnh) | Giọng nhái tốt | Việt | 0 đ | **Coqui Public Model License — chỉ phi thương mại**; Coqui đã đóng | Không | cục bộ — **loại** |
| **F5-TTS tiếng Việt** | Giọng nhái | Việt | 0 đ | Mã MIT nhưng trọng số chính thức hay CC-BY-NC (chưa tự kiểm từng bản) — **loại nếu không kiểm được** | Không | cục bộ |
| **CosyVoice 2** (`C:/ai3d/tts/cosyvoice/`) | Tự nhiên nhất cho tiếng Trung | Trung, Anh…; **không có tiếng Việt** (Fun-CosyVoice 3 cũng chỉ 9 ngôn ngữ, không Việt) | — | Apache-2.0 | — | Dùng cho từ Trung, không cho giảng Việt |

Những ô "chưa xác nhận / không niêm yết" là chỗ trang chính thức không đưa số; người dùng hỏi nhà cung cấp, đừng tin con số bên thứ ba.

**Đề xuất**
- **Chính: VieNeu-TTS v3 Turbo, giọng nam Bắc (Hải Đăng hoặc Thiện Minh — nghe chọn).** Miễn phí, Apache-2.0, không tài khoản, không
  thẻ, không mạng, chạy được trên CPU máy này; 518 câu mất cỡ 10–20 phút. Sẽ thêm cờ `--nguon vieneu` vào `am-giang.mjs` sau khi duyệt giọng.
  Rủi ro: chất lượng chỉ chắc khi người dùng nghe được; dữ liệu huấn luyện không công khai.
- **Dự phòng: Google Cloud TTS (vi-VN Neural2 / Chirp 3 HD)** — ~25k ký tự nằm trọn trong gói miễn phí, có điều khoản thương mại rõ.
  Cần thẻ quốc tế; nếu thẻ cũng là vướng mắc của Azure thì chuyển sang **Vbee** (đăng ký thử, hỏi bằng email về giấy phép dùng trong app).
- Giọng đọc từ Trung (304 từ): giữ kết quả so 2026-11-22 — Microsoft chuẩn thanh nhất nhưng thiếu điều khoản; CosyVoice 2 (Apache-2.0) là
  đường hợp lệ miễn phí.

**Việc người dùng phải làm**
1. Nghe `C:/ai3d/tts/so-viet/index.html`, báo cột nào dùng được (hoặc tên giọng khác trong 24 giọng VieNeu).
2. Nếu chọn dự phòng: đăng ký (Google Cloud: bật Text-to-Speech API + tạo khoá API; Vbee: dùng thử trên vbee.vn, lấy khoá API) rồi lưu khoá
   **ngoài repo**, ví dụ `C:/ai3d/tts/google.env` (`GOOGLE_TTS_KEY=…`) hoặc `C:/ai3d/tts/vbee.env` (`VBEE_TOKEN=…`, `VBEE_APP_ID=…`).
   Không dán khoá vào chat / repo.

Công cụ mẫu (ngoài repo): `C:/ai3d/tts/vieneu-venv/` (VieNeu 3.8.5), `C:/ai3d/tts/so-viet/vn.py`.

**V-248 — nguồn Google Cloud TTS (người dùng đã chọn, thay Azure)**
- Khoá: bật Cloud Text-to-Speech API, tạo API key, lưu một dòng `GOOGLE_TTS_API_KEY=…` vào `C:/ai3d/tts/google.env` (ngoài repo, không dán vào chat).
- Nghe thử 5 câu (không đụng `design/`): `cd web && npm run am:giang -- --thu 5` → `C:/ai3d/tts/so-viet/google/`. Đổi giọng: `--giong vi-VN-Chirp3-HD-<tên>`.
- Tạo cả HSK 1 sau khi duyệt: `cd web && npm run am:giang` (mặc định `--nguon google`; `--nguon azure` giữ cho sau) rồi `npm run am`.

## V-321 — 187 từ giáo trình 新HSK教程4 (sổ mở rộng `web/src/zones/giaoTrinh/hskK4Them.ts`) — 2026-12-04

**Chờ người dùng nghe duyệt.** 374 tệp mới (187 âm từ `tu-vung/tu/` + 187 âm câu `tu-vung/cau/`), sinh bằng **Kokoro** (`zf_001`, đọc theo
pinyin sổ) vì CosyVoice 2 trên máy này lúc đó chỉ được ~80 s / tệp (cả lô ≈ 8 giờ). Tên tệp: `npm run tu:am-list` (374 dòng cuối);
ví dụ 熬夜 `71ac-591c.mp3`, 嗯 `55ef.mp3`, AI眼镜 `41-49-773c-955c.mp3` (chữ Latin giữ trong tên tệp — khác tệp 眼镜), 3D打印机
`33-44-6253-5370-673a.mp3`. Nên nghe trước: 嗯 (sổ ghi "èn"; sách ghi ǹg), 3D打印机 / AI眼镜 (máy có thể bỏ phần chữ Latin), từ đa âm
便于 不便 顺便 当(dàng) 有着 随着 使得 转发 目的地.
Nâng lên CosyVoice khi máy rảnh: `bash .claude/skills/tai-nguyen/scripts/am-tu.sh --nguon cosyvoice --chi <tên tệp,…>` (chỉ thay tệp đạt).

## V-363 — âm thoại Hồi 1 (`design/am/thoai/` — R-AM-11) — 2026-12-12

**Chờ người dùng nghe duyệt.** 40 tệp (0,23 MB): 24 câu tiếng Trung của lời Hồi 1 đã duyệt (`hoi1-<tên>.mp3` — mã trong
`web/src/zones/truyen/cau.ts`) + 16 âm tiết trò Nghe thanh (`thanh-<âm tiết><thanh>.mp3`: ma / ba / da / yi × thanh 1–4). Sinh bằng
`bash .claude/skills/tai-nguyen/scripts/am-tu.sh --bo thoai --nghe` — **Kokoro** `zf_001`, đọc theo pinyin `cau.ts` (câu tốc 0,9, âm
tiết 1,0). Danh sách: `node web/scripts/am-thoai-list.mjs`.

**Âm tiết đơn đã ép đường thanh.** Đo cao độ (F0): Kokoro đọc âm tiết đứng riêng gần **phẳng** — mā / má / mǎ / mà, bā / bá / bǎ,
dā / dá / dǎ, yī / yí / yǐ / yì chênh < 2 bán cung (chỉ bà, dà rơi đúng); CosyVoice 2 thử cùng 16 âm cũng thất thường (mà phẳng,
mǎ / yǐ vút cuối như hỏi, bá mất tiếng). Nên `am_thanh.py` giữ giọng Kokoro, **thay đường cao độ bằng đường chuẩn** (thanh 1 cao
ngang · thanh 2 đi lên · thanh 3 võng xuống rồi lên, dài hơn · thanh 4 rơi mạnh) — đo lại: thanh 1 phẳng, thanh 2 lên ~5 bán cung,
thanh 3 xuống ~2 rồi lên ~5, thanh 4 rơi ~9–11 bán cung. Câu Mặc Ông đọc mẫu `hoi1-bon-thanh.mp3` ghép từ thanh-ma1…4 đã ép.
Bản Kokoro gốc (chưa ép) để so: `C:/ai3d/tts/thoai-goc/` (ngoài repo).

| # | Nghe | Nghe xem |
|---|---|---|
| 1 | `design/am/thoai/thanh-ma1.mp3` … `thanh-ma4.mp3` (và ba / da / yi) | **Đúng thanh không**; giọng ép có rè / "máy" quá không (nếu rè quá: báo — đổi cách khác) |
| 2 | `design/am/thoai/hoi1-bon-thanh.mp3` | mā · má · mǎ · mà rõ bốn thanh, nghỉ vừa |
| 3 | `design/am/thoai/hoi1-chao.mp3`, `hoi1-ten-gi.mp3`, `hoi1-ras-vui.mp3` | câu thường: tự nhiên, 你好 "ní hǎo" (3 + 3) |
| 4 | `design/am/thoai/hoi1-ten-gi-cham.mp3` | đọc ngắt từng chữ (câu nói chậm cho người mới) |
| 5 | `design/am/thoai/hoi1-toi-ten.mp3` | chỉ "wǒ jiào" (tên người chơi không đọc) |
| 6 | `design/am/thoai/hoi1-khong-co.mp3`, `hoi1-xin-loi.mp3`, `hoi1-cam-on.mp3` | "bú kèqi", "duìbuqǐ", "xièxie" thanh nhẹ |
| 7 | `design/am/thoai/hoi1-hao.mp3`, `hoi1-moi-ngoi.mp3`, `hoi1-hoi-dau.mp3` | câu một – hai chữ: máy nghe ra thừa chữ "你" đầu (máy nghe đoán khi câu quá ngắn — nghe xem có tiếng lạ đầu câu không) |

Máy soát: `thoai/bao-cao.tsv` (学生 "shēng" máy đọc nhẹ → đã đọc theo pinyin), `thoai/nghe-kiem.tsv` (máy nghe gần như không nhận
được âm tiết đứng riêng — cả bản gốc lẫn bản ép; không dùng để chấm thanh). Thử trong game: `cd web && npm run dev` → `?mo-dau`, gặp
Mặc Ông (Nghe thanh: có âm thì lượt chỉ hiện "Nghe kỹ âm này.") — câu tiếng Trung tự đọc một lần khi hiện.
Sửa một câu: sửa pinyin / chữ trong `cau.ts` rồi `am-tu.sh --bo thoai --chi hoi1-<tên> --ghi-de`; sinh lại âm tiết:
`--chi thanh-ma3 --ghi-de` (tự ép lại).
