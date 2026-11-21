/**
 * Vuốt ve con vật nông trại (V-196 — R-NONG-19): chữ + số thuần (không DOM, không three) — mỗi con 1 lần "vui" / giờ (chỉ hiệu ứng, không
 * chỉ số, không lưu), con gần nhất cho phím E, chỗ người đứng vuốt. Ghép: `web/src/vuotVe.ts`.
 */

/** Một con được "vui" lại sau 1 giờ. */
export const PET_MS = 3_600_000;
/** Phím E vuốt con trong tầm này (m). */
export const PET_RANGE = 1.5;
/** Người đứng cách con (m) khi vuốt. */
export const PET_GAP = 0.65;

/** Lần vuốt lúc [now], lần "vui" trước lúc [last] (thiếu = chưa): `big` = vui lần đầu trong giờ. */
export const petBig = (last: number | undefined, now: number): boolean => last === undefined || now - last >= PET_MS;

/** Chữ nổi: "Gà trắng vui quá!" / "Gà trắng đang vui". */
export const petText = (name: string, big: boolean): string => (big ? `${name} vui quá!` : `${name} đang vui`);

type XZ = { x: number; z: number };

/** Con gần [p] nhất trong [range] m trong các loài [spots] (thứ tự loài = thứ tự ưu tiên khi bằng); không có → `null`. */
export function nearestAnimal<K extends string>(spots: Readonly<Record<K, readonly XZ[]>>, kinds: readonly K[], p: XZ, range = PET_RANGE): { k: K; i: number; d: number } | null {
  let best: { k: K; i: number; d: number } | null = null;
  for (const k of kinds)
    spots[k].forEach((a, i) => {
      const d = Math.hypot(a.x - p.x, a.z - p.z);
      if (d <= range && (!best || d < best.d)) best = { k, i, d };
    });
  return best;
}

/** Chỗ người đứng vuốt: cách con [gap] m về phía người (đứng ngay trên con → lùi về +z). */
export function petStand(animal: XZ, player: XZ, gap = PET_GAP): XZ {
  const dx = player.x - animal.x;
  const dz = player.z - animal.z;
  const d = Math.hypot(dx, dz);
  if (d < 1e-3) return { x: animal.x, z: animal.z + gap };
  return { x: animal.x + (dx / d) * gap, z: animal.z + (dz / d) * gap };
}
