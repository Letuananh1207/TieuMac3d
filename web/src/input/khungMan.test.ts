import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { DEFAULT_ORBIT, OrbitCamera, type OrbitSettings } from './orbitCamera';
import { roomPitch, screenFov } from './khungMan';

const DEG = Math.PI / 180;
const hFov = (v: number, aspect: number): number => (2 * Math.atan(Math.tan((v * DEG) / 2) * aspect)) / DEG;

describe('khung hình theo tỉ lệ màn (R-DIEU-11, V-334)', () => {
  it('R-DIEU-11: màn ngang / vuông giữ góc nhìn dọc của cảnh', () => {
    expect(screenFov(55, 844 / 390, 40, 75)).toBe(55);
    expect(screenFov(55, 1, 40, 75)).toBe(55);
  });

  it('R-DIEU-11: màn dọc nới góc nhìn để bề ngang ≥ ~40°, không quá 75°', () => {
    const portrait = 390 / 844;
    expect(hFov(55, portrait)).toBeLessThan(28); // trước đây ≈ 27°
    const v = screenFov(55, portrait, 40, 75);
    expect(v).toBe(75);
    expect(hFov(v, portrait)).toBeGreaterThan(38);
    // màn hơi hẹp: vừa đủ 40°, không tới trần
    const mid = screenFov(55, 0.6, 40, 75);
    expect(mid).toBeGreaterThan(55);
    expect(mid).toBeLessThan(75);
    expect(hFov(mid, 0.6)).toBeCloseTo(40, 6);
  });

  it('R-DIEU-11: tắt (minHFov 0) → như cũ', () => {
    expect(screenFov(55, 390 / 844, 0, 75)).toBe(55);
  });
});

/** Đặc tả có camera trong nhà như cảnh mặc định (V-334) */
const ROOMED: OrbitSettings = { ...DEFAULT_ORBIT, near: { dist: 7.5, pitch: 0.45 }, maxDist: 22, room: { maxDist: 9, minPitch: 50 } };
const ROOM = { minX: -3, maxX: 3, minZ: -3, maxZ: 3 };
/** tường nhà luôn "chắn" (dò thấy vật đặc gần đầu) — trong nhà không được kéo camera lại */
const WALLS = (): number => 0.1;

describe('camera trong nhà nâng cao, không kéo sát (R-HUD-2, V-334)', () => {
  it('R-HUD-2: góc nâng vừa đủ để camera không ra khỏi lòng nhà', () => {
    // còn 3 m phía sau, muốn lùi 7,5 m nhìn xuống 50° → ngang 4,8 m > 3 → nâng tới acos(3 / 7,5)
    expect(roomPitch(ROOM, 0, 0, 0, 7.5, 50 * DEG, 0)).toBeCloseTo(Math.acos(3 / 7.5), 6);
    // đủ chỗ → giữ góc
    expect(roomPitch({ minX: -20, maxX: 20, minZ: -20, maxZ: 20 }, 0, 0, 0, 7.5, 50 * DEG, 0)).toBeCloseTo(50 * DEG, 9);
  });

  it('R-HUD-2: trong nhà tường chắn không kéo camera sát lưng — giữ khoảng cách, nhìn xuống ≥ 50°, trong lòng nhà', () => {
    const orbit = new OrbitCamera(ROOMED);
    const cam = new THREE.PerspectiveCamera();
    const at = new THREE.Vector3();
    orbit.update(cam, at, 0, true, undefined, ROOM, WALLS);
    const head = new THREE.Vector3(0, 1.2, 0);
    expect(cam.position.distanceTo(head)).toBeCloseTo(7.5, 6);
    expect(Math.abs(cam.position.x)).toBeLessThanOrEqual(3 + 1e-9);
    expect(Math.abs(cam.position.z)).toBeLessThanOrEqual(3 + 1e-9);
    const down = Math.asin((cam.position.y - 1.2) / 7.5);
    expect(down).toBeGreaterThanOrEqual(50 * DEG - 1e-9);
  });

  it('R-HUD-2: zoom ra hết cỡ trong nhà → dừng ở 9 m; ra ngoài → về khoảng cách đã chọn', () => {
    const orbit = new OrbitCamera(ROOMED);
    orbit.wheel(5000);
    const cam = new THREE.PerspectiveCamera();
    orbit.update(cam, new THREE.Vector3(), 0, true, undefined, ROOM);
    expect(cam.position.distanceTo(new THREE.Vector3(0, 1.2, 0))).toBeCloseTo(9, 6);
    orbit.update(cam, new THREE.Vector3(), 0, true);
    expect(cam.position.distanceTo(new THREE.Vector3(0, 1.2, 0))).toBeCloseTo(22, 6);
  });
});
