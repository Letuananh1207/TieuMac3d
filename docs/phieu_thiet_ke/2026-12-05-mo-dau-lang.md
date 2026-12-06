# Phiếu: Mở đầu người chơi mới ở Thôn Hạnh Hoa (tỉnh dậy + lời giới thiệu + chỉ đường)
- Trạng thái: đã áp (2026-12-06.6)
- Đã vẽ: 2026-12-06.6
- Đợi bởi: kế hoạch `docs/tasks/2026-12-05-lang-que.md` (đợt 3, nhiệm vụ 22) · cảnh làng chờ concept `2026-12-05-concept-lang-que`

## Dán vào canvas
**Màn / thành phần**: lớp mở đầu của người chơi mới — (A) màn tỉnh dậy trong gian trong nhà mình, (B) khung lời giới thiệu của Trưởng
làng (dùng khung thoại NPC hiện có, cần xem có phải thêm gì không), (C) thẻ "nhiệm vụ đầu" + chỉ đường ra cổng làng.

**Cần gì**: người chơi mới (máy chưa có dữ liệu) lần đầu mở app — sau màn Chọn đệ tử (giới tính) — vào cảnh **tỉnh dậy** ở gian trong
nhà mình ở Thôn Hạnh Hoa, ra sân gặp Trưởng làng nghe giới thiệu "sinh ra ở làng này", rồi được dẫn đi lên Khởi Nguyên Trấn. Ngắn
(≤ 30 giây nếu đọc nhanh), bấm được để qua nhanh; không chặn người chơi tự đi.
- Mở khi: lần đầu vào cảnh (chưa mở đầu). Đóng khi: hết trang lời giới thiệu → hiện thẻ nhiệm vụ đầu → tự thu vào khung nhiệm vụ góc màn.
- (A) Tỉnh dậy: có cần chữ / hiệu ứng mở mắt (màn tối dần sáng, nhân vật ngồi dậy) không? Một dòng chữ gợi ý "Ra sân thôi" ở đâu?
- (B) Lời Trưởng làng ≤ 3 trang (nội dung có sẵn ở `web/src/zones/langThoai.ts` `LOI_MO_DAU`), nút "Tiếp" / "Bỏ qua".
- (C) Thẻ nhiệm vụ đầu "Lên Khởi Nguyên Trấn" — giống / khác khung nhiệm vụ góc màn (thiết kế 2026-12-02.1)? Dấu chỉ đường tới cổng làng.

**Trạng thái phải vẽ**: dọc 390×844 + ngang 844×390; A (tỉnh dậy), B trang 1 / trang cuối, C (thẻ hiện) + C thu về góc; người chơi Nam và Nữ
(xưng "công tử" / "tiểu thư" — R-NPC-11).

**Luật phải theo (nguyên văn sổ `docs/testing/quy_tac/LANG.md`)**:
- R-LANG-3: máy mới (chưa xong mở đầu — R-LANG-4) mở app → (chọn giới — R-NV-1) → **tỉnh dậy ở gian trong nhà mình** (dáng ngồi dậy) → ra sân,
  một người trong làng (**Trưởng làng**) nói lời giới thiệu ngắn ("con sinh ra ở Thôn Hạnh Hoa…", ≤ 3 trang thoại R-NPC-2, xưng hô theo giới —
  R-NPC-11) → nhiệm vụ đầu **"Lên Khởi Nguyên Trấn"** (khung nhiệm vụ R-NHIEM-11, dấu chỉ đường R-NHIEM-9). Lời giới thiệu xong → ghi **đã mở
  đầu** ngay (mở app lại không lặp).
- R-HUD-4: chữ trên màn chỉ tiếng Việt, không chữ Hán.

**Chuỗi mới**: "Lên Khởi Nguyên Trấn" · "Thôn Hạnh Hoa" · "Tiếp" · "Bỏ qua" (nếu cần) · gợi ý ra sân (đặt tên).

**Dùng lại**: khung thoại NPC (`web/src/ui/` thoại gọn), khung nhiệm vụ góc màn + dấu "!"/"?" (thiết kế 2026-12-02.1), màn Chọn đệ tử
(thiết kế 2026-11-22.37) — mở đầu nối ngay sau màn này. Không dùng viên thuốc trắng đỉnh màn cho gợi ý (đã bỏ).

**Gợi ý (không bắt buộc)**: màn tối mở dần như chớp mắt; Trưởng làng đứng chờ ở cổng ngõ; thẻ nhiệm vụ trượt vào góc.

**App đang có**: dấu `getProgress.intro` + `setIntro` (`web/src/zones/moDau.ts`, `app/lib/journey/mo_dau.dart`); lời giới thiệu
`LOI_MO_DAU`; chọn cảnh lúc vào `canhLucVao` — chưa ghép (làng chưa có cảnh).
