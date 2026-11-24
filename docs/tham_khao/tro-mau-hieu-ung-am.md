# Tham khảo: hiệu ứng, âm thanh, luồng kết thúc của trò mẫu "Câu cá" (phadaotiengnhat.com/game)

- Nguồn: đọc mã bundle công khai của trang (2026-11-24) — chỉ học **cơ chế + nhịp**, không chép tài sản / mã.
- Dùng cho: V-263 (hiệu ứng + âm + luồng kết thúc trò Cung Ngọc), phiếu P1 thẻ kết quả.

## 1. Âm thanh
- **Tiếng động không file**: WebAudio — oscillator (sine / triangle / square) + nhiễu trắng qua biquad; bao âm lượng lên
  5 ms rồi tắt dần. Chuỗi: gain tiếng 2,2 → gain tổng 0,9 → DynamicsCompressor (threshold −8, ratio 12, attack 3 ms).
- Câu cá:
  - chạm cá (quăng cần): `whoosh` — nhiễu bandpass 700 Hz, 0,3 s;
  - đúng: `coin` — 2 nốt square B5→E6, 70 ms; +110 ms `correct` — triangle E5→B5 cách 90 ms;
  - sai: `splash` — nhiễu lowpass 0,45 s + sine trượt 500→120 Hz; +80 ms `wrong` — 2 nốt square trượt xuống
    220→150, 165→110 Hz;
  - thắng: `win` — arpeggio C5 E5 G5 C6 G5 C6, cách 110 ms, nốt cuối 0,5 s; +600 ms `star` — sine C6 E6 G6, cách 70 ms;
  - thua: `lose` — G4 Eb4 C4 G3, cách 160 ms, nốt cuối 0,45 s;
  - bấm nút: `tap` — triangle 660 Hz, 60 ms.
- **Nhạc nền**: mỗi trò một MP3 (vol ~0,42), lặp liền (cắt im đầu / cuối). Bật lên dần (τ 0,06 s), tắt xuống dần
  (τ 0,15 s). File lỗi → nhạc tự tổng hợp: ngũ cung, bass + hi-hat, lên lịch trước 0,4 s, mỗi 120 ms lên lịch tiếp.
- **Hai nút riêng** nhạc / tiếng ở HUD trò, nhớ lựa chọn. Mở khoá âm ở lần chạm đầu. Ẩn tab → nhạc dừng.

## 2. Hiệu ứng
- **Đúng**:
  1. Thuyền trượt tới cá (160–420 ms, theo khoảng cách).
  2. Dây thả 300 ms; cá dừng, quẫy đuôi.
  3. Thẻ đề viền xanh, hiện "Chính xác! <đọc> · <nghĩa>".
  4. Kéo lên 430 ms.
  5. Cá bay cung (nảy 26 px) vào xô 260 ms, co còn 0,45.
  6. Cá giãy trong xô 600 ms, rồi mờ dần.
  7. Sau 380 ms sang câu: cá cũ mờ đi và co về 0,9 (240 ms); cá mới phóng từ 0,88 lên 1 (220 ms); chữ đề hiện dần
     (fade) 160 ms.
- **Sai**:
  - cá quẫy mạnh 340 ms (xoay −16°/+14°/−12°/+9°);
  - thẻ đề rung ngang ±5 px trong 320 ms, viền đỏ, hiện "Chưa đúng, thử lại nhé!" 1,3 s;
  - biểu tượng mồi mất phóng 1 → 1,45 → 1 (400 ms);
  - cá sai bỏ chạy, nhanh gấp 5, mờ dần trong 460 ms.
- **Nền chạy liên tục**: sóng, mây, bọt khí, tia nắng, rong lắc, thuyền nhấp nhô.
- Có `prefers-reduced-motion` → tắt hoạt cảnh, bỏ rung.

## 3. Luồng kết thúc
- **Thắng**:
  1. Lưu tiến độ ngay lúc câu trúng con cuối; sao chỉ ghi khi cao hơn.
  2. Chờ cá giãy xong + 520 ms.
  3. Phát âm `win`. Lớp tối hiện dần (fade) 200 ms; hộp phóng từ 95% lên 100% trong 200 ms.
  4. Sao bằng số mồi còn lại. Ba sao bật lần lượt ở 120 / 250 / 380 ms. Mỗi sao chạy 420 ms: phóng
     0,2 → 1,25 → 1, xoay −25° → 8° → 0°, `cubic-bezier(.3,1.4,.5,1)`. Khoảng 600 ms sau `win` thì phát âm `star`.
  5. Pháo giấy CSS:
     - 26 mảnh, cỡ 5×7 hoặc 7×11 px, 5 màu;
     - mỗi mảnh rơi trong 1,3–1,84 s, bắt đầu trễ 0–280 ms;
     - mỗi mảnh xoay 240–480°, lệch ngang tối đa ±42 px.
  6. Nội dung hộp, từ trên xuống:
     - tiêu đề "HOÀN THÀNH!";
     - dòng "Câu được N con · còn M mồi";
     - bảng **mọi từ đã học trong ván** (chữ, đọc, nghĩa), có cuộn.
  7. Nút: Thoát · Chơi lại · **Màn tiếp** (chỉ hiện khi thắng và còn màn sau; nút nổi bật).
- **Thua**:
  1. Dây thu về; cá còn lại bơi đi trong 1 s.
  2. Sau 450 ms phát âm `lose` và hiện hộp.
  3. Nội dung hộp, từ trên xuống:
     - biểu tượng tim vỡ;
     - tiêu đề "HẾT MỒI RỒI!";
     - dòng "Câu được g/f";
     - ô **"Đáp án đề vừa rồi"**;
     - danh sách từ đã câu.
  4. Nút: Thoát · Chơi lại.
- Chơi lại: huỷ mọi hẹn giờ, phát âm `tap`, xáo lại đề, trả 3 mồi.

## 4. Đầu màn
Không đếm ngược, không màn giới thiệu — cá hiện ngay (220 ms). Thẻ đề ghi "Màn N" + dòng hướng dẫn ngắn.

## 5. "Chuyên nghiệp"
- **Đóng băng thật** khi ẩn tab và khi hiện hộp kết thúc: đồng hồ trò có `frozenAt`, cộng dồn độ lệch; dừng mọi hoạt ảnh
  và vòng requestAnimationFrame (rAF).
- Mỗi loại hẹn giờ một khoá (đặt lại khoá → huỷ hẹn cũ); rời màn / chơi lại xoá sạch, không hẹn giờ cũ chạy lọt.
- `aria-live` đọc kết quả; `touch-action: manipulation`; bỏ vệt sáng khi chạm.
- Không rung máy, không nút tạm dừng, không hỏi xác nhận khi thoát.
