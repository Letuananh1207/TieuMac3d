import * as THREE from 'three';
import { describe, expect, it, vi } from 'vitest';
import { Colliders } from './collision/colliders';
import { bladeHeading, bladeLength, bladePoint, checkSignposts, pathGap, SIGNPOST, SIGNPOST_PATH_GAP } from './scene/cotChiDuongSpec';
import { clearanceAt } from './scene/routeCheck';
import { hanOnDisplay, resolveSceneSpec } from './scene/specCheck';

/**
 * Long Cung — cột chỉ đường ở hai ngã của trục bắc – nam (V-280, R-HANH-10, R-HUD-4, R-VA-1): mỗi ngã một cột, tấm mũi tên
 * chữ Việt chĩa đúng lối dẫn tới nơi ghi trên tấm, cột đứng ở góc ngã không chắn lối, có vật cản nhỏ.
 */
const ctx: unknown = new Proxy({}, { get: (_t, key) => (key === 'measureText' ? () => ({ width: 10 }) : key === 'getImageData' ? () => ({ data: new Uint8ClampedArray(4) }) : () => ctx) });
vi.stubGlobal('document', { createElement: () => ({ width: 0, height: 0, style: {}, getContext: () => ctx }) });
vi.stubGlobal('window', { devicePixelRatio: 1, innerWidth: 390, innerHeight: 844, addEventListener: () => {} });

const { loadScene } = await import('./scene/loadSpec');
const { buildWorld } = await import('./scene/world');

const spec = loadScene('bong-lai').spec;
const posts = spec.signposts.posts;
const colliders = new Colliders();
buildWorld(new THREE.Scene(), colliders, spec);

/** hai ngã của trục (chỗ lối nhánh tách khỏi trục — V-277) */
const NGA: [number, number][] = [
  [0.5, 52],
  [0.5, 29],
];

/** Vị trí thật của nơi ghi trên tấm: đình / nhà (`title`), khu bản đồ (`site.areas`), cổng đi bộ (`portals[].label`). */
function placeOf(name: string): [number, number] | null {
  const b = spec.buildings.find((x) => x.title === name);
  if (b) return [b.x, b.z];
  const a = spec.site.areas.find((x) => x.name === name);
  if (a) return [(a.from[0] + a.to[0]) / 2, (a.from[1] + a.to[1]) / 2];
  const p = spec.portals.find((x) => x.label === name);
  if (p) return [(p.area.from[0] + p.area.to[0]) / 2, (p.area.from[1] + p.area.to[1]) / 2];
  return null;
}

/** Các hướng lối rời ngã `c`: mỗi lối có một đầu ở ngã → hướng tới đầu kia; lối đi qua ngã → cả hai hướng. */
function exits(c: [number, number]): number[] {
  const out: number[] = [];
  for (const p of spec.paths) {
    for (const [a, b] of [[p.from, p.to], [p.to, p.from]] as const) {
      const dx = b[0] - a[0];
      const dz = b[1] - a[1];
      const t = ((c[0] - a[0]) * dx + (c[1] - a[1]) * dz) / (dx * dx + dz * dz);
      const off = Math.hypot(a[0] + dx * t - c[0], a[1] + dz * t - c[1]);
      // ngã nằm trên lối (cách tim < 1 m), còn đoạn lối dài ≥ 3 m tính từ ngã về phía `b`
      if (off < 1 && t < 1 && (1 - t) * Math.hypot(dx, dz) >= 3) out.push(Math.atan2(dz, dx));
    }
  }
  return out;
}

const deg = (a: number): number => {
  const d = Math.abs(((a * 180) / Math.PI) % 360);
  return Math.min(d, 360 - d);
};

