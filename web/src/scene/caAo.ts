/**
 * Đàn cá chép koi ao Mặc Trì (V-317, R-AO-1 — concept `design/concept/mac-tri-dinh/a-thuy-ta.png`; V-326 đẹp + tự nhiên hơn): koi cách
 * điệu nhiều kiểu màu (`koiHinh.ts`) lượn sát mặt nước (lưng + vây nhô khỏi mặt — nước cảnh mềm không trong suốt), cách bơi
 * `FishSchool` (`caBoi.ts`, dùng chung bóng cá ao Nông trại): uốn thân, đổi tốc độ, dừng lơ lửng vẫn quạt vây, nghiêng theo vòng
 * rẽ, có con lặn sâu mờ dần, thỉnh thoảng ngóc đầu đớp mặt nước (gợn nhỏ). Cho cá ăn → hạt mồi rơi xuống mặt nước, gợn tròn
 * loang ra, cả đàn bơi nhanh dần lại chen nhau đớp rồi tản từ từ. Ba InstancedMesh / lưới nhỏ (cá, hạt, gợn) — đàn cá 1 draw
 * call; Lambert / Basic, không bóng thật.
 */
import * as THREE from 'three';
import { FishSchool, GULP_T } from './caBoi';
import { koiGeometry, koiInstances, koiMaterial } from './koiHinh';
import { lambert } from './materials';
import { markDynamic } from './merge';

const MAX_HAT = 24;
const GON = 3;
/** hạt mồi: rơi (s), nổi trên mặt nước (s) */
const ROI = 0.45;
const NOI = 4.5;
/** gợn: loang trong (s), tới bán kính (m) — gợn rắc mồi / gợn cá đớp */
const GON_T = 1.6;
const GON_R = 1.1;
const DOP_R = 0.45;
/** cá lặn sâu nhất dưới mặt nước (m) — tâm thân; sát mặt: lưng + vây nhô lên */
const LAN = 0.17;
const NOI_CA = 0.018;

export interface KoiPond {
  /** mỗi khung: `lure` = chỗ mồi khi cá đang tụ (null = lượn tự do) */
  update(dt: number, lure: { x: number; z: number } | null): void;
  /** một nắm mồi từ tay (`from`) rơi quanh chỗ `at` trên mặt nước + một gợn */
  rac(from: THREE.Vector3, at: { x: number; z: number }): void;
  /** vị trí cá (test / chụp) */
  positions(): { x: number; z: number }[];
}

/** Thêm đàn `n` cá trong vòng (tâm, bán kính) trên mặt nước cao `waterY`. */
export function addKoi(scene: THREE.Scene, vong: { x: number; z: number; r: number }, waterY: number, n: number, seed = 23): KoiPond {
  const slots = Array.from({ length: n }, () => new THREE.Vector4());
  const school = new FishSchool(n, vong.x, vong.z, vong.r, slots, seed);
  const geo = koiGeometry();
  const swim = koiInstances(geo, n);
  const fish = new THREE.InstancedMesh(geo, koiMaterial(), n);
  fish.frustumCulled = false; // cá bơi khắp ao — hộp bao tính một lần sẽ sai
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
    return { m, t: -1, r: GON_R };
  });
  let gonNext = 0;
  /** gợn tròn ở (x, z) loang tới bán kính `r` (m) */
  const gon = (x: number, z: number, r: number): void => {
    const g = gons[gonNext];
    gonNext = (gonNext + 1) % GON;
    g.t = 0;
    g.r = r;
    g.m.visible = true;
    g.m.position.set(x, waterY + 0.025, z);
  };
  school.onGulp = (x, z, size) => gon(x, z, DOP_R * size);

  const m4 = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const e = new THREE.Euler(0, 0, 0, 'YZX');
  const p = new THREE.Vector3();
  const s = new THREE.Vector3();
  let time = 0;

  const draw = (): void => {
    for (let i = 0; i < n; i++) {
      const f = i < school.count ? school.swim(i) : null;
      if (!f) {
        fish.setMatrixAt(i, m4.makeScale(0, 0, 0));
        continue;
      }
      const dop = f.gulp > 0 ? Math.sin((1 - f.gulp / GULP_T) * Math.PI) : 0; // ngóc đầu đớp
      const bob = Math.sin(time * 1.7 + i * 1.3) * 0.004;
      // hướng (yaw) · ngóc đầu (quanh trục ngang) · nghiêng mình theo vòng rẽ (quanh trục thân)
      e.set(f.w * 0.12, -f.a, 0.35 * dop - f.depth * 0.08);
      q.setFromEuler(e);
      m4.compose(p.set(f.x, waterY + NOI_CA - f.depth * LAN + 0.03 * dop + bob, f.z), q, s.setScalar(f.size));
      fish.setMatrixAt(i, m4);
      swim.setXYZW(i, f.tail, f.amp * 0.55, THREE.MathUtils.clamp(f.w * 0.05, -0.07, 0.07), THREE.MathUtils.smoothstep(f.depth, 0.15, 0.85) * 0.7);
    }
    fish.instanceMatrix.needsUpdate = true;
    swim.needsUpdate = true;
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
        g.m.scale.setScalar(0.15 + k * g.r);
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
      gon(at.x, at.z, GON_R);
    },
    positions: () => school.positions(),
  };
}
