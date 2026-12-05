/**
 * Bố cục Thuỷ Tinh Giảng Điện (V-332 — `HallSpec`, `congTrinhBienSpec.ts`): mọi vị trí trong hệ của điện (tâm nền, mặt trước +z,
 * trước khi quay `rotY`), suy từ bán kính nền `r` theo tỉ lệ concept (∅ 12 m: cột trên vòng 4,6 m, đài cách tâm 2,7 m về sau) và cao
 * cột `pillarH` (mái, cỡ cột, đèn lồng lớn theo). V-336: điện nới rộng (r 8,2, cột 5,4) — đệm chừa lối giữa tới đài, bình phong rộng
 * đặc, thấp (ngang vai) sau lưng Long Vương (không đóng khung ông như tủ kính).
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
  /** bán kính thân cột (chân / đầu cột lớn hơn theo) — to theo căn bậc hai của cao cột */
  pillarR: number;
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
  /** tâm bầu đèn lồng trên sàn (m) — dưới xà, cao hơn tầm đầu */
  lanternY: number;
  /** mái hai tầng: hiên tầng dưới, cổ (bán kính, cao), hiên tầng trên, cao từng tầng */
  roof: { eave: number; neckR: number; neckH: number; eave2: number; h1: number; h2: number };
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
  const pillarH = h.pillarH ?? 3.6;
  const kh = Math.sqrt(pillarH / 3.6); // cỡ ngang theo cao cột (cột cao mà không mảnh như que)
  const dais = { x: 0, z: -2.7 * k, w: 3.4 * k, d: 1.7 * k, h: 0.4 };
  // bình phong sát mép sau đài: tấm giữa rộng thẳng, hai tấm cánh ngắn gập về trước 25° — sau lưng thầy, không ôm lấy thầy
  const sz = dais.z - dais.d / 2 + 0.15;
  const half = 1.0 * k;
  const wing = 0.7 * k;
  const fold = (25 * Math.PI) / 180;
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
  // hai hàng cong, chừa lối giữa thẳng từ lối vào tới đài (≥ 1,4 m giữa hai đệm trong cùng)
  row(3.0, [-40, -16, 16, 40]);
  row(4.3, [-42, -27, -12, 12, 27, 42]);
  const lanterns = [0, 1, PILLARS - 2, PILLARS - 1].map((i) => {
    const [x, z] = pillars[i];
    const m = Math.hypot(x, z);
    return [(x / m) * (ringR + 0.55), (z / m) * (ringR + 0.55)] as XZ;
  });
  return {
    tiers,
    floorY: step * 3,
    pillarH,
    pillarR: 0.27 * kh,
    ringR,
    pillars,
    panels,
    dais,
    screen,
    screenH: 1.6, // bình phong đặc thấp: đỉnh ngang vai Long Vương — không che mặt, không thành hộp quanh thầy
    teacher: [dais.x, dais.z + 0.45],
    cushions,
    lanterns,
    lanternY: pillarH - 0.75 * kh,
    roof: { eave: ringR + 0.95 * k, neckR: ringR * 0.55, neckH: 0.55 * k, eave2: ringR * 0.55 + 0.8 * k, h1: 1.2 * k, h2: 1.3 * k },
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
