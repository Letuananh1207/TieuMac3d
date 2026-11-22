# Phiếu concept: cách hiện giờ trên nhật quỹ — gắn liền cổ vật, bỏ nhãn nổi (V-212)
- Trạng thái: đã chốt (2026-11-22.10) — B giờ dạng số khắc trên bệ
- Đợi bởi: V-20261122-212

Người dùng 2026-11-22: "tôi không thích cách dòng chữ hiện giờ như này vì xấu".
Hiện (V-204): nhật quỹ đá ở quảng trường Khởi Nguyên Trấn, mặt đĩa khắc 12 canh giờ, ô đang tới (vd. Sửu) sáng vàng; phía trên
nổi **nhãn viên đen chữ kem "Giờ Sửu · 02:01"** kiểu HUD — lạc phong cách cổ vật. Ảnh: `design/screens/NhatQuy-gio.png`,
`design/screens/NhatQuy-hien-trang.png`.

## Bốn kiểu đề xuất (đều gắn vào cổ vật, không nhãn nổi)

- **A. Biển hoành phi nhỏ trên đỉnh đĩa** — tấm biển sơn son nhỏ (như biển đã chốt `bien-ten/a-hoanh-phi`) gắn trên đỉnh đĩa, chữ vàng khắc "Giờ Sửu".
- **B. Bia đá nhỏ cạnh bệ** — bia đá thấp đặt cạnh bệ nhật quỹ, chữ khắc lõm tô son, ghi giờ đang tới.
- **C. Không chữ** — kim đồng đổ bóng đúng ô canh giờ đang sáng; ô đó có hoa văn mây phát sáng nhẹ. Tên canh giờ đã khắc sẵn trên mặt đĩa.
- **D. Đèn lồng giấy trên trụ** — đèn lồng giấy treo trên trụ cạnh nhật quỹ, có chữ giờ; ban đêm đèn sáng ấm.

Chung: chữ trong ảnh chỉ tiếng Việt (giả / để trống cũng được), **không chữ Hán** (R-HUD-4); tên canh giờ trên mặt đĩa là tiếng Việt
(Tý, Sửu, Dần…). Ban ngày / ban đêm tuỳ ô.

## Câu lệnh Gemini

```gemini-cau-hinh
ten: gio-nhat-quy
loai: concept
luoi: 2x2
tham-chieu: design/screens/NhatQuy-gio.png, design/concept/bien-ten/a-hoanh-phi.png, design/screens/NhatQuy-hien-trang.png
mau: khong
```

```gemini chung
Game concept art, for a cozy children's game in a gentle ancient-Chinese fairy-tale world. Keep the soft low-poly clay-like 3D look of the FIRST and THIRD attached in-game screenshots: a stone sundial plaza with a round stone dial carved with 12 time-slots in Vietnamese words (Tý, Sửu, Dần...), one slot glowing warm gold. The SECOND picture shows the vermilion lacquered horizontal plaque with gold carving style to reuse for signage materials (warm wood, vermilion lacquer, gold, soft stone). The goal: show the current hour in a way that is part of the antique object itself, NOT a floating black pill-shaped HUD label. Any text must be Vietnamese only (short, like "Giờ Sửu") or left as blank carved marks; NO Chinese characters anywhere, no logos, no numbers overlay.
```

```gemini luoi
ONE single image split into a 2 x 2 grid of four equal panels separated by thin cream gaps. Every panel shows the same low-poly stone sundial on its plinth in the plaza, seen from the same 3/4 angle, with the glowing gold slot for the current hour, but each panel shows the current hour in a different way. Panel top-left (daytime): a small vermilion-lacquered horizontal plaque with gold carved Vietnamese lettering mounted on top of the dial's rim, like a miniature hanging signboard. Panel top-right (daytime): a small low gray stone stele standing beside the plinth, with Vietnamese lettering carved into it and filled with vermilion paint. Panel bottom-left (daytime): NO text at all; a bronze gnomon needle casting a clear shadow exactly onto the glowing time-slot, and that slot has a softly glowing cloud pattern. Panel bottom-right (night): a round paper lantern hanging from a short wooden post beside the sundial, glowing warm, with Vietnamese hour lettering on it; the dial slot glows gold in the dark blue night.
```

## Kết quả (2026-11-22)
- Vòng 1 `C:/ai3d/gemini/ra/gio-nhat-quy/luoi-1.png` (giờ bằng chữ) — người dùng: "tôi muốn phần hiển thị là giờ dạng số để dễ hiểu".
- Vòng 2 `luoi-2.png`: cùng 4 chỗ gắn, giờ "02:01" + "Giờ Sửu" nhỏ (câu lệnh: thay đoạn chữ bằng "show the CURRENT TIME AS DIGITS … exactly 02:01";
  ô: biển son trên đĩa / dải đá khắc mặt trước bệ / huy hiệu đồng tâm đĩa / thẻ gỗ treo dây đỏ). Người dùng chọn **B — khắc trên bệ** → 2026-11-22.10.
