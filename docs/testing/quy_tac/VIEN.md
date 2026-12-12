> Sổ luật — mục lục, cách đọc cột: [../quy_tac.md](../quy_tac.md)

## VIEN — bốn viện, Lễ Bốn Chuông, Vảy (điểm viện), Trăm Lời Chào

Code: luật thuần [web/src/zones/truyen/vien.ts](../../../web/src/zones/truyen/vien.ts); lưu viện trong bản lưu nhiệm vụ (`vien` — R-NHIEM-10,
`zones/nhiemVu/luu.ts` + `app/lib/journey/nhiem_vu.dart`); ghép [web/src/truyen.ts](../../../web/src/truyen.ts). Kế hoạch
[docs/tasks/2026-12-12-hoi-1-thu-kin.md](../../tasks/2026-12-12-hoi-1-thu-kin.md) (V-363), kịch bản §4. Giao diện tiến độ 4 chuông, chọn viện, huy
hiệu, bảng điểm viện: [web/src/ui/leBonChuong.ts](../../../web/src/ui/leBonChuong.ts) (thiết kế 2026-12-12.5).

| Mã | Quy tắc | Ví dụ | Xác nhận | App |
|---|---|---|---|---|
| R-VIEN-1 | **Bốn viện = bốn thanh** (người dùng 2026-12-12): **Viện Rùa** (thanh 1, mā — ngọc bích + lam) · **Viện Sóng** (thanh 2, má — cam + vàng nắng) · **Viện Chép** (thanh 3, mǎ — đỏ son + vàng) · **Viện Thác** (thanh 4, mà — tím than + bạc); biểu tượng = dấu thanh (¯ ´ ˇ `), **không chữ Hán** (R-HUD-4). Mã lưu `rua` · `song` · `chep` · `thac`. | Viện Chép: thanh 3, "Lặn sâu thì nhảy cao." | chờ | ok |
| R-VIEN-2 | **Lễ Bốn Chuông** (Phó viện trưởng Ninh, Quảng Trường): 4 thử thách — **Chuông Rùa** = Nghe thanh 4 lượt "ma" · **Chuông Sóng** = chọn câu hỏi lại ("请问，你说什么？") · **Chuông Chép** = 5 từ đã gặp (你好 · 谢谢 · 再见 · 不客气 · 名字) chọn nghĩa · **Chuông Thác** = nói theo "我叫……" (không chấm). Điểm chuông = tỉ lệ câu **đúng ngay lần đầu** (0…1); Thác xong = **0,75** cố định. **Hai chuông cao nhất** gợi ý (hoà → thứ tự Rùa, Sóng, Chép, Thác) → người chơi **chọn một trong hai** → lưu viện (`nhiemVuAct {act: 'vien'}`); **đóng giữa lễ** (Bỏ qua / Esc) → nói lại với Ninh **hoặc chạm cụm 4 chuông** đều **mở tiếp phần lễ đang dở**, chuông đã xong giữ nguyên (người dùng 2026-12-12, L-?1 — chạm cụm chuông mở tiếp lễ, không chỉ đường như ghi chú thiết kế 2026-12-12.5); đã có viện → không đổi được ở thử kín (Lễ Khai Giảng năm sau). Sai chỉ nhắc rồi chọn lại, không lưu sai (V-206). | Rùa 4/4 = 1 · Sóng sai lần đầu = 0 · Chép 4/5 = 0,8 · Thác 0,75 → gợi ý Rùa + Chép. | chờ | ok |
| R-VIEN-3 | **Vảy (điểm viện)** tính lại từ tiến độ, **không lưu riêng**: +5 mỗi bài HSK có dấu ấn · +10 mỗi chương truyện đã trả · +1 mỗi lời chào trong Trăm Lời Chào; không trừ vì sai. Ba viện còn lại (và bạn cùng viện) = **bạn NPC** có điểm giả lập **theo ngày VN** (cùng ngày luôn cùng số, không ngẫu nhiên mỗi lần mở). | 2 bài có dấu ấn + Tuần 1 đã trả + 3 lời chào → 23 Vảy. | chờ | ok |
| R-VIEN-4 | **Trăm Lời Chào bản máy**: chào "你好！" với 10 NPC khác nhau (mỗi NPC một lần, sự kiện `chao:<npc>`); bộ đếm hiện = **lời chào của mình + của các bạn NPC** (giả lập theo ngày, tối đa 100). Mạng / bộ đếm toàn server để sau (§8). | Chào Tiểu Mặc → "Trăm Lời Chào: 41 / 100 (cậu góp 1)". | chờ | ok |
