import { describe, expect, it } from 'vitest';
import { DEFAULT_SCENE } from './spec';
import { daisPads, daisStairDirs, railPosts } from './teleportLayout';

const tp = (stairs: typeof DEFAULT_SCENE.teleport.dais.stairs) => ({
  center: [0, 0] as [number, number],
  ringRadius: 4,
  dais: { ...DEFAULT_SCENE.teleport.dais, tiers: 2, stairs },
});

/** Có trụ lan can nào ở tầng `tier` nằm trong góc ±10° quanh hướng (dx, dz) không. */
const postNear = (posts: { x: number; z: number; tier: number }[], dx: number, dz: number, tier = 0): boolean =>
  posts.some((p) => p.tier === tier && Math.abs(Math.atan2(p.x * dz - p.z * dx, p.x * dx + p.z * dz)) < (10 * Math.PI) / 180);

describe('Lối bậc đài truyền tống theo hướng (V-237)', () => {
  it('R-HANH-2: mặc định đủ 4 lối bậc như cũ — 4 dốc bậc, lan can chừa khe cả 4 hướng', () => {
    const t = tp(DEFAULT_SCENE.teleport.dais.stairs);
    expect(daisStairDirs(t.dais)).toHaveLength(4);
    expect(daisPads(t, 0).filter((p) => p.ramp)).toHaveLength(4);
    const posts = railPosts(t);
    for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) expect(postNear(posts, dx, dz)).toBe(false);
  });

  it('R-HANH-2: chỉ nam / bắc — 2 dốc bậc; phía đông / tây lan can liền (có trụ chắn), khe chỉ ở nam / bắc', () => {
    const t = tp(['nam', 'bac']);
    expect(daisStairDirs(t.dais)).toEqual([
      [0, 1],
      [0, -1],
    ]);
    const ramps = daisPads(t, 0).filter((p) => p.ramp);
    expect(ramps.map((p) => p.ramp!.axis)).toEqual(['z', 'z']);
    const posts = railPosts(t);
    for (const tier of [0, 1]) {
      expect(postNear(posts, 1, 0, tier)).toBe(true);
      expect(postNear(posts, -1, 0, tier)).toBe(true);
      expect(postNear(posts, 0, 1, tier)).toBe(false);
      expect(postNear(posts, 0, -1, tier)).toBe(false);
    }
    // trụ liền nhau cùng cung cách nhau ≤ 0,8 m (không lách qua)
    for (let i = 1; i < posts.length; i++) {
      const a = posts[i - 1];
      const b = posts[i];
      if (a.tier !== b.tier) continue;
      const d = Math.hypot(a.x - b.x, a.z - b.z);
      if (d > 1.2) continue; // khe lối bậc
      expect(d).toBeLessThanOrEqual(0.81);
    }
  });
});
