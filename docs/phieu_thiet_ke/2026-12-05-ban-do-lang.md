# Phiếu: Thôn Hạnh Hoa trên bản đồ truyền tống + bản đồ nhỏ làng
- Trạng thái: **đã áp (V-350)** — phần A: tranh nền vẽ lại góc trái dưới (design/CHANGELOG 2026-12-06.3); phần B (bản đồ nhỏ / lớn cảnh làng) đã có từ V-335
- Đợi bởi: kế hoạch `docs/tasks/2026-12-05-lang-que.md` (đợt 1, nhiệm vụ 14)

## Dán vào canvas
**Thành phần**: (A) vùng **Thôn Hạnh Hoa** vẽ trên nền bản đồ truyền tống (`design/scene/ban-do/ban-do-nen.webp`) ở chỗ ô "Nhà của ta" hiện nay
(góc dưới trái), có nhãn tên; (B) biểu tượng / màu cho bản đồ nhỏ + bản đồ lớn của cảnh làng (cổng làng, chợ, ruộng, ngõ nhà mình, đình).

**Cần gì**: người chơi thấy làng là "quê nhà" trên bản đồ thế giới, chạm vào là bay về làng (hạc đáp ở cổng làng). Nhà của ta không còn ô riêng
trên bản đồ (vào bằng nút Về nhà hoặc cổng ngõ trong làng). Bản đồ nhỏ của làng chỉ được chợ, ruộng nhà mình, cổng ngõ, cổng làng.

**Trạng thái phải vẽ**: dọc 390×844 + ngang 844×390; ô làng thường / trỏ (hover) / đang ở đây; bản đồ nhỏ làng.

**Luật phải theo**:
- R-LANG-1: trên bản đồ truyền tống ô **"Thôn Hạnh Hoa"** đặt ở chỗ ô "Nhà của ta" hiện nay. Biển, tên khu chỉ tiếng Việt (R-HUD-4).
- R-BANDO-* (bản đồ nhỏ + lớn, nhãn trên bản đồ truyền tống) — như các vùng khác.

**Chuỗi mới**: "Thôn Hạnh Hoa", tên khu trong làng: "Cổng làng" · "Chợ quê" · "Ruộng nhà mình" · "Ngõ nhà mình" · "Đình làng" · "Bãi chăn".

**Dùng lại**: bản đồ truyền tống + bản đồ vùng hiện có (thiết kế 2026-11-14.20), nhãn cấp vùng.

**App đang có**: `design/scene/ban-do/ban-do.json` (ô `nha-ta`), `web/src/zones/journeyMap.ts`, `web/src/ui/{miniMap,areaMapPanel}.ts`.
