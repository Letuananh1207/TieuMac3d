import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { DEFAULT_ORBIT, OrbitCamera } from './orbitCamera';
import { DEFAULT_OCCLUSION, liftedPitch, occlusionFit, type SightLine } from './tranhCan';

const o = DEFAULT_OCCLUSION;
const DEG = Math.PI / 180;

/** Dò giả: tường dọc trục z ở x = `x` (mặt phía nhân vật), cao `h` — như `Colliders.sightBlock` (test thật: collision/colliders.test.ts) */
const wallAt =
  (x: number, h: number, on = { v: true }): SightLine =>
  (x0, y0, _z0, x1, y1) => {
    if (!on.v || x1 >= x || x0 <= x) return 1;
    const t = (x - x0) / (x1 - x0);
    return y0 + (y1 - y0) * t < h ? t : 1;
  };

describe('camera thường tránh vật đặc (R-DIEU-4, V-203)', () => {
  it('R-DIEU-4: thoáng → giữ khoảng cách + góc ngẩng', () => {
    const fit = occlusionFit(o, new THREE.Vector3(0, 1.2, 0), 0, 0.42, 9, () => 1);
    expect(fit).toEqual({ dist: 9, pitch: 0.42 });
  });

  it('R-DIEU-4: tường cao sau lưng (camera về −x) → camera dừng trước tường cách lề, nâng cao dần, không ra sau tường', () => {
    const sight = wallAt(-2.75, 3.1); // tường tây cao 3,1 m, mặt trong ở x = −2,75
    const fit = occlusionFit(o, new THREE.Vector3(0, 1.2, 0), -Math.PI / 2, 0.42, 9, sight);
    const x = -Math.cos(fit.pitch) * fit.dist;
    expect(x).toBeGreaterThan(-2.75); // trong sân
    expect(fit.dist).toBeLessThan(9);
    expect(fit.dist).toBeGreaterThanOrEqual(o.minDist);
    expect(fit.pitch).toBeGreaterThan(0.42);
    expect(fit.pitch).toBeLessThanOrEqual(o.liftPitch * DEG + 1e-9);
  });

  it('R-DIEU-4: tường thấp (lan can 0,8 m) → camera không kéo lại', () => {
    const fit = occlusionFit(o, new THREE.Vector3(0, 1.2, 0), -Math.PI / 2, 0.42, 9, wallAt(-2.75, 0.8));
    expect(fit.dist).toBe(9);
  });

  it('R-DIEU-4: góc ngẩng nâng theo khoảng đang trượt — thoáng giữ góc, sát nhất tới liftPitch', () => {
    expect(liftedPitch(o, 0.42, 9, 9)).toBeCloseTo(0.42, 9);
    expect(liftedPitch(o, 0.42, 9, o.minDist)).toBeCloseTo(o.liftPitch * DEG, 9);
    const mid = liftedPitch(o, 0.42, 9, 5);
    expect(mid).toBeGreaterThan(0.42);
    expect(mid).toBeLessThan(o.liftPitch * DEG);
  });

  it('R-DIEU-4: bị chắn kéo vào ~0,1 s; hết chắn lùi ra chậm (sau 0,3 s chưa về hết, ~1,5 s về gần đủ); cả trong nhà', () => {
    const orbit = new OrbitCamera(DEFAULT_ORBIT);
    orbit.yaw = -Math.PI / 2;
    const cam = new THREE.PerspectiveCamera();
    const at = new THREE.Vector3();
    const on = { v: true };
    const sight = wallAt(-2.75, 3.1, on);
    const room = { minX: -20, maxX: 20, minZ: -20, maxZ: 20 };
    orbit.update(cam, at, 0, true, undefined, room, sight);
    const step = (secs: number): void => {
      for (let t = 0; t < secs; t += 1 / 60) orbit.update(cam, at, 1 / 60, false, undefined, room, sight);
    };
    step(0.15);
    expect(cam.position.x).toBeGreaterThan(-2.75);
    on.v = false; // ra chỗ thoáng
    step(0.3);
    const halfway = cam.position.distanceTo(new THREE.Vector3(0, 1.2, 0));
    expect(halfway).toBeLessThan(5.5);
    step(2);
    expect(cam.position.distanceTo(new THREE.Vector3(0, 1.2, 0))).toBeGreaterThan(5.8); // trong nhà tối đa 6 m (R-HUD-2)
  });
});
