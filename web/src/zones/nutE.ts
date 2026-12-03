/**
 * Phím E = phím tương tác chung (R-DIEU-10, V-316 — người dùng 2026-12-03: "nói chuyện được với NPC thì cũng dùng E").
 * Thuần (không DOM): chọn nút nổi E sẽ bấm trong các nút nổi đang hiện. Luật ưu tiên:
 *   1. chỉ nút nổi **đang hiện** mới là ứng viên;
 *   2. NPC có dấu nhiệm vụ "!" / "?" (R-NHIEM-9) thắng mọi nút khác;
 *   3. còn lại: nút có chỗ (NPC / ghế / biển / chủ trò / cổng) **gần người chơi nhất**;
 *   4. cách nhau dưới `HOA_E` m coi như bằng → theo thứ tự `THU_TU_E` (Nói chuyện trước).
 * Nút riêng của vườn / nông trại / hái măng (R-VUON-2, R-NONG-1, R-MANG) chỉ hiện ở chỗ riêng, xét trước (giữ như cũ).
 */

export type NutEId =
  "noiChuyen" | "tro" | "ngoi" | "choCa" | "ngheBia" | "cachChoi" | "cua";

/** Thứ tự khi hai nút cách gần bằng nhau. */
export const THU_TU_E: readonly NutEId[] = [
  "noiChuyen",
  "tro",
  "ngoi",
  "choCa",
  "ngheBia",
  "cachChoi",
  "cua",
]; // choCa: "Cho cá ăn" (R-AO-1); ngheBia: loa nghe lại bia (R-AM-8)

/** Chênh khoảng cách (m) dưới mức này coi như bằng nhau. */
export const HOA_E = 0.05;

export interface UngVienE {
  id: NutEId;
  /** khoảng cách ngang (m) từ người chơi tới chỗ của nút */
  khoang: number;
  /** NPC có dấu "!" / "?" */
  dau?: boolean;
}

/** Nút E sẽ bấm; không nút nào đang hiện → null. */
export function chonNutE(
  ds: readonly (UngVienE | null | undefined)[],
): NutEId | null {
  let best: UngVienE | null = null;
  for (const u of ds) {
    if (!u) continue;
    if (!best || hon(u, best)) best = u;
  }
  return best?.id ?? null;
}

function hon(a: UngVienE, b: UngVienE): boolean {
  if (!!a.dau !== !!b.dau) return !!a.dau;
  if (Math.abs(a.khoang - b.khoang) >= HOA_E) return a.khoang < b.khoang;
  return THU_TU_E.indexOf(a.id) < THU_TU_E.indexOf(b.id);
}
