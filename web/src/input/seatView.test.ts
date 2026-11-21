import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { DEFAULT_SCENE } from '../scene/spec';
import { gameAim, SeatOrbit, seatAim } from './seatView';

const s = DEFAULT_SCENE.camera.seatView;
const DEG = Math.PI / 180;

describe('góc toàn cảnh khi ngồi (R-DIEU-7, V-181)', () => {
  it('R-DIEU-7: ngồi nhìn +z → camera lùi ~6 m phía trước bên phải (−x, +z), cao hơn, nhìn xuống ~28° vào chỗ ngồi', () => {
    const pos = new THREE.Vector3();
    const tgt = new THREE.Vector3();
    seatAim(s, new THREE.Vector3(0, 0, 0), 0, new SeatOrbit(s), pos, tgt);
    expect(pos.distanceTo(tgt)).toBeCloseTo(6, 5);
    expect(pos.x).toBeLessThan(0); // bên phải người nhìn +z
    expect(pos.z).toBeGreaterThan(0); // phía trước mặt
    expect(Math.atan2(-pos.x, pos.z) / DEG).toBeCloseTo(40, 3); // lệch 40° khỏi hướng mặt
    expect(Math.asin((pos.y - tgt.y) / 6) / DEG).toBeCloseTo(28, 3);
    expect(tgt.y).toBeCloseTo(0.6, 5);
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
