/**
 * Con vật đi theo sau nhân vật (R-NONG-20 — dắt đi dạo, không dây): logic thuần (không three) — mỗi khung chọn đích + tốc độ cho con:
 * đứng yên khi đã gần (≤ [THEO.xa], có trễ: dừng ở [THEO.gan]), đi tới điểm cách nhân vật [THEO.gan] m phía con đang đứng, nhanh dần
 * khi bị bỏ xa, xa quá [THEO.nhay] m → hiện ngay sau lưng. Tránh va chạm đơn giản: đích lọt trong vật cản (chuồng, thùng, ao…) → đẩy ra
 * mép; đường thẳng cắt vật cản → đi vòng qua góc gần nhất (ô) / mép ngoài (vòng tròn). Ghép: `web/src/datDiDao.ts`.
 */

export type XZ = { x: number; z: number };
/** Vật cản: ô chữ nhật (chuồng, thùng, biển) hoặc vòng tròn (ao). */
export type VatCan = { x0: number; z0: number; x1: number; z1: number } | { x: number; z: number; r: number };

export const THEO = {
  /** khoảng cách đứng lại sau nhân vật (m) */
  gan: 1.3,
  /** xa hơn mới bắt đầu đi (m) — 1,2 … 2 m theo thiết kế */
  xa: 2,
  /** bỏ xa quá (m) → hiện ngay sau lưng (dịch chuyển, qua vòng…) */
  nhay: 12,
  /** tốc độ tối đa (m/s) — đuổi kịp nhân vật đang chạy (RUN_SPEED 7) */
  toiDa: 7.5,
  /** tăng tốc theo khoảng bị bỏ (m/s mỗi m) */
  duoi: 1.6,
  /** lề tránh vật cản (m) */
  le: 0.35,
} as const;

export interface BuocTheo {
  /** đích bước này (đứng yên → chỗ đang đứng) */
  goal: XZ;
  /** tốc độ (m/s), 0 = đứng */
  speed: number;
  /** đang đi (giữ cho khung sau — trễ dừng / đi) */
  moving: boolean;
  /** đặt thẳng con tới đây (bị bỏ quá xa); `null` = không */
  snap: XZ | null;
}

const dist = (a: XZ, b: XZ): number => Math.hypot(a.x - b.x, a.z - b.z);
const isRect = (o: VatCan): o is Extract<VatCan, { x0: number }> => 'x0' in o;

function grow(o: VatCan, m: number): VatCan {
  return isRect(o) ? { x0: o.x0 - m, z0: o.z0 - m, x1: o.x1 + m, z1: o.z1 + m } : { x: o.x, z: o.z, r: o.r + m };
}

/** Điểm [p] nằm trong vật cản [o]. */
export function trongVat(o: VatCan, p: XZ): boolean {
  return isRect(o) ? p.x > o.x0 && p.x < o.x1 && p.z > o.z0 && p.z < o.z1 : dist(o, p) < o.r;
}

/** Đẩy [p] ra mép gần nhất của [o] (đã ở ngoài → giữ nguyên). */
export function dayRa(o: VatCan, p: XZ): XZ {
  if (!trongVat(o, p)) return p;
  if (!isRect(o)) {
    const d = dist(o, p);
    if (d < 1e-6) return { x: o.x, z: o.z + o.r + 0.01 };
    const k = (o.r + 0.01) / d;
    return { x: o.x + (p.x - o.x) * k, z: o.z + (p.z - o.z) * k };
  }
  const opts: XZ[] = [
    { x: o.x0 - 0.01, z: p.z },
    { x: o.x1 + 0.01, z: p.z },
    { x: p.x, z: o.z0 - 0.01 },
    { x: p.x, z: o.z1 + 0.01 },
  ];
  return opts.reduce((b, c) => (dist(c, p) < dist(b, p) ? c : b));
}

/** Đoạn a → b có đi xuyên [o] không (chạm mép không tính). */
export function catVat(o: VatCan, a: XZ, b: XZ): boolean {
  if (!isRect(o)) {
    const dx = b.x - a.x;
    const dz = b.z - a.z;
    const L = dx * dx + dz * dz;
    const t = L < 1e-9 ? 0 : Math.max(0, Math.min(1, ((o.x - a.x) * dx + (o.z - a.z) * dz) / L));
    return dist(o, { x: a.x + dx * t, z: a.z + dz * t }) < o.r - 1e-6;
  }
  // Liang–Barsky: cắt đoạn vào ô thu nhỏ một chút (đi sát mép không tính là xuyên)
  const e = 1e-4;
  const [x0, z0, x1, z1] = [o.x0 + e, o.z0 + e, o.x1 - e, o.z1 - e];
  const dx = b.x - a.x;
  const dz = b.z - a.z;
  let t0 = 0;
  let t1 = 1;
  for (const [p, q] of [
    [-dx, a.x - x0],
    [dx, x1 - a.x],
    [-dz, a.z - z0],
    [dz, z1 - a.z],
  ] as const) {
    if (Math.abs(p) < 1e-12) {
      if (q < 0) return false;
      continue;
    }
    const r = q / p;
    if (p < 0) t0 = Math.max(t0, r);
    else t1 = Math.min(t1, r);
    if (t0 > t1) return false;
  }
  return true;
}

