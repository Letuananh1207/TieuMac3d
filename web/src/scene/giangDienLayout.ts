/**
 * Bố cục Thuỷ Tinh Giảng Điện (V-332 — `HallSpec`, `congTrinhBienSpec.ts`): mọi vị trí trong hệ của điện (tâm nền, mặt trước +z,
 * trước khi quay `rotY`), suy từ bán kính nền `r` theo tỉ lệ concept (∅ 12 m: cột trên vòng 4,6 m, đài cách tâm 2,7 m về sau).
 * Thuần (không three) — `giangDien.ts` dựng hình, test kiểm va chạm / chỗ đứng.
 */
import type { HallSpec } from './congTrinhBienSpec';

export type XZ = [number, number];

/** Bậc nền: 3 vòng đồng tâm, ngoài thấp → trong cao. */
export interface HallTier {
  r: number;
  y: number;
}

export interface HallLayout {
  tiers: HallTier[];
  /** mặt sàn điện (m trên đất) */
  floorY: number;
  pillarH: number;
  /** vòng đặt cột */
  ringR: number;
  pillars: XZ[];
  /** vách pha lê: đoạn nối hai cột (hai bên + sau; ba khoảng trước để mở) */
  panels: [XZ, XZ][];
  /** đài giảng: tâm, rộng (x), sâu (z), cao trên sàn */
  dais: { x: number; z: number; w: number; d: number; h: number };
  /** bình phong 3 tấm sau đài: mỗi tấm một đoạn (đầu, cuối) */
  screen: [XZ, XZ][];
  screenH: number;
  /** chỗ Long Vương đứng trên đài (nhìn +z) */
  teacher: XZ;
  cushions: XZ[];
  /** đèn lồng ngọc treo dưới hiên */
  lanterns: XZ[];
}

const PILLARS = 8;
/** khoảng (đánh số từ trước, theo chiều kim đồng hồ nhìn từ trên) có vách: 2…6 = trái, sau-trái, sau, sau-phải, phải */
const PANEL_GAPS = [2, 3, 4, 5, 6];

const polar = (r: number, a: number): XZ => [Math.sin(a) * r, Math.cos(a) * r];

export function hallLayout(h: HallSpec): HallLayout {
  const step = h.stepH ?? 0.18;
  const tiers = [0, 1, 2].map((i) => ({ r: h.r - 0.4 * i, y: step * (i + 1) }));
  const ringR = h.r - 1.4;
  // cột lệch nửa khoảng → giữa mặt trước (+z) là khoảng trống (lối vào)
  const pillars = Array.from({ length: PILLARS }, (_, k) => polar(ringR, Math.PI / PILLARS + (k * 2 * Math.PI) / PILLARS));
  const panels = PANEL_GAPS.map((m): [XZ, XZ] => [pillars[(m - 1 + PILLARS) % PILLARS], pillars[m % PILLARS]]);
  const k = h.r / 6;
  const dais = { x: 0, z: -2.7 * k, w: 3.4 * k, d: 1.7 * k, h: 0.4 };
  // bình phong: tấm giữa thẳng, hai tấm cánh gập về trước 35°
  const sz = dais.z - dais.d / 2 + 0.15;
  const half = 0.65 * k;
  const wing = 1.2 * k;
  const fold = (35 * Math.PI) / 180;
  const screen: [XZ, XZ][] = [
    [[-half, sz], [half, sz]],
    [[-half, sz], [-half - Math.cos(fold) * wing, sz + Math.sin(fold) * wing]],
    [[half, sz], [half + Math.cos(fold) * wing, sz + Math.sin(fold) * wing]],
  ];
  const cushions: XZ[] = [];
  const row = (rad: number, degs: number[]): void => {
    for (const d of degs) {
      const a = (d * Math.PI) / 180;
      cushions.push([dais.x + Math.sin(a) * rad * k, dais.z + Math.cos(a) * rad * k]);
    }
  };
  row(3.0, [-40, -20, 0, 20, 40]);
  row(4.3, [-30, -15, 0, 15, 30]);
  const lanterns = [0, 1, PILLARS - 2, PILLARS - 1].map((i) => {
    const [x, z] = pillars[i];
    const m = Math.hypot(x, z);
    return [(x / m) * (ringR + 0.55), (z / m) * (ringR + 0.55)] as XZ;
  });
  return {
    tiers,
    floorY: step * 3,
    pillarH: h.pillarH ?? 3.6,
    ringR,
    pillars,
    panels,
    dais,
    screen,
    screenH: 2.4,
    teacher: [dais.x, dais.z + 0.25],
    cushions,
    lanterns,
  };
}

/** Điểm hệ điện → toạ độ cảnh (quay `rotY` độ quanh tâm). */
export function hallToWorld(h: Pick<HallSpec, 'x' | 'z' | 'rotY'>, [lx, lz]: XZ): XZ {
  const a = ((h.rotY ?? 0) * Math.PI) / 180;
  return [h.x + lx * Math.cos(a) + lz * Math.sin(a), h.z - lx * Math.sin(a) + lz * Math.cos(a)];
}

/** Rải điểm dọc đoạn a → b mỗi `gap` m (cả hai đầu) — chuỗi vật cản tròn cho vách / bình phong xiên. */
export function alongSegment(a: XZ, b: XZ, gap: number): XZ[] {
  const n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / gap));
  return Array.from({ length: n + 1 }, (_, i) => [a[0] + ((b[0] - a[0]) * i) / n, a[1] + ((b[1] - a[1]) * i) / n] as XZ);
}
