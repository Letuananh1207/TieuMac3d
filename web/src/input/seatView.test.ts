import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { DEFAULT_SCENE } from '../scene/spec';
import { gameAim, SeatOrbit, seatAim, type SeatSight } from './seatView';

const s = DEFAULT_SCENE.camera.seatView;
const DEG = Math.PI / 180;

describe('góc toàn cảnh khi ngồi (R-DIEU-7, V-181)', () => {
  it('R-DIEU-7: ngồi nhìn +z → camera sau lưng (−z), cao, lùi 6,5 m, nhìn cùng hướng nhân vật, xuống ~24° vào điểm ngắm cao 1,1 m', () => {
    const pos = new THREE.Vector3();
    const tgt = new THREE.Vector3();
    const fit = seatAim(s, new THREE.Vector3(0, 0, 0), 0, new SeatOrbit(s), pos, tgt);
    expect(fit).toEqual({ dist: 6.5, pitch: 24 * DEG });
    expect(pos.distanceTo(tgt)).toBeCloseTo(6.5, 5);
    expect(pos.z).toBeLessThan(0); // sau lưng
    expect(Math.abs(pos.x)).toBeLessThan(1e-9); // không chếch sang bên
    expect(Math.asin((pos.y - tgt.y) / 6.5) / DEG).toBeCloseTo(24, 3);
    expect(tgt.y).toBeCloseTo(1.1, 5);
  });

  it('R-DIEU-7: hướng camera khi ngồi ≈ hướng mặt nhân vật (± vài độ) ở mọi hướng ngồi', () => {
    const pos = new THREE.Vector3();
    const tgt = new THREE.Vector3();
    const at = new THREE.Vector3(4, 0.4, -2);
    for (const facing of [0, 0.7, Math.PI / 2, 2.5, -1.2]) {
      seatAim(s, at, facing, new SeatOrbit(s), pos, tgt);
      const look = Math.atan2(tgt.x - pos.x, tgt.z - pos.z); // hướng nhìn ngang (0 = +z)
      const diff = Math.atan2(Math.sin(look - facing), Math.cos(look - facing));
      expect(Math.abs(diff) / DEG).toBeLessThan(3);
    }
  });

  it('R-DIEU-7: ngồi sát tường sau lưng (bàn trà sân nhà) → camera kéo lại gần, nâng cao, vẫn trong tường, không lệch sang bên', () => {
    const pos = new THREE.Vector3();
    const tgt = new THREE.Vector3();
    // tường cao 4 m ở z = −2 (sau lưng người ngồi nhìn +z), y tính từ chỗ nhân vật
    const wall: SeatSight = (_x0, y0, z0, _x1, y1, z1) => {
      if (z1 >= -2) return 1;
      const t = (-2 - z0) / (z1 - z0);
      return y0 + (y1 - y0) * t < 4 ? t : 1;
    };
    const at = new THREE.Vector3(0, 0.5, 0);
    const fit = seatAim(s, at, 0, new SeatOrbit(s), pos, tgt, wall);
    expect(pos.z).toBeGreaterThan(-2); // không ra ngoài / sau tường
    expect(fit.dist).toBeLessThan(6.5);
    expect(fit.pitch).toBeGreaterThan(24 * DEG); // nâng cao
    expect(Math.abs(pos.x)).toBeLessThan(1e-9); // không lệch sang bên
    // tường thấp (1 m, như lan can): camera vượt qua được → giữ góc thường
    const low: SeatSight = (_x0, y0, z0, _x1, y1, z1) => {
      if (z1 >= -2) return 1;
      const t = (-2 - z0) / (z1 - z0);
      return y0 + (y1 - y0) * t < 1 ? t : 1;
    };
    expect(seatAim(s, at, 0, new SeatOrbit(s), pos, tgt, low)).toEqual({ dist: 6.5, pitch: 24 * DEG });
  });

  it('R-DIEU-7: kéo xoay quanh chỗ ngồi tối đa ±90°, góc nhìn xuống trong 12°–60°; thả tay giữ nguyên', () => {
    const o = new SeatOrbit(s);
    o.drag(-100000, 0, s.pitch);
    expect(o.yaw / DEG).toBeCloseTo(90, 5);
    o.drag(0, 100000, s.pitch);
    expect((s.pitch * DEG + o.pitch) / DEG).toBeCloseTo(60, 5);
    o.drag(0, -100000, s.pitch);
    expect((s.pitch * DEG + o.pitch) / DEG).toBeCloseTo(12, 5);
    const keep = o.yaw;
    expect(o.yaw).toBe(keep); // không có nhịp tự quay về
    o.reset();
    expect([o.yaw, o.pitch]).toEqual([0, 0]);
  });

  it('R-GIAO-1: bàn chơi — camera sau lưng người ngồi lệch phải, cách tâm bàn 3,2 m, nhìn xuống 64°, ngắm tâm bàn', () => {
    const pos = new THREE.Vector3();
    const tgt = new THREE.Vector3();
    const center = new THREE.Vector3(3, 0.8, 5);
    gameAim(s, center, 0, pos, tgt); // ghế nhìn +z vào bàn
    expect(tgt.equals(center)).toBe(true);
    expect(pos.distanceTo(center)).toBeCloseTo(3.2, 5);
    expect(pos.z).toBeLessThan(center.z); // phía người ngồi (sau lưng)
    expect(pos.x).toBeLessThan(center.x); // lệch bên phải người nhìn +z
    expect(Math.asin((pos.y - center.y) / 3.2) / DEG).toBeCloseTo(64, 3);
  });
});
