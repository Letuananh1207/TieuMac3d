import { describe, expect, it } from 'vitest';
import { pathQuads, quadCorners } from './pathJoints';
import { HOME_SCENE, REGION_SCENES, loadScene } from './loadSpec';
import { curbBlockedProblems, curbProblems, jointProblems, kinkProblems, pathOnStairProblems } from './duongKiem';

/** L-50 — đường đi chồng / méo: quét MỌI đặc tả cảnh `design/scene/*.json` bằng máy kiểm `duongKiem.ts`. */

const SCENES = [HOME_SCENE, ...REGION_SCENES];

describe('L-50: đường đi không chồng / méo ở chỗ nối (mọi cảnh)', () => {
  it.each(SCENES)('%s: đầu lối chạm lối khác không lòi góc ra ngoài', (id) => {
    expect(jointProblems(loadScene(id).spec)).toEqual([]);
  });

  it.each(SCENES)('%s: bó vỉa không đè lên mặt lối', (id) => {
    expect(curbProblems(loadScene(id).spec)).toEqual([]);
  });

  // vòng 2 (người dùng: "các đường vẫn còn xiên xẹo")
  it.each(SCENES)('%s: không có gấp khúc nhỏ 2°–20° giữa hai lối nối nhau', (id) => {
    expect(kinkProblems(loadScene(id).spec)).toEqual([]);
  });

  it.each(SCENES)('%s: lối dừng ở chân bậc đá, không chạy lên bậc', (id) => {
    expect(pathOnStairProblems(loadScene(id).spec)).toEqual([]);
  });

  it.each(SCENES)('%s: bó vỉa không chui vào bậc đá', (id) => {
    expect(curbBlockedProblems(loadScene(id).spec)).toEqual([]);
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
