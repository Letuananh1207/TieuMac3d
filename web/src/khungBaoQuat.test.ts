import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { overviewView } from './baoQuat';
import { clampOverview, coverBand, overviewPoints, overviewPose, yawFrom, type ScreenBand } from './input/khungBaoQuat';
import { OrbitCamera } from './input/orbitCamera';
import { loadScene } from './scene/loadSpec';

const nha = loadScene('nha-ta').spec;
const nong = nha; // V-335: nông trại gộp vào khu nhà — Kho nông trại ở khu chuồng của `nha-ta`

function settle(orbit: OrbitCamera, cam: THREE.PerspectiveCamera, at: THREE.Vector3, steps = 120): void {
  for (let i = 0; i < steps; i++) orbit.update(cam, at, 1 / 60, false);
  cam.updateMatrixWorld();
}

const onScreen = (cam: THREE.PerspectiveCamera, p: readonly number[], c: ScreenBand = { top: 0, bottom: 0 }): boolean => {
  const v = new THREE.Vector3(p[0], p[1], p[2]).project(cam);
  return Math.abs(v.x) <= 1 + 1e-6 && v.y <= 1 - 2 * c.top + 1e-6 && v.y >= -1 + 2 * c.bottom - 1e-6 && v.z < 1;
};

/** Camera thật (three) đặt theo khung bao quát, có phần màn bị che. */
function overviewCam(aspect: number, c: ScreenBand, zoomOut = false): { cam: THREE.PerspectiveCamera; orbit: OrbitCamera } {
  const v = overviewView(nha, 'trang-tri')!;
  const orbit = new OrbitCamera(nha.camera);
  orbit.viewAspect = aspect;
  const cam = new THREE.PerspectiveCamera(nha.camera.fov, aspect, 0.1, 300);
  orbit.decorView(true, v);
  orbit.overviewCover = c;
  orbit.update(cam, new THREE.Vector3(), 0, true);
  if (zoomOut) {
    orbit.wheel(1e5); // zoom ra hết cỡ: đủ lọt trọn vùng
    orbit.update(cam, new THREE.Vector3(), 0, true);
  }
  cam.updateMatrixWorld();
  return { cam, orbit };
}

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

  it('R-NONG-12: khung Kho nông trại bao trọn chuồng gà, chuồng bò, thùng thức ăn (V-335: không ao ở khu nhà)', () => {
    const v = overviewView(nong, 'kho-nong')!;
    const f = nong.farm;
    const inside = (x: number, z: number): boolean =>
      Math.abs(x - v.center[0]) <= v.half[0] + 1e-6 && Math.abs(z - v.center[1]) <= v.half[1] + 1e-6;
    expect(inside(f.coop.x - f.coop.w / 2, f.coop.z - f.coop.d / 2)).toBe(true);
    expect(inside(f.cowPen.x + f.cowPen.w / 2, f.cowPen.z + f.cowPen.d / 2)).toBe(true);
    expect(inside(f.feeder!.x, f.feeder!.z)).toBe(true);
    expect(overviewView(loadScene('lang-que').spec, 'kho-nong')).toBeNull(); // ao làng: không chuồng, không Kho (R-LANG-11)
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
      if (pose.dist >= pose.full) for (const p of overviewPoints(v)) expect(onScreen(cams[0], p)).toBe(true);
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
    const c = clampOverview(v, v.yaw + 5000 * 0.006, v.pitch + 5000 * 0.004); // kéo hết cỡ → kẹp ở mép khung
    const far = overviewPose(v, nong.camera.fov, 1.6, c.yaw, c.pitch, v.zoomOut);
    expect(cam.position.distanceTo(new THREE.Vector3(far.x, far.y, far.z))).toBeCloseTo(far.dist, 1);
    expect(orbit.lookTarget.distanceTo(new THREE.Vector3(far.x, far.y, far.z))).toBeLessThan(1e-3);
    orbit.decorView(false);
    expect(orbit.overview).toBe(false);
    expect([orbit.yaw, orbit.pitch, orbit.dist]).toEqual([yaw, pitch, dist]);
  });
});