describe('Long Cung cột chỉ đường (V-280, R-HANH-10)', () => {
  it('R-HANH-10: mỗi ngã của trục một cột chỉ đường ở góc ngã (≤ 8 m), đủ 3 tấm (V-360: bỏ tấm "Chợ Đêm Đèn Hoa")', () => {
    expect(posts).toHaveLength(NGA.length);
    for (const c of NGA) {
      const near = posts.filter((p) => Math.hypot(p.x - c[0], p.z - c[1]) <= 8);
      expect(near, `ngã (${c[0]}; ${c[1]})`).toHaveLength(1);
      expect(near[0].blades).toHaveLength(3);
      expect(exits(c), `ngã (${c[0]}; ${c[1]}) có 4 lối`).toHaveLength(4);
    }
  });

  it('R-HUD-4: chữ trên tấm chỉ tiếng Việt, là tên nơi có thật (đình, khu bản đồ, cổng); scene:check bắt chữ Hán', () => {
    for (const p of posts) {
      for (const b of p.blades) {
        expect(b.text).not.toMatch(/\p{Script=Han}/u);
        expect(placeOf(b.text), `"${b.text}" không phải tên nơi trong cảnh`).not.toBeNull();
        expect([...b.text].length).toBeLessThanOrEqual(SIGNPOST.maxChars);
      }
    }
    expect(hanOnDisplay(spec).filter((h) => h.path.startsWith('signposts'))).toEqual([]);
    const { problems } = resolveSceneSpec({ signposts: { posts: [{ x: 9, z: 9, blades: [{ text: '龍宮', to: [9, 0] }] }] } });
    expect(problems.some((p) => p.startsWith('signposts.posts[0].blades[0].text') && p.includes('R-HUD-4'))).toBe(true);
  });

  it('mỗi mũi tên chĩa theo lối dẫn tới nơi ghi trên tấm (lệch ≤ 30°)', () => {
    for (const p of posts) {
      const c = NGA.reduce((m, n) => (Math.hypot(n[0] - p.x, n[1] - p.z) < Math.hypot(m[0] - p.x, m[1] - p.z) ? n : m));
      const ways = exits(c);
      for (const b of p.blades) {
        const at = placeOf(b.text)!;
        const want = Math.atan2(at[1] - c[1], at[0] - c[0]);
        // lối dẫn tới nơi đó = lối rời ngã có hướng gần hướng tới nơi đó nhất
        const way = ways.reduce((m, w) => (deg(w - want) < deg(m - want) ? w : m));
        expect(deg(bladeHeading(p, b) - way), `"${b.text}" ở cột (${p.x}; ${p.z})`).toBeLessThanOrEqual(30);
      }
    }
  });

  it('R-VA-1: cột không chắn lối — chân cách mép lối ≥ 0,6 m, mũi tấm không chìa ra trên lối, trục + lối nhánh vẫn thoáng', () => {
    expect(checkSignposts(spec.signposts, spec.paths)).toEqual([]);
    for (const p of posts) {
      expect(pathGap(spec.paths, p.x, p.z)).toBeGreaterThanOrEqual(SIGNPOST_PATH_GAP);
      for (const b of p.blades) {
        for (let d = 0; d <= SIGNPOST.start + bladeLength(b.text); d += 0.2) {
          const [x, z] = bladePoint(p, b, d);
          expect(pathGap(spec.paths, x, z), `"${b.text}" ${d.toFixed(1)} m`).toBeGreaterThanOrEqual(0);
        }
      }
    }
    // tim trục và tim lối nhánh quanh hai ngã vẫn đi được (vật cản cột không lấn)
    for (const c of NGA) for (const [dx, dz] of [[0, 3], [0, -3], [3, 0], [-3, 0]]) expect(clearanceAt(colliders, c[0] + dx, c[1] + dz)).toBeGreaterThan(0.45);
    // một cột đặt trên lối → scene:check báo
    expect(checkSignposts({ ...spec.signposts, posts: [{ x: 0.5, z: 60, blades: [{ text: 'Thuỷ Tạ', to: [-20, 60] }] }] }, spec.paths).length).toBeGreaterThan(0);
  });

  it('R-VA-1: chân cột chặn (vật cản nhỏ ≈ 0,3 m); cách 0,6 m đã đi được', () => {
    for (const p of posts) {
      expect(clearanceAt(colliders, p.x, p.z)).toBeLessThanOrEqual(0);
      // phía ngoài ngã (xa trục) không vướng tấm nào ở cùng bên → chỉ vật cản cột
      expect(clearanceAt(colliders, p.x + 0.9, p.z)).toBeGreaterThan(0);
    }
  });

  it('cảnh không có cột chỉ đường: mặc định rỗng (cảnh cũ không đổi)', () => {
    expect(loadScene('nha-ta').spec.signposts.posts).toEqual([]);
  });
});
