import { describe, expect, it } from 'vitest';
import { curbRuns, drawnPaths } from './paths';
import { insideQuad, pathQuads, quadCorners, type PathQuad } from './pathJoints';
import { HOME_SCENE, REGION_SCENES, loadScene } from './loadSpec';
import type { PathSpec, SceneSpec } from './spec';

/**
 * L-50 — đường đi chồng / méo: quét MỌI đặc tả cảnh `design/scene/*.json`, kiểm hình lối lát đúng như được vẽ:
 * 1. đầu lối chạm lối khác không lòi góc vuông ra ngoài mặt lối kia (răng cưa ở chỗ nối);
 * 2. bó vỉa (`pathEdge`) không đè lên mặt một lối nào (viền trắng cắt ngang lối).
 */

const SCENES = [HOME_SCENE, ...REGION_SCENES];
/** dung sai (m): mép chung / sai số dựng */
const TOL = 0.03;

const rectOf = (p: PathSpec): PathQuad | null => {
  const len = Math.hypot(p.to[0] - p.from[0], p.to[1] - p.from[1]);
  if (len < 0.01) return null;
  const dx = (p.to[0] - p.from[0]) / len;
  const dz = (p.to[1] - p.from[1]) / len;
  return { x0: p.from[0], z0: p.from[1], dx, dz, nx: dz, nz: -dx, len, hw: p.width / 2, s0: 0, s1: 0 };
};

const fmt = (x: number, z: number): string => `(${x.toFixed(1)}, ${z.toFixed(1)})`;

/** Góc lòi: mỗi đầu lối chạm thân / đầu lối khác → hai góc đầu đó phải nằm trên mặt các lối khác (như được vẽ). */
export function jointProblems(spec: SceneSpec): string[] {
  const out: string[] = [];
  const raw = spec.paths.map(rectOf);
  const drawn = drawnPaths(spec);
  spec.paths.forEach((p, i) => {
    const q = drawn[i];
    if (!q) return;
    const cs = quadCorners(q); // đầu-trái, cuối-trái, cuối-phải, đầu-phải
    ([[p.from, [cs[0], cs[3]]], [p.to, [cs[1], cs[2]]]] as const).forEach(([e, corners]) => {
      const touches = raw.some((r, j) => j !== i && r && insideQuad(r, e[0], e[1], -0.05));
      // nối tiếp thẳng hàng sang lối khác bề rộng (lối đá 3 m → lối đất 1,8 m): đầu vuông là đúng, không phải góc lòi
      const straight = raw.some(
        (r, j) => j !== i && r && spec.paths[j].width < p.width && Math.abs(r.dx * q.dz - r.dz * q.dx) < 0.05 && [spec.paths[j].from, spec.paths[j].to].some((f) => Math.hypot(f[0] - e[0], f[1] - e[1]) < 0.05),
      );
      if (!touches || straight) return;
      for (const [x, z] of corners) {
        const covered = drawn.some((o, j) => j !== i && o && insideQuad(o, x, z, -TOL));
        if (!covered) out.push(`paths[${i}] đầu ${fmt(e[0], e[1])}: góc ${fmt(x, z)} lòi ra ngoài lối nối`);
      }
    });
  });
  return out;
}

/** Bó vỉa đè lên mặt lối: lấy mẫu dải gờ (giữa + hai mép, cách 0,1 m), điểm nào nằm hẳn trong một lối là lỗi. */
export function curbProblems(spec: SceneSpec): string[] {
  const out: string[] = [];
  const cw = spec.buildingStyle.pathEdge.width;
  const drawn = drawnPaths(spec).filter((q): q is PathQuad => q !== null);
  for (const run of curbRuns(spec)) {
    const nx = run.dz;
    const nz = -run.dx;
    run.spans.forEach(([a, b], k) => {
      const [sa, sb] = run.cuts?.[k] ?? [0, 0];
      let bad: [number, number] | null = null;
      for (const o of [-cw / 2 + 0.01, 0, cw / 2 - 0.01]) {
        const t0 = a + sa * o + TOL;
        const t1 = b + sb * o - TOL;
        for (let t = t0; t <= t1 && !bad; t += 0.1) {
          const x = run.x0 + run.dx * t + nx * o;
          const z = run.z0 + run.dz * t + nz * o;
          if (drawn.some((q) => insideQuad(q, x, z, TOL))) bad = [x, z];
        }
      }
      if (bad) out.push(`bó vỉa tại ${fmt(bad[0], bad[1])} đè lên mặt lối`);
    });
  }
  return out;
}

describe('L-50: đường đi không chồng / méo ở chỗ nối (mọi cảnh)', () => {
  it.each(SCENES)('%s: đầu lối chạm lối khác không lòi góc ra ngoài', (id) => {
    expect(jointProblems(loadScene(id).spec)).toEqual([]);
  });

  it.each(SCENES)('%s: bó vỉa không đè lên mặt lối', (id) => {
    expect(curbProblems(loadScene(id).spec)).toEqual([]);
  });
});

describe('L-50: cắt chỗ nối lối (pathQuads)', () => {
  const near = (a: [number, number], b: [number, number]): boolean => Math.hypot(a[0] - b[0], a[1] - b[1]) < 1e-6;

  it('góc chữ L hai lối khác bề rộng: ghép vát, góc ngoài và góc trong trùng nhau', () => {
    // như trục đông – tây (rộng 5) rẽ lên lối Thung Trúc (rộng 2,4) ở tông môn
    const [a, b] = pathQuads([{ from: [17, 4], to: [39.7, 4], width: 5 }, { from: [38.9, 4], to: [38.9, 10.4], width: 2.4 }], true);
    const ca = quadCorners(a!);
    const cb = quadCorners(b!);
    expect(ca.slice(1, 3).every((p) => cb.some((q) => near(p, q)))).toBe(true);
    expect(ca.some((p) => near(p, [40.1, 1.5]))).toBe(true); // góc ngoài vuông của chữ L
  });

  it('chữ T: lát sân thì đầu lối tới trục lối kia; phiến đá thì dừng đúng mép lối kia', () => {
    const paths = [{ from: [0, 0] as [number, number], to: [10, 0] as [number, number], width: 2 }, { from: [5, 0.4] as [number, number], to: [5, 8] as [number, number], width: 2 }];
    expect(pathQuads(paths, true)[1]!.z0).toBeCloseTo(0);
    expect(pathQuads(paths, false)[1]!.z0).toBeCloseTo(1);
    expect(pathQuads(paths, false)[0]).toMatchObject({ x0: 0, len: 10, s0: 0, s1: 0 }); // lối bị đâm vào giữ nguyên
  });

  it('đầu tự do và lối nối thẳng hàng trùng đầu giữ đầu vuông', () => {
    const q = pathQuads([{ from: [0, 0], to: [0, 10], width: 3 }, { from: [0, 10], to: [0, 20], width: 3 }], true);
    expect(q.flatMap((x) => [x!.s0, x!.s1]).every((s) => Math.abs(s) < 1e-9)).toBe(true);
  });
});
