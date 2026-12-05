/**
 * Đặc tả "ngày ra, đêm về" của vật nuôi nông trại (V-196 — R-NONG-18): giờ ra / về, cửa hai chuồng, các bãi cỏ cho đi lại ban
 * ngày, vòng bơi trên ao cho vịt / ngỗng. `farm.roam` không có (mặc định `null`) = vật nuôi ở trong chuồng cả ngày như cũ.
 * Thuần dữ liệu (không three) — kiểm bằng [checkFarmRoam] (`scene:check`).
 */

type Rect4 = [number, number, number, number];

/** Một bãi cỏ: chuồng nào ra đây (`ga` = gà; vịt / ngỗng xuống ao — `bo` = bò con, thỏ), ô [x0, z0, x1, z1], điểm rẽ `via` trên đường ra. */
export interface RoamField {
  pen: 'ga' | 'bo';
  area: Rect4;
  /** điểm đi qua giữa cửa chuồng và bãi (tránh góc chuồng); thiếu = đi thẳng */
  via?: [number, number];
}

export interface FarmRoamSpec {
  /** giờ VN ra chuồng (sáng) / về chuồng (chạng vạng) — R-NONG-18 */
  outFrom: number;
  outTo: number;
  /** mỗi con lệch giờ ra / về ngẫu nhiên tới [stagger] phút (không ra cùng lúc) */
  stagger: number;
  /** cửa sân gà: [x trong, z trong, x ngoài, z ngoài] — đi qua hai điểm này khi ra / về */
  coopGate: Rect4;
  /** cửa chuồng bò: như [coopGate] */
  penGate: Rect4;
  /** vòng bơi của vịt / ngỗng = phần bán kính ao (0,2–0,85) */
  swim: number;
  fields: RoamField[];
}

interface PondLike {
  x: number;
  z: number;
  r: number;
}
interface Box {
  x: number;
  z: number;
  w: number;
  d: number;
}
interface PathLike {
  from: [number, number];
  to: [number, number];
  width: number;
}

/** Khoảng cách điểm (px, pz) tới đoạn a–b. */
function segDist(px: number, pz: number, a: [number, number], b: [number, number]): number {
  const dx = b[0] - a[0];
  const dz = b[1] - a[1];
  const L = dx * dx + dz * dz || 1;
  const t = Math.max(0, Math.min(1, ((px - a[0]) * dx + (pz - a[1]) * dz) / L));
  return Math.hypot(px - a[0] - t * dx, pz - a[1] - t * dz);
}

/**
 * Kiểm `farm.roam` (R-NONG-18): giờ hợp lệ, có bãi cho cả hai chuồng, mỗi bãi ≥ 1 × 1 m, **không đè** sân gà / chuồng bò / thùng
 * thức ăn, cách mép ao ≥ 0,5 m (sau bờ đá), cách mép lối đất ≥ 0,3 m, không trùm cây có va chạm; điểm ngoài cửa chuồng nằm ngoài rào.
 */
export function checkFarmRoam(
  ro: FarmRoamSpec | null | undefined,
  f: { coop: Box; cowPen: Box & { rotY?: number }; pond: (PondLike & { stone?: number }) | null; feeder: Box | null },
  paths: readonly PathLike[],
  trees: readonly { x: number; z: number; w: number; d: number; collide?: boolean }[],
): string[] {
  if (!ro) return [];
  const out: string[] = [];
  if (!(ro.outFrom >= 4 && ro.outFrom < ro.outTo && ro.outTo <= 20)) out.push('farm.roam: 4 ≤ outFrom < outTo ≤ 20 (giờ)');
  if (!(ro.stagger >= 0 && ro.stagger <= 60)) out.push('farm.roam.stagger: 0–60 phút');
  if (f.pond && !(ro.swim >= 0.2 && ro.swim <= 0.85)) out.push('farm.roam.swim: 0,2–0,85 bán kính ao');
  for (const pen of ['ga', 'bo'] as const) if (!ro.fields.some((x) => x.pen === pen)) out.push(`farm.roam.fields: cần ít nhất một bãi cho chuồng ${pen}`);
  const swap = Math.round((f.cowPen.rotY ?? 0) / 90) % 2 === 1;
  const pen = { ...f.cowPen, w: swap ? f.cowPen.d : f.cowPen.w, d: swap ? f.cowPen.w : f.cowPen.d };
  const overlap = (a: Rect4, b: Box, pad = 0): boolean =>
    a[0] < b.x + b.w / 2 + pad && a[2] > b.x - b.w / 2 - pad && a[1] < b.z + b.d / 2 + pad && a[3] > b.z - b.d / 2 - pad;
  const inside = (x: number, z: number, b: Box): boolean => Math.abs(x - b.x) < b.w / 2 && Math.abs(z - b.z) < b.d / 2;
  ro.fields.forEach((fl, i) => {
    const [x0, z0, x1, z1] = fl.area;
    const at = `farm.roam.fields[${i}]`;
    if (!(x1 - x0 >= 1 && z1 - z0 >= 1)) out.push(`${at}.area: ≥ 1 × 1 m (x0 < x1, z0 < z1)`);
    if (overlap(fl.area, f.coop) || overlap(fl.area, pen)) out.push(`${at}: đè sân gà / chuồng bò`);
    if (f.feeder && overlap(fl.area, f.feeder, 0.3)) out.push(`${at}: đè thùng thức ăn`);
    // điểm gần tâm ao nhất trong ô
    const pd = f.pond; // khu nhà không ao (V-335) → bỏ qua
    const nx = pd ? Math.max(x0, Math.min(x1, pd.x)) : 0;
    const nz = pd ? Math.max(z0, Math.min(z1, pd.z)) : 0;
    if (pd && Math.hypot(nx - pd.x, nz - pd.z) < pd.r + (pd.stone ?? 0.5) + 0.5) out.push(`${at}: cách mép ao ≥ 0,5 m (sau bờ đá)`);
    // lối: lấy mẫu lưới trong ô, điểm nào cách tâm lối < nửa bề rộng + 0,3 → đè lối
    const hitPath = paths.some((p) => {
      for (let a = 0; a <= 8; a++)
        for (let b = 0; b <= 8; b++) if (segDist(x0 + ((x1 - x0) * a) / 8, z0 + ((z1 - z0) * b) / 8, p.from, p.to) < p.width / 2 + 0.3) return true;
      return false;
    });
    if (hitPath) out.push(`${at}: đè lối đất (cách mép lối ≥ 0,3 m)`);
    if (trees.some((t) => t.collide && overlap(fl.area, t))) out.push(`${at}: trùm gốc cây có va chạm`);
  });
  if (inside(ro.coopGate[2], ro.coopGate[3], f.coop) || !inside(ro.coopGate[0], ro.coopGate[1], f.coop)) out.push('farm.roam.coopGate: điểm đầu trong sân gà, điểm sau ngoài rào');
  if (inside(ro.penGate[2], ro.penGate[3], pen) || !inside(ro.penGate[0], ro.penGate[1], pen)) out.push('farm.roam.penGate: điểm đầu trong chuồng bò, điểm sau ngoài rào');
  return out;
}
