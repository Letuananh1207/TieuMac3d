# Kế hoạch: Đảo nông trại riêng nối cầu bên phải nhà (V-20261120-128)

- Yêu cầu (người dùng 2026-11-20): "thu hẹp vùng đất nhà lại … thêm 1 phần để sang nông trại riêng nằm ở bên phải toà nhà".
- Thiết kế đã chốt: `design/CHANGELOG.md` 2026-11-20.1, ảnh `design/concept/dao-nong-trai/{tren,vao}.png`, phiếu
  `docs/phieu_thiet_ke/2026-11-20-concept-dao-nong-trai.md`.
- Loại: đổi bố cục cảnh (cùng cảnh `nha-ta`, không map mới, không màn tải) · Cỡ: vừa · Trạng thái: xong (chờ gộp, chờ chép luật online)

## Phạm vi
- Đặc tả `design/scene/nha-ta.json`; địa hình nhiều đảo (`terrain.edge.islands` — mới, mặc định rỗng = một vòng như cũ).
- Không đổi luật chơi nông trại (R-NONG-2…11), không đổi HUD (bảng ao cá làm ở việc `viec/bang-ao-ca`).

## Nhiệm vụ
1. **Địa hình nhiều đảo** (`scene/spec.ts`, `terrainHeight.ts`, `specCheck.ts`): `edge.islands` = các đảo tròn / dải bo tròn (`to`);
   đất = hợp các đảo, ngoài mọi đảo đổ vực. Cỏ / hoa / đá rải theo đảo (`landSampler`); bản đồ vùng vẽ mép từng đảo (`zones/areaMap.ts`).
   Xong khi: cảnh khác không đổi (cùng dãy ngẫu nhiên), `scene:check` kiểm đảo trong lưới.
2. **Đặc tả Nhà của ta** — đảo nhà tâm (0; −3,5) r 16 + dải Bến mây (0; 11 → 22,6) r 3,6; đảo nông trại tâm (37,5; −3) r 15,5; mép
   vực rộng 5 m (khoảng mây giữa hai đảo sâu dưới biển mây). Cầu treo gỗ lan can dây (`bridges`, `treo`) tâm (19; −8) dài 13 quay 90°,
   lối đất từ cạnh đông sân (7; −8) tới đầu cầu. Đảo nông trại: chuồng gà (32,5; −10,5) tây bắc, chuồng bò (44; −8) đông bắc, ao cá
   (36,5; 3) phía nam, biển "Ao cá" phía tây nam ao (gần đầu cầu). Trúc / tùng ở mép hai đảo. Vùng đặt đồ: đảo nhà + hành lang cầu
   (cấm "Lối đi") + đảo nông trại; vùng cấm nông trại theo chỗ mới. Khu bản đồ "Nông trại".
3. **Luật** `docs/testing/quy_tac/{NHA,NONG,BANDO}.md`: R-NHA-1/2/3/5/7, R-NONG-1, R-BANDO-2 — toạ độ / bố cục mới.
4. **Test**: `nhaPhamVi.test.ts` (đi 8 hướng trên hai đảo có / không cầu, qua cầu, đồ cũ tự dời), `nongSpec`, `chuongBoModel`,
   `areaMapScenes`.
5. **Ảnh** `design/screens/Canh-dao-nong-trai-{tren,vao}.png`; `docs/thiet_ke_da_ap.md` dòng 2026-11-20.1 (phần đảo).

## Cần kiểm tra
Đồ trang trí đã đặt ở chỗ nay ngoài đảo → `settleScene` tự dời (R-NHA-3, có sẵn). Nút nổi nông trại, va chạm, bò đi lại, cá — đều
tính tương đối theo đặc tả, đi theo chỗ mới.