/** Điểm vòng qua [o] (đã nới lề) trên đường a → b: ô → góc thấy được từ a có tổng đường ngắn nhất; vòng tròn → mép ngoài phía đoạn. */
function diVong(o: VatCan, a: XZ, b: XZ): XZ {
  if (!isRect(o)) {
    const dx = b.x - a.x;
    const dz = b.z - a.z;
    const L = dx * dx + dz * dz;
    const t = L < 1e-9 ? 0 : Math.max(0, Math.min(1, ((o.x - a.x) * dx + (o.z - a.z) * dz) / L));
    let nx = a.x + dx * t - o.x;
    let nz = a.z + dz * t - o.z;
    let n = Math.hypot(nx, nz);
    if (n < 1e-6) [nx, nz, n] = [-dz, dx, Math.sqrt(L) || 1]; // đi thẳng qua tâm → rẽ một bên
    const k = (o.r + 0.4) / n;
    return { x: o.x + nx * k, z: o.z + nz * k };
  }
  const m = 0.15;
  const corners: XZ[] = [
    { x: o.x0 - m, z: o.z0 - m },
    { x: o.x1 + m, z: o.z0 - m },
    { x: o.x0 - m, z: o.z1 + m },
    { x: o.x1 + m, z: o.z1 + m },
  ];
  const seen = corners.filter((c) => !catVat(o, a, c));
  const pool = seen.length ? seen : corners;
  return pool.reduce((best, c) => (dist(a, c) + dist(c, b) < dist(a, best) + dist(best, b) ? c : best));
}

/** Đích tránh vật cản cho đường [from] → [goal]: đẩy đích ra khỏi vật, gặp vật đầu tiên cắt đường → điểm vòng. Vật chứa [from] bỏ qua. */
export function tranhVat(from: XZ, goal: XZ, vat: readonly VatCan[]): XZ {
  const big = vat.map((o) => grow(o, THEO.le));
  let g = goal;
  for (const o of big) if (!trongVat(o, from)) g = dayRa(o, g);
  let first: { o: VatCan; d: number } | null = null;
  for (const o of big) {
    if (trongVat(o, from) || !catVat(o, from, g)) continue;
    const c = isRect(o) ? { x: (o.x0 + o.x1) / 2, z: (o.z0 + o.z1) / 2 } : o;
    const d = dist(from, c);
    if (!first || d < first.d) first = { o, d };
  }
  return first ? diVong(first.o, from, g) : g;
}

/**
 * Một khung: con ở [pet], nhân vật ở [player], [moving] = khung trước con đang đi, [base] = tốc độ đi thường của loài (m/s).
 * Đang đứng: đi khi xa hơn [THEO.xa]; đang đi: dừng khi tới [THEO.gan]. Tốc độ = base + (khoảng − gần) × duoi, tối đa [THEO.toiDa].
 */
export function buocTheo(pet: XZ, player: XZ, moving: boolean, base: number, vat: readonly VatCan[] = []): BuocTheo {
  const d = dist(pet, player);
  const ux = d > 1e-6 ? (pet.x - player.x) / d : 0;
  const uz = d > 1e-6 ? (pet.z - player.z) / d : 1;
  const behind = { x: player.x + ux * THEO.gan, z: player.z + uz * THEO.gan };
  if (d > THEO.nhay) {
    const big = vat.map((o) => grow(o, THEO.le));
    const at = big.reduce((p, o) => (trongVat(o, player) ? p : dayRa(o, p)), behind);
    return { goal: at, speed: 0, moving: false, snap: at };
  }
  const go = moving ? d > THEO.gan + 0.05 : d > THEO.xa;
  if (!go) return { goal: { x: pet.x, z: pet.z }, speed: 0, moving: false, snap: null };
  const speed = Math.min(THEO.toiDa, Math.max(base, base + (d - THEO.gan) * THEO.duoi));
  return { goal: tranhVat(pet, behind, vat), speed, moving: true, snap: null };
}
