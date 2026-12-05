import * as THREE from 'three';
import { screenFov } from './input/khungMan';
import { describe, expect, it } from 'vitest';
import { loadScene } from './scene/loadSpec';
import { clampFrameYaw, fitDistance, framePoints, placeFrame } from './input/khungPhong';
import { OrbitCamera } from './input/orbitCamera';

const spec = loadScene('nha-ta-trong').spec;
const f = spec.camera.frame;
const look: [number, number, number] = [f.center[0], f.lookY, f.center[1]];
const fit = (aspect: number): { w: number; h: number } => fitDistance(spec.camera.fov, aspect, 0, spec.camera.near.pitch, look, framePoints(f));

/** Camera thật đặt như khung: điểm (x, y, z) có lọt màn không (NDC trong ±1). */
function onScreen(cam: THREE.PerspectiveCamera, x: number, y: number, z: number): boolean {
  const v = new THREE.Vector3(x, y, z).project(cam);
  return Math.abs(v.x) <= 1 && Math.abs(v.y) <= 1 && v.z < 1;
}

function framedCamera(aspect: number, player: THREE.Vector3): THREE.PerspectiveCamera {
  const cam = new THREE.PerspectiveCamera(screenFov(spec.camera.fov, aspect, spec.camera.minHFov, spec.camera.maxFov), aspect, 0.1, 200); // như app (R-DIEU-11)
  const orbit = new OrbitCamera(spec.camera);
  orbit.viewAspect = aspect;
  orbit.update(cam, player, 0, true);
  cam.updateMatrixWorld();
  return cam;
}

describe('khung phòng — camera gian trong (V-71, R-NHA-1, R-DIEU-3, R-HUD-2)', () => {
  it('gian trong khoá cố định kiểu 摩尔 web: nhìn chếch ~41°, không xoay, không bám nhân vật', () => {
    expect(f.enabled).toBe(true);
    expect(f.lock).toBe(true);
    expect(spec.camera.near.pitch).toBeGreaterThan(0.6); // 35–45°
    expect(spec.camera.near.pitch).toBeLessThan(0.8);
  });

  it('mọi tỉ lệ màn (ngang 900×600, 844×390, 16:9, dọc 390×844): thấy trọn sàn + đỉnh tường sau, dù nhân vật đứng góc phòng', () => {
    for (const aspect of [900 / 600, 844 / 390, 16 / 9, 390 / 844]) {
      for (const p of [new THREE.Vector3(-6.4, 0, 4.4), new THREE.Vector3(6.4, 0, -4.4), new THREE.Vector3(0, 0, 0)]) {
        const cam = framedCamera(aspect, p);
        for (const sx of [-1, 1]) for (const sz of [-1, 1]) expect(onScreen(cam, sx * 6.7, 0, sz * 4.7), `${aspect} ${p.x},${p.z}`).toBe(true);
        expect(onScreen(cam, -6.7, f.height, -4.7)).toBe(true);
        expect(onScreen(cam, p.x, 1.6, p.z), `${aspect} nhân vật`).toBe(true);
      }
    }
  });

  it('camera đứng yên: nhân vật đi lại không làm camera dịch', () => {
    const a = framedCamera(16 / 9, new THREE.Vector3(-6, 0, 4));
    const b = framedCamera(16 / 9, new THREE.Vector3(6, 0, -4));
    expect(a.position.distanceTo(b.position)).toBeLessThan(1e-6);
  });

  it('khoá: kéo xoay / chụm / lăn chuột / trang trí không đổi camera', () => {
    const orbit = new OrbitCamera(spec.camera);
    expect(orbit.locked).toBe(true);
    const [y, p, d] = [orbit.yaw, orbit.pitch, orbit.dist];
    orbit.rotate(300, 200);
    orbit.pinch(2);
    orbit.wheel(500);
    orbit.decorView(true);
    expect([orbit.yaw, orbit.pitch, orbit.dist]).toEqual([y, p, d]);
    orbit.decorView(false);
    for (let i = 0; i < 100; i++) orbit.follow(1 / 60, 0.05, 0, Math.PI / 2, true);
    expect([orbit.yaw, orbit.pitch, orbit.dist]).toEqual([y, p, d]);
  });

  it('khung không khoá (mặc định): khoảng cách không xa hơn mức vừa lọt phòng; zoom gần thì theo nhân vật nhiều hơn', () => {
    const g = { ...f, lock: false, follow: 0.2 };
    const d = fit(16 / 9);
    const far = placeFrame(g, 100, d, { x: 6, z: 4 });
    expect(far.dist).toBeCloseTo(Math.max(d.h, Math.min(d.w, 2 * d.h)));
    expect(far.x).toBeCloseTo(f.center[0] + 6 * g.follow);
    const near = placeFrame(g, d.h / 2, d, { x: 6, z: 4 });
    expect(near.x).toBeGreaterThan(far.x);
    expect(clampFrameYaw({ ...g, yawLimit: 35 }, 2) * 180 / Math.PI).toBeCloseTo(35);
  });

  it('ngồi (bồ đoàn / Ngồi ôn) thì dùng camera ngồi như cũ; đứng dậy trở lại khung', () => {
    const orbit = new OrbitCamera(spec.camera);
    orbit.sit(true, 0);
    expect(orbit.framed).toBe(false);
    orbit.sit(false);
    expect(orbit.framed).toBe(true);
  });

  it('cảnh khác: khung tắt — camera sau lưng như cũ', () => {
    expect(loadScene('nha-ta').spec.camera.frame.enabled).toBe(false);
    expect(new OrbitCamera(loadScene('nha-ta').spec.camera).framed).toBe(false);
  });
});
