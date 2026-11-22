/**
 * Dải viền khi trỏ một vùng trên bản đồ (R-BANDO-6/7, V-241 — kiểu bản đồ 摩尔). Thuần, không import gì (journeyMap
 * và mapHover cùng dùng — tránh vòng import).
 */

/** Một nét của dải viền trỏ: nét rộng `w` (px) đặt giữa đường bao; `inside` false = chỉ phần ngoài vùng hiện. */
export interface BandStroke {
  w: number;
  color: string;
  inside: boolean;
}

/** Bậc màu viền 摩尔 từ ngoài vào trong (tham_khao/moly/ban-do-hover.md H1): cam đỏ → cam → vàng tươi → vàng nhạt trong dần. */
const BAND_STOPS: ReadonlyArray<readonly [number, number, number, number, number]> = [
  [0, 240, 122, 13, 1],
  [0.35, 240, 160, 0, 1],
  [0.7, 253, 236, 3, 1],
  [1, 245, 249, 36, 0.55],
];

function bandColor(t: number): string {
  let i = 0;
  while (i < BAND_STOPS.length - 2 && t > BAND_STOPS[i + 1][0]) i++;
  const a = BAND_STOPS[i];
  const b = BAND_STOPS[i + 1];
  const k = Math.min(1, Math.max(0, (t - a[0]) / (b[0] - a[0])));
  const m = (j: number): number => a[j] + (b[j] - a[j]) * k;
  return `rgba(${Math.round(m(1))},${Math.round(m(2))},${Math.round(m(3))},${m(4).toFixed(2)})`;
}

/**
 * Các nét vẽ dải viền khi trỏ một vùng (R-BANDO-6/7, V-241): dải ngoài vùng rộng `band` px chuyển màu từ ngoài vào
 * (nét rộng trước, hẹp sau đè lên), cộng một vệt vàng nhạt mỏng tan vào trong vùng. Không quầng toả.
 */
export function hoverBandStrokes(band: number, steps = 10): BandStroke[] {
  const out: BandStroke[] = [];
  for (let i = 0; i < steps; i++) {
    const t = i / (steps - 1);
    out.push({ w: 2 * band * (1 - 0.92 * t), color: bandColor(t), inside: false });
  }
  for (const [f, a] of [[0.7, 0.1], [0.45, 0.14], [0.22, 0.2]] as const) out.push({ w: 2 * band * f, color: `rgba(250,240,80,${a})`, inside: true });
  return out;
}