describe('Bao quát gần + trừ phần màn bị che (V-191 — R-NHA-6, R-NONG-12)', () => {
  const cover: ScreenBand = { top: 0.08, bottom: 0.2 };

  it('phần màn bị che: dải đáy che từ đỉnh của nó, gợi ý trên che tới đáy của nó; lớp ẩn bỏ qua; tổng ≤ 60 %', () => {
    expect(coverBand(800, [{ top: 640, bottom: 800 }, { top: 24, bottom: 64 }, { top: 0, bottom: 0 }])).toEqual({ top: 0.08, bottom: 0.2 });
    expect(coverBand(800, [])).toEqual({ top: 0, bottom: 0 });
    const big = coverBand(1000, [{ top: 300, bottom: 1000 }, { top: 0, bottom: 200 }]);
    expect(big.top + big.bottom).toBeCloseTo(0.6);
    expect(big.bottom / big.top).toBeCloseTo(0.7 / 0.2);
  });

  it('R-NHA-6: máy tính 1280×800 — cả vùng đặt lọt trong phần màn còn trống (trên dải kho, dưới gợi ý), vùng chiếm gần hết bề dọc dải trống', () => {
    const { cam } = overviewCam(1.6, cover);
    const v = overviewView(nha, 'trang-tri')!;
    const ys = overviewPoints(v).map((p) => new THREE.Vector3(...p).project(cam).y);
    for (const p of overviewPoints(v)) expect(onScreen(cam, p, cover)).toBe(true);
    const band = 2 - 2 * (cover.top + cover.bottom);
    expect((Math.max(...ys) - Math.min(...ys)) / band).toBeGreaterThan(0.9);
  });

  it('R-NHA-6: khung chỉ bao vùng đặt trong tường — gần hơn khung cũ (cả đảo, lùi tới 60 m trên màn dọc)', () => {
    const v = overviewView(nha, 'trang-tri')!;
    const x = nha.decorArea!.bounds.map((b) => b[0]);
    expect(Math.max(...x) - Math.min(...x)).toBeLessThanOrEqual(23); // trong tường (±11,5)
    const doc = overviewPose(v, nha.camera.fov, 9 / 19.5, v.yaw, v.pitch, 1, { top: 0.05, bottom: 0.13 });
    expect(doc.dist).toBeLessThan(v.maxDist * 0.8);
    expect(doc.dist).toBeLessThanOrEqual(doc.full); // màn dọc: hai mép ngang có thể ra ngoài…
    const { cam } = overviewCam(9 / 19.5, { top: 0.05, bottom: 0.13 }, true);
    for (const p of overviewPoints(v)) expect(onScreen(cam, p, { top: 0.05, bottom: 0.13 })).toBe(true); // …zoom ra thì lọt trọn
  });

  it('R-NHA-6: góc chúc mặc định ~50–60°', () => {
    const v = overviewView(nha, 'trang-tri')!;
    expect((v.pitch * 180) / Math.PI).toBeGreaterThanOrEqual(50);
    expect((v.pitch * 180) / Math.PI).toBeLessThanOrEqual(60);
  });

  it('R-NONG-12: Kho nông trại — chuồng lọt trên thanh kho đáy', () => {
    const v = overviewView(nong, 'kho-nong')!;
    const orbit = new OrbitCamera(nong.camera);
    orbit.viewAspect = 1.6;
    const cam = new THREE.PerspectiveCamera(nong.camera.fov, 1.6, 0.1, 300);
    const c = { top: 0, bottom: 0.19 };
    orbit.decorView(true, v);
    orbit.overviewCover = c;
    orbit.update(cam, new THREE.Vector3(), 0, true);
    cam.updateMatrixWorld();
    for (const p of overviewPoints(v)) expect(onScreen(cam, p, c)).toBe(true);
  });
});
