import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { DEFAULT_SCENE } from './spec';
import { blocksSight, CayMo, fadeStep, segSegDist } from './cayMo';

const v = (x: number, y: number, z: number): THREE.Vector3 => new THREE.Vector3(x, y, z);
const o = DEFAULT_SCENE.camera.occlusion;

/** rừng `n` cây trúc thân 0,1 m cao 6 m đặt ở các điểm (x, z) */
function grove(pts: [number, number][]): THREE.InstancedMesh {
  const g = new THREE.CylinderGeometry(0.05, 0.05, 6, 5).translate(0, 3, 0);
  const m = new THREE.InstancedMesh(g, new THREE.MeshLambertMaterial(), pts.length);
  pts.forEach(([x, z], i) => m.setMatrixAt(i, new THREE.Matrix4().makeTranslation(x, 0, z)));
  m.computeBoundingSphere();
  m.userData.cay = true;
  return m;
}

describe('cây che camera thì mờ (R-DIEU-4, V-203)', () => {
  it('khoảng cách hai đoạn: chéo nhau, song song, chạm', () => {
    expect(segSegDist(v(0, 0, 0), v(1, 0, 0), v(0.5, 1, -1), v(0.5, 1, 1))).toBeCloseTo(1, 9);
    expect(segSegDist(v(0, 0, 0), v(1, 0, 0), v(0, 2, 0), v(1, 2, 0))).toBeCloseTo(2, 9);
    expect(segSegDist(v(0, 0, 0), v(2, 0, 0), v(1, -1, 0), v(1, 1, 0))).toBeCloseTo(0, 9);
    expect(segSegDist(v(0, 0, 0), v(1, 0, 0), v(3, 0, 0), v(3, 1, 0))).toBeCloseTo(2, 9); // đầu mút
  });

  it('R-DIEU-4: tia nhìn đi qua thân trúc (trong bán kính + lề) → chắn; lệch xa → không', () => {
    const m = grove([[-4, 0]]);
    const shape = { x: 0, z: 0, y0: 0, y1: 6, r: 0.05 };
    expect(blocksSight(m.instanceMatrix.array, 1, shape, v(0, 1.2, 0), v(-8, 4, 0.2), o.fadePad)).toBe(true);
    expect(blocksSight(m.instanceMatrix.array, 1, shape, v(0, 1.2, 0), v(-8, 4, 2), o.fadePad)).toBe(false);
    // cây sau lưng camera (ngoài đoạn) không tính
    expect(blocksSight(m.instanceMatrix.array, 1, shape, v(0, 1.2, 0), v(-3, 2, 0), o.fadePad)).toBe(false);
  });

  it('độ đục tiến mượt về đích, sát đích thì tới đúng đích', () => {
    const a = fadeStep(1, 0.3, 8, 1 / 60);
    expect(a).toBeLessThan(1);
    expect(a).toBeGreaterThan(0.85);
    let x = 1;
    for (let i = 0; i < 60; i++) x = fadeStep(x, 0.3, 8, 1 / 60);
    expect(x).toBe(0.3);
  });

  it('R-DIEU-4: trúc chắn → mesh mờ còn 0,3 (vật liệu trong suốt), hết chắn → hiện lại, trả vật liệu gốc; tắt (ngồi / bao quát) → hiện', () => {
    const scene = new THREE.Scene();
    const m = grove([[-4, 0], [-4, 6]]);
    const base = m.material as THREE.Material;
    scene.add(m);
    scene.updateMatrixWorld(true);
    const mo = new CayMo(scene, o);
    const head = v(0, 1.2, 0);
    const run = (eye: THREE.Vector3, on: boolean, secs = 1): void => {
      for (let t = 0; t < secs; t += 1 / 60) mo.update(1 / 60, head, eye, on);
    };
    run(v(-8, 4, 0), true);
    expect(mo.count).toBe(1);
    expect((m.material as THREE.Material).transparent).toBe(true);
    expect((m.material as THREE.Material).opacity).toBeCloseTo(0.3, 5);
    expect(base.transparent).toBe(false); // vật liệu gốc dùng chung không bị đổi
    run(v(8, 4, 0), true); // camera ra phía đông, thoáng
    expect(mo.count).toBe(0);
    expect(m.material).toBe(base);
    run(v(-8, 4, 0), false); // camera ngồi / bao quát: không mờ
    expect(m.material).toBe(base);
  });
});
