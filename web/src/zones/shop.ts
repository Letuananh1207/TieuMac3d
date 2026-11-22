/**
 * Tiệm Tạp hoá 雜貨 trong cảnh (R-TIEN-6, cảnh 2026-11-14.14): cửa tiệm ở đâu (dấu Tạp hoá trên bản đồ).
 * Mở tiệm qua chưởng quỹ Phúc đại thúc (thoại `tap-hoa`, V-253) — nút nổi "Vào tiệm" đã bỏ.
 * Thuần — không three, không DOM. Mã nhà `tap-hoa` do thiết kế chốt (design/CHANGELOG.md 2026-11-14.14 — không đổi).
 */

/** Mã nhà Tạp hoá trong đặc tả cảnh (`buildings[].id`). */
export const SHOP_ID = 'tap-hoa';

/** Nhà trong đặc tả cảnh (cùng dạng `BuildingSpec` của `scene/spec.ts` — zones không import scene). */
export interface BuildingLike {
  id: string;
  x: number;
  z: number;
  /** sâu (m) theo trục z trước khi xoay — mặt tiền ở phía +z */
  d: number;
  /** độ, bội 90 */
  rotY?: number;
}

/** Giữa mặt tiền (cửa) tiệm Tạp hoá: tâm nhà + nửa chiều sâu theo hướng mặt tiền; không có tiệm → `null`. */
export function shopDoor(buildings: readonly BuildingLike[]): { x: number; z: number } | null {
  const b = buildings.find((x) => x.id === SHOP_ID);
  if (!b) return null;
  const a = ((b.rotY ?? 0) * Math.PI) / 180;
  const r = (v: number): number => Math.round(v * 1e6) / 1e6;
  return { x: r(b.x + Math.sin(a) * (b.d / 2)), z: r(b.z + Math.cos(a) * (b.d / 2)) };
}
