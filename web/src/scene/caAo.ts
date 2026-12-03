/**
 * Đàn cá chép ao Mặc Trì (V-317, R-AO-1 — concept `design/concept/mac-tri-dinh/a-thuy-ta.png`): cá đỏ cam / trắng / vàng bơi lượn sát
 * mặt nước (lưng nhô khỏi mặt — nước cảnh mềm không trong suốt), chuyển động `FishSchool` (`aoCaNuoc.ts`, dùng chung cá ao Nông trại);
 * cho cá ăn → hạt mồi rơi xuống mặt nước, gợn tròn loang ra, cả đàn bơi nhanh lại xoáy quanh chỗ mồi. Ba InstancedMesh / lưới nhỏ
 * (cá, hạt, gợn) — 3 draw call; Lambert / Basic, không bóng thật.
 */
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { FishSchool } from './aoCaNuoc';
import { lambert } from './materials';
import { markDynamic } from './merge';

/** Màu cá chép: đỏ cam, trắng kem, vàng, cam nhạt. */
const KOI = ['#e8642c', '#f4eee2', '#f0a53c', '#e9855a'];
const MAX_HAT = 24;
const GON = 3;
/** hạt mồi: rơi (s), nổi trên mặt nước (s) */
const ROI = 0.45;
const NOI = 4.5;
/** gợn: loang trong (s), tới bán kính (m) */
const GON_T = 1.6;
const GON_R = 1.1;

export interface KoiPond {
  /** mỗi khung: `lure` = chỗ mồi khi cá đang tụ (null = lượn tự do) */
  update(dt: number, lure: { x: number; z: number } | null): void;
  /** một nắm mồi từ tay (`from`) rơi quanh chỗ `at` trên mặt nước + một gợn */
  rac(from: THREE.Vector3, at: { x: number; z: number }): void;
  /** vị trí cá (test / chụp) */
  positions(): { x: number; z: number }[];
}

function koiGeometry(): THREE.BufferGeometry {
  const body = new THREE.SphereGeometry(1, 10, 6).scale(0.27, 0.075, 0.105);
  const tail = new THREE.ConeGeometry(0.11, 0.2, 4).rotateZ(Math.PI / 2).scale(1, 0.35, 1).translate(-0.33, 0, 0);
  const fins = new THREE.BoxGeometry(0.08, 0.01, 0.3).translate(0.06, -0.02, 0);
  for (const g of [body, tail, fins]) g.deleteAttribute('uv');
  return mergeGeometries([body.toNonIndexed(), tail.toNonIndexed(), fins.toNonIndexed()])!;
}

/** Thêm đàn `n` cá trong vòng (tâm, bán kính) trên mặt nước cao `waterY`. */
export function addKoi(scene: THREE.Scene, vong: { x: number; z: number; r: number }, waterY: number, n: number, seed = 23): KoiPond {
  const slots = Array.from({ length: n }, () => new THREE.Vector4());
  const school = new FishSchool(n, vong.x, vong.z, vong.r, slots, seed);
  const fish = new THREE.InstancedMesh(koiGeometry(), lambert('#ffffff'), n);
  const color = new THREE.Color();
  for (let i = 0; i < n; i++) fish.setColorAt(i, color.set(KOI[i % KOI.length]));
  markDynamic(fish);
  scene.add(fish);

  const hat = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.035, 0), lambert('#8a6234'), MAX_HAT);
  markDynamic(hat);
  scene.add(hat);
  const hats = Array.from({ length: MAX_HAT }, () => ({ t: -1, from: new THREE.Vector3(), to: new THREE.Vector3() }));
  let next = 0;

  const gonMat = new THREE.MeshBasicMaterial({ color: '#eaf4f6', transparent: true, opacity: 0, depthWrite: false });
  const gons = Array.from({ length: GON }, () => {
    const m = new THREE.Mesh(new THREE.RingGeometry(0.9, 1, 28).rotateX(-Math.PI / 2), gonMat.clone());
    m.visible = false;
    markDynamic(m);
    scene.add(m);
    return { m, t: -1 };
  });
  let gonNext = 0;

  const m4 = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const up = new THREE.Vector3(0, 1, 0);
  const p = new THREE.Vector3();
  const s = new THREE.Vector3();
  let time = 0;

  const draw = (): void => {
    slots.forEach((v, i) => {
      const bob = Math.sin(time * 2 + i) * 0.008;
      q.setFromAxisAngle(up, -v.z);
      m4.compose(p.set(v.x, waterY + 0.012 + bob, v.y), q, s.setScalar(v.w || 0.0001));
      fish.setMatrixAt(i, m4);
    });
    fish.instanceMatrix.needsUpdate = true;
  };
  draw();
  for (let i = 0; i < MAX_HAT; i++) hat.setMatrixAt(i, m4.makeScale(0, 0, 0));

  return {
    update(dt, lure) {
      time += dt;
      school.attract = lure;
      school.attractAll = !!lure;
      school.update(dt);
      draw();
      hats.forEach((h, i) => {
        if (h.t < 0) return;
        h.t += dt;
        if (h.t > ROI + NOI) {
          h.t = -1;
          hat.setMatrixAt(i, m4.makeScale(0, 0, 0));
          return;
        }
        const k = Math.min(1, h.t / ROI);
        p.lerpVectors(h.from, h.to, k);
        p.y += Math.sin(k * Math.PI) * 0.25; // vòng cung rắc
        const fade = h.t > ROI + NOI - 1 ? ROI + NOI - h.t : 1;
        m4.compose(p, q.identity(), s.setScalar(Math.max(0.0001, fade)));
        hat.setMatrixAt(i, m4);
      });
      hat.instanceMatrix.needsUpdate = true;
      for (const g of gons) {
        if (g.t < 0) continue;
        g.t += dt;
        const k = g.t / GON_T;
        if (k >= 1) {
          g.t = -1;
          g.m.visible = false;
          continue;
        }
        g.m.scale.setScalar(0.15 + k * GON_R);
        (g.m.material as THREE.MeshBasicMaterial).opacity = 0.55 * (1 - k);
      }
    },
    rac(from, at) {
      for (let j = 0; j < 6; j++) {
        const h = hats[next];
        next = (next + 1) % MAX_HAT;
        const a = Math.random() * Math.PI * 2;
        const r = Math.sqrt(Math.random()) * 0.55;
        h.t = 0;
        h.from.copy(from);
        h.to.set(at.x + Math.cos(a) * r, waterY + 0.02, at.z + Math.sin(a) * r);
      }
      const g = gons[gonNext];
      gonNext = (gonNext + 1) % GON;
      g.t = 0;
      g.m.visible = true;
      g.m.position.set(at.x, waterY + 0.025, at.z);
    },
    positions: () => school.positions(),
  };
}
