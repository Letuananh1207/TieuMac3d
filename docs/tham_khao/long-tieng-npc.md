# Lồng tiếng NPC (V-342) — hồ sơ tham khảo, chưa chốt

Ngày 2026-12-06. Nghiên cứu bằng tìm kiếm web (snippet, chưa đọc từng LICENSE) — **trước khi dùng thương mại phải mở trang model / LICENSE kiểm lại**. Không tải, không cài gì.

## Quy mô việc

- Lời thoại NPC trong `web/src/zones/` (dialogs, longCungThoai, chuTroThoai; lopHocThoai chưa có `text:`): ~19 NPC, ~40 đoạn thoại dài (~7.300 ký tự gồm cả nút chọn). Ước **100–200 câu**, vài chục phút âm tối đa nếu lồng cả lựa chọn; chỉ lồng lời NPC ~10–15 phút.
- Dung lượng: mp3 48 kbps mono ≈ 0,36 MB/phút → **~4–8 MB** cho toàn bộ; opus 24 kbps ≈ một nửa (~2–4 MB). Nhỏ so với âm từ vựng.
- Lời chủ yếu tiếng Việt, đôi khi chen chữ Hán / tiếng Trung.
- Máy: đã có `C:/ai3d/tts/vieneu-venv` (gói `vieneu` 3.8.5), `so-viet/vn-haidang`, `vn-thienminh` (giọng VieNeu / thử nghiệm trước), `edge`, Kokoro, CosyVoice2. Máy không có `nvidia-smi` trong Git Bash (chưa chắc có GPU; Hunyuan3D vẫn chạy trên máy, nên có thể có).

## Bảng so sánh

