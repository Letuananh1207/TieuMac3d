/**
 * Khối dựng chung của đồ trang trí Nhà của ta (`decorItems.ts`, `decorQuaVuon.ts`, `decorQuaNha.ts`): đoạn trụ, khối đá / tán, trụ
 * côn, chỏm cầu, quạt phẳng — mọi khối Lambert một màu, `buildDecorItem` gộp màu theo đỉnh thành 1 draw call / vật.
 */
import * as THREE from 'three';
import { lambert } from './materials';
import type { SceneSpec } from './spec';

/** Màu đặc tả mà hình đồ trang trí đọc (cây, đá, nước, đồng, vàng, đèn). */
export type Colors = Pick<SceneSpec, 'trees' | 'buildingStyle'>;

const UP = new THREE.Vector3(0, 1, 0);

export const v = (x: number, y: number, z: number): THREE.Vector3 => new THREE.Vector3(x, y, z);

/** Đoạn trụ từ `a` tới `b` bán kính `r` (cành, thân, cuống, chân). */
export function limb(g: THREE.Object3D, a: THREE.Vector3, b: THREE.Vector3, r: number, color: string, sides = 6): void {
  const dir = b.clone().sub(a);
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.75, r, dir.length(), sides), lambert(color));
  m.position.copy(a).addScaledVector(dir, 0.5);
  m.quaternion.setFromUnitVectors(UP, dir.normalize());
  g.add(m);
}

/** Khối đá / tán / hoa: khối 20 mặt kéo giãn `s`, quay `ry`. */
export function blob(g: THREE.Object3D, r: number, s: [number, number, number], color: string, x: number, y: number, z: number, ry = 0): void {
  const m = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 0), lambert(color));
  m.position.set(x, y, z);
  m.scale.set(...s);
  m.rotation.set(0.3 * ry, ry, 0.2 * ry);
  g.add(m);
}

/** Trụ côn đứng: bán kính trên `rt`, dưới `rb`, cao `h`, chân ở `y0`. */
export function cone(g: THREE.Object3D, rt: number, rb: number, h: number, color: string, x: number, y0: number, z: number, sides = 10): THREE.Mesh {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, sides), lambert(color));
  m.position.set(x, y0 + h / 2, z);
  g.add(m);
  return m;
}

/** Quả cầu nhỏ (ngọc, quân cờ, đầu dùi) — ít mặt. */
export function ball(g: THREE.Object3D, r: number, color: string, x: number, y: number, z: number, seg = 6): THREE.Mesh {
  const m = new THREE.Mesh(new THREE.SphereGeometry(r, seg, Math.max(3, seg - 2)), lambert(color));
  m.position.set(x, y, z);
  g.add(m);
  return m;
}

/** Chỏm cầu nửa trên (`up`) / nửa dưới bán kính `r`, tâm ở gốc (nơi gọi đặt chỗ) — vỏ trai, đống quân cờ. */
export function dome(r: number, color: string, up: boolean, seg = 10, rings = 4): THREE.Mesh {
  return new THREE.Mesh(new THREE.SphereGeometry(r, seg, rings, 0, Math.PI * 2, up ? 0 : Math.PI / 2, Math.PI / 2), lambert(color));
}

/** Quạt nửa tròn phẳng dày `t` đứng trong mặt xy (vỏ sò, cờ), tâm ở mép dưới. */
export function fan(r: number, t: number, color: string, seg = 8, mat?: THREE.Material): THREE.Mesh {
  const geo = new THREE.CylinderGeometry(r, r, t, seg, 1, false, -Math.PI / 2, Math.PI);
  geo.rotateX(-Math.PI / 2);
  return new THREE.Mesh(geo, mat ?? lambert(color));
}
