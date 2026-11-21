/**
 * Dấu cấm câu ở ao (R-NONG-16 — V-172, kiểu 摩尔 khoá ao): ổ khoá đồng nhỏ đứng trên mỗi đệm ngồi câu (mặt khoá quay ra ngoài ao,
 * về phía người tới) + thẻ gỗ nhỏ treo dưới tấm biển "Ao cá" có ổ khoá. Một lưới màu đỉnh (1 draw call), ẩn khi ao mở.
 */
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { markDynamic } from './merge';
import type { FarmSpec } from './nongSpec';
import { vertexLambert } from './nongVat';

const BOX = new THREE.BoxGeometry(1, 1, 1);
/** quai khoá: nửa vòng xuyến dựng đứng trên thân */
const SHACKLE = new THREE.TorusGeometry(0.62, 0.16, 5, 10, Math.PI);

/** Hình đã đặt chỗ + một màu cho mọi đỉnh. */
function colored(geo: THREE.BufferGeometry, m: THREE.Matrix4, c: THREE.Color): THREE.BufferGeometry {
  const g = geo.index ? geo.toNonIndexed() : geo.clone();
  g.deleteAttribute('uv');
  g.applyMatrix4(m);
  const n = g.getAttribute('position').count;
  const out = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) c.toArray(out, i * 3);
  g.setAttribute('color', new THREE.BufferAttribute(out, 3));
  return g;
}

/** Ổ khoá cao ≈ [k] × 0,32 m: thân hộp + quai + lỗ khoá, đặt đáy ở [at], mặt trước nhìn hướng [yaw] (rad quanh y, +z gốc). */
function padlock(parts: THREE.BufferGeometry[], at: THREE.Vector3, yaw: number, k: number, brass: THREE.Color, dark: THREE.Color): void {
  const q = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), yaw);
  const put = (geo: THREE.BufferGeometry, x: number, y: number, z: number, sx: number, sy: number, sz: number, c: THREE.Color): void => {
    const p = new THREE.Vector3(x, y, z).multiplyScalar(k).applyQuaternion(q).add(at);
    parts.push(colored(geo, new THREE.Matrix4().compose(p, q, new THREE.Vector3(sx * k, sy * k, sz * k)), c));
  };
  put(BOX, 0, 0.09, 0, 0.22, 0.18, 0.09, brass); // thân
  put(SHACKLE, 0, 0.18, 0, 0.11, 0.12, 0.11, dark); // quai
  put(BOX, 0, 0.1, 0.047, 0.035, 0.07, 0.01, dark); // lỗ khoá
}

/**
 * Dựng dấu khoá: [seats] = mặt đệm (đỉnh), [center] = tâm ao; [sign] = chân biển + hướng mặt chữ (độ) + cao nền.
 * Trả `set(on)` bật / tắt.
 */
export function addPondLocks(
  scene: THREE.Scene,
  seats: readonly THREE.Vector3[],
  center: { x: number; z: number },
  sign: { at: readonly [number, number]; face: number; y: number } | null,
  colors: FarmSpec['colors'],
): { set(on: boolean): void } {
  const brass = new THREE.Color(colors.lock);
  const dark = brass.clone().multiplyScalar(0.45);
  const plank = new THREE.Color(colors.plank);
  const rope = new THREE.Color(colors.darkWood);
  const parts: THREE.BufferGeometry[] = [];
  for (const s of seats) {
    const yaw = Math.atan2(s.x - center.x, s.z - center.z); // +z của khoá → ra ngoài ao
    padlock(parts, s, yaw, 1.15, brass, dark);
  }
  if (sign) {
    const a = (sign.face * Math.PI) / 180;
    const yaw = Math.atan2(Math.cos(a), Math.sin(a)); // như mặt chữ biển (`aoCa.ts` signFace)
    const q = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), yaw);
    const n = new THREE.Vector3(Math.cos(a), 0, Math.sin(a));
    const side = new THREE.Vector3(-n.z, 0, n.x);
    const base = new THREE.Vector3(sign.at[0], sign.y, sign.at[1]).addScaledVector(n, 0.05);
    // thẻ gỗ treo dưới tấm biển (đáy biển ≈ 0,55 m): hai sợi dây + tấm ván + ổ khoá trên mặt thẻ
    for (const s of [-1, 1]) {
      const p = base.clone().addScaledVector(side, s * 0.12).setY(sign.y + 0.5);
      parts.push(colored(BOX, new THREE.Matrix4().compose(p, q, new THREE.Vector3(0.015, 0.1, 0.015)), rope));
    }
    const tag = base.clone().setY(sign.y + 0.33);
    parts.push(colored(BOX, new THREE.Matrix4().compose(tag, q, new THREE.Vector3(0.36, 0.24, 0.035)), plank.clone().multiplyScalar(0.85)));
    padlock(parts, base.clone().addScaledVector(n, 0.02).setY(sign.y + 0.24), yaw, 0.75, brass, dark);
  }
  if (!parts.length) return { set() {} };
  const geo = mergeGeometries(parts);
  for (const p of parts) p.dispose();
  const mesh = new THREE.Mesh(geo, vertexLambert());
  mesh.visible = false;
  markDynamic(mesh); // bật / tắt — mergeStatic không gộp
  scene.add(mesh);
  return {
    set(on) {
      mesh.visible = on;
    },
  };
}