| Lựa chọn | Giấy phép (dùng thương mại?) | Tiếng Việt | Nhân bản giọng / nhiều giọng | Chạy | Trộn Việt+Trung |
|---|---|---|---|---|---|
| [VieNeu-TTS v3 Turbo](https://github.com/pnnbao97/VieNeu-TTS) | Repo Apache-2.0 (README: "Free to use"). Bản cũ 0.3B là CC BY-NC (cấm thương mại); v4 đóng, chỉ API. **Cần xác minh giấy phép trọng số từng model + codec đi kèm** | Tốt, chuyên Việt (3 giọng vùng miền) | Clone từ 3–8 giây; **25 giọng có sẵn** (v3 Nano 11) | CPU (ONNX, RTF 0,35–0,6) hoặc GPU (RTF 0,01–0,1); Windows OK (đã có venv) | Việt + Anh; **không thấy Trung** |
| viXTTS / XTTS-v2 | Coqui Public Model License = **phi thương mại** ([viXTTS](https://huggingface.co/capleaf/viXTTS)) | Khá | Clone zero-shot | GPU nên có | Hỗ trợ nhiều ngôn ngữ nhưng giấy phép loại |
| F5-TTS Việt (toandev, hynt, EraX) | Đa số CC-BY-NC / NC-SA vì kế thừa dữ liệu Emilia (NC); [zalopay/vietnamese-tts](https://huggingface.co/zalopay/vietnamese-tts) gắn CC-BY-4.0 nhưng vẫn rủi ro Emilia | Khá–tốt | Clone zero-shot | GPU | Không ổn định |
| ZipVoice Việt ([ViZipvoice](https://huggingface.co/anphunl/ViZipvoice), 2500h) | Bản gắn Apache-2.0 (cộng đồng), bản 2500h CC-BY-NC-SA; mỗi checkpoint một kiểu | Khá | Zero-shot | Nhẹ, CPU được | Kém |
| CosyVoice 2 / Fun-CosyVoice3 ([repo](https://github.com/FunAudioLLM/CosyVoice)) | Apache-2.0 | **Không có tiếng Việt** (3.0: Trung, Anh, Nhật, Hàn, Đức, Tây, Pháp, Ý, Nga + phương ngữ) | Zero-shot, điều khiển cảm xúc / câu lệnh | GPU nên có | Rất tốt cho tiếng Trung |
| Fish-Speech / OpenAudio S1 | Fish Audio Research License: thương mại phải xin phép; S1 sẽ ngừng 31/12/2026 ([changelog](https://docs.fish.audio/changelog)) | Không liệt kê Việt | Có | GPU | — |
| IndexTTS2 | Apache-2.0 (theo bảng bên thứ ba, cần xác minh) | Không (Trung / Anh) | Clone + cảm xúc | GPU | — |
| Higgs Audio | v3 nghiên cứu / phi thương mại; v2 chưa rõ | Không rõ | Có | GPU nặng | — |
| Spark-TTS | Chưa xác minh (trung / anh) | Không | Có | GPU | — |
| Piper vi_VN `vais1000` ([HF](https://huggingface.co/rhasspy/piper-voices/tree/main/vi/vi_VN/vais1000/medium)) | Gắn MIT; giấy phép dữ liệu VAIS1000 chưa rõ | Tạm, hơi máy | **1 giọng**, không clone | CPU rất nhanh, rất nhẹ | Không |
| MMS-TTS vie (Meta) | Không xác minh (thường CC-BY-NC) | Máy móc | 1 giọng | CPU | Không |
| Azure Neural vi-VN (HoaiMy nữ, NamMinh nam) | Trả phí; theo Product Terms, quyền dùng âm xuất ra chỉ cho **gói trả phí**, không gói Free; phân phối trong sản phẩm cần đọc kỹ điều khoản ([Q&A](https://learn.microsoft.com/en-us/answers/questions/1024732/can-i-use-microsoft-azure-neural-voice-in-my-game)) | Rất tốt | **Chỉ 2 giọng**, có kiểu nói / tốc độ / cao độ SSML | Đám mây, sinh trước thành file | Giọng vi đọc chữ Hán lờ mờ |
| edge-tts | Client không chính thức của dịch vụ Edge — **không có điều khoản cho sản phẩm** → rủi ro | Tốt (cùng giọng Azure) | 2 giọng vi | Cần mạng lúc sinh | — |
| ElevenLabs (trả phí) | Gói trả phí có quyền thương mại (chưa xác minh gói) | Tốt, nhiều giọng, tạo giọng | Clone, cảm xúc | Đám mây | Có (đa ngữ) |

## Hướng "biến giọng" (một giọng gốc → nhiều nhân vật)

- **Seed-VC** ([Plachtaa/seed-vc](https://github.com/Plachtaa/seed-vc)): zero-shot, chỉ cần vài giây mẫu; theo paper hơn OpenVoice về độ giống. Giấy phép chưa xác minh (một bản mirror ghi GPL-3.0). Cần GPU.
- **OpenVoice v2** (myshell-ai): đổi tông màu giọng, đa ngữ, nhẹ; giấy phép thường được nói là MIT — cần xác minh.
- **RVC**: cần huấn luyện từng giọng (10–20 phút mẫu), phù hợp ca hát hơn; làm cho NPC thì cồng kềnh.
- **Hiệu ứng đơn giản (không AI)**: đổi cao độ / tốc độ / formant bằng ffmpeg `asetrate`, `rubberband` — Cua Tướng ồm, Tôm Binh the thé, Long Vương trầm + hồi âm. Rẻ, không rủi ro giấy phép, hợp NPC thuỷ tộc.
- Lưu ý: giọng nhân bản chỉ dùng mẫu giọng **do mình sở hữu** (tự thu, hoặc đã có giấy phép); không clone giọng người thật / diễn viên.

## Giọng "lẩm bẩm" (Animalese)

- Cách làm: mỗi chữ cái / âm tiết → một mẩu âm ngắn, ghép theo chữ trong câu, đổi cao độ theo NPC. Không cần TTS, không cần mạng, bản ghi sinh tại chỗ.
- Repo: [equalo-official/animalese-generator](https://github.com/equalo-official/animalese-generator) (Python, ~215 sao), [Acedio/animalese.js](https://github.com/Acedio/animalese.js) (JS — chạy thẳng trong WebView), animalese-rs (Rust, asset MIT). Kiểm giấy phép từng repo; mẫu âm gốc Animal Crossing có bản quyền Nintendo → **dùng mẫu tự thu / tự tạo**, không dùng mẫu chép từ game.
- Hợp: Cua Tướng, Tôm Binh, dân làng (lời ngắn, hài). Không hợp: Mặc Ông, Long Vương (cần uy nghiêm, nội dung dạy học).
- Chạy JS thời gian thực trong web rất nhẹ (vài KB) → có thể để NPC lẩm bẩm mỗi lần chữ hiện, kể cả lời thoại mới sau này không cần sinh lại.

## Đề xuất

**Phương án chính: VieNeu-TTS v3 Turbo sinh trước thành file** (đã có venv; giọng Việt tốt nhất trong các lựa chọn mở; Apache-2.0 ở repo).
- Mỗi NPC một giọng cố định: chọn từ 25 giọng có sẵn (nam trầm cho Long Vương / Mặc Ông, nữ trẻ cho Long Nữ / cầm nữ, trung niên cho Phúc đại thúc; thuỷ tộc dùng giọng bựa như "Adam bựa" + hiệu ứng ffmpeg đổi cao độ). Nếu cần giọng riêng thì tự thu 3–8 giây rồi clone.
- Từ tiếng Trung trong câu: tách riêng thành đoạn, đọc bằng giọng tiếng Trung đã có (Kokoro-zh / CosyVoice2) cùng chất giọng gần nhất, hoặc để NPC đọc phiên âm pinyin Việt; ghép bằng ffmpeg.
- Luồng làm (giống `am-tu.sh`): script `lt-npc.sh`/`.mjs` quét lời thoại → băm văn bản + giọng + phiên bản model → chỉ sinh câu mới / đổi → `design/am/npc/<npc>/<hash>.mp3` (hoặc opus) + `mau-nghe.md` để người dùng nghe duyệt → `npm run am` chép sang `web/public/am/` + bản đồ `*.g.ts` → web phát khi thoại hiện; tắt tiếng được. Tuân R-AM (sinh sẵn, offline).
- Dung lượng: ~4–8 MB mp3 (2–4 MB opus).
- Điều kiện: trước khi phát hành thương mại, mở LICENSE của đúng model v3 Turbo + codec (MOSS-Audio-Tokenizer) và mô hình giọng có sẵn để chắc là dùng được.

**Dự phòng: Azure Neural vi-VN (HoaiMy, NamMinh) + hiệu ứng ffmpeg** (đã có khoá + `am-giang.mjs`, chất lượng đều, điều khoản rõ nếu dùng gói trả phí) — chỉ 2 giọng gốc, biến thể bằng đổi cao độ. Kèm **Animalese** cho NPC hài nếu muốn tiết kiệm công.

Loại khỏi diện dùng thương mại: viXTTS / XTTS-v2, F5-TTS Việt (đa số NC), Fish-Speech, Higgs, MMS.

## Điều người dùng cần quyết

1. Lồng tiếng đầy đủ bằng giọng TTS, hay Animalese lẩm bẩm (cho NPC hài), hay trộn hai kiểu?
2. Có phát hành thương mại không → quyết mức kỹ về giấy phép (VieNeu v3 Turbo cần xác minh thêm; Azure cần gói trả phí).
3. Có muốn tự thu giọng mẫu (3–8 giây) cho NPC chính (Mặc Ông, Long Vương) để clone, không?
4. Lồng cả nút lựa chọn của người chơi, hay chỉ lời NPC?
5. Máy có GPU dùng được không (để cân nhắc Seed-VC biến giọng)?

## Nguồn

- https://github.com/pnnbao97/VieNeu-TTS · https://pypi.org/project/vieneu/1.2.8/
- https://huggingface.co/zalopay/vietnamese-tts · https://huggingface.co/hynt/F5-TTS-Vietnamese-100h · https://huggingface.co/toandev/F5-TTS-Vietnamese
- https://huggingface.co/anphunl/ViZipvoice · https://huggingface.co/wt5719001/ZipVoice-Vietnamese-2500h
- https://huggingface.co/capleaf/viXTTS
- https://github.com/FunAudioLLM/CosyVoice
- https://docs.fish.audio/changelog
- https://huggingface.co/rhasspy/piper-voices/tree/main/vi/vi_VN/vais1000/medium
- https://learn.microsoft.com/en-us/answers/questions/1024732/can-i-use-microsoft-azure-neural-voice-in-my-game
- https://github.com/Plachtaa/seed-vc · https://arxiv.org/html/2411.09943v1
- https://github.com/equalo-official/animalese-generator · https://docs.rs/crate/animalese/0.1.0
