# Cửa ra Nông trại: cổng tre mái rơm (V-180)
- Yêu cầu: "Dựng ngay" — dựng cổng theo concept 2026-11-21.39 (`design/concept/cong-nong-trai/cong-tre-mai-rom.png`).
- Loại: cảnh 3D + đặc tả · Cỡ: vừa · Trạng thái: xong

## Phạm vi
**Sẽ sửa** `web/src/scene/spec.ts` (`GATE_KINDS` + `tre`) · `web/src/scene/kien_truc/cong_tre.ts` (mới: cột tre, xà, chống chéo, mái rơm,
cánh tre đan, dây treo biển) · `kien_truc/tuong.ts` (`treGate`: tường vôi dừng sau cột, biển gỗ treo; lối + va chạm) ·
`design/scene/nha-ta.json` (cổng `tre` rộng 2,5 + biển "Nông trại" mặt tây; lối đất tới x 16,2; vòng "Nông trại" ra ngoài tường
(13,2…15,6; −6,2…−3,8)) · sổ R-NHA-1, R-NHA-5, R-NONG-1, R-BANDO-2 · test `nhaPhamVi.test.ts`, `areaMapScenes.test.ts`.

## Nhiệm vụ
- [x] 1. Kiểu cổng `tre` + dựng (`cong_tre.ts`, `tuong.ts`).
- [x] 2. Đặc tả nhà: cổng tre, lối đất, vòng sáng ngoài tường (phiên VS Code làm thay `/canh`, người dùng "Dựng ngay").
- [x] 3. Sổ luật + test; chụp Canvas 3D `?vung=nha-ta&gio=10&cam=6,2.6,-1&tam=12,-5,2`.
