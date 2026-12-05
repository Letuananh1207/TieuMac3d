import * as THREE from 'three';
import { describe, expect, it, vi } from 'vitest';
import { buildFlight } from './bayMay';
import { blockCraneGeometry, Crane } from './hac';
import { craneModelFrom } from './hacModel';
import { arriveCurve, bezier, jumpArc, landCurve, landingPad, mountPad, START_HEADING, takeoffCurve } from './hacDuong';
import { HOME_SCENE, loadScene, REGION_SCENES } from './loadSpec';
import { craneProblems } from './specCheck';
import { DEFAULT_SCENE } from './spec';

const near = (a: number[], b: number[]): void => a.forEach((v, i) => expect(v).toBeCloseTo(b[i], 5));

describe('hạc truyền tống — bãi đáp, đường bay (R-HANH-5)', () => {
  it('R-HANH-5: bãi đáp mặc định lệch 2,5 m sang phải hướng nhìn (nhìn bắc → +x); đón người: trước mặt', () => {
    near(landingPad([0, 34.5], START_HEADING), [2.5, 34.5]);
    near(landingPad([0, 0], 0), [-2.5, 0]); // nhìn +z → phải là −x
    near(mountPad([0, 0], START_HEADING, 2), [0, -2]);
  });

  it('R-HANH-5: đường hạ kết thúc đúng bãi đáp, bắt đầu cao phía trước; cất cánh bắt đầu ở bãi, vút lên', () => {
    const pad: [number, number] = [2.5, 48];
    const land = landCurve(pad, 3, START_HEADING);
    near(bezier(land, 1), [2.5, 3, 48]);
    const s = bezier(land, 0);
    expect(s[1]).toBeGreaterThan(20);
    expect(s[2]).toBeLessThan(48 - 20); // nhìn bắc (−z) → tới từ phía trước
    near(bezier(arriveCurve(pad, 3, START_HEADING), 1), [2.5, 3, 48]);
    const up = takeoffCurve(pad, 3, START_HEADING);
    near(bezier(up, 0), [2.5, 3, 48]);
    expect(bezier(up, 1)[1]).toBeGreaterThan(20);
  });

  it('R-HANH-5: cung nhảy qua hai đầu, đỉnh cao hơn điểm cao', () => {
    near(jumpArc([0, 0, 0], [2, 1.8, 0], 0), [0, 0, 0]);
    near(jumpArc([0, 0, 0], [2, 1.8, 0], 1), [2, 1.8, 0]);
    expect(jumpArc([0, 0, 0], [2, 1.8, 0], 0.5)[1]).toBeCloseTo(1.8 + 0.9, 5);
  });

  it('R-HANH-5: bãi đáp ở mọi cảnh (kể cả Nhà của ta không vòng trận) không nằm trong nhà / ao (về trấn: cạnh cổng trấn (0; 48))', () => {
    const ids = [HOME_SCENE, ...REGION_SCENES];
    for (const id of ids) {
      const s = loadScene(id).spec;
      expect(craneProblems(s), id).toEqual([]);
    }
    const town = loadScene(HOME_SCENE).spec;
    expect(town.player.start).toEqual([0, 48]);
    near(landingPad(town.player.start, START_HEADING, town.crane.padOffset), [2.5, 48]);
  });

  it('R-HANH-5, R-NHA-1: tới Nhà của ta bằng bản đồ → đứng (0; 6,5) giữa lối lát trước sân, hạc đáp (2,5; 6,5) — nhà không có vòng trận', () => {
    const home = loadScene('nha-ta').spec;
    expect(home.teleport.enabled).toBe(false);
    expect(home.player.start).toEqual([0, 6.5]);
    near(landingPad(home.player.start, START_HEADING, home.crane.padOffset), [2.5, 6.5]);
    // cảnh không vòng trận vẫn kiểm bãi đáp: đẩy chỗ xuất phát vào nhà chính → báo
    expect(craneProblems({ ...home, player: { ...home.player, start: [-2.5, -11.5] } }).join()).toMatch(/nằm trong nhà "chinh-phong"/); // V-82: nhà chính cuối lối trục (0; −11,5)
  });

  it('R-HANH-7, R-LANG-1 (V-335): tới Thôn Hạnh Hoa bằng bản đồ / Về nhà → đứng (0; 29,5) trước cổng ngõ nhà mình nhìn bắc dọc đường đá, cạnh 6 thửa ruộng; hạc đáp (2,5; 29,5) trên dải cỏ giữa đường đá và ruộng (hạc bay đi sau 3 s — không chắn gì)', () => {
    const lang = loadScene('lang-que').spec;
    expect(lang.player.start).toEqual([0, 29.5]);
    expect(craneProblems(lang)).toEqual([]);
    const pad = landingPad(lang.player.start, START_HEADING, lang.crane.padOffset);
    near(pad, [2.5, 29.5]);
    const r = 0.5; // tâm bãi đáp trên dải cỏ: cách mép đường đá và mép ruộng ≥ 0,5 m
    const lq = lang.langQue;
    const gate = lq.gates.find((g) => g.door)!;
    // đứng ngay trước (bắc) cổng ngõ, trên đường đá trục x = 0
    expect(gate.z - lang.player.start[1]).toBeGreaterThan(0);
    expect(gate.z - lang.player.start[1]).toBeLessThan(6); // cổng sau lưng ≈ 5 m: camera không kẹt trong khung cổng
    const road = lang.paths.find((p) => p.from[0] === 0 && p.to[0] === 0 && !p.dirt)!;
    expect(Math.abs(pad[0]) - road.width / 2).toBeGreaterThanOrEqual(r);
    const mine = lq.paddies.filter((p) => p.mine);
    expect(mine).toHaveLength(6);
    for (const p of mine) {
      // ruộng nhà mình bên phải (đông), sát đường
      expect(p.x).toBeGreaterThan(0);
      const dx = Math.max(Math.abs(pad[0] - p.x) - p.w / 2, 0);
      const dz = Math.max(Math.abs(pad[1] - p.z) - p.d / 2, 0);
      expect(Math.hypot(dx, dz), `ruộng (${p.x}; ${p.z})`).toBeGreaterThanOrEqual(r);
    }
    expect(Math.min(...mine.map((p) => Math.abs(p.z - lang.player.start[1])))).toBeLessThan(5);
    for (const f of lang.fences) if (f.from[1] === f.to[1] && Math.max(f.from[0], f.to[0]) > pad[0] - r) {
      if (Math.min(f.from[0], f.to[0]) < pad[0] + r) expect(Math.abs(f.from[1] - pad[1]), 'rào ngõ').toBeGreaterThanOrEqual(r);
    }
    for (const p of lang.portals) {
      const [sx, sz] = lang.player.start;
      expect(sx >= p.area.from[0] && sx <= p.area.to[0] && sz >= p.area.from[1] && sz <= p.area.to[1], p.scene).toBe(false);
    }
  });

  it('R-HANH-5: hạc 3 draw call, ≤ 800 tam giác; cảnh bay ≤ 12 draw call (Thấp: không mây phồng)', () => {
    const crane = new Crane(DEFAULT_SCENE.crane);
    const meshes: THREE.Mesh[] = [];
    crane.root.traverse((o) => o instanceof THREE.Mesh && meshes.push(o));
    expect(meshes.length).toBe(3);
    const tris = meshes.reduce((a, m) => a + m.geometry.getAttribute('position').count / 3, 0);
    expect(tris).toBeLessThanOrEqual(800);
    const town = loadScene(HOME_SCENE).spec;
    const count = (detail: number): number => {
      const f = buildFlight({ ...town, dayNight: { ...town.dayNight, enabled: false } }, detail, 12, true);
      let n = 0;
      f.scene.traverse((o) => (o instanceof THREE.Mesh || o instanceof THREE.Points) && n++);
      f.dispose();
      return n;
    };
    // + nhân vật (glb ~3) lúc vẽ
    expect(count(1) + 3).toBeLessThanOrEqual(12);
    expect(count(0.5)).toBe(count(1) - 2); // Thấp: bỏ mây phồng + dải sương núi
  });

  it('R-HANH-5: cảnh bay đổi hạc sang model (nạp xong giữa chừng) → bớt 2 draw call, ban đêm vật liệu model nhân màu đêm như cảnh', () => {
    // sao / trăng vẽ bằng canvas 2D → canvas giả (mọi lệnh vẽ trả lại chính nó)
    const ctx: unknown = new Proxy({}, { get: (_t, key) => (key === 'getImageData' ? () => ({ data: new Uint8ClampedArray(4) }) : () => ctx) });
    vi.stubGlobal('document', { createElement: () => ({ width: 0, height: 0, style: {}, getContext: () => ctx }) });
    const town = loadScene(HOME_SCENE).spec;
    const f = buildFlight({ ...town, dayNight: { ...town.dayNight, enabled: true } }, 1, 0, true);
    vi.unstubAllGlobals();
    const meshes = (): number => {
      let n = 0;
      f.scene.traverse((o) => o instanceof THREE.Mesh && n++);
      return n;
    };
    const before = meshes();
    f.useCraneModel(craneModelFrom(blockCraneGeometry(town.crane), new THREE.MeshBasicMaterial({ color: '#ffffff' })));
    expect(f.crane.usesModel).toBe(true);
    expect(meshes()).toBe(before - 2);
    let mat: THREE.MeshBasicMaterial | null = null;
    f.crane.root.traverse((o) => o instanceof THREE.SkinnedMesh && (mat = o.material as THREE.MeshBasicMaterial));
    expect(mat).not.toBeNull();
    expect((mat as unknown as THREE.MeshBasicMaterial).color.r).toBeLessThan(0.8); // 0 giờ: đêm
    f.dispose();
  });
});
