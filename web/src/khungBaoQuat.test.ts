import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { overviewView } from './baoQuat';
import { clampOverview, overviewPoints, overviewPose, yawFrom } from './input/khungBaoQuat';
import { OrbitCamera } from './input/orbitCamera';
import { loadScene } from './scene/loadSpec';

const nha = loadScene('nha-ta').spec;
const nong = loadScene('nong-trai').spec;

function settle(orbit: OrbitCamera, cam: THREE.PerspectiveCamera, at: THREE.Vector3, steps = 120): void {
  for (let i = 0; i < steps; i++) orbit.update(cam, at, 1 / 60, false);
  cam.updateMatrixWorld();
}

const onScreen = (cam: THREE.PerspectiveCamera, p: readonly number[]): boolean => {
  const v = new THREE.Vector3(p[0], p[1], p[2]).project(cam);
  return Math.abs(v.x) <= 1 && Math.abs(v.y) <= 1 && v.z < 1;
};

describe('Camera bao quát cố định theo khu (V-182 — R-NHA-6, R-NONG-12)', () => {
  it('R-NHA-6: khung Trang trí sân nhà = hộp bao vùng đặt, nhìn từ chỗ xuất phát vào', () => {
    const v = overviewView(nha, 'trang-tri')!;
    const xs = nha.decorArea!.bounds.map((b) => b[0]);
    const zs = nha.decorArea!.bounds.map((b) => b[1]);
    expect(v.center[0]).toBeCloseTo((Math.min(...xs) + Math.max(...xs)) / 2);
    expect(v.center[1]).toBeCloseTo((Math.min(...zs) + Math.max(...zs)) / 2);
    expect(v.half[1]).toBeCloseTo((Math.max(...zs) - Math.min(...zs)) / 2);
    expect(v.yaw).toBeCloseTo(yawFrom(v.center, nha.player.start, 90));
  });

  it('R-NONG-12: khung Kho nông trại bao trọn chuồng gà, chuồng bò, ao cá', () => {
    const v = overviewView(nong, 'kho-nong')!;
    const f = nong.farm;
    const inside = (x: number, z: number): boolean =>
      Math.abs(x - v.center[0]) <= v.half[0] + 1e-6 && Math.abs(z - v.center[1]) <= v.half[1] + 1e-6;
    expect(inside(f.coop.x - f.coop.w / 2, f.coop.z - f.coop.d / 2)).toBe(true);
    expect(inside(f.cowPen.x + f.cowPen.w / 2, f.cowPen.z + f.cowPen.d / 2)).toBe(true);
    expect(inside(f.pond.x - f.pond.r, f.pond.z + f.pond.r)).toBe(true);
  });

  it('cảnh không vùng / tắt overview → null (camera như cũ)', () => {
    expect(overviewView(nong, 'trang-tri') === null).toBe(!nong.decorArea);
    expect(overviewView(nha, 'kho-nong') === null).toBe(!nha.farm.enabled);
    expect(overviewView({ ...nha, camera: { ...nha.camera, overview: { ...nha.camera.overview, enabled: false } } }, 'trang-tri')).toBeNull();
  });

  it('hướng từ chỗ xuất phát tròn về bội 90°', () => {
    expect(yawFrom([0, 0], [0, 10], 90)).toBeCloseTo(0);
    expect(yawFrom([0, 0], [-17, -2], 90)).toBeCloseTo(-Math.PI / 2);
    expect(yawFrom([0, 0], [0, 0], 90)).toBe(0);
  });

  it('kẹp xoay / ngẩng trong giới hạn khung', () => {
    const v = overviewView(nha, 'trang-tri')!;
    const c = clampOverview(v, v.yaw + 2, 3);
    expect(c.yaw).toBeCloseTo(v.yaw + v.yawLimit);
    expect(c.pitch).toBe(v.pitchMax);
  });

  for (const [name, aspect] of [['ngang', 16 / 9], ['dọc', 9 / 19.5], ['máy tính', 1.6]] as const) {
    it(`R-NHA-6: ${name} — nhân vật đứng hai chỗ khác nhau → khung giống nhau, lọt trọn vùng`, () => {
      const v = overviewView(nha, 'trang-tri')!;
      const cams = [new THREE.Vector3(-8, 0, 6), new THREE.Vector3(9, 0, -12)].map((at) => {
        const orbit = new OrbitCamera(nha.camera);
        orbit.viewAspect = aspect;
        const cam = new THREE.PerspectiveCamera(nha.camera.fov, aspect, 0.1, 300);
        orbit.update(cam, at, 0, true);
        orbit.decorView(true, v);
        expect(orbit.overview).toBe(true);
        settle(orbit, cam, at);
        return cam;
      });
      expect(cams[0].position.distanceTo(cams[1].position)).toBeLessThan(1e-3);
      const pose = overviewPose(v, nha.camera.fov, aspect, v.yaw, v.pitch, 1);
      if (pose.dist < v.maxDist) for (const p of overviewPoints(v)) expect(onScreen(cams[0], p)).toBe(true);
    });
  }

  it('xoay / zoom nhẹ trong giới hạn; thoát → camera về sau lưng nhân vật như trước', () => {
    const v = overviewView(nong, 'kho-nong')!;
    const orbit = new OrbitCamera(nong.camera);
    orbit.viewAspect = 1.6;
    const at = new THREE.Vector3(-17.6, 0, -1.5);
    const [yaw, pitch, dist] = [orbit.yaw, orbit.pitch, orbit.dist];
    orbit.decorView(true, v);
    orbit.rotate(-5000, 5000);
    orbit.pinch(100);
    expect([orbit.yaw, orbit.pitch, orbit.dist]).toEqual([yaw, pitch, dist]); // camera thường không bị đụng
    const cam = new THREE.PerspectiveCamera(nong.camera.fov, 1.6, 0.1, 300);
    settle(orbit, cam, at);
    const far = overviewPose(v, nong.camera.fov, 1.6, v.yaw + v.yawLimit, v.pitchMax, v.zoomOut);
    expect(cam.position.distanceTo(new THREE.Vector3(far.x, far.y, far.z))).toBeCloseTo(far.dist, 1);
    orbit.decorView(false);
    expect(orbit.overview).toBe(false);
    expect([orbit.yaw, orbit.pitch, orbit.dist]).toEqual([yaw, pitch, dist]);
  });
});
