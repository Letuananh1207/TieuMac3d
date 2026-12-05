/**
 * Cột chỉ đường (`cot-chi-duong`, V-280 — người dùng 2026-11-24: "ở ngã 4 này nên thêm biển chỉ đường", Long Cung): một
 * cột (san hô đỏ / gỗ) trên đế đá, đỉnh có ngọc, 1–4 **tấm mũi tên** chồng nhau, mỗi tấm quay đúng hướng tới nơi nó chỉ
 * (`to`), ghi tên nơi bằng **chữ Việt** (R-HUD-4) cả hai mặt — chữ vẽ vào ảnh biển chung (`signAtlas`). Kiểu vật chung, dùng
 * được ở mọi vùng. Thuần dữ liệu (không three) — `parts/cotChiDuong.ts` gộp vào `SceneSpec`, `cotChiDuong.ts` dựng.
 * Danh sách mặc định rỗng = cảnh cũ không đổi.
 */
import type { PathSpec } from './spec';

type XZ = [number, number];

/** Một tấm mũi tên: tên nơi (chữ Việt, ≤ 18 ký tự) + điểm mũi tên chĩa tới (thường là đầu lối nhánh dẫn tới nơi đó). */
export interface SignBladeSpec {
  text: string;
  to: XZ;
}

/** Một cột: chân ở (x, z), các tấm từ trên xuống theo thứ tự `blades`. `h` cao cột (m), thiếu = `SIGNPOST.h`. */
export interface SignpostSpec {
  x: number;
  z: number;
  blades: SignBladeSpec[];
  h?: number;
}

export interface SignpostsSpec {
  posts: SignpostSpec[];
  /** cột, đế đá, mặt tấm, viền tấm (thân dày), chữ, ngọc đỉnh */
  colors: { post: string; base: string; blade: string; rim: string; ink: string; cap: string };
}

/** Mặc định: không có cột; màu Long Cung (cột san hô đỏ, tấm lam ngọc viền kim, chữ ngà). */
export const DEFAULT_SIGNPOSTS: SignpostsSpec = {
  posts: [],
  colors: { post: '#c8564a', base: '#d9d2c2', blade: '#1f7f8a', rim: '#e8b032', ink: '#fff4d6', cap: '#f1e2cf' },
};

/** Số đo (m). Chữ cao ≈ 0,62 × `bladeH` ≈ 0,25 m — đọc được trên điện thoại từ 4–6 m. */
export const SIGNPOST = {
  /** cao cột */
  h: 2.9,
  /** bán kính vật cản quanh chân cột */
  r: 0.32,
  /** tâm tấm trên cùng */
  topY: 2.5,
  /** khoảng tâm hai tấm liền nhau */
  step: 0.47,
  bladeH: 0.4,
  /** bề dày thân tấm */
  bladeD: 0.04,
  /** dài mũi nhọn */
  tip: 0.24,
  /** đuôi tấm cách trục cột */
  start: 0.02,
  minLen: 1.2,
  maxLen: 2.2,
  maxBlades: 4,
  maxChars: 20,
} as const;

/** Dài tấm theo số ký tự (chữ dài thì dài tấm, tới `maxLen` rồi ép chữ hẹp lại). Thuần. */
export function bladeLength(text: string): number {
  const n = [...text].length;
  return Math.min(SIGNPOST.maxLen, Math.max(SIGNPOST.minLen, 0.5 + 0.12 * n));
}

/** Tâm tấm thứ `i` (từ trên xuống) tính từ chân cột. Thuần. */
export function bladeY(i: number): number {
  return SIGNPOST.topY - i * SIGNPOST.step;
}

/** Hướng tấm chĩa (radian, trong mặt x–z: 0 = +x, π/2 = +z). Thuần. */
export function bladeHeading(p: SignpostSpec, b: SignBladeSpec): number {
  return Math.atan2(b.to[1] - p.z, b.to[0] - p.x);
}

/** Điểm (x, z) trên tấm cách trục cột `d` m. Thuần. */
export function bladePoint(p: SignpostSpec, b: SignBladeSpec, d: number): XZ {
  const a = bladeHeading(p, b);
  return [p.x + Math.cos(a) * d, p.z + Math.sin(a) * d];
}

/** Khoảng cách từ (x, z) tới tim lối gần nhất trừ nửa bề rộng lối (âm = đứng trên lối). Thuần. */
export function pathGap(paths: Pick<PathSpec, 'from' | 'to' | 'width'>[], x: number, z: number): number {
  let best = Infinity;
  for (const p of paths) {
    const [ax, az] = p.from;
    const dx = p.to[0] - ax;
    const dz = p.to[1] - az;
    const t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1)));
    best = Math.min(best, Math.hypot(x - ax - dx * t, z - az - dz * t) - p.width / 2);
  }
  return best;
}

/** Chân cột cách mép lối tối thiểu (m) — không chắn lối. */
export const SIGNPOST_PATH_GAP = 0.6;

/**
 * Kiểm: 1–4 tấm, chữ 1–18 ký tự, `to` khác chân cột; chân cột không trên lối (cách mép ≥ `SIGNPOST_PATH_GAP`); tấm (thấp
 * hơn đầu người — mọi tấm) không chìa ra trên lối. Chữ Hán: kiểm chung R-HUD-4 (`hanOnDisplay`). Thuần.
 */
export function checkSignposts(s: SignpostsSpec, paths: Pick<PathSpec, 'from' | 'to' | 'width'>[]): string[] {
  const out: string[] = [];
  s.posts.forEach((p, i) => {
    const at = `signposts.posts[${i}]`;
    if (p.blades.length < 1 || p.blades.length > SIGNPOST.maxBlades) out.push(`${at}.blades: 1 … ${SIGNPOST.maxBlades} tấm`);
    if (p.h !== undefined && !(p.h >= 1.5 && p.h <= 4)) out.push(`${at}.h: 1,5 … 4 m`);
    const gap = pathGap(paths, p.x, p.z);
    if (gap < SIGNPOST_PATH_GAP) out.push(`${at}: chân cột cách mép lối ${gap.toFixed(2)} m — cần ≥ ${SIGNPOST_PATH_GAP} (không chắn lối)`);
    p.blades.forEach((b, j) => {
      const n = [...b.text.trim()].length;
      if (n < 1 || n > SIGNPOST.maxChars) out.push(`${at}.blades[${j}].text: 1 … ${SIGNPOST.maxChars} ký tự`);
      if (Math.hypot(b.to[0] - p.x, b.to[1] - p.z) < 1) out.push(`${at}.blades[${j}].to: phải cách chân cột ≥ 1 m`);
      const tip = bladePoint(p, b, SIGNPOST.start + bladeLength(b.text));
      if (pathGap(paths, tip[0], tip[1]) < 0) out.push(`${at}.blades[${j}] "${b.text}": mũi tấm chìa ra trên lối — dời cột xa lối hơn`);
    });
  });
  return out;
}
