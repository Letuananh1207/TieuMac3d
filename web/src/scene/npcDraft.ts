/**
 * **Bản thử** hai NPC Khởi Nguyên Trấn (V-20261114-31, kế hoạch `docs/tasks/2026-11-14-npc-khat-nhi-go-mo.md`, đã duyệt):
 * chỗ ngồi Tiểu Líu Lo (R-NPC-6) + đường vòng B của Lão Canh (R-NPC-7). Chưa vào cảnh app — chỉ Canvas 3D `?dang=go-mo` và
 * test cảnh dùng. Khi có model, `/canh` chép đúng hai mục này vào `npcs` của `design/scene/scene.json` (rồi `scene:check`).
 */
import type { NpcSpec } from './spec';

// Tiểu Líu Lo: góc tây nam Quảng Trường (người dùng chọn 2026-11-15 thay chỗ cũ (−6,2; 25,6) trước Tạp hoá) — đã vào đặc tả
// 2026-11-16 (V-20261116-94), tạm gỡ khỏi đặc tả cùng ngày chờ model mới (V-20261116-102, CHANGELOG 2026-11-16.23) — đưa
// lại thì chép đúng mục này vào `npcs`; giữ cho test + `--thu-npc` + Canvas 3D `?dang=go-mo` (bản thử chỉ hiện khi có tham số)
export const DRAFT_KHAT_NHI: NpcSpec = { id: 'khat-nhi', x: -10, z: 14, rotY: 110, pose: 'ngoi', scale: 0.8 };

export const DRAFT_GO_MO: NpcSpec = {
  id: 'go-mo',
  x: 2.5,
  z: 44,
  rotY: 180,
  speed: 1.1,
  route: [
    // đầu nam: tới gần cổng xuống núi (z 51, V-39 kéo dài lối Cổng Trấn), quay đầu trước vòng "Về nhà"
    [2.5, 44],
    [-2.5, 44],
    [-2.5, 18],
    // làn tây: x −3,5 (V-255 — khu Học Đường mới chiếm góc tây nam Quảng Trường x −16,5 … −5,5)
    [-3.5, 10],
    [-3.5, -8],
    [-2.5, -14],
    [-2.5, -19],
    // đầu bắc: quay đầu ở đỉnh Thiên Bậc, mép bục Truyền Tống Đài (V-41: bậc z −20 … −36, bục từ z −35)
    [-1.5, -35],
    [1.5, -35],
    [1.5, -20],
    [2.5, -14],
    [8, -8],
    [8, 8],
    [2.5, 14],
    [2.5, 18],
  ],
};

export const DRAFT_TOWN_NPCS: readonly NpcSpec[] = [DRAFT_KHAT_NHI, DRAFT_GO_MO];
