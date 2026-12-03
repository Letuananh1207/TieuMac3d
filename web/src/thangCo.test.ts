import { describe, expect, it } from 'vitest';
import { canStep } from './player/controller';
import { HOME_SCENE, loadScene } from './scene/loadSpec';
import { buildHeightfield, stairEnds } from './scene/terrainHeight';

/**
 * L-?1 (V-318): cỏ trồi lên phủ mấy bậc trên của Thiên Bậc (bậc nam lên sân Truyền Tống Đài). Bậc chạy tới z −36 nhưng bục
 * đài bắt đầu z −35: nút lưới z −35 thuộc bục (5,5) → mặt cỏ từ z −33 dốc lên 5,5 nhanh hơn bậc, cao hơn mặt bậc tới 0,31 m.
 * Mặt bậc lấy đúng công thức `stairs.ts` (mặt bậc i = mép cao hơn của đoạn dốc i, mỗi bậc ~0,18 m).
 */
const spec = loadScene(HOME_SCENE).spec;
const hf = buildHeightfield(spec.terrain, spec.paths);
const STEP_RISE = 0.18;

/** Cỏ cao hơn mặt bậc nhiều nhất bao nhiêu (m) trên dải bậc (lùi 0,3 m khỏi gờ), tại đâu. */
function grassOverStep(idx: number, from = 0, to = 1): { over: number; at: string } {
  const s = spec.terrain.stairs[idx];
  const [ya, yb] = stairEnds(spec.terrain, s);
  const dx = s.to[0] - s.from[0];
  const dz = s.to[1] - s.from[1];
  const len = Math.hypot(dx, dz);
  const n = Math.max(1, Math.round(Math.abs(yb - ya) / STEP_RISE));
  const [ux, uz] = [dx / len, dz / len];
  let over = -Infinity;
  let at = '';
  for (let a = len * from + 0.02; a < len * to; a += 0.1) {
    const i = Math.min(n - 1, Math.floor((a / len) * n));
    const top = Math.max(ya + ((yb - ya) * i) / n, ya + ((yb - ya) * (i + 1)) / n);
    for (let w = -s.width / 2 + 0.3; w <= s.width / 2 - 0.3; w += 0.1) {
      const [x, z] = [s.from[0] + ux * a - uz * w, s.from[1] + uz * a + ux * w];
      const d = hf.heightAt(x, z) - top;
      if (d > over) [over, at] = [d, `(${x.toFixed(1)}; ${z.toFixed(1)})`];
    }
  }
  return { over, at };
}

function walk(x: number, z: number, dx: number, dz: number, dist: number): { z: number; y: number } {
  const p = { x, z, y: hf.heightAt(x, z) };
  for (let s = 0; s < dist / 0.05; s++) {
    const [nx, nz] = [p.x + dx * 0.05, p.z + dz * 0.05];
    if (!canStep(hf, p.x, p.z, nx, nz)) break;
    [p.x, p.z, p.y] = [nx, nz, hf.heightAt(nx, nz)];
  }
  return p;
}

describe('Cỏ không đè bậc đá (L-?1, V-318)', () => {
  it('R-VA-2 (L-?1): Thiên Bậc lên sân Truyền Tống Đài — cỏ không phủ bậc trên (nửa trên dải bậc: cỏ thấp hơn mặt bậc)', () => {
    const r = grassOverStep(0, 0.5, 1);
    expect(r.over, `cỏ trên bậc ${r.at}`).toBeLessThanOrEqual(0.01);
  });

  it('R-VA-2 (L-?1): mọi bậc đá Khởi Nguyên Trấn — không chỗ nào cỏ phủ quá 2/3 một bậc (0,12 m)', () => {
    spec.terrain.stairs.forEach((_, i) => {
      const r = grassOverStep(i);
      expect(r.over, `stairs[${i}] cỏ trên bậc ${r.at}`).toBeLessThanOrEqual(0.12);
    });
  });

  it('R-VA-2 (L-?1): Thiên Bậc đi lên tới sân đài 5,5 m rồi đi xuống lại chân bậc', () => {
    const up = walk(0, -14, 0, -1, 23);
    expect(up.z).toBeCloseTo(-37, 1);
    expect(up.y).toBeCloseTo(5.5, 1);
    const down = walk(0, -37, 0, 1, 20);
    expect(down.z).toBeGreaterThan(-18);
    expect(down.y).toBeLessThan(0.5);
  });
});
