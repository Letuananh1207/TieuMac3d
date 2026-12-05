import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { Colliders } from '../collision/colliders';
import { LayeredGround } from '../collision/ground';
import { buildHeightfield, stairEnds } from './terrainHeight';
import { addBridges, bridgeBase, bridgePads, RAIL } from './bridges';
import { portalCenter } from './portals';
import { DEFAULT_SCENE, PORTAL_RING } from './spec';
import { resolveSceneSpec } from './specCheck';
import { stairPads } from './stairs';
import townRaw from '../../../design/scene/scene.json';

const town = resolveSceneSpec(townRaw).spec;
const pier = town.bridges.find((b) => b.kind === 'go')!;
const stair = town.terrain.stairs.find((s) => s.from[0] === 0 && s.from[1] === 56)!;
const home = town.portals.find((p) => p.scene === 'lang-que')!; // vòng về nhà cũ — nay đích Thôn Hạnh Hoa (R-LANG-1)

// V-223 (design 2026-11-22.9): vòng "Về nhà" ở cuối cầu thang cổng nam — bến ván gỗ giữa biển mây
describe('bến ván chân bậc cổng nam (V-223)', () => {
  it('R-HANH-4: bậc đá dừng ở mặt ván (y −7), bến nổi trên biển mây (y −8) — đặc tả không lỗi', () => {
    expect(resolveSceneSpec(townRaw).problems).toEqual([]);
    const [, foot] = stairEnds(town.terrain, stair);
    expect(foot).toBe(-7);
    expect(pier.y).toBe(foot);
    expect(pier.z - pier.length / 2).toBeCloseTo(stair.to[1]); // đầu gần bến = chân bậc
    expect(pier.y!).toBeGreaterThan(town.cloudSea.y);
    expect(pier.width).toBeGreaterThanOrEqual(stair.width); // bến rộng hơn bậc
  });

  it('R-HANH-4: vòng "Thôn Hạnh Hoa" (cỡ chung) nằm trọn trên mặt ván, ngay dưới chân bậc; chỗ đứng khi về cạnh vòng, trên ván', () => {
    const c = portalCenter(home);
    const inner = pier.width / 2 - RAIL; // trong lan can
    expect(Math.abs(c.x) + PORTAL_RING).toBeLessThanOrEqual(inner);
    expect(c.z - PORTAL_RING).toBeGreaterThan(stair.to[1]);
    expect(c.z + PORTAL_RING).toBeLessThan(pier.z + pier.length / 2 - RAIL);
    expect(c.z - PORTAL_RING - stair.to[1]).toBeLessThan(2); // ngay dưới bậc cuối
    const [ax, az] = home.arrive.at;
    expect(az).toBeLessThan(town.gates[0].z); // V-235: về trấn đứng trong chân cổng đá, phía trong trấn
    expect(Math.hypot(ax - c.x, az - c.z)).toBeGreaterThan(PORTAL_RING); // ngoài vòng: vừa tới không hiện nút
    expect(home.arrive.rotY).toBe(180); // nhìn bắc vào trấn
  });

  it('R-VA-2: đi từ chiếu nghỉ xuống bậc ra ván liền mặt (không hụt xuống mây — lưới ô 2 m cắt hụt chỗ bậc dừng)', () => {
    const hf = buildHeightfield(town.terrain, town.paths);
    const g = new LayeredGround(hf, [...bridgePads(pier, bridgeBase(pier, () => 0)), ...stairPads(town.terrain)]);
    let prev = g.heightAt(0, 55);
    for (let z = 55; z <= pier.z + pier.length / 2 - 0.5; z += 0.1) {
      const y = g.heightAt(0, z);
      expect(prev - y).toBeLessThan(0.1); // dốc đều, không bậc hụt
      expect(y).toBeGreaterThanOrEqual(-7 - 1e-6);
      expect(g.slopeAt(0, z)).toBeLessThanOrEqual(35);
      prev = y;
    }
    expect(g.heightAt(0, portalCenter(home).z)).toBe(-7);
  });

  it('R-VA-1: lan can hai bên + cuối bến chặn — không bước xuống mây', () => {
    const colliders = new Colliders();
    addBridges(new THREE.Scene(), colliders, [pier], town.buildingStyle, () => 0);
    const tryWalk = (x: number, z: number, dx: number, dz: number): { x: number; z: number } => {
      const p = { x, z };
      for (let i = 0; i < 80; i++) {
        p.x += dx * 0.05;
        p.z += dz * 0.05;
        colliders.resolve(p, 0.5);
      }
      return p;
    };
    const inner = pier.width / 2 - RAIL;
    expect(tryWalk(0, 74, 1, 0).x).toBeLessThanOrEqual(inner);
    expect(tryWalk(0, 74, -1, 0).x).toBeGreaterThanOrEqual(-inner);
    expect(tryWalk(0, 76, 0, 1).z).toBeLessThanOrEqual(pier.z + pier.length / 2 - RAIL);
  });

  it('đặc tả cũ (thiếu `y`, `toY`, `pad`) giữ nguyên: đáy cầu theo đất, bậc không có tấm', () => {
    expect(bridgeBase({ kind: 'tau', x: 0, z: 0, length: 4, width: 2 }, () => 3)).toBe(3);
    expect(stairPads(DEFAULT_SCENE.terrain)).toEqual([]);
    expect(stairPads({ ...DEFAULT_SCENE.terrain, stairs: [{ from: [0, 0], to: [0, 5], width: 2 }] })).toEqual([]);
  });

  it('scene:check: mặt ván lệch chân bậc → báo', () => {
    const raw = structuredClone(townRaw) as { bridges: { y: number }[] };
    raw.bridges[0].y = -5;
    expect(resolveSceneSpec(raw).problems.some((p) => p.includes('lệch mặt đất đầu gần'))).toBe(true);
  });
});
