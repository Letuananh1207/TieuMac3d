/**
 * Xích đu gỗ (`xich-du`, V-236 — R-NHA-8): hai khung chữ A (mỗi bên hai chân gỗ chụm ở đầu xà + thanh giằng), xà ngang cao
 * 2,6 m, mái rơm nhỏ hai mái trên xà; phần đung đưa = hai dây thừng + ván ngồi cao 0,5 m, treo trên trục xà. Gốc ở tâm
 * chân, người ngồi nhìn +z (cục bộ), xà chạy dọc x. Khung tĩnh → gộp chung (0 draw call thêm); dây + ván là một nhóm
 * động (2 draw call). Ngồi lên (nút "Ngồi") → ván lắc qua lại ±`SWING_DEG`° chu kỳ `SWING_PERIOD` s, đứng dậy → lắc
 * tắt dần về yên. Tỉ lệ theo nhân vật cao 2,1 m.
 */
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { lambert } from './materials';
import { markDynamic } from './merge';
import type { Updater } from './props';
import type { Seat, SwingRide } from './seat';

/** Số đo xích đu (m, trước `scale`): xà cao, ván cao (mặt trên), nửa khoảng hai khung, nửa xoè chân, ván rộng × sâu, nửa khoảng hai dây. */
export const XICH_DU = { beam: 2.6, seat: 0.5, half: 1.05, spread: 0.8, board: [0.9, 0.38], rope: 0.36 } as const;
/** Biên độ lắc khi ngồi (độ) và chu kỳ (s) — R-NHA-8. */
export const SWING_DEG = 6;
export const SWING_PERIOD = 2;
/** Biên độ lên / tắt dần (1/s). */
const EASE = 1.5;

/** gỗ khung (= gỗ bàn trà `do_pho.ts`) · gỗ ván (= đôn) · dây thừng · rơm mái (= mái cổng tre `cong_tre.ts`) — cùng màu thì
 *  khung + mái gộp chung khối sẵn có của sân (0 draw call thêm); dây + ván động: +2 */
const WOOD = '#6b4a2e';
const BOARD = '#8a5a3c';
const ROPE = '#d2bf93';
const STRAW = '#a8793a';

/**
 * Góc lắc (radian) ở thời điểm `t` (s) khi biên độ hiện tại là `amp` (0…1). Thuần — test được.
 */
export function swingAngle(t: number, amp: number): number {
  return amp * ((SWING_DEG * Math.PI) / 180) * Math.sin((2 * Math.PI * t) / SWING_PERIOD);
}

/** Biên độ sau `dt` s: tiến về 1 khi đang ngồi, về 0 khi không (tuyến tính, tốc độ `EASE`/s). Thuần. */
export function swingAmp(amp: number, riding: boolean, dt: number): number {
  return riding ? Math.min(1, amp + dt * EASE) : Math.max(0, amp - dt * EASE);
}

/** Thanh gỗ tròn từ `a` tới `b` (cục bộ), bán kính `r`. */
function bar(a: THREE.Vector3, b: THREE.Vector3, r: number): THREE.BufferGeometry {
  const len = a.distanceTo(b);
  const geo = new THREE.CylinderGeometry(r, r, len, 6, 1, true);
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize());
  geo.applyQuaternion(q);
  const mid = a.clone().add(b).multiplyScalar(0.5);
  return geo.translate(mid.x, mid.y, mid.z);
}

/**
 * Dựng xích đu vào nhóm `g` (đã đặt vị trí / hướng / cỡ trong cảnh). Trả chỗ ngồi (thế giới, có `swing`) và hộp va chạm
 * cục bộ hai khung `[x, z, w, d]` (giữa hai khung để trống cho ván).
 */
export function xichDu(g: THREE.Group, updaters: Updater[]): { seat: Seat; boxes: [number, number, number, number][] } {
  const { beam, seat, half, spread, board, rope } = XICH_DU;
  const wood = lambert(WOOD);
  const add = (geo: THREE.BufferGeometry, m: THREE.Material, parent: THREE.Object3D = g): THREE.Mesh => {
    const o = new THREE.Mesh(geo, m);
    parent.add(o);
    return o;
  };
  const V = (x: number, y: number, z: number): THREE.Vector3 => new THREE.Vector3(x, y, z);
  for (const s of [-1, 1]) {
    const x = s * half;
    const top = V(x, beam + 0.05, 0);
    add(bar(V(x, 0, -spread), top, 0.07), wood); // chân sau
    add(bar(V(x, 0, spread), top, 0.07), wood); // chân trước
    add(bar(V(x, 0.7, -spread * 0.73), V(x, 0.7, spread * 0.73), 0.045), wood); // thanh giằng
  }
  add(new THREE.CylinderGeometry(0.08, 0.08, half * 2 + 0.4, 8).rotateZ(Math.PI / 2).translate(0, beam, 0), wood); // xà ngang
  // mái rơm nhỏ hai mái trên xà (dày 0,08, chồi ra 0,3 m mỗi đầu)
  const straw = lambert(STRAW);
  for (const s of [-1, 1]) {
    const roof = add(new THREE.BoxGeometry(half * 2 + 0.7, 0.08, 0.62), straw);
    roof.position.set(0, beam + 0.33, s * 0.25);
    roof.rotation.x = s * 0.62;
  }
  add(new THREE.BoxGeometry(half * 2 + 0.75, 0.1, 0.1).translate(0, beam + 0.5, 0), wood); // nóc

  // phần đung đưa: trục quay ở xà
  const swing = new THREE.Group();
  swing.position.y = beam;
  markDynamic(swing);
  g.add(swing);
  const drop = beam - seat; // xà → mặt ván
  const ropes = mergeGeometries([-1, 1].map((s) => new THREE.CylinderGeometry(0.022, 0.022, drop, 4, 1, true).translate(s * rope, -drop / 2, 0)));
  add(ropes, lambert(ROPE), swing);
  add(new THREE.BoxGeometry(board[0], 0.06, board[1]).translate(0, -drop - 0.03, 0), lambert(BOARD), swing);

  let amp = 0;
  let t = 0;
  let riding = false;
  let angle = 0;
  updaters.push((dt) => {
    amp = swingAmp(amp, riding, dt);
    if (amp === 0) {
      t = 0;
      angle = 0;
    } else {
      t += dt;
      angle = swingAngle(t, amp);
    }
    swing.rotation.x = -angle; // góc dương: ván đưa về +z (phía người ngồi nhìn)
  });

  g.updateMatrixWorld(true);
  const at = new THREE.Vector3(0, seat, 0).applyMatrix4(g.matrixWorld);
  const scale = g.scale.x;
  const rotY = g.rotation.y;
  const ride: SwingRide = {
    sit: (on) => {
      riding = on;
    },
    offset: () => {
      const d = Math.sin(angle) * drop * scale; // ván lệch theo hướng nhìn (cục bộ +z)
      return { x: d * Math.sin(rotY), z: d * Math.cos(rotY) };
    },
  };
  const box = 0.35; // mỗi khung: hộp mảnh ôm hai chân
  return {
    seat: { x: at.x, y: at.y, z: at.z, rotY, swing: ride },
    boxes: [-1, 1].map((s) => [s * half, 0, box, spread * 2] as [number, number, number, number]),
  };
}
